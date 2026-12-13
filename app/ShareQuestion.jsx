import {useState} from 'react'
import {Share2,MessageCircle,Copy} from 'lucide-react'
import {questionMessage} from '../lib/share.mjs'

export default function ShareQuestion({item,topic,series,slot}){
 const [open,toggle]=useState(false),[status,set]=useState('')
 const message=open?questionMessage(item,topic.title,location.origin+'/#'+topic.id+'/test/'+series+'/'+(slot+1)):''
 async function copy(){
  try{await navigator.clipboard.writeText(message);set('Question copied')}
  catch{set('Select and copy the question below.')}
 }
 async function share(){
  try{await navigator.share({text:message})}
  catch(e){if(e.name!=='AbortError')await copy()}
 }
 return <div className="question-share">
  <button type="button" aria-expanded={open} className="share-toggle" onClick={()=>{toggle(!open);set('')}}><Share2 size={16}/>Share question</button>
  {open&&<div className="share-actions">
   <a href={'https://wa.me/?text='+encodeURIComponent(message)} target="_top" rel="noreferrer"><MessageCircle size={17}/>WhatsApp</a>
   <button type="button" onClick={copy}><Copy size={16}/>Copy</button>
   {typeof navigator.share==='function'&&<button type="button" onClick={share}>More</button>}
   <small role="status">{status||'Includes the question and link. Your answer stays private.'}</small>
   {status.startsWith('Select')&&<textarea aria-label="Question to copy" readOnly rows={7} value={message} onFocus={e=>e.target.select()}/>}
  </div>}
 </div>
}
