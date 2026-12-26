// Supabase JS 2.121.0 bundled locally. No file uploads or persistent login tokens.
window.studioCloud=(()=>{
 const root=document.getElementById('studioCloud'),q=id=>root.querySelector('#'+id)
 root.innerHTML=`<style>
 #studioCloud{margin:10px 0 18px;font-size:14px}#studioCloud summary{cursor:pointer;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;color:#526761}
 #studioCloud .card{margin-top:10px}#studioCloud input{width:100%;box-sizing:border-box;margin:5px 0 10px}#studioCloud [hidden]{display:none!important}
 #studioCloud #cloudInfo{overflow-wrap:anywhere}#cloudHistory button{margin:4px}
 </style><details><summary><b id="cloudLabel">本地保存 · 连接私人云端</b><span>同步与版本 ▾</span></summary>
 <section class="card"><p>同步选题、脚本、分镜文字、进度、投入和账号统计。图片、音视频、工程文件、素材笔记和热榜缓存留在本机。请将原文件保存在硬盘上，换设备须重新选择素材。</p>
 <div id="cloudLogin"><p>仅在自己的设备上登录。使用工作台项目中的用户账号，切勿填写 Supabase 管理密码。</p>
 <label>工作台邮箱<input id="cloudEmail" type="email"></label>
 <button id="cloudMail">发送邮箱登录链接</button><p>首次登录请用邮箱链接，验证后可以设置独立密码，供本机版和其他设备使用。</p><label>工作台密码<input id="cloudPassword" type="password" autocomplete="off"></label>
 <button class="primary" id="cloudConnect">登录并核对数据</button></div>
 <div id="cloudSession" hidden><p id="cloudInfo"></p>
 <div class="row"><button id="cloudRefresh">立即同步</button><button id="cloudVersions">查看历史版本</button><button id="cloudExit">断开连接</button></div>
 <div id="cloudConflict" hidden><p>两端内容不同，已暂停写入。先导出本机备份，再选择保留的版本。</p><div class="row"><button id="cloudExport">导出本机备份</button><button id="cloudPull">使用云端</button><button id="cloudPush">使用本机</button></div></div>
 <div id="cloudHistory"></div><details><summary>设置工作台密码</summary><label>至少 12 位，使用独立密码<input id="newPass" type="password" autocomplete="new-password"></label><button id="setPass">保存工作台密码</button></details></div>
 <p>仅本页保持登录。断开或关闭后，本地副本仍保留，重新登录会核对离线修改。云端可恢复最近 20 次保存。</p></section></details>`
 const label=t=>q('cloudLabel').textContent=t
 const url='https://ldwkefgzbyqnawjxukpu.supabase.co',pub='sb_publishable_PWB-08T9SAEG_IRz_pT6YA_eoqrYnPq'
 const client=()=>StudioDB.createClient(url,pub,{auth:{persistSession:false,detectSessionInUrl:false}})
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
  c.conflict=row;q('cloudConflict').hidden=false;q('cloudPull').disabled=!row.rev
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
    if(base&&base.rev===row.rev&&serialize(base.data)===b)choice='push'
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
 q('cloudMail').onclick=async()=>{
  const email=q('cloudEmail').value.trim()
  if(!email||!q('cloudEmail').checkValidity())return label('请填写工作台邮箱')
  q('cloudMail').disabled=true
  try{
   const {error}=await client().auth.signInWithOtp({email,options:{emailRedirectTo:'https://shen-szm.github.io/growth-workbench/'}})
   label(error?'邮件未发送 · 请检查授权或稍后再试':'请在常用浏览器打开邮箱中的登录链接')
  }finally{q('cloudMail').disabled=false}
 }
 q('setPass').onclick=async()=>{
  const password=q('newPass').value
  q('newPass').value=''
  if(password.length<12)return label('请使用至少 12 位独立密码')
  const {error}=await active.db.auth.updateUser({password})
  label(error?'未更新，请重新验证邮箱后再试':'工作台密码已设置')
 }
 async function login(tokens){
  const password=q('cloudPassword').value
  q('cloudPassword').value=''
  if(!tokens&&!password)return label('请填写工作台密码，或用邮件登录')
  q('cloudConnect').disabled=true;label('正在验证私人空间…')
  let db
  try{
   db=client()
   const {data,error}=tokens?await db.auth.setSession(tokens):await db.auth.signInWithPassword({email:q('cloudEmail').value.trim(),password})
   if(error)throw Error('login')
   const uid=data.user.id
   const owner=await db.from('studio_owners').select('user_id').eq('user_id',uid).maybeSingle()
   if(owner.error||!owner.data)throw Error('owner')

   const c=active={uid,db}
   q('cloudInfo').textContent=data.user.email+' · '+url
   q('cloudLogin').hidden=true;q('cloudSession').hidden=false
   c.channel=db.channel('studio').on('postgres_changes',{event:'*',schema:'public',table:'studio_state',filter:'user_id=eq.'+uid},()=>{if(active===c)queue()}).subscribe()
   await sync()
  }catch(e){
   if(!active&&db){db.auth.stopAutoRefresh();db.auth.signOut({scope:'local'}).catch(()=>{})}
   label(e.message==='owner'?'未获授权 · 请核对白名单与数据库':'登录失败 · 请检查连接和工作台账号')
  }finally{q('cloudConnect').disabled=false}
 }
 q('cloudConnect').onclick=()=>login()
 const params=new URLSearchParams(location.hash.slice(1))
 if(params.has('access_token')||params.has('error_description')){
  history.replaceState(null,'',location.pathname+location.search)
  root.querySelector('details').open=true
  if(params.has('access_token')&&params.has('refresh_token'))login({access_token:params.get('access_token'),refresh_token:params.get('refresh_token')})
  else label('验证链接已失效，请重新发送')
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
 q('cloudExit').onclick=()=>{
  const c=active
  if(c.busy)return label('同步进行中，请稍后断开')
  active=null;q('newPass').value='';clearTimeout(timer);c.db.removeAllChannels();c.db.auth.stopAutoRefresh();c.db.auth.signOut({scope:'local'}).catch(()=>{})
  q('cloudSession').hidden=true;q('cloudLogin').hidden=false;q('cloudHistory').textContent='';q('cloudConflict').hidden=true
  label('已断开 · 本机保留副本')
 }
 window.addEventListener('online',queue)
 setInterval(()=>{if(active&&!active.busy&&!active.conflict&&!document.hidden)sync()},60000)
 return {queue}
})()
