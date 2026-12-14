import {useEffect,useRef,useState} from 'react'
import {Share2,Check} from 'lucide-react'
import {questionShareUrl} from '../lib/question-preview.mjs'

export default function ShareQuestion({item,topic,series,slot}){
 const [status,setStatus]=useState(''),[fallback,setFallback]=useState('')
 const timer=useRef(null)
 useEffect(()=>()=>clearTimeout(timer.current),[])
 async function copy(){
  clearTimeout(timer.current)
  setFallback('')
  setStatus('')
  const url=questionShareUrl(location.origin,item,topic.id,series,slot)
  try{
   if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable')
   await navigator.clipboard.writeText(url)
  }catch{
   const field=document.createElement('textarea')
   field.value=url
   field.setAttribute('readonly','')
   field.style.cssText='position:fixed;top:0;left:0;opacity:0;pointer-events:none'
   document.body.appendChild(field)
   const previous=document.activeElement
   let copied=false
   try{field.focus();field.select();field.setSelectionRange(0,url.length);copied=document.execCommand('copy')}
   catch{/* Show selectable link if copying is blocked. */}
   finally{field.remove();previous?.focus()}
   if(!copied){setFallback(url);setStatus('Select and copy the link.');return}
  }
  setStatus('Link copied')
  timer.current=setTimeout(()=>setStatus(''),2400)
 }
 const copied=status==='Link copied'
 return <div className="question-share">
  <button type="button" className="share-toggle" onClick={copy} aria-label="Copy question link">{copied?<Check size={16}/>:<Share2 size={16}/>}<span aria-live="polite">{copied?'Link copied':'Share question'}</span></button>
  {fallback&&<div className="share-fallback"><small role="status">{status}</small><input type="text" aria-label="Question link" readOnly value={fallback} onFocus={e=>e.target.select()}/></div>}
 </div>
}
