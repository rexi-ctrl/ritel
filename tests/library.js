const {run}=require('../src/ritel'),a=require('node:assert/strict')
let count=0
function check(code,want){
  if(typeof want==='string') a.equal(run(code),want)
  else a.throws(()=>run(code),want)
  count++
}
const setup='bag w=portfolio(5 SOL);bag b=buy(w,100 $RITEL,0.02 SOL);'
check(setup+'shill(cash(w),cash(b),equity(b));','5.00 SOL 3.00 SOL 5.00 SOL')
check(setup+'shill(holdings(b,$RITEL),holdings(b,$DOG));','100.00 $RITEL 0.00 $DOG')
check(setup+'shill(realized(sell(b,40 $RITEL,0.04 SOL)));','0.80 SOL')
check(setup+'shill(buy(b,1 $DOG,4 SOL));',/Insufficient/)
check(setup+'sell(b,1 $DOG,1 SOL);',/exceeds/)
check('shill(1 $DOG + 1 $RITEL);',/ticker/)
check('shill(1 $RITEL+1 SOL);',/Type/)
check('shill(1.5 $RITEL * 2);','3.00 $RITEL')
check(setup+'shill(pnlTotal(mark(b,$RITEL,0 SOL)));','-2.00 SOL')
check(setup+'shill(cash(buy(b,0.1 $D,0.000000001 SOL)));','2.999999999 SOL')
check(setup+'bag c=buy(b,10 $DOG,0.1 SOL);shill(equity(c));','5.00 SOL')
check(setup+'shill(realized(sell(b,100 $RITEL,0 SOL)));','-2.00 SOL')
const chart='bag t=tape $RITEL [1 SOL,+100%,-50%,-50%];'
check(chart+'shill(ticks(t),quote(t,2),sma(t,2),maxDD(t));','4 1.00 SOL 0.75 SOL 7500')
check(chart+'sma(t,5);',/SMA/)
check(chart+'quote(t,-1);',/Index/)
check('shill(roiBps(2 SOL,1 SOL));','-5000')
check('shill(fee(0.000000001 SOL,1));','0.000000001 SOL')
check('shill(worth(2.5 $RITEL,2 SOL));','5.00 SOL')
check(setup+'shill(avgEntry(b,$RITEL),basis(b,$RITEL));','0.02 SOL 2.00 SOL')
check('shill(split(1 SOL,3));','[0.333333334 SOL, 0.333333333 SOL, 0.333333333 SOL]')
check('split(1 SOL,0);',/Recipient/)
check('fee(1 SOL,10001);',/Fee/)
console.log(count,'library checks passed')
