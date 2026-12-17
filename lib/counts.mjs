import catalog from './catalog.json' with {type:'json'}
export const subtopics=id=>catalog[id]??[]
export const sizeFor=id=>subtopics(id).reduce((n,s)=>n+s.count,0)
export const format=n=>n.toLocaleString('en-UG')
export const bookTotal=Object.keys(catalog).reduce((n,id)=>n+sizeFor(id),0)
export function counts(rows){
 const topics=rows.length
 const total=rows.reduce((n,row)=>n+sizeFor(row.id),0)
 return {topics,total:format(total),free:format(topics*5),extra:format(total-topics*5)}
}
export function following(series,id){
 return subtopics(id).find(s=>s.series>series)?.series??null
}
export function titleFor(n,id){
 if(!n||n===30)return 'Free test'
 return subtopics(id).find(s=>s.series===n)?.title??'Earlier edition'
}
