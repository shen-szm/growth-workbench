// 每个平台半小时只保留最后一次成功采样，手工输入不作为榜单历史。
const trendKey='psych-trends-v1'
let trendSamples=[],trendWarning='',trendSync=0,trendStatus=''
let lastArchiveHour=-1,dayArchive=null
const boardCDN='https://cdn.jsdelivr.net/gh/solarhell/hot-search-crawler@master/data/'
function boardDay(time=Date.now()){return new Date(time+28800000).toISOString().slice(0,10)}
async function archiveJSON(path){
 try{
  const response=await publicFeed(boardCDN+path)
  return await response.json()
 }catch{
  const response=await publicFeed('https://api.github.com/repos/solarhell/hot-search-crawler/contents/data/'+path)
  const doc=await response.json()
  return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(doc.content),c=>c.charCodeAt(0))))
 }
}
async function readDayArchive(){
 const day=boardDay()
 if(dayArchive?.day!==day)dayArchive=null
 if(dayArchive&&Date.now()-dayArchive.read<1800000)return
 try{
  const data=await archiveJSON(day+'/summary.json')
  const time=Date.parse(data.updated_at)
  if(data.date!==day||data.timezone!=='Asia/Shanghai'||!feedTime(time)||boardDay(time)!==day||day!==boardDay()||time<dayArchive?.time)return
  const items=[]
  for(const board of data.boards){
   const k=board.platform
   if(!['douyin','weibo'].includes(k)||!Array.isArray(board.items))continue
   for(const row of board.items.slice(0,500)){
    const seen=Date.parse(row?.last_seen)
    if(!feedTime(seen)||boardDay(seen)!==day||!Number.isInteger(row.best_rank)||row.best_rank<1||row.best_rank>20)continue
    const ref=cleanFeed([row],k,'summary')[0]
    if(ref)items.push({...ref,k,provider:'summary',time:seen})
   }
  }
  if(items.length)dayArchive={day,time,items,read:Date.now()}
 }catch{} // 当日报表可能还没生成，保留当日本机已看到的标题。
}
function earlierTopics(){
 const day=boardDay(),refs=new Map()
 const remember=r=>{
  const key=r.k+':'+hotKey(r.title),prev=refs.get(key)
  if(prev?.time>=r.time)return
  refs.set(key,{...r,link:r.link||prev?.link||''})
 }
 if(dayArchive?.day===day)dayArchive.items.forEach(remember)
 for(const row of trendSamples){
  if(row.provider!=='solarhell'||!['douyin','weibo'].includes(row.k)||boardDay(row.time)!==day)continue
  row.titles.forEach((title,j)=>{
   if(!row.ranks[j])return
   const ref=cleanFeed([{title}],row.k,'summary')[0]
   if(ref)remember({...ref,k:row.k,provider:'summary',time:row.time})
  })
 }
 return [...refs.values()].filter(r=>!feedData[r.k]?.items.some(v=>hotKey(v.title)===hotKey(r.title)))
}
async function previousBoards(){
 const hour=Math.floor(Date.now()/3600000)
 if(hour===lastArchiveHour)return []
 const paths=['latest-hourly.json',...[1,2].map(n=>{
  const date=new Date((hour+8-n)*3600000).toISOString()
  return date.slice(0,10)+'/'+date.slice(11,13)+'.json'
 })]
 const batches=await Promise.all(paths.map(async path=>{
  try{
   const data=await archiveJSON(path)
   return data.boards.flatMap(board=>{
    const k=board.platform
    if(!board.ok||!['douyin','weibo'].includes(k))return []
    const time=Date.parse(String(board.fetched_at).replace(/(\.\d{3})\d+/,'$1'))
    if(!feedTime(time)||Date.now()-time>=4*3600000)return []
    const items=cleanFeed(board.items,k,'solarhell')
    if(!items.some(v=>v.rank))return []
    return [{k,time,provider:'solarhell',titles:items.map(v=>v.title),ranks:items.map(v=>v.rank)}]
   })
  }catch{return []}
 }))
 if(batches.every(b=>b.length===2))lastArchiveHour=hour
 return batches.flat()
}
function recordTrends(extra=[]){
 const bins=new Map()
 let stored=[]
 try{stored=JSON.parse(studioMode==="guest"?null:localStorage.getItem(trendKey)||'[]')}catch{}
 const current=Object.entries(feedData).filter(([,f])=>f.provider==='solarhell').map(([k,f])=>({k,time:f.time,provider:f.provider,titles:f.items.map(v=>v.title),ranks:f.items.map(v=>v.rank)}))
 for(const v of [...(Array.isArray(stored)?stored:[]),...trendSamples,...extra,...current]){
  if(!Object.hasOwn(mirrors,v?.k)||!feedTime(v.time)||v.time<Date.now()-7*86400000||!Array.isArray(v.titles)||!v.titles.length)continue
  const provider=v.provider==='solarhell'&&Array.isArray(v.ranks)?'solarhell':'legacy'
  const key=v.k+':'+Math.floor(v.time/1800000)+':'+provider
  if(bins.get(key)?.time>=v.time)continue
  const titles=v.titles.slice(0,100).map(t=>typeof t==='string'?t.slice(0,160):'')
  const ranks=titles.map((_,j)=>provider==='solarhell'&&Number.isInteger(v.ranks[j])&&v.ranks[j]>=1&&v.ranks[j]<=20?v.ranks[j]:null)
  bins.set(key,{k:v.k,time:v.time,provider,titles,ranks})
 }
 trendSamples=[...bins.values()].sort((a,b)=>a.time-b.time).slice(-144)
 try{
  if(studioMode!=="guest")localStorage.setItem(trendKey,JSON.stringify(trendSamples))
  trendWarning=''
 }catch{trendWarning='本地存储已满，新增记录仅在本页有效。'}
}
function trendTime(t){
 return new Date(t).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})
}
function discoverPanel(){
 recordTrends()
 return '<section id="trendOverview" class="card"></section>'
}
function mountDiscover(){
 const el=document.getElementById('trendOverview')
 if(!el)return
 if(studioMode==='owner'&&['http://127.0.0.1:18763','http://localhost:18763'].includes(location.origin)&&Date.now()-trendSync>300000){
  trendSync=Date.now()
  trendStatus='正在读取本机历史…'
  fetch('/history',{credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(5000)}).then(r=>{
   if(!r.ok)throw Error()
   return r.json()
  }).then(data=>{
   const extra=['douyin','weibo','zhihu'].flatMap(k=>(data[k]||[]).map(f=>({k,time:f.time,archive:f.archive===true,titles:cleanFeed(f.items,k,'legacy').map(item=>item.title)})))
   recordTrends(extra.filter(v=>v.titles.length))
   trendStatus='本机历史已同步。'
   const view=document.querySelector('#trendDetail'),h=hotRows[hotPick]
   if(view&&h&&!view.querySelector('details[open]')&&!view.querySelector('textarea')?.value)view.outerHTML=trendPanel(h)
  }).catch(()=>{trendStatus='本机历史暂不可用。'}).finally(mountDiscover)
 }
 const live=trendSamples.filter(v=>v.provider==='solarhell'&&v.ranks.some(Number.isInteger))
 el.innerHTML='<b>可比采样</b>　'+['douyin','weibo'].map(k=>{
  const rows=live.filter(v=>v.k===k)
  return feeds[k]+' '+(rows.length?rows.length+' 次 · '+trendTime(rows.at(-1).time):'待采样')
 }).join('　')+'<p><small>北京时间 '+boardDay()+' · '+(dayArchive?.day===boardDay()?'<a target="_blank" rel="noopener noreferrer" href="'+boardCDN+dayArchive.day+'/summary.json">当日汇总 ↗</a> 更新于 '+hotWhen(dayArchive.time):'暂无当日汇总，仅使用可读采样')+'。日内记录只标最近一次出现时间，不算当前名次。</small></p><p><small>读取 <a href="https://github.com/solarhell/hot-search-crawler/tree/master/data" target="_blank" rel="noopener noreferrer">小时快照 ↗</a> 与本机近 7 天的记录，最多保留 144 份。每半小时取同源最后一次采样。无原始名次的归档与手动输入不计算升降。'+trendStatus+trendWarning+'</small></p>'
}
function rankChanges(ref){
 const subject=hotKey(ref.title)
 const history=trendSamples.filter(v=>v.k===ref.k&&v.provider==='solarhell'&&ref.provider===v.provider&&v.time<=ref.time).map(v=>{
  const index=v.titles.findIndex(t=>hotKey(t)===subject)
  return {time:v.time,present:index>=0,rank:v.ranks[index]??null}
 })
 const recent=history.slice(-16),last=recent.at(-1),prev=recent.at(-2)
 const delta=freshRank(ref)&&last?.time===ref.time&&last.rank===ref.rank&&prev?.rank&&last.time-prev.time<=5400000?prev.rank-last.rank:null
 return {history,recent,last,prev,delta}
}
function trendPanel(h){
 const ref=h.refs[0],keyword=(h.match||ref.title).toLowerCase()
 const same=t=>t.toLowerCase().includes(keyword)
 const {history,recent,last,prev,delta}=rankChanges(ref)
 const movement=delta===null?'暂无可比的连续榜位':(delta===0?'持平':delta>0?'上升 '+delta+' 位':'下降 '+(-delta)+' 位')+'（第 '+prev.rank+' → '+last.rank+' 名）'
 const bars=recent.map(v=>'<span style="flex:1;max-width:42px;text-align:center;font-size:11px">'+(v.rank||(v.present?'?':'–'))+'<i style="display:block;margin:3px auto 0;width:75%;border-radius:3px;background:currentColor;opacity:'+(v.rank?'.75':'.15')+';height:'+(v.rank?Math.round(6+50*(20-v.rank)/19):2)+'px"></i></span>').join('')
 const cross=Object.entries(feedData).filter(([k])=>k!=='local').map(([k,f])=>{
  const hits=f.items.filter(v=>same(v.title))
  return '<p>'+feeds[k]+' · '+trendTime(f.time)+(f.provider==='archive'?' 归档':'')+' · '+hits.length+' 条'+hits.slice(0,2).map(v=>'<br>'+(v.rank?'第 '+v.rank+' 名 ':'')+esc(v.title)).join('')+'</p>'
 }).join('')
 const drafts=pitchRecords().filter(v=>v.id!==h.id&&(same(v.ref.title)||same(v.title)||v.principle===h.principle)).map(v=>v.title)
 const films=filmList().map(i=>filmName(i)).filter(t=>same(t)||t.includes(h.principle))
 const related=[...new Set([...drafts,...films])]
 return `<section id="trendDetail"><b>${feeds[ref.k]} · ${movement}</b>
 <p>${esc(ref.title)}</p><small>同源、同标题且相邻两次采样相隔不超过 90 分钟才显示升降。</small>
 ${recent.length?'<div style="display:flex;align-items:end;gap:1px" aria-hidden="true">'+bars+'</div><small>'+trendTime(recent[0].time)+' → '+trendTime(last.time)+' · 近 '+recent.length+' 次，同标题排名越高柱越高，– 表示未见，? 表示名次缺失</small><details><summary>查看全部采样</summary><div style="max-height:160px;overflow:auto">'+history.slice().reverse().map(v=>trendTime(v.time)+'　'+(v.rank?'#'+v.rank:v.present?'名次缺失':'未见')).join('<br>')+'</div></details>':'<p>暂无同源样本。刷新公开榜单后开始记录。</p>'}
 <details><summary>跨平台查词 · ${esc(keyword)}</summary><small>各平台最近一次采样，匹配关键词不代表同一事件。</small>${cross||'<p>暂无公开榜单</p>'}
 <b>相关草稿与制片单 · ${related.length}</b><p>${related.slice(0,4).map(t=>esc(t)).join('、')||'没有匹配关键词或心理原理的记录'}</p></details>
 <details><summary>同题竞品 · 找内容缺口</summary><p>粘贴同题视频标题，每行一条。仅在本页分析，不保存。切换选题前请先复制留存。</p>
 <textarea id="rivalTitles" rows="3" maxlength="6000" aria-label="同题视频标题"></textarea>
 <button onclick="inspectRivals(this)">分析标题</button><div role="status"></div></details></section>`
}
function inspectRivals(btn){
 const titles=[...new Set(btn.previousElementSibling.value.split(/\r?\n/).map(t=>t.trim()).filter(t=>t&&!hasCredential(t)))]
 const el=btn.nextElementSibling
 if(!titles.length){el.textContent='请先填写公开标题，不要包含凭据。';return}
 const angles=[['解释原因',/为什么|原因|原理|心理学|效应|机制/,'先解释一个可能原因，再给出反例'],['实验对比',/测试|挑战|对比|对照|实验|实测/,'设计两个条件，用同一指标做对照'],['操作建议',/如何|怎么办|步骤|方法|技巧|试试|招/,'演示一个观众可以尝试的动作'],['适用边界',/例外|误区|不一定|反例|局限|边界/,'说明什么情况下结论可能不成立']]
 const counts=angles.map(([name,re,tip])=>({name,tip,n:titles.filter(t=>re.test(t)).length}))
 const min=Math.min(...counts.map(v=>v.n))
 el.innerHTML='<p>'+titles.length+' 条去重标题 · '+counts.map(v=>v.name+' '+v.n).join(' / ')+'</p><p>可尝试：'+counts.filter(v=>v.n===min).map(v=>v.tip).slice(0,2).join('，')+'。</p><small>按标题词匹配，可重复计类。低频角度仅供选题验证，不能推断视频正文或全网竞争强度。</small>'
}

