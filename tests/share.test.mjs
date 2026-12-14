import test from 'node:test'
import assert from 'node:assert/strict'
import {questionMessage,questionOrder,readable} from '../lib/share.mjs'
import {quizFor,bank} from '../lib/topic-quiz.mjs'
import {routeFor} from '../lib/access.mjs'
test('all 2700 shared links open on the original slot and keep every other question',()=>{
 let count=0
 for(const id of Object.keys(bank))for(let series=0;series<=21;series++){
  const n=series>0&&series<6?3:5
  for(let slot=0;slot<n;slot++){
   const hash='#'+id+'/test/'+series+'/'+(slot+1)
   const route=routeFor(hash)
   assert.deepEqual(route,{id,action:'test',series,slot,login:false})
   assert.equal(routeFor(hash+'/login').slot,slot)
   const slots=questionOrder(n,route.slot)
   assert.equal(slots[0],slot)
   assert.equal(new Set(slots).size,n)
   count++
  }
 }
 assert.equal(count,2700)
 for(const hash of ['#T01/test/22/1','#T01/test/1/4','#T01/test/0/0'])assert.equal(routeFor(hash),null)
})
test('WhatsApp includes each free prompt and choices without student or solution fields',()=>{
 for(const id of Object.keys(bank))for(const item of quizFor(id)){
  const msg=questionMessage({...item,entered:'PRIVATE',picked:'PRIVATE',solution:'PRIVATE',why:'PRIVATE'},id,'https://example.org')
  assert.doesNotMatch(msg,/PRIVATE|[$\\]/)
  for(const option of item.options)assert.ok(msg.includes(readable(option)))
  for(const task of item.tasks||[])assert.ok(msg.includes(readable(task)))
 }
 assert.ok(questionMessage(quizFor('T01')[0],'Numerical concepts','link').includes(readable(quizFor('T01')[0].question)))
 assert.equal(readable('$\\frac1{2x}$'),'1/(2x)')
 assert.ok(!questionMessage({question:'Calculate',answer:'secret',entered:'secret',unit:'kg'},'Maths','link').includes('secret'))
})
