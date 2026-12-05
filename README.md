# Sinter website

The showcase site for Sinter: a landing page plus a playable web demo of the
jam screen. Vite + React + TypeScript; the 3D sampler in the hero is three.js
through react-three-fiber. Builds to static files (`dist/`) for any static
host (Cloudflare Pages, Netlify).

## Run

Needs Node 22 or newer.

```
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests (Vitest)
npm run lint       # oxlint
npm run build      # type-check, then build to dist/
npm run preview    # serve dist/ locally
```

## Layout

- `index.html`: page shell. An inline script sets the light or dark look
  before first paint (`?look=light|dark`, else the last pick, else the
  system setting).
- `src/styles/`: global CSS. `tokens.css` holds every colour and font: the
  page's light and dark looks, and the sampler's dark-metal palette, which is
  the same in both looks.
- `src/sections/`: one component per page section, each with a CSS module.
- `src/look/`: the light/dark look and its switch.
- `src/demo/`: the web demo. `catalog.ts` lists songs, stems, sections and
  effects; `jamStore.ts` is the jam state (one song per stem column, like the
  app); `JamPanel.tsx` is the flat, playable panel.
- `src/lib/`: shared pieces: a tiny observable store, the musical `Transport`
  (its clock is injectable, so it can follow an `AudioContext` once audio is
  wired), an error boundary.
- `src/hero3d/`: the 3D unit. `layout.ts` is the app's jam-screen layout in
  app pixels, cut to 4 stems x 4 songs; every part in `parts/` is built from
  it. `frame.ts` decides what the unit shows each frame (the demo's mix while
  it plays, else an idle loop); `Framing.tsx` fits the unit beside the hero
  text; `lighting.ts` holds the light for each look.
- `public/fonts/`: the app's fonts with their licences.

## Adding a demo song

Add it to `SONGS` in `src/demo/catalog.ts`. Audio is not wired yet.
