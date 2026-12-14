'use client'
import InstallBanner from './InstallBanner'
import {getTicket,saveTicket,clearTicket,isSessionInvalid,SESSION_KEY} from '../lib/session.mjs'
import {rememberPage,RESUME_PAGES,resumeQuestion,readRememberedPage} from '../lib/resume.mjs'
import {pages} from '../lib/operations.mjs'
import {Directory,Roles,Assignments,Audit} from './Directory'
import {Dashboard,Report,Learners,ProgressReport} from './Reports'
import {Enquiries,Admissions,Finance} from './Business'
import {Heading} from './OpUI'
import {programme,promise} from '../lib/foundations.mjs'
import {PracticePass} from './PracticePass'
import {accessFor,planNames,routeFor} from '../lib/access.mjs'
import {cash} from '../lib/whatsapp.mjs'
import {counts} from '../lib/counts.mjs'
import {ArrowLeft,ArrowUpRight,PanelLeftClose,PanelLeftOpen,ChevronRight} from 'lucide-react'
import {useState,useEffect,useRef} from 'react'
import {FilePenLine,ChartNoAxesCombined,House,BookOpen,ClipboardCheck,GraduationCap,NotebookPen,Users,Settings,Menu,X,LogOut,UserRound,Clock3,Check,Layers3,Wallet,ShieldCheck,Library,Activity,CalendarDays,Play,Shapes,BookOpenCheck,RefreshCw,ChartPie,BriefcaseBusiness,LockKeyhole} from 'lucide-react'
import {api} from '../lib/api'
import titles from '../lib/list.json'
import {skills} from '../lib/diagnostic.mjs'
import Health from './Health'
import {SomaAccountHelp} from './JoinSchool'
import Manage from './Manage'
import MarkWork from './MarkWork'
import Lessons from './Lessons'
import {TopicList,TopicMenu,TopicTest} from './Topics'
const navigation={Roles:ShieldCheck,Analytics:ChartPie,Assignments:ClipboardCheck,Enquiries:NotebookPen,Finance:BriefcaseBusiness,Topics:Library,'Practice pass':ClipboardCheck,Overview:House,'Scenario course':BookOpen,'Maths school':GraduationCap,'Mark My Work':FilePenLine,'My work':NotebookPen,Enrolments:Wallet,People:Users,Content:Library,Offers:BriefcaseBusiness,Clinics:CalendarDays,Activity:ChartNoAxesCombined,Marking:ClipboardCheck,Learners:Users,'Lesson library':BookOpenCheck,Account:Settings,'Sign in':UserRound}
const guest=['Practice pass','Maths school','Scenario course','Mark My Work']
const student=['Overview',...guest,'My work','Enrolments']
const menu={guest,student}
const staffTools={Overview:Dashboard,People:Directory,Roles,Analytics:Report,Assignments,Learners,Enquiries,Enrolments:Admissions,Finance,Activity:Audit}
const labels={guest:'Guest learner',student:'Student',admin:'Administrator',teacher:'Teacher',parent:'Parent',school:'School lead'}
const names=planNames
const base=[{plan:'practice',amount:10000,enabled:true},{plan:'mark',amount:3000,enabled:false},{plan:'course',amount:10000,enabled:true},{plan:'essential',amount:20000,enabled:true}]
const date=x=>new Date(x).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Africa/Kampala'})
function Staff(ctx){
 const Screen=staffTools[ctx.page]
 return <div className="ops">{Screen?<Screen {...ctx}/>:<><Heading title={ctx.page}/><Manage {...ctx}/></>}</div>
}
function Account({me,auth,act,busy,go,joining,practice,topic}){
 const [warning,warn]=useState('')
 if(me?.kind==='student'&&!me.rotate)return <div className="narrow"><div className="card"><h2>My account</h2><p>Username · <strong>{me.login}</strong></p><p>Lost your passkey? Ask Soma Maths for a new one. Your username and progress stay the same.</p><button className="plain" disabled={busy} onClick={()=>act('other_sessions',{},'Other devices signed out')}>Sign out other devices</button></div></div>
 return <div className="narrow"><form className="card account-form" onSubmit={async e=>{
 e.preventDefault();const f=e.currentTarget,d=Object.fromEntries(new FormData(f))
 if(!me){auth('login',d);return}
 if(d.password!==d.confirm){warn('The new passwords do not match.');return}
 warn('')
 if(await act('password',{password:d.password,old:d.old},'Password changed'))f.reset()
 }}>
 <span className="tile lilac"><LockKeyhole/></span><h2>{me?me.rotate?'Set your own password':'Change password':practice?'Sign in for practice':joining?'Sign in for lessons':'Welcome back'}</h2>
 {me?<><p>{me.rotate?'Welcome, '+me.label+'. Replace your temporary password to open your workspace.':'Changing your password will sign out your other devices.'}</p>
 <label>{me.rotate?'Temporary password':'Current password'}<input autoComplete="current-password" type="password" name="old" required/></label></>:<>
 <p>Sign in to save practice results and access your workspace.</p><label>Username<input name="login" autoCapitalize="none" autoComplete="username" required/></label></>}
 <label>{me?'New password':'Student passkey or staff password'}<input type="password" name="password" minLength={me?15:1} maxLength={70} placeholder={me?'At least 15 characters':''} autoComplete={me?'new-password':'current-password'} required/></label>
 {me&&<label>Confirm new password<input type="password" required name="confirm" autoComplete="new-password"/></label>}
 {warning&&<p role="alert">{warning}</p>}<button disabled={busy}>{me?'Save password':'Sign in'}</button>
 {!me&&joining?<SomaAccountHelp/>:!me&&<p className="small">Soma Maths issues accounts by invitation. Contact Soma Maths if you forget your username or passkey.</p>}
 </form>
 {me&&!me.rotate&&<div className="card"><h3>Account sessions</h3><p>{me.login} · {me.role_label} · {me.sessions} active sessions</p><button className="plain" disabled={busy} onClick={()=>act('other_sessions',{},'Other devices signed out')}>Sign out other devices</button></div>}</div>
}
export default function School(){
 const [page,setPage]=useState('Topics'),[db,setDB]=useState(null),[busy,setBusy]=useState(false),[open,setOpen]=useState(false),[note,setNote]=useState(''),[rates,setRates]=useState(base)
 const [intent,setIntent]=useState('')
 const [search,setSearch]=useState(''),[compact,collapse]=useState(false)
 const drawer=useRef(null),opener=useRef(null)
 const [restoring,setRestoring]=useState(true),[restoreError,setRestoreError]=useState(false)
 const verified=useRef(''),restoreRequest=useRef(null)
 useEffect(()=>{
   if(!open)return
   const el=drawer.current,old=document.body.style.overflow
   document.body.style.overflow='hidden'
   el.querySelector('.drawer-close')?.focus()
   function key(e){
    if(e.key==='Escape')setOpen(false)
    if(e.key!=='Tab')return
    const tabs=[...el.querySelectorAll('button:not([disabled])')].filter(b=>b.offsetWidth)
    if(e.shiftKey&&document.activeElement===tabs[0]){e.preventDefault();tabs.at(-1).focus()}
    if(!e.shiftKey&&document.activeElement===tabs.at(-1)){e.preventDefault();tabs[0].focus()}
   }
   const wide=matchMedia('(min-width:901px)')
   const close=()=>setOpen(false)
   wide.addEventListener('change',close)
   document.addEventListener('keydown',key)
   return ()=>{document.removeEventListener('keydown',key);wide.removeEventListener('change',close);document.body.style.overflow=old;opener.current?.focus()}
 },[open])
 const [flow,setFlow]=useState({}),[filter,changeFilter]=useState('All')
 const me=db?.me,role=me?.kind||'guest',learner=['guest','student'].includes(role),home=learner?'Topics':'Overview'
 const nav=me?.rotate?[]:[home,...(learner?menu[role]:pages(me)),me?'Account':'Sign in'],prices=db?.prices||rates
 const rows=(db?.lessons||titles.map(([id,title])=>({id,title,live:true}))).filter(t=>t.live&&t.id.startsWith('T'))
 const topic=rows.find(t=>t.id===flow.id)
 const [now,tick]=useState(0)
 const access=accessFor(me,now||Date.now()),{practice:member,school,guided}=access
 const offer=prices.find(o=>o.plan==='practice'),passLabel=offer?.enabled?cash(offer.amount):null
 useEffect(()=>{
   const update=()=>tick(Date.now())
   update()
   const timer=setInterval(update,30000)
   window.addEventListener('focus',update)
   return ()=>{clearInterval(timer);window.removeEventListener('focus',update)}
 },[me])
 const catalog=counts(rows)
 const label=p=>learner?({Topics:'Topic library',Overview:'My progress','Scenario course':'7-day course','Mark My Work':'Mark my work','Health Check':'Health check'}[p]||p):p
 function go(p,option=''){
   setIntent(option)

   if(learner&&(p==='Practice pass'||p==='Maths school')){
    const action=p==='Practice pass'?'practice':'learn'
    if(flow.action==='test'&&topic)choose(action)
    else navigate({action})
    return
   }
   if(p==='Topics'){setSearch('');changeFilter('All')}
   if(learner&&p==='Sign in'&&flow.action){navigate({...flow,login:true},true);return}
   if(flow.id||location.hash)history.replaceState({},'',location.pathname+location.search)
   rememberPage('',learner?p:'Topics');setFlow({});setPage(p);setOpen(false);setNote('');window.scrollTo(0,0)
 }
 function navigate(next,replace=false){
   if(next.action){
    const hash='#'+(next.id?next.id+'/':'')+next.action+(next.slot!=null?'/'+next.series+'/'+(next.slot+1):'')+(next.login?'/login':'')
    if(!location.hash)history.replaceState({topicsY:window.scrollY,topicFilter:filter},'',location.href)
    rememberPage(hash)
    if(hash!==location.hash)history[replace?'replaceState':'pushState']({fromList:!location.hash||history.state?.fromList,school:['learn','practice'].includes(next.action)?{code:next.code,perfect:next.perfect,plan:next.plan,fromTest:next.fromTest}:undefined},'',hash)
   }
   setFlow(next);setPage('Topics');setOpen(false);setNote('')
   if(next.action!=='menu')window.scrollTo(0,0)
 }
 function readRoute(){
   setOpen(false);setNote('');const match=routeFor(location.hash)
   rememberPage(match?location.hash:'')
   if(match&&(!match.id||titles.some(([id])=>id===match.id))){
    setFlow({...(['learn','practice'].includes(match.action)?history.state?.school:{}),...match})
   }else{
    setFlow({})
    if(history.state?.topicFilter)changeFilter(history.state.topicFilter)
    const y=history.state?.topicsY??0
    requestAnimationFrame(()=>window.scrollTo(0,y))
   }
   setPage('Topics')
 }
 useEffect(()=>{if(!learner||me?.rotate)return
   if(location.hash){
    const resume=resumeQuestion(location.hash,readRememberedPage())
    if(resume&&resume!==location.hash)history.replaceState(history.state,'',resume)
    readRoute()
   }
   else{
    const url=new URL(location.href),resume=url.searchParams.get('resume')
    if(resume&&RESUME_PAGES.includes(resume)){
     url.searchParams.delete('resume')
     history.replaceState(history.state,'',url.href)
     setPage(resume);rememberPage('',resume)
    }else rememberPage('')
   }
   window.addEventListener('popstate',readRoute)
   return ()=>window.removeEventListener('popstate',readRoute)
 },[learner,me?.rotate])
 function openTopic(id){navigate({id,action:'menu'})}
 function choose(action,item){
   if(flow.action==='test'&&['learn','practice'].includes(action)){
    history.replaceState({...history.state,testY:window.scrollY},'',location.href)
    navigate({id:topic.id,action,shared:flow,code:item?.code,perfect:item?.perfect,fromTest:true})
   }else navigate({id:topic?.id,action,question:item?.question},true)
 }
 function backToList(){if(flow.id&&history.state?.fromList)history.back();else go('Topics')}
 function invalidate(ticket){
  if(!clearTicket(ticket))return
  verified.current='';restoreRequest.current=null
  window.dispatchEvent(new Event('soma-signout'))
  setDB(null);setRestoring(false);setRestoreError(false);setFlow({});setPage('Sign in')
  setNote('Your session has ended. Please sign in again.')
 }
 async function act(action,d={},msg='Changes saved'){
  if(busy)return;const current=getTicket();if(!current)return;setBusy(true);setNote('')
  try{
   const data=await api(action,d,current)
   if(current!==getTicket())return false
   setDB(data);verified.current=current
   if(data.me.rotate){setFlow({});setPage('Account')}
   setNote(msg);return true
  }catch(e){
   if(current!==getTicket())return false
   if(isSessionInvalid(e))invalidate(current)
   else setNote(e.message)
   return false
  }finally{setBusy(false)}
 }
 async function auth(action,d){
  let issued=''
  setBusy(true);setNote('')
  try{
   const {ticket}=await api(action,d,'')
   saveTicket(ticket);issued=ticket;verified.current=''
   const data=await api('state',{},ticket)
   if(ticket!==getTicket())return
   verified.current=ticket;setDB(data);setRestoring(false);setRestoreError(false)
   if(data.me.rotate){setFlow({});setPage('Account');setOpen(false)}
   else if(data.me.kind==='student'&&flow.action)navigate({...flow,login:false},true)
   else go(data.me.kind==='student'?'Topics':'Overview')
  }catch(e){
   if(issued&&getTicket()===issued&&isSessionInvalid(e))invalidate(issued)
   else if(issued&&getTicket()===issued){setRestoring(true);setRestoreError(true)}
   else setNote(e.message)
  }finally{setBusy(false)}
 }
 async function restoreSession(){
  const ticket=getTicket()
  if(!ticket){setRestoring(false);setRestoreError(false);return}
  if(verified.current===ticket||restoreRequest.current?.ticket===ticket)return
  const request={ticket};restoreRequest.current=request
  setRestoring(true);setRestoreError(false)
  try{
   const data=await api('state',{},ticket)
   if(restoreRequest.current!==request||getTicket()!==ticket)return
   verified.current=ticket;setDB(data);setRestoring(false)
   if(data.me.rotate){setFlow({});setPage('Account')}
   else if(data.me.kind!=='student'){setFlow({});setPage('Overview')}
   else if(!location.hash)setPage(p=>p==='Sign in'?'Topics':p)
  }catch(e){
   if(restoreRequest.current!==request||getTicket()!==ticket)return
   if(isSessionInvalid(e))invalidate(ticket)
   else setRestoreError(true)
  }finally{if(restoreRequest.current===request)restoreRequest.current=null}
 }
 useEffect(()=>{
  let alive=true
  let checking=false
  async function check(){
   if(!alive||document.hidden||checking)return
   const ticket=getTicket()
   if(!ticket){setRestoring(false);return}
   if(verified.current!==ticket){await restoreSession();return}
   checking=true
   try{await api('ping',{},ticket)}
   catch(e){if(alive&&getTicket()===ticket&&isSessionInvalid(e))invalidate(ticket)}
   finally{checking=false}
  }
  function storageChanged(event){
   if(event.key!==SESSION_KEY&&event.key!==null)return
   const ticket=getTicket()
   if(ticket&&ticket===verified.current)return
   verified.current='';restoreRequest.current=null;setDB(null)
   window.dispatchEvent(new Event('soma-signout'))
   if(ticket)restoreSession()
   else{setRestoring(false);setRestoreError(false);setFlow({});setPage('Topics')}
  }
  restoreSession()
  window.addEventListener('storage',storageChanged)
  window.addEventListener('online',check)
  window.addEventListener('focus',check)
  document.addEventListener('visibilitychange',check)
  const timer=setInterval(check,60000)
  return ()=>{alive=false;clearInterval(timer);window.removeEventListener('storage',storageChanged);window.removeEventListener('online',check);window.removeEventListener('focus',check);document.removeEventListener('visibilitychange',check)}
 },[])
 function logout(){
  const t=getTicket();clearTicket(t);verified.current='';restoreRequest.current=null
  window.dispatchEvent(new Event('soma-signout'))
  try{sessionStorage.removeItem('quiz');sessionStorage.removeItem('deadline')}catch{}
  setDB(null);setRestoring(false);setRestoreError(false);changeFilter('All');go('Topics')
  if(t)api('logout',{},t).catch(e=>!isSessionInvalid(e)&&setNote('Signed out on this device. Could not reach the server to revoke this session.'))
 }
 useEffect(()=>{api('catalog').then(d=>setRates(d.prices)).catch(()=>setNote('Connection unavailable • displayed prices may be out of date.'))},[])
 const login=flow.login&&!me
 const studying=flow.action==='learn',practice=flow.action==='practice'
 const considering=studying||practice
 const returning=considering&&flow.fromTest&&!!topic
 const inList=page==='Topics'&&!considering&&(!topic||flow.action==='menu')
 const back=()=>login?navigate({...flow,login:false},true):returning?history.back():backToList()
 const openPass=()=>navigate({id:topic?.id,action:'practice',code:flow.code,fromTest:returning},!!studying)
 const openSchool=()=>navigate({id:topic?.id,action:'learn',code:flow.code,fromTest:returning},practice)
 const ctx={db,me,role,go,page,intent,startTest:id=>navigate({action:'test',id}),act,busy,prices,names,cash,date,titles,openTopic,filter,changeFilter,guided,rows,access,catalog,openPass,joinTopic:id=>navigate({id,action:'learn'})}
 const activePage=page==='Topics'
   ? ({practice:'Practice pass',learn:'Maths school',mark:'Mark My Work'}[flow.action]||page)
   : page
 useEffect(()=>{
   if(flow.action==='test'&&history.state?.testY!=null){
    const y=history.state.testY
    const frame=requestAnimationFrame(()=>window.scrollTo(0,y))
    return ()=>cancelAnimationFrame(frame)
   }
 },[flow.action])
 function renderTopic(){
   if(inList)return <>{me?.kind==='student'&&<button className="op-resume" onClick={()=>go('Overview')}><ChartNoAxesCombined size={19}/>My progress<span>Weekly goal · {me.weekly_goal} answers</span><ChevronRight size={18}/></button>}<TopicList rows={rows} member={member} passLabel={passLabel} openPass={openPass} openSchool={school?undefined:openSchool} search={search} setSearch={setSearch} select={openTopic} filter={filter} changeFilter={changeFilter} done={me?.done}/>
    {topic&&<TopicMenu {...{topic,choose,member,school,prices,cash}} close={backToList}/>}</>
   return <div className="narrow">
    <button className="link topic-return" onClick={back}><ArrowLeft size={17}/>{login?practice?'Back to practice pass':studying?'Back to school':'Back to '+topic?.title:returning?'Back to test':'All topics'}</button>
    {(flow.action==='test'||returning)&&topic&&<div hidden={login||considering}><TopicTest remember={flow.action==='test'&&!login} shared={flow.shared||flow} go={go} user={me?.login} key={topic.id+(me?.login||"")+'-'+(flow.shared||flow).series+'-'+(flow.shared||flow).slot} rowsCount={catalog} {...{topic,member,school,choose,guided,prices,cash}}/></div>}
    {login?<Account {...ctx} auth={auth} joining={considering} topic={topic} practice={practice}/>:
     practice?<PracticePass {...ctx} {...{topic,choose,back,returning,openSchool}}/>:
     flow.action==='mark'?<MarkWork {...ctx} topic={topic} key={topic.id}/>:
     studying?<Lessons {...ctx} page="Maths school" topic={topic} key={topic?.id||'school'} focus={flow}/>:null}
   </div>
 }

 if(restoring)return <main className="narrow" style={{margin:'32px auto',padding:16}}><div className="card" role="status"><h2>{restoreError?'Connection interrupted':'Restoring your session…'}</h2><p>{restoreError?'Your login is still saved. Reconnect to continue without entering your passkey again.':'Opening your Soma Maths account.'}</p>{restoreError&&<div className="row"><button onClick={restoreSession}>Try again</button><button className="plain" onClick={logout}>Sign out</button></div>}</div></main>
 return <div className={'shell'+(compact?' compact':'')}>
 {open&&<button className="shade" tabIndex={-1} aria-label="Close navigation" onClick={()=>setOpen(false)}/>}
 <aside id="navigation" ref={drawer} role={open?'dialog':undefined} aria-modal={open||undefined} aria-label="School menu" className={open?'open':''}>
 <div className="brand-line"><button aria-label="Soma Maths" className="brand" onClick={()=>go(home)}><img alt="" src="/soma.svg" width="38" height="38"/><span>Soma Maths</span></button>
 <button className="link drawer-close" aria-label="Close menu" onClick={()=>setOpen(false)}><X size={21}/></button></div>
 <nav aria-label="Main menu">{nav.filter(p=>p!=='Sign in'&&p!=='Account').map((p,k)=>{
  const Icon=navigation[p],group=!k?(learner?'Practice':'Workspace'):!learner&&p==='Learners'?'Learning':!learner&&p==='Enquiries'?'Business':!learner&&p==='Content'?'School':learner&&p==='Maths school'?'School':learner&&p==='Overview'?'Personal':null
  return <div key={p}>{group&&<b className="eyebrow">{group}</b>}<button aria-current={activePage===p?'page':undefined} aria-label={label(p)} className={activePage===p?'selected':''} title={label(p)} onClick={()=>go(p)}><Icon size={20}/><span>{label(p)}{learner&&p==='Maths school'&&<small className="nav-promise">{promise}</small>}</span></button></div>
 })}</nav>
 <div className="rail-bottom">
 {learner&&!me?.rotate&&!studying&&(member||passLabel)&&<div className="rail-school"><div className="school-symbol"><ClipboardCheck size={23}/></div><b>{member?'Ready to practise?':'Practice pass'}</b>
 <p>{member?catalog.total+' questions unlocked':<>{catalog.total} questions · <span>{passLabel}/month</span></>}</p>
 <button onClick={()=>go(member?'Topics':'Practice pass')}>{member?'Test yourself':'Get practice pass'}<ArrowUpRight size={16}/></button></div>}
 <div className="bottom"><button className="identity" aria-label={me?'Account':'Sign in'} onClick={()=>go(me?'Account':'Sign in')}><span className="avatar">{me?me.label.slice(0,1).toUpperCase():<UserRound size={19}/>}</span><span><b>{me?.label||'Guest learner'}</b><small>{me?me.role_label||labels[role]:'Sign in'}</small></span>{!me&&<ChevronRight size={17}/>}</button>
 {me&&<button className="link" aria-label="Sign out" onClick={logout}><LogOut size={19}/></button>}</div></div>
 </aside>
 <main inert={open||undefined}><header className="school-bar"><button ref={opener} className="hamb link" aria-controls="navigation" aria-expanded={open} aria-label="Open menu" onClick={()=>setOpen(true)}><Menu/></button>
 <button className="link rail-toggle" aria-label={compact?'Expand sidebar':'Collapse sidebar'} onClick={()=>collapse(!compact)}>{compact?<PanelLeftOpen size={20}/>:<PanelLeftClose size={20}/>}</button>
 <button className="mobile-brand" onClick={()=>go(home)}><img alt="" src="/soma.svg" width="30" height="30"/>Soma Maths</button>
 <div className="crumb"><span>{learner?'A-Level Maths':me?.role_label||labels[role]}</span><ChevronRight size={14}/><b>{page==='Topics'&&!inList?login?'Sign in':({test:'Test yourself',practice:'Practice pass',learn:'Maths school',mark:'Mark my work'}[flow.action]):label(page)}</b></div>
 <div className="spacer"/>{me?<button className="plain" aria-label="Refresh" disabled={busy} onClick={()=>act('state',{},'Up to date')}><RefreshCw size={17}/></button>:<button className="signin" onClick={()=>go('Sign in')}>Sign in<ArrowUpRight size={16}/></button>}</header>
 <div className="wrap">
 <InstallBanner/>

 {note&&<div className="notice row" role="status">{note}<button aria-label="Dismiss" className="link" onClick={()=>setNote('')}><X size={19}/></button></div>}
 {me?.rotate||page==='Account'||page==='Sign in'?<Account {...ctx} auth={auth}/>:!learner?<Staff {...ctx} key={page}/>:page==='Topics'?renderTopic():page==='Mark My Work'?<MarkWork {...ctx}/>:page==='Health Check'?<Health {...ctx}/>:page==='Overview'&&me?<div className="ops"><ProgressReport {...ctx}/><details className="card"><summary>Diagnostic check</summary><p>{me.health?'Last score '+me.health.scores.reduce((a,b)=>a+Number(b),0)+' of 6':'Try six questions to find your starting point.'}</p><button onClick={()=>go('Health Check')}>Open diagnostic</button></details></div>:<Lessons {...ctx} key={page}/>}
 </div></main></div>
}
