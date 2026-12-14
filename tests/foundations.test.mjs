import {test} from 'node:test'
import assert from 'node:assert/strict'
import {foundation,nextFocus} from '../lib/foundations.mjs'
import {bank,quizFor} from '../lib/topic-quiz.mjs'

test('every free question points to a distinct skill and results prioritise the first missed question',()=>{
 const skills=new Set()
 for(const id of Object.keys(bank)){
  const items=quizFor(id)
  const answers=items.map(q=>q.answer)
  assert.equal(nextFocus(items,answers).index,-1)
  for(const [i,q] of items.entries()){
   const skill=foundation(id,q.code)
   assert.ok(skill?.length>5,q.code)
   skills.add(skill)
   const someWrong=answers.map((v,j)=>j<i?v:'')
   assert.deepEqual(nextFocus(items,someWrong),{index:i,code:q.code})
  }
  assert.equal(foundation(id),foundation(id,items[0].code))
 }
 assert.ok(skills.size>=80)
 assert.equal(foundation('T01','01a'),quizFor('T01')[0].skill)
 assert.equal(foundation('T11','11a'),quizFor('T11')[0].skill)
})

import {firstSteps} from '../lib/first-steps.mjs'
import {promise} from '../lib/foundations.mjs'
import katex from 'katex'
test('all school topics open with a distinct, typeset introduction',()=>{
 assert.equal(promise,'Learn the fundamentals you missed in class')
 assert.deepEqual(Object.keys(firstSteps).sort(),Object.keys(bank).sort())
 const prompts=new Set()
 for(const [id,[prompt,explanation]] of Object.entries(firstSteps)){
  assert.ok(prompt.endsWith('?')&&!prompts.has(prompt),id)
  prompts.add(prompt)
  assert.ok(explanation.length>70,id)
  const parts=explanation.split('$')
  assert.equal(parts.length%2,1,id)
  for(let i=1;i<parts.length;i+=2)katex.renderToString(parts[i],{throwOnError:true,strict:'error'})
 }
 assert.match(firstSteps.T07[1],/2,000 each.*8 snacks/)
})
