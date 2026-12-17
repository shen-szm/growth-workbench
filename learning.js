// Resource catalog. Progress keys stay independent of the production checklist.
const courses=[
 ['选题与运营','先看热榜，再找可验证的问题','记录同类视频的开场时间码和评论疑问。拿两种开场做对照。',[['抖音热点','https://www.douyin.com/hot'],['B 站热门','https://www.bilibili.com/v/popular/all']],7],
 ['选题与运营','四个短片案例','挑一个案例，改写主体、场景与结尾。',cases.map(c=>[c[1],'https://www.bilibili.com/video/'+c[2]+'/']),5],
 ['选题与运营','七维选题与发布前预测','选一个真实困扰，写出观察依据、反例和可执行建议。',[],13],
 ['选题与运营','双平台排期','一周集中准备两条短片与一条长片，先查证再排期。飞书表建议用同一选题编号关联平台、版本和发布日期。',[],9],
 ['制作','科学动画与实验','修改一个参数，录下对照。辨别连续运动与采样结果。',[['车轮实验','wheel.html'],['25 秒样片','wheel-demo.mp4'],['Manim','https://github.com/3b1b/manim']],8],
 ['制作','从分镜到字幕','先录屏，再将声音和字幕对齐动作。检查单位、授权和手机端可读性。',[['OBS 录屏','https://github.com/obsproject/obs-studio'],['Subtitle Edit','https://github.com/SubtitleEdit/subtitleedit']],14],
 ['制作','AI 分镜与图生视频','锁定主角造型和光线，一镜只改变一个动作。使用自有素材；科学实验用计算绘图或实拍。',[['即梦','https://jimeng.jianying.com/'],['剪映','https://www.capcut.cn/']],5],
 ['发布复盘','AI 声明与原创规范','逐项检查署名、模拟标注、音乐授权和平台声明。',[['抖音规则','https://trust.douyin.com/article/7151778480801102'],['B 站 AI 标识','https://www.bilibili.com/opus/1106496554576904197'],['B 站投稿','https://www.bilibili.com/blackboard/activity-Zwl3skTcLf.html']],11],
 ['发布复盘','发布登记与 72 小时复盘','按同平台、同窗口比较表现。记录与预期不符的原因，下期只改一个变量。',[['抖音后台','https://creator.douyin.com/'],['B 站后台','https://member.bilibili.com/']],10],
 ...topics.map((t,i)=>['科学查证',t[0],t[5],[[['MIT 时间采样','CVPR 卷帘快门','亮度感知研究','Sony 频闪','UCAR 折射','普渡大学镜像','回声讲义','密歇根大学降噪'][i],readings[i]]],8,i]),
 ...links.flatMap((a,i)=>a&&i!==5?[['求职技能',plans[i][1],plans[i][6],[a],0,i]]:[])]
let category='全部',query=''
function library(){
 app.innerHTML='<div class="title"><h1>学习资源库</h1><div class="row"><button onclick="go(13)">心理学选题</button><button class="primary" onclick="go(14)">我的抖音资料 →</button></div></div><div class="row" id="cats"></div><div class="title"><input type="search" class="date" placeholder="搜索资源、工具或练习" aria-label="搜索学习资源" oninput="query=this.value;showResources()"><small id="studied"></small></div><div id="catalog" class="pair"></div>'
 app.querySelector('input').value=query
 showResources()
}
function showResources(){
 const cats=['全部',...new Set(courses.map(c=>c[0])),'未学']
 document.querySelector('#cats').innerHTML=cats.map((c,i)=>'<button class="'+(category===c?'primary':'')+'" onclick="category=this.textContent;showResources()">'+c+'</button>').join('')
 document.querySelector('#studied').textContent='已学习 '+courses.filter((_,i)=>s['scLearn'+i]).length+' / '+courses.length+' 组'
 document.querySelector('#catalog').innerHTML=courses.map(([group,title,task,urls,page,id],i)=>{
 if(!(category==='全部'||group===category||category==='未学'&&!s['scLearn'+i])||!JSON.stringify(courses[i]).toLowerCase().includes(query.trim().toLowerCase()))return ''
 const action=page===8&&id!==undefined?'editScience('+id+')':'go('+page+(page===0?','+id:'')+')'
 return '<article class="card"><small>'+group+'</small><h3>'+title+'</h3><p>'+task+'</p>'+urls.map(link).join('')+'<div class="dates"><label><input type="checkbox" '+(s['scLearn'+i]?'checked':'')+' onchange="s.scLearn'+i+'=this.checked;save();showResources()"> 已学习</label><button onclick="'+action+'">去实践 →</button></div></article>'
 }).join('')||'<p>没有匹配的课程，试试清除搜索或切换分类。</p>'
}
const scoreModes=[
 [['自我识别',1.5],['开头吸引力',2],['可操作性',1.5],['金句密度',1],['案例具体性',1],['受众广度',1],['视角独特性',1]],
 [['情感共鸣',1.5],['社会共振',1.5],['钩子强度',1.5],['金句密度',1],['叙事性',1],['受众广度',1],['讽刺深度',1]]]
