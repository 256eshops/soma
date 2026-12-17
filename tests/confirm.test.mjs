import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {ask} from '../lib/confirm.mjs'

test('admin and learner actions avoid browser prompts',()=>{
 for(const name of readdirSync('app').filter(n=>n.endsWith('.jsx'))){
  // The PWA install event has its own prompt() method. It is not window.prompt().
  const source=readFileSync('app/'+name,'utf8')
  assert.doesNotMatch(name==='InstallBanner.jsx'?source.replace('await prompt.prompt()',''):source,/\b(confirm|alert|prompt)\s*\(/,name)
 }
})
test('normal and embedded confirmations require a single explicit approval',async()=>{
 for(const fallback of [true,false]){
  let active=null
  globalThis.window=new EventTarget()
  globalThis.document={
   getElementById:()=>active,body:{append:node=>{active=node}},
   createElement:()=>({
    children:[],append(...items){this.children.push(...items);this.firstChild=this.children[0]},
    focus(){},setAttribute(){},remove(){active=null},
    showModal(){if(fallback)throw Error('unavailable')}
   })
  }
  try{
   let submissions=0
   const grant=async()=>{if(await ask('Student','Grant access'))submissions++}
   const first=grant()
   await grant()
   assert.equal(submissions,0)
   active.children[2].children[0].onclick()
   await first
   assert.equal(submissions,0)
   const second=grant()
   const approve=active.children[2].children[1]
   approve.onclick();approve.onclick()
   await second
   assert.equal(submissions,1)
   const third=grant()
   window.dispatchEvent(new Event('soma-signout'))
   await third
   assert.equal(submissions,1)
   assert.equal(active,null)
  }finally{delete globalThis.document;delete globalThis.window}
 }
})
