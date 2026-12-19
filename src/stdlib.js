// Immutable paper portfolios. Token quantities use 10^-9 units, independent of mint metadata.
function RitelStandard({sol,isSol,unit,fail,show,isTape,tick,snapshot}) {
  const token=(symbol,raw)=>({kind:'token',symbol,raw})
  const isToken=x=>x?.kind==='token'
  const isBook=x=>x?.kind==='portfolio'
  const special=x=>isBook(x)||isToken(x)
  const functions=new Map()
  const def=(name,count,fn)=>functions.set(name,{count,fn})
  function requireType(ok,line,reason) { if(!ok) fail(line,reason) }
  function book(x,l) { requireType(isBook(x),l,'Expected portfolio'); return x }
  function symbol(x,l) { requireType(typeof x==='string'&&/^\$[A-Z][A-Z0-9_]*$/.test(x),l,'Expected ticker'); return x }
  function money(x,l) { requireType(isSol(x)&&x.lamports>=0n,l,'Expected nonnegative SOL amount'); return x.lamports }
  function pos(b,s,l) {
    return book(b,l).positions.get(symbol(s,l))||{qty:0n,cost:0n,price:0n}
  }
  function update(b,s,p,delta=0n,gain=0n,l) {
    requireType(b.positions.size<128||b.positions.has(s),l,'Maximum of 128 positions')
    const positions=new Map(b.positions)
    if(p.qty) positions.set(s,p)
    else positions.delete(s)
    return {...b,cash:b.cash+delta,realized:b.realized+gain,positions}
  }
  function nav(b,l) {
    let sum=book(b,l).cash
    for(const p of b.positions.values()) {tick(l);sum+=p.price*p.qty/unit}
    return sum
  }
  def('portfolio',1,([start],l)=>{
    const initial=money(start,l)
    return {kind:'portfolio',initial,cash:initial,positions:new Map(),realized:0n}
  })
  for(const side of ['buy','sell']) def(side,3,([b,q,quote],l)=>{
    requireType(isToken(q)&&q.raw>0n,l,'Token quantity must be positive')
    const s=q.symbol,p=pos(b,s,l),price=money(quote,l)
    const product=price*q.raw
    if(side==='buy') {
      requireType(price>0n,l,'Buy price must be positive')
      const cost=(product+unit-1n)/unit
      if(b.cash<cost) fail(l,'Insufficient SOL. Need '+show(sol(cost))+', have '+show(sol(b.cash))+'.')
      return update(b,s,{qty:p.qty+q.raw,cost:p.cost+cost,price},-cost,0n,l)
    }
    requireType(q.raw<=p.qty,l,'Sale exceeds position '+s)
    const cost=p.cost*q.raw/p.qty, proceeds=product/unit
    return update(b,s,{qty:p.qty-q.raw,cost:p.cost-cost,price},proceeds,proceeds-cost,l)
  })
  def('mark',3,([b,s,x],l)=>{
    const p=pos(b,s,l)
    requireType(p.qty>0n,l,'Position not open')
    return update(b,s,{...p,price:money(x,l)},0n,0n,l)
  })
  def('holdings',2,([b,s],l)=>token(s,pos(b,s,l).qty))
  def('cash',1,([b],l)=>sol(book(b,l).cash))
  def('equity',1,([b],l)=>sol(nav(b,l)))
  def('realized',1,([b],l)=>sol(book(b,l).realized))
  def('pnlTotal',1,([b],l)=>sol(nav(b,l)-b.initial))
  def('unrealized',1,([b],l)=>sol(nav(b,l)-b.initial-b.realized))
  // LIBRARY
  function chain(l,mint=false) {
    requireType(snapshot,l,'Snapshot not loaded')
    if(mint) requireType(snapshot.mint,l,'Snapshot requires a mint')
    return snapshot
  }
  def('slot',0,(_,l)=>BigInt(chain(l).slot))
  def('mint',0,(_,l)=>chain(l,true).mint)
  def('supplyRaw',0,(_,l)=>BigInt(chain(l,true).amount))
  def('mintDecimals',0,(_,l)=>BigInt(chain(l,true).decimals))
  def('supplyText',0,(_,l)=>{
    const {amount,decimals:d}=chain(l,true)
    if(!d) return amount
    const digits=amount.padStart(d+1,'0')
    return digits.slice(0,-d)+'.'+digits.slice(-d)
  })
  function integer(x,l) {requireType(typeof x==='bigint',l,'Expected integer');return x}
  function series(t,l) {requireType(isTape(t),l,'Expected tape');return t.points}
  // Retrospective measures for one token. Never expose these to a blind Arena rule.
  function report(t,i,l) {
    const prices=series(t,l)
    requireType(integer(i,l)>=0n && i<prices.length,l,'Index outside tape')
    let best=prices[0],bestAt=0n,under=0n
    for(const [j,x] of prices.entries()){
      tick(l)
      if(x>best){best=x;bestAt=BigInt(j)}
      if(j>0 && j<=i && x<prices[0]) under++
    }
    return {best,bestAt,gap:best-prices[Number(i)],under:i?under*10000n/i:0n}
  }
  def('peakStep',1,([t],l)=>report(t,0n,l).bestAt)
  def('regret',2,([t,i],l)=>sol(report(t,i,l).gap))
  def('hopium',2,([t,i],l)=>report(t,i,l).under)
  def('roast',2,([t,i],l)=>{
    const {gap,bestAt}=report(t,i,l)
    if(!gap) return 'Sold the top. Please submit a bug report.'
    if(t.points[Number(i)]===0n) return 'Your screenshot is now the most valuable asset.'
    if(i<bestAt) return 'You sold. The chart took that personally.'
    return 'The exit was right there. You took a screenshot.'
  })
  def('devLeft',1,([t],l)=>{
    const arr=series(t,l)
    for(const _ of arr) tick(l)
    return {kind:'tape',symbol:t.symbol,points:arr.concat(0n)}
  })
  def('ticks',1,([t],l)=>BigInt(series(t,l).length))
  def('quote',2,([t,i],l)=>{
    const arr=series(t,l)
    requireType(integer(i,l)>=0n&&i<arr.length,l,'Index outside tape')
    return sol(arr[Number(i)])
  })
  def('sma',2,([t,n],l)=>{
    const arr=series(t,l)
    requireType(integer(n,l)>0n&&n<=arr.length,l,'Invalid SMA window')
    let total=0n
    for(let i=arr.length-Number(n);i<arr.length;i++){tick(l);total+=arr[i]}
    return sol(total/n)
  })
  def('maxDD',1,([t],l)=>{
    let high=0n,worst=0n
    for(const x of series(t,l)){
      tick(l)
      if(x>high) high=x
      const dd=(high-x)*10000n/high
      if(dd>worst) worst=dd
    }
    return worst
  })
  def('roiBps',2,([start,end],l)=>{
    const base=money(start,l)
    requireType(base>0n,l,'Capital must be positive')
    return (money(end,l)-base)*10000n/base
  })
  def('fee',2,([x,bps],l)=>{
    requireType(integer(bps,l)>=0n&&bps<=10000n,l,'Fee outside 0–10000 bps')
    return sol((money(x,l)*bps+9999n)/10000n)
  })
  def('worth',2,([q,price],l)=>{
    requireType(isToken(q)&&q.raw>=0n,l,'Negative or invalid token quantity')
    return sol(q.raw*money(price,l)/unit)
  })
  def('basis',2,([b,s],l)=>sol(pos(b,s,l).cost))
  def('avgEntry',2,([b,s],l)=>{
    const p=pos(b,s,l)
    requireType(p.qty>0n,l,'Position not open')
    return sol(p.cost*unit/p.qty)
  })
  def('split',2,([fund,n],l)=>{
    const sum=money(fund,l)
    requireType(integer(n,l)>0n&&n<=1000n,l,'Recipient count must be 1–1000')
    return Array.from({length:Number(n)},(_,i)=>{tick(l);return sol(sum/n+(BigInt(i)<sum%n?1n:0n))})
  })
  function combine(a,op,b,l) {
    if(isToken(a)&&isToken(b)&&a.symbol===b.symbol) {
      const x=a.raw,y=b.raw
      switch(op) {
        case '+':return token(a.symbol,x+y)
        case '-':return token(a.symbol,x-y)
        case '==':return x===y
        case '!=':return x!==y
        case '<':return x<y
        case '<=':return x<=y
        case '>':return x>y
        case '>=':return x>=y
      }
    }
    if(op==='*'&&isToken(b)&&typeof a==='bigint') return token(b.symbol,b.raw*a)
    if(isToken(a)&&typeof b==='bigint') {
      if(op==='*') return token(a.symbol,a.raw*b)
      if(op==='/') { if(!b) fail(l,'Division by zero');return token(a.symbol,a.raw/b) }
    }
    fail(l,'Type or ticker mismatch for '+op)
  }
  return {functions,token,isToken,isBook,special,combine}
}
if(typeof module!=='undefined') module.exports=RitelStandard
