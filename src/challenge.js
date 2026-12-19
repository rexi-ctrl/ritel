// R22 codes describe deterministic fictional paths, not random market samples.
function Challenge(lang) {
  const names=['A','B','C']
  const fields=['price','entry','prev','peak','step','dd']
  function validate(rule) {
    if(rule.length>120||/[;{}\n\r]/.test(rule)||rule.includes('//'))throw Error('RULE')
    const nodes=lang.parse('bag rule = '+rule+';')
    function walk(t){
      if(t.kind==='literal'&&['int','SOL','based','rekt'].includes(t.type))return
      if(t.kind==='var'&&fields.includes(t.name))return
      if(t.kind==='binary'){walk(t.left);walk(t.right);return}
      if(t.kind==='unary'){walk(t.arg);return}
      throw Error('RULE')
    }
    if(nodes.length!==1)throw Error('RULE')
    walk(nodes[0].value)
  }
  function paths(code) {
    if(!/^[0-9]{4}$/.test(code)) throw Error('CODE')
    const [a,b,c,d]=code.split('').map(Number)
    const opening=[50+a*10,20+b*5,-(5+c)]
    const shock=-(22+d*3)
    const tails=[[shock,-(40+b),-100],[shock,80+c*10,30+a*5],[15+d*5,30+b*5,-(8+a*2)]]
    const alternatives=[tails[(a+d)%3],tails[(a+d+1)%3],tails[(a+d+2)%3]]
    const fmt=xs=>xs.map(n=>(n>=0?'+':'')+n+'%').join(', ')
    const base='bag gm = tape $RITEL [1 SOL, '+fmt(opening)+'];'
    return {base,branches:alternatives.map((moves,i)=>'bag '+names[i]+' = fork gm ['+fmt(moves)+'];')}
  }
  const quotes=code=>lang.inspect(code).trace.frames.map(f=>BigInt(f.price))
  function preview(seed){
    return quotes(paths(seed).base+'\nreplay gm { each => shill(price); }')
  }
  function play(seed,rule) {
    validate(rule)
    const {base,branches}=paths(seed)
    const head=['// R22-'+seed,base,...branches,'',
      'cook exitStep(t) {','  replay t {','    each => {',
      '      bullish step >= 3 && ('+rule+') {','        send step;','      }','    }',
      '    close => send step;','  }','}',''].join('\n')
    const lines=names.map(n=>'shill("'+n+'", exitStep('+n+'), quote('+n+', exitStep('+n+')) - 1 SOL, quote('+n+', ticks('+n+')-1) - 1 SOL);')
    const source=head+'// branch, exit step, rule PnL, hold PnL\n'+lines.join('\n')+'\n'
    const outputs=lang.run(source).split('\n')
    const rows=names.map((name,i)=>{
      const tape=quotes(head+'replay '+name+' { each => shill(price); }')
      const step=Number(outputs[i].split(' ')[1])
      const net=tape[step]-tape[0], hold=tape.at(-1)-tape[0]
      return {name,tape,step,net,hold}
    })
    return {seed,rule,source,rows}
  }
  return {paths,preview,play}
}
if(typeof module!=='undefined')module.exports=Challenge
