import asyncio, os, subprocess, sys, json, time
from playwright.async_api import async_playwright
from pathlib import Path
HERE = Path(__file__).resolve().parent
CHROME = os.environ.get('CHROME')  # optional path to a Chrome binary
OUT=str(HERE/'build'/'scenes'); os.makedirs(OUT,exist_ok=True)
only=sys.argv[1:]  # optional scene ids
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=["--allow-file-access-from-files"])
        pg=await b.new_page(viewport={"width":1920,"height":1080})
        await pg.goto((HERE/"film.html").as_uri()); await pg.wait_for_timeout(800)
        scenes=await pg.evaluate("window.SCENES.map(s=>({id:s.id,start:s.start,dur:s.dur}))")
        for s in scenes:
            if only and s['id'] not in only: continue
            d=f"{OUT}/f{s['id']}"; os.makedirs(d,exist_ok=True); t=time.time()
            for i in range(s['dur']):
                await pg.evaluate(f"window.renderFrame({s['start']+i})")
                await pg.screenshot(path=f"{d}/{i:05d}.jpg",type='jpeg',quality=92)
            tmp=f"{OUT}/{s['id']}.tmp.mp4"
            r=subprocess.run(['ffmpeg','-y','-v','error','-framerate','30','-i',f'{d}/%05d.jpg','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p',tmp])
            if r.returncode==0: os.replace(tmp,f"{OUT}/{s['id']}.mp4")
            print(s['id'], s['dur'], round(time.time()-t,1), flush=True)
        await b.close()
asyncio.run(main())
