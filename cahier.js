// [first page, final activity on each page, activity:audio track]
const cahiers=[
 [
 [4,[3,5],''],[6,[4,8],'1:2 2:3 3:4 4:5 5:6 8:7'],[8,[1,3],''],
 [10,[2,4,7,11],'1:8 8:9 9:10'],[14,[2,5,8,11],'2:11 11:12'],[18,[2,5,8,11],'2:13 3:14 11:15'],null,
 [24,[2,5,9,13],'2:17 7:18 10:19 11:20'],[28,[2,5,9,13],'2:21 4:22 10:23 11:24 13:25'],[32,[2,6,9,13],'2:26 4:27 6:28 10:29 12:30 13:31'],null,
 [38,[2,6,10,13],'2:33 8:34 10:35 13:36'],[42,[2,5,9,12],'1:37 3:38 8:39 12:40'],[46,[1,4,7,10],'1:41 3:42 4:43 8:44 10:45'],null,
 [52,[2,5,9,12],'2:47 10:48'],[56,[2,5,9,13],'1:49 2:50 5:51 9:52 10:53 13:54'],[60,[2,4,8,12],'1:55 4:56 5:57 9:58 12:59'],null,
 [66,[2,5,8,12],'1:61 10:62 12:63'],[70,[3,6,9,13],'1:64 10:65 13:66'],[74,[2,5,8,12],'1:67'],null,
 [80,[2,4,7,11],'1:69 10:70'],[84,[1,4,7,11],'5:71 8:72 9:73 11:74'],[88,[2,5,9,12],'2:75 9:76 11:77 12:78'],null,
 [94,[2,5,9,12],'1:80 9:81 12:82'],[98,[2,5,9,12],'2:83 9:84 11:85 12:86'],[102,[2,4,6,9],'1:87 5:88 8:89'],null
 ],
 [
 [4,[2,5,8,11],'1:2 2:2 8:3 11:4'],[8,[3,6,8,11],'1:5 2:5 9:6 11:7'],[12,[2,5,8,11],'2:8 9:9 10:10 11:11'],null,
 [18,[3,6,9,11],'1:13 2:13 9:14'],[22,[2,5,8,11],'1:15 2:15 8:16 11:17'],[26,[3,6,10,13],'1:18 2:19 10:20 13:21'],null,
 [32,[2,5,8,10],'1:23 8:24 10:25'],[36,[2,5,8,11],'9:26'],[40,[2,5,8,10],'1:27 2:27 6:28 10:29'],null,
 [46,[3,5,9,12],'1:31 2:31 6:32 9:33 12:34'],[50,[3,7,10,12],'1:35 2:35 4:36 10:37 11:38'],[54,[3,6,9,12],'1:39 2:39 9:40 10:41 12:42'],null,
 [60,[3,6,10,12],'1:44 2:44 10:45'],[64,[3,6,9,12],'1:46 9:47 12:48'],[68,[2,5,8,11],'1:49 3:50 9:51 11:52'],null,
 [74,[2,6,9,12],'1:54 2:54 5:55 9:56 12:57'],[78,[3,6,10,11],'1:58 2:58 10:59'],[82,[2,6,8,12],'2:60 9:61 12:62'],null,
 [88,[2,5,8,10],'2:64 8:65'],[92,[1,4,7,11],'2:66 3:67 8:68 11:69'],[96,[2,5,9,12],'2:70 7:71 9:72 12:73'],null,
 [102,[2,5,9,12],'1:75 5:76 9:77 12:78'],[106,[2,5,8,11],'2:79 9:80'],[110,[1,3,6,9],'4:81 7:82'],null
 ]]
