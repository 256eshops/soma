import test from 'node:test'
import assert from 'node:assert/strict'
import {checkChoices} from '../scripts/check-choices.mjs'
import free from '../lib/book-free.json' with {type:'json'}

test('free scoring keys match the guide and offer distinct results',()=>{
 for(const q of Object.values(free).flat())assert.deepEqual(checkChoices(q),[],q.sourceId)
 assert.equal(free.T22.find(q=>q.sourceId==='Q3807').answer,'11.856219')
})

test('catch common faults before importing a question bank',()=>{
 const inspect=(task,answer,...distractors)=>checkChoices({tasks:[task],answer,distractors,solution:{conclusion:answer}})
 assert.ok(inspect('Find the exact length.','2.236068 cm','3 cm','4 cm').includes('check exact form'))
 assert.ok(inspect('Evaluate.','$\\frac{1}{2}$','0.50','0.25').includes('duplicate or missing choice'))
 assert.ok(inspect('Evaluate.',...['0.33','0.43','0.53'].map(n=>'$1/3\\approx '+n+'$')).includes('same expression with conflicting approximations'))
 assert.ok(inspect('How many arrivals are expected?','Right area is 0.1','3','4').includes('probability in place of a count'))
})
