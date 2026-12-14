import test from 'node:test'
import assert from 'node:assert/strict'
import katex from 'katex'
import {bank,quizFor} from '../lib/topic-quiz.mjs'
test('135 book-based free questions use three distinct selectable options and book-specific solutions',()=>{
 const ids=new Set(),prompts=new Set()
 for(const id of Object.keys(bank)){
  const items=quizFor(id)
  assert.equal(items.length,5)
  for(const item of items){
   assert.ok(item.sourceId&&!ids.has(item.sourceId))
   ids.add(item.sourceId)
   assert.ok(!prompts.has(item.question));prompts.add(item.question)
   assert.equal(item.options.length,3)
   assert.equal(new Set(item.options).size,3)
   assert.ok(item.options.includes(item.answer))
   assert.ok(item.solution.method&&item.solution.math.length)
   for(const field of [item.question,item.answer,...item.options,item.why,item.solution.conclusion]){
    assert.equal(field.split('$').length%2,1)
    field.split('$').filter((_,i)=>i%2).forEach(m=>katex.renderToString(m,{throwOnError:true}))
   }
   for(const m of [...item.solution.setup,...item.solution.math])katex.renderToString(m,{throwOnError:true})
  }
 }
 assert.equal(ids.size,135)
})
test('all paid series share the same MCQ adapter, including former written sets',()=>{
 const source=quizFor('T01')[0]
 for(let series=1;series<=21;series++){
  const items=quizFor('T01',Array.from({length:series<6?3:5},(_,i)=>({...source,sourceId:'sample-'+i})),series)
  for(const item of items){
   assert.equal(item.options.length,3)
   assert.ok(item.options.includes(item.answer))
   assert.equal(item.written,undefined)
  }
 }
})
