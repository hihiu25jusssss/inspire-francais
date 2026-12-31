// Installing Inspire as an app and keeping the books on this device.
const standalone=()=>['standalone','window-controls-overlay','minimal-ui','fullscreen'].some(m=>matchMedia('(display-mode: '+m+')').matches)||navigator.standalone===true
const canStore='caches' in window&&'serviceWorker' in navigator
let installEvent,booksHere,fetching
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;appChanged()})
window.addEventListener('appinstalled',()=>{
 installEvent=null;appChanged()
 toast('Đã cài Inspire thành ứng dụng.')
 navigator.storage?.persist?.().catch(()=>{})
})
function appChanged(){
 const button=$('.tool.get')
 if(button)button.hidden=!installEvent
 if($('#app-box'))$('#app-box').innerHTML=appBox()
}
async function install(){
 const e=installEvent
 if(!e)return
 installEvent=null
 e.prompt()
 await e.userChoice.catch(()=>{})
 appChanged()
}
const bookSets=[
 {name:'Inspire 1 và Cahier 1',mb:40,urls:()=>[...sheets('pages/A1/',146),...sheets('cahier/A1/',128)]},
 {name:'Inspire 2 và Cahier 2',mb:39,urls:()=>[...sheets('pages/A2/',163),...sheets('cahier/A2/',120)]}
]
const sheets=(folder,n)=>Array.from({length:n},(_,i)=>folder+(i+1)+'.webp')
function appBox(){
 const how=standalone()?'<p>Bạn đang dùng Inspire dưới dạng ứng dụng.</p>'
 :installEvent?`<p>Mở Inspire trong cửa sổ riêng, có biểu tượng ở trình chạy ứng dụng.</p>${btn('install()',icon('monitor-down')+' Cài ứng dụng','primary')}`
 :'<p>Trên Chromebook hoặc máy tính, mở trang bằng Chrome rồi bấm biểu tượng cài đặt ở cuối thanh địa chỉ. Nếu không thấy, vào ⋮ → Truyền, lưu và chia sẻ → Cài đặt trang dưới dạng ứng dụng. Trên iPhone hoặc iPad, dùng Chia sẻ → Thêm vào MH chính.</p>'
 if(!canStore)return '<h3>Ứng dụng</h3>'+how
 return `<h3>Ứng dụng</h3>${how}<div class="offline-head"><p>Bài học vẫn mở được khi mất mạng. Tải thêm trang sách nếu bạn muốn đọc và làm bài tập lúc không có mạng.</p></div>`+bookSets.map((set,b)=>{
  const total=set.urls().length,have=booksHere?.[b]||0,busy=fetching?.b===b
  return `<div class="offline"><div><b>${set.name}</b><br><small role="status">${busy?Math.floor(100*have/total)+'% · đang tải':have>=total?'Đã có trên máy':have?`Còn thiếu ${total-have} trang`:'Khoảng '+set.mb+' MB'}</small>${busy?`<div class="bar"><div style="width:${100*have/total}%"></div></div>`:''}</div>
  ${busy?btn('fetching.stop=true','Dừng','soft'):have>=total?btn(`dropBooks(${b})`,icon('trash-2',16)+' Xóa','soft'):btn(`keepBooks(${b})`,icon('download',16)+(have?' Tải tiếp':' Tải về'),'soft')}</div>`
 }).join('')
}
async function countBooks(){
 if(!canStore)return
 try{
  const saved=new Set((await (await caches.open('inspire-books')).keys()).map(r=>r.url))
  booksHere=bookSets.map(set=>set.urls().filter(u=>saved.has(new URL(u,document.baseURI).href)).length)
  appChanged()
 }catch{}
}
async function keepBooks(b){
 if(fetching)return toast('Hãy đợi sách đang tải xong.')
 const job=fetching={b,stop:false}
 await countBooks()
 try{
  const space=await navigator.storage?.estimate?.()
  if(space&&space.quota-space.usage<bookSets[b].mb*1.2e6){toast('Máy không còn đủ chỗ trống.');return}
  navigator.storage?.persist?.().catch(()=>{})
  const box=await caches.open('inspire-books'),queue=bookSets[b].urls()
  let failed=0,drawn=0
  await Promise.all(Array.from({length:6},async()=>{
   while(queue.length&&!job.stop&&failed<8){
    const url=queue.shift()
    if(await box.match(url))continue
    try{
     const r=await fetch(url)
     if(!r.ok)throw Error(r.status)
     await box.put(url,r);booksHere[b]++
    }catch{failed++}
    if(Date.now()-drawn>200){drawn=Date.now();appChanged()}
   }
  }))
  toast(job.stop?'Đã dừng. Phần đã tải vẫn được giữ.':failed?'Chưa tải đủ. Kiểm tra mạng rồi bấm Tải tiếp.':'Đã tải xong '+bookSets[b].name+'.')
 }catch{toast('Trình duyệt không cho lưu sách trên máy.')}
 finally{fetching=null;countBooks()}
}
async function dropBooks(b){
 if(!confirm('Xóa '+bookSets[b].name+' khỏi máy? Bài làm và ghi chú vẫn được giữ.'))return
 const box=await caches.open('inspire-books')
 await Promise.all(bookSets[b].urls().map(u=>box.delete(u)))
 countBooks()
}
if('serviceWorker' in navigator)window.addEventListener('load',async()=>{
 try{
  await navigator.serviceWorker.register('sw.js',{updateViaCache:'none'})
  // The installed app also keeps the dictionary and page previews.
  if(!standalone()||navigator.connection?.saveData)return
  const {active}=await navigator.serviceWorker.ready
  const previews=new Set([cahierPage(0,1),cahierPage(1,1)])
  for(const l of all){
   const {sources,groups}=lessonData(l)
   ;[page(l.b,l.page),page(l.b,l.page+1),cahierPage(l.b,groups[1].left),...sources[0].ends.map((_,i)=>cahierPage(l.b,sources[0].left+i))].forEach(u=>previews.add(u))
  }
  active.postMessage({keep:[lexiconURL('fr'),lexiconURL('vi'),lexiconURL('verbs'),...[...previews].map(thumb)]})
 }catch{}
})
