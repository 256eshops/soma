/* Network-only service worker. Do not cache student data or authentication. */
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))

// Self-contained so the offline document can use the same tested function.
// Only the legacy origin can redirect, always to the one approved destination.
function resumeTarget(href,record,destination){
 const old='https://somamath.vercel.app',primary='https://somamath.agents256.com'
 const current=new URL(href)
 if(![old,primary].includes(current.origin)||![old,primary].includes(destination))return null
 const safeHash=hash=>typeof hash==='string'&&/^#(?:T(?:0[1-9]|1[0-9]|2[0-7])\/(?:menu|learn|mark|practice|test(?:\/(?:(?:\d|1\d|2[01])\/[1-5]|3[1-6]\/[1-9]\d?))?)|practice|learn)$/.test(hash)?hash:''
 const safePages=['Scenario course','Mark My Work','Health Check','Sign in']
 const validRecord=record&&Number.isFinite(record.at)&&Date.now()-record.at>=0&&Date.now()-record.at<7*86400000
 const target=new URL('/',destination)
 if(current.pathname==='/share/question'){
  target.pathname=current.pathname
  for(const key of ['topic','series','slot','v','q','d'])if(current.searchParams.has(key))target.searchParams.set(key,current.searchParams.get(key))
  return target.href
 }
 if(current.pathname!=='/')return target.href
 let hash=safeHash(current.hash)
 if(validRecord&&(!current.hash||hash&&hash===safeHash(record.sourceHash)))hash=safeHash(record.hash)||hash
 target.hash=hash
 const explicitPage=current.searchParams.get('resume')
 const page=safePages.includes(explicitPage)?explicitPage:validRecord&&!current.hash?record.page:null
 if(!hash&&safePages.includes(page))target.searchParams.set('resume',page)
 return target.href
}

function recoveryTarget(href,record){
 if(new URL(href).origin!=='https://somamath.vercel.app')return null
 return resumeTarget(href,record,'https://somamath.agents256.com')
}

function offlineClient(){
 const legacy=location.origin==='https://somamath.vercel.app'
 const status=document.getElementById('recovery-status')
 const retry=document.getElementById('retry')
 let running=false,leaving=false
 function saved(){
  for(const name of ['sessionStorage','localStorage']){
   try{const value=JSON.parse(window[name].getItem('soma.resume.v1'));if(value&&Number.isFinite(value.at)&&Date.now()-value.at>=0&&Date.now()-value.at<7*86400000)return value}catch{}
  }
  return null
 }
 const record=saved()
 const target=recoveryTarget(location.href,record)
 const same=resumeTarget(location.href,record,location.origin)
 const previous=document.getElementById('previous-page')
 if(same){
  const url=new URL(same)
  const match=url.hash.match(/^#(T\d{2})\/(\w+)(?:\/(\d+)\/(\d+))?$/)
  const shared=url.pathname==='/share/question'
  const topic=shared?url.searchParams.get('topic'):match?.[1]
  const slot=shared?url.searchParams.get('slot'):match?.[4]
  const page=url.searchParams.get('resume')||match?.[2]
  const detail=topic?[topic,slot&&('Question '+slot),!slot&&page].filter(Boolean).join(' · '):page||'Topic library'
  previous.textContent='Previous page: '+detail
 }
 // Manual retry must not depend on the health probe or the blocked host.
 if(target)retry.href=target
 else if(same)retry.href=same
 retry.addEventListener('click',event=>{
  event.preventDefault()
  if(target){
   leaving=true
   try{sessionStorage.setItem('soma.failover.attempt:'+target,'1')}catch{}
   location.replace(target)
  }else retryCurrent()
 })
 // Changing only the hash on an offline document does not fetch the app.
 // Update the route and explicitly reload; do not leave the user on this page.
 function retryCurrent(){
  if(leaving)return
  leaving=true
  if(same&&same!==location.href){
   try{history.replaceState(history.state,'',same)}
   catch{location.replace(same);return}
  }
  location.reload()
 }
 if(!legacy||!target){
  status.textContent='Soma Maths cannot connect right now. Your previous question is remembered. Check your connection and try again.'
  window.addEventListener('online',retryCurrent,{once:true})
  return
 }
 const key='soma.failover.attempt:'+target
 async function tryAlternate(){
  if(running||leaving)return
  try{if(sessionStorage.getItem(key)){status.textContent='The alternate site was already tried in this tab. Tap Try again to open it manually.';return}}catch{}
  running=true
  status.textContent='Checking the alternative Soma Maths address…'
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6000)
  try{
   const res=await fetch('https://somamath.agents256.com/api/soma-health',{mode:'cors',credentials:'omit',cache:'no-store',redirect:'error',signal:controller.signal})
   if(!res.ok||(await res.text()).trim()!=='soma-ok-v1')throw Error('Unavailable')
   if(leaving)return
   try{sessionStorage.setItem(key,'1')}catch{}
   status.textContent='Connected. Opening your previous page on the new address…'
   location.replace(target)
  }catch{
   if(!leaving)status.textContent='Neither Soma Maths address could be reached. Tap Try again to open the new address directly. No further automatic redirects will be made.'
  }finally{clearTimeout(timer);running=false}
 }
 tryAlternate()
}

function offlineResponse(){
 const retryHref=self.location.origin==='https://somamath.vercel.app'?'https://somamath.agents256.com/':'/'
 const script='const resumeTarget='+resumeTarget.toString()+';const recoveryTarget='+recoveryTarget.toString()+';('+offlineClient.toString()+')()'
 return new Response('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#414ddc"><title>Soma Maths · Connection unavailable</title><style>body{font:17px/1.5 system-ui;color:#151f3c;background:#f6f8fc;padding:28px;max-width:560px;margin:0 auto}h1{line-height:1.2}p{color:#59667f}a.retry{display:inline-block;text-decoration:none;box-sizing:border-box;font:inherit;font-weight:650;background:#414ddc;color:white;border:0;border-radius:12px;padding:12px 18px;margin:5px 5px 5px 0;min-height:44px}</style></head><body><h1>Connection unavailable</h1><p id="previous-page"></p><p id="recovery-status" role="status">Checking your connection…</p><a class="retry" id="retry" href="'+retryHref+'">Try again</a><noscript><p>Reconnect to the internet and reload this page.</p></noscript><script>'+script+'</script></body></html>',
 {status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}})
}
async function navigateOnline(request){
 // A brief mobile handover or wake from sleep can interrupt a document fetch.
 // Retry transient failures once, but do not retry explicit access blocks.
 for(let attempt=0;attempt<2;attempt++){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),attempt===0?10000:15000)
  const abort=()=>controller.abort()
  request.signal?.addEventListener('abort',abort,{once:true})
  try{
   if(request.signal?.aborted)return offlineResponse()
   const response=await fetch(request,{signal:controller.signal})
   if([403,451].includes(response.status))return offlineResponse()
   if(![502,503,504].includes(response.status))return response
  }catch{
   if(request.signal?.aborted)return offlineResponse()
  }finally{
   clearTimeout(timer)
   request.signal?.removeEventListener('abort',abort)
  }
 }
 return offlineResponse()
}
self.addEventListener('fetch',event=>{
 const request=event.request
 if(request.method!=='GET'||request.mode!=='navigate'||new URL(request.url).origin!==self.location.origin)return
 event.respondWith(navigateOnline(request))
})
