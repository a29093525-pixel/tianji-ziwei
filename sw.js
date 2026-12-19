var CACHE="timer-202612191320";
self.addEventListener("install",function(e){
  /* 第一次載入就把整個計時器存好，加入主畫面後沒網路也能打開 */
  e.waitUntil(caches.open(CACHE).then(function(c){
    return c.addAll(["./","./index.html","./manifest.webmanifest","./icon.svg"]);
  }).then(function(){return self.skipWaiting()}));
});
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}));
  }).then(function(){return self.clients.claim()}));
});
self.addEventListener("fetch",function(e){
  if(e.request.method!=="GET")return;
  var url=new URL(e.request.url);
  if(url.origin!==self.location.origin)return;
  /* 版本檔永遠走網路，自動更新才查得到新版 */
  if(url.pathname.endsWith("/version.txt"))return;
  /* 開頁先走網路拿新版，拿不到才用快取，避免舊版跟新版本號打架一直跳頁 */
  if(e.request.mode==="navigate"||url.pathname.endsWith("/index.html")||url.pathname.endsWith("/")){
    e.respondWith(fetch(e.request).then(function(resp){
      if(resp&&resp.ok){var copy=resp.clone();caches.open(CACHE).then(function(c){c.put("./index.html",copy)})}
      return resp;
    }).catch(function(){return caches.match("./index.html")}));
    return;
  }
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(function(cached){
    var network=fetch(e.request).then(function(resp){
      if(resp&&resp.ok){
        var copy=resp.clone();
        caches.open(CACHE).then(function(c){c.put(e.request,copy)});
      }
      return resp;
    }).catch(function(){
      if(cached)return cached;
      if(e.request.mode==="navigate")return caches.match("./index.html");
      return Response.error();
    });
    return cached||network;
  }));
});
self.addEventListener("notificationclick",function(e){
  e.notification.close();
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(function(list){
    for(var i=0;i<list.length;i++){if("focus" in list[i])return list[i].focus()}
    if(clients.openWindow)return clients.openWindow("./");
  }));
});
