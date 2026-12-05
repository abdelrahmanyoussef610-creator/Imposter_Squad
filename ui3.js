/* ui3 - welcome greeting, sign-in identify, rating flow, sign-in notice */
(function(){
  var W='https://rex-ai.abdelrahmanyoussef610-d05.workers.dev';
  var TEST=false;
  try{ TEST=new URLSearchParams(location.search).get('t')==='1' }catch(e){}
  function ar(){return (document.documentElement.getAttribute('lang')||'ar')==='ar'}
  function did(){
    var k='isq_did',v=null;
    try{v=localStorage.getItem(k)}catch(e){}
    if(!v){v='d'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);try{localStorage.setItem(k,v)}catch(e){}}
    return v;
  }
  function card(u,k){
    try{
      if(document.getElementById('isqRate'))return;
      var isAr=ar();
      var wrap=document.createElement('div');
      wrap.id='isqRate';
      wrap.setAttribute('dir',isAr?'rtl':'ltr');
      var adEl=document.getElementById('ad-slot-bottom');var adH=adEl?Math.round(adEl.getBoundingClientRect().height):0;wrap.style.cssText='position:fixed;left:0;right:0;bottom:'+adH+'px;z-index:9998;padding:16px 14px 18px;background:linear-gradient(180deg,#1b2340,#12172B);border-top-left-radius:22px;border-top-right-radius:22px;box-shadow:0 -12px 40px rgba(0,0,0,.55);font-family:Cairo,system-ui,sans-serif;color:#EAF0FF;transform:translateY(105%);transition:transform .35s cubic-bezier(.2,1,.3,1)';
      var stars='';
      for(var i=1;i<=5;i++)stars+='<button data-s="'+i+'" style="background:none;border:0;font-size:30px;line-height:1;padding:2px 4px;cursor:pointer;color:#3a4468">★</button>';
      wrap.innerHTML=
        '<div style="display:flex;gap:10px;align-items:flex-start">'+
          '<div style="font-size:24px">🕵️</div>'+
          '<div style="flex:1;font-size:14px;line-height:1.55">'+
            (isAr?'عجبتك اللعبة؟ قيّمها من ١ لـ ٥ نجوم، ولو حابب زوّد أصحابك من زرار 👥 اللي فوق':
                   'Liked the game? Rate it from 1 to 5 stars, and add your friends with the 👥 button up top')+
          '</div>'+
          '<button id="isqRateX" style="background:none;border:0;color:#8b97c2;font-size:20px;line-height:1;cursor:pointer">×</button>'+
        '</div>'+
        '<div id="isqStars" style="display:flex;justify-content:center;gap:6px;margin:10px 0 4px">'+stars+'</div>'+
        '<div id="isqThanks" style="text-align:center;font-size:13px;color:#8fe3a8;min-height:18px"></div>';
      document.body.appendChild(wrap);
      requestAnimationFrame(function(){wrap.style.transform='translateY(0)'});
      function close(){
        wrap.style.transform='translateY(105%)';
        setTimeout(function(){try{wrap.remove()}catch(e){}},380);
      }
      wrap.querySelector('#isqRateX').addEventListener('click',close);
      var row=wrap.querySelector('#isqStars');
      row.querySelectorAll('button').forEach(function(b){
        b.addEventListener('click',function(){
          var n=+b.dataset.s;
          row.querySelectorAll('button').forEach(function(x){x.style.color=(+x.dataset.s<=n)?'#F4C542':'#3a4468'});
          try{localStorage.setItem(k,String(n))}catch(e){}
          var all={};try{all=JSON.parse(localStorage.getItem('isq_ratings')||'{}')}catch(e){}
          all[k]=n;try{localStorage.setItem('isq_ratings',JSON.stringify(all))}catch(e){}
          if(!TEST){
            try{fetch(W+'/rating',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({deviceId:did(),rating:n,userId:(u&&u.uid)||'',name:(u&&u.displayName)||''}),keepalive:true,mode:'cors'}).catch(function(){})}catch(e){}
          }
          var t=wrap.querySelector('#isqThanks');
          t.textContent=ar()?('شكراً! '+n+' من ٥ ⭐'):('Thanks! '+n+' out of 5 ⭐');
          setTimeout(close,1800);
        });
      });
    }catch(e){}
  }
  window.isqShowRating=function(){card({uid:'preview'},'isq_rate_preview')};
  function onSignedIn(u){
    try{
      var sess='isq_sess_'+u.uid;
      if(sessionStorage.getItem(sess))return;
      sessionStorage.setItem(sess,'1');
      if(!TEST){
        try{
          fetch(W+'/identify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({deviceId:did(),name:u.displayName||'',email:u.email||'',picture:u.photoURL||''}),keepalive:true,mode:'cors'}).catch(function(){});
        }catch(e){}
      }
      var k='isq_rate_'+u.uid;
      var done=null;try{done=localStorage.getItem(k)}catch(e){}
      if(done)return;
      setTimeout(function(){card(u,k)},1400);
    }catch(e){}
  }
  try{
    var orig=window.fbSync;
    if(typeof orig==='function'){
      window.fbSync=function(u){
        var r=orig.apply(this,arguments);
        try{if(u&&u.uid)onSignedIn(u)}catch(e){}
        return r;
      };
    }
  }catch(e){}
  function notice(){}
  try{
    var oh=window.home;
    if(typeof oh==='function'){
      window.home=function(){var r=oh.apply(this,arguments);setTimeout(notice,60);return r};
    }
    document.addEventListener('click',function(){setTimeout(notice,80)},true);
    setTimeout(notice,1500);
  }catch(e){}
  function welcome(){
    try{
      if(TEST)return;
      var seen=null;try{seen=localStorage.getItem('isq_welc')}catch(e){}
      if(seen)return;
      var fu=(typeof window.fbUser==='function')?window.fbUser():null;
      var nm=(fu&&fu.displayName)?String(fu.displayName):'';
      fetch(W+'/welcome',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({deviceId:did(),name:nm,lang:ar()?'ar':'en'}),keepalive:true,mode:'cors'})
        .then(function(r){return r.json()})
        .then(function(j){
          if(j&&j.greeting){
            try{localStorage.setItem('isq_welc','1')}catch(e){}
            var g=String(j.greeting);
            setTimeout(function(){try{if(typeof window.hbMsg==='function')window.hbMsg(g)}catch(e){}},1200);
          }
        }).catch(function(){});
    }catch(e){}
  }
  /* live presence: once on load, every 60s while visible, and on becoming visible */
  var PRESENCE_URL=W+'/ping',presenceTimer=null;
  function pingPresence(){
    if(TEST)return;
    try{fetch(PRESENCE_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({deviceId:did()}),keepalive:true}).catch(function(){})}catch(e){}
  }
  function startPresence(){
    pingPresence();
    if(presenceTimer)clearInterval(presenceTimer);
    presenceTimer=setInterval(function(){if(document.visibilityState==='visible')pingPresence()},60000);
  }
  try{
    document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')pingPresence()});
    startPresence();
  }catch(e){}
  try{setTimeout(welcome,2200)}catch(e){}
})();
/* ui3 - welcome greeting, sign-in identify, rating flow, sign-in notice */
(function(){
  var W='https://rex-ai.abdelrahmanyoussef610-d05.workers.dev';
  var TEST=false;
  try{ TEST=new URLSearchParams(location.search).get('t')==='1' }catch(e){}
  function ar(){return (document.documentElement.getAttribute('lang')||'ar')==='ar'}
  function did(){
    var k='isq_did',v=null;
    try{v=localStorage.getItem(k)}catch(e){}
    if(!v){v='d'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);try{localStorage.setItem(k,v)}catch(e){}}
    return v;
  }
  function card(u,k){
    try{
      if(document.getElementById('isqRate'))return;
      var isAr=ar();
      var wrap=document.createElement('div');
      wrap.id='isqRate';
      wrap.setAttribute('dir',isAr?'rtl':'ltr');
      var adEl=document.getElementById('ad-slot-bottom');var adH=adEl?Math.round(adEl.getBoundingClientRect().height):0;wrap.style.cssText='position:fixed;left:0;right:0;bottom:'+adH+'px;z-index:9998;padding:16px 14px 18px;background:linear-gradient(180deg,#1b2340,#12172B);border-top-left-radius:22px;border-top-right-radius:22px;box-shadow:0 -12px 40px rgba(0,0,0,.55);font-family:Cairo,system-ui,sans-serif;color:#EAF0FF;transform:translateY(105%);transition:transform .35s cubic-bezier(.2,1,.3,1)';
      var stars='';
      for(var i=1;i<=5;i++)stars+='<button data-s="'+i+'" style="background:none;border:0;font-size:30px;line-height:1;padding:2px 4px;cursor:pointer;color:#3a4468">★</button>';
      wrap.innerHTML=
        '<div style="display:flex;gap:10px;align-items:flex-start">'+
          '<div style="font-size:24px">🕵️</div>'+
          '<div style="flex:1;font-size:14px;line-height:1.55">'+
            (isAr?'عجبتك اللعبة؟ قيّمها من ١ لـ ٥ نجوم، ولو حابب زوّد أصحابك من زرار 👥 اللي فوق':
                   'Liked the game? Rate it from 1 to 5 stars, and add your friends with the 👥 button up top')+
          '</div>'+
          '<button id="isqRateX" style="background:none;border:0;color:#8b97c2;font-size:20px;line-height:1;cursor:pointer">×</button>'+
        '</div>'+
        '<div id="isqStars" style="display:flex;justify-content:center;gap:6px;margin:10px 0 4px">'+stars+'</div>'+
        '<div id="isqThanks" style="text-align:center;font-size:13px;color:#8fe3a8;min-height:18px"></div>';
      document.body.appendChild(wrap);
      requestAnimationFrame(function(){wrap.style.transform='translateY(0)'});
      function close(){
        wrap.style.transform='translateY(105%)';
        setTimeout(function(){try{wrap.remove()}catch(e){}},380);
      }
      wrap.querySelector('#isqRateX').addEventListener('click',close);
      var row=wrap.querySelector('#isqStars');
      row.querySelectorAll('button').forEach(function(b){
        b.addEventListener('click',function(){
          var n=+b.dataset.s;
          row.querySelectorAll('button').forEach(function(x){x.style.color=(+x.dataset.s<=n)?'#F4C542':'#3a4468'});
          try{localStorage.setItem(k,String(n))}catch(e){}
          var all={};try{all=JSON.parse(localStorage.getItem('isq_ratings')||'{}')}catch(e){}
          all[k]=n;try{localStorage.setItem('isq_ratings',JSON.stringify(all))}catch(e){}
          if(!TEST){
            try{fetch(W+'/rating',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({deviceId:did(),rating:n,userId:(u&&u.uid)||'',name:(u&&u.displayName)||''}),keepalive:true,mode:'cors'}).catch(function(){})}catch(e){}
          }
          var t=wrap.querySelector('#isqThanks');
          t.textContent=ar()?('شكراً! '+n+' من ٥ ⭐'):('Thanks! '+n+' out of 5 ⭐');
          setTimeout(close,1800);
        });
      });
    }catch(e){}
  }
  window.isqShowRating=function(){card({uid:'preview'},'isq_rate_preview')};
  function onSignedIn(u){
    try{
      var sess='isq_sess_'+u.uid;
      if(sessionStorage.getItem(sess))return;
      sessionStorage.setItem(sess,'1');
      if(!TEST){
        try{
          fetch(W+'/identify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({deviceId:did(),name:u.displayName||'',email:u.email||'',picture:u.photoURL||''}),keepalive:true,mode:'cors'}).catch(function(){});
        }catch(e){}
      }
      var k='isq_rate_'+u.uid;
      var done=null;try{done=localStorage.getItem(k)}catch(e){}
      if(done)return;
      setTimeout(function(){card(u,k)},1400);
    }catch(e){}
  }
  try{
    var orig=window.fbSync;
    if(typeof orig==='function'){
      window.fbSync=function(u){
        var r=orig.apply(this,arguments);
        try{if(u&&u.uid)onSignedIn(u)}catch(e){}
        return r;
      };
    }
  }catch(e){}
  function notice(){}
  try{
    var oh=window.home;
    if(typeof oh==='function'){
      window.home=function(){var r=oh.apply(this,arguments);setTimeout(notice,60);return r};
    }
    document.addEventListener('click',function(){setTimeout(notice,80)},true);
    setTimeout(notice,1500);
  }catch(e){}
  function welcome(){
    try{
      if(TEST)return;
      var seen=null;try{seen=localStorage.getItem('isq_welc')}catch(e){}
      if(seen)return;
      var fu=(typeof window.fbUser==='function')?window.fbUser():null;
      var nm=(fu&&fu.displayName)?String(fu.displayName):'';
      fetch(W+'/welcome',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({deviceId:did(),name:nm,lang:ar()?'ar':'en'}),keepalive:true,mode:'cors'})
        .then(function(r){return r.json()})
        .then(function(j){
          if(j&&j.greeting){
            try{localStorage.setItem('isq_welc','1')}catch(e){}
            var g=String(j.greeting);
            setTimeout(function(){try{if(typeof window.hbMsg==='function')window.hbMsg(g)}catch(e){}},1200);
          }
        }).catch(function(){});
    }catch(e){}
  }
  try{setTimeout(welcome,2200)}catch(e){}
})();
