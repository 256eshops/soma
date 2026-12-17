'use client'
import {useEffect,useRef,useState} from 'react'
import {Moon,Sun} from 'lucide-react'
import {BRAND_COLOUR} from '../lib/brand.mjs'

const key='soma.theme'
function apply(mode){
 document.documentElement.dataset.theme=mode
 document.querySelector('meta[name="theme-color"]')?.setAttribute('content',mode==='dark'?'#0e0e0f':BRAND_COLOUR)
}

export default function ThemeSwitch(){
 const [dark,setDark]=useState(false)
 const preference=useRef(null)
 useEffect(()=>{
  const system=matchMedia('(prefers-color-scheme: dark)')
  try{preference.current=localStorage.getItem(key)}catch{}
  function sync(){
   const mode=preference.current==='dark'||preference.current==='light'?preference.current:system.matches?'dark':'light'
   apply(mode)
   setDark(mode==='dark')
  }
  function storage(event){
   if(event.key===key||event.key===null){preference.current=event.newValue;sync()}
  }
  sync()
  system.addEventListener('change',sync)
  window.addEventListener('storage',storage)
  return ()=>{
   system.removeEventListener('change',sync)
   window.removeEventListener('storage',storage)
  }
 },[])
 function toggle(){
  const mode=dark?'light':'dark'
  preference.current=mode
  try{localStorage.setItem(key,mode)}catch{}
  apply(mode)
  setDark(!dark)
 }
 return <button type="button" role="switch" aria-checked={dark} aria-label="Dark mode"
   title={dark?'Use light mode':'Use dark mode'} className="theme-switch" onClick={toggle}>
   <Sun size={16}/><Moon size={16}/>
 </button>
}
