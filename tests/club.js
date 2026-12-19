const a=require('node:assert/strict'),lang=require('../src/ritel'),markets=require('../data/markets.json')
const c=require('../src/club')(lang,require('../src/challenge'),markets)
let runs=0
for(const seed of ['5203','9999','0000','8242']){
 const rule='dd >= 2500',other='price >= 3 SOL'
 const d=c.duel(seed,rule,other),swap=c.duel(seed,other,rule)
 a.deepEqual(d.wins,swap.wins.reverse())
 a.deepEqual(d.totals,swap.totals.reverse())
 a.equal(c.duel(seed,rule,rule).winner,0)
 a.deepEqual(d.rows.map(x=>x.series),swap.rows.map(x=>x.series))
 for(const src of d.programs)a.equal(lang.inspect(src,null,'tree').output,lang.run(src))
}
a.throws(()=>c.duel('5203','quote(A,6)>price','rekt'))
a.deepEqual(c.duel('5203','dd >= 2500','price >= 3 SOL').wins,[2,1])
a.equal(markets.reduce((s,m)=>s+m.rows.length,0),288)
for(const [index,m] of markets.entries()){
 const rows=m.rows
 a.ok(rows.every(([t,p],i)=>Number.isSafeInteger(p)&&p>0&&(!i||t>rows[i-1][0])))
 for(const from of [0,3,rows.length-10])for(const threshold of [1,10,25,50,75,100]){
  const r=c.backtest(m,from,rows.length-1,threshold)
  let peak=0,trigger=null
  for(const [i,[,p]] of r.rows.slice(0,-1).entries()){
   peak=Math.max(peak,p)
   if((peak-p)*100>=threshold*peak){trigger=i;break}
  }
  a.equal(r.signal,trigger)
  a.equal(r.i,trigger===null?r.rows.length-1:trigger+1)
  a.equal(lang.inspect(r.src,null,'tree').output,String(r.i))
  runs++
 }
 for(let k=0;k<24;k++){
  const shown=c.hidden(index,0,24,k)
  a.equal(shown.length,k+1)
  a.deepEqual(shown,c.hidden(index,0,24,23).slice(0,k+1))
 }
}
a.throws(()=>c.hidden(0,0,24,24))
a.throws(()=>c.backtest(markets[0],0,2,1.5))
a.equal(c.profile([]).style,'pending')
const held={at:3,last:3,ret:0,hold:0},early={at:1,last:3,ret:1,hold:0}
a.equal(c.profile([held,held,held]).style,'holder')
a.equal(c.profile([early,early,early]).style,'runner')
a.equal(c.profile([held,early,early]).style,'flex')
for(const [i,[draft,answer]] of c.lessons.entries()){
 a.equal(c.grade(i,draft).pass,false)
 a.equal(c.grade(i,answer).pass,true)
}
console.log('Club OK:',runs,'synthetic windows/thresholds, 72 replay prefixes, Arena, DNA, Academy')
a.equal(c.grade(6,'bag t=tape $A [1 SOL]; bullish rekt { maxDD(t); } shill(4000);').pass,false)
a.equal(c.grade(1,'bag n=3; bullish rekt { shill(n*2); } shill(6);').pass,false)
a.throws(()=>c.grade(6,'bullish rekt { maxDD(t); } shill(4000);'),/Unknown variable/)
// A single price unit must distinguish a threshold hit from a near miss.
for(const threshold of [1,25,50,75,99]){
 const peak=900000000000000
 const boundary=peak/100*(100-threshold)
 for(const unit of [-1,0,1]){
  const m={symbol:'LOCAL',venue:'Local CSV',rows:[[1,peak],[2,boundary+unit],[3,peak]]}
  const result=c.backtest(m,0,2,threshold)
  a.equal(result.i,2)
  a.equal(result.signal,unit>0?null:1)
  m.rows.push([4,peak])
  a.equal(c.backtest(m,0,3,threshold).i,unit>0?3:2)
 }
}
console.log('15 exact threshold and near-miss pairs passed')
