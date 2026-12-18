import {useState} from 'react'
import {ArrowRight,BookOpen,Check,ChevronRight,CircleCheck,ClipboardCheck,GraduationCap,History,Pencil,RotateCcw,Target} from 'lucide-react'
import {DownloadCSV,time,useData} from './OpUI'
import {TopicArt} from './TopicArt'
import {isDue,percent,sum} from '../lib/operations.mjs'
import {titleFor,format} from '../lib/counts.mjs'
import {routeFor} from '../lib/access.mjs'

function WeeklyGoal({goal,week,act,busy}){
 const [editing,edit]=useState(false)
 const reached=week>=goal
 const remaining=Math.max(0,goal-week)
 async function save(e){
  e.preventDefault()
  if(await act('goal',{goal:e.currentTarget.elements.goal.value},'Weekly goal saved'))edit(false)
 }
 return <section className="week-card">
  <div className="week-copy">
   <span><Target size={18}/>Weekly goal</span>
   <h2>{format(week)} <span>of {goal} answers</span></h2>
   <p>{reached?'Goal reached!':remaining+' more '+(remaining===1?'answer':'answers')+' to go.'} Resets on Monday.</p>
   {!editing&&<button onClick={()=>edit(true)}><Pencil size={14}/>Edit goal</button>}
  </div>
  <div className="goal-wheel" aria-hidden="true">
   <svg viewBox="0 0 120 120">
    <circle cx="60" cy="60" r="52" stroke="#fff4"/>
    <circle cx="60" cy="60" r="52" pathLength="100" stroke="#ffda72" strokeLinecap="round" strokeDasharray={Math.min(100,100*week/goal)+' 100'} transform="rotate(-90 60 60)"/>
   </svg>
   <strong>{reached?<Check size={38} strokeWidth={3}/>:percent(week,goal)}</strong>
  </div>
  {editing&&<form onSubmit={save}>
   <label htmlFor="goal">Answers per week (1–700)</label>
   <input id="goal" autoFocus name="goal" required type="number" inputMode="numeric" min={1} max={700} defaultValue={goal}/>
   <button disabled={busy}>Save</button><button type="button" disabled={busy} onClick={()=>edit(false)}>Cancel</button>
  </form>}
 </section>
}

function ExpandList({items,limit,render}){
 const [all,show]=useState(false)
 return <>{items.slice(0,all?items.length:limit).map(render)}
  {items.length>limit&&<button className="link expand-results" aria-expanded={all} onClick={()=>show(!all)}>{all?'Show fewer':'Show all '+items.length}</button>}
 </>
}

