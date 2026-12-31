const $=s=>document.querySelector(s), main=$('main'), dialog=$('dialog'), all=courses.flat()
const icon=(n,s=19)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-${n}">${iconShapes[n]||''}</svg>`
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const norm=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d').replaceAll('œ','oe').replaceAll('’',"'").trim()
const unitvi=[['Khám phá tiếng Pháp','Bắt đầu giao tiếp','Làm quen với nhau','Lên kế hoạch đi chơi','Cuộc sống hằng ngày','Chia sẻ trải nghiệm','Bày tỏ quan điểm','Học tập và việc làm'],['Tạo dựng mối quan hệ','Nói về bản thân','Phong cách sống','Dự định tương lai','Chia sẻ câu chuyện','Tham gia cộng đồng','Phản hồi và tranh luận','Du lịch và khám phá']]
// Keep the original key so existing Inspire learners retain their data.
const key='inspire-study-v1', recoveryKey=key+'-recovery'
const lessonsByID=new Map(all.map(l=>[l.id,l]))
const wordIDs=new Set(all.flatMap(l=>l.words.map((_,i)=>l.id+'-'+i)))
const isMap=x=>x&&typeof x==='object'&&!Array.isArray(x)
const validTab=t=>['study','work','quiz','note','listen','cards'].includes(t)
const intIn=(x,max)=>Number.isInteger(x)&&x>=0&&x<max
function parseState(raw){
 const x=JSON.parse(raw)
 if(!isMap(x)||!['notes','saved','known','done','scores'].every(k=>isMap(x[k])))throw Error('Không phải bản sao Inspire')
 const s={done:{},notes:{},saved:{},known:{},scores:{},decks:{},attempts:{},pages:{},responses:{},dictionary:{},version:4}
 for(const k of ['notes','saved','known','done','scores','decks','attempts','pages']){
  if(x[k]===undefined)continue
  if(!isMap(x[k]))throw Error(k)
  for(const [id,v] of Object.entries(x[k])){
   const l=lessonsByID.get(id)
   if(k==='pages'){
    if(!['0','1','2','3'].includes(id)||!Number.isInteger(v)||!intIn(v-1,[146,163,128,120][id]))throw Error(k)
   }else if(k==='saved'||k==='known'){
    if(!wordIDs.has(id)||typeof v!=='boolean')throw Error(k)
   }else if(!l)throw Error('Bài học không tồn tại')
   else if(k==='notes'&&typeof v!=='string'||k==='done'&&typeof v!=='boolean'||k==='scores'&&!intIn(v,101)||k==='decks'&&!intIn(v,l.words.length))throw Error(k)
   else if(k==='attempts'){
    if(!isMap(v)||!intIn(v.seed,2**32)||!Array.isArray(v.choices)||v.choices.length>l.words.length+1||!v.choices.every(n=>intIn(n,3)))throw Error(k)
    s.attempts[id]={seed:v.seed,choices:v.choices}
    continue
   }
   s[k][id]=v
  }
 }
 if(x.responses!==undefined){
  if(!isMap(x.responses))throw Error('Bài tập không hợp lệ')
  for(const [id,answer] of Object.entries(x.responses)){
   if(!lessonsByID.has(id.split(':')[0])||!/^A[12]-[0-9]+:[a-z0-9-]+$/.test(id)||typeof answer!=='string')throw Error('Bài làm không hợp lệ')
   s.responses[id]=answer
  }
 }
 if(isMap(x.dictionary)){
  for(const [k,t] of Object.entries(x.dictionary)){
   if(/^(fr|vi):.{1,100}$/u.test(k)&&intIn(t,8640000000000000))s.dictionary[k]=t
  }
 }
 if(['fr','vi'].includes(x.dictLang))s.dictLang=x.dictLang
 if(lessonsByID.has(x.last))s.last=x.last
 if(typeof x.lastWork==='string'&&/^learn\/A[12]-\d+\/work\/\d+\/\d+$/.test(x.lastWork))s.lastWork=x.lastWork
 if(validTab(x.tab))s.tab=x.tab
 if(intIn(x.updated,8640000000000000))s.updated=x.updated
 s.large=x.large===true
 s.reduce=x.reduce===true
 if(['light','dark'].includes(x.theme))s.theme=x.theme
 return s
}
const spring=window.CSS?.supports('transition-timing-function','linear(0,1)')?'linear(0,0.0445,0.1503,0.2847,0.4257,0.5591,0.6769,0.7754,0.854,0.9141,0.9579,0.9881,1.0075,1.0188,1.0241,1.0254,1.0241,1.0213,1.0178,1.0143,1.0109,1.008,1.0055,1.0036,1.0021,1.001,1.0003,0.9998,0.9995,0.9994,1)':'cubic-bezier(.2,.9,.3,1)'
const lessMotion=matchMedia('(prefers-reduced-motion: reduce)')
const calm=()=>!!st.reduce||lessMotion.matches
const moves={enter:['translateY(9px)',360],slide:['translateX(22px)',400],backward:['translateX(-22px)',400],rise:['translateY(14px) scale(.95)',400],pop:['scale(.45)',480]}
function motion(el,type){
 if(!el?.animate||calm())return
 const [start,duration]=moves[type]
 el.getAnimations().forEach(a=>a.cancel())
 el.animate([{transform:start},{transform:'none'}],{duration,easing:spring})
 if(type!=='pop')el.animate([{opacity:.25},{opacity:1}],{duration:160,easing:'ease-out'})
}
let timer,pendingSave,saveError=false,recovered=false,dirty=false,baseline
function toast(msg){$('#toast').textContent=msg;$('#toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('show'),2600)}
function readState(){
 for(const k of [key,recoveryKey]){
  try{
   const raw=localStorage.getItem(k)
   if(!raw)continue
   const data=parseState(raw)
   recovered=k===recoveryKey
   return data
  }catch{saveError=true}
 }
 return parseState('{"notes":{},"saved":{},"known":{},"done":{},"scores":{}}')
}
let st=readState()
baseline=structuredClone(st)
function timeSaved(){
 return saveError?'Chưa lưu được · Hãy sao lưu tệp':dirty?'Đang lưu…':st.updated?'Đã lưu trên máy · '+new Date(st.updated).toLocaleTimeString('vi-VN'):'Tự lưu trên máy này'
}
function updateStatus(){
 document.querySelectorAll('.save-status').forEach(el=>el.textContent=timeSaved())
 document.body.classList.toggle('save-error',saveError);refreshTask()
}
function editNote(id,value){
 st.notes[id]=value;dirty=true;updateStatus()
 clearTimeout(pendingSave)
 pendingSave=setTimeout(()=>save(),300)
}
// Apply local changes on top of unrelated updates from other tabs.
function mergeLatest(latest){
 for(const k of Object.keys(st)){
  if(isMap(st[k])){
   for(const id of new Set([...Object.keys(latest[k]),...Object.keys(baseline[k])])){
    if(JSON.stringify(st[k][id])!==JSON.stringify(baseline[k][id]))continue
    if(id in latest[k])st[k][id]=latest[k][id]
    else delete st[k][id]
   }
  }else if(st[k]===baseline[k]&&k in latest)st[k]=latest[k]
 }
}
function save(replace=false){
 clearTimeout(pendingSave)
 try{
  const old=localStorage.getItem(key)
  let previous
  try{if(old)previous=parseState(old)}catch{}
  if(previous&&!replace&&previous.updated!==baseline.updated)mergeLatest(previous)
  st.updated=Math.max(Date.now(),(previous?.updated||0)+1)
  if(previous){try{localStorage.setItem(recoveryKey,old)}catch{}}
  localStorage.setItem(key,JSON.stringify(st))
  baseline=structuredClone(st)
  dirty=saveError=false
 }catch{dirty=saveError=true;toast('Không thể lưu trên máy. Hãy xuất bản sao ở Cài đặt.')}
 updateStatus()
 return !saveError
}
function flush(){if(dirty)save()}
window.addEventListener('pagehide',flush)
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()})
window.addEventListener('storage',e=>{
 if(e.key!==key||!e.newValue||dirty)return
 try{
  st=parseState(e.newValue)
  baseline=structuredClone(st)
  resize();updateStatus()
  if($('#shelf'))dictShelf()
  if(!dialog.open&&!section&&!$('.paper')&&!$('#query')?.value&&!$('.face'))render()
 }catch{}
})
function settings(){
 flush()
 dialog.innerHTML=`<div class="spread"><h2>Cài đặt</h2>${btn('dialog.close()',icon('x'),'round','Đóng')}</div>
 <p class="save-status" role="status">${timeSaved()}</p>
 <div class="spread wrapline"><span>Giao diện</span><div class="choice" role="group" aria-label="Giao diện"><span class="pill"></span>${[['','Theo máy'],['light','Sáng'],['dark','Tối']].map(([id,text])=>`<button type="button" onclick="setTheme('${id}')" data-look="${id}" aria-pressed="${(st.theme||'')===id}" class="${(st.theme||'')===id?'active':''}">${text}</button>`).join('')}</div></div>
 <label class="spread pref">Chữ lớn hơn <input type="checkbox" role="switch" ${st.large?'checked':''} onchange="st.large=this.checked;resize();save()"></label>
 <label class="spread pref">Giảm chuyển động <input type="checkbox" role="switch" ${st.reduce?'checked':''} onchange="st.reduce=this.checked;resize();save()"></label>
 <hr><div id="app-box">${appBox()}</div>
 <hr><h3>Sao lưu tiến độ</h3>
 <p>${count(all)}/63 bài · ${Object.values(st.notes).filter(v=>v.trim()).length} ghi chú · ${Object.values(st.saved).filter(Boolean).length} từ đã lưu</p>
 <div class="flex wrapline">${btn('backup()',icon('download')+' Xuất bản sao','primary')}<label class="soft">Nhập bản sao<input type="file" accept=".json" hidden onchange="restore(this.files[0]);this.value=''"></label></div>
 <p class="muted">Mỗi trình duyệt và địa chỉ web có vùng lưu riêng. Khi đổi máy, hãy xuất tệp JSON ở máy cũ rồi nhập ở máy mới. Audio lưu riêng trên máy.</p>
 ${previousImport()?btn('undoImport()','Khôi phục dữ liệu trước lần nhập gần nhất','back'):''}
 <p id="import-status" role="status"></p>`
 dialog.showModal();placePill($('.choice'));countBooks()
}
function setTheme(id){
 if(id)st.theme=id
 else delete st.theme
 save();resize()
 document.querySelectorAll('[data-look]').forEach(b=>{const on=b.dataset.look===id;b.classList.toggle('active',on);b.setAttribute('aria-pressed',on)})
 placePill($('.choice'),true)
}
const systemDark=matchMedia('(prefers-color-scheme: dark)')
systemDark.addEventListener('change',()=>resize())
function resize(){
 const root=document.documentElement,dark=st.theme?st.theme==='dark':systemDark.matches
 root.style.fontSize=st.large?'18px':'16px'
 root.classList.toggle('reduce',st.reduce)
 root.dataset.theme=dark?'dark':'light'
 $('meta[name=theme-color]').content=dark?'#172136':'#ffffff'
}
function backup(){
 flush()
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(st)],{type:'application/json'}))
 a.download='Inspire-'+new Date().toISOString().slice(0,10)+'.json'
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function previousImport(){
 try{return parseState(localStorage.getItem(key+'-before-import'))}catch{return null}
}
function undoImport(){
 const previous=previousImport()
 if(!previous||!confirm('Quay lại dữ liệu học trước lần nhập gần nhất?'))return
 const current=st
 st=previous
 if(!save(true)){st=current;updateStatus();return}
 localStorage.removeItem(key+'-before-import')
 render()
 toast('Đã khôi phục dữ liệu trước khi nhập.')
}
async function restore(f){
 if(!f)return
 try{
  const next=parseState(await f.text())
  if(!confirm('Nhập bản sao có '+countImported(next)+' bài đã hoàn thành và thay dữ liệu học hiện tại?'))return
  const old=st
  try{localStorage.setItem(key+'-before-import',JSON.stringify(old))}catch{
   $('#import-status').textContent='Không lưu được bản dự phòng. Hãy xuất dữ liệu hiện tại trước.'
   return
  }
  st=next
  if(!save(true)){
   st=old;dirty=false
   $('#import-status').textContent='Không đủ chỗ lưu. Dữ liệu hiện tại được giữ nguyên.'
   return
  }
  dialog.close();render();toast('Đã nhập bản sao.')
 }catch{$('#import-status').textContent='Bản sao không hợp lệ. Dữ liệu hiện tại được giữ nguyên.'}
}
function countImported(x){return Object.values(x.done).filter(Boolean).length}
const link=(url,text,cls='')=>`<a class="${cls}" href="#${url}">${text}</a>`
const btn=(action,text,cls='',label='')=>`<button type="button" onclick="${action}" class="${cls}" ${label?'aria-label="'+label+'" title="'+label+'"':''}>${text}</button>`
const group=(b,u)=>courses[b].filter(l=>l.unit==u), count=ls=>ls.filter(l=>st.done[l.id]).length
const img=(b,u)=>'img/u'+(Number(b)+1)+u+'.webp'
const label=l=>`A${l.b+1} · Unité ${l.unit+1} · Leçon ${l.n}`
const lessonURL=l=>'learn/'+l.id
const prog=ls=>`<div class="bar"><div data-bar="${ls[0].b}-${ls[0].unit}" style="width:${100*count(ls)/ls.length}%"></div></div>`
const nav=[['home','layout-grid','Tổng quan'],['practice','book-check','Bài tập'],['words','layers','Từ vựng'],['dictionary','book-a','Từ điển'],['notes','notebook-pen','Sổ tay'],['books','library-big','Thư viện']]
function header(part){
 const box=$('header')
 if(!box.firstChild){
  box.innerHTML=`${link('home','<span class="flag"></span><span class="word">Inspire<span class="dot">.</span></span>','brand')}<nav aria-label="Mục chính"><span class="pill"></span>${nav.map(([id,ic,text])=>link(id,icon(ic,20)+'<span>'+text+'</span>')).join('')}</nav><div class="tools">${btn('install()',icon('monitor-down',20)+'<span>Cài ứng dụng</span>','tool get')}${btn('settings()',icon('settings',20)+'<span>Cài đặt</span>','tool','Cài đặt')}</div>`
  appChanged()
 }
 document.querySelectorAll('nav a').forEach((a,i)=>{const on=nav[i][0]===part;a.classList.toggle('active',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')})
 placePill($('nav'),true)
}
// Moves the highlight behind the active item. Lists that are drawn again pass where it was.
function placePill(box,glide=false,from){
 const pill=box?.querySelector('.pill'),on=box?.querySelector('.active')
 if(!pill)return
 pill.hidden=!on
 if(!on)return
 const put=r=>Object.assign(pill.style,{width:r[2]+'px',height:r[3]+'px',transform:`translate(${r[0]}px,${r[1]}px)`})
 const to=[on.offsetLeft,on.offsetTop,on.offsetWidth,on.offsetHeight]
 pill.classList.toggle('ready',glide&&!!pill.dataset.set)
 if(from){pill.classList.remove('ready');put(from);pill.offsetWidth;pill.classList.add('ready')}
 put(to);pill.dataset.set=1
 return to
}
const settle=()=>document.querySelectorAll('.pill').forEach(p=>placePill(p.parentNode))
window.addEventListener('resize',settle)
document.fonts?.ready.then(settle)
// Progress bars grow from the value last seen, so a change is noticeable.
const barSeen={}
function bars(){
 document.querySelectorAll('[data-bar]').forEach(el=>{
  const id=el.dataset.bar,now=parseFloat(el.style.width),old=barSeen[id]
  barSeen[id]=now
  if(old!==undefined&&old!==now&&calm()===false)el.animate([{width:old+'%'},{width:now+'%'}],{duration:600,easing:spring})
 })
}
function hero(){
 const l=all.slice(Math.max(0,all.findIndex(x=>x.id===st.last))).find(x=>!st.done[x.id])||all.find(l=>!st.done[l.id])||all[0]
 return `<section class="hero"><div class="copy"><div class="eyebrow">${icon('book-open',17)} INSPIRE ${l.b+1} <b>·</b> UNITÉ ${l.unit+1} <b>·</b> LEÇON ${l.n}</div><h1 class="${l.name.length>18?'long':''}">${l.name}</h1><p>${l.vi}</p>${link(st.tab==='work'&&st.lastWork?.startsWith(lessonURL(l)+'/')?st.lastWork:lessonURL(l)+(st.last===l.id&&st.tab?'/'+st.tab:''),(count(all)==63?'Ôn lại bài':st.last?'Tiếp tục học':'Bắt đầu học')+icon('arrow-right',18),'primary')}</div>
 <div class="collage" aria-hidden="true"><svg class="flight" viewBox="0 0 238 164" fill="none"><path stroke="currentColor" stroke-width="1.7" stroke-dasharray="5 5" d="M0 135C60 183 155 68 98 73C40 81 115 168 190 39"/><path d="M163 30L223 9L196 61L186 40Z" fill="#fff" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><path d="M186 40L223 9L178 35L175 53Z" fill="#7495d8" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>
 <div class="photo one"><img src="img/tour.jpg" alt=""></div><div class="photo two"><img src="${l.b===0&&l.n===1?'img/soir.jpg':img(l.b,l.unit)}" alt=""></div>
 <div class="stamp"><svg viewBox="0 0 130 90"><circle cx="46" cy="45" r="41"/><circle cx="46" cy="45" r="32" stroke-dasharray="2 2"/><path d="M62 37q10 -6 32 0t32 0m-64 8q10 -6 32 0t32 0m-64 8q10 -6 32 0t32 0"/><text x="46" y="29">PARIS</text><text x="46" y="68">FRANCE</text></svg>${icon('heart',21)}</div></div></section>`
}
function catalog(b){
 const book=courses[b]
 return `<section class="catalog"><div class="spread"><h2>Inspire ${b+1} <span class="level l${b}">A${b+1}</span></h2><span class="sub">${count(book)}/${book.length} bài hoàn thành</span></div><div class="grid">${titles[b].map((t,u)=>{
 const ls=group(b,u)
 return link('unit/'+b+'/'+u,`<img loading="lazy" src="${img(b,u)}" alt=""><div class="grow"><div class="spread"><small class="tag">Unité ${u+1}</small><small>${count(ls)}/${ls.length} bài</small></div><h3>${t}</h3><p>${unitvi[b][u]}</p>${prog(ls)}</div>`,'unit card')
 }).join('')}</div></section>`
}
function searchbox(placeholder,fn){return `<div class="search flex">${icon('search',21)}<input id="query" type="search" oninput="${fn}(this.value)" placeholder="${placeholder}" aria-label="${placeholder}"><kbd>/</kbd></div>`}
function home(){
 main.innerHTML=hero()+searchbox('Tìm bài học, chủ đề hoặc từ vựng trong cả hai sách…','look')+'<div id="result"></div>';look('')
}
const lessonTexts=new Map()
function lessonText(l){
 if(!lessonTexts.has(l))lessonTexts.set(l,norm([label(l),titles[l.b][l.unit],unitvi[l.b][l.unit],l.name,l.vi,l.words.flat().join(' '),...lessonData(l).topics.flatMap(t=>[t.title,t.why,...t.examples.flatMap(e=>[e.text,e.translation])].map(s=>s.replace(/[\[\]]/g,''))),l.tip,l.tr].join(' ')))
 return lessonTexts.get(l)
}
function look(q){
 let term=norm(q),found=term?all.filter(l=>lessonText(l).includes(term)):[]
 $('#result').innerHTML=term?`<h2>${found.length} bài học phù hợp</h2>`+list(found,true):catalog(0)+catalog(1)
}
function list(ls,detail=false){
 return '<div class="list">'+ls.map(l=>link(lessonURL(l),`<span class="num ${st.done[l.id]?'ok':''}">${st.done[l.id]?icon('check'):l.n}</span><div class="grow"><small>${detail?label(l):'Leçon '+l.n}</small><h3>${l.name}</h3><p>${l.vi}</p></div>${st.scores[l.id]!=null?'<small>'+esc(st.scores[l.id])+'%</small>':''}${icon('chevron-right')}`,'row card')).join('')+'</div>'
}
const back=(url='home',text='Tổng quan')=>link(url,icon('arrow-left',17)+text,'back')
function unit(b,u){
 let ls=group(b,u),l=ls.find(l=>!st.done[l.id])||ls[0],p=starts[b][u]
 main.innerHTML=back()+`<div class="unithead card"><img src="${img(b,u)}" alt=""><div><div class="eyebrow">INSPIRE ${b+1} · A${b+1} · UNITÉ ${u+1}</div><h1>${titles[b][u]}</h1><p>${unitvi[b][u]} · ${count(ls)}/${ls.length} bài</p>${link(lessonURL(l),count(ls)==ls.length?'Ôn lại':'Vào học '+icon('arrow-right'),'primary')}</div></div><h2>Các bài học</h2>`+list(ls)+`<h2>Thực hành theo sách</h2><div class="flex wrapline">${link('practice/'+b+'/'+u,icon('book-check',16)+' Bài tập chương','primary')}${pageLink(b,p,'Trang mở đầu')}${!b&&!u?'':pageLink(b,p+9,'S’entraîner')}${pageLink(b,p+(!b&&!u?7:11),'Faites le point')}${(b||u?pageLink(b,b?158+Math.floor(u/2):137+u,'Tra đáp án'):'')}</div>`
}
const pageLink=(b,p,t)=>link('read/'+b+'/'+p,icon('book-open',16)+t,'soft')
let cur,section,idx=0,flip=false,deck=[],quiz=[],step,miss,locked,session=''
const tabs=[['study','book-open','Lý thuyết'],['work','book-check','Bài tập'],['listen','headphones','Nghe'],['cards','layers','Thẻ từ'],['quiz','list-checks','Trắc nghiệm'],['note','pencil-line','Ghi chú']]
function learn(l,tab,groupNo,taskNo){
 cur=l;section=validTab(tab)?tab:'study'
 if(st.last!==l.id||st.tab!==section){st.last=l.id;st.tab=section;save()}
 const url=lessonURL(l)
 main.innerHTML=back('unit/'+l.b+'/'+l.unit,'Unité '+(l.unit+1)+' · '+titles[l.b][l.unit])+`<div class="spread wrapline"><div><small>${label(l)}</small><h1>${l.name}</h1><p>${l.vi}</p></div>${pageLink(l.b,l.page,'Mở sách')}</div><div class="tabs"><span class="pill"></span>${tabs.map(([id,ic,name])=>link(url+'/'+id,icon(ic,17)+name,section===id?'active':'')).join('')}</div><div id="pane"></div><div class="spread foot wrapline">${btn('complete()',icon(st.done[l.id]?'circle-check':'circle')+(st.done[l.id]?'Đã hoàn thành':'Đánh dấu hoàn thành'),'soft')} ${all[all.indexOf(l)+1]?link(lessonURL(all[all.indexOf(l)+1]),'Bài kế tiếp '+icon('arrow-right',17),'back'):link('home','Về tổng quan','back')}</div>`
 if(tab==='work')workbook(l,groupNo,taskNo)
 else if(tab==='cards')startDeck(words([l]))
 else if(tab==='quiz')startQuiz(l,null,true)
 else if(tab==='listen')listen(l)
 else if(tab==='note')$('#pane').innerHTML=note(l)
 else study(l)
}
function complete(){
 st.done[cur.id]=!st.done[cur.id];if(save())toast(st.done[cur.id]?'Bravo ! Đã lưu tiến độ.':'Đã bỏ dấu hoàn thành.')
 $('.foot button').innerHTML=icon(st.done[cur.id]?'circle-check':'circle')+(st.done[cur.id]?'Đã hoàn thành':'Đánh dấu hoàn thành')
 if(st.done[cur.id])motion($('.foot button svg'),'pop')
}
function page(b,p){return 'pages/A'+(b+1)+'/'+p+'.webp'}
// Small copies for previews. Regenerate one if its scanned page changes.
const thumb=path=>'thumbs/'+path
function scans(l){return `<div class="scans">${[l.page,l.page+1].map(p=>link('read/'+l.b+'/'+p,`<img loading="lazy" alt="Mở trang PDF ${p}" src="${thumb(page(l.b,p))}"><small>PDF ${p} ${icon('zoom-in',16)}</small>`)).join('')}</div>`}
function note(l){return `<div class="card pad"><h3>${l.vi}</h3><p>Ghi câu tự đặt, đáp án trong sách hoặc nội dung nghe được. Tự lưu trên máy này.</p><textarea aria-label="Ghi chú" placeholder="Viết ở đây…" oninput="editNote('${l.id}',this.value)">${esc(st.notes[l.id])}</textarea><small role="status" class="save-status">${timeSaved()}</small></div>`}
function notes(){
 let ls=all.filter(l=>st.notes[l.id]?.trim())
 main.innerHTML='<h1>Sổ tay</h1><p>Ghi chú theo bài và những từ bạn đã đánh dấu.</p><h2>Ghi chú của tôi</h2>'+(ls.length?'<div class="grid">'+ls.map(l=>link(lessonURL(l)+'/note',`<small>${label(l)}</small><h3>${l.name}</h3><p class="cut">${esc(st.notes[l.id])}</p>`,'card pad')).join('')+'</div>':empty('Mở Ghi chú trong bài học để viết câu đầu tiên.'))+'<h2>Từ đã lưu</h2>'+wordlist(words(all).filter(w=>st.saved[w.id]))
}
const empty=msg=>'<div class="card pad">'+msg+'</div>'
const words=ls=>ls.flatMap(l=>l.words.map(([fr,vi],i)=>({fr,vi,l,id:l.id+'-'+i})))
function star(id){return btn(`toggleStar('${id}',this)`,icon('bookmark',18),'star '+(st.saved[id]?'marked':''),'Lưu hoặc bỏ lưu từ')}
function toggleStar(id,el){
 st.saved[id]=!st.saved[id];save();el.classList.toggle('marked',!!st.saved[id]);if(st.saved[id])motion(el.firstChild,'pop')
 if(location.hash==='#notes')render()
 else if($('#filter')?.value==='saved')filterWords()
}
function wordlist(ws){
 return ws.length?'<div class="wordlist card">'+ws.map(w=>`<div class="row"><b>${link(dictPath('fr',w.fr),esc(w.fr),'quick-lookup')}</b><span>${link(dictPath('vi',w.vi),esc(w.vi),'quick-lookup')}</span>${section==='study'?'':link(lessonURL(w.l),'A'+(w.l.b+1)+' · L'+w.l.n,'muted')}${star(w.id)}</div>`).join('')+'</div>':empty('Chưa có từ nào. Dùng biểu tượng đánh dấu bên cạnh từ để lưu.')
}
let selectedWords=[]
function vocabulary(){
 main.innerHTML=`<div class="spread wrapline"><h1>Từ vựng</h1>${link('dictionary',icon('book-a',17)+' Tra từ điển','soft')}</div><p>Ôn theo bài học, tìm nghĩa hoặc tạo bộ thẻ từ đã lưu.</p><div class="filters flex wrapline"><select aria-label="Lọc từ" id="filter" onchange="filterWords()"><option value="all">Tất cả từ</option><option value="saved">Đã lưu</option><option value="new">Chưa thuộc</option><option value="known">Đã thuộc</option>${courses.map((c,b)=>'<optgroup label="Inspire '+(b+1)+'"><option value="b'+b+'">Toàn bộ A'+(b+1)+'</option>'+c.map(l=>`<option value="${l.id}">A${b+1} · ${l.n}. ${l.name}</option>`).join('')+'</optgroup>').join('')}</select>${searchbox('Tìm từ tiếng Pháp, tiếng Việt…','filterWords')}${btn('startDeck(selectedWords)',icon('layers')+' Học thẻ','primary','Học thẻ từ')}</div><div id="pane"></div>`;filterWords()
}
function filterWords(){
 let f=$('#filter').value,q=norm($('#query').value)
 selectedWords=words(all).filter(w=>(f==='all'||f===w.l.id||f==='b'+w.l.b||f==='known'&&st.known[w.id]||f==='new'&&!st.known[w.id]||f==='saved'&&st.saved[w.id])&&norm(w.fr+' '+w.vi).includes(q))
 $('#pane').innerHTML='<small>'+selectedWords.length+' mục</small>'+wordlist(selectedWords)
}
function startDeck(ws){
 if(!ws.length)return toast('Không có từ để ôn.')
 document.activeElement?.blur()
 deck=ws;idx=section==='cards'?st.decks[cur.id]||0:0;flip=false;drawCard()
}
function moveCard(d,known){
 if(known!==undefined)st.known[deck[idx].id]=known
 idx=(idx+d+deck.length)%deck.length
 if(section==='cards')st.decks[cur.id]=idx
 if(section==='cards'||known!==undefined)save()
 flip=false;drawCard();motion($('.face'),known!==undefined?'rise':d>0?'slide':'backward')
}
function drawCard(){
 const w=deck[idx],l=w.l,wi=l.words.findIndex(pair=>pair[0]===w.fr)
 const visual=l.id==='A1-1'?'img/'+(wi>=5?'obj'+(wi-5):['saluer','soir','salut','bonjour','saluer'][wi])+'.jpg':img(l.b,l.unit)
 $('#pane').innerHTML=`<div class="card pad trainer"><div class="spread"><small>${label(l)} · ${idx+1}/${deck.length}</small>${star(w.id)}</div><div class="bar"><div data-bar="deck" style="width:${100*(idx+1)/deck.length}%"></div></div><div class="stage"><button class="face" onclick="flipCard()"><img class="${wi>=5?'object':''}" src="${visual}" alt="" draggable="false"><h1>${flip?w.vi:w.fr}</h1><p>${flip?w.fr:'Chạm để xem nghĩa'}</p></button></div><div class="spread"><small>${st.known[w.id]?'Đã thuộc':'Đang học'}</small>${section==='cards'?link(lessonURL(l)+'/quiz','Luyện tập →','back'):btn('filterWords()','Về danh sách','back')}</div><div class="flex controls">${btn('moveCard(-1)',icon('arrow-left'),'round','Thẻ trước')}${btn('moveCard(1,false)','Ôn lại','soft')}${btn('moveCard(1,true)','Đã thuộc','primary')}${btn('moveCard(1)',icon('arrow-right'),'round','Thẻ sau')}</div><p class="keys muted"><kbd>Space</kbd> lật · <kbd>←</kbd> <kbd>→</kbd> chuyển thẻ · <kbd>1</kbd> ôn lại · <kbd>2</kbd> đã thuộc</p></div>`
 swipe($('.face'));bars()
}
function flipCard(){
 const face=$('.face')
 if(face.dataset.dragged){delete face.dataset.dragged;return}
 flip=!flip
 const w=deck[idx],turn=()=>{
  if(!face.isConnected||deck[idx]!==w)return
  face.querySelector('h1').textContent=flip?w.vi:w.fr
  face.querySelector('p').textContent=flip?w.fr:'Chạm để xem nghĩa'
 }
 if(calm()||!face.animate)return turn()
 face.getAnimations().forEach(a=>a.cancel())
 face.animate([{transform:'none'},{transform:'rotateY(88deg)'}],{duration:110,easing:'ease-in'}).onfinish=()=>{
  turn();face.animate([{transform:'rotateY(-88deg)'},{transform:'none'}],{duration:440,easing:spring})
 }
}
// Drag a card right when it is known, left to see it again.
function swipe(face){
 let x,y,start,dx=0,held=false,moving=false
 face.onpointerdown=e=>{if(e.button)return;x=e.clientX;y=e.clientY;start=e.timeStamp;dx=0;held=true;moving=false;delete face.dataset.dragged}
 face.onpointermove=e=>{
  if(!held)return
  dx=e.clientX-x
  if(!moving){
   if(Math.abs(dx)<10||Math.abs(dx)<Math.abs(e.clientY-y))return
   moving=true;face.dataset.dragged=1;face.getAnimations().forEach(a=>a.cancel());face.setPointerCapture(e.pointerId)
  }
  face.dataset.side=dx>0?'known':'again'
  face.style.setProperty('--pull',Math.min(1,Math.abs(dx)/100))
  face.style.transform=`translateX(${dx}px) rotate(${dx/32}deg)`
 }
 face.onpointerup=face.onpointercancel=e=>{
  if(!held)return
  held=false
  if(!moving)return
  const at=face.style.transform,fast=Math.abs(dx)/Math.max(1,e.timeStamp-start)>.55&&Math.abs(dx)>36
  face.style.transform='';face.style.setProperty('--pull',0)
  if(e.type==='pointerup'&&(Math.abs(dx)>110||fast)){
   const known=dx>0,next=()=>moveCard(1,known)
   if(calm())return next()
   face.animate([{transform:at,opacity:1},{transform:`translateX(${known?115:-115}%) rotate(${known?13:-13}deg)`,opacity:0}],{duration:170,easing:'ease-out',fill:'forwards'}).onfinish=next
  }else if(!calm())face.animate([{transform:at},{transform:'none'}],{duration:460,easing:spring})
  setTimeout(()=>delete face.dataset.dragged,80)
 }
}
function shuffled(a,random=Math.random){
 a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a
}
function startQuiz(l,retry,resume=false){
 const prior=resume&&st.attempts[l.id]
 const attempt=prior||{seed:Math.floor(Math.random()*2**32),choices:[]}
 let seed=attempt.seed
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32)
 if(!retry)st.attempts[l.id]=attempt

 quiz=retry||[...shuffled(l.words,random).map(([fr,vi],i)=>{
 let side=i%2,ans=side?fr:vi
 return {q:side?vi:fr,opts:[ans,...shuffled(l.words.map(w=>w[1-side]).filter(x=>x!==ans),random).slice(0,2)],hint:fr+' · '+vi}
 }),{q:l.prompt,opts:l.opts,hint:l.tip,gap:true}]
 quiz=quiz.map(q=>({...q,order:shuffled([0,1,2],random)}))
 step=attempt.choices.length;miss=quiz.slice(0,step).filter((q,i)=>attempt.choices[i]!==0)
 locked=false;session=retry?'retry':''
 if(!prior&&!retry)save()
 ask()
}
function ask(){
 locked=false
 if(step===quiz.length){
 let pct=Math.round((1-miss.length/step)*100)
 if(!session){st.scores[cur.id]=pct;delete st.attempts[cur.id];save()}
 $('#pane').innerHTML=`<div class="card pad trainer"><h1>${step-miss.length}/${step} câu đúng</h1><p>${miss.length?'Ôn lại những câu chưa đúng.':'Bravo ! Bạn đã trả lời đúng tất cả.'}</p>${miss.map(x=>'<p>'+x.q+' → <b>'+x.opts[0]+'</b></p>').join('')}<div class="center">${miss.length?btn('startQuiz(cur,miss)','Làm lại câu sai','primary'):!st.done[cur.id]?btn('complete();this.remove()','Hoàn thành bài','primary'):''}${btn('startQuiz(cur)','Làm lại tất cả','soft')}</div></div>`;return
 }
 let x=quiz[step]
 $('#pane').innerHTML=`<div class="card pad trainer"><div class="spread"><small>Câu ${step+1} / ${quiz.length}</small><small>${x.gap?'Điền vào chỗ trống':'Chọn nghĩa tương ứng'}</small></div><div class="bar"><div data-bar="quiz" style="width:${100*step/quiz.length}%"></div></div><h2>${x.q}</h2><div class="answers">${x.order.map((i,n)=>btn('answer('+i+',this)','<kbd>'+(n+1)+'</kbd>'+x.opts[i],i?'':'correct')).join('')}</div><div id="feedback" role="status"></div></div>`
 bars()
}
function answer(i,el){
 if(locked)return
 locked=true
 if(!session&&st.attempts[cur.id]){
  st.attempts[cur.id].choices[step]=i
  save()
 }
 if(i){miss.push(quiz[step]);el.classList.add('wrong')}
 $('.answers').classList.add('reveal')
 document.querySelectorAll('.answers button').forEach(b=>b.disabled=true)
 $('#feedback').innerHTML=`<p><b>${i?'Chưa đúng. Đáp án là '+quiz[step].opts[0]+'.':'Chính xác !'}</b> ${quiz[step].hint}</p>${btn('advanceQuiz()',step+1==quiz.length?'Xem kết quả':'Câu tiếp theo','primary')}`
 $('#feedback button').focus({preventScroll:true})
}
let soundURL,db,openingAudio
async function tracks(action,k,file){
 if(!db)db=await (openingAudio??=new Promise((resolve,reject)=>{
 let r=indexedDB.open('inspire-audio',1);r.onupgradeneeded=()=>r.result.createObjectStore('tracks');r.onsuccess=()=>resolve(r.result);r.onerror=()=>{openingAudio=null;reject(r.error)}
 }))
 return new Promise((resolve,reject)=>{
 let t=db.transaction('tracks','readwrite'),o=t.objectStore('tracks')
 let r=action==='get'?o.get(k):action==='delete'?o.delete(k):o.put(file,k)
 t.oncomplete=()=>resolve(r.result);t.onabort=reject
 })
}
async function listen(l){
 $('#pane').innerHTML=hearing(l)
 try{let f=await tracks('get',l.id);if(f&&cur===l&&$('#audio')&&!$('#audio audio'))player(f)}catch{}
}
function player(f){
 if(soundURL)URL.revokeObjectURL(soundURL)
 soundURL=URL.createObjectURL(f)
 $('#audio').closest('details').open=true
 $('#audio').innerHTML=`<p>${esc(f.name)}</p><audio controls src="${soundURL}"></audio><div class="spread"><select aria-label="Tốc độ phát" onchange="$('#audio audio').playbackRate=+this.value"><option>1</option><option>0.75</option><option>0.5</option><option>1.25</option></select>${btn('removeAudio()','Bỏ tệp','back')}</div>`
}
async function audioFile(f){
 if(!f)return
 player(f)
 try{await tracks('put',cur.id,f);toast('Đã lưu tệp cho bài này trên máy.')}catch{toast('Chỉ phát trong phiên này. Trình duyệt không cho lưu audio.')}
}
async function removeAudio(){
 $('#audio').innerHTML='';if(soundURL)URL.revokeObjectURL(soundURL)
 try{await tracks('delete',cur.id)}catch{}
}
const resources=[[[11,'Mục lục'],[114,'DELF A1'],[120,'Ngữ âm'],[124,'Ngữ pháp'],[134,'Chia động từ'],[138,'Đáp án']],[[11,'Mục lục'],[118,'DELF A2'],[126,'Ngữ pháp'],[138,'Chia động từ'],[142,'Ngữ âm'],[146,'Lời thoại'],[158,'Đáp án']]]
function studentPage(b,p){return typeof images!=='undefined'?images[page(b,p)]:page(b,p)}
function books(){
 main.innerHTML='<h1>Thư viện</h1><p>Đọc trọn bộ trang sách và tra cứu phụ lục theo số trang PDF.</p><div class="start-work card"><div><h3>Kho audio · 533 piste</h3><small>Inspire A1 và A2 · Livre, Cahier và DELF</small></div>'+audioLink()+'</div>'+courses.map((c,b)=>`<section class="card unithead"><img class="book" src="img/book${b+1}.webp" alt=""><div><h2>Inspire ${b+1} · A${b+1}</h2><p>${b?163:146} trang</p><div class="flex wrapline">${link('read/'+b+'/'+(st.pages[b]||1),st.pages[b]?'Đọc tiếp · '+st.pages[b]:'Đọc sách','primary')}${resources[b].map(([p,t])=>pageLink(b,p,t)).join('')}</div></div></section>`).join('')
 main.insertAdjacentHTML("beforeend",collection())
}
let zoom=1
function reader(b,p,cahier=false){
 if(![0,1].includes(b))throw Error()
 let max=cahier?(b?120:128):(b?163:146)
 const pageKey=cahier?b+2:b
 if(!Number.isInteger(p)||p<1||p>max)throw Error()
 if(st.pages[pageKey]!==p){st.pages[pageKey]=p;save()}
 const go=n=>(cahier?'cahier/':'read/')+b+'/'+n
 main.innerHTML=`<div class="readbar flex">${btn("if(history.state?.book)history.back();else location.hash='books'",icon('arrow-left'),'round','Quay lại')}<b>${cahier?'Cahier':'Inspire'} ${b+1}</b><div class="grow"></div>${p>1?btn('jump('+(p-1)+')',icon('chevron-left'),'round','Trang trước'):''}<input type="number" aria-label="Trang PDF" value="${p}" min="1" max="${max}" onchange="jump(+this.value)"> / ${max} ${p<max?btn('jump('+(p+1)+')',icon('chevron-right'),'round','Trang sau'):''}${btn('scale(-0.25)',icon('zoom-out'),'round','Thu nhỏ')}${btn('scale(0.25)',icon('zoom-in'),'round','Phóng to')}</div><div class="paper"><img src="${cahier?cahierPage(b,p):studentPage(b,p)}" alt="Inspire ${b+1} trang PDF ${p}"></div>`
 if(!history.state?.book&&history.length>1)setURL('',{book:true})
 window.jump=n=>{if(n>0&&n<=max&&Number.isInteger(n)){setURL('#'+go(n),{book:true});reader(b,n,cahier);window.scrollTo(0,0)}}
 scale(0)
 // Fetch the following page while this one is being read.
 if(p<max&&!navigator.connection?.saveData){const im=$('.paper img');im.onload=()=>{new Image().src=cahier?cahierPage(b,p+1):studentPage(b,p+1)}}
}
function scale(d){zoom=Math.max(0.75,Math.min(3,zoom+d));$('.paper img').style.width=zoom*100+'%'}
// Keeps this entry's place in the history when only its address changes.
const setURL=(url,extra)=>history.replaceState({...history.state,...extra},'',url||location.href)
function render(){
 clearTimeout(lookupTimer)
 if($('#shelf')&&'speechSynthesis' in window)speechSynthesis.cancel()
 flush()
 if(soundURL)URL.revokeObjectURL(soundURL)
 section='';resize();window.scrollTo(0,0);dialog.close()
 let [part='home',a,b,g,q]=location.hash.slice(1).split('/')
 header(part==='learn'&&b==='work'?'practice':['read','cahier','audio'].includes(part)?'books':nav.some(n=>n[0]==part)?part:'home')
 try{
 if(part==='learn')learn(all.find(l=>l.id===a),b||'study',g===undefined?undefined:+g,q===undefined?undefined:+q)
 else if(part==='unit')unit(+a,+b)
 else if(part==='practice')practiceIndex(a,b)
 else if(part==='dictionary')dictionary(a,b)
 else if(part==='words')vocabulary()
 else if(part==='notes')notes()
 else if(part==='books')books()
 else if(part==='audio')audioHub(a,+b)
 else if(part==='read'||part==='cahier')reader(+a,+b,part==='cahier')
 else home()
 }catch(err){console.error(err);home()}
 const title=$('.paper img')?.alt||$('main h1')?.textContent
 document.title=$('.hero')||!title?'Inspire · Tự học tiếng Pháp':title+' · Inspire'
 bars();updateStatus()
}
// Going deeper slides one way, coming back slides the other and returns to the same place on the page.
history.scrollRestoration='manual'
if(!Number.isInteger(history.state?.i))setURL('',{i:0})
let here={i:history.state.i,path:location.hash.slice(1)||'home'},tabSpot
const scrolls={}
const depth=path=>({unit:1,learn:2,read:3,cahier:3})[path.split('/')[0]]||0
function navigate(){
 const at=history.state?.i,known=Number.isInteger(at),from=here
 scrolls[from.i]=window.scrollY
 here={i:known?at:from.i+1,path:location.hash.slice(1)||'home'}
 if(!known)setURL('',{i:here.i})
 const [p,a]=here.path.split('/'),[p0,a0]=from.path.split('/')
 const down=depth(here.path)-depth(from.path),back=known&&here.i<from.i
 const sameLesson=p==='learn'&&p0===p&&a===a0,tab=sameLesson&&section
 const spot=tab&&placePill($('.tabs'))
 const show=()=>{
  render()
  if(known)window.scrollTo(0,scrolls[here.i]||0)
  placePill($('.tabs'),false,sameLesson&&spot)
 }
 if(sameLesson){
  const order=tabs.map(t=>t[0]);show()
  return motion($('#pane'),order.indexOf(section)<order.indexOf(tab)?'backward':'slide')
 }
 if(p===p0&&!down&&p!=='learn'){show();return motion($('.lex-layout')||main,'enter')}
 if(calm()||document.hidden||!document.startViewTransition){show();return motion(main,'enter')}
 const root=document.documentElement
 root.dataset.nav=back||down<0?'pop':down>0||p==='learn'?'push':'fade'
 // The unit's picture travels between its card and its page.
 const unitPath=[from.path,here.path].find(x=>x.startsWith('unit/'))
 const cover=()=>unitPath&&($('.unithead img:not(.book)')||[...document.querySelectorAll('.unit')].find(x=>x.hash==='#'+unitPath)?.firstChild)
 const seen=el=>{const r=el?.getBoundingClientRect();return r&&r.bottom>0&&r.top<innerHeight}
 const one=cover()
 if(seen(one))one.style.viewTransitionName='cover'
 const change=document.startViewTransition(()=>{
  if(one)one.style.viewTransitionName=''
  show()
  const two=cover()
  if(two&&two!==one&&seen(two)){two.style.viewTransitionName='cover';change.finished.finally(()=>two.style.viewTransitionName='')}
 })
 change.ready.catch(()=>{})
 change.finished.catch(()=>{}).finally(()=>{if(current===change)delete root.dataset.nav})
 current=change
}
let current
window.addEventListener('hashchange',navigate)
window.addEventListener('keydown',e=>{
 if(dialog.open||e.ctrlKey||e.metaKey||e.altKey||['INPUT','SELECT','TEXTAREA','AUDIO'].includes(e.target.tagName))return
 if($('.face')){
  const act={ArrowLeft:()=>moveCard(-1),ArrowRight:()=>moveCard(1),1:()=>moveCard(1,false),2:()=>moveCard(1,true)}[e.key]||e.key===' '&&!e.target.closest('button')&&flipCard
  if(act){e.preventDefault();act()
   // Focus after Space would make the key's release press the card again.
   if(e.key!==' ')$('.face')?.focus({preventScroll:true})
  }
 }
 if(/^[1-3]$/.test(e.key))document.querySelectorAll('.answers button')[e.key-1]?.click()
 if(e.key==='/'&&$('#query')){e.preventDefault();$('#query').focus()}
 if($('.paper')&&['ArrowLeft','ArrowRight'].includes(e.key))jump(+$('.readbar input').value+(e.key==='ArrowLeft'?-1:1))
})
if(!location.hash.slice(1)&&!calm()){
 document.documentElement.classList.add('intro')
 setTimeout(()=>document.documentElement.classList.remove('intro'),1500)
}
render();placePill($('.tabs'))
dialog.addEventListener('click',e=>{
 if(e.target!==dialog||$('#entry'))return
 const r=dialog.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
})

if(recovered&&save()){toast('Đã khôi phục bản lưu gần nhất.')}
function advanceQuiz(){step++;ask();motion($('.trainer'),'slide')}
