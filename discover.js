// 每个平台半小时只保留最后一次成功采样，手工输入不作为榜单历史。
const trendKey='psych-trends-v1'
let trendSamples=[],trendWarning='',trendSync=0,trendStatus=''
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
 }).join('　')+'<p><small>近 7 天最多保留 144 份快照。每半小时取同源最后一次采样，归档、旧记录和手动输入不计算升降。'+trendStatus+trendWarning+'</small></p>'
}
function trendPanel(h){
 const ref=h.refs[0],keyword=(h.match||ref.title).toLowerCase()
 const same=t=>t.toLowerCase().includes(keyword)
 const subject=hotKey(ref.title)
 const history=trendSamples.filter(v=>v.k===ref.k&&v.provider==='solarhell'&&ref.provider===v.provider&&v.time<=ref.time).map(v=>{
  const index=v.titles.findIndex(t=>hotKey(t)===subject)
  return {time:v.time,present:index>=0,rank:v.ranks[index]??null}
 })
 const recent=history.slice(-16),last=recent.at(-1),prev=recent.at(-2)
 const delta=freshRank(ref)&&last?.time===ref.time&&last.rank===ref.rank&&prev?.rank&&last.time-prev.time<=5400000?prev.rank-last.rank:null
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
