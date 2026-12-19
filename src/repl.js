'use strict'
const readline=require('node:readline')
const lang=require('./ritel')
const run=require('./runner')
function more(text){
  let depth=0
  const clean=text.replace(/"(?:[^"\\\n]|\\.)*"|\/\/[^\n]*/g,'')
  for(const ch of clean){
    if('([{'.includes(ch))depth++
    if(')]}'.includes(ch))depth--
  }
  return depth>0
}
function session(){
  let source='',output=''
  return {
    clear(){source='';output=''},
    source:()=>source,
    async submit(line,options={}){
      const expression=line.trimStart().startsWith('=')
      const addition=expression?'shill('+line.trimStart().slice(1).replace(/;\s*$/,'')+');':line
      const next=source+addition+'\n'
      let result
      try{result=await run({source:next},options)}
      catch(e){throw Error(lang.diagnostic(next,e,options))}
      const delta=result.output.slice(output.length+(output?1:0))
      if(!expression){source=next;output=result.output}
      return delta
    }
  }
}
async function start({humor=true}={}){
  const terminal=!!(process.stdin.isTTY&&process.stdout.isTTY)
  const rl=readline.createInterface({input:process.stdin,output:process.stdout,terminal,crlfDelay:Infinity})
  const state=session()
  let block='',active
  function report(message){
    console.error(message)
    if(!terminal)process.exitCode=1
  }
  function prompt(){
    if(terminal){rl.setPrompt(block?'   ... ':'ritel> ');rl.prompt()}
  }
  rl.on('SIGINT',()=>{
    if(active)active.abort()
    else{block='';console.log('Cleared pending input. Use .exit to leave.');prompt()}
  })
  if(terminal)console.log('ritel_ / local REPL   .help for commands   = 6 * 7 to begin')
  prompt()
  try{
    for await(const line of rl){
      const command=line.trim()
      if(command==='.exit')break
      if(command==='.clear'){block='';state.clear();console.log('Session cleared.')}
      else if(command==='.cancel'){block=''}
      else if(command==='.source')console.log(state.source().trimEnd())
      else if(command==='.help')console.log('Statements end in ;   = expression   .source   .clear   .cancel   .exit')
      else if(command||block){
        block+=line+'\n'
        if(more(block)){prompt();continue}
        active=new AbortController()
        try{
          const text=await state.submit(block,{signal:active.signal,humor})
          if(text)console.log(text)
        }catch(e){report(e.message)}
        finally{block='';active=null}
      }
      prompt()
    }
    if(block)report('Unfinished input discarded.')
  }finally{rl.close()}
}
module.exports={start,session,more}
