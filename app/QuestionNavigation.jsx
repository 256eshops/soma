import {useEffect,useId,useRef,useState} from 'react'
import {Check,ChevronDown,CircleCheck,Layers3,ListOrdered,LockKeyhole,RotateCcw,Search,X} from 'lucide-react'
import {subtopics,titleFor} from '../lib/counts.mjs'
import {FREE_COUNT} from '../lib/topic-quiz.mjs'

function Picker({anchor,heading,items,selected,questions,onClose,onPick}){
 const dialog=useRef(null),list=useRef(null),id=useId()
 const [query,search]=useState(''),[filter,setFilter]=useState('All')
 const text=query.trim().toLowerCase()
 const matches=items.filter(item=>{
  if(filter==='Unanswered'&&item.result)return false
  if(filter==='Review'&&item.result!=='Review')return false
  if(/^\d+$/.test(text)&&!text.startsWith('0'))return String(item.value+1).startsWith(text)
  return !text||[item.title,item.source].some(s=>s?.toLowerCase().includes(text))
 })
 useEffect(()=>{
  const el=dialog.current
  const overflow=document.body.style.overflow
  document.body.style.overflow='hidden'
  function position(){
   const rect=anchor.getBoundingClientRect()
   const width=Math.min(window.innerWidth-32,Math.max(rect.width,questions?406:340))
   const above=rect.top>window.innerHeight-rect.bottom&&window.innerHeight-rect.bottom<340
   el.style.setProperty('--picker-width',width+'px')
   el.style.setProperty('--picker-left',Math.max(16,Math.min(window.innerWidth-width-16,questions?rect.right-width:rect.left))+'px')
   el.style.setProperty('--picker-edge',Math.max(8,above?window.innerHeight-rect.top:rect.bottom)+8+'px')
   el.classList.toggle('above',above)
  }
  position()
  el.showModal()
  const current=list.current.querySelector('[aria-current]')
  current?.focus({preventScroll:true})
  current?.scrollIntoView({block:'nearest'})
  window.addEventListener('resize',position)
  return ()=>{
   window.removeEventListener('resize',position)
   el.close()
   document.body.style.overflow=overflow
   if(anchor.isConnected)anchor.focus({preventScroll:true})
  }
 },[anchor,questions])
 function keys(e){
  if(!['ArrowDown','ArrowUp','Home','End','Enter'].includes(e.key))return
  const rows=Array.from(list.current.querySelectorAll('button'))
  const i=rows.indexOf(e.target)
  if(e.target.tagName==='INPUT'){
   if(e.key==='Enter'&&rows.length){e.preventDefault();rows[0].click();return}
   if(!['ArrowDown','ArrowUp'].includes(e.key))return
  }else if(i<0||e.key==='Enter')return
  e.preventDefault()
  const next=e.key==='Home'?0:e.key==='End'?rows.length-1:e.key==='ArrowUp'?(i<=0?rows.length-1:i-1):(i+1)%rows.length
  rows[next]?.focus()
 }
 return <dialog className="practice-picker" ref={dialog} aria-labelledby={id} onKeyDown={keys}
  onCancel={onClose} onClick={e=>{if(e.target===dialog.current)onClose()}}>
  <div className="picker-body">
   <div className="picker-heading"><h3 id={id}>{heading}</h3><button type="button" className="link" aria-label="Close menu" onClick={onClose}><X size={20}/></button></div>
   {questions&&<>
    <div className="picker-search"><Search size={17}/><input type="search" placeholder="Search by title or number" aria-label="Search questions" value={query} onChange={e=>{search(e.target.value);list.current.scrollTop=0}}/></div>
    <div className="picker-filters" role="group" aria-label="Filter questions">
     {['All','Unanswered','Review'].map(name=><button className="picker-filter" type="button" key={name} aria-pressed={filter===name} onClick={()=>{setFilter(name);list.current.scrollTop=0}}>{name}</button>)}
    </div>
   </>}
   <div className="picker-list" ref={list}>
    {matches.map(item=><button key={item.value} type="button" className="picker-row"
     aria-current={item.value===selected?'true':undefined}
     onClick={()=>{onClose();if(item.value!==selected)onPick(item.value)}}>
     {questions&&<span className="picker-number">{item.value+1}</span>}
     <span className="picker-name">{item.title}
      <small>{questions?item.source:item.count+' questions'}</small>
     </span>
     {item.result&&<span className={item.result==='Correct'?'picker-good':'picker-miss'}>{item.result==='Correct'?<CircleCheck size={15}/>:<RotateCcw size={14}/>}{item.result}</span>}
     {item.locked&&<span className="picker-lock"><LockKeyhole size={14}/>Pass</span>}
     {selected===item.value&&<Check size={17} strokeWidth={2.6}/>}
    </button>)}
    {!matches.length&&<p role="status">{text?'No matching questions.':filter==='Review'?'No mistakes to review.':'You’ve answered every question.'}</p>}
   </div>
  </div>
 </dialog>
}

export default function QuestionNavigation({topic,series,questions,current,answers,total,busy,member,onSeries,onQuestion}){
 const [menu,setMenu]=useState(null)
 const count=questions.length,answered=answers.filter(Boolean).length,missed=answered-total
 const picking=menu?.kind==='Question'
 function trigger(kind,Icon,value){
  return <button type="button" className="picker-trigger" disabled={busy} aria-haspopup="dialog" aria-expanded={menu?.kind===kind}
   onClick={e=>setMenu({kind,anchor:e.currentTarget})}>
   <Icon size={20}/><span><small>{kind}</small><b>{value}</b></span><ChevronDown size={17}/>
  </button>
 }
 return <div className="practice-navigation">
  <div className="picker-controls">
   {trigger('Subtopic',Layers3,titleFor(series,topic))}
   {trigger('Question',ListOrdered,(current+1)+' of '+count)}
  </div>
  <div className="practice-tally" aria-live="polite">
   <span><b>{answered} of {count}</b> answered</span>
   <span className="picker-good"><CircleCheck size={15}/>{total} correct</span>
   <span className="picker-miss"><RotateCcw size={14}/>{missed} to review</span>
  </div>
  <div className="answer-meter" role="progressbar" aria-label="Questions answered" aria-valuenow={answered} aria-valuemin={0} aria-valuemax={count}>
   <span style={{width:100*total/count+'%'}}/><span style={{width:100*missed/count+'%'}}/>
  </div>
  {menu&&<Picker anchor={menu.anchor} heading={picking?'Choose a question':'Choose a subtopic'}
   selected={picking?current:series} questions={picking} onClose={()=>setMenu(null)} onPick={picking?onQuestion:onSeries}
   items={picking?questions.map((q,i)=>({
    value:i,title:q.title,source:q.sourceId.startsWith('E')?'Example '+q.sourceId.slice(1):'Question '+q.sourceId.slice(1),
    result:answers[i]?(q.answer===answers[i]?'Correct':'Review'):null
   })):[{value:0,title:'Free test',count:FREE_COUNT},...subtopics(topic).map(s=>({value:s.series,title:s.title,count:s.count,locked:!member}))]}/>}
 </div>
}
