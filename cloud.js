// Supabase JS 2.121.0 bundled locally. Session persistence requires explicit opt-in.
window.studioCloud=(()=>{
 const root=document.getElementById('studioCloud'),q=id=>root.querySelector('#'+id)
 root.innerHTML=`<style>
 #studioCloud{margin:10px 0 18px;font-size:14px}#studioCloud summary{cursor:pointer;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;color:#526761}
 #studioCloud .card{margin-top:10px}#studioCloud input{width:100%;box-sizing:border-box;margin:5px 0 10px}#studioCloud [hidden]{display:none!important}
 #passBox::backdrop{background:#263d3a80}#studioCloud #cloudInfo{overflow-wrap:anywhere}#cloudHistory button{margin:4px}
 </style><details><summary><b id="cloudLabel">正在核对云端版本</b><span>同步与版本 ▾</span></summary>
 <section class="card"><p>同步选题、脚本、分镜文字、进度、投入和账号统计。图片、音视频、工程文件、素材笔记和热榜缓存留在本机。请将原文件保存在硬盘上，换设备须重新选择素材。</p>
 <div id="cloudSession" hidden><p id="cloudInfo"></p>
 <div class="row"><button id="cloudRefresh">立即同步</button><button id="cloudVersions">查看历史版本</button><button id="cloudExit">退出登录</button></div>
 <div id="cloudConflict" hidden><p>两端内容不同，已暂停写入。先导出本机备份，再选择保留的版本。</p><div class="row"><button id="cloudExport">导出本机备份</button><button id="cloudPull">使用云端</button><button id="cloudPush">使用本机</button></div></div>
 <div id="cloudHistory"></div><button id="openPass">设置工作台密码</button></div>
 <p>退出后本地副本仍保留，仅在私人设备上登录。云端可恢复最近 20 次保存。</p></section></details>
 <dialog id="passBox" aria-labelledby="passTitle" style="width:min(420px,90vw);border:none;border-radius:20px;background:#fffefa;padding:26px;color:#314b46;box-sizing:border-box">
 <h2 id="passTitle">设置工作台密码</h2><p>你已登录。设置后，下次可以用邮箱和工作台密码登录。</p>
 <form id="passwordForm" method="dialog">
 <label>新密码 · 至少 10 位<input id="newPass" type="password" required minlength="10" autocomplete="new-password"></label>
 <label>再次输入新密码<input id="repeatPass" type="password" required autocomplete="new-password"></label>
 <div class="row"><button class="primary" id="setPass">保存密码</button><button type="button" id="skipPass">暂不设置，进入工作台</button></div></form>
 <p id="passMsg" role="status"></p><button hidden id="donePass">进入工作台</button></dialog>
`
 const label=t=>q('cloudLabel').textContent=t
 const url='https://ldwkefgzbyqnawjxukpu.supabase.co',pub='sb_publishable_PWB-08T9SAEG_IRz_pT6YA_eoqrYnPq'
 const authKey=key+'-auth'
 const client=remember=>StudioDB.createClient(url,pub,{auth:{storageKey:authKey,persistSession:remember,detectSessionInUrl:false}})
 let active,timer
 const local=k=>['scMediaNotes','week','scPick','scFilm'].includes(k)
 const snapshot=()=>Object.fromEntries(Object.entries(s).filter(([k])=>!local(k)))
 const serialize=o=>JSON.stringify(Object.entries(o).sort(([a],[b])=>a<b?-1:a>b?1:0))
 function verify(o){
  if(!validStudioState(o)||Object.keys(o).some(local)||hasCredential(o)||/(?:data:[\w.+/-]+;base64,|blob:|file:\/\/\/|[A-Za-z]:\\\\|\/Users\/|\/home\/|sb_secret_|eyJ[\w-]{15,}\.)/i.test(JSON.stringify(o)))throw Error('blocked')
 }
 function queue(){
  if(!active||active.conflict)return
  clearTimeout(timer)
  label(navigator.onLine?'已存本机 · 等待同步':'离线 · 已存本机')
  timer=setTimeout(()=>sync(),1200)
 }
 function apply(data){
  verify(data)
  const before=s
  s={...Object.fromEntries(Object.entries(before).filter(([k])=>local(k))),...data}
  if(!save()){s=before;throw Error('storage')}
  draw()
 }
 function mark(c,rev,data){
  c.rev=rev;c.conflict=null;q('cloudConflict').hidden=true
  c.baseline={rev,data}
  label('云端已同步 · v'+rev)
 }
 function conflict(c,row){
  root.querySelector('details').open=true;c.conflict=row;q('cloudConflict').hidden=false;q('cloudPull').disabled=!row.rev
  q('cloudPush').disabled=!Object.keys(snapshot()).length
  label('两端版本不同 · 点击处理')
 }
 async function sync(choice='',expected){
  const c=active
  if(!c)return
  if(c.busy){c.again=true;return}
  if(!navigator.onLine){label('离线 · 已存本机');return}
  if(c.conflict&&!choice){c.conflict=null;q('cloudConflict').hidden=true}
  c.busy=true
  try{
   const original=serialize(snapshot())
   const {data:remote,error}=await c.db.from('studio_state').select('data,rev').eq('user_id',c.uid).maybeSingle()
   if(active!==c)return
   if(error)throw error
   const row=remote||{rev:0,data:{}},here=snapshot()
   verify(here);verify(row.data)
   const a=serialize(here),b=serialize(row.data)
   const base=c.baseline
   if(choice&&(row.rev!==expected||a!==original))return conflict(c,row)
   if(a===b)return mark(c,row.rev,here)
   if(!choice&&c.rev!==undefined&&row.rev<c.rev)return conflict(c,row)
   if(!choice){
    if(!base&&!Object.keys(here).length&&row.rev){choice='pull';expected=row.rev}
    else if(base&&base.rev===row.rev&&serialize(base.data)===b)choice='push'
    else if(base&&serialize(base.data)===a&&row.rev>base.rev)choice='pull'
    else return conflict(c,row)
   }
   if(choice==='pull'){
    if(!row.rev)return conflict(c,row)
    if(expected===undefined&&(document.activeElement.matches('input,textarea,select,[contenteditable]')||document.getElementById('story'))){
     label('云端有更新 · 结束编辑后刷新');return
    }
    apply(row.data);mark(c,row.rev,row.data);return
   }
   const table=c.db.from('studio_state')
   const op=row.rev?table.update({data:here,rev:row.rev+1}).eq('user_id',c.uid).eq('rev',row.rev):table.insert({user_id:c.uid,data:here,rev:1})
   const result=await op.select('rev').maybeSingle()
   if(active!==c)return
   if(result.error||!result.data)throw Error('race')
   mark(c,result.data.rev,here)
   if(a!==serialize(snapshot()))queue()
  }catch(e){
   if(active===c)label(e.message==='blocked'?'已暂停 · 请检查密钥、路径或数据格式':e.message==='storage'?'本机空间不足 · 请先导出':'同步未确认 · 已保留本机，请重试')
  }finally{
   c.busy=false
   if(c.again&&active===c){c.again=false;queue()}
  }
 }
 const gate=document.getElementById('entry'),g=id=>gate.querySelector('#'+id)
 const notice=t=>g('loginNotice').textContent=t
 function busy(on){
  gate.querySelectorAll('button,input').forEach(el=>el.disabled=on)
 }
 function openDesk(){
  document.body.classList.add('entered')
  scrollTo(0,0)
 }
 g('guestEnter').onclick=()=>{
  studioMode='guest'
  s={ops:JSON.stringify({brand:'示例栏目 · 用一个小实验理解日常心理',experiment:'本周尝试把互动选择放在开头，观察 5 秒留存。'})}
  w=0;showSample=false
  root.innerHTML='<div class="row" style="justify-content:space-between;padding:12px 0"><b>游客模式 · 刷新后不保留记录</b><button id="guestLeave">返回登录</button></div>'
  q('guestLeave').onclick=()=>location.reload()
  document.querySelector('footer').hidden=true
  g('loginForm').reset()
  openDesk();draw()
 }
 async function mail(){
  const email=g('cloudEmail')
  if(!email.reportValidity())return
  busy(true);notice('正在发送…')
  try{
   const {error}=await client(false).auth.signInWithOtp({email:email.value.trim(),options:{shouldCreateUser:false,emailRedirectTo:'https://shen-szm.github.io/growth-workbench/'}})
   notice(error?authHint(error,'邮件发送失败，请核对邮箱或稍后重试。'):'请查收最新的登录邮件，打开链接即可登录并设置密码。')
  }catch{notice('暂时无法连接，请稍后重试。')}finally{busy(false)}
 }
 g('cloudMail').onclick=mail;g('forgot').onclick=mail
 function authHint(e,fallback){
  if(e.status===429)return '请求过于频繁，请稍后再试，或先查收最近的登录邮件。'
  if(e.code==='invalid_credentials')return '邮箱或工作台密码不匹配。只验证过邮箱？请点「首次登录 / 用邮箱链接登录」，通过邮件设置密码。'
  if(e.code==='email_not_confirmed')return '请先通过邮件验证邮箱。'
  if(e.name==='AuthRetryableFetchError'||e instanceof TypeError)return '无法连接登录服务，请检查网络后重试。'
  return fallback
 }
 const box=q('passBox'),form=q('passwordForm'),msg=q('passMsg')
 function setupPassword(){
  form.hidden=false;form.reset();msg.textContent='';q('donePass').hidden=true
  box.showModal()
 }
 q('openPass').onclick=setupPassword
 q('skipPass').onclick=q('donePass').onclick=()=>box.close()
 box.onclose=()=>form.reset()
 box.oncancel=e=>{if(q('setPass').disabled)e.preventDefault()}
 form.onsubmit=async e=>{
  e.preventDefault()
  const password=q('newPass').value
  if(password.length<10||password.trim().length<10){msg.textContent='请使用至少 10 位独立密码。';return}
  if(password!==q('repeatPass').value){msg.textContent='两次密码不一致，请重新确认。';return}
  q('setPass').disabled=q('skipPass').disabled=true;msg.textContent='正在保存…'
  try{
   const {error}=await active.db.auth.updateUser({password})
   if(error){
    msg.textContent=error.code==='same_password'?'与已有密码相同，无需修改。':error.code==='weak_password'?'密码强度不足，请换一个更长的独立密码。':authHint(error,'密码未修改，请用新邮件链接登录后重试。')
    return
   }
   form.reset();form.hidden=true;q('donePass').hidden=false
   msg.textContent='密码设置成功。下次可用这个密码登录。'
  }catch{msg.textContent='未能确认密码是否保存，请检查网络。'}
  finally{q('setPass').disabled=q('skipPass').disabled=false}
 }
 async function login(tokens,resume=false){
  const password=g('cloudPassword').value
  g('cloudPassword').value=''
  busy(true);notice('正在验证私人空间…')
  let db
  try{
   const remember=resume||g('remember').checked
   db=client(remember)
   const {data,error}=tokens?await db.auth.setSession(tokens):resume?await db.auth.getUser():await db.auth.signInWithPassword({email:g('cloudEmail').value.trim(),password})
   if(error)throw error
   if(!data.user)throw Error('login')
   const uid=data.user.id
   const owner=await db.from('studio_owners').select('user_id').eq('user_id',uid).maybeSingle()
   if(owner.error||!owner.data)throw Error('owner')
   studioMode='owner'
   try{s=JSON.parse(localStorage.getItem(key))||{}}catch{s={}}
   if(s.scArchive){try{s.scArchive=JSON.stringify(JSON.parse(s.scArchive).map(cleanTopic))}catch{delete s.scArchive}}
   w=Number(s.week)||0
   loadPrivateTrends()
   await initStudio()
   const c=active={uid,db}
   if(!remember)try{localStorage.removeItem(authKey)}catch{}
   q('cloudInfo').textContent=data.user.email.replace(/^(.{1,3}).*(@.*)$/, '$1•••$2')+' · '+(remember?'此设备保持登录':'仅本页登录')
   q('cloudSession').hidden=false

   g('loginForm').reset()
   openDesk()
   if(tokens)setupPassword()
   db.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT'&&active===c)lockDesk()})
   c.channel=db.channel('studio').on('postgres_changes',{event:'*',schema:'public',table:'studio_state',filter:'user_id=eq.'+uid},()=>{if(active===c)queue()}).subscribe()
   await sync()
  }catch(e){
   if(active)return label('连接中断 · 已保留本地副本')
   studioMode='locked';s={};app.replaceChildren()
   if(db){db.auth.stopAutoRefresh();if(!resume)db.auth.signOut({scope:'local'}).catch(()=>{})}
   notice(e.message==='owner'?'未能验证访问权限，请核对邮箱和网络。':resume?'登录状态已过期或网络不可用，请重新登录。':authHint(e,tokens?'邮件链接已失效，请重新发送。':'未能登录，请使用邮箱链接或稍后重试。'))
  }finally{busy(false)}
 }
 g('loginForm').onsubmit=e=>{e.preventDefault();login()}
 const params=new URLSearchParams(location.hash.slice(1))
 if(params.has('access_token')||params.has('error_description')){
  history.replaceState(null,'',location.pathname+location.search)
  if(params.has('access_token')&&params.has('refresh_token'))login({access_token:params.get('access_token'),refresh_token:params.get('refresh_token')})
  else notice('验证链接已失效，请重新发送')
 }else{
  try{if(localStorage.getItem(authKey))login(null,true)}catch{}
 }
 q('cloudRefresh').onclick=()=>sync()
 q('cloudExport').onclick=backup
 for(const [id,action] of [['cloudPull','pull'],['cloudPush','push']])q(id).onclick=()=>{
  const row=active.conflict
  if(row&&confirm(action==='pull'?'用云端 v'+row.rev+' 替换本机同步范围内的记录？':'将本机记录同步到私人云端，替换 v'+row.rev+'？'))sync(action,row.rev)
 }
 q('cloudVersions').onclick=async()=>{
  const c=active,box=q('cloudHistory')
  const {data,error}=await c.db.from('studio_versions').select('rev,updated_at').eq('user_id',c.uid).order('rev',{ascending:false}).limit(20)
  if(active!==c)return
  box.textContent=error?'历史读取失败':data.length?'选择要恢复的版本。':'暂无历史版本'
  if(error)return
  for(const v of data){
   const btn=document.createElement('button')
   btn.textContent='v'+v.rev+' · '+new Date(v.updated_at).toLocaleString()
   btn.onclick=async()=>{
    if(active!==c||c.busy||c.conflict||!c.rev)return label('请先完成同步并解决冲突')
    const result=await c.db.from('studio_versions').select('data').eq('user_id',c.uid).eq('rev',v.rev).single()
    if(active!==c||c.busy||c.conflict||result.error)return
    if(confirm('恢复 v'+v.rev+' 并作为新版本保存？当前未同步的编辑将被替换。')){
     try{apply(result.data.data);await sync()}catch{label('版本未恢复 · 请检查数据')}
    }
   }
   box.append(btn)
  }
 }
 const logoutKey=key+'-logout'
 function lockDesk(){
  active=null;studioMode='locked';s={};clearTimeout(timer)
  document.body.classList.remove('entered');app.replaceChildren()
  location.reload()
 }
 window.addEventListener('storage',e=>{if(active&&(e.key===logoutKey||(e.key===authKey&&!e.newValue)))lockDesk()})
 window.addEventListener('pagehide',()=>{if(active)document.body.classList.remove('entered')})
 window.addEventListener('pageshow',e=>{if(e.persisted&&active)lockDesk()})
 q('cloudExit').onclick=async()=>{
  const c=active
  if(c.busy)return label('同步进行中，请稍后退出')
  clearTimeout(timer)
  if(!c.conflict)await sync()
  if(active!==c)return
  if((!c.baseline||serialize(c.baseline.data)!==serialize(snapshot()))&&!confirm('还有本机修改没有同步，保留在当前设备并退出？'))return
  active=null;studioMode='locked';clearTimeout(timer);s={}
  document.body.classList.remove('entered');app.replaceChildren();busy(true);notice('正在退出…')
  c.db.auth.stopAutoRefresh()
  await Promise.race([c.db.auth.signOut({scope:'local'}).catch(()=>{}),new Promise(resolve=>setTimeout(resolve,2400))])
  try{localStorage.removeItem(authKey);localStorage.setItem(logoutKey,String(Date.now()))}catch{}
  lockDesk()
 }
 window.addEventListener('online',queue)
 setInterval(()=>{if(active&&!active.busy&&!active.conflict&&!document.hidden)sync()},60000)
 return {queue}
})()
