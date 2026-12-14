import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {resumeQuestion} from '../lib/resume.mjs'

test('refresh restores last question for the same topic route only',()=>{
 const now=Date.now()
 const record={hash:'#T11/test/0/2',sourceHash:'#T11/test',at:now}
 assert.equal(resumeQuestion('#T11/test',record,now),'#T11/test/0/2')
 assert.equal(resumeQuestion('#T05/test',record,now),'#T05/test')
 assert.equal(resumeQuestion('#T11/test',record,now+8*86400000),'#T11/test')
 assert.equal(resumeQuestion('#T11/test/login',record,now),'')
})
test('next question is a local non-submit button and records the destination first',()=>{
 const code=readFileSync(new URL('../app/Topics.jsx',import.meta.url),'utf8')
 const next=code.split('\n').find(line=>line.includes('>Next question'))
 assert.ok(next)
 assert.match(next,/type="button"/)
 assert.match(next,/event.preventDefault\(\)/)
 assert.ok(next.indexOf('rememberPage(')<next.indexOf('setIndex(nextIndex)'))
})
test('document fetch retries transient failures once but not blocked responses',async()=>{
 const source=readFileSync(new URL('../public/sw.js',import.meta.url),'utf8')
 let calls=0,failures=[503,200]
 const context={URL,Response,AbortController,setTimeout,clearTimeout,fetch:async()=>{calls++;return new Response('',{status:failures.shift()})},self:{location:{origin:'https://somamath.agents256.com'},addEventListener(){}}}
 vm.createContext(context);vm.runInContext(source,context)
 assert.equal((await context.navigateOnline({})).status,200)
 assert.equal(calls,2)
 failures=[403];calls=0
 assert.equal((await context.navigateOnline({})).status,503)
 assert.equal(calls,1)
})
