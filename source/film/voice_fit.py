import json, subprocess, os
from pathlib import Path
HERE = Path(__file__).resolve().parent
FPS=30; LEAD=12; GAP=12; TAIL=21
SRC=str(HERE.parent/'narration'/'voice'); TR=str(HERE/'build'/'voice_trim'); os.makedirs(TR, exist_ok=True)
plan=json.load(open(HERE/'plan.json'))
MIN={'01':150,'02':190,'03':110,'04':262,'05':130,'06':165,'07':0,'08':0,'09':175,'10':290,'11':105,'12':310,'13':150}
# visual-switch constraints: line index -> earliest start frame; and min frames after it
CON={'07':(3,240,66),'08':(2,72,175)}
def dur(f): return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
out=[]; place=[]; T=0
for s in plan:
    sid=s['id']; starts=[]; t=LEAD; lens=[]
    for k,it in enumerate(s['items']):
        src=f"{SRC}/scene{sid}_line{k+1}.wav"; dst=f"{TR}/scene{sid}_line{k+1}.wav"
        # trim leading/trailing silence, resample to 48k stereo
        subprocess.run(['ffmpeg','-y','-v','error','-i',src,'-af','silenceremove=start_periods=1:start_threshold=-40dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-40dB:start_silence=0.06,areverse,aresample=48000','-ac','2',dst],check=True)
        n=round(dur(dst)*FPS); lens.append(n)
        if sid in CON and k==CON[sid][0] and t<CON[sid][1]: t=CON[sid][1]
        starts.append(t); t+=n+GAP
    total=starts[-1]+lens[-1]+TAIL
    if sid in CON: total=max(total, starts[CON[sid][0]]+CON[sid][2])
    total=max(total, MIN[sid])
    bounds=[0]+starts[1:]+[total]
    items=[{'t':it['t'],'d':(bounds[k+1]-bounds[k])/FPS,'v':it['v']} for k,it in enumerate(s['items'])]
    out.append({'id':sid,'title':s['title'],'items':items})
    for k in range(len(starts)): place.append((T+starts[k], f"{TR}/scene{sid}_line{k+1}.wav"))
    print(sid, 'frames', total, 'voice', sum(lens), 'starts', starts)
    T+=total
json.dump(out,open(HERE/'plan_voice.json','w'),indent=1)
json.dump(place,open(HERE/'build'/'voice_place.json','w'))
print('TOTAL', T, round(T/FPS,1),'s')
