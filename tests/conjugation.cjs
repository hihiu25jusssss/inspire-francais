// Run from the repository root with node tests/conjugation.cjs
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict')
global.window=globalThis
global.document={addEventListener(){},createElement(){return {}},body:{appendChild(){}}}
global.addEventListener=()=>{}
for(const path of ['dictionary.js','lexicon/verbs.js','conjugation.js']){
 vm.runInThisContext(fs.readFileSync(path,'utf8'),{filename:path})
}
vm.runInThisContext(fs.readFileSync('app.js','utf8').split('\n').find(row=>row.startsWith('const norm=')))
for(const [q,v,t] of [['nous mangeons','manger','P'],['je serai','être','F'],['elle est venue','venir','PC'],['il faut','falloir','P'],['je m’appelle','s’appeler','P'],['elles se sont levées','se lever','PC'],['il vient de partir','partir','R'],['je vais manger','manger','FP'],['que tu aies','avoir','S'],['nous aimerions','aimer','C'],['j’ai mangé','manger','PC']]){
 const [m]=decodeVerb(q)
 assert.equal(m.name,v,q)
 assert.equal(m.tense,t,q)
 assert.ok(conjugate(m,t,m.gender).some(row=>row.full===q),q)
}
for(const v of ['être','suivre'])assert.ok(decodeVerb('suis').some(hit=>hit.name===v))
assert.deepEqual(conjugate(verbSpec('aller'),'PC',true).map(line=>line.full),['je suis allée','tu es allée','elle est allée','nous sommes allées','vous êtes allées','elles sont allées'])
assert.equal(conjugate(verbSpec('se lever'),'Y')[0].full,'lève-toi')
assert.equal(conjugate(verbSpec('pouvoir'),'P')[0].full,'je peux')
let count=0
for(const word of Object.keys(lexData.verbs[1])){
 const spec=verbSpec(word)
 assert.ok(conjugate(spec,'P').length,word)
 for(const t of vm.runInThisContext('Object.keys(tenseInfo)')){
  for(const {full} of conjugate(spec,t)){
   assert.doesNotMatch(full,/\b(undefined|null|NA)\b/)
   count++
  }
 }
}
console.log('OK',Object.keys(lexData.verbs[1]).length,'verbs',count,'rows')
