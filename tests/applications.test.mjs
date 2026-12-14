import test from 'node:test'
import assert from 'node:assert/strict'
import katex from 'katex'
import {bank,legacyQuizFor as quizFor} from '../lib/topic-quiz.mjs'
import {comparisons} from '../lib/comparisons.mjs'
import fs from 'node:fs'

const range=n=>Array.from({length:n},(_,i)=>i)
const sum=a=>a.reduce((x,y)=>x+y,0)
const avg=a=>sum(a)/a.length
const sd=a=>Math.sqrt(avg(a.map(x=>(x-avg(a))**2)))
const integrate=(f,a,b)=>avg(range(10000).map(i=>f(a+(i+.5)*(b-a)/10000)))*(b-a)
const actual=Object.keys(bank).map(k=>quizFor(k)[4])
function reference(){
 const week=range(20).find(i=>400*1.2**i>=1000)
 const trays=range(9).filter(x=>-x*x+14*x-33>12)
 const distance=10*Math.abs(2*6-3+1)/Math.hypot(2,1)
 const A=(3-2+1)/2,B=3-A,C=1-A
 const angles=range(901).map(i=>i/10)
 const P=a=>12*Math.sin(a*Math.PI/180)+5*Math.cos(a*Math.PI/180)
 const best=angles.sort((a,b)=>P(b)-P(a))[0]
 assert.ok(P(45)<12.8&&P(best)>12.8)
 const routes=[[12,14,16,18],[13,15,15,17]].map(r=>avg(r)<=15&&sd(r)<2)
 const y=[12,18,15,25,21],r=y.map(v=>y.filter(w=>w<v).length)
 const rho=avg(r.map((v,i)=>(i-2)*(v-2)))/(sd(r)*sd(range(5)))
 const T=(4*20+2*.2*40)/(4+2)
 const failureB=400*.06/(400*.06+600*.02)
 const areas=range(41).map(x=>x*(80-2*x)),max=Math.max(...areas),w=areas.indexOf(max)
 const litres=Math.round(1000*Math.PI*(1+2+4)*2/3)
 const teams=range(512).map(mask=>range(9).filter(i=>mask&(1<<i))).filter(team=>team.length===4)
 const captains=sum(teams.map(team=>team.filter(i=>i<4).length).filter(n=>n>=2))
 const rows=range(40).filter(n=>sum(range(n).map(i=>18+2*i))<=500).at(-1)
 const f=x=>x*(4-x),tail=100*integrate(f,3,4)/integrate(f,0,4)
 const normal=100*integrate(x=>Math.exp(-x*x/2)/Math.sqrt(2*Math.PI),(59.5-50)/5,10)
 const area=.995*.595
 const cable=range(10).find(t=>1+2*t+2+t+2*t===18)*Math.hypot(2,1,2)+1
 const volts=10*(1-.4+.4**2/2)
 const overflow=integrate(t=>12*t*Math.exp(-t),0,2)-7
 const speed=Math.sqrt(25-9)
 const q=t=>2+t*t,est=q(0)+2*q(2)+q(4),error=100*Math.abs(est/integrate(q,0,4)-1)
 const margin=1.96*Math.sqrt(16**2/64)
 let x=2,k=0
 for(;k<20;){
  const prev=x
  x=(2*x**3+5)/(3*x*x+1)
  k++
  if(Math.abs(x-prev)<.001)break
 }
 const gap=Math.min(...range(41).map(i=>5-(i/10-2)**2/5-4.1))
 const [real,imaginary]=range(3).reduce(([a,b])=>[a-b,a+b],[1,1])
 const minute=range(60).find(t=>20+70*Math.pow(.5,t/10)<=30)
 const data=[12,10,0,8,-1,15],days=data.slice(0,data.indexOf(-1))
 return [
  'Week '+week,trays.slice(0,-1).join(', ')+' or '+trays.at(-1),Math.ceil(distance)+' m',
  '$('+[A,B,C].join(',')+')$, '+(17/15>1.10?'insufficient':'sufficient'),
  best+'° giving '+P(best).toFixed(0)+' W',routes.join()==='false,true'?'Only B qualifies':'check routes',
  '$r_s='+rho.toFixed(1)+'$, cause unproven',T+' N, '+(T<=15?'yes':'no'),
  failureB===2/3?'B, $2/3$':'check failure rate',w+' m by '+(80-2*w)+' m, '+max+' m²',
  litres.toLocaleString('en-UG')+' L, '+(litres>=14000?'yes':'no'),String(captains),rows+' rows',
  (tail<=16?'Keep it, ':'Replace it, ')+tail.toFixed(3)+'%',normal.toFixed(2)+'%, '+(normal<5?'unusual':'usual'),
  area.toFixed(6)+' m², '+(area<.6?'check again':'accept'),cable+' m needed, '+(cable>9.5?'no':'yes'),
  volts.toFixed(2)+' V, '+(Math.abs(volts-10*Math.exp(-.4))<.1?'yes':'no'),overflow.toFixed(2)+' L',
  (Math.atan2(3,speed)*180/Math.PI).toFixed(1)+'° west of north, '+120/speed+' s',
  error.toFixed(2)+'%, '+(error<=5?'yes':'no'),
  (997-margin).toFixed(2)+' to '+(997+margin).toFixed(2)+' g, '+(margin>=3?'consistent':'inconsistent'),
  '$x_'+k+'='+x.toFixed(3)+'$',gap.toFixed(1)+' m, '+(gap>=.2?'yes':'no'),
  '$'+real+'$, '+(real===-4&&imaginary===0?'correct':'incorrect'),'Minute '+minute,
  sum(days)+' books, '+days.filter(n=>n>=10).length+' days'
 ]
}
test('all 27 applied tasks agree with independent calculations',()=>{
 assert.deepEqual(actual.map(item=>item.answer),reference())
})
test('all applied prompts, distractors, methods and diagrams or tables are present',()=>{
 const diagrams=fs.readFileSync('app/Sketch.jsx','utf8')
 for(const {code,tasks,options,question,answer,solution:s,why} of actual){
  assert.equal(tasks.length,2)
  assert.equal(new Set(options).size,3)
  assert.equal(s.missteps.length,2)
  assert.ok(options.includes(answer))
  assert.ok(comparisons[code]||diagrams.includes("id==='"+code+"'"))
  const render=value=>katex.renderToString(value,{throwOnError:true})
  for(const text of [question,...tasks,why,...options,s.read,s.method,s.calc,s.conclusion,...s.missteps]){
   assert.ok(text.length)
   assert.equal(text.split('$').length%2,1)
   text.split('$').filter((_,i)=>i%2).forEach(render)
  }
  for(const line of [...s.setup,...s.math])render(line)
 }
})
