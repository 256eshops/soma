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
