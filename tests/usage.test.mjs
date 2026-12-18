import test from 'node:test'
import assert from 'node:assert/strict'
import {pageEvent,questionEvent} from '../lib/analytics.mjs'
import {accountStatus,accessSummary,csv} from '../lib/operations.mjs'
import {invitation} from '../lib/invitation.mjs'
import {subtopics} from '../lib/counts.mjs'

test('activity carries screen and topic only, excluding sign-in and arbitrary navigation input',()=>{
 const flow={id:'T01',action:'test',search:'private',person:'user',password:'secret',slot:2}
 assert.deepEqual(pageEvent('Topics',flow),{event:'page',page:'Practice',topic:'T01'})
 assert.deepEqual(pageEvent('People',flow),{event:'page',page:'People'})
 assert.deepEqual(pageEvent('Topics',{action:'menu',id:'T29'}),{event:'page',page:'Topic menu'})
 assert.equal(pageEvent('Topics',{...flow,login:true}),null)
 assert.equal(pageEvent('Sign in'),null)
 assert.equal(pageEvent('Account?s=secret'),null)
})
test('activity translates free positions and validates paid sets against the catalogue',()=>{
 assert.deepEqual(questionEvent('question','T01',0,4),{event:'question',topic:'T01',series:30,slot:4})
 assert.equal(questionEvent('question','T01',0,5),null)
 assert.equal(questionEvent('answer','T01',0,1),null)
 assert.equal(questionEvent('solution','T01',1,1),null)
 for(let i=1;i<=27;i++){
  const topic='T'+String(i).padStart(2,'0')
  for(const {series,count} of subtopics(topic)){
   assert.deepEqual(questionEvent('solution',topic,series,count-1),{event:'solution',topic,series,slot:count-1})
   assert.equal(questionEvent('question',topic,series,count),null)
  }
 }
})
test('account status distinguishes first login, rotation, locks and suspension',()=>{
 const now=Date.parse('2026-12-18T00:00Z')
 let p={enabled:true,rotate:true}
 assert.equal(accountStatus(p,now),'Awaiting sign-in')
 p.last_seen='2026-12-17'
 assert.equal(accountStatus(p,now),'Password change due')
 p.rotate=false
 p.locked='2026-12-19'
 assert.equal(accountStatus(p,now),'Locked')
 assert.equal(accountStatus(p,now+86400000),'Active')
 assert.equal(accountStatus({...p,enabled:false},now),'Suspended')
})
test('access summary uses Kampala expiry dates and excludes expired plans',()=>{
 const now=Date.parse('2026-12-18T00:00Z')
 const p={member:'2026-12-17',practice_until:'2026-12-20T22:00Z'}
 assert.equal(accessSummary(p,now),'Practice to 2026-12-21')
 assert.equal(accessSummary({...p,member:'2026-12-22',course:'2026-12-25'},now),'School to 2026-12-22 · Course to 2026-12-25')
 assert.equal(accessSummary(p,now+86400000*5),'Free practice')
})
test('staff invitations explain mandatory rotation and directory exports protect formula cells',()=>{
 const text=invitation({kind:'teacher',login:'teacher',password:'temporary sample'},'https://example.org')
 assert.match(text,/Temporary password: temporary sample/)
 assert.match(text,/Change this password on your first sign-in/)
 assert.doesNotMatch(text,/passkey/)
 assert.equal(csv([['=SUM(A1)','@name']]),'"\'=SUM(A1)","\'@name"')
})
