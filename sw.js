'use strict';
// Offline cache contains only immutable EP files. Team sites and personal records never enter it.
const scope = self.registration.scope;
const prefix = 'ep.training.web:' + scope + ':';
const cacheName = prefix + 'demo-be48aa4e9ec324ee24227d';
const files = ["EP-Training-EN-Competition.mp4","EP-Training-EN-Competition.srt","EP-ZH-live.mp4","EP-ZH-meals.mp4","EP-ZH-morning.mp4","EP-ZH-report.mp4","EP-ZH-season.mp4","EP-ZH-speed.mp4","EP-ZH-strength.mp4","Music-Credits.md","app.webmanifest","demo.html","ep-180.png","ep-192.png","ep-512.png","ep-frames-en.js","ep-frames-zh.js","ep-mark.svg","ep-mask.png","ep-speed.js","index.html","local.css","local.js","preview.jpg","viewer-nav.css","viewer-nav.js","快捷启动.html","部署指南.html"];
const index = new URL('index.html', scope).href;
const known = new Set(files.map(path=>new URL(path, scope).href));
self.addEventListener('install', event=>{
    event.waitUntil((async()=>{
        const cache=await caches.open(cacheName);
        try {
            // Keep the number of simultaneous media requests bounded on mobile networks.
            for(let offset=0;offset<files.length;offset+=6){
                const group=files.slice(offset,offset+6);
                await Promise.all(group.map(async path=>{
                    const request = new Request(new URL(path,scope),{cache:'reload',credentials:'omit',redirect:'error'});
                    const response=await fetch(request);
                    if(response.status!==200 || response.type!=='basic')throw new Error('Missing offline resource');
                    const type=response.headers.get('Content-Type')||'';
                    if((!path.endsWith('.html') && /^text\/html/i.test(type)) || (path.endsWith('.mp4') && !/^video\/mp4/i.test(type)))throw new Error('Unexpected server response');
                    await cache.put(request,response);
                }));
            }
            if((await cache.keys()).length!==files.length)throw new Error('Incomplete cache');
        }catch(err){await caches.delete(cacheName);throw err}
    })())
});
self.addEventListener('activate', event=>{
    event.waitUntil((async()=>{
        for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name);
        await self.clients.claim()
    })())
});
async function rangeResponse(res,range){
    const bytes=await res.blob(),size=bytes.size;
    const m=/^bytes=(\d*)-(\d*)$/.exec(range);
    const reject=()=>new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
    if(!m||!(m[1]||m[2]))return reject();
    let a=m[1]?Number(m[1]):Math.max(0,size-Number(m[2]));
    let b=m[1]&&m[2]?Math.min(size-1,Number(m[2])):size-1;
    if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||a>b||a>=size)return reject();
    return new Response(bytes.slice(a,b+1,'video/mp4'),{status:206,statusText:'Partial Content',headers:{
        'Content-Type':'video/mp4','Content-Length':String(b-a+1),'Accept-Ranges':'bytes','Content-Range':'bytes '+a+'-'+b+'/'+size
    }})
}
self.addEventListener('fetch',event=>{
    const req=event.request;
    if(req.method!=='GET')return;
    const url=new URL(req.url);url.search='';url.hash='';
    const key=url.href===scope?index:url.href;
    if(!known.has(key))return;
    event.respondWith((async()=>{
        const cache=await caches.open(cacheName);
        const res=await cache.match(key,{ignoreVary:true});
        if(!res)return fetch(req);
        const r=req.headers.get('Range');
        if (r && key.endsWith('.mp4'))return rangeResponse(res,r);
        return res
    })())
});
