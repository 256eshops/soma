'use client'
import {useEffect,useState} from 'react'

export default function LaunchSplash(){
 const [ready,setReady]=useState(false)
 useEffect(()=>{setReady(true)},[])
 if(ready)return null
 return <div className="soma-launch" aria-hidden="true">
  <img src="/soma.svg" width="112" height="112" alt=""/>
  <strong>Soma Maths</strong>
  <span>Understand maths. Build confidence.</span>
 </div>
}
