import {useState} from 'react'
import {BookOpenCheck,Users,UserPlus,ClipboardCheck,Clock,ChartNoAxesCombined,Wallet,GraduationCap,Target,CalendarDays,CheckCircle2,UserRoundPlus,ContactRound,ShieldCheck} from 'lucide-react'
import {day,percent,sum,bins,pages,isDue} from '../lib/operations.mjs'
import {Heading,Empty,DownloadCSV,Stats,Panel,Period,List,Badge,useData,time,Find,Filter} from './OpUI'
import {titleFor} from '../lib/counts.mjs'

const num=n=>n.toLocaleString('en-UG')
function PracticeChart({daily,days}){
 const data=bins(daily,days)
 const max=Math.max(1,...data.map(d=>d.attempts)),[selected,set]=useState(null)
 const value=data[selected]||data.at(-1)
 const label=d=>new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'Africa/Kampala'})
 return <div className="op-plot">
  <div className="row"><span>Answers {days<=30?'per day':days===90?'per 7 days':'per 30 days'}</span><span className="op-legend">Correct</span></div>
  <div className="op-bars">{data.map((d,i)=><button key={d.start} aria-label={d.start+' to '+d.end+', '+d.hits+' correct of '+d.attempts} aria-pressed={i===selected} onFocus={()=>set(i)} onMouseEnter={()=>set(i)} onClick={()=>set(i)}>
  <i style={{height:(100*d.attempts/max)+'%'}}><b style={{height:d.attempts?100*d.hits/d.attempts+'%':'0%'}}/></i></button>)}
  {!daily.length&&<span>Waiting for the first saved answer</span>}</div>
  <div className="row"><small>{label(data[0].start)}</small><small>{label(data.at(-1).end)}</small></div>
  <p aria-live="polite"><b>{label(value.start)}{value.end!==value.start?' – '+label(value.end):''}</b> · {value.hits} correct of {value.attempts} answers</p>
 </div>
}
const icons={People:UserRoundPlus,Roles:ShieldCheck,Assignments:ClipboardCheck,Enrolments:GraduationCap,Enquiries:ContactRound,Finance:Wallet,Content:BookOpenCheck,Learners:Users,Analytics:ChartNoAxesCombined,Activity:Clock}
function Actions({me,go}){
 const choices=pages(me).filter(x=>x!=='Analytics')
 return <div className="op-shortcuts">{choices.map(p=>{const Icon=icons[p]||BookOpenCheck;return <button key={p} className="plain" onClick={()=>go(p)}><Icon size={18}/>{p}</button>})}</div>
}
export function Dashboard(ctx){
 const {me,db,go}=ctx
 if(me.permissions.includes('report'))return <Report {...ctx}/>
 const can=pages(me)
 const pending=db.orders.filter(o=>o.status==='requested').length
 return <><Heading title={'Welcome, '+me.label} sub={me.role_label+' workspace'}/>
 <Panel title="Your workspace"><Actions {...ctx}/></Panel>
 {can.includes('Learners')?<Learners {...ctx} compact/>:
 <Panel title="Today">{can.includes('Enrolments')&&<button className="op-line" onClick={()=>go('Enrolments')}>Requests to review <Badge>{pending}</Badge></button>}
 {can.includes('Finance')&&<button className="op-line" onClick={()=>go('Finance')}>Receipts and expenses <Badge>View ledger</Badge></button>}
 {can.includes('Content')&&<button className="op-line" onClick={()=>go('Content')}>Unpublished lessons <Badge>{db.lessons.filter(l=>!l.live).length}</Badge></button>}
 <p>Signed in as {me.login}. Your menu shows the tools available to your role.</p></Panel>}</>
}
export function Report(ctx){
 const {db,go,page,me,names,cash}=ctx,overview=page==='Overview'
 const [days,set]=useState(30),[data,loading]=useData('report',{days},db)
 const [metric,sort]=useState('Volume')
 if(!data)return loading
 const {active,students,previous,daily,topics,plans}=data
 const title=id=>db.lessons.find(t=>t.id===id)?.title||id
 const n=sum(daily,'attempts'),hits=sum(daily,'hits'),can=pages(me)
 const rows=[...topics].sort((a,b)=>metric==='Volume'?b.attempts-a.attempts:a.hits/a.attempts-b.hits/b.attempts)
 const csv=[['Topic','Students','Answered','Correct','Accuracy'],...rows.map(t=>[title(t.topic),t.learners,t.attempts,t.hits,percent(t.hits,t.attempts)]),[],['Day (EAT)','Students','Answered','Correct'],...daily.map(t=>[t.day,t.learners,t.attempts,t.hits]),[],['Plan','Requested','Granted','Pending'],...plans.map(t=>[names[t.plan],t.requests,t.granted,t.pending])]
 const todo=[['Enrolments','Requests awaiting review',data.pending],['Enrolments','Access ending within 7 days',data.expiring],['Assignments','Overdue practice tasks',data.overdue],['Enquiries','Follow-ups due',db.leads.filter(l=>l.follow_up&&l.follow_up<=day(Date.now())&&!['Closed','Enrolled'].includes(l.stage)).length],['Content','Unpublished lessons',db.lessons.filter(l=>!l.live).length]].filter(([page])=>can.includes(page))
 return <><Heading title={overview?'School overview':'Learning analytics'} sub={overview?'Welcome, '+me.label+' · '+new Date().toLocaleDateString('en-GB',{timeZone:'Africa/Kampala',weekday:'long',day:'numeric',month:'long'}):'Signed-in practice · Kampala time'}>
 <Period days={days} set={set}/>{overview&&can.includes('People')?<button onClick={()=>go('People','add')}><UserPlus size={18}/>Add user</button>:<DownloadCSV name="analytics" rows={csv}/>}</Heading>
 <Stats items={[
 ['Students',num(students),data.new_students+' new accounts',Users,can.includes('People')?()=>go('People'):null],
 ['Practising',num(active),(active-previous>=0?'+':'')+(active-previous)+' vs previous '+days+' days',ChartNoAxesCombined],
 ['Active plans',num(data.subscribers),'Students with access today',GraduationCap],
 overview&&data.cash!==null?['Receipts',cash(data.cash),'Recorded, excluding reversals',Wallet,()=>go('Finance')]:['Accuracy',percent(hits,n),num(hits)+' of '+num(n)+' answers',Target]]}/>
 <div className="op-grid"><Panel title="Practice activity" tools={<Badge>{num(n)} answers</Badge>}><PracticeChart key={days} daily={daily} days={days}/></Panel>
 {overview&&todo.length?<Panel title="Needs attention">{todo.map(([p,t,v])=><button key={t} className="op-line" onClick={()=>go(p,t.startsWith('Access')?'expiring':t.startsWith('Requests')?'requested':t.startsWith('Overdue')?'Overdue':t.startsWith('Follow')?'Due':'')}>{t}<Badge tone={v?'amber':'neutral'}>{v}</Badge></button>)}</Panel>:
 <Panel title="Learning summary">{[['Answers submitted',n],['Accuracy',percent(hits,n)],['Published lessons',data.lesson_count],['Tasks completed',data.completed],['Open tasks today',data.open_tasks],['Overdue today',data.overdue]].map(([k,v])=><div key={k} className="op-line">{k}<b>{v}</b></div>)}</Panel>}</div>
 <Panel title="Topic performance" tools={<select aria-label="Sort topics" value={metric} onChange={e=>sort(e.target.value)}><option>Volume</option><option>Lowest accuracy</option></select>}>
 {!rows.length?<Empty>Topic results will appear when a student answers a question.</Empty>:rows.slice(0,overview?5:27).map(t=><div key={t.topic} className="op-line"><div><b>{title(t.topic)}</b><small>{t.learners} students · {t.attempts} answers</small></div><progress max={t.attempts} value={t.hits}/><b>{percent(t.hits,t.attempts)}</b></div>)}
 {overview&&<button className="link" onClick={()=>go('Analytics')}>View full analytics</button>}</Panel>
 <Panel title="Product activity"><div className="op-table"><table><thead><tr><th>Product</th><th>Requests</th><th>Granted</th><th>Pending</th><th>Grant rate</th></tr></thead><tbody>{plans.map(p=><tr key={p.plan}><td>{names[p.plan]}</td><td>{p.requests}</td><td>{p.granted}</td><td>{p.pending}</td><td>{percent(p.granted,p.requests)}</td></tr>)}</tbody></table></div>
 <p>Requests include direct activations created in this period. Grant rate includes access that later expired or was revoked. Income is tracked separately.</p></Panel>
 <p>Practice counts include repeat attempts. The previous period is the preceding {days} days. Student and active plan totals reflect current enabled accounts.</p></>
}
export function ProgressReport({db,person,act,busy,startTest,go}){
 const [data,loading]=useData('progress',{person},db)
 if(!data)return loading
 const topics=data.topics,title=id=>db.lessons.find(t=>t.id===id)?.title||id
 const n=sum(topics,'tried'),right=sum(topics,'right_count'),weak=topics.filter(t=>t.right_count<t.tried).sort((a,b)=>a.right_count/a.tried-b.right_count/b.tried)[0]
 const task=data.tasks.find(t=>!t.completed),next=task?.topic||weak?.topic
 return <>
 <Heading title={person?data.name:'My progress'} sub={person?'Practice record':'Your practice and lesson history'}/>
 <Stats items={[['Answered',num(n),num(sum(topics,'unique_count'))+' different questions',ClipboardCheck],['Accuracy',percent(right,n),right+' correct',Target],['Topics',topics.length+' / 27','Started',BookOpenCheck],['Lessons',Object.keys(data.done).length,'Completed',GraduationCap]]}/>
 <div className="op-grid"><Panel title="Weekly practice"><div className="op-line"><b>{data.week} of {data.goal} answers</b><Badge>{data.week>=data.goal?'Goal reached':(data.goal-data.week)+' to go'}</Badge></div><progress max={data.goal} value={Math.min(data.goal,data.week)}/><p>Resets every Monday in Kampala.</p>
 {!person&&<details><summary>Set my target</summary><form onSubmit={e=>{e.preventDefault();act('goal',{goal:e.currentTarget.elements.goal.value},'Weekly goal saved')}}><label>Questions per week<input name="goal" type="number" required min={1} max={700} defaultValue={data.goal}/></label><button disabled={busy}>Save target</button></form></details>}</Panel>
 <Panel title={task?'Next assignment':weak?'Try again':'Next step'}><h3>{next?title(next):n?'Keep practising':'Choose a topic'}</h3>
 <p>{task?task.note+' · Due '+task.due:weak?'Review this topic and try another set.':'Every signed-in answer counts towards the weekly goal.'}</p>
 {!person&&<button onClick={()=>next?startTest(next):go('Topics')}>{next?'Practise this topic':'Browse topics'}</button>}</Panel></div>
 {data.tasks.length>0&&<Panel title="Practice assignments"><p>Answer five different questions in the assigned topic after the task is set.</p>{data.tasks.map(t=><div className="op-line" key={t.id}><div><b>{title(t.topic)}</b><small>{t.note} · Due {t.due}</small></div><Badge tone={t.completed?'green':isDue(t)?'amber':''}>{t.completed?'Completed':isDue(t)?'Overdue':'Open'}</Badge>{!person&&!t.completed&&<button className="plain" onClick={()=>startTest(t.topic)}>Start</button>}</div>)}</Panel>}
 <Panel title="Topic results" tools={<DownloadCSV name="progress" rows={[['Topic','Answered','Correct','Distinct','Last practice'],...topics.map(t=>[title(t.topic),t.tried,t.right_count,t.unique_count,time(t.last_at)])]}/>}>
 {topics.length?topics.map(t=><div className="op-line" key={t.topic}><div><b>{title(t.topic)}</b><small>{t.unique_count} of 100 seen · {t.tried} answers</small></div><progress max={t.tried} value={t.right_count}/><b>{percent(t.right_count,t.tried)}</b>{!person&&<button className="plain" onClick={()=>startTest(t.topic)}>Practise</button>}</div>):<Empty>No answers saved yet.</Empty>}</Panel>
 <Panel title="Recent answers"><List rows={data.recent} render={(t,i)=><div className="op-line" key={i}><div><b>{title(t.topic)}</b><small>{titleFor(t.series,t.topic)} · Question {t.slot+1} · {time(t.taken)}</small></div><Badge tone={t.correct?'green':'amber'}>{t.correct?'Correct':'Review'}</Badge></div>}/></Panel></>
}
export function Learners(ctx){
 const {db,compact,go}=ctx,[query,set]=useState(''),[group,choose]=useState(''),[user,pick]=useState(''),[status,filter]=useState('')
 const students=db.people.filter(x=>x.kind==='student'),scores=new Map(db.scores.map(s=>[s.person,s]))
 const groups=[...new Set(students.map(x=>x.cohort).filter(Boolean))]
 const list=students.filter(p=>(!group||p.cohort===group)&&(p.label+' '+p.login).toLowerCase().includes(query.toLowerCase())).map(p=>({...p,score:scores.get(p.login)})).filter(p=>!status||(status==='No attempts'?!p.score:status==='Below 60%'?p.score&&p.score.hits/p.score.tried<.6:Date.parse(p.score?.last_at)<Date.now()-604800000))
 if(user&&students.some(p=>p.login===user))return <><button className="link" onClick={()=>pick('')}>Back to learners</button><ProgressReport {...ctx} person={user}/></>
 return <>{!compact&&<Heading title="Learners" sub="Progress by student and class"><DownloadCSV name="learners" rows={[['Student','Class','Questions','Correct','Lessons','Last practice'],...list.map(p=>[p.label,p.cohort,p.score?.tried||0,p.score?.hits||0,Object.keys(p.done||{}).length,time(p.score?.last_at)])]}/></Heading>}
 <Panel title={list.length+(list.length===1?' learner':' learners')}><div className="op-tools"><Find value={query} set={set} placeholder="Search learners"/><Filter name="All classes" values={groups} value={group} set={choose}/><Filter name="All results" values={['No attempts','Below 60%','Inactive 7 days']} value={status} set={filter}/></div>
 <List rows={list} empty="No matching learners. Only authorised student records appear here." render={p=><button className="op-line" key={p.login} onClick={()=>{pick(p.login);window.scrollTo(0,0)}}><div><b>{p.label}</b><small>{p.cohort||p.login} · {Object.keys(p.done||{}).length} lessons · {p.score?.this_week||0}/{p.goal} this week</small></div><Badge>{p.score?percent(p.score.hits,p.score.tried)+' correct':'No attempts'}</Badge><span>View</span></button>}/></Panel></>
}
