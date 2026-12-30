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
 return `<input class="blank" type="text" lang="fr" autocomplete="off" spellcheck="false" aria-label="${hint}" placeholder="…" value="${esc(st.responses[id])}" oninput="writeResponse('${id}',this.value);this.closest('.mini').querySelector('output').textContent=''" style="width:${Math.min(15,Math.max(6,example.length+3))}ch">`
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
function mini(l,t,i){
 return `<article class="card pad mini" id="mini${i}"><div class="tag">ĐIỂM NGÔN NGỮ 0${i+1}</div>
 <p class="concept">${t.why}</p><div class="drill"><b>Điền từ còn thiếu</b>
 <p lang="fr" class="line">${t.before}${field(l,'mini'+i,'Câu '+(i+1),t.answer)}${t.after}</p>
 <p>${t.vi}</p><div class="flex wrapline">${btn('verify('+i+')','Kiểm tra','primary')}${btn('verify('+i+',true)','Xem mẫu','soft')}</div><output aria-live="polite"></output></div></article>`
}
function study(l){
 const {topics,groups,hear}=lessonData(l),url=lessonURL(l)
 let example=l.prompt.replace('___','<strong>'+l.opts[0]+'</strong>').replace('’ ','’')
 $('#pane').innerHTML=`<section class="card start-work"><div><h3>${groups[0].to} hoạt động trong bài${groups[1].review?' · '+(groups[1].to-groups[1].from+1)+' bài ôn':''}</h3><small>Đề gốc có hình và ô trả lời cho từng số bài.</small></div>${link(url+'/work','Làm bài tập '+icon('arrow-right',16),'primary')}</section>
 <div class="cols"><section class="card pad"><div class="tag">MẪU CÂU</div><h2 class="fr" lang="fr">${example}</h2><p>${l.tr}</p><div class="tip">${icon('lightbulb')}<span>${l.tip}</span></div></section><section class="card pad"><div class="spread"><h3>Trang sách gốc</h3>${pageLink(l.b,l.page,'Đọc')}</div>${scans(l)}</section></div>
 <div class="spread wrapline"><h2>Hiểu và thực hành</h2>${saveLabel()}</div><div class="cols lesson-theory">${topics.map((t,i)=>mini(l,t,i)).join('')}</div>
 <div class="cols more-work"><section class="card pad"><div class="tag">NÓI VÀ VIẾT</div><p class="concept">${challenges[all.indexOf(l)]}</p>${response(l,'produce','Bài làm của bạn','Viết câu trả lời hoặc dàn ý bằng tiếng Pháp…')}${saveLabel()}</section>
 <section class="card pad"><div class="tag">LUYỆN NGHE</div><p class="concept">${hear[0]}</p>${response(l,'audio0','Kết quả nghe','Ghi từ khóa và câu trả lời…')}${link(url+'/listen',icon('headphones')+' Mở bài nghe'+(hear.length>1?' ('+hear.length+')':''),'back')}</section></div>
 <div class="spread wrapline"><h2>Từ vựng · ${l.words.length}</h2>${link(url+'/cards','Học thẻ từ '+icon('arrow-right',17),'back')}</div>${wordlist(words([l]))}<div class="center wrapline">${link(url+'/work','Bài tập sách '+icon('arrow-right',17),'primary')}${link(url+'/quiz','Trắc nghiệm','soft')}</div>`
}
let sheetIndex,problem,shownPage,magnification
const taskID=(l,g,num)=>g.summary?'unit'+l.unit:g.review?'drill'+l.unit+'-'+num:'item'+num
// Group review answers are shared across all lessons in the same unit.
function taskOwner(l,g){return g.review||g.summary?group(l.b,l.unit)[0]:l}
function filled(l,g,n){
 return !!st.responses[answerID(taskOwner(l,g),taskID(l,g,n))]?.trim()
}
function workbook(l,index=0,num){
 flush()
 const {groups}=lessonData(l)
 sheetIndex=index
 const g=groups[index]
 const nums=Array.from({length:g.to-g.from+1},(_,i)=>i+g.from)
 problem=num??nums.find(n=>!filled(l,g,n))??g.from
 shownPage=g.left+Number(problem>=g.split)
 magnification=1
 const hint=g.summary?'Làm phần Évaluez-vous. Ghi lại những câu đã làm được và phần còn vướng.':g.review?'Làm theo chỉ dẫn cạnh số bài trên trang S’entraîner.':activityHints[l.id]?.[problem-1]||'Làm tất cả các ý của hoạt động '+problem+' trên trang bên. Nếu cần trao đổi theo cặp, hãy viết lời của cả hai vai.'
 const next=problem<g.to?btn('nextTask()','Bài tiếp '+icon('chevron-right',15),'primary'):index<groups.length-1?btn('workbook(cur,'+(index+1)+')','Phần kế '+icon('arrow-right',15),'primary'):link(lessonURL(l)+'/quiz','Trắc nghiệm','primary')
 $('#pane').innerHTML=`<div class="flex wrapline sheet-tabs">${groups.map((gp,i)=>btn('workbook(cur,'+i+')',gp.name,i===index?'primary':'soft')).join('')}</div>
 <div class="sheet"><div class="sheet-book card"><div class="spread paper-tools"><div class="flex">${[g.left,...(g.summary?[]:[g.left+1])].map(p=>btn('showPage('+p+')','PDF '+p,'page-button')).join('')}</div>
 <div class="flex">${btn('enlarge(-.25)',icon('zoom-out',18),'round','Thu nhỏ')}${btn('enlarge(.25)',icon('zoom-in',18),'round','Phóng to')}</div></div>
 <div class="sheet-scroll"><img id="original" alt="Trang bài tập"></div></div>
 <div class="card pad work-answer"><div class="spread"><h3>${g.name}</h3><small id="written"></small></div>
 <div class="numbers">${nums.map(n=>btn('workbook(cur,'+index+','+n+')',g.summary?'Tự đánh giá':n,'number '+(n===problem?'chosen':'')+(filled(l,g,n)?' filled':''),'Hoạt động '+n)).join('')}</div>
 <p class="concept">${hint}</p>
 ${response(taskOwner(l,g),taskID(l,g,problem),g.summary?'Tự đánh giá':'Câu trả lời · Bài '+problem)}
 ${saveLabel()}<div class="spread wrapline">${problem>g.from?btn('workbook(cur,'+index+','+(problem-1)+')',icon('chevron-left',16)+' Trước','soft'):'<span></span>'}${next}</div>
 <hr>${link(lessonURL(l)+'/listen',icon('headphones',17)+' Bài nghe','back')}
 ${g.review||g.summary&&l.b?pageLink(l.b,l.b?158+Math.floor(l.unit/2):137+l.unit,'Tra đáp án cuối sách'):''}
 <p class="muted">Dấu chấm xanh cho biết bạn đã ghi câu trả lời. Bài trong sách do bạn tự đối chiếu. Trắc nghiệm và bài điền từ có chấm tự động.</p>
 </div></div>`
 showPage(shownPage);refreshTask();icons()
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
function showPage(n){
 shownPage=n
 const im=$('#original')
 im.src=typeof images!=='undefined'?images[page(cur.b,n)]:page(cur.b,n)
 im.alt='Inspire '+(cur.b+1)+' · PDF '+n
 document.querySelectorAll('.page-button').forEach(el=>el.classList.toggle('active',el.textContent==='PDF '+n))
 $('.sheet-scroll').scrollTo(0,0)
 enlarge(0)
}
function enlarge(by){
 magnification=Math.min(3,Math.max(1,magnification+by))
 $('#original').style.width=magnification*100+'%'
}
function hearing(l){
 const {hear}=lessonData(l)
 return `<div class="cols"><div class="card pad"><h3>${icon('headphones')} Bài nghe · Leçon ${l.n}</h3><p>Đọc câu hỏi trước. Khi có tệp, chọn đúng piste ghi cạnh hình tai nghe trên trang sách.</p>
 <label class="primary">${icon('upload')} Chọn audio<input hidden type="file" accept="audio/*" onchange="audioFile(this.files[0])"></label><div id="audio"></div>
 <p class="muted">Máy giữ tệp gần nhất của bài. Thay tệp không làm mất câu trả lời.</p>
 ${l.b?pageLink(1,146,'Tra lời thoại A2'):''}</div><div class="card pad"><div class="spread"><h3>Đề và hình</h3>${link(lessonURL(l)+'/work','Bài tập gốc','soft')}</div>${scans(l)}</div></div>
 <div class="spread wrapline"><h2>Câu hỏi nghe</h2>${saveLabel()}</div>
 <div class="hear-list">${hear.map((q,i)=>`<article class="card pad"><div class="tag">NGHE · ${i+1}</div><p class="concept">${q}</p>${response(l,'audio'+i,'Câu trả lời','Ghi câu trả lời theo từng ý…')}</article>`).join('')}
 <article class="card pad"><div class="tag">NGHE LẠI</div><p class="concept">Chọn một đoạn ngắn liên quan đến “${l.vi.toLowerCase()}”. Nghe hai lần, chép nguyên câu rồi gạch dưới từ bạn chưa chắc.</p>${response(l,'dictation','Chính tả','Chép lại câu tiếng Pháp…')}</article></div>`
}
