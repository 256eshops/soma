import WhatsAppOffer from './WhatsAppOffer'
import Enrolments from './Enrolments'
import {FirstStep,SchoolHeading} from './Foundation'
import {JoinSchool} from './JoinSchool'
import {counts} from '../lib/counts.mjs'
import {TopicList} from './Topics'
import {WorkHistory} from './MarkWork'
import {CoachPreview} from './Coach'
import {useState,useEffect} from 'react'
import {BookOpen,CheckCircle,Clock,Lock,Printer} from 'lucide-react'
import {skills} from '../lib/diagnostic.mjs'
function Timer(){
 const [left,set]=useState(null)
 useEffect(()=>{let deadline=Number(sessionStorage.getItem('deadline'));function tick(){if(deadline)set(Math.max(0,Math.ceil((deadline-Date.now())/1000)))}tick();let id=setInterval(tick,1000);return()=>clearInterval(id)},[])
 return left===null?<button className="plain" onClick={()=>{sessionStorage.setItem('deadline',Date.now()+2400000);set(2400)}}>Start 40-minute practice</button>:<b className="pill">{left?Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):'Time elapsed · finish your practice'}</b>
}
export default function Lessons({page,db,me,go,prices,names,cash,act,busy,date,titles,topic,focus,guided,openTopic,filter,changeFilter}){
 const [current,select]=useState(topic?.id||null),[show,setShow]=useState(false)
 const course=page==='Scenario course', access=course?me?.course:me?.member,active=Date.parse(access)>Date.now()
 const rows=(db?.lessons||titles.map(([id,title])=>({id,title,live:true}))).filter(l=>l.id.startsWith(course?'D':'T')&&l.live)
 const courseOffer=prices.find(o=>o.plan==='course')
 const bankSize=counts(rows)
 const chosen=rows.find(l=>l.id===current),total=rows.filter(l=>me?.done[l.id]).length
 const weak=me?.health?.scores,rec=weak&&['T06','T02','T03'][weak.indexOf(Math.min(...weak.map(Number)))]
 if(page==='My work')return <><div className="row"><h2>My work</h2><button onClick={()=>go('Mark My Work')}>Mark my work</button></div>
 <p>Lesson progress is saved here. Coach answers stay in the current practice session.</p>
 <div className="card">{db.lessons.filter(l=>me.done[l.id]).length?db.lessons.filter(l=>me.done[l.id]).map(l=><div className="unit" key={l.id}><CheckCircle color="#13977a" size={18}/>{l.title}</div>):'Complete a lesson to see it here.'}</div>
 {!!db.work.length&&<h3>Previous submissions</h3>}{db.work.map(w=><WorkHistory key={w.id} {...{w,db,date,go,act,busy}}/>)}</>
 if(page==='Enrolments')return <Enrolments {...{db,me,names,prices,cash,act,busy,date}}/>
 if(!active&&!course)return <JoinSchool {...{topic,bankSize,prices,cash}}/>
 if(chosen?.lesson&&active){
 const reviewed=db.work.find(w=>w.lesson===chosen.id)
 return <div className="narrow"><div className="row">{!topic&&<button className="plain" onClick={()=>select(null)}>Back to lessons</button>}<button className="link" onClick={()=>window.print()}><Printer size={17}/> Print task</button></div>
 <article className="card"><span className="eyebrow">{chosen.id} · {page}</span>{course?<h2>{chosen.title}</h2>:<FirstStep topic={chosen} code={focus?.code}/>}<p className="pre">{chosen.lesson.replace('Read your feedback under My work first.','Review your last worked example first.').replace('Submit before looking at a worked example.','Write your own solution before opening the example.')}</p>
 {!course&&guided&&<CoachPreview topic={chosen} guided/>}
 {chosen.id==='D6'&&<Timer key={String(show)}/>}
 <div className="exercise"><h3>Your turn</h3><p>{chosen.task}</p></div>
 {reviewed?.feedback&&<div className="notice"><b>Previous feedback</b><p className="pre">{reviewed.feedback}</p></div>}
 <form onSubmit={async e=>{e.preventDefault();if(await act('finish',{id:chosen.id,rev:chosen.rev},'Practice recorded'))setShow(true)}}>
 <label>Your working and recommendation<textarea name="answer" rows={6} maxLength={6000} required minLength={4} placeholder="Show your method, calculations and conclusion…"/></label>
 <button disabled={busy}>Compare with the solution</button>
 <p className="small">Check your working against the example. Only completion is saved. Keep a copy of your answer.</p></form>
 {(show||me.done[chosen.id])&&<div className="solution"><h3>Worked solution</h3><p>{chosen.sample}</p></div>}
 </article></div>
 }
 return <>{course?<><h2>From story to solution</h2>
 <p>Seven short lessons with worked answers, a timed task and a final independent challenge.</p></>:<SchoolHeading/>}
 {!active?<div className="card course-offer" id="course-offer">
  <span className="eyebrow">{names.course}</span>
  {courseOffer&&<h2>{cash(courseOffer.amount)} <small>/ 7 days</small></h2>}
  <p>Learn how to turn an exam scenario into a maths problem you can solve.</p>
  <WhatsAppOffer offer={courseOffer}/>
 </div>:<div className="card"><b>{total} of {rows.length} activities completed</b><progress value={total} max={rows.length||1}/><small>Access ends {date(access)} {guided&&!course?' · Soma Coach included':''}</small></div>}
 {!course&&active&&<div className="notice">{rec&&weak.some(v=>v<2)?'Suggested next topic based on your Health Check • '+titles.find(t=>t[0]===rec)?.[1]:'Choose your next topic or take a fresh Health Check.'} <button className="link" onClick={()=>go('Health Check')}>Health Check</button></div>}
 {active&&!course&&<section className="card"><h3>This week’s practice</h3><p>Start with your lowest scoring skill, then practise one connected topic. Tasks already finished move off this list.</p>{[...rows].filter(l=>!me.done[l.id]).sort((a,b)=>Number(b.id===rec)-Number(a.id===rec)).slice(0,3).map((l,j)=><button key={l.id} className="unit" onClick={()=>openTopic(l.id)}><span>Task {j+1}</span>{l.title}</button>)}{rows.length===total&&<p>All available tasks complete. Review your earlier answers.</p>}</section>}
 {!course&&guided&&<button className="plain" onClick={()=>go('Mark My Work')}>Practise with Soma Coach</button>}
 {course?<><div className="row section"><h3>Your week</h3></div>
 <div className="card list">{rows.map(l=><button className="unit" key={l.id} onClick={()=>{if(active&&l.lesson){select(l.id);setShow(false);window.scrollTo(0,0)}else if(!active)document.getElementById('course-offer')?.scrollIntoView({block:'center'})}}><span>Day {l.id[1]}</span><b>{l.title}</b>{!l.lesson||!active?<Lock size={16}/>:me.done[l.id]?<CheckCircle color="#13977a" size={20}/>:<BookOpen size={18}/>}</button>)}</div></>:!topic&&<TopicList member={active} rows={rows} select={openTopic} filter={filter} changeFilter={changeFilter} done={me?.done}/>}
 </>
}
