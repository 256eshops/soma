import {ImageResponse} from 'next/og'
import BrandMark from '../../../BrandMark'

export const dynamic='force-static'
export const dynamicParams=false
const sizes=['16','32','48','180','192','512','maskable']
export function generateStaticParams(){return sizes.map(size=>({size}))}
export async function GET(_request,{params}){
 const {size}=await params
 if(!sizes.includes(size))return new Response(null,{status:404})
 const maskable=size==='maskable',pixels=maskable?512:Number(size)
 return new ImageResponse(
  <div style={{display:'flex',alignItems:'center',justifyContent:'center',width:'100%',height:'100%',background:maskable||pixels>=180?'#404ee5':'transparent'}}>
   <BrandMark size={pixels*(maskable?0.72:pixels>=180?0.90:1)} rounded={pixels<180} small={pixels===16}/>
  </div>,
  {width:pixels,height:pixels,headers:{'Cache-Control':'public, max-age=86400'}}
 )
}
