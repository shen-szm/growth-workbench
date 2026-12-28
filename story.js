const boardStyles=[
 ['深海青','#0d2232','#80e1cd','#f2f8ff'],
 ['暖调纸张','#f8ebd6','#a84423','#302724'],
 ['午夜紫','#201934','#d4baff','#fff7fc']
]
const boardMedia=new Map()
let boardSession
function stopBoard(){
 boardSession?.end(false)
 boardSession=null
}
function storyPanel(){
 const rows=filmShots()
 if(!rows.length)return shotPanel(rows,3)
 const k=shotIndex=Math.min(rows.length-1,Math.max(shotIndex,0))
 const r=rows[k],short=isShort(filmId())
 return `<style>
 #story{min-width:0;margin:14px 0}
 #story .deck{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:18px}
 #story .deck>div{min-width:0}
 #story .screen{background:#191c24;border-radius:14px;overflow:hidden;display:grid;place-items:center}
 #story canvas{display:block;width:100%;height:auto}
 #story .screen canvas{max-height:440px;object-fit:contain}
 #story .rail{display:flex;gap:8px;overflow:auto;padding:6px 0 14px}
 #story .rail button{flex:0 0 122px;padding:5px;cursor:grab;text-align:left;overflow:hidden}
 #story .rail canvas{height:85px;object-fit:contain;background:#1a1c23;border-radius:6px;pointer-events:none}
 #story .rail span{display:block;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}
 #story .rail [aria-pressed=true]{border-color:#347967;background:#e2eee9;color:#254e44}
 #story .rail .onair{box-shadow:inset 0 0 0 2px #ce8246}
 #story .row{gap:8px;margin:8px 0}
 #story input[type=range]{width:100%;accent-color:#347967}
 #story input[type=number]{width:78px}
 #story input[type=file]{max-width:100%;font-size:13px;padding:5px}
 #story small{display:block;color:#676574;overflow-wrap:anywhere}
 #story textarea{width:100%;margin:3px 0 8px}
 #story .render{background:#205947;color:white}
 @media(max-width:820px){#story .deck{grid-template-columns:minmax(0,1fr)}}
 </style><div id="story">
 ${scriptFilm()!==fget('basis')?'<p class="why">脚本已更新，当前展示的是上次分镜。<button onclick="syncScript()">同步口播到分镜</button></p>':''}
 <div class="row"><b>故事板 · ${rows.length} 镜</b><small>拖动镜头排序，点击缩略图编辑</small></div>
 <div class="rail">${rows.map((v,i)=>`<button draggable="true" aria-pressed="${k===i}"><canvas width="${short?108:192}" height="${short?192:108}"></canvas><span>${i+1} · ${v.dur}s　${esc(v.visual||v.voice)}</span></button>`).join('')}</div>
 <div class="deck"><div>
 <div class="screen"><canvas width="${short?720:1280}" height="${short?1280:720}"></canvas></div>
 <input type="range" aria-label="预览进度" min="0" step="0.01" max="${rows.reduce((a,v)=>a+v.dur,0)}">
 <div class="row"><button id="bPlay">播放</button><button id="bHome">回到开头</button><output></output></div>
 <div class="row"><select aria-label="全片风格" id="bStyle">${boardStyles.map(([name],i)=>`<option value="${i}" ${i===fget('boardStyle',0)?'selected':''}>${name}</option>`).join('')}</select>
 <button id="bExport" class="render">合成并下载</button><button id="bSrt">导出 SRT</button></div>
 <small>按实际时长录制，请保持前台。无图时显示文字卡，无配音时静音。字幕按口播分段。</small>
 <div role="status"></div>
 </div><div>
 <div class="row"><b>镜头 ${k+1}</b><label>时长 <input type="number" min="1" max="3600" value="${r.dur}"> 秒</label>
 <button onclick="arrangeShot(-1)" ${k?'':'disabled'}>前移</button><button onclick="arrangeShot(1)" ${k===rows.length-1?'disabled':''}>后移</button>
 <button onclick="arrangeShot('add')">＋ 插镜</button><button onclick="arrangeShot('remove')">删除</button></div>
 ${[['visual','画面描述 / 无图时的标题'],['voice','口播与字幕'],['motion','运镜备注']].map(([field,name])=>`<label class="sf">${name}<textarea rows="2" data-field="${field}">${esc(r[field])}</textarea></label>`).join('')}
 <div class="row"><label>图片动效 <select id="bMotion"><option>静止</option><option ${r.zoom?'selected':''}>缓慢推近</option></select></label></div>
 ${[['image','图片','image/png,image/jpeg,image/webp'],['sound','配音','audio/*']].map(([field,name,accept])=>`<label class="sf">本镜${name}<input type="file" data-media="${field}" accept="${accept}"></label><div class="row"><small>${esc(boardMedia.get(r[field])?.name||(r[field]?'请重新导入':'未导入'))}</small>${r[field]?`<button data-remove="${field}">移除</button>`:''}</div>`).join('')}
 <small>本地素材仅本次打开有效，刷新后需重新导入。图片将居中裁切，配音超出镜头时长会截断。</small>
 </div></div></div>`
}
function mountStory(){
 const root=document.querySelector('#story')
 if(!root)return
 const $=q=>root.querySelector(q),rows=filmShots(),k=shotIndex,r=rows[k]
 const canvas=$('.screen canvas'),short=canvas.width<canvas.height
 const slider=$('input[type=range]'),play=$('#bPlay'),render=$('#bExport'),notice=$('[role=status]')
 const thumbs=[...root.querySelectorAll('.rail button')]
 let total=0
 const starts=rows.map(v=>{const start=total;total+=v.dur;return start})
 let pos=starts[k],raf,context,stream,recorder,drag,playing=false,exporting=false,complete=false
 const session=boardSession={end}
 const width=short?720:1280,height=short?1280:720
 function lines(ctx,text,max){
  const out=[]
  let line=''
  for(const ch of String(text||'')){
   if(ch==='\n'||ctx.measureText(line+ch).width>max){out.push(line);line=''}
   if(ch!=='\n')line+=ch
  }
  if(line)out.push(line)
  return out
 }
 const ctx=canvas.getContext('2d',{willReadFrequently:true,alpha:false})
 function cues(v){
  ctx.font='bold 38px "Microsoft YaHei",sans-serif'
  const words=lines(ctx,v.voice,width*.82)
  const list=[]
  for(let j=0;j<words.length;j+=2)list.push(words.slice(j,j+2))
  return list
 }
 const captions=rows.map(cues)
 function draw(target,i,t){
  const g=target.getContext('2d'),v=rows[i],pic=boardMedia.get(v.image)?.data
  const [_,bg,accent,ink]=boardStyles[$('#bStyle').selectedIndex]
  g.save();g.scale(target.width/width,target.height/height)
  g.fillStyle=bg;g.fillRect(0,0,width,height)
  g.textAlign='center';g.textBaseline='middle'
  if(pic){
   const scale=Math.max(width/pic.width,height/pic.height)*(1+(v.zoom ? .09*t/v.dur : 0))
   const w=pic.width*scale,h=pic.height*scale
   g.drawImage(pic,(width-w)/2,(height-h)/2,w,h)
  }else{
   g.fillStyle=accent;g.globalAlpha=.12
   for(let j=0;j<5;j++){
    g.beginPath();g.arc(width*.85,height*.12,80+j*44+25*t/v.dur,0,2*Math.PI);g.lineWidth=2;g.strokeStyle=accent;g.stroke()
   }
   g.globalAlpha=1;g.font='bold 30px sans-serif'
   g.fillText(String(i+1).padStart(2,'0')+'   /   '+String(rows.length).padStart(2,'0'),width/2,height*.16)
   g.fillRect(width/2-27,height*.21,54,5)
   const text=v.visual||filmName(filmId())
   let size=short?52:56,parts
   do{g.font='bold '+size+'px "Microsoft YaHei",sans-serif';parts=lines(g,text,width*.82);size-=2}while(size>26&&parts.length*size*1.35>height*.38)
   const count=Math.max(1,Math.floor(height*.4/(size*1.35))),page=Math.floor(t/v.dur*Math.ceil(parts.length/count))
   parts=parts.slice(page*count,(page+1)*count)
   g.fillStyle=ink
   parts.forEach((line,j)=>g.fillText(line,width/2,height*.46+(j-(parts.length-1)/2)*size*1.35))
  }
  const list=captions[i],sub=list[Math.floor(t/v.dur*list.length)]||[]
  g.font='bold 38px "Microsoft YaHei",sans-serif'
  sub.forEach((line,j)=>{
   const w=g.measureText(line).width+32,y=height*.84+(j-(sub.length-1)/2)*54
   g.fillStyle='#10151de6';g.fillRect((width-w)/2,y-27,w,54)
   g.fillStyle='#fff';g.fillText(line,width/2,y)
  })
  g.restore()
 }
 function seek(time){
  pos=Math.max(0,Math.min(total,time));slider.value=pos
  const moment=Math.min(total-.0001,pos),i=starts.findLastIndex(n=>n<=moment)
  draw(canvas,i,moment-starts[i])
  $('output').textContent=filmClock(Math.floor(pos))+' / '+filmClock(total)
  thumbs.forEach((el,j)=>el.classList.toggle('onair',j===i))
 }
 function download(blob,suffix){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob);a.download=filmName(filmId())+'-分镜.'+suffix
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }
 function end(done=false){
  playing=false;cancelAnimationFrame(raf)
  if(recorder&&recorder.state!=='inactive'){complete=done;recorder.stop()}
  stream?.getTracks().forEach(track=>track.stop());stream=null
  context?.close();context=null
  play.textContent='播放'
  if(exporting){
   exporting=false;render.textContent='合成并下载'
   root.querySelectorAll('[data-locked]').forEach(el=>{el.disabled=false;delete el.dataset.locked})
   if(!done)notice.textContent='已取消合成。'
  }
 }
 async function start(record){
  const offset=record||pos>=total?0:pos
  end();playing=true;notice.textContent=''
  try{
   seek(offset)
   const audio=rows.map(v=>boardMedia.get(v.sound)?.data)
   if(audio.some(Boolean)){
    context=new AudioContext()
    const local=context
    await context.resume()
    if(local!==context)return
   }
   if(record){
    if(!window.MediaRecorder||!canvas.captureStream)throw Error('请使用新版 Chrome 或 Edge 合成视频。')
    stream=canvas.captureStream(24)
    exporting=true;complete=false
    root.querySelectorAll('button:not(:disabled),input,select,textarea').forEach(el=>{if(el!==render){el.disabled=true;el.dataset.locked='1'}})
    render.textContent='取消合成';notice.textContent='正在实时录制，请勿切换页面。'
   }
   if(context){
    const dest=record?context.createMediaStreamDestination():context.destination
    if(record)stream.addTrack(dest.stream.getAudioTracks()[0])
    audio.forEach((buf,i)=>{
     const skip=Math.max(0,offset-starts[i]),length=Math.min(buf?.duration||0,rows[i].dur)-skip
     if(length<=0)return
     const source=context.createBufferSource()
     source.buffer=buf;source.connect(dest)
     source.start(context.currentTime+Math.max(0,starts[i]-offset),skip,length)
    })
   }
   if(record){
    const chunks=[],type=[context?'video/webm;codecs=vp8,opus':'video/webm;codecs=vp8','video/mp4','video/webm'].find(v=>MediaRecorder.isTypeSupported(v))
    const rec=recorder=new MediaRecorder(stream,type?{mimeType:type}:{})
    rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
    rec.onerror=()=>{if(rec===recorder){end();notice.textContent='编码失败，请尝试其他浏览器。'}}
    rec.onstop=()=>{
     if(!complete||rec!==recorder||boardSession!==session)return
     if(chunks.reduce((n,c)=>n+c.size,0)<256){notice.textContent='没有录到画面，请重试。';return}
     download(new Blob(chunks,{type:rec.mimeType}),rec.mimeType.includes('mp4')?'mp4':'webm')
     notice.textContent='草稿已生成，请在下载列表检查画面与声音。'
    }
    rec.start(500)
   }
   play.textContent='暂停'
   const origin=performance.now()
   function tick(){
    if(!root.isConnected||document.hidden){end();return}
    seek(offset+(performance.now()-origin)/1000);stream?.getVideoTracks()[0]?.requestFrame?.()
    if(pos>=total)end(true)
    else raf=requestAnimationFrame(tick)
   }
   tick()
  }catch(e){end();notice.textContent='预览或录制失败。'+e.message}
 }
 play.onclick=()=>playing?end():start(false)
 const exportReady=()=>scriptFilm()===fget('basis')||confirm('脚本有更新。继续导出当前分镜里的旧口播？取消后可先同步口播。')
 render.onclick=()=>exporting?end():exportReady()&&start(true)
 slider.oninput=()=>{end();seek(+slider.value)}
 $('#bHome').onclick=()=>{end();seek(0)}
 $('#bSrt').onclick=()=>{
  if(!exportReady())return
  const stamp=t=>{const n=Math.round(t*1000);return [Math.floor(n/3600000),Math.floor(n/60000)%60,Math.floor(n/1000)%60].map(v=>String(v).padStart(2,'0')).join(':')+','+String(n%1000).padStart(3,'0')}
  const blocks=[]
  captions.forEach((list,i)=>list.forEach((sub,j)=>{
   const at=p=>stamp(starts[i]+p*rows[i].dur/list.length)
   blocks.push([blocks.length+1,at(j)+' --> '+at(j+1),...sub].join('\r\n'))
  }))
  if(!blocks.length){notice.textContent='请先填写口播。';return}
  download(new Blob(['\uFEFF',blocks.join('\r\n\r\n')],{type:'text/plain;charset=utf-8'}),'srt')
 }
 thumbs.forEach((el,i)=>{
  draw(el.querySelector('canvas'),i,0)
  el.onclick=()=>{shotIndex=i;production()}
  el.ondragstart=e=>{drag=i;e.dataTransfer.setData('text/plain',String(i))}
  el.ondragend=()=>drag=undefined
  el.ondragover=e=>e.preventDefault()
  el.ondrop=e=>{
   e.preventDefault()
   if(exporting||drag==null||drag===i)return
   rows.splice(i,0,rows.splice(drag,1)[0]);shotIndex=i
   invalidateFilm();keepShots(rows);production()
  }
 })
 $('.rail').scrollLeft=Math.max(0,k*130-$('.rail').clientWidth/2+65)
 $('input[type=number]').onchange=e=>changeShot(k,'dur',e.target.value)
 $('#bStyle').onchange=e=>{invalidateFilm();fset('boardStyle',e.target.selectedIndex);production()}
 function edit(){
  r.ok=false;invalidateFilm();keepShots(rows)
 }
 $('#bMotion').onchange=e=>{r.zoom=!!e.target.selectedIndex;edit();production()}
 root.querySelectorAll('textarea').forEach(el=>el.oninput=()=>{
  end();r[el.dataset.field]=el.value;edit();captions[k]=cues(r)
  thumbs[k].querySelector('span').textContent=(k+1)+' · '+r.dur+'s　'+(r.visual||r.voice||'')
  draw(thumbs[k].querySelector('canvas'),k,0);seek(starts[k])
  updateFilmProgress()
 })
 root.querySelectorAll('[data-remove]').forEach(el=>el.onclick=()=>{
  const field=el.dataset.remove;boardMedia.delete(r[field]);delete r[field];edit();production()
 })
 root.querySelectorAll('[data-media]').forEach(el=>el.onchange=async()=>{
  const file=el.files[0],field=el.dataset.media
  if(!file)return
  end();notice.textContent='正在读取素材…'
  try{
   let data
   if(field==='image')data=await createImageBitmap(file)
   else{
    const audio=new AudioContext()
    try{data=await audio.decodeAudioData(await file.arrayBuffer())}finally{audio.close()}
   }
   if(boardSession!==session||!root.isConnected||el.files[0]!==file||exporting)return
   boardMedia.delete(r[field]);r[field]=Date.now()+'-'+Math.random()
   boardMedia.set(r[field],{name:file.name,data});edit();production()
  }catch{notice.textContent='无法解码，请换用 PNG、JPEG 或 WAV、MP3。'}
 })
 seek(pos)
}
