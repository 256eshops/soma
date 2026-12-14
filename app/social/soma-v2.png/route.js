import {ImageResponse} from 'next/og'
import BrandMark from '../../BrandMark'
import {TOPIC_SIZE} from '../../../lib/counts.mjs'
import {bank} from '../../../lib/topic-quiz.mjs'

export const dynamic='force-static'
const flex={display:'flex',alignItems:'center'}
const topics=Object.keys(bank).length
const total=(topics*TOPIC_SIZE).toLocaleString('en-UG')
export function GET(){
 return new ImageResponse(
  <div style={{display:'flex',width:'100%',height:'100%',background:'#f6f8fc',fontFamily:'sans-serif',color:'#151f3c',padding:'44px 54px',flexDirection:'column'}}>
   <div style={{...flex,justifyContent:'space-between'}}>
    <div style={{...flex,gap:13}}><BrandMark size={56}/><div style={{display:'flex',fontWeight:700,fontSize:32}}>Soma Maths</div></div>
    <div style={{display:'flex',color:'#59667f',fontSize:23}}>A-Level Principal Mathematics · Uganda</div>
   </div>
   <div style={{display:'flex',flex:1,alignItems:'center',gap:38}}>
    <div style={{display:'flex',flexDirection:'column',width:545,gap:18}}>
     <div style={{display:'flex',alignSelf:'flex-start',background:'#e1f7ec',color:'#067357',fontSize:22,fontWeight:700,padding:'8px 14px',borderRadius:12}}>LEARN TO UNDERSTAND</div>
     <div style={{display:'flex',flexDirection:'column',fontSize:64,fontWeight:700,lineHeight:1.02,letterSpacing:-2}}>
      <div style={{display:'flex'}}>From Failing</div>
      <div style={{display:'flex',color:'#414ddc'}}>to Excelling</div>
      <div style={{display:'flex'}}>in Math.</div>
     </div>
     <div style={{display:'flex',fontSize:27,lineHeight:1.3,color:'#59667f'}}>Real-life questions. Step-by-step solutions. Learn at your own pace.</div>
     <div style={{display:'flex',alignSelf:'flex-start',background:'#414ddc',color:'white',padding:'13px 22px',borderRadius:13,fontSize:24,fontWeight:700}}>Start learning →</div>
    </div>
    <div style={{display:'flex',flex:1,flexDirection:'column',background:'white',border:'2px solid #d9dfed',borderRadius:26,padding:26,gap:16}}>
     <div style={{...flex,justifyContent:'space-between',fontSize:19,color:'#59667f'}}><div style={{display:'flex',background:'#e1f7ec',color:'#067357',padding:'7px 10px',borderRadius:8,fontWeight:700}}>Integration 2</div><div style={{display:'flex'}}>Sample question</div></div>
     <div style={{display:'flex',gap:6}}>{Array.from({length:5},(_,i)=><div key={i} style={{height:7,flex:1,background:i===0?'#414ddc':'#e6eaf4',borderRadius:5}}/>)}</div>
     <div style={{display:'flex',flexDirection:'column',gap:8,fontSize:27,fontWeight:700,lineHeight:1.3}}>
      <div style={{display:'flex'}}>Evaluate the integral.</div>
      <div style={{...flex,justifyContent:'center',gap:8,fontSize:34,fontWeight:600}}>
       <div style={{display:'flex',alignItems:'center',gap:2}}><div style={{display:'flex',fontSize:62,lineHeight:1,fontWeight:400}}>∫</div><div style={{display:'flex',flexDirection:'column',justifyContent:'space-between',height:52,fontSize:19,lineHeight:1}}><div style={{display:'flex'}}>e</div><div style={{display:'flex'}}>1</div></div></div>
       <div style={{display:'flex'}}>2 ln x dx</div>
      </div>
     </div>
     {['0','4','2'].map((s,i)=><div key={s} style={{...flex,border:'2px solid #d9dfed',borderRadius:12,padding:'10px 12px',gap:12,fontSize:23,fontWeight:600}}>
      <div style={{...flex,justifyContent:'center',width:32,height:32,borderRadius:8,background:'#f1f4fa',color:'#536481',fontSize:19}}>{'ABC'[i]}</div><div style={{display:'flex'}}>{s}</div><div style={{marginLeft:'auto',width:18,height:18,border:'2px solid #c8d0e1',borderRadius:20}}/>
     </div>)}
    </div>
   </div>
   <div style={{...flex,justifyContent:'space-between',borderTop:'2px solid #e1e6f0',paddingTop:17,color:'#59667f',fontSize:22}}>
    <div style={{display:'flex',fontWeight:700,color:'#151f3c'}}>{total} practice questions · {topics} topics</div><div style={{display:'flex'}}>S.5 & S.6 · Learn anywhere</div>
   </div>
  </div>,
  {width:1200,height:630,headers:{'Cache-Control':'public, max-age=86400'}}
 )
}
