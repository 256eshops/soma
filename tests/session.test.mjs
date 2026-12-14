import test from 'node:test'
import assert from 'node:assert/strict'
import {getTicket,saveTicket,clearTicket,isSessionInvalid,SESSION_KEY} from '../lib/session.mjs'
function store(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}}
test('persistent login survives app restart and explicit logout clears it',()=>{
 global.window={localStorage:store(),sessionStorage:store()}
 saveTicket('ticket-a')
 assert.equal(getTicket(),'ticket-a')
 window.sessionStorage=store()
 assert.equal(getTicket(),'ticket-a')
 assert.equal(clearTicket('other-ticket'),false)
 assert.equal(getTicket(),'ticket-a')
 assert.equal(clearTicket('ticket-a'),true)
 assert.equal(getTicket(),'')
 window.sessionStorage.setItem(SESSION_KEY,'old-ticket')
 assert.equal(getTicket(),'')
 delete global.window
})
test('migrate legacy tab ticket once without resurrecting it after logout',()=>{
 global.window={localStorage:store(),sessionStorage:store()}
 window.sessionStorage.setItem(SESSION_KEY,'legacy')
 assert.equal(getTicket(),'legacy')
 assert.equal(window.localStorage.getItem(SESSION_KEY),'legacy')
 assert.equal(window.sessionStorage.getItem(SESSION_KEY),null)
 clearTicket()
 assert.equal(getTicket(),'')
 delete global.window
})
test('network failure does not invalidate authentication',()=>{
 assert.equal(isSessionInvalid(new Error('Sign in again')),true)
 assert.equal(isSessionInvalid(new Error('Failed to fetch')),false)
 assert.equal(isSessionInvalid(new Error('The operation timed out')),false)
})
