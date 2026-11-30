"""Builds the SFX bed (and optional BGM) from a declarative cue table. Frames are relative to scene starts."""
import json, subprocess, sys, os
from pathlib import Path
HERE = Path(__file__).resolve().parent
A = str(HERE.parent / 'audio')  # see ../audio/SOURCES.md
FPS = 30
plan = json.load(open(HERE/'plan_voice.json'))
S, t = {}, 0
for s in plan:
    items = [round(i['d'] * FPS) for i in s['items']]
    acc, ats = 0, []
    for n in items: ats.append(acc); acc += n
    S[s['id']] = {'start': t, 'dur': acc, 'ats': ats, 'vis': [i['v'] for i in s['items']]}
    t += acc
TOTAL = t
def sw(sid, vis):
    s = S[sid]
    for a, v in zip(s['ats'], s['vis']):
        if v == vis: return a
    return s['dur']
OUT_OFFSET = 1  # AAC priming compensation (~1.3f), S5
F = lambda sid, off: S[sid]['start'] + off - OUT_OFFSET
# (frame, file, volume, max_frames or None) - each line names the picture moment it sits on
CUES = [
    (F('01', 10), 'transition/swoosh-slow.mp3', .18, 60),            # mark + wordmark blur-slide in
    (F('02', 10), 'transition/wind-pass-vibrate.mp3', .22, 160),      # multiplane drift
    (F('03', 32), 'text/marker-pen-line.mp3', .5, 30),                # marker underline stroke
    (F('04', 30), 'transition/air-woosh-deep.mp3', .38, None),        # push-in to composer
    (F('04', 60), 'light/shimmer-sparkle-sweep.mp3', .22, 45),        # beam lap 1
    (F('04', 128), 'impact/hit-weak.mp3', .28, None),                 # reseat
    (F('04', 168), 'transition/swoosh-slow.mp3', .16, 80),            # pull back to chat
    (F('05', 8), 'text/pencil-write-short.mp3', .3, 45),              # traces run (staggered)
    (F('05', 28), 'text/marker-pen-line.mp3', .22, 30),
    (F('06', 0), 'ui/switch-tap.mp3', .3, None),                      # Grace's message lands
    *[(F('06', c), 'ui/pop.mp3', v, None) for c, v in zip([56, 70, 84, 98, 112], [.34, .31, .28, .25, .22])],  # idea fields stream in
    (F('06', 140), 'ui/switch-click-quick.mp3', .35, None),           # Submit idea ready
    (F('07', 22), 'camera/ui-zoom-in.mp3', .3, None),                 # push to spec
    (F('07', 46), 'data/data-scan.mp3', .26, 130),                    # scan line sweeps
    (F('07', 188), 'transition/swoosh-quick.mp3', .25, None),         # glide to policy checks
    (F('07', 222), 'impact/hit-weak.mp3', .3, None),                  # model risk flag
    (F('07', sw('07', 'img:s4') + 27), 'camera/click-camera.mp3', .5, None),  # Approve pressed
    (F('07', sw('07', 'img:s4') + 36), 'impact/bass-hit-short.mp3', .32, None),  # Agreed stamp lands
    *[(F('08', c + 22), f, v, None) for c, f, v in [(6, 'paper/paper-slide.mp3', .34), (26, 'impact/hit-weak.mp3', .28), (46, 'paper/paper-slide.mp3', .24)]],  # Teams cards land
    (F('08', sw('08', 'img:s5')), 'data/data-compute.mp3', .22, 62),  # odometer rolls
    (F('08', sw('08', 'img:s5') + 61), 'impact/hit-weak.mp3', .25, None),  # digits lock
    *[(F('09', c), 'ui/pop.mp3', v, None) for c, v in zip([36, 50, 63, 77], [.32, .29, .26, .23])],  # checklist items find place
    *[(F('10', w), 'transition/swoosh-quick.mp3', .14, None) for w in [36, 104, 172, 240]],  # camera flies
    *[(F('10', w), 'ui/switch-click-quick.mp3', .32, None) for w in [70, 138, 206, 274]],   # cursor clicks
    (F('11', 12), 'transition/whoosh-big.mp3', .4, None),             # page flips
    (F('11', 20), 'light/light-transition-magic.mp3', .22, 40),       # edge bloom
    (F('11', 52), 'impact/hit-weak.mp3', .26, None),                  # tiles appear together
    (F('11', 62), 'light/sparkle-touch.mp3', .28, None),              # pipes connect together
    (F('12', 12), 'transition/warp-slide.mp3', .3, 92),               # timeline travel
    (F('12', 104), 'impact/impact-zoom-quick.mp3', .32, None),        # hard stop + push
    (F('12', 230), 'transition/swoosh-slow.mp3', .16, 70),            # pull back to full plan
    (F('13', 0) - 94, 'riser/riser-cine.mp3', .36, 144),              # riser into the close
    (F('13', 4), 'transition/wind-woosh-throw.mp3', .22, None),       # elements fly in
    (F('13', 50), 'impact/impact-deep-whoosh.mp3', .5, None),         # wordmark lands (peak)
    (F('13', 62), 'light/sparkle.mp3', .28, None),                    # sparkle tail
]

