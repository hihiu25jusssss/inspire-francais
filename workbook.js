const lessonData=l=>practiceData[l.b][l.n-1]
const answerID=(l,name)=>l.id+':'+name
function writeResponse(id,v){
 if(v)st.responses[id]=v
 else delete st.responses[id]
 dirty=true;updateStatus();clearTimeout(pendingSave)
 pendingSave=setTimeout(()=>save(),350)
}
function response(l,name,title,placeholder='Ghi từng ý a, b, c… trên một dòng.'){
 const id=answerID(l,name)
 return `<label class="response"><b>${title}</b><textarea lang="fr" spellcheck="false" placeholder="${placeholder}" oninput="writeResponse('${id}',this.value)">${esc(st.responses[id])}</textarea></label>`
}
function field(l,name,hint,example){
 const id=answerID(l,name)
 return `<input class="blank" type="text" lang="fr" autocomplete="off" spellcheck="false" aria-label="${hint}" placeholder="…" value="${esc(st.responses[id])}" onkeydown="if(event.key==='Enter'&&!event.isComposing)verify(${name.slice(4)})" oninput="writeResponse('${id}',this.value);this.closest('.mini').querySelector('output').textContent=''" style="width:${Math.min(15,Math.max(6,example.length+3))}ch">`
}
function compareText(t){
 return t.trim().toLowerCase().normalize('NFC').replaceAll('’',"'").replace(/\s+/g,' ').replace(/[.?!]+$/,'').trim()
}
function verify(n,hint=false){
 const topic=lessonData(cur).topics[n], block=$('#mini'+n)
 const val=block.querySelector('input').value,actual=compareText(val),expected=compareText(topic.answer)
 const out=block.querySelector('output')
 out.className=''
 if(hint){out.textContent='Đáp án gợi ý · '+topic.fr;return}
 if(!actual){out.textContent='Hãy điền từ còn thiếu trước.';return}
 if(actual===expected){out.className='yes';out.textContent='Chính xác ! '+topic.fr}
 else {
  out.className='again'
  out.textContent=norm(actual)===norm(expected)?'Gần đúng rồi. Kiểm tra lại dấu tiếng Pháp.':'Chưa trùng với mẫu. Đọc lại quy tắc và thử thêm một lần.'
 }
}
const saveLabel=()=>`<small role="status" class="save-status">${timeSaved()}</small>`
const theorySizes=[90,100,115,130,150]
let theoryPercent=100
try{
 const preferred=Number(localStorage.getItem('inspire-theory-size'))
 if(theorySizes.includes(preferred))theoryPercent=preferred
}catch{}
function changeTheorySize(step){
 const current=theorySizes.indexOf(theoryPercent)
 if(step!==undefined)theoryPercent=step?theorySizes[current+step]||theoryPercent:100
 const wrap=$('.lesson-theory')
 wrap.style.setProperty('--reading-size',theoryPercent*.01125+'rem')
 wrap.dataset.large=theoryPercent>=130
 wrap.querySelector('.size-reset span').textContent=theoryPercent+'%'
 wrap.querySelector('.size-down').disabled=theoryPercent===theorySizes[0]
 wrap.querySelector('.size-up').disabled=theoryPercent===theorySizes.at(-1)
 if(step!==undefined)try{localStorage.setItem('inspire-theory-size',theoryPercent)}catch{}
}
function theoryBar(){
 return `<div class="reading-bar spread">
 <div class="flex"><h2>Lý thuyết</h2>
 ${[0,1].map(n=>btn("$('#mini"+n+"').scrollIntoView({block:'start'})",'0'+(n+1),'topic-jump','Đến mục '+(n+1))).join('')}</div>
 <div class="flex reading-size" role="group" aria-label="Cỡ chữ lý thuyết">
 ${btn('changeTheorySize(-1)','A−','size-down','Giảm cỡ chữ')}
 ${btn('changeTheorySize(0)','<span aria-live="polite">'+theoryPercent+'%</span>','size-reset','Đặt lại cỡ chữ')}
 ${btn('changeTheorySize(1)','A+','size-up','Tăng cỡ chữ')}</div></div>`
}
function emphasize(text){
 return esc(text).replace(/\[([^\]]+)\]/g,'<strong>$1</strong>')
}
function mini(l,t,i){
 const points=t.why.split(/\. (?=\p{Lu})/u).map((s,n,a)=>n===a.length-1?s:s+'.')
 const rules=points.map(p=>`<li>${emphasize(p)}</li>`).join('')
 const examples=t.examples.map(({text,translation})=>`<div class="worked-line"><div class="spread">
 <p lang="fr">${emphasize(text)}</p>
 ${btn("readFrench(this.previousElementSibling.textContent)",icon('volume-2',20),'round','Nghe câu ví dụ')}
 </div><p>${esc(translation)}</p></div>`).join('')
 return `<article class="card mini" id="mini${i}" aria-labelledby="topic${i}">
 <h3 id="topic${i}"><span>0${i+1}</span>${esc(t.title)}</h3>
 <div class="explained">
 <div><h4>${icon('lightbulb')} Cách dùng</h4><ul>${rules}</ul></div>
 <div class="worked"><h4>${icon('book-open')} Ví dụ</h4>${examples}</div>
 </div>
 <div class="drill"><div class="spread wrapline"><h4>${icon('pencil-line')} Điền từ còn thiếu</h4>${saveLabel()}</div>
 <p lang="fr" class="line">${t.before}${field(l,'mini'+i,'Câu '+(i+1),t.answer)}${t.after}</p>
 <div class="spread wrapline"><p>${t.vi}</p><div class="flex wrapline">${btn('verify('+i+')','Kiểm tra','primary')}${btn('verify('+i+',true)','Xem mẫu','soft')}</div></div>
 <output aria-live="polite"></output></div></article>`
}
function study(l){
 const {topics,hear}=lessonData(l),url=lessonURL(l)
 let example=l.prompt.replace('___','<strong>'+l.opts[0]+'</strong>').replace('’ ','’')
 $('#pane').innerHTML=`<div class="lesson-theory">
 ${theoryBar()}${topics.map((t,i)=>mini(l,t,i)).join('')}
 <div class="cols study-summary"><section class="card pad"><div class="tag">MẪU CÂU</div><h2 class="fr" lang="fr">${example}</h2><p>${l.tr}</p><div class="tip">${icon('lightbulb')}<span>${l.tip}</span></div></section><section class="card pad"><div class="spread"><h3>Trang sách gốc</h3>${pageLink(l.b,l.page,'Đọc')}</div>${scans(l)}</section></div>
 </div>
 ${sourceIntro(l)}
 ${sourceScans(l)}<div class="cols more-work"><section class="card pad"><div class="tag">NÓI VÀ VIẾT</div><p class="concept">${challenges[all.indexOf(l)]}</p>${response(l,'produce','Bài làm của bạn','Viết câu trả lời hoặc dàn ý bằng tiếng Pháp…')}${saveLabel()}</section>
 <section class="card pad"><div class="tag">LUYỆN NGHE</div><p class="concept">${hear[0]}</p>${listeningFigure(l,0)}${forQuestion(l,0)}${response(l,'audio0','Kết quả nghe','Ghi từ khóa và câu trả lời…')}${link(url+'/listen',icon('headphones')+' Mở bài nghe'+(hear.length>1?' ('+hear.length+')':''),'back')}</section></div>
 <div class="spread wrapline"><h2>Từ vựng · ${l.words.length}</h2>${link(url+'/cards','Học thẻ từ '+icon('arrow-right',17),'back')}</div>${wordlist(words([l]))}<div class="center wrapline">${link(url+'/work','Bài tập sách '+icon('arrow-right',17),'primary')}${link(url+'/quiz','Trắc nghiệm','soft')}</div>`
 changeTheorySize()
}
let sheetIndex,problem,shownPage,magnification
const taskID=(l,g,num)=>g.kind?g.kind+g.left+'-'+num:g.summary?'unit'+l.unit:g.review?'drill'+l.unit+'-'+num:'item'+num
// Group review answers are shared across all lessons in the same unit.
function taskOwner(l,g){return g.review||g.summary||g.kind==='bilan'?group(l.b,l.unit)[0]:l}
function filled(l,g,n){
 const id=answerID(taskOwner(l,g),taskID(l,g,n))
 return !!st.responses[id]?.trim()||pageMarks.some(m=>m.id===id)||!!st.responses[id+'-guided']
}
function workbook(l,index=sourceIndex(l),num){
 flush()
 if(soundURL){URL.revokeObjectURL(soundURL);soundURL=null}
 const {groups}=lessonData(l)
 if(!Number.isInteger(index)||!groups[index])index=sourceIndex(l)
 const order=[1,0,...groups.map((_,i)=>i).slice(2)]
 if(groups[2]?.kind==='bilan')order.push(...order.splice(2,1))
 const nextGroup=order[order.indexOf(index)+1]
 const previous=$('#original')&&sheetIndex===index?shownPage:null
 const top=$('.sheet-scroll')?.scrollTop||0,left=$('.sheet-scroll')?.scrollLeft||0
 sheetIndex=index
 const g=groups[index]
 pageMarks=readMarks(l,g)
 const nums=Array.from({length:g.to-g.from+1},(_,i)=>i+g.from)
 if(!Number.isInteger(num)||!nums.includes(num))num=undefined
 problem=num??nums.find(n=>!filled(l,g,n))??g.from
 const pageNums=g.ends?g.ends.map((_,i)=>g.left+i):g.summary?[g.left]:[g.left,g.left+1]
 shownPage=g.left+(g.ends?g.ends.findIndex(last=>problem<=last):Number(problem>=g.split))
 const currentURL='#'+lessonURL(l)+'/work/'+index+'/'+problem
 setURL(currentURL)
 if(st.lastWork!==currentURL.slice(1)){
  st.lastWork=currentURL.slice(1);dirty=true;clearTimeout(pendingSave);pendingSave=setTimeout(()=>save(),350)
 }
 if(!previous){magnification=1;pen=0}
 const hint=g.kind?workPrompt(l,g,problem):g.summary?'Làm phần Évaluez-vous. Ghi lại những câu đã làm được và phần còn vướng.':g.review?'Làm theo chỉ dẫn cạnh số bài trên trang S’entraîner.':activityHints[l.id]?.[problem-1]||'Làm tất cả các ý của hoạt động '+problem+' trên trang bên. Nếu cần trao đổi theo cặp, hãy viết lời của cả hai vai.'
 const next=problem<g.to?btn('nextTask()','Bài tiếp '+icon('chevron-right',15),'primary'):nextGroup!=null?btn('workbook(cur,'+nextGroup+')','Phần kế '+icon('arrow-right',15),'primary'):link(lessonURL(l)+'/quiz','Trắc nghiệm','primary')
 $('#pane').innerHTML=`<div class="flex wrapline sheet-tabs">${order.map(i=>btn('workbook(cur,'+i+')',groups[i].name,i===index?'primary':'soft')).join('')}</div>
 ${workAudio(l,g,problem)}
 <div class="sheet"><div class="sheet-book card"><div class="spread paper-tools"><div class="flex wrapline">${pageNums.map(p=>btn('choosePage('+p+')','Tr. '+p,'page-button')).join('')}</div>
 <div class="flex">${btn('enlarge(-.25)',icon('zoom-out',18),'round','Thu nhỏ')}${btn('enlarge(.25)',icon('zoom-in',18),'round','Phóng to')}</div></div>
 <div class="paper-tools flex">
 ${[['Xem','hand'],['Gõ chữ','type'],['Đánh dấu','check'],['Xóa','eraser']].map(([t,ic],i)=>btn('setPen('+i+')',icon(ic,15)+t,'pen')).join('')}
 </div><div class="sheet-scroll"><div class="page-layer" onclick="annotate(event)"><img id="original" draggable="false" alt="Trang bài tập"><div id="marks"></div></div></div></div>
 <div class="card pad work-answer"><div class="spread"><h3>${g.name}</h3><small id="written"></small></div>
 <div class="numbers">${nums.map(n=>btn('workbook(cur,'+index+','+n+')',g.summary?'Tự đánh giá':n+(exerciseTracks(l,g,n).length?icon('headphones',13):''),'number '+(n===problem?'chosen':'')+(filled(l,g,n)?' filled':''),'Hoạt động '+n)).join('')}</div>
 <p class="concept">${hint}</p>
 ${guided(l,g,problem)}
 ${response(taskOwner(l,g),taskID(l,g,problem),g.summary?'Tự đánh giá':'Câu trả lời · Bài '+problem)}
 ${saveLabel()}<div class="spread wrapline">${problem>g.from?btn('workbook(cur,'+index+','+(problem-1)+')',icon('chevron-left',16)+' Trước','soft'):'<span></span>'}${next}</div>
 <hr>${link(lessonURL(l)+'/listen',icon('headphones',17)+' Mở phần luyện nghe riêng','back')}
 ${g.kind&&!l.b&&Object.keys(g.audio).length?cahierLink(0,transcriptStarts[l.unit],'Tra lời thoại'):''}
 ${g.review||g.summary&&l.b?pageLink(l.b,l.b?158+Math.floor(l.unit/2):137+l.unit,'Tra đáp án cuối sách'):''}
 <p class="muted">Dấu chấm xanh cho biết bạn đã ghi câu trả lời. Bài trong sách do bạn tự đối chiếu. Trắc nghiệm và bài điền từ có chấm tự động.</p>
 </div></div>`
 showPage(shownPage);refreshTask()
 if(previous===shownPage)$('.sheet-scroll').scrollTo(left,top)
 if($('.sheet').getBoundingClientRect().top<0)$('.sheet').scrollIntoView({block:'start'})
 motion($('.work-answer'),'enter')
}
function refreshTask(){
 if(!$('#written'))return
 const g=lessonData(cur).groups[sheetIndex]
 let count=0
 document.querySelectorAll('.numbers .number').forEach((el,i)=>{
  const has=filled(cur,g,g.from+i)
  el.classList.toggle('filled',has);if(has)count++
 })
 $('#written').textContent=count+'/'+(g.to-g.from+1)+' đã ghi'
}
function nextTask(){workbook(cur,sheetIndex,problem+1)}
function choosePage(n){
 if(n===shownPage)return
 const g=lessonData(cur).groups[sheetIndex]
 const start=n===g.left?g.from:g.ends?g.ends[n-g.left-1]+1:Math.max(g.from,g.split)
 if(start>g.to||!g.ends&&n===g.left&&start>=g.split)showPage(n)
 else workbook(cur,sheetIndex,start)
}
function showPage(n){
 shownPage=n
 const im=$('#original')
 const g=lessonData(cur).groups[sheetIndex]
 im.src=g.kind?cahierPage(cur.b,n):studentPage(cur.b,n)
 im.alt='Inspire '+(cur.b+1)+' · PDF '+n
 document.querySelectorAll('.page-button').forEach(el=>el.classList.toggle('active',el.textContent==='Tr. '+n))
 $('.sheet-scroll').scrollTo(0,0)
 enlarge(0);setPen(pen);drawMarks()
}
function enlarge(by){
 magnification=Math.min(3,Math.max(1,magnification+by))
 $('.page-layer').style.width=magnification*100+'%'
}
// Focus rectangles in a 200 × 283 reference view of each Livre scan.
// [page offset, left, top, right, bottom]. Both full pages remain available.
const listeningViews={
 'A1-1':[[0,0,0,194,193],[0,0,89,193,193],[1,12,22,133,72],[1,12,78,133,246],[1,135,22,188,188]],
 'A1-2':[[0,0,46,192,242],[1,12,144,134,268]],
 'A1-4':[[0,5,58,198,230],[1,105,210,190,268]],
 'A1-5':[[0,5,60,195,268],[1,0,12,100,157]],
 'A1-6':[[0,5,60,194,268]],
 'A1-8':[[0,0,48,195,271]],
 'A1-9':[[0,102,136,195,270]],
 'A1-10':[[0,9,143,193,267]],
 'A1-11':[[0,4,51,190,239]],
 'A1-12':[[0,4,50,200,270]],
 'A1-13':[[1,7,13,101,230]],
 'A1-14':[[1,11,10,100,108]],
 'A1-15':[[0,4,50,194,215]],
 'A1-16':[[0,2,53,193,270]],
 'A1-17':[[0,6,57,193,270]],
 'A1-18':[[0,0,51,194,268]],
 'A1-20':[[1,7,8,102,169]],
 'A1-21':[[1,5,12,102,191]],
 'A1-22':[[0,7,55,194,266]],
 'A1-24':[[0,5,52,195,270]],
 'A1-25':[[0,5,51,193,266]],
 'A1-27':[[0,4,49,196,276]],
 'A1-28':[[1,4,14,102,151]],
 'A1-29':[[1,7,35,100,184]],
 'A1-30':[[1,4,15,100,184]],
 'A2-1':[[0,77,34,186,266]],
 'A2-2':[[1,12,6,101,168]],
 'A2-3':[[1,12,29,102,164]],
 'A2-4':[[0,0,52,187,270]],
 'A2-5':[[1,11,4,103,201]],
 'A2-6':[[1,9,8,103,123]],
 'A2-7':[[1,5,8,101,208]],
 'A2-8':[[0,6,56,188,272],[1,9,126,189,231]],
 'A2-9':[[0,5,47,197,279]],
 'A2-10':[[0,5,47,191,277]],
 'A2-11':[[1,10,46,105,193]],
 'A2-13':[[0,4,44,193,277]],
 'A2-14':[[1,13,4,101,184]],
 'A2-15':[[0,6,43,192,272]],
 'A2-16':[[0,3,64,190,275]],
 'A2-17':[[0,0,48,98,279]],
 'A2-18':[[0,6,44,194,277]],
 'A2-19':[[0,4,46,99,278]],
 'A2-20':[[0,1,51,190,278]],
 'A2-21':[[1,8,6,99,177]],
 'A2-22':[[1,11,11,102,190]],
 'A2-23':[[1,10,6,100,209]],
 'A2-25':[[1,11,10,102,196]],
 'A2-26':[[1,12,4,102,210]],
 'A2-27':[[1,9,5,103,213]],
 'A2-28':[[1,2,106,197,268]],
 'A2-29':[[0,6,48,191,159]],
 'A2-30':[[0,6,47,99,277]],
 'A2-31':[[0,5,46,102,276]],
 'A2-32':[[1,5,169,197,279]]
}
function listeningFigure(l,i){
 const g=lessonData(l).groups[0],focus=listeningViews[l.id]?.[i]
 const views=[[0],[1]]
 if(focus)views.unshift(focus)
 const buttons=views.map(([offset,x,y,right,bottom],index)=>{
  const p=g.left+offset,caption=x==null?'Tr. '+p:'Đề bài'
  const rect=x==null?'':`data-rect="${[x,y,right-x,bottom-y].join(',')}"`
  return `<button type="button" data-page="${p}" ${rect} aria-pressed="${!index}" onclick="switchListeningView(this)">${caption}</button>`
 }).join('')
 const p=g.left+(focus?.[0]||0)
 const crop=focus?listeningCrop(focus[1],focus[2],focus[3]-focus[1],focus[4]-focus[2]):''
 return `<figure class="listen-figure" data-level="${l.b}">
 <div class="figure-bar"><div class="flex">${buttons}</div><div class="flex">
 ${btn('zoomListening(this,-1)',icon('zoom-out',17),'round','Thu nhỏ hình bài nghe')}
 ${btn('zoomListening(this,1)',icon('zoom-in',17),'round','Phóng to hình bài nghe')}</div></div>
 <div class="figure-scroll" tabindex="0" aria-label="Hình và đề bài gốc">
 <div class="figure-frame" style="${crop}"><img src="${studentPage(l.b,p)}" alt="Livre A${l.b+1} · Leçon ${l.n} · Trang PDF ${p}" loading="lazy"></div></div></figure>`
}
function listeningCrop(x,y,w,h){
 return `aspect-ratio:${w}/${h};--scan-width:${20000/w}%;--scan-height:${28300/h}%;--scan-left:${-100*x/w}%;--scan-top:${-100*y/h}%`
}
function switchListeningView(button){
 const figure=button.closest('figure'),frame=figure.querySelector('.figure-frame')
 const {page,rect}=button.dataset,img=frame.querySelector('img')
 figure.querySelectorAll('[data-page]').forEach(b=>b.setAttribute('aria-pressed',b===button))
 frame.style.cssText=rect?listeningCrop(...rect.split(',').map(Number)):''
 img.src=studentPage(+figure.dataset.level,+page)
 img.alt=img.alt.replace(/PDF \d+$/,'PDF '+page)
 frame.parentElement.scrollTo(0,0)
}
function zoomListening(button,by){
 const frame=button.closest('figure').querySelector('.figure-frame'),box=frame.parentElement
 const old=parseInt(frame.style.width)||100,next=Math.max(100,Math.min(300,old+by*50))
 const x=box.scrollLeft+box.clientWidth/2,y=box.scrollTop+box.clientHeight/2
 frame.style.width=next+'%'
 box.scrollTo(x*next/old-box.clientWidth/2,y*next/old-box.clientHeight/2)
}
function hearing(l){
 const {hear}=lessonData(l),items=livreFor(l),k=(l.b+1)+'l'
 const more=audioBanks[k].filter(t=>t.unit===l.unit+1&&(t.review||t.title.startsWith('Préparation')))
 const questions=hear.map((q,i)=>`<article class="card pad listen-task">
 <div class="listen-prompt"><div class="tag">NGHE · ${i+1}</div><p class="concept">${q}</p></div>
 ${listeningFigure(l,i)}
 <div class="listen-fields">${forQuestion(l,i)}${response(l,'audio'+i,'Câu trả lời','Ghi câu trả lời theo từng ý…')}</div>
 </article>`).join('')
 return `<div class="spread wrapline listen-heading"><h3>${icon('headphones')} Luyện nghe · Livre A${l.b+1}</h3>${saveLabel()}${link(lessonURL(l)+'/work/0','Làm bài trên sách','soft')}</div>
 <div class="hear-list">${questions}
 <article class="card pad listen-task">
 <div class="listen-prompt"><div class="tag">NGHE LẠI</div><p class="concept">Chọn một đoạn ngắn liên quan đến “${l.vi.toLowerCase()}”. Nghe hai lần, chép nguyên câu rồi gạch dưới từ bạn chưa chắc.</p></div>
 ${listeningFigure(l)}
 <div class="listen-fields">${audioSet(k,items)}${response(l,'dictation','Chính tả','Chép lại câu tiếng Pháp…')}</div>
 </article></div>
 ${listenLinks(l)}
 <section class="card pad listen-extra"><div class="spread wrapline"><h3>Nghe thêm · Leçon ${l.n}</h3>${audioLink(k,items[0]?.n||more[0]?.n||2)}</div>
 ${items.length?'':'<p>Leçon này không có piste Livre riêng. Bạn có thể chọn tệp cá nhân để tự luyện.</p>'}
 ${more.length?'<details class="all-listening"><summary>Ôn tập Unité '+(l.unit+1)+' · '+more.length+' piste</summary>'+audioSet(k,more)+'</details>':''}
 <details class="old-upload"><summary>Audio cá nhân của leçon</summary>
 <label class="soft">${icon('upload')} Chọn audio<input hidden type="file" accept="audio/*" onchange="audioFile(this.files[0])"></label><div id="audio"></div>
 <small>Tệp này chỉ lưu trên máy, độc lập với từng piste.</small></details>
 ${l.b?pageLink(1,146,'Tra lời thoại A2'):''}</section>`
}
// All lessons that refer to the same book page share its annotations.
let pen=0,pageMarks=[]
function markKey(l,g,p){
 return answerID(courses[l.b][0],(g.kind?'cmarks':'marks')+p)
}
function readMarks(l,g){
 const pages=g.ends?.length||(g.summary?1:2)
 return Array.from({length:pages},(_,i)=>{
  const page=g.left+i
  try{
   const marks=JSON.parse(st.responses[markKey(l,g,page)]||'[]')
   return marks.filter(m=>m&&typeof m.t==='string'&&typeof m.id==='string'&&[m.x,m.y].every(v=>Number.isFinite(v)&&v>=0&&v<=100)).map(m=>({...m,page}))
  }catch{return []}
 }).flat()
}
function setPen(i){
 pen=i
 document.querySelectorAll('.pen').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
 $('.page-layer').style.cursor=['auto','text','crosshair','pointer'][i]
}
function drawMarks(){
 const box=$('#marks')
 box.replaceChildren()
 pageMarks.forEach((m,i)=>{
  if(m.page!==shownPage)return
  const el=document.createElement('button')
  el.type='button';el.className='ink'+(m.t==='✓'?' tick':'')
  el.textContent=m.t;el.title='Sửa · '+m.t;el.dataset.index=i
  el.style.left=m.x+'%';el.style.top=m.y+'%'
  if(m.t!=='✓')el.style.maxWidth=(100-m.x)+'%'
  box.appendChild(el)
 })
}
function saveMarks(){
 const g=lessonData(cur).groups[sheetIndex],ms=pageMarks.filter(m=>m.page===shownPage)
 writeResponse(markKey(cur,g,shownPage),ms.length?JSON.stringify(ms):'')
 drawMarks()
}
function annotate(e){
 const index=e.target.dataset.index
 if(pen===3&&index===undefined)return
 if(index!==undefined&&(pen===3||pen===2&&pageMarks[index].t==='✓')){
  pageMarks.splice(+index,1);saveMarks();return
 }
 const g=lessonData(cur).groups[sheetIndex],r=$('.page-layer').getBoundingClientRect()
 const m=pageMarks[index]||{
  page:shownPage,x:100*(e.clientX-r.left)/r.width,y:100*(e.clientY-r.top)/r.height,
  id:answerID(taskOwner(cur,g),taskID(cur,g,problem)),t:''
 }
 if(index===undefined){
  if(pen===0)return
  if(pen===2){m.t='✓';pageMarks.push(m);saveMarks();return}
 }
 dialog.innerHTML=`<form id="entry"><div class="spread"><h3>Viết lên trang ${shownPage}</h3>${btn('dialog.close()',icon('x'),'round','Đóng')}</div><input lang="fr" autocomplete="off" maxlength="120" aria-label="Chữ trên trang" placeholder="Gõ một từ hoặc cụm từ…" value="${esc(m.t)}"><div class="spread">${index===undefined?'<span></span>':btn('deleteMark('+index+')','Xóa','soft')}<button class="primary">Lưu</button></div></form>`
 $('#entry').onsubmit=ev=>{
  ev.preventDefault()
  const t=$('#entry input').value.trim()
  if(!t)return
  m.t=t
  if(index===undefined)pageMarks.push(m)
  saveMarks();dialog.close()
 }
 dialog.showModal();$('#entry input').select()
}
function deleteMark(i){pageMarks.splice(i,1);saveMarks();dialog.close()}

