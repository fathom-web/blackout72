import { readdirSync, writeFileSync, statSync } from "node:fs";
const assets = readdirSync("dist", { recursive: true }).filter(
  (p) =>
    statSync("dist/" + p).isFile() &&
    !["gracht.webp", "momenten.webp", "delen.jpg"].includes(p),
);
writeFileSync(
  "dist/sw.js",
  `
const prefix='b72:'+self.registration.scope+':'
const version=prefix+'${Date.now()}'
const assets=${JSON.stringify(["./", ...assets])}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(assets)
 await cache.put('./sync',new Response(new Date().toLocaleString('nl-NL')))
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key)
 await clients.claim()
})()))
self.addEventListener('fetch',event=>{
 if(event.request.method==='GET'&&event.request.url.startsWith(self.registration.scope)){
 event.respondWith(caches.open(version).then(async cache=>{
  const hit=await cache.match(event.request,{ignoreVary:true})
  if(hit)return hit
  try{return await fetch(event.request)}
  catch(error){
    if(event.request.mode==="navigate"){
      const fallback=await cache.match(event.request,{ignoreSearch:true,ignoreVary:true})
      if(fallback)return fallback
    }
    throw error
  }
 }))
 }
})
`,
);
