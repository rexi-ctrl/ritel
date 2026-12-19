const assert=require('node:assert/strict')
const html=require('node:fs').readFileSync('Ritel-Start.html','utf8')
const ui=Object.fromEntries([...html.matchAll(/ id=(\w+)/g)].map(m=>[m[1],{style:{},setAttribute(k,v){this[k]=v},scrollIntoView(){}}]))
ui.threshold.value='25'
require('node:vm').runInNewContext(html.split('<script>')[1].split('</script>')[0],{...require('./worker-mock'),innerWidth:360,innerHeight:800,document:{body:{scrollWidth:360},documentElement:{},getElementById:id=>ui[id]}})
assert.equal(ui.exit.textContent,'+1.10 SOL')
assert.equal(ui.hold.textContent,'-1.00 SOL')
assert.match(ui.out.textContent,/Exit PnL 1.10 SOL/)
let count=0
{
  for(let i=0;i<3;i++){
    ui['opt'+i].onclick()
    for(let threshold=5;threshold<=95;threshold+=5){
      ui.threshold.value=String(threshold);ui.threshold.oninput()
      const path=[[1,3,2.1,1.05,0],[1,3,2.1,4.2,6.3],[1,1.5,3,3.75,4.5]][i]
      const exit=path.find((n,k)=>n<=Math.max(...path.slice(0,k+1))*(1-threshold/100)+1e-10)??path.at(-1)
      const read=el=>Number(el.textContent.split(' ')[0].replace(',','.'))
      assert.equal(read(ui.exit),Number((exit-1).toFixed(3)))
      assert.equal(read(ui.hold),Number((path.at(-1)-1).toFixed(3)))
      ui.edit.onclick()
      assert.match(ui.out.textContent,/Hold PnL/)
      assert.match(ui.source.value,new RegExp('dip '+threshold+'%'))
      count++
    }
  }
}
ui.source.value='shill("gm");';ui.run.onclick()
assert.equal(ui.out.textContent,'gm')
ui.source.value='unknown;';ui.run.onclick()
assert.match(ui.out.textContent,/Unknown variable/)
console.log(count,'scenario/language combinations passed')
assert.match(ui.health.textContent,/Ready · 5\/5/)
assert.match(ui.roast.textContent,/Your device passed/)
ui.check.onclick()
assert.match(ui.report.value,/Editor worker PASS/)
assert.doesNotMatch(ui.report.value,/unknown;/)
assert.equal(ui.source.value,'unknown;')
assert.equal(ui.copyReport.disabled,false)
