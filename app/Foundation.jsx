import {GraduationCap} from 'lucide-react'
import {firstSteps} from '../lib/first-steps.mjs'
import {programme,promise,foundation} from '../lib/foundations.mjs'
import {Maths} from './Maths'
import {TopicArt} from './TopicArt'

export function SchoolHeading(){
 return <div className="fundamentals-heading">
  <div className="school-course"><GraduationCap size={22} aria-hidden="true"/>{programme}</div>
  <h1>{promise}</h1>
 </div>
}

function ScatterExample(){
 const sales=[[1,10],[1.5,9],[2,8],[2.5,6],[3,7],[3.5,4],[4,3]]
 const x=p=>35+60*p,y=n=>111-9*n
 return <figure className="dot-example">
  <svg viewBox="0 0 295 147" role="img" aria-label="Snack sales usually fall as prices rise. The highlighted dot shows 8 snacks sold at UGX 2,000 each.">
   <text x="9" y="12">Snacks sold</text>
   <path d="M35 17V111H284" stroke="#8994b6" fill="none"/>
   {[0,4,8].map(n=><g key={n}><text textAnchor="end" x="26" y={y(n)+4}>{n}</text>{n>0&&<path d={'M35 '+y(n)+'H284'} stroke="#dae1f5"/>}</g>)}
   {[1,2,3,4].map(p=><text key={p} x={x(p)} y="126" textAnchor="middle">{p},000</text>)}
   <text x="155" y="144" textAnchor="middle">Price per snack (UGX)</text>
   <path d="M35 39H155V111" fill="none" stroke="#00775d" strokeWidth="1.6" strokeDasharray="4 3"/>
   <circle cx="155" cy="39" r="10" fill="#aff3de"/>
   {sales.map(([p,n])=><circle key={p} cx={x(p)} cy={y(n)} r={p===2?5:4} fill={p===2?'#00775d':'#4654da'}/>)}
   <text x="169" y="32" style={{fill:'#006551',fontWeight:800}}>2,000 → 8</text>
  </svg>
  <figcaption>Read from left to right. As the price rises, sales tend to fall. That’s <strong>negative correlation</strong>.</figcaption>
 </figure>
}

export function FirstStep({topic,code}){
 const example=firstSteps[topic?.id]
 if(!example)return null
 const skill=code?.length===3?foundation(topic.id,code):null
 return <section className="first-step">
  <div className="step-topic"><TopicArt id={topic.id}/>{topic.title}</div>
  <h3>{example[0]}</h3>
  <p><Maths>{example[1]}</Maths></p>
  {topic.id==='T07'&&<ScatterExample/>}
  {skill&&<p className="next-skill"><strong>Back to your question</strong> Learn how to {skill}.</p>}
 </section>
}