const testsByUnit=[
 [null,[22,2,1,16],[36,2,1,32],[50,2,1,46],[64,2,2,60],[78,2,1,68],[92,2,1,79],[106,2,3,90]],
 [[16,2,1,12],[30,3,1,22],[44,1,2,30],[58,1,2,43],[72,1,2,53],[86,1,2,63],[100,2,3,74],[114,2,3,83]]
]
const transcriptStarts=[120,120,121,122,124,125,126,127]
function sheet(name,row,kind){
 const [left,ends,tracks]=row
 return {name,kind,left,ends,from:1,to:ends.at(-1),audio:Object.fromEntries(tracks.split(' ').filter(Boolean).map(s=>s.split(':').map(Number)))}
}
for(const [b,course] of courses.entries())for(const l of course){
 const d=practiceData[b][l.n-1], row=cahiers[b][l.n-1], test=testsByUnit[b][l.unit]
 const sources=[]
 if(row)sources.push(sheet('Cahier',row,'cahier'))
 if(test){
  const [p,last,n,t]=test
  sources.push(sheet('Bilan',[p,[last,4],n+':'+t],'bilan'))
 }
 d.sources=sources
 d.groups[0].name='Livre · L'+l.n
 d.groups.splice(1,0,...sources)
}
function cahierPage(b,n){
 const url='cahier/A'+(b+1)+'/'+n+'.webp'
 return typeof images!=='undefined'?images[url]:url
}
function cahierLink(b,n,text){
 return link('cahier/'+b+'/'+n,icon('book-open',16)+text,'soft')
}
function sourceIndex(l){return lessonData(l).groups.findIndex(g=>g.kind)}
function sourceIntro(l){
 const d=lessonData(l),g=d.sources[0]
 return `<section class="card start-work"><div><h3>${g.name} · ${g.to} bài tập ${g.kind==='bilan'?'cuối chương':''}</h3><small>${d.groups[0].to} hoạt động trong Livre${d.groups.find(g=>g.review)?' · S’entraîner':''} · Tự lưu từng câu</small></div>${link(lessonURL(l)+'/work','Làm bài tập '+icon('arrow-right',16),'primary')}</section>`
}
function sourceScans(l){
 const g=lessonData(l).sources[0]
 return `<section class="card pad preview-book"><div class="spread"><h3>${g.name} d’activités</h3>${link(lessonURL(l)+'/work','Làm ngay','soft')}</div>
 <div class="samples">${g.ends.map((last,i)=>{
 const p=g.left+i,first=(g.ends[i-1]||0)+1
 return link(lessonURL(l)+'/work/'+sourceIndex(l)+'/'+first,`<img loading="lazy" src="${thumb(cahierPage(l.b,p))}" alt="Cahier trang ${p}"><small>Bài ${first===last?last:first+'–'+last}</small>`)
 }).join('')}</div></section>`.replace('Bilan d’activités','Bilan')
}
function listenLinks(l){
 const {groups,sources}=lessonData(l)
 return sources.map(g=>{
 const tracks=Object.entries(g.audio)
 if(!tracks.length)return ''
 return `<div class="card pad track-list"><h3>${g.name} · Đề nghe gốc</h3><p>Chọn số bài để xem đề và ghi kết quả. Số piste dưới đây thuộc Cahier d’activités A${l.b+1}.</p><div class="flex wrapline">${tracks.map(([n,t])=>link(lessonURL(l)+'/work/'+groups.indexOf(g)+'/'+n,icon('headphones',16)+'Bài '+n+' · Piste '+t,'soft')).join('')}</div></div>`
 }).join('')
}
function collection(){
 return '<h2>Cahiers d’activités</h2>'+courses.map((course,b)=>`<section class="card unithead"><img loading="lazy" src="${thumb(cahierPage(b,1))}" class="book" alt=""><div><h2>Cahier ${b+1} · A${b+1}</h2><p>${b?'120 trang · Bản hiện có kết thúc ở Portfolio, chưa có đề DELF từ trang 121.':'128 trang · Gồm đề DELF và lời thoại.'}</p><div class="flex wrapline">${cahierLink(b,st.pages[b+2]||1,st.pages[b+2]?'Đọc tiếp · '+st.pages[b+2]:'Đọc sách')}${cahierLink(b,3,'Mục lục')}${cahierLink(b,b?116:108,'Portfolio')}${b?'':cahierLink(0,113,'DELF A1')+cahierLink(0,120,'Lời thoại')}</div></div></section>`).join('')
}

