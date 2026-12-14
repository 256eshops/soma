import {track} from '@vercel/analytics'
import {learningEvent} from './analytics.mjs'

// Optional: custom events require a supported Vercel plan and count towards its quota.
export function trackQuestion(topic,series,slot){
 if(process.env.NEXT_PUBLIC_SOMA_ANALYTICS_EVENTS!=='true'||process.env.NODE_ENV!=='production')return
 const properties=learningEvent(topic,series,slot)
 if(!properties)return
 try{track('question_view',properties)}catch{/* Analytics must never interrupt a lesson. */}
}
