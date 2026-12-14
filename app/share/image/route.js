import {ImageResponse} from 'next/og'
import {questionPreview} from '../../../lib/question-preview.mjs'

export const dynamic='force-dynamic'
const shorten=(text,max)=>text.length>max?text.slice(0,max-1).trimEnd()+'…':text

export function GET(request){
 const p=questionPreview(new URL(request.url))
 if(!p)return new Response('Question not found',{status:404})
 const prompt=shorten(p.prompt,320),details=shorten(p.details,130)
 return new ImageResponse(
  <div style={{display:'flex',width:'100%',height:'100%',background:'#1e276b',color:'white',padding:'46px 60px',flexDirection:'column',justifyContent:'space-between',fontFamily:'sans-serif'}}>
   <div style={{display:'flex',fontSize:30,color:'#d6dcff'}}>SOMA MATHS UGANDA · {p.topic}</div>
   <div style={{display:'flex',flexDirection:'column',width:'100%',gap:18}}>
    <div style={{display:'flex',fontSize:prompt.length>180?39:prompt.length>100?48:60,fontWeight:700,lineHeight:1.2,wordBreak:'break-word'}}>{prompt}</div>
    {details&&<div style={{display:'flex',fontSize:30,color:'#e5e7ff',lineHeight:1.2,wordBreak:'break-word'}}>{details}</div>}
   </div>
   <div style={{display:'flex',fontSize:28,color:'#e5e7ff'}}>Tap the link to try this question.</div>
  </div>,
  {width:1200,height:630,headers:{'Cache-Control':'public, max-age=300','X-Robots-Tag':'noindex','Referrer-Policy':'no-referrer'}}
 )
}
