import {ask} from '../lib/confirm.mjs'
import {studentCode,issueStudent,invitation} from '../lib/invitation.mjs'
import {useState,useEffect,useRef} from 'react'
import {Copy,Share2,ShieldCheck,UserPlus,Eye,EyeOff,KeyRound} from 'lucide-react'
import {ActivityHistory} from './Usage'
import {permissions,day,isDue,accountStatus,accessSummary} from '../lib/operations.mjs'
import {Heading,Panel,Add,Badge,Find,Filter,DownloadCSV,fields,List,PersonSelect,time,useData} from './OpUI'

function Temporary(){
 const [show,reveal]=useState(false),[password,write]=useState('')
 function generate(){
  const alphabet='abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  write([...crypto.getRandomValues(new Uint32Array(20))].map(x=>alphabet[x%alphabet.length]).join(''));reveal(true)
 }
 return <><label>Temporary password
 <input required autoComplete="new-password" type={show?'text':'password'} value={password} name="password" minLength={15} maxLength={70} onChange={e=>write(e.target.value)}/></label>
 <div className="op-tools"><button type="button" className="plain" onClick={generate}><KeyRound size={16}/>Generate</button><button className="link" type="button" onClick={()=>reveal(!show)}>{show?<EyeOff size={16}/>:<Eye size={16}/>}{show?'Hide':'Show'}</button></div>
 <p>Use at least 15 characters. Keep the password somewhere safe before saving. Share it privately with the account holder. They must change it on first sign-in.</p></>
}
const classes=people=>[...new Set(people.map(p=>p.cohort).filter(Boolean))].sort()
function Cohort({value}){
 return <label>Class or group (optional)<input name="cohort" list="groups" placeholder="e.g. S.5 East" maxLength={48} defaultValue={value}/></label>
}
function AccountInvite({issued,close,activate}){
 const [show,reveal]=useState(false),[note,set]=useState(''),[fallback,manual]=useState('')
 const student=issued.kind==='student'
 const credential=student?'passkey':'temporary password'
 const message=invitation(issued,window.location.origin)
 const field=useRef(null)
 useEffect(()=>{
  const expiry=setTimeout(close,300000)
  return ()=>clearTimeout(expiry)
 },[])
 useEffect(()=>{if(fallback){field.current?.focus();field.current?.select()}},[fallback])
 async function copy(value,label){
  manual('')
  try{await navigator.clipboard.writeText(value);set(label+' copied.')}
  catch{manual(value);set('Select the text below and choose Copy.')}
 }
 async function share(){
  try{await navigator.share({title:'Soma Maths sign-in',text:message})}
  catch(e){if(e.name!=='AbortError')set('Use Copy message and paste it in a private chat or email.')}
 }
 return <Panel title={student?'Student account ready':'Account ready'}>
 <p>Share these details privately with <strong>{issued.label}</strong>. They disappear when you leave this page or after five minutes.</p>
 <div className="issued">
 <div><span><small>Username</small><strong>{issued.login}</strong></span><button className="plain" onClick={()=>copy(issued.login,'Username')} aria-label="Copy username"><Copy size={17}/>Copy</button></div>
 <div><span><small>{student?'Student passkey':'Temporary password'}</small><strong>{show?issued.password:'••••••••'}</strong></span><button className="plain" onClick={()=>copy(issued.password,credential)} aria-label={'Copy '+credential}><Copy size={17}/>Copy</button></div>
 </div>
 <button className="link" onClick={()=>reveal(!show)}>{show?<EyeOff size={17}/>:<Eye size={17}/>}{show?'Hide ':'Show '}{credential}</button>
 <p>Copy the sign-in link, username and {credential} together. Paste the message into WhatsApp or email and check the recipient before sending.</p>
 <div className="op-tools"><button onClick={()=>copy(message,'Welcome message')}><Copy size={17}/>Copy message</button>
 {typeof navigator.share==='function'&&<button className="plain" onClick={share}><Share2 size={17}/>Share</button>}
 {student&&activate&&<button className="plain" onClick={activate}>Continue to enrolments</button>}
 <button className="plain" onClick={close}>Done</button></div>
 <div role="status">{note}</div>
 {fallback&&<textarea ref={field} aria-label="Copy manually" readOnly rows={6} value={fallback} onFocus={e=>e.target.select()}/>}
 </Panel>
}
function NewPerson({db,act,busy,close,ready}){
 const [kind,select]=useState('student')
 return <Panel title="New account"><form onSubmit={async e=>{e.preventDefault();let d=fields(e)
 if(d.kind==='student')Object.assign(d,issueStudent(db.people))
 else d.login=d.login.trim().toLowerCase()
 if(await act('create',d,'Account created for '+d.label)){
  close()
  ready({...d,login:d.login.toLowerCase()})
 }}}>
 <div className="op-fields"><label>Full name<input name="label" required maxLength={48}/></label>{kind!=='student'&&<label>Username<input name="login" required autoComplete="off" autoCapitalize="none" pattern="[A-Za-z0-9_.\-]{3,32}" title="3–32 letters, numbers, dots, hyphens or underscores"/></label>}
 <label>Role<select name="kind" value={kind} onChange={e=>select(e.target.value)}><option value="student">Student</option>{db.roles.filter(r=>!['admin','student'].includes(r.code)).map(r=><option value={r.code} key={r.code}>{r.label}</option>)}</select></label>{kind==='student'&&<Cohort/>}</div>
 {kind==='student'?<p>Soma will generate a username and eight-character passkey. No password change is needed. You can copy both after creating the account.</p>:<Temporary/>}<button disabled={busy}><UserPlus size={17}/>Create account</button></form></Panel>
}
function Profile({p,db,act,busy,owner,ready,go}){
 const [copied,notify]=useState(''),[resetKey,clearPassword]=useState(0)
 async function replaceCode(){
  if(!await ask('Issue a new passkey for '+p.label+' ('+p.login+')? The current one will stop working and all devices will sign out.'))return
  const password=studentCode()
  if(await act('reset',{person:p.login,password,student_code:true},'New passkey issued')){
   ready({login:p.login,label:p.label,password,kind:'student'})
   window.scrollTo(0,0)
  }
 }
 async function copyLogin(){
  try{await navigator.clipboard.writeText(p.login);notify('Username copied.')}
  catch{notify('Select and copy the username above.')}
 }
 const student=p.kind==='student'
 function save(action,msg,warning){return async e=>{
  e.preventDefault();const values=fields(e)
  if(warning&&!await ask(warning))return
  const ok=await act(action,{...values,person:p.login},msg)
  if(ok&&action==='reset'){clearPassword(k=>k+1);ready({kind:p.kind,label:p.label,login:p.login,password:values.password})}
 }}
 return <div className="op-detail">
 <p>Created {time(p.created)} · Last active {time(p.last_seen)}</p>
 {student&&<div className="op-tools">
  {db.me.permissions.includes('study')&&<button className="plain" onClick={()=>go('Learners',{student:p.login})}>View progress</button>}
  {db.me.permissions.includes('enrol')&&<><Badge>{accessSummary(p)}</Badge>
   <button className="plain" disabled={!p.enabled} onClick={()=>go('Enrolments',{student:p.login})}>Manage access</button></>}
 </div>}
 {(owner||(student&&db.me.permissions.includes('study')))&&<ActivityHistory db={db} person={p.login} student={student}/>}
 <form onSubmit={save('profile','Profile saved')}><div className="op-fields"><label>Display name<input required name="label" maxLength={48} defaultValue={p.label}/></label>{student&&<Cohort value={p.cohort}/>}</div><button disabled={busy}>Save profile</button></form>
 {owner&&student&&<details><summary>Link guardian, teacher or school</summary>
 <p>Confirm consent and identity first. These accounts will see this student’s results.</p>
 <form onSubmit={save('link','Learner links saved')}>{[['guardian','parent','Guardian'],['teacher','teacher','Teacher'],['campus','school','School lead']].map(([key,kind,label])=><label key={key}>{label}<select name={key} defaultValue={p[key]||''}><option value="">No link</option>{db.people.filter(x=>x.kind===kind&&(x.enabled||p[key]===x.login)).map(x=><option key={x.login} value={x.login}>{x.label} ({x.login}){!x.enabled?' · disabled':''}</option>)}</select></label>)}<button disabled={busy}>Save links</button></form></details>}
 {owner&&!student&&<details><summary>Change role</summary><form onSubmit={save('change_role','Role changed and sessions ended','Apply this role and end all current sessions?')}><label>Role<select required name="kind" defaultValue={p.kind}>{db.roles.filter(r=>!['admin','student'].includes(r.code)).map(r=><option key={r.code} value={r.code}>{r.label}</option>)}</select></label><button disabled={busy}>Change role</button></form></details>}
 {owner&&<>{student?<div><h3>Student sign-in</h3><p>Username · <strong>{p.login}</strong></p>
 <div className="op-tools"><button className="plain" onClick={copyLogin}><Copy size={16}/>Copy username</button>
 <button disabled={busy||!p.enabled} onClick={replaceCode}><KeyRound size={16}/>Issue new passkey</button></div>
 <div role="status">{copied}</div><p>Forgot the passkey? Verify the student first. A new passkey replaces the old one and keeps the same username and progress.</p></div>:<details key={resetKey}><summary>Reset password</summary><form onSubmit={save('reset','Temporary password set','Replace this password and sign out all devices?')}><Temporary/><button disabled={busy}>Reset and sign out</button></form></details>}
 <div className="op-tools">{Date.parse(p.locked)>Date.now()&&<button disabled={busy} onClick={()=>act('unlock',{person:p.login})}>Unlock</button>}
 <button className="plain" disabled={busy} onClick={async()=>await ask('End all sessions for '+p.login+'?')&&act('signout',{person:p.login},'Signed out on all devices')}>Sign out devices</button>
 <button className={p.enabled?'op-danger':''} disabled={busy} onClick={async()=>await ask((p.enabled?'Suspend ':'Restore ')+p.login+'?')&&act('toggle',{person:p.login,current:p.enabled},p.enabled?'Account suspended':'Account restored')}>{p.enabled?'Suspend account':'Restore access'}</button></div></>}
 </div>
}
export function Directory(ctx){
 const {db,me,intent}=ctx,owner=me.kind==='admin'
 const [issued,ready]=useState(null)
 const [add,toggle]=useState(intent==='add'),[q,search]=useState(''),[role,setRole]=useState(''),[group,setGroup]=useState(''),[state,filter]=useState(''),[selected,select]=useState('')
 const roleName=p=>db.roles.find(x=>x.code===p.kind)?.label||'Student'
 const status=accountStatus
 function showInvitation(details){
  ready({...details,issuedAt:Date.now()});select(details.login);window.scrollTo(0,0)
 }
 const pending=db.people.filter(p=>status(p)==='Awaiting sign-in').length
 const list=db.people.filter(p=>(!role||roleName(p)===role)&&(!group||p.cohort===group)&&(!state||status(p)===state)&&(p.label+' '+p.login).toLowerCase().includes(q.toLowerCase()))
 return <><Heading title="People" sub={db.people.length+(db.people.length===1?' other account':' other accounts')}><DownloadCSV name="directory" rows={[['Username','Name','Role','Class','Status','Created','Last active'],...list.map(p=>[p.login,p.label,roleName(p),p.cohort,status(p),time(p.created),time(p.last_seen)])]}/><Add open={add} set={v=>{ready(null);toggle(v)}} label={owner?'Add user':'Add student'}/></Heading>
 <datalist id="groups">{classes(db.people).map(c=><option key={c} value={c}/>)}</datalist>
 {issued&&<AccountInvite key={issued.login+issued.issuedAt} issued={issued} close={()=>ready(null)}
  activate={me.permissions.includes('enrol')?()=>ctx.go('Enrolments',{student:issued.login}):null}/>}
 {pending>0&&<button className="link" onClick={()=>{search('');setRole('');setGroup('');filter('Awaiting sign-in')}}>{pending} awaiting first sign-in</button>}
 {add&&<NewPerson ready={showInvitation} {...ctx} close={()=>{toggle(false);search('');setRole('');setGroup('');filter('')}}/>}
 <Panel><div className="op-tools"><Find value={q} set={search} placeholder="Find by name or username"/>{owner&&<Filter name="All roles" values={db.roles.filter(r=>r.code!=='admin').map(r=>r.label)} value={role} set={setRole}/>}<Filter name="All classes" value={group} set={setGroup} values={classes(db.people)}/><Filter name="All statuses" value={state} set={filter} values={owner?['Active','Awaiting sign-in','Password change due','Locked','Suspended']:['Active','Awaiting sign-in','Suspended']}/></div>
 {owner&&!q&&!role&&!group&&!state&&<div className="op-line"><div><b>{me.label} · You</b><small>{me.login}</small></div><Badge>Owner</Badge><ShieldCheck size={19}/></div>}
 <List rows={list} empty={db.people.length?'No matching accounts.':'Use Add user to issue your first student account.'} render={p=><div key={p.login}><button className="op-line" aria-expanded={selected===p.login} onClick={()=>select(selected===p.login?'':p.login)}><div><b>{p.label}</b><small>{p.login} · {roleName(p)} {p.cohort&&' · '+p.cohort}</small></div><Badge tone={status(p)==='Active'?'green':'amber'}>{status(p)}</Badge><span>{selected===p.login?'Close':'Manage'}</span></button>
 {selected===p.login&&<Profile {...ctx} ready={d=>{toggle(false);showInvitation(d)}} key={JSON.stringify(p)} p={p} owner={owner}/>}</div>}/></Panel></>
}
const scope={student:'Own learning, assignments and access requests',teacher:'Linked students, assignments, submitted work and lessons',parent:'Progress for linked children only',school:'Progress for students linked to this school',admin:'All school tools, staff accounts, role administration and session controls'}
function RoleForm({item,act,busy,close}){
 const [missing,warn]=useState(false)
 return <form onSubmit={async e=>{e.preventDefault();let d=fields(e);const grants=new FormData(e.currentTarget).getAll('permission')
 warn(!grants.length);if(!grants.length){e.currentTarget.querySelector('input[type=checkbox]').focus();return}
 if(item&&!await ask('Update this role and sign out its users?'))return
 if(await act('role_save',{label:d.label,kind:item?.code||d.kind,permissions:grants,mode:item?'edit':'new'},'Role saved'))close()}}>
 <div className="op-fields"><label>Display name<input name="label" defaultValue={item?.label} required minLength={2} maxLength={48}/></label>{!item&&<label>Role code<input required name="kind" placeholder="e.g. school_support" pattern="[a-z][a-z0-9_]{2,30}" title="3–31 lowercase letters, numbers or underscores, starting with a letter"/></label>}</div>
 <p role={missing?"alert":undefined} className={missing?"notice":undefined}>Select at least one permission. Staff account management stays with the owner.</p>
 <div className="op-fields">{Object.entries(permissions).map(([key,text])=><label className="op-check" key={key}><input type="checkbox" name="permission" value={key} defaultChecked={item?.perms.includes(key)}/>{text}</label>)}</div>
 <div className="op-tools"><button disabled={busy}>Save role</button>{item&&<button disabled={busy} type="button" className="op-danger" onClick={async()=>await ask('Remove this unassigned role?')&&act('role_delete',{kind:item.code})}>Remove role</button>}</div></form>
}
export function Roles(ctx){
 const [add,toggle]=useState(false),{db}=ctx
 return <><Heading title="Roles & permissions" sub="One role per account. Access changes end affected sessions."><Add open={add} set={toggle} label="Add role"/></Heading>
 {add&&<Panel title="Custom staff role"><RoleForm {...ctx} close={()=>toggle(false)}/></Panel>}
 <Panel title="Access directory">{db.roles.map(item=><details key={JSON.stringify(item)}><summary>{item.label} · {item.code==='admin'?1:db.people.filter(p=>p.kind===item.code).length} assigned</summary>
 {item.builtin?<><Badge>Protected role</Badge>{scope[item.code]?<p>{scope[item.code]}</p>:<ul>{item.perms.map(k=><li key={k}>{permissions[k]}</li>)}</ul>}</>:<RoleForm {...ctx} item={item} close={()=>{}}/>}</details>)}</Panel></>
}
export function Assignments(ctx){
 const {act,db,busy,intent,me}=ctx,[add,toggle]=useState(false),[status,set]=useState(intent||''),[bulk,change]=useState(false)
 const students=db.people.filter(p=>p.kind==='student'&&p.enabled),groups=classes(students)
 const state=t=>t.completed?'Complete':isDue(t)?'Overdue':'Open'
 const rows=db.tasks.filter(t=>!status||state(t)===status)
 return <><Heading title="Assignments" sub="Five different answers on a topic complete the task."><Add open={add} set={toggle} label="Set practice"/></Heading>
 {add&&<Panel title="Assign a topic"><form onSubmit={async e=>{e.preventDefault();const d=fields(e);if(bulk&&!await ask('Assign to eligible students in '+d.cohort+'?'))return
 if(await act('assign',d,'Practice assigned')){toggle(false);set('')}}}>
 {groups.length>0&&<label className="op-check"><input type="checkbox" checked={bulk} onChange={e=>change(e.target.checked)}/>Assign a whole class</label>}
 {bulk?<label>Class<select name="cohort" required>{groups.map(g=><option key={g}>{g}</option>)}</select></label>:<PersonSelect students={students}/>}
 <div className="op-fields"><label>Topic<select required name="id">{db.lessons.filter(l=>l.live&&l.id.startsWith('T')).map(l=><option key={l.id} value={l.id}>{l.title}</option>)}</select></label>
 <label>Due date<input name="due" type="date" required min={day(Date.now())} defaultValue={day(Date.now()+604800000)}/></label></div>
 <label>Instructions<textarea name="note" required minLength={3} maxLength={300} defaultValue="Attempt five questions and review the steps for each mistake."/></label><button disabled={busy}>Assign practice</button></form></Panel>}
 <Panel title="Practice tasks" tools={<Filter name="All statuses" values={['Open','Overdue','Complete']} value={status} set={set}/>}>
 <List rows={rows} empty="No matching tasks. Completed tasks stay here for 30 days." render={t=><div className="op-line" key={t.id}><div><b>{t.person} · {db.lessons.find(l=>l.id===t.topic)?.title}</b><small>{t.note} · Due {t.due}</small></div><Badge>{state(t)}</Badge>{!t.completed&&(me.kind!=='teacher'||t.issuer===me.login)&&<button disabled={busy} className="plain" onClick={async()=>await ask('Withdraw this practice task?')&&act('withdraw',{id:t.id})}>Withdraw</button>}</div>}/></Panel></>
}
export function Audit({db}){
 const [q,set]=useState(''),[query,search]=useState(''),[history,move]=useState([])
 const [data,loading]=useData('audit_log',{before:history.at(-1),search:query},db)
 return <><Heading title="Activity log" sub="Account, role and business changes · Kampala time"/>
 <Panel title="Audit events" tools={data&&<DownloadCSV name="activity" rows={[['Time (EAT)','Actor','Action','Subject','Details'],...data.rows.map(x=>[time(x.at_time),x.actor,x.action,x.subject,JSON.stringify(x.details||{})])]}/>}>
 <form className="op-tools" onSubmit={e=>{e.preventDefault();move([]);search(q.trim())}}><Find value={q} set={set} placeholder="Actor, action or subject"/><button>Search</button></form>
 {!data?loading:<>{data.rows.map(x=><div className="op-line" key={x.event_id}><div><b>{x.actor} · {x.action.replaceAll('_',' ')}</b><small>{x.subject} {Object.entries(x.details||{}).map(([k,v])=>' · '+k+' '+v).join('')}</small></div><small>{time(x.at_time)}</small></div>)}
 {!data.rows.length&&<p>No matching events.</p>}<div className="op-tools">{!!history.length&&<button className="plain" onClick={()=>move(history.slice(0,-1))}>Newer events</button>}{data.rows.length===100&&<button className="plain" onClick={()=>move([...history,data.rows.at(-1).event_id])}>Older events</button>}</div></>}</Panel></>
}
