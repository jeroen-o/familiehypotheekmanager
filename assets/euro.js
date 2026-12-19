/* Euro-invoer met duizendtallen-scheiding (1.234,56). De bestaande rekencode blijft input.value lezen en schrijven als gewoon getal. */
(function(){
  var desc=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');
  function raw(s){s=String(s==null?'':s).replace(/[^\d,]/g,'');var i=s.indexOf(',');if(i<0)return s;return s.slice(0,i)+'.'+s.slice(i+1).replace(/,/g,'').slice(0,2);}
  function groep(n){n=n.replace(/^0+(?=\d)/,'');return n.replace(/\B(?=(\d{3})+(?!\d))/g,'.');}
  function toon(v){
    if(v===''||v==null)return '';
    var x=Number(v);if(!isFinite(x))return '';
    x=Math.round(x*100)/100;var p=String(x).split('.');
    return groep(p[0].replace('-',''))+(p[1]?','+p[1]:'');
  }
  function typen(s){
    s=s.replace(/[^\d,]/g,'');var i=s.indexOf(',');
    if(i<0)return groep(s);
    return groep(s.slice(0,i)||'0')+','+s.slice(i+1).replace(/,/g,'').slice(0,2);
  }
  function maak(el){
    if(el.__euro)return;el.__euro=true;
    var start=desc.get.call(el);
    Object.defineProperty(el,'value',{configurable:true,
      get:function(){return raw(desc.get.call(el));},
      set:function(v){if(document.activeElement===el&&Number(raw(desc.get.call(el)))===Number(v))return;desc.set.call(el,toon(v));}});
    if(start!=='')desc.set.call(el,/^\d+(\.\d+)?$/.test(start)?toon(start):typen(start));
    el.addEventListener('input',function(){
      var t=desc.get.call(el),pos=el.selectionStart==null?t.length:el.selectionStart;
      var voor=t.slice(0,pos).replace(/[^\d,]/g,'').length,n=typen(t);
      if(n===t)return;
      desc.set.call(el,n);
      var k=0,j=0;while(j<n.length&&k<voor){if(/[\d,]/.test(n[j]))k++;j++;}
      try{el.setSelectionRange(j,j);}catch(e){}
    },true);
  }
  function scan(root){
    if(root.nodeType!==1)return;
    if(root.matches&&root.matches('input[data-euro]'))maak(root);
    var l=root.querySelectorAll?root.querySelectorAll('input[data-euro]'):[];
    for(var i=0;i<l.length;i++)maak(l[i]);
  }
  new MutationObserver(function(ms){for(var i=0;i<ms.length;i++)for(var j=0;j<ms[i].addedNodes.length;j++)scan(ms[i].addedNodes[j]);})
    .observe(document.documentElement,{childList:true,subtree:true});
  document.addEventListener('DOMContentLoaded',function(){scan(document.documentElement);});
})();

/* Decimale invoer met komma (3,5). input[data-dec]: tonen met komma, rekencode leest input.value als getal met punt. */
(function(){
  var desc=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');
  function raw(s){s=String(s==null?'':s).replace(/\./g,',').replace(/[^\d,-]/g,'');var i=s.indexOf(',');if(i<0)return s;return s.slice(0,i)+'.'+s.slice(i+1).replace(/,/g,'');}
  function toon(v){if(v===''||v==null)return '';return String(v).replace('.',',');}
  function maak(el){
    if(el.__dec)return;el.__dec=true;
    var start=desc.get.call(el);
    Object.defineProperty(el,'value',{configurable:true,
      get:function(){return raw(desc.get.call(el));},
      set:function(v){if(document.activeElement===el&&Number(raw(desc.get.call(el)))===Number(v))return;desc.set.call(el,toon(v));}});
    if(start!=='')desc.set.call(el,toon(start));
    if(el.placeholder)el.placeholder=el.placeholder.replace(/(\d)\.(\d)/g,'$1,$2');
    el.addEventListener('input',function(){
      var t=desc.get.call(el),n=t.replace(/\./g,',').replace(/[^\d,]/g,'');
      var i=n.indexOf(',');if(i>=0)n=n.slice(0,i+1)+n.slice(i+1).replace(/,/g,'');
      if(n===t)return;var pos=el.selectionStart;desc.set.call(el,n);
      try{el.setSelectionRange(pos,pos);}catch(e){}
    },true);
  }
  function scan(root){
    if(root.nodeType!==1)return;
    if(root.matches&&root.matches('input[data-dec]'))maak(root);
    var l=root.querySelectorAll?root.querySelectorAll('input[data-dec]'):[];
    for(var i=0;i<l.length;i++)maak(l[i]);
  }
  new MutationObserver(function(ms){for(var i=0;i<ms.length;i++)for(var j=0;j<ms[i].addedNodes.length;j++)scan(ms[i].addedNodes[j]);})
    .observe(document.documentElement,{childList:true,subtree:true});
  document.addEventListener('DOMContentLoaded',function(){scan(document.documentElement);});
})();
