# Engaged to Scale

Animated, step-by-step lessons on Bloomreach Engagement. Plain static site: no build step, no dependencies.

## Run locally

```bash
python3 -m http.server 4480 -d engaged-to-scale
```

Open http://localhost:4480. Opening `index.html` directly from disk works too.

## Host for colleagues

Upload the folder as-is to any static host (GitHub Pages, Netlify, Vercel, an internal bucket).
Progress is stored per browser in `localStorage`, so there's no backend.

## Add a lesson

1. Add `{ id: 'my-lesson', title: '…' }` to a module in `lessons/course.js`.
2. Create `lessons/my-lesson.js` with `LESSONS['my-lesson'] = { … }`. Copy `identity.js` (node diagram)
   or `jinja-sandbox.js` (template → renderer → output) as a starting point.
3. Add `<script src="lessons/my-lesson.js"></script>` to `index.html`, before `app.js`.

A step has: `label` (timeline), `tag` (Setup / Problem / Solution / Recap), `title`, `body` (HTML),
`callouts` (`watch` / `key` / `good` / `live`), `changed` (`['+'|'-'|'~', html]`), `chips` (metrics above the
diagram), `nodes` (which lesson nodes to show, with overrides), `edges` (animated dots; `bend` or `ctrl: [x, y]`),
`cards` (code or bullet boxes), and `learned` (how many "You'll learn" items are ticked). The diagram is 1000 × 520.
Diagrams read left to right, like the scenario canvas: the validator rejects any animated edge that
runs right to left (mark a deliberate reply or loop with `back: true`).

## Accuracy rule

Every claim is checked against the official docs, and every Jinja example is rendered on the real
Bloomreach email preview (`../bloomreach-render`) before it goes in. Behaviour reproduced in the
test project is marked with a `live` callout.
