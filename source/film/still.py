import asyncio, sys, os
from playwright.async_api import async_playwright
from pathlib import Path
HERE = Path(__file__).resolve().parent
CHROME = os.environ.get('CHROME')  # optional path to a Chrome binary
os.makedirs(HERE/'build', exist_ok=True)
frames=[int(x) for x in sys.argv[1:]]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=["--allow-file-access-from-files"])
        pg=await b.new_page(viewport={"width":1920,"height":1080})
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.goto((HERE/"film.html").as_uri()); await pg.wait_for_timeout(600)
        tot=await pg.evaluate("window.TOTAL"); print('total',tot)
        for F in frames:
            r=await pg.evaluate(f"window.renderFrame({F})")
            await pg.wait_for_timeout(50)
            await pg.screenshot(path=str(HERE/"build"/f"still_{F}.jpg"),type='jpeg',quality=80)
            print(F,r)
        print('errors',errs[:5])
        await b.close()
asyncio.run(main())
