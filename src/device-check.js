// This probe uses fixed samples and its own worker. Never read the editor or its history.
function deviceCheck(){
  const health=$('health'),panel=$('device'),run=$('check')
  let generation=0,report=''
  function show(open){
    panel.hidden=!open
    health.setAttribute('aria-expanded',String(open))
    if(!open)health.focus()
  }
  health.onclick=()=>show(panel.hidden)
  $('closeCheck').onclick=()=>show(false)
  panel.onkeydown=e=>{if(e.key==='Escape')show(false)}
  function status(state,label){
    health.setAttribute('data-state',state)
    health.textContent=label+'  ›'
    health.setAttribute('aria-label','Device check. '+label+'. Show or hide report.')
  }
  function check(){
    if(generation&&run.disabled)return
    generation++
    run.disabled=$('copyReport').disabled=$('exportReport').disabled=true
    report=$('report').value=$('feedback').textContent=$('roast').textContent=''
    $('verdict').textContent='Checking your browser…'
    $('advice').textContent='You can keep using the chart.'
    status('checking','Checking…')
    const stamp=new Date().toISOString()
    const viewport=innerWidth+' × '+innerHeight
    const fits=document.body.scrollWidth<=innerWidth+1
    const sample='bag t=tape $RITEL [1 SOL,+900%,-100%];shill(quote(t,1),quote(t,2));'
    const expected='10.00 SOL 0.00 SOL'
    function test(fn){try{return !!fn()}catch{return false}}
    const vm=test(()=>Ritel.inspect(sample,null,'vm').output===expected)
    const tree=test(()=>Ritel.inspect(sample,null,'tree').output===expected)
    const replay=test(()=>Ritel.run('replay tape $A [1 SOL,+100%,-30%] { dip 25% => shill(step); }')==='2')
    let worker,url,finished=false
    const timer=setTimeout(()=>done('TIMEOUT'),3500)
    function done(workerResult){
      if(finished)return
      finished=true
      clearTimeout(timer)
      worker?.terminate()
      if(url)URL.revokeObjectURL(url)
      const editor=workerResult==='PASS'
      const score=[vm,tree,replay,fits,editor].filter(Boolean).length
      const ready=score===5
      const core=vm&&replay
      const summary=ready?'Ready':core?'Limited':'Check needed'
      status(ready?'ready':core?'limited':'error',(ready?'✓ ':'! ')+summary+' · '+score+'/5')
      $('verdict').textContent=ready?'Ritel is ready.':core?'Some features need attention.':'Ritel could not start reliably.'
      const help=[]
      if(!core)help.push('Reopen a fresh copy of Ritel Start in a browser before using the chart.')
      if(!tree)help.push('The second interpreter failed its sample. Try another browser.')
      if(!editor)help.push((core?'The chart still works. ':'')+(workerResult==='TIMEOUT'?'The editor took too long. Tap Run again.':'Open the saved file in a different browser to run edits.'))
      if(!fits)help.push('Part of the page is off screen. Rotate your phone and tap Run again.')
      $('advice').textContent=ready?'All five browser checks passed. Try your first rule.':help.join(' ')
      $('roast').textContent=ready?'Rito > Your device passed. Your trading skills remain unverified.':
        core?'Rito > The browser needs a minute. The candles can wait.':'Rito > Let’s fix the setup before we blame the chart.'
      $('announcement').textContent=$('verdict').textContent+' '+$('advice').textContent
      const result=value=>value?'PASS':'FAIL'
      report=[$('version').textContent+' · Browser check',stamp,summary+' · '+score+'/5',
        'Viewport '+viewport,'Page width '+result(fits),'VM '+result(vm),'TREE '+result(tree),
        'Replay '+result(replay),'Editor worker '+workerResult,
        '',ready?'All automatic checks passed.':help.join(' '),
        'Touch, keyboard, rotation and downloads were not tested automatically.'].join('\n')
      $('report').value=report
      run.disabled=$('copyReport').disabled=$('exportReport').disabled=false
    }
    try{
      url=URL.createObjectURL(new Blob([editorJob.script],{type:'text/javascript'}))
      worker=new Worker(url)
      worker.onerror=e=>{e.preventDefault();done('FAIL')}
      worker.onmessage=({data})=>done(data?.result?.output===expected?'PASS':'FAIL')
      worker.postMessage({source:sample})
    }catch{done('UNAVAILABLE')}
  }
  run.onclick=check
  $('copyReport').onclick=async()=>{
    if(!report)return
    const attempt=generation
    try{
      await navigator.clipboard.writeText(report)
      if(attempt===generation)$('feedback').textContent='Copied. Paste the report into your chat.'
    }catch{
      if(attempt!==generation)return
      $('more').open=true
      $('feedback').textContent='Automatic copy is blocked. Long-press the selected report and choose Copy, or save it as text.'
      $('report').focus()
      $('report').select()
    }
  }
  $('exportReport').onclick=()=>{
    if(!report)return
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'}))
    a.download='ritel-device-check.txt'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),10000)
  }
  check()
}
