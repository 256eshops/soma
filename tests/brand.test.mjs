import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {siteOrigin,splashAssets,SOCIAL_IMAGE,SITE_TITLE} from '../lib/brand.mjs'

test('metadata uses absolute HTTPS URLs for deployed websites',()=>{
 assert.equal(siteOrigin('soma.example','https'),'https://soma.example')
 assert.equal(siteOrigin('localhost:3000','http'),'http://localhost:3000')
 assert.equal(siteOrigin('bad.example/path','https','soma.example'),'https://soma.example')
 assert.equal(new URL(SOCIAL_IMAGE,siteOrigin('soma.example','https')).href,'https://soma.example/social/soma-v2.png?v=3')
 assert.match(SITE_TITLE,/Soma Maths/)
})
test('Apple splash images match physical pixel sizes',()=>{
 const assets=splashAssets()
 assert.ok(assets.some(a=>a.size==='1170x2532'&&a.media.includes('390px')))
 assert.ok(assets.some(a=>a.size==='1536x2048'&&a.media.includes('768px')))
 for(const a of assets){
  assert.equal(a.href,'/pwa/splash/'+a.size)
  assert.match(a.media,/orientation: portrait/)
 }
})
test('root metadata includes social previews and app icons',()=>{
 const layout=readFileSync(new URL('../app/layout.jsx',import.meta.url),'utf8')
 assert.match(layout,/openGraph:/)
 assert.match(layout,/summary_large_image/)
 assert.match(layout,/startupImage:/)
 assert.match(layout,/favicon\.ico/)
 assert.match(layout,/LaunchSplash/)
})
