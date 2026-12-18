import {useState} from 'react'
import {Panel,DownloadCSV,Empty,List,Badge,useData} from './OpUI'
import {titleFor} from '../lib/counts.mjs'
import {percent} from '../lib/operations.mjs'

const pageLabel=(page,student)=>student&&page==='Overview'?'My progress':page
const stamp=value=>new Date(value).toLocaleString('en-GB',{timeZone:'Africa/Kampala',dateStyle:'medium',timeStyle:'medium'})
const itemLabel=t=>(t.series<30?'Earlier edition':titleFor(t.series,t.topic)+' · '+t.question_id)+' · #'+(t.slot+1)
const actions={login:'Signed in',logout:'Signed out',page:'Visited',question:'Opened question',solution:'Opened solution',answer:'Answered'}

export function ActivityHistory({db,person,student=true}){
 const [open,set]=useState(false)
 return <details className="usage-history" onToggle={e=>set(e.currentTarget.open)}>
  <summary>Activity timeline</summary>
  {open&&<History key={person} {...{db,person,student}}/>}
 </details>
}
function History({db,person,student}){
 const [data,loading]=useData('history',{person},db)
 if(!data)return loading
 const names=new Map(db.lessons.map(t=>[t.id,t.title]))
 return <>
  <p>Latest 100 events in the past 90 days · Kampala time, newest first</p>
  <List rows={data.rows} empty="No recent activity recorded." render={(t,i)=>
   <div className="op-line" key={i}>
    <div><b>{actions[t.kind]} {t.kind==='page'&&pageLabel(t.page,student)}</b>
     {t.topic&&<small>{names.get(t.topic)||t.topic}{t.slot!=null&&' · '+itemLabel(t)}</small>}
     <small>{stamp(t.happened)}</small>
    </div>
    {t.kind==='answer'&&<Badge tone={t.correct?'green':'amber'}>{t.correct?'Correct':'Incorrect'}</Badge>}
   </div>}/>
 </>
}

export default function Usage({db,days}){
 const [topic,choose]=useState('T01')
 const [data,loading]=useData('usage_report',{days,id:topic},db)
 const lessons=db.lessons.filter(x=>/^T\d{2}$/.test(x.id))
 const name=lessons.find(x=>x.id===topic)?.title||topic
 const period=Math.min(90,days)
 return <section className="usage">
  <h2>How people use Soma</h2>
  <p>Last {period} days · Signed-in accounts only. Views start when tracking is enabled and may be missed offline. Answer totals include saved attempts, even when a view was missed.</p>
  {!data?loading:<>
   <div className="op-grid">
    <Panel title="New student accounts">
     <p>Students added in this period and how far they got.</p>
     {[['Created',data.accounts],['Signed in',data.signed_in],['Answered a question',data.started]].map(([text,n])=>
      <div key={text} className="op-line"><span>{text}</span><progress aria-label={text} max={data.accounts||1} value={n}/><b>{n}</b></div>)}
    </Panel>
    <Panel title="Student activity">
     {[['Students seen',data.visitors],['Question views',data.questions],['Solution opens',data.solutions]].map(([text,n])=>
      <div className="op-line" key={text}><span>{text}</span><b>{n.toLocaleString('en-UG')}</b></div>)}
     <p>Revisiting a question or reopening its solution adds another view.</p>
    </Panel>
   </div>
   <div className="op-grid">
    <Panel title="Page visits" tools={<DownloadCSV name="pages" rows={[['Page','Group','Visits','Accounts'],...data.pages.map(r=>[pageLabel(r.page,r.student),r.student?'Students':'Other accounts',r.visits,r.users])]}/>}>
     <List rows={data.pages} empty="No page visits recorded yet." render={r=><div className="op-line" key={r.page+r.student}>
      <div><b>{pageLabel(r.page,r.student)}</b><small>{r.student?'Students':'Other accounts'} · {r.users} unique</small></div><span>{r.visits} visits</span></div>}/>
    </Panel>
    <Panel title="Where students went next">
     <p>Consecutive page changes by the same student less than 30 minutes apart. Up to 15 most frequent paths.</p>
     <List rows={data.paths} empty="No page changes recorded yet." render={r=><div className="op-line" key={r.previous+r.page}><b>{pageLabel(r.previous,true)} → {pageLabel(r.page,true)}</b><Badge>{r.moves}</Badge></div>}/>
    </Panel>
   </div>
  </>}
  <Panel title="Question activity" tools={<select aria-label="Question activity topic" value={topic} onChange={e=>choose(e.target.value)}>{lessons.map(l=><option key={l.id} value={l.id}>{l.title}</option>)}</select>}>
   {data&&<QuestionTable key={topic} rows={data.breakdown} name={name}/>}
  </Panel>
  <Panel title={'Next question from '+name}>
   <p>Up to 15 most common moves to a different question within 30 minutes. Each row starts in the topic selected above.</p>
   {data&&<List rows={data.movements} empty="No question changes recorded yet." render={(r,i)=>{
    const to={topic:r.next_topic,series:r.next_series,slot:r.next_slot,question_id:r.next_id}
    const direction=topic!==to.topic?'Changed topic':r.series!==to.series?'Changed set':to.slot<r.slot?'Went back':to.slot===r.slot+1?'Next in order':'Skipped ahead'
    return <div className="op-line" key={i}>
     <div><b>{direction}</b><small>{itemLabel({...r,topic})} → {topic!==to.topic&&((lessons.find(l=>l.id===to.topic)?.title||to.topic)+' · ')}{itemLabel(to)}</small></div>
     <Badge>{r.moves} {r.moves===1?'move':'moves'}</Badge>
    </div>
   }}/>}
  </Panel>
 </section>
}

function QuestionTable({rows,name}){
 const [filter,set]=useState('')
 const visible=rows.filter(t=>!filter||(filter==='unanswered'?t.views&&!t.attempts:t.attempts&&t.hits/t.attempts<.6))
 const csv=[['Topic','Subtopic','Source ID','Position','Views','Viewers','Answers','Respondents','Correct','Solutions'],...visible.map(t=>[name,titleFor(t.series,t.topic),t.question_id,t.slot+1,t.views,t.viewers,t.attempts,t.learners,t.hits,t.solutions])]
 return <>
  <div className="op-tools"><select aria-label="Question activity filter" value={filter} onChange={e=>set(e.target.value)}>
   <option value="">All recorded activity</option><option value="unanswered">Viewed without any answers</option><option value="weak">Below 60% correct</option>
  </select><DownloadCSV name="question-activity" rows={csv}/></div>
  <p>Views and answers are shown by position. A free question can also appear in its full subtopic. Matching IDs identify the same question.</p>
  {!visible.length?<Empty>No matching question activity.</Empty>:<List rows={visible} render={t=><div key={t.series+'-'+t.slot} className="op-line">
   <div><b>{itemLabel(t)}</b><small>{t.views} views by {t.viewers} · {t.attempts} answers by {t.learners} · {t.solutions} solution opens</small></div>
   <Badge tone={!t.attempts?'neutral':t.hits/t.attempts<.6?'amber':'green'}>{t.attempts?percent(t.hits,t.attempts)+' correct':'No answers'}</Badge>
  </div>}/>}
 </>
}
