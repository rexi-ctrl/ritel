// Hand-authored synthetic paths. No price data, real dates or exchange inputs.
function generate() {
  return [
    ['RUGLAB', [400,800,1400,2100,900,-750,-2800,1400,-3500,-5500,-7100,-1000]],
    ['BOUNCE', [1200,-400,-1200,-2100,-3000,1800,2500,3000,1800,1600,600,-900]],
    ['STAIRS', [250,220,350,230,-700,600,490,320,160,-1300,500,600]]
  ].map(([symbol,moves],k)=>{
    let x=100000000n
    const rows=[[946684800,Number(x)]]
    for(let i=0;i<95;i++){
      const wave=moves[i%moves.length]
      const noise=((i*119+13*k)%173)-86
      const shift=k===0&&i>=12?((i%9===0?3000:-250)+noise):wave+noise
      x=x*BigInt(10000+shift)/10000n
      if(x<=0n)throw Error('Non-positive price')
      rows.push([946684800+(i+1)*14400,Number(x)])
    }
    return {symbol,venue:'Ritel SIM',interval:'4h',rows}
  })
}
module.exports=generate
if(require.main===module)require('node:fs').writeFileSync(require('node:path').resolve(__dirname,'../data/markets.json'),JSON.stringify(generate())+'\n')
