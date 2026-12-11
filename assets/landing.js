/* landing.js · every figure on this page is counted from window.PITCHES at load; none is typed by hand. */
(function(){
'use strict';
var doc=document, W=window, LD=W.LD=W.LD||{};
var reduce=W.matchMedia('(prefers-reduced-motion: reduce)').matches;
function $(id){return doc.getElementById(id);}
function nf(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',');}

/* ---------- data ---------- */
var ALL=Array.isArray(W.PITCHES)?W.PITCHES:[];
var P=ALL.filter(function(p){return p&&p.rep===true;});
var sharkCount={}, offers=0, deals=0, seasons={}, videos={};
P.forEach(function(p){
  if(p.cluster_outcome==='yes') deals++;
  if(typeof p.season==='string'&&/^S\d/.test(p.season)) seasons[p.season]=1;
  if(p.video) videos[p.video]=1;
  (p.offers||[]).forEach(function(o){offers++;(o.sharks||[]).forEach(function(s){sharkCount[s]=1;});});
});
var NS=Object.keys(sharkCount);
var NAMES={'Ahmed El Sewedy':'أحمد السويدي','Ayman Abbas':'أيمن عباس','Mohamed Farouk':'محمد فاروق','Ahmed Tarek':'أحمد طارق','Abdallah Sallam':'عبدالله سلام','Dina Ghabbour':'دينا غبور','Yasseen Mansour':'ياسين منصور','Mohamed Mansour':'محمد منصور','Hend Sabry':'هند صبري','Hala El Kassem':'هالة القاسم','Hala El-Kasem':'هالة القاسم','Hilda Louca':'هيلدا لوقا','Hala Al Qasem':'هالة القاسم','Bishoy Azmy':'بيشوي عزمي','Robert Herjavec':'روبرت هيرجافيك'};
var ORDER=['أحمد السويدي','أيمن عباس','محمد فاروق','أحمد طارق','عبدالله سلام','دينا غبور','ياسين منصور','محمد منصور','هند صبري','هالة القاسم','هيلدا لوقا','بيشوي عزمي','روبرت هيرجافيك'];
var present={};
NS.forEach(function(s){if(NAMES[s])present[NAMES[s]]=1;});
var SHARKS=ORDER.filter(function(n){return present[n];});

/* ---------- the strip: what the hero does not already say ---------- */
var items=[];
function add(n,l){ if(typeof n==='number'&&isFinite(n)&&n>0) items.push({n:n,l:l}); }
add(offers,'عرض اتقدّم من الشاركس');
add(Object.keys(seasons).length,'مواسم');
add(Object.keys(videos).length,'فيديو اتفرجنا عليه');
var statsEl=$('stats');
if(statsEl){ statsEl.style.setProperty('--n',items.length||1); if(!items.length){var sx=$('inside'); if(sx) sx.hidden=true;} }
items.forEach(function(it,i){
  var li=doc.createElement('li'); li.className='ld-stat'; li.setAttribute('data-in',''); li.style.setProperty('--d',i*110+'ms');
  li.innerHTML='<span class="ld-stat__n" data-to="'+it.n+'">'+nf(it.n)+'</span><span class="ld-stat__l">'+it.l+'</span>';
  statsEl.appendChild(li);
});

/* ---------- sharks ---------- */
var TINTS=[['--g-ask','--g-off'],['--g-off','--g-ask'],['--g-ask','--g-ink-3'],['--g-off','--g-ink-3']];
var sl=$('sharklist');
SHARKS.forEach(function(name,i){
  var t=TINTS[i%TINTS.length];
  var arc1=[40,55,30,62][i%4], off=-((i*29)%100);
  var li=doc.createElement('li'); li.className='ld-shark'; li.setAttribute('data-in',''); li.style.setProperty('--d',(i%6)*60+'ms');
  var tint='rgba('+(t[0]==='--g-off'?'142,59,29':'23,80,96')+',.07)';
  li.innerHTML='<span class="ld-portrait" style="--ld-tint:'+tint+';--ld-c1:var('+t[0]+');--ld-c2:var('+t[1]+')">'+
    '<svg class="ld-ring" viewBox="0 0 100 100" aria-hidden="true"><circle class="ld-r1" cx="50" cy="50" r="46" pathLength="100" stroke-dasharray="'+arc1+' '+(100-arc1)+'" stroke-dashoffset="'+off+'"/>'+
    '<circle class="ld-r2" cx="50" cy="50" r="46" pathLength="100" stroke-dasharray="'+(arc1>50?18:24)+' '+(100-(arc1>50?18:24))+'" stroke-dashoffset="'+(off-arc1-14)+'"/></svg>'+
    '<img class="ld-photo" alt="" loading="lazy" decoding="async">'+
    '<svg class="ld-mark" viewBox="5.5 4 40 34" aria-hidden="true"><path d="M7 36 C16 34 27 24 30 6 C31 21 38 31 44 36 Z"/></svg></span>'+
    '<p class="ld-shark__name">'+name+'</p>';
  sl.appendChild(li);
});
if(!SHARKS.length){var s=$('sharks'); if(s) s.hidden=true;}

/* ---------- reveal and counters: one rAF-throttled check, so a fast scroll or a mid-page landing still ends in the final state ---------- */
var pend=[].slice.call(doc.querySelectorAll('[data-in]'));
function count(el){
  var n=parseFloat(el.getAttribute('data-to')); if(!isFinite(n)) return;
  if(reduce){el.textContent=nf(n);return;}
  var t0=null, D=1300;
  el.textContent=nf(0);
  function f(ts){ if(t0===null) t0=ts; var k=Math.min(1,(ts-t0)/D), e=1-Math.pow(1-k,4); el.textContent=nf(n*e); if(k<1) requestAnimationFrame(f); else el.textContent=nf(n); }
  requestAnimationFrame(f);
}
var queued=false;
function check(){
  queued=false; var vh=W.innerHeight||doc.documentElement.clientHeight;
  pend=pend.filter(function(el){
    var r=el.getBoundingClientRect();
    if(r.top<vh*0.94){
      el.classList.add('is-in');
      var c=el.querySelector('.ld-stat__n'); if(c) count(c);
      return false;
    }
    return true;
  });
}
function q(){ if(!queued){queued=true;requestAnimationFrame(check);} }
W.addEventListener('scroll',q,{passive:true}); W.addEventListener('resize',q);
var qrow=$('qrow'); if(qrow) qrow.addEventListener('scroll',q,{passive:true});

/* ---------- hero: one dot per pitch, set in the shape of our own fin; the same dots carry the three numbers ---------- */
function rng(seed){var s=seed>>>0;return function(){s=(s+0x6D2B79F5)>>>0;var t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
var cv=$('fin');
if(cv&&P.length){
  var N=P.length, D=Math.min(deals,N), K=Math.min(NS.length,D);
  var BEATS=[{n:N,l:'فكرة اتعرضت قدام الشاركس',c:'#175060',at:0,dur:2300}];
  if(D>0) BEATS.push({n:D,l:'صفقة اتقفلت على الهوا',c:'#8e3b1d',at:3400,dur:1600});
  if(K>0) BEATS.push({n:K,l:'شارك، هما النقط الكبيرة',c:'#1d1a17',at:6500,dur:1300});
  var END=BEATS[BEATS.length-1].at+2200;
  var fg=$('figure'); if(fg) fg.setAttribute('aria-label','رسم: نقطة لكل فكرة اتعرضت، '+nf(N)+' فكرة'+(D?'، منها '+nf(D)+' صفقة اتقفلت':'')+(K?'، و'+nf(K)+' شارك':''));
  var beatIn=$('beatin'), beatN=$('beatn'), beatL=$('beatl'), beatKey=$('beatkey'), pipsEl=$('pips'), pips=[];
  BEATS.forEach(function(){var s=doc.createElement('span'); pipsEl.appendChild(s); pips.push(s);});
  var ctx=cv.getContext('2d');
  // the exact fin of the logo mark in the top bar (viewBox 48), x 7..44, y 6..36
  var FIN=new Path2D('M7 36 C16 34 27 24 30 6 C31 21 38 31 44 36 Z'), FX=7, FY=6, FW=37, FH=30;
  var dots=[], sharks=[], dpr=1, cw=0, ch=0, t0=null, vis=true, run=false, shown=-1, cur=-1, swapT=0;
  var unit=null;   // dot positions in fin units: built once, so a resize never reshuffles who is a deal
  function mk(){
    var probe=doc.createElement('canvas').getContext('2d'), area=0, g=0.25, x, y;
    for(x=FX;x<FX+FW;x+=g) for(y=FY;y<FY+FH;y+=g) if(probe.isPointInPath(FIN,x,y)) area+=g*g;
    var d=Math.sqrt(1.8*area/(Math.PI*N)), rnd=rng(11), pts=[], tries=0;
    while(pts.length<N&&tries<90000){
      x=FX+rnd()*FW; y=FY+rnd()*FH;
      if(probe.isPointInPath(FIN,x,y)){
        var ok=true; for(var i=0;i<pts.length;i++){var dx=pts[i][0]-x,dy=pts[i][1]-y; if(dx*dx+dy*dy<d*d){ok=false;break;}}
        if(ok) pts.push([x,y]);
      }
      tries++; if(tries%3000===0) d*=0.94;
    }
    while(pts.length<N) pts.push(pts[pts.length%Math.max(1,pts.length)]||[25,24]);
    var r=rng(5), ord=pts.map(function(p,i){return i;});
    for(var i=ord.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),t=ord[i];ord[i]=ord[j];ord[j]=t;}
    var isDeal={}; for(i=0;i<D;i++) isDeal[ord[i]]=1;
    // the sharks: spread-out dots among the deals (farthest-point pick), so they read as separate and never touch
    var dl=[]; for(i=0;i<pts.length;i++) if(isDeal[i]) dl.push(i);
    var pick=[], md=dl.map(function(){return 1e9;});
    if(K&&dl.length){
      var first=0; for(i=1;i<dl.length;i++) if(pts[dl[i]][0]+pts[dl[i]][1]*0.2>pts[dl[first]][0]+pts[dl[first]][1]*0.2) first=i;
      for(var k=0;k<K;k++){
        var bi=k?0:first; if(k){var bd=-1; for(i=0;i<dl.length;i++) if(md[i]>bd){bd=md[i];bi=i;}}
        pick.push(dl[bi]);
        for(i=0;i<dl.length;i++){var ex=pts[dl[i]][0]-pts[dl[bi]][0],ey=pts[dl[i]][1]-pts[dl[bi]][1],dd=ex*ex+ey*ey; if(dd<md[i]) md[i]=dd;}
        md[bi]=-1;
      }
    }
    unit={pts:pts,d:d,isDeal:isDeal,pick:pick,a:ord.map(function(){return r();}),b:ord.map(function(){return r();}),c:ord.map(function(){return r();})};
  }
  function build(){
    var rc=cv.getBoundingClientRect(); cw=Math.max(1,rc.width); ch=Math.max(1,rc.height);
    dpr=Math.min(W.devicePixelRatio||1,2); cv.width=Math.round(cw*dpr); cv.height=Math.round(ch*dpr);
    if(!unit) mk();
    var pad=Math.min(16,cw*0.04), sc=Math.min((cw-2*pad)/FW,(ch-2*pad)/FH), ox=(cw-FW*sc)/2-FX*sc, oy=(ch-FH*sc)/2-FY*sc;
    var R=Math.max(1.5,Math.min(5.4,unit.d*sc*0.36)), sIdx={}; unit.pick.forEach(function(i,n){sIdx[i]=n;});
    // arrival order: from the base of the fin up to the tip, with some scatter
    var ys=unit.pts.map(function(p){return p[1];}), ymin=Math.min.apply(0,ys), ymax=Math.max.apply(0,ys);
    dots=unit.pts.map(function(p,i){
      var k=(ymax-p[1])/Math.max(1e-6,ymax-ymin);
      return {tx:ox+p[0]*sc, ty:oy+p[1]*sc, sx:ox+p[0]*sc+(unit.a[i]-.5)*cw*0.9, sy:oy+p[1]*sc+(unit.b[i]-.5)*ch*0.9, del:150+(k*0.7+unit.c[i]*0.3)*1500,
        ph:unit.a[i]*6.283, r:R, deal:!!unit.isDeal[i], dr:unit.b[i], al:0.62+unit.c[i]*0.38, sh:sIdx[i]!==undefined, si:sIdx[i]||0};
    });
    sharks=dots.filter(function(d){return d.sh;}).sort(function(a,b){return a.si-b.si;});
  }
  function ease(k){k=k<0?0:k>1?1:k;return 1-Math.pow(1-k,4);}
  function inout(k){k=k<0?0:k>1?1:k;return k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;}
  var TEAL=[23,80,96], RUST=[142,59,29], INK=[29,26,23];
  function mix(a,b,k){return 'rgb('+Math.round(a[0]+(b[0]-a[0])*k)+','+Math.round(a[1]+(b[1]-a[1])*k)+','+Math.round(a[2]+(b[2]-a[2])*k)+')';}
  function setBeat(i){
    if(i===cur) return; cur=i; clearTimeout(swapT);
    var first=shown<0;
    var apply=function(){ var b=BEATS[i]; shown=i; beatL.textContent=b.l; beatKey.style.setProperty('--k',b.c); beatKey.style.width=i===2?'14px':'10px'; beatKey.style.height=i===2?'14px':'10px'; beatN.textContent=nf(first?b.n:0); pips.forEach(function(p,j){p.className=j<=i?'is-on':'';}); lastTxt=nf(first?b.n:0); beatIn.classList.remove('is-out'); };
    if(first||reduce) apply(); else { beatIn.classList.add('is-out'); swapT=setTimeout(apply,230); }
  }
  var lastTxt='';
  function draw(now,still){
    var t=still?1e9:now-t0;
    ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,cw,ch);
    var bi=0; for(var b=0;b<BEATS.length;b++) if(t>=BEATS[b].at) bi=b;
    setBeat(bi);
    if(shown===bi){ var B=BEATS[bi], v=Math.round(B.n*ease((t-B.at-(bi?260:300))/B.dur)); if(still) v=B.n; var txt=nf(v); if(txt!==lastTxt){ beatN.textContent=txt; lastTxt=txt; } }
    var dim=BEATS.length>2?1-0.55*inout((t-BEATS[2].at)/900):1, i, d, k, e, x, y;
    var drift=still?0:1;
    for(i=0;i<dots.length;i++){
      d=dots[i]; k=(t-d.del)/1250; k=k<0?0:k>1?1:k; e=ease(k);
      x=d.sx+(d.tx-d.sx)*e; y=d.sy+(d.ty-d.sy)*e;
      x+=Math.sin(now*0.0007+d.ph)*0.9*e*drift; y+=Math.cos(now*0.0006+d.ph)*0.9*e*drift;
      d.x=x; d.y=y;
      if(d.sh) continue;
      var dp=d.deal&&BEATS.length>1?ease((t-BEATS[1].at-d.dr*900)/800):0;
      ctx.globalAlpha=d.al*Math.min(1,k*3)*(0.35+0.65*e)*dim;
      ctx.fillStyle=mix(TEAL,RUST,dp);
      ctx.beginPath(); ctx.arc(x,y,d.r*(1+0.18*dp*Math.sin(Math.PI*Math.min(1,dp))),0,6.283); ctx.fill();
    }
    for(i=0;i<sharks.length;i++){
      d=sharks[i]; k=(t-d.del)/1250; k=k<0?0:k>1?1:k; e=ease(k);
      var dp2=BEATS.length>1?ease((t-BEATS[1].at-d.dr*900)/800):0, sp=BEATS.length>2?ease((t-BEATS[2].at-i*110)/900):0;
      var al0=d.al*Math.min(1,k*3)*(0.35+0.65*e), rad=d.r*(1+1.35*sp);
      if(sp>0){ ctx.globalAlpha=sp; ctx.fillStyle='#fdf6f0'; ctx.beginPath(); ctx.arc(d.x,d.y,rad+2.4,0,6.283); ctx.fill(); }
      ctx.globalAlpha=al0+(1-al0)*sp; ctx.fillStyle=sp>0?mix(RUST,INK,sp):mix(TEAL,RUST,dp2);
      ctx.beginPath(); ctx.arc(d.x,d.y,rad,0,6.283); ctx.fill();
    }
    ctx.globalAlpha=1;
  }
  function loop(now){
    if(t0===null) t0=now;
    draw(now,false);
    if(vis&&!reduce) requestAnimationFrame(loop); else run=false;
  }
  function start(){ if(!run){run=true;requestAnimationFrame(loop);} }
  build();
  if(reduce){ draw(0,true); }
  else{
    if('IntersectionObserver' in W) new IntersectionObserver(function(es){ vis=es[es.length-1].isIntersecting; if(vis) start(); },{threshold:0}).observe(cv);
    start();
  }
  var rt; W.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){var r2=cv.getBoundingClientRect(); if(Math.abs(r2.width-cw)>1||Math.abs(r2.height-ch)>1){ build(); if(reduce) draw(0,true); }},120);});
}

LD.ready=true; check();
(doc.fonts&&doc.fonts.ready?doc.fonts.ready:Promise.resolve()).then(q);
W.addEventListener('load',q);
})();
