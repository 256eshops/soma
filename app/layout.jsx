import {promise} from '../lib/foundations.mjs'
import 'katex/dist/katex.min.css'
import '@fontsource-variable/plus-jakarta-sans'
import './style.css'
import './school.css'
import './operations.css'
export const metadata={manifest:'/manifest.webmanifest',applicationName:'Soma Maths',appleWebApp:{capable:true,title:'Soma Maths',statusBarStyle:'default'},icons:{icon:'/soma.svg',apple:[{url:'/pwa/icon/180',sizes:'180x180',type:'image/png'}]},title:'Soma Maths • Principal Mathematics',description:promise+'. Test yourself in S.5 and S.6 Principal Mathematics with Soma Maths Uganda.'}
export const viewport={themeColor:'#414ddc'}
export default function Layout({children}){return <html lang="en"><body>{children}</body></html>}
