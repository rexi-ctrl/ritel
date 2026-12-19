const a=require('node:assert/strict'),lang=require('../src/ritel'),game=require('../src/challenge')(lang)
const base='bag gm=tape $RITEL [1 SOL,+100%,-50%];'
a.equal(lang.run(base+'bag b=fork gm [+20%];shill(ticks(gm),ticks(b),quote(b,3),maxDD(b));'),'3 4 1.20 SOL 5000')
a.equal(lang.run(base+'bag b=fork gm [-100%];bag c=fork b [+999%];shill(quote(c,4));'),'0.00 SOL')
a.throws(()=>lang.run(base+'bag b=fork gm [-101%];'),/100%/)
a.throws(()=>lang.run('bag x=1;bag y=fork x [+1%];'),/tape/)
a.equal(lang.run('bag fork=2;shill(fork);'),'2')
for(const input of ['quote(A,6)>price','entry;shill(1);','price','1/0 == 1','//ignore','shill(1)','step>=3 || quote(A,5)>price']) a.throws(()=>game.play('5203',input))
const format=n=>{const abs=n<0n?-n:n;return (n<0n?'-':'')+String(abs/1000000000n)+'.'+String(abs%1000000000n).padStart(9,'0').replace(/0{1,7}$/,'')+' SOL'}
let count=0
for(const seed of ['0010','9999','5203',...Array.from({length:32},(_,i)=>String(i*317%10000).padStart(4,'0'))]){
 const visible=game.preview(seed)
 for(const rule of ['dd >= 2500','price >= 3 SOL','rekt','price < prev && dd >= 1500','based']){
  const {source,rows}=game.play(seed,rule)
  const text=rows.map(r=>r.name+' '+r.step+' '+format(r.net)+' '+format(r.hold)).join('\n')
  for(const engine of ['vm','tree']) a.equal(lang.inspect(source,null,engine).output,text)
  for(const r of rows){
   a.deepEqual(r.tape.slice(0,4),visible)
   a.equal(r.tape.length,7)
   if(rule==='rekt')a.equal(r.net,r.hold)
   if(rule==='based')a.equal(r.step,3)
   if(rule==='dd >= 2500'){
    const idx=r.tape.findIndex((p,i)=>i>=3&&4n*p<=3n*r.tape.slice(0,i+1).reduce((x,y)=>x>y?x:y))
    a.equal(r.step,idx===-1?6:idx)
   }
  }
  count++
 }
}
const html=require('node:fs').readFileSync('Ritel-Fork.html','utf8')
const ui=Object.fromEntries([...html.matchAll(/ id=(\w+)/g)].map(m=>[m[1],{setAttribute(k,v){this[k]=v}}]))
ui.seed.value='5203';ui.rule.value='dd >= 2500'
require('node:vm').runInNewContext(html.split('<script>')[1].split('</script>')[0],{document:{documentElement:{},getElementById:id=>ui[id]}})
a.equal(ui.results.hidden,true)
ui.lock.onclick()
a.equal(ui.results.hidden,false)
a.equal(ui.rule.disabled,true)
a.match(ui.rows.innerHTML,/0[.]7043/)
a.match(ui.rows.innerHTML,/3[.]755</)
ui.lock.onclick();ui.p2.onclick();ui.lock.onclick()
a.match(ui.lesson.textContent,/match HODL/)
ui.newSeed.onclick();a.equal(ui.results.hidden,true)
ui.rule.value='quote(A,6)';ui.lock.onclick();a.equal(ui.results.hidden,true)
console.log(count,'challenge cases, fork semantics and UI passed')
