import {ask} from '../lib/confirm.mjs'
import {accessFor,pendingPlan} from '../lib/access.mjs'
import {programme} from '../lib/foundations.mjs'

export default function Enrolments({db,me,names,prices,cash,act,busy,date}){
 const access=accessFor(me)
 const pending=pendingPlan(db)
 const plans=prices.filter(o=>{
  if(!o.enabled)return false
  if(o.plan==='course')return !(Date.parse(me.course)>Date.now())&&!db.orders.some(r=>r.plan==='course'&&r.status==='requested')
  return !pending&&((o.plan==='practice'&&!access.practice)||(o.plan==='essential'&&!access.school))
 })
 return <section className="narrow">
  <h2>Enrolments</h2>
  <p>Choose a product and send your enquiry on WhatsApp. Once Soma Maths confirms your details, you can request activation here.</p>
  {plans.length>0&&<details className="card">
   <summary>Already spoken to Soma Maths?</summary>
   <form onSubmit={e=>{
    e.preventDefault()
    const offer=plans.find(o=>o.plan===e.currentTarget.elements.plan.value)
    if(offer)act('request',{plan:offer.plan,amount:offer.amount},'Activation requested')
   }}>
    <label>Confirm your plan<select name="plan" required defaultValue="">
     <option value="" disabled>Choose your agreed plan</option>
     {plans.map(o=><option key={o.plan} value={o.plan}>{o.plan==='essential'?programme:names[o.plan]} · {cash(o.amount)}</option>)}
    </select></label>
    <button disabled={busy}>Request activation</button>
   </form>
  </details>}
  {db.orders.map(o=><div key={o.id} className="card row">
   <div><b>{names[o.plan]}</b><p>{date(o.created)} · {o.status==='complimentary'?(Date.parse(o.until_at)>Date.now()?'Access until '+date(o.until_at):'Expired'):o.status==='requested'?'Awaiting approval':o.status}</p></div>
   {o.status==='requested'&&<button disabled={busy} className="plain" onClick={async()=>{if(o.plan!=='mark'||await ask('Cancel and remove this submission?'))act('cancel',{id:o.id})}}>Cancel request</button>}
  </div>)}
 </section>
}
