import {promise} from '../lib/foundations.mjs'
import 'katex/dist/katex.min.css'
import '@fontsource-variable/plus-jakarta-sans'
import './style.css'
import './school.css'
import './operations.css'
export const metadata={icons:{icon:'/soma.svg'},title:'Soma Maths • Principal Mathematics',description:promise+'. Test yourself in S.5 and S.6 Principal Mathematics with Soma Maths Uganda.'}
export default function Layout({children}){return <html lang="en"><body>{children}</body></html>}
