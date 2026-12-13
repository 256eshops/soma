import test from 'node:test'
import assert from 'node:assert/strict'
import {issueStudent,invitation} from '../lib/invitation.mjs'
test('student logins and passkeys meet database rules',()=>{
 const people=[]
 for(let i=0;i<100;i++){
  const x=issueStudent(people)
  assert.match(x.login,/^soma[2-9]{5}$/)
  assert.match(x.password,/^[abcdefghijkmnpqrstuvwxyz23456789]{8}$/)
  assert.equal(x.student_code,true)
  assert.ok(!people.some(p=>p.login===x.login))
  people.push(x)
 }
})
test('invitation includes both credentials, a clean URL and repeat sign-in instructions',()=>{
 const x=issueStudent(),message=invitation({...x,label:'PRIVATE'},'https://example.org')
 for(const part of [x.login,x.password,'https://example.org','Student passkey','each time'])assert.ok(message.includes(part))
 assert.ok(!message.includes('PRIVATE'))
})
