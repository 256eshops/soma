import {api} from './api'
import {getTicket} from './session.mjs'
import {track} from '@vercel/analytics'
import {learningEvent} from './analytics.mjs'

// Optional: custom events require a supported Vercel plan and count towards its quota.
export function trackQuestion(topic,series,slot){
 if(process.env.NEXT_PUBLIC_SOMA_ANALYTICS_EVENTS!=='true'||process.env.NODE_ENV!=='production')return
 const properties=learningEvent(topic,series,slot)
 if(!properties)return
 try{track('question_view',properties)}catch{/* Analytics must never interrupt a lesson. */}
}

// Signed-in activity goes to the school's own restricted reports.
// The same id makes a retry safe if the response was lost.
export function recordActivity(event,ticket){
 if(!event||!ticket||ticket!==getTicket()||!globalThis.crypto?.randomUUID)return
 const row={...event,event_id:crypto.randomUUID()}
 api('navigation',row,ticket).catch(error=>{
  if(error.name!=='TimeoutError'&&error.name!=='TypeError')return
  setTimeout(()=>{
   if(ticket===getTicket())api('navigation',row,ticket).catch(()=>{})
  },1500)
 })
}
