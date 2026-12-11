"""Rasteriza o SVG no Chromium usando Playwright para desenvolvimento."""
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).parent
svg = (root / 'deer.svg').read_text()
with sync_playwright() as engine:
    from shutil import which
    browser = engine.chromium.launch(executable_path=which('chromium'))
    page = browser.new_page()
    for size, name in [(180,'apple-touch-icon'), (192,'192'), (512,'512'), (512,'maskable')]:
        page.set_viewport_size(dict(width=size, height=size))
        page.set_content('<style>body{margin:0}svg{display:block}</style>'+svg)
        if name == 'maskable':
            page.locator('#face').evaluate("g=>g.setAttribute('transform','translate(36 36) scale(.76)')")
        page.screenshot(path=str(root / (name+'.png')))
    browser.close()
