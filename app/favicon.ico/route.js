import {ImageResponse} from 'next/og'
import BrandMark from '../BrandMark'

export const dynamic='force-static'
export async function GET(){
 // ICO can contain a PNG frame. Supply a standard 32x32 browser fallback.
 const png=new ImageResponse(<BrandMark size={32}/>,{width:32,height:32})
 const bytes=new Uint8Array(await png.arrayBuffer())
 const ico=new Uint8Array(22+bytes.length),view=new DataView(ico.buffer)
 view.setUint16(2,1,true)
 view.setUint16(4,1,true)
 ico[6]=32;ico[7]=32
 view.setUint16(10,1,true)
 view.setUint16(12,32,true)
 view.setUint32(14,bytes.length,true)
 view.setUint32(18,22,true)
 ico.set(bytes,22)
 return new Response(ico,{headers:{'Content-Type':'image/x-icon','Cache-Control':'public, max-age=86400'}})
}
