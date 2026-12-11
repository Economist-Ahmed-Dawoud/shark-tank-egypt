/* landing.js (v3) · every figure on this page is counted from window.PITCHES / window.METHOD at load; none is typed by hand. */
(function(){
'use strict';
var doc=document, W=window, LD=W.LD=W.LD||{};
var reduce=W.matchMedia('(prefers-reduced-motion: reduce)').matches;
function $(id){return doc.getElementById(id);}
function nf(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',');}
function clamp(k){return k<0?0:k>1?1:k;}
function ease(k){k=clamp(k);return 1-Math.pow(1-k,4);}
function inout(k){k=clamp(k);return k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;}
function rng(seed){var s=seed>>>0;return function(){s=(s+0x6D2B79F5)>>>0;var t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}

/* ---------- data ---------- */
var ALL=Array.isArray(W.PITCHES)?W.PITCHES:[];
var P=ALL.filter(function(p){return p&&p.rep===true;});
var sharkSet={}, offers=0, deals=0;
P.forEach(function(p){
  if(p.cluster_outcome==='yes') deals++;
  (p.offers||[]).forEach(function(o){offers++;(o.sharks||[]).forEach(function(s){sharkSet[s]=1;});});
});
var NS=Object.keys(sharkSet);
var NAMES={'Ahmed El Sewedy':'أحمد السويدي','Ayman Abbas':'أيمن عباس','Mohamed Farouk':'محمد فاروق','Ahmed Tarek':'أحمد طارق','Abdallah Sallam':'عبدالله سلام','Dina Ghabbour':'دينا غبور','Yasseen Mansour':'ياسين منصور','Mohamed Mansour':'محمد منصور','Hend Sabry':'هند صبري','Hala El Kassem':'هالة القاسم','Hala El-Kasem':'هالة القاسم','Hala Al Qasem':'هالة القاسم','Hilda Louca':'هيلدا لوقا','Bishoy Azmy':'بيشوي عزمي','Robert Herjavec':'روبرت هيرجافيك'};
var SLUG={'أحمد السويدي':'ahmed-el-sewedy','أيمن عباس':'ayman-abbas','محمد فاروق':'mohamed-farouk','أحمد طارق':'ahmed-tarek','عبدالله سلام':'abdallah-sallam','دينا غبور':'dina-ghabbour','ياسين منصور':'yasseen-mansour','محمد منصور':'mohamed-mansour','هند صبري':'hend-sabry','هالة القاسم':'hala-el-kasem','هيلدا لوقا':'hilda-louca','بيشوي عزمي':'bishoy-azmy','روبرت هيرجافيك':'robert-herjavec'};
var ORDER=['أحمد السويدي','أيمن عباس','محمد فاروق','أحمد طارق','عبدالله سلام','دينا غبور','ياسين منصور','محمد منصور','هند صبري','هالة القاسم','هيلدا لوقا','بيشوي عزمي','روبرت هيرجافيك'];
var present={};
NS.forEach(function(s){if(NAMES[s])present[NAMES[s]]=1;});
var SHARKS=ORDER.filter(function(n){return present[n];});
var SECTOR={'Fashion & beauty':'موضة وجمال','Software & platforms':'برمجيات ومنصات','Food & beverage':'أكل ومشروبات','Manufacturing & industrial':'صناعة','Education':'تعليم','Home & furniture':'بيت وأثاث','Health':'صحة','Fintech':'فنتك','Logistics & mobility':'لوجستيات ونقل','Other':'مجالات تانية'};

/* ---------- reveal and counters: one rAF-throttled check, so a fast scroll or a mid-page landing still ends in the final state ---------- */
var pend=[].slice.call(doc.querySelectorAll('[data-in]'));
var counters=[];
function countEl(el,n,fmt){
  if(reduce){el.textContent=(fmt||nf)(n);return;}
  var t0=null, D=1500; el.textContent=(fmt||nf)(0);
  function f(ts){ if(t0===null) t0=ts; var k=Math.min(1,(ts-t0)/D); el.textContent=(fmt||nf)(n*ease(k)); if(k<1) requestAnimationFrame(f); else el.textContent=(fmt||nf)(n); }
  requestAnimationFrame(f);
}
var queued=false, vis={};
function check(){
  queued=false; var vh=W.innerHeight||doc.documentElement.clientHeight;
  pend=pend.filter(function(el){
    var r=el.getBoundingClientRect();
    if(r.top<vh*0.94){ el.classList.add('is-in'); return false; }
    return true;
  });
  counters=counters.filter(function(c){
    var r=c.el.getBoundingClientRect();
    if(r.top<vh*0.96&&r.bottom>0){ c.go(); return false; }
    return true;
  });
}
function q(){ if(!queued){queued=true;requestAnimationFrame(check);} }
W.addEventListener('scroll',q,{passive:true}); W.addEventListener('resize',q);

/* ---------- sharks: a real photo where one is freely licensed, else an initial-letter avatar in the same circle ---------- */
var TINTS=[['--g-ask','--g-off'],['--g-off','--g-ask'],['--g-ask','--g-ink-3'],['--g-off','--g-ink-3']];
var PHOTO={'ahmed-el-sewedy':{src:'assets/img/sharks/ahmed-el-sewedy.jpg',oy:'0%'},'ayman-abbas':{src:'assets/img/sharks/ayman-abbas.jpg',oy:'0%'},'mohamed-farouk':{src:'assets/img/sharks/mohamed-farouk.jpg',oy:'0%'},'ahmed-tarek':{src:'assets/img/sharks/ahmed-tarek.jpg',oy:'0%'},'abdallah-sallam':{src:'assets/img/sharks/abdallah-sallam.jpg',oy:'0%'},'dina-ghabbour':{src:'assets/img/sharks/dina-ghabbour.jpg',oy:'0%'},'yasseen-mansour':{src:'assets/img/sharks/yasseen-mansour.jpg',oy:'0%'},'mohamed-mansour':{src:'assets/img/sharks/mohamed-mansour.jpg',oy:'0%'},'hend-sabry':{src:'assets/img/sharks/hend-sabry.jpg',oy:'0%'},'hala-el-kasem':{src:'assets/img/sharks/hala-el-kasem.jpg',oy:'0%'},'bishoy-azmy':{src:'assets/img/sharks/bishoy-azmy.jpg',oy:'0%'},'robert-herjavec':{src:'assets/img/sharks/robert-herjavec.jpg',oy:'0%'}};

/* ---------- logo wall: the best-known companies per sector, from the data; only those whose official logo we hold ---------- */
function slugify(n){return String(n).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');}
var CREDITS=null;
function buildWall(){
  var wall=$('wall'), sec=$('logos'); if(!wall||!CREDITS||!CREDITS.logos) return;
  var by={}, cnt={};
  P.forEach(function(p){
    if(!p.name||!p.bucket) return;
    var c=CREDITS.logos[slugify(p.name)]; if(!c) return;
    var v=(p.ask&&+p.ask.valuation)||0; (by[p.bucket]=by[p.bucket]||{});
    if(!by[p.bucket][p.name]||by[p.bucket][p.name].v<v) by[p.bucket][p.name]={v:v,c:c,n:p.name};
  });
  var buckets=Object.keys(by).sort(function(a,b){return Object.keys(by[b]).length-Object.keys(by[a]).length;});
  var rowsH=['',''], rowN=[0,0], total=0;
  buckets.forEach(function(b){
    var its=Object.keys(by[b]).map(function(k){return by[b][k];}).sort(function(x,y){return y.v-x.v;});
    var r=rowN[0]<=rowN[1]?0:1; rowN[r]+=its.length+1; total+=its.length;
    rowsH[r]+='<span class="ld-sector">'+(SECTOR[b]||b)+'</span>'+its.map(function(it){
      return '<span class="ld-logo-tile'+(it.c.onDark?' is-dark':'')+'" tabindex="0" role="img" aria-label="'+esc(it.n)+'"><img src="assets/img/'+it.c.file+'" alt="" decoding="async"></span>';}).join('');
  });
  if(!total) return;
  var rowEls=[];
  rowsH.forEach(function(h,i){
    if(!h) return;
    var row=doc.createElement('div'); row.className='ld-row'; row.setAttribute('data-in','');
    row.innerHTML='<div class="ld-track">'+h+'</div><div class="ld-track" aria-hidden="true">'+h.replace(/tabindex="0"/g,'tabindex="-1"')+'</div>';
    wall.appendChild(row); pend.push(row); rowEls.push({el:row,dir:i?-1:1,pos:0,hold:0});
  });
  sec.hidden=false;
  [].forEach.call(wall.querySelectorAll('.ld-logo-tile'),function(t){
    t.addEventListener('click',function(){t.classList.toggle('is-on');});
    t.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();t.classList.toggle('is-on');}});
  });
  if(reduce) { q(); return; }
  // a slow drift, one row each way; hover, touch or a swipe pauses it
  var wIn=false, wRun=false, last=0, hover=false;
  function half(r){ var t=r.el.firstChild; return t?t.offsetWidth:0; }
  rowEls.forEach(function(r){
    r.el.addEventListener('mouseenter',function(){hover=true;}); r.el.addEventListener('mouseleave',function(){hover=false;});
    function hold(){ r.hold=2600; }
    r.el.addEventListener('touchstart',hold,{passive:true}); r.el.addEventListener('pointerdown',hold); r.el.addEventListener('wheel',hold,{passive:true}); r.el.addEventListener('focusin',hold);
    r.el.addEventListener('scroll',function(){ if(r.hold>0) r.pos=r.el.scrollLeft; },{passive:true});
  });
  function wloop(ts){
    if(!wRun) return; var dt=Math.min(50,ts-(last||ts)); last=ts;
    rowEls.forEach(function(r){
      var h=half(r); if(!h) return;
      if(r.hold>0){ r.hold-=dt; if(r.hold<=0) r.pos=r.el.scrollLeft; return; }
      if(hover) return;
      if(!r.init){ r.init=true; r.pos=r.dir>0?1:h-1; }
      r.pos+=r.dir*dt*0.028; if(r.pos>=h) r.pos-=h; if(r.pos<=0) r.pos+=h;
      r.el.scrollLeft=r.pos;
    });
    requestAnimationFrame(wloop);
  }
  function wstart(){ if(wRun||!wIn||doc.hidden) return; wRun=true; last=0; requestAnimationFrame(wloop); }
  if('IntersectionObserver' in W) new IntersectionObserver(function(es){ wIn=es[es.length-1].isIntersecting; if(wIn) wstart(); else wRun=false; },{threshold:0}).observe(wall); else { wIn=true; wstart(); }
  doc.addEventListener('visibilitychange',function(){ if(doc.hidden) wRun=false; else wstart(); });
  q();
}
function loadCredits(){
  if(!W.fetch) return;
  fetch('assets/img/credits.json').then(function(r){return r.json();}).then(function(j){CREDITS=j; buildWall();}).catch(function(){});
}
var dlg=$('creditdlg'), cbtn=$('creditbtn');
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function openCredits(){
  var go=function(j){
    var h='<h3>صور الشاركس</h3><ul>';
    Object.keys(j.sharks||{}).forEach(function(k){var s=j.sharks[k]; h+='<li>'+esc(s.name)+': <a href="'+esc(s.page)+'" rel="noopener">صفحة الصورة</a>، المصوّر '+esc(s.author)+'، '+esc(s.licence)+'</li>';});
    h+='</ul><h3>الشعارات</h3><ul>';
    Object.keys(j.logos||{}).forEach(function(k){var s=j.logos[k]; h+='<li>'+esc(s.name)+': <a href="'+esc(s.site)+'" rel="noopener">الموقع الرسمي</a></li>';});
    h+='</ul><p>'+esc('الشعارات ملك أصحابها، ومعروضة بس لتعريف الشركات اللي ظهرت في البرنامج.')+' باقي الشاركس مالهمش صور حرة، فاستخدمنا حروف أسمائهم.</p>';
    $('creditbody').innerHTML=h;
    if(dlg.showModal) dlg.showModal(); else dlg.setAttribute('open','');
  };
  if(CREDITS) go(CREDITS); else fetch('assets/img/credits.json').then(function(r){return r.json();}).then(function(j){CREDITS=j;go(j);});
}
if(cbtn&&dlg) cbtn.addEventListener('click',openCredits);
loadCredits();

