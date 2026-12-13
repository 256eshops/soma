import {useState} from 'react'
import {questions,skills,check,score,teaching} from '../lib/diagnostic.mjs'
import {CheckCircle2,Printer} from 'lucide-react'
export default function Health({go,db,act,busy}){
 const [state,set]=useState(()=>JSON.parse(sessionStorage.getItem('quiz')||'{"n":0,"a":{}}'))
 const {a,n,retry,focus}=state,s=score(a),weak=focus??s.indexOf(Math.min(...s)),i=retry?weak+6:n,q=questions[i],v=a[i]||{}
 function change(delta){const d={...state,...delta};set(d);sessionStorage.setItem('quiz',JSON.stringify(d))}
 function update(d){change({a:{...a,[i]:{...v,skip:false,...d}}})}
 function next(skip){change({n:retry?7:n+1,retry:false,a:{...a,[i]:{...v,skip}}});window.scrollTo(0,0)}
 function opts(name,options){return options.map((o,j)=><label className={'option '+(v[name]===j?'picked':'')} key={o}><input required type="radio" name={name} checked={v[name]===j} onChange={()=>update({[name]:j})}/>{o}</label>)}
 if(n<6||retry)return <form className="card narrow" key={i} onSubmit={e=>{e.preventDefault();next(false)}}>
 <div className="row"><b className="eyebrow">{retry?'Try a different question':'Question '+(n+1)+' of 6'}</b><button type="button" className="link" onClick={()=>go('Overview')}>Save & exit</button></div>
 <progress max={6} value={retry?6:n+1}/><h2>{q[1]}</h2><p>{q[2]}</p>{q[10]?.map(x=><div key={x} className="numbers">{x}</div>)}
 <h4>Which method would you start with?</h4>{opts('method',q[3])}
 {v.method!=null&&<><div className="grid">{q[5].map((t,j)=><label key={t}>{t}<input type="number" step="any" min="0" required value={v[j]??''} onChange={e=>update({[j]:e.target.value})}/></label>)}</div>{q[7]&&<><h4>Your recommendation</h4>{opts('choice',q[7])}</>}</>}
 <div className="row actions">{n>0&&!retry?<button type="button" className="plain" onClick={()=>change({n:n-1})}>Back</button>:<span/>}<button type="button" className="link" onClick={()=>next(true)}>I’m unsure</button><button disabled={v.method==null}>{retry?'Check my answer':n===5?'See results':'Continue'}</button></div></form>
 return <div className="narrow"><section className="card"><div className="row"><b className="eyebrow">Your Maths Health Check</b><button className="plain" onClick={()=>window.print()}><Printer size={17}/> Print</button></div><h2>{s.reduce((x,y)=>x+y,0)} of 6 correct</h2><p>Each topic has two questions. Skips are gaps in the evidence. This short check is not an exam grade.</p>
 {skills.map((name,j)=><div key={j} className="split"><div className="row"><b>{name}</b><button className="link" onClick={()=>change({focus:j,n:6})}>{s[j]}/2 · Review</button></div><progress value={s[j]} max={2}/>{[j,j+3].map(k=><details key={k}><summary>{questions[k][1]} · {check(questions[k],a[k])}</summary><p>{questions[k][9]}</p></details>)}</div>)}
 {db?.me.kind==='student'?<button disabled={busy} onClick={()=>act('health',{scores:s},'Saved to your dashboard')}>Save my results</button>:!db&&<button className="plain" onClick={()=>go('Sign in')}>Sign in to save results</button>}</section>
 <section className="card lilac"><b className="eyebrow">{skills[weak]} · Mini lesson</b><h2>{teaching[weak][0]}</h2><p>{teaching[weak][1]}</p>{a[weak+6]?<div className="notice"><b>{check(questions[weak+6],a[weak+6])}</b><p>{questions[weak+6][9]}</p></div>:<button onClick={()=>change({retry:true,focus:weak})}>Try it on your own</button>}</section>
 <section className="card"><h3>Practise the next step</h3><p>Learn to plan, calculate and justify a decision over seven days.</p><button onClick={()=>go('Scenario course')}>Explore the course</button> <button className="plain" onClick={()=>{sessionStorage.removeItem('quiz');set({n:0,a:{}})}}>Clear & restart</button></section></div>
}
