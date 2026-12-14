export const SITE_NAME='Soma Maths'
export const SITE_TITLE='Soma Maths | From Failing to Excelling in Math'
export const SITE_DESCRIPTION='Understand A-Level Principal Mathematics instead of cramming it. Practise real-life questions, learn step by step and build confidence with Soma Maths Uganda.'
export const SOCIAL_IMAGE='/social/soma-v2.png?v=3'
export const SOCIAL_ALT='Soma Maths Uganda — From Failing to Excelling in Math. A-Level Principal Mathematics, sample definite integral, practice questions and worked solutions.'
export const BRAND_COLOUR='#404ee5'
// CSS device dimensions and pixel ratio for Apple launch images.
export const SPLASH_DEVICES=[
 [375,667,2],[375,812,3],[390,844,3],[393,852,3],[402,874,3],
 [414,736,3],[414,896,2],[414,896,3],[428,926,3],[430,932,3],[440,956,3],
 [768,1024,2],[810,1080,2],[820,1180,2],[834,1194,2],[1024,1366,2]
]
export function splashAssets(){
 return SPLASH_DEVICES.map(([w,h,dpr])=>({
  size:(w*dpr)+'x'+(h*dpr),
  href:'/pwa/splash/'+(w*dpr)+'x'+(h*dpr),
  media:'(device-width: '+w+'px) and (device-height: '+h+'px) and (-webkit-device-pixel-ratio: '+dpr+') and (orientation: portrait)'
 }))
}
export function siteOrigin(host,proto,productionHost){
 // Never allow injected paths, whitespace or schemes in the metadata host.
 const valid=h=>typeof h==='string'&&/^(?:[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?)(?::[0-9]{1,5})?$/i.test(h)
 if(valid(host)){
  const local=/^(?:localhost|127\.0\.0\.1)(?::\d+)?$/.test(host)
  return (local&&proto!=='https'?'http':'https')+'://'+host
 }
 if(valid(productionHost))return 'https://'+productionHost
 return 'http://localhost:3000'
}
