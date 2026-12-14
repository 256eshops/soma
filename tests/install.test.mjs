import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {mobilePlatform,embeddedBrowser,installedMode,recentlyDismissed,ownInstalledApp,DISMISS_MS} from '../lib/install.mjs'
test('mobile platforms include iPad desktop mode but not ordinary desktop',()=>{
 assert.equal(mobilePlatform('Android'), 'android')
 assert.equal(mobilePlatform('iPhone'), 'ios')
 assert.equal(mobilePlatform('Macintosh','MacIntel',5), 'ios')
 assert.equal(mobilePlatform('Macintosh','MacIntel',0), '')
 assert.equal(embeddedBrowser('Android; wv) WhatsApp'),true)
})
test('hide prompts when standalone or own PWA is detected',()=>{
 const match=q=>({matches:q==='(display-mode: standalone)'})
 assert.equal(installedMode({},match),true)
 assert.equal(installedMode({standalone:true},()=>({matches:false})),true)
 assert.equal(installedMode({},()=>({matches:false})),false)
 assert.equal(ownInstalledApp([{platform:'webapp',url:'/manifest.webmanifest'}],'https://soma.example'),true)
 assert.equal(ownInstalledApp([{platform:'webapp',url:'https://other.example/manifest.webmanifest'}],'https://soma.example'),false)
 assert.equal(ownInstalledApp([{platform:'play',id:'/'}],'https://soma.example'),false)
})
test('dismissal expires after 24 hours',()=>{
 assert.equal(recentlyDismissed(1000,1000+DISMISS_MS-1),true)
 assert.equal(recentlyDismissed(1000,1000+DISMISS_MS),false)
 assert.equal(recentlyDismissed(null,1000),false)
})
test('manifest supports standalone and mandatory mobile icon sizes',()=>{
 const m=JSON.parse(readFileSync(new URL('../public/manifest.webmanifest',import.meta.url),'utf8'))
 assert.equal(m.display,'standalone')
 assert.equal(m.start_url,'/')
 for(const size of ['192x192','512x512'])assert.ok(m.icons.some(i=>i.sizes===size&&i.type==='image/png'&&i.purpose==='any'))
 assert.ok(m.icons.some(i=>i.purpose==='maskable'))
 assert.equal(m.related_applications[0].platform,'webapp')
})
