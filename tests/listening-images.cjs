// Run from the web root. Verify the real listening templates against the scanned pages.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const files=new Set()
const ctx=vm.createContext({
 assert,customElements:{define(){}},HTMLElement:class{},document:{addEventListener(){}},
 st:{responses:{}},esc:String,icon:()=>'',btn:()=>'',link:()=>'',timeSaved:()=>'',pageLink:()=>'',lessonURL:l=>'learn/'+l.id,
 studentPage(b,p){
  const file='pages/A'+(b+1)+'/'+p+'.webp'
  if(!files.has(file)){
   const data=fs.readFileSync(file)
   assert.equal(data.toString('ascii',8,12),'WEBP')
   assert.ok(data.length>1000,file)
   files.add(file)
  }
  return file
 }
})
for(const name of ['course','lessons','cahier','workbook','pistes','audio'])vm.runInContext(fs.readFileSync(name+'.js','utf8'),ctx,{filename:name+'.js'})
const count=vm.runInContext(`
let tasks=0
for(const l of courses.flat()){
 const {hear}=lessonData(l)
 const cards=hearing(l).split('<article class="card pad listen-task">').slice(1)
 assert.equal(cards.length,hear.length+1)
 for(const [i,html] of cards.entries()){
  const card=html.split('</article>')[0]
  assert.match(card,/<figure class="listen-figure"/)
  assert.match(card,/<textarea /)
  const focus=listeningViews[l.id]?.[i]
  if(focus){
   const [side,x,y,r,b]=focus
   assert.ok([0,1].includes(side)&&x>=0&&x<r&&r<=200&&y>=0&&y<b&&b<=283)
  }
  for(const p of [l.page,l.page+1]){
   assert.ok(card.includes('data-page="'+p+'"'))
   studentPage(l.b,p)
  }
  const src=studentPage(l.b,l.page+(focus?.[0]||0))
  assert.ok(card.includes('src="'+src+'"'),l.id)
  if(i<hear.length){
   tasks++
   if(questionTracks(l,i).length)assert.ok(card.includes('<inspire-audio '))
  }
 }
}
tasks
`,ctx)
assert.equal(files.size,126)
console.log(count+' listening prompts and 63 dictations have images. Checked '+files.size+' scans.')
