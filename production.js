// 每期沿用工作台标题、来源、口播、发布与复盘字段。12 以后的编号留给独立草稿。
const stagesFilm=['选题','查证','脚本','分镜','关键帧','动画','剪辑','发布','复盘']
const tasksFilm=[
 ['先让观众看见问题','拆一条参考片，记下时间码和吸引你的画面。用自己的实验重新提出问题。'],
 ['这个结论在哪些条件下成立？','逐项记录主张、出处、单位和反例。AI 生成的解释需要再次核实。'],
 ['先读一遍，再按镜头换行','第一句给现象，中间用对照验证，结尾回答开头。每行一个镜头，可写 0–3 秒 或 0:00。'],
 ['把口播排成镜头','点时间轴编辑画面。调整秒数后，后续镜头自动顺延。'],
 ['定下每一帧的样子','记录参考图文件名与授权。用统一的构图、光线与色彩生成空镜。'],
 ['让镜头动起来','指定起止状态与运动方式。涉及数值和方向时，用实拍、程序动画或三维模拟验证。'],
 ['听一遍，再静音看一遍','对照时间轴配音和剪辑。逐镜确认字幕、音量和素材，再检查全片。'],
 ['发布前最后一次核对','到创作者中心手动投稿，再回来记录实际链接。排期不代表已经发布。'],
 ['下一期只改一个变量','从创作者后台手动记录数据，比较同平台、相近时长和相同观察窗口的内容。']]
