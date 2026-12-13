import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {planNames} from '../lib/access.mjs'
import {cash} from '../lib/whatsapp.mjs'
const require=createRequire(import.meta.url)
const swc=require('next/dist/build/swc')
require.extensions['.jsx']=(mod,filename)=>{
 const {code}=swc.transformSync(readFileSync(filename,'utf8'),{filename,jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}})
 mod._compile(code,filename)
}
const {Admissions}=require('../app/Business.jsx')
const order={id:'example',person:'soma12345',plan:'essential',amount:20000,created:'2026-12-13T11:00:00Z',until_at:'2099-01-12T11:00:00Z',handled:'2026-12-13T12:00:00Z'}
function render(orders,people=[{kind:'student',enabled:true,label:'Example learner',login:order.person}]){
 return renderToStaticMarkup(React.createElement(Admissions,{db:{orders,people,prices:[{plan:'essential',amount:20000}]},names:planNames,cash,me:{permissions:['enrol']}}))
}
test('Enrolments renders after the first successful direct activation',()=>{
 assert.match(render([]),/No matching requests/)
 const html=render([{...order,status:'complimentary'}])
 for(const label of ['Example learner (soma12345)','Soma Maths','Ends 2099-01-12','Revoke','active'])assert.ok(html.includes(label),label)
})
test('Enrolments handles pending, closed and unlinked records',()=>{
 const pending=render([{...order,status:'requested',until_at:null}],[])
 assert.match(pending,/Approve/)
 assert.match(pending,/soma12345/)
 for(const status of ['declined','revoked','expired','cancelled'])assert.match(render([{...order,status}]),new RegExp('>'+status+'<'))
})
