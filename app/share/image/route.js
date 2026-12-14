import {ImageResponse} from 'next/og'
import {questionPreview} from '../../../lib/question-preview.mjs'
import {titleFor} from '../../../lib/counts.mjs'

export const dynamic='force-dynamic'
const colours={ink:'#151f3c',grey:'#59667f',violet:'#414ddc',accent:'#3442ce',line:'#d9dfed',light:'#f1f4fa'}
const trim=(value,max)=>value.length>max?value.slice(0,max-1).trimEnd()+'…':value
const flex={display:'flex',alignItems:'center'}
const circle={width:19,height:19,border:'2px solid #c8d0e1',borderRadius:20,marginLeft:'auto',flexShrink:0}
export function GET(request){
 const url=new URL(request.url),p=questionPreview(url)
 if(!p)return new Response('Question not found',{status:404})
 const series=Number(url.searchParams.get('series')),slot=Number(url.searchParams.get('slot'))
 const total=series>0&&series<6?3:5
 const parts=p.details.split(/ · (?=[A-Z]\. |[a-z]\) )/).filter(Boolean)
 const options=parts.filter(s=>/^[A-C]\. /.test(s))
 const tasks=parts.filter(s=>/^[a-z]\) /.test(s))
 const applied=tasks.length>0
 const dense=applied||p.prompt.length>175||options.some(s=>s.length>80)
 const prompt=trim(p.prompt,dense?360:260)
 const short=prompt.length<100&&!dense
 const bodySize=applied?23:dense?28:short?40:35
 const labelSize=dense?22:27
 return new ImageResponse(
  <div style={{display:'flex',width:'100%',height:'100%',background:'#f6f8fc',color:colours.ink,padding:'18px 48px',flexDirection:'column',fontFamily:'sans-serif'}}>
   <div style={{...flex,justifyContent:'space-between',marginBottom:8}}>
    <div style={{...flex,gap:12}}>
     <div style={{...flex,justifyContent:'center',width:38,height:38,borderRadius:11,background:colours.violet,color:'white',fontWeight:700,fontSize:25}}>S</div>
     <div style={{fontSize:27,fontWeight:700}}>Soma Maths</div>
    </div>
    <div style={{fontSize:23,color:colours.grey}}>A-Level Principal Mathematics</div>
   </div>
   <div style={{display:'flex',fontSize:31,fontWeight:700,marginBottom:12}}>{p.topic}</div>
   <div style={{display:'flex',flexDirection:'column',background:'white',border:'2px solid #e1e6f0',borderRadius:22,padding:applied?'13px 28px':'18px 28px',flex:1,overflow:'hidden'}}>
    <div style={{...flex,justifyContent:'space-between'}}>
     <div style={{...flex,background:'#e1f7ec',color:'#067357',padding:'6px 13px',borderRadius:8,fontSize:21,fontWeight:700}}>{titleFor(series)}</div>
     <div style={{fontSize:21,color:colours.grey}}>Question {slot} of {total}</div>
    </div>
    <div style={{display:'flex',gap:7,marginTop:9,marginBottom:applied?8:13}}>
     {Array.from({length:total},(_,i)=><div key={i} style={{height:i===slot-1?8:6,borderRadius:5,flex:1,background:i===slot-1?colours.violet:'#e6eaf4'}}/>)}
    </div>
    {applied&&<div style={{display:'flex',fontSize:20,fontWeight:700,color:colours.accent,marginBottom:4}}>Apply it on paper</div>}
    <div style={{display:'flex',fontSize:bodySize,fontWeight:700,lineHeight:applied?1.2:1.3,marginBottom:applied?5:dense?10:17,wordBreak:'break-word'}}>{prompt}</div>
    {applied&&<div style={{display:'flex',flexDirection:'column',gap:4,marginBottom:8}}>
     {tasks.slice(0,3).map((task,i)=><div key={i} style={{display:'flex',fontSize:19,lineHeight:1.2,wordBreak:'break-word'}}>{trim(task,116)}</div>)}
    </div>}
    {options.length>0?<div style={{display:'flex',flexDirection:'column',gap:applied?5:7}}>
     {options.slice(0,3).map((option,i)=><div key={i} style={{...flex,border:'1.5px solid '+colours.line,borderRadius:13,padding:applied?'3px 13px':dense?'5px 13px':'9px 14px',gap:13,minHeight:applied?35:dense?43:52}}>
      <div style={{...flex,justifyContent:'center',width:applied?27:33,height:applied?27:33,borderRadius:9,background:colours.light,color:'#536481',fontSize:21,fontWeight:700,flexShrink:0}}>{option[0]}</div>
      <div style={{display:'flex',flex:1,fontSize:labelSize,fontWeight:600,lineHeight:1.2,wordBreak:'break-word'}}>{trim(option.slice(3),dense?96:130)}</div>
      <div style={circle}/>
     </div>)}
    </div>:<div style={{display:'flex',flexDirection:'column',gap:7}}>
     {!applied&&p.details&&<div style={{display:'flex',fontSize:22,color:colours.grey}}>{trim(p.details,150)}</div>}
     <div style={{display:'flex',border:'1.5px solid '+colours.line,borderRadius:12,padding:'12px 16px',color:colours.grey,fontSize:25}}>Enter your answer</div>
    </div>}
   </div>
   <div style={{...flex,justifyContent:'center',background:colours.violet,color:'white',borderRadius:13,padding:'10px 20px',marginTop:9,fontSize:27,fontWeight:700}}>Tap to see answer and more questions →</div>
  </div>,
  {width:1200,height:630,headers:{'Cache-Control':'public, max-age=300','X-Robots-Tag':'noindex','Referrer-Policy':'no-referrer'}}
 )
}
