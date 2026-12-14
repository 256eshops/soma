import test from 'node:test'
import assert from 'node:assert/strict'
import {sanitizeAnalyticsEvent,learningEvent} from '../lib/analytics.mjs'
test('strip user-entered data and fragments from analytics URLs',()=>{
 const event={type:'pageview',url:'https://somamath.agents256.com/?ticket=private#T11/test/0/2'}
 assert.deepEqual(sanitizeAnalyticsEvent(event),{type:'pageview',url:'https://somamath.agents256.com/'})
 assert.equal(sanitizeAnalyticsEvent({url:'https://somamath.agents256.com/share/question?q=private&d=private'}).url,'https://somamath.agents256.com/share/question')
 assert.equal(sanitizeAnalyticsEvent({url:'https://somamath.agents256.com/api/private'}),null)
 assert.equal(sanitizeAnalyticsEvent({url:'invalid'}),null)
})
test('question events contain only bounded curriculum identifiers',()=>{
 assert.deepEqual(learningEvent('T11',0,1),{topic:'T11',series:0,question:2})
 assert.equal(learningEvent('student@example.com',0,1),null)
 assert.equal(learningEvent('T11',1,3),null)
 assert.equal(learningEvent('T11',22,0),null)
})
