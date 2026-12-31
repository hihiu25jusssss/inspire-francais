// Public audio streamed on demand from the publisher. Imported files stay on this device.
const recordings={
 '1l':['Livre A1','INSP1_LE_AUDIO/INSP1_LE_Piste'],
 '1c':['Cahier A1','INSP1_CA_AUDIO/INSP_1_CA_PISTE'],
 '2l':['Livre A2','INSP2_LE_AUDIO/INSP2_LE_Piste'],
 '2c':['Cahier A2','INSP2_CA_AUDIO/INSP2_CA_Piste_']
}
const publisher='https://inspire.hachettefle.fr/'
const pisteNum=(k,n)=>String(n).padStart(k[1]==='l'?3:2,'0')
const streamURL=(k,n)=>publisher+'ressources/'+recordings[k][1]+pisteNum(k,n)+'.mp3'
const packKey=k=>'inspire-pack-'+k
const audioKey=(k,n)=>k[1]==='c'?'cahier-'+(+k[0]-1)+'-'+n:'livre-'+k[0]+'-'+n
const packTitle=k=>'inspire-'+k[0]+'_'+(k[1]==='c'?'cahier-d-activites':'livre-de-l-eleve')+'_audio'
const audioBanks={}
for(const [k,list] of Object.entries(audioCatalogue)){
 audioBanks[k]=list.map(([unit,title],i)=>{
  const n=i+1,lesson=Number(title.match(/Leçon (\d+)/)?.[1]),exercise=Number(title.match(/Act(?:ivité|\.)\s*(\d+)/)?.[1])
  return {n,unit,title,lesson,exercise,review:title.includes('entraîner')}
 })
}
for(const [b,lessons] of practiceData.entries())for(const [i,lesson] of lessons.entries()){
 for(const g of lesson.sources)for(const [number,track] of Object.entries(g.audio)){
  const t=audioBanks[(b+1)+'c'][track-1]
  if(!t)continue
  const label=(g.kind==='bilan'?'Bilan · Unité '+t.unit:'Leçon '+(i+1))+' · Bài '+number
  if(!t.title)t.title=label
  else if(!t.title.includes(label))t.title+=' / '+number
  t.path=lessonURLForAudio(b,i,lesson.groups.indexOf(g),number)
 }
}
function lessonURLForAudio(b,i,g,n){return 'learn/A'+(b+1)+'-'+(i+1)+'/work/'+g+'/'+n}
function livreFor(l){
 return audioBanks[(l.b+1)+'l'].filter(t=>t.lesson===l.n&&!t.review)
}
function audioSet(k,tracks,first,work=""){
 if(!tracks.length)return ''
 const nums=tracks.map(t=>t.n)
 return `<inspire-audio ${work}data-book="${k}" data-nums="${nums.join(',')}" data-first="${nums.includes(first)?first:nums[0]}"></inspire-audio>`
}
function questionTracks(l,i){
 let items=livreFor(l)
 if(l.id==='A1-1')items=items.filter(t=>[[2],[3,4],[5],[6],[7,8,9]][i]?.includes(t.n))
 else if(l.id==='A1-2')items=items.filter(t=>(i===0?[10,11]:[12]).includes(t.n))
 else if(l.id==='A1-4')items=items.filter(t=>(i===0?[16,17]:[20]).includes(t.n))
 else if(l.id==='A1-5')items=items.filter(t=>(i===0?[21,22]:[23,24]).includes(t.n))
 else if(l.id==='A2-8')items=items.filter(t=>(i===0?[41,42]:[43]).includes(t.n))
 else items=items.filter(t=>!/(Vocabulaire|Phonétique)/.test(t.title))
 return /^(Tự luyện|Video)/.test(lessonData(l).hear[i])?[]:items
}
function forQuestion(l,i){
 return audioSet((l.b+1)+'l',questionTracks(l,i))
}
function exerciseTracks(l,g,n){
 const level=l.b+1
 if(g.kind)return g.audio[n]?[audioBanks[level+'c'][g.audio[n]-1]]:[]
 const unit=audioBanks[level+'l'].filter(t=>t.unit===l.unit+1)
 if(g.review)return unit.filter(t=>t.review&&t.exercise===n)
 if(g.summary)return []
 const direct=livreFor(l).filter(t=>t.exercise===n)
 if(direct.length)return direct
 for(const [i,q] of lessonData(l).hear.entries()){
  const refs=q.match(/^Bài ([0-9– và]+)/)?.[1]||''
  for(const [,start,end] of refs.matchAll(/(\d+)(?:–(\d+))?/g)){
   if(n>=+start&&n<=+(end||start))return questionTracks(l,i)
  }
 }
 return []
}
function workAudio(l,g,n){
 const matches=exerciseTracks(l,g,n)
 const cahier=g.kind&&Object.keys(g.audio).length
 const k=(l.b+1)+(cahier?'c':'l')
 const unit=audioBanks[k].filter(t=>t.unit===l.unit+1)
 let items=cahier?unit.filter(t=>Object.values(g.audio).includes(t.n)):
  g.review?unit.filter(t=>t.review):g.summary?unit.filter(t=>t.title.startsWith('Préparation')):livreFor(l)
 if(!items.length)items=unit
 const attrs=`class="work-player" data-problem="${n}" data-matches="${matches.map(t=>t.n).join(',')}" `
 return audioSet(k,items,matches[0]?.n,attrs)
}
function audioLink(k='1l',n=2,title='Kho audio'){
 return link('audio/'+k+'/'+n,icon('headphones',17)+title,'soft')
}
const audioPacks=new Map()
function getPack(k){
 if(!audioPacks.has(k))audioPacks.set(k,tracks('get',packKey(k)).catch(()=>{audioPacks.delete(k);return null}))
 return audioPacks.get(k)
}
const shortTitle=t=>t.title||(t.unit===9?'DELF · Compréhension orale':'Unité '+t.unit)
const clockTime=n=>Math.floor(n/60)+':'+String(Math.floor(n)%60).padStart(2,'0')
function audioRate(){
 try{return [.5,.75,1,1.25].includes(+localStorage.getItem('inspire-rate'))?+localStorage.getItem('inspire-rate'):1}catch{return 1}
}
class InspireAudio extends HTMLElement{
 connectedCallback(){
  this.k=this.dataset.book
  this.n=+this.dataset.first
  this.list=this.dataset.nums.split(',').map(Number)
  this.token=0
  const k=this.k,bank=audioBanks[k]
  const work=this.dataset.problem
  const many=this.list.length>1
  const picker=many||work
  this.innerHTML=`<div class="spread track-head"><b>${icon('headphones',16)} ${recordings[k][0]}</b><span class="track-status" role="status"></span></div>
  <button class="primary track-play" type="button" disabled></button>
  ${picker?`<select class="track-picker" aria-label="Chọn piste ${recordings[k][0]}">${this.list.map(n=>`<option value="${n}">${work?recordings[k][0]+' · ':''}Piste ${pisteNum(k,n)} · ${esc(shortTitle(bank[n-1]))}</option>`).join('')}</select>`:''}
  <div class="track-caption" lang="fr"></div>
  <audio controls preload="none"></audio>
  ${work?`<button type="button" class="track-tools soft" aria-expanded="false" aria-label="Tốc độ, lặp, tệp trên máy" title="Tùy chọn nghe">${icon('settings',18)}</button>`:''}
  <div class="track-error" role="status"></div>
  <div class="track-options" ${work?'hidden':''}>
  <div class="transport">
  <button type="button" data-skip="-5" aria-label="Lùi 5 giây">−5 s</button>
  <button type="button" data-skip="5" aria-label="Tiến 5 giây">+5 s</button>
  <select class="speed" aria-label="Tốc độ phát">${[.5,.75,1,1.25].map(v=>`<option value="${v}" ${audioRate()===v?'selected':''}>${v}×</option>`).join('')}</select>
  <button type="button" class="repeat" aria-pressed="false">Lặp</button>
  <button type="button" class="segment" title="Bấm một lần để đặt A, bấm lần nữa để đặt B. Bấm tiếp để tắt lặp.">A–B</button></div>
  <details class="personal"><summary>Tệp trên máy</summary><div class="flex wrapline">
  <label class="soft">${icon('upload',15)} Chọn MP3<input hidden type="file" accept="audio/*"></label>
  <button type="button" class="forget back">Bỏ tệp</button>${link('audio/'+k+'/'+this.n,'Nhập ZIP','back')}</div><small></small></details></div>`
  this.a=this.querySelector('audio')
  this.playButton=this.querySelector('.track-play')
  this.playButton.onclick=()=>{
   if(!this.a.paused&&!this.a.error)return this.a.pause()
   if(this.a.error)this.a.load()
   this.querySelector('.track-error').textContent=''
   this.a.play().catch(err=>{
    if(err.name==='NotAllowedError')this.querySelector('.track-error').textContent='Hãy bấm phát trên thanh âm thanh.'
   })
  }
  for(const event of ['play','pause','ended','playing','waiting','error'])this.a.addEventListener(event,()=>this.playLabel())
  if(work){
   const toggle=this.querySelector('.track-tools'),options=this.querySelector('.track-options')
   toggle.onclick=()=>{
    options.hidden=!options.hidden
    toggle.setAttribute('aria-expanded',!options.hidden)
   }
  }
  this.a.onplay=()=>{
   this.a.playbackRate=+this.querySelector('.speed').value
  }
  this.a.ontimeupdate=()=>{if(this.end!=null&&this.a.currentTime>=this.end)this.a.currentTime=this.start}
  this.a.onerror=()=>{
   if(!this.isConnected||!this.a.getAttribute('src')||!this.a.error)return
   this.querySelector('.track-error').innerHTML='Chưa phát được. Kiểm tra mạng hoặc chọn tệp trên máy. '+btn("this.closest('inspire-audio').selectTrack()",'Thử lại','back')
  }
  if(picker)this.querySelector('.track-picker').onchange=e=>this.selectTrack(+e.target.value)
  this.querySelector('.speed').onchange=e=>{
   const v=this.a.playbackRate=+e.target.value
   try{localStorage.setItem('inspire-rate',v)}catch{}
   document.querySelectorAll('inspire-audio .speed').forEach(el=>el.value=v)
  }
  this.querySelectorAll('[data-skip]').forEach(el=>el.onclick=()=>{
   if(Number.isFinite(this.a.duration))this.a.currentTime=Math.max(0,Math.min(this.a.duration,this.a.currentTime+Number(el.dataset.skip)))
  })
  this.querySelector('.repeat').onclick=()=>{
   this.clearSegment()
   this.a.loop=!this.a.loop
   this.querySelector('.repeat').setAttribute('aria-pressed',this.a.loop)
  }
  this.querySelector('.segment').onclick=()=>this.segment()
  this.querySelector('input').onchange=async e=>{
   const f=e.target.files[0],num=this.n
   if(!f)return
   e.target.value=''
   try{
    await tracks('put',audioKey(k,num),f)
    refreshPlayers(k,num);toast('Đã lưu tệp trên máy.')
   }catch{
    if(this.n===num)this.use(f,'Phiên này')
    toast('Không lưu được. Tệp chỉ dùng trong phiên này.')
   }
  }
  this.querySelector('.forget').onclick=async()=>{
   const n=this.n
   try{await tracks('delete',audioKey(k,n));refreshPlayers(k,n)}catch{toast('Chưa thể bỏ tệp.')}
  }
  this.selectTrack()
 }
 playLabel(){
  const a=this.a,problem=this.dataset.problem
  const active=!a.paused&&!a.ended&&!a.error
  const related=this.dataset.matches?.split(',').includes(String(this.n))
  const action=problem?(related?'Nghe bài '+problem:'Nghe thêm'):'Nghe ngay'
  const label=active?(a.readyState<3?'Đang tải…':'Tạm dừng'):a.error?'Thử lại':a.ended?'Nghe lại':action
  this.playButton.textContent=(active?'Ⅱ  ':'▶  ')+label
  this.playButton.title=problem&&!related?'Piste tham khảo, không phải audio riêng của bài '+problem:label
 }
 disconnectedCallback(){
  this.token++
  this.a.pause()
  this.a.removeAttribute('src')
  this.a.load()
  this.release()
 }
 release(){
  if(this.localURL)URL.revokeObjectURL(this.localURL)
  this.localURL=null
 }
 clearSegment(){
  this.start=this.end=null
  this.querySelector('.segment').textContent='A–B'
  this.querySelector('.segment').setAttribute('aria-pressed',false)
 }
 segment(){
  const a=this.a,b=this.querySelector('.segment')
  if(this.end!=null)return this.clearSegment()
  if(!a.readyState)return toast('Bấm phát trước khi chọn đoạn lặp.')
  if(this.start==null){
   a.loop=false;this.querySelector('.repeat').setAttribute('aria-pressed',false)
   this.start=a.currentTime;b.textContent='A '+clockTime(this.start)+' · Đặt B'
   b.setAttribute('aria-pressed',true)
  }else if(a.currentTime>this.start+.25){
   this.end=a.currentTime;b.textContent=clockTime(this.start)+'–'+clockTime(this.end)+' ×'
   a.currentTime=this.start;a.play().catch(()=>{})
  }else{this.clearSegment();toast('Mốc B cần nằm sau mốc A. Chọn lại đoạn nghe.')}
 }
 use(file,label){
  this.release()
  this.a.src=file?(this.localURL=URL.createObjectURL(file)):streamURL(this.k,this.n)
  this.playButton.disabled=false
  this.playLabel()
  this.a.defaultPlaybackRate=+this.querySelector('.speed').value
  this.querySelector('.track-status').textContent=label
  this.querySelector('.forget').hidden=label!=='MP3 cá nhân'
  this.querySelector('.personal small').textContent=file?.name||''
 }
 async selectTrack(n=this.n){
  if(!this.list.includes(n))return
  const token=++this.token,k=this.k,details=audioBanks[k][n-1]
  this.n=n
  this.a.pause();this.a.loop=false;this.clearSegment()
  this.a.removeAttribute('src');this.a.load();this.release()
  this.querySelector('.repeat').setAttribute('aria-pressed',false)
  this.querySelector('.track-error').textContent=''
  this.playButton.disabled=true
  this.playLabel()
  this.querySelector('.track-status').textContent='Đang mở…'
  this.querySelector('.personal a').href='#audio/'+k+'/'+n
  if(this.list.length>1)this.querySelector('select').value=n
  const caption=this.querySelector('.track-caption')
  caption.textContent='Piste '+pisteNum(k,n)+' · '+shortTitle(details)
  caption.hidden=this.list.length>1&&shortTitle(details).length<26
  this.a.setAttribute('aria-label',recordings[k][0]+' · Piste '+n)
  if(this.closest('.audio-hub'))selectInLibrary(k,n)
  let file,source
  try{
   file=await tracks('get',audioKey(k,n));source='MP3 cá nhân'
   if(!file){
    const pack=await getPack(k)
    if(pack?.entries[n]){file=await unpackTrack(pack,n);source='ZIP trên máy'}
   }
  }catch{file=null}
  if(this.isConnected&&this.token===token)this.use(file,file?source:'Hachette FLE')
 }
}
customElements.define('inspire-audio',InspireAudio)
document.addEventListener('play',e=>{
 if(e.target instanceof HTMLAudioElement)document.querySelectorAll('audio').forEach(el=>{if(el!==e.target)el.pause()})
},true)
function refreshPlayers(k,n){
 document.querySelectorAll('inspire-audio').forEach(el=>{if(el.k===k&&(!n||el.n===n))el.selectTrack()})
}

