import ShareQuestion from './ShareQuestion'
import {trackQuestion} from '../lib/learning-analytics'
import {rememberPage} from '../lib/resume.mjs'
import {questionOrder} from '../lib/share.mjs'
import {QuestionHint} from './Coach'
import {schoolOffer} from '../lib/access.mjs'
import {nextFocus,promise} from '../lib/foundations.mjs'
import {QuizOffers} from './PracticePass'
import {TopicArt} from './TopicArt'
import {readValue,writtenQuiz} from '../lib/written.mjs'
import {counts,TOPIC_SIZE,ROUNDS,titleFor,following} from '../lib/counts.mjs'
import {Maths} from './Maths'
import Worked from './Worked'
import {useRef,useEffect,useState} from 'react'
import {BookOpen,ChevronRight,ClipboardCheck,GraduationCap,PenLine,X,CheckCircle2,Search,ArrowRight,Check,RotateCcw} from 'lucide-react'
import {api,memberSet} from '../lib/api'
import dynamic from 'next/dynamic'
import {reference} from '../lib/chapters.mjs'
const BookPractice=dynamic(()=>import('./BookPractice'),{ssr:false,loading:()=> <p>Opening book practice…</p>})
import {quizFor,FREE_COUNT,SET_COUNT,CHALLENGE} from '../lib/topic-quiz.mjs'

