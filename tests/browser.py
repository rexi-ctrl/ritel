"""Optional browser checks. Install Playwright and Chromium separately."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    page = browser.new_page(**pw.devices["Pixel 5"])
    issues = []
    page.on("pageerror", lambda e: issues.append(str(e)))
    page.on("request", lambda r: issues.append(r.url) if r.url.startswith("http") else None)
    page.set_default_timeout(5000)

    def fits():
        assert page.evaluate("document.body.scrollWidth <= innerWidth"), page.url

    def open_app(name):
        page.goto((root / f"Ritel-{name}.html").as_uri())
        for width in [320, 360, 393, 768]:
            page.set_viewport_size({"width": width, "height": 820})
            fits()
        page.set_viewport_size({"width": 360, "height": 820})

    open_app("Start")
    page.tap("#opt1")
    expect(page.locator("#out")).to_contain_text("5.30 SOL")
    page.tap("#learn")
    page.tap("#edit")
    page.fill("#source", "shill(42);")
    page.tap("#run")
    expect(page.locator("#out")).to_have_text("42")
    open_app("Fork")
    page.tap("#lock")
    expect(page.locator("#results")).to_be_visible()
    fits()
    open_app("Playground")
    page.select_option("#pick", "proof-of-regret")
    expect(page.locator("#out")).to_contain_text("6666 bps")
    page.evaluate("document.querySelector('#run').click();document.querySelector('#stop').click()")
    expect(page.locator("#out")).to_have_text("Run cancelled")
    page.fill("#code", "shill(3*7);")
    page.tap("#run")
    expect(page.locator("#out")).to_have_text("21")
    page.select_option("#pick", "conviction")
    expect(page.locator("#out")).to_contain_text("Your conviction exceeds your balance.")
    expect(page.locator("#ink .ink-symbol")).to_have_text("$RITEL")
    page.fill("#code", 'shill("<b>hello</b>");')
    assert page.locator("#ink b").count() == 0
    page.tap("#byte")
    expect(page.locator("#out")).to_contain_text("RVM1")
    page.tap("#panel summary")
    page.tap("#demo")
    expect(page.locator("#out")).to_contain_text("1234567890.123456789")
    open_app("Club")
    page.tap("#fight")
    page.tap("#fight")
    fits()
    page.tap("#tab1")
    for quote, expected in [("750000.00000001", "No signal"), ("750000.00000000", "Signal at 2026-01-01 00:00:02")]:
        csv = ("close_utc,close_usdt\n2026-01-01T00:00:01Z,1000000\n"
               f"2026-01-01T00:00:02Z,{quote}\n2026-01-01T00:00:03Z,760000")
        page.set_input_files("#localfile", {"name":"sample.csv","mimeType":"text/csv","buffer":csv.encode()})
        expect(page.locator("#m3")).to_be_visible()
        expect(page.locator("#stats")).to_contain_text(expected)
        fits()
        page.tap("#unload")
    print("Graveyard CSV signal boundary and second-level timing passed")
    for tab in range(6):
        page.tap("#tab"+str(tab))
        fits()
    for i in range(8):
        page.select_option("#pick", str(i))
        page.fill("#editor", page.text_content("details pre"))
        page.tap("#run")
        expect(page.locator("#out")).to_contain_text("Passed")
    assert not issues, issues
    print("Mobile Chromium emulation passed, no HTTP requests or page errors")
    browser.close()
