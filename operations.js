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
.ops.perfDesk{grid-template-columns:minmax(0,1fr);gap:14px}.perfDesk .perfFilters,.perfRow>summary{display:flex;align-items:center;justify-content:space-between;gap:16px}.perfDesk .perfFilters select{width:auto;padding:9px 15px}.perfDesk .perfFilters .row{margin:0}.perfDesk .perfFilters{flex-wrap:wrap;gap:8px}
.perfDesk .banner h2{margin-top:8px}.perfHeader{display:grid;grid-template-columns:minmax(0,1fr) minmax(230px,37%);gap:32px;align-items:center}.perfTrend{background:#ffffff85;border-radius:14px;padding:15px 18px;min-width:0}.perfTrend .bars{margin:7px 0;height:102px;gap:3px;border-color:#c7d1ca}.perfTrend .bars button{display:flex;flex:1;align-items:flex-end;justify-content:center;padding:0;border:0;background:transparent;border-radius:0;min-width:0;box-shadow:none;height:100%}.perfTrend .bars button:hover,.perfTrend .bars button:focus-visible{background:#dae3dd}.perfTrend .bars i{height:var(--level);max-width:25px;background:#9daabd}.perfTrend small{font-size:12px}.perfTrend .bars i.recent{background:#537d70}.perfTrend output{display:block;font-size:13px;min-height:22px;color:#36534d}.perfTrend .title{gap:6px}.perfTrend .title b{font-size:14px}
@media(max-width:960px){.perfHeader{grid-template-columns:minmax(0,1fr);gap:12px}.perfTrend .bars{height:76px}.perfTrend{padding:11px 13px}}.perfTotals,.calGroups{display:flex;flex-wrap:wrap;gap:20px 50px;margin:10px 0}.perfTotals div,.calGroups div{display:grid;gap:3px;color:#385750}.perfTotals span,.calGroups span{font-size:13px}.perfTotals strong,.calGroups b{font-size:28px;line-height:1.3}.calGroups div{flex:1 1 220px;background:#e8efe8;padding:14px;border-radius:12px}.calGroups div+div{background:#f3eee7}
.perfDesk .perfRow{padding:10px 0}.perfRow>summary::-webkit-details-marker{display:none}.perfRow>summary>b{display:grid;text-align:right;flex:0 0 auto}.perfName{flex:1;min-width:0;display:grid;gap:4px;line-height:1.5}.perfRow small{font-size:12px;font-weight:400}.perfName i{height:4px;border-radius:4px}.perfDetails{background:#f0f1ec;padding:16px;border-radius:12px}.perfValues{display:grid;grid-template-columns:minmax(85px,1.4fr) 1fr 1.2fr;gap:4px 12px;margin:10px 0;font-size:14px;font-variant-numeric:tabular-nums}.perfDesk .card>.title{margin-bottom:10px}.ops .platformGuide a{font-size:13px}
@media(max-width:620px){.perfDesk .banner{padding:14px}.perfTotals{gap:12px 18px}.perfTotals strong,.calGroups b{font-size:22px}.perfTotals span{font-size:12px}.perfDesk .perfFilters>.row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));width:100%}.perfDesk .perfFilters select{width:100%}.perfDetails{padding:10px}.perfValues{font-size:12px;gap:4px}.perfDesk .line{align-items:start;flex-wrap:wrap}}
@media(max-width:750px){.ops .duo{grid-template-columns:1fr}.ops .banner{padding:18px}.ops .line input{max-width:66px}.ops .line{gap:6px}.ops{grid-template-columns:minmax(0,1fr)}}
</style>`
let network=0,windowId=1,showSample=false,opDuration=0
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
// 前四列之后按此顺序读写。最后一项是制片复盘的指标序号。
const opMetrics=[
 ['views','播放量','count',0],['finish','完播率','%',2],['hold','5秒留存率','%',8],['rec','推荐流量占比','%'],
 ['lengthSec','视频秒数','sec',12],['avgSec','平均播放秒数','sec',1],['likes','点赞','count',6],['comments','评论','count',3],
 ['favorites','收藏','count',4],['shares','分享','count',7],['coins','投币','count',9],['danmaku','弹幕','count',10],
 ['ctr','封面点击率','%',11],['follows','新增关注','count',5]
]
const csvFields=['平台','发布时间','作品标题','观察小时',...opMetrics.map(v=>v[1])],opHours=[24,72,2,168]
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
 const head=(rows.shift()||[]).map(x=>({'日期':'发布时间','发布日期':'发布时间','标题':'作品标题','播放':'播放量','观察时长':'观察小时'}[x]||x).replace(/[ %％（）()]/g,'').replace(/百分数$/,''))
 if(!rows.length||rows.length>3000||csvFields.slice(0,5).some(k=>!head.includes(k))||new Set(head).size!==head.length)throw Error('请使用模板前五列，导入 1–3000 条数据。')
 return rows.map((row,j)=>{
  const [p,d,title,h,...values]=csvFields.map(k=>row[head.indexOf(k)]??'')
  const platform=['抖音','B站','哔哩哔哩'].indexOf(p.replaceAll(' ','')),period=opHours.map(String).indexOf(h)
  const date=d.replaceAll('/','-').replace('T',' ').replace(/^(\d{4})-(\d{1,2})-(\d{1,2})$/,(_,y,m,t)=>y+'-'+m.padStart(2,'0')+'-'+t.padStart(2,'0')+' 00:00').replace(/:\d\d:\d\d$/,v=>v.slice(0,3))
  const dt=new Date(date.replace(' ','T')+'Z')
  if(row.length>head.length||platform<0||period<0||!title||title.length>200||!/^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(date)||!isFinite(dt)||dt.toISOString().slice(0,16)!==date.replace(' ','T'))throw Error('第 '+(j+2)+' 行有误，请核对列数、平台、时间、标题和观察小时。')
  if(dt.getTime()+(opHours[period]-8)*3600000>Date.now())throw Error('第 '+(j+2)+' 行尚未达到所选观察时长，请按北京时间核对。')
  const record={platform:Math.min(1,platform),period,date,title}
  opMetrics.forEach(([key,label,type],i)=>{
   const x=values[i],n=Number(x.replaceAll(',','').replace(/[%％]$/,''))
   if(x===''&&key!=='views'){record[key]=null;return}
   const ok=type==='count'?/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(x)&&Number.isSafeInteger(n)
    :type==='%'?/^\d+(\.\d+)?[%％]?$/.test(x)&&n<=100
    :/^\d+(\.\d+)?$/.test(x)&&Number.isFinite(n)&&(key!=='lengthSec'||n>0)
   if(!ok)throw Error('第 '+(j+2)+' 行「'+label+'」请填'+(type==='count'?'非负整数':type==='%'?'0–100 的百分数':key==='lengthSec'?'大于 0 的秒数':'非负秒数')+'。')
   record[key]=n
  })
  return record
 })
}
function opAdd(text){
 try{
  const incoming=opParse(text),keyOf=v=>JSON.stringify([v.platform,v.period,v.date,v.title])
  const all=new Map(opRecords().map(v=>[keyOf(v),v])),count=all.size
  for(const v of incoming){
   const key=keyOf(v),old=all.get(key)
   if(old)for(const [k] of opMetrics)v[k]??=old[k]??null
   all.set(key,{...old,...v})
  }
  if(all.size>3000)throw Error('超出 3000 条上限，请先备份和清理旧记录。')
  if(!confirm('新增 '+(all.size-count)+' 条，更新或合并 '+(incoming.length-all.size+count)+' 条。相同平台、窗口、发布时间和标题按最后一次非空值更新，留空保留原值。继续导入？'))return
  if(opsWrite({records:[...all.values()]})){
   network=incoming[0].platform;windowId=incoming[0].period;showSample=false;opDuration=0
   if(tab===22)performancePage();else accountPage()
  }
 }catch(err){alert(err.message)}
}
function opManual(form){
 opAdd(csvFields.join(',')+'\n'+[networks[network],form.elements.date.value,form.elements.title.value,opHours[windowId],...opMetrics.map(([k])=>form.elements[k]?.value??'')].map(v=>'"'+String(v).replaceAll('"','""')+'"').join(','))
}
function opAnalysis(rows){
 const recent=rows.slice(-3),base=rows.slice(-13,-3),n=rows.length
 if(n<8)return `<h2>还差 ${8-n} 条可比记录</h2><p>已录入 ${n} 条。用较早的至少 5 条做基线，单独观察最近 3 条。尽量选择相似时长、同栏目且自然分发的作品。</p><progress max="8" value="${n}"></progress>`
 if(rows[n-4].date===recent[0].date)return '<h2>最近 3 条的先后顺序不明确</h2><p>有几条作品的发布时间相同，无法可靠地区分近期和基线。请按实际发布时间补全时分后再比较。</p>'
 if(n>13&&rows[n-14].date===base[0].date){
  const start=base[0].date
  while(base[0]?.date===start)base.shift()
  if(base.length<5)return '<h2>基线不足</h2><p>较早作品发布时间相同，剔除顺序不明的记录后不足 5 条。</p>'
 }
 const med=medianRate(base.map(v=>v.views)),now=medianRate(recent.map(v=>v.views)),mad=medianRate(base.map(v=>Math.abs(v.views-med)))
 const chart=base.concat(recent),peak=Math.max(1,...chart.map(v=>v.views))
 const low=med>0&&now<=med*.5&&now<=med-2*mad,high=med>0&&now>=med*2&&now>=med+2*mad
 const diff=med?Math.round(100*(now-med)/med):null
 const rates=[network?['ctr','封面点击率','对照封面承诺和标题信息']:['hold','5 秒留存','让第一帧直接展示反常现象'],['finish','完播','缩短解释，把验证结果提前'],['rec','推荐占比','核对来源结构和作品可见性']].map(([k,name,tip])=>{
  const a=base.filter(v=>v.views>0).map(v=>v[k]).filter(validRate),b=recent.filter(v=>v.views>0).map(v=>v[k]).filter(validRate)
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
function opList(platform=network,period=windowId){
 const latest=Date.now()-opHours[period]*3600000
 // 恢复的旧备份也按北京时间检查观察窗口，未到期的行仍保留在原记录里。
 return opRecords().map((v,index)=>({...v,index})).filter(v=>v.platform===platform&&v.period===period&&Date.parse(v.date.replace(' ','T')+':00+08:00')<=latest).sort((a,b)=>a.date.localeCompare(b.date))
}
function accountPage(){
 const data=opsRead(),count=opChecks.filter((_,j)=>data['c'+network+j]===true).length
 const windows=opRecords().filter(v=>v.platform===network)
 const rows=showSample?[900,1200,950,1000,1100,360,410,330].map((views,j)=>({title:'示例 '+(j+1),views,finish:j<5?42:30,hold:j<5?68:52,date:'示例日 '+(j+1)})):opList()
 const link=network?'https://member.bilibili.com/':'https://creator.douyin.com/'
 const films=[...filmList(),...Array.from({length:12},(_,i)=>i)].filter(i=>isShort(i)===!network&&Number.isFinite(s['scM'+i+'_'+windowId+'_0']))
 app.innerHTML=opStyle+`<div class="ops"><div class="title"><h1>账号体检</h1><div class="row">${networks.map((v,i)=>`<button class="${i===network?'primary':''}" onclick="network=${i};showSample=false;accountPage()">${v}</button>`).join('')}<button class="plain" onclick="showSample=false;opDuration=0;go(22)">作品表现 →</button></div></div>
 <section class="banner"><small>${networks[network]}　 /　每个平台记录一个账号</small><h2>${showSample?'演示模式 · 不计入你的记录':'我的流量有变化吗？'}</h2>
 <div class="row">${[2,0,1,3].map(i=>`<button class="${windowId===i?'primary':''}" onclick="windowId=${i};accountPage()">${filmTimes[i]}${showSample?'':' · '+windows.filter(v=>v.period===i).length+' 条'}</button>`).join('')}<button onclick="showSample=!showSample;accountPage()">${showSample?'退出演示':'查看示例'}</button></div>
 <p>按作品发布后相同时长的累计播放比较。只读取你提供的数据，不登录平台。请勿填写密码、Cookie 或密钥。</p>
 ${showSample?'':`<div class="row"><button class="primary" onclick="document.getElementById('csvImport').click()">导入 CSV</button><input hidden type="file" id="csvImport" accept=".csv" onchange="readOpsFile(this)"><button onclick="opTemplate()">下载空白模板 ↓</button><button onclick="const el=document.getElementById('opForm');el.open=true;el.scrollIntoView()">逐条填写 ${films.length?'· 可从复盘带入':''}</button></div>
 <details><summary>导入格式与隐私</summary><p>使用 UTF-8 逗号分隔文件。前五列必填，北京时间如 2026-12-01 18:30，观察小时填 2、24、72 或 168。百分数填 35 或 35%，次数填非负整数，秒数可带小数。缺失留空，更新已有记录时保留原值。请先把后台表格对齐模板，只录入已满观察时长的快照，同日多条请写时分。</p><small>${csvFields.join(' · ')}。${studioMode==='guest'?'体验数据仅本页有效。':'统计数据随进度同步至私人云端，也包含在导出的备份中，请勿公开。'}</small></details>
 <details id="opForm"><summary>添加一条 · ${networks[network]} / ${filmTimes[windowId]}</summary>
 <form onsubmit="event.preventDefault();opManual(this)">${films.length?`<select aria-label="从复盘带入" onchange="if(this.value)opFill(this.form,+this.value)"><option value="">从同窗口复盘带入</option>${films.map(i=>`<option value="${i}">${esc(filmName(i))}</option>`).join('')}</select>`:''}
 <div class="entry"><label>发布时间<input type="datetime-local" name="date" required></label><label>作品标题<input name="title" maxlength="200" required></label></div>
 <small>播放量必填，其余未知留空。百分数填 0–100，次数填整数，视频秒数需大于 0。</small>
 <div class="entry">${opMetrics.filter(([k])=>network?k!=='hold':!['ctr','coins','danmaku'].includes(k)).map(([k,label,type])=>`<label>${label}${type==='%'?' %':''}<input name="${k}" type="number" min="0" step="${type==='count'?'1':'any'}" ${type==='%'?'max="100"':''} ${k==='views'?'required':''}></label>`).join('')}</div><button class="primary">加入检测</button></form></details>`}</section>
 <div class="duo"><section class="card">${opAnalysis(rows)}
 <details><summary>判断依据与局限</summary><p>按发布时间排序。近期中位数降至基线一半或升至两倍，同时差距至少为基线中位绝对偏差的两倍时提醒。留存等下降 5 个百分点时给出实验建议。阈值是个人复盘经验规则，未校正投放、节假日、内容差异或样本偏差。账号处罚以平台通知为准。</p></details>
 <details><summary>核对样本 · ${rows.length} 条</summary>${rows.slice().reverse().map(v=>`<div class="line"><span>${esc(v.title)}<br><small>${esc(v.date)}</small></span><b>${v.views.toLocaleString()}</b>${showSample?'':`<button onclick="opDelete(${v.index})">删除</button>`}</div>`).join('')}</details></section>
 <section class="card"><fieldset style="min-width:0;border:0;padding:0" ${showSample?'disabled':''}><small>${networks[network]} · 人工核对${showSample?'（演示期间只读）':''}</small><h2>主页与运营自检　${count}/8</h2><progress value="${count}" max="8"></progress>
 ${opChecks.map((t,j)=>`<label class="check"><input type="checkbox" ${data['c'+network+j]===true?'checked':''} onchange="opsWrite({c${network}${j}:this.checked});accountPage()">${t}</label>`).join('')}
 <p>未勾选项待确认。请在平台查看违规通知、作品审核和可见性。</p><a href="${link}" target="_blank" rel="noopener noreferrer">打开${networks[network]}创作者中心 ↗</a>
 <label>后台状态<select onchange="opsWrite({notice${network}:this.selectedIndex});accountPage()">${['尚未核对','已查，未见异常提示','存在待处理通知'].map((v,j)=>`<option ${data['notice'+network]===j?'selected':''}>${v}</option>`).join('')}</select></label>${data['notice'+network]===2?'<p class="pill">先按平台通知处理，记录受影响的作品与时间，再重看流量。</p>':''}</fieldset></section></div></div>`
}
function opFill(form,i){
 form.elements.title.value=filmName(i)
 for(const [k,,,m] of opMetrics)if(form.elements[k])form.elements[k].value=m===undefined?'':s['scM'+i+'_'+windowId+'_'+m]??''
}
async function readOpsFile(input){
 const file=input.files[0];input.value=''
 if(!file)return
 try{if(file.size>2000000)throw Error();opAdd(new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer()))}catch{alert('请选择 2 MB 以内的 UTF-8 CSV 文件。')}
}
function platformGuide(wide){
 const items=wide?[['推荐说明','https://www.bilibili.com/blackboard/activity-gPIvOmhxbh.html'],['创作声明公告','https://www.bilibili.com/opus/1208869908996161576'],['创作中心','https://member.bilibili.com/']]:[['推荐说明','https://trust.douyin.com/article/15381?channel=transparency&enter_from=channel_page'],['AI 标识','https://trust.douyin.com/article/7151778480801102'],['原创规范','https://trust.douyin.com/article/15179?channel=trust&enter_from=copy_link'],['创作者中心','https://creator.douyin.com/']]
 return `<details class="platformGuide"><summary>${wide?'B 站':'抖音'}发布前核对 · 原创、出处与 AI 标识</summary>
 <p>${wide?'封面和标题说清同一个问题，片中演示对照实验，简介给出研究出处。含 AI 生成内容时，在投稿的创作声明里如实选择相应标签。':'第一句话先给生活冲突，口播和画面要兑现标题。使用 AI 生成内容时，发布前按页面提示主动添加 AI 标识。'}</p>
 <p>核对原始研究的对象和局限。个人感受不能诊断他人。示例用虚构情境，检查画面、配乐和声音的授权。拍法属于创作建议，具体声明以投稿页为准。</p>
 <div class="row">${items.map(([title,url])=>`<a target="_blank" rel="noopener noreferrer" href="${url}">${title} ↗</a>`).join('')}</div></details>`
}
function opBenchmark(rows){
 // 只拿严格更早发布的同窗口记录作对照，同一时刻的作品不互为基线。
 let first=0
 return rows.map((v,i)=>{
  if(i&&v.date!==rows[i-1].date)first=i
   let start=Math.max(0,first-10)
   if(start&&rows[start-1].date===rows[start].date)while(start<first&&rows[start-1].date===rows[start].date)start++
   const previous=rows.slice(start,first)
  const median=previous.length>=5?medianRate(previous.map(r=>r.views)):null
  const mad=median===null?null:medianRate(previous.map(r=>Math.abs(r.views-median)))
  const ratio=median>0?v.views/median:null
  return {...v,previous,median,mad,ratio,high:ratio!==null&&ratio>=2&&v.views>=median+2*mad}
 })
}
function opDetail(row){
 const metrics=network?['ctr','avgSec','finish','coins','favorites','danmaku','comments','likes','shares','follows','rec']:['hold','finish','avgSec','shares','favorites','comments','follows','likes','rec']
 const tips={ctr:'标题和封面各负责传递哪一条信息？下一次只换封面。',hold:'复看前五秒，试试先展示那条消息或那个动作。',finish:'检查解释是否太长，试一版提前展示结果的剪辑。',avgSec:'片长相近时，再比平均观看秒数和第一处流失。',shares:'找一句观众愿意发给朋友的话，改用另一个生活场景复测。',favorites:'把验证步骤做成一帧能看懂的对照图。',coins:'回看哪段提供了新证据，下一条试着把它放到前面。',danmaku:'给观众一个做选择的停顿，再揭示结果。',comments:'结尾留一个能用亲身经历回答的问题。',follows:'片尾交代下一集会验证什么。',likes:'核对情绪转折是否落在一个具体场景上。',rec:'核对创作者后台的流量来源和投放状态。'}
 const data=metrics.flatMap(key=>{
  const [,label,type]=opMetrics.find(([k])=>k===key)
  const read=r=>{
   const v=r[key]
   if(!r.views||!Number.isFinite(v)||v<0)return null
   if(type==='%')return validRate(v)?v:null
   return type==='count'?Number.isSafeInteger(v)?1000*v/r.views:null:v
  }
  const value=read(row),base=row.previous.map(read).filter(Number.isFinite)
  if(value===null)return []
  const mid=base.length>=5?medianRate(base):null
  return [{key,name:(type==='count'?'千播':'')+label,unit:type==='%'?'%':type==='sec'?' 秒':'',value,mid,count:base.length}]
 })
 const focus=data.find(v=>v.mid!==null&&v.value<v.mid)||data.find(v=>v.mid!==null)
 const fmt=(n,unit='')=>n===null?'—':Number(n.toFixed(2)).toLocaleString('zh-CN')+unit
 return `<div class="perfDetails"><small>${esc(row.date)}　${row.lengthSec?'片长 '+fmt(row.lengthSec,' 秒')+'　':''}${row.previous.length} 条较早作品 · 播放中位数 ${fmt(row.median)} · 中位绝对偏差 ${fmt(row.mad)}</small>
 ${data.length?`<div class="perfValues"><b>指标</b><b>本条</b><b>此前中位数</b>${data.map(v=>`<span>${v.name}</span><b>${fmt(v.value,v.unit)}</b><span>${fmt(v.mid,v.unit)} · ${v.count} 条</span>`).join('')}</div><small>千播指标按次数 ÷ 播放量 × 1000 计算，空值不补零，每项至少 5 份基线记录。</small>`:`<p>${row.views?'目前只有播放量，可在体检里补充留存或互动。':'本片为 0 播放，跳过全部比率与观看指标。'}</p>`}
 <p>${focus?'下次试一项 · '+tips[focus.key]:'先记录这条视频想验证的一个变化，再补同窗口数据。'}</p>
 <button onclick="followTopic(${row.index})">用这个题想下一条 →</button></div>`
}
function followTopic(index){
 const row=opRecords()[index]
 if(!row)return
 poolFind='';poolFilter='';poolArchive=false
 go(21)
 const form=app.querySelector('.poolAdd')
 form.elements.format.value=network?'bili':'dy'
 form.elements.idea.value=row.title.slice(0,120)
 form.elements.idea.select()
}
function performancePage(){
 showSample=false
 const all=opList(),ranges=['全部片长','≤ 30 秒','>30–60 秒','>1–3 分钟','超过 3 分钟']
 const bounds=[0,30,60,180,Infinity]
 const rows=opBenchmark(all.filter(v=>!opDuration||v.lengthSec>bounds[opDuration-1]&&v.lengthSec<=bounds[opDuration]))
 const recent=rows.slice(-30),comparable=recent.filter(v=>v.ratio!==null),hits=comparable.filter(v=>v.high)
 const ranked=recent.slice().sort((a,b)=>Number(b.high)-Number(a.high)||b.views-a.views||b.date.localeCompare(a.date))
 const peak=Math.max(1,...recent.map(v=>v.views)),center=medianRate(recent.map(v=>v.views))
 const counts=opRecords().filter(v=>v.platform===network)
 app.innerHTML=opStyle+`<section class="ops perfDesk hotDesk">
 <div class="title hotHeading"><h1>作品表现</h1><div class="row">${networks.map((n,i)=>`<button class="${network===i?'primary':''}" onclick="network=${i};opDuration=0;performancePage()">${n}</button>`).join('')}<button class="plain" onclick="go(18)">账号体检 →</button></div></div>
 <div class="perfFilters"><div class="row">${[2,0,1,3].map(i=>`<button class="${i===windowId?'primary':''}" onclick="windowId=${i};performancePage()">${filmTimes[i]} · ${counts.filter(r=>r.period===i).length}</button>`).join('')}</div>
 <select aria-label="按视频时长筛选" onchange="opDuration=this.selectedIndex;performancePage()">${ranges.map((v,i)=>`<option ${i===opDuration?'selected':''}>${v}</option>`).join('')}</select></div>
 <section class="banner ${recent.length>1?'perfHeader':''}"><div><small>${networks[network]}　/　发布后 ${filmTimes[windowId]}　/　个人后台数据</small>
 ${recent.length?`<div class="perfTotals"><div><strong>${center.toLocaleString('zh-CN')}</strong><span>播放中位数</span></div><div><strong>${comparable.length?hits.length:'—'}</strong><span>相对高表现</span></div><div><strong>${comparable.length} / ${recent.length}</strong><span>可比较 / 近期作品</span></div></div>
 <p>${hits.length?'先看超出自己基线的作品，再选一项拍法复测。':comparable.length?'近期没有同时达到两项高表现条件的作品。':recent.length<6?'还差 '+(6-recent.length)+' 条才可能比较第一条作品。':'此前可比作品不足或播放中位数为零，暂不判断。'}</p>`:`<h2>${all.length?'这个片长暂时没有数据':'先导入一条真实作品'}</h2><p>${all.length?'没有填写视频秒数的作品仅在「全部片长」里出现。':'从创作者后台记录同一账号的累计数据。先填平台、发布时间、标题、观察小时和播放量。'}</p>`}
 <div class="row"><button class="primary" onclick="document.getElementById('csvImport').click()">导入 CSV</button><input hidden type="file" id="csvImport" accept=".csv" onchange="readOpsFile(this)"><button onclick="opTemplate()">下载模板 ↓</button><button onclick="go(18);const d=document.getElementById('opForm');d.open=true;d.scrollIntoView()">逐条填写</button><a href="${network?'https://member.bilibili.com/':'https://creator.douyin.com/'}" target="_blank" rel="noopener noreferrer">去创作中心 ↗</a></div>
 <small>${network?'建议补封面点击率、平均观看秒数、收藏、投币和弹幕。':'建议补 5 秒留存、完播、平均观看秒数、分享和收藏。'}未知留空，百分数按 0–100 填写。</small></div>
 ${recent.length>1?`<section class="perfTrend"><div class="title"><b>播放走势</b><small>按发布时间 · 峰值 ${Math.max(...recent.map(v=>v.views)).toLocaleString('zh-CN')}</small></div>
 <div class="bars">${recent.map(v=>`<button aria-label="${esc(v.date).replaceAll('"','&quot;')}，${v.views} 播放" onfocus="this.onmouseenter()" onmouseenter="document.getElementById('perfPoint').textContent=this.getAttribute('aria-label')" onclick="const el=document.getElementById('opRow${v.index}');el.open=true;el.scrollIntoView({block:'center'})"><i class="${v.high?'recent':''}" style="--level:${v.views/peak*100}%"></i></button>`).join('')}</div>
 <output id="perfPoint">${esc(recent.at(-1).date)}，${recent.at(-1).views} 播放</output><small>从早到晚，绿色为相对高表现。点柱子看明细。</small></section>`:''}</section>
 ${recent.length?`<section class="card"><div class="title"><h2>哪条值得再拍？</h2><small>近期 ${recent.length} 条 · 点开看差别</small></div>
 ${ranked.map(r=>`<details class="perfRow" id="opRow${r.index}"><summary><span class="perfName"><small>${esc(r.date.slice(5,10))}　${r.high?'相对高表现':r.ratio===null?'暂无基线':'基线对照'}</small>${esc(r.title)}<i style="width:${r.views/peak*100}%;background:${r.high?'#477569':'#a7b6b4'}"></i></span><b>${r.views.toLocaleString('zh-CN')} 播放<small>${r.ratio===null?'—':r.ratio.toFixed(2)+' 倍'}　▾</small></b></summary>${opDetail(r)}</details>`).join('')}</section>`:''}
 <div id="pitchCalibration"></div>
 <details><summary>高表现怎么判断？</summary><p>仅使用你填写的单个账号记录，按平台、观察时长、所选片长分开。取最近 30 条展示，每条对照发布时间严格更早的最近 5–10 条。播放量达到此前中位数的 2 倍，同时至少高出 2 个中位绝对偏差，标记为相对高表现。播放中位数为零时不判定。</p>
 <p>这是你的历史对照规则。平台没有在这里提供爆款门槛。请另查投放、热点、题材和发布时间差异。空值与零播放分开处理。每个平台只录一个账号，使用北京时间，重复导入相同标题、平台、发布时间和观察窗口只更新非空值。</p></details>
 ${platformGuide(!!network)}
 </section>`
 mountCalibration(rows,network,windowId)
}
let todayRows=[],todayChoice='',todayReport=''
const topicInterests={
 '情绪日常':/情绪|日常|内心|焦虑|内耗|心事|心情|反刍/,
 '社交关系':/社交|关系|沟通|人际|恋爱|朋友|对话|消息/,
 '职场博弈':/职场|打工|上班|工作|实习|同事|面试/,
 '消费决策':/消费|选择|穿搭|购物|省钱|纠结|买单/,
 '学习成长':/成长|学习|学生|学校|校园|考试|目标/,
 '数字生活':/数字|手机|网络|科技|游戏|短视频|人工智能|\bAI\b/i,
 '认知偏差':/认知|线索|脑补|判断|证据|误解|偏差/
}
function dailyProfile(){
 const a=opsRead(),emblem=avatarType(a),groups=Object.keys(topicInterests)
 const selected=groups.filter(g=>Array.isArray(a.focusGroups)&&a.focusGroups.includes(g))
 const positioning=[cast.some(c=>c.bio===a.bio)?'':a.bio,studioMode==='guest'&&a.brand?.startsWith?.('示例栏目')?'':a.brand].filter(Boolean).join(' ')
 const matches=groups.filter(g=>topicInterests[g].test(positioning))
 const defaults={cat:['情绪日常','社交关系','消费决策','数字生活'],goose:['职场博弈','情绪日常'],rabbit:['认知偏差','社交关系']}
 return {emblem,format:a.focusFormat==='bili'?'bili':'dy',chosen:!!selected.length,groups:selected.length?selected:matches.length?matches:defaults[emblem]||groups}
}
function chooseDaily(changes){
 if(!opsWrite(changes)){
  document.getElementById('briefNotice').textContent='偏好未保存，请检查浏览器存储。'
  todayHot();return
 }
 todayChoice=''
 todayHot()
}
function dailyTopics(profile){
 const seen=new Set(),played=new Set(),now=Date.now()
 const key=t=>hotKey(t).replace(/[\s\p{P}]+/gu,'')
 const records=opRecords()
 for(const v of records)seen.add(key(v.title))
 const projects=filmList().concat(Array.from({length:12},(_,i)=>i).filter(hasFilmWork))
 for(const i of projects){
  seen.add(key(filmName(i)))
  try{
   const snap=JSON.parse(s['scProd'+i+'_topic'])
   if(snap?.title)seen.add(key(snap.title))
   if(snap?.format===profile.format&&feedTime(snap.time)&&now-snap.time<7*86400000)played.add(snap.principle||snap.study)
  }catch{}
 }
 const all=topicCandidates().filter(h=>h.refs[0].k!=='local')
 for(const v of tuned.values())seen.add(key(v.title))
 const candidates=[]
 for(const h of all){
  if(h.relevance<18||h.needsCheck||h.pool||seen.has(key(h.title))||seen.has(key(h.refs[0].title)))continue
  h.format=profile.format
  h.scores={dy:topicGrade(h,now,'dy'),bili:topicGrade(h,now,'bili')}
  h.grade=h.scores[h.format]
  h.preferred=profile.groups.includes(h.group)
  h.recent=played.has(h.principle)
  const r=h.refs[0]
  h.freshness=r.cached||r.provider==='60s'?0:h.grade.valid?3:r.provider==='archive'?2:1
  h.delta=h.grade.valid?rankChanges(r).delta:null
  candidates.push(h)
 }
 candidates.sort((a,b)=>Number(b.preferred)-Number(a.preferred)||Number(a.recent)-Number(b.recent)||b.freshness-a.freshness||b.grade.total-a.grade.total||Number(b.delta>0)-Number(a.delta>0)||(a.grade.valid?a.refs[0].rank:Infinity)-(b.grade.valid?b.refs[0].rank:Infinity)||b.refs[0].time-a.refs[0].time||a.title.localeCompare(b.title,'zh-CN'))
 const result=[]
 for(const h of candidates){
  if(result.some(v=>v.principle===h.principle||key(v.title)===key(h.title)||key(v.refs[0].title)===key(h.refs[0].title)))continue
  result.push(h)
  if(result.length===3)break
 }
 return {result,total:all.length}
}
function dailyCue(h,emblem){
 if(/黑猫|白猫/.test(h.scene))return castLine(h.scene,emblem)
 const intro={cat:'黑猫先做选择，白猫演出犹豫。',goose:'打工鹅先嘴硬一回。',rabbit:'先让兔子挑出一条线索。'}
 return (intro[emblem]||'')+h.scene
}
function todayHot(){
 const el=document.getElementById('todayTopics')
 if(!el)return
 const profile=dailyProfile(),short=profile.format==='dy'
 const reload=document.getElementById('dailyReload')
 reload.disabled=hotBusy
 reload.textContent=hotBusy?'刷新中…':'刷新榜单'
 document.getElementById('briefDate').textContent=new Date().toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long',timeZone:'Asia/Shanghai'})
 document.querySelectorAll('#dailyFormat button').forEach(b=>b.setAttribute('aria-pressed',String(b.value===profile.format)))
 const {result,total}=dailyTopics(profile)
 todayRows=result
 const index=Math.max(0,result.findIndex(v=>v.id===todayChoice)),h=result[index]
 const feedsNow=Object.keys(mirrors).map(k=>feedData[k]).filter(f=>f&&feedTime(f.time)&&Date.now()-f.time<86400000)
 const count=feedsNow.reduce((a,v)=>a+v.items.length,0),earlier=earlierTopics().length
 const stats=count+' 条公开标题 · 补读 '+earlier+' 条日内记录 · '+total+' 条候选 · '+result.length+' 条入选'
 const summary=document.getElementById('dailyCount')
 summary.textContent=hotBusy?'正在核对公开来源…':stats+(hotErrors.length?' · 部分未更新':'')
 const sources=document.getElementById('dailySources'),info=feedSummary()
 if(sources.dataset.report!==info){sources.innerHTML=info;sources.dataset.report=info}
 const archive=document.getElementById('dayArchiveLink')
 archive.hidden=dayArchive?.day!==boardDay()
 if(!archive.hidden){
  archive.href=boardCDN+dayArchive.day+'/summary.json'
  archive.textContent='查看日内汇总 · '+hotWhen(dayArchive.time)+' ↗'
 }
 document.getElementById('focusSummary').textContent=(profile.chosen?'自选方向':'按账号定位')+' · '+profile.groups.join('、')
 document.querySelectorAll('#dailyGroups input').forEach(input=>input.checked=profile.groups.includes(input.value))
 const exportBtn=document.getElementById('briefExport')
 exportBtn.disabled=!h||hotBusy
 const other=document.getElementById('dayOptions')
 const avatar=studioAvatar(opsRead().tone,profile.emblem)
 if(!h){
  todayReport='';todayChoice=''
  const blank=hotBusy?'正在筛选今天的选题…':!count&&!earlier?'暂时读不到公开榜单':'暂时没有适合的新题'
  const tip=hotBusy?'正在核对来源时间、账号方向和已拍作品。':!count&&!earlier?'联网后可以重新刷新，也可以从一条公开标题开始。':'已排除弱关联和重复题。可以查看全部线索，或从选题池继续。'
  el.innerHTML=`<section class="focusFilm"><div><h2>${blank}</h2><p>${tip}</p><div class="row"><button class="primary" onclick="openTodayHot()">发现热点</button><button onclick="go(21)">打开选题池</button></div></div><img class="todayCat" src="${avatar}" alt=""></section>`
  other.innerHTML='<p class="noHot">'+(hotBusy?'等待公开榜单返回。':'没有更多符合条件的备选。')+'</p>'
  return
 }
 const label=j=>j?'备选 '+j:'今日首选'
 const movement=v=>Number.isInteger(v.delta)?v.delta===0?' · 持平':' · '+(v.delta>0?'上升 ':'下降 ')+Math.abs(v.delta)+' 位':''
 const stamp=v=>{
  const r=v.refs[0]
  return refLabel(r)+movement(v)+' · '+(r.provider==='60s'?'读取于 ':r.provider==='summary'?'最近见于 ':'')+hotWhen(r.time)
 }
 const reason=v=>[v.preferred?'符合关注方向':'延伸方向','原题含「'+v.match+'」',studyFor(v)?'有研究可核对':'需补研究出处',v.recent?'近 7 天做过同原理':''].filter(Boolean).join(' · ')
 const scores=v=>`<span class="pairScore"><span class="${short?'chosen':''}">抖音 <b>${v.scores.dy.total}</b></span><span class="${short?'':'chosen'}">B 站 <b>${v.scores.bili.total}</b></span></span>`
 const r=h.refs[0],study=studyFor(h),name=short?'抖音':'B 站'
 const link=r.link?'<a href="'+esc(r.link).replaceAll('"','&quot;')+'" target="_blank" rel="noopener noreferrer">'+esc(r.title)+' ↗</a>':esc(r.title)
 const markup=`<section class="focusFilm">
 <div><div class="briefLead"><strong>${label(index)}</strong><span>${h.group}　/　${esc(h.principle)}</span></div>
 <h2>${esc(h.title)}</h2>
 <p>${esc(dailyCue(h,profile.emblem))}</p>
 <div class="daySource">${esc(stamp(h))}　${link}</div>
 <div class="row"><button class="primary" onclick="openTodayHot(${index})">看${name}试拍稿 →</button><button onclick="saveDaily(${index})">＋ 加入选题池</button><span class="briefGrades">试拍分 ${scores(h)}</span></div></div>
 <img class="todayCat" src="${avatar}" alt="">
 <details id="dayWhy" ontoggle="if(this.open)dailyEvidence()"><summary>为什么选它<span>${esc(reason(h))}</span></summary>
 <div class="cue"><b>拍法</b><span>${esc(h.action)}</span><b>注意</b><span>${esc(h.limit)}</span>
 <b>查证</b><span>${study?'<a target="_blank" rel="noopener noreferrer" href="'+study.url+'">'+esc(study.name)+' ↗</a>　'+esc(study.boundary):'目前为创作假设，先找原始研究，避免直接下结论。'}</span>
 <b>试拍分</b><span>${gradeIntro(h)}。分数检查稿件，不预测流量。</span><b>实测</b><span id="dayEvidence"></span></div></details>
 </section>`
 const alts=result.map((v,j)=>j===index?'':`<button class="topicLine" onclick="previewDaily(${j})"><span class="topicInfo"><small>${label(j)}　/　${esc(v.principle)}</small><b>${esc(v.title)}</b><small>${esc(stamp(v))}</small></span>${scores(v)}</button>`).join('')
 const report=[boardDay()+' 选题简报',stats,'优先平台 · '+name+'　关注方向 · '+profile.groups.join('、'),'试拍分检查原题关联、稿件准备和平台表达。热度不计入分数。',...result.map((v,j)=>{
  const source=studyFor(v)
  return ['## '+label(j)+'　'+v.title,stamp(v),v.refs[0].title+' '+v.refs[0].link,reason(v),'抖音 '+v.scores.dy.total+' / B 站 '+v.scores.bili.total,gradeIntro(v),'拍法 · '+dailyCue(v,profile.emblem),'验证 · '+v.action,'注意 · '+v.limit,source?source.name+' '+source.url+'\n'+source.boundary:'待查证，先核对原始研究。'].join('\n')
 }),'发布后按同平台、同观察时长录入播放和互动数据，再到作品表现核对建单分。'].join('\n\n')
 const unchanged=todayReport===report&&el.dataset.choice===h.id
 todayReport=report
 if(!unchanged){
  const expanded=document.getElementById('dayWhy')?.open
  el.innerHTML=markup;el.dataset.choice=h.id
  if(expanded)document.getElementById('dayWhy').open=true
  other.innerHTML=alts||'<p class="noHot">今天先看这一条，更多线索在发现热点里。</p>'
 }
}
function previewDaily(j){
 if(!todayRows[j])return
 todayChoice=todayRows[j].id
 todayHot()
 const el=document.getElementById('todayTopics')
 el.querySelector('.primary')?.focus({preventScroll:true})
 if(el.getBoundingClientRect().top<0)el.scrollIntoView({block:'start'})
}
function saveDaily(j){
 const h=todayRows[j]
 if(!h||!keepPitch(h))return alert('未能保存，请检查本地空间。')
 const note=document.getElementById('briefNotice')
 note.innerHTML='已加入「'+esc(h.title)+'」 <button class="plain" onclick="go(21)">去选题池 →</button>'
 document.getElementById('dayPoolCount').textContent=pitchRecords().length+' 份'
 todayChoice='';todayHot()
 note.querySelector('button').focus({preventScroll:true})
}
function openTodayHot(j,drafts=false){
 const chosen=todayRows[j]
 hotRows=chosen?[chosen]:[]
 if(chosen)hotTarget=chosen.format
 else if(tab===19)hotTarget=dailyProfile().format
 hotPick=0;hotSearch='';hotSource='';hotGroup='';savedOnly=drafts;hotOrder='priority'
 go(7)
 if(chosen&&hotRows[hotPick]?.id===chosen.id){
  const plan=document.getElementById('planPreview')
  if(plan)plan.open=true
  document.querySelector('.hotList [aria-pressed=true]')?.scrollIntoView({block:'nearest'})
  if(innerWidth<=760)document.getElementById('pitch')?.scrollIntoView({block:'start'})
 }
}
function todayPage(){
 const i=filmId(),n=filmStage(),a=opsRead()
 const started=hasFilmWork(i)||s.scFilm===i
 const recent=filmList().filter(v=>!started||v!==i).slice(0,2)
 const snapshots=opRecords().length
 app.innerHTML=`<div class="todayDesk">
 <div class="title briefBar"><h1>今日创作 <small id="briefDate"></small></h1><div class="row">
 <div id="dailyFormat" aria-label="优先发布平台" role="group"><button value="dy" onclick="chooseDaily({focusFormat:this.value})">抖音</button><button value="bili" onclick="chooseDaily({focusFormat:this.value})">B 站</button></div>
 <button class="plain" onclick="refreshHot()" id="dailyReload">刷新榜单</button></div></div>
 <div id="briefNotice" role="status"></div><div id="todayTopics" aria-live="polite"></div>
 <div class="dayGrid"><section class="daySection"><div class="title"><h2>换个题看看</h2><button class="plain" onclick="openTodayHot()">全部热点 →</button></div>
 <div id="dayOptions"></div>
 <div class="title briefData"><small id="dailyCount"></small><button class="plain" id="briefExport" onclick="download(boardDay()+' 选题简报.txt',todayReport)">导出简报 ↓</button></div>
 <details id="briefSettings"><summary>推荐依据与偏好</summary>
 <p id="focusSummary"></p><fieldset id="dailyGroups"><legend>优先推荐的方向</legend>
 ${Object.keys(topicInterests).map(g=>'<label><input type="checkbox" value="'+g+'" onchange="chooseDaily({focusGroups:Array.from(document.querySelectorAll(\'#dailyGroups input:checked\'),v=>v.value)})">'+g+'</label>').join('')}</fieldset>
 <button class="plain" onclick="chooseDaily({focusGroups:[]})">恢复账号默认</button>
 <p>默认从栏目定位、简介和角色匹配方向。排除已入池、制片单或作品记录里的同名题，以及只有宽泛词的联想。相同问题或原理只留一个。</p>
 <p>先看关注方向，近期做过的原理靠后。再看有效榜位、归档和日内记录，按所选平台试拍分、榜位变化和时间排序。试拍分只评稿件，不能预测播放量。</p>
 <div id="dailySources" class="hotFeeds"></div><a id="dayArchiveLink" target="_blank" rel="noopener noreferrer" hidden></a>
 <p>停留在今日创作或发现热点的前台页面时，约每 15 分钟尝试刷新。关闭后停止个人分析，下次打开补读已有公开记录。按北京时间切换日期。日内记录只显示最近出现的时间，归档序号不代表排名。采样时间按本机时区显示。</p>
 </details></section>
 <section class="daySection workRail"><div class="title"><h2>${started?'正在制作':'我的创作'}</h2><button class="plain" onclick="go(6)">创作轴 →</button></div>
 ${started?`<button class="dayLink resumeTake" onclick="go(16)"><span><small>${isShort(i)?'抖音':'B 站'} · 第 ${n+1} 步 / 共 9 步</small><b>${esc(filmName(i))}</b></span><strong>继续${stagesFilm[n]} →</strong></button>
 <details><summary>切换制作步骤</summary><div class="daySteps">${stagesFilm.map((v,k)=>`<button aria-pressed="${k===n}" onclick="fset('step',${k});go(16)">${fget('pass'+k)?'✓ ':''}${v}</button>`).join('')}</div></details>`:''}
 <button class="dayLink" onclick="go(21)"><span>我的选题池</span><small><span id="dayPoolCount">${pitchRecords().length} 份</span>　→</small></button>
 <button class="dayLink" onclick="go(9)"><span>发布排期</span><small>查看日历　→</small></button>
 <button class="dayLink" onclick="network=dailyProfile().format==='bili'?1:0;opDuration=0;go(22)"><span>作品表现</span><small>${snapshots?'查看实测':'导入首条实测'}　→</small></button>
 <button class="dayLink" onclick="network=dailyProfile().format==='bili'?1:0;showSample=false;go(18)"><span>账号体检</span><small>${snapshots?'已录入 '+snapshots+' 条快照':'待导入'}　→</small></button>
 ${started?'<button class="dayLink" onclick="fset(\'step\',8);go(16)"><span>本片复盘</span><small>填写实际数据　→</small></button>':'<button class="dayLink" onclick="startPilot(false)"><span>试拍「老板只发了在吗」</span><small>24 秒示例　→</small></button>'}
 ${recent.map(v=>`<button class="dayLink" onclick="filmSelect(${v})"><span><small>${isShort(v)?'抖音':'B 站'} · ${stagesFilm[s['scProd'+v+'_step']]||'选题'}</small>${esc(filmName(v))}</span>→</button>`).join('')}
 ${a.experiment?'<div class="dayTip"><small>本周试一试</small><p>'+esc(a.experiment)+'</p></div>':''}</section></div></div>`
 if(!hotBusy&&Date.now()>=nextAuto)return refreshHot()
 todayHot()
}
const catSlogan=document.querySelector('#entry .dialogue').textContent
const cast=[
 {emblem:'cat',nickname:'猫有心事',bio:catSlogan+'两只猫演一颗心，用心理学拆解日常内心戏。'},
 {emblem:'goose',nickname:'鹅不慌',bio:'一只嘴硬的打工鹅。替你把内心戏演完，再用心理学拆穿它。'},
 {emblem:'rabbit',nickname:'胡思兔想',bio:'一只爱用放大镜看消息的兔子。用心理学查一查，哪些是线索，哪些是脑补。'}
]
const {nickname:studioName,bio:studioBio}=cast[0]
const avatarColors=['#223F42','#363e56','#583d49','#643f32'],classicColors=['#f6e7cf','#d4e3da','#dcdcef','#f4d9d6']
function avatarType(profile){
 if(profile.emblem==='classic'||profile.emblem==='cinema'||cast.some(c=>c.emblem===profile.emblem))return profile.emblem
 return profile.nickname?'classic':'cat'
}
function studioAvatar(tone,emblem){
 if(cast.some(c=>c.emblem===emblem))return 'mascot-'+emblem+'.webp'
 const classic=emblem==='classic'
 const source=document.querySelector(classic?'#identityArt':'#cinemaArt').innerHTML.trim()
 const colors=classic?classicColors:avatarColors
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(source.replace(colors[0],colors[tone]||colors[0]))
}
let studioRole='cat'
function castLine(text,role=studioRole){
 if(role==='cat')return text
 const actor=role==='goose'?'打工鹅':role==='rabbit'?'小兔':'主角'
 const inner=role==='rabbit'?'推理中的小兔':'心里的自己'
 return text.replace('黑猫面对镜头，白猫从头顶探出',actor+'看向镜头，内心话用字幕浮现')
  .replace('头顶的白猫',inner).replaceAll('黑猫',actor).replaceAll('白猫',inner)
  .replace(/猫(?=倒好|问我|翻了翻|掏出了|把相册)/g,actor)
}
function refreshIdentity(){
 const profile=opsRead()
 studioRole=avatarType(profile)
 document.querySelector('#identityTitle').textContent=profile.nickname||studioName
 document.querySelector('#identityIcon').src=studioAvatar(profile.tone,avatarType(profile))
 document.title=(profile.nickname||studioName)+' · 心理科普创作台'
}
function mountIdentity(){
 const profile=opsRead(),form=app.querySelector('#identityForm'),preview=form.querySelector('.portrait img')
 const {nickname,bio,tone:tones,emblem}=form.elements
 const note=form.querySelector('output'),choices=form.querySelectorAll('.cast button')
 function render(){
  const classic=emblem.value==='classic'
  form.querySelector('fieldset').hidden=!classic&&emblem.value!=='cinema'
  choices.forEach((button,i)=>button.setAttribute('aria-pressed',String(cast[i].emblem===emblem.value&&cast[i].nickname===nickname.value.trim()&&cast[i].bio===bio.value.trim())))
  Array.from(tones).forEach((el,i)=>{
   el.style.background=(classic?classicColors:avatarColors)[i]
   el.setAttribute('aria-label',(classic?['杏仁','鼠尾草','雾紫','浅桃']:['深松绿','靛蓝','梅紫','陶棕'])[i])
  })
  preview.src=studioAvatar(+tones.value,emblem.value)
  form.querySelector('#getAvatar').textContent=preview.src.startsWith('file:')?'打开头像原图':'下载头像 PNG'
  form.querySelector('h2').textContent=nickname.value.trim()||studioName
  form.querySelector('p').textContent=bio.value.trim()||studioBio
  note.textContent=''
 }
 function loadProfile(p){
  nickname.value=p.nickname||studioName
  bio.value=p.bio||studioBio
  tones.value=String(avatarColors[p.tone]?p.tone:0)
  emblem.value=avatarType(p)
  render()
 }
 loadProfile(profile)
 choices.forEach((button,i)=>button.onclick=()=>{loadProfile(cast[i]);note.textContent='预览中，保存后生效'})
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
  try{
   const link=document.createElement('a')
   if(preview.src.startsWith('file:')){
    link.href=preview.src;link.target='_blank';link.rel='noopener';link.click()
    note.textContent='原图已在新标签打开，右键或长按另存为 WebP'
    return
   }
   await preview.decode()
   const canvas=document.createElement('canvas')
   canvas.width=canvas.height=1024
   canvas.getContext('2d').drawImage(preview,0,0,1024,1024)
   link.download='账号头像.png';link.href=canvas.toDataURL();link.click()
  }catch{note.textContent='头像未能导出，请联网后刷新页面重试'}
 }
 form.querySelector('#copyProfile').onclick=async()=>{
  try{
   await navigator.clipboard.writeText(form.querySelector('h2').textContent+'\n'+form.querySelector('p').textContent)
   note.textContent='昵称和简介已复制'
  }catch{bio.focus();bio.select();note.textContent='请手动复制选中的简介'}
 }
}
const messageSource='https://www.sciencedirect.com/science/article/abs/pii/S0747563215301084'
const toneSource='https://www.sciencedirect.com/science/article/pii/S2451958825001046'
document.querySelector('#studioFavicon').href=studioAvatar(0,'cat')
document.querySelector('#entry .innerVoice').onclick=function(){
 const show=this.getAttribute('aria-pressed')!=='true'
 this.setAttribute('aria-pressed',String(show))
 this.querySelector('span').textContent=show?'完了！纸箱放哪儿了？':'老板发来「在吗？」'
 this.querySelector('b').textContent=show?'收起心声':'偷听心声 →'
}
function pilotId(wide){
 return filmList().find(i=>s['scProd'+i+'_pilot']==='catMessage1'&&isShort(i)===!wide)
}
function pilotLabel(wide){
 return pilotId(wide)===undefined?'建草稿':'继续'
}
function startPilot(wide){
 const existing=pilotId(wide)
 if(existing!==undefined)return filmSelect(existing)
 const i=nextFilmId()
 if(i===null)return alert('草稿编号已用完，请先导出备份。')
 const key='scProd'+i+'_'
 const scenes=[
  [3,"老板只发了两个字。你觉得他要干吗？","老板的气泡弹出「在吗？」。停两秒，让观众猜下一句。"],
  [3,"黑猫回「在的」。白猫连工位都收拾好了。","对照黑猫的回复和白猫的纸箱。白猫心声「完了，要被开了！」"],
  [3,"等一下。他下一句是……","停在「对方正在输入」，打字点逐个亮起。"],
  [3,"奶茶，你要几分糖？","弹出老板的第二条消息。纸箱换成奶茶。停一拍。"],
  [4,"「在吗」是原话。「要被开了」是谁写的？","两栏并排呈现老板的原话和白猫的猜测。"]
 ]
 if(wide)scenes.push(
  [5,"可要是老板刚退回了你的方案呢？","只补一条上文「这个方案要再改一次」。重复相同的「在吗？」。"],
  [5,"换个上文。十分钟前，大家刚在群里拼奶茶。","对照展示上文「大家要喝什么？」和同一条消息。"],
  [5,"同样两个字，为什么这次能猜出别的答案？","两版消息并列，只标出上下文的变化，给三秒思考。"],
  [5,"根据上下文调整判断，很合理。我们关心的是另一件事。","框出真实上文，撤掉白猫所添加的猜测。"],
  [6,"线索不够时，反复把模糊消息读成威胁，叫负性解释偏差。","显示研究标题缩写 RU mad @ me?，注明模糊短信情境研究。"],
  [5,"研究也发现，日常交流里，人们常能读懂彼此的语气。","显示 I get u 研究。区分语气判断和猜测具体意图。"],
  [5,"猜错一次，给不了你任何诊断。试着把这句话分两栏。","左栏放原话，右栏放自己的解读。研究出处列在简介里。"],
  [5,"一栏写他真的说了什么。一栏写我自己加了什么。","两栏填入「在吗？」和「我要被开了」。出现回复「在的，什么事呀？」。"],
  [3,"所以奶茶呢？三分糖，十分慌。","收尾定格奶茶单，白猫说出冷笑话。"]
 )
 else scenes.push(
  [4,"信息不全时，总往坏处猜，叫负性解释偏差。","高亮「总」，说明这是反复出现的倾向，一次猜错不能给人贴标签。"],
  [4,"白猫，你的奶茶呢？三分糖，十分慌。","奶茶单上打出三分糖、十分慌。最后一帧收回老板的第一句。"]
 )
 let clock=0
 const rows=scenes.map(([dur,voice,visual])=>({dur,voice,visual,method:'程序动画',audio:'',motion:'',asset:'',ok:false}))
 const script=rows.map(r=>clock+'–'+(clock+=r.dur)+' 秒 '+r.voice).join('\n')
 s[key+'pilot']='catMessage1'
 s[key+'wide']=wide
 s['scTitle'+i]=wide?'老板只发了「在吗」，我怎么连工位都收拾好了？｜猫有心事 01':'老板只发了「在吗」，我连工位都收拾好了'
 s['scAlt'+i]='看到老板的「在吗」，你脑子里蹦出的第一句话是什么？'
 s['scAngle'+i]='黑猫回消息，白猫演内心戏。先让观众猜下一句，揭晓后把原话和猜测分开。'+(wide?'对比两条不同的上文，解释上下文怎样改变判断。':'')
 s['scSource'+i]='模糊短信的解释偏差研究，情境任务使用大学生样本。RU mad @ me? '+messageSource+(wide?'\n日常短信和邮件中，接收者往往能读懂情绪倾向。研究没有测猜下一句话的准确率。I get u '+toneSource:'')
 s[key+'limit']='老板与奶茶是原创虚构情节。一次猜测不能判断心理状态，已有真实负面线索时要考虑上下文。'
 s['scText'+i]=s[key+'basis']=script
 s[key+'shots']=JSON.stringify(rows)
 s[key+'step']=3
 s[key+'style']=(wide?'横屏 16∶9':'竖屏 9∶16')+'，薄荷绿和奶油白。黑猫说出口、白猫演内心。原话用对话框，猜测用手写旁白。'
 s[key+'cover']=wide?'老板的「在吗」，你读出了什么？黑白猫表情对照。':'老板发来「在吗」，我已打包。先不展示奶茶。'
 s['scPost'+i]='你替老板补的下一句话是什么？\n\n'+catSlogan+'\n原创剧情演示，单次选择无法判断一个人的心理状态。\n参考　'+messageSource+(wide?'\n'+toneSource:'')
 s['scTrial'+i]='下一条只改首句，保持时长和画面风格接近。发布后 72 小时，同平台对比'+(wide?'反转前后留存，以及观众举出的其他上下文。':'5 秒留存，记录评论里观众猜出的下一句。')+'样本少时只记观察，不推断因果。'
 filmSelect(i)
}
function costPage(){
 const a=opsRead(),ids=[...filmList(),...Array.from({length:12},(_,i)=>i)]
 app.innerHTML=opStyle+`<div class="ops"><h1>账号与投入</h1><form class="card" id="identityForm">
<div class="portrait"><img alt="圆形头像预览"><div><small>账号预览　/　抖音 · B 站</small><h2></h2><p></p></div></div>
<div class="cast" role="group" aria-label="预览整套昵称、头像和简介">${cast.map(c=>`<button type="button" title="试用整套昵称、头像和简介"><img src="${studioAvatar(0,c.emblem)}" alt="">${c.nickname}</button>`).join('')}</div>
<div class="entry"><label>账号昵称<input name="nickname" maxlength="20" autocomplete="off"></label>
<label>头像图案<select name="emblem">${cast.map(c=>`<option value="${c.emblem}">${c.nickname}</option>`).join('')}<option value="cinema">双人爆米花</option><option value="classic">立体眼镜 · 经典款</option></select></label>
<fieldset><legend>头像底色</legend>${avatarColors.map((c,i)=>`<input type="radio" name="tone" value="${i}">`).join('')}</fieldset></div>
<label>主页简介<textarea name="bio" rows="2" maxlength="80"></textarea></label>
<div class="row"><button class="primary">保存资料</button><button type="button" id="getAvatar">下载头像 PNG</button><button type="button" id="copyProfile">复制昵称和简介</button><button type="button" id="resetIdentity">撤销未保存修改</button><output aria-live="polite"></output></div></form>
<section class="pilot"><div id="pilotGame"><img src="mascot-cat.webp" alt="淡定的黑猫和尖叫的白猫"></div><div>
<small>猫有心事　/　第 01 集</small><h2>老板只发了「在吗」，我连工位都收拾好了</h2>
<p>黑猫秒回「在的」。白猫已经开始打包。你猜，老板下一句会发什么？</p>
<button class="spoiler" type="button" aria-pressed="false">偷看下一条消息 →</button>
<p class="row"><button class="primary" onclick="startPilot(false)">${pilotLabel(false)} · 抖音 24 秒</button><button onclick="startPilot(true)">${pilotLabel(true)} · B 站 60 秒</button></p>
<details><summary>为什么会脑补？这期怎么复盘？</summary>
<p>信息不足时，反复把模糊的消息理解成威胁，叫负性解释偏差。单次猜测说明不了一个人的心理状态。B 站版多做一步，换掉上一条消息，观察你的猜测会不会改变。</p>
<p>${link(['模糊短信研究',messageSource])}　${link(['日常交流中的语气判断',toneSource])}</p>
<p>下一期只调整开场。抖音看 5 秒留存，B 站看揭晓前后的留存。同平台、相近时长，发布 72 小时再比较。样本少时只记录现象。</p></details></div></section>
<section class="banner"><h2>这周，给谁讲什么？</h2>${[['brand','栏目定位 · 观众、问题、独特呈现'],['visual','画面与声音 · 配色、角色、语气'],['experiment','本周实验 · 只改一项，写下评价指标']].map(([k,v])=>`<label>${v}<textarea rows="2" onchange="opsWrite({${k}:this.value})">${esc(a[k])}</textarea></label>`).join('')}</section>
 <section class="card"><h2 id="costTotal"></h2><small>全部作品累计 · 逐片记录实际用时和生成、素材等开销。空白代表尚未记录。</small>
 <div class="line"><b style="flex:1">点击标题继续制作</b><b style="width:75px">分钟</b><b style="width:75px">费用 / 元</b></div>
 ${ids.map(i=>`<div class="line"><button style="flex:1;white-space:normal;text-align:left" onclick="filmSelect(${i})">${esc(filmName(i))}</button>${['minutes','money'].map(k=>`<input type="number" min="0" step="0.01" aria-label="${k==='money'?'费用':'分钟'}" data-cost="${k}" value="${Number(s['scProd'+i+'_'+k])||''}" onchange="if(this.checkValidity()){s.scProd${i}_${k}=this.value;save();costSum()}else this.reportValidity()">`).join('')}</div>`).join('')}</section></div>`
 mountIdentity()
 app.querySelector('.spoiler').onclick=function(){
  const show=this.getAttribute('aria-pressed')!=='true'
  this.setAttribute('aria-pressed',String(show))
  this.textContent=show?'老板　奶茶要几分糖？　　白猫　三分糖，十分慌。':'偷看下一条消息 →'
 }
 costSum()
}
function costSum(){
 const sum=k=>Array.from(app.querySelectorAll('[data-cost="'+k+'"]')).reduce((a,b)=>a+Number(b.value),0)
 document.getElementById('costTotal').textContent=(sum('minutes')/60).toFixed(1)+' 小时　·　¥ '+sum('money').toFixed(2)
}
function draftPanel(){
 return `<details class="audit"><summary>起草口播 · 先预览再采用</summary><button onclick="opDraft(false)">${topicSnapshot()?.plan?'查看建单时的试拍稿':'生成结构提纲'}</button> ${syncEnabled?'<button onclick="opDraft(true)">本机模型起草</button>':'本机版配合 Ollama 可起草正文。'}<p>模型只使用本片标题、查证笔记和栏目定位。生成内容需逐句核实。</p><textarea rows="6" id="opDraftText" placeholder="草稿将在这里显示"></textarea><button onclick="applyDraft()">采用并替换口播</button></details>`
}
async function opDraft(ai){
 const box=document.getElementById('opDraftText'),i=filmId(),title=filmName(i)
 const prompt='为'+(isShort(i)?'抖音 40 秒':'B 站 3 分钟')+'写原创中文科普口播，每行一个镜头。先展示反常现象，再验证，再回答。不得编造来源，缺证据标待查证，避免心理诊断。栏目：'+(opsRead().brand||'科普')+'\n标题：'+title+'\n查证笔记：'+(s['scSource'+i]||'')
 if(!ai){
  const plan=topicSnapshot()?.plan
  if(Array.isArray(plan)&&plan.length&&plan.every(r=>typeof r?.voice==='string')){
   box.value=plan.map(r=>r.voice).join('\n');return
  }
  box.value=title+'\n先看 [一个日常场景]，你猜接下来会怎样？\n只改变 [一个变量]，请看两次结果。\n根据 [待查证来源]，差异可能来自 [机制]。\n但在 [边界条件] 下，结果可能不同。\n回到开头，[一句话回答]。';return}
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
