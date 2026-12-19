const run=require('../src/runner'),a=require('node:assert/strict')
async function test(){
  const job={source:'shill(42);'}
  a.equal((await run(job)).output,'42')
  const controller=new AbortController()
  const pending=run(job,{signal:controller.signal})
  controller.abort()
  await a.rejects(pending,/cancelled/)
  await a.rejects(run(job,{timeout:1}),/Time limit/)
  await a.rejects(run({source:'grind based {}'}),/steps/)
  a.equal((await run(job)).output,'42')
  console.log('Worker completion, abort, timeout and recovery passed')
}
test().catch(e=>{console.error(e);process.exitCode=1})
