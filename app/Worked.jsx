import PracticeVisual from './PracticeVisual'
import {useState} from 'react'
import {ChevronDown,MessageCircle,ClipboardCheck,CheckCircle2} from 'lucide-react'
import solutions from '../lib/solutions.json'
import {Formula,Maths} from './Maths'
import Sketch from './Sketch'

function WrittenGuide({id,solution,tasks,book}){
 const [checked,update]=useState([])
 const tank=!book&&id==='11a'
 const items=[
 ['Interpretation',tank?'Identify $2t$ as a rate in L/min and 0 to 3 minutes as the interval. The question asks for a volume.':solution.read],
 ['Generating ideas and choosing a method',tank?'Set up the definite integral with both limits, or use the area of the triangle.':solution.method],
 ['Connecting ideas and computing',tank?'Find the antiderivative, substitute both limits and subtract. A correct triangle calculation also works.':solution.calc],
 ['Coherent presentation',tank?'Label time and flow rate on your sketch. Show the calculation in order and give the volume in litres.':'Show the steps in order, define the symbols you introduce and include units where needed.'],
 ['Judgement',solution.conclusion]]
 return <details className="mark-guide">
  <summary>
   <ClipboardCheck size={20} aria-hidden="true"/>
   <span>NCDC-style marking guide</span>
   <ChevronDown size={19} aria-hidden="true"/>
  </summary>
  <div className="guide-checks">
  <p>Check what you showed on paper. Tick each part you can point to in your own work.</p>
  {items.map(([title,detail],j)=><label key={title}><input type="checkbox" checked={checked.includes(j)} onChange={e=>update(e.target.checked?[...checked,j]:checked.filter(x=>x!==j))}/><span><b>{title}</b><Maths>{detail}</Maths></span></label>)}
  <strong aria-live="polite">{checked.length===5?'All five checks recorded. Try explaining your method without the example.':'Next, check your work on '+items.find((_,i)=>!checked.includes(i))[0].toLowerCase()+'.'}</strong>
  {tasks&&<details className="quality-levels">
   <summary>How strong is my reasoning?</summary>
   <p>Compare all parts of your solution with these four practice levels.</p>
   <ol reversed>
    <li>You justified the method, calculated accurately and supported your decision with evidence.</li>
    <li>Your method is sound. A small omission or slip needs correcting.</li>
    <li>You identified useful facts but left a gap between the model and the conclusion.</li>
    <li>Start by naming the unknown and linking it to the given information.</li>
   </ol>
  </details>}
  <p className="small">Soma practice guidance only. The quiz scores the final answer. Your written method is self-assessed and carries no official mark.</p>
  </div>
 </details>
}
function Steps({lines}){
 return <div className="math-box">{lines.map((l,i)=><Formula block key={i} value={l}/>)}</div>
}
export default function Worked({item,picked,onExpand}){
 const [open,toggle]=useState(null)
 const solution=item.solution||solutions[item.code]
 const right=item.written?item.correct:picked===item.answer
 const comment=solution.steps?null:right&&item.tasks?'Cover the choices and explain how your working supports the decision.':right?((!item.sourceId&&item.code==='11a')?'You found the total volume. To show why, explain why the shaded region is a triangle and give your answer in litres.':solution.conclusion):solution.missteps[item.distractors.indexOf(picked)]
 const target='steps-'+item.code
 return <>
 <div className="quick-solution">
  <div role="status">
  <h3>{right&&<CheckCircle2 size={19}/>}{right?'Correct':'Answer'} · <Maths>{item.answer}</Maths></h3>
  {!solution.steps&&<p><Maths>{item.why}</Maths></p>}
  </div>
  <button aria-expanded={!!open} aria-controls={target} className="expand-steps" onClick={()=>{if(!open)onExpand?.();toggle(!open)}}>
   {open?'Hide step-by-step solution':'See step-by-step solution'}<ChevronDown size={19}/>
  </button>
 </div>
 <section id={target} hidden={!open} className="full-solution">
 {open&&solution.steps&&<>
  <div className="teacher-hint"><h4>Key idea</h4><p><Maths>{solution.method}</Maths></p></div>
  <ol className="worked-steps book-steps">
   {solution.steps.map(([heading,lines],i)=><li key={i}>
    <h3><Maths>{heading}</Maths></h3>
    {lines.map((line,j)=>line.startsWith('@')?
     <img key={j} loading="lazy" alt={item.title+' · '+heading} src={'data:image/webp;base64,'+line.slice(1)}/>:
     line.startsWith('=')?<Steps key={j} lines={[line.slice(1)]}/>:
     <p key={j}><Maths>{line}</Maths></p>)}
   </li>)}
  </ol>
  <div className="teacher-hint got-it"><h4>Check your reasoning</h4><p><Maths>{solution.check}</Maths></p></div>
  <WrittenGuide id={item.code} solution={solution} tasks={item.tasks} book/>
 </>}
 {open!==null&&!solution.steps&&<>
  {(!right||item.tasks||(!item.sourceId&&item.code==='11a'))&&<div className={'teacher-hint '+(right?'got-it':'')}><h4><MessageCircle size={17}/>{right?'Check your reasoning':item.written?'You entered ':'You chose '} {!right&&<Maths>{picked}</Maths>}</h4><p><Maths>{comment}</Maths></p></div>}
  <ol className="worked-steps">
   <li><h3>Read the question</h3><p><Maths>{solution.read}</Maths></p></li>
   <li><h3>{(!item.sourceId&&item.code==='11a')?'Turn the flow into a volume':'Choose the method'}</h3>
    <p><Maths>{solution.method}</Maths></p><Steps lines={solution.setup}/>
    {solution.extra&&<p><Maths>{solution.extra[0][1]}</Maths></p>}
    {!item.sourceId&&(item.visual?<PracticeVisual {...item.visual}/>:<Sketch id={item.code}/>)}
   </li>
   <li><h3>{(!item.sourceId&&item.code==='11a')?'Integrate and use both limits':'Work it out'}</h3>
    <p><Maths>{solution.calc}</Maths></p>
    <Steps lines={solution.math}/>
    {solution.extra?.slice(1).map(([heading,detail])=><details key={heading}><summary>{heading}</summary><p><Maths>{detail}</Maths></p></details>)}
   </li>
   <li><h3>Explain your answer</h3><p><Maths>{solution.conclusion}</Maths></p></li>
  </ol>
  <WrittenGuide id={item.code} solution={solution} tasks={item.tasks} book={!!item.sourceId}/>
 </>}
 </section>
 </>
}