/* ---------- hero: one dot per pitch in the shape of our fin; the same dots carry the four numbers, in a slow loop ---------- */
var cv=$('fin');
if(cv&&P.length){
  var N=P.length, D=Math.min(deals,N), K=Math.min(NS.length,D), O=offers;
  var BEATS=[{n:N,l:'فكرة اتعرضت قدام الشاركس',c:'#175060',s:{rust:0,dim:0,gs:1,ring:0,gat:0}}];
  if(D>0) BEATS.push({n:D,l:'صفقة اتقفلت على الهوا',c:'#8e3b1d',s:{rust:1,dim:1,gs:1,ring:0,gat:0}});
  if(O>0) BEATS.push({n:O,l:'عرض اتقدّم من الشاركس',c:'#b4532a',s:{rust:1,dim:1,gs:.58,ring:1,gat:0}});
  if(K>0) BEATS.push({n:K,l:'شارك، كل واحد منهم نقطة كبيرة',c:'#1d1a17',s:{rust:0,dim:0,gs:1,ring:0,gat:1}});
  var NB=BEATS.length, BEAT=2400, MORPH=900;
  var fg=$('figure'); if(fg) fg.setAttribute('aria-label','رسم: نقطة لكل فكرة اتعرضت، '+nf(N)+' فكرة'+(D?'، منها '+nf(D)+' صفقة':'')+(O?'، و'+nf(O)+' عرض':'')+(K?'، من '+nf(K)+' شارك':''));
  var beatIn=$('beatin'), beatN=$('beatn'), beatL=$('beatl'), beatKey=$('beatkey'), tabsEl=$('tabs'), stillEl=$('still');
  var tabs=[], fills=[];
  BEATS.forEach(function(b,i){
    var bt=doc.createElement('button'); bt.type='button'; bt.className='ld-tab'; bt.setAttribute('aria-label',nf(b.n)+' '+b.l); bt.setAttribute('aria-pressed','false');
    bt.innerHTML='<i><b></b></i>'; bt.addEventListener('click',function(){jump(i);}); tabsEl.appendChild(bt); tabs.push(bt); fills.push(bt.querySelector('b'));
    var li=doc.createElement('li'); li.innerHTML='<b>'+nf(b.n)+'</b><span>'+b.l+'</span>'; stillEl.appendChild(li);
  });
  var ctx=cv.getContext('2d');
  var FIN_D='M8 36 C13 28 16 12 13 2 C30 6 43 22 47 36 Z', FIN=new Path2D(FIN_D), LEAD=new Path2D('M13 2 C30 6 43 22 47 36'), TRAIL=new Path2D('M8 36 C13 28 16 12 13 2'), FX=8, FY=2, FW=39, FH=34;
  var SC=1, OX=0, OY=0, fl0=-1e9;
  var dots=[], sharks=[], rings=[], dpr=1, cw=0, ch=0, cx0=0, cy0=0, bx=0, by=0;
  // the twelve shark dots carry the sharks' photos; in the pitches beat a company logo now and then pops out of a dot
  var HPH=SHARKS.map(function(){ return null; });   // the owner wants no photos inside the fin (2026-12-12); the method animation keeps them
  var HLOGO=[], spots=[], spotNext=0;
  fetch('assets/img/credits.json').then(function(r){return r.json();}).then(function(j){ Object.keys(j.logos||{}).forEach(function(k){ var L=j.logos[k]; if(!L||L.onDark||!L.file) return; var im=new Image(); im.src='assets/img/'+L.file; HLOGO.push(im); }); }).catch(function(){});
  function circleImg(im,x,y,r,cover){ if(!(r>0.5)) return; ctx.save(); ctx.beginPath(); ctx.arc(x,y,r,0,6.283); ctx.clip();
    var iw=im.naturalWidth||1, ih=im.naturalHeight||1, k=cover?Math.max(2*r/iw,2*r/ih):Math.min(1.45*r/iw,1.0*r/ih), w=iw*k, h=ih*k;
    ctx.drawImage(im,x-w/2,y-h/2-(cover?h*0.04:0),w,h); ctx.restore(); }
  var unit=null;
  function mk(){
    var probe=doc.createElement('canvas').getContext('2d'), area=0, g=0.25, x, y;
    for(x=FX;x<FX+FW;x+=g) for(y=FY;y<FY+FH;y+=g) if(probe.isPointInPath(FIN,x,y)) area+=g*g;
    var d=Math.sqrt(1.8*area/(Math.PI*N)), rnd=rng(11), pts=[], tries=0;
    // denser near the edges, so the outline reads
    (function(){
      var C1=[[8,36],[13,28],[16,12],[13,2]], C2=[[13,2],[30,6],[43,22],[47,36]], edge=[], prev=null, acc=0;
      function bz(c,t){var u=1-t; return [u*u*u*c[0][0]+3*u*u*t*c[1][0]+3*u*t*t*c[2][0]+t*t*t*c[3][0], u*u*u*c[0][1]+3*u*u*t*c[1][1]+3*u*t*t*c[2][1]+t*t*t*c[3][1]];}
      [C1,C2].forEach(function(c){ for(var q=0;q<=60;q++){ var p=bz(c,q/60); if(prev) acc+=Math.hypot(p[0]-prev[0],p[1]-prev[1]); edge.push([p[0],p[1],acc]); prev=p; } });
      var nEdge=Math.round(N*0.24), k2, tl, e0, vx, vy, vl, ex, ey, ok2, j2;
      for(var q=0;q<nEdge;q++){
        tl=acc*(q+0.5)/nEdge; k2=0; while(k2<edge.length-1&&edge[k2][2]<tl) k2++; e0=edge[k2];
        vx=24-e0[0]; vy=24-e0[1]; vl=Math.hypot(vx,vy)||1; ex=e0[0]+vx/vl*d*0.5; ey=e0[1]+vy/vl*d*0.5;
        if(!probe.isPointInPath(FIN,ex,ey)) continue;
        ok2=true; for(j2=0;j2<pts.length;j2++){ if(Math.pow(pts[j2][0]-ex,2)+Math.pow(pts[j2][1]-ey,2)<d*d*0.55){ok2=false;break;} }
        if(ok2) pts.push([ex,ey]);
      }
    })();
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
    // each dot gathers into its nearest shark dot
    var near=pts.map(function(p){var b=0,bd=1e9; pick.forEach(function(pi,n){var ex=p[0]-pts[pi][0],ey=p[1]-pts[pi][1],dd=ex*ex+ey*ey; if(dd<bd){bd=dd;b=n;}}); return b;});
    var rr=rng(23);
    unit={pts:pts,d:d,isDeal:isDeal,pick:pick,near:near,a:ord.map(function(){return r();}),b:ord.map(function(){return r();}),c:ord.map(function(){return r();}),ra:[]};
    for(i=0;i<O;i++) unit.ra.push([rr(),rr(),rr()]);
  }
  function build(){
    var rc=cv.getBoundingClientRect(); cw=Math.max(1,rc.width); ch=Math.max(1,rc.height);
    dpr=Math.min(W.devicePixelRatio||1,2); cv.width=Math.round(cw*dpr); cv.height=Math.round(ch*dpr);
    if(!unit) mk();
    var fh=ch*0.84, pad=Math.min(16,cw*0.04), sc=Math.min((cw-2*pad)/FW,(fh-2*pad)/FH);
    var ox=(cw-FW*sc)/2-FX*sc, oy=(fh-FH*sc)/2-FY*sc+2; SC=sc; OX=ox; OY=oy;
    cx0=cw/2; cy0=fh/2; bx=cw/2; by=oy+36*sc;
    var R=Math.max(1.5,Math.min(5.4,unit.d*sc*0.36)), sIdx={}; unit.pick.forEach(function(i,n){sIdx[i]=n;});
    var ys=unit.pts.map(function(p){return p[1];}), ymin=Math.min.apply(0,ys), ymax=Math.max.apply(0,ys);
    dots=unit.pts.map(function(p,i){
      var k=(ymax-p[1])/Math.max(1e-6,ymax-ymin), tx=ox+p[0]*sc, ty=oy+p[1]*sc;
      return {rx:tx-cx0, ry:ty-cy0, sx:tx+(unit.a[i]-.5)*cw*0.9, sy:ty+(unit.b[i]-.5)*ch*0.9, del:150+(k*0.7+unit.c[i]*0.3)*1500,
        ph:unit.a[i]*6.283, r:R, fx:tx, fy:ty, deal:!!unit.isDeal[i], dr:unit.b[i], al:0.62+unit.c[i]*0.38, sh:sIdx[i]!==undefined, near:unit.near[i], g:unit.c[i], x:tx, y:ty};
    });
    sharks=unit.pick.map(function(i){return dots[i];});
    var dl=dots.filter(function(d){return d.deal;});
    var rx=cw*0.465, ry=fh*0.47;
    rings=unit.ra.map(function(a,j){var L=j%3, f=0.9+L*0.055; return {a0:a[0]*6.283, f:f, dir:L%2?-1:1, rx:rx, ry:ry, src:dl[j%Math.max(1,dl.length)]||dots[0], st:a[1], al:0.55+a[2]*0.4};});
  }
  var TEAL=[23,80,96], RUST=[142,59,29], INK=[29,26,23];
  function mix(a,b,k){return 'rgb('+Math.round(a[0]+(b[0]-a[0])*k)+','+Math.round(a[1]+(b[1]-a[1])*k)+','+Math.round(a[2]+(b[2]-a[2])*k)+')';}
  // beat state machine: the shape morphs from wherever it is to the next beat's pose
  var cur={rust:0,dim:0,gs:1,ring:0,gat:0}, from={rust:0,dim:0,gs:1,ring:0,gat:0}, beat=0, beatT=0, morphT=0, clock=0, lastTxt='', swapT=0, shown=-1, started=false;
  function setBeat(i,instant){
    beat=i; beatT=0; morphT=0;
    if(i===0) fl0=clock+(clock<1500?700:250);   // the fin flashes once, quickly, at the start of each cycle
    var key; for(key in cur) from[key]=cur[key];
    if(instant){ for(key in cur) cur[key]=BEATS[i].s[key]; morphT=MORPH; }
    tabs.forEach(function(t,j){t.setAttribute('aria-pressed',j===i?'true':'false'); t.classList.toggle('is-done',j<i); fills[j].style.transform=j<i?'scaleX(1)':'scaleX(0)';});
    var first=shown<0;
    clearTimeout(swapT);
    var apply=function(){ var b=BEATS[i]; shown=i; beatL.textContent=b.l; beatKey.style.setProperty('--k',b.c); beatKey.style.width=i===3?'14px':'10px'; beatKey.style.height=i===3?'14px':'10px'; lastTxt=nf(first||reduce?b.n:0); beatN.textContent=lastTxt; beatIn.classList.remove('is-out'); };
    if(first||reduce) apply(); else { beatIn.classList.add('is-out'); swapT=setTimeout(apply,230); }
  }
  function jump(i){ if(i===beat||reduce) return; setBeat(i); }
  function draw(still){
    var key,k=ease(morphT/MORPH), i, d, x, y;
    if(!still) for(key in cur) cur[key]=from[key]+(BEATS[beat].s[key]-from[key])*k;
    // the flash: a solid fin rises out of the dots, shines, and dissolves again
    var ft=still?0:clock-fl0, fa=0, camk=0;
    if(still) fa=0.34; else if(ft>=0&&ft<=1200&&cur.gat<0.3){ fa=ft<300?ease(ft/300):ft<650?1:1-inout((ft-650)/550); camk=Math.sin(Math.PI*clamp(ft/1200)); }
    var cam=1+0.05*camk;
    ctx.setTransform(dpr*cam,0,0,dpr*cam,(1-cam)*cw/2*dpr,(1-cam)*ch/2*dpr); ctx.clearRect(-cw*0.1,-ch*0.1,cw*1.2,ch*1.2);
    if(shown===beat&&!still){ var B=BEATS[beat], v=Math.round(B.n*ease((beatT-(beat?200:260))/(beat?850:1700))); var txt=nf(v); if(txt!==lastTxt){ beatN.textContent=txt; lastTxt=txt; } }
    // the fin cruises left and right along the water; a faint V wake trails behind it
    var wy=by+ch*0.035, wa=1-0.85*cur.ring, wph=clock*0.003, gw=Math.sin(clock*0.0009), gl=still?0:gw*cw*0.07*(1-0.85*cur.ring), dirW=Math.cos(clock*0.0009)>=0?-1:1;
    if(wa>0.02){
      var wk, wx0=bx+gl, WL=cw*0.34, tt, wgr, ws;
      if(false) for(ws=-1;ws<=1;ws+=2){   // the V wake read as broken blue lines: removed
        wgr=ctx.createLinearGradient(wx0,0,wx0+dirW*WL,0); wgr.addColorStop(0,'rgba(23,80,96,.36)'); wgr.addColorStop(1,'rgba(23,80,96,0)');
        ctx.globalAlpha=wa*Math.min(1,clock/1800); ctx.strokeStyle=wgr; ctx.lineWidth=1.3; ctx.lineCap='round'; ctx.beginPath();
        for(tt=0;tt<=1;tt+=0.05){ x=wx0+dirW*tt*WL; y=by+ch*0.012+ws*tt*WL*0.085+Math.sin(tt*10-clock*0.006)*1.3*tt; if(tt===0) ctx.moveTo(x,y); else ctx.lineTo(x,y); }
        ctx.stroke();
      }
      // natural water: several incommensurate swells (never repeating), a faint depth under the surface, edges that fade away,
      // the surface lifting slightly where the fin cuts it, and a little foam at its base
      var wx0=cw*0.03, wx1=cw*0.97, fxw=bx+gl, wph2=still?0:clock*0.00105, wfade=wa*(still?1:Math.min(1,clock/1600));
      var surfY=function(x,ph,sc){ var dd=(x-fxw)/(cw*0.1), bump=-2.4*Math.exp(-dd*dd);
        return wy+(Math.sin(x*0.0195+ph)*1.5+Math.sin(x*0.043-ph*1.37+1.7)*0.75+Math.sin(x*0.0081+ph*0.43+0.6)*2.1+Math.sin(x*0.071+ph*2.1+2.3)*0.35)*sc+bump*sc; };
      var taper=function(x){ var u=(x-wx0)/(wx1-wx0); return Math.pow(Math.max(0,Math.sin(Math.PI*u)),0.7); };
      // depth: a soft body of water under the surface, thinning toward the edges
      var dg=ctx.createLinearGradient(0,wy-3,0,wy+ch*0.08); dg.addColorStop(0,'rgba(23,80,96,0.16)'); dg.addColorStop(1,'rgba(23,80,96,0)');
      ctx.globalAlpha=wfade; ctx.fillStyle=dg; ctx.beginPath();
      for(x=wx0;x<=wx1;x+=5){ y=surfY(x,wph2,1); if(x===wx0) ctx.moveTo(x,y); else ctx.lineTo(x,y); }
      for(x=wx1;x>=wx0;x-=10) ctx.lineTo(x,wy+ch*0.08*taper(x)+0.5);
      ctx.closePath(); ctx.fill();
      // the surface line and two fainter swells behind it, all fading out at both ends
      var LN=[[1,1,0.72,1.4],[0.62,0.7,0.32,1.0],[0.38,0.5,0.16,0.9]], ln, eg;
      for(ln=0;ln<3;ln++){
        eg=ctx.createLinearGradient(wx0,0,wx1,0); eg.addColorStop(0,'rgba(23,80,96,0)'); eg.addColorStop(0.18,'rgba(23,80,96,'+LN[ln][2]+')'); eg.addColorStop(0.82,'rgba(23,80,96,'+LN[ln][2]+')'); eg.addColorStop(1,'rgba(23,80,96,0)');
        ctx.globalAlpha=wfade; ctx.strokeStyle=eg; ctx.lineWidth=LN[ln][3]; ctx.lineCap='round'; ctx.beginPath();
        ctx.lineJoin='round'; var px0=wx0, py0=surfY(wx0,wph2*LN[ln][0]+ln*1.9,LN[ln][1])+ln*5.5; ctx.moveTo(px0,py0);
        for(x=wx0+4;x<=wx1;x+=4){ y=surfY(x,wph2*LN[ln][0]+ln*1.9,LN[ln][1])+ln*5.5; ctx.quadraticCurveTo(px0,py0,(px0+x)/2,(py0+y)/2); px0=x; py0=y; } ctx.lineTo(px0,py0);
        ctx.stroke();
      }
      // foam: short bright flecks along the surface right at the fin's base, flickering
      if(!still){ ctx.strokeStyle='rgba(255,255,255,0.9)'; ctx.lineWidth=1.2;
        for(var fo=0;fo<7;fo++){ var fxo=fxw+(fo-3)*SC*7+Math.sin(clock*0.004+fo*1.7)*3, fl=3+2.5*Math.abs(Math.sin(clock*0.003+fo)); 
          ctx.globalAlpha=wfade*(0.35+0.35*Math.sin(clock*0.006+fo*2.1)); ctx.beginPath(); var fy=surfY(fxo,wph2,1)-0.6; ctx.moveTo(fxo-fl,fy); ctx.lineTo(fxo+fl,fy); ctx.stroke(); } }
    }
    var sway=still?0:Math.sin(clock*0.0014)*0.04, cs=Math.cos(sway), sn=Math.sin(sway), gs=cur.gs, now=clock;
    var gat=cur.gat, dim=cur.dim, rust=cur.rust;
    for(i=0;i<dots.length;i++){
      d=dots[i];
      var ek=clamp((now-d.del)/1250), e=ease(ek); if(still) {ek=1;e=1;}
      // pose: scale about the fin's centre, then sway about the fin's base
      var px=cx0+d.rx*gs, py=cy0+d.ry*gs, dxs=px-bx, dys=py-by;
      var fx=bx+dxs*cs-dys*sn+gl, fy=by+dxs*sn+dys*cs;
      x=d.sx+(fx-d.sx)*e; y=d.sy+(fy-d.sy)*e;
      if(!still){ x+=Math.sin(now*0.002+d.ph)*1.3*e; y+=Math.cos(now*0.0017+d.ph)*1.3*e; }
      var g=clamp(gat*1.5-d.g*0.5), ge=inout(g);
      if(gat>0&&!d.sh){ var s=sharks[d.near]; x+=(s.fx-x)*ge; y+=(s.fy-y)*ge; }
      d.fx=fx; d.fy=fy; d.x=x; d.y=y;
      if(d.sh) continue;
      var shimmer=still?1:0.86+0.14*Math.sin(now*0.0046+d.ph*2);
      var a=d.al*Math.min(1,ek*3)*(0.35+0.65*e)*shimmer;
      if(!d.deal) a*=1-0.78*dim; else a*=1-0.12*cur.ring;
      a*=1-ge*0.97; a*=1+0.25*fa;
      if(a<0.01) continue;
      ctx.globalAlpha=a; ctx.fillStyle=mix(TEAL,RUST,d.deal?rust:0);
      ctx.beginPath(); ctx.arc(x,y,d.r*(1-0.55*ge),0,6.283); ctx.fill();
    }
    if(fa>0.01&&gat<0.3){
      ctx.save();
      ctx.translate(gl,0); ctx.translate(bx,by); ctx.rotate(sway); ctx.translate(-bx,-by);
      ctx.translate(cx0,cy0); ctx.scale(gs,gs); ctx.translate(-cx0,-cy0);
      ctx.translate(OX,OY); ctx.scale(SC,SC);
      var fgr=ctx.createLinearGradient(13,2,32,36); fgr.addColorStop(0,'#2d8296'); fgr.addColorStop(0.3,'#175060'); fgr.addColorStop(1,'#07222b');
      ctx.globalAlpha=fa*0.95; ctx.fillStyle=fgr; ctx.fill(FIN);
      ctx.save(); ctx.clip(FIN);
      var su=still?0.5:clamp((clock-fl0-250)/1500), sg;
      if(su>0&&su<1){ ctx.translate(6+su*44,20); ctx.rotate(0.5); sg=ctx.createLinearGradient(-8,0,8,0); sg.addColorStop(0,'rgba(255,255,255,0)'); sg.addColorStop(0.5,'rgba(255,255,255,.42)'); sg.addColorStop(1,'rgba(255,255,255,0)'); ctx.globalAlpha=fa*Math.sin(Math.PI*su); ctx.fillStyle=sg; ctx.fillRect(-8,-45,16,90); }
      ctx.restore();
      var rg2=ctx.createLinearGradient(13,2,47,36); rg2.addColorStop(0,'rgba(205,243,252,.98)'); rg2.addColorStop(0.7,'rgba(205,243,252,.35)'); rg2.addColorStop(1,'rgba(205,243,252,.05)');
      ctx.globalAlpha=fa; ctx.strokeStyle=rg2; ctx.lineWidth=0.55; ctx.lineCap='round'; ctx.stroke(LEAD);
      ctx.globalAlpha=fa*0.35; ctx.strokeStyle='rgba(205,243,252,.7)'; ctx.lineWidth=0.3; ctx.stroke(TRAIL);
      ctx.restore();
    }
    // ripple rings where the fin meets the water
    var rpa=0;   // ripple rings removed with the wake: only the smooth water remains
    if(rpa>0.02){ for(var rq=0;rq<3;rq++){ var ru=still?(rq+0.5)/3:((clock*0.0005+rq/3)%1), rrx=SC*gs*(10+30*ru); ctx.globalAlpha=rpa*(1-ru); ctx.strokeStyle='#175060'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.ellipse(bx+gl+SC*gs*5,by+2,rrx,rrx*0.12,0,0,6.283); ctx.stroke(); } }
    // offers: a second ring of tiny dots, one per offer, flying out of the deal dots
    if(cur.ring>0.01){
      ctx.fillStyle='#8e3b1d';
      for(i=0;i<rings.length;i++){
        var rg=rings[i], rk=ease(clamp(cur.ring*1.6-rg.st*0.6)); if(rk<=0) continue;
        var ang=rg.a0+(still?0:clock*0.0002*rg.dir), tx=cx0+Math.cos(ang)*rg.rx*rg.f, ty=cy0+Math.sin(ang)*rg.ry*rg.f;
        var sx=rg.src.x, sy=rg.src.y;
        ctx.globalAlpha=rg.al*rk*Math.min(1,cur.ring*2);
        ctx.beginPath(); ctx.arc(sx+(tx-sx)*rk,sy+(ty-sy)*rk,1.7,0,6.283); ctx.fill();
      }
    }
    // sharks: twelve bigger dots, drawn last
    for(i=0;i<sharks.length;i++){
      d=sharks[i]; var ek2=clamp((now-d.del)/1250); if(still) ek2=1; var e2=ease(ek2);
      var sp=gat, big=Math.max(12,Math.min(22,cw*0.042)), rad=d.r*(1-sp)+big*sp;
      if(sp>0.01){ ctx.globalAlpha=sp; ctx.fillStyle='#fdf6f0'; ctx.beginPath(); ctx.arc(d.x,d.y,rad+2.6,0,6.283); ctx.fill(); }
      var a0=d.al*Math.min(1,ek2*3)*(0.35+0.65*e2)*(1-0.12*cur.ring);
      ctx.globalAlpha=a0+(1-a0)*sp; ctx.fillStyle=mix(TEAL,RUST,rust); if(sp>0) ctx.fillStyle=mix(mix(TEAL,RUST,rust),INK,sp);
      ctx.beginPath(); ctx.arc(d.x,d.y,rad,0,6.283); ctx.fill();
      var hp=HPH[i]; if(sp>0.2&&hp&&hp.complete&&hp.naturalWidth){ ctx.globalAlpha=clamp((sp-0.2)/0.5); circleImg(hp,d.x,d.y,rad-1.2,true); }
    }
    // a company logo pops out of a dot now and then, in the pitches beat only, never more than two at once
    if(false&&!still&&beat<=1&&HLOGO.length&&gat<0.05&&cur.ring<0.05&&clock-fl0>1100){
      if(clock>=spotNext&&spots.length<2){ var cand=dots[Math.floor(Math.random()*dots.length)]; spotNext=clock+250;
        if(cand&&!cand.sh){ spots.push({d:cand,im:HLOGO[Math.floor(Math.random()*HLOGO.length)],t0:clock}); spotNext=clock+850; } }
    }
    spots=spots.filter(function(sq){ return clock-sq.t0<1700; });
    for(i=0;i<spots.length;i++){ var sq=spots[i], u=(clock-sq.t0)/1700, sk=Math.sin(Math.PI*clamp(u)), lr=Math.max(17,Math.min(27,cw*0.062))*sk;
      if(lr<4||!sq.im.complete||!sq.im.naturalWidth) continue;
      ctx.globalAlpha=sk; ctx.fillStyle='#ffffff'; ctx.shadowColor='rgba(23,80,96,.25)'; ctx.shadowBlur=8*sk; ctx.beginPath(); ctx.arc(sq.d.x,sq.d.y,lr,0,6.283); ctx.fill(); ctx.shadowBlur=0;
      circleImg(sq.im,sq.d.x,sq.d.y,lr-1.5,false); ctx.globalAlpha=sk*0.5; ctx.strokeStyle='#175060'; ctx.lineWidth=1; ctx.beginPath(); ctx.arc(sq.d.x,sq.d.y,lr,0,6.283); ctx.stroke(); }
    ctx.globalAlpha=1;
  }
  var run=false, inView=true, last=0;
  function loop(ts){
    if(!run) return;
    var dt=Math.min(50,ts-(last||ts)); last=ts;
    clock+=dt; beatT+=dt; morphT=Math.min(MORPH,morphT+dt);
    if(beatT>=BEAT&&clock>2000) setBeat((beat+1)%NB);
    if(beatT>=BEAT&&clock<=2000) beatT=BEAT-1;
    if(fills[beat]) fills[beat].style.transform='scaleX('+Math.min(1,beatT/BEAT).toFixed(3)+')';
    draw(false);
    requestAnimationFrame(loop);
  }
  function start(){ if(run||reduce||!inView||doc.hidden) return; run=true; last=0; requestAnimationFrame(loop); }
  function stop(){ run=false; }
  build(); setBeat(0,true);
  if(reduce){ fg.classList.add('is-still'); cur={rust:0,dim:0,gs:1,ring:0,gat:0}; draw(true); }
  else{
    if('IntersectionObserver' in W) new IntersectionObserver(function(es){ inView=es[es.length-1].isIntersecting; if(inView) start(); else stop(); },{threshold:0}).observe(cv);
    doc.addEventListener('visibilitychange',function(){ if(doc.hidden) stop(); else start(); });
    start();
  }
  var rt; W.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){var r2=cv.getBoundingClientRect(); if(Math.abs(r2.width-cw)>1||Math.abs(r2.height-ch)>1){ build(); if(reduce) draw(true); }},120);});
  LD.beat=function(i){jump(i);}; LD.clock=function(){return clock;};
}

