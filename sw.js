const UPS=["https://74c146b38fc9f0d4-101-126-53-103.serveousercontent.com", "https://e9967b22c6f268aa-180-184-45-21.serveousercontent.com", "https://44eb495ef219ecb5-180-184-45-21.serveousercontent.com", "https://c44e7c43b06ffef9-101-126-50-144.serveousercontent.com"];
self.addEventListener("install",e=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",function(e){
  const req=e.request;
  let url;
  try{ url=new URL(req.url); }catch(err){ return; }
  if(url.origin!==self.location.origin) return;
  if(!(url.pathname.indexOf("/api")===0||url.pathname.indexOf("/hubs")===0)) return;
  const path=url.pathname+url.search;
  e.respondWith((async function(){
    let body=null;
    if(req.method!=="GET"&&req.method!=="HEAD"){
      try{ body=await req.arrayBuffer(); }catch(err){ body=null; }
    }
    let lastErr="";
    for(let i=0;i<UPS.length;i++){
      try{
        const init={method:req.method,headers:req.headers,mode:"cors",credentials:"omit",redirect:"follow",cache:"no-store"};
        if(body!==null){ init.body=body; init.duplex="half"; }
        const r=await fetch(UPS[i]+path,init);
        if(r.status<500) return r;
        lastErr="status "+r.status;
      }catch(err){ lastErr=String(err); }
    }
    return new Response(JSON.stringify({code:502,message:"tunnel offline",detail:lastErr}),{status:502,headers:{"Content-Type":"application/json","Access-Control-Allow-Origin":"*"}});
  })());
});
