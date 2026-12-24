// Recorded from three local Ember requests. No requests leave the page.
(()=>{
const cases=[
 ['107114275362583-9',608,6,'Message committed. The chat worker completed job #1 on its first attempt.'],
 ['107114240920500-2',47,0,'CSRF check failed. The handler never ran. Check the session cookie and X-CSRF-Token.'],
 ['107114277961333-10',69,3,'The handler rejected the message during validation. No transaction started.']
]
const get=id=>document.getElementById(id)
const sources=['jobs.blood#L13-L17','rain_web.blood#L551','web_app.blood#L378-L383']
const options=document.querySelectorAll('.cases button')
let choice=0
function show(i, replay=false){
 choice=i
 const [id,time,passed,reason]=cases[i]
 options.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)))
 document.querySelector('.command').firstChild.textContent='$ rain '+(replay?'replay ':'explain ')
 get('id').textContent=id
 get('elapsed').textContent=replay?'SQLite in memory':time+' µs'
 document.querySelectorAll('#trace li').forEach((li,n)=>{
   li.className=n<passed?'ok':n===passed?'failed':'idle'
   li.setAttribute('aria-label',li.textContent+' '+(n<passed?'passed':n===passed?'rejected':'skipped'))
   li.style.animationDelay=n*85+'ms'
 })
 const file=replay?'debug.blood':sources[i]
 get('source').href='https://github.com/abradburne/ember-rain/blob/dba91cd/'+file
 get('source').textContent=file.split('#')[0]+' ↗'
 get('result').textContent=replay?'Synthetic request. Status '+options[i].textContent.slice(0,3)+' and all recorded decisions matched. No original message data used.':reason
 get('replay').textContent=replay?'← Explain':'↻ Show replay'
 get('replay').onclick=()=>show(choice,!replay)
}
options.forEach((b,i)=>b.onclick=()=>show(i))
get('replay').hidden=false
show(0)
})()
