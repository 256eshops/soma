import {useState} from 'react'
import {Copy,MessageCircle,Smartphone,Globe} from 'lucide-react'
import {enquiryLinks,somaNumber} from '../lib/whatsapp.mjs'

export default function WhatsAppOffer({offer,topicTitle}){
 const [attempted,showOptions]=useState(false)
 const [copied,setCopied]=useState('')
 const links=enquiryLinks(offer,topicTitle)
 if(!links)return <p className="small">Enrolment is currently closed.</p>

 async function copyLink(){
  try{
   await navigator.clipboard.writeText(links.chat)
   setCopied('copied')
  }catch{
   setCopied('manual')
  }
 }

 return <div className="whatsapp-offer">
  {/* A real link with no popup or asynchronous redirect keeps the original tap. */}
  <a className="whatsapp-primary" href={links.chat} target="_top" rel="noreferrer" onClick={()=>showOptions(true)}>
   <MessageCircle size={20} aria-hidden="true"/>
   {offer.plan==='practice'?'Get pass on WhatsApp':'Join on WhatsApp'}
  </a>
  <small>Your message is ready. Just tap <b>Send</b> in WhatsApp.</small>
  <details open={attempted} onToggle={e=>showOptions(e.currentTarget.open)} className="whatsapp-help">
   <summary>WhatsApp didn’t open?</summary>
   <div className="whatsapp-routes">
    <a href={links.app} rel="noreferrer"><Smartphone size={17} aria-hidden="true"/>Open app</a>
    <a href={links.web} target="_top" rel="noreferrer"><Globe size={17} aria-hidden="true"/>WhatsApp Web</a>
   </div>
   <p>Or copy the link and paste it into Chrome or Safari. It includes your message to <b>+{somaNumber}</b>.</p>
   <button type="button" className="plain" onClick={copyLink}><Copy size={16} aria-hidden="true"/>Copy chat link</button>
   <div role="status">
    {copied==='copied'&&'Link copied. Paste it into your browser.'}
    {copied==='manual'&&<label>Press and hold to copy this link
     <textarea readOnly rows={3} value={links.chat} onFocus={e=>e.target.select()}/>
    </label>}
   </div>
  </details>
 </div>
}
