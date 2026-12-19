"""Optional touch and keyboard checks on local files. No hosted resources."""
from pathlib import Path
from tempfile import TemporaryDirectory
import os
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
url = (root / "Ritel-Start.html").as_uri()

with sync_playwright() as pw, TemporaryDirectory() as tmp:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    for width in [320, 360, 393, 426, 430, 768]:
        page = browser.new_page(is_mobile=True, has_touch=True, viewport={"width":width,"height":805})
        problems = []
        page.on("pageerror", lambda err: problems.append(str(err)))
        page.on("request", lambda req: problems.append(req.url) if req.url.startswith("http") else None)
        page.set_default_timeout(4000)
        page.add_init_script("""Object.defineProperty(navigator,'clipboard',{value:{
            writeText:async text=>{window.copied=text}
        }})""")
        page.goto(url)
        expect(page.locator("#health")).to_contain_text("Ready · 5/5")
        expect(page.locator("#device")).to_be_hidden()
        def fits():
            assert page.evaluate("document.body.scrollWidth<=innerWidth"), width
        fits()
        expect(page.locator("#exit")).to_have_text("+1.10 SOL")
        page.tap("#next")
        expect(page.locator("#hold")).to_have_text("+5.30 SOL")
        page.tap("#next")
        expect(page.locator("#exit")).to_have_text("+5.30 SOL")
        page.tap("#next")
        draft = page.input_value("#source").replace("dip 40%", "dip 25%")
        page.fill("#source",draft)
        page.tap("#run")
        expect(page.locator("#notice")).to_contain_text("paper hands")
        expect(page.locator("#out")).to_contain_text("Exit PnL 1.10 SOL")
        fits()
        page.set_viewport_size({"width":800,"height":width})
        expect(page.locator("#source")).to_have_value(draft)
        fits()
        page.set_viewport_size({"width":width,"height":805})
        page.tap("#reset")
        expect(page.locator("#source")).to_have_value(draft)
        with page.expect_download() as download:
            page.tap("#download")
        path = Path(tmp) / "draft.ritel"
        download.value.save_as(path)
        assert path.read_text()==draft
        page.reload()
        page.tap("#studioTitle")
        page.set_input_files("#fileLoad",str(path))
        expect(page.locator("#statusbar")).to_contain_text("Review before pressing Run")
        expect(page.locator("#source")).to_have_value(draft)
        expect(page.locator("#out")).to_contain_text("Press Run")
        page.tap("#run")
        expect(page.locator("#out")).to_contain_text("Hold PnL 5.30 SOL")
        page.set_input_files("#fileLoad",{"name":"big.ritel","mimeType":"text/plain","buffer":b"x"*50001})
        expect(page.locator("#notice")).to_contain_text("50,000")
        expect(page.locator("#source")).to_have_value(draft)
        page.tap("#health")
        expect(page.locator("#roast")).to_contain_text("Your trading skills remain unverified.")
        page.tap("#check")
        expect(page.locator("#copyReport")).to_be_enabled()
        page.tap("#copyReport")
        expect(page.locator("#feedback")).to_contain_text("Copied")
        assert "Editor worker PASS" in page.evaluate("window.copied")
        page.tap("#more summary")
        fits()
        with page.expect_download() as report:
            page.tap("#exportReport")
        report.value.save_as(Path(tmp)/"report.txt")
        text = (Path(tmp)/"report.txt").read_text()
        assert text==page.evaluate("window.copied") and "bag chart" not in text and "FAIL" not in text
        expect(page.locator("#source")).to_have_value(draft)
        page.tap("#closeCheck")
        expect(page.locator("#device")).to_be_hidden()
        assert not problems,problems
        page.close()
        print("First edit, rotation, file round trip and device report passed at",width)
    page=browser.new_page()
    page.add_init_script("window.Worker = undefined")
    page.goto(url)
    page.locator("#threshold").focus()
    page.keyboard.press("ArrowRight")
    expect(page.locator("#percent")).to_have_text("30%")
    expect(page.locator("#health")).to_contain_text("Limited · 4/5")
    page.click("#health")
    page.click("#check")
    assert "UNAVAILABLE" in page.input_value("#report")
    expect(page.locator("#advice")).to_contain_text("chart still works")
    page.click("#q40")
    expect(page.locator("#exit")).to_have_text("+0.05 SOL")
    print("Keyboard adjustment and worker-unavailable fallback passed")
    page.close()
    for width in [320,360,430]:
        page=browser.new_page(viewport={"width":width,"height":805},has_touch=True,is_mobile=True)
        page.add_init_script("""Object.defineProperty(navigator,'clipboard',{value:{
             writeText:async()=>{throw Error('blocked')}
        }})""")
        page.goto(url)
        page.tap('#health')
        page.tap('#copyReport')
        expect(page.locator('#feedback')).to_contain_text('blocked')
        expect(page.locator('#report')).to_be_visible()
        assert page.eval_on_selector('#report','e=>e.selectionStart===0 && e.selectionEnd===e.value.length')
        assert page.evaluate("document.body.scrollWidth<=innerWidth")
        page.close()
    print("Copy, privacy, draft retention, file fallback and clipboard denial passed")
    page=browser.new_page()
    page.add_init_script("window.Worker=class{postMessage(){} terminate(){}}")
    page.goto(url)
    expect(page.locator('#health')).to_contain_text('Limited · 4/5',timeout=6000)
    assert 'TIMEOUT' in page.input_value('#report')
    page.evaluate("() => {window.Worker=class{postMessage(){this.onmessage({data:{result:{output:'wrong'}}})} terminate(){}}}")
    page.click('#health')
    page.click('#check')
    assert 'Editor worker FAIL' in page.input_value('#report')
    print("Timeout and incorrect worker response detected")
    browser.close()