function clipShelf(){
 const link='<a href="https://github.com/Deeplain4280/bilibili_hot" target="_blank" rel="noopener noreferrer">查看原始存档 ↗</a>'
 if(!publicClips)return '<p>'+(hotBusy?'正在读取样片…':'没有 48 小时内可核对的样片存档。')+' '+link+'</p>'
 return `<p>${publicClips.cached?'上次读取 · ':''}存档更新于 ${hotWhen(publicClips.time)}。公开热门样本跨分区，按存档播放量展示。播放量为当时累计值，不等于当日新增或实时排名。${link}</p>
 <small>打开原片看开头抛了什么问题、哪一镜给答案。只借鉴结构，心理角度需要自己核对。</small>
 ${publicClips.items.map((v,j)=>({...v,j})).sort((a,b)=>b.views-a.views).map(v=>`<div class="clipItem"><a href="${v.link}" target="_blank" rel="noopener noreferrer">${esc(v.title)} ↗</a><b>${v.views.toLocaleString('zh-CN')} 播放</b><button onclick="clipToPool(${v.j})">存入池</button></div>`).join('')}`
}
function clipToPool(j){
 const row=publicClips?.items[j]
 if(!row)return
 const ref={...row,time:publicClips.time,k:'bili',provider:'daily'}
 const lens=lenses.filter(l=>lensMatch(l,row.title).match).sort((a,b)=>lensMatch(b,row.title).relevance-lensMatch(a,row.title).relevance)[0]||freeLens('情绪日常',row.title)
 const prior=topicCandidates('','','',true).find(h=>h.refs[0].k==='bili'&&h.refs[0].link===row.link&&h.principle===lens[2])
 const h=prior||assess(lens,ref)
 h.refs=[ref]
 if(!prior){h.format='bili';h.manual=true}
 if(!keepPitch(h))return alert('无法保存样片。')
 openPoolPitch(h)
}
let poolFilter='',poolFind='',poolArchive=false,poolSort='date',poolRows=[]
function poolPage(){
 const n=pitchRecords().length
 app.innerHTML=`<section class="hotDesk poolDesk">
 <div class="title hotHeading"><h1>选题池</h1><div class="row"><button onclick="exportPool()" ${n?'':'disabled'}>导出 CSV ↓</button><button class="primary" onclick="openTodayHot()">发现热点 →</button></div></div>
 <form class="poolAdd" onsubmit="event.preventDefault();addIdea(this)">
 <input name="idea" required maxlength="120" aria-label="新想法" placeholder="随手记个问题，比如，为什么睡前总想起白天的尴尬？">
 <select aria-label="新想法的发布平台" name="format"><option value="dy">抖音</option><option value="bili">B 站</option></select><button>＋ 记入池中</button></form>
 <div class="row poolTools"><input type="search" id="poolFind" aria-label="搜索选题池" placeholder="搜标题、原题、笔记" oninput="poolFind=this.value.trim();poolBoard()">
 <select aria-label="筛选发布平台" id="poolFilter" onchange="poolFilter=this.value;poolBoard()"><option value="">全部平台</option><option value="dy">抖音</option><option value="bili">B 站</option></select>
 <select aria-label="池中排序" id="poolSort" onchange="poolSort=this.value;poolBoard()"><option value="date">按计划日期</option><option value="score">按试拍分</option><option value="new">按入池时间</option></select>
 <button id="archivePool" onclick="poolArchive=!poolArchive;poolBoard()"></button></div>
 <div id="poolBoard"></div>
 <small>旧草稿已保留在池中。试拍分按当前稿件规则刷新，建单时另存一份。计划日期只作提醒，归档后可恢复。${studioMode==='guest'?'游客记录刷新后清空。':''}</small></section>`
 for(const [id,value] of Object.entries({poolFind,poolFilter,poolSort}))document.getElementById(id).value=value
 poolBoard()
}
function addIdea(form){
 const title=form.elements.idea.value.trim(),format=form.elements.format.value
 if(!title||hasCredential(title))return alert('请输入不含凭据的一句话。')
 const ref={...cleanFeed([{title}],'local','local')[0],time:Date.now(),k:'local',provider:'local'}
 if(!ref.title)return alert('请检查输入的标题。')
 const lens=lenses.filter(l=>lensMatch(l,title).relevance>=18).sort((a,b)=>lensMatch(b,title).relevance-lensMatch(a,title).relevance)[0]||freeLens('情绪日常',title)
 const h=assess(lens,ref,title)
 if(tuned.has(h.id))return openPoolPitch(h)
 h.format=format;h.manual=true
 if(!keepPitch(h))return alert('保存失败，请检查本地存储。')
 poolFilter='';poolFind='';poolArchive=false;poolSort='new';poolPage()
}
function openPoolPitch(h){
 savedOnly=true;hotRows=[h];hotPick=0;hotSearch='';hotGroup='';hotSource='';hotOrder='priority'
 if(tab===7)hotRender();else go(7)
 if(innerWidth<=760)document.getElementById('pitch')?.scrollIntoView({block:'start'})
}
function poolStage(h){
 const p=h.pool,i=p[h.format]
 if(p.status==='doing'&&i!=null&&filmList().includes(i)){
  if(h.format==='dy'?videoKey(i):/https:\/\/(?:www\.bilibili\.com\/video\/(?:BV[\w]{10}|av\d+)|b23\.tv\/[\w-]+)/i.test(String(s['scLink'+i]||'')))return 'published'
 }
 return p.status
}
function poolBoard(){
 poolRows=topicCandidates('','','',true)
 const films=new Set(filmList())
 for(const h of poolRows){h.grade=topicGrade(h);h.stage=poolStage(h)}
 const rows=poolRows.filter(h=>(!poolFilter||h.format===poolFilter)&&(!poolFind||[h.title,h.refs[0].title,h.pool.note,h.principle].some(t=>hotKey(t).includes(hotKey(poolFind)))))
 rows.sort((a,b)=>(poolSort==='date'?(a.pool.date||'9999-12-31').localeCompare(b.pool.date||'9999-12-31'):poolSort==='score'?(b.grade.total??-1)-(a.grade.total??-1):0)||(b.pool.addedAt||0)-(a.pool.addedAt||0))
 const n=rows.filter(h=>h.stage==='archive').length,btn=document.getElementById('archivePool')
 btn.textContent=poolArchive?'← 返回看板':'归档 · '+n
 btn.setAttribute('aria-pressed',poolArchive)
 const el=document.getElementById('poolBoard')
 if(!(poolArchive?n:rows.length-n)){
  el.innerHTML=`<div class="hotEmpty"><h2>${poolRows.length?'没有符合条件的选题':'先收下一个想拍的问题'}</h2><p>${poolRows.length?'可以切换归档或清空筛选条件。':'直接输入你的想法，或从热点加入一条。选题和制片单会在这里连起来。'}</p><button onclick="${poolRows.length?"poolArchive=false;poolFilter='';poolFind='';poolPage()":"openTodayHot()"}">${poolRows.length?'清空筛选':'去挑一个热点 →'}</button></div>`
  return
 }
 const card=h=>{
  const p=h.pool,j=poolRows.indexOf(h),film=p[h.format]
  const linked=films.has(film)&&isShort(film)===(h.format==='dy')
  return `<article class="poolCard">
   <div class="title"><small>${h.format==='bili'?'B 站':'抖音'} · ${esc(h.principle)}</small><b>${h.grade.unrated?'未评':h.grade.total+' 分'}</b></div>
   <button class="plain poolTitle" onclick="openPoolPitch(poolRows[${j}])">${esc(h.title)}</button>
   <small>${refLabel(h.refs[0])}${Number.isSafeInteger(h.refs[0].views)?' · 存档播放 '+h.refs[0].views.toLocaleString('zh-CN')+' · '+hotWhen(h.refs[0].clipTime||h.refs[0].time):''}</small>
   ${p.date?'<p class="poolDate">计划 '+esc(p.date)+'</p>':''}${p.note?'<p>'+esc(p.note)+'</p>':''}
   <div class="row">${linked?`<button class="plain" onclick="${h.stage==='published'?'s.scProd'+film+'_step=8;':''}filmSelect(${film})">${h.stage==='published'?'去复盘':'继续制作'} →</button>`:`<button class="plain" onclick="openPoolPitch(poolRows[${j}])">${h.grade.unrated?'完善选题':'看试拍稿'} →</button>`}
   ${poolArchive?`<button onclick="changePool(${j},{status:'inbox'})">恢复</button>`:`<button onclick="this.closest('article').querySelector('details').open=!this.closest('article').querySelector('details').open">安排</button>`}</div>
   <details class="poolEdit"><summary>${poolArchive?'查看原题':'改进度与笔记'}</summary>
   ${hotRef(h.refs[0])}
   ${poolArchive?'':`<form onsubmit="event.preventDefault();changePool(${j},Object.fromEntries(new FormData(this)))">
   <label>进度<select name="status">${Object.entries(poolStates).map(([k,v])=>'<option value="'+k+'" '+(h.stage===k?'selected':'')+'>'+v+'</option>').join('')}</select></label>
   <label>计划日期<input name="date" type="date" value="${p.date}"></label>
   <label>我的拍法<textarea name="note" rows="3" maxlength="300" placeholder="第一句说什么？只改哪个变量？">${esc(p.note)}</textarea></label>
   <button class="primary">保存安排</button></form>`}</details></article>`
 }
 el.innerHTML='<div class="poolGrid '+(poolArchive?'archived':'')+'">'+Object.entries(poolStates).filter(([k])=>(k==='archive')===poolArchive).map(([k,title])=>{
  const items=rows.filter(h=>h.stage===k)
  return `<section class="poolLane"><div class="title"><h2>${title}</h2><b>${items.length}</b></div>${items.map(card).join('')||'<p class="poolBlank">'+({inbox:'在热点里加一条',planned:'点「安排」选日期',doing:'建制片单后移到这里',published:'填写发布链接后复盘'})[k]+'</p>'}</section>`
 }).join('')+'</div>'
}
function changePool(j,patch){
 const h=poolRows[j]
 if(!h||hasCredential(patch))return alert('请检查输入，不要包含凭据。')
 if(patch.date&&patch.status==='inbox')patch.status='planned'
 if(!keepPitch(h,patch))return alert('未保存，请检查本地存储。')
 poolBoard()
}
function exportPool(){
 const rows=[['选题','平台','进度','计划日期','试拍分 P3','原理','笔记','来源','原题','来源时间','原链接','热度值','存档播放量','播放快照时间'],...poolRows.map(h=>{
  const r=h.refs[0]
  return [h.title,h.format==='bili'?'B 站':'抖音',poolStates[h.stage],h.pool.date,h.grade.total,h.principle,h.pool.note,refLabel(r),r.title,feedTime(r.time)?new Date(r.time).toISOString():'',r.link,r.hot,r.views,feedTime(r.clipTime)?new Date(r.clipTime).toISOString():'']
 })]
 const quote=v=>'"'+String(v??'').replace(/^[\s\uFEFF]*[=+\-@＝＋－＠]/u,m=>"'"+m).replaceAll('"','""')+'"'
 download('猫有心事-选题池.csv','\uFEFF'+rows.map(row=>row.map(quote).join(',')).join('\r\n'))
}

