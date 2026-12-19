/* sparkle.js — little four-point stars that twinkle on top of the text.
   Any element with [data-sparkle] (or the selectors below) gets stars that
   pop in and out at random spots over its letters. Hovering a link makes it
   sparkle faster. Respects prefers-reduced-motion (no sparkles). */
(function () {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const SEL = '.welcome, .welcome-sub b, .hero-nav a, .sect-title, .desc-box .role-line, .md h2';
  const COLORS = ['#fff6d8', '#ffd66b', '#ffffff', '#ffc100'];

  const style = document.createElement('style');
  style.textContent = `
    .spk-host { position: relative; }
    .spk {
      position: absolute; z-index: 2; pointer-events: none;
      width: var(--s); height: var(--s); margin: calc(var(--s) / -2) 0 0 calc(var(--s) / -2);
      background: var(--c);
      /* four-point star */
      clip-path: polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%);
      filter: drop-shadow(0 0 4px var(--c));
      opacity: 0; transform: scale(0) rotate(0);
      animation: spk var(--d) ease-in-out forwards;
    }
    @keyframes spk {
      0%   { opacity: 0; transform: scale(0) rotate(0deg); }
      40%  { opacity: 1; transform: scale(1) rotate(45deg); }
      100% { opacity: 0; transform: scale(0) rotate(90deg); }
    }`;
  document.head.appendChild(style);

  function pop(host) {
    if (!host.isConnected || host.offsetParent === null) return;
    const r = host.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight || r.width < 4) return;   // only what is on screen
    const s = document.createElement('i');
    s.className = 'spk';
    const size = 7 + Math.random() * 11;
    const dur = 900 + Math.random() * 900;
    s.style.cssText =
      `left:${(Math.random() * 100).toFixed(1)}%;top:${(15 + Math.random() * 70).toFixed(1)}%;` +
      `--s:${size.toFixed(1)}px;--d:${dur | 0}ms;--c:${COLORS[(Math.random() * COLORS.length) | 0]}`;
    host.appendChild(s);
    setTimeout(() => s.remove(), dur + 50);
  }

  function arm(host) {
    host.classList.add('spk-host');
    if (getComputedStyle(host).display === 'inline') host.style.display = 'inline-block';
    let fast = false;
    host.addEventListener('mouseenter', () => { fast = true; });
    host.addEventListener('mouseleave', () => { fast = false; });
    (function tick() {
      pop(host);
      setTimeout(tick, (fast ? 120 : 650) + Math.random() * (fast ? 160 : 900));
    })();
  }

  function init() {
    document.querySelectorAll(SEL).forEach(arm);
    /* later-rendered headings (markdown) */
    new MutationObserver(m => {
      for (const rec of m) for (const n of rec.addedNodes)
        if (n.nodeType === 1) {
          if (n.matches && n.matches('.md h2') && !n.classList.contains('spk-host')) arm(n);
          n.querySelectorAll && n.querySelectorAll('.md h2:not(.spk-host)').forEach(arm);
        }
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
