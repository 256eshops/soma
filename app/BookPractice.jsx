import {useEffect,useRef,useState} from 'react'
import {chaptersFor,stopsFor,stopViews,BOOK_HASH,OFFSET} from '../lib/reading.mjs'
import {reference} from '../lib/chapters.mjs'
import {BookOpen,ChevronLeft,ChevronRight} from 'lucide-react'

// A local File is retained only for this tab. It is never sent to the school.
let currentBook
function closeBook(){currentBook?.destroy();currentBook=undefined}
if(typeof window!=='undefined')window.addEventListener('soma-signout',closeBook)
async function loadBook(file){
 if(file.size>12000000) throw Error('Choose the March 2026 PDF used by this chapter guide.')
 const bytes=await file.arrayBuffer()
 const digest=await crypto.subtle.digest('SHA-256',bytes)
 const hash=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')
 if(hash!==BOOK_HASH)throw Error('This edition has a different page layout. Use the 1,086-page March 2026 PDF or follow the printed page references below.')
 const pdf=await import('pdfjs-dist/legacy/build/pdf.mjs')
 pdf.GlobalWorkerOptions.workerSrc=new URL('pdfjs-dist/legacy/build/pdf.worker.min.mjs',import.meta.url).toString()
 return pdf.getDocument({data:bytes,isEvalSupported:false,enableXfa:false,useSystemFonts:true}).promise
}
function Sheet({book,view}){
 const ref=useRef(null)
 const [status,set]=useState('Opening page…')
 const {page,top=0,bottom=1000,left=0,right=1000}=view
 useEffect(()=>{
  let active=true,job
  async function render(){
   const source=await book.getPage(page+OFFSET)
   if(!active)return
   const viewport=source.getViewport({scale:window.innerWidth<640?1.8:2.5})
   const el=ref.current
   el.width=Math.ceil((right-left)*viewport.width/1000)
   el.height=Math.max(1,Math.ceil((bottom-top)*viewport.height/1000))
   job=source.render({canvasContext:el.getContext('2d'),viewport,transform:[1,0,0,1,-left*viewport.width/1000,-top*viewport.height/1000]})
   await job.promise
   if(active)set('')
  }
  render().catch(()=>{if(active)set('Could not display this page. Open the printed page in your PDF reader.')})
  return ()=>{active=false;job?.cancel()}
 },[book,page,top,bottom,left,right])
 return <div className="book-sheet">{status&&<p role="status">{status}</p>}<canvas hidden={!!status} ref={ref} aria-label={'Textbook extract on printed page '+page}/></div>
}
export default function BookPractice({topic,back,choose}){
 const [book,setBook]=useState(currentBook),[error,warn]=useState(''),[busy,loading]=useState(false)
 const [chapter,select]=useState(0),[i,jump]=useState(0),[show,reveal]=useState(false),[page,read]=useState(null)
 const [zoom,magnify]=useState(false)
 const ranges=chaptersFor(topic.id),ch=ranges[chapter],list=stopsFor(ch)
 const views=page?[{page}]:stopViews(ch,i,show),view=views[0]
 const move=k=>{jump(k);read(null);reveal(false);magnify(false)}
 async function open(e){
  const file=e.target.files?.[0]
  if(!file)return
  e.target.value=''
  loading(true);warn('')
  try{currentBook=await loadBook(file);setBook(currentBook)}
  catch(e){warn(e.message)}finally{loading(false)}
 }
 return <article className="card book-practice">
  <button className="link" onClick={back}>‹ Back to test</button>
  <h2><BookOpen size={23}/> {topic.title}</h2>
  <p className="small">{reference(topic.id)}</p>
  {!book?<><h3>Practise with your copy</h3>
   <p>Open your copy to browse {list.length} question and solution shortcuts in this chapter. You can also turn through every page. Your file stays on this device.</p>
   <label>Choose the March 2026 PDF<input type="file" accept=".pdf,application/pdf" disabled={busy} onChange={open}/></label>
   {busy&&<p role="status">Matching your edition…</p>}
   {error&&<p role="alert">{error}</p>}
   <p>Using a printed copy? Start on page <b>{ch.practice}</b>. Cover the solution until you have written your own steps.</p>
  </>:<>
  <div className="book-tools"><select aria-label="Textbook section" value={chapter} onChange={e=>{select(+e.target.value);move(0)}}>{ranges.map((c,k)=><option key={k} value={k}>{c.label}</option>)}</select>
  <select aria-label="Practice shortcut" value={page?'page':i} onChange={e=>e.target.value==='page'?read(view.page):move(+e.target.value)}>
   <option value="page">Full pages</option>
   {list.map(([p],k)=><option value={k} key={k}>Practice {k+1} · p. {p}</option>)}
  </select></div>
  {!!ch.shortcuts?.length&&<label className="jump-section">More from this chapter
   <select aria-label="Jump to examples or exercises" value={page&&ch.shortcuts.some(([p])=>p===page)?page:''} onChange={e=>{read(+e.target.value||null);reveal(false);magnify(false)}}>
    <option value="">Choose a page</option>
    {ch.shortcuts.map(([p,label])=><option value={p} key={p}>{label} · p. {p}</option>)}
   </select>
  </label>}
  <div className="row"><b>{page?'Full page':show?'Printed solution':'Try it on paper'} · p. {view.page}</b><button className="link" onClick={()=>magnify(!zoom)}>{zoom?'Fit':'Zoom in'}</button></div>
  <div className={zoom?'book-zoom':''}>{views.map(v=><Sheet book={book} key={JSON.stringify(v)} view={v}/>)}</div>
  {view.page===12&&topic.id==='T01'&&<p>Correction for the electricity item. 300 × 1.12³ rounds to 421.48 kWh.</p>}
  {!page?<><div className="test-actions"><button onClick={()=>reveal(!show)}>{show?'Back to question':'See printed solution'}</button>
  <button className="plain" onClick={()=>read(view.page)}>Full page</button></div>
  <div className="row"><button className="link" onClick={()=>move(i-1)} disabled={!i}><ChevronLeft size={16}/>Previous</button><span>{i+1} / {list.length}</span><button className="link" onClick={()=>move(i+1)} disabled={i+1===list.length}>Next<ChevronRight size={16}/></button></div></>:<>
  <div className="book-tools"><button disabled={page<=ch.start} className="plain" aria-label="Previous page" onClick={()=>read(page-1)}>‹</button>
  <select aria-label="Printed page" value={page} onChange={e=>read(+e.target.value)}>{Array.from({length:ch.end-ch.start+1},(_,k)=><option key={k} value={k+ch.start}>Page {k+ch.start}</option>)}</select>
  <button disabled={page>=ch.end} className="plain" aria-label="Next page" onClick={()=>read(page+1)}>›</button></div>
  <button className="link" onClick={()=>read(null)}>Return to practice {i+1}</button></>}
  <p className="small">These shortcuts come from the printed layout. Use Full pages for missing lines, diagrams and exercises without a paired solution. Printed answers may contain errors and do not count towards your score.</p>
  <button className="plain" onClick={back}>Return to practice</button>
  <button className="link" onClick={()=>{closeBook();setBook(null)}}>Close PDF</button>
  </>}
 </article>
}
