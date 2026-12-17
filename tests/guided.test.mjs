import test from 'node:test'
import assert from 'node:assert/strict'
import {counts,following,titleFor,bookTotal} from '../lib/counts.mjs'
import catalog from '../lib/catalog.json' with {type:'json'}
import {routeFor} from '../lib/access.mjs'
import {learningEvent} from '../lib/analytics.mjs'
import {quizFor} from '../lib/topic-quiz.mjs'

test('guided edition counts each free sample once, including topics beyond 100',()=>{
 assert.equal(bookTotal,5338)
 assert.equal(Object.values(catalog).flat().length,88)
 assert.equal(counts([{id:'T01'}]).total,'152')
 for(const [topic,sections] of Object.entries(catalog)){
  let previous=0
  for(const {series,title,count} of sections){
   assert.equal(following(previous,topic),series)
   assert.equal(titleFor(series,topic),title)
   const base='#'+topic+'/test/'+series+'/'
   assert.equal(routeFor(base+count).slot,count-1)
   assert.equal(learningEvent(topic,series,count-1).question,count)
   assert.equal(routeFor(base+(count+1)),null)
   previous=series
  }
  assert.equal(following(previous,topic),null)
  for(const q of quizFor(topic)){
   assert.ok(q.title&&q.solution.steps.length&&q.solution.check&&q.solution.method)
   assert.ok(sections.some(s=>s.title===q.subtopic))
  }
 }
})
test('the light sensor example preserves the derivation and a short answer',()=>{
 const sensor=quizFor('T01').find(q=>q.sourceId==='Q0004')
 assert.equal(sensor.answer,'20')
 assert.ok(sensor.solution.steps.length>=5)
 assert.match(JSON.stringify(sensor.solution.steps),/720/)
})
