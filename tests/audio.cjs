// From the repository root: node tests/audio.cjs
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const ctx=vm.createContext({assert,customElements:{define(){}},HTMLElement:class{},document:{addEventListener(){}},Blob,TextDecoder,DecompressionStream})
for(const name of ['course','lessons','cahier','workbook','pistes','audio'])vm.runInContext(fs.readFileSync(name+'.js','utf8'),ctx,{filename:name+'.js'})
vm.runInContext(`
const urls=new Set()
for(const [k,bank] of Object.entries(audioBanks)){
 assert.equal(bank.length,{'1l':166,'1c':94,'2l':177,'2c':96}[k])
 for(const item of bank){
  const {n,unit,title,path}=item
  assert.equal(bank[n-1],item)
  const url=streamURL(k,n)
  assert.ok(!urls.has(url))
  urls.add(url)
  if(!unit||unit===9)continue
  assert.ok(title)
  if(k[1]==='c'){
   assert.ok(path)
   const [,,section,group,exercise]=path.split('/')
   const [,book,lesson]=path.match(/A(\\d)-(\\d+)/)
   const l=courses[book-1][lesson-1],g=lessonData(l).groups[group]
   assert.equal(l.unit+1,unit)
   assert.equal(section,'work')
   assert.equal(g.audio[exercise],n)
   assert.ok(workAudio(l,g,+exercise).includes('data-first="'+n+'"'))
  }
 }
}
assert.equal(urls.size,533)
for(const l of courses.flat()){
 const {groups,hear}=lessonData(l)
 for(const g of groups)for(let n=g.from;n<=g.to;n++){
  const html=workAudio(l,g,n),matches=exerciseTracks(l,g,n)
  assert.match(html,/class="work-player"/)
  assert.ok(!/undefined|NaN/.test(html))
  const nums=html.match(/data-nums="([^"]+)"/)[1].split(',').map(Number)
  const first=+html.match(/data-first="([0-9]+)"/)[1]
  assert.ok(nums.includes(first))
  if(matches.length)assert.equal(first,matches[0].n)
  for(const t of matches)assert.ok(nums.includes(t.n))
  if(g.kind&&g.audio[n])assert.equal(first,g.audio[n])
 }
 for(const [i,q] of hear.entries())if(/^(Tự luyện|Video)/.test(q))assert.equal(forQuestion(l,i),'')
}
const saluer=courses[0][0],[livre,cahier]=lessonData(saluer).groups
assert.match(workAudio(saluer,cahier,1),/data-matches="" data-book="1l".*data-first="2"/)
assert.match(workAudio(saluer,livre,2),/data-matches="3,4".*data-first="3"/)
assert.match(forQuestion(courses[0][0],1),/data-nums="3,4"/)
assert.match(forQuestion(courses[0][3],1),/data-nums="20"/)
assert.equal(audioBanks['2c'][82].path,'learn/A2-31/work/1/9')
assert.equal(audioBanks['2c'][83].unit,8)
`,ctx)
console.log('Audio catalogue, lesson and exercise links OK')
