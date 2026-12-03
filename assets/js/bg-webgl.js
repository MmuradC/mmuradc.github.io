/* bg-webgl.js — realistic pond for mmuradc.github.io.
   WebGL shader: per-pixel wave height field (procedural capillary waves +
   real expanding rain rings with damping + edge reflection), shaded with
   true normals, Fresnel sky reflection and specular glints.
   Drops are fed as a uniform array (x, y, born, amp) — max 24 alive.
   Falls back to a plain gradient if WebGL is unavailable.

   Public controls:  window.MMCWATER = { dropsPerSec, speed, mult }      */
(function () {
  'use strict';

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── knobs (also exposed to console) ─────────────────────────────── */
  const CFG = window.MMCWATER = window.MMCWATER
    ? window.MMCWATER
    : {
        dropsPerSec: 0,       // ambient rain OFF (clicks still make drops; ?rain=2 turns it on to test)
        bigDropChance: 0.25,
        speed: 0.32,          // initial ring speed (water-plane units/s)
        mult: 1.0,            // overall wave amplitude
        clickFall: 0.16,      // seconds a clicked drop is visible falling; ripple + sound start exactly at its impact
        lamp: [-0.30, -0.62, 0.60] // direction TO the lamp: far side, ~40° up (x right, y down-screen, z up)
      };

  /* URL overrides for testing: index.html?rain=12 drops/s */
  try {
    const q = new URLSearchParams(location.search);
    if (q.has('rain')) CFG.dropsPerSec = Math.max(0, +q.get('rain') || 0);
  } catch (e) { /* no URLSearchParams — fine */ }

  const canvas = document.getElementById('bgCanvas');
  if (!canvas) return;

  const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
  if (!gl) {
    // graceful fallback: static gradient so the page still works
    canvas.style.background =
      'radial-gradient(ellipse at 34% 26%, #123046 0%, #0a1830 45%, #050b14 100%)';
    return;
  }

  const MAX_R = 24;
  /* shader clock wrap (s). The ambient layers (sines + drifting noise) are not
     periodic, so any wrap shows as a one-frame jump; keep it long (1 h) and
     float32 precision is still fine for the sin() arguments. */
  const WRAP_T = 3600.0;

  /* ── shaders ─────────────────────────────────────────────────────── */
  const VS = `
    attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

  const FS = `
    precision highp float;
    uniform vec2  uRes;
    uniform float uTime;
    uniform vec4  uR[${MAX_R}];       // x,y (uv), born (s), amp
    uniform vec3  uLamp;
    uniform float uSpeed;
    uniform float uLampGain;          // 1 on the front page, softer behind text, 0 = no lamps
    uniform int   uN;                 // how many entries of uR / uT are alive (JS packs them first)
    uniform float uT[${MAX_R}];       // per drop: seconds it is visible in the air before landing
    uniform float uAsp;               // width / height, so waves & rings are round
    uniform float uAmb;               // ambient clock: frozen when reduced-motion

    const float TWRAP = ${WRAP_T.toFixed(1)};   // wrapped clock (set from JS WRAP_T)

    const float PI = 3.14159265;

    /* GPU-safe hash (Hoskins): no huge-magnitude sin()/dot(), so the
       lattice value cannot collapse into hard steps on real hardware */
    float hash(vec2 p){
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    /* smooth value noise + 2 octaves */
    float noise(vec2 p){
      vec2 i = floor(p), f = fract(p);
      vec2 u = f*f*(3.0-2.0*f);
      float a = hash(i), b = hash(i+vec2(1,0)), c = hash(i+vec2(0,1)), d = hash(i+vec2(1,1));
      return mix(mix(a,b,u.x), mix(c,d,u.x), u.y);
    }

    /**/ mat2 ROT = mat2(0.9063, -0.4226, 0.4226, 0.9063);  // 25° — breaks the square lattice

    /* a raindrop's wave packet: ~3-4 crests (capillary wavelength LAM) riding
       just behind a front that decelerates as it spreads; the packet widens
       (dispersion), loses energy ~1/sqrt(r) (circular spreading) and fades
       with age (viscosity). age < 0 = drop has not landed yet. */
    float ringH(float r, float ang, float age, float amp, float speed){
      if (age < 0.0) return 0.0;
      const float LAM = 0.042;
      float Rf = (speed / 1.2) * (1.0 - exp(-1.2 * age));       // front radius: smooth, only slows down
      /* wind and the existing chop make the circle lumpy and uneven */
      float lump = smoothstep(0.02, 0.12, r) * (0.0035 * sin(3.0 * ang + amp * 9.0) + 0.0025 * sin(5.0 * ang - amp * 17.0));
      /* the crests are tied ONLY to the front (phase = r - Rf), so they move
         at exactly the front's speed — never faster or slower than it.
         The envelope decides which crests are visible: it starts as a point
         at the centre and trails ~1.3 wavelengths behind the front. */
      float d  = r - Rf + lump;
      float Rc = max(Rf - 1.3 * LAM, 0.0);
      float wid = 0.85 * LAM * (1.0 + 0.15 * age);
      float rl = r - Rc + lump;
      float env = exp(-(rl * rl) / (wid * wid));
      float decay = exp(-age * 1.5) / sqrt(r + 0.03);
      float uneven = 1.0 - smoothstep(0.02, 0.12, r) * 0.25 * (1.0 - sin(2.0 * ang + amp * 23.0));
      return amp * 0.006 * uneven * env * decay * sin(d * 6.2832 / LAM);
    }

    /* screen -> water-plane coordinates. The far water is seen at a grazing
       angle, so a screen distance there covers more water: ripples get
       squashed vertically (long horizontal dashes), like in a photo. */
    vec2 toWorld(vec2 s){
      /* exact: d(world y)/d(screen y) = 1 / sin(E), with E = 0.38 + 0.67 y
         integrates to ln(tan(E/2)) / 0.67 — so a circle on the water is
         ALWAYS squashed by sin(E) on screen, flatter toward the horizon */
      float E = mix(0.38, 1.05, s.y);
      return vec2(s.x, (log(tan(0.5 * E)) + 1.64860) / 0.67);
    }

    /* long, slow swell travelling across the pond (also sways the lamp
       reflections) */
    float swell(vec2 p, float ta){
      return sin(dot(p, vec2( 6.0, 3.5)) - ta * 0.90) * 0.022
           + sin(dot(p, vec2(-4.0, 7.5)) - ta * 0.70 + 1.3) * 0.016;
    }

    float height(vec2 p, float t){
      /* p = water-plane coordinates (see toWorld) */
      float ta = uAmb;
      float h = swell(p, ta);
      // capillary chop: crossing plane waves at unrelated angles, gently
      // domain-warped so they look organic. NO value-noise here: its lattice
      // shows up in the normals as a grid of cube-like highlights.
      /* ripples are stretched sideways (wind-driven, plus the viewing angle):
         that is what breaks a lamp's streak into horizontal dashes */
      vec2 q = vec2(p.x * 0.45, p.y);
      vec2 w = q + 0.03 * vec2(sin(q.y * 7.0 + ta * 0.35), sin(q.x * 6.0 - ta * 0.28));
      h += sin(dot(w, vec2( 23.0,   8.0)) + ta * 1.7) * 0.010;
      h += sin(dot(w, vec2( -9.0,  31.0)) - ta * 1.3) * 0.008;
      h += sin(dot(w, vec2( 11.0,  11.0)) + ta)       * 0.010;
      h += sin(dot(w, vec2( 41.0, -27.0)) + ta * 0.9) * 0.007;
      h += sin(dot(w, vec2(-37.0, -19.0)) - ta * 0.7) * 0.006;
      h += sin(dot(w, vec2( 67.0,  29.0)) + ta * 2.1) * 0.004;   // fine chop: many
      h += sin(dot(w, vec2(-53.0,  61.0)) - ta * 1.9) * 0.004;   // small glints, no
      h += sin(dot(w, vec2( 83.0, -47.0)) + ta * 2.6) * 0.003;   // big star blobs
      /* drops / clicks: the ripple is computed ON TOP of the waves that are
         already there (amb = their current height):
         - steeper on crests, flatter in troughs (amplitude follows amb)
         - wavefronts are bent: the local water height shifts the radius
         - the whole packet drifts slowly along the swell like floating foam
         R.z is the LANDING time; age<0 = still falling */
      float amb = h;
      for (int i = 0; i < ${MAX_R}; i++){
        if (i >= uN) break;
        vec4 R = uR[i];
        if (R.w <= 0.0) continue;
        float age = max(t - R.z, 0.0);
        vec2 rc = p - (toWorld(vec2(R.x * uAsp, R.y)) + vec2(0.86, 0.50) * (0.03 * age));
        float r = length(rc) + 0.001;
        float rr = max(r - 0.25 * amb, 0.001);                  // bent wavefront
        float mod = clamp(1.0 + 6.0 * amb, 0.35, 1.8);          // crest / trough gain
        h += mod * ringH(rr, atan(rc.y, rc.x), t - R.z, R.w, uSpeed);
      }
      return h;
    }

    /* reflection of a street lamp hanging above the water, done with real
       geometry: the lamp is a 3D point; a water facet shows its image when
       the facet's normal equals the half vector between "toward the lamp"
       and "toward the eye". The rippled surface supplies the facet slopes,
       so the streak's length, width and breakup all come from the waves.
       lp = (x uv, y uv of the lamp base, lamp height, strength) */
    vec3 lampRefl(vec4 lp, vec2 p, vec2 sn, vec3 V, float F){
      vec2 lb = toWorld(vec2(lp.x * uAsp, lp.y));    // lamp base in the water plane
      /* each lamp keeps its own column: a streak hangs straight below the
         lamp, widening and fading as it gets farther from it. Most pixels
         are outside every column, so test that first and bail out early. */
      float dyw = p.y - lb.y;
      float colw = (0.020 + 0.16 * max(dyw, 0.0)) * (0.6 + 0.4 * lp.w);
      float dxw = p.x - lb.x;
      float env = exp(-dxw * dxw / (colw * colw))
                * smoothstep(-0.01, 0.04, dyw)
                * exp(-max(dyw, 0.0) / (0.42 * lp.w + 0.08));
      if (env < 0.004) return vec3(0.0);

      vec3 D  = normalize(vec3(lb.x - p.x, lb.y - p.y, lp.z));
      vec3 Hn = normalize(D + V);
      vec2 m  = sn - Hn.xy / Hn.z;                  // slope the facet is missing
      /* anisotropic: x-slope must match closely (thin streak), y-slope may
         be off a lot (the grazing view stretches the image downward) */
      float core = exp(-(m.x * m.x / 0.0035 + m.y * m.y / 0.050));  // bulb glint
      float wash = exp(-(m.x * m.x / 0.0150 + m.y * m.y / 0.250));  // warm smear
      vec3 warm = vec3(1.0, 0.68, 0.28);
      vec3 hot  = vec3(1.0, 0.92, 0.68);
      return (hot * core * 2.2 + warm * wash * 0.70) * env * lp.w * (0.7 + 3.0 * F);
    }

    void main(){
      vec2 uv = gl_FragCoord.xy / uRes;            // 0..1, y up
      uv.y = 1.0 - uv.y;                           // top-left origin like CSS
      float t = uTime;

      /* surface slope by forward differences in square world units
         (3 height() calls). G scales slope to a Cox-Munk-like rms ~0.15 —
         independent of the render resolution */
      vec2 p = toWorld(vec2(uv.x * uAsp, uv.y));
      float e = 1.5 / uRes.y;
      float h  = height(p, t);
      float sx = (height(p + vec2(e, 0.0), t) - h) / e;
      float sy = (height(p + vec2(0.0, e), t) - h) / e;
      vec3 n = normalize(vec3(-sx * 0.27, -sy * 0.27, 1.0));

      /* pseudo-perspective: the far water (top of screen) is seen at a
         grazing angle, the near water (bottom) almost from above */
      float E = mix(0.38, 1.05, uv.y);                      // view elevation (rad)
      vec3 V = vec3(0.0, cos(E), sin(E));                   // toward the viewer

      /* deep water base: vertical depth + soft caustic noise pools.
         richer, darker teal so panels and text pop against it.
         cloud = two rotated octaves at different scales — no square cells */
      vec3 deep = mix(vec3(0.020, 0.062, 0.105), vec3(0.005, 0.014, 0.030), uv.y);
      float cloud = noise(ROT * (uv * 4.0 + vec2(uAmb * .05))) * 0.7
                  + noise(uv * vec2(9.3, 10.7) + vec2(-uAmb * .08, uAmb * .06)) * 0.3;
      deep *= 0.70 + cloud * 0.55;

      /* mist patches drifting across the surface: two octaves, rotated,
         wide ramp so no plateau/square structure can appear */
      float mist = noise(ROT * (uv * vec2(3.0, 4.5) + vec2(uAmb * .03, -uAmb * .045))) * 0.65
                 + noise(ROT * (uv * vec2(6.4, 8.2) - vec2(uAmb * .05, -uAmb * .03))) * 0.35;
      mist = smoothstep(0.30, 1.10, mist);
      deep += vec3(0.30, 0.42, 0.50) * mist * 0.075;

      /* physical reflection: Schlick Fresnel (water F0 = 0.02) weighs a sky
         colour looked up along the REFLECTED ray — so tilted facets pick up
         different sky tones and the far, grazing water mirrors the warm haze */
      float F = 0.02 + 0.98 * pow(1.0 - clamp(dot(n, V), 0.0, 1.0), 5.0);
      vec3 Rv = reflect(-V, n);
      vec3 skyZen = vec3(0.050, 0.090, 0.160);
      vec3 skyHor = vec3(0.26, 0.36, 0.50);        // cold teal haze, as in a night harbour
      vec3 sky = mix(skyZen, skyHor, pow(1.0 - clamp(Rv.z, 0.0, 1.0), 3.0));

      vec3 col = deep * (1.0 - F) + sky * F * 1.5;

      /* a pier of lamps receding to the upper left (near one big, right) */
      vec2 sn = vec2(-sx, -sy) * 0.27;              // facet slope (matches n)
      col += uLampGain * lampRefl(vec4(0.62, 0.16, 0.30, 1.00), p, sn, V, F);
      col += uLampGain * lampRefl(vec4(0.51, 0.10, 0.22, 0.80), p, sn, V, F);
      col += uLampGain * lampRefl(vec4(0.43, 0.06, 0.16, 0.62), p, sn, V, F);
      col += uLampGain * lampRefl(vec4(0.36, 0.035, 0.11, 0.48), p, sn, V, F);
      col += uLampGain * lampRefl(vec4(0.31, 0.020, 0.08, 0.36), p, sn, V, F);

      /* impact splash (first 0.3 s after landing): a tiny bright pop and a
         faint crown ring that opens fast. Rain is too fast to see while falling, so nothing is drawn
         before the landing. */
      for (int i = 0; i < ${MAX_R}; i++){
        if (i >= uN) break;
        vec4 R = uR[i];
        if (R.w <= 0.0) continue;
        float a = t - R.z;
        if (a < -uT[i] || a > 0.30) continue;
        if (a < 0.0) {
          /* ── drop still in the air ──────────────────────────────────────
             raindrops fall at TERMINAL velocity: constant speed, no
             acceleration. They come from above the frame, so each one just
             slides in from the top edge as a faint motion-blurred streak
             (exposure ~ 1/30 s). The water mirrors it: the reflection runs
             up from below and meets the drop at the impact point. */
          float tf = -a;                                    // time until impact
          float V  = 2.6;                                   // uv per second (= DROP_V in JS)
          float yHead = R.y - V * tf;
          if (yHead < -0.12) continue;
          float len = V * 0.032;
          float near = mix(0.7, 1.3, uv.y);                 // closer = bigger
          float wd = 0.0011 * near;
          float dxs = (uv.x - R.x) * uAsp - sn.x * 0.02;
          float core = exp(-dxs * dxs / (wd * wd));
          float u1 = (uv.y - (yHead - len)) / len;          // 0 tail -> 1 head
          float tr = smoothstep(0.0, 1.0, u1) * step(uv.y, yHead + 0.002) * step(yHead - len, uv.y);
          float yRef = R.y + V * tf * 0.85;
          float u2 = (yRef + len * 0.8 - uv.y) / (len * 0.8);
          float trR = smoothstep(0.0, 1.0, u2) * step(uv.y, yRef + len * 0.8) * step(yRef, uv.y);
          float vis = clamp(R.w * 2.2, 0.45, 1.0);
          float hr = 0.0022 * near;
          float dH = length(vec2(dxs, uv.y - yHead));
          float head = exp(-dH * dH / (hr * hr));
          col += vec3(0.78, 0.86, 1.0) * (core * (tr * 0.30 + trR * 0.10) + head * 0.22) * vis;
          continue;
        }
        vec2 c = toWorld(vec2(R.x * uAsp, R.y));
        float d = distance(p, c);
        float life = 1.0 - a / 0.30;
        float pw = clamp(R.w * 2.0, 0.35, 1.0);
        float crown = exp(-pow((d - (0.006 + 0.07 * a)) / 0.0018, 2.0)) * life * life * life;
        float pop = exp(-d * d / 0.000016) * clamp(1.0 - a / 0.10, 0.0, 1.0);
        col += vec3(0.78, 0.88, 1.0) * (crown * 0.22 + pop * 0.7) * pw;
      }

      /* vignette */
      float vg = smoothstep(1.25, 0.35, distance(uv, vec2(.5)));
      col *= 0.48 + vg * 0.52;

      /* dither: breaks 8-bit banding on the dark gradients —
         without this, iso-value patches read as square-ish blocks */
      col += (hash(gl_FragCoord.xy + vec2(fract(t) * 61.0, fract(t) * 41.0)) - 0.5) * (1.8 / 255.0);

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  /* ── compile ─────────────────────────────────────────────────────── */
  function sh(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      console.error(gl.getShaderInfoLog(s), src);
    return s;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(prog));
    canvas.style.background =
      'radial-gradient(ellipse at 34% 26%, #123046 0%, #0a1830 45%, #050b14 100%)';
    return;
  }
  gl.useProgram(prog);

  // fullscreen triangle
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  const locP = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(locP);
  gl.vertexAttribPointer(locP, 2, gl.FLOAT, false, 0, 0);

  const uRes  = gl.getUniformLocation(prog, 'uRes');
  const uTime = gl.getUniformLocation(prog, 'uTime');
  const uR    = gl.getUniformLocation(prog, 'uR');
  const uLamp = gl.getUniformLocation(prog, 'uLamp');
  const uSpeed = gl.getUniformLocation(prog, 'uSpeed');
  const uAmb = gl.getUniformLocation(prog, 'uAmb');
  const uAsp = gl.getUniformLocation(prog, 'uAsp');
  const uT   = gl.getUniformLocation(prog, 'uT');
  const uN   = gl.getUniformLocation(prog, 'uN');
  const uLampGain = gl.getUniformLocation(prog, 'uLampGain');
  /* <canvas data-lamps="off|soft">: pages with text on top dim or drop the lamp reflections */
  const lampGain = ({ off: 0, soft: 0.45 })[canvas.dataset.lamps] !== undefined ? ({ off: 0, soft: 0.45 })[canvas.dataset.lamps] : 1;

  /* ── state ───────────────────────────────────────────────────────── */
  let dpr = 1, VW = 0, VH = 0, scale = 0.65;
  let slowAcc = 0, slowN = 0;
  const ripples = new Float32Array(MAX_R * 4);   // x, y, born, amp
  const fallT   = new Float32Array(MAX_R);       // seconds each drop is visible in the air
  const pk      = new Float32Array(MAX_R * 4);   // per-frame packed copy: only LIVE drops, front-loaded
  const pt      = new Float32Array(MAX_R);
  const DROP_V  = 2.6;                           // falling speed, uv/s — keep in sync with V in the shader
  let slot = 0, t0 = performance.now() / 1000;

  function resize() {
    /* soft water needs no hi-dpi: render at <=1x and let CSS upscale;
       `scale` is lowered automatically when frames run slow (see frame) */
    dpr = Math.min(devicePixelRatio || 1, 1) * scale;
    VW = innerWidth; VH = innerHeight;
    canvas.width = Math.max(1, Math.round(VW * dpr)); canvas.height = Math.max(1, Math.round(VH * dpr));
    canvas.style.width = VW + 'px'; canvas.style.height = VH + 'px';
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  function addDrop(x, y, amp, fall) {
    if (!VW) return;
    // default: an ambient drop enters at the top edge, falling at DROP_V
    if (fall === undefined) fall = (y / VH + 0.12) / DROP_V;
    // born = LANDING time in the WRAPPED shader clock domain (TWRAP):
    // the streak falls toward (x,y), then the ring starts at the tip
    ripples[slot * 4]     = x / VW;
    ripples[slot * 4 + 1] = y / VH;
    ripples[slot * 4 + 2] = (performance.now() / 1000 - t0 + fall) % WRAP_T;
    ripples[slot * 4 + 3] = amp;
    fallT[slot] = fall;
    slot = (slot + 1) % MAX_R;
  }

  let acc = 0, last = performance.now();

  function frame(nowMs) {
    const now = nowMs / 1000 - t0;
    const rawDt = nowMs - last;
    const dt = Math.min(rawDt, 50); last = nowMs;

    /* adaptive resolution: ~30 slow frames (>22 ms, i.e. <45 fps) in a row
       on average -> drop render scale one step; tab-switch gaps ignored */
    if (rawDt < 250) {
      slowAcc += rawDt; slowN++;
      if (slowN >= 30) {
        if (slowAcc / slowN > 22 && scale > 0.35) { scale = Math.max(0.35, scale - 0.15); resize(); }
        slowAcc = 0; slowN = 0;
      }
    }

    const rate = reduced ? CFG.dropsPerSec * 0.5 : CFG.dropsPerSec;
    acc += dt / 1000 * rate;
    while (acc >= 1) {
      acc -= 1;
      addDrop(Math.random() * VW, Math.random() * VH,
              (Math.random() < CFG.bigDropChance ? 0.55 : 0.16 + Math.random() * 0.28) * CFG.mult);
    }

    // feed uniforms
    gl.uniform2f(uRes, canvas.width, canvas.height);
    // wrap the shader clock (WRAP_T) so float precision never degrades
    gl.uniform1f(uTime, now % WRAP_T);
    gl.uniform1f(uAmb, reduced ? 0.0 : now % WRAP_T);
    gl.uniform3f(uLamp, CFG.lamp[0], CFG.lamp[1], CFG.lamp[2]);
    gl.uniform1f(uSpeed, CFG.speed);
    gl.uniform1f(uAsp, canvas.width / canvas.height);
    /* send only drops that can still be seen: in the air, or younger than the
       ripple's lifetime (~3 s). Dead ones used to stay in the array and were
       still evaluated for every pixel, 3x per pixel — the main cause of lag
       after a few clicks. The shader stops at uN. */
    const tc = now % WRAP_T;
    let n = 0;
    for (let i = 0; i < MAX_R; i++) {
      if (ripples[i*4+3] <= 0) continue;
      let age = tc - ripples[i*4+2];
      if (age < -WRAP_T / 2) age += WRAP_T; else if (age > WRAP_T / 2) age -= WRAP_T;
      if (age > 3.2) { ripples[i*4+3] = 0; continue; }       // dead: free the slot
      if (age < -fallT[i] - 0.05) continue;                  // not born yet (clock edge)
      pk[n*4] = ripples[i*4]; pk[n*4+1] = ripples[i*4+1]; pk[n*4+2] = ripples[i*4+2]; pk[n*4+3] = ripples[i*4+3];
      pt[n] = fallT[i];
      n++;
    }
    gl.uniform1i(uN, n);
    gl.uniform1f(uLampGain, lampGain);
    gl.uniform1fv(uT, pt);
    gl.uniform4fv(uR, pk);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
    requestAnimationFrame(frame);
  }

  /* is the pointer on actual letters? (only the glyph boxes count, so the empty
     rest of a paragraph's line is still water) */
  function onText(el, x, y) {
    const range = document.createRange();
    for (const node of el.childNodes) {
      if (node.nodeType !== 3 || !node.textContent.trim()) continue;
      range.selectNodeContents(node);
      for (const r of range.getClientRects())
        if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return true;
    }
    return false;
  }

  addEventListener('pointerdown', e => {
    // links, buttons, the language menu and form fields keep their own click
    if (e.target.closest && e.target.closest('a, button, input, select, textarea, [role="option"], [role="listbox"]')) return;
    if (e.target.nodeType === 1 && onText(e.target, e.clientX, e.clientY)) return;
    /* one drop: it falls for clickFall seconds, and the splash, the ripple and
       the plip all start at the very moment it lands (same clock for all three) */
    addDrop(e.clientX, e.clientY, 0.85 * CFG.mult, CFG.clickFall);
    if (window.MMC_SFX) setTimeout(() => MMC_SFX.play('drop'), CFG.clickFall * 1000);
  });
  addEventListener('resize', resize);
  resize();
  requestAnimationFrame(frame);
})();
