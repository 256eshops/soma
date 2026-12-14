import test from 'node:test'
import assert from 'node:assert/strict'
import {questionShareUrl,questionPreview,previewHtml} from '../lib/question-preview.mjs'
import {quizFor,bank} from '../lib/topic-quiz.mjs'
const origin='https://soma.example'
test('every free question gets its own crawlable URL and preview',()=>{
 for(const id of Object.keys(bank))for(const [slot,item] of quizFor(id).entries()){
  const url=new URL(questionShareUrl(origin,item,id,0,slot))
  assert.equal(url.hash,'')
  assert.equal(url.searchParams.get('v'),'3')
  assert.equal(url.searchParams.has('q'),false)
  const p=questionPreview(url)
  assert.equal(p.hash,'#'+id+'/test/0/'+(slot+1))
  assert.ok(p.prompt)
  assert.ok(p.details)
  const html=previewHtml(p,url)
  assert.match(html,/property="og:title"/)
  assert.ok(html.includes('https://soma.example/share/free/'+id+'/'+(slot+1)+'/question.png'))
  assert.match(html,/property="og:image:type" content="image\/png"/)
  assert.match(html,/property="og:image:width" content="800"/)
  assert.match(html,/property="og:image:height" content="420"/)
  url.searchParams.set('q','forged free question')
  assert.equal(questionPreview(url).prompt,p.prompt)
 }
})
test('member preview contains only deliberately shared public question fields',()=>{
 const item={question:'Find x < 5 & solve.',options:['1','2','3'],answer:'SECRET',solution:'SECRET',entered:'SECRET',picked:'SECRET',ticket:'SECRET'}
 const url=new URL(questionShareUrl(origin,item,'T01',1,2))
 const p=questionPreview(url),html=previewHtml(p,url)
 assert.equal(p.hash,'#T01/test/1/3')
 assert.equal(p.prompt,item.question)
 assert.doesNotMatch(url.href+html,/SECRET/)
 assert.match(html,/Find x &lt; 5 &amp; solve\./)
 assert.match(html,/Tap to see answer and more questions/)
 assert.ok(html.includes('https://soma.example/share/preview.png?'))
 assert.match(html,/location\.replace\("\/#T01\/test\/1\/3"\)/)
})
test('reject invalid topic, series, slot and missing member prompt',()=>{
 for(const query of ['topic=T99&series=0&slot=1','topic=T01&series=22&slot=1','topic=T01&series=1&slot=4&q=Test','topic=T01&series=1&slot=1','topic=T01&series=0&slot=0']){
  assert.equal(questionPreview(new URL('/share/question?'+query,origin)),null)
 }
})

test('previous share URLs use the new image endpoint',()=>{
 const url=new URL('/share/question?topic=T05&series=0&slot=1&v=2',origin)
 const p=questionPreview(url)
 assert.ok(p)
 assert.ok(previewHtml(p,url).includes('https://soma.example/share/free/T05/1/question.png'))
})
