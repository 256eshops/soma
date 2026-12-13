import {ask} from '../lib/confirm.mjs'
export default function Clinics({db,role,act,busy,plan,allow}){
 const rows=db.clinics.filter(c=>!plan||c.plan===plan)
 return <><h3>Correction sessions</h3>
 {allow&&<form className="card" onSubmit={async e=>{e.preventDefault();const f=e.currentTarget,d=Object.fromEntries(new FormData(f));if(await act('clinic',{...d,scheduled:d.scheduled+':00+03:00'},'Session published'))f.reset()}}>
 <label>Session title<input name="title" required minLength={3} maxLength={100}/></label>
 <div className="grid"><label>Audience<select name="plan"><option value="course">Seven-day course</option></select></label><label>Kampala date and time<input name="scheduled" type="datetime-local" required/></label></div>
 <label>Joining instructions and written revision alternative<textarea name="notes" minLength={3} maxLength={2500} required rows="4"/></label><button disabled={busy}>Publish session</button></form>}
 {!rows.length&&<p>No sessions scheduled yet.</p>}
 {rows.map(c=><div className="card" key={c.id}><span className="eyebrow">{c.plan} · {new Date(c.scheduled).toLocaleString('en-GB',{timeZone:'Africa/Kampala',dateStyle:'medium',timeStyle:'short'})} EAT</span><h3>{c.title}</h3><p className="pre">{c.notes}</p>{allow&&<button className="plain" disabled={busy} onClick={async()=>await ask('Remove this session?')&&act('remove_clinic',{id:c.id})}>Remove session</button>}</div>)}</>
}
