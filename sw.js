/* Keeps Inspire usable without a network.
   Code: newest version first, saved copy when offline or slow. No version number to bump.
   Images, fonts and dictionaries: saved copy first. Give a changed file a new name or ?v= number.
   Cache names start with inspire- because other sites share this address. */
const CORE='inspire-core',SEEN='inspire-seen',BOOKS='inspire-books',KEEP_SEEN=80
const PICTURES=['book1','book2',...[1,2].flatMap(b=>[...Array(8).keys()].map(u=>'u'+b+u))].map(n=>'img/'+n+'.webp')
 .concat(['tour','soir','saluer','salut','bonjour',...[...Array(10).keys()].map(n=>'obj'+n)].map(n=>'img/'+n+'.jpg'))
const full=u=>new URL(u,self.registration.scope).href

async function put(name,url,res){
 const box=await caches.open(name)
 await box.put(url,res)
 if(name===CORE)for(const k of await box.keys(url,{ignoreSearch:true}))if(k.url!==url)await box.delete(k)
}
async function get(url,options){
 const res=await fetch(url,options)
 if(!res.ok)throw Error(url)
 return res
}
self.addEventListener('install',e=>{
 self.skipWaiting()
 e.waitUntil((async()=>{
  const html=await get(full('./'),{cache:'no-cache'}),text=await html.clone().text()
  const files=[...text.matchAll(/(?:src|href)="([^":#]+)"/g)].map(m=>m[1])
  const css=files.find(f=>f.startsWith('fonts.css'))
  if(css)files.push(...[...(await (await get(full(css))).text()).matchAll(/url\(([^)]+)\)/g)].map(m=>m[1]))
  await Promise.allSettled([...new Set([...files,...PICTURES])].map(async f=>put(CORE,full(f),await get(full(f)))))
  await put(CORE,full('./'),html)
 })())
})
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const n of await caches.keys())if(n.startsWith('inspire-')&&![CORE,SEEN,BOOKS].includes(n))await caches.delete(n)
 await self.clients.claim()
})()))

async function savedFirst(e,url){
 const hit=await (await caches.open(CORE)).match(url)
 if(hit)return hit
 const res=await fetch(e.request)
 if(res.ok)e.waitUntil(put(CORE,url,res.clone()).catch(()=>{}))
 return res
}
async function newestFirst(e,url){
 const box=await caches.open(CORE)
 const hit=await box.match(url)||await box.match(url,{ignoreSearch:true})
 const load=fetch(e.request,e.request.mode==='navigate'?{cache:'no-cache'}:{}).then(res=>{
  if(res.ok)e.waitUntil(put(CORE,url,res.clone()).catch(()=>{}))
  return res
 })
 if(!hit)return load
 e.waitUntil(load.catch(()=>{}))
 return Promise.race([load.catch(()=>hit),new Promise(r=>setTimeout(r,2500,hit))]).then(r=>r.ok||r.type==='opaqueredirect'?r:hit)
}
async function bookPage(e,url){
 for(const n of [BOOKS,SEEN]){const hit=await (await caches.open(n)).match(url);if(hit)return hit}
 const res=await fetch(e.request)
 if(res.ok)e.waitUntil((async copy=>{
  const box=await caches.open(SEEN)
  await box.put(url,copy)
  const old=await box.keys()
  await Promise.all(old.slice(0,Math.max(0,old.length-KEEP_SEEN)).map(k=>box.delete(k)))
 })(res.clone()).catch(()=>{}))
 return res
}
self.addEventListener('fetch',e=>{
 const {request}=e,scope=self.registration.scope
 if(request.method!=='GET'||!request.url.startsWith(scope))return
 const url=request.url.split('#')[0],path=url.slice(scope.length)
 if(request.mode==='navigate')return path&&!/^(index\.html)?(\?|$)/.test(path)?undefined:e.respondWith(newestFirst(e,scope))
 if(/^(pages|cahier)\//.test(path))return e.respondWith(bookPage(e,url))
 if(/^(img|thumbs|lexicon)\/|\.woff2$/.test(path))return e.respondWith(savedFirst(e,url))
 e.respondWith(newestFirst(e,url))
})
let working
self.addEventListener('message',e=>{
 if(!e.data?.keep||working)return
 e.waitUntil(working=(async()=>{
  const box=await caches.open(CORE)
  for(const f of e.data.keep){
   const url=full(f)
   if(!url.startsWith(self.registration.scope)||await box.match(url))continue
   try{await put(CORE,url,await get(url))}catch{break}
  }
 })().finally(()=>{working=null}))
})