const quickChecks={
 'A1-1':{
  1:['Chọn lời giới thiệu bằng tiếng Pháp','a b c d e f','c','“Je m’appelle” dùng để nói tên. “Et vous ?” mời người đối diện trả lời.'],
  3:['Điền bốn chỗ trống','a₁ a₂ b c','salut|ça va|au revoir|bonsoir','Bạn bè có thể dùng Salut. Au revoir dùng khi chia tay. Người đáp ở câu c nói Bonsoir nên ta biết đây là buổi tối.'],
  5:['Điền tên đồ vật sau mạo từ','a b c d e f g h','tableau|livre|table|ordinateur|tablette|smartphone|stylo|crayon','Table và tablette là danh từ giống cái. Sáu từ còn lại trong hình dùng un.']
 },
 'A1-2':{7:['Điền tên các ngày sau lundi','2 3 4 5 6 7','mardi|mercredi|jeudi|vendredi|samedi|dimanche','Trong tiếng Pháp, tên các ngày viết thường ở giữa câu.']}
}
function guided(l,g,n){
 const check=g.kind==='cahier'&&quickChecks[l.id]?.[n]
 if(!check)return ''
 const [title,labels,values]=check, options=labels.split(' '), expected=values.split('|')
 const id=answerID(l,taskID(l,g,n))+'-guided'
 let a
 try{a=JSON.parse(st.responses[id])}catch{}
 if(!Array.isArray(a))a=[]
 return `<div class="drill quick"><b>${title}</b>
 <div class="quick-grid">${options.map((o,i)=>`<label>${o}<input ${expected.length===1?'type="radio" name="choice" value="'+o+'" '+(a[0]===o?'checked':''):'type="text" lang="fr" spellcheck="false" value="'+esc(a[i])+'"'} oninput="quickAnswer()"></label>`).join('')}</div>
 ${btn('quickAnswer(true)','Kiểm tra','primary')}<output aria-live="polite"></output></div>`
}
function quickAnswer(check=false){
 const fields=[...document.querySelectorAll('.quick input')],g=lessonData(cur).groups[sheetIndex]
 const [, ,values,hint]=quickChecks[cur.id][problem],expected=values.split('|')
 const a=expected.length===1?[$('.quick input:checked')?.value||'']:fields.map(el=>el.value)
 writeResponse(answerID(cur,taskID(cur,g,problem))+'-guided',a.some(Boolean)?JSON.stringify(a):'')
 const out=$('.quick output')
 out.textContent=''
 fields.forEach(el=>el.removeAttribute('aria-invalid'))
 if(!check)return
 const score=expected.filter((v,i)=>{
  const ok=compareText(a[i])===v
  if(expected.length>1)fields[i].setAttribute('aria-invalid',!ok)
  return ok
 }).length
 out.textContent=score+'/'+expected.length+' · '+(score===expected.length?hint:'Xem lại đề và thử lại nhé.')
 out.className=score===expected.length?'yes':'again'
}

