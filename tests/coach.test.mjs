import test from 'node:test'
import assert from 'node:assert/strict'
import katex from 'katex'
import {problem,checkStep,startSession,coachTurn,nextRound} from '../lib/coach.mjs'
import {bank} from '../lib/topic-quiz.mjs'
test('all 324 coach problems have consistent prompts, reference calculations and corrective feedback',()=>{
 const endings=new Set()
 for(let n=2;n<=13;n++){
  const k=n+2
  const keys=[
   [k+k,k*2**3],[2000*k,k],[3*n,n],[2,k],[.5,k],
   [n+(n+3)+(n+6),n+3],[3*n+2,n],[n*k,n],[k+2,(k-1)/(k+2)],
   [6,6+n],[2*(n+1),(n+1)**2],[k-1,k*(k-1)/2],[k-1,1000+(k-1)*500],
   [k*500,k*500-500],[n,n/(4*k)],[k+.5,(k+.5)*n],[25*n*n,5*n],
   [n,3*n],[n*n+1,n**4/2+n*n],[n,n*3],[k,5*k],[n,k],
   [n+4,n+6],[3*n,5*n],[-1,-n],[n*n,7+n*n],[6,3*Math.ceil((3*n+2)/3)]
  ]
  for(const [i,id] of Object.keys(bank).sort().entries()){
   const q=problem(id,n)
   assert.deepEqual([q.first.key,q.last.key],keys[i],id+' at '+n)
   for(const step of [q.first,q.last]){
    assert.equal(checkStep(step,String(step.key)).kind,'right')
    assert.deepEqual(checkStep(step,String(step.slip)),{kind:'retry',text:step.feedback},id)
    for(const line of [q.story,step.prompt,step.hint,step.working,step.feedback]){
     assert.ok(line.length>0&&!line.includes('undefined'))
     const parts=line.split('$')
     assert.equal(parts.length%2,1)
     parts.forEach((v,i)=>{if(i%2)katex.renderToString(v,{throwOnError:true})})
    }
   }
   endings.add(id+'|'+q.last.key)
  }
 }
 assert.equal(endings.size,324)
})
test('wrong independent attempt restores guidance, invalid input never counts, hints and reveal stay separate',()=>{
 let q=problem('T11',2)
 let state=startSession(2,true)
 function turn(type,value){state=coachTurn(state,{type,value},q)}
 turn('answer','1/0');assert.equal(state.attempts,0);assert.equal(state.help,false)
 turn('answer','18');assert.equal(state.stage,'first');assert.match(state.verdict.text,/rectangle/)
 turn('answer','3');turn('reveal');assert.equal(state.verdict.kind,'retry')
 turn('answer','12/2');turn('next');assert.equal(state.stage,'last')
 turn('hint');turn('answer','18');turn('answer','6');turn('reveal')
 assert.equal(state.verdict.kind,'shown');assert.equal(state.reveals,1)
 turn('next');assert.equal(state.stage,'done')
 q=problem('T11',3);state=startSession(3,true);turn('answer','16');turn('next')
 assert.equal(state.stage,'done');assert.equal(state.help,false)
})

test('Guided adapts how much help it gives across rounds',()=>{
 const base={...startSession(),stage:'done'}
 const ready=nextRound(base,true)
 assert.equal(ready.stage,'solo')
 const assisted=nextRound({...base,help:true},true)
 assert.equal(assisted.stage,'first')
 assert.ok(assisted.readiness<ready.readiness)
 assert.equal(nextRound({...ready,help:true,reveals:1},true).stage,'first')
 assert.equal(nextRound({...base,help:true},false).stage,'solo')
})
