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
  el.top.push(fr?b:a)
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
 return scored.map(p=>p[1])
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
 const w=lookupList[i]
 if(!('speechSynthesis' in window))return toast('Trình duyệt chưa hỗ trợ đọc thành tiếng.')
 const line=new SpeechSynthesisUtterance(w.word)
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
 if(!q)lookupList=lookupList.slice(0,1)
 $('#lex-count').textContent=idx.rows.length.toLocaleString('vi-VN')+' mục từ'
 $('#lookup-status').textContent=!q?'Tra thử':lookupList.length?lookupList.length.toLocaleString('vi-VN')+' kết quả':'Chưa tìm thấy từ này'
 $('#lookup-results').innerHTML=lookupList.length?'':empty('Thử bỏ mạo từ, dùng động từ nguyên mẫu hoặc đổi chiều tra cứu.')
 const alt=lookupList.slice(1,7).filter(w=>w.key.startsWith(folded(q))||w.short===folded(q)).map(w=>w.word)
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
 <div class="lex-tips flex wrapline"><small>Có thể gõ không dấu</small>${dictChips(d,fr?['école','manger','maison','merci']:['trường học','cảm ơn','gia đình','hạnh phúc'])}</div></div>
 <div class="lex-layout"><section><div class="spread"><h3 id="lookup-status" role="status"></h3><button type="button" class="soft jump-saved" onclick="$('#shelf').scrollIntoView()">${icon('bookmark',15)}Đã lưu</button></div><div class="flex wrapline" id="lookup-suggest"></div><div id="lookup-results"></div></section>
 <aside><div class="card pad" id="shelf"></div><p class="lex-credit">Nghĩa và ví dụ từ <a href="https://vi.wiktionary.org/" target="_blank" rel="noopener">Wiktionary tiếng Việt</a> và <a href="https://fr.wiktionary.org/" target="_blank" rel="noopener">Wiktionnaire</a> qua <a href="https://kaikki.org/" target="_blank" rel="noopener">Kaikki.org</a>. Dữ liệu đã rút gọn theo <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>, kèm từ vựng Inspire.</p></aside></div>`
 dictShelf()
 if(!lexIndexes[d]||!lexData[d]){
  $('#lookup-results').innerHTML='<div class="card pad ghost"><i></i><i></i><i></i></div>'
  try{
   await loadLexicon(d)
   if(!lexIndexes[d]||lexIndexes[d].partial)lexIndexes[d]=makeIndex(d,lexData[d])
  }catch{
   lexIndexes[d]={...makeIndex(d,[]),partial:true}
  }
 }
 if(version!==lookupVersion||!$('#lookup-results'))return
 lookupNow()
 if(lexIndexes[d].partial)$('#lex-count').insertAdjacentHTML('afterend','<small>Đang dùng từ cơ bản. <button class="back" onclick="render()">Thử tải lại</button></small>')
}
