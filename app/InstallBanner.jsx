'use client'
import {useEffect,useRef,useState} from 'react'
import {Download,Share,X} from 'lucide-react'
import {mobilePlatform,embeddedBrowser,installedMode,recentlyDismissed,ownInstalledApp,DISMISS_KEY} from '../lib/install.mjs'

export default function InstallBanner(){
 const [mobile,setMobile]=useState(''),[installed,setInstalled]=useState(false),[checked,setChecked]=useState(false)
 const [dismissed,setDismissed]=useState(true),[prompt,setPrompt]=useState(null)
 const [help,setHelp]=useState(false),[embedded,setEmbedded]=useState(false)
 const [busy,setBusy]=useState(false),[status,setStatus]=useState('')
 const nativeInstalled=useRef(false)
 useEffect(()=>{
  const nav=navigator,match=q=>window.matchMedia(q)
  const os=mobilePlatform(nav.userAgent,nav.platform,nav.maxTouchPoints)
  const modes=['standalone','fullscreen','minimal-ui'].map(mode=>match('(display-mode: '+mode+')'))
  let alive=true,checkId=0
  setMobile(os);setEmbedded(embeddedBrowser(nav.userAgent))
  function checkDismissal(){
   try{setDismissed(recentlyDismissed(localStorage.getItem(DISMISS_KEY)))}
   catch{setDismissed(false)}
  }
  checkDismissal()
  async function check(){
   const id=++checkId
   if(installedMode(nav,match)||nativeInstalled.current){setInstalled(true);setChecked(true);return}
   if(os&&typeof nav.getInstalledRelatedApps==='function'){
    try{
     const apps=await nav.getInstalledRelatedApps()
     if(!alive||id!==checkId)return
     setInstalled(nativeInstalled.current||installedMode(nav,match)||ownInstalledApp(apps,location.origin));setChecked(true)
     return
    }catch{/* A browser without this API can only detect installed display mode. */}
   }
   if(alive&&id===checkId){setInstalled(nativeInstalled.current||installedMode(nav,match));setChecked(true)}
  }
  function available(event){
   if(!os)return
   event.preventDefault()
   nativeInstalled.current=false
   ++checkId
   setInstalled(false);setChecked(true);setPrompt(event);setStatus('')
  }
  function completed(){
   nativeInstalled.current=true;++checkId
   setInstalled(true);setChecked(true);setPrompt(null);setHelp(false)
  }
  function resume(){if(document.visibilityState==='visible')check()}
  window.addEventListener('beforeinstallprompt',available)
  window.addEventListener('appinstalled',completed)
  window.addEventListener('focus',resume)
  document.addEventListener('visibilitychange',resume)
  modes.forEach(mode=>mode.addEventListener?.('change',check))
  check()
  if('serviceWorker' in nav&&window.isSecureContext){
   nav.serviceWorker.register('/sw.js',{scope:'/'}).catch(()=>{})
  }
  return ()=>{
   alive=false
   window.removeEventListener('beforeinstallprompt',available)
   window.removeEventListener('appinstalled',completed)
   window.removeEventListener('focus',resume)
   document.removeEventListener('visibilitychange',resume)
   modes.forEach(mode=>mode.removeEventListener?.('change',check))
  }
 },[])
 function dismiss(){
  try{localStorage.setItem(DISMISS_KEY,String(Date.now()))}catch{}
  setDismissed(true);setHelp(false)
 }
 async function install(){
  if(busy)return
  if(!prompt){setHelp(v=>!v);return}
  setBusy(true);setStatus('')
  try{
   await prompt.prompt()
   const choice=await prompt.userChoice
   if(choice?.outcome==='accepted'){
    setStatus('Installation requested. Follow your device instructions.')
   }else{setStatus('You can install Soma whenever you are ready.')}
  }catch{
   setHelp(true);setStatus('Use your browser menu to install Soma.')
  }finally{setPrompt(null);setBusy(false)}
 }
 if(!checked||!mobile||installed||dismissed)return null
 return <section className="install-banner" aria-label="Install Soma Maths">
  <div className="install-row">
   <img src="/soma.svg" alt="" width="48" height="48"/>
   <div className="install-copy"><strong>Install Soma Maths</strong><span>Open directly from your home screen.</span></div>
   <button className="install-primary" type="button" onClick={install} disabled={busy} aria-expanded={!prompt?help:undefined}><Download size={16}/>{busy?'Opening…':'Install'}</button>
   <button className="install-close" type="button" aria-label="Dismiss installation banner" onClick={dismiss}><X size={19}/></button>
  </div>
  {help&&<div className="install-help">
   {embedded?<p>Open this page in {mobile==='ios'?'Safari':'Chrome'} using the browser menu, then follow the steps below.</p>:null}
   {mobile==='ios'?<p>In Safari, tap <Share size={16}/> <b>Share</b> (or find Share in the browser menu), choose <b>Add to Home Screen</b>, then tap <b>Add</b>. Turn on Open as Web App if offered.</p>:<p>Open your browser’s <b>⋮ menu</b>, select <b>Install app</b> or <b>Add to Home screen</b>, then confirm.</p>}
   <p>Already installed? Open Soma Maths from your home screen instead.</p>
  </div>}
  {status&&<p className="install-status" role="status">{status}</p>}
 </section>
}
