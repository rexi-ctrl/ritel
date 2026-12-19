const assert=require('node:assert/strict')
const html=require('node:fs').readFileSync('Ritel-Playground.html','utf8')
const ids=Object.fromEntries([...html.matchAll(/ id=(\w+)/g)].map(m=>[m[1],{style:{},setAttribute(k,v){this[k]=v}}]))
ids.pick.value='trenches'
require('node:vm').runInNewContext(html.split('<script>')[1].split('</script>')[0],{...require('./worker-mock'),document:{getElementById:id=>ids[id]}})
assert.match(ids.out.textContent,/RITEL 9.00 SOL/)
ids.ast.onclick()
assert.equal(JSON.parse(ids.out.textContent)[0].kind,'cook')
ids.code.value='shill(4*5);'
ids.run.onclick()
assert.equal(ids.out.textContent,'20')
ids.pick.value='fibonacci'
ids.pick.onchange()
assert.match(ids.out.textContent,/9 34/)
ids.pick.value='trenches'
ids.pick.onchange()
assert.equal(ids.out.textContent,'20')
ids.code.value='shill(;'
ids.run.onclick()
assert.equal(ids.status.textContent,'ERROR')
ids.pick.value='gallery'
ids.pick.onchange()
assert.equal(ids.chart.hidden,false)
assert.match(ids.readout.textContent,/0.00 SOL · close/)
ids.cursor.value='3'
ids.cursor.oninput()
assert.match(ids.readout.textContent,/2.10 SOL · dip/)
ids.ast.onclick()
assert.equal(ids.chart.hidden,true)
ids.byte.onclick()
assert.match(ids.out.textContent,/RVM1/)
ids.engine.value='tree'
ids.engine.onchange()
assert.match(ids.out.textContent,/Wallet 0.00 SOL/)
ids.pick.value='portfolio'
ids.pick.onchange()
assert.match(ids.out.textContent,/Total 0.20 SOL/)
ids.code.oninput()
assert.equal(ids.out.textContent,'')
ids.demo.onclick()
assert.match(ids.out.textContent,/1234567890\.123456789/)
assert.equal(ids.panel.open,true)
ids.clear.onclick()
ids.run.onclick()
assert.match(ids.out.textContent,/E401/)
assert.equal(ids.record,undefined)
console.log('Playground checks passed')
const ink=require('../src/highlight')
assert.match(ink.html('bag a = 1 SOL; // hi'),/ink-comment/)
assert.match(ink.html('shill($RITEL);'),/ink-symbol/)
assert.doesNotMatch(ink.html('"<img>" // <script>'),/<img|<script/)
ids.code.value='bag a = "<img>";'
ids.code.oninput()
assert.match(ids.ink.innerHTML,/&lt;img&gt;/)
