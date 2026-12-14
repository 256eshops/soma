/* Network-only service worker: never cache learner data, authenticated pages or RPCs. */
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const request=event.request
 if(request.method!=='GET'||request.mode!=='navigate'||new URL(request.url).origin!==self.location.origin)return
 event.respondWith(fetch(request).catch(()=>new Response(
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Soma Maths · Offline</title><style>body{font:17px system-ui;color:#151f3c;background:#f6f8fc;padding:32px;max-width:560px;margin:auto}a{display:inline-block;color:white;background:#414ddc;padding:14px 20px;border-radius:12px;text-decoration:none}</style><h1>You are offline</h1><p>Reconnect to the internet to open Soma Maths and save your practice.</p><a href="/">Try again</a></html>',
  {status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}}
 )))
})
