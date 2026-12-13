import sections from './sections.json' with {type:'json'}
import chapters from './reader.json' with {type:'json'}
// Page numbers are printed page numbers. The PDF includes 32 preliminary pages.
export const OFFSET=32
export const BOOK_HASH='595aba05dcc5ea5a0675441fe4cdec4d99497d301a95553df28812c6e300ddd8'
export function chaptersFor(id){
 const ranges=[{label:'Chapter '+Number(id.slice(1)),shortcuts:sections[id]||[],...chapters[id]}]
 if(id==='T08')ranges.push({label:'Extra dynamics questions',...chapters.T30})
 ranges.push({label:'Revision papers',...chapters.T28})
 return ranges
}
export function stopsFor(ch){
 return ch.pages.filter(([p])=>p>=ch.practice)
}
export function stopViews(ch,i,show){
 const list=stopsFor(ch)
 const [q,y,a,z,right]=list[i]
 const next=list[i+1]
 const separate=['Chapter 22','Chapter 24','Revision papers'].includes(ch.label)
 const p=show?a:q
 const top=right?y:show?z:y
 const tail=show&&separate?next?.slice(2,4):next?.slice(0,2)
 let end=!show&&!right&&!separate?[a,z]:tail
 // Both revision papers put an answer section after the final question.
 // End that question before the section begins, including across papers.
 if(separate&&!show){
  const boundary=ch.label==='Revision papers'?(q<1004?[999,815]:[1010,82]):[list[0][2],82]
  if(!end||end[0]>boundary[0]||end[0]===boundary[0]&&end[1]>boundary[1])end=boundary
 }
 if(show&&ch.label==='Revision papers'&&i===4)end=[1003,82]
 if(show&&ch.label==='Chapter 6'&&q===155&&y>700&&y<730)end=[155,808]
 const last=end?.[0]??(separate&&!show?a:ch.end)
 const views=[]
 for(let k=p;k<=Math.min(last,p+3);k++){
  const from=k===p?top:82
  const to=end&&end[0]===k?end[1]:932
  if(to<=from+5)continue
  views.push({page:k,top:Math.max(60,from-2),bottom:to,left:right&&show?505:90,right:right&&!show?500:910})
 }
 return views
}
