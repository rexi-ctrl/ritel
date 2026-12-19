function Club(lang,challenge,markets){
 const game=challenge(lang)
 const amount=x=>Number(x)/1e9
 function duel(seed,a,b){
   const lhs=game.play(seed,a),rhs=game.play(seed,b)
   const totals=[0,0],wins=[0,0]
   const rows=lhs.rows.map((x,i)=>{
     const y=rhs.rows[i]
     const raw=[x.net,y.net]
     if(x.net!==y.net)wins[x.net>y.net?0:1]++
     const net=raw.map(amount)
     return {name:x.name,series:x.tape.map(amount),net,steps:[x.step,y.step],hold:amount(x.hold)}
   })
   for(const [i,r] of [lhs,rhs].entries())totals[i]=amount(r.rows.reduce((s,q)=>s+q.net,0n))
   return {rows,wins,totals,programs:[lhs.source,rhs.source],winner:Math.sign(wins[0]-wins[1])}
 }
 function metrics(rows){
   let top=0,peak=0,trough=0,dd=0
   rows.forEach(([,x],i)=>{
     if(x>rows[top][1])top=i
     const drop=1-x/rows[top][1]
     if(drop>dd){dd=drop;peak=top;trough=i}
   })
   return {dd,peak,trough,top}
 }
 // Execute only over the selected window. A signal at close i exits at the next close.
 function backtest(m,from,to,threshold){
   if(![from,to,threshold].every(Number.isInteger)||from<0||to>=m.rows.length||to<=from||threshold<1||threshold>100)throw Error('RANGE')
   const rows=m.rows.slice(from,to+1)
   const src=[
    '// '+m.symbol+' / '+m.venue+' / USDT · price units = 0.00000001 USDT',
    'bag closes = ['+rows.map(r=>r[1]).join(', ')+'];',
    'cook simulate(data) {','  bag peak = 0;','  bag step = 0;','  bag pending = rekt;',
    '  scan price in data {','    bullish pending { send step; }',
    '    bullish price > peak { peak = price; }',
    '    bag dd = (peak - price) * 10000 / peak;',
    '    pending = dd >= '+threshold*100+';',
    '    step = step + 1;','  }','  send step - 1;','}',
    'shill(simulate(closes));'].join('\n')
   const i=Number(lang.run(src))
   // A last-close exit can be either a fill or the end of the series.
   // Compare integer price units exactly, as in the exported Ritel program.
   const peakBefore=BigInt(Math.max(...rows.slice(0,i).map(row=>row[1])))
   const prior=BigInt(rows[i-1][1])
   const signal=(peakBefore-prior)*100n>=BigInt(threshold)*peakBefore?i-1:null
   return {src,rows,i,signal,net:rows[i][1]/rows[0][1]-1,hold:rows.at(-1)[1]/rows[0][1]-1,...metrics(rows)}
 }
 function hidden(index,start,size,step){
   const market=markets[index]
   if(!market||![start,size,step].every(Number.isInteger)||start<0||size<2||step<0||step>=size||start+size>market.rows.length)throw Error('WINDOW')
   const shown=market.rows.slice(start,start+step+1)
   return shown.map(r=>100*r[1]/shown[0][1])
 }
 function profile(records){
   const n=records.length
   const count=fn=>records.filter(fn).length
   const early=count(r=>r.at<r.last)
   const better=count(r=>r.ret>r.hold+1e-9)
   const worse=count(r=>r.ret<r.hold-1e-9)
   const positive=count(r=>r.ret>0)
   const style=n<3?'pending':early/n<=.25?'holder':early/n>=.75?'runner':'flex'
   return {n,early,better,worse,positive,style}
 }
 const lessons=[
  ['shill("...");','shill("gm");','gm','shill'],
  ['bag n = 3;\nshill(n);','bag n = 3;\nshill(n * 2);','6','bag'],
  ['bag q = 1 $RITEL;\nshill(worth(q, 0.5 SOL));','bag q = 4 $RITEL;\nshill(worth(q, 0.5 SOL));','2.00 SOL','worth'],
  ['bag t = tape $RITEL [1 SOL, +100%, -50%];\nshill(quote(t, 1));','bag t = tape $RITEL [1 SOL, +100%, -50%];\nshill(quote(t, 2));','1.00 SOL','quote'],
  ['bag t = tape $RITEL [1 SOL, +100%, -25%];\nreplay t { open => shill(step); }','bag t = tape $RITEL [1 SOL, +100%, -25%];\nreplay t { dip 25% => shill(step); }','2','dip'],
  ['bag gm = tape $RITEL [1 SOL, +100%];\nbag alt = fork gm [-10%];\nshill(quote(alt, 2));','bag gm = tape $RITEL [1 SOL, +100%];\nbag alt = fork gm [-75%];\nshill(quote(alt, 2));','0.50 SOL','fork'],
  ['bag t = tape $RITEL [1 SOL, +100%, -40%];\nshill(ticks(t));','bag t = tape $RITEL [1 SOL, +100%, -40%];\nshill(maxDD(t));','4000','maxDD'],
  ['bag w = portfolio(3 SOL);\nshill(cash(w));','bag w = portfolio(3 SOL);\nw = buy(w, 4 $RITEL, 0.5 SOL);\nshill(cash(w));','1.00 SOL','buy']
 ]
 function grade(i,src){
   lang.check(src)
   const activity=new Set()
   const actual=lang.inspect(src,null,'vm',activity).output,lesson=lessons[i]
   const required=['call:shill','operator:*','call:worth','call:quote','event:dip','fork','call:maxDD','call:buy']
   const tokens=lang.lex(src).map(t=>t.v)
   const includes=part=>tokens.join(' ').includes(part)
   const needs=[()=>includes('shill ('),()=>includes('bag n = 3')&&includes('*')&&tokens.filter(x=>x==='n').length>1,
     ()=>includes('4 $RITEL')&&includes('worth ('),()=>includes('quote ( t , 2 )'),
     ()=>includes('dip 25 %')&&includes('shill ( step )'),()=>includes('fork gm [ - 75 % ]'),
     ()=>includes('maxDD ( t )'),()=>includes('buy ( w , 4 $RITEL , 0.5 SOL )')&&includes('cash ( w )')]
   return {actual,pass:lesson[2]===actual&&activity.has(required[i])&&needs[i]()}
 }
 return {duel,metrics,backtest,hidden,profile,lessons,grade}
}
if(typeof module!=='undefined')module.exports=Club
