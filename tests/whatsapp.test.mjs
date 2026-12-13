import test from 'node:test'
import assert from 'node:assert/strict'
import {enquiryLinks} from '../lib/whatsapp.mjs'

function draft(plan,amount,topic){
 const links=enquiryLinks({plan,amount,enabled:true,username:'Private',score:4},topic)
 const url=new URL(links.chat)
 assert.equal(url.origin+url.pathname,'https://wa.me/256709888227')
 assert.deepEqual([...url.searchParams.keys()],['text'])
 assert.equal(url.hash,'')
 const text=url.searchParams.get('text')
 assert.doesNotMatch(text,/Private|score|undefined/)
 assert.match(text,/How can I get started\?$/)
 for(const [link,destination] of [[links.app,'whatsapp://send'],[links.web,'https://web.whatsapp.com/send']]){
  const route=new URL(link)
  assert.equal(link.split('?')[0],destination)
  assert.deepEqual([...route.searchParams],[['phone','256709888227'],['text',text]])
  assert.equal(route.hash,'')
 }
 return text
}
test('each WhatsApp message identifies the exact product and access period',()=>{
 assert.match(draft('practice',10000),/Practice Pass at UGX 10,000 for 30 days/)
 assert.match(draft('essential',20000),/From Failing to Excelling” at UGX 20,000 for 30 days/)
 assert.match(draft('course',10000),/From story to solution” at UGX 10,000 for 7 days/)
})
test('updated UGX prices and optional topics survive URL encoding',()=>{
 const topic='Functions & graphs + 5% #1?'
 const text=draft('essential',23500,topic)
 assert.ok(text.includes('UGX 23,500'))
 assert.ok(text.includes(topic))
 assert.ok(draft('practice',12000,topic).includes(topic))
 assert.ok(!draft('course',10000,topic).includes(topic))
 assert.ok(!draft('practice',10000).includes('start with'))
})
test('closed, retired, unknown and malformed offers cannot open purchase chats',()=>{
 for(const plan of ['mark','guided','toString','missing'])assert.equal(enquiryLinks({plan,enabled:true,amount:10000}),null)
 assert.equal(enquiryLinks({plan:'practice',enabled:false,amount:10000}),null)
 assert.equal(enquiryLinks(),null)
 for(const amount of [0,-1,undefined,NaN])assert.equal(enquiryLinks({plan:'essential',enabled:true,amount}),null)
})