/* ---------- how we did it: raw speech in, a pulsing engine with the sharks orbiting it, an organised table out ---------- */
var M=W.METHOD, mc=$('machc'), msec=$('how');
if(M&&mc&&msec&&Array.isArray(M.lines)&&M.lines.length){
  msec.hidden=false;
  var sumEl=$('sum');
  if(sumEl) sumEl.innerHTML='<bdi class="ld-num" data-m="hours">0</bdi> ساعة فيديو · <bdi class="ld-num" data-m="words">0</bdi> كلمة ← <bdi class="ld-num" data-m="pitches">0</bdi> بيتش و<bdi class="ld-num" data-m="offers">0</bdi> عرض';
  [].forEach.call(doc.querySelectorAll('[data-count],[data-m]'),function(el){
    var key=el.getAttribute('data-count')||el.getAttribute('data-m'), n=+M[key];
    if(!isFinite(n)){ el.textContent=''; return; }
    counters.push({el:el,go:function(){ countEl(el,n); }});
  });
  pend=pend.concat([].slice.call(msec.querySelectorAll('[data-in]')).filter(function(e){return pend.indexOf(e)<0;}));
  // the sharks that orbit: one circle each, a real photo for every one, with the initials as a fallback
  var SH=SHARKS.map(function(n,i){
    var parts=n.split(' '), slug=SLUG[n], ph=PHOTO[slug], t=TINTS[i%TINTS.length];
    var o={name:n,slug:slug,ini:parts[0].charAt(0)+(parts[1]?parts[1].charAt(0):''),c1:t[0]==='--g-off'?'#8e3b1d':'#175060',c2:t[1]==='--g-off'?'#8e3b1d':t[1]==='--g-ask'?'#175060':'#6b5f55',
      arc:[40,55,30,62][i%4]/100,off:(i*29%100)/100,img:null,ok:false,oy:ph?parseFloat(ph.oy)/100:0,a0:i/Math.max(1,SHARKS.length)*6.283,x:0,y:0,r:20,hot:0};
    if(ph){ var im=new Image(); im.onload=function(){o.ok=true;}; im.src=ph.src; o.img=im; }
    return o;
  });
  var shIndex={}; SH.forEach(function(s,i){shIndex[s.name]=i;});
  var srl=doc.createElement('ul'); srl.className='ld-sr'; SH.forEach(function(s){var li=doc.createElement('li'); li.textContent=s.name; srl.appendChild(li);}); $('mach').appendChild(srl);
  var tip=doc.createElement('div'); tip.className='ld-tip'; tip.setAttribute('aria-hidden','true'); $('mach').appendChild(tip);
  // real rows for the table: a real offer (shark, amount, equity) on a real pitch with its sector, ask and outcome
  function fm(n){ return n>=1e6?nf(Math.round(n/1e5)/10)+' مليون':nf(Math.round(n/1e3))+' ألف'; }
  var rows=[];
  P.forEach(function(p){
    if(!(p.ask&&p.ask.currency==='EGP'&&+p.ask.amount>=1e6&&(p.cluster_outcome==='yes'||p.cluster_outcome==='no')&&p.bucket)) return;
    var of=null; (p.offers||[]).some(function(o){
      if(o&&+o.amount>=1e5&&+o.equity>0&&+o.equity<=100&&o.sharks&&o.sharks.length&&NAMES[o.sharks[0]]&&shIndex[NAMES[o.sharks[0]]]!==undefined){of=o;return true;} return false;});
    if(of) rows.push({sh:shIndex[NAMES[of.sharks[0]]],v:[null,SECTOR[p.bucket]||p.bucket,fm(+p.ask.amount),fm(+of.amount)+'\n'+'⁦'+(Math.round(+of.equity*10)/10)+'%⁩',p.cluster_outcome==='yes'?'صفقة':'مفيش'],deal:p.cluster_outcome==='yes'});
  });
  var HEAD=['شارك','المجال','الطلب','العرض','النتيجة'], TAGS=['عرض','طلب','انسحاب','صفقة','تقييم','نسبة','شراكة'];
  var mx=mc.getContext('2d'), mdpr=1, mw=0, mh=0, vert=true, FONT='"Readex Pro","Segoe UI",Tahoma,sans-serif', FONTH='Alexandria,"Readex Pro","Segoe UI",sans-serif';
  var L={}, lanes=[], frags=[], tablerows=[], chips=[], tags=[], arcs=[], sparks=[], casc=[], pulse=0, mclock=0, jobT=0, sparkT=0, mrun=false, mlast=0, mIn=false, tipS=-1, tipT=0, mstillMode=false;
  var mrnd=rng(77), rowRnd=rng(9), seq=0, lineI=0;
  var NC=9, NR=4;
  function mbuild(){
    var rc=mc.getBoundingClientRect(); mw=Math.max(1,rc.width); mh=Math.max(1,rc.height); mdpr=Math.min(W.devicePixelRatio||1,2);
    mc.width=Math.round(mw*mdpr); mc.height=Math.round(mh*mdpr); vert=mw<760;
    var cf;
    if(vert){
      NC=9; NR=4; L.slots=3; L.rowH=Math.min(50,mh*0.36/4); L.T={x:12,y:mh-12-L.rowH*4,w:mw-24,h:L.rowH*4};
      L.stream={x:0,y:0,w:mw,h:mh*0.2};
      L.ew=Math.min(mw*0.5,200); L.eh=mh*0.13; L.sr=mw<380?17:19;
      L.E={x:mw/2,y:Math.max(L.stream.h+L.sr*2+L.eh/2+16,(L.T.y-12-L.sr)*0.5+L.stream.h*0.45)};
      L.rx=L.ew/2+L.sr+26; L.ry=L.eh/2+L.sr+20; L.dir=[0,1]; cf=[.13,.27,.2,.21,.19];
    } else {
      NC=7; NR=8; L.slots=5; L.rowH=Math.min(52,mh*0.8/6); L.T={x:mw*0.03,y:(mh-L.rowH*6)/2,w:mw*0.34,h:L.rowH*6};
      L.stream={x:mw*0.68,y:0,w:mw*0.32,h:mh};
      L.sr=mw>1500?27:24; L.ew=mw*0.11; L.eh=mh*0.5; L.E={x:mw*0.52,y:mh/2};
      L.rx=L.ew/2+L.sr+40; L.ry=Math.min(mh/2-L.sr-8,L.eh/2+L.sr+26); L.dir=[-1,0]; cf=[.12,.26,.2,.22,.2];
    }
    var x=L.T.x+L.T.w; L.cols=cf.map(function(f){var w=L.T.w*f; x-=w; return {x:x,w:w,c:x+w/2};});
    L.f=vert?12.5:13.5;
    // the speech stream runs in lanes, so two lines can never meet: one lane per row of text, a fixed speed per lane
    lanes=[]; frags=[]; var i;
    if(vert){ lanes.push({v:0.036,x:mw/2,last:null,sizeBase:13}); L.D=Math.max(40,L.E.y-L.ry-L.sr-14); }
    else{
      var n=Math.min(9,Math.max(5,Math.floor((mh-44)/32)));
      for(i=0;i<n;i++) lanes.push({y:24+i*(mh-48)/(n-1),v:0.026+((i*37)%5)*0.0075,sizeBase:12.5+((i*53)%4)*1.15,wt:[300,400,500,400][i%4],a:0.5+((i*29)%4)*0.08,last:null});
      L.x0=L.stream.x+L.stream.w+30; L.D=Math.max(60,L.x0-(L.E.x+L.rx+L.sr+26));
    }
  }
  function measureFrag(f){
    var size=f.size; mx.font=f.wt+' '+size+'px '+FONT; mx.direction='rtl';
    var words=M.lines[f.i].split(' ').filter(Boolean), sp=mx.measureText(' ').width||size*0.3, tot=0;
    f.words=words.map(function(t){var w=mx.measureText(t).width; tot+=w; return {t:t,w:w};}); tot+=sp*(words.length-1); f.tw=tot; f.sp=sp;
    f.hot=-1; var best=0; f.words.forEach(function(w,k){ if(w.t.length>=3&&w.w>best){best=w.w; f.hot=k;} });
  }
  function spawnFrag(init,laneI){
    var lane=lanes[laneI===undefined?Math.floor(mrnd()*lanes.length):laneI];
    if(!lane) return;
    var last=lane.last, f={lane:lane,i:(lineI++*7+Math.floor(mrnd()*5))%M.lines.length,s:0,noticed:false,wt:lane.wt||[300,400,500][Math.floor(mrnd()*3)],size:vert?(12.5+Math.floor(mrnd()*3)*0.9):lane.sizeBase,a:lane.a||(0.5+mrnd()*0.25),jit:(mrnd()-.5)*(vert?Math.max(0,mw-60):0)};
    measureFrag(f);
    if(vert) f.a=0.46+mrnd()*0.22;
    var need=vert?(f.size*2.6):(f.tw+46);
    if(last&&!init&&last.s<need) return;     // the lane is still busy: wait
    f.s=init||0; if(vert&&f.tw>mw-40){ f.size=12.5; measureFrag(f); }
    if(vert){ var lim=Math.max(0,(mw-24-f.tw)/2); f.jit=Math.max(-lim,Math.min(lim,f.jit)); }
    if(!lane.last||f.s<=lane.last.s) lane.last=f; frags.push(f);
  }
  function fragPos(f){
    var k=f.s/L.D;
    if(vert) return {x:mw/2+f.jit,y:-10+(f.s/L.D)*(L.D+10),k:k};
    var ly=f.lane.y; return {x:L.x0-f.s-f.tw/2,y:ly+(L.E.y-ly)*0.1*k,k:k};
  }
  function bez(a,b,c,t){var u=1-t;return u*u*a+2*u*t*b+t*t*c;}
  function addRow(){
    if(!rows.length) return;
    var rec=rows[Math.floor(rowRnd()*rows.length)];
    var r={v:rec.v,sh:rec.sh,slot:-0.6,cells:[0,0,0,0,0],deal:rec.deal,id:seq++};
    tablerows.forEach(function(o){o.k++;}); r.k=0; tablerows.push(r);
    if(tablerows.length>L.slots+2) tablerows.shift();
    for(var c=1;c<5;c++) chips.push({r:r,c:c,t0:mclock+c*240+700,dur:1100,done:false});
    arcs.push({r:r,s:rec.sh,t0:mclock,dur:1500,done:false}); SH[rec.sh].hot=1; cascade(Math.floor(mrnd()*NC),Math.floor(mrnd()*NR));
  }
  function cascade(i,j){ casc.push({i:i,j:j,t0:mclock}); pulse=Math.max(pulse,0.8); }
  function rr(x,y,w,h,r){ mx.beginPath(); mx.moveTo(x+r,y); mx.arcTo(x+w,y,x+w,y+h,r); mx.arcTo(x+w,y+h,x,y+h,r); mx.arcTo(x,y+h,x,y,r); mx.arcTo(x,y,x+w,y,r); mx.closePath(); }
  // one shark circle: photo or initials, with the soft double ring of the page's avatars
  function drawShark(s,x,y,r,small,al){
    mx.globalAlpha=al; mx.fillStyle='#fdf6f0'; mx.beginPath(); mx.arc(x,y,r,0,6.283); mx.fill();
    mx.fillStyle='rgba('+(s.c1==='#8e3b1d'?'142,59,29':'23,80,96')+',.08)'; mx.beginPath(); mx.arc(x,y,r,0,6.283); mx.fill();
    if(s.ok){
      mx.save(); mx.beginPath(); mx.arc(x,y,r-(small?1.5:3),0,6.283); mx.clip();
      var iw=s.img.naturalWidth, ih=s.img.naturalHeight, sy=Math.max(0,(ih-iw)*s.oy);
      mx.drawImage(s.img,0,sy,iw,iw,x-r,y-r,r*2,r*2); mx.restore();
    } else {
      mx.fillStyle=s.c1; mx.font='300 '+(r*0.82).toFixed(1)+'px '+FONTH; mx.direction='rtl'; mx.textAlign='center'; mx.textBaseline='middle'; mx.fillText(s.ini,x,y+r*0.06);
    }
    mx.lineCap='round'; mx.lineWidth=small?1.6:2.4; var rad=r-mx.lineWidth/2, a=-1.5708+s.off*6.283, L1=s.arc*6.283;
    mx.strokeStyle=s.c1; mx.beginPath(); mx.arc(x,y,rad,a,a+L1); mx.stroke();
    mx.strokeStyle=s.c2; mx.globalAlpha=al*0.9; mx.beginPath(); mx.arc(x,y,rad,a+L1+0.9,a+L1+0.9+(s.arc>0.5?0.5:0.65)*3.14); mx.stroke();
    mx.globalAlpha=1;
  }
  function nodeXY(i,j){ return [L.E.x+(i/(NC-1)-.5)*L.ew, L.E.y+(j/(NR-1)-.5)*L.eh]; }
  function drawEngine(t,still){
    var E=L.E, e0=Math.max(0,pulse), i, j, k;
    // a breathing glow behind the grid, brighter when a word is taken in
    var gr=mx.createRadialGradient(E.x,E.y,4,E.x,E.y,Math.max(L.ew,L.eh)*0.75);
    gr.addColorStop(0,'rgba(142,59,29,'+(0.10+0.2*e0+0.04*Math.sin(t*0.003)).toFixed(3)+')'); gr.addColorStop(0.6,'rgba(23,80,96,'+(0.06+0.06*e0).toFixed(3)+')'); gr.addColorStop(1,'rgba(23,80,96,0)');
    mx.globalAlpha=1; mx.fillStyle=gr; mx.beginPath(); mx.arc(E.x,E.y,Math.max(L.ew,L.eh)*0.75,0,6.283); mx.fill();
    var scan=still?0.5:(t*0.0006)%1, lit=[];
    for(i=0;i<NC;i++){ lit[i]=[]; for(j=0;j<NR;j++){
      var u0=i/(NC-1), v0=j/(NR-1), dist=Math.hypot(u0-.5,v0-.5), wv=0.5+0.5*Math.sin(dist*8-t*0.0042), sc2=vert?v0:1-u0, near=Math.max(0,1-Math.abs(sc2-scan)*6), cs=0;
      for(k=0;k<casc.length;k++){ var c=casc[k], d2=Math.hypot((i-c.i)*(vert?1:1.1),(j-c.j)*1.2), ph=(t-c.t0)*0.006; cs+=Math.max(0,1-Math.abs(d2-ph)*0.9)*Math.max(0,1-(t-c.t0)/1900); }
      lit[i][j]=Math.min(1,0.2*wv+0.42*near+0.85*cs+0.12*e0);
    } }
    // grid lines, lit by the nodes at their two ends
    mx.lineWidth=1;
    for(i=0;i<NC;i++) for(j=0;j<NR;j++){
      var p=nodeXY(i,j), q;
      if(i<NC-1){ q=nodeXY(i+1,j); mx.globalAlpha=0.08+0.28*Math.max(lit[i][j],lit[i+1][j]); mx.strokeStyle=cs0(lit[i][j]); mx.beginPath(); mx.moveTo(p[0],p[1]); mx.lineTo(q[0],q[1]); mx.stroke(); }
      if(j<NR-1){ q=nodeXY(i,j+1); mx.globalAlpha=0.08+0.28*Math.max(lit[i][j],lit[i][j+1]); mx.strokeStyle=cs0(lit[i][j]); mx.beginPath(); mx.moveTo(p[0],p[1]); mx.lineTo(q[0],q[1]); mx.stroke(); }
    }
    // sparks travelling along the lines
    for(k=0;k<sparks.length;k++){
      var sp=sparks[k], kk=(t-sp.t0)/sp.dur; if(kk<0||kk>1) continue;
      var a1=nodeXY(sp.i,sp.j), b1=sp.h?nodeXY(Math.min(NC-1,sp.i+1),sp.j):nodeXY(sp.i,Math.min(NR-1,sp.j+1)), e1=ease(kk);
      var hx=a1[0]+(b1[0]-a1[0])*e1, hy=a1[1]+(b1[1]-a1[1])*e1, tx2=a1[0]+(b1[0]-a1[0])*Math.max(0,e1-0.45), ty2=a1[1]+(b1[1]-a1[1])*Math.max(0,e1-0.45);
      mx.globalAlpha=0.85*Math.sin(Math.PI*kk); mx.strokeStyle='#b4532a'; mx.lineWidth=2; mx.lineCap='round'; mx.beginPath(); mx.moveTo(tx2,ty2); mx.lineTo(hx,hy); mx.stroke();
      mx.fillStyle='#e0875a'; mx.beginPath(); mx.arc(hx,hy,2.4,0,6.283); mx.fill();
    }
    // nodes
    for(i=0;i<NC;i++) for(j=0;j<NR;j++){
      var pn=nodeXY(i,j), L0=lit[i][j];
      mx.globalAlpha=Math.min(1,0.28+0.7*L0); mx.fillStyle=L0>0.62?'#8e3b1d':'#175060'; mx.beginPath(); mx.arc(pn[0],pn[1],2+2.6*L0,0,6.283); mx.fill();
      if(L0>0.68){ mx.globalAlpha=(L0-0.68)*0.6; mx.fillStyle='#e0875a'; mx.beginPath(); mx.arc(pn[0],pn[1],6+5*L0,0,6.283); mx.fill(); }
    }
    mx.globalAlpha=1;
  }
  function cs0(v){ return v>0.62?'#8e3b1d':'#175060'; }
  function mdraw(still){
    var d, i, x, y, c, E=L.E, t=mclock, T=L.T;
    mx.setTransform(mdpr,0,0,mdpr,0,0); mx.clearRect(0,0,mw,mh); mx.direction='rtl'; mx.textAlign='center'; mx.textBaseline='middle';
    // table card
    mx.globalAlpha=1; mx.fillStyle='rgba(253,246,240,.9)'; rr(T.x-8,T.y-8,T.w+16,T.h+16,16); mx.fill(); mx.strokeStyle='rgba(29,26,23,.1)'; mx.lineWidth=1; mx.stroke();
    tablerows.forEach(function(r){
      r.slot+=(r.k-r.slot)*(still?1:0.12);
      if(r.slot>L.slots+0.3) return;
      var ry=T.y+L.rowH*(1+r.slot)+L.rowH*0.5, fade=r.slot>L.slots-0.9?clamp(1-(r.slot-(L.slots-0.9))/1.1):1;
      if(r.slot>0.05||r.cells[1]>0){ mx.strokeStyle='rgba(29,26,23,.07)'; mx.globalAlpha=fade; mx.beginPath(); mx.moveTo(T.x,ry+L.rowH/2); mx.lineTo(T.x+T.w,ry+L.rowH/2); mx.stroke(); }
      r.y=ry; r.fade=fade;
      for(c=0;c<5;c++){
        var u=r.cells[c]; if(u<=0) continue;
        mx.globalAlpha=fade*Math.min(1,u*1.4);
        if(c===0){ var sr0=Math.min(15,L.rowH*0.34); drawShark(SH[r.sh],L.cols[0].c,ry,sr0,true,fade*Math.min(1,u*1.4)); continue; }
        mx.font=(c===4&&r.deal?'600 ':'400 ')+L.f+'px '+FONT; mx.fillStyle=c===4?(r.deal?'#8e3b1d':'#6b5f55'):'#1d1a17';
        var parts=r.v[c].split('\n');
        if(parts.length>1){ mx.fillText(parts[0],L.cols[c].c,ry-L.rowH*0.17); mx.font='400 '+(L.f-1)+'px '+FONT; mx.fillStyle='#6b5f55'; mx.fillText(parts[1],L.cols[c].c,ry+L.rowH*0.2); }
        else mx.fillText(r.v[c],L.cols[c].c,ry);
      }
    });
    mx.globalAlpha=1;
    drawEngine(t,still);
    // raw speech: words flow in, a few at a time; one word glows as the engine notices it
    mx.textBaseline='middle'; mx.direction='rtl'; mx.textAlign='center';
    for(i=0;i<frags.length;i++){
      d=frags[i]; var ps=fragPos(d), k=ps.k;
      var env=Math.min(1,d.s/46)*(1-clamp((k-0.6)/0.36)); if(env<=0.01) continue;
      var hotK=d.hot>=0?Math.max(0,Math.sin(Math.PI*clamp((k-0.26)/0.3))):0;
      mx.font=d.wt+' '+d.size+'px '+FONT;
      var cx=ps.x+d.tw/2, wi;
      for(wi=0;wi<d.words.length;wi++){
        var w=d.words[wi], wa=clamp((d.s-wi*16)/26); if(wa<=0){ cx-=w.w+d.sp; continue; }
        var isHot=wi===d.hot&&hotK>0, wc=cx-w.w/2;
        if(isHot){ mx.shadowColor='rgba(180,83,42,'+(0.85*hotK).toFixed(2)+')'; mx.shadowBlur=14*hotK; mx.fillStyle='#8e3b1d'; mx.globalAlpha=Math.min(1,d.a*env*(1+hotK*0.9)); mx.font='600 '+d.size+'px '+FONT; }
        else { mx.fillStyle='#4a433d'; mx.globalAlpha=d.a*env*wa; mx.font=d.wt+' '+d.size+'px '+FONT; }
        mx.fillText(w.t,wc,ps.y);
        if(isHot){ mx.shadowBlur=0; mx.shadowColor='transparent'; d.hx=wc; d.hy=ps.y; }
        cx-=w.w+d.sp;
      }
      mx.shadowBlur=0;
      if(!d.noticed&&k>0.5&&d.hot>=0&&!still){ d.noticed=true; cascade(vert?Math.floor(mrnd()*NC):NC-1,Math.floor(mrnd()*NR)); (function(){})({x:d.hx===undefined?ps.x:d.hx,y:d.hy===undefined?ps.y:d.hy,word:TAGS[Math.floor(mrnd()*TAGS.length)],t0:mclock,dur:1000}); }
    }
    mx.globalAlpha=1; mx.shadowBlur=0;
    // the sharks: a slow ring of circles around the engine
    var ang0=still?0:t*0.00011;
    for(i=0;i<SH.length;i++){
      var s=SH[i], an=s.a0+ang0; s.x=E.x+Math.cos(an)*L.rx; s.y=E.y+Math.sin(an)*L.ry; s.r=L.sr;
      s.hot*=still?1:0.985;
      if(s.hot>0.03||i===tipS){ mx.globalAlpha=0.28*Math.max(s.hot,i===tipS?0.8:0); mx.strokeStyle='#8e3b1d'; mx.lineWidth=1.5; mx.beginPath(); mx.arc(s.x,s.y,s.r+4+3*(1-s.hot),0,6.283); mx.stroke(); }
      drawShark(s,s.x,s.y,s.r,false,1);
    }
    mx.globalAlpha=1; mx.direction='rtl'; mx.textAlign='center'; mx.textBaseline='middle';
    // an offer: a thin arc flies from the shark who made it to its row
    arcs.forEach(function(a0){
      var k=(mclock-a0.t0)/a0.dur; if(k<0||k>1.25) return; var kk=clamp(k), s=SH[a0.s], ty=T.y+L.rowH*1.5, dx=L.cols[0].c;
      var cxp=(s.x+dx)/2+(E.x-(s.x+dx)/2)*0.35, cyp=(s.y+ty)/2+(E.y-(s.y+ty)/2)*0.35, te=inout(kk), tt=Math.max(0,te-0.5);
      mx.globalAlpha=0.7*(1-clamp((k-1)/0.25)); mx.strokeStyle='#8e3b1d'; mx.lineWidth=1.3; mx.lineCap='round'; mx.beginPath();
      for(var q=0;q<=14;q++){ var tq=tt+(te-tt)*q/14, px=bez(s.x,cxp,dx,tq), py=bez(s.y,cyp,ty,tq); if(q) mx.lineTo(px,py); else mx.moveTo(px,py); } mx.stroke();
      mx.globalAlpha=0.9*(1-clamp((k-1)/0.25)); mx.fillStyle='#8e3b1d'; mx.beginPath(); mx.arc(bez(s.x,cxp,dx,te),bez(s.y,cyp,ty,te),2.6,0,6.283); mx.fill();
      if(k>=1&&!a0.done){ a0.done=true; a0.r.cells[0]=0.01; pulse=Math.max(pulse,0.6); }
    });
    mx.globalAlpha=1;
    // words that were noticed: an opaque chip lifts out of the speech and drops into the engine
    tags.forEach(function(g){
      var k=(mclock-g.t0)/g.dur; if(k<0||k>=1) return; var te=inout(k);
      var gx=vert?g.x:g.x-te*Math.min(110,Math.max(0,g.x-(E.x+L.rx+L.sr+30))), gy=g.y-L.f*1.4+(vert?-te*3:(E.y-g.y)*0.1*te); mx.font='500 '+L.f+'px '+FONT; var tw=mx.measureText(g.word).width+18;
      mx.globalAlpha=Math.min(1,k*8)*(1-clamp((k-0.55)/0.45)); mx.fillStyle='#f3dccf'; rr(gx-tw/2,gy-12,tw,24,12); mx.fill(); mx.strokeStyle='#8e3b1d'; mx.lineWidth=1; mx.stroke(); mx.fillStyle='#8e3b1d'; mx.fillText(g.word,gx,gy+0.5);
      if(k>0.8&&!g.done){ g.done=true; pulse=Math.max(pulse,0.9); }
    });
    // extracted pieces, sent to their cell in the table (opaque chips)
    chips.forEach(function(ch0){
      var k=(mclock-ch0.t0)/ch0.dur; if(k<0||k>=1.15) return;
      var kk=clamp(k), te=inout(kk), cell=L.cols[ch0.c], ty=T.y+L.rowH*1.5;
      var sx=E.x+(vert?(ch0.c-2)*L.ew*0.16:0), sy=E.y+(vert?L.eh*0.2:(ch0.c-2)*L.eh*0.14);
      var mxp=(sx+cell.c)/2+(vert?0:-20), myp=(sy+ty)/2+(vert?0:(ch0.c-2)*10);
      var x1=bez(sx,mxp,cell.c,te), y1=bez(sy,myp,ty,te), word=ch0.r.v[ch0.c].replace('\n',' · ');
      mx.globalAlpha=Math.min(1,kk*5)*(1-clamp((kk-0.92)/0.08));
      mx.font='500 '+L.f+'px '+FONT; var tw=mx.measureText(word).width+16;
      mx.fillStyle='#f3dccf'; rr(x1-tw/2,y1-12,tw,24,12); mx.fill(); mx.strokeStyle='#8e3b1d'; mx.lineWidth=1; mx.stroke(); mx.fillStyle='#8e3b1d'; mx.fillText(word,x1,y1+0.5);
      if(k>=0.92&&!ch0.done){ ch0.done=true; ch0.r.cells[ch0.c]=0.01; pulse=0.9; }
    });
    mx.globalAlpha=1;
    // the header strip sits on top, so a word on its way to a cell slides out from under it and never crosses the header text
    mx.fillStyle='#fbf3ec'; mx.fillRect(T.x-6,T.y-4,T.w+12,L.rowH+3);
    mx.font='500 '+(L.f-.5)+'px '+FONT; mx.fillStyle='#6b5f55'; mx.direction='rtl'; mx.textAlign='center';
    for(c=0;c<5;c++) mx.fillText(HEAD[c],L.cols[c].c,T.y+L.rowH*0.5);
    mx.strokeStyle='rgba(29,26,23,.14)'; mx.lineWidth=1; mx.beginPath(); mx.moveTo(T.x,T.y+L.rowH-1); mx.lineTo(T.x+T.w,T.y+L.rowH-1); mx.stroke();
    placeTip();
  }
  function placeTip(){
    if(tipS<0){ tip.classList.remove('is-on'); return; }
    var s=SH[tipS]; tip.textContent=s.name; tip.classList.add('is-on');
    var w=tip.offsetWidth||90, x=Math.max(6,Math.min(mw-w-6,s.x-w/2)), y=s.y-s.r-34; if(y<4) y=s.y+s.r+8;
    tip.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)';
  }
  function hit(e){
    var rc=mc.getBoundingClientRect(), x=e.clientX-rc.left, y=e.clientY-rc.top, b=-1, bd=1e9;
    SH.forEach(function(s,i){ var dd=Math.hypot(s.x-x,s.y-y); if(dd<s.r+8&&dd<bd){bd=dd;b=i;} }); return b;
  }
  function setTip(i){ tipS=i; placeTip(); if(mstillMode) mdraw(true); }
  mc.addEventListener('pointermove',function(e){ if(e.pointerType==='mouse') setTip(hit(e)); });
  mc.addEventListener('pointerleave',function(e){ if(e.pointerType==='mouse') setTip(-1); });
  mc.addEventListener('pointerdown',function(e){
    var h=hit(e); setTip(h); clearTimeout(tipT);
    if(h>=0&&e.pointerType!=='mouse') tipT=setTimeout(function(){setTip(-1);},2000);
  });
  function mstep(dt){
    mclock+=dt; pulse*=Math.pow(0.9925,dt*0.5);
    var i; for(i=0;i<frags.length;i++) frags[i].s+=frags[i].lane.v*dt;
    frags=frags.filter(function(f){ if(f.s>=L.D){ if(f.lane.last===f) f.lane.last=null; return false; } return true; });
    for(i=0;i<(vert?2:3);i++) spawnFrag(0);
    jobT+=dt; if(jobT>2600){ jobT=0; addRow(); }
    sparkT-=dt; if(sparkT<=0){ sparkT=140+mrnd()*220; var h=mrnd()<0.5; sparks.push({h:h,i:Math.floor(mrnd()*(h?NC-1:NC)),j:Math.floor(mrnd()*(h?NR:NR-1)),t0:mclock,dur:420+mrnd()*380}); if(mrnd()<0.2) cascade(Math.floor(mrnd()*NC),Math.floor(mrnd()*NR)); }
    sparks=sparks.filter(function(s){return mclock-s.t0<s.dur;}); casc=casc.filter(function(c){return mclock-c.t0<1900;});
    tablerows.forEach(function(r){ for(var c=0;c<5;c++) if(r.cells[c]>0&&r.cells[c]<1) r.cells[c]=Math.min(1,r.cells[c]+dt/380); });
    chips=chips.filter(function(c){return mclock-c.t0<c.dur*1.2;}); arcs=arcs.filter(function(a){return mclock-a.t0<a.dur*1.3;}); tags=tags.filter(function(g){return mclock-g.t0<g.dur;});
  }
  function mloop(ts){
    if(!mrun) return; var dt=Math.min(50,ts-(mlast||ts)); mlast=ts; mstep(dt); mdraw(false); requestAnimationFrame(mloop);
  }
  function mstart(){ if(mrun||reduce||!mIn||doc.hidden) return; mrun=true; mlast=0; requestAnimationFrame(mloop); }
  function mstop(){ mrun=false; }
  function prefill(){
    frags=[]; lanes.forEach(function(l){l.last=null;});
    if(vert){ for(var n=0;n<5;n++) spawnFrag(8+n*(L.D/5.2),0); }
    else lanes.forEach(function(l,li){ spawnFrag(10+((li*0.37)%1)*L.D*0.78,li); });
  }
  function mstill(){
    mstillMode=true; mbuild(); prefill(); tablerows=[]; chips=[]; arcs=[]; tags=[]; sparks=[]; casc=[]; casc.push({i:Math.floor(NC/2),j:1,t0:-300});
    mclock=0;
    for(var i=0;i<3&&rows.length;i++){ var rec=rows[(i*7)%rows.length], r={v:rec.v,sh:rec.sh,slot:2-i,k:2-i,cells:[1,1,1,1,1],deal:rec.deal}; tablerows.push(r); }
    pulse=0.2; mdraw(true);
  }
  var begin=function(){
    mbuild();
    if(reduce||!rows.length){ mstill(); SH.forEach(function(s){ if(s.img) s.img.addEventListener('load',function(){mdraw(true);}); }); return; }
    prefill(); addRow(); jobT=1200;
    if('IntersectionObserver' in W) new IntersectionObserver(function(es){ mIn=es[es.length-1].isIntersecting; if(mIn) mstart(); else mstop(); },{threshold:0}).observe(mc);
    else { mIn=true; mstart(); }
    doc.addEventListener('visibilitychange',function(){ if(doc.hidden) mstop(); else mstart(); });
  };
  var mrt; W.addEventListener('resize',function(){clearTimeout(mrt);mrt=setTimeout(function(){var r2=mc.getBoundingClientRect(); if(Math.abs(r2.width-mw)>1||Math.abs(r2.height-mh)>1){ mbuild(); prefill(); if(mstillMode||reduce) mstill(); }},150);});
  (doc.fonts&&doc.fonts.load?Promise.all([doc.fonts.load('400 12.5px "Readex Pro"'),doc.fonts.load('300 12.5px "Readex Pro"'),doc.fonts.load('500 12.5px "Readex Pro"'),doc.fonts.load('600 12.5px "Readex Pro"'),doc.fonts.load('300 20px Alexandria')]).catch(function(){}):Promise.resolve()).then(begin);
}

LD.ready=true; check();
(doc.fonts&&doc.fonts.ready?doc.fonts.ready:Promise.resolve()).then(q);
W.addEventListener('load',q);
})();
