import ShareQuestion from './ShareQuestion'
import {trackQuestion} from '../lib/learning-analytics'
import {rememberPage} from '../lib/resume.mjs'
import {QuestionHint} from './Coach'
import {schoolOffer} from '../lib/access.mjs'
import {nextFocus,promise} from '../lib/foundations.mjs'
import {QuizOffers} from './PracticePass'
import {TopicArt} from './TopicArt'
import {counts,sizeFor,subtopics,titleFor,following} from '../lib/counts.mjs'
import {Maths} from './Maths'
import Worked from './Worked'
import {useRef,useEffect,useState} from 'react'
import {ChartNoAxesCombined,BookOpen,ChevronRight,ClipboardCheck,GraduationCap,PenLine,X,CheckCircle2,Search,ArrowRight,Check,RotateCcw} from 'lucide-react'
import {api,memberSet} from '../lib/api'
import {quizFor,FREE_COUNT} from '../lib/topic-quiz.mjs'

export function TopicList({student,openProgress,rows,filter,changeFilter,select,done,member=false,passLabel,openPass,openSchool,search='',setSearch}){
 const [ownQuery,updateQuery]=useState('')
 const query=setSearch?search:ownQuery,update=setSearch||updateQuery
 const {total,free,topics}=counts(rows)
 const name=student?.label?.trim().split(/\s+/)[0]
 const visible=rows.filter(l=>(filter==='All'||(Number(l.id.slice(1))<=16?'S.5':'S.6')===filter)&&
  (l.id+' '+l.title+' '+subtopics(l.id).map(s=>s.title).join(' ')).toLowerCase().includes(query.toLowerCase().trim()))
 return <section className="topics" aria-labelledby="topics-title">
  <div className={student?"library-cover personal-cover":"library-cover"}>
   <div className="cover-text"><span className="subject">{student?"Topic library · S.5 & S.6":"A-Level Principal Mathematics"}</span>
    <h1 id="topics-title">{student?name&&name.length<=14?'Welcome, '+name:'Welcome back':'Topic library'}</h1>
    <div className="totals"><span><strong>{total}</strong> questions</span><i/><span><strong>{topics}</strong> topics</span></div>
    <span className="free-note"><Check size={15} strokeWidth={3}/>{member?'All questions unlocked':free+' free questions · '+FREE_COUNT+' per topic'}</span>
   </div>
   <img src="/study.svg" alt="" width="420" height="232"/>
  </div>
  {student&&<button className="student-link" onClick={openProgress}>
   <span><ChartNoAxesCombined size={21}/></span><b>My progress</b>
   <small>{student.weekly_goal?'Weekly goal · '+student.weekly_goal+' answers':'View results'}</small><ChevronRight size={18}/>
  </button>}
  {!member&&passLabel&&<button className="library-pass" onClick={openPass}><ClipboardCheck size={21}/><span>Unlock all {total} questions<small>Practice pass · {passLabel}/month</small></span><ChevronRight size={18}/></button>}
  {openSchool&&<button className="library-school" onClick={openSchool}><GraduationCap size={19}/><span>{promise}</span><ChevronRight size={16}/></button>}
  <div className="library-controls">
   <div className="grade-tabs" role="group" aria-label="Filter by class">
    {['All','S.5','S.6'].map(k=><button key={k} onClick={()=>changeFilter(k)} aria-pressed={filter===k}>{k==='All'?'All topics':k}</button>)}
   </div>
   <label className="finder"><Search size={19}/><input type="search" aria-label="Search topics" placeholder="Search topics or subtopics" value={query} onChange={e=>update(e.target.value)}/></label>
  </div>
  <div className="card topic-rows">
   <div className="list-heading"><span aria-live="polite">{visible.length} {visible.length===1?'topic':'topics'}</span><span>Questions</span></div>
   {visible.map(l=><button className="topic-row" key={l.id} aria-haspopup="dialog" onClick={()=>select(l.id)}>
    <TopicArt id={l.id}/><span className="topic-name"><small>{l.id} <i/> {Number(l.id.slice(1))<=16?'S.5':'S.6'}</small><b>{l.title}</b></span>
    <span className="how-many"><b>{sizeFor(l.id)}<span>{' total'}</span></b><small>{member?(done?.[l.id]?'Studied':'Unlocked'):FREE_COUNT+' free'}</small></span>
    {done?.[l.id]?<CheckCircle2 size={19} aria-label="Completed"/>:<ChevronRight aria-hidden size={19}/>}
   </button>)}
   {!visible.length&&<div className="no-topics"><b>No matching topics</b><button className="link" onClick={()=>{update('');changeFilter('All')}}>Show all topics</button></div>}
  </div>
 </section>
}
export function TopicMenu({topic,choose,close,member,school,prices,cash}){
 const ref=useRef(null)
 useEffect(()=>{
  const el=ref.current
  el.showModal()
  const prev=document.body.style.overflow
  document.body.style.overflow='hidden'
  return ()=>{el.close();document.body.style.overflow=prev}
 },[])
 const price=id=>prices.find(p=>p.plan===id)
 const monthly=schoolOffer(prices)
 const rows=[
  ['test',PenLine,'Test yourself',member?sizeFor(topic.id)+' questions unlocked':FREE_COUNT+' free questions'+(price('practice')?.enabled?' · All '+sizeFor(topic.id)+' for '+cash(price('practice').amount)+'/month':''),'lilac'],
  ['learn',school?BookOpen:GraduationCap,school?'Open lesson':promise,school?promise:monthly?'Join Soma Maths · '+cash(monthly.amount)+' / 30 days':'Enrolment closed','mint'],
  ['mark',ClipboardCheck,'Mark my work','Check your steps with Soma Coach','peach']
 ]
 return <dialog className="topic-sheet" ref={ref} aria-labelledby="choice-title" onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===ref.current)close()}}>
  <div><header><TopicArt id={topic.id}/><h2 id="choice-title">{topic.title}</h2><button className="link" onClick={close} aria-label="Close options"><X size={22}/></button></header>
  {rows.map(([value,Icon,title,subtitle,tone])=><button className="choice" key={value} onClick={()=>choose(value)}>
    <span className={'tile '+tone}><Icon size={22}/></span><span><b>{title}</b><small>{subtitle}</small></span><ChevronRight size={18}/>
  </button>)}</div>
 </dialog>
}
export function TopicTest({remember=false,shared={},go,user,topic,choose,member,school,rowsCount,guided,prices,cash}){
 const run=useRef(null)
 const [failed,fail]=useState([]),[saving,save]=useState(0)
 function record(payload){
  save(x=>x+1)
  api('attempt',payload).catch(()=>fail(list=>[...list,payload])).finally(()=>save(x=>x-1))
 }
 function answer(value){
  if(answers[index]||busy)return
  const updated=answers.slice();updated[index]=value;setAnswers(updated)
  if(!user)return
  run.current??=crypto.randomUUID()
  record({id:topic.id,series:series||30,run:run.current,slot:index,value,bank:'guided-v4'})
 }
 const [rows,update]=useState(null)
 const [busy,loading]=useState(false),[message,warn]=useState('')
 const [answers,setAnswers]=useState([]),[index,setIndex]=useState(!shared.series?shared.slot||0:0)
 const [series,setSeries]=useState(0)
 function reset(){
  run.current=null;setAnswers([]);setIndex(0);setReview(null);warn('');window.scrollTo(0,0)
 }
 async function start(n){
  if(busy)return
  warn('')
  if(!n){reset();update(null);setSeries(0);return}
  if(!member)return
  loading(true)
  try{
   const data=await memberSet(topic.id,n)
   reset();update(data);setSeries(n)
   if(opening&&shared.slot<data.length)setIndex(shared.slot)
  }catch(e){warn(e.name==='TimeoutError'?'Connection timed out. Try again.':e.message)}
  finally{loading(false)}
 }
 useEffect(()=>{
  if(!member&&series){reset();update(null);setSeries(0)}
 },[member,series])
 const [opening,setOpening]=useState(shared.series>=31)
 useEffect(()=>{
  if(opening&&member)start(shared.series).finally(()=>setOpening(false))
 },[opening,member])
 const questions=quizFor(topic.id,rows,series)
 const picked=answers[index],last=questions.every((_,i)=>answers[i])
 const nextIndex=questions.findIndex((_,i)=>i>index&&!answers[i])
 const upcoming=nextIndex<0?questions.findIndex((_,i)=>!answers[i]):nextIndex
 const isRight=(q,k)=>q.answer===answers[k]
 const total=questions.filter(isRight).length
 const next=following(series,topic.id)
 const focus=!member&&last&&picked?nextFocus(questions,answers):null
 const extra=sizeFor(topic.id)-FREE_COUNT
 const tag=series?titleFor(series,topic.id):"Free test"
 const feedback=useRef(null)
 useEffect(()=>{
  if(!picked||!feedback.current)return
  const rect=feedback.current.getBoundingClientRect()
  if(rect.top>window.innerHeight-185)feedback.current.scrollIntoView({block:'center',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 },[picked,index])
 const [review,setReview]=useState(null)
 const current=review??index,active=questions[current],selected=answers[current]
 useEffect(()=>{
  if(!remember||opening||busy||(shared.series&&!member)||!active||(shared.series&&!series&&message))return
  rememberPage('#'+topic.id+'/test/'+series+'/'+(current+1),'Topics',location.hash)
 },[remember,opening,busy,member,shared.series,series,message,topic.id,current,active?.code])

 const lastTracked=useRef('')
 useEffect(()=>{
  if(!remember||opening||busy||(shared.series&&!member)||!active||(shared.series&&!series&&message))return
  const key=topic.id+':'+series+':'+current
  if(lastTracked.current===key)return
  lastTracked.current=key
  trackQuestion(topic.id,series,current)
 },[remember,opening,busy,member,shared.series,series,message,topic.id,current,active?.code])

 function jump(i){
  setIndex(i);setReview(null);window.scrollTo(0,0)
 }
 const more=<div className="practice-menu book-menu">
  <label>Subtopic
   <select disabled={busy} value={series} onChange={e=>{
    const n=Number(e.target.value)
    if(n&&!member)choose('practice')
    else start(n)
   }}>
    <option value={0}>Free test · 5 questions</option>
    {subtopics(topic.id).map(s=><option key={s.series} value={s.series}>{s.title} · {s.count}{member?'':' · Pass'}</option>)}
   </select>
  </label>
  <label>Question
   <select disabled={busy} value={current} onChange={e=>jump(Number(e.target.value))}>
    {questions.map((q,i)=><option key={q.sourceId} value={i}>{answers[i]?'✓ ':''}{q.sourceId.startsWith('E')?'Example · ':''}{q.title}</option>)}
   </select>
  </label>
  {busy&&<span role="status">Opening practice…</span>}
  {message&&<p role="alert">{message}</p>}
 </div>
 if(shared.series>=31&&!member)return <section className="card"><h2>{topic.title}</h2><p>This shared question is included in the Practice pass and Soma Maths school.</p>
 {!user&&<button onClick={()=>go('Sign in')}>Sign in to answer</button>} <button className="plain" onClick={()=>choose('practice')}>View practice pass</button> <button className="link" onClick={()=>choose('test')}>Try five free questions</button></section>
 if(opening||(!series&&message&&shared.series))return <section className="card"><p role="status">{message||'Opening shared question…'}</p>{message&&<button onClick={()=>setOpening(true)}>Retry</button>}</section>
 return <section className="quiz-layout">
  <div className="quiz-heading">
   <TopicArt id={topic.id}/><div><h1>{topic.title}</h1>
   <span>{sizeFor(topic.id)} questions<i/> {member?'All unlocked':FREE_COUNT+' free · '+extra+' with a pass'}</span></div>
  </div>
  <article className="card topic-test">
   {more}
   {failed.length>0&&<div className="notice" role="alert">{failed.length} answers unsaved. Check your connection and account access. <button onClick={()=>{fail([]);failed.forEach(record)}}>Retry</button></div>}
   <div className="question-nav">
    <span className="test-tag"><PenLine size={15}/>{tag}</span>
    <span aria-live="polite">Question <b>{current+1}</b> of {questions.length}</span>
   </div>
   <div className="segments book-progress" role="group" aria-label="Choose a question">
    {questions.map((q,k)=><button type="button" key={k} className={(k===current?'here ':'')+(answers[k]?(isRight(q,k)?'right':'wrong'):'')} disabled={busy} aria-current={k===current?'step':undefined}
     aria-label={'Question '+(k+1)+(answers[k]?(isRight(q,k)?', correct':', incorrect'):'')} onClick={()=>jump(k)}><i/></button>)}
   </div>
   {active.tasks?<div className="applied-question">
    <small>{series?'':active.subtopic+' · '}{active.sourceId.startsWith('E')?'Worked example '+active.sourceId.slice(1):'Question '+active.sourceId.slice(1)}</small>
    <h2>{active.title}</h2>
    <p><Maths>{active.question}</Maths></p>
    {active.tasks.length===1?<p><Maths>{active.tasks[0]}</Maths></p>:<ol type="a">{active.tasks.map((task,i)=><li key={i}><Maths>{task}</Maths></li>)}</ol>}
    <div className="small">{active.pick||'Choose the correct answer.'}</div>
   </div>:<h2><Maths>{active.question}</Maths></h2>}
   {guided&&!selected&&<QuestionHint item={active} key={active.code}/>}
   <div className="options">
   {active.options.map((option,k)=>{
    const good=selected&&active.answer===option,chosen=selected===option
    return <button type="button" key={option} disabled={!!selected||busy} aria-label={option.replaceAll('$','')+(good?' correct':chosen?' incorrect':'')} className={'option'+(chosen?' picked':'')+(good?' correct':'')} onClick={()=>answer(option)}>
     <span className="letter">{'ABC'[k]}</span><span><Maths displayFractions>{option}</Maths></span>
     {good?<CheckCircle2 size={21}/>:chosen?<X size={20}/>:<i/>}
    </button>
   })}
   </div>
   <ShareQuestion key={active.code} item={active} topic={topic} series={series} slot={current}/>
   {selected&&<div ref={feedback} className="answer-area">
    {user&&<small role="status">{saving?'Saving progress…':failed.length?'Some answers need saving':'Progress saved'}</small>}
    <Worked key={active.code} item={active} picked={selected}/>
    {review!==null?<button onClick={()=>{setReview(null);window.scrollTo(0,0)}}>Return to question {index+1}<ArrowRight size={18}/></button>:last?<><h3 role="status">{total} out of {questions.length} correct</h3>
     {focus?.index>=0&&focus.index!==index?<button className="link" onClick={()=>{setReview(focus.index);window.scrollTo(0,0)}}>Review question {focus.index+1}<ArrowRight size={16}/></button>:<p className="small">Tap a segment above to review your answers.</p>}
     <div className="test-actions">
      {member&&(next?<button disabled={busy} onClick={()=>start(next)}>{'Start '+titleFor(next,topic.id)}<ArrowRight size={16}/></button>:<button onClick={()=>choose('menu')}>Back to topic</button>)}
      <button className="link" onClick={reset}><RotateCcw size={16}/>Try again</button></div>
    </>:<button disabled={busy} className="advance" type="button" onClick={event=>{event.preventDefault();const nextIndex=upcoming;if(nextIndex<0)return;rememberPage('#'+topic.id+'/test/'+series+'/'+(nextIndex+1),'Topics',location.hash);setIndex(nextIndex);window.scrollTo(0,0)}}>Next question<ArrowRight size={18}/></button>}
   </div>}
  </article>
  <QuizOffers topicId={topic.id} {...{prices,member,school,cash,choose}} topics={rowsCount.topics}
   code={review===null&&focus?.index>=0?focus.code:active.code}/>
  {picked&&last&&<p className="small">SomaMath Principal Mathematics · Chapter {Number(topic.id.slice(1))} · Guided solutions edition</p>}
 </section>
}
