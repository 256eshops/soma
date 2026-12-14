import {ImageResponse} from 'next/og'

export const dynamic='force-static'
export const dynamicParams=false
export function generateStaticParams(){return ['180','192','512','maskable'].map(size=>({size}))}
export async function GET(_request,{params}){
 const {size}=await params
 if(!['180','192','512','maskable'].includes(size))return new Response(null,{status:404})
 const maskable=size==='maskable',pixels=maskable?512:Number(size)
 return new ImageResponse(
  <div style={{display:'flex',alignItems:'center',justifyContent:'center',width:'100%',height:'100%',background:'#404ee5'}}>
   <svg xmlns="http://www.w3.org/2000/svg" width={pixels*(maskable ? 0.72 : 0.90)} height={pixels*(maskable ? 0.72 : 0.90)} viewBox="0 0 44 44">
    <path fill="#fff" d="M8 12c4 0 9 2 13 5v17c-4-3-9-5-13-5z"/>
    <path fill="#8bf0c7" d="M23 17c4-3 9-5 13-5v17c-4 0-9 2-13 5z"/>
    <path fill="#ffda66" d="M22 5q1 5 6 6-5 1-6 5-1-4-6-5 5-1 6-6"/>
   </svg>
  </div>,
  {width:pixels,height:pixels,headers:{'Cache-Control':'public, max-age=86400'}}
 )
}
