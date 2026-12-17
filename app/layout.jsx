import {headers} from 'next/headers'
import LaunchSplash from './LaunchSplash'
import SomaAnalytics from './SomaAnalytics'
import {SITE_NAME,SITE_TITLE,SITE_DESCRIPTION,SOCIAL_IMAGE,SOCIAL_ALT,BRAND_COLOUR,splashAssets,siteOrigin} from '../lib/brand.mjs'
import 'katex/dist/katex.min.css'
import '@fontsource-variable/plus-jakarta-sans'
import './style.css'
import './school.css'
import './operations.css'
import './student.css'
import './eclipse.css'
import './liquid.css'

export async function generateMetadata(){
 const h=await headers()
 const origin=siteOrigin(h.get('host'),h.get('x-forwarded-proto'),process.env.VERCEL_PROJECT_PRODUCTION_URL)
 const image=new URL(SOCIAL_IMAGE,origin).href
 return {
  metadataBase:new URL(origin),
  title:SITE_TITLE,description:SITE_DESCRIPTION,applicationName:SITE_NAME,
  manifest:'/manifest.webmanifest',referrer:'strict-origin',
  icons:{icon:[{url:'/favicon.ico',sizes:'32x32'},{url:'/favicon.svg',type:'image/svg+xml',sizes:'any'},{url:'/pwa/icon/32',type:'image/png',sizes:'32x32'},{url:'/pwa/icon/48',type:'image/png',sizes:'48x48'}],apple:[{url:'/pwa/icon/180',sizes:'180x180',type:'image/png'}]},
  appleWebApp:{capable:true,title:SITE_NAME,statusBarStyle:'default',startupImage:splashAssets().map(({href,media})=>({url:href,media}))},
  openGraph:{type:'website',siteName:SITE_NAME,title:SITE_TITLE,description:SITE_DESCRIPTION,url:origin+'/',images:[{url:image,width:1200,height:630,type:'image/png',alt:SOCIAL_ALT}]},
  twitter:{card:'summary_large_image',title:SITE_TITLE,description:SITE_DESCRIPTION,images:[{url:image,alt:SOCIAL_ALT}]}
 }
}
export const viewport={themeColor:BRAND_COLOUR}
export default function Layout({children}){return <html lang="en" suppressHydrationWarning>
 <head><script dangerouslySetInnerHTML={{__html:`(() => {
   let mode
   try { mode = localStorage.getItem('soma.theme') } catch {}
   document.documentElement.dataset.theme = mode === 'dark' || (mode !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light'
 })()`}}/></head>
 <body><LaunchSplash/>{children}<SomaAnalytics/></body></html>}
