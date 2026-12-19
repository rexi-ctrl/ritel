const fs=require('node:fs'),lang=require('../src/ritel'),a=require('node:assert/strict')
let count=0
function compare(src){
  const exec=engine=>{try{return lang.inspect(src,null,engine)}catch(e){return {error:e.message}}}
  const tree=exec('tree'),vm=exec('vm')
  a.deepEqual(vm,tree,src)
  if(!src.includes('// error')) a.ok(!vm.error,vm.error)
  count++
}
for(const name of fs.readdirSync('examples')) if(name.endsWith('.ritel')&&!['chain.ritel','slot.ritel','conviction.ritel'].includes(name)) compare(fs.readFileSync('examples/'+name,'utf8'))
for(let i=1;i<=100;i++){
  compare('bag t=tape $A [1 SOL,+'+i+'%,-'+i+'%]; replay t { each => shill(price,prev,dd);dip 25% => shill(step); }')
  compare('bag x=portfolio(100 SOL);bag y=buy(x,'+i+' $A,0.1 SOL);shill(realized(sell(y,'+i+' $A,0.2 SOL)));')
  compare('cook f(x){grind x>0 {scan n in [1,2,3] {bullish x==n {send n;}} x=x-1;}send 0;}shill(f('+i+'));')
}
for(const src of ['1/0;','shill(unknown);','shill(based || missing);','send 2;','bag x=1;bag x=2;','shill(1 SOL+1);','cook f(){send f();} f();']) compare(src+' // error')
console.log(count,'VM vs tree programs matched')
