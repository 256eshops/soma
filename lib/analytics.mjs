import {routeFor} from './access.mjs'
// Keep query strings, fragments, and private route details out of analytics.
export function sanitizeAnalyticsEvent(event){
 try{
  const url=new URL(event.url)
  if(!['https:','http:'].includes(url.protocol))return null
  url.username='';url.password='';url.search='';url.hash=''
  if(!['/','/share/question'].includes(url.pathname))return null
  return {...event,url:url.href}
 }catch{return null}
}
export function learningEvent(topic,series,slot){
 if(typeof topic!=='string'||!/^T(?:0[1-9]|1[0-9]|2[0-7])$/.test(topic))return null
 if(!Number.isInteger(series)||series<0)return null
 if(!Number.isInteger(slot)||slot<0||!routeFor('#'+topic+'/test/'+series+'/'+(slot+1)))return null
 return {topic,series,question:slot+1}
}

// Report screen names only. Never copy navigation arguments, searches or hashes.
const screens=new Set(['Topics','Practice pass','Maths school','Mark My Work','Scenario course',
 'My work','Overview','Account','Enrolments','People','Roles','Analytics','Assignments','Learners',
 'Enquiries','Finance','Activity','Offers','Clinics','Content','Lesson library','Marking'])
export function pageEvent(page,flow={}){
 if(!screens.has(page)||flow.login)return null
 if(page!=='Topics')return {event:'page',page}
 const name=({menu:'Topic menu',test:'Practice',learn:'Maths school',practice:'Practice pass',mark:'Mark My Work'})[flow.action]
 return {event:'page',page:name||page,...(name&&/^T(0[1-9]|1\d|2[0-7])$/.test(flow.id)?{topic:flow.id}:{})}
}
export function questionEvent(event,topic,series,slot){
 if(!['question','solution'].includes(event)||!learningEvent(topic,series,slot)||series>0&&series<31)return null
 return {event,topic,series:series||30,slot}
}
