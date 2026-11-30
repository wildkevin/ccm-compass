"""Generate the CCM Compass narration with Ollama Phonon, one WAV per line.

Usage (in the folder that holds the narration script):
    python3 make_voice.py
    python3 make_voice.py --model phonon:40m-en --voice Zoey   # optional: another model/voice

Output: a "voice" folder with scene01_line1.wav, scene01_line2.wav, ... Zip it and send it back.
"""
import argparse, pathlib, re, subprocess

p = argparse.ArgumentParser()
p.add_argument("--script", default="CCM Compass - Video narration script.txt")
p.add_argument("--model", default="phonon")
p.add_argument("--voice", default=None)
a = p.parse_args()

# Spoken forms for words TTS tends to misread. Captions keep the written form.
SAY = {"FAA": "F. A. A.", "Jira": "Jeera"}

out = pathlib.Path("voice")
out.mkdir(exist_ok=True)
scene, n = None, 0
for raw in open(a.script, encoding="utf-8"):
    line = raw.strip()
    m = re.match(r"SCENE (\d+)", line)
    if m:
        scene, n = m.group(1), 0
        continue
    if not scene or not line:
        continue
    n += 1
    text = line
    for k, v in SAY.items():
        text = re.sub(rf"\b{k}\b", v, text)
    target = out / f"scene{scene}_line{n}.wav"
    cmd = ["ollama", "run", a.model] + (["--voice", a.voice] if a.voice else []) + [text]
    with open(target, "wb") as fh:  # redirected output makes Ollama write a WAV file
        subprocess.run(cmd, stdout=fh, check=True)
    print(target)
print("Done. Zip the 'voice' folder and send it back.")
