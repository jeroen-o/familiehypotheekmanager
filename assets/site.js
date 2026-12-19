/* Navigatie en deelknoppen — Familiehypotheekmanager.nl (geen opslag, geen tracking) */
(function(){
  var nav=document.querySelector('.fhm-nav'), burger=document.querySelector('.fhm-burger');
  if(nav&&burger){
    burger.addEventListener('click',function(){
      var open=nav.classList.toggle('fhm-open');
      burger.setAttribute('aria-expanded',open?'true':'false');
    });
  }
  var canon=document.querySelector('link[rel="canonical"]');
  var url=canon?canon.href:location.href.split('#')[0];
  var title=document.title;
  var text='Familiehypotheek indicatief berekenen en vastleggen:';
  var e=encodeURIComponent;
  var targets={
    whatsapp:'https://wa.me/?text='+e(text+' '+url),
    linkedin:'https://www.linkedin.com/sharing/share-offsite/?url='+e(url),
    facebook:'https://www.facebook.com/sharer/sharer.php?u='+e(url),
    x:'https://twitter.com/intent/tweet?url='+e(url)+'&text='+e(title),
    email:'mailto:?subject='+e(title)+'&body='+e(text+'\n\n'+url)
  };
  Object.keys(targets).forEach(function(k){
    var a=document.querySelector('[data-share="'+k+'"]');
    if(a) a.href=targets[k];
  });
  function copy(btn,label){
    var done=function(){
      var s=btn.querySelector('span'), old=s.textContent;
      s.textContent=label; btn.classList.add('fhm-ok');
      setTimeout(function(){s.textContent=old;btn.classList.remove('fhm-ok');},2600);
    };
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(url).then(done,function(){window.prompt('Kopieer de link:',url);});
    } else { window.prompt('Kopieer de link:',url); }
  }
  var c=document.querySelector('[data-share="copy"]');
  if(c) c.addEventListener('click',function(){copy(c,'Link gekopieerd');});
  var ig=document.querySelector('[data-share="instagram"]');
  if(ig) ig.addEventListener('click',function(){
    if(navigator.share){ navigator.share({title:title,text:text,url:url}).catch(function(){}); }
    else { copy(ig,'Gekopieerd — plak in Instagram'); }
  });
  var n=document.querySelector('[data-share="native"]');
  if(n&&navigator.share){
    n.hidden=false;
    n.addEventListener('click',function(){navigator.share({title:title,text:text,url:url}).catch(function(){});});
  }
})();
/* Labels koppelen aan hun invoerveld (toegankelijkheid), ook na opnieuw tekenen van de rekentool */
(function(){
  var n=0, C='input:not([type=hidden]):not([type=button]):not([type=submit]),select,textarea';
  function tekst(l){return (l.textContent||'').replace(/\s+/g,' ').replace(/[*ⓘ]/g,'').trim();}
  function koppel(root){
    var ls=(root.querySelectorAll?root.querySelectorAll('label:not([for])'):[]);
    for(var i=0;i<ls.length;i++){
      var l=ls[i]; if(l.querySelector(C))continue;
      var el=l.nextElementSibling, c=null;
      while(el&&!c){ if(el.matches(C))c=el; else if(el.tagName==='LABEL')break; else c=el.querySelector(C)&&el.querySelector(C).closest('label')?null:el.querySelector(C); el=el.nextElementSibling; }
      if(!c||c.labels&&c.labels.length||c.getAttribute('aria-label'))continue;
      if(!c.id)c.id='fhm-v'+(++n);
      l.htmlFor=c.id;
    }
    var vs=root.querySelectorAll?root.querySelectorAll(C):[];
    for(var j=0;j<vs.length;j++){
      var v=vs[j]; if(v.labels&&v.labels.length||v.getAttribute('aria-label')||v.getAttribute('aria-labelledby'))continue;
      var f=v.closest('.field,.form-group'), lb=f&&f.querySelector('label');
      var t=lb?tekst(lb):(v.getAttribute('placeholder')||v.getAttribute('title')||'');
      if(t)v.setAttribute('aria-label',t);
    }
  }
  function start(){
    koppel(document);
    var t=null;
    new MutationObserver(function(){clearTimeout(t);t=setTimeout(function(){koppel(document);},30);})
      .observe(document.body,{childList:true,subtree:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
