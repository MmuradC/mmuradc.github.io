# Site Architecture — Multi-page, Animated-background Portfolio

INFO.md is the single source of truth → `build-data.py` → `data.js` → DOM render.
No `fetch()` anywhere, so the site also works from `file://`. Static GitHub Pages only.

## Routes

| Route | Page | Content |
|---|---|---|
| `/` | index.html | "welcome" hero + nav (about me / game / code), rain-on-water background |
| `/about-me.html` | about me | Photo/tile and markdown-rendered description |
| `/game.html` | games | Card grid: screenshot + name + description |
| `/code.html` | code | Research and project cards, resume |
| `/llama.html` | llama-cpp-integrations | Project landing page |
| `/404.html` | not found | Shown by GitHub Pages for unknown URLs |

`parola.html` and `board.html` are standalone side pages.

## File layout

```
├── index.html, about-me.html, game.html, code.html, llama.html, 404.html
├── INFO.md            # source of truth (profile, about, resume, links, research, projects, games)
├── build-data.py      # INFO.md -> data.js (warns on missing images, uses placeholder tiles)
├── data.js            # generated: window.SITE_DATA
├── assets/
│   ├── css/base.css   # tokens, reset, nav, shared components
│   ├── js/            # bg-webgl.js (water), cards.js, i18n.js, sfx.js, transitions.js
│   └── fonts/         # Fraunces, Shantell Sans (self-hosted)
└── _assets/           # project previews and profile photo
```

## Editing content

Edit `INFO.md`, then run `python3 build-data.py` and commit both files.
A thumbnail of `(placeholder)` renders a generated tile instead of an image.

## Conventions

- One `#bgCanvas` per page; `prefers-reduced-motion` respected.
- Same `site-nav` markup on every page, current page highlighted.
- Fraunces has no Cyrillic, Greek, Arabic, CJK, Devanagari or Bengali: those fall back to system fonts.
