import {ImageResponse} from 'next/og'
import BrandMark from '../../../BrandMark'
import {splashAssets,BRAND_COLOUR} from '../../../../lib/brand.mjs'

export const dynamic='force-static'
export const dynamicParams=false
export function generateStaticParams(){return [...new Set(splashAssets().map(x=>x.size))].map(size=>({size}))}
export async function GET(_request,{params}){
 const {size}=await params
 if(!splashAssets().some(x=>x.size===size))return new Response(null,{status:404})
 const [width,height]=size.split('x').map(Number)
 const logo=Math.round(Math.min(width*.24,height*.18))
 return new ImageResponse(
  <div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',width:'100%',height:'100%',background:'#f6f8fc',color:'#151f3c',fontFamily:'sans-serif'}}>
   <BrandMark size={logo}/>
   <div style={{display:'flex',fontWeight:700,fontSize:Math.round(logo*.36),marginTop:Math.round(logo*.13)}}>Soma Maths</div>
   <div style={{display:'flex',fontSize:Math.round(logo*.115),color:'#59667f',marginTop:Math.round(logo*.06)}}>Understand maths. Build confidence.</div>
   <div style={{display:'flex',width:Math.round(logo*.4),height:Math.max(5,Math.round(logo*.024)),background:BRAND_COLOUR,borderRadius:99,marginTop:Math.round(logo*.2)}}/>
  </div>,
  {width,height,headers:{'Cache-Control':'public, max-age=86400'}}
 )
}
