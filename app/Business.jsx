import {ask} from '../lib/confirm.mjs'
import {useState} from 'react'
import {Wallet,Receipt,BookOpenCheck,Landmark} from 'lucide-react'
import {Heading,Panel,Add,Badge,Find,Filter,DownloadCSV,fields,List,PersonSelect,time,Period,Stats} from './OpUI'
import {day,statusOf,ledger} from '../lib/operations.mjs'

function Plans({db,names,value,active}){
 return <label>Product<select required name="plan" defaultValue={value||''}><option value="">Choose a plan</option>{db.prices.filter(p=>!active||p.enabled).map(p=><option key={p.plan} value={p.plan}>{names[p.plan]} · UGX {p.amount.toLocaleString('en-UG')}</option>)}</select></label>
}
const stages=['New','Contacted','Interested','Enrolled','Closed']
function LeadForm({item,db,act,busy,names,close}){
 return <form onSubmit={async e=>{e.preventDefault();const v=fields(e)
 if(await act('lead',{...v,id:item?.id,person:v.person||null},'Enquiry saved'))close()}}>
 <div className="op-fields"><label>Name or enquiry reference<input name="label" required maxLength={48} defaultValue={item?.name}/></label><Plans {...{db,names}} value={item?.plan}/>
 <label>Status<select name="stage" defaultValue={item?.stage}>{stages.map(s=><option key={s}>{s}</option>)}</select></label>
 <label>Follow up on<input type="date" name="due" defaultValue={item?.follow_up||''}/></label></div>
 <PersonSelect optional students={db.people.filter(p=>p.kind==='student')} value={item?.person}/>
 <label>Follow-up notes<textarea maxLength={240} name="note" defaultValue={item?.note} placeholder="Agreed next step. Leave out private messages and payment details."/></label>
 <button disabled={busy}>Save enquiry</button></form>
}
export function Enquiries(ctx){
 const {db,names,intent}=ctx,[add,toggle]=useState(false),[stage,set]=useState(intent||''),[q,search]=useState(''),[edit,pick]=useState('')
 const due=x=>x.follow_up&&x.follow_up<=day(Date.now())&&!['Closed','Enrolled'].includes(x.stage)
 const list=db.leads.filter(x=>(!stage||(stage==='Due'?due(x):x.stage===stage))&&(x.name+' '+(x.person||'')).toLowerCase().includes(q.toLowerCase()))
 return <><Heading title="Enquiries" sub="Log WhatsApp conversations manually and schedule follow-ups."><Add open={add} set={toggle} label="New enquiry"/></Heading>
 {add&&<Panel title="Record enquiry"><LeadForm {...ctx} close={()=>{toggle(false);set('');search('')}}/></Panel>}
 <Panel title={db.leads.filter(due).length+' follow-ups due'} tools={<DownloadCSV name="enquiries" rows={[['Name','Product','Stage','Follow up','Username'],...list.map(x=>[x.name,names[x.plan],x.stage,x.follow_up,x.person])]}/>}>
 <div className="op-tools"><Find value={q} set={search} placeholder="Find enquiry"/><Filter value={stage} set={set} name="All stages" values={['Due',...stages]}/></div>
 <List rows={list} empty="No matching enquiries." render={x=><div key={x.id}><button className="op-line" onClick={()=>pick(edit===x.id?'':x.id)}><div><b>{x.name}</b><small>{names[x.plan]} · {x.follow_up||'No follow-up date'}</small></div><Badge tone={due(x)?'amber':'neutral'}>{x.stage}</Badge><span>{edit===x.id?'Close':'Edit'}</span></button>{edit===x.id&&<LeadForm {...ctx} item={x} close={()=>pick('')}/>}</div>}/></Panel></>
}
export function Admissions(ctx){
 const {db,names,act,busy,cash,intent,me,go}=ctx
 const target=intent?.student||''
 const [add,toggle]=useState(!!target),[q,search]=useState(target),[status,set]=useState(typeof intent==='string'?intent:''),[product,plan]=useState('')
 const students=db.people.filter(p=>p.kind==='student'&&p.enabled)
 const studentNames=new Map(db.people.map(p=>[p.login,p.label+' ('+p.login+')']))
 const studentName=login=>studentNames.get(login)||login||'Unknown student'
 const rows=db.orders.filter(o=>(!status||(status==='expiring'?statusOf(o)==='active'&&Date.parse(o.until_at)<=Date.now()+604800000:statusOf(o)===status))&&(!product||names[o.plan]===product)&&studentName(o.person).toLowerCase().includes(q.toLowerCase())).sort((a,b)=>Number(b.status==='requested')-Number(a.status==='requested'))
 async function handle(action,o){
  const label={grant:'Approve access',decline:'Decline request',revoke:'Revoke access',direct:'Grant access'}[action]
  const grant=action==='direct'||action==='grant'
  const who=studentName(o.person)
  const detail=grant?(o.plan==='course'?'7 days':'30 days')+' from today · '+cash(o.amount)+'\nRecord any payment separately in Finance.':action==='revoke'?'Access to this plan will end immediately.':'The student can request access again.'
  if(!await ask(who+'\n'+names[o.plan]+'\n\n'+detail,label,label+'?'))return
  const message=grant?names[o.plan]+' activated for '+who+'. The student can refresh to start.':action==='revoke'?'Access revoked for '+who:'Request declined for '+who
  if(await act(action,action==='direct'?o:{id:o.id},message)){
   set('');plan('');search(o.person);toggle(false);window.scrollTo(0,0)
  }
 }
 function activate(e){
  e.preventDefault()
  const d=fields(e)
  const pending=db.orders.find(o=>o.status==='requested'&&o.person===d.person&&o.plan===d.plan)
  if(pending)return handle('grant',pending)
  return handle('direct',{...d,amount:db.prices.find(p=>p.plan===d.plan)?.amount})
 }
 return <><Heading title="Enrolments" sub="Approve requests and manage product access."><Add open={add} set={toggle} label="Activate plan"/></Heading>
 {add&&<Panel title="Direct activation">{!students.length?<p>Add or enable a student in People before granting access.</p>:<form onSubmit={activate}>
 <PersonSelect students={students} value={target}/><Plans db={db} names={names} active/>
 <p>School and practice access lasts 30 days. The scenario course lasts 7 days. A school plan includes practice.</p><button disabled={busy}>{busy?'Saving…':'Grant access'}</button></form>}</Panel>}
 <Panel title={'Enrolment history · '+db.orders.filter(o=>o.status==='requested').length+' pending'} tools={<DownloadCSV name="access" rows={[['Student','Product','Status','Requested','Expires','List price'],...rows.map(o=>[o.person,names[o.plan],statusOf(o),day(o.created),o.until_at?day(o.until_at):'',o.amount])]}/>}>
 <div className="op-tools"><Find value={q} set={search} placeholder="Search name or username"/><Filter name="All statuses" values={['requested','active','expiring','expired','declined','revoked','cancelled']} value={status} set={set}/><Filter name="All products" value={product} set={plan} values={db.prices.map(p=>names[p.plan])}/></div>
 <List rows={rows} empty="No matching requests or activations." render={o=><div key={o.id} className="op-line"><div><b>{studentName(o.person)} · {names[o.plan]}</b><small>{cash(o.amount)} · {day(o.created)} {o.until_at&&' · '+(statusOf(o)==='revoked'?'Revoked '+day(o.handled):'Ends '+day(o.until_at))}</small></div>
 <Badge tone={statusOf(o)==='active'?'green':o.status==='requested'?'amber':'neutral'}>{statusOf(o)}</Badge>
 {o.status==='requested'?<><button disabled={busy} onClick={()=>handle('grant',o)}>Approve</button><button className="plain" disabled={busy} onClick={()=>handle('decline',o)}>Decline</button></>:statusOf(o)==='active'&&<button disabled={busy} className="plain" onClick={()=>handle('revoke',o)}>Revoke</button>}</div>}/>
 <p>Access is separate from payment. {me.permissions.includes('finance')&&<button className="link" onClick={()=>go('Finance')}>Manage receipts</button>}</p></Panel></>
}
export function Finance({db,act,busy,names,cash}){
 const [days,set]=useState(30),[form,show]=useState(''),[q,search]=useState(''),[filter,choose]=useState(''),[reversal,select]=useState('')
 const {income,spent,receipts}=ledger(db,days)
 const orders=new Map(db.orders.map(o=>[o.id,o])),has=new Set(db.receipts.filter(r=>!r.reversed).map(r=>r.order_id))
 const eligible=db.orders.filter(o=>o.until_at&&!has.has(o.id)&&o.status!=='revoked')
 const rows=[...db.receipts.map(r=>({...r,kind:'Receipt',description:orders.get(r.order_id)?.person+' · '+names[orders.get(r.order_id)?.plan],ref:r.receipt})),...db.costs.map(c=>({...c,kind:'Expense',description:c.category,ref:c.note}))].filter(x=>day(x.recorded)>=day(Date.now()-(days-1)*86400000)&&(!filter||filter===x.kind)&&(x.ref+' '+x.description).toLowerCase().includes(q.toLowerCase())).sort((a,b)=>Date.parse(b.recorded)-Date.parse(a.recorded))
 async function save(e){
  e.preventDefault();const d=fields(e)
  if(form==='receipt')d.amount=orders.get(d.id).amount
  if(await ask('Record '+cash(d.amount)+' as a confirmed '+form+'?')&&await act(form,d,'Entry recorded')){show('');choose('');search('')}
 }
 return <><Heading title="Finance" sub="Manual records in Ugandan shillings"><Period days={days} set={set}/><DownloadCSV name="ledger" rows={[['Recorded (EAT)','Entry','Description','Reference','Channel','UGX','Recorded by','Reversed','Reason'],...rows.map(r=>[time(r.recorded),r.kind,r.description,r.ref,r.channel,r.amount,r.recorder,r.reversed||r.voided||'',r.reason])]}/></Heading>
 <Stats items={[['Receipts',cash(income),receipts.length+' confirmed',Receipt],['Expenses',cash(spent),'Recorded costs',Wallet],['Net cash',cash(income-spent),'Receipts less expenses',Landmark],['Unmatched',eligible.length,'All time · no receipt',BookOpenCheck]]}/>
 <Panel title="Record a transaction" tools={<><button onClick={()=>show(form==='receipt'?'':'receipt')}>{form==='receipt'?'Close':'Add receipt'}</button><button className="plain" onClick={()=>show(form==='expense'?'':'expense')}>{form==='expense'?'Close':'Add expense'}</button></>}>
 <p>Only enter money already received or spent. Unmatched activations may be complimentary. No payment or refund is sent from this page.</p>
 {form&&<form key={form} onSubmit={save}>{form==='receipt'?<><label>Activation<select required name="id" defaultValue=""><option value="">Select an activation</option>{eligible.map(o=><option key={o.id} value={o.id}>{o.person} · {names[o.plan]} · {day(o.created)} · {cash(o.amount)}</option>)}</select></label>
 <div className="op-fields"><label>Method<select name="channel">{['Mobile money','Cash','Bank','Other'].map(v=><option key={v}>{v}</option>)}</select></label><label>Unique receipt reference<input name="receipt" required minLength={3} maxLength={64}/></label></div></>:<>
 <div className="op-fields"><label>Category<select name="category">{['Content','Marketing','Hosting','Support','Other'].map(v=><option key={v}>{v}</option>)}</select></label><label>Amount (UGX)<input name="amount" type="number" min="1" max="1000000000" required/></label></div>
 <label>Description<input name="note" required minLength={3} maxLength={150}/></label></>}
 <button disabled={busy||(form==='receipt'&&!eligible.length)}>Record {form}</button></form>}</Panel>
 <Panel title="Transaction history"><div className="op-tools"><Find value={q} set={search} placeholder="Student, reference or category"/><Filter name="All entries" value={filter} set={choose} values={['Receipt','Expense']}/></div>
 <List rows={rows} empty="No transactions in this period." render={x=><div key={x.id}><div className="op-line"><div><b>{x.description}</b><small>{time(x.recorded)} · {x.ref} · {x.channel||'Expense'} · {x.recorder}</small></div>
 <b>{x.kind==='Receipt'?'+':'−'} {cash(x.amount)}</b>{x.reversed||x.voided?<Badge tone="amber">Reversed · {x.reason}</Badge>:<button className="plain" onClick={()=>select(reversal===x.id?'':x.id)}>Reverse entry</button>}</div>
 {reversal===x.id&&<form onSubmit={async e=>{e.preventDefault();const d=fields(e);if(await ask('Reverse this ledger entry only? Access will stay unchanged.')&&await act(x.kind==='Receipt'?'reverse':'void',{id:x.id,...d},'Entry reversed'))select('')}}><label>Reason<input name="note" required minLength={4} maxLength={150}/></label><button className="op-danger" disabled={busy}>Confirm reversal</button></form>}</div>}/>
 <p>Totals exclude reversed entries. Ledger filters affect the list and its export only.</p></Panel></>
}
