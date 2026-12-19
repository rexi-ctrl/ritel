// Ritel 5 — lexer, recursive descent parser and tree-walking interpreter.
const Ritel = (() => {
  const standard=typeof RitelStandard==='function'?RitelStandard:require('./stdlib')
  const keywords = new Set('bag cook send bullish bearish scan in grind based rekt SOL'.split(' '))
  function fail(line, message) { throw Error('L' + line + ' · ' + message) }
  function lex(source) {
    if (source.length > 50000) fail(1,'Source exceeds 50,000 characters')
    const pattern = /\/\/[^\n]*|\s+|"(?:[^"\\\n\r]|\\["\\nrt])*"|\$[A-Z][A-Z0-9_]*|[a-zA-Z_]\w*|\d+(?:\.\d+)?|=>|==|!=|>=|<=|&&|\|\||[+*/%!=<>(){},;\[\]-]/y
    let line=1, pos=0
    const tokens=[]
    while(pos<source.length) {
      pattern.lastIndex=pos
      const m=pattern.exec(source)
      if(!m) fail(line,'Invalid character or string near '+source.slice(pos,pos+12))
      pos=pattern.lastIndex
      const v=m[0]
      if(/^\s/.test(v)) { line+=v.split('\n').length-1; continue }
      if(v.startsWith('//')) continue
      const k=keywords.has(v)?v:/^[a-zA-Z_]/.test(v)?'id':/^\d/.test(v)?'num':
        v.startsWith('"')?'str':v.startsWith('$')?'ticker':v
      tokens.push({k,v,line})
    }
    tokens.push({k:'EOF',line})
    return tokens
  }
  function parse(source) {
    const ts=lex(source)
    let i=0
    const at=k=>ts[i].k===k
    function take(k) {
      if(!at(k)) fail(ts[i].line,'Expected '+k+', found '+(ts[i].v??'end of file'))
      return ts[i++].v
    }
    const eat=k=>at(k)&&!!take(k)
    function list(end,item) {
      const items=[]
      if(!at(end)) do { items.push(item()) } while(eat(','))
      take(end)
      return items
    }
    const priority=new Map([['||',1],['&&',2],['==',3],['!=',3],['<',4],['>',4],['<=',4],['>=',4],['+',5],['-',5],['*',6],['/',6],['%',6]])
    // Percent notation is local to tape moves and dip rules. Elsewhere % is modulo.
    function percent() {
      const line=ts[i].line
      const raw=take('num')
      const [whole,frac='']=raw.split('.')
      if(whole.length>6 || frac.length>2) fail(line,'Percentages allow six whole digits and two decimal places')
      take('%')
      return Number(whole)*100+Number(frac.padEnd(2,'0'))
    }
    function fork(line) {
      const start={kind:'var',name:take('id'),line}
      take('[')
      return {kind:'fork',start,line,moves:changes(true)}
    }
    function tape(line) {
      const symbol=take('ticker')
      take('[')
      const start=expr()
      return {kind:'tape',line,symbol,start,moves:changes(false)}
    }
    function changes(first) {
      const moves=[]
      while(first||eat(',')) {
        first=false
        const row=ts[i].line
        const sign=eat('-')?-1:eat('+')?1:0
        if(!sign) fail(row,'Tape changes must be signed + or -')
        const bps=sign*percent()
        if(bps < -10000) fail(row,'Price cannot fall by more than 100%')
        moves.push({line:row,bps})
      }
      take(']')
      return moves
    }
    function expr(min=1) {
      const {line,k,v}=ts[i]
      let x
      if(eat('-')||eat('!')) x={kind:'unary',line,op:k,arg:expr(7)}
      else if(eat('(')) { x=expr(); take(')') }
      else if(eat('[')) x={kind:'list',line,items:list(']',()=>expr())}
      else if(v==='fork' && ts[i+1].k==='id') { i++; x=fork(line) }
      else if(v==='tape' && ts[i+1].k==='ticker') { i++; x=tape(line) }
      else if(eat('id')) x=eat('(')?{kind:'call',line,name:v,args:list(')',()=>expr())}:{kind:'var',line,name:v}
      else if(eat('num')) {
        const sol=eat('SOL')
        const symbol=!sol&&at('ticker')?take('ticker'):null
        if(v.includes('.')&&!sol&&!symbol) fail(line,'A decimal requires a SOL or token unit')
        if(v.length>30 || (v.split('.')[1]||'').length>9) fail(line,'Number too long or more than nine decimal places')
        x={kind:'literal',line,type:symbol?'token':sol?'SOL':'int',v,symbol}
      } else if(eat('ticker')||eat('str')||eat('based')||eat('rekt')) x={kind:'literal',line,type:k,v}
      else fail(line,'Incomplete expression near '+(v??'end of file'))
      while(priority.get(ts[i].k)>=min) {
        const op=ts[i++]
        x={kind:'binary',line:op.line,op:op.k,left:x,right:expr(priority.get(op.k)+1)}
      }
      return x
    }
    function block() {
      take('{')
      const body=[]
      while(!at('}')) {
        if(at('EOF')) fail(ts[i].line,'Missing closing }')
        body.push(stmt())
      }
      take('}')
      return body
    }
    function stmt(top=false) {
      const {line,k}=ts[i]
      if(ts[i].v==='replay' && ts[i+1].k==='id') {
        i++
        const source=expr(), rules=[]
        take('{')
        while(!at('}')) {
          const row=ts[i].line
          const event=take('id')
          if(!['open','each','ath','dip','reclaim','close'].includes(event))
            fail(row,'Event unknown: '+event)
          const rule={line:row,event}
          if(event==='dip') {
            rule.bps=percent()
            if(rule.bps<1||rule.bps>10000) fail(row,'Dip threshold must be 0.01% to 100%')
          }
          if(event==='reclaim') rule.level=expr()
          take('=>')
          rule.body=at('{')?block():[stmt()]
          rules.push(rule)
        }
        take('}')
        if(!rules.length) fail(line,'replay requires at least one event')
        return {kind:'replay',line,source,rules}
      }
      if(eat('cook')) {
        if(!top) fail(line,'cook is only valid at top level')
        const name=take('id')
        take('(')
        const params=list(')',()=>take('id'))
        if(new Set(params).size!==params.length) fail(line,'Duplicate parameter')
        return {kind:k,line,name,params,body:block()}
      }
      if(eat('bullish')||eat('grind')) {
        const test=expr(),body=block()
        return {kind:k,line,test,body,alt:k==='bullish'&&eat('bearish')?block():[]}
      }
      if(eat('scan')) {
        const name=take('id')
        take('in')
        return {kind:k,line,name,items:expr(),body:block()}
      }
      let kind='expr',name
      if(eat('bag')) {kind=k;name=take('id');take('=')}
      else if(eat('send')) kind=k
      else if(at('id')&&ts[i+1].k==='=') {kind='set';name=take('id');take('=')}
      const value=expr()
      take(';')
      return {kind,line,name,value}
    }
    const program=[]
    while(!at('EOF')) program.push(stmt(true))
    return program
  }
  const unit=1000000000n
  const sol=n=>({lamports:n})
  const isSol=x=>typeof x==='object'&&x!==null&&'lamports' in x
  const isTape=x=>x!=null && typeof x==='object' && x.kind==='tape'
  function show(x) {
    if(lib.isToken(x)) return show(sol(x.raw)).replace(/ SOL$/,()=> ' '+x.symbol)
    if(lib.isBook(x)) return 'Portfolio('+show(sol(x.cash))+', '+x.positions.size+(x.positions.size===1?' position)':' positions)')
    if(isTape(x)) return x.symbol+' ['+x.points.length+' ticks]'
    if(isSol(x)) {
      const n=x.lamports, a=n<0n?-n:n
      return (n<0n?'-':'')+a/unit+'.'+String(a%unit).padStart(9,'0').replace(/0{1,7}$/,'')+' SOL'
    }
    if(typeof x==='boolean') return x?'based':'rekt'
    if(Array.isArray(x)) return '['+x.map(show).join(', ')+']'
    return String(x)
  }
  const lib=standard({sol,isSol,unit,fail,show,isTape})
  const {compile,names}=(typeof RitelCompiler==='function'?RitelCompiler:require('./compiler'))(parse)
  function inspect(source,snapshot=null,engine='vm',activity=null) {
    if(snapshot!==null) snapshot=(typeof SolanaRead!=='undefined'?SolanaRead:require('./solana')).validate(snapshot)
    const useVM=engine==='vm'
    if(!useVM&&engine!=='tree') throw Error('Unknown engine')
    const {functions}=standard({sol,isSol,unit,fail,show,isTape,tick,snapshot})
    let trace=null
    const program=useVM?compile(source):parse(source), funcs=new Map(), globals=[new Map()], output=[]
    let fuel=100000, depth=0, printed=0
    function tick(l) { if(--fuel<0) fail(l,'Limit of 100,000 steps reached. Check grind.') }
    function lookup(env,name,l) {
      for(const scope of env) if(scope.has(name)) return scope
      fail(l,'Unknown variable: '+name)
    }
    function bool(v,l) { if(typeof v!=='boolean') fail(l,'Condition must be based or rekt'); return v }
    function binary(a,op,b,l) {
      activity?.add('operator:'+op)
      if(lib.special(a)||lib.special(b)) return lib.combine(a,op,b,l)
      const A=isSol(a),B=isSol(b), x=A?a.lamports:a, y=B?b.lamports:b
      if(isTape(a)||isTape(b)) fail(l,'Use replay to read a tape')
      if(Array.isArray(a)||Array.isArray(b)) fail(l,'Use scan to read a list')
      const same=A===B&&typeof x===typeof y
      if(same && op==='==') return x===y
      if(same && op==='!=') return x!==y
      if(typeof x==='bigint'&&typeof y==='bigint') {
        if(same) {
          if(op==='<') return x<y
          if(op==='>') return x>y
          if(op==='<=') return x<=y
          if(op==='>=') return x>=y
          if(op==='+') return A?sol(x+y):x+y
          if(op==='-') return A?sol(x-y):x-y
        }
        if(op==='*'&&!(A&&B)) return A||B?sol(x*y):x*y
        if((op==='/'||op==='%')&&(!B||A)) {
          if(y===0n) fail(l,'Division by zero')
          if(op==='/') return A&&!B?sol(x/y):x/y
          if(same) return A?sol(x%y):x%y
        }
      }
      fail(l,'Type mismatch for '+op)
    }
    // Each invocation owns its operand stack. Control blocks propagate RETURN.
    function vm(code,e,expression=false) {
      const stack=[]
      const pop=()=>stack.pop()
      const args=n=>stack.splice(stack.length-n,n)
      const branch=(body,scope=new Map())=>vm(body,[scope,...e])
      for(const [id,l,a,b,c] of code) {
        tick(l)
        const push=v=>stack.push(limit(v,l))
        switch(names[id]) {
          case 'CONST':push(literal({type:a,v:b,symbol:c}));break
          case 'LOAD':push(lookup(e,a,l).get(a));break
          case 'LIST':push(makeList(args(a),l));break
          case 'NEG':push(negate(pop(),l));break
          case 'NOT':push(!bool(pop(),l));break
          case 'BINARY':{const y=pop();push(binary(pop(),a,y,l));break}
          case 'AND':push(bool(pop(),l)&&bool(vm(a,e,true),l));break
          case 'OR':push(bool(pop(),l)||bool(vm(a,e,true),l));break
          case 'CALL':push(invoke(a,args(b),l));break
          case 'FORK':push(extend(pop(),a,l));break
          case 'TAPE':push(makeTape(pop(),a,b,l));break
          case 'BIND':
            if(e[0].has(a)) fail(l,'Duplicate declaration '+a)
            e[0].set(a,pop());break
          case 'STORE':lookup(e,a,l).set(a,pop());break
          case 'DROP':pop();break
          case 'RETURN':
            if(!depth) fail(l,'send is only valid inside cook')
            return {v:pop()}
          case 'IF':{
            const r=branch(bool(pop(),l)?a:b)
            if(r) return r
            break
          }
          case 'LOOP':
            while(bool(vm(a,e,true),l)) {const r=branch(b);if(r)return r}
            break
          case 'SCAN':{
            const list=pop()
            if(!Array.isArray(list)) fail(l,'scan requires list')
            for(const item of list) {
              tick(l)
              const r=branch(b,new Map([[a,item]]))
              if(r) return r
            }
            break
          }
          case 'REPLAY':{
            const r=replay({line:l,source:a,rules:b},e)
            if(r) return r
            break
          }
          default:throw Error('Unknown opcode')
        }
      }
      if(expression) return pop()
    }
    function evaluate(t,e) {
      if(useVM) return vm(t,e,true)
      tick(t.line)
      return limit(value(t,e),t.line)
    }
    function limit(v,line) {
      const n=isSol(v)?v.lamports:lib.isToken(v)?v.raw:v
      if(typeof n==='bigint'&&(n>10n**60n||n< -(10n**60n))) fail(line,'Number too large')
      return v
    }
    function value(t,e) {
      const {line:l,name:n,op,v}=t
      const ev=x=>evaluate(x,e)
      switch(t.kind) {
        case 'fork':return extend(ev(t.start),t.moves,l)
        case 'tape':return makeTape(ev(t.start),t.symbol,t.moves,l)
        case 'literal':return literal(t)
        case 'var': return lookup(e,n,l).get(n)
        case 'list':return makeList(t.items.map(ev),l)
        case 'unary':return op==='!'?!bool(ev(t.arg),l):negate(ev(t.arg),l)
        case 'binary': {
          const a=ev(t.left)
          if(op==='&&') return bool(a,l)&&bool(ev(t.right),l)
          if(op==='||') return bool(a,l)||bool(ev(t.right),l)
          return binary(a,op,ev(t.right),l)
        }
        case 'call':return invoke(n,t.args.map(ev),l)
      }
    }
    function negate(a,l) {
      return binary(lib.isToken(a)?lib.token(a.symbol,0n):isSol(a)?sol(0n):0n,'-',a,l)
    }
    function makeList(items,l) {
      if(items.some(Array.isArray)) fail(l,'Nested lists are unsupported')
      return items
    }
    function extend(base,moves,l) {
      activity?.add('fork')
      if(!isTape(base)) fail(l,'fork requires tape')
      for(const _ of base.points) tick(l)
      const suffix=makeTape(sol(base.points.at(-1)),base.symbol,moves,l,true)
      return {kind:'tape',symbol:base.symbol,points:base.points.concat(suffix.points.slice(1))}
    }
    function makeTape(start,symbol,moves,l,continuation=false) {
      if(!isSol(start)||(!continuation&&start.lamports<=0n)) fail(l,'Opening price must be positive SOL')
      const points=[start.lamports]
      for(const move of moves) {
        tick(move.line)
        const next=points.at(-1)*BigInt(10000+move.bps)/10000n
        if(next>10n**60n) fail(move.line,'Price too large')
        points.push(next)
      }
      return {kind:'tape',symbol,points}
    }
    function literal(t) {
      const v=t.v
      if(t.type==='SOL'||t.type==='token') {
        const [a,b='']=v.split('.')
        const raw=BigInt(a)*unit+BigInt(b.padEnd(9,'0'))
        return t.symbol?lib.token(t.symbol,raw):sol(raw)
      }
      if(t.type==='int') return BigInt(v)
      if(t.type==='str') return JSON.parse(v)
      if(t.type==='ticker') return v
      return t.type==='based'
    }
    function invoke(n,args,l) {
      activity?.add('call:'+n)
      if(n==='shill') {
        const parts=[]
        for(const a of args) {
          const part=show(a)
          printed+=part.length+1
          if(printed>30000) fail(l,'Output too long')
          parts.push(part)
        }
        output.push(parts.join(' '))
        return true
      }
      if(functions.has(n)) {
        const {count,fn}=functions.get(n)
        if(args.length!==count) fail(l,n+' expects '+count+' argument')
        return fn(args,l)
      }
      const f=funcs.get(n)
      if(!f||args.length!==f.params.length) fail(l,'Check function name and argument count for '+n)
      if(++depth>100) fail(l,'Recursion exceeds 100 calls')
      const local=new Map(f.params.map((p,i)=>[p,args[i]]))
      const result=execute(f.body,[local,...globals])
      depth--
      if(!result) fail(l,'Function '+n+' must send a value')
      return result.v
    }
    function replay(t,e) {
      const tape=evaluate(t.source,e)
      if(!isTape(tape)) fail(t.line,'replay requires tape')
      const {symbol,points}=tape
      const rules=t.rules.map(rule=>{
        if(!rule.level) return rule
        const level=evaluate(rule.level,e)
        if(!isSol(level)||level.lamports<=0n) fail(rule.line,'reclaim requires a positive SOL threshold')
        return {...rule,threshold:level.lamports}
      })
      let peak=points[0], prev=peak
      const frames=[]
      for(const [idx,price] of points.entries()) {
        tick(t.line)
        const lastPeak=peak, high=price>peak
        if(high) peak=price
        const frame={price:String(price),events:[]}
        frames.push(frame)
        for(const rule of rules) {
          tick(rule.line)
          const event=rule.event
          const hit=event==='each' || (event==='open'&&idx===0) ||
            (event==='close'&&idx===points.length-1) || (event==='ath'&&high) ||
            (event==='reclaim'&&prev<rule.threshold&&price>=rule.threshold) ||
            (event==='dip'&&(lastPeak-prev)*10000n<lastPeak*BigInt(rule.bps)
              && (peak-price)*10000n>=peak*BigInt(rule.bps))
          if(!hit) continue
          activity?.add('event:'+event)
          frame.events.push(event)
          const context=new Map([
            ['ticker',symbol],['step',BigInt(idx)],['price',sol(price)],
            ['peak',sol(peak)],['entry',sol(points[0])],['prev',sol(prev)],
            ['dd', (peak-price)*10000n/peak]
          ])
          const result=execute(rule.body,[context,...e])
          if(result) { trace={symbol,frames}; return result }
        }
        prev=price
      }
      trace={symbol,frames}
    }
    function execute(body,e) {
      if(useVM) return vm(body,e)
      for(const t of body) {
        const {kind:k,line:l,name:n}=t
        tick(l)
        const ev=x=>evaluate(x,e)
        const branch=(b,scope=new Map())=>execute(b,[scope,...e])
        if(k==='cook') continue
        if(k==='replay') {
          const result=replay(t,e)
          if(result) return result
          continue
        }
        if(k==='bullish') {
          const r=branch(bool(ev(t.test),l)?t.body:t.alt)
          if(r) return r
        } else if(k==='grind') {
          while(bool(ev(t.test),l)) {const r=branch(t.body); if(r) return r}
        } else if(k==='scan') {
          const items=ev(t.items)
          if(!Array.isArray(items)) fail(l,'scan requires list')
          for(const a of items) {
            tick(l)
            const r=branch(t.body,new Map([[n,a]]))
            if(r) return r
          }
        } else {
          const v=ev(t.value)
          if(k==='send') {
            if(!depth) fail(l,'send is only valid inside cook')
            return {v}
          }
          if(k==='bag') {
            if(e[0].has(n)) fail(l,'Duplicate declaration '+n)
            e[0].set(n,v)
          }
          if(k==='set') lookup(e,n,l).set(n,v)
        }
      }
    }
    for(const f of useVM?program.functions:program.filter(t=>t.kind==='cook')) {
      if(f.name==='shill'||functions.has(f.name)||funcs.has(f.name)) fail(f.line,'Function name already in use')
      funcs.set(f.name,f)
    }
    execute(useVM?program.main:program,globals)
    return {output:output.join('\n'),trace}
  }
  const run=source=>inspect(source).output
  const guide=[
    [/^Index outside tape/,'E206','Step outside tape','Use a step from 0 through ticks(chart) - 1.','The next candle has not dropped yet.'],
    [/^Invalid SMA window/,'E207','Invalid moving average window','Choose a window between 1 and the number of quotes.','Even a chart needs a little history.'],
    [/^Duplicate declaration/,'E106','Duplicate variable','Use assignment without bag to update a variable.','Same ticker. Second launch.'],
    [/^Price cannot fall/,'E208','Drop exceeds 100%','Use -100% for a complete loss.','The floor has a floor.'],
    [/^Function .* must send/,'E107','Missing return value','End each function path with send and a value.','The dev forgot to send.'],
    [/^Output too long/,'E302','Output limit reached','Print a summary instead of every step.','The group chat is full.'],
    [/^Insufficient SOL/,'E201','Insufficient SOL','Check cash() or buy fewer tokens.','Your conviction exceeds your balance.'],
    [/^Sale exceeds position/,'E202','Insufficient tokens','Check holdings() before selling.','The imaginary part of your portfolio is not liquid.'],
    [/^Type or ticker mismatch/,'E203','Mismatched assets','Use matching symbols or convert with worth().','Same dog. Different coin.'],
    [/^Division by zero/,'E204','Division by zero','Check the denominator before dividing.','Liquidity has left the chat.'],
    [/^Limit of 100,000 steps|^Recursion exceeds/,'E301','Execution limit reached','Check loop conditions and recursive calls.','Still waiting for a listing?'],
    [/^Expected ;/,'E101','Missing semicolon','End the preceding statement with ;','The semicolon took profits early.'],
    [/^Unknown variable/,'E102','Unknown variable','Declare the variable with bag before reading it.','Variable missing. Dev status unknown.'],
    [/^(?:Percentages allow|A decimal|Number too long)/,'E103','Invalid decimal','Check the unit and decimal precision.','Too many zeros. Wrong side.'],
    [/^Event unknown/,'E104','Unknown event','Use open, ath, dip, reclaim, each or close.','The roadmap promised that event.'],
    [/^snapshot/i,'E401','Missing snapshot','Load the required snapshot before running.','Even oracles need data.'],
    [/^Type/,'E205','Type mismatch','Check both operands and units.','Conviction is not a data type.'],
    [/^Check function name|^\w+ expects \d+ argument/,'E105','Invalid function call','Check the function name and argument count.','One too many bags?']
  ]
  function diagnostic(source,error,{humor=true}={}) {
    const m=/^L(\d+) · (.*)/.exec(error.message)
    if(!m) return error.message
    const row=Number(m[1]),lines=source.split('\n')
    const [,code,title,fix,joke]=guide.find(([re])=>re.test(m[2]))||
      [null,'E100','Invalid program','Check syntax, values and scope.','Rito needs a coffee.']
    // The runtime reports a source line, so underline the statement line, not a guessed token.
    let at=row
    if(code==='E101' && at>1 && !lines[at-1]?.trim()) {
      while(at>1&&!lines[at-1]?.trim())at--
    }
    const line=(lines[at-1]||'').replace(/\t/g,'  ').trimEnd().slice(0,180)
    const margin=String(at).padStart(3)+' | '
    const indent=line.length-line.trimStart().length
    const pointer=' '.repeat(margin.length+indent)+'^'.repeat(Math.max(1,line.length-indent))
    const reason=code==='E100'?m[2]:title
    const detail=code==='E201'?m[2].slice('Insufficient SOL. '.length):''
    const hint=code==='E102'?'Declare '+m[2].slice('Unknown variable: '.length)+' with bag before reading it.':fix
    return [code+' · '+reason,'',margin+line,pointer,'',
      ...(detail?[detail]:[]),'Hint > '+hint,...(humor?['Rito > '+joke]:[])].join('\n')
  }
  // Optional static pass. Check all branches, including paths that are never taken.
  function check(source) {
    const program=compile(source)
    const calls=new Map(Array.from(lib.functions,([n,d])=>[n,d.count]))
    calls.set('shill',-1)
    for(const f of program.functions) {
      if(calls.has(f.name)) fail(f.line,'Function name already in use: '+f.name)
      calls.set(f.name,f.params.length)
    }
    const globals=new Set()
    let instructions=0
    function visit(code,scopes,inFunction,local=new Set()){
      const env=[local,...scopes]
      for(const [id,l,a,b] of code){
        const action=names[id]
        instructions++
        const nested=(child,vars=[])=>visit(child,env,inFunction,new Set(vars))
        switch(action){
          case 'BIND':
            if(local.has(a)) fail(l,'Duplicate declaration '+a)
            local.add(a)
            break
          case 'LOAD': case 'STORE':
            if(!env.some(scope=>scope.has(a))) fail(l,'Unknown variable: '+a)
            break
          case 'CALL':
            if(!calls.has(a)|| (calls.get(a)!==-1&&calls.get(a)!==b))
              fail(l,'Check function name and argument count for '+a)
            break
          case 'RETURN':if(!inFunction) fail(l,'send is only valid inside cook');break
          case 'IF':case 'LOOP':nested(a);nested(b);break
          case 'OR':case 'AND':nested(a);break
          case 'SCAN':nested(b,[a]);break
          case 'REPLAY':
            nested(a)
            for(const rule of b){
              if(rule.level) nested(rule.level)
              nested(rule.body,['step','price','prev','ticker','entry','peak','dd'])
            }
            break
        }
      }
    }
    visit(program.main,[],false,globals)
    for(const f of program.functions)visit(f.body,[globals],true,new Set(f.params))
    return {format:program.format,functions:program.functions.length,instructions}
  }
  return {lex,parse,run,inspect,diagnostic,compile,check,opcodes:[...names]}
})()
if(typeof module!=='undefined') module.exports=Ritel
