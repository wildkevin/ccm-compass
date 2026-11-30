# Source for the overview page and video

The published site is `index.html`, `assets/` and `video/` one level up. This folder holds everything used to make it.

| Folder | What's in it |
|---|---|
| `page/` | Design notes for the overview page. The page itself is plain HTML (`../index.html`); edit it directly. |
| `wireframes/` | The seven product screens as HTML and CSS. `shot.py` exports them to PNG. They're also used inside the video. |
| `film/` | The video. Each frame is drawn by `film.js` in a browser, captured, and encoded per scene. |
| `narration/` | The script, the voice recordings (one file per line) and `make_voice.py` for generating them with Ollama Phonon. |
| `audio/` | Where the sound effects and music go. They're licensed, so download them first: see `audio/SOURCES.md`. |
| `fonts/` | DM Sans (SIL Open Font Licence). |

## What you need
- Python 3.10+, `pip install playwright`, then `playwright install chromium` (or set `CHROME` to a Chrome binary)
- ffmpeg

## Rebuild the video
```bash
./film/make_video.sh          # all scenes, about 15 minutes
./film/make_video.sh 04 07    # only re-render scenes 04 and 07, then re-join
```
Output goes to `film/build/ccm-compass.mp4` (with music) and `ccm-compass-no-music.mp4`. Copy the first to `../video/ccm-compass.mp4` to publish it.

How it fits together:
1. `film/plan.json` – the scenes and their narration lines.
2. `film/voice_fit.py` – trims each recording and sets every scene's length to fit the voice (writes `plan_voice.json`).
3. `film/build.py` – combines `film.tpl.html`, `film.js` and the wireframes into `film/film.html`.
4. `film/render_all.py` – draws every frame (`window.renderFrame(n)`), JPEG at quality 92, one H.264 file per scene.
5. `film/audio.py` – mixes narration, sound effects (cue table at the top) and music, with the music ducked under the voice.

Check single frames while editing: `python3 film/build.py && python3 film/still.py 100 2000` writes `film/build/still_*.jpg`. Open `film/film.html` in a browser to scrub it live.

## Change the narration
Edit `narration/script.txt` and the matching lines in `film/plan.json`, record the new lines into `narration/voice/` with the same file names (`scene07_line2.wav`), then run `make_video.sh`. Captions for the site (`../video/ccm-compass.vtt`) follow the same timings.

## Update the wireframes
Edit `wireframes/screens.html` and run `python3 wireframes/shot.py`. Copy the PNGs to `docs/images/` on `main` if the build docs should follow.
