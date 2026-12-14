import {bank} from '../../../../../../lib/topic-quiz.mjs'
import {questionPreview} from '../../../../../../lib/question-preview.mjs'
import {renderQuestionPng} from '../../../../../QuestionPreviewImage'

export const dynamic='force-static'
export const dynamicParams=false
export function generateStaticParams(){
 return Object.keys(bank).flatMap(topic=>Array.from({length:5},(_,i)=>({topic,slot:String(i+1)})))
}
export async function GET(_request,{params}){
 const {topic,slot}=await params
 const url=new URL('https://soma.invalid/share/question')
 url.searchParams.set('topic',topic);url.searchParams.set('series','0');url.searchParams.set('slot',slot)
 const p=questionPreview(url)
 if(!p)return new Response('Question not found',{status:404})
 return renderQuestionPng(p,0,Number(slot))
}
