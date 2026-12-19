"""Capture real CLI text in a portrait terminal frame, using the local syntax highlighter."""
from pathlib import Path
from html import escape
import os
import subprocess
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]

def cli(*args, status=0):
    p = subprocess.run(['node', 'bin/ritel.js', *args], cwd=root, text=True, capture_output=True)
    assert p.returncode == status, p.stderr
    return (p.stderr if status else p.stdout).rstrip()

version = cli('--version')
source = (root/'examples/regret.ritel').read_text().rstrip()
result = cli('demo')
failure = cli('demo', 'conviction', status=1)
assert 'Your conviction exceeds your balance.' in failure
assert result == 'Screenshot: 10.00 SOL\nWallet:     0.00 SOL'

def highlight(text):
    return subprocess.check_output(['node','-e',
        "process.stdout.write(require('./src/highlight').html(require('node:fs').readFileSync(0,'utf8')))"],
        cwd=root, input=text, text=True)

def diagnostic(line):
    if 'buy(' in line:
        return highlight(line)
    if line.startswith('E201') or '^' in line:
        return '<b>'+escape(line)+'</b>'
    if line.startswith('Rito >'):
        return '<strong>'+escape(line)+'</strong>'
    if line.startswith('Hint >'):
        return '<span>'+escape(line)+'</span>'
    return escape(line)

def block(cmd, output):
    return '<section><div><strong>❯</strong> '+escape(cmd)+'</div><pre>'+output+'</pre></section>'

markup = """<!doctype html><meta charset=utf-8><style>
*{box-sizing:border-box}
body{margin:0;background:radial-gradient(ellipse at 9% 0,#425635,transparent 58%),linear-gradient(135deg,#17211c,#332840);padding:60px;color:#f3f5f1;font:49px/1.24 'DejaVu Sans Mono'}
main{display:flex;flex-direction:column;height:1880px;border-radius:34px;background:#0e1315;border:2px solid #596461;box-shadow:0 20px 42px #0006;overflow:hidden}
header,footer{display:flex;align-items:center;justify-content:space-between}
header{padding:25px 51px;background:#1b2123;border-bottom:2px solid #38413e;font-size:32px;color:#b8c6c0}
u{width:21px;height:21px;background:#ff8a77;box-shadow:35px 0 #ffd178,70px 0 #bafa74;border-radius:50%;margin-right:70px}
article{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;padding:0 55px}
section{font-size:48px}
section>div{font-weight:bold}
pre{font:inherit;margin:13px 0 0;color:#d8e2df}
section:nth-child(2) pre{font-size:56px;font-weight:bold}
section:last-child pre{font-size:48px}
strong,.ink-string,.ink-symbol{color:#bdf978}
b{font-weight:normal;color:#ff937e}
.ink-keyword{color:#c4a3ff}.ink-call{color:#82ddec}.ink-amount{color:#ffd38a}
span{color:#b3c1c3}
footer{height:120px;margin:0 54px;border-top:2px solid #313b39;font-size:29px;color:#aab8b5}
label{font-size:47px;font-weight:bold;letter-spacing:-3px;color:#f7f6ea}
img{width:80px;vertical-align:middle;margin-right:16px}
</style><main><header><u></u>~/ritel<span>v"""+escape(version)+"""</span></header><article>"""
markup += block('cat examples/regret.ritel',highlight(source))
markup += block('node bin/ritel.js demo',escape(result).replace('10.00 SOL','<strong>10.00 SOL</strong>').replace(' 0.00 SOL',' <b>0.00 SOL</b>'))
markup += block('node bin/ritel.js demo conviction','\n'.join(map(diagnostic,failure.splitlines())))
markup += """</article><footer><label><img src="rito-small.png">ritel<strong>_</strong></label>SOLANA TRENCHES  /  LOCAL SIMULATION</footer></main>"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    page=browser.new_page(viewport={"width":1600,"height":2000})
    page.goto((root/'mascot'/'README.md').as_uri())
    page.set_content(markup)
    assert page.evaluate("document.querySelector('img').naturalWidth > 0")
    assert page.locator('pre').all_text_contents()==[source,result,failure]
    assert page.evaluate("Array.from(document.querySelectorAll('pre,section,main')).every(e=>e.scrollWidth<=e.clientWidth && e.scrollHeight<=e.clientHeight+1)")
    page.screenshot(path=root/'mascot'/'terminal.png')
    browser.close()
