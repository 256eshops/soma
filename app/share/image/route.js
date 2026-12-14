import {ImageResponse} from 'next/og'

export const dynamic='force-static'
export function GET(){
 return new ImageResponse(
  <div style={{display:'flex',width:'100%',height:'100%',background:'#1e276b',color:'white',padding:72,flexDirection:'column',justifyContent:'space-between',fontFamily:'sans-serif'}}>
   <div style={{display:'flex',fontSize:38,color:'#d6dcff'}}>SOMA MATHS UGANDA</div>
   <div style={{display:'flex',flexDirection:'column'}}>
    <div style={{display:'flex',fontSize:76,fontWeight:700}}>Can you solve it?</div>
    <div style={{display:'flex',fontSize:40,marginTop:22,color:'#e5e7ff'}}>A-Level Principal Mathematics</div>
   </div>
   <div style={{display:'flex',fontSize:32,color:'#e5e7ff'}}>Try the shared question on Soma Maths.</div>
  </div>,
  {width:1200,height:630}
 )
}