// Read the central directory from the tail, then inflate only the selected MP3.
// No filesystem extraction and no upload. Recognise only the four Inspire collections.
async function readAudioPack(file){
 const tail=new DataView(await file.slice(-65557).arrayBuffer())
 let p=tail.byteLength-22
 while(p>=0&&!(tail.getUint32(p,true)===0x06054b50&&p+22+tail.getUint16(p+20,true)===tail.byteLength))p--
 if(p<0)throw Error('Không đọc được ZIP.')
 const offset=tail.getUint32(p+16,true),length=tail.getUint32(p+12,true)
 if(length>4e6||offset+length>file.size)throw Error('Chưa hỗ trợ ZIP64 hoặc ZIP bị thiếu dữ liệu.')
 const cd=new DataView(await file.slice(offset,offset+length).arrayBuffer())
 let bank
 const entries={}
 for(let i=0;i<length;){
  if(cd.getUint32(i,true)!==0x02014b50)throw Error('Danh mục ZIP không hợp lệ.')
  const nameSize=cd.getUint16(i+28,true)
  const path=new TextDecoder().decode(new Uint8Array(cd.buffer,i+46,nameSize))
  const start=cd.getUint32(i+42,true),method=cd.getUint16(i+10,true),size=cd.getUint32(i+24,true)
  const packed=cd.getUint32(i+20,true),flags=cd.getUint16(i+8,true),crc=cd.getUint32(i+16,true)
  i+=46+nameSize+cd.getUint16(i+30,true)+cd.getUint16(i+32,true)
  if(path.includes('__MACOSX'))continue
  const match=path.split('/').pop().match(/^INSP_?([12])_(CA|LE)_PISTE_?(\d{1,3})\.mp3$/i)
  if(!match)continue
  const k=match[1]+match[2][0].toLowerCase(),n=Number(match[3])
  if(!audioBanks[k][n-1])continue
  if(bank&&bank!==k||entries[n])throw Error('Hãy chọn từng bộ ZIP gốc, mỗi bộ chỉ có một tệp cho mỗi piste.')
  if(flags&1||![0,8].includes(method)||size>32000000||packed>32000000||start+packed>offset)throw Error('Piste bị hỏng, được mã hóa hoặc dùng kiểu nén chưa hỗ trợ.')
  bank=k
  entries[n]={start,packed,method,size,crc}
 }
 if(!bank)throw Error('Không thấy MP3 đúng tên của bộ Inspire 1 hoặc 2.')
 return {bank,entries,file}
}
const audioCRC=Array.from({length:256},(_,n)=>{
 for(let i=0;i<8;i++)n=n&1?(n>>>1)^0xedb88320:n>>>1
 return n
})
async function unpackTrack({entries,file},n){
 const {start,packed,method,size,crc}=entries[n]
 const header=new DataView(await file.slice(start,start+30).arrayBuffer())
 if(header.getUint32(0,true)!==0x04034b50)throw Error('ZIP không hợp lệ.')
 const p=start+30+header.getUint16(26,true)+header.getUint16(28,true)
 let stream=file.slice(p,p+packed).stream()
 if(method===8){
  if(!window.DecompressionStream)throw Error('Hãy cập nhật trình duyệt để nhập ZIP.')
  stream=stream.pipeThrough(new DecompressionStream('deflate-raw'))
 }
 const chunks=[],reader=stream.getReader()
 let total=0,checksum=-1
 while(true){
  const {value,done}=await reader.read()
  if(done)break
  total+=value.length
  if(total>size){await reader.cancel();throw Error('Sai dung lượng MP3.')}
  for(let i=0;i<value.length;i++)checksum=audioCRC[(checksum^value[i])&255]^(checksum>>>8)
  chunks.push(value)
 }
 if(total!==size||((checksum^-1)>>>0)!==crc)throw Error('MP3 trong ZIP bị lỗi.')
 return new Blob(chunks,{type:'audio/mpeg'})
}
async function importPacks(input){
 const files=Array.from(input.files),status=$('#zip-status')
 input.value='';input.disabled=true
 const results=[]
 for(const file of files){
  status.textContent='Đang kiểm tra '+file.name+'…'
  try{
   const pack=await readAudioPack(file),k=pack.bank
   await unpackTrack(pack,+Object.keys(pack.entries)[0])
   const old=await getPack(k)
   if(old&&!confirm('Thay ZIP '+recordings[k][0]+' đã lưu trên máy?'))continue
   await tracks('put',packKey(k),pack)
   audioPacks.set(k,Promise.resolve(pack))
   refreshPlayers(k);results.push(recordings[k][0]+' · '+Object.keys(pack.entries).length+' piste đã lưu')
  }catch(e){
   results.push(file.name+' · '+(e.name==='QuotaExceededError'?'Không đủ chỗ trên máy.':e.message||'Không lưu được tệp.'))
  }
 }
 input.disabled=false;status.textContent=results.join('\n')
 showPacks()
}
async function deletePack(k){
 if(!confirm('Xóa ZIP '+recordings[k][0]+' trên máy và chuyển về nghe trực tuyến?'))return
 try{
  await tracks('delete',packKey(k));audioPacks.delete(k);refreshPlayers(k)
  showPacks()
 }catch{toast('Chưa thể xóa ZIP.')}
}
async function showPacks(){
 const box=$('#saved-packs')
 if(!box)return
 const rows=await Promise.all(Object.entries(recordings).map(async([k,[name]])=>{
  const pack=await getPack(k)
  return pack?`<div class="spread wrapline"><span>${name} · ${Object.keys(pack.entries).length} piste</span>${btn("deletePack('"+k+"')",'Xóa ZIP','back')}</div>`:''
 }))
 box.innerHTML=rows.join('')
}
function selectInLibrary(k,n){
 setURL('#audio/'+k+'/'+n)
 const current=audioBanks[k][n-1],list=$('#track-list'),select=$('#audio-unit')
 if(!list)return
 $('#track-find').value=''
 if(select.value!=='all')select.value=current.unit
 renderTrackList()
 const row=list.querySelector('[aria-current]')
 if(row)list.scrollTop=Math.max(0,row.offsetTop-list.offsetTop-50)
 const l=current.lesson&&courses[+k[0]-1][current.lesson-1]
 $('#related').innerHTML=current.path?link(current.path,'Làm bài nghe '+icon('arrow-right',16),'back'):l?link(lessonURL(l)+'/listen','Mở leçon '+l.n+icon('arrow-right',16),'back'):''
}
function renderTrackList(){
 const player=$('.audio-hub inspire-audio'),list=$('#track-list')
 const term=norm($('#track-find').value),unit=$('#audio-unit').value
 const items=audioBanks[player.k].filter(t=>(unit==='all'||t.unit===+unit)&&norm(pisteNum(player.k,t.n)+' '+shortTitle(t)).includes(term))
 list.innerHTML=items.map(t=>`<button type="button" data-id="${t.n}" ${t.n===player.n?'aria-current="true"':''}><b>${pisteNum(player.k,t.n)}</b><span>${esc(shortTitle(t))}</span></button>`).join('')||'<p>Không có piste phù hợp.</p>'
}
function audioHub(k,n){
 if(!Object.hasOwn(recordings,k))k='1l'
 if(!Number.isInteger(n)||!audioBanks[k][n-1])n=2
 const bank=audioBanks[k],id=bank[n-1].unit
 main.innerHTML=back('books','Thư viện')+`<h1>Kho audio</h1><p>Nhấn ▶ để nghe từ Hachette FLE. Chỉ piste được phát mới tải về.</p>
 <div class="flex wrapline bank-tabs">${Object.entries(recordings).map(([book,[name]])=>link('audio/'+book+'/2',name+' · '+audioBanks[book].length,k===book?'primary':'soft')).join('')}</div>
 <div class="cols audio-hub">
 <div>
 <section class="card pad" id="hub-player"><h3>${recordings[k][0]} · ${bank.length} piste</h3><div id="hub-slot"></div><div id="related"></div>
 <a class="back" href="${publisher+packTitle(k).replace('_audio','_fr.html')}" target="_blank" rel="noopener noreferrer">Nguồn Hachette FLE ${icon('external-link',14)}</a></section>
 <section class="card pad packs"><h3>Nghe ngoại tuyến</h3>
 <p>Chọn một hoặc cả bốn ZIP gốc của Inspire. Tệp được giữ riêng trong trình duyệt và không nằm trong bản sao JSON.</p>
 <label class="primary">${icon('upload')} Nhập ZIP<input type="file" hidden accept=".zip,application/zip" multiple onchange="importPacks(this)"></label>
 <div role="status" id="zip-status"></div><div id="saved-packs"></div></section></div>
 <section class="card pad bank-list"><div class="flex wrapline"><select id="audio-unit" aria-label="Lọc theo chương" onchange="renderTrackList()">
 <option value="all">Tất cả</option>${[...new Set(bank.map(t=>t.unit))].map(u=>`<option ${u===id?'selected':''} value="${u}">${u===0?'Giới thiệu':u===9?'DELF':'Unité '+u}</option>`).join('')}</select>
 <input id="track-find" type="search" placeholder="Tìm số piste, tên bài…" aria-label="Tìm piste" oninput="document.querySelector('#audio-unit').value='all';renderTrackList()"></div>
 <div id="track-list"></div></section></div>`
 $('#hub-slot').innerHTML=audioSet(k,bank,n)
 $('#track-list').onclick=e=>{
  const row=e.target.closest('[data-id]')
  if(!row)return
  const player=$('.audio-hub inspire-audio')
  player.selectTrack(+row.dataset.id)
  if(player.getBoundingClientRect().top<0)player.scrollIntoView({block:'center'})
 }
 showPacks()
}
