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
var PHOTO={'robert-herjavec':{src:'assets/img/sharks/robert-herjavec.jpg',oy:'16%'},'mohamed-mansour':{src:'assets/img/sharks/mohamed-mansour.jpg',oy:'34%'}};

/* ---------- logo wall: the best-known companies per sector, from the data; only those whose official logo we hold ---------- */
function slugify(n){return String(n).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');}
var CREDITS=null;
function buildWall(){
  var wall=$('wall'), sec=$('logos'); if(!wall||!CREDITS||!CREDITS.logos) return;
  var by={};   // bucket -> {name: valuation}
  P.forEach(function(p){
    if(p.cluster_outcome!=='yes'||!p.name||!p.bucket) return;
    var v=(p.ask&&+p.ask.valuation)||0; (by[p.bucket]=by[p.bucket]||{});
    if(by[p.bucket][p.name]===undefined||by[p.bucket][p.name]<v) by[p.bucket][p.name]=v;
  });
  var buckets=Object.keys(by).sort(function(a,b){return Object.keys(by[b]).length-Object.keys(by[a]).length;}).slice(0,8), made=0;
  buckets.forEach(function(b){
    if(made>=6) return;
    var top=Object.keys(by[b]).sort(function(x,y){return by[b][y]-by[b][x];}).slice(0,3), items=[];
    top.forEach(function(n){var c=CREDITS.logos[slugify(n)]; if(c) items.push({n:n,c:c});});
    if(!items.length) return; made++;
    var g=doc.createElement('div'); g.className='ld-grp'; g.setAttribute('data-in','');
    g.innerHTML='<h3 class="ld-grp__t">'+(SECTOR[b]||b)+'</h3><ul class="ld-logos">'+items.map(function(it){
      return '<li class="ld-logo-tile'+(it.c.onDark?' is-dark':'')+'" tabindex="0" aria-label="'+it.n+'"><img src="assets/img/'+it.c.file+'" alt="'+it.n+'" loading="lazy" decoding="async"></li>';}).join('')+'</ul>';
    wall.appendChild(g); pend.push(g);
  });
  if(made&&sec) sec.hidden=false;
  [].forEach.call(wall.querySelectorAll('.ld-logo-tile'),function(t){
    t.addEventListener('click',function(){t.classList.toggle('is-on');});
    t.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();t.classList.toggle('is-on');}});
  });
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
  var NB=BEATS.length, BEAT=4200, MORPH=1500;
  var fg=$('figure'); if(fg) fg.setAttribute('aria-label','رسم: نقطة لكل فكرة اتعرضت، '+nf(N)+' فكرة'+(D?'، منها '+nf(D)+' صفقة':'')+(O?'، و'+nf(O)+' عرض':'')+(K?'، من '+nf(K)+' شارك':''));
  var beatIn=$('beatin'), beatN=$('beatn'), beatL=$('beatl'), beatKey=$('beatkey'), tabsEl=$('tabs'), stillEl=$('still');
  var tabs=[], fills=[];
  BEATS.forEach(function(b,i){
    var bt=doc.createElement('button'); bt.type='button'; bt.className='ld-tab'; bt.setAttribute('aria-label',nf(b.n)+' '+b.l); bt.setAttribute('aria-pressed','false');
    bt.innerHTML='<i><b></b></i>'; bt.addEventListener('click',function(){jump(i);}); tabsEl.appendChild(bt); tabs.push(bt); fills.push(bt.querySelector('b'));
    var li=doc.createElement('li'); li.innerHTML='<b>'+nf(b.n)+'</b><span>'+b.l+'</span>'; stillEl.appendChild(li);
  });
  var ctx=cv.getContext('2d');
  var FIN=new Path2D('M7 36 C16 34 27 24 30 6 C31 21 38 31 44 36 Z'), FX=7, FY=6, FW=37, FH=30;
  var dots=[], sharks=[], rings=[], dpr=1, cw=0, ch=0, cx0=0, cy0=0, bx=0, by=0;
  var unit=null;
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
    var ox=(cw-FW*sc)/2-FX*sc, oy=(fh-FH*sc)/2-FY*sc+2;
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
    ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,cw,ch);
    if(shown===beat&&!still){ var B=BEATS[beat], v=Math.round(B.n*ease((beatT-(beat?260:300))/(beat?1500:2300))); var txt=nf(v); if(txt!==lastTxt){ beatN.textContent=txt; lastTxt=txt; } }
    // soft wave line beneath the fin
    var wy=ch*0.915, wa=1-0.85*cur.ring, wph=clock*0.0011;
    if(wa>0.02){
      ctx.lineWidth=1.6; ctx.lineCap='round';
      for(var w=0;w<2;w++){
        ctx.globalAlpha=(w?0.16:0.3)*wa*(still?1:Math.min(1,clock/1800)); ctx.strokeStyle=w?'#8e3b1d':'#175060'; ctx.beginPath();
        for(x=cw*0.08;x<=cw*0.92;x+=6){ y=wy+w*7+Math.sin(x*0.034+wph*(w?-1:1)+w)*3.2+Math.sin(x*0.011+wph*0.6)*2.2; if(x<=cw*0.08+1) ctx.moveTo(x,y); else ctx.lineTo(x,y); }
        ctx.stroke();
      }
    }
    var sway=still?0:Math.sin(clock*0.00052)*0.028, cs=Math.cos(sway), sn=Math.sin(sway), gs=cur.gs, now=clock;
    var gat=cur.gat, dim=cur.dim, rust=cur.rust;
    for(i=0;i<dots.length;i++){
      d=dots[i];
      var ek=clamp((now-d.del)/1250), e=ease(ek); if(still) {ek=1;e=1;}
      // pose: scale about the fin's centre, then sway about the fin's base
      var px=cx0+d.rx*gs, py=cy0+d.ry*gs, dxs=px-bx, dys=py-by;
      var fx=bx+dxs*cs-dys*sn, fy=by+dxs*sn+dys*cs;
      x=d.sx+(fx-d.sx)*e; y=d.sy+(fy-d.sy)*e;
      if(!still){ x+=Math.sin(now*0.0007+d.ph)*0.9*e; y+=Math.cos(now*0.0006+d.ph)*0.9*e; }
      var g=clamp(gat*1.5-d.g*0.5), ge=inout(g);
      if(gat>0&&!d.sh){ var s=sharks[d.near]; x+=(s.fx-x)*ge; y+=(s.fy-y)*ge; }
      d.fx=fx; d.fy=fy; d.x=x; d.y=y;
      if(d.sh) continue;
      var shimmer=still?1:0.86+0.14*Math.sin(now*0.0016+d.ph*2);
      var a=d.al*Math.min(1,ek*3)*(0.35+0.65*e)*shimmer;
      if(!d.deal) a*=1-0.78*dim; else a*=1-0.12*cur.ring;
      a*=1-ge*0.97;
      if(a<0.01) continue;
      ctx.globalAlpha=a; ctx.fillStyle=mix(TEAL,RUST,d.deal?rust:0);
      ctx.beginPath(); ctx.arc(x,y,d.r*(1-0.55*ge),0,6.283); ctx.fill();
    }
    // offers: a second ring of tiny dots, one per offer, flying out of the deal dots
    if(cur.ring>0.01){
      ctx.fillStyle='#8e3b1d';
      for(i=0;i<rings.length;i++){
        var rg=rings[i], rk=ease(clamp(cur.ring*1.6-rg.st*0.6)); if(rk<=0) continue;
        var ang=rg.a0+(still?0:clock*0.00007*rg.dir), tx=cx0+Math.cos(ang)*rg.rx*rg.f, ty=cy0+Math.sin(ang)*rg.ry*rg.f;
        var sx=rg.src.x, sy=rg.src.y;
        ctx.globalAlpha=rg.al*rk*Math.min(1,cur.ring*2);
        ctx.beginPath(); ctx.arc(sx+(tx-sx)*rk,sy+(ty-sy)*rk,1.7,0,6.283); ctx.fill();
      }
    }
    // sharks: twelve bigger dots, drawn last
    for(i=0;i<sharks.length;i++){
      d=sharks[i]; var ek2=clamp((now-d.del)/1250); if(still) ek2=1; var e2=ease(ek2);
      var sp=gat, rad=d.r*(1+2.3*sp)*(1-0.0*sp);
      if(sp>0.01){ ctx.globalAlpha=sp; ctx.fillStyle='#fdf6f0'; ctx.beginPath(); ctx.arc(d.x,d.y,rad+2.6,0,6.283); ctx.fill(); }
      var a0=d.al*Math.min(1,ek2*3)*(0.35+0.65*e2)*(1-0.12*cur.ring);
      ctx.globalAlpha=a0+(1-a0)*sp; ctx.fillStyle=mix(TEAL,RUST,rust); if(sp>0) ctx.fillStyle=mix(mix(TEAL,RUST,rust),INK,sp);
      ctx.beginPath(); ctx.arc(d.x,d.y,rad,0,6.283); ctx.fill();
    }
    ctx.globalAlpha=1;
  }
  var run=false, inView=true, last=0;
  function loop(ts){
    if(!run) return;
    var dt=Math.min(50,ts-(last||ts)); last=ts;
    clock+=dt; beatT+=dt; morphT=Math.min(MORPH,morphT+dt);
    if(beatT>=BEAT&&clock>2400) setBeat((beat+1)%NB);
    if(beatT>=BEAT&&clock<=2400) beatT=BEAT-1;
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

/* ---------- how we did it: raw speech in, an engine in the middle with the sharks orbiting it, an organised table out ---------- */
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
  var AR2EN={}; Object.keys(NAMES).forEach(function(k){AR2EN[k]=NAMES[k];});
  // the sharks that orbit: one circle each, a real photo where we hold one, else the initials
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
  var HEAD=['شارك','المجال','الطلب','العرض','النتيجة'];
  var mx=mc.getContext('2d'), mdpr=1, mw=0, mh=0, vert=true, FONT='"Readex Pro","Segoe UI",Tahoma,sans-serif', FONTH='Alexandria,"Readex Pro","Segoe UI",sans-serif';
  var L={}, frags=[], tablerows=[], chips=[], arcs=[], pulse=0, mclock=0, jobT=0, mrun=false, mlast=0, mIn=false, lw=[], tipS=-1, tipT=0, mstillMode=false;
  var mrnd=rng(77), rowRnd=rng(9), seq=0, seq2=0;
  function mbuild(){
    var rc=mc.getBoundingClientRect(); mw=Math.max(1,rc.width); mh=Math.max(1,rc.height); mdpr=Math.min(W.devicePixelRatio||1,2);
    mc.width=Math.round(mw*mdpr); mc.height=Math.round(mh*mdpr); vert=mw<760;
    mx.font='400 12.5px '+FONT; lw=M.lines.map(function(t){return mx.measureText(t).width;});
    var cf;
    if(vert){
      L.slots=3; L.rowH=Math.min(50,mh*0.36/4); L.T={x:12,y:mh-12-L.rowH*4,w:mw-24,h:L.rowH*4};
      L.stream={x:0,y:0,w:mw,h:mh*0.2};
      L.ew=Math.min(mw*0.5,200); L.eh=mh*0.13; L.sr=mw<380?17:19;
      L.E={x:mw/2,y:Math.max(L.stream.h+L.sr*2+L.eh/2+16,(L.T.y-12-L.sr)*0.5+L.stream.h*0.45)};
      L.rx=L.ew/2+L.sr+26; L.ry=L.eh/2+L.sr+20; L.dir=[0,1]; cf=[.13,.27,.2,.21,.19];
    } else {
      L.slots=5; L.rowH=Math.min(52,mh*0.8/6); L.T={x:mw*0.03,y:(mh-L.rowH*6)/2,w:mw*0.34,h:L.rowH*6};
      L.stream={x:mw*0.68,y:0,w:mw*0.32,h:mh};
      L.sr=mw>1500?27:24; L.ew=mw*0.11; L.eh=mh*0.5; L.E={x:mw*0.52,y:mh/2};
      L.rx=L.ew/2+L.sr+40; L.ry=Math.min(mh/2-L.sr-8,L.eh/2+L.sr+26); L.dir=[-1,0]; cf=[.12,.26,.2,.22,.2];
    }
    var x=L.T.x+L.T.w; L.cols=cf.map(function(f){var w=L.T.w*f; x-=w; return {x:x,w:w,c:x+w/2};});
    L.f=vert?12.5:13.5;
  }
  function mkFrag(init){
    var i=Math.floor(mrnd()*M.lines.length), s=L.stream, ex=L.E.x+(mrnd()-.5)*L.ew*0.7, ey=L.E.y+(mrnd()-.5)*L.eh*0.6, sx,sy;
    if(vert){ sx=s.x+mw*0.5+(mrnd()-.5)*Math.max(0,s.w-lw[i]-24); sy=-10; }
    else { sx=s.x+s.w*0.5+mrnd()*s.w*0.4; sy=26+((seq2++*0.618034)%1)*(mh-52); }
    return {i:i,sx:sx,sy:sy,ex:ex,ey:ey,p:init?init:0,dur:(vert?6200:7000)+mrnd()*500};
  }
  function bez(a,b,c,t){var u=1-t;return u*u*a+2*u*t*b+t*t*c;}
  function addRow(){
    if(!rows.length) return;
    var rec=rows[Math.floor(rowRnd()*rows.length)];
    var r={v:rec.v,sh:rec.sh,slot:-0.6,cells:[0,0,0,0,0],deal:rec.deal,id:seq++};
    tablerows.forEach(function(o){o.k++;}); r.k=0; tablerows.push(r);
    if(tablerows.length>L.slots+2) tablerows.shift();
    for(var c=1;c<5;c++) chips.push({r:r,c:c,t0:mclock+c*240+700,dur:1100,done:false});
    arcs.push({r:r,s:rec.sh,t0:mclock,dur:1500,done:false}); SH[rec.sh].hot=1;
  }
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
        if(c===0){ var sr0=Math.min(15,L.rowH*0.34); mx.globalAlpha=fade*Math.min(1,u*1.4); drawShark(SH[r.sh],L.cols[0].c,ry,sr0,true,fade*Math.min(1,u*1.4)); continue; }
        mx.font=(c===4&&r.deal?'600 ':'400 ')+L.f+'px '+FONT; mx.fillStyle=c===4?(r.deal?'#8e3b1d':'#6b5f55'):'#1d1a17';
        var parts=r.v[c].split('\n');
        if(parts.length>1){ mx.fillText(parts[0],L.cols[c].c,ry-L.rowH*0.17); mx.font='400 '+(L.f-1)+'px '+FONT; mx.fillStyle='#6b5f55'; mx.fillText(parts[1],L.cols[c].c,ry+L.rowH*0.2); }
        else mx.fillText(r.v[c],L.cols[c].c,ry);
      }
    });
    mx.globalAlpha=1;
    // engine: a pulsing mesh of dots with a scanning bar
    var cols=vert?9:7, rws=vert?4:8, ew=L.ew, eh=L.eh, e0=Math.max(0,pulse), scan=still?0.5:(t*0.00045)%1;
    for(i=0;i<cols;i++) for(var j=0;j<rws;j++){
      var u0=cols>1?i/(cols-1):.5, v0=rws>1?j/(rws-1):.5, px=E.x+(u0-.5)*ew, py=E.y+(v0-.5)*eh;
      var dist=Math.hypot(u0-.5,v0-.5), wv=0.5+0.5*Math.sin(dist*9-t*0.0026), sc2=vert?v0:1-u0, near=Math.max(0,1-Math.abs(sc2-scan)*6);
      var al=(0.14+0.42*Math.pow(wv,3)+0.5*near+0.3*e0)*(1-dist*0.7); mx.globalAlpha=Math.min(1,al);
      mx.fillStyle=near>0.3?'#8e3b1d':'#175060'; mx.beginPath(); mx.arc(px,py,2+1.4*wv+near*1.4+e0*1.4,0,6.283); mx.fill();
      if(i<cols-1){ mx.globalAlpha=0.07+0.1*wv; mx.strokeStyle='#175060'; mx.lineWidth=1; mx.beginPath(); mx.moveTo(px,py); mx.lineTo(E.x+((i+1)/(cols-1)-.5)*ew,py); mx.stroke(); }
      if(j<rws-1){ mx.globalAlpha=0.07+0.1*wv; mx.strokeStyle='#175060'; mx.beginPath(); mx.moveTo(px,py); mx.lineTo(px,E.y+((j+1)/(rws-1)-.5)*eh); mx.stroke(); }
    }
    mx.globalAlpha=1;
    // raw speech: dense, slightly blurred fragments drifting toward the engine
    mx.font='400 12.5px '+FONT; mx.direction='rtl'; mx.textAlign='center'; mx.textBaseline='middle';
    for(i=0;i<frags.length;i++){
      d=frags[i]; var p=d.p, pe=p*p*(3-2*p)*0.35+p*0.65, x0=d.sx+(d.ex-d.sx)*pe, y0=d.sy+(d.ey-d.sy)*pe;
      var env=Math.min(1,p/0.14)*(1-clamp((p-0.28)/0.14)), sca=1-0.25*clamp((p-0.2)/0.3);
      if(env<=0.01) continue;
      mx.save(); mx.translate(x0,y0); mx.scale(sca,sca);
      if('filter' in mx) mx.filter='blur('+(0.5+0.9*clamp((p-0.4)/0.4)).toFixed(2)+'px)';
      mx.globalAlpha=0.58*env; mx.fillStyle='#4a433d'; mx.fillText(M.lines[d.i],0,0);
      mx.restore();
    }
    mx.globalAlpha=1; if('filter' in mx) mx.filter='none';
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
    // words pulled out of the speech, then sent to their cell in the table
    chips.forEach(function(ch0){
      var k=(mclock-ch0.t0)/ch0.dur; if(k<0||k>=1.15) return;
      var kk=clamp(k), te=inout(kk), cell=L.cols[ch0.c], ty=T.y+L.rowH*1.5;
      var sx=E.x+(vert?(ch0.c-2)*L.ew*0.16:0), sy=E.y+(vert?L.eh*0.2:(ch0.c-2)*L.eh*0.14);
      var mxp=(sx+cell.c)/2+(vert?0:-20), myp=(sy+ty)/2+(vert?0:(ch0.c-2)*10);
      var x1=bez(sx,mxp,cell.c,te), y1=bez(sy,myp,ty,te), word=ch0.r.v[ch0.c].replace('\n',' · ');
      mx.globalAlpha=Math.min(1,kk*5)*(1-clamp((kk-0.92)/0.08));
      mx.font='500 '+L.f+'px '+FONT; var tw=mx.measureText(word).width+16;
      mx.fillStyle='#f3dfd3'; rr(x1-tw/2,y1-12,tw,24,12); mx.fill(); mx.strokeStyle='rgba(142,59,29,.25)'; mx.lineWidth=1; mx.stroke(); mx.fillStyle='#8e3b1d'; mx.fillText(word,x1,y1+0.5);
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
    mclock+=dt; pulse*=Math.pow(0.992,dt*0.5);
    var n=vert?8:10; while(frags.length<n) frags.push(mkFrag(frags.length/n*0.9));
    frags.forEach(function(f,idx){ f.p+=dt/f.dur; if(f.p>=1){ pulse=Math.max(pulse,0.5); frags[idx]=mkFrag(0); } });
    jobT+=dt; if(jobT>2600){ jobT=0; addRow(); }
    tablerows.forEach(function(r){ for(var c=0;c<5;c++) if(r.cells[c]>0&&r.cells[c]<1) r.cells[c]=Math.min(1,r.cells[c]+dt/380); });
    chips=chips.filter(function(c){return mclock-c.t0<c.dur*1.2;}); arcs=arcs.filter(function(a){return mclock-a.t0<a.dur*1.3;});
  }
  function mloop(ts){
    if(!mrun) return; var dt=Math.min(50,ts-(mlast||ts)); mlast=ts; mstep(dt); mdraw(false); requestAnimationFrame(mloop);
  }
  function mstart(){ if(mrun||reduce||!mIn||doc.hidden) return; mrun=true; mlast=0; requestAnimationFrame(mloop); }
  function mstop(){ mrun=false; }
  function mstill(){
    mstillMode=true; mbuild(); frags=[]; for(var i=0;i<(vert?8:10);i++) frags.push(mkFrag(i/(vert?8:10)*0.9)); tablerows=[]; chips=[]; arcs=[];
    for(i=0;i<3&&rows.length;i++){ var rec=rows[(i*7)%rows.length], r={v:rec.v,sh:rec.sh,slot:2-i,k:2-i,cells:[1,1,1,1,1],deal:rec.deal}; tablerows.push(r); }
    pulse=0.2; mdraw(true);
  }
  var begin=function(){
    mbuild();
    if(reduce||!rows.length){ mstill(); SH.forEach(function(s){ if(s.img) s.img.addEventListener('load',function(){mdraw(true);}); }); return; }
    frags=[]; for(var i=0;i<(vert?8:10);i++) frags.push(mkFrag(i/(vert?8:10)*0.9));
    addRow(); jobT=1200;
    if('IntersectionObserver' in W) new IntersectionObserver(function(es){ mIn=es[es.length-1].isIntersecting; if(mIn) mstart(); else mstop(); },{threshold:0}).observe(mc);
    else { mIn=true; mstart(); }
    doc.addEventListener('visibilitychange',function(){ if(doc.hidden) mstop(); else mstart(); });
  };
  var mrt; W.addEventListener('resize',function(){clearTimeout(mrt);mrt=setTimeout(function(){var r2=mc.getBoundingClientRect(); if(Math.abs(r2.width-mw)>1||Math.abs(r2.height-mh)>1){ mbuild(); frags=[]; if(mstillMode||reduce) mstill(); }},150);});
  (doc.fonts&&doc.fonts.load?Promise.all([doc.fonts.load('400 12.5px "Readex Pro"'),doc.fonts.load('600 12.5px "Readex Pro"'),doc.fonts.load('300 20px Alexandria')]).catch(function(){}):Promise.resolve()).then(begin);
}

LD.ready=true; check();
(doc.fonts&&doc.fonts.ready?doc.fonts.ready:Promise.resolve()).then(q);
W.addEventListener('load',q);
})();
