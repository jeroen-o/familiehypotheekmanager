/* Inkomenstoets 2027 voor de rekentool — indicatief. Gebruikt window.NORMEN_2027 en de state S van de rekentool. */
(function(){
  var N=window.NORMEN_2027; if(!N||typeof S==='undefined') return;
  var T={i1:75000,i2:0,aow:false,single:false,label:0,rvpKort:false,studie:0,waarde:0};
  var eur0=function(n){return new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n);};
  var eur2=function(n){return new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR',minimumFractionDigits:2,maximumFractionDigits:2}).format(n);};
  var pc=function(n,d){return n.toLocaleString('nl-NL',{minimumFractionDigits:d,maximumFractionDigits:d})+'%';};
  var parse=function(v){var n=parseFloat(String(v).replace(/[^\d,]/g,'').replace(',','.'));return isNaN(n)?0:n;};
  var grp=function(n){return Math.round(n).toLocaleString('nl-NL');};

  function kolom(rente){var i=0;N.renteGrenzen.forEach(function(g){if(rente>g+1e-9)i++;});return i;}
  function rij(tab,ink){
    if(ink<tab.start) return tab.laag;
    return tab.rijen[Math.min(Math.floor((ink-tab.start)/1000),tab.rijen.length-1)];
  }
  function bereken(){
    var delen=S.bank.concat(S.family), totaal=0, gewogen=0, box1=0;
    delen.forEach(function(p){totaal+=p.amount;gewogen+=p.amount*p.rate;if(p.box==='box1'&&p.deductionYears>0)box1+=p.amount;});
    var bank=S.bank.reduce(function(s,p){return s+p.amount;},0);
    var gemRente=totaal>0?gewogen/totaal:0;
    var toetsrente=T.rvpKort?Math.max(gemRente,N.afmToetsrente):gemRente;
    var k=kolom(toetsrente), ink=T.i1+T.i2;
    var p1=rij(N.tabellen[T.aow?'box1Aow':'box1'],ink)[k], p3=rij(N.tabellen[T.aow?'box3Aow':'box3'],ink)[k];
    var aandeel1=totaal>0?box1/totaal:1;
    var pct=aandeel1*p1+(1-aandeel1)*p3;
    var studieBruto=T.studie*N.studieFactor[k];
    var toegestaan=Math.max(0,ink*pct/100/12-studieBruto);
    var r=toetsrente/100/12, af=r>0?r*Math.pow(1+r,360)/(Math.pow(1+r,360)-1):1/360;
    var extraSingle=(T.single&&T.i2<=0&&ink>N.alleenstaandVanaf)?N.alleenstaandBedrag:0;
    var extraLabel=N.energielabel[T.label][1];
    var max=toegestaan/af+extraSingle+extraLabel;
    return {totaal:totaal,bank:bank,gemRente:gemRente,toetsrente:toetsrente,ink:ink,p1:p1,p3:p3,aandeel1:aandeel1,pct:pct,studieBruto:studieBruto,
      toegestaan:toegestaan,toetslast:totaal*af,max:max,extraSingle:extraSingle,extraLabel:extraLabel,ruimte:max-totaal,
      ltv:T.waarde>0?totaal/T.waarde*100:null};
  }
  function rr(l,v,cls){return '<div class="tz-r'+(cls?' '+cls:'')+'"><span>'+l+'</span><span>'+v+'</span></div>';}
  function render(){
    var el=document.getElementById('toets-out'); if(!el) return;
    var x=bereken(), ok=x.ruimte>=0;
    var ltv=x.ltv===null?'':rr('Lening t.o.v. woningwaarde (LTV)',pc(x.ltv,1)+' <em class="tz-b '+(x.ltv<=100?'ok':x.ltv<=106?'warn':'no')+'">'+(x.ltv<=100?'binnen 100%':x.ltv<=106?'alleen met energiebesparende voorzieningen (max. 106%)':'boven de norm')+'</em>');
    var nhg=rr('Banklening t.o.v. NHG-grens 2027 ('+eur0(N.nhgGrens)+')','<em class="tz-b '+(x.bank<=N.nhgGrens?'ok':x.bank<=N.nhgGrensEnergie?'warn':'no')+'">'+(x.bank<=N.nhgGrens?'binnen de grens':x.bank<=N.nhgGrensEnergie?'alleen met energiebesparende voorzieningen (max. '+eur0(N.nhgGrensEnergie)+')':'boven de grens')+'</em>')
      +(x.bank<=N.nhgGrensEnergie&&x.bank>0?rr('Borgtochtprovisie NHG ('+pc(N.nhgProvisie,1)+' van de banklening)',eur0(x.bank*N.nhgProvisie/100),'sub'):'');
    el.innerHTML=
      '<div class="tz-verdict '+(ok?'ok':'no')+'"><div><div class="tz-vl">'+(ok?'✓ Past binnen de inkomensnorm 2027':'⚠ Boven de inkomensnorm 2027')+'</div>'
      +'<div class="tz-vs">Totale lening (bank + familie) '+eur0(x.totaal)+' · maximaal '+eur0(x.max)+'</div></div>'
      +'<div class="tz-vv">'+(ok?'ruimte ':'tekort ')+eur0(Math.abs(x.ruimte))+'</div></div>'
      +'<div class="tz-g"><div>'
      +rr('Toetsinkomen (samen)',eur0(x.ink))
      +rr('Toetsrente'+(T.rvpKort?' (min. '+pc(N.afmToetsrente,0)+' bij rentevast &lt; 10 jaar)':' (gewogen gemiddelde rente)'),pc(x.toetsrente,2))
      +rr('Financieringslastpercentage',pc(x.pct,1))
      +rr('↳ tabel aftrekbaar (Box 1) · '+pc(x.aandeel1*100,0)+' van de lening',pc(x.p1,1),'sub')
      +(x.aandeel1<1?rr('↳ tabel niet-aftrekbaar (Box 3) · '+pc((1-x.aandeel1)*100,0),pc(x.p3,1),'sub'):'')
      +(x.studieBruto>0?rr('− Studieschuld (gebruteerd)','− '+eur2(x.studieBruto)+' /mnd'):'')
      +'</div><div>'
      +rr('Toegestane maandlast',eur2(x.toegestaan))
      +rr('Toetslast van uw lening (annuïtair, 30 jaar)',eur2(x.toetslast))
      +(x.extraSingle?rr('+ Verhoging alleenstaande','+ '+eur0(x.extraSingle)):'')
      +(x.extraLabel?rr('+ Extra bij energielabel','+ '+eur0(x.extraLabel)):'')
      +rr('Maximale hypotheek 2027',eur0(x.max),'tot')
      +'</div></div><div class="tz-g tz-g2"><div>'+ltv+nhg+'</div></div>';
  }
  function tgl(id,key){
    var w=document.getElementById(id); if(!w) return;
    w.querySelectorAll('button').forEach(function(b){
      b.addEventListener('click',function(){
        T[key]=b.dataset.v==='1';
        w.querySelectorAll('button').forEach(function(o){o.classList.toggle('an',o===b);});
        render();
      });
    });
  }
  function money(id,key){
    var i=document.getElementById(id); if(!i) return;
    i.value=grp(T[key]);
    i.addEventListener('input',function(){
      T[key]=parse(i.value);
      var d=String(i.value).replace(/\D/g,''); i.value=d?grp(parseInt(d,10)):'';
      render();
    });
    i.addEventListener('blur',function(){i.value=grp(T[key]);});
  }
  money('tz-i1','i1');money('tz-i2','i2');money('tz-studie','studie');money('tz-waarde','waarde');
  tgl('tz-aow','aow');tgl('tz-single','single');tgl('tz-rvp','rvpKort');
  var sel=document.getElementById('tz-label');
  if(sel){ sel.innerHTML=N.energielabel.map(function(e,i){return '<option value="'+i+'">'+e[0]+(e[1]?' (+ '+eur0(e[1])+')':'')+'</option>';}).join('');
    sel.addEventListener('change',function(){T.label=parseInt(sel.value,10)||0;render();}); }
  var basis=calculate;
  calculate=function(){basis.apply(this,arguments);render();};
  window.toets2027={bereken:bereken,state:T,render:render};
  render();
})();
