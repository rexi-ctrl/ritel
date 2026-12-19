// RVM1: numeric opcodes, stack expressions and structured control blocks.
// The compiler emits only JSON-compatible operands, never executable JS.
function RitelCompiler(parse) {
  const names='CONST LOAD LIST NEG NOT BINARY AND OR CALL TAPE DROP BIND STORE RETURN IF LOOP SCAN REPLAY FORK'.split(' ')
  const op=Object.fromEntries(names.map((name,i)=>[name,i]))
  function expr(t,code=[]) {
    const emit=(name,...args)=>code.push([op[name],t.line,...args])
    switch(t.kind) {
      case 'literal':emit('CONST',t.type,t.v,t.symbol||null);break
      case 'var':emit('LOAD',t.name);break
      case 'list':for(const item of t.items) expr(item,code);emit('LIST',t.items.length);break
      case 'unary':expr(t.arg,code);emit(t.op==='!'?'NOT':'NEG');break
      case 'binary':
        expr(t.left,code)
        if(t.op==='&&'||t.op==='||') emit(t.op==='&&'?'AND':'OR',expr(t.right))
        else { expr(t.right,code);emit('BINARY',t.op) }
        break
      case 'call':for(const arg of t.args) expr(arg,code);emit('CALL',t.name,t.args.length);break
      case 'fork':expr(t.start,code);emit('FORK',t.moves);break
      case 'tape':expr(t.start,code);emit('TAPE',t.symbol,t.moves);break
      default:throw Error('Unknown expression '+t.kind)
    }
    return code
  }
  function block(body) {
    const out=[]
    for(const t of body) {
      const emit=(name,...args)=>out.push([op[name],t.line,...args])
      switch(t.kind) {
        case 'cook':break
        case 'bullish':expr(t.test,out);emit('IF',block(t.body),block(t.alt));break
        case 'grind':emit('LOOP',expr(t.test),block(t.body));break
        case 'scan':expr(t.items,out);emit('SCAN',t.name,block(t.body));break
        case 'replay':
          emit('REPLAY',expr(t.source),t.rules.map(r=>({
            line:r.line,event:r.event,bps:r.bps,level:r.level?expr(r.level):null,body:block(r.body)
          })))
          break
        default:
          expr(t.value,out)
          emit(({bag:'BIND',set:'STORE',expr:'DROP',send:'RETURN'})[t.kind],t.name||null)
      }
    }
    return out
  }
  function compile(source) {
    const ast=parse(source)
    const functions=ast.filter(t=>t.kind==='cook').map(t=>({name:t.name,params:t.params,line:t.line,body:block(t.body)}))
    return {format:'RVM1',functions,main:block(ast)}
  }
  return {compile,names}
}
if(typeof module!=='undefined') module.exports=RitelCompiler
