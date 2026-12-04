# Space Hackerz promo video

`space-hackerz-promo.mp4` is a ~26-second trailer (1280x720, h264 + AAC, ~2.3 MB):
title card, campaign map, mission intro, 3D habitat gameplay, mission operations,
Astro-AI panel, Learn and Challenges screens, end card. Background music is the
generative "menu" ambient bed from the audio engine, rendered offline to WAV and
muxed in. No voiceover. The home screen is intentionally not in the video.

## How it was made

1. `scripts/capture-promo-frames.mjs` - Playwright script that plays through the
   start of the game and screenshots each screen (software WebGL via SwiftShader).
2. `scripts/render-promo-music.mjs` - renders the audio engine's `menu` music
   profile through an OfflineAudioContext and writes `menu.wav`.
3. `scripts/build-promo-video.sh` - ffmpeg: zoompan on each still, crossfades,
   drawtext captions and title cards, muxes the WAV with a fade-out.

## Regenerating

```
npx vite --port 8101 &
PLAYWRIGHT_BROWSERS_PATH=$HOME/.cache/ms-playwright node scripts/capture-promo-frames.mjs /tmp/promo
# (for music, run the dev server on the audio branch and render menu.wav into /tmp/promo)
bash scripts/build-promo-video.sh
```

Paths in the scripts assume the frames/WAV live in /tmp/promo; adjust as needed.

## Notes / caveats

- Frames were rendered with software GL (SwiftShader), so lighting is flatter
  than on a real GPU.
- The music comes from the `feature/audio` branch; if that branch changes, the
  rendered track should be re-rendered.
- The gameplay frames show mission 1's scripted low-power start; that is level
  design, not a bug.
