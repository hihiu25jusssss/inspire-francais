// Keep lookups on the device, and only load the selected language on the hosted site.
window.lexData=window.lexData||{}
const lexIndexes={},lexLoads={},lexLang={fr:'Pháp',vi:'Việt'}
const lexPOS={noun:'Danh từ',adj:'Tính từ',verb:'Động từ',adv:'Trạng từ',pron:'Đại từ',prep:'Giới từ',intj:'Thán từ',name:'Tên riêng',conj:'Liên từ',article:'Mạo từ',phrase:'Cụm từ',particle:'Trợ từ',num:'Số từ',classifier:'Loại từ',abbrev:'Viết tắt',det:'Từ hạn định',proverb:'Tục ngữ',onomatopoeia:'Từ tượng thanh',prefix:'Tiền tố',contraction:'Dạng rút gọn'}
const cleanWord=t=>/^[a-z]+$/.test(t)?t:t.normalize('NFC').toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim()
// Most entries are plain ASCII and need no accent handling.
const folded=t=>/^[a-z ]+$/.test(t=cleanWord(t))?t:norm(t).replace(/[-'‐‑]/g,' ').replace(/ +/g,' ').trim()
const withoutArticle=t=>cleanWord(t).replace(/^(?:(?:le|la|les|un|une|des|du|de la) |(?:l|d|j|m|t|s|n|qu)')/,'')
const otherLang=d=>d==='fr'?'vi':'fr'
const dictPath=(d,w='')=>'dictionary/'+d+'/'+encodeURIComponent(w)
const dictKey=(d,w)=>d+':'+w
let lookupLang='fr',lookupTimer,lookupList=[],lookupVersion=0
const lexiconURL=d=>'lexicon/'+d+'.js?v=3'
function loadLexicon(d){
 if(lexData[d])return Promise.resolve()
 if(!lexLoads[d])lexLoads[d]=new Promise((resolve,reject)=>{
  const js=document.createElement('script')
  js.src=lexiconURL(d)
  js.onload=()=>lexData[d]?resolve():reject()
  js.onerror=reject
  document.head.appendChild(js)
 }).catch(()=>{delete lexLoads[d];throw Error('lexicon')})
 return lexLoads[d]
}
function makeIndex(d,source){
 const map=new Map(),fr=d==='fr'
 function item(word){
  const id=cleanWord(word)
  let el=map.get(id)
  if(!el){
   const key=folded(id),bare=fr?withoutArticle(id):''
   map.set(id,el={word,id,key,short:bare===id?key:folded(bare),parts:[],top:[],samples:[],course:[]})
  }
  return el
 }
 for(const [a,b,af,bv] of basics){
  const el=item(fr?a:b)
  if(!el.top.includes(fr?b:a))el.top.push(fr?b:a)
  if(af)el.samples.push(fr?[af,bv]:[bv,af])
 }
 for(const w of words(all)){
  const el=item(fr?w.fr:w.vi)
  if(!el.top.some(t=>cleanWord(t)===cleanWord(fr?w.vi:w.fr)))el.top.push(fr?w.vi:w.fr)
  el.course.push(w)
 }
 for(const [word,...parts] of source){
  const el=item(word)
  if(el.word!==word&&!el.parts.length)el.alternate=word
  el.parts.push(...parts)
 }
 const rows=Array.from(map.values()),plainVerbs=new Map()
 for(const el of rows)if(fr&&(el.parts.some(p=>p[0]==='verb')||el.top.length)&&/(?:er|ir|re|oir)$/.test(el.id)){
  el.verb=true
  const k=folded(el.id)
  plainVerbs.set(k,[...(plainVerbs.get(k)||[]),el.id])
 }
 return {map,rows,plainVerbs}
}
const erEnds=['erions','eriez','eraient','erais','erait','erons','erez','eront','erai','eras','era','aient','èrent','ions','iez','ais','ait','ant','ées','ons','ent','ée','és','ez','es','ai','as','é','e','a']
const irEnds=['issaient','issions','issiez','issais','issait','issons','issent','issant','irions','iriez','iraient','irais','irait','irons','irez','iront','issez','isses','isse','irai','iras','ira','ies','is','it','ie','i']
const reEnds=['rions','riez','raient','rais','rait','rons','rez','ront','rai','ras','ra','aient','ions','iez','ais','ait','ant','ons','ent','ues','ez','ue','us','es','u','s','e','']
const uireEnds=['saient','sions','siez','sais','sait','sant','sons','sent','sez','tes','ts','te','s','t']
// Possible dictionary forms of an inflected French word. Callers keep only those present in the index.
function baseForms(q){
 const verbs=[],words=[]
 const cut=(ends,add,then=x=>[x])=>{for(const e of ends)if(q.endsWith(e)&&q.length-e.length>1)verbs.push(...then(q.slice(0,q.length-e.length)).map(s=>s+add))}
 cut(erEnds,'er',s=>[s,s.replace(/ge$/,'g'),s.replace(/ç$/,'c'),s.replace(/i$/,'y'),s.replace(/([lt])\1$/,'$1'),s.replace(/è([^aeiouyé]{1,2})$/,'é$1'),s.replace(/è([^aeiouyé]{1,2})$/,'e$1')])
 cut(irEnds,'ir');cut(reEnds,'re')
 cut(uireEnds,'re',s=>s.endsWith('ui')?[s]:[])
 for(const s of new Set([q,q.replace(/[sx]$/,'')])){
  if(s!==q)words.push(s,s.replace(/au$/,'al'))
  for(const [end,to] of [['euse','eux'],['euse','eur'],['trice','teur'],['ive','if'],['enne','en'],['onne','on'],['ère','er'],['lle','l'],['tte','t'],['e','']])if(s.endsWith(end)&&s.length-end.length>1)words.push(s.slice(0,-end.length)+to)
 }
 return {verbs,words}
}
// Maps each likely base entry to whether it should come before words differing only by accents.
function rootEntries(q,index){
 const out=new Map(),add=(w,sure,plain=false)=>{const id=cleanWord(w),el=index.map.get(id);if(el&&id!==q)out.set(id,out.get(id)||sure||!plain&&!!el.top.length)}
 const isVerb=w=>index.map.get(cleanWord(w))?.verb
 const irregular=t=>{
  if(Object.hasOwn(forms,t))return add(forms[t],true)
  for(let i=1;i<=t.length-3;i++){
   const tail=t.slice(i)
   if(Object.hasOwn(forms,tail)&&isVerb(t.slice(0,i)+forms[tail]))return add(t.slice(0,i)+forms[tail],true)
  }
 }
 irregular(q)
 const {verbs,words}=baseForms(q)
 verbs.filter(isVerb).forEach(v=>add(v))
 // Singular forms may lead; masculine guesses such as « ete » → « et » must not.
 for(const w of words){add(w,false,w!==q.replace(/[sx]$/,''));irregular(w)}
 if(!out.size){
  const plain=folded(q)
  if(Object.hasOwn(formsPlain,plain)){const id=cleanWord(formsPlain[plain]);if(index.map.has(id))out.set(id,false)}
  for(const v of baseForms(plain).verbs)for(const id of index.plainVerbs.get(v)||[])add(id)
 }
 return out
}
function matchEntries(index,d,text){
 const exact=cleanWord(text).replace(/[.,!?…]+$/,'').trim(),key=folded(exact)
 if(!key)return []
 // Drop the subject in questions such as « avez-vous » or « va-t-il ».
 const base=d==='fr'?withoutArticle(exact).replace(/-(?:t-)?(?:je|tu|il|elle|on|nous|vous|ils|elles|ce|y|en|moi|toi|le|la|les|lui|leur)$/,''):exact
 const baseKey=folded(base),roots=d==='fr'?rootEntries(base,index):new Map()
 const scored=[]
 for(const el of index.rows){
  let rank
  if(el.id===exact)rank=d==='vi'&&key===exact&&!el.top.length?1:0
  else if(roots.has(el.id))rank=roots.get(el.id)?.5:1.5
  else if(el.key===key)rank=1
  else if(el.key===baseKey)rank=el.id===base?.4:2
  else if(el.short===key)rank=3
  else if(el.key.startsWith(key))rank=4
  else if(el.short.startsWith(key))rank=5
  else if(key.length>=2&&el.key.includes(' '+key))rank=6
  else if(key.length>=3&&el.key.includes(key))rank=7
  else continue
  scored.push([rank,el])
 }
 scored.sort(([x,a],[y,b])=>x-y||Number(!!b.top.length)-Number(!!a.top.length)||a.word.length-b.word.length||a.word.localeCompare(b.word,d))
 const entries=scored.map(p=>p[1])
 if(d==='vi'&&lexData.verbs&&!index.map.has(exact)){
  const time=exact.match(/^(đã|đang|sắp|vừa|sẽ) (.+)$/)
  const el=time&&index.map.get(time[2])
  if(el&&vietnameseVerbs(el).length){
   const tense={'đã':'PC','đang':'P','sắp':'FP','vừa':'R','sẽ':'F'}[time[1]]
   return [{...el,timeHint:tense},...entries.filter(w=>w!==el)]
  }
 }
 return withVerbs(entries,index,d,text)
}
function dictChips(d,list){
 return list.map(w=>link(dictPath(d,w),esc(w),'dict-chip')).join('')
}
function dictShelf(){
 const box=$('#shelf')
 if(!box)return
 const ids=Object.keys(st.dictionary).sort((a,b)=>st.dictionary[b]-st.dictionary[a])
 box.innerHTML=`<div class="spread"><h3>${icon('bookmark',17)} Từ đã lưu</h3><small>${ids.length}</small></div>`+
 (ids.length?'<div class="saved-list">'+ids.map(id=>link(dictPath(id.slice(0,2),id.slice(3)),`<span>${esc(id.slice(3))}</span><small>${id.startsWith('fr:')?'FR':'VI'}</small>`)).join('')+'</div>':'<p>Bấm biểu tượng đánh dấu bên cạnh từ để ôn lại ở đây.</p>')
}
function dictBookmark(i,button){
 const w=lookupList[i],k=dictKey(lookupLang,w.word)
 if(st.dictionary[k])delete st.dictionary[k]
 else st.dictionary[k]=Date.now()
 save()
 const marked=!!st.dictionary[k]
 button.classList.toggle('marked',marked)
 if(marked)motion(button.firstChild,'pop')
 button.setAttribute('aria-pressed',marked)
 button.title=marked?'Bỏ lưu':'Lưu từ'
 button.setAttribute('aria-label',button.title)
 dictShelf()
}
function sayFrench(i){
 readFrench(lookupList[i].word)
}
function readFrench(text){
 if(!('speechSynthesis' in window))return toast('Trình duyệt chưa hỗ trợ đọc thành tiếng.')
 const line=new SpeechSynthesisUtterance(text)
 line.lang='fr-FR';line.rate=.88
 const voices=speechSynthesis.getVoices()
 const voice=voices.find(v=>v.lang.startsWith('fr')&&v.localService)||voices.find(v=>v.lang.startsWith('fr'))
 if(voice)line.voice=voice
 else if(voices.length)return toast('Thiết bị chưa có giọng đọc tiếng Pháp.')
 line.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))toast('Chưa thể phát giọng đọc tiếng Pháp.')}
 speechSynthesis.cancel();speechSynthesis.speak(line)
}
function entryHTML(el,i,d){
 const fr=d==='fr',dest=otherLang(d),saved=!!st.dictionary[dictKey(d,el.word)]
 const ipa=el.parts.find(p=>p[2])?.[2]||(fr&&Object.hasOwn(phonetics,el.id)?phonetics[el.id]:'')
 const conjugation=fr&&el.parts.flatMap(p=>p[3]).map(t=>t.match(/Dạng biến tố của ([\p{L}’'-]+)/u)?.[1]).find(Boolean)
 const base=conjugation&&lexIndexes.fr.map.get(cleanWord(conjugation))
 const baseMeaning=base&&(base.top[0]||base.parts[0]?.[3][0])
 const gender=fr&&Object.keys(genders).find(k=>genders[k].split(' ').includes(el.id))
 const examplesHTML=rows=>rows.length?`<div class="examples">${rows.slice(0,2).map(([a,b])=>`<div><b lang="${d}">${esc(a)}</b><span lang="${dest}">${esc(b)}</span></div>`).join('')}</div>`:''
 const examples=el.parts.flatMap(p=>p[4]||[])
 const defs=new Set(el.top.map(cleanWord))
 const parts=el.parts.map(([pos,g,_,glosses])=>{
  const senses=glosses.filter(t=>{
   const k=cleanWord(t.replace(/\.$/,''))
   if(defs.has(k))return false
   defs.add(k);return true
  })
  const title=[lexPOS[pos],g==='m'?'giống đực':g==='f'?'giống cái':g==='mf'?'hai giống':''].filter(Boolean).join(' · ')
  return `<div class="meaning">${title?'<small>'+title+'</small>':''}${senses.length?'<ol>'+senses.map(t=>'<li lang="'+dest+'">'+esc(t.replace(/: *## /g,': ').replace(/ *## /g,' · '))+'</li>').join('')+'</ol>':''}</div>`
 }).join('')
 const source='https://'+dest+'.wiktionary.org/wiki/'+encodeURIComponent(el.alternate||el.word)
 return `<article class="card pad definition">
 <div class="flex"><h2 lang="${d}">${esc(el.word)}</h2>
 ${fr?btn('sayFrench('+i+')',icon('volume-2',19),'round','Nghe phát âm tiếng Pháp'):''}
 <button type="button" class="star ${saved?'marked':''}" onclick="dictBookmark(${i},this)" aria-label="${saved?'Bỏ lưu':'Lưu từ'}" title="${saved?'Bỏ lưu':'Lưu từ'}" aria-pressed="${saved}">${icon('bookmark')}</button></div>
 ${ipa||gender?`<div class="lex-meta">${ipa?'/'+esc(ipa)+'/ ':''}${gender?(ipa?' · ':'')+(gender==='m'?'Danh từ giống đực':'Danh từ giống cái'):''}</div>`:''}
 ${el.top.length?`<div class="translation flex wrapline" lang="${dest}">${el.top.map(t=>link(dictPath(dest,t),esc(t)+icon('arrow-up-right',14))).join('')}</div>`:''}
 ${baseMeaning?link(dictPath('fr',base.word),esc(base.word)+' · '+esc(baseMeaning)+icon('arrow-up-right',15),'back'):''}
 ${examplesHTML(el.samples)}
 ${el.timeHint?'<p class="v-note">Gợi ý theo từ chỉ thời gian. Chọn lại thì nếu ngữ cảnh khác.</p>':''}
 ${i===0&&!el.top.length&&el.parts.length&&(el.match||(fr&&verbSpec(el.word))||(!fr&&vietnameseVerbs(el).length))?'<p class="v-meaning">'+esc((el.parts.find(a=>a[0]==='verb')||el.parts[0])[3][0])+'</p>':''}
 ${verbPanel(el,i,d,i===0)}
 ${parts?`<details ${el.top.length?'':'open'}><summary>Nghĩa từ Wiktionary</summary>${parts}${examplesHTML(examples)}
 <a href="${esc(source)}" target="_blank" rel="noopener noreferrer" class="lex-source">Mục từ gốc ${icon('external-link',13)}</a></details>`:''}
 ${el.course.map(w=>link(lessonURL(w.l),icon('book-open',15)+label(w.l)+' · '+esc(w.l.name),'back')).join('')}
 </article>`
}
function drawEntries(start=0){
 const target=$('#lookup-results')
 $('#more-entries')?.remove()
 const end=Math.min(start+5,lookupList.length)
 target.insertAdjacentHTML('beforeend',lookupList.slice(start,end).map((el,j)=>entryHTML(el,start+j,lookupLang)).join(''))
 if(end<lookupList.length)target.insertAdjacentHTML('beforeend',`<button class="soft" id="more-entries" onclick="drawEntries(${end})">Xem thêm ${icon('chevron-down',16)}</button>`)
}
function lookupNow(push=false){
 const input=$('#query'),d=lookupLang,idx=lexIndexes[d]
 if(!input||!$('#lookup-results'))return
 const q=input.value.trim()
 if(push)setURL('#'+dictPath(d,q))
 if(!idx)return
 const sample=d==='fr'?'bonjour':'xin chào'
 lookupList=matchEntries(idx,d,q||sample)
 if(push&&q&&lookupList.length&&(lookupList[0].match||lookupList[0].key===folded(q)))rememberLookup(d,q)
 if(!q)lookupList=lookupList.slice(0,1)
 $('#lex-count').textContent=idx.rows.length.toLocaleString('vi-VN')+' mục từ'
 $('#lookup-status').textContent=!q?'Tra thử':lookupList.length?lookupList.length.toLocaleString('vi-VN')+' kết quả':'Chưa tìm thấy từ này'
 $('#lookup-results').innerHTML=lookupList.length?'':empty('Thử bỏ mạo từ, dùng động từ nguyên mẫu hoặc đổi chiều tra cứu.')
 const alt=lookupList.length?lookupList.slice(1,7).filter(w=>w.match||w.key.startsWith(folded(q))||w.short===folded(q)).map(w=>w.word):spellingHints(idx,q)
 if(!lookupList.length&&alt.length)$('#lookup-status').textContent='Có phải bạn muốn tra…?'
 $('#lookup-suggest').innerHTML=q&&alt.length?dictChips(d,alt):''
 drawEntries()
}
function queueLookup(){
 clearTimeout(lookupTimer)
 lookupTimer=setTimeout(()=>lookupNow(true),140)
}
async function dictionary(dir,raw){
 const version=++lookupVersion
 clearTimeout(lookupTimer)
 const d=dir==='vi'||dir==='fr'?dir:(st.dictLang||'fr')
 lookupLang=d
 if(st.dictLang!==d){st.dictLang=d;save()}
 const fr=d==='fr'
 let query=''
 try{query=decodeURIComponent(raw||'').slice(0,100)}catch{}
 main.innerHTML=`<div class="spread wrapline"><h1>Từ điển</h1>${link('words',icon('layers',16)+' Từ vựng theo bài','back')}</div>
 <div class="card pad lex-search">
 <div class="spread wrapline"><div class="flex direction">
 ${['fr','vi'].map(l=>link(dictPath(l),lexLang[l]+icon('arrow-right',15)+lexLang[otherLang(l)],l===d?'primary':'soft')).join('')}
 </div><small id="lex-count">Đang tải từ điển…</small></div>
 <form class="search flex" onsubmit="event.preventDefault();clearTimeout(lookupTimer);lookupNow(true)">
 ${icon('search',20)}<input id="query" type="search" autocomplete="off" maxlength="100" lang="${d}" value="${esc(query)}" placeholder="${fr?'Nhập từ tiếng Pháp…':'Nhập từ tiếng Việt…'}" aria-label="Tra từ tiếng ${lexLang[d]}" oninput="queueLookup()" spellcheck="false"><button class="primary" type="submit">Tra từ</button></form>
 <div class="lex-tips flex wrapline"><small>Có thể gõ không dấu</small>${dictChips(d,fr?['manger','je suis','j’ai mangé','se lever']:['ăn','học','đi','cảm ơn'])}</div></div>
 <div class="lex-layout"><section><div class="spread"><h3 id="lookup-status" role="status"></h3><button type="button" class="soft jump-saved" onclick="$('#shelf').scrollIntoView()">${icon('bookmark',15)}Đã lưu</button></div><div class="flex wrapline" id="lookup-suggest"></div><div id="lookup-results"></div></section>
 <aside><div class="card pad" id="shelf"></div><div id="lex-recent" class="card pad"></div><p class="lex-credit">Bảng chia từ <a href="https://github.com/hihiu25jusssss/inspire-francais/tree/main/lexicon" target="_blank" rel="noopener">Lefff · LGPL-LR</a>. Nghĩa và ví dụ từ <a href="https://vi.wiktionary.org/" target="_blank" rel="noopener">Wiktionary tiếng Việt</a> và <a href="https://fr.wiktionary.org/" target="_blank" rel="noopener">Wiktionnaire</a> qua <a href="https://kaikki.org/" target="_blank" rel="noopener">Kaikki.org</a>. Dữ liệu đã rút gọn theo <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>, kèm từ vựng Inspire.</p></aside></div>`
 dictShelf();renderRecent()
 const verbsReady=loadLexicon('verbs').catch(()=>null)
 if(!lexIndexes[d]||!lexData[d]){
  $('#lookup-results').innerHTML='<div class="card pad ghost"><i></i><i></i><i></i></div>'
  try{
   await loadLexicon(d)
   if(!lexIndexes[d]||lexIndexes[d].partial)lexIndexes[d]=makeIndex(d,lexData[d])
  }catch{
   lexIndexes[d]={...makeIndex(d,[]),partial:true}
  }
 }
 await verbsReady
 if(version!==lookupVersion||!$('#lookup-results'))return
 lookupNow()
 if(query&&lookupList.length&&(lookupList[0].match||lookupList[0].key===folded(query)))rememberLookup(d,query)
 if(!lexData.verbs)$('#lex-count').insertAdjacentHTML('afterend','<small>Chưa tải được bảng chia. <button class="back" onclick="render()">Thử lại</button></small>')
 if(lexIndexes[d].partial)$('#lex-count').insertAdjacentHTML('afterend','<small>Đang dùng từ cơ bản. <button class="back" onclick="render()">Thử tải lại</button></small>')
}

// Recent searches remain local. Keep this separate from learning progress.
const recentKey='inspire-lookups-v1'
function recentWords(){
 try{
  const a=JSON.parse(localStorage.getItem(recentKey)||'[]')
  return a.filter(x=>Array.isArray(x)&&['fr','vi'].includes(x[0])&&typeof x[1]==='string'&&x[1].length<=100).slice(0,10)
 }catch{return []}
}
function renderRecent(){
 const el=$('#lex-recent')
 if(!el)return
 const a=recentWords()
 el.hidden=!a.length
 el.innerHTML=!a.length?'':`<div class="spread"><h3>Đã tra gần đây</h3>${btn('clearRecent()','Xóa lịch sử','back')}</div><div class="flex wrapline">${a.map(([d,w])=>dictChips(d,[w])).join('')}</div>`
}
function rememberLookup(d,t){
 const a=recentWords().filter(([lang,w])=>lang!==d||cleanWord(w)!==cleanWord(t))
 try{localStorage.setItem(recentKey,JSON.stringify([[d,t],...a].slice(0,10)))}catch{}
 renderRecent()
}
function clearRecent(){
 try{localStorage.removeItem(recentKey)}catch{}
 renderRecent()
}
function spellingHints(index,text){
 const q=folded(text)
 if(q.length<3||q.length>28)return []
 const found=[]
 for(const {key,word} of index.rows){
  if(Math.abs(key.length-q.length)>1)continue
  let i=0
  while(i<q.length&&q[i]===key[i])i++
  const match=key.length===q.length?q.slice(i+1)===key.slice(i+1)||q[i]===key[i+1]&&q[i+1]===key[i]&&q.slice(i+2)===key.slice(i+2):
    q.slice(i+Number(q.length>key.length))===key.slice(i+Number(q.length<key.length))
  if(match)found.push(word)
  if(found.length>=6)break
 }
 return found
}
let popRequest=0
async function quickDefinition(d,text){
 flush()
 const token=++popRequest
 dialog.innerHTML=`<div class="spread"><h3>Tra nhanh</h3>${btn('dialog.close()',icon('x'),'round','Đóng')}</div><div id="pop-dict">Đang tra…</div>`
 dialog.showModal()
 await Promise.allSettled([loadLexicon(d),loadLexicon('verbs')])
 if(!dialog.open||!$('#pop-dict')||token!==popRequest)return
 if(!lexIndexes[d]||lexIndexes[d].partial)lexIndexes[d]={...makeIndex(d,lexData[d]||[]),partial:!lexData[d]}
 const results=matchEntries(lexIndexes[d],d,text)
 const el=results.find(w=>w.match||w.key===folded(text)||w.key===folded(withoutArticle(text)))
 const popup=$('#pop-dict')
 if(el){
  rememberLookup(d,text)
  const defs=el.top.length?el.top.slice(0,3):el.parts.flatMap(p=>p[3]).slice(0,2)
  const sample=el.samples[0]||el.parts.find(p=>p[4]?.length)?.[4][0]
  const verb=d==='fr'?el.match||verbSpec(el.word):vietnameseVerbs(el)[0]
  popup.innerHTML=`<div class="flex"><h2>${esc(el.word)}</h2>${d==='fr'?btn("readFrench(this.previousElementSibling.textContent)",icon('volume-2'),'round','Nghe phát âm'):''}</div><p>${defs.map(esc).join(' · ')}</p>
  ${verb?'<b>'+esc(verb.name)+' · '+tenseInfo[verb.tense||'P'][0]+'</b><p>'+conjugate(verb,verb.tense||'P',verb.gender).map(r=>esc(r.full)).join(' · ')+'</p>':''}
  ${sample?'<div class="examples"><b>'+esc(sample[0])+'</b><span>'+esc(sample[1])+'</span></div>':''}`
 }else popup.textContent='Chưa tìm thấy mục từ khớp.'
 popup.insertAdjacentHTML('beforeend',link(dictPath(d,text),'Mở từ điển '+icon('arrow-right',15),'back'))
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a.quick-lookup')
 if(!a||section!=='study'||e.ctrlKey||e.metaKey||e.shiftKey)return
 e.preventDefault()
 quickDefinition(a.getAttribute('href').split('/')[1],a.textContent)
})
const popButton=document.createElement('button')
popButton.className='primary selection-lookup'
popButton.textContent='Tra nhanh'
popButton.hidden=true
document.body.appendChild(popButton)
popButton.onpointerdown=e=>e.preventDefault()
popButton.onclick=()=>{popButton.hidden=true;quickDefinition('fr',popButton.dataset.text)}
document.addEventListener('selectionchange',()=>{
 const selection=getSelection()
 popButton.hidden=true
 if(section!=='study'||dialog.open||!selection.rangeCount||selection.isCollapsed)return
 const text=selection.toString().trim().replace(/^[“«"]+|[”»",.!?]+$/g,'')
 if(!text||text.length>65||!$('#pane')?.contains(selection.anchorNode)||!selection.anchorNode.parentElement?.closest('[lang=fr],.concept,.tip,.fr'))return
 const rect=selection.getRangeAt(0).getBoundingClientRect()
 popButton.style.left=Math.min(innerWidth-118,Math.max(8,rect.left))+'px'
 popButton.style.top=(rect.top>=55?rect.top-50:rect.bottom+6)+'px'
 popButton.dataset.text=text;popButton.hidden=false
})
window.addEventListener('scroll',()=>popButton.hidden=true,{passive:true})
window.addEventListener('hashchange',()=>popButton.hidden=true)