export default function StudentProgress({db,me,act,busy,startTest,go,catalog,access,openQuestion}){
 const [data,loading]=useData('progress',{},db)
 if(!data)return loading
 const {topics,week,goal,tasks,recent,done}=data
 const title=id=>db.lessons.find(t=>t.id===id)?.title||id
 const n=sum(topics,'tried'),right=sum(topics,'right_count')
 const weak=topics.filter(t=>t.right_count<t.tried).sort((a,b)=>a.right_count/a.tried-b.right_count/b.tried)[0]
 const task=tasks.find(t=>!t.completed)
 const next=task?.topic||weak?.topic
 const metrics=[
  [ClipboardCheck,'Answered',format(n),format(sum(topics,'unique_count'))+' distinct questions'],
  [Target,'Accuracy',percent(right,n),format(right)+' correct'],
  [BookOpen,'Topics',topics.length+' / '+catalog.topics,'Started'],
  [GraduationCap,'Lessons',Object.keys(done).length,'Completed']
 ]
 return <div className="learning">
  <div className="learning-title">
   <h1>My progress</h1>
   <button className="link" onClick={()=>go('Topics')}>Topic library<ArrowRight size={17}/></button>
  </div>
  <div className="study-pair">
   <WeeklyGoal {...{week,goal,act,busy}}/>
   <section className="card next-lesson">
    <span className="eyebrow">{task?'Next assignment':weak?'Worth revisiting':'Next step'}</span>
    <h2>{next?title(next):n?'Explore another topic':'Choose your first topic'}</h2>
    <p>{task?task.note+' · Due '+task.due:weak?weak.right_count+' correct out of '+weak.tried+' answers. Try another question to build confidence.':'Choose a subtopic and see the full working after each answer.'}</p>
    <button onClick={()=>next?startTest(next):go('Topics')}>{task?'Start assignment':weak?'Practise again':'Browse topics'}<ArrowRight size={17}/></button>
   </section>
  </div>
  <section className="card learning-stats" aria-label="All-time results">
   {metrics.map(([Icon,name,value,detail])=><div key={name}><span><Icon size={17}/>{name}</span><strong>{value}</strong><small>{detail}</small></div>)}
  </section>
  {tasks.length>0&&<section className="card">
   <h2>Practice assignments</h2>
   <p>Answer five different questions in the assigned topic after it is set.</p>
   <ExpandList items={tasks} limit={4} render={t=>
    <div className="study-line" key={t.id}><TopicArt id={t.topic}/><div><b>{title(t.topic)}</b>
     <small>{t.note} · {isDue(t)?'Overdue since':'Due'} {t.due}</small></div>
     {t.completed?<span className="result-ok"><Check size={16}/>Done</span>:<button className="plain" onClick={()=>startTest(t.topic)}>Start</button>}
    </div>}/>
  </section>}
  <div className="study-pair results">
   <section className="card">
    <div className="row"><h2>Topic results</h2>
     {n>0&&<DownloadCSV name="progress" rows={[['Topic','Answered','Correct','Distinct','Last practice'],...topics.map(t=>[title(t.topic),t.tried,t.right_count,t.unique_count,time(t.last_at)])]}/>}
    </div>
    {topics.length?<ExpandList items={topics} limit={5} render={t=>
     <button className="study-line" key={t.topic} onClick={()=>startTest(t.topic)}>
      <TopicArt id={t.topic}/><div><b>{title(t.topic)}</b><small>{t.right_count} of {t.tried} correct · {t.unique_count} distinct</small>
       <progress aria-label={title(t.topic)+' accuracy'} value={t.right_count} max={t.tried}/></div>
      <strong>{percent(t.right_count,t.tried)}</strong><ChevronRight size={17}/>
     </button>}/>:<div className="results-empty"><BookOpen/>Your first practice answer will appear here.</div>}
   </section>
   <section className="card">
    <div className="row"><h2>Recent answers</h2><History size={20}/></div>
    {recent.length?<ExpandList items={recent} limit={5} render={(t,i)=>{
     const series=t.series===30?0:t.series
     const route=routeFor('#'+t.topic+'/test/'+series+'/'+(t.slot+1))
     const canOpen=t.series>=30&&route&&(!series||(series>=31&&access.practice))
     const Tag=canOpen?'button':'div'
     return <Tag className="study-line" key={i} onClick={canOpen?()=>openQuestion(route):undefined}>
      <div><b>{title(t.topic)}</b><small>{t.series<30?'Earlier edition':titleFor(t.series,t.topic)} · Q{t.slot+1}</small><small>{time(t.taken)}</small></div>
      {t.correct?<span className="result-ok"><CircleCheck size={15}/>Correct</span>:<span className="result-retry"><RotateCcw size={14}/>Review</span>}
      {canOpen&&<ChevronRight size={16}/>}
     </Tag>
    }}/>:<div className="results-empty"><History/>You can revisit questions here after practice.</div>}
   </section>
  </div>
  <button className="card study-line diagnostic-link" onClick={()=>go('Health Check')}>
   <ClipboardCheck size={23}/><div><b>Diagnostic check</b>
    <small>{me.health?'Last score · '+me.health.scores.reduce((a,b)=>a+Number(b),0)+' of 6':'Try six questions to find your starting point.'}</small></div><ChevronRight size={19}/>
  </button>
 </div>
}