function calibrationData(rows,platform,period){
 const films=new Map(),names=new Map(),matched=[]
 for(const i of filmList()){
  if(isShort(i)!==(platform===0))continue
  const title=filmName(i)
  if(films.has(title)){films.set(title,null);continue}
  let d
  try{d=JSON.parse(s['scProd'+i+'_topic'])}catch{}
  const ok=d?.version==='P3'&&d.format===(platform?'bili':'dy')&&d.title===title&&d.max===100&&Number.isInteger(d.total)&&d.total>=0&&d.total<=100&&feedTime(d.time)
  films.set(title,ok?d:null)
 }
 for(const r of opRecords())if(r.platform===platform&&r.period===period)names.set(r.title,(names.get(r.title)||0)+1)
 for(const r of rows){
  const d=films.get(r.title),published=Date.parse(r.date.replace(' ','T')+':00+08:00')
  if(d&&names.get(r.title)===1&&d.time<published&&published+opHours[period]*3600000<=Date.now())matched.push({...r,score:d.total})
 }
 const comparable=matched.filter(r=>Number.isFinite(r.ratio))
 const cut=medianRate(comparable.map(r=>r.score))
 const above=comparable.filter(r=>r.score>=cut),below=comparable.filter(r=>r.score<cut)
 return {matched,comparable,cut,above,below,ready:above.length>=3&&below.length>=3}
}
function dailyEvidence(){
 const el=document.getElementById('dayEvidence')
 if(!el)return
 const platform=dailyProfile().format==='bili'?1:0
 const rows=opList(platform,1)
 const {matched,comparable,above,below,cut,ready}=calibrationData(opBenchmark(rows),platform,1)
 const detail=ready
  ?'按建单分 '+cut+' 分分组，较高组 '+above.length+' 条、较低组 '+below.length+' 条。播放量相对各自基线的中位数分别为 '+medianRate(above.map(v=>v.ratio)).toFixed(2)+' 倍、'+medianRate(below.map(v=>v.ratio)).toFixed(2)+' 倍。仅作历史对照。'
  :!rows.length?'没有实测记录，暂按账号方向和工作台的试拍规则筛选。'
  :matched.length+' 条匹配建单分，'+comparable.length+' 条有播放基线。高低分组各满 3 条再比较。'
 el.innerHTML=networks[platform]+' · 72 小时 · 全部片长　'+detail+' <button class="plain" onclick="network='+platform+';windowId=1;opDuration=0;go(22);document.getElementById(\'pitchCalibration\')?.scrollIntoView({block:\'nearest\'})">'+(matched.length?'看评分对照':'查看作品表现')+' →</button>'
}
function mountCalibration(rows,platform,period){
 const root=document.getElementById('pitchCalibration')
 if(!root)return
 const {matched,comparable,cut,above,below,ready}=calibrationData(rows,platform,period)
 const medianRatio=a=>medianRate(a.map(r=>r.ratio)).toFixed(2)
 root.innerHTML=`<section class="card">
 <div class="title"><h2>高分题真的表现更好吗？</h2><small>建单评分对照 · P3</small></div>
 <p>${matched.length} 条对上建单时的试拍分，${comparable.length} 条有播放基线。${ready?'':'每组至少 3 条再对比。'}</p>
 ${ready?`<div class="calGroups">${[above,below].map((a,j)=>`<div><small>${j?'低于':'不低于'} ${cut} 分 · ${a.length} 条</small><b>${medianRatio(a)} 倍</b><span>相对基线的播放倍数中位数</span></div>`).join('')}</div><p>${Number(medianRatio(above))>Number(medianRatio(below))?'这批高分题相对基线表现更好。换一批新题继续验证。':'这批数据没有显示高分题占优。先复查原题关联，再比较开头或封面。'}</p>`:`<small>${comparable.length>=6?'分数过于集中，还不足以分成两组。':'从选题建制片单，发布后用同一标题录入数据。'}选题池里的分数变化不会改写建单快照。</small>`}
 <details><summary>核对配对明细 · ${matched.length} / ${rows.length}</summary>
 <p>仅匹配本平台且标题完全相同、唯一的制片单和同窗口作品。按北京时间比较，建单须早于发布。排除改名、重名、无有效快照或时间不明的记录。按有基线作品的试拍分中位数分组，等于中位数的放在高分组。样本相关性不能证明评分导致了流量变化。</p>
 ${matched.slice().reverse().map(v=>`<div class="line"><span>${esc(v.title)}</span><b>${v.score} 分 · ${v.ratio===null?'缺基线':v.ratio.toFixed(2)+' 倍'}</b></div>`).join('')}</details>
 </section>`
}
