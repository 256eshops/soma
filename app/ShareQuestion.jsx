import {useState} from 'react'
import {Share2,MessageCircle} from 'lucide-react'
import {questionShareUrl} from '../lib/question-preview.mjs'

export default function ShareQuestion({item,topic,series,slot}){
 const [open,toggle]=useState(false),[status,set]=useState('')
 const url=open?questionShareUrl(location.origin,item,topic.id,series,slot):''
 async function share(){
  try{await navigator.share({url})}
  catch(e){if(e.name!=='AbortError')set('Unable to open sharing. Use WhatsApp instead.')}
 }
 return <div className="question-share">
  <button type="button" aria-expanded={open} className="share-toggle" onClick={()=>{toggle(!open);set('')}}><Share2 size={16}/>Share question</button>
  {open&&<div className="share-actions">
   <a href={'https://wa.me/?text='+encodeURIComponent(url)} target="_top" rel="noreferrer"><MessageCircle size={17}/>WhatsApp</a>
   {typeof navigator.share==='function'&&<button type="button" onClick={share}>More</button>}
   <small role="status">{status||'Shares a link with a public question preview. Your own answer and working stay private.'}</small>
  </div>}
 </div>
}
