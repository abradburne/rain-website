const one=(s,parent=document)=>parent.querySelector(s)
const all=(s,parent=document)=>[...parent.querySelectorAll(s)]
for(const b of all('.switch button')){
  b.onclick=()=>{
    for(const tab of all('.switch button')){
      tab.setAttribute('aria-pressed',String(tab===b))
      one('#'+tab.dataset.target).hidden=tab!==b
    }
  }
}
for(const block of all('.panel, article pre')){
  const copy=document.createElement('button')
  copy.className='copy'
  copy.textContent='Copy'
  copy.onclick=async()=>{
    const code=one('pre:not([hidden]) code',block)||one('code',block)
    try{await navigator.clipboard.writeText(code.textContent);copy.textContent='Copied'}
    catch{const range=document.createRange();range.selectNodeContents(code);getSelection().removeAllRanges();getSelection().addRange(range);copy.textContent='Selected'}
    setTimeout(()=>copy.textContent='Copy',1700)
  }
  block.append(copy)
}
const topics=one('#topics')
if(topics){
  const sidebar=one('#chapters')
  const chapters=all('a',sidebar)
  const articles=all('.pages article')
  const sections=one('#sections')
  const skip=one('.jump')
  for(const button of all('article .copy'))button.setAttribute('aria-live','polite')
  // Preserve exact command text for copying, including literal newlines.
  const shell=/^(?:rain|blood|git|curl|cd|mkdir|export|[.]\/rain-app)(?=\s)|^base=/
  for(const sample of all('article pre code')){
    const lines=sample.textContent.split('\n')
    if(sample.childElementCount||!lines.every(line=>shell.test(line)))continue
    const fragment=document.createDocumentFragment()
    lines.forEach((text,index)=>{
      if(index)fragment.append('\n')
      const line=document.createElement('span')
      const command=document.createElement('span')
      line.className='invocation'
      command.textContent=text.match(shell)[0]
      line.append(command,text.slice(command.textContent.length))
      fragment.append(line)
    })
    sample.replaceChildren(fragment)
  }
  let headings=[], buttons=[], current
  function toggle(open){
    sidebar.classList.toggle('open',open)
    topics.setAttribute('aria-expanded',String(open))
  }
  function jump(target){
    toggle(false)
    target.tabIndex=-1
    target.focus({preventScroll:true})
    target.scrollIntoView({block:'start'})
  }
  function highlight(){
    if(!buttons.length||!sections.offsetWidth||!current.offsetWidth)return
    let selected=0
    for(let i=0;i<headings.length;i++){
      if(headings[i].getBoundingClientRect().top>145)break
      selected=i
    }
    if(scrollY>0&&scrollY+innerHeight>=document.documentElement.scrollHeight-1){
      const focused=headings.indexOf(document.activeElement)
      selected=focused<0?buttons.length-1:focused
    }
    buttons.forEach((button,i)=>{
      if(i===selected)button.setAttribute('aria-current','location')
      else button.removeAttribute('aria-current')
    })
  }
  function sync(event){
    // The browser may apply :target after deferred scripts run.
    current=articles.find(page=>location.hash==='#'+page.id)||articles[0]
    const title=one('h1',current)
    document.title=title.textContent+' — Rain 0.0.1'
    for(const link of chapters){
      const active=link.hash==='#'+current.id
      link.classList.toggle('active',active)
      if(active)link.setAttribute('aria-current','page')
      else link.removeAttribute('aria-current')
    }
    headings=all('h2',current)
    buttons=headings.map(heading=>{
      const button=document.createElement('button')
      button.textContent=heading.textContent
      button.onclick=()=>{jump(heading);highlight()}
      return button
    })
    sections.replaceChildren(...buttons)
    sections.parentElement.hidden=!buttons.length
    toggle(false)
    if(event){
      title.tabIndex=-1
      title.focus({preventScroll:true})
    }
    window.scrollTo(0,0)
    requestAnimationFrame(highlight)
  }
  chapters.forEach((link,i)=>{
    link.onclick=()=>{
      toggle(false)
      if(link.hash===location.hash)jump(one('h1',current))
    }
    const next=chapters[i+1]
    if(!next)return
    const a=next.cloneNode(true)
    a.className='next'
    a.textContent='Next → '+a.textContent
    one(link.hash).append(a)
  })
  topics.onclick=()=>toggle(!sidebar.classList.contains('open'))
  sidebar.onkeydown=topics.onkeydown=event=>{
    if(event.key==='Escape'&&sidebar.classList.contains('open')){
      toggle(false)
      topics.focus()
    }
  }
  skip.onclick=event=>{event.preventDefault();jump(one('h1',current))}
  addEventListener('hashchange',sync)
  addEventListener('scroll',highlight,{passive:true})
  addEventListener('resize',highlight)
  addEventListener('load',highlight)
  sync()
}
const palette=document.createElement('dialog')
palette.setAttribute('aria-label','Search documentation')
palette.innerHTML='<form method="dialog"><input type="search" autofocus placeholder="Search guides and commands…" aria-label="Search guides and commands"><button type="button">Esc</button></form><div></div>'
document.body.append(palette)
const input=one('input',palette),results=one('div',palette)
let selected=0
function choose(n){
  const links=all('a',results)
  if(!links.length)return
  selected=(n+links.length)%links.length
  links.forEach((a,i)=>a.classList.toggle('chosen',i===selected))
  links[selected].scrollIntoView({block:'nearest'})
}
function search(){
  results.replaceChildren()
  const words=input.value.trim().toLowerCase().replace(/^rain(?:\s+|$)/,'').replace(/--(?=\w)/g,'').split(/\s+/)
  const matches=guides.filter(g=>words.every(w=>g.join(' ').toLowerCase().includes(w)))
  const command=words[0]==='client'&&words[1]==='compare'?'debug':{
    new:'start',web:'start',dev:'start',explain:'debug',replay:'debug',doctor:'debug',
    watch:'debug',storage:'files',test:'test',jobs:'jobs',inspect:'agents',context:'agents',
    help:'agents',routes:'agents',verify:'agents',access:'auth',generate:'models',
    client:'views',views:'views',deploy:'release',release:'release'
  }[words[0]]
  if(command && words.length>1 && (!matches.length || /^rain\s/i.test(input.value.trim()))){
    const fallback=guides.find(g=>g[0]===command)
    if(fallback && !matches.includes(fallback))matches.push(fallback)
  }
  const rank=g=>g[0]===command?2:Number(g[1].toLowerCase().includes(words[0]))
  matches.sort((a,b)=>rank(b)-rank(a))
  for(const [id,title,description] of matches){
    const a=document.createElement('a')
    a.href='docs.html#'+id
    a.textContent=title
    const summary=document.createElement('span')
    summary.textContent=description
    a.append(summary)
    a.onclick=()=>palette.close()
    results.append(a)
  }
  if(!matches.length)results.innerHTML='<p>No matches. Try “routes”, “jobs” or “migrate”.</p>'
  choose(0)
}
function openSearch(){input.value='';palette.showModal();search();input.focus()}
one('.search').onclick=openSearch
one('button',palette).onclick=()=>palette.close()
palette.onclick=e=>{if(e.target===palette)palette.close()}
input.oninput=search
input.onkeydown=e=>{
  if(['ArrowUp','ArrowDown'].includes(e.key)){
    e.preventDefault();choose(selected+(e.key==='ArrowUp'?-1:1))
  }
}
one('form',palette).onsubmit=e=>{e.preventDefault();one('.chosen',results)?.click()}
document.addEventListener('keydown',e=>{
  if(!palette.open&&(e.key==='/'||((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'))){
    e.preventDefault();openSearch()
  }
})
const guides=[
  [
    "start",
    "Get started",
    "Build a local web app with accounts, HTML views, a typed browser client and a SQLite database.",
    "new web CLI quickstart install macOS Linux git clone build dev register server"
  ],
  [
    "agents",
    "Agent workflow",
    "Find models and public operations, preview a change and verify it with compact reports.",
    "help context find inspect model routes operation id operationId AGENTS.md skill dry-run JSON brief verify plan generated token workflow stale_client stale_views"
  ],
  [
    "api",
    "Your first API",
    "Build a local project tracker in a separate directory.",
    "tracker CRUD relationships curl JSON routes tasks serve OpenAPI"
  ],
  [
    "models",
    "Models & migrations",
    "A model declaration generates bound queries, HTTP handlers, tests and a forward migration.",
    "generate index unique lookup non-unique indexes plan status migrate ORM query preload foreign keys validate Draft filter select subquery pagination scoped keyset benchmark"
  ],
  [
    "views",
    "Views & clients",
    "Serve a whole HTML page, update a fragment or generate a TypeScript module for React, Svelte or Vue.",
    "Idempotency-Key write_once prune_writes newWriteKey idempotent retry failed lost response replay duplicate messages 409 HTML component layouts forms SPA Vue Svelte React fragment conditional refresh_fragment fragment_digest Rain.seedFragment Rain.fragment X-Rain-Fragment client typed routes append_view HtmlBuf repeated components escaping flash SQLite lock"
  ],
  [
    "auth",
    "Sessions & policies",
    "Web apps deny generated model routes by default.",
    "login permissions password accounts authorization csrf X-CSRF-Token cookie encrypted authentication access status grants unexpired_grants recovery_pending recover recovery password reset revoke sessions host cookies CSP suspend resume invitation"
  ],
  [
    "live",
    "WebSockets",
    "Use a short change signal to tell clients when to fetch fresh, authorized state.",
    "live/me live_change notify subscribe topic unread events WebSocket"
  ],
  [
    "jobs",
    "Background jobs",
    "Commit a database change and its follow-up job together.",
    "worker schedules retry queue tick attempts lease enqueue"
  ],
  [
    "files",
    "Storage & search",
    "Files can live in your application database or a private S3-compatible bucket.",
    "storage explain file images multipart direct S3 attachments thumbnail search FTS5 GIN"
  ],
  [
    "test",
    "Testing",
    "Rain’s generated HTTP tests exercise the router using isolated in-memory SQLite.",
    "WebTests logout as_user HTTP policy tests lint checks brief -k filter test list names next_offset --json rerun_argv"
  ],
  [
    "debug",
    "Debugging",
    "Start with the failing request.",
    "doctor explain watch once errors after route replay trace X-Request-ID RainError synthetic test debug.blood policy CSRF checkpoints RAIN_TRACE ready metrics health logs inspect storage debug server job retry client compare signatures baseline"
  ],
  [
    "release",
    "Deployment",
    "Rehearse a release on a restricted host.",
    "deploy release Linux systemd SQLite checkpoints RAIN_SQLITE_CHECKPOINT_PAGES WAL benchmark performance latency throughput Postgres PostgreSQL TLS origin production backups worker"
  ]
]
if(topics)for(const guide of guides)guide.push(document.getElementById(guide[0]).textContent)
