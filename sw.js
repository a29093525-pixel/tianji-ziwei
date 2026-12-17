var CACHE="timer-202612171400";
self.addEventListener("install",function(e){self.skipWaiting()});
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
  /* 先給快取馬上打開，背景再更新快取，開啟不卡網路 */
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(function(cached){
    var network=fetch(e.request).then(function(resp){
      if(resp&&resp.ok){
        var copy=resp.clone();
        caches.open(CACHE).then(function(c){c.put(e.request,copy)});
      }
      return resp;
    }).catch(function(){return cached});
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