const filmQA=['事实、单位、适用条件和画面一致','字幕在安全区内，静音也能理解','人声清楚，音乐不盖住解说','素材授权、AI 标识与隐私已核对']
const filmMetrics=['播放','平均秒数','完播 %','评论','收藏','新增关注','点赞','分享','5 秒留存 %']
const filmTimes=['24 小时','72 小时','2 小时','7 天']
const wheelScenes=['同屏两轮，左侧红点追踪真实转向，右侧保留相同辐条','放大相邻辐条，标记 30° 夹角','逐帧标注 1.8 圈/秒、24 fps 与 27° 转角','叠加相邻两帧，用箭头标出表观后退 3°','调到 2 圈/秒，去掉红点，停留一秒再揭示答案']
function filmId(){return Number.isSafeInteger(s.scFilm)&&s.scFilm>=0&&(s.scFilm<12||typeof s['scProd'+s.scFilm+'_wide']==='boolean')?s.scFilm:pickScience()}
function fk(n){return 'scProd'+filmId()+'_'+n}
function fget(n,d=''){return s[fk(n)]??d}
function fset(n,v){s[fk(n)]=v;save()}
function filmName(i){return i<12?boardTitle(i):String(s['scTitle'+i]||'未命名视频 '+(i-11))}
function isShort(i){return i<8||i>=12&&!s['scProd'+i+'_wide']}
function filmSelect(i){
 shotIndex=0;s.scFilm=i
 if(i<12)s.scPick=i
 go(16)
}
function filmNew(){
 const name=document.querySelector('#newfilm').value.trim()
 if(!name||hasCredential(name))return alert('请输入不含凭据的选题。')
 const i=Math.max(11,...filmList())+1
 s['scTitle'+i]=name;s['scProd'+i+'_wide']=document.querySelector('#wide').checked
 filmSelect(i)
}
function filmList(){
 return Object.keys(s).filter(k=>/^scProd\d{2,7}_wide$/.test(k)).map(k=>+k.slice(6,-5)).filter(i=>i>=12).sort((a,b)=>b-a)
}
function filmStage(){
 const n=fget('step')
 if(Number.isInteger(n)&&n>=0&&n<9)return n
 const i=filmId()
 if(i>=12)return 0
 const missing=checks.findIndex((_,j)=>!s['scCheck'+i+'_'+j])
 return [0,1,2,6,7,8][missing]??8
}
function filmMove(n){
 fset('step',n);production()
 document.querySelector('.process').scrollIntoView({block:'start'})
}
function filmField(n,label,d='',lines=2){
 return scField(fk(n).slice(2),label,d,lines)
}
function scriptFilm(){
 const i=filmId()
 return String(s['scText'+i]??(i>=12?'':i<8&&s['scCustom'+i]?sheet(i):defaultScript(i)))
}
function parseShots(){
 const lines=scriptFilm().split(/\n/).map(v=>v.trim()).filter(Boolean)
 const rows=lines.map(l=>{
  const range=l.match(/^(\d+)\s*[-—–~至]\s*(\d+)\s*秒?\s*/)
  const time=l.match(/^(\d+)[:：](\d{2})\s*/)
  return {start:range?+range[1]:time?60*time[1]+ +time[2]:null,end:range?+range[2]:null,voice:l.slice((range||time)?.[0].length||0)}
 })
 return rows.map((r,k)=>{
  const next=r.end??rows[k+1]?.start
  const dur=next!=null&&r.start!=null&&next>r.start?next-r.start:Math.max(2,Math.ceil(r.voice.length/4))
  const sample=filmId()===0&&scriptFilm()===defaultScript(0)&&!customStory(0)
  return {voice:r.voice,dur,visual:sample?wheelScenes[k]:'',method:sample?'程序动画':'实拍',audio:'',motion:'',asset:'',ok:false}
 })
}
function filmShots(){
 try{
  const rows=JSON.parse(fget('shots','[]'))
  if(Array.isArray(rows)&&rows.every(r=>r&&Number.isInteger(r.dur)&&r.dur>0&&r.dur<=3600))return rows
 }catch{}
 return []
}
let shotIndex=0
function invalidateFilm(){
 filmQA.forEach((_,j)=>delete s[fk('qa'+j)])
 for(let j=3;j<=6;j++)delete s[fk('pass'+j)]
}
function keepShots(rows){
 fset('shots',JSON.stringify(rows))
}
function splitFilm(){
 const rows=parseShots()
 if(!rows.length||rows.some(r=>r.dur>3600))return alert('请填写分行脚本，每镜不超过 3600 秒。')
 if(filmShots().length&&!confirm('重新拆分会替换本期镜头、素材记录与完成状态，继续吗？'))return
 invalidateFilm();keepShots(rows);fset('basis',scriptFilm());fset('pass2',true);shotIndex=0;filmMove(3)
}
function changeShot(k,field,v){
 const rows=filmShots()
 if(field==='dur')v=Math.min(3600,Math.max(1,Math.round(Number(v)||1)))
 rows[k][field]=v
 if(field!=='ok'){rows[k].ok=false;invalidateFilm()}
 keepShots(rows)
 if(field==='dur'||field==='method'||field==='ok')production()
 else{
  app.querySelectorAll('.filmBody .check input').forEach(el=>el.checked=false)
  updateFilmProgress()
  const check=document.querySelector('#shotOK')
  if(check)check.checked=false
  document.querySelector('#filmPrompt').textContent=promptFilm(rows[k])
  document.querySelector('#shotCount').textContent=rows.filter(r=>r.ok).length+' / '+rows.length+' 镜完成'
  document.querySelector('.roll .selected').classList.remove('ready')
 }
}
function arrangeShot(action){
 const rows=filmShots()
 if(action==='add')rows.splice(++shotIndex,0,{dur:4,method:'实拍'})
 else if(action==='remove'){
  if(!confirm('删除这个镜头及其制作记录？'))return
  rows.splice(shotIndex,1)
 }else{
  const to=shotIndex+action
  ;[rows[shotIndex],rows[to]]=[rows[to],rows[shotIndex]]
  shotIndex=to
 }
 invalidateFilm();keepShots(rows);production()
}
async function copyShot(button){
 const value=document.querySelector('#filmPrompt').textContent
 if(hasCredential(value))return alert('疑似含有凭据，请先移除。')
 try{await navigator.clipboard.writeText(value);button.textContent='已复制'}catch{button.textContent='请选中上方文字复制'}
}
function promptFilm(r){
 const frame=isShort(filmId())?'9:16 竖屏':'16:9 横屏'
 const visual=r.visual||'待填写主体、环境和构图'
 const scene=frame+'，'+visual+'。'+(r.frame?'首帧参考：'+r.frame+'。':'')+fget('style','清晰自然光，低饱和背景，预留字幕空间')+'。'
 const motion=r.dur+' 秒，'+(r.motion||'固定机位，主体从初始状态平稳过渡至结尾')+'。'+(r.end?'尾帧：'+r.end+'。':'')
 return (r.method==='AI 空镜'?'生图　'+scene+'不要生成字幕或数值。\n图生视频　'+scene+motion+'主体外观和光线保持一致，仅作示意。':r.method+'　'+scene+'\n执行　'+motion+'对照来源逐帧检查方向、单位和比例。')
}
function filmClock(t){return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')}
function shotPanel(rows,n){
 if(!rows.length)return '<p>先在脚本页逐行写下镜头，再拆分时间轴。</p><button onclick="filmMove(2)">去写脚本</button>'
 const k=shotIndex=Math.max(0,Math.min(shotIndex,rows.length-1)),r=rows[k]
 let t=0
 const roll=rows.map((v,j)=>{
  const start=t;t+=v.dur
  return `<button class="${j===k?'selected':''} ${v.ok?'ready':''}" onclick="shotIndex=${j};production()" style="flex-grow:${v.dur}"><small>${filmClock(start)}</small>镜 ${j+1} · ${v.dur}s</button>`
 }).join('')
 const labels={voice:'这一镜的口播',visual:'主体、景别与构图',motion:'起止动作与运镜',audio:'配音、音效与字幕',asset:'关键帧、成片文件名与授权出处',frame:'参考图与首帧细节',end:'尾帧与转场',edit:'时间线轨道、字幕和混音备注'}
 const order={3:['visual','voice','motion','audio','asset'],4:['frame','visual','asset','voice'],5:['motion','end','visual','asset'],6:['audio','edit','voice','asset']}
 const field=(key,label)=>`<label class="sf">${label}<textarea rows="2" oninput="changeShot(${k},'${key}',this.value)">${esc(r[key])}</textarea></label>`
 return `<div class="row"><b>全片 ${filmClock(t)}</b><span id="shotCount">${rows.filter(v=>v.ok).length} / ${rows.length} 镜完成</span></div>
 <div class="roll">${roll}</div>
 ${scriptFilm()!==fget('basis')?'<p class="why">脚本已更新。镜头保留上次内容，请手动同步或返回脚本重新拆分。</p>':''}
 <div class="row"><b>镜头 ${k+1}</b><label>时长 <input type="number" min="1" max="3600" value="${r.dur}" onchange="changeShot(${k},'dur',this.value)"> 秒</label>
 <select aria-label="制作方式" onchange="changeShot(${k},'method',this.value)">${['实拍','程序动画','3D 模拟','AI 空镜','授权素材'].map(v=>'<option '+(v===r.method?'selected':'')+'>'+v+'</option>').join('')}</select>
 <button onclick="arrangeShot(-1)" ${!k?'disabled':''}>前移</button><button onclick="arrangeShot(1)" ${k===rows.length-1?'disabled':''}>后移</button><button onclick="arrangeShot('add')">＋ 插镜</button><button onclick="arrangeShot('remove')">删除</button></div>
 <div class="pair">${order[n].map(key=>field(key,labels[key])).join('')}<div class="why"><b>制作指令 · 随镜头更新</b><p id="filmPrompt"></p><button onclick="copyShot(this)">复制指令</button></div></div>
 <label><input type="checkbox" id="shotOK" ${r.ok?'checked':''} onchange="changeShot(${k},'ok',this.checked)"> 本镜素材、口播与画面已核对</label>`
}
function filmRates(i){
 const v=m=>s['scM'+i+'_1_'+m]
 return [8,2,6,3,4,7].map(m=>{
  if(!Number.isFinite(v(m))||v(m)<0)return null
  if(m===8||m===2)return v(m)<=100?v(m):null
  return Number.isFinite(v(0))&&v(0)>0?100*v(m)/v(0):null
 })
}
function pastResults(d,exclude){
 const samples=dyLabels.map(()=>[]),all=dyLabels.map(()=>[])
 let count=0
 const videoKey=i=>{
  const url=String(s['scLink'+i]||'').match(/https?:\/\/[^\s，。]+/i)?.[0]
  if(!url)return ''
  try{
   const u=new URL(url)
   if(!/(^|\.)douyin\.com$/.test(u.hostname))return ''
   const id=u.pathname.match(/\/video\/(\d+)/)?.[1]||u.searchParams.get('modal_id')
   return id|| (u.pathname.length>1?u.hostname+u.pathname.replace(/\/$/,''):'')
  }catch{return ''}
 }
 const seen=new Set([videoKey(exclude)])
 for(const i of filmList()){
  if(i===exclude||!isShort(i)||filmName(i)!==s['scProd'+i+'_forecast']||!String(s['scLink'+i]||'').trim())continue
  let old
  try{old=JSON.parse(s['scProd'+i+'_snapshot'])}catch{continue}
  if(old?.version!=='V2'||!Array.isArray(old.labels)||old.labels.length!==6)continue
  const rates=filmRates(i)
  if(!rates.some(Number.isFinite))continue
  const key=videoKey(i)
  if(!key||seen.has(key))continue
  seen.add(key);count++
  rates.forEach((v,j)=>{if(v!==null){all[j].push(v);if(old.labels[j]===d.labels[j])samples[j].push(v)}})
 }
 return '<details><summary>我的 72 小时对照 · '+count+' 条可用记录</summary><p>仅统计本机已填抖音链接、标题未改且有 V2 快照的其他抖音稿。按链接去重，每项单独匹配相同预测等级，满 5 条显示中位数与中间一半样本范围。对照全账号中位数时包含同档样本，不代表预测置信区间。</p>'+samples.map((a,j)=>{
  a.sort((x,y)=>x-y);all[j].sort((x,y)=>x-y)
  const n=a.length
  const median=v=>(v[Math.floor(v.length/2)]+v[Math.floor((v.length-1)/2)])/2
  const label=dyLabels[j]+' · '+d.labels[j]+'档　'
  if(n<5)return '<div>'+label+n+' / 5 条，样本不足</div>'
  const quantile=p=>{
   const x=(n-1)*p,k=Math.floor(x)
   return (a[k]+(x-k)*(a[Math.ceil(x)]-a[k])).toFixed(2)
  }
  return '<p><b>'+label+median(a).toFixed(2)+'%（'+n+' 条）</b><br>中间 50%　'+quantile(.25)+'% – '+quantile(.75)+'% · 账号中位数 '+median(all[j]).toFixed(2)+'%</p>'
 }).join('')+'</details>'
}
function compareFilm(i){
 const original=fget('forecast')
 if(!original)return ''
 let d
 try{d=JSON.parse(fget('snapshot','null'))}catch{}
 const saved=d?.version==='V2'&&Number.isFinite(d.score)&&Array.isArray(d.labels)&&d.labels.length===6&&d.labels.every(v=>['高','中','低'].includes(v))
 if(!saved)d=dyPredict(String(original))
 const rubric=saved&&Array.isArray(d.rubric)&&d.rubric.length===7&&d.rubric.every(x=>Number.isInteger(x)&&x>=0&&x<=5)?'<details><summary>建单时的科普评分　'+(d.rubric.reduce((a,x,j)=>a+x*scoreModes[0][j][1],0)*2/9).toFixed(1)+'/10</summary>'+d.rubric.map((x,j)=>scoreModes[0][j][0]+' '+x).join(' · ')+'</details>':''
 const actual=filmRates(i).map(v=>v===null?'—':+v.toFixed(2)+'%')
 return '<h3>原选题预测与 72 小时实测</h3><p>'+esc(original)+(saved?' · V2 建单快照 ':' · V2 重算 ')+d.score+' 分'+(original!==filmName(i)?' · 标题已修改，保留原预测':'')+'</p>'+rubric+pastResults(d,i)+'<div class="metrics">'+dyLabels.map((v,j)=>'<span>'+v+' · 预测'+d.labels[j]+'<br><b>实测 '+actual[j]+'</b></span>').join('')+'</div><small>互动数据按播放量计算，缺失显示 —。预测等级不能直接换算成百分比。</small>'
}
function filmReview(i){
 return '<section id="compareFilm">'+compareFilm(i)+'</section><div class="pair">'+filmTimes.map((t,k)=>'<details '+(k<2?'open':'')+'><summary>'+t+'</summary><div class="metrics">'+filmMetrics.map((a,m)=>{
 const key='scM'+i+'_'+k+'_'+m
 return `<label>${a}<input type="number" min="0" ${m===2||m===8?'max="100"':''} step="any" value="${Number.isFinite(s[key])?s[key]:''}" oninput="if(this.value==='')delete s.${key};else if(this.validity.valid)s.${key}=this.valueAsNumber;else delete s.${key};save();document.getElementById('compareFilm').innerHTML=compareFilm(${i})"></label>`
 }).join('')+'</div></details>').join('')+'</div>'+scField('Feedback'+i,'第几秒流失？评论反复提到什么？')+scField('Trial'+i,'下次只改什么？比较哪个指标？')+(i<12?'<button onclick="s.scPick='+i+';go(10)">打开留存分析 →</button>':'')
}
function referencePanel(){
 return `<details class="reference"><summary>拆解本地参考视频 · 首帧与节奏</summary>
 <p>选取有权使用的视频，按每 0.5 秒一帧分析前 60 秒。画面变化大也可能是运动或闪光，需人工复核。文件和缩略图仅在当前页面处理。</p>
 <input aria-label="参考视频文件" type="file" accept="video/*" onchange="inspectClip(this)">
 <p role="status"></p><div class="clipFrames"></div>
 ${filmField('rhythm','镜头节奏记录 · 可编辑，随制作单导出', '',4)}
 </details>`
}
async function inspectClip(input){
 const file=input.files[0]
 if(!file)return
 const box=input.closest('details'),frames=box.querySelector('.clipFrames'),status=box.querySelector('[role=status]')
 const video=document.createElement('video'),url=URL.createObjectURL(file)
 input.disabled=true;frames.replaceChildren()
 const seek=(event,move)=>new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error()),6000)
  video['on'+event]=()=>{clearTimeout(timer);resolve()}
  video.onerror=()=>{clearTimeout(timer);reject(Error())}
  move()
 })
 try{
  video.muted=true;video.preload='auto'
  await seek('loadeddata',()=>{video.src=url})
  if(!Number.isFinite(video.duration)||video.duration<=0)throw Error()
  const duration=Math.min(60,video.duration),canvas=document.createElement('canvas'),cuts=[]
  canvas.width=48;canvas.height=32
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  let prev
  for(let t=0;t<duration;t+=.5){
   if(!input.isConnected)return
   if(t)await seek('seeked',()=>{video.currentTime=t})
   status.textContent='正在比较画面 · '+Math.floor(t/duration*100)+'%'
   ctx.drawImage(video,0,0,48,32)
   const px=ctx.getImageData(0,0,48,32).data
   if(prev){
    let delta=0
    for(let j=0;j<px.length;j+=4)delta+=Math.abs(px[j]-prev[j])+Math.abs(px[j+1]-prev[j+1])+Math.abs(px[j+2]-prev[j+2])
    if(delta/(48*32*3)>36)cuts.push(t)
   }
   prev=px
   if(t<3){
    const thumb=document.createElement('canvas'),item=document.createElement('div')
    thumb.width=140;thumb.height=Math.min(280,Math.max(1,Math.round(140*video.videoHeight/video.videoWidth)))
    thumb.getContext('2d').drawImage(video,0,0,thumb.width,thumb.height)
    item.append(thumb,t+' 秒');frames.append(item)
   }
  }
  if(!input.isConnected)return
  const summary='前 '+duration.toFixed(1)+' 秒 · 前三秒显著变化 '+cuts.filter(t=>t<3).length+' 次 · 全段候选切点 '+cuts.length+' 个。'+(cuts.length?'\n待复核秒数：'+cuts.join('、'):'')+'\n首帧提出什么问题？哪一秒给出了答案？'
  const field=box.querySelector('textarea')
  field.value=[field.value,summary].filter(Boolean).join('\n')
  field.dispatchEvent(new Event('input'))
  status.textContent='已完成抽帧。请对照原片确认切点，补充自己的观察。'
 }catch{status.textContent='无法读取此视频，请换用浏览器能播放的本地 MP4 文件。'}
 finally{input.disabled=false;input.value='';video.removeAttribute('src');video.load();URL.revokeObjectURL(url)}
}
function filmPage(i,n,rows){
 const shared=(key,label,d='',lines=2)=>scField(key+i,label,d,lines)
 switch(n){
 case 0:return shared('Title','选题 / 标题 A',filmName(i),1)+shared('Ref','参考视频 · 链接、首帧和转折时间码')+referencePanel()+shared('Angle','我要验证的现象与原创演示')+filmField('viewer','给谁看？看完能回答什么问题？')+'<button onclick="go(5)">练习拆解热门案例 →</button>'
 case 1:return shared('Source','核查记录 · 主张、来源链接、证据和适用条件',i===0||i===8?mit:'',4)+filmField('limit','反例、待核查点和模拟范围')+((i===0||i===8)&&!s['scCustom'+i]?firstAssets():'')+'<button onclick="go(12)">打开学习资源 →</button>'
 case 2:return (i<8?'<details><summary>查看首页 40 秒节奏稿</summary><p style="white-space:pre-line">'+esc(sheet(i))+'</p><button onclick="if(confirm(\'使用首页节奏稿替换口播？\')){s.scText'+i+'=sheet('+i+');invalidateFilm();delete s[fk(\'pass2\')];save();production()}">采用节奏稿</button></details>':'')+shared('Alt','备选开头 · 换一种提问方式')+shared('Text','完整口播 · 每行一镜，未标时长的按每秒约 4 字估算',scriptFilm(),8)+filmField('style','全片视觉风格','清晰自然光，低饱和背景，预留字幕空间')+'<button class="primary" onclick="splitFilm()">'+(rows.length?'从脚本重新拆镜':'按行拆成镜头')+' →</button>'
 case 3:case 4:case 5:case 6:return shotPanel(rows,n)+(n===6?'<h3>全片验收</h3>'+filmQA.map((v,j)=>`<label class="check"><input type="checkbox" ${fget('qa'+j)?'checked':''} onchange="fset('qa${j}',this.checked)">${v}</label>`).join(''):'')
 case 7:return '<p class="why">'+(rows.length&&scriptFilm()!==fget('basis')?'脚本有改动，请先到分镜页复核。':rows.length&&rows.every(r=>r.ok)&&filmQA.every((_,j)=>fget('qa'+j))?'镜头和全片检查已勾选。':'仍有镜头或全片检查未完成，请在剪辑页复核。')+'</p>'+filmField('cover','封面画面与标题')+shared('Post','发布文案、来源与置顶问题')+shared('Link','实际发布链接与时间')+link(isShort(i)?['抖音创作者中心 ↗','https://creator.douyin.com/']:['B 站创作中心 ↗','https://member.bilibili.com/'])
 case 8:return filmReview(i)
 }
}
function filmOriginal(){s.scPick=filmId();go(8)}
function filmFinish(){
 const n=filmStage()
 if(n===2&&!filmShots().length&&!fget('pass2')){splitFilm();return}
 fset('pass'+n,!fget('pass'+n))
 if(fget('pass'+n)&&n<8)filmMove(n+1)
 else production()
}
function updateFilmProgress(){
 let count=0
 app.querySelectorAll('.filmAxis b').forEach((el,k)=>{
  if(fget('pass'+k)){el.textContent='✓';count++}
  else el.textContent=String(k+1).padStart(2,'0')
 })
 app.querySelector('#passed').textContent=count
}
function production(){
 const i=filmId(),n=filmStage(),rows=filmShots(),ids=[...filmList(),...schedule().map(a=>a[0])]
 const total=stagesFilm.filter((_,k)=>fget('pass'+k)).length
 app.innerHTML=`<div class="cinema">
 <div class="title"><h1>单片制片室</h1><div class="row"><button onclick="document.querySelector('#newBox').open=true;document.querySelector('#newfilm').focus()">＋ 新建一期</button><button onclick="filmExport()">导出全片制作单 ↓</button></div></div>
 <details id="newBox"><summary>独立草稿 · 不占用首月排期</summary><div class="row"><input id="newfilm" placeholder="输入一个科学问题" aria-label="新选题" maxlength="100"><label><input type="checkbox" id="wide"> B 站横屏（默认抖音竖屏）</label><button onclick="filmNew()">创建视频</button></div></details>
 <div class="process"><div class="title"><select aria-label="切换视频" onchange="filmSelect(+this.value)">${ids.map(j=>`<option value="${j}" ${j===i?'selected':''}>${isShort(j)?'抖音':'B 站'} · ${esc(filmName(j))}</option>`).join('')}</select><span>${i<12?formatDay(i):'独立草稿'}　 <b id="passed">${total}</b> / 9 步</span></div>
 <div class="filmAxis">${stagesFilm.map((v,k)=>`<button aria-pressed="${k===n}" onclick="filmMove(${k})"><b>${fget('pass'+k)?'✓':String(k+1).padStart(2,'0')}</b>${v}</button>`).join('')}</div></div>
 <section class="card filmBody"><h2>${tasksFilm[n][0]}</h2><p>${tasksFilm[n][1]}</p>${filmPage(i,n,rows)}
 <div class="filmBottom row"><button ${n===0?'disabled':''} onclick="filmMove(${n-1})">← 上一步</button><button class="primary" onclick="filmFinish()">${fget('pass'+n)?'撤销本步完成':n===8?'完成复盘':'确认完成，下一步 →'}</button>${i<12?'<button onclick="filmOriginal()">原制作清单 →</button>':''}</div></section>
 <p>进度由你确认，九步与原六项清单分别计数。脚本、发布记录与数据共用。只保存文字，生成、剪辑和投稿在外部完成。</p></div>`
 if(n===0)app.querySelector('.filmBody textarea').addEventListener('input',()=>{
  app.querySelector('.process select').selectedOptions[0].textContent=(isShort(i)?'抖音':'B 站')+' · '+filmName(i)
 })
 if(n===2)app.querySelector('.filmBody').addEventListener('input',()=>{
  invalidateFilm();delete s[fk('pass2')];save();updateFilmProgress()
 })
 const current=app.querySelector('.roll .selected')
 if(current){
  const rail=current.parentElement
  rail.scrollLeft=current.offsetLeft-rail.offsetLeft-rail.clientWidth/2+current.clientWidth/2
  app.querySelector('#filmPrompt').textContent=promptFilm(rows[shotIndex])
 }
}
function filmExport(){
 const i=filmId(),out=['# '+filmName(i),(isShort(i)?'抖音 9:16':'B 站 16:9')+' · '+(i<12?formatDay(i):'独立草稿'),stagesFilm.map((v,j)=>(fget('pass'+j)?'[x] ':'[ ] ')+v).join(' → ')]
 const field=(name,v)=>out.push('## '+name+'\n'+(v||'待补充'))
 field('参考拆解',s['scRef'+i]);field('参考片节奏',fget('rhythm'));field('观众',fget('viewer'));field('演示',s['scAngle'+i])
 field('来源',s['scSource'+i]??(i===0||i===8?mit:''));field('适用范围',fget('limit'))
 field('备选开头',s['scAlt'+i]);field('完整脚本',scriptFilm());field('风格',fget('style','清晰自然光，低饱和背景，预留字幕空间'))
 let t=0
 filmShots().forEach((r,k)=>{
  const start=t;t+=r.dur
  field('镜 '+(k+1)+' · '+filmClock(start)+'–'+filmClock(t)+(r.ok?' 已核对':' 待核对'),[promptFilm(r),'口播　'+(r.voice||''),'声音　'+(r.audio||''),'剪辑　'+(r.edit||''),'素材　'+(r.asset||'')].join('\n'))
 })
 field('验收',filmQA.map((v,j)=>(fget('qa'+j)?'[x] ':'[ ] ')+v).join('\n'))
 field('封面',fget('cover'));field('文案',s['scPost'+i]);field('发布记录',s['scLink'+i])
 for(const k of [2,0,1,3])field(filmTimes[k],filmMetrics.map((v,m)=>v+' '+(s['scM'+i+'_'+k+'_'+m]??'—')).join(' / '))
 field('复盘',s['scFeedback'+i]);field('下期实验',s['scTrial'+i])
 download('视频制片单-'+(i+1)+'.md',out.join('\n\n'))
}
