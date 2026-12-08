var C='rayan-lib-v8';
var SHELL=['./','./index.html','./app.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png','./og-cover.jpg','./audio/reading.mp3','./data/manifest.json','./data/fav.json'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(C).then(function(c){
    return Promise.all(SHELL.map(function(u){return c.add(new Request(u,{cache:'reload'})).catch(function(){})}));
  }).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==C}).map(function(k){return caches.delete(k)}));
  }).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET')return;
  var url=new URL(req.url);
  if(url.origin!==location.origin)return;
  if(url.pathname.indexOf('/data/c/')>=0||url.pathname.indexOf('/data/e/')>=0){
    e.respondWith(caches.open(C).then(function(c){
      return c.match(req).then(function(hit){
        var net=fetch(req).then(function(r){if(r&&r.status===200)c.put(req,r.clone());return r}).catch(function(){return hit});
        return hit||net;
      });
    }));
    return;
  }
  e.respondWith(caches.match(req).then(function(hit){
    return hit||fetch(req).then(function(r){
      if(r&&r.status===200&&r.type==='basic'){var cl=r.clone();caches.open(C).then(function(c){c.put(req,cl)})}
      return r;
    }).catch(function(){return caches.match('./index.html')});
  }));
});
