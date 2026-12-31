const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const controls={},wrap={style:{setProperty(name,value){this[name]=value}},dataset:{},
 querySelector(s){return controls[s]??={}}}
const memory=new Map()
const ctx=vm.createContext({assert,esc:s=>String(s??''),icon:()=>'',btn:()=>'',timeSaved:()=>'',st:{responses:{}},
 $:()=>wrap,wrap,localStorage:{getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,String(v))}})
for(const file of ['course','lessons','workbook'])vm.runInContext(fs.readFileSync(file+'.js','utf8'),ctx)
const totals=vm.runInContext(`
let topics=0,examples=0
for(const l of courses.flat()){
 assert.equal(lessonData(l).topics.length,2)
 for(const [i,t] of lessonData(l).topics.entries()){
  topics++
  assert.ok(t.title&&t.examples.length&&t.answer,l.id)
  const html=mini(l,t,i)
  assert.ok(!/undefined|NaN|\\[|\\]/.test(html),l.id)
  assert.ok(html.includes('verify('+i+')'))
  for(const ex of t.examples){
   examples++
   assert.ok(ex.translation&&emphasize(ex.text).includes('<strong>'),l.id)
   assert.ok(html.includes(ex.translation))
  }
 }
}
changeTheorySize()
assert.equal(wrap.style['--reading-size'],'1.125rem')
for(let i=0;i<6;i++)changeTheorySize(1)
assert.equal(theoryPercent,150)
assert.ok(wrap.querySelector('.size-up').disabled)
for(let i=0;i<6;i++)changeTheorySize(-1)
assert.equal(theoryPercent,90)
assert.ok(wrap.querySelector('.size-down').disabled)
changeTheorySize(0)
assert.equal(theoryPercent,100)
;({topics,examples})
`,ctx)
assert.equal(memory.get('inspire-theory-size'),'100')
assert.equal(totals.topics,126)
console.log('OK',totals)
