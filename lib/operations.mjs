export const permissions={
 roster:'Create student accounts and edit names and classes',
 study:'View school-wide progress, student timelines and set practice tasks',
 report:'View school-wide aggregate analytics',
 enrol:'Manage enquiries and grant or revoke access',
 finance:'Record and reverse receipts and costs',
 offers:'Set product prices and availability',
 edit:'Edit lesson drafts and withdraw for editing',
 publish:'Publish and withdraw lessons',
 schedule:'Schedule course sessions',
 audit:'Read and export account activity'
}
export function pages(me){
 if(!me||me.rotate)return []
 const p=me.permissions||[],can=name=>p.includes(name)
 const teacher=me.kind==='teacher',linked=teacher||['parent','school'].includes(me.kind)
 return [can('report')&&'Analytics',can('roster')&&'People',can('roles')&&'Roles',
 (linked||can('study'))&&'Learners',(teacher||can('study'))&&'Assignments',
 can('enrol')&&'Enquiries',can('enrol')&&'Enrolments',can('finance')&&'Finance',
 can('offers')&&'Offers',teacher&&'Marking',teacher&&'Lesson library',
 (can('edit')||can('publish'))&&'Content',(can('schedule')||teacher)&&'Clinics',can('audit')&&'Activity'].filter(Boolean)
}
export const day=x=>new Date(new Date(x).getTime()+10800000).toISOString().slice(0,10)
export const percent=(n,d)=>d?Math.round(100*n/d)+'%':'—'
export const sum=(list,k)=>list.reduce((n,x)=>n+Number(x[k]),0)
export function csv(rows){
 return rows.map(row=>row.map(v=>{
  let value=String(v??'')
  if(/^\s*[=+\-@]|^[\t\r\n]/.test(value))value="'"+value
  return '"'+value.replaceAll('"','""')+'"'
 }).join(',')).join('\r\n')
}
export const statusOf=o=>o.status==='complimentary'?(Date.parse(o.until_at)<=Date.now()?'expired':'active'):o.status
export const isDue=t=>!t.completed&&t.due<day(Date.now())
export function ledger(db,days){
 const start=day(Date.now()-(days-1)*86400000)
 const receipts=db.receipts.filter(r=>!r.reversed&&day(r.recorded)>=start)
 const costs=db.costs.filter(r=>!r.voided&&day(r.recorded)>=start)
 return {receipts,costs,income:sum(receipts,'amount'),spent:sum(costs,'amount')}
}
export function bins(rows,days){
 const width=days<=30?1:days===90?7:30
 const out=[]
 for(let d=days-1;d>=0;d-=width){
  const start=day(Date.now()-86400000*d),end=day(Date.now()-86400000*Math.max(0,d-width+1))
  const list=rows.filter(r=>r.day>=start&&r.day<=end)
  out.push({start,end,attempts:sum(list,'attempts'),hits:sum(list,'hits')})
 }
 return out
}

export function accountStatus(person,now=Date.now()){
 if(!person.enabled)return 'Suspended'
 if(Date.parse(person.locked)>now)return 'Locked'
 if(!person.last_seen)return 'Awaiting sign-in'
 if(person.rotate)return 'Password change due'
 return 'Active'
}
export function accessSummary(person,now=Date.now()){
 const plans=[]
 if(Date.parse(person.member)>now)plans.push('School to '+day(person.member))
 else if(Date.parse(person.practice_until)>now)plans.push('Practice to '+day(person.practice_until))
 if(Date.parse(person.course)>now)plans.push('Course to '+day(person.course))
 return plans.join(' · ')||'Free practice'
}
