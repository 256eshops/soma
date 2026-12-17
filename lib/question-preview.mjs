import titles from './list.json' with { type: 'json' }
import {quizFor} from './topic-quiz.mjs'
import {routeFor} from './access.mjs'
import {readable} from './share.mjs'

const topicNames=new Map(titles.filter(([id])=>/^T\d{2}$/.test(id)))
const clean=(text,max)=>String(text||'').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,max)
function previewText(item){
 const details=[]
 if(item.tasks)details.push(...item.tasks.map((task,i)=>String.fromCharCode(97+i)+') '+readable(task)))
 if(item.pick)details.push(item.pick.split('. ')[0])
 if(item.options)details.push(...item.options.map((option,i)=>String.fromCharCode(65+i)+'. '+readable(option)))
 else if(item.unit)details.push('Give your answer in '+item.unit+'.')
 return {prompt:clean(readable(item.question),700),details:clean(details.join(' · '),500)}
}
function valid(id,series,number){
 const hash='#'+id+'/test/'+series+'/'+number
 return topicNames.has(id)&&routeFor(hash)?hash:null
}
export function questionShareUrl(origin,item,id,series,slot){
 const number=slot+1
 if(!valid(id,series,number))throw Error('Invalid question')
 const url=new URL('/share/question',origin)
 url.searchParams.set('topic',id)
 url.searchParams.set('series',String(series))
 url.searchParams.set('slot',String(number))
 url.searchParams.set('v','4')
 // Member questions are private in the backend; explicitly sharing one publishes
 // only its prompt and displayed choices, never the key, session or working.
 if(series){
  const {prompt,details}=previewText(item)
  url.searchParams.set('q',prompt)
  if(details)url.searchParams.set('d',details)
 }
 return url.href
}
export function questionPreview(url){
 const params=url.searchParams,id=params.get('topic'),series=params.get('series'),slot=params.get('slot')
 if(!id||series===null||slot===null||!/^\d+$/.test(series)||!/^\d+$/.test(slot))return null
 const hash=valid(id,series,slot)
 if(!hash)return null
 const topic=topicNames.get(id)
 let text
 if(series==='0'){
  const item=quizFor(id)[Number(slot)-1]
  if(!item)return null
  text=previewText(item)
 }else{
  const prompt=clean(params.get('q'),700),details=clean(params.get('d'),500)
  if(!prompt)return null
  text={prompt,details}
 }
 return {...text,topic,hash}
}
const escape=text=>String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export function previewHtml(preview,url){
 const e=escape,target='/'+preview.hash
 const description=['Tap to see answer and more questions',preview.topic,preview.details].filter(Boolean).join(' · ')
 const canonical=new URL('/share/question',url.origin)
 for(const key of ['topic','series','slot'])canonical.searchParams.set(key,url.searchParams.get(key))
 canonical.searchParams.set('v',url.searchParams.get('v')==='2'?'2':'4')
 if(url.searchParams.get('series')!=='0'){
  canonical.searchParams.set('q',preview.prompt)
  if(preview.details)canonical.searchParams.set('d',preview.details)
 }
 const free=url.searchParams.get('series')==='0'
 const image=new URL(free?'/share/free/'+url.searchParams.get('topic')+'/'+url.searchParams.get('slot')+'/question.png':'/share/preview.png',url.origin)
 if(!free)image.search=canonical.search
 image.searchParams.set('v','4')
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><title>'+e(preview.prompt)+' | Soma Maths</title><meta name="description" content="'+e(description)+'"><meta property="og:type" content="website"><meta property="og:site_name" content="Soma Maths"><meta property="og:title" content="'+e(preview.prompt)+'"><meta property="og:description" content="'+e(description)+'"><meta property="og:url" content="'+e(canonical.href)+'"><meta property="og:image" content="'+e(image.href)+'"><meta property="og:image:secure_url" content="'+e(image.href)+'"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="800"><meta property="og:image:height" content="420"><meta property="og:image:alt" content="'+e(preview.prompt)+'"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+e(preview.prompt)+'"><meta name="twitter:description" content="'+e(description)+'"><meta name="twitter:image" content="'+e(image.href)+'"></head><body><main><p>Soma Maths · '+e(preview.topic)+'</p><h1>'+e(preview.prompt)+'</h1><p>'+e(preview.details)+'</p><p><a href="'+e(target)+'">Tap to see answer and more questions</a></p></main><script>location.replace('+JSON.stringify(target)+')</script></body></html>'
}
