// Public, credential-free health probe for the legacy domain's offline screen.
export const dynamic='force-dynamic'
export function GET(){
 return new Response('soma-ok-v1',{headers:{
  'Content-Type':'text/plain; charset=utf-8',
  'Cache-Control':'no-store, max-age=0',
  'Access-Control-Allow-Origin':'https://somamath.vercel.app',
  'X-Content-Type-Options':'nosniff'
 }})
}
