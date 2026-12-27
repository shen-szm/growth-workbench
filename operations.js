const privateStudio=location.origin==='http://127.0.0.1:18763'
let syncEnabled=false,syncTimer,syncChain=Promise.resolve()
async function initStudio(){
 if(privateStudio)try{
  const res=await fetch('/state',{cache:'no-store',signal:AbortSignal.timeout(3000)})
  if(!res.ok)throw Error()
  const state=await res.json()
  if(Object.keys(state).length){
   if(localStorage.getItem(key+'-pending')==='yes'&&Object.keys(s).length){if(!confirm('上次本机同步未确认。保留浏览器中的进度并写入本机数据库？取消将使用数据库版本。'))s=state}
   else s=state
  }
  w=Number(s.week)||0;syncEnabled=true
  if(JSON.stringify(state)!==JSON.stringify(s))save()
  else{localStorage.setItem(key,JSON.stringify(s));localStorage.removeItem(key+'-pending');statusEl.textContent='已连接本机数据库'}
 }catch{statusEl.textContent='本机数据库不可用，当前仅存浏览器'}
 const latest=opRecords().at(-1)
 if(latest&&networks[latest.platform]&&opHours[latest.period]){network=latest.platform;windowId=latest.period}
 draw()
}
function syncStudio(){
 if(!privateStudio)return
 localStorage.setItem(key+'-pending','yes')
 if(!syncEnabled)return
 clearTimeout(syncTimer)
 syncTimer=setTimeout(()=>{
  if(hasCredential(s))return
  const body=JSON.stringify(s)
  syncChain=syncChain.then(async()=>{
   const res=await fetch('/state',{method:'POST',headers:{'Content-Type':'application/json'},body,signal:AbortSignal.timeout(8000)})
   if(!res.ok)throw Error()
   if(body===JSON.stringify(s)){localStorage.removeItem(key+'-pending');statusEl.textContent='已保存到本机数据库'}
  }).catch(()=>statusEl.textContent='数据库写入失败，请导出浏览器备份')
 },350)
}
const opStyle=`<style>
.ops{display:grid;gap:18px;overflow-wrap:anywhere}.ops .card{margin:0;min-width:0}.ops h1,.ops h2,.ops h3{margin:0 0 9px}.ops .duo{display:grid;grid-template-columns:1.4fr 1fr;gap:18px;min-width:0}.ops .banner{background:#e0e6e1;border-radius:20px;padding:26px}.ops small{color:#606572}.ops .pill{background:#f2e5da;border-radius:10px;padding:12px}.ops .entry{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:10px 0}.ops .entry label{flex:1 1 120px}.ops input:not([type=checkbox]),.ops select{width:100%;min-width:0;box-sizing:border-box}.ops .bars{display:flex;align-items:flex-end;height:137px;gap:5px;margin:16px 0 4px;border-bottom:1px solid #bbb}.ops .bars i{flex:1;border-radius:5px 5px 0 0;background:#b5b8ca}.ops .bars i.recent{background:#699086}.ops .line{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #e6e4df}.ops .line>*{min-width:0}.ops .line button{flex-shrink:0}.ops .line input{max-width:85px}.ops summary{cursor:pointer;font-weight:bold}.ops .metric{font-size:31px;font-weight:700}.ops progress{width:100%;accent-color:#65847d}.ops .track{display:flex;flex-wrap:wrap;gap:5px;margin:20px 0}.ops .track button{flex:1;white-space:nowrap}.ops .track .active{background:#535674;color:white}
@media(max-width:750px){.ops .duo{grid-template-columns:1fr}.ops .banner{padding:18px}.ops .line input{max-width:66px}.ops .line{gap:6px}.ops{grid-template-columns:minmax(0,1fr)}}
</style>`
let network=0,windowId=1,showSample=false
const networks=['抖音','B 站'],opChecks=['头像清晰，小图可辨','昵称好记，与科普方向一致','简介说清给谁看、解决什么问题','主页封面、字号与栏目风格统一','置顶或代表作能体现定位','有明确的系列入口或下一集引导','素材授权、引用与 AI 标识已检查','已检查账号安全和登录设备']
function opsRead(){
 try{const v=JSON.parse(s.ops);if(v&&typeof v==='object'&&!Array.isArray(v))return v}catch{}
 return {}
}
function opsWrite(changes){
 const prev=s.ops,next=JSON.stringify({...opsRead(),...changes})
 if(hasCredential(next)){alert('含疑似密钥，请移除后重试');return false}
 s.ops=next
 if(save())return true
 if(prev===undefined)delete s.ops;else s.ops=prev
 return false
}
function opRecords(){
 const a=opsRead().records
 return Array.isArray(a)?a.filter(v=>v&&typeof v.title==='string'&&typeof v.date==='string'&&Number.isSafeInteger(v.views)&&v.views>=0):[]
}
const csvFields=['平台','发布时间','作品标题','观察小时','播放量','完播率','5秒留存率','推荐流量占比'],opHours=[24,72,2,168]
function opTemplate(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\uFEFF'+csvFields.join(',')+'\r\n'],{type:'text/csv;charset=utf-8'}))
 a.download='账号体检模板.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function opParse(text){
 if(hasCredential(text))throw Error('检测到疑似凭据，请只保留统计字段。')
 const rows=text.trim().split(/\r?\n/).filter(v=>v.trim()).map((line,j)=>{
  const cells=[],pattern=/(?:^|,)(?:"((?:[^"]|"")*)"|([^",]*))(?=,|$)/gy
  let rest=line
  while(true){
   pattern.lastIndex=0
   const m=pattern.exec(rest)
   if(!m)throw Error('第 '+(j+1)+' 行引号或分隔符有误')
   cells.push((m[1]??m[2]).replaceAll('""','"').trim())
   if(pattern.lastIndex===rest.length)break
   rest=rest.slice(pattern.lastIndex+1)
  }
  return cells
 })
 const head=rows.shift().map(x=>({'日期':'发布时间','发布日期':'发布时间','标题':'作品标题','播放':'播放量','观察时长':'观察小时'}[x]||x).replace(/[ %％（）()]/g,''))
 if(!rows.length||rows.length>3000||csvFields.slice(0,5).some(k=>!head.includes(k))||new Set(head).size!==head.length)throw Error('请使用模板前五列，导入 1–3000 条数据。')
 return rows.map((row,j)=>{
  const [p,d,title,h,v,...rates]=csvFields.map(k=>row[head.indexOf(k)]??'')
  const platform=['抖音','B站','哔哩哔哩'].indexOf(p.replaceAll(' ','').toUpperCase()),period=opHours.indexOf(+h)
  const date=d.replaceAll('/','-').replace('T',' ').replace(/^(\d{4})-(\d{1,2})-(\d{1,2})$/,(_,y,m,t)=>y+'-'+m.padStart(2,'0')+'-'+t.padStart(2,'0')+' 00:00').replace(/:\d\d:\d\d$/,v=>v.slice(0,3))
  const dt=new Date(date.replace(' ','T')+'Z'),views=Number(v.replaceAll(',',''))
  const nums=rates.map(x=>x===''?null:Number(x.replace(/[%％]$/,'')))
  if(row.length>head.length||platform<0||period<0||!title||title.length>200||!/^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(date)||!isFinite(dt)||dt.toISOString().slice(0,16)!==date.replace(' ','T')||!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(v)||!Number.isSafeInteger(views)||nums.some((n,i)=>n!==null&&(!/^\d+(\.\d+)?[%％]?$/.test(rates[i])||n<0||n>100)))throw Error('第 '+(j+2)+' 行有误，请核对平台、时间、标题、观察小时、播放量和百分数。')
  if(dt.getTime()+(opHours[period]-8)*3600000>Date.now())throw Error('第 '+(j+2)+' 行尚未达到所选观察时长，请按北京时间核对。')
  return {platform:Math.min(1,platform),period,date,title,views,finish:nums[0],hold:nums[1],rec:nums[2]}
 })
}
function opAdd(text){
 try{
  const incoming=opParse(text),keyOf=v=>JSON.stringify([v.platform,v.period,v.date,v.title])
  const all=new Map(opRecords().map(v=>[keyOf(v),v])),count=all.size
  incoming.forEach(v=>all.set(keyOf(v),v))
  if(all.size>3000)throw Error('超出 3000 条上限，请先备份和清理旧记录。')
  if(!confirm('新增 '+(all.size-count)+' 条，更新或合并 '+(incoming.length-all.size+count)+' 条。相同平台、窗口、发布时间和标题以最后一行为准。继续导入？'))return
  if(opsWrite({records:[...all.values()]})){network=incoming[0].platform;windowId=incoming[0].period;showSample=false;accountPage()}
 }catch(err){alert(err.message)}
}
function opManual(form){
 opAdd(csvFields.join(',')+'\n'+[networks[network],form.elements.date.value,form.elements.title.value,opHours[windowId],...['views','finish','hold','rec'].map(k=>form.elements[k].value)].map(v=>'"'+String(v).replaceAll('"','""')+'"').join(','))
}
function opAnalysis(rows){
 const recent=rows.slice(-3),base=rows.slice(-13,-3),n=rows.length
 if(n<8)return `<h2>还差 ${8-n} 条可比记录</h2><p>已录入 ${n} 条。用较早的至少 5 条做基线，单独观察最近 3 条。尽量选择相似时长、同栏目且自然分发的作品。</p><progress max="8" value="${n}"></progress>`
 const med=medianRate(base.map(v=>v.views)),now=medianRate(recent.map(v=>v.views)),mad=medianRate(base.map(v=>Math.abs(v.views-med)))
 const chart=base.concat(recent),peak=Math.max(1,...chart.map(v=>v.views))
 const low=med>0&&now<=med*.5&&now<=med-2*mad,high=med>0&&now>=med*2&&now>=med+2*mad
 const diff=med?Math.round(100*(now-med)/med):null
 const rates=[['hold','5 秒留存','让第一帧直接展示反常现象'],['finish','完播','缩短解释，把验证结果提前'],['rec','推荐占比','核对来源结构和作品可见性']].map(([k,name,tip])=>{
  const a=base.map(v=>v[k]).filter(Number.isFinite),b=recent.map(v=>v[k]).filter(Number.isFinite)
  if(a.length<5||b.length<3)return `<p>${name} · 缺记录（基线 ${a.length}/至少 5，近期 ${b.length}/3）</p>`
  const x=medianRate(a),y=medianRate(b)
  return `<p>${name}　${+x.toFixed(2)}% → ${+y.toFixed(2)}% ${x-y>=5?'<br>可测试 · '+tip:''}</p>`
 }).join('')
 return `<small>${showSample?'演示数据 · ':''}近期播放中位数　/　基线 ${med.toLocaleString()}</small><div class="metric">${now.toLocaleString()}　${diff===null?'':(diff>0?'+':'')+diff+'%'}</div>
 <h2>${!med?'基线为零，暂无法比较':low?'近期明显偏低':high?'近期明显升高':'未触发明显偏移提醒'}</h2>
 <div class="bars">${chart.map((v,j)=>`<i class="${j>=base.length?'recent':''}" title="${v.views} 次" style="height:${Math.max(1,v.views/peak*100)}%"></i>`).join('')}</div><small>旧 → 新　灰紫为基线 ${base.length} 条，绿色为最近 3 条</small>
 ${rates}<div class="pill">${low?'先查后台通知、公开状态和付费流量差异。再选一个下滑指标，连续三条只改一项。':high?'拆解表现最好的开头和结构，用新例子复测。':'检查样本是否可比，记录下一次实验。'} 仅反映所选样本，无法判定限流。</div>`
}

