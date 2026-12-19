// 只取公开榜单标题与榜位。热点仅作引子，心理解释是待查证的创作假设。
const feeds={douyin:'抖音',weibo:'微博',zhihu:'知乎',local:'手动'}
const lenses=[
 ['职场博弈',/领导|老板|上司|权威/,'权威偏误','同一个建议，领导说就更好吗？','同一份提案，一页署名主管，一页署名实习生。你更愿意采纳哪份？','隐去职级先打分，再对比知道身份后的选择。','要区分可靠的专业经验和单纯的职级标签。'],
 ['数字生活',/偷拿.*买|游戏充值|未成年.*退款|打赏主播/,'心理账户','手机付款和掏现金，花钱感觉一样吗？','同一笔零花钱，用余额支付和拿出纸币，你选哪个？','用虚拟预算做两轮选择，保持商品与价格一致。','不要用未经核实的个案解释未成年人动机。'],
 ['消费决策',/差评|店铺评分/,'负面偏向','一条差评，能抵多少条好评？','同一组评价，调换一条差评的位置，再让两组人选店。','分开记录评价顺序和内容严重程度，比较选择。','食品安全等高风险信息可能理应获得更高权重。'],
 ['学习成长',/考研|高考|考公|考试|考试成绩|上岸|笔试|考场|四六级|考生|复习|读研|升学/,'社会比较','考完试，你为什么忍不住对答案？','刚出考场，群里已经在对答案。你点开还是静音？','把想知道的信息分成能改变下一步和不能改变的两列。','也可能只是在估分，先问对方对答案的目的。'],
 ['学习成长',/学霸|高校|本科|学历|博士|留学|研究生|毕业|大学生|名校|985|211/,'幸存者偏差','只看上岸经验，漏掉了谁？','同一套备考方法，成功和失败的人谁更愿意分享？','寻找同样做过却没成功的样本，再比较基数。','先核实样本选取方式，不能由个案推断总体。'],
 ['职场博弈',/加班|下班|职场|同事|打工人|内卷|调休|周休|双休/,'多元无知','大家都想下班，为什么没人先走？','六点钟，工位上的人都在等第一个收包的人。','匿名问大家想几点走，再问他们猜别人想几点走。','先排除明确考勤要求和未完成的工作。'],
 ['职场博弈',/通勤|地铁上班|早八|上班路/,'控制感','同样通勤一小时，哪种更累？','固定车程和随时可能晚点的路线，你会选哪条？','连续记录通勤时间、可预测性和当天感受。','拥挤、睡眠与换乘次数也会影响感受。'],
 ['职场博弈',/面试|招聘|求职|实习|简历|就业|找工作/,'晕轮效应','面试第一眼，会影响后面的打分吗？','把同一份作品分别配上不同的自我介绍。','先遮住个人信息，用同一张量表评价作品。','不同介绍可能包含与岗位相关的真实信息。'],
 ['职场博弈',/工资|月薪|年薪|涨薪|薪资|收入|离职|辞职|跳槽|裁员/,'锚定效应','谈薪时，谁先报数字更有利？','面对相同的岗位，两组人先看到不同的参考薪资。','先用职责和公开薪酬区间独立估价，再看报价。','职位范围和经验不同会改变合理区间。'],
 ['消费决策',/退票|烂片|票房|电影票|退课|会员|沉没成本|坚持还是放弃/,'沉没成本','电影不好看，你会坐到最后吗？','票已经不能退，剩下的一小时还能换来什么？','假设现在免费入场，问自己还想不想看。','还想知道结局也可能是继续观看的真实收益。'],
 ['消费决策',/打折|优惠|降价|涨价|商品价格|便宜|购物|消费|买单|促销|囤货|省钱|满减|退款|定价/,'锚定效应','原价越高，你越觉得划算吗？','两件同样标价的商品，只有一件写着划线原价。','先盖住原价，写下自己愿意支付的上限。','排除规格和售后差异后再比较。'],
 ['消费决策',/抢购|限量|售罄|秒杀|抢票|排队|疯抢|断货/,'稀缺启发式','只剩一件，你为什么突然想买？','购物车里一件放了三天的衣服突然显示库存告急。','取消倒计时，比较自己愿意出的价格。','真实库存紧张时等待也有成本。'],
 ['社交关系',/婚恋|恋爱|相亲|彩礼|伴侣|情侣|分手|离婚|前任|退婚|爱情/,'确认偏误','恋爱里，你在找答案还是找证据？','同样一句晚点回，先看甜蜜记录和争吵记录会怎么理解？','写一个相反解释，再找能区分两种解释的信息。','用虚构场景，不推断当事人的动机。'],
 ['社交关系',/朋友|同学|熟人|社交|聚会|尴尬|社恐|群聊|已读|人际|朋友圈/,'聚光灯效应','聚会说错话，别人还记得吗？','聚会结束后你还在回想刚才说错的一个词。','先预测几个人记得，再征得同意匿名询问。','明显冒犯和无关紧要的口误要分开。'],
 ['社交关系',/催孩子|辅导作业|亲子|育儿|家庭教育/,'心理抗拒','越催越慢，是哪一步出了问题？','同一项家务，试试命令句和两个可选时段。','保持任务不变，比较两种说法下的反馈。','难度、疲劳和时间安排都可能影响结果。'],
 ['数字生活',/人工智能|大模型|[Aa][Ii](?![a-z])|ChatGPT|Gemini|Anthropic|智能助手|算法推荐/,'自动化偏误','答案写着 AI 给的，你会改选吗？','同一道逻辑题，先独立作答，再看带来源标签的提示。','记录自己改答案的依据，再核对推理步骤。','要区分工具真实准确率和标签影响。'],
 ['数字生活',/手机|短视频|刷屏|熬夜|拖延|停不下来|游戏成瘾/,'即时偏好','只刷五分钟，为什么总会超时？','今晚再看一条和明早多睡一会儿，你怎么选？','关闭自动播放，记录两次实际停止时间。','工作消息、睡眠习惯也会影响使用时长。'],
 ['认知偏差',/造谣|辟谣|谣言|假消息|摆拍|反转|误传|真假|传言/,'虚假真相效应','听过三遍的说法，为什么更像真的？','用虚构的冷知识卡片区分熟悉和可信。','把三个转发链接追到首发，数一数独立来源。','重复不等于虚假，判断仍要看证据。'],
 ['认知偏差',/口碑|差评|好评|评分|争议|热议|跟风|投票|爆火/,'社会认同','先看评论再打分，你会改主意吗？','两组人看同一段短片，一组先看到高分评论。','先独立打分，再比较看完评论后的变化。','评论可能提供了先前不知道的事实。'],
 ['认知偏差',/夺冠|逆转|比赛|决赛|输球|失利|淘汰|绝杀/,'后见之明偏差','比赛结束后，怎么人人都猜对了？','赛前把预测写在纸上，赛后先回忆再拆封。','记录当时的概率判断，与事后回忆对照。','区分真正留下的赛前预测和赛后印象。'],
 ['消费决策',/穿搭|衣橱|新衣|买衣服|选购|纠结|怎么选/,'选择过载','衣服越多，反而越难选吗？','早上出门前，从三套或十五套衣服里挑一套。','同时记录选择用时和满意度。','选项是否相似、偏好是否明确也会改变结果。']
]
let feedData={},hotBusy=false,hotErrors=[],hotSource='',hotGroup='',hotOrder='dy',hotPick=0,hotRows=[],hotSearch=''
const mirrors={douyin:'cxyfreedom/website-hot-hub',weibo:'justjavac/weibo-trending-hot-search',zhihu:'justjavac/zhihu-trending-top-search'}
let nextAuto=0
async function dailyFeed(k){
 const r=await fetch('https://cdn.jsdelivr.net/gh/'+mirrors[k]+(k==='weibo'?'@master':'@main')+'/README.md',{credentials:'omit',signal:AbortSignal.timeout(12000)})
 if(!r.ok)throw Error()
 const text=await r.text()
 const section=text.split(k==='douyin'?'<!-- BEGIN DOUYIN -->':'<!-- BEGIN -->')[1]?.split('<!-- END')[0]||''
 const stamp=section.match(/最后更新时间 (.*?) -->/)?.[1]
 const time=Date.parse(k==='douyin'?stamp?.replace(' ','T').replace(' +0800','+08:00'):stamp?.split(' (')[0])
 if(!Number.isFinite(time)||time>Date.now()+900000||Date.now()-time>86400000)throw Error()
 const items=cleanFeed(Array.from(section.matchAll(/^\d+\. \[(.+?)\]\((https:\/\/[^\s]+)\)/gm),m=>({title:m[1],link:m[2]})))
 if(!items.length)throw Error()
 return {time,items,archive:true}
}
const cacheName='psych-feed-v1'
function cleanFeed(a){
 if(!Array.isArray(a))return []
 return a.slice(0,100).flatMap((v,j)=>{
  const title=String(v?.title||'').trim().slice(0,160)
  if(!title||hasCredential(title))return []
  let url=''
  try{
   const u=new URL(v.link)
   if(u.protocol==='https:'&&['www.douyin.com','s.weibo.com','www.zhihu.com'].includes(u.hostname)&&!u.username&&!u.password&&!hasCredential(u.href))url=u.href
  }catch{}
  return [{title,link:url,rank:j+1}]
 })
}
try{
 const cache=JSON.parse(localStorage.getItem(cacheName)||'{}')
 for(const k of Object.keys(feeds))if(k!=='local'&&Number.isFinite(cache[k]?.time))feedData[k]={time:cache[k].time,archive:cache[k].archive===true,items:cleanFeed(cache[k].items)}
}catch{}
async function refreshHot(){
 if(hotBusy)return
 hotBusy=true;nextAuto=Date.now()+1800000;hotErrors=[];hotRender()
 await Promise.all(['douyin','weibo','zhihu'].map(async k=>{
  try{
   const res=await fetch('https://60s.viki.moe/v2/'+k,{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(11000)})
   if(!res.ok)throw Error()
   const items=cleanFeed((await res.json()).data)
   if(!items.length)throw Error()
   feedData[k]={items,time:Date.now()}
  }catch{
   try{
    const daily=await dailyFeed(k)
    if(!feedData[k]||daily.time>=feedData[k].time)feedData[k]=daily
    else hotErrors.push(k)
   }catch{hotErrors.push(k)}
  }
 }))
 try{const {local,...cache}=feedData;localStorage.setItem(cacheName,JSON.stringify(cache))}catch{}
 hotBusy=false;hotRender()
}
function hotPaste(){
 const val=document.querySelector('#rawHot').value
 if(hasCredential(val))return alert('请移除凭据，只粘贴公开标题。')
 const items=cleanFeed(val.split('\n').map(title=>({title})))
 if(!items.length)return
 feedData.local={items,time:Date.now()};savedOnly=false;hotSource='local';hotGroup='';hotSearch='';hotRender()
}
// 旧版词表按当前心理角度精简，保留两个独立分数及双阈值。
function pipelineScore(t,p){
 const hit=re=>re.test(t)
 const self=hit(/你|人|大家|职场|社恐|拖延|女生|男生|工作|上班|学生|内向|省钱|熬夜党|我们/)
 const flip=hit(/其实|原来|不是|越|反而|却|竟然|骗|陷阱|误区|你以为|真相|错|居然/)
 const scene=hit(/晚上|早上|上班|购物|打折|面试|分手|熬夜|刷手机|吃饭|排队|消费|工作|学习|恋爱|社交|约会|相亲|辞职|离职|加班|开会|买东西|网购|健身|睡觉|焦虑|压力|考试|考研|考公|毕业|通勤|地铁|公交/)
 const list=hit(/\d+(个|招|步|分钟|秒|天|周|月|年|%|块|元|钱)|几个|多种|这些|那些|一个|一次|第一|最后/)
 const emotion=hit(/震惊|可怕|崩溃|愤怒|焦虑|恐惧|后悔|扎心|残酷|真相|心疼|难受|想哭|生气|离谱|无奈|希望|感动|温暖|治愈/)
 const debate=hit(/为什么|怎么|你觉得|是不是|对吗|吗？|呢？|如何|怎样|能否|能不能|要不要|该不该|值不值|有没有|是什么|哪些|哪个/)
 const hits=[self,flip,scene,list,emotion,debate].filter(Boolean).length
 const action=hit(/怎么|如何|方法|技巧|3个|5个|10个|一招|学会|克服|避免|应对/)
 const five=[hit(/你|为什么|怎么|总是|都|越|其实|原来|骗|陷阱|误区|错|穷|懒|焦虑|压力|拖延|熬夜|省钱|消费|恋爱|分手|职场|上班|加班|辞职|面试|社交|社恐|自卑|自信|所有人|每个人|我们/)?5:3,flip?5:2,
 /确认偏误|锚定效应|幸存者偏差|晕轮效应|沉没成本|社会认同|心理账户|选择过载|聚光灯效应|后见之明|社会比较/.test(p)?5:3,
 action?5:3,hit(/你以为|其实不是/)?5:hit(/大脑|心理学|认知|偏差|效应|原理|真相|底层逻辑/)?4:3]
 const total=five.reduce((a,b)=>a+b,0)
 const hook=10*hit(/为什么|你|越|其实|原来|不是|竟然|骗|陷阱/)+10*hit(/震惊|可怕|细思极恐|真相|底层逻辑/)+5*!hit(/今天|来讲|分享|介绍/)+5*(t.length<=20)
 const points=[hook,total>=18?25:total>=15?20:15,10+5*action+5*(hits>=3),debate?15:self?11:7,hit(/心理学|认知|偏差|效应|大脑/)?10:5]
 const sum=points.reduce((a,b)=>a+b,0)
 const tier=total>=18&&sum>=70?'优先':total>=15&&sum>=55?'备选':'再打磨'
 const describe=(names,a)=>names.split(' ').map((n,j)=>n+' '+a[j]).join(' · ')
 return {sum,total,tier,why:describe('共鸣 反常识 可解释 可操作 差异化',five)+'。'+describe('开场 节奏 价值 互动 标签',points)}
}
const tuned=new Map()
let hotDraft=''
function assess(lens,source,edited){
 const keyword=source.title.match(lens[1])?.[0]||''
 const prefix=/^(考研|高考|考公|面试|通勤|差评|退票|加班|相亲|抢票|抢购|打折|期末|促销|辞职|离职|熬夜|穿搭|朋友圈|发工资|双休|AI|同学|短视频)$/i.test(keyword)&&!lens[3].includes(keyword)?keyword+' · ':''
 const id=JSON.stringify([lens[2],source.k,source.title])
 const title=edited||tuned.get(id)?.title||prefix+lens[3]
 const [group,,principle,,scene,action,limit]=lens
 const self=/你|大家|我们|人人|上班|考完|聚会|衣服|通勤|谈薪/.test(title)
 const flip=/越|反而|却|怎么|为什么|只剩|还记得|漏掉|同样|还是/.test(title)
 const concrete=/一|三|五|小时|分钟|最后|第一|面试|考完|电影|聚会|恋爱|下班/.test(title)
 const useful=/记录|比较|预测|两种|独立|写|盖住|先|关闭|对照/.test(action)
 const narrow=source.title.length>35||/比赛|穿搭|电影|票房|面试|谈薪|考研/.test(source.title)
 const values=(!edited&&tuned.get(id)?.values)||[self?5:3,(flip?4:3)+(title.length<=20&&concrete?1:0),useful?4:3,/越|还|只|三|先/.test(title)?3:2,concrete?5:4,narrow?3:4,flip&&concrete?4:3]
 const score=values.reduce((sum,v,j)=>sum+v*scoreModes[0][j][1],0)*2/9
 return {id,dy:dyPredict(title),prior:pipelineScore(title,principle),group,principle,title,scene,action,limit,values,score,refs:[source],lens,match:keyword}
}
let savedOnly=false
function pitchRecords(){
 try{
  const items=JSON.parse(s.scPitches||'[]')
  return items.slice(0,100).flatMap(v=>{
   const lens=lenses.find(l=>l[2]===v?.principle&&l[0]===v.group)
   const ref=cleanFeed([v?.ref])[0]
   if(!lens||!ref||!Object.hasOwn(feeds,v.ref.k)||typeof v.title!=='string'||!Array.isArray(v.values)||v.values.length!==7||!v.values.every(x=>Number.isInteger(x)&&x>=0&&x<=5))return []
   const source={...ref,k:v.ref.k,rank:Number(v.ref.rank)||1,time:Number(v.ref.time)||0,archive:v.ref.archive===true}
   const id=JSON.stringify([lens[2],source.k,source.title])
   return [{id,lens,ref:source,title:v.title,principle:v.principle,group:v.group,values:v.values,manual:!!v.manual}]
  })
 }catch{return []}
}
function keepPitch(h){
 const {title,values,principle,group,manual}=h
 const records=pitchRecords().filter(v=>v.id!==h.id)
 s.scPitches=JSON.stringify([{title,values,principle,group,manual,ref:h.refs[0]},...records.map(({id,lens,...rest})=>rest)].slice(0,100))
 tuned.set(h.id,{title,values});return save()
}
function buildHot(){
 const saved=pitchRecords()
 tuned.clear()
 for(const v of saved)tuned.set(v.id,v)
 if(savedOnly){
  hotRows=saved.map(v=>({...assess(v.lens,v.ref),manual:v.manual})).filter(h=>(!hotSource||h.refs[0].k===hotSource)&&(!hotGroup||h.group===hotGroup)&&(h.title+h.principle+h.refs[0].title).includes(hotSearch))
  sortHot();hotPick=0;return
 }
 const groups=new Map()
 for(const [k,feed] of Object.entries(feedData)){
  if(hotSource&&k!==hotSource)continue
  for(const item of feed.items){
   if(/伤亡|遇难|性侵|杀人|自杀|自残|去世|猝死|遇害|强奸|坠亡|地震|失踪|霸凌/.test(item.title))continue
   const lens=lenses.find(v=>v[1].test(item.title))
   if(!lens||(hotGroup&&lens[0]!==hotGroup)||!item.title.toLowerCase().includes(hotSearch.toLowerCase())&&!lens.slice(2,4).join('').toLowerCase().includes(hotSearch.toLowerCase()))continue
   const ref={...item,k,time:feed.time,archive:feed.archive}
   if(!groups.has(lens))groups.set(lens,assess(lens,ref))
   else groups.get(lens).refs.push(ref)
  }
 }
 for(const [lens,h] of groups){
  const refs=h.refs.sort((a,b)=>a.rank-b.rank||a.k.localeCompare(b.k))
  groups.set(lens,{...assess(lens,refs[0]),refs})
 }
 hotRows=[...groups.values()]
 sortHot()
 hotPick=0
}
function sortHot(){
 hotRows.sort((a,b)=>(hotOrder==='dy'?b.dy.score-a.dy.score||b.dy.quality-a.dy.quality:hotOrder==='score'?b.score-a.score:hotOrder==='prior'?b.prior.sum-a.prior.sum:0)||a.refs[0].rank-b.refs[0].rank)
}
function hotRef(r){
 const label=feeds[r.k]+(r.archive?' 归档 #':' #')+r.rank+' · '+esc(r.title)
 return r.link?'<a href="'+esc(r.link).replaceAll('"','&quot;')+'" rel="noopener noreferrer" target="_blank">'+label+' ↗</a>':label
}
function hotWhen(t){return new Date(t).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})}
function testHeading(){
 const title=document.querySelector('#titleProbe').value.trim()
 if(!title||hasCredential(title))return alert('请输入不含凭据的标题。')
 document.querySelector('#dyPreview').innerHTML=dyPanel(dyPredict(title))
}
function hotRender(){
 if(tab!==7)return
 const probe=app.querySelector("#titleProbe")?.value||""
 const selected=hotRows[hotPick]?.id
 buildHot()
 hotPick=Math.max(0,hotRows.findIndex(r=>r.id===selected))
 const options=(a,v)=>a.map(([id,t])=>'<option value="'+id+'" '+(v===id?'selected':'')+'>'+t+'</option>').join('')
 app.innerHTML=`<section class="hotDesk"><div class="title"><h1>心理热点选题库</h1><button class="primary" onclick="refreshHot()" ${hotBusy?'disabled':''}>${hotBusy?'正在抓取…':'↻ 抓取最新热榜'}</button></div>
 <div class="row"><input id="titleProbe" type="text" maxlength="120" style="flex:1;min-width:140px;padding:10px;border:1px solid #ddd;border-radius:10px" placeholder="输入自己的标题，独立测分" aria-label="自选标题"><button onclick="testHeading()">测抖音潜力</button></div><div id="dyPreview"></div>
 <div class="hotFeeds">${Object.entries(feeds).filter(([k])=>k!=='local'||feedData.local).map(([k,v])=>{
  const d=feedData[k]
  return `<div><b>${v}　${d?d.items.length+' 条':'—'}</b><small>${d?.archive?'<a target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:underline" href="https://github.com/'+mirrors[k]+'">日榜归档</a> · ':''}${hotErrors.includes(k)?'获取失败 · '+(d?'上次 ':''):''}${d?hotWhen(d.time)+(Date.now()-d.time>3600000?' · 旧榜':''):hotBusy?'连接中':'暂无数据'}</small></div>`
 }).join('')}</div>
 <p>优先读取 60s 榜单，失败时使用 24 小时内的公开日榜归档。归档显示来源更新时间与收录顺序，其余显示抓取时间。按关键词匹配心理角度，同一角度合并。原榜只作选题线索，请核实事件，避免诊断当事人。</p>
 <div class="row"><button onclick="savedOnly=!savedOnly;hotSearch='';hotGroup='';hotSource='';hotRender()">${savedOnly?'返回热榜':'我的选题草稿'}</button><select aria-label="榜单"  onchange="hotSource=this.value;hotRender()">${options([['','所有平台'],...Object.entries(feeds)],hotSource)}</select>
 <select aria-label="心理方向" onchange="hotGroup=this.value;hotRender()">${options([['','全部方向'],...[...new Set(lenses.map(v=>v[0]))].map(v=>[v,v])],hotGroup)}</select>
 <select aria-label="排序" onchange="hotOrder=this.value;hotRender()">${options([['dy','抖音潜力 / 100'],['score','科普分 / 10'],['prior','旧版推荐 / 100'],['rank','按原榜位']],hotOrder)}</select>
 <input type="search" aria-label="搜索热点" placeholder="搜原题或心理原理" oninput="hotSearch=this.value.trim();buildHot();hotResults()"></div>
 <details><summary>浏览全部榜单 · 自选热点与心理角度</summary><div class="row">
 <select id="allHot" aria-label="原榜标题">${Object.entries(feedData).filter(([k])=>!hotSource||hotSource===k).map(([k,d])=>d.items.map((item,j)=>'<option value="'+k+'_'+j+'">'+feeds[k]+' #'+item.rank+' '+esc(item.title)+'</option>').join('')).join('')}</select>
 <select id="newLens" aria-label="更换心理角度">${lenses.map((v,j)=>'<option value="'+j+'">'+v[0]+' · '+v[2]+'</option>').join('')}</select><button onclick="manualAngle()">生成备选题</button></div></details>
 <div id="hotResults"></div>
 <details><summary>手动导入热词 · 支持旧工作流复制的标题</summary><textarea id="rawHot" oninput="hotDraft=hasCredential(this.value)?'':this.value" rows="4" placeholder="每行一个公开标题，最多 100 条。仅本次打开有效。"></textarea><button onclick="hotPaste()">筛选并评分</button></details>
 <div class="row"><button onclick="go(13)">旧稿导入与人工评分</button><button onclick="go(17)">首月科普选题与候选池</button></div></section>`
 app.querySelector('#titleProbe').value=probe
 if(probe.trim()&&!hasCredential(probe))testHeading()
 app.querySelector('#rawHot').value=hotDraft
 app.querySelector('[type=search]').value=hotSearch
 hotResults()
}
function manualAngle(){
 const [k,j]=document.querySelector('#allHot').value.split('_')
 if(!feedData[k])return
 const item=feedData[k].items[j],lens=lenses[+document.querySelector('#newLens').value]
 hotRows.unshift({...assess(lens,{...item,k,time:feedData[k].time,archive:feedData[k].archive}),manual:true})
 keepPitch(hotRows[0]);hotChoose(0)
}
function editPitch(){
 const title=document.querySelector('#editHot').value.trim()
 if(!title||hasCredential(title))return alert('请填写不含凭据的标题。')
 const h=hotRows[hotPick]
 Object.assign(h,assess(h.lens,h.refs[0],title),{refs:h.refs})
 keepPitch(h)
 sortHot()
 hotChoose(hotRows.indexOf(h))
 if(innerWidth>760)document.querySelector('.hotList [aria-pressed=true]').scrollIntoView({block:'nearest'})
}
function hotResults(){
 const el=document.querySelector('#hotResults')
 if(!hotRows.length&&savedOnly){el.innerHTML='<p>没有符合筛选的草稿。试试返回热榜，选择一个题目存草稿。</p>';return}
 if(!hotRows.length){el.innerHTML='<div class="why">'+(hotBusy?'正在读取榜单…':'暂无匹配。可调整筛选、重新抓取，或在下方粘贴公开热词。')+'</div>';return}
 const h=hotRows[hotPick]
 el.innerHTML=`<div class="hotGrid"><section><h3>${hotRows.length} 个${savedOnly?'已存草稿':'心理角度'}</h3><div class="hotList">${hotRows.map((v,j)=>`<button aria-pressed="${j===hotPick}" onclick="hotChoose(${j})"><b>${esc(v.title)}</b><strong>${hotOrder==='score'?v.score.toFixed(1):hotOrder==='prior'?v.prior.sum:hotOrder==='rank'?'#'+v.refs[0].rank:v.dy.score}</strong><small>${feeds[v.refs[0].k]}${v.refs[0].archive?' 归档':''} #${v.refs[0].rank}　${esc(v.refs[0].title)}</small></button>`).join('')}</div></section>
 <article class="card" id="pitch"><small>${h.group}　 /　 ${h.principle} · 待查证</small><h2>${esc(h.title)}</h2>
 <details><summary>改标题，重新评分</summary><div class="row"><input id="editHot" maxlength="80" aria-label="修改选题标题"><button onclick="editPitch()">重新评分</button></div></details>
 ${dyPanel(h.dy)}
 <details open><summary>关联热榜 · ${h.refs.length} 条</summary>${h.refs.map(r=>'<div>'+hotRef(r)+'</div>').join('')}</details>
 <p><b>前三秒　</b>${h.scene}</p><p><b>验证方法　</b>${h.action}</p><p><b>另一种解释　</b>${h.limit}</p>
 <details><summary>旧流程 · ${h.prior.tier}　${h.prior.total}/25　推荐 ${h.prior.sum}/100</summary><p>${h.prior.why}</p><small>沿用旧版双阈值，词表针对当前心理角度调整。18 分且推荐 70 分起优先，15 分且推荐 55 分起备选。</small></details>
 <div class="title"><b>科普稿人工评分 · 独立于 V2</b><strong id="hotGrade"></strong></div>
 ${scoreModes[0].map(([name,w],j)=>`<label class="hotBar">${name} ×${w}<input type="range" min="0" max="5" value="${h.values[j]}" oninput="hotGrade(true)"><output></output></label>`).join('')}
 <p>初评依据　${h.manual?'手选方向':('命中「'+esc(h.match)+'」')} · ${h.values[0]===5?'有明确代入词':'可加具体身份'} · ${h.values[1]>=4?'有反差或疑问':'可再强化反差'} · ${h.values[2]===4?'有可执行动作':'可增加对照步骤'}</p><small>按标题代入感、反差词、场景和可执行动作等规则估算。金句和原创性待成稿复评。各项 0–5，按权重求和 × 2 ÷ 9，非播放概率。手选角度、改标题或调分自动存入我的选题草稿，保留最近 100 条并随工作台备份。</small>
 <div class="row"><button onclick="this.textContent=keepPitch(hotRows[hotPick])?'已存草稿':'仅本次有效，请导出'">存草稿</button><button class="primary" onclick="hotCreate()">新建抖音制片单 →</button><button onclick="hotExport()">导出选题</button></div></article></div>`
 document.querySelector('#editHot').value=h.title
 hotGrade()
}
function hotChoose(j){
 hotPick=j
 const top=document.querySelector('.hotList').scrollTop
 hotResults()
 document.querySelector('.hotList').scrollTop=top
 if(innerWidth<=760)document.querySelector('#pitch').scrollIntoView({block:'start'})
}
function hotGrade(remember=false){
 const values=Array.from(document.querySelectorAll('.hotBar input'),el=>{el.nextElementSibling.textContent=el.value;return +el.value})
 const score=(values.reduce((sum,v,j)=>sum+v*scoreModes[0][j][1],0)*2/9).toFixed(1)
 if(remember){
  const h=hotRows[hotPick]
  h.values=values;h.score=+score;keepPitch(h)
  if(hotOrder==='score')document.querySelector('.hotList [aria-pressed=true] strong').textContent=score
 }
 document.querySelector('#hotGrade').textContent=score+' / 10'
 return {score,values}
}
function hotNotes(){
 const h=hotRows[hotPick],{score,values}=hotGrade()
 return [h.title,h.group+' · '+h.principle+'（待核查）',h.scene,h.action,h.limit,h.dy.summary,h.dy.tip,'旧流程 '+h.prior.tier+' · '+h.prior.total+'/25 · 推荐 '+h.prior.sum+'/100 · '+h.prior.why,'选题评分 '+score+'/10 · '+scoreModes[0].map(([label],j)=>label+' '+values[j]).join(' / '),...h.refs.map(r=>feeds[r.k]+(r.archive?' 归档 #':' #')+r.rank+' '+hotWhen(r.time)+' '+r.title+' '+r.link)].join('\n')
}
function hotExport(){download('心理热点选题.md',hotNotes())}
function hotCreate(){
 const h=hotRows[hotPick],old=filmList().find(i=>s['scTitle'+i]===h.title)
 if(old!=null&&!confirm('已有同名制片单。确定另建一份？取消将打开已有稿。'))return filmSelect(old)
 const i=Math.max(11,...filmList())+1
 const notes=hotNotes()
 if(hasCredential(notes))return alert('请移除疑似凭据。')
 Object.assign(s,{['scProd'+i+'_snapshot']:JSON.stringify({version:'V2',rubric:h.values,score:h.dy.score,labels:h.dy.labels,points:h.dy.points,quality:h.dy.quality,priority:h.dy.priority}),['scProd'+i+'_forecast']:h.title,['scProd'+i+'_wide']:false,['scTitle'+i]:h.title,['scRef'+i]:notes,['scAngle'+i]:h.scene,['scProd'+i+'_limit']:h.limit,['scSource'+i]:'待查证：'+h.principle+'。请补原始研究、适用条件及反例。热榜不是科学证据。',['scText'+i]:[h.title,h.scene,'待核实：这个现象能否用'+h.principle+'解释？',h.action,h.limit].join('\n')})
 filmSelect(i)
}
function hotStart(){
 hotRender()
 if(!hotBusy&&Date.now()>nextAuto&&['douyin','weibo','zhihu'].some(k=>!feedData[k]||Date.now()-feedData[k].time>1800000))refreshHot()
}

const dyWords=[
 {
  "5": [
   "崩溃",
   "愤怒",
   "焦虑",
   "恐惧",
   "后悔",
   "扎心",
   "残酷",
   "心疼",
   "难受",
   "想哭",
   "生气",
   "无语",
   "离谱",
   "荒唐",
   "可笑",
   "悲哀",
   "无奈",
   "绝望",
   "感动",
   "温暖",
   "治愈",
   "爽",
   "羞耻",
   "心酸"
  ],
  "4": [
   "压力",
   "拖延",
   "熬夜",
   "省钱",
   "消费",
   "恋爱",
   "分手",
   "职场",
   "上班",
   "加班",
   "辞职",
   "面试",
   "社交",
   "社恐",
   "自卑",
   "自信",
   "穷",
   "懒",
   "焦虑"
  ],
  "3": [
   "你",
   "你的",
   "我们",
   "大家",
   "每个人",
   "普通人",
   "打工人",
   "熬夜党",
   "内向",
   "学生",
   "年轻人"
  ]
 },
 {
  "5": [
   "阶层",
   "贫富",
   "内卷",
   "躺平",
   "996",
   "007",
   "35岁",
   "裁员",
   "降薪",
   "房价",
   "彩礼",
   "性别",
   "女权",
   "男权",
   "消费主义",
   "资本",
   "割韭菜",
   "PUA",
   "煤气灯"
  ],
  "4": [
   "职场",
   "上班",
   "加班",
   "辞职",
   "面试",
   "老板",
   "领导",
   "同事",
   "打工人",
   "社畜",
   "摸鱼",
   "内卷",
   "躺平",
   "省钱",
   "消费",
   "买房",
   "租房",
   "考研",
   "考公",
   "毕业",
   "找工作"
  ],
  "3": [
   "社交",
   "恋爱",
   "分手",
   "婚姻",
   "家庭",
   "父母",
   "孩子",
   "教育",
   "学校",
   "大学",
   "学生"
  ]
 },
 {
  "5": [
   "震惊",
   "可怕",
   "细思极恐",
   "竟然",
   "居然",
   "骗",
   "陷阱",
   "套路",
   "秘密",
   "隐藏",
   "想不到",
   "难怪",
   "怪不得",
   "真相",
   "底层逻辑",
   "你以为",
   "其实不是",
   "越...越"
  ],
  "4": [
   "其实",
   "原来",
   "不是",
   "反而",
   "却",
   "误区",
   "错",
   "中计",
   "背后",
   "为什么",
   "怎么"
  ],
  "3": [
   "你",
   "你的",
   "我们",
   "总是",
   "都"
  ]
 },
 {
  "4": [
   "越...越",
   "不是...而是",
   "真正的",
   "本质是",
   "底层逻辑",
   "真相是",
   "其实",
   "原来",
   "你以为"
  ],
  "3": [
   "为什么",
   "怎么",
   "如何",
   "3个",
   "5个",
   "10个",
   "一招",
   "学会",
   "克服",
   "避免",
   "应对"
  ]
 },
 {
  "4": [
   "从...到",
   "经历",
   "故事",
   "案例",
   "真实事件",
   "我有一个朋友",
   "曾经",
   "后来",
   "最后"
  ],
  "3": [
   "为什么",
   "怎么",
   "如何",
   "过程",
   "方法",
   "步骤"
  ]
 },
 {
  "5": [
   "所有人",
   "每个人",
   "我们",
   "大家",
   "普通人",
   "你",
   "你的",
   "人",
   "都",
   "总是"
  ],
  "4": [
   "年轻人",
   "大学生",
   "上班族",
   "打工人",
   "女生",
   "男生",
   "学生",
   "职场"
  ],
  "3": [
   "内向",
   "社恐",
   "熬夜党",
   "省钱",
   "拖延",
   "恋爱",
   "分手",
   "社交"
  ]
 },
 {
  "4": [
   "讽刺",
   "打脸",
   "双标",
   "虚伪",
   "套路",
   "割韭菜",
   "PUA",
   "煤气灯",
   "智商税"
  ],
  "3": [
   "陷阱",
   "误区",
   "错",
   "骗",
   "你以为",
   "其实不是"
  ]
 }
]

const dyLabels=['5 秒留存','完播','点赞','评论','收藏','转发']
const dyAdvice=['先展示一个观众能立刻代入的冲突。','把问题、对照和答案串起来，结尾兑现开头。','给抽象情绪一个具体场景和一句总结。','提出两个都合理的选择，邀请观众说理由。','补一条可以照做的步骤和适用条件。','用一句话说明这条内容对谁有帮助。']
// 与 scoring_v2.py 相同的标题词表、分段与归一化；不把经验分当概率。
function dyPredict(t){
 const dims=dyWords.map((d,i)=>Math.max([2,1,2,2,2,3,1][i],...Object.keys(d).filter(k=>d[k].some(w=>t.includes(w))).map(Number)))
 if(/为什么|怎么|总是|都|越/.test(t))dims[0]=Math.max(3,dims[0])
 if([...t].length<=20)dims[2]=Math.min(5,dims[2]+1)
 if(/今天|来讲|分享|介绍/.test(t))dims[2]--
 if(/\p{Nd}+(个|招|步|分钟|秒|天)/u.test(t))dims[3]=Math.max(3,dims[3])
 const [er,sr,hp,ql,na,ab,sat]=dims
 const quality=+(((er+sr+hp)*1.5+ql+na+ab+sat)/8.5*2).toFixed(1)
 const raw=[hp*.7+er*.3,na*.5+hp*.3+ql*.2,er*.6+ql*.4,sr*.6+sat*.4,ab*.5+na*.3+ql*.2,ql*.5+sr*.5]
 const levels=raw.map((v,i)=>v>=(i===3?3:3.5)?2:v>=(i===3?1.5:2)?1:0)
 const bands=[[5,15,30],[3,12,25],[3,10,20],[2,8,15],[2,10,20],[2,8,15]]
 const points=bands.map((a,j)=>a[levels[j]])
 const score=+(points.reduce((a,b)=>a+b,0)*.8).toFixed(1)
 const priority=quality>=6&&levels[0]===2&&levels[1]===2?'高':quality>=4.5&&levels[0]>0?'中':'低'
 const tier=quality>=8?'S':quality>=6?'A':quality>=4?'B':'C'
 const pool=quality>=8?'100 万以上':quality>=6?'10 万–100 万':quality>=5?'1 万–10 万':quality>=4?'1000–5000':'200–500'
 const weakest=levels.indexOf(Math.min(...levels))
 const labels=levels.map(v=>'低中高'[v])
 const summary='V2 抖音潜力 '+score+'/100 · 内容 '+quality+'/10（'+tier+'） · 优先级'+priority+'\n'+labels.map((v,i)=>dyLabels[i]+' '+v).join(' / ')
 return {dims,quality,levels,labels,points,bands,score,priority,tier,pool,summary,tip:levels[weakest]===2?'各项已到高档，先做小样验证。':dyLabels[weakest]+' · '+dyAdvice[weakest]}
}
function dyPanel(d){
 return `<section class="dyPanel"><div class="title"><b>抖音潜力　${d.score} / 100</b><span>优先级 ${d.priority} · 内容 ${d.tier} 级</span></div>
 ${dyLabels.map((v,i)=>`<div class="dyRow"><span>${v}</span><meter min="0" max="${d.bands[i][2]}" value="${d.points[i]}"></meter><b>${d.labels[i]}</b><span>${d.points[i]} / ${d.bands[i][2]}</span></div>`).join('')}
 <p>${d.tip}</p><small>V2 标题规则估算，未读取成片或账号数据。分数不是推荐概率。</small>
 ${pastResults(d)}
 <details><summary>评分依据与旧版播放分档</summary><p>${scoreModes[1].map(([v,w],i)=>v+' '+d.dims[i]+'×'+w).join(' · ')}。内容分 ${d.quality}/10。</p>
 <p>六项按低、中、高档计分，合计除以 125 再乘 100。内容分 ≥ 6 且留存、完播均高才优先；≥ 4.5 且留存不低为中。</p>
 <p>旧版假设区间　${d.pool} 播放。仅由内容分映射，未经账号校准，不代表平台流量池或实际播放预报。</p></details></section>`
}
