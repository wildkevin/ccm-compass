#!/usr/bin/env bash
# Builds the explainer end to end: fit narration -> build page -> render scenes -> mix audio -> join.
set -euo pipefail
cd "$(dirname "$0")"
python3 voice_fit.py
python3 build.py
python3 render_all.py "$@"
python3 audio.py
ls build/scenes/*.mp4 | sort | sed "s|build/scenes/|file '|; s|$|'|" > build/scenes/list.txt
ffmpeg -y -v error -f concat -safe 0 -i build/scenes/list.txt -c copy build/video.mp4
ffmpeg -y -v error -i build/video.mp4 -i build/mix_full.wav  -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart build/ccm-compass.mp4
ffmpeg -y -v error -i build/video.mp4 -i build/mix_nobgm.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart build/ccm-compass-no-music.mp4
echo "Done: film/build/ccm-compass.mp4"
