# Next.js series — video renderer

Remotion 4 project that renders the videos of an English Next.js series (1920×1080, 30 fps).
Only the picture is rendered here. The voice track is added afterwards, outside this repo.

## Cloud render (GitHub Actions)
Actions → **render** → Run workflow → pick the composition (e.g. `V01R`) and the number of parts.
The frames are split into parts that render in parallel; a final job joins them into
`<ID>-video-only.mp4` (artifact). The frame count comes from `public/lessons/<ID>/timing.json`.

## Adding a video
Each video has its source in `src/lessons/<ID>/` and its timing plus capture images in
`public/lessons/<ID>/`. `public/lessons/` is ignored by default: re-include each file the
video uses in `.gitignore`, then register the composition in `src/Root.tsx`.

The capture images are screenshots of a small demo app ("Event Desk") with made-up data.

Fonts: Inter and JetBrains Mono (SIL Open Font License 1.1), loaded from `public/fonts`,
so a render never needs the internet for fonts.
