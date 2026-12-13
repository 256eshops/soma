import {useEffect,useState} from 'react'
import {Download,Plus,X,AlertCircle} from 'lucide-react'
import {api} from '../lib/api'
import {day,csv} from '../lib/operations.mjs'
export function useData(action,args,refresh){
 const [data,set]=useState(null),[err,error]=useState(''),[tick,retry]=useState(0)
 const key=JSON.stringify(args)
 useEffect(()=>{
  let current=true
  set(null);error('')
  api(action,JSON.parse(key)).then(v=>{if(current)set(v)}).catch(e=>{if(current)error(e.message)})
  return ()=>{current=false}
 },[action,key,refresh,tick])
 return [data,err?<div className="notice row" role="alert"><AlertCircle size={18}/>{err}<button onClick={()=>retry(tick+1)}>Retry</button></div>:<p role="status">Loading…</p>]
}
export const time=x=>x?new Date(x).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'Africa/Kampala'}):'Never'
export function Heading({title,sub,children}){return <div className="op-heading row"><div><h1>{title}</h1>{sub&&<p>{sub}</p>}</div><div className="op-tools">{children}</div></div>}
export function Period({days,set}){return <select aria-label="Reporting period" value={days} onChange={e=>set(+e.target.value)}>{[7,30,90,365].map(n=><option key={n} value={n}>Last {n} days</option>)}</select>}
export function DownloadCSV({rows,name}){
 function save(){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob(['\uFEFF',csv(rows)],{type:'text/csv;charset=utf-8'}))
  a.download='Soma-'+name+'-'+day(Date.now())+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 return <button type="button" className="plain" disabled={rows.length<2} onClick={save}><Download size={16}/>Export CSV</button>
}
export function Panel({title,tools,children}){
 return <section className="op-box">{title&&<div className="row op-box-title"><h2>{title}</h2>{tools}</div>}{children}</section>
}
export function Empty({children}){return <div className="op-empty">{children}</div>}
export function Badge({children,tone=''}){return <span className={'op-badge '+tone}>{children}</span>}
export function Stats({items}){
 return <div className="op-metrics">{items.map(([label,value,caption,Icon,action],i)=>{
 const Tag=action?'button':'div'
 return <Tag key={label} className={'op-metric tone'+i} onClick={action}><span>{Icon&&<i><Icon size={18}/></i>}{label}</span><strong>{value}</strong><small>{caption}</small></Tag>
 })}</div>
}
export function Add({open,set,label}){return <button onClick={()=>set(!open)}>{open?<X size={18}/>:<Plus size={18}/>}{open?'Close':label}</button>}
export function Find({value,set,placeholder}){return <input type="search" aria-label={placeholder} placeholder={placeholder} value={value} onChange={e=>set(e.target.value)}/>}
export function Filter({name,value,set,values}){
 return <select aria-label={name} value={value} onChange={e=>set(e.target.value)}><option value="">{name}</option>{values.map(v=><option key={v} value={v}>{v}</option>)}</select>
}
export function List({rows,empty='No matching records.',render}){
 const [count,more]=useState(20)
 return rows.length?<>{rows.slice(0,count).map(render)}{count<rows.length&&<button className="link" onClick={()=>more(count+20)}>Show more · {rows.length-count} remaining</button>}</>:<Empty>{empty}</Empty>
}
export function PersonSelect({students,value,optional=false}){
 return <label>Student<select required={!optional} name="person" defaultValue={value||''}><option value="">{optional?'No account linked':'Select student'}</option>{students.map(p=><option key={p.login} value={p.login}>{p.label} ({p.login})</option>)}</select></label>
}
export const fields=e=>Object.fromEntries(new FormData(e.currentTarget))
