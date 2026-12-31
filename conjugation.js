// P, I, F, C, J, S, T, Y, G, K are Lefff tense keys. Compound forms use the
// corresponding simple form of the auxiliary and the lexical past participle.
const tenseInfo={
 P:['Présent','Hiện tại','Việc đang diễn ra, thói quen hoặc sự thật.','Je mange à midi.','Tôi ăn lúc trưa.'],
 PC:['Passé composé','Quá khứ kép','Kể việc đã xảy ra và kết thúc. Trợ động từ ở hiện tại + phân từ quá khứ.','Hier, elle est partie à huit heures.','Hôm qua cô ấy đã đi lúc tám giờ.'],
 I:['Imparfait','Quá khứ chưa hoàn thành','Tả bối cảnh, thói quen hoặc hành động đang diễn ra trong quá khứ.','Je lisais quand tu as appelé.','Tôi đang đọc thì bạn gọi.'],
 FP:['Futur proche','Tương lai gần','Aller ở hiện tại + nguyên mẫu. Dùng cho dự định hoặc việc sắp xảy ra.','Nous allons dîner.','Chúng tôi sắp ăn tối.'],
 F:['Futur simple','Tương lai đơn','Dùng cho dự đoán hoặc lời hứa. Chú ý gốc bất quy tắc như ser-, aur- và ir-.','Je viendrai demain.','Ngày mai tôi sẽ đến.'],
 R:['Passé récent','Vừa mới','Venir ở hiện tại + de hoặc d’ + nguyên mẫu.','Je viens de finir.','Tôi vừa làm xong.'],
 C:['Conditionnel présent','Điều kiện hiện tại','Đưa ra đề nghị lịch sự hoặc nói về một giả thiết. Gốc tương lai + đuôi imparfait.','Je voudrais un café.','Tôi muốn một cà phê.'],
 Y:['Impératif présent','Mệnh lệnh','Đề nghị, hướng dẫn hoặc ra lệnh. Bỏ chủ ngữ, chỉ dùng các ngôi tu, nous và vous.','Écoutez et répétez !','Hãy nghe và nhắc lại!'],
 S:['Subjonctif présent','Giả định hiện tại','Thường theo sau il faut que, je veux que hoặc một cách diễn đạt cảm xúc.','Il faut que tu viennes.','Bạn cần phải đến.'],
 PQ:['Plus-que-parfait','Quá khứ hoàn thành','Trợ động từ ở imparfait + phân từ quá khứ. Diễn tả việc đã xong trước một mốc quá khứ.','Elle avait déjà mangé quand je suis arrivé.','Cô ấy đã ăn rồi khi tôi đến.'],
 FA:['Futur antérieur','Tương lai hoàn thành','Trợ động từ ở futur simple + phân từ quá khứ. Một việc sẽ hoàn tất trước mốc tương lai.','À midi, nous aurons fini.','Đến trưa chúng tôi sẽ làm xong.'],
 CP:['Conditionnel passé','Điều kiện quá khứ','Trợ động từ ở conditionnel présent + phân từ quá khứ. Nói về điều lẽ ra đã xảy ra.','J’aurais aimé venir.','Tôi đã rất muốn đến mà không đến được.'],
 SP:['Subjonctif passé','Giả định quá khứ','Trợ động từ ở subjonctif présent + phân từ quá khứ. Việc trong mệnh đề phụ đã hoàn tất.','Je suis ravi que tu aies réussi.','Tôi rất vui vì bạn đã thành công.'],
 J:['Passé simple','Quá khứ đơn văn viết','Thường gặp trong truyện và văn bản lịch sử. Hội thoại thường dùng passé composé.','Il ouvrit la porte.','Anh ấy mở cửa.'],
 PA:['Passé antérieur','Tiền quá khứ văn viết','Trợ động từ ở passé simple + phân từ quá khứ. Thường chỉ việc ngay trước một sự kiện kể bằng passé simple.','Dès qu’il eut fini, il sortit.','Ngay khi làm xong, anh ấy đi ra.'],
 T:['Subjonctif imparfait','Giả định quá khứ văn học','Dạng văn chương ít dùng trong hội thoại hiện đại.','Il fallait qu’il vînt.','Lúc đó anh ấy phải đến.'],
 ST:['Subjonctif plus-que-parfait','Giả định quá khứ hoàn thành','Trợ động từ ở subjonctif imparfait + phân từ quá khứ. Chủ yếu để đọc văn cổ.','Je doutais qu’il eût compris.','Tôi nghi ngờ liệu anh ấy đã hiểu chưa.'],
 YP:['Impératif passé','Mệnh lệnh hoàn thành','Yêu cầu hoàn thành việc trước một thời hạn. Trợ động từ ở mệnh lệnh + phân từ quá khứ.','Ayez fini avant midi !','Hãy làm xong trước buổi trưa!']
}
const compound={PC:'P',PQ:'I',FA:'F',CP:'C',SP:'S',PA:'J',ST:'T',YP:'Y'}
const etreVerbs=new Set('aller arriver partir venir revenir devenir parvenir advenir survenir intervenir naître renaître mourir décéder entrer rentrer sortir ressortir retourner rester tomber retomber repartir apparaître reparaître échoir provenir remonter redescendre descendre monter passer repasser'.split(' '))
const dualVerbs=new Set('monter descendre rentrer sortir retourner passer repasser remonter redescendre ressortir'.split(' '))
const indirectReflexives=new Set('parler téléphoner écrire répondre sourire plaire déplaire succéder nuire mentir rire ressembler convenir rendre acheter dire demander permettre promettre'.split(' '))
const mustReflexive=new Set('souvenir enfuir absenter méfier évanouir emparer abstenir'.split(' '))
const aspirated=/^(?:ha[ïi]|harc|hach|happ|hant|hauss|hurl|heurt|handicap|hât|hiss|hont|hériss)/
const beginsVowel=t=>/^[aeiouyéèêëâîïôûùœàh]/i.test(t)&&!aspirated.test(t)
const elide=(prefix,t)=>beginsVowel(t)?prefix.slice(0,-1)+'’'+t:prefix+' '+t
const pronouns=['je','tu','il','nous','vous','ils'],pronounsF=['je','tu','elle','nous','vous','elles']
const refPronouns=['me','te','se','nous','vous','se']
const verbStems=new Map(),verbCache=new Map()
function verbData(v){
 if(!lexData.verbs||!Object.hasOwn(lexData.verbs[1],v))return null
 if(verbCache.has(v))return verbCache.get(v)
 const [cut,model]=lexData.verbs[0][lexData.verbs[1][v]],stem=v.slice(0,v.length-cut)
 const rows=Object.fromEntries(Object.entries(model).map(([k,row])=>[k,row.map(end=>end==null?null:stem+end)]))
 verbCache.set(v,rows)
 return rows
}
function initVerbIndex(){
 if(!lexData.verbs||verbStems.size)return
 const [models,verbs]=lexData.verbs
 for(const [v,n] of Object.entries(verbs)){
  const stem=folded(v.slice(0,v.length-models[n][0]))
  if(!verbStems.has(stem))verbStems.set(stem,[])
  verbStems.get(stem).push(v)
 }
}
function verbSpec(word){
 let v=cleanWord(word),ref=/^s(?:e |')/.test(v)
 if(ref)v=v.replace(/^s(?:e |')/,'')
 if(!verbData(v))return null
 ref=ref||mustReflexive.has(v)
 return {v,ref,name:ref?elide('se',v):v,aux:ref||etreVerbs.has(v)?'être':'avoir'}
}
function reflex(i,t){return [3,4].includes(i)?refPronouns[i]+' '+t:elide(refPronouns[i],t)}
function conjugate(spec,tense,feminine=false){
 const {v,ref,aux}=spec,data=verbData(v),imp=tense==='Y'||tense==='YP'
 const subj=['S','SP','T','ST'].includes(tense)
 const noAgreement=ref&&indirectReflexives.has(v)
 const impersonal=v==='falloir'||v==='pleuvoir'
 const persons=feminine&&!impersonal?pronounsF:pronouns
 const lines=[]
 for(let i=0;i<6;i++){
  if(!data.P[i]||impersonal&&i!==2)continue
  let value,finite,tail='',part=''
  if(compound[tense]){
   const code=compound[tense]
   if(!data.K?.[0]||!data[code]?.[i]||ref&&imp)continue
   finite=verbData(aux)[code]?.[i]
   const agree=aux==='être'&&!noAgreement
   const index=agree?Number(i>=3)+2*Number(feminine):0
   part=data.K[index]||data.K[0]
   tail=' '+part
  }else if(tense==='FP'||tense==='R'){
   finite=verbData(tense==='FP'?'aller':'venir').P[i]
   const infinitive=ref?reflex(i,v):v
   tail=' '+(tense==='R'?elide('de',infinitive):infinitive)
  }else finite=data[tense]?.[i]
  if(!finite||finite==='NA')continue
  if(ref&&tense!=='FP'&&tense!=='R')finite=imp?finite+'-'+(i===1?'toi':persons[i]):reflex(i,finite)
  value=finite+tail
  let full=imp?value:i===0?elide('je',value):persons[i]+' '+value
  if(subj)full=elide('que',full)
  lines.push({i,subject:persons[i],full,value,part})
 }
 return lines
}
function candidates(last){
 const k=folded(last),out=[]
 if(!k)return out
 for(let n=0;n<=k.length;n++){
  for(const v of verbStems.get(k.slice(0,n))||[]){
   const data=verbData(v)
   if(folded(v)===k||Object.values(data).some(row=>row.some(t=>t&&folded(t)===k)))out.push(v)
  }
 }
 return out
}
function decodeVerb(text){
 if(!lexData.verbs)return []
 initVerbIndex()
 const q=cleanWord(text).replace(/[.!?…]+$/,'').replace(/^puis-je$/,'je peux').replace(/^je puis$/,'je peux').replace(/^on /,'il ').trim()
 if(!q||q.length>72)return []
 const bare=q.replace(/-(toi|nous|vous)$/,'').split(/[ ']/).at(-1)
 const isRef=/(?:^| )(?:me |te |se |[mts]'|nous nous |vous vous )|-(toi|nous|vous)$/.test(q)
 const matches=[]
 const key=folded(q)
 for(const v of candidates(bare)){
  const spec=verbSpec(isRef?elide('se',v):v)
  if(!spec)continue
  const hits=[]
  const check=(form,tense,gender=false,row=null,aux=spec.aux)=>{
   if(!form||folded(form)!==key)return
   const exact=cleanWord(form)===q
   if(!exact&&/[^a-z '-]/.test(q))return
   hits.push({tense,gender,row,aux,exact,form})
  }
  check(spec.name,'P')
  const data=verbData(v)
  for(const t of Object.keys(tenseInfo)){
   if(!compound[t]&&!['FP','R'].includes(t)&&!data[t]?.some(f=>f&&folded(f)===folded(bare)))continue
   if(compound[t]&&!data.K?.some(f=>f&&folded(f)===folded(bare)))continue
   if(['FP','R'].includes(t)&&folded(v)!==folded(bare))continue
   const auxes=dualVerbs.has(v)&&!spec.ref&&compound[t]?['être','avoir']:[spec.aux]
   for(const aux of auxes)for(const gender of [false,true]){
    for(const line of conjugate({...spec,aux},t,gender)){
     const form=q.includes(' ')||q.includes("'")?line.full:line.value
     check(form,t,gender,line.i,aux)
     if(q.includes(' ')||q.includes("'"))check(line.value,t,gender,line.i,aux)
    }
   }
  }
  if(!spec.ref){
   data.K?.forEach((f,i)=>check(f,'PC',i>=2,null))
   check(data.G?.[0],'P')
  }
  hits.sort((a,b)=>Number(b.exact)-Number(a.exact))
  if(hits.length)matches.push({...spec,...hits[0],hits})
 }
 return matches.sort((a,b)=>Number(b.exact)-Number(a.exact)||Number(b.name===q)-Number(a.name===q)||Number(['être','falloir'].includes(b.v))-Number(['être','falloir'].includes(a.v)))
}

function vietnameseVerbs(el){
 const picks=new Map()
 function add(phrase){
  const s=cleanWord(phrase).replace(/[.?!]+$/,'').replace(/\s+\(.*$/,'')
  const spec=verbSpec(s)
  if(spec&&!picks.has(spec.name))picks.set(spec.name,spec)
 }
 for(const w of el.top)add(w)
 for(const [pos,,,senses] of el.parts)if(pos==='verb'){
  for(const gloss of senses)for(const word of gloss.split(/[,;]/))add(word)
 }
 return [...picks.values()]
}
function withVerbs(results,index,d,text){
 if(!lexData.verbs)return results
 if(d==='vi')return results
 const hits=decodeVerb(text)
 const prefixed=[],used=new Set()
 for(const spec of hits){
  const id=cleanWord(spec.name)
  let el=index.map.get(id)
  if(!el)el={word:spec.name,id,key:folded(id),short:'',top:[],course:[],parts:[],samples:[]}
  if(used.has(id))continue
  used.add(id)
  prefixed.push({...el,match:spec})
 }
 if(!prefixed.length)return results
 const rest=results.filter(el=>!used.has(el.id))
 const first=rest[0]
 const priority=prefixed.some(el=>el.match.exact&&['être','avoir','faire','falloir','aller','vouloir','pouvoir'].includes(el.match.v)&&!['a','as','est','été','fait','avions'].includes(cleanWord(text)))
 if(!priority&&first&&first.id===cleanWord(text)&&!first.parts.some(p=>p[3].some(s=>s.startsWith('Dạng biến tố')))&&!prefixed.some(el=>el.id===cleanWord(text))){
  const exact=rest.shift()
  return [exact,...prefixed,...rest]
 }
 return [...prefixed,...rest]
}
function verbPanel(el,i,d,open){
 if(!lexData.verbs)return ''
 const verbs=d==='vi'?vietnameseVerbs(el):[el.match||verbSpec(el.word)].filter(Boolean)
 if(!verbs.length)return ''
 el.verbs=verbs
 const v=verbs[0]
 return `<details class="conjugator" data-entry="${i}" ${open?'open':''} ontoggle="if(this.open&&!this.querySelector('.vt-body').childElementCount) showTable(this)">
 <summary>${icon('calendar-days',16)} Chia động từ <span lang="fr">${esc(v.name)}</span>${icon('chevron-down',16)}</summary>
 <div class="vt-body"></div></details>`
}
function showTable(box,action=''){
 if(!box.isConnected)return
 const el=lookupList[+box.dataset.entry]
 if(!el?.verbs)return
 const find=sel=>box.querySelector(sel)
 const n=Number(find('.v-verb')?.value||0),spec={...el.verbs[n]}
 const fresh=['','verb'].includes(action)
 const gender=fresh?!!spec.gender:!!find('.v-female')?.checked
 const canSwitch=dualVerbs.has(spec.v)&&!spec.ref
 if(!fresh&&canSwitch)spec.aux=find('.v-aux').value
 const data=verbData(spec.v),tense=fresh?el.timeHint||spec.tense||'P':find('.v-time').value
 const options=Object.keys(tenseInfo).filter(t=>conjugate(spec,t,gender).length)
 const current=options.includes(tense)?tense:options[0]
 if(!current)return
 const info=tenseInfo[current],rows=conjugate(spec,current,gender)
 const [exampleFr,exampleVi]=verbExample(spec,current,rows)
 const inputHit=spec.hits?.filter(h=>h.tense===current&&h.aux===spec.aux&&h.exact===spec.exact)||[]
 const formsFound=[...new Set(spec.hits?.filter(h=>h.exact===spec.exact&&h.row!=null).map(h=>tenseInfo[h.tense][0]))]
 const highlight=i=>inputHit.some(h=>h.row===i)
 const group=spec.v.endsWith('er')&&spec.v!=='aller'?1:spec.v.endsWith('ir')&&data.P[3]?.endsWith('issons')?2:3
 const impersonal=['pleuvoir','falloir'].includes(spec.v)
 const agree=spec.aux==='être'&&!(spec.ref&&indirectReflexives.has(spec.v))
 const gerund=data.G?.[0]
 const word=spec.name
 box.querySelector('summary span').textContent=word
 const quick=['P','PC','I','FP','F'].filter(t=>options.includes(t))
 const option=(value,text,sel)=>`<option value="${esc(value)}" ${value===sel?'selected':''}>${esc(text)}</option>`
 find('.vt-body').innerHTML=`
 ${el.verbs.length>1?`<label>Chọn động từ theo nghĩa<select class="v-verb" onchange="showTable(this.closest('details'),'verb')">${el.verbs.map((s,i)=>option(i,s.name,n)).join('')}</select></label>`:''}
 <div class="v-tags"><span>Nhóm ${group}${spec.ref?' · Phản thân':''}</span><span>Trợ động từ <b>${spec.aux}</b></span>${data.K?.[0]?'<span>Participe passé <b>'+esc(data.K[0])+'</b></span>':''}</div>
 ${formsFound.length?`<div class="v-found">“${esc(spec.form)}” · ${formsFound.join(' / ')}</div>`:''}
 ${canSwitch?`<label>Trợ động từ theo ngữ cảnh<select class="v-aux" onchange="showTable(this.closest('details'),'aux')">${option('être','être · di chuyển, không có tân ngữ trực tiếp',spec.aux)}${option('avoir','avoir · tác động lên một đối tượng',spec.aux)}</select></label>`:''}
 <div class="v-tabs">${quick.map(t=>`<button type="button" data-time="${t}" aria-pressed="${t===current}" onclick="this.closest('details').querySelector('.v-time').value=this.dataset.time;showTable(this.closest('details'),'time')">${tenseInfo[t][0]}</button>`).join('')}</div>
 <label class="v-choose">Thì và cách dùng<select class="v-time" onchange="showTable(this.closest('details'),'time')">${options.map(t=>option(t,tenseInfo[t][0]+' · '+tenseInfo[t][1],current)).join('')}</select></label>
 <p class="v-rule">${info[2]}</p>
 ${impersonal?'<small>Cách dùng vô nhân xưng với il.</small>':`<label class="v-switch"><input type="checkbox" class="v-female" ${gender?'checked':''} onchange="showTable(this.closest('details'),'gender')">Dùng chủ ngữ nữ · elle / elles</label>`}
 <div class="v-grid">${rows.map(({subject,i,full})=>`<button type="button" class="v-line ${highlight(i)?'v-match':''}" lang="fr" aria-label="Nghe ${esc(full)}" onclick="readFrench(this.querySelector('b').textContent)"><b>${esc(full)}</b>${icon('volume-2',15)}</button>`).join('')}</div>
 ${compound[current]?`<p class="v-note">${agree?'Phân từ hòa hợp với chủ ngữ trong mẫu này. Với vous, bảng dùng số nhiều.':spec.ref?'Ở nghĩa gián tiếp, phân từ không hòa hợp với chủ ngữ.':'Với avoir, phân từ thường giữ nguyên. Chú ý hòa hợp nếu tân ngữ trực tiếp đứng trước động từ.'}</p>`:''}
 ${spec.ref?'<p class="v-note">Khi đại từ phản thân là tân ngữ gián tiếp, hãy kiểm tra lại hòa hợp theo cả câu.</p>':''}
 <div class="v-example"><small>Ví dụ cho ${info[0]}</small><button lang="fr" class="read-example" onclick="readFrench(this.querySelector('b').textContent)"><b>${esc(exampleFr)}</b>${icon('volume-2',15)}</button><span>${esc(exampleVi)}</span></div>
 ${gerund?`<small>Participe présent · <b lang="fr">${esc(spec.ref?reflex(2,gerund):gerund)}</b> &nbsp; Gérondif · <b lang="fr">en ${esc(spec.ref?reflex(2,gerund):gerund)}</b></small>`:''}
 <div class="v-actions">${btn('trainVerb(this.closest(\'details\'))',icon('pencil',15)+' Luyện chia','soft')}${link(dictPath('fr',word),'Tra '+esc(word)+icon('arrow-up-right',15),'back')}</div>
 <div class="v-drill"></div>`
 box.verbQuiz={rows,current,word}
 icons()
 if(action)find(action==='verb'?'.v-verb':action==='gender'?'.v-female':action==='aux'?'.v-aux':'.v-time')?.focus({preventScroll:true})
}
function trainVerb(box){
 const quiz=box.verbQuiz
 const choices=quiz.rows.length>1?quiz.rows.filter(line=>line!==quiz.chosen):quiz.rows
 const row=quiz.chosen=choices[Math.floor(Math.random()*choices.length)]
 const area=box.querySelector('.v-drill')
 area.innerHTML=`<form><label>${esc(quiz.word)} · ${tenseInfo[quiz.current][0]} · ${row.subject}<input type="text" lang="fr" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Nhập dạng đã chia…"></label>
 <div class="flex wrapline"><button class="primary">Kiểm tra</button>${btn("this.closest('form').querySelector('output').textContent=this.closest('details').verbQuiz.chosen.full",'Xem mẫu','soft')}${btn("trainVerb(this.closest('details'))",'Câu khác','back')}</div><output aria-live="polite"></output></form>`
 area.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  const input=cleanWord(area.querySelector('input').value).replace(/[.!]+$/,'').trim()
  const valid=[row.full,row.value].map(cleanWord),ok=valid.includes(input)
  const out=area.querySelector('output')
  out.className=ok?'yes':'again'
  out.textContent=ok?'Đúng rồi! '+row.full:valid.some(s=>folded(s)===folded(input))?'Gần đúng. Kiểm tra dấu và dấu nháy.':'Thử lại với ngôi '+row.subject+' hoặc xem mẫu.'
 }
 area.querySelector('input').focus()
}

// Paired complements let the example follow the selected verb and tense.
const exampleComplements=new Map(`manger|une pomme|ăn một quả táo
boire|de l’eau|uống nước
aller|à la bibliothèque|đến thư viện
faire|du sport|tập thể thao
jouer|au tennis|chơi quần vợt
travailler|à la maison|làm việc ở nhà
lire|un roman|đọc một cuốn tiểu thuyết
regarder|un film|xem một bộ phim
voir|mes amis|gặp bạn bè
parler|à ma voisine|nói chuyện với cô hàng xóm
écouter|la radio|nghe đài
acheter|du pain|mua bánh mì
écrire|un message|viết một tin nhắn
étudier|le français|học tiếng Pháp
apprendre|une chanson|học một bài hát
finir|mes devoirs|làm xong bài tập
choisir|un dessert|chọn một món tráng miệng
réussir|cet examen|thi đỗ kỳ thi này
dormir|chez ma sœur|ngủ ở nhà chị gái
prendre|le bus|đi xe buýt
venir|en train|đến bằng tàu hỏa
partir|pour Paris|khởi hành đi Paris
arriver|à la gare|đến nhà ga
revenir|à Lyon|trở lại Lyon
voyager|en France|đi du lịch ở Pháp
se lever|à sept heures|thức dậy lúc bảy giờ
se coucher|à dix heures|đi ngủ lúc mười giờ
se réveiller|à six heures|tỉnh giấc lúc sáu giờ
se promener|dans le parc|đi dạo trong công viên
se reposer|un peu|nghỉ ngơi một chút
se souvenir|de ton nom|nhớ tên bạn
répondre|à ta question|trả lời câu hỏi của bạn
ouvrir|la fenêtre|mở cửa sổ
fermer|la porte|đóng cửa
appeler|mon frère|gọi cho anh trai
aider|mes parents|giúp đỡ bố mẹ
attendre|le train|đợi tàu
rencontrer|des amis|gặp bạn bè
conduire|la voiture|lái xe
rendre|ce livre|trả cuốn sách này
suivre|ce cours|theo học khóa này
mettre|la table|dọn bàn ăn
préparer|le dîner|chuẩn bị bữa tối`.split('\n').map(line=>{const [v,...pair]=line.split('|');return [v,pair]}))
function verbExample(spec,t,lines){
 const sample=exampleComplements.get(spec.name)
 const single=lines.find(r=>r.i===0)
 const before={P:'',PC:'đã ',I:'thường ',FP:'sắp ',F:'sẽ ',R:'vừa ',PQ:'đã ',FA:'sẽ ',J:'đã '}
 if(sample&&single&&Object.hasOwn(before,t)){
  const [obj,vi]=sample
  const context={I:['À cette époque, ','Thời đó, '],PQ:['Avant ton arrivée, ','Trước khi bạn đến, '],FA:['D’ici demain, ','Trước ngày mai, ']}[t]||['','']
  const cap=s=>s[0].toUpperCase()+s.slice(1)+'.'
  return [cap(context[0]+single.full+' '+obj),cap(context[1]+'tôi '+before[t]+vi)]
 }
 return tenseInfo[t].slice(3)
}
