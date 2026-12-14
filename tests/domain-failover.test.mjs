import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {safeResumeHash} from '../lib/resume.mjs'

const source=readFileSync(new URL('../public/sw.js',import.meta.url),'utf8')
const context={URL,Response,AbortController,setTimeout,clearTimeout,self:{addEventListener(){}}}
vm.createContext(context)
vm.runInContext(source,context)
const recover=(href,record)=>vm.runInContext('recoveryTarget(href,record)',vm.createContext({...context,href,record}))
test('recovery keeps the exact share path and deliberately public query fields',()=>{
 const u=context.recoveryTarget('https://somamath.vercel.app/share/question?topic=T05&series=0&slot=1&v=3&token=private',null)
 assert.equal(u,'https://somamath.agents256.com/share/question?topic=T05&series=0&slot=1&v=3')
})
test('recovery remembers the current question rather than the first question',()=>{
 const record={hash:'#T05/test/0/3',sourceHash:'#T05/test',page:'Topics',at:Date.now()}
 assert.equal(context.recoveryTarget('https://somamath.vercel.app/#T05/test',record),'https://somamath.agents256.com/#T05/test/0/3')
 assert.equal(context.recoveryTarget('https://somamath.vercel.app/#T11/test',record),'https://somamath.agents256.com/#T11/test')
 assert.equal(context.recoveryTarget('https://somamath.vercel.app/',record),'https://somamath.agents256.com/#T05/test/0/3')
})
test('only old origin can fail over, and unsafe routes are not forwarded',()=>{
 assert.equal(context.recoveryTarget('https://somamath.agents256.com/#T05/test',null),null)
 assert.equal(context.recoveryTarget('https://unrelated.example/',null),null)
 assert.equal(context.recoveryTarget('https://somamath.vercel.app/?token=secret#private',null),'https://somamath.agents256.com/')
 assert.equal(safeResumeHash('#T05/test/0/3'),'#T05/test/0/3')
 assert.equal(safeResumeHash('#T05/test/login'),'')
})
test('remembered public non-topic page is restored without credentials',()=>{
 const record={hash:'',sourceHash:'',page:'Scenario course',at:Date.now()}
 assert.equal(context.recoveryTarget('https://somamath.vercel.app/',record),'https://somamath.agents256.com/?resume=Scenario+course')
})