def build(out, bgm=True, voice=True):
    ins, flt = [], []
    for i, (fr, f, v, mx) in enumerate(CUES):
        ins += ['-i', f'{A}/sfx/{f}']
        trim = f'atrim=0:{mx / FPS:.3f},' if mx else ''
        ms = max(0, int(fr / FPS * 1000))
        flt.append(f'[{i}:a]{trim}aformat=sample_rates=48000:channel_layouts=stereo,volume={v * (.8 if voice else 1)},adelay={ms}|{ms}[s{i}]')
    n = len(CUES); T = TOTAL / FPS
    flt.append(f"{''.join(f'[s{i}]' for i in range(len(CUES)))}amix=inputs={len(CUES)}:normalize=0:duration=longest,apad,atrim=0:{T:.3f}[sfx]")
    mix = ['[sfx]']
    if voice:
        place = json.load(open(HERE/'build'/'voice_place.json'))
        for j, (fr, f) in enumerate(place):
            ins += ['-i', f]; ms = int(fr / FPS * 1000)
            flt.append(f'[{n + j}:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay={ms}|{ms}[v{j}]')
        flt.append(f"{''.join(f'[v{j}]' for j in range(len(place)))}amix=inputs={len(place)}:normalize=0:duration=longest,apad,atrim=0:{T:.3f},loudnorm=I=-16:TP=-1.5:LRA=7,aresample=48000,asplit=2[nar][key]")
        n += len(place); mix.append('[nar]')
    if bgm:
        ins += ['-stream_loop', '-1', '-i', f'{A}/bgm/bgm-tech-house.mp3']
        flt.append(f'[{n}:a]atrim=0:{T:.3f},aformat=sample_rates=48000:channel_layouts=stereo,volume={0.09 if voice else 0.10},afade=t=in:st=0:d=2,afade=t=out:st={T - 3:.3f}:d=3[bg0]')
        if voice:
            flt.append('[bg0][key]sidechaincompress=threshold=0.03:ratio=5:attack=40:release=500[bg]')
        else:
            flt.append('[bg0]anull[bg]')
        mix.append('[bg]')
    elif voice:
        flt.append('[key]anullsink')
    flt.append(f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0:duration=longest,atrim=0:{T:.3f},alimiter=limit=0.95[out]")
    cmd = ['ffmpeg', '-y', '-v', 'error', *ins, '-filter_complex', ';'.join(flt), '-map', '[out]', '-c:a', 'pcm_s16le', out]
    subprocess.run(cmd, check=True)

if __name__ == '__main__':
    build(str(HERE/'build'/'mix_full.wav'), bgm=True, voice=True)
    build(str(HERE/'build'/'mix_nobgm.wav'), bgm=False, voice=True)
    print('audio ok', TOTAL)