function opDelete(index){
 const records=opRecords();if(confirm('删除这条记录？')){records.splice(index,1);if(opsWrite({records}))accountPage()}
}
function opList(){
 return opRecords().map((v,index)=>({...v,index})).filter(v=>v.platform===network&&v.period===windowId).sort((a,b)=>a.date.localeCompare(b.date))
}
function accountPage(){
 const data=opsRead(),count=opChecks.filter((_,j)=>data['c'+network+j]===true).length
 const windows=opRecords().filter(v=>v.platform===network)
 const rows=showSample?[900,1200,950,1000,1100,360,410,330].map((views,j)=>({title:'示例 '+(j+1),views,finish:j<5?42:30,hold:j<5?68:52,date:'示例日 '+(j+1)})):opList()
 const link=network?'https://member.bilibili.com/':'https://creator.douyin.com/'
 const films=[...filmList(),...Array.from({length:12},(_,i)=>i)].filter(i=>isShort(i)===!network&&Number.isFinite(s['scM'+i+'_'+windowId+'_0']))
 app.innerHTML=opStyle+`<div class="ops"><div class="title"><h1>账号体检</h1><div class="row">${networks.map((v,i)=>`<button class="${i===network?'primary':''}" onclick="network=${i};showSample=false;accountPage()">${v}</button>`).join('')}</div></div>
 <section class="banner"><small>${networks[network]}　 /　每个平台记录一个账号</small><h2>${showSample?'演示模式 · 不计入你的记录':'我的流量有变化吗？'}</h2>
 <div class="row">${[2,0,1,3].map(i=>`<button class="${windowId===i?'primary':''}" onclick="windowId=${i};accountPage()">${filmTimes[i]}${showSample?'':' · '+windows.filter(v=>v.period===i).length+' 条'}</button>`).join('')}<button onclick="showSample=!showSample;accountPage()">${showSample?'退出演示':'查看示例'}</button></div>
 <p>按作品发布后相同时长的累计播放比较。只读取你提供的数据，不登录平台。请勿填写密码、Cookie 或密钥。</p>
 ${showSample?'':`<div class="row"><button class="primary" onclick="document.getElementById('csvImport').click()">导入 CSV</button><input hidden type="file" id="csvImport" accept=".csv" onchange="readOpsFile(this)"><button onclick="opTemplate()">下载空白模板 ↓</button><button onclick="const el=document.getElementById('opForm');el.open=true;el.scrollIntoView()">逐条填写 ${films.length?'· 可从复盘带入':''}</button></div>
 <details><summary>导入格式与隐私</summary><p>使用 UTF-8 逗号分隔文件。前五列必填，北京时间如 2026-12-01 18:30，观察小时填 2、24、72 或 168。百分数填 35 或 35%，缺失留空。请先把后台表格对齐模板，只录入已满观察时长的快照，同日多条请写时分。不同平台、时长会自动分组。</p><small>${csvFields.join(' · ')}。${studioMode==='guest'?'体验数据仅本页有效。':'统计数据随进度同步至私人云端，也包含在导出的备份中，请勿公开。'}</small></details>
 <details id="opForm"><summary>添加一条 · ${networks[network]} / ${filmTimes[windowId]}</summary>
 <form onsubmit="event.preventDefault();opManual(this)">${films.length?`<select aria-label="从复盘带入" onchange="if(this.value)opFill(this.form,+this.value)"><option value="">从同窗口复盘带入</option>${films.map(i=>`<option value="${i}">${esc(filmName(i))}</option>`).join('')}</select>`:''}
 <div class="entry"><label>发布时间<input type="datetime-local" name="date" required></label><label>作品标题<input name="title" maxlength="200" required></label></div><div class="entry">${['views','finish','hold','rec'].map((k,i)=>`<label>${csvFields[i+4]}${i?' %':''}<input name="${k}" type="number" min="0" ${i?'max="100" step="any"':'required'}></label>`).join('')}</div><button class="primary">加入检测</button></form></details>`}</section>
 <div class="duo"><section class="card">${opAnalysis(rows)}
 <details><summary>判断依据与局限</summary><p>按发布时间排序。近期中位数降至基线一半或升至两倍，同时差距至少为基线中位绝对偏差的两倍时提醒。留存等下降 5 个百分点时给出实验建议。阈值是个人复盘经验规则，未校正投放、节假日、内容差异或样本偏差。账号处罚以平台通知为准。</p></details>
 <details><summary>核对样本 · ${rows.length} 条</summary>${rows.slice().reverse().map(v=>`<div class="line"><span>${esc(v.title)}<br><small>${esc(v.date)}</small></span><b>${v.views.toLocaleString()}</b>${showSample?'':`<button onclick="opDelete(${v.index})">删除</button>`}</div>`).join('')}</details></section>
 <section class="card"><fieldset style="min-width:0;border:0;padding:0" ${showSample?'disabled':''}><small>${networks[network]} · 人工核对${showSample?'（演示期间只读）':''}</small><h2>主页与运营自检　${count}/8</h2><progress value="${count}" max="8"></progress>
 ${opChecks.map((t,j)=>`<label class="check"><input type="checkbox" ${data['c'+network+j]===true?'checked':''} onchange="opsWrite({c${network}${j}:this.checked});accountPage()">${t}</label>`).join('')}
 <p>未勾选项待确认。请在平台查看违规通知、作品审核和可见性。</p><a href="${link}" target="_blank" rel="noopener noreferrer">打开${networks[network]}创作者中心 ↗</a>
 <label>后台状态<select onchange="opsWrite({notice${network}:this.selectedIndex});accountPage()">${['尚未核对','已查，未见异常提示','存在待处理通知'].map((v,j)=>`<option ${data['notice'+network]===j?'selected':''}>${v}</option>`).join('')}</select></label>${data['notice'+network]===2?'<p class="pill">先按平台通知处理，记录受影响的作品与时间，再重看流量。</p>':''}</fieldset></section></div></div>`
}
function opFill(form,i){
 const m=k=>s['scM'+i+'_'+windowId+'_'+k]??''
 for(const [k,v] of Object.entries({title:filmName(i),views:m(0),hold:m(8),finish:m(2),rec:''}))form.elements[k].value=v
}
async function readOpsFile(input){
 const file=input.files[0];input.value=''
 if(!file)return
 try{if(file.size>2000000)throw Error();opAdd(new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer()))}catch{alert('请选择 2 MB 以内的 UTF-8 CSV 文件。')}
}
function todayPage(){
 const i=filmId(),n=filmStage(),a=opsRead()
 app.innerHTML=opStyle+`<div class="ops"><div class="title"><h1>今日创作</h1><small>${new Date().toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'})}　·　${studioMode==='guest'?'游客演示':syncEnabled?'本机数据库':'浏览器版'}</small></div>
 <section class="banner"><small>${isShort(i)?'抖音':'B 站'}　/　${i<12?formatDay(i):'独立草稿'}　/　第 ${n+1} 步</small><h1>${esc(filmName(i))}</h1><p>${tasksFilm[n][1]}</p>
 <div class="track">${stagesFilm.map((v,k)=>`<button class="${k===n?'active':''}" onclick="fset('step',${k});go(16)">${fget('pass'+k)?'✓ ':''}${v}</button>`).join('')}</div>
 <div class="row"><button class="primary" onclick="go(16)">继续${stagesFilm[n]} →</button><button onclick="go(7)">换个心理热点</button></div></section>
 <div class="duo"><section class="card"><h2>今天做三件事</h2>${[[7,'找一个观众正在问的问题','看榜单变化与同题内容'],[16,tasksFilm[n][0],'推进当前作品'],[18,'核对账号和播放趋势',opRecords().length+' 条作品快照 · 两平台分别统计']].map(([id,t,d],j)=>`<div class="line"><span><small>0${j+1}　${esc(d)}</small><br>${esc(t)}</span><button onclick="go(${id})">进入 →</button></div>`).join('')}</section>
 <section class="card"><small>我的科普栏目</small><h2>${esc(a.brand||'你先猜，我倒带。')}</h2><p>${esc(a.experiment||'本周只验证一个问题，例如「先放实验结果，能否提高 5 秒留存？」')}</p><div class="row"><button onclick="go(20)">头像实验与账号</button><button onclick="go(9)">发布日历</button><button onclick="go(15)">半年路径</button></div></section></div></div>`
}
const studioName='脑内加戏',studioBio='你先猜，我倒带。每期一个心理学小实验，看看大脑给生活加了什么戏。'
const avatarColors=['#223F42','#363e56','#583d49','#643f32'],classicColors=['#f6e7cf','#d4e3da','#dcdcef','#f4d9d6']
function studioAvatar(tone,classic=false){
 const source=document.querySelector(classic?'#identityArt':'#cinemaArt').innerHTML.trim()
 const colors=classic?classicColors:avatarColors
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(source.replace(colors[0],colors[tone]||colors[0]))
}
function refreshIdentity(){
 const profile=opsRead()
 document.querySelector('#identityTitle').textContent=profile.nickname||studioName
 document.querySelector('#identityIcon').src=studioAvatar(profile.tone,profile.emblem==='classic'||(!profile.emblem&&!!profile.nickname))
 document.title=(profile.nickname||studioName)+' · 科普创作工作台'
}
function mountIdentity(){
 const profile=opsRead(),form=app.querySelector('#identityForm'),preview=form.querySelector('.portrait img')
 const {nickname,bio,tone:tones,emblem}=form.elements
 const note=form.querySelector('output')
 function render(){
  const classic=emblem.value==='classic'
  Array.from(tones).forEach((el,i)=>{
   el.style.background=(classic?classicColors:avatarColors)[i]
   el.setAttribute('aria-label',(classic?['杏仁','鼠尾草','雾紫','浅桃']:['深松绿','靛蓝','梅紫','陶棕'])[i])
  })
  preview.src=studioAvatar(+tones.value,classic)
  form.querySelector('h2').textContent=nickname.value.trim()||studioName
  form.querySelector('p').textContent=bio.value.trim()||studioBio
  note.textContent=''
 }
 function loadProfile(p){
  nickname.value=p.nickname||studioName
  bio.value=p.bio||studioBio
  tones.value=String(avatarColors[p.tone]?p.tone:0)
  emblem.value=p.emblem==='classic'||(!p.emblem&&p.nickname)?'classic':'cinema'
  render()
 }
 loadProfile(profile)
 form.querySelector('#tryCinema').onclick=()=>{loadProfile({});note.textContent='预览中，保存后生效'}
 form.querySelector('#resetIdentity').onclick=()=>loadProfile(opsRead())
 form.oninput=render
 form.onsubmit=e=>{
  e.preventDefault()
  if(opsWrite({nickname:nickname.value.trim()||studioName,bio:bio.value.trim()||studioBio,tone:+tones.value,emblem:emblem.value})){
   refreshIdentity()
   note.textContent=studioMode==='guest'?'仅本次体验有效':'已保存到工作台，平台主页需自行修改'
  }else note.textContent='未保存，请检查输入和存储空间'
 }
 form.querySelector('#getAvatar').onclick=async()=>{
  await preview.decode()
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  canvas.getContext('2d').drawImage(preview,0,0,1024,1024)
  const link=document.createElement('a')
  link.download='账号头像.png';link.href=canvas.toDataURL();link.click()
 }
 form.querySelector('#copyProfile').onclick=async()=>{
  try{
   await navigator.clipboard.writeText(form.querySelector('h2').textContent+'\n'+form.querySelector('p').textContent)
   note.textContent='昵称和简介已复制'
  }catch{bio.focus();bio.select();note.textContent='请手动复制选中的简介'}
 }
}