const cahierHints={
 'A1-1':['Đọc sáu lời giới thiệu. Chọn người đang giới thiệu bản thân bằng tiếng Pháp.','Tìm năm lời chào trong ô chữ. Sau đó ghép các chữ trong ô tô màu thành từ bí ẩn.','Chọn từ trong khung để điền vào hội thoại a–c. Chú ý thời điểm trong ngày và cách người kia trả lời.','Bắt đầu bằng Bonjour rồi tự giới thiệu bằng tên của bạn.','Gọi tên các vật a–h theo mũi tên trong hai ảnh. Kiểm tra lại mạo từ un và une.'],
 'A1-2':['Nghe rồi ghi lại tám chữ cái theo thứ tự.','Ghi tên sáu thành phố. Gạch chân tên không cùng nhóm.','Điền những tên còn thiếu trong hai bảng xếp hạng tên bé trai và bé gái.','Bắt đầu ở biểu tượng chú chó, đi theo các số nghe được để đến lá cờ. Ghi lại đường đi.','Nghe rồi ghi số điện thoại của Daniel, Sylvie, Ludovic và Anne theo cặp số.','Ghép các từ đã cho để viết sáu số từ 12 đến 99 bằng cả chữ và số.','Điền tên sáu ngày còn thiếu vào lịch tháng 1. Bắt đầu sau lundi.','Với từng câu a–j, chọn người nói là giáo viên, học sinh hay cả hai.'],
 'A1-3':['Xem ảnh và chọn các đặc sản của Pháp và những nước dùng tiếng Pháp.','Tìm bảy tên nước trong ô chữ.','Ghép châu lục, quốc gia và thành phố. Sau đó ghi tên các nước vào đúng vị trí trên bản đồ.'],
 'A2-1':['Ghép từng người trong ba người Stéphanie, Paul và Greta với các việc 1–8. Một người có thể khớp nhiều ý.','Nghe lại, điền hồ sơ của Paul và Greta theo mẫu của Stéphanie. Ghi quốc tịch, tình trạng gia đình, con cái, nghề nghiệp và sở thích.','Dùng các từ chỉ quan hệ gia đình và tình trạng hôn nhân để hoàn thành lời giới thiệu của David.','Đọc từng câu a–f và chọn từ chỉ tình trạng việc làm phù hợp.','Dựa vào hình vẽ, điền những hoạt động yêu thích của Élisa.','Sắp xếp các từ thành câu. Xác định hành động vừa xảy ra, đang xảy ra hay sắp xảy ra trước khi đặt động từ.','Viết câu theo mẫu với thì hoặc cấu trúc trong ngoặc.','Nghe và chép năm câu a–e. Soát lại mạo từ và đuôi động từ.','Dùng từ trong khung để hoàn thành thư giới thiệu của Leïla.','Đọc phiếu đăng ký của Enzo rồi viết lời tự giới thiệu ở ngôi je.','Đếm số nhóm nhịp trong mỗi lời giới thiệu a–f. Nghe lại và đánh dấu nơi ngắt nhịp.']
}
function workPrompt(l,g,n){
 if(g.kind==='cahier'&&cahierHints[l.id]?.[n-1])return cahierHints[l.id][n-1]
 if(g.audio[n])return 'Đọc các ý trong bài '+n+' trước khi nghe. Lượt đầu, xác định người nói và tình huống. Lượt sau, điền từng ý theo đề và kiểm tra từ khóa.'
 if(g.kind==='bilan')return 'Làm trọn bài '+n+' trong Bilan, gồm cả các ý nhỏ. Ghi điểm từng kỹ năng theo thang trên đề. Kết quả được dùng chung cho chương này.'
 return 'Làm lần lượt các ý của bài '+n+' theo đề gốc. Gõ trực tiếp lên trang hoặc ghi đáp án bên dưới. Dùng ví dụ mẫu để kiểm tra câu của bạn.'
}
function audioSlot(track){
 return `<div class="audio-slot"><b>Cahier · Piste ${track}</b><label class="soft">${icon('upload',16)} Chọn audio<input hidden type="file" accept="audio/*" onchange="audioFile(this.files[0])"></label><div id="audio" data-key="cahier-${cur.b}-${track}"></div></div>`
}
async function loadSlot(){
 const el=$('#audio')
 try{
  const f=await tracks('get',el.dataset.key)
  if(f&&el.isConnected&&!el.children.length)player(f)
 }catch{}
}
