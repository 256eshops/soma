import {siteOrigin} from '../../../lib/brand.mjs'
import {questionPreview,previewHtml} from '../../../lib/question-preview.mjs'

export const dynamic='force-dynamic'
export function GET(request){
 const url=new URL(request.url)
 const host=request.headers.get('host')
 if(host) {const publicOrigin=siteOrigin(host,request.headers.get('x-forwarded-proto'),process.env.VERCEL_PROJECT_PRODUCTION_URL);const publicUrl=new URL(url.pathname+url.search,publicOrigin);url.host=publicUrl.host;url.protocol=publicUrl.protocol}
 const preview=questionPreview(url)
 if(!preview)return new Response('Question not found',{status:404,headers:{'Content-Type':'text/plain; charset=utf-8','X-Robots-Tag':'noindex'}})
 return new Response(previewHtml(preview,url),{headers:{
  'Content-Type':'text/html; charset=utf-8',
  'Cache-Control':'public, max-age=300',
  'X-Robots-Tag':'noindex, nofollow',
  'Referrer-Policy':'no-referrer',
  'X-Content-Type-Options':'nosniff',
  'Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
 }})
}