function practiceIndex(level,u){
 const last=lessonsByID.get(st.last)||all[0]
 const b=[0,1].includes(+level)?+level:last.b
 const unit=intIn(+u,8)?+u:b===last.b?last.unit:0
 const ls=group(b,unit)
 const previous=lessonsByID.get(st.lastWork?.split('/')[1])
 main.innerHTML=`<div class="spread wrapline"><h1>Bài tập</h1>${previous?link(st.lastWork,icon('history',17)+' Làm tiếp · A'+(previous.b+1)+' · L'+previous.n+' · Bài '+st.lastWork.split('/').at(-1),'soft'):''}</div>
 <div class="flex wrapline choose-unit">${courses.map((_,i)=>link('practice/'+i,'Inspire '+(i+1)+' · A'+(i+1),i===b?'primary':'soft')).join('')}
 <select aria-label="Chọn chương" onchange="location.hash='practice/${b}/'+this.value">${titles[b].map((title,i)=>`<option value="${i}" ${unit===i?'selected':''}>Unité ${i+1} · ${title}</option>`).join('')}</select></div>
 ${ls.map(l=>{
 const {groups}=lessonData(l),g=groups[1]
 const marks=readMarks(l,g)
 let answered=0
 for(let n=g.from;n<=g.to;n++){
  const id=answerID(taskOwner(l,g),taskID(l,g,n))
  if(st.responses[id]?.trim()||st.responses[id+'-guided']||marks.some(m=>m.id===id))answered++
 }
 const url=lessonURL(l),work=url+'/work/'
 return `<section class="card task-row">${link(work+'1',`<img loading="lazy" src="${thumb(cahierPage(b,g.left))}" alt="${g.name} trang ${g.left}">`)}<div class="grow">
 <small>Leçon ${l.n} · ${l.vi}</small><h3>${l.name}</h3>
 <div class="flex wrapline">${link(work+'1',g.name+' · '+answered+'/'+g.to,'primary')}${link(work+'0','Livre · '+groups[0].to,'soft')}${link(url+'/listen',icon('headphones',16)+'Nghe','soft')}${link(url+'/study',icon('book-open',16)+'Lý thuyết','soft')}</div></div></section>`
 }).join('')}
 <p>Số bên cạnh Cahier và Bilan cho biết bạn đã ghi câu trả lời cho bao nhiêu bài. Bilan ôn chung cả chương.</p>
 <div class="spread">${unit?link('practice/'+b+'/'+(unit-1),'← Unité '+unit,'soft'):'<span></span>'}${unit<7?link('practice/'+b+'/'+(unit+1),'Unité '+(unit+2)+' →','soft'):''}</div>`
}
