const assert=require('node:assert/strict')
const {run,inspect,parse}=require('../src/ritel')
const fs=require('node:fs')
const demo=name=>fs.readFileSync('examples/'+name+'.ritel','utf8')
const play=(moves,rule)=>run('replay tape $RITEL [1 SOL, '+moves+'] { '+rule+' }')
assert.equal(run(demo('duel')),'Exit on dip 1.10 SOL\nHold to close -1.00 SOL')
const data=inspect(demo('gallery'))
assert.deepEqual(data.trace.frames.map(x=>x.price),['1000000000','2000000000','3000000000','2100000000','840000000','1050000000','0'])
assert.equal(data.trace.frames[5].events[0],'reclaim')
assert.equal(play('-25%, -10%, +100%, -25%','dip 25% => shill(step);'),'1\n4')
assert.equal(play('+100%, -50%, +100%','ath => shill(step);'),'1')
assert.equal(play('-50%, +100%, +10%','reclaim 1 SOL => shill(step);'),'2')
assert.equal(play('-100%, +100%','dip 100% => shill(step); close => shill(price);'),'1\n0.00 SOL')
assert.equal(play('-0.01%','dip 0.01% => shill(dd);'),'1')
assert.equal(play('+10%','ath => shill(peak); close => shill(prev);'),'1.10 SOL\n1.00 SOL')
assert.equal(run('replay tape $A [1 SOL] {open => shill(step); close => shill(ticker);}'),'0\n$A')
assert.equal(run('bag price=7; replay tape $A [1 SOL] {each => shill(price);} shill(price);'),'1.00 SOL\n7')
assert.equal(run('bag replay=5; bag tape=2; shill(replay%tape);'),'1')
assert.equal(run('replay tape $A [0.000000003 SOL,-50%] {close => shill(price);}'),'0.000000001 SOL')
assert.equal(parse(demo('gallery'))[1].kind,'replay')
assert.equal(run('bag n=0; replay tape $A [1 SOL,+5%] {each => n=n+1;} shill(n);'),'2')
const bad=[
['bag t=tape $A [1 SOL,-101%];',/100%/],
['bag t=tape $A [1 SOL,+1.222%];',/decimal/],
['bag t=tape $A [1 SOL,5%];',/signed/],
['bag t=tape $A [0 SOL];',/positive/],
['bag t=tape $A [1];',/positive/],
['replay tape $A [1 SOL] { dip 0% => shill(1); }',/threshold/],
['replay tape $A [1 SOL] { reclaim 1 => shill(1); }',/SOL/],
['bag t=2; replay t {open => shill(1);}',/tape/],
['replay tape $A [1 SOL] { moon => shill(1); }',/Event/],
['replay tape $A [1 SOL] {}',/event/],
['bag t=tape $A [1 SOL];shill(t+t);',/replay/],
['replay tape $A [1 SOL] { each => shill(price); } shill(step);',/Unknown variable/]]
for(const [src,pattern] of bad) assert.throws(()=>run(src),pattern)
console.log(15+bad.length,'replay checks passed')
