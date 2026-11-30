import asyncio, sys
from playwright.async_api import async_playwright
from pathlib import Path
import os
HERE = Path(__file__).resolve().parent
CHROME = os.environ.get('CHROME')
async def main():
    (HERE/'png').mkdir(exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=["--allow-file-access-from-files"])
        pg = await b.new_page(viewport={"width":1440,"height":900}, device_scale_factor=2)
        await pg.goto((HERE/"screens.html").as_uri())
        await pg.wait_for_timeout(800)
        for i in range(1,8):
            el = await pg.query_selector(f"#s{i}")
            await el.screenshot(path=str(HERE/"png"/f"s{i}.png"))
        await b.close()
asyncio.run(main())
