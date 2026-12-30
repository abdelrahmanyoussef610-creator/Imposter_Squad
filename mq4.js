/* Millionaire in online rooms. The host sends the question and the options as plain Arabic
   text, so a translation that lives on the question itself has to be put back on the rendered
   card here. milen.js does this for English; this does the same for French and German, using
   the fr/de objects the question banks now carry next to the Arabic. */
(function(){
  var N=function(s){return String(s==null?'':s).replace(/[\u064B-\u0652\u0640]/g,'').replace(/[\u0623\u0625\u0622]/g,'\u0627').replace(/\u0649/g,'\u064A').replace(/\u0629/g,'\u0647').replace(/[^\p{L}\p{N} ]/gu,' ').replace(/\s+/g,' ').trim().toLowerCase()};
  var IDX=null;
  function total(){var t=0;try{for(var i=0;i<MP.length;i++)t+=(MP[i].questions||[]).length}catch(e){}return t}
  function build(n){IDX=new Map();IDX.n=n;
    try{for(var i=0;i<MP.length;i++){var qs=MP[i].questions||[];for(var j=0;j<qs.length;j++){var k=N(qs[j].q);if(k&&!IDX.has(k))IDX.set(k,qs[j])}}}catch(e){}}
  window.MQ4FIND=function(txt){try{var n=total();if(!IDX||IDX.n!==n)build(n);return IDX.get(N(txt))||null}catch(e){return null}};
  var _r=window.olMilRender;
  if(typeof _r!=='function')return;
  window.olMilRender=function(v){
    _r.apply(this,arguments);
    var l;try{l=LANG4}catch(e){return}
    if(l!=='fr'&&l!=='de')return;
    try{
      var q=window.MQ4FIND(v.q);
      if(!q||!q[l])return;
      var p=document.querySelector('.mq p');
      if(p&&q[l].q)p.textContent=q[l].q;
      var tr=q[l].a;if(!tr||!v.opts)return;
      var bs=document.querySelectorAll('.mopts .mo');
      for(var k=0;k<bs.length;k++){
        var s=bs[k].querySelector('span');if(!s)continue;
        var j=q.a.indexOf(v.opts[k]);
        if(j>=0&&tr[j]!=null)s.textContent=tr[j];
      }
    }catch(e){}
  };
})();
