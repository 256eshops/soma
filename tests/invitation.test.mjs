import test from 'node:test'
import assert from 'node:assert/strict'
import {issueStudent,invitation} from '../lib/invitation.mjs'
test('student logins and temporary credentials meet database rules',()=>{
 const people=[]
 for(let i=0;i<100;i++){
  const x=issueStudent(people)
  assert.match(x.login,/^soma[2-9]{8}$/)
  assert.match(x.password,/^[a-z2-9]{4}(-[a-z2-9]{4}){3}$/)
  assert.ok(!people.some(p=>p.login===x.login))
  people.push(x)
 }
})
test('invitation includes both credentials, a clean URL and rotation instructions',()=>{
 const x=issueStudent(),message=invitation({...x,label:'PRIVATE'},'https://example.org')
 for(const part of [x.login,x.password,'https://example.org','15 characters'])assert.ok(message.includes(part))
 assert.ok(!message.includes('PRIVATE'))
})
