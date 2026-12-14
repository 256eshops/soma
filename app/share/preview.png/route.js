import {questionPreview} from '../../../lib/question-preview.mjs'
import {renderQuestionPng} from '../../QuestionPreviewImage'

export const dynamic='force-dynamic'
export const runtime='nodejs'
export async function GET(request){
 const url=new URL(request.url),p=questionPreview(url)
 if(!p)return new Response('Question not found',{status:404})
 return renderQuestionPng(p,Number(url.searchParams.get('series')),Number(url.searchParams.get('slot')))
}