function psychology(){
 const i=pickScience(),k='Psych'+i+'_',m=s['scMode'+i]===1?1:0
 app.innerHTML='<div class="title"><h1>心理学选题与复盘</h1>'+picker()+'</div><div class="why">选择一个首月档期，先在草稿中筛选新题。进入制作台前再确认替换。请先在旧工作台导出 JSON，再在此导入。只导入选题、评分、预测和复盘等已知字段。不要导入配置或含密钥的文件。<br><button onclick="go(14)">打开旧资料 →</button><input aria-label="导入旧选题" type="file" accept=".json" onchange="importTopics(this)"><div id="archive"></div></div>'+
 '<div class="grid"><section class="card"><h2>01　从场景开始</h2><p>消费心理、职场博弈、社交判断、认知偏差、AI 信任。先写一个具体决定，补上可能推翻解释的情况。避免自行诊断。</p>'+
 scField(k+'Title','候选标题','为什么大家都想准时走，却没人先走？',1)+scField(k+'Case','案例与边界','设想两人都担心先离开会吃亏。列出两人选择下的四种结果，先检查收益排序，再判断是否符合囚徒困境。')+scField(k+'Proof','来源、反例和观众可以试的做法')+
 '<div class="title"><h2>02　七维打分</h2><select aria-label="评分版本" onchange="s.scMode'+i+'=this.selectedIndex;save();draw()"><option>心理科普稿</option><option '+(m?'selected':'')+'>旧版观点稿</option></select></div>'+
 scoreModes[m].map(([label,weight],j)=>'<label class="dates">'+label+' × '+weight+'<select class="dimension" onchange="s.scDim'+i+'_'+m+'_'+j+'=+this.value;save();showScore()">'+[0,1,2,3,4,5].map(v=>'<option '+(s['scDim'+i+'_'+m+'_'+j]===v?'selected':'')+'>'+v+'</option>').join('')+'</select></label>').join('')+'<h2 id="grade"></h2><small>按实际权重和归一到 10 分。旧说明写 9.5，所列权重合计 9；观点稿合计 8.5。只用于比较同版草稿，不代表爆款概率。</small></section>'+
 '<section class="card"><h2>03　发布前预测</h2>'+scField(k+'Guess','预计 72 小时播放区间、判断依据和风险')+(s['scLock'+i]?'<p>已记录的首次预测　'+esc(s['scLock'+i])+'</p>':'<button onclick="lockGuess()">锁定首次预测</button>')+
 '<h2>04　进入制作与复盘</h2><p>沿用所选档期和平台。已有制作记录的档期会保留原稿。</p><div class="row"><button class="primary" onclick="useDraft()">排入所选档期</button><button onclick="go(8)">脚本与发布登记</button><button onclick="go(10)">查看复盘</button></div>'+scField(k+'Register','发布登记 · 平台版本、发布时间、链接、当时粉丝数')+scField(k+'Retro','第 3 天回看实际播放与预期差异。第 7 天比较标题、评论和收藏。')+'</section></div>'
 showScore();archiveList()
}
function showScore(){
 const m=s['scMode'+pickScience()]===1?1:0
 const score=Array.from(document.querySelectorAll('.dimension')).reduce((n,a,j)=>n+Number(a.value)*scoreModes[m][j][1],0)
 document.querySelector('#grade').textContent=(score*2/(m?8.5:9)).toFixed(1)+' / 10'
}
function lockGuess(){
 const i=pickScience(),v=s['scPsych'+i+'_Guess']
 if(!String(v||'').trim())return alert('请先写下预期和理由。')
 s['scLock'+i]=v;save();draw()
}
function useDraft(){
 const i=pickScience(),k='scPsych'+i+'_',t=s[k+'Title']??'为什么大家都想准时走，却没人先走？'
 if(!String(t).trim())return alert('请填写标题')
 if(done(i)||Object.keys(s).some(a=>new RegExp('^sc(Title|Text|Source|Post|Angle|Link|Alt|AI|M|Feedback|Trial)'+i+'(_|$)').test(a)))return alert('该档期已有记录。请先复制草稿到空档期，或直接在脚本页编辑。')
 if(!confirm('把「'+t+'」排入 '+formatDay(i)+'？将替换这个位置的示例提纲。'))return
 Object.assign(s,{['scTitle'+i]:t,['scAlt'+i]:'',['scSource'+i]:s[k+'Proof']||'',['scAngle'+i]:s[k+'Case']??'两个同事互相观察对方是否下班。',['scText'+i]:'开场　'+t+'\n场景　'+(s[k+'Case']??'两个人都想先走，但都担心吃亏。')+'\n解释　核实机制和成立条件。\n反例　换一个条件再看。\n结尾　给出一个可执行建议。',['scPost'+i]:'',['scCustom'+i]:true})
 go(8)
}
function cleanTopic(t){
 if(typeof t?.title!=='string')throw Error()
 const basic=v=>['string','number','boolean'].includes(typeof v)
 const pick=(obj,fields)=>Object.fromEntries(fields.split(' ').filter(k=>basic(obj?.[k])).map(k=>[k,obj[k]]))
 const record=pick(t,'title source status createdAt category principle')
 for(const [k,fields] of Object.entries({score:'ER SR HP QL NA AB SAT composite anchor',predict:'bucket mid bet time',publish:'platform time url fans',retro:'views completion likes comments saves shares actualBucket deviation reason lesson'})){
  if(t[k])record[k]=pick(t[k],fields)
 }
 if(Array.isArray(t.predict?.probs))record.predict.probs=t.predict.probs.filter(Number.isFinite).slice(0,5)
 return record
}
async function importTopics(el){
 try{
 const file=el.files[0];if(!file||file.size>3000000)throw Error()
 const {topics:items}=JSON.parse(await file.text())
 if(!Array.isArray(items)||!items.length||items.some(t=>typeof t?.title!=='string'))throw Error()
 const clean=items.map(cleanTopic)
 if(hasCredential(clean))throw Error()
 if(s.scArchive&&!confirm('替换旧选题存档？现有制作记录不变。'))return
 s.scArchive=JSON.stringify(clean);save();archiveList()
 }catch{alert('导入失败。请检查旧版选题 JSON（3 MB 以内），并移除密钥、密码或令牌。')}
}
function archiveList(){
 let items=[]
 try{items=JSON.parse(s.scArchive||'[]');if(!Array.isArray(items))return}catch{return}
 document.querySelector('#archive').innerHTML=items.map((t,j)=>'<details><summary>'+esc(t?.title)+'</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(JSON.stringify(t,null,2))+'</pre><button onclick="loadOld('+j+')">用作当前草稿</button></details>').join('')
}
function loadOld(j){
 const i=pickScience(),k='scPsych'+i+'_',t=JSON.parse(s.scArchive)[j]
 if(s['scLock'+i]||s['scCustom'+i])return alert('该档期已锁定预测或排入制作。请选择另一档期。')
 if(!confirm('使用旧题替换当前候选草稿？旧存档仍会保留。'))return
 s[k+'Title']=t.title;s[k+'Case']=String(t.source||'');s[k+'Proof']='';s[k+'Guess']=JSON.stringify(t.predict||{});s[k+'Register']=JSON.stringify(t.publish||{});s[k+'Retro']=JSON.stringify(t.retro||{})
 for(const [j,d] of ['ER','SR','HP','QL','NA','AB','SAT'].entries())s['scDim'+i+'_1_'+j]=Number(t.score?.[d])||0
 s['scMode'+i]=1;save();draw()
}
let localFiles=new Map()
const docs=['飞书多维表格完整优化方案.md','rubric_notes_psychology.md','ai_interests_psychology.txt','frequency_words_psychology.txt']
const work='video_work/'
function attachFiles(input){
 for(const url of localFiles.values())URL.revokeObjectURL(url)
 localFiles.clear()
 for(const f of input.files){
 const name=f.webkitRelativePath.split('/').slice(1).join('/')
 if(!f.size||!(docs.includes(name)||/^video_work\/(scene_\d+\.png|voice_\d+\.(wav|txt)|clip_\d+\.mp4|original_ambient\.wav|(qc|reference)_contact\.jpg|(qc|ref)_frames\/f\d{3}\.jpg)$/.test(name)||/^[^/]+\.mp4$/i.test(name)&&f.size>10000))continue
 localFiles.set(name,URL.createObjectURL(f))
 }
 input.value='';if(!localFiles.size)alert('未匹配到资料，请选择包含 video_work 的上一级目录。')
 draw()
}
function fileView(name,title){
 const url=localFiles.get(name)
 if(!url)return ''
 const ext=name.split('.').pop().toLowerCase(),label=esc(title||name)
 if(['txt','md'].includes(ext))return '<details ontoggle="readNote(this)"><summary>'+label+'</summary><pre data-url="'+url+'"></pre></details>'
 const el=ext==='mp4'?'video':ext==='wav'?'audio':'img'
 return '<div><small>'+label+'</small><'+el+' controls preload="none" loading="lazy" src="'+url+'">'+(el==='img'?'':'</'+el+'>')+'</div>'
}
async function readNote(el){
 const pre=el.querySelector('pre')
 if(!el.open||pre.textContent)return
 try{const text=await (await fetch(pre.dataset.url)).text();pre.textContent=hasCredential(text)?'可能含有凭据，已停止预览。':text}catch{pre.textContent='请重新选择资料目录。'}
}
function personal(){
 const rows=Array.from(localFiles.keys()).sort()
 app.innerHTML='<div class="title"><h1>我的抖音资料</h1><button onclick="go(13)">旧选题导入与评分 →</button></div><section class="card local"><h3>本地资料夹　·　'+rows.length+' 个文件</h3><p>选择包含 video_work 的「抖音」目录。浏览器只在本页读取匹配的媒体和学习文档，不会上传文件或运行脚本。刷新后需重新选择，备份不含素材。</p><input aria-label="连接抖音资料" type="file" webkitdirectory multiple onchange="attachFiles(this)"><div id="privateLinks"></div>'+
 (rows.length?docs.map(n=>fileView(n)).join('')+rows.filter(n=>!n.includes('/')).filter(n=>n.toLowerCase().endsWith('.mp4')).map(n=>fileView(n)).join('')+fileView(work+'original_ambient.wav'):'<p>连接后可查看评分说明、兴趣与关键词词表、飞书方案、成片和分镜。</p>')+'</section>'+
 (rows.length?'<div class="pair local">'+fileView(work+'reference_contact.jpg','参考画面')+fileView(work+'qc_contact.jpg','成片质检')+'</div><section class="local">'+[...new Set(rows.map(n=>n.match(/^video_work\/(?:scene|clip|voice)_(\d+)\./)?.[1]).filter(Boolean))].sort((a,b)=>a-b).map(k=>{return '<details><summary>镜头 '+k+'　·　画面、台词、配音与片段</summary><div class="pair">'+fileView(work+'scene_'+k+'.png')+fileView(work+'clip_'+k+'.mp4')+'</div>'+fileView(work+'voice_'+k+'.txt')+fileView(work+'voice_'+k+'.wav')+'</details>'}).join('')+['ref','qc'].map(t=>'<details><summary>'+(t==='ref'?'参考帧':'质检帧')+'</summary><div class="pair">'+rows.filter(n=>n.startsWith(work+t+'_frames/')).map(n=>fileView(n)).join('')+'</div></details>').join('')+'</section>':'')+scField('MediaNotes','学习记录 · 哪一镜最有效？如何重写下一支片的开场？','',4)
}
