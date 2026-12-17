import {ImageResponse} from 'next/og'
import BrandMark from './BrandMark'
import {subtopics,titleFor} from '../lib/counts.mjs'

export const WIDTH=800,HEIGHT=420
const flex={display:'flex',alignItems:'center'}
const c={ink:'#151f3c',muted:'#59667f',accent:'#414ddc',line:'#d9dfed'}
const trim=(s,max)=>s.length>max?s.slice(0,max-1).trimEnd()+'…':s
const headers={'Content-Type':'image/png','Cache-Control':'public, max-age=86400, s-maxage=604800','X-Content-Type-Options':'nosniff'}
function questionCard(p,series,slot){
 const id=p.hash?.slice(1,4)
 const total=subtopics(id).find(s=>s.series===series)?.count??(series>0&&series<6?3:5)
 const parts=p.details.split(/ · (?=[A-Z]\. |[a-z]\) )/).filter(Boolean)
 const options=parts.filter(s=>/^[A-C]\. /.test(s)).slice(0,3)
 const tasks=parts.filter(s=>/^[a-z]\) /.test(s)).slice(0,2)
 const applied=tasks.length>0
 const dense=applied||p.prompt.length>155||options.some(s=>s.length>75)
 return <div style={{display:'flex',flexDirection:'column',width:'100%',height:'100%',padding:'12px 28px',background:'#f6f8fc',color:c.ink,fontFamily:'sans-serif'}}>
  <div style={{...flex,justifyContent:'space-between',marginBottom:6}}>
   <div style={{...flex,gap:8}}><BrandMark size={26}/><div style={{display:'flex',fontSize:19,fontWeight:700}}>Soma Maths</div></div>
   <div style={{display:'flex',fontSize:15,color:c.muted}}>{p.topic}</div>
  </div>
  <div style={{display:'flex',flexDirection:'column',flex:1,minHeight:0,overflow:'hidden',padding:'11px 18px',border:'1px solid #e1e6f0',borderRadius:15,background:'white'}}>
   <div style={{...flex,justifyContent:'space-between'}}>
    <div style={{display:'flex',background:'#e1f7ec',color:'#067357',padding:'3px 8px',borderRadius:6,fontSize:14,fontWeight:700}}>{titleFor(series,id)}</div>
    <div style={{display:'flex',fontSize:14,color:c.muted}}>{'Question '+slot+' of '+total}</div>
   </div>
   <div style={{display:'flex',gap:4,marginTop:7,marginBottom:8}}>
    {Array.from({length:total},(_,i)=><div key={i} style={{display:'flex',height:4,flex:1,borderRadius:4,background:i===slot-1?c.accent:'#e6eaf4'}}/>)}
   </div>
   <div style={{display:'flex',fontSize:applied?17:dense?19:25,fontWeight:700,lineHeight:1.25,marginBottom:applied?4:9}}>{trim(p.prompt,applied?260:300)}</div>
   {applied&&<div style={{display:'flex',flexDirection:'column',gap:3,marginBottom:5}}>
    {tasks.map((task,i)=><div key={i} style={{display:'flex',fontSize:14,lineHeight:1.18}}>{trim(task,100)}</div>)}
   </div>}
   {options.length>0?<div style={{display:'flex',flexDirection:'column',gap:applied?4:6}}>
    {options.map((option,i)=><div key={i} style={{...flex,minHeight:applied?24:35,border:'1px solid '+c.line,borderRadius:8,padding:applied?'2px 8px':'5px 10px',gap:9}}>
     <div style={{...flex,justifyContent:'center',width:applied?20:24,height:applied?20:24,borderRadius:5,background:'#f1f4fa',color:'#536481',fontSize:14,fontWeight:700,flexShrink:0}}>{option[0]}</div>
     <div style={{display:'flex',flex:1,fontSize:applied?15:dense?17:19,fontWeight:600,lineHeight:1.15}}>{trim(option.slice(3),100)}</div>
     <div style={{display:'flex',width:13,height:13,border:'1.5px solid #c8d0e1',borderRadius:13,flexShrink:0}}/>
    </div>)}
   </div>:<div style={{display:'flex',flexDirection:'column',gap:4}}>
    {!applied&&p.details&&<div style={{display:'flex',fontSize:15,color:c.muted}}>{trim(p.details,140)}</div>}
    <div style={{display:'flex',border:'1px solid '+c.line,borderRadius:8,padding:'8px 10px',fontSize:17,color:c.muted}}>Enter your answer</div>
   </div>}
  </div>
  <div style={{...flex,justifyContent:'center',background:c.accent,color:'white',borderRadius:8,padding:'7px 12px',marginTop:7,fontSize:18,fontWeight:700}}>Tap to see answer and more questions</div>
 </div>
}
function fallbackCard(p){
 return <div style={{display:'flex',flexDirection:'column',justifyContent:'center',width:'100%',height:'100%',background:'#f6f8fc',color:c.ink,padding:28,fontFamily:'sans-serif',gap:16}}>
  <div style={{display:'flex',fontSize:22,fontWeight:700,color:c.accent}}>{'Soma Maths · '+p.topic}</div>
  <div style={{display:'flex',fontSize:25,fontWeight:700,lineHeight:1.2}}>{trim(p.prompt,300)}</div>
  <div style={{display:'flex',fontSize:18,lineHeight:1.2}}>{trim(p.details,200)}</div>
  <div style={{display:'flex',fontSize:20,fontWeight:700,color:c.accent}}>Tap to see answer and more questions</div>
 </div>
}
async function render(element){
 return new Uint8Array(await new ImageResponse(element,{width:WIDTH,height:HEIGHT}).arrayBuffer())
}
export async function renderQuestionPng(p,series,slot){
 let bytes
 try{bytes=await render(questionCard(p,series,slot))}
 catch(error){console.warn('Question card layout failed; using simple preview',error?.message);bytes=await render(fallbackCard(p))}
 // Next already installs sharp for its image optimizer on supported platforms.
 // Palette compression keeps flat UI screenshots small; the original is valid PNG
 // if the optional native optimizer is unavailable.
 try{
  const {default:sharp}=await import('sharp')
  const compact=await sharp(bytes).png({palette:true,colours:96,dither:0,compressionLevel:9}).toBuffer()
  if(compact.length<bytes.length)bytes=new Uint8Array(compact)
 }catch{/* PNG remains usable without the optional optimizer. */}
 return new Response(bytes,{headers:{...headers,'Content-Length':String(bytes.byteLength)}})
}