const figureSource='https://doi.org/10.1037/a0029333',contrastSource='https://doi.org/10.1068/p7288'
function mountIllusion(button){
 const art=document.querySelector('#cinemaArt').content.cloneNode(true)
 art.querySelector('svg').setAttribute('aria-hidden','true')
 button.querySelector('.reel').replaceChildren(art)
 function reveal(show){
  button.setAttribute('aria-pressed',String(show))
  button.querySelector('.riddle').hidden=show
  button.querySelector('.answer').hidden=!show
  button.querySelector('.replay').textContent=show?'倒带再看':'揭晓答案'
 }
 reveal(false)
 button.onclick=()=>reveal(button.getAttribute('aria-pressed')!=='true')
}
mountIllusion(document.querySelector('#entry .illusion'))
document.querySelector('#studioFavicon').href=studioAvatar(0)
function pilotId(wide){
 return filmList().find(i=>s['scProd'+i+'_pilot']==='popcorn1'&&isShort(i)===!wide)
}
function pilotLabel(wide){
 return pilotId(wide)===undefined?'建草稿':'继续'
}
function startPilot(wide){
 const existing=pilotId(wide)
 if(existing!==undefined)return filmSelect(existing)
 const used=new Set(Object.keys(s).map(k=>Number(k.match(/^sc[a-zA-Z]+(\d+)(?:_|$)/)?.[1])))
 let i=12
 while(used.has(i))i++
 if(i>9999999)return alert('草稿编号已用完，请先导出备份。')
 const key='scProd'+i+'_'
 const scenes=[
  [3,"这桶爆米花里，藏了几个人？","头像原图居中，先让观众猜，暂不标答案。"],
  [3,"先别看爆米花。看左边这条线。","收起桶身条纹，让左边缘亮起，图形位置固定。"],
  [3,"鼻尖，嘴唇，下巴。","跟随擦笔声，依次标出三处轮廓。"],
  [3,"右边还有一张脸！","亮起右边的轮廓，左右同时显形。"],
  [4,"线没动。你把它当成了谁的边？","高亮同一条边，两侧交替变亮，先指桶，再指脸。"],
  [4,"桶和脸，谁是主角？这叫图底关系。","切换图形和背景，下方写明图底关系。"]
 ]
 if(wide)scenes.push(
  [5,"但等等。是那两颗星星，让你把它认成了脸吗？","还原头像，单独圈出星星，短暂停留。"],
  [5,"把它们拿掉。鼻尖和嘴唇的轮廓还在。","两颗星同时消失，形状保持原位。"],
  [5,"再去掉装饰，只留下明暗和轮廓。","去掉条纹、爆米花和颜色，显示黑白剪影。"],
  [6,"现在只调亮右边。哪一版更容易看出两张脸？","同屏等大对比 A 两侧同亮、B 右侧更亮，标识只变明暗。"],
  [6,"在一项鲁宾杯实验里，两边明暗不同时，观众更常报告看到了脸。","保留两幅图，标出研究结论和 DOI 10.1068/p7288。"],
  [5,"这张图是改编演示。你的感受和研究结果可以不同。","显示改编演示提示，不呈现虚构统计图。"],
  [4,"第一眼看到什么，推不出你的性格。","完整头像归位，强调单次感受的局限。"],
  [4,"再看一遍。你能让桶和脸来回切换吗？","原图停留，邀请观众自己切换，回到首帧。"]
 )
 else scenes.push([4,"遮住星星，你还能看见脸吗？","收掉两颗星，保留轮廓，最后回到开头。"])
 let clock=0
 const rows=scenes.map(([dur,voice,visual])=>({dur,voice,visual,method:'程序动画',audio:'',motion:'',asset:'',ok:false}))
 const script=rows.map(r=>clock+'–'+(clock+=r.dur)+' 秒 '+r.voice).join('\n')
 s[key+'pilot']='popcorn1'
 s[key+'wide']=wide
 s['scTitle'+i]=wide?'一条线，怎么同时画出一桶爆米花和两张脸？':'这桶爆米花里，藏了几个人？'
 s['scAlt'+i]='谁在和你一起看电影？'
 s['scAngle'+i]='先找人，再倒带看同一条边。'+(wide?'比较两侧明暗相同和不同的剪影。':'遮住星星，试一试还能不能看见侧脸。')
 s['scSource'+i]='图底关系和边界归属。Wagemans 等综述 '+figureSource+(wide?'\n鲁宾杯的两侧明暗不同，实验中参与者更常报告侧脸。Face or Vase? Areal Homogeneity Effect '+contrastSource:'')
 s[key+'limit']='原创图示，不能从个人体验推断性格或人群比例。'+(wide?'改编演示与原研究刺激不同，且揭晓可能影响再次观看。':'')
 s['scText'+i]=s[key+'basis']=script
 s[key+'shots']=JSON.stringify(rows)
 s[key+'step']=3
 s[key+'style']=(wide?'横屏 16∶9':'竖屏 9∶16')+'，松绿、奶油黄、陶橙。沿同一条轮廓切换图底，保留阅读停顿。'
 s[key+'cover']=wide?'一条线，两个答案。左侧写题，右侧放完整图案。':'藏了几个人？头像居中，不画答案。'
 s['scPost'+i]='一桶爆米花，一场关于图底关系的小实验。'+(wide?'A 和 B 哪张更容易看到脸？两张都一样也可以。':'你是看到哪一步，才发现它的？')+'\n参考资料　'+figureSource+(wide?'　'+contrastSource:'')
 s['scTrial'+i]='试换开头提问，保持画面和时长一致。同平台发布后 72 小时记录'+(wide?'揭晓前后留存和观众对明暗对照的反馈。':'5 秒留存和提到遮星实验的评论。')+'样本少时只记观察，不推断因果。'
 filmSelect(i)
}
function costPage(){
 const a=opsRead(),ids=[...filmList(),...Array.from({length:12},(_,i)=>i)]
 app.innerHTML=opStyle+`<div class="ops"><h1>账号与投入</h1><form class="card" id="identityForm">
<div class="portrait"><img alt="圆形头像预览"><div><small>账号预览　/　抖音 · B 站</small><h2></h2><p></p></div></div>
<div class="entry"><label>账号昵称<input name="nickname" maxlength="20" autocomplete="off"></label>
<label>头像图案<select name="emblem"><option value="cinema">双人爆米花</option><option value="classic">立体眼镜 · 经典款</option></select></label>
<fieldset><legend>头像底色</legend>${avatarColors.map((c,i)=>`<input type="radio" name="tone" value="${i}">`).join('')}</fieldset></div>
<label>主页简介<textarea name="bio" rows="2" maxlength="80"></textarea></label>
<div class="row"><button class="primary">保存资料</button><button type="button" id="getAvatar">下载头像 PNG</button><button type="button" id="copyProfile">复制昵称和简介</button><button type="button" id="tryCinema">试用「脑内加戏」</button><button type="button" id="resetIdentity">撤销未保存修改</button><output aria-live="polite"></output></div></form>
<section class="pilot"><div id="pilotGame"></div><div>
<small>头像小剧场　/　第 01 期</small><h2>把头像拍成第一期</h2>
<p>先让观众找人。倒带，沿桶边画出鼻尖、嘴唇和下巴。最后遮住星星，看看还能不能看到脸。</p>
<div class="row"><button class="primary" onclick="startPilot(false)">${pilotLabel(false)} · 抖音 24 秒</button><button onclick="startPilot(true)">${pilotLabel(true)} · B 站 60 秒</button></div>
<details><summary>背后的心理学和复盘方法</summary>
<p>同一条边，可以被看作桶的轮廓，也可以被看作侧脸的轮廓。这叫图底关系。B 站版再改变一侧的明暗，观察感受有没有变化。第一眼的选择无法判断性格。</p>
<p>${link(['图底知觉综述',figureSource])}　${link(['鲁宾杯的明暗实验',contrastSource])}</p>
<p>首轮只换提问，画面和剪辑保持一致。抖音看 5 秒留存，B 站看揭晓前后的留存变化。同平台、相近时长，发布 72 小时再比较。样本少时只记录现象。</p></details></div></section>
<section class="banner"><h2>这周，给谁讲什么？</h2>${[['brand','栏目定位 · 观众、问题、独特呈现'],['visual','画面与声音 · 配色、角色、语气'],['experiment','本周实验 · 只改一项，写下评价指标']].map(([k,v])=>`<label>${v}<textarea rows="2" onchange="opsWrite({${k}:this.value})">${esc(a[k])}</textarea></label>`).join('')}</section>
 <section class="card"><h2 id="costTotal"></h2><small>全部作品累计 · 逐片记录实际用时和生成、素材等开销。空白代表尚未记录。</small>
 <div class="line"><b style="flex:1">点击标题继续制作</b><b style="width:75px">分钟</b><b style="width:75px">费用 / 元</b></div>
 ${ids.map(i=>`<div class="line"><button style="flex:1;white-space:normal;text-align:left" onclick="filmSelect(${i})">${esc(filmName(i))}</button>${['minutes','money'].map(k=>`<input type="number" min="0" step="0.01" aria-label="${k==='money'?'费用':'分钟'}" data-cost="${k}" value="${Number(s['scProd'+i+'_'+k])||''}" onchange="if(this.checkValidity()){s.scProd${i}_${k}=this.value;save();costSum()}else this.reportValidity()">`).join('')}</div>`).join('')}</section></div>`
 mountIdentity()
 const demo=document.querySelector('#entry .illusion').cloneNode(true)
 mountIllusion(demo)
 app.querySelector('#pilotGame').append(demo)
 costSum()
}
function costSum(){
 const sum=k=>Array.from(app.querySelectorAll('[data-cost="'+k+'"]')).reduce((a,b)=>a+Number(b.value),0)
 document.getElementById('costTotal').textContent=(sum('minutes')/60).toFixed(1)+' 小时　·　¥ '+sum('money').toFixed(2)
}
function draftPanel(){
 return `<details class="audit"><summary>起草口播 · 先预览再采用</summary><button onclick="opDraft(false)">生成结构提纲</button> ${syncEnabled?'<button onclick="opDraft(true)">本机模型起草</button>':'本机版配合 Ollama 可起草正文。'}<p>模型只使用本片标题、查证笔记和栏目定位。生成内容需逐句核实。</p><textarea rows="6" id="opDraftText" placeholder="草稿将在这里显示"></textarea><button onclick="applyDraft()">采用并替换口播</button></details>`
}
async function opDraft(ai){
 const box=document.getElementById('opDraftText'),i=filmId(),title=filmName(i)
 const prompt='为'+(isShort(i)?'抖音 40 秒':'B 站 3 分钟')+'写原创中文科普口播，每行一个镜头。先展示反常现象，再验证，再回答。不得编造来源，缺证据标待查证，避免心理诊断。栏目：'+(opsRead().brand||'科普')+'\n标题：'+title+'\n查证笔记：'+(s['scSource'+i]||'')
 if(!ai){box.value=title+'\n先看 [一个日常场景]，你猜接下来会怎样？\n只改变 [一个变量]，请看两次结果。\n根据 [待查证来源]，差异可能来自 [机制]。\n但在 [边界条件] 下，结果可能不同。\n回到开头，[一句话回答]。';return}
 if(!syncEnabled||hasCredential(prompt))return
 box.placeholder='正在请求本机模型…'
 try{
  const r=await fetch('/plan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt})})
  const data=await r.json()
  if(!r.ok||!data.text)throw Error()
  box.value=data.text
 }catch{box.placeholder='本机模型不可用，请检查 Ollama 或先用结构提纲。';alert(box.placeholder)}
}
function applyDraft(){
 const text=document.getElementById('opDraftText').value.trim()
 if(text&&!hasCredential(text)&&confirm('采用此稿并重新检查后续镜头？')){s['scText'+filmId()]=text;invalidateFilm();delete s[fk('pass2')];save();production()}
}