export function TopicList({rows,filter,changeFilter,select,done,member=false,passLabel,openPass,openSchool,search='',setSearch}){
 const [ownQuery,updateQuery]=useState('')
 const query=setSearch?search:ownQuery,update=setSearch||updateQuery
 const {total,free,topics}=counts(rows)
 const visible=rows.filter(l=>(filter==='All'||(Number(l.id.slice(1))<=16?'S.5':'S.6')===filter)&&
  (l.id+' '+l.title).toLowerCase().includes(query.toLowerCase().trim()))
 return <section className="topics" aria-labelledby="topics-title">
  <div className="library-cover">
   <div className="cover-text"><span className="subject">A-Level Principal Mathematics</span>
    <h1 id="topics-title">Topic library</h1>
    <div className="totals"><span><strong>{total}</strong> questions</span><i/><span><strong>{topics}</strong> topics</span></div>
    <span className="free-note"><Check size={15} strokeWidth={3}/>{member?'All questions unlocked':free+' free questions · '+FREE_COUNT+' per topic'}</span>
   </div>
   <img src="/study.svg" alt="" width="420" height="232"/>
  </div>
  {!member&&passLabel&&<button className="library-pass" onClick={openPass}><ClipboardCheck size={21}/><span>Unlock all {total} questions<small>Practice pass · {passLabel}/month</small></span><ChevronRight size={18}/></button>}
  {openSchool&&<button className="library-school" onClick={openSchool}><GraduationCap size={19}/><span>{promise}</span><ChevronRight size={16}/></button>}
  <div className="library-controls">
   <div className="grade-tabs" role="group" aria-label="Filter by class">
    {['All','S.5','S.6'].map(k=><button key={k} onClick={()=>changeFilter(k)} aria-pressed={filter===k}>{k==='All'?'All topics':k}</button>)}
   </div>
   <label className="finder"><Search size={19}/><input type="search" aria-label="Search topics" placeholder="Search topics" value={query} onChange={e=>update(e.target.value)}/></label>
  </div>
  <div className="card topic-rows">
   <div className="list-heading"><span aria-live="polite">{visible.length} {visible.length===1?'topic':'topics'}</span><span>Questions</span></div>
   {visible.map(l=><button className="topic-row" key={l.id} aria-haspopup="dialog" onClick={()=>select(l.id)}>
    <TopicArt id={l.id}/><span className="topic-name"><small>{l.id} <i/> {Number(l.id.slice(1))<=16?'S.5':'S.6'}</small><b>{l.title}</b></span>
    <span className="how-many"><b>{TOPIC_SIZE}<span>{' total'}</span></b><small>{member?(done?.[l.id]?'Studied':'Unlocked'):FREE_COUNT+' free'}</small></span>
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
  ['test',PenLine,'Test yourself',member?TOPIC_SIZE+' questions unlocked':FREE_COUNT+' free questions'+(price('practice')?.enabled?' · All '+TOPIC_SIZE+' for '+cash(price('practice').amount)+'/month':''),'lilac'],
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
function NumberEntry({item,onSubmit,disabled,draft,write}){
 const [error,warn]=useState(false)
 return <form className="number-entry" onSubmit={e=>{
  e.preventDefault()
  if(disabled||item.picked)return
  if(readValue(draft)===null){warn(true);return}
  onSubmit(draft.trim())
 }}>
 <label htmlFor="result">Your answer</label>
 <div className="numeric-line">
 <input id="result" type="text" inputMode="text" spellCheck={false} autoComplete="off" required disabled={disabled||!!item.picked}
  value={draft} maxLength={32} onChange={e=>{write(e.target.value);warn(false)}} placeholder="Enter a number or fraction" aria-invalid={error} aria-describedby="number-hint"/>
 {item.unit&&<span>{item.unit}</span>}</div>
 <p className="small" id="number-hint">{error?'Use digits, a decimal or a fraction such as 3/4. Leave out the units.':item.picked?(item.correct?'Correct answer':'Check your working below'):'Work on paper first. Enter just the value.'}</p>
 {!item.picked&&<button type="submit" className="advance" disabled={disabled}>Check answer <Check size={17}/></button>}
 </form>
}
export function TopicTest({remember=false,shared={},go,user,topic,choose,member,school,rowsCount,guided,prices,cash}){
 const run=useRef(null)
 const [failed,fail]=useState([]),[saving,save]=useState(0)
 function record(payload){
  save(x=>x+1)
  api('attempt',payload).catch(()=>fail(list=>[...list,payload])).finally(()=>save(x=>x-1))
 }
 function answer(value){
  if(answers.length!==index)return
  setAnswers([...answers,value])
  if(!user)return
  run.current??=crypto.randomUUID()
  const raw=series&&!written?rows[order[index]][[item.answer,...item.distractors].indexOf(value)+1]:value
  record({id:topic.id,series,run:run.current,slot:order[index],value:raw})
 }
 const [mode,change]=useState('free'),[rows,update]=useState(null)
 const [busy,loading]=useState(false),[message,warn]=useState('')
 const [answers,setAnswers]=useState([]),[index,setIndex]=useState(0)
 const [series,setSeries]=useState(0),[draft,write]=useState('')
 function reset(){
  run.current=null;write('');setAnswers([]);setIndex(0);setReview(null);warn('');window.scrollTo(0,0)
 }
 async function start(n){
  if(busy)return
  warn('')
  if(!n){reset();update(null);setSeries(0);change('free');return}
  if(!member)return
  loading(true)
  try{
   const data=await memberSet(topic.id,n)
   reset();update(data);setSeries(n);change('member')
  }catch(e){warn(e.name==='TimeoutError'?'Connection timed out. Try again.':e.message)}
  finally{loading(false)}
 }
 useEffect(()=>{
  if(!member&&series){reset();update(null);setSeries(0);change('free')}
 },[member,series])
 const [opening,setOpening]=useState(!!shared.series)
 useEffect(()=>{
  if(opening&&member)start(shared.series).finally(()=>setOpening(false))
 },[opening,member])
 const written=series>CHALLENGE
 const order=questionOrder(rows?.length||FREE_COUNT,series===shared.series?shared.slot:0)
 const inputs=[]
 answers.forEach((v,i)=>{inputs[order[i]]=v})
 const original=written?writtenQuiz(topic.id,rows,series,inputs):quizFor(topic.id,rows,series)
 const questions=order.map(i=>original[i])
 const item=questions[index],picked=answers[index],last=index===questions.length-1
 const isRight=(q,k)=>written?q.correct:q.answer===answers[k]
 const total=questions.filter(isRight).length
 const next=following(series)
 const focus=!member&&last&&picked?nextFocus(questions,answers):null
 const extra=TOPIC_SIZE-FREE_COUNT
 const tag=titleFor(series)
 const feedback=useRef(null)
 useEffect(()=>{
  if(!picked||!feedback.current)return
  const rect=feedback.current.getBoundingClientRect()
  if(rect.top>window.innerHeight-185)feedback.current.scrollIntoView({block:'center',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 },[picked,index])
 const [review,setReview]=useState(null)
 const current=review??index,active=questions[current],selected=written?active.picked:answers[current]
 useEffect(()=>{
  if(!remember||opening||busy||mode==='book'||(shared.series&&!member)||!active||(shared.series&&!series&&message))return
  rememberPage('#'+topic.id+'/test/'+series+'/'+(order[current]+1),'Topics',location.hash)
 },[remember,opening,busy,mode,member,shared.series,series,message,topic.id,order[current],active?.code])

 const lastTracked=useRef('')
 useEffect(()=>{
  if(!remember||opening||busy||mode==='book'||(shared.series&&!member)||!active||(shared.series&&!series&&message))return
  const key=topic.id+':'+series+':'+order[current]
  if(lastTracked.current===key)return
  lastTracked.current=key
  trackQuestion(topic.id,series,order[current])
 },[remember,opening,busy,mode,member,shared.series,series,message,topic.id,order[current],active?.code])

 const more=member&&<div className="practice-menu">
  <label>More practice
   <select disabled={busy} value={series} onChange={e=>{
    if(e.target.value==='book'){change('book');window.scrollTo(0,0)}
    else start(Number(e.target.value))
   }}>
    <option value={0}>Free test · 5 questions</option>
    <option value={CHALLENGE}>Topic challenge · 5 questions</option>
    <optgroup label="Write your answer · 75 questions">
     {Array.from({length:ROUNDS},(_,i)=><option key={i} value={i+1+CHALLENGE}>Written set {i+1} · 5 questions</option>)}
    </optgroup>
    <optgroup label="Multiple-choice drills · 15 questions">
    {Array.from({length:SET_COUNT},(_,i)=><option key={i} value={i+1}>Drill {i+1} · 3 questions</option>)}
    </optgroup>
    <option value="book">Practise with my textbook</option>
   </select>
  </label>
  {busy&&<span role="status">Opening practice…</span>}
  {message&&<p role="alert">{message}</p>}
 </div>
 if(shared.series&&!member)return <section className="card"><h2>{topic.title}</h2><p>This shared question is included in the Practice pass and Soma Maths school.</p>
 {!user&&<button onClick={()=>go('Sign in')}>Sign in to answer</button>} <button className="plain" onClick={()=>choose('practice')}>View practice pass</button> <button className="link" onClick={()=>choose('test')}>Try five free questions</button></section>
 if(opening||(!series&&message&&shared.series))return <section className="card"><p role="status">{message||'Opening shared question…'}</p>{message&&<button onClick={()=>setOpening(true)}>Retry</button>}</section>
 if(mode==='book'&&member)return <BookPractice topic={topic} back={()=>change(series?'member':'free')} choose={choose}/>
 return <section className="quiz-layout">
  <div className="quiz-heading">
   <TopicArt id={topic.id}/><div><h1>{topic.title}</h1>
   <span>{TOPIC_SIZE} questions<i/> {member?'All unlocked':FREE_COUNT+' free · '+extra+' with a pass'}</span></div>
  </div>
  <article className="card topic-test">
   {member&&!(last&&picked&&review===null)&&more}
   {failed.length>0&&<div className="notice" role="alert">{failed.length} answers unsaved. Check your connection and account access. <button onClick={()=>{fail([]);failed.forEach(record)}}>Retry</button></div>}
   <div className="question-nav">
    <span className="test-tag"><PenLine size={15}/>{tag}</span>
    <span aria-live="polite">Question <b>{current+1}</b> of {questions.length}</span>
   </div>
   <div className="segments" role="group" aria-label="Review answered questions">
    {questions.map((q,k)=><button type="button" key={k} className={(k===current?'here ':'')+(answers[k]?(isRight(q,k)?'right':'wrong'):'')} disabled={k>index||busy} aria-current={k===current?'step':undefined}
     aria-label={'Question '+(k+1)+(answers[k]?(isRight(q,k)?', correct':', incorrect'):'')} onClick={()=>setReview(k===index?null:k)}><i/></button>)}
   </div>
   {active.tasks?<div className="applied-question">
    <h2>Apply it on paper</h2>
    <p><Maths>{active.question}</Maths></p>
    <ol type="a">{active.tasks.map(task=><li key={task}><Maths>{task}</Maths></li>)}</ol>
    <div className="small">Show your working, then choose your final answer.</div>
   </div>:<h2><Maths>{active.question}</Maths></h2>}
   {guided&&!selected&&<QuestionHint item={active} key={active.code}/>}
   {written?<NumberEntry key={active.code+String(!!active.picked)} item={active} draft={active.entered??draft} write={write} disabled={busy} onSubmit={v=>{write('');answer(v)}}/>:<div className="options">
   {active.options.map((option,k)=>{
    const good=selected&&active.answer===option,chosen=selected===option
    return <button type="button" key={option} disabled={!!selected||busy} aria-label={option.replaceAll('$','')+(good?' correct':chosen?' incorrect':'')} className={'option'+(chosen?' picked':'')+(good?' correct':'')} onClick={()=>answer(option)}>
     <span className="letter">{'ABC'[k]}</span><span><Maths displayFractions>{option}</Maths></span>
     {good?<CheckCircle2 size={21}/>:chosen?<X size={20}/>:<i/>}
    </button>
   })}
   </div>}
   <ShareQuestion key={active.code} item={active} topic={topic} series={series} slot={order[current]}/>
   {selected&&<div ref={feedback} className="answer-area">
    {user&&<small role="status">{saving?'Saving progress…':failed.length?'Some answers need saving':'Progress saved'}</small>}
    <Worked key={active.code} item={active} picked={selected}/>
    {review!==null?<button onClick={()=>{setReview(null);window.scrollTo(0,0)}}>Return to question {index+1}<ArrowRight size={18}/></button>:last?<><h3 role="status">{total} out of {questions.length} correct</h3>
     {focus?.index>=0&&focus.index!==index?<button className="link" onClick={()=>{setReview(focus.index);window.scrollTo(0,0)}}>Review question {focus.index+1}<ArrowRight size={16}/></button>:<p className="small">Tap a segment above to review your answers.</p>}
     <div className="test-actions">
      {member&&(next?<button disabled={busy} onClick={()=>start(next)}>{'Start '+titleFor(next).toLowerCase()}<ArrowRight size={16}/></button>:<button onClick={()=>choose('menu')}>Back to topic</button>)}
      <button className="link" onClick={reset}><RotateCcw size={16}/>Try again</button></div>
     {more}
    </>:<button disabled={busy} className="advance" type="button" onClick={event=>{event.preventDefault();const nextIndex=index+1;if(nextIndex>=questions.length)return;rememberPage('#'+topic.id+'/test/'+series+'/'+(order[nextIndex]+1),'Topics',location.hash);setIndex(nextIndex);window.scrollTo(0,0)}}>Next question<ArrowRight size={18}/></button>}
   </div>}
  </article>
  <QuizOffers {...{prices,member,school,cash,choose}} topics={rowsCount.topics}
   code={review===null&&focus?.index>=0?focus.code:active.code}/>
  {picked&&last&&<p className="small">{reference(topic.id)}</p>}
 </section>
}
