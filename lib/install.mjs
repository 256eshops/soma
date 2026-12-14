export const DISMISS_MS=24*60*60*1000
export const DISMISS_KEY='soma-install-dismissed'
export function mobilePlatform(ua='',platform='',touchPoints=0){
 if(/iPhone|iPad|iPod/i.test(ua)||(platform==='MacIntel'&&touchPoints>1))return 'ios'
 if(/Android/i.test(ua))return 'android'
 return ''
}
export const embeddedBrowser=ua=>/FBAN|FBAV|Instagram|WhatsApp|Line\/|TikTok|; wv\)/i.test(ua||'')
export function installedMode(nav,match){
 return nav.standalone===true||match('(display-mode: standalone)').matches||match('(display-mode: fullscreen)').matches||match('(display-mode: minimal-ui)').matches
}
export function recentlyDismissed(value,now=Date.now()){
 const time=Number(value)
 return Number.isFinite(time)&&time>0&&now>=time&&now-time<DISMISS_MS
}
export function ownInstalledApp(apps,origin){
 return Array.isArray(apps)&&apps.some(app=>{
  if(app.platform!=='webapp')return false
  try{return !!(app.id&&new URL(app.id,origin).href===new URL('/',origin).href)||!!(app.url&&new URL(app.url,origin).href===new URL('/manifest.webmanifest',origin).href)}catch{return false}
 })
}
