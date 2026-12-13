import {ask} from '../lib/confirm.mjs'
import {Coach} from './Coach'
import {Maths} from './Maths'
import {useState} from 'react'
import {Images} from 'lucide-react'
import {api} from '../lib/api'
function Pages({images,edit}){
 const [zoom,setZoom]=useState(-1)
 return <div className="pages">{images.map((image,i)=><figure className={zoom===i?'expanded':''} key={i}>
 <button type="button" aria-label={zoom===i?'Reduce page':'Enlarge page '+(i+1)} onClick={()=>setZoom(zoom===i?-1:i)}><img src={'data:image/jpeg;base64,'+image} alt={'Written working, page '+(i+1)}/></button>
 <figcaption>Page {i+1} {edit&&<button type="button" className="link" onClick={()=>{edit(images.filter((_,j)=>i!==j));setZoom(-1)}}>Remove</button>}</figcaption>
 </figure>)}</div>
}
export function Attachments({w}){
 const [images,update]=useState(null),[error,setError]=useState(''),[loading,load]=useState(false)
 async function view(){
 if(images){update(null);return}
 load(true)
 try{setError('');update((await api('pages',{id:w.id})).images)}
 catch(e){setError(e.message)}finally{load(false)}
 }
 if(!w.page_count)return null
 return <div><button type="button" className="plain" disabled={loading} onClick={view}><Images size={17}/>{loading?'Opening…':images?'Hide pages':'View written work ('+w.page_count+')'}</button>
 {error&&<p role="alert">{error}</p>}{images&&<Pages images={images}/>}</div>
}
export function WorkHistory({w,db,go,date,act,busy}){
 const pending=w.request_id&&!w.reviewer
 return <section className="card">
 <div className="row"><span className="eyebrow">{w.request_id?'Mark My Work · ':''}{date(w.created)}</span><span className="pill">{w.marked?'Reviewed':'Archived'}</span></div>
 <h3>{w.title}</h3><p className="pre"><Maths>{w.task}</Maths></p>{w.answer&&<div className="numbers"><Maths>{w.answer}</Maths></div>}
 <Attachments key={w.id+w.page_count+!!w.clarification} w={w}/>
 {pending&&<p>This is a previous request. Human marking is unavailable. <button className="link" disabled={busy} onClick={async()=>await ask('Cancel and remove this unmarked submission?')&&act('cancel',{id:w.request_id},'Request cancelled')}>Cancel submission</button></p>}
 {w.clarification&&<div className="notice">{w.clarification}</div>}
 {w.feedback&&<><h4>Previous feedback</h4><p className="pre"><Maths>{w.feedback}</Maths></p></>}
 </section>
}
export function MarkOrder({o,db,act,busy}){
 const assigned=db.assignments?.[o.id]
 const teachers=db.people.filter(p=>p.kind==='teacher'&&p.enabled)
 if(!['requested','complimentary'].includes(o.status))return null
 return <form onSubmit={e=>{e.preventDefault();act(assigned?'reassign':'grant',{id:o.id,reviewer:e.currentTarget.reviewer.value},'Teacher assigned')}}>
 <label>Marking teacher<select name="reviewer" defaultValue={assigned||''} required><option disabled value="">Select a teacher</option>{teachers.map(t=><option value={t.login} key={t.login}>{t.label} (@{t.login})</option>)}</select></label>
 {!teachers.length&&<p>Create or enable a teacher under People first.</p>}
 <div className="row"><button disabled={busy||!teachers.length}>{assigned?'Reassign teacher':'Approve free review'}</button>
 <button type="button" className="plain" disabled={busy} onClick={async()=>await ask('Remove this unmarked submission and its photos?')&&act(assigned?'revoke':'decline',{id:o.id})}>{assigned?'Withdraw':'Decline'}</button></div></form>
}
export function Clarify({w,act,busy}){
 if(!w.request_id)return null
 return <details><summary>Request a clearer copy</summary><form onSubmit={e=>{e.preventDefault();act('clarify',{id:w.id,message:e.currentTarget.message.value},'Request sent to My work')}}>
 <label>What should the learner replace?<textarea name="message" required minLength={4} maxLength={500} placeholder="Please retake page 2 in better light."/></label><button disabled={busy}>Request replacement</button></form></details>
}
export default function MarkWork({topic,rows,guided,joinTopic,me}){
 const [id,select]=useState(topic?.id||rows[0]?.id)
 const current=topic||rows.find(r=>r.id===id)||rows[0]
 if(!current)return <p>No practice topics are available.</p>
 return <div className="narrow">
 <h2>Mark my work</h2>
 <p>Work on paper and enter one answer at a time. Soma Coach checks the numbers in these practice problems. It can’t read photos or mark your own exam paper.</p>
 {!topic&&<label>Choose a topic<select value={current.id} onChange={e=>select(e.target.value)}>{rows.map(r=><option key={r.id} value={r.id}>{r.title}</option>)}</select></label>}
 <Coach key={current.id} topic={current} guided={guided} join={!guided&&!(Date.parse(me?.member)>Date.now())?()=>joinTopic(current.id):undefined}/>
 </div>
}
