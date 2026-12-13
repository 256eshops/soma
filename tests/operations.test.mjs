import test from 'node:test'
import assert from 'node:assert/strict'
import {pages,day,csv,ledger,percent,bins} from '../lib/operations.mjs'
test('Permissions determine staff navigation',()=>{
 assert.deepEqual(pages({kind:'analyst',permissions:['report']}),['Analytics'])
 assert.deepEqual(pages({kind:'custom',permissions:['roster','finance']}),['People','Finance'])
 assert.deepEqual(pages({kind:'admin',rotate:true,permissions:['roles']}),[])
 assert.deepEqual(pages({kind:'parent'}),['Learners'])
})
test('Reports use Kampala midnight and handle an empty school',()=>{
 assert.equal(day('2026-12-01T21:00:00Z'),'2026-12-02')
 assert.equal(percent(0,0),'—')
 assert.equal(bins([],90).length,13)
})
test('Ledger keeps only effective transactions in totals',()=>{
 const recorded=new Date().toISOString(),r={recorded,amount:10000}
 const {income,spent}=ledger({receipts:[r,{...r,reversed:recorded}],costs:[{...r,voided:recorded}]},30)
 assert.equal(income,10000)
 assert.equal(spent,0)
})
test('CSV protects leading formulas and escapes quotes',()=>{
 assert.equal(csv([['=1','a"b']]),'"\'=1","a""b"')
})
