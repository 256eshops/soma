import {routeFor} from './access.mjs'

export const RESUME_KEY='soma.resume.v1'
export const RESUME_PAGES=['Topics','Scenario course','Mark My Work','Health Check','Sign in']
export function safeResumeHash(hash){
 return typeof hash==='string'&&!!routeFor(hash)&&!hash.endsWith('/login')?hash:''
}
export function rememberPage(hash='',page='Topics',sourceHash=hash){
 if(typeof window==='undefined')return
 const value=JSON.stringify({hash:safeResumeHash(hash),sourceHash:safeResumeHash(sourceHash),page:RESUME_PAGES.includes(page)?page:'Topics',at:Date.now()})
 for(const name of ['sessionStorage','localStorage']){
  try{window[name].setItem(RESUME_KEY,value)}catch{/* Storage may be disabled. */}
 }
}

export function resumeQuestion(hash,record,now=Date.now()){
 const source=safeResumeHash(hash)
 if(!record||!Number.isFinite(record.at)||record.at>now||now-record.at>=7*86400000)return source
 const saved=safeResumeHash(record.hash)
 if(!source||source!==safeResumeHash(record.sourceHash))return source
 const from=routeFor(source),to=routeFor(saved)
 if(from?.action==='test'&&to?.action==='test'&&from.id===to.id)return saved
 return source
}
export function readRememberedPage(){
 if(typeof window==='undefined')return null
 for(const name of ['sessionStorage','localStorage']){
  try{const value=JSON.parse(window[name].getItem(RESUME_KEY));if(value&&Number.isFinite(value.at))return value}catch{}
 }
 return null
}
