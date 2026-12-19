const r=require('../src/ritel'),a=require('node:assert/strict')
const s='bag t=tape $A [1 SOL,+100%,-50%,-50%,+300%];'
for(const engine of ['tree','vm']){
 const check=tail=>r.inspect(s+tail,null,engine).output
 a.equal(check('shill(peakStep(t),regret(t,3),hopium(t,3));'),'1 1.50 SOL 3333')
 a.equal(check('shill(hopium(t,0),regret(t,4));'),'0 0.00 SOL')
 a.equal(check('shill(ticks(devLeft(t)),ticks(t),quote(devLeft(t),5));'),'6 5 0.00 SOL')
 a.match(check('shill(roast(t,0));'),/personally/)
 a.match(check('shill(roast(t,1));'),/bug report/)
 a.match(check('shill(roast(devLeft(t),5));'),/screenshot/)
 a.throws(()=>check('hopium(t,-1);'),/Index/)
 a.throws(()=>check('regret(t,5);'),/Index/)
 a.throws(()=>check('peakStep(1);'),/tape/)
}
console.log('Rito retrospective measures OK on both engines')
