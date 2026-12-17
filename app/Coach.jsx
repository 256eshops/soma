import {useState,useRef} from 'react'
import {Lightbulb,ArrowRight,CheckCircle2,MessageCircle,RotateCcw,ChevronDown} from 'lucide-react'
import {problem,startSession,coachTurn,nextRound} from '../lib/coach.mjs'
import {Maths,Formula} from './Maths'
import solutions from '../lib/solutions.json'

function Tank({minutes}){
 return <svg className="coach-chart" viewBox="0 0 282 147" role="img" aria-label="Flow rises from zero in a straight line. The triangle under the line is half the dashed rectangle.">
 <text x="5" y="15">Flow (litres/min)</text>
 <path d="M34 116V32H250V116Z" stroke="#b68238" strokeDasharray="4 4" fill="#fff8e6"/>
 <path d="M34 116L250 32V116Z" fill="#b0efdf"/>
 <path d="M34 116L250 32" stroke="#4051d9" strokeWidth="3"/>
 <path d="M34 25V116H258" fill="none" stroke="currentColor" strokeWidth="1.5"/>
 <text x="11" y="37">{2*minutes}</text><text x="24" y="132">0</text>
 <text x="147" y="105">Water added</text><text x="245" y="132">{minutes}</text><text x="87" y="140">Time (minutes)</text>
 </svg>
}

export function Coach({topic,guided=false,join}){
 const [state,set]=useState(()=>startSession())
 const [draft,write]=useState('')
 const input=useRef(null),panel=useRef(null)
 const {stage,verdict,n,help,reveals}=state
 const q=problem(topic.id,n)
 const current=stage==='first'?q.first:q.last
 const passed=['right','shown'].includes(verdict?.kind)
 const done=stage==='done',solo=stage==='solo'
 const limit=guided?13:3
 const next=done&&n<limit?nextRound(state,guided):null
 function turn(type){
  const next=coachTurn(state,{type,value:draft},q)
  set(next)
  if(next.stage!==stage)write('')
  if(next.stage!==stage||next.verdict?.kind==='right'||next.verdict?.kind==='shown'){
   const card=input.current?.closest('.coach')||panel.current
   requestAnimationFrame(()=>{if(card&&card.getBoundingClientRect().top<0)card.scrollIntoView({block:'start'})})
  }
  if(next.verdict?.kind==='retry'||next.verdict?.kind==='invalid')input.current?.select()
 }
 const title={retry:'Try that step again',hint:'A small hint',support:'Let’s break it down',right:'That’s right',shown:'Here’s the working',invalid:'Check the format'}
 return <section ref={panel} className="coach" aria-label="Soma Coach">
 <div className="coach-top"><span><MessageCircle size={18} aria-hidden/>Soma Coach</span><small>{guided?'Full practice':'Free practice'} · {n-1}/{limit-1}</small></div>
 <p className="coach-info">Automated practice · {topic.title}</p>
 {done?<div aria-live="polite">
  <h3>{reveals?'You’ve seen the method':help?'You worked through it with help':state.independent?'You solved it on your own':'Both steps correct'}</h3>
  <p><Maths>{q.story}</Maths></p>
  <ol>{[q.first,q.last].map(step=><li key={step.prompt}>{step.working}</li>)}</ol>
  {n<limit?<><p>{!next.independent?'Let’s practise the steps again with different numbers.':'Now try the same idea with new numbers. I’ll step in if you get stuck.'}</p>
   <button onClick={()=>{write('');set(next)}}>{!next.independent?'Practise the steps':'Try it on my own'}<ArrowRight size={17}/></button></>:<>
   <p>{join?'Learn the fundamentals you missed in class so you can solve questions like these on your own.':'You’ve finished this practice set. Try the topic test without hints.'}</p>
   {!guided&&join&&<button onClick={join}>Join Soma Maths <ArrowRight size={17}/></button>}
   <button className="link" onClick={()=>{write('');set(startSession())}}><RotateCcw size={16}/>Start again</button>
  </>}
 </div>:<>
  <p className="coach-story"><Maths>{q.story}</Maths></p>
  {stage==='last'&&<p className="coach-note">First step · {q.first.working}</p>}
  {verdict?.kind==='support'&&<div role="status" className="coach-tip"><b>{title.support}</b><p>{verdict.text}</p></div>}
  <div className="coach-step">{solo?'Your turn':stage==='first'?'Step 1 of 2':'Step 2 of 2'}</div>
  <form onSubmit={e=>{e.preventDefault();if(!passed)turn('answer')}}>
   <label>{current.prompt}
    {!passed&&<input ref={input} type="text" required maxLength={32} autoComplete="off" spellCheck={false} value={draft} onChange={e=>write(e.target.value)} placeholder="Number or fraction"/>}
   </label>
   {verdict&&verdict.kind!=='support'&&<div role="status" className={'coach-tip '+verdict.kind}>
    <b>{verdict.kind==='right'&&<CheckCircle2 size={17}/>}{title[verdict.kind]}</b><p>{verdict.text}</p>
    {topic.id==='T11'&&stage!=='first'&&verdict.kind!=='invalid'&&<Tank minutes={n+1}/>}
   </div>}
   {!passed&&<div className="coach-actions">
    <button type="submit">Check step</button>
    {state.attempts>=2?<button type="button" className="link" onClick={()=>turn('reveal')}>Show this step</button>:<button type="button" className="link" onClick={()=>turn('hint')}><Lightbulb size={17}/>Hint</button>}
   </div>}
  </form>
  {passed&&<button onClick={()=>turn('next')}>{stage==='first'?'Next step':'Review my work'} <ArrowRight size={17}/></button>}
 </>}
 </section>
}

export function CoachPreview({topic,guided=false}){
 const [open,toggle]=useState(false)
 return <div className="coach-preview">
  <button type="button" className="link" aria-expanded={open} onClick={()=>toggle(!open)}><MessageCircle size={17}/>{open?'Close coach':guided?'Practise with Soma Coach':'Try Soma Coach free'}<ChevronDown size={16}/></button>
  {open&&<Coach topic={topic} guided={guided} key={topic.id}/>}
 </div>
}

export function QuestionHint({item}){
 const [level,set]=useState(0)
 const solution=item.solution||solutions[item.code]
 if(!solution)return null
 return <div className="coach-preview">
 <button className="link" type="button" aria-expanded={level>0} onClick={()=>set(level?0:1)}><Lightbulb size={17}/>{level?'Hide hint':'Ask Soma Coach for a hint'}</button>
 {level>0&&<div className="coach-tip">
  <b>Start here</b><p><Maths>{solution.read}</Maths></p>
  {level>1&&<p><Maths>{solution.method}</Maths></p>}
  {level>2&&solution.steps&&<p><Maths>{solution.steps[0][1].find(v=>!v.startsWith("@")&&!v.startsWith("="))||solution.steps[0][0]}</Maths></p>}
  {level>2&&solution.setup.map((v,i)=><Formula block key={i} value={v}/>)}
  {level<3&&<button type="button" className="link" onClick={()=>set(level+1)}>{level===1?'Which method?':'Show the setup'}</button>}
 </div>}
 </div>
}
