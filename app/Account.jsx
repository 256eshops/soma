import {useState} from 'react'
import {ArrowRight,ChevronRight,Eye,EyeOff,KeyRound,LockKeyhole,MonitorSmartphone,UserRound,MessageCircle,ChartNoAxesCombined,LoaderCircle,ShieldCheck} from 'lucide-react'
import {somaNumber} from '../lib/whatsapp.mjs'

function Secret({label,name,placeholder,newKey=false}){
 const [visible,setVisible]=useState(false)
 const id='account-'+name
 return <div className="entry-field">
  <label htmlFor={id}>{label}</label>
  <div className="entry-control">
   <KeyRound size={18} aria-hidden/>
   <input id={id} name={name} autoComplete={newKey?'new-password':'current-password'}
    placeholder={placeholder} type={visible?'text':'password'} minLength={newKey?15:1} maxLength={70}
    required autoCapitalize="none" spellCheck={false}/>
   <button className="link" type="button" aria-label={(visible?'Hide ':'Show ')+label.toLowerCase()}
    aria-controls={id} onClick={()=>setVisible(!visible)}>{visible?<EyeOff size={19}/>:<Eye size={19}/>}</button>
  </div>
 </div>
}

function Support(){
 return <a className="entry-contact" href={'https://wa.me/'+somaNumber} target="_blank" rel="noopener noreferrer">
  <MessageCircle size={16}/>Contact Soma Maths on WhatsApp</a>
}

function Sessions({act,busy}){
 return <div className="device-setting">
  <MonitorSmartphone size={22}/>
  <div><h3>Signed in elsewhere?</h3><p>Sign out on other devices and stay signed in here.</p>
   <button className="plain" disabled={busy} onClick={()=>act('other_sessions',{},'Other devices signed out')}>Sign out other devices</button>
  </div>
 </div>
}

export default function Account({me,auth,act,busy,go,joining,practice,access,date,loginError}){
 const [warning,warn]=useState('')
 if(me?.kind==='student'&&!me.rotate){
  const until=access.school?me.member:access.pass?me.practice_until:null
  return <section className="student-profile">
   <div className="profile-head">
    <span className="profile-initial">{me.label.slice(0,1).toUpperCase()}</span>
    <div><span>Student account</span><h1>{me.label}</h1><p>Username · {me.login}</p></div>
   </div>
   <div className="card">
    <button className="profile-go" onClick={()=>go('Overview')}><ChartNoAxesCombined size={21}/>My progress<ChevronRight size={18}/></button>
    <button className="profile-go" onClick={()=>go(access.school?'Maths school':'Practice pass')}><ShieldCheck size={21}/><span>{access.school?'Maths school':access.pass?'Practice pass':'Free practice'}<small>{until?'Access until '+date(until):'Explore the practice pass'}</small></span><ChevronRight size={18}/></button>
    <div className="device-setting"><KeyRound size={22}/><div><h3>Need a new passkey?</h3><p>We can replace your passkey without changing your username or progress.</p><Support/></div></div>
    <Sessions act={act} busy={busy}/>
   </div>
  </section>
 }
 async function submit(e){
  e.preventDefault()
  if(busy)return
  const form=e.currentTarget,d=Object.fromEntries(new FormData(form))
  if(!me){auth('login',{login:d.login.trim(),password:d.password});return}
  if(d.password!==d.confirm){warn('The new passwords do not match.');return}
  warn('')
  if(await act('password',{password:d.password,old:d.old},'Password changed'))form.reset()
 }
 return <section className={'entry'+(me?' entry-password':'')} aria-labelledby="entry-title">
  <div className="entry-panel">
   {!me&&<div className="entry-art">
    <div><span>A-Level Principal Mathematics</span>
     <h2>Pick up where<br/>you left <em>off.</em></h2>
    </div>
    <img src="/study.svg" alt="" width="420" height="232"/>
   </div>}
   <form onSubmit={submit} className="entry-form">
    <h1 id="entry-title">{me?me.rotate?'Set your password':'Change password':practice?'Sign in for practice':joining?'Sign in for lessons':'Welcome back'}</h1>
    <p>{me?me.rotate?'Replace your temporary password to open your workspace.':'Changing your password signs you out on other devices.':'Sign in to Soma Maths.'}</p>
    {me?<Secret name="old" label={me.rotate?'Temporary password':'Current password'}/>:
     <div className="entry-field"><label htmlFor="account-login">Username</label>
      <div className="entry-control"><UserRound size={19} aria-hidden/><input id="account-login" name="login" placeholder="Enter your username" autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="username" required/></div>
     </div>}
    <Secret name="password" label={me?'New password':'Passkey or password'} placeholder={me?'At least 15 characters':'Enter passkey or password'} newKey={!!me}/>
    {me&&<Secret name="confirm" label="Confirm new password" newKey/>}
    {(warning||loginError)&&<p className="entry-error" role="alert">{warning||loginError}</p>}
    <button className="entry-submit" disabled={busy}>{busy?<><LoaderCircle size={19}/>{me?'Saving…':'Signing in…'}</>:<>{me?'Save password':'Sign in'}<ArrowRight size={19}/></>}</button>
    {!me&&<p className="small">Use the username and passkey sent to you. Staff use their password. Signed-in page visits and learning activity are recorded for school reports.</p>}
    {!me&&<details className="entry-help">
     <summary><LockKeyhole size={15}/>Need help signing in?</summary>
     <p>Accounts are by invitation. Students use their passkey and staff use their password. If you’ve lost your passkey, contact us for a replacement.</p><Support/>
    </details>}
   </form>
  </div>
  {me&&!me.rotate&&<div className="card"><strong>{me.login} · {me.role_label} · {me.sessions} active sessions</strong><Sessions act={act} busy={busy}/></div>}
 </section>
}
