const CACHE='dof-shell-v27';
const CORE=['./','./index.html','./styles.css','./platform.css','./platform.js','./dof-assist-fallback.js','./manifest.webmanifest','./artists.html','./market.html','./market.js','./vip.html','./blog.html','./auth.html','./auth.js','./supabase-config.js','./dashboard.html','./dashboard.js','./community-dashboard.html','./community-dashboard.js','./artists.js','./artist-store.html','./artist-store.js','./magazine.html','./learn.html','./community.html','./community.js','./editor.html','./editor.js','./editorial.js','./article.html','./article.js','./photo-stories.html','./interviews.html','./tutorials.html','./behind-the-image.html','./reviews.html','./photo-essays.html','./resources.html','./opinion.html','./topic-page.js','./images/market-demo-coast.svg','./images/market-demo-botanical.svg','./images/market-demo-architecture.svg','./images/market-demo-studio.svg','./images/market-demo-avatar.svg'];
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(CORE);await self.skipWaiting()})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)));await self.clients.claim()})()));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||new URL(event.request.url).origin!==location.origin)return;
  const isPage=event.request.mode==='navigate'||/\\.html$/i.test(new URL(event.request.url).pathname);
  if(isPage){
    event.respondWith((async()=>{try{const response=await fetch(event.request);if(response.ok){const cache=await caches.open(CACHE);await cache.put(event.request,response.clone())}return response}catch(error){return (await caches.match(event.request))||caches.match('./index.html')}})());
    return;
  }
  event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy))}return response}).catch(()=>caches.match('./index.html'))));
});