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
