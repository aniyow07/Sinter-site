# Sinter — showcase site

**Live:** https://aniyow07.github.io/Sinter-site/

Sinter is a native C++ desktop app for Windows. You import any song, Sinter
splits it into vocals, drums, bass and other on your own GPU, and then you jam
with parts from different songs, all locked to one tempo and one key.

This repository is the app's showcase website. Its main feature is a demo you
can play in the browser: a cut-down version of the app's jam screen, loaded
with 16-bar clips that Sinter split and locked. The desktop app's source code
lives in a separate private repository.

![The Sinter jam screen](public/shots/jam.webp)

## Features

- **Playable web demo.** Pick 4 of 10 songs, then swap vocals, drums, bass and
  other between them on a 4×4 pad grid. Includes per-stem volume faders,
  section looping and three hold-to-apply effects (stutter, gate, tape stop).
  Every change lands on the next beat.
- **Interactive 3D sampler.** The hero section shows the app as a piece of
  studio hardware, rendered with three.js. It tilts toward the cursor and
  mirrors the demo's pads and beat while the demo plays.
- **Sample-accurate audio.** Uses the Web Audio API with a musical transport
  clocked from the `AudioContext`, so pad changes are scheduled by beat, not
  by timers.
- **Responsive and touch-ready.** On phones and tablets the jam panel
  restacks into one column, with large touch targets and no sideways
  scrolling. The 3D view renders at a lower resolution on mobile GPUs.
- **Light and dark looks.** Follows the system setting by default, remembers
  your pick, and is applied before first paint so the page doesn't flash.
- **Accessible.** Every control can be used from the keyboard, the screen
  text is announced to screen readers, and the page respects reduced-motion
  settings.

## Tech stack

| Area      | Tools                                             |
| --------- | ------------------------------------------------- |
| Framework | React 19, TypeScript, Vite                        |
| 3D        | three.js through react-three-fiber (lazy-loaded)  |
| Audio     | Web Audio API                                     |
| Styling   | CSS modules with design tokens                    |
| Quality   | Vitest, oxlint, strict TypeScript                 |
| Hosting   | GitHub Pages, deployed by GitHub Actions          |

## Getting started

You need Node.js 22 or newer.

```bash
npm ci
npm run dev        # dev server on http://localhost:5173
npm test           # unit tests (Vitest)
npm run lint       # oxlint
npm run build      # type-check, then build to dist/
npm run preview    # serve the production build locally
```

## Project structure

```
src/
  sections/   one component per page section, each with its own CSS module
  demo/       the web demo: song catalog, jam state, audio engine, jam panel
  hero3d/     the 3D sampler; every part is built from the app's own layout
  lib/        shared code: a small observable store, the musical transport,
              an error boundary
  look/       the light/dark look and its switch
  styles/     global CSS; tokens.css holds every colour and font
public/
  audio/      demo clips, one folder per song with four stem files
  fonts/      the app's fonts, with their licences
  shots/      screenshots of the desktop app
tools/
  make_clips.py   cuts the demo clips from the app's library and locks
                  them to 120 BPM in F# minor
```

## Architecture notes

- **State.** The jam state lives in a small observable store outside React.
  The panel, the audio engine and the 3D view all subscribe to the same
  store, so they stay in sync without prop drilling.
- **Timing.** `Transport` works out beats and bars from an injectable clock.
  In the browser that clock is the `AudioContext`, and in tests it is a
  fake, so the timing logic can be unit-tested.
- **Loading.** three.js is about 250 kB gzipped, so it is split into its own
  chunk and loaded after the page text appears. The 3D view stops rendering
  while it is off screen.
- **Audio.** Stem files are fetched and decoded only when a pad first needs
  them, and stay cached for the rest of the visit.

## Deployment

Every push to `main` runs `.github/workflows/pages.yml`. It runs the tests
and the linter, builds the site with the `/Sinter-site/` base path, and
publishes it to GitHub Pages.

## Credits

- The demo clips are short excerpts of songs by Daft Punk, used only to
  demonstrate the app. All rights belong to their owners.
- The desktop app uses Mel-Band RoFormer, HT Demucs, Beat This!, SongFormer,
  MuQ and MusicFM. Thanks to their authors.
- Fonts: Barlow Semi Condensed, Atkinson Hyperlegible, Share Tech Mono and
  Permanent Marker. Their licences are in `public/fonts/`.
