/* Millionaire in the online room (milroom.js). The room carries the Arabic question and the
   Arabic options over the wire and paints them through MILROOM.view(), so a translation that
   lives on the question itself has to be put back on the rendered card here. The banks carry
   en/fr/de objects next to the Arabic; the correct index is shared, so only the words change.
   milen.js does the same job for the offline quiz; this covers the room in every language. */
(function(){
  var N=function(s){return String(s==null?'':s).replace(/[\u064B-\u0652\u0640]/g,'').replace(/[\u0623\u0625\u0622]/g,'\u0627').replace(/\u0649/g,'\u064A').replace(/\u0629/g,'\u0647').replace(/[^\p{L}\p{N} ]/gu,' ').replace(/\s+/g,' ').trim().toLowerCase()};
  var IDX=null;
  function total(){var t=0;try{for(var i=0;i<MP.length;i++)t+=(MP[i].questions||[]).length}catch(e){}return t}
  function build(n){IDX=new Map();IDX.n=n;
    try{for(var i=0;i<MP.length;i++){var qs=MP[i].questions||[];for(var j=0;j<qs.length;j++){var k=N(qs[j].q);if(k&&!IDX.has(k))IDX.set(k,qs[j])}}}catch(e){}}
  window.MQ4FIND=function(txt){try{var n=total();if(!IDX||IDX.n!==n)build(n);return IDX.get(N(txt))||null}catch(e){return null}};

  /* the language the room should be read in; Arabic and Turkish keep their own paths */
  function lang(){try{if(LANG4==='en'||LANG4==='fr'||LANG4==='de')return LANG4}catch(e){}return null}

  function trHtml(html){
    var l=lang();if(!l||!html)return html;
    var st;try{st=window.MILROOM&&window.MILROOM.state&&window.MILROOM.state()}catch(e){return html}
    if(!st||!st.qs||!st.opts)return html;
    var raw=(st.qs[st.i]||{}).q;
    var q=window.MQ4FIND(raw);
    if(!q||!q[l])return html;
    var out=html;
    /* the question line: replace the Arabic text where the card carries it */
    try{
      if(q[l].q&&raw){var at=out.indexOf(String(raw));if(at>=0)out=out.slice(0,at)+q[l].q+out.slice(at+String(raw).length)}
    }catch(e){}
    var tr=q[l].a;if(!tr||!tr.length)return out;
    /* the option rows: rewrite each row's text in place, in the order the room shuffled them */
    var cut=out.indexOf('<div class="mopts"');
    if(cut>=0){
      var head=out.slice(0,cut),tail=out.slice(cut),k=0;
      tail=tail.replace(/<span>([^<]*)<\/span>/g,function(all,txt){
        var o=st.opts[k];k++;
        if(!o)return all;
        var j=q.a.indexOf(o.t);
        if(j>=0&&tr[j]!=null)return '<span>'+tr[j]+'</span>';
        return all;
      });
      out=head+tail;
    }
    /* the reveal line names the right answer in Arabic too */
    try{
      if(st.phase==='rev'&&st.msg){
        var ok=null,i;for(i=0;i<st.opts.length;i++){if(st.opts[i].ok){ok=st.opts[i];break}}
        if(ok){var jj=q.a.indexOf(ok.t);if(jj>=0&&tr[jj]!=null)out=out.split(String(ok.t)).join(tr[jj])}
      }
    }catch(e){}
    return out;
  }

  var done=false;
  function wrap(){
    if(done)return true;
    var MR=window.MILROOM;
    if(!MR||typeof MR.view!=='function')return false;
    var _v=MR.view;
    MR.view=function(){var out=_v.apply(this,arguments);try{return trHtml(out)}catch(e){return out}};
    done=true;
    return true;
  }
  if(!wrap()){
    /* milroom.js may load after this file, so keep trying for a few seconds */
    var n=0,t=setInterval(function(){if(wrap()||++n>100)clearInterval(t)},50);
    try{document.addEventListener('DOMContentLoaded',function(){wrap()})}catch(e){}
  }
})();
