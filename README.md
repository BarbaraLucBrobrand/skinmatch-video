# SkinMatch – LinkedIn promo video

**SkinMatch final version**: a 44-second, 4:5 (1080 × 1350, 30 fps) promo video for SkinMatch, built with [Remotion](https://www.remotion.dev/) from real screenshots of the app in `../skinmatch`.

## Output (`out/`)

| File | What it is |
| --- | --- |
| `skinmatch-linkedin.mp4` | The video: H.264 + AAC, with music and a female voiceover |
| `skinmatch-linkedin-thumbnail.png` | 1080 × 1350 cover image (logo scene, frame 168) |
| `skinmatch-linkedin.srt` | Captions to upload with the video on LinkedIn |
| `linkedin-post.txt` | Post text to go with the video |
| `stills/` | Check frames at 0, 3, 6, 12, 17, 24 and 29 s (from `npm run check`) |

## Setup

```bash
npm install
```

Node 18+ is needed. The first render downloads Remotion's headless Chrome.

## Re-render

```bash
npm run render      # out/skinmatch-linkedin.mp4
npm run thumbnail   # out/skinmatch-linkedin-thumbnail.png
npm run srt         # out/skinmatch-linkedin.srt
npm run check       # prints length, size and streams; saves stills to out/stills/
```

`npm run dev` opens Remotion Studio to preview and scrub through the video.

## Change the link

Edit `APP_URL` in `src/config.ts`, then run `npm run render` and `npm run srt`. The link is shown without `https://` in the last scene. Also update the link at the end of `out/linkedin-post.txt`.

## Swap the screenshots

The screenshots are in `public/screens/`. `layout.json` there records where the buttons, cards and the total sit, so the zooms and taps follow the screenshots automatically.

1. Start the app: `cd ../skinmatch && python3 -m http.server 8000`
2. In this folder: `npx playwright install chromium` (once), then `npm run screens`

The script answers the quiz as the example user (combination skin, shiny T-zone, dark spots and blackheads, 200–350 PLN, full routine; answers are listed at the top of `scripts/screenshots.mjs`). It saves the routine and ticks the first step on Home. Change `ANSWERS` there to film a different user. Then render again.

## Music and voiceover

`public/audio/soundtrack.wav` is played by `src/Video.tsx`. It is made by `scripts/make-audio.py`:

- **Music:** a calm ambient piece (soft pad, bells and a light breeze, 72 bpm, D major) that the script generates itself, so there are no licensing issues. It fades in and out and drops by about 7 dB while the voice speaks.
- **Voice:** a British female narrator (Microsoft Edge neural voice `en-GB-SoniaNeural`, normal speed), one line per scene, with light processing so it sounds natural rather than compressed. The lines and their start times are in `LINES` at the top of the script. You can change `VOICE` and `RATE` there too.
- The mix is set to -14 LUFS (the usual level for social video). `music.wav` and `voiceover.wav` are saved next to it as separate tracks.

To change it:

```bash
pip install numpy scipy pyloudnorm edge-tts   # once
python3 scripts/make-audio.py                 # needs internet for the voice
npm run render
```

To use your own music instead, mix it into `soundtrack.wav` or point `<Audio>` in `src/Video.tsx` at your file.

## Promo image in the last scene

Put `skinmatch-promo.png` in `public/` and set `USE_PROMO_IMAGE = true` in `src/config.ts`. It is shown blurred under an espresso layer.

## Where things are

| Path | What it does |
| --- | --- |
| `src/theme.ts` | Brand colours, fonts (Fraunces, Inter), scene start times, easing |
| `src/captions.json` | All caption text and timing (used by the video and the SRT) |
| `src/Video.tsx` | Puts the 9 scenes in order with crossfade / whip transitions |
| `src/scenes/` | One file per scene: Hook, LogoReveal, Quiz, Profile, Routine, Benefits, Chat (Ask SkinMatch), ShareCard (the SkinMatch card), CallToAction |
| `src/components/Phone.tsx` | Phone frame, camera push-ins, scrolling, tap indicator |
| `src/components/Caption.tsx` | Word-by-word captions with the pink marker highlight |
| `scripts/` | Screenshots (Playwright), SRT, frame check, soundtrack (`make-audio.py`) |

To change a caption, edit its text in `src/captions.json`. Keep it to one idea and at most 7 words per line. To retime a scene, change `SCENES` in `src/theme.ts`, together with the `from`/`to` frames in `captions.json` (at 30 fps, 1 s = 30 frames).
