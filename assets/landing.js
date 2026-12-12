/* =====================================================================
   landing.js · v5 · Collision-Free Living Fin + Jaw-Dropping Luminous
   AI Neural Network Engine (Desktop & Mobile!) + Serene Logo Marquee
   ===================================================================== */
(function(){
'use strict';
var doc = document, W = window, G = W.G || {}, LD = W.LD = W.LD || {};
var reduce = W.matchMedia('(prefers-reduced-motion: reduce)').matches;
function $(id){ return doc.getElementById(id); }
function nf(n){ return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function clamp(k){ return k < 0 ? 0 : k > 1 ? 1 : k; }
function ease(k){ k = clamp(k); return 1 - Math.pow(1 - k, 4); }
function inout(k){ k = clamp(k); return k < .5 ? 4*k*k*k : 1 - Math.pow(-2*k + 2, 3)/2; }
function rng(seed){ var s = seed >>> 0; return function(){ s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0)/4294967296; }; }
function esc(s){ return String(s || '').replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }

/* ---------- Live Data Computation ---------- */
var ALL = Array.isArray(W.PITCHES) ? W.PITCHES : [];
var P = ALL.filter(function(p){ return p && p.rep === true; });
var sharkSet = {}, offers = 0, deals = 0, firstV = [], erList = [], termsWith = 0;

P.forEach(function(p){
  if(p.cluster_outcome === 'yes') deals++;
  var a = p.ask || {}, egp = a.currency === 'EGP';
  var amt = egp && a.amount > 0 ? a.amount : null, eq = a.equity > 0 ? a.equity : null;
  var av = amt && eq ? amt/eq*100 : (egp && a.valuation > 0 ? a.valuation : null);
  var offs = (p.offers || []).slice().sort(function(x, y){ return (x.t == null ? 1e9 : x.t) - (y.t == null ? 1e9 : y.t); });
  var firstFound = false;
  offs.forEach(function(o){
    offers++;
    if(o.tags && o.tags.length) termsWith++;
    (o.sharks || []).forEach(function(s){ sharkSet[s] = 1; });
    var oe = o.equity > 0 ? o.equity : null, oa = egp && o.amount > 0 ? o.amount : null;
    if(oe && eq) erList.push(oe / eq);
    if(!firstFound && oe && oa && av){ firstFound = true; firstV.push((oa/oe*100)/av); }
  });
});

var medFirst = G.med ? G.med(firstV) : 0.5;
var medEr = G.med ? G.med(erList) : 2;
var NS = Object.keys(sharkSet);
var NAMES = G.AR ? G.AR.shark : {};
var SLUG = {
  'أحمد السويدي':'ahmed-el-sewedy','أيمن عباس':'ayman-abbas','محمد فاروق':'mohamed-farouk',
  'أحمد طارق':'ahmed-tarek','عبد الله سلام':'abdallah-sallam','عبدالله سلام':'abdallah-sallam',
  'دينا غبور':'dina-ghabbour','ياسين منصور':'yasseen-mansour','محمد منصور':'mohamed-mansour',
  'هند صبري':'hend-sabry','هالة القاسم':'hala-el-kasem','بيشوي عزمي':'bishoy-azmy',
  'روبرت هيرجافيك':'robert-herjavec'
};
var ORDER = ['أحمد السويدي','أيمن عباس','محمد فاروق','أحمد طارق','عبد الله سلام','دينا غبور','ياسين منصور','محمد منصور','هند صبري','هالة القاسم','هيلدا لوقا','بيشوي عزمي','روبرت هيرجافيك'];
var present = {}; NS.forEach(function(s){ if(NAMES[s]) present[NAMES[s]] = 1; });
var SHARKS = ORDER.filter(function(n){ return present[n]; });
var SECTOR = G.AR ? G.AR.bucket : {};
var PHOTO = {}; Object.keys(SLUG).forEach(function(ar){ PHOTO[SLUG[ar]] = {src: 'assets/img/sharks/' + SLUG[ar] + '.jpg'}; });

if($('hPitches')) $('hPitches').textContent = nf(P.length);
var statMap = {
  firstPct: Math.round((medFirst || 0.5) * 100) + '%',
  eqMult: (Math.abs((medEr || 2) - 2) < 0.15 ? '2×' : (Math.round(medEr * 10)/10) + '×'),
  exposedPct: W.BULB && W.BULB.bulb && W.BULB.bulb.n ? Math.round(W.BULB.bulb.exposed / W.BULB.bulb.n * 100) + '%' : '48%',
  leftN: W.BULB && W.BULB.dec ? nf(W.BULB.dec.left) : '22',
  termsPct: offers ? Math.round(termsWith / offers * 100) + '%' : '50%'
};
[].forEach.call(doc.querySelectorAll('[data-stat]'), function(el){
  var k = el.getAttribute('data-stat'); if(statMap[k]) el.textContent = statMap[k];
});

/* =====================================================================
   1. LIVING DOT-FIN HERO
   - Never collides with text (caption sits outside canvas!)
   - Shark dots form a sleek, smaller, collision-free constellation!
   ===================================================================== */
var cv = $('fin');
if(cv && P.length){
  var N = P.length, D = Math.min(deals, N), K = Math.min(SHARKS.length, D), O = offers;
  var BEATS = [
    {n: N, l: 'فكرة اتعرضت', cap: 'كل نقطة بترولية = مشروع حقيقي وقف قدام الشاركس', c: '#125163', s: {rust:0, dim:0, gs:1, ring:0, gat:0}},
    {n: D, l: 'صفقة اتقفلت', cap: 'النقط النحاسية = الصفقات اللي اتقفلت بمصافحة على الهوا', c: '#a13f1c', s: {rust:1, dim:1, gs:1, ring:0, gat:0}},
    {n: O, l: 'عرض اتقدّم', cap: 'هالة العروض اللي نزلت على الترابيزة طول المواسم', c: '#c95c2d', s: {rust:1, dim:1, gs:.62, ring:1, gat:0}},
    {n: K, l: 'شارك في البرنامج', cap: 'الـ ' + K + ' مستثمر اللي تفاوضوا مع رواد الأعمال', c: '#151311', s: {rust:0, dim:0, gs:1, ring:0, gat:1}}
  ];
  var NB = BEATS.length, BEAT = 4000, MORPH = 980;
  var cardsEl = $('beatCards'), beatText = $('beatText'), beatDot = $('beatDot');
  var bCards = [], bProgs = [], hoverPause = false, mouse = {x: -999, y: -999, on: false};

  BEATS.forEach(function(b, i){
    var bt = doc.createElement('button');
    bt.type = 'button'; bt.className = 'ld-bcard'; bt.style.setProperty('--bc', b.c);
    bt.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
    bt.innerHTML = '<span class="ld-bcard__prog"></span><span class="ld-bcard__n">' + nf(b.n) + '</span><span class="ld-bcard__l">' + b.l + '</span>';
    bt.addEventListener('click', function(){ jump(i); });
    cardsEl.appendChild(bt); bCards.push(bt); bProgs.push(bt.querySelector('.ld-bcard__prog'));
  });

  var stageEl = $('figure');
  if(stageEl){
    stageEl.addEventListener('mouseenter', function(){ hoverPause = true; });
    stageEl.addEventListener('mouseleave', function(){ hoverPause = false; mouse.on = false; });
  }
  cv.addEventListener('pointermove', function(e){
    var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.on = true;
  });
  cv.addEventListener('pointerleave', function(){ mouse.on = false; });

  var ctx = cv.getContext('2d');
  var FIN_D = 'M8 36 C13 28 16 12 13 2 C30 6 43 22 47 36 Z', FIN = new Path2D(FIN_D);
  var LEAD = new Path2D('M13 2 C30 6 43 22 47 36'), TRAIL = new Path2D('M8 36 C13 28 16 12 13 2');
  var FX = 8, FY = 2, FW = 39, FH = 34, SC = 1, OX = 0, OY = 0, fl0 = -1e9;
  var dots = [], sharks = [], rings = [], dpr = 1, cw = 0, ch = 0, cx0 = 0, cy0 = 0, bx = 0, by = 0, unit = null;

  function mk(){
    var probe = doc.createElement('canvas').getContext('2d'), area = 0, g = 0.25, x, y;
    for(x = FX; x < FX + FW; x += g) for(y = FY; y < FY + FH; y += g) if(probe.isPointInPath(FIN, x, y)) area += g*g;
    var d = Math.sqrt(1.8*area/(Math.PI*N)), rnd = rng(11), pts = [], tries = 0;
    (function(){
      var C1 = [[8,36],[13,28],[16,12],[13,2]], C2 = [[13,2],[30,6],[43,22],[47,36]], edge = [], prev = null, acc = 0;
      function bz(c, t){ var u = 1 - t; return [u*u*u*c[0][0] + 3*u*u*t*c[1][0] + 3*u*t*t*c[2][0] + t*t*t*c[3][0], u*u*u*c[0][1] + 3*u*u*t*c[1][1] + 3*u*t*t*c[2][1] + t*t*t*c[3][1]]; }
      [C1, C2].forEach(function(c){ for(var q = 0; q <= 60; q++){ var p = bz(c, q/60); if(prev) acc += Math.hypot(p[0]-prev[0], p[1]-prev[1]); edge.push([p[0], p[1], acc]); prev = p; } });
      var nEdge = Math.round(N*0.24), k2, tl, e0, vx, vy, vl, ex, ey, ok2, j2;
      for(var q = 0; q < nEdge; q++){
        tl = acc*(q + 0.5)/nEdge; k2 = 0; while(k2 < edge.length - 1 && edge[k2][2] < tl) k2++; e0 = edge[k2];
        vx = 24 - e0[0]; vy = 24 - e0[1]; vl = Math.hypot(vx, vy) || 1; ex = e0[0] + vx/vl*d*0.5; ey = e0[1] + vy/vl*d*0.5;
        if(!probe.isPointInPath(FIN, ex, ey)) continue;
        ok2 = true; for(j2 = 0; j2 < pts.length; j2++){ if(Math.pow(pts[j2][0]-ex, 2) + Math.pow(pts[j2][1]-ey, 2) < d*d*0.55){ ok2 = false; break; } }
        if(ok2) pts.push([ex, ey]);
      }
    })();
    while(pts.length < N && tries < 90000){
      x = FX + rnd()*FW; y = FY + rnd()*FH;
      if(probe.isPointInPath(FIN, x, y)){
        var ok = true; for(var i = 0; i < pts.length; i++){ var dx = pts[i][0] - x, dy = pts[i][1] - y; if(dx*dx + dy*dy < d*d){ ok = false; break; } }
        if(ok) pts.push([x, y]);
      }
      tries++; if(tries % 3000 === 0) d *= 0.94;
    }
    while(pts.length < N) pts.push(pts[pts.length % Math.max(1, pts.length)] || [25, 24]);
    var r = rng(5), ord = pts.map(function(p, i){ return i; });
    for(var i = ord.length - 1; i > 0; i--){ var j = Math.floor(r()*(i + 1)), t = ord[i]; ord[i] = ord[j]; ord[j] = t; }
    var isDeal = {}; for(i = 0; i < D; i++) isDeal[ord[i]] = 1;
    var dl = []; for(i = 0; i < pts.length; i++) if(isDeal[i]) dl.push(i);
    var pick = [], md = dl.map(function(){ return 1e9; });
    if(K && dl.length){
      var first = 0; for(i = 1; i < dl.length; i++) if(pts[dl[i]][0] + pts[dl[i]][1]*0.2 > pts[dl[first]][0] + pts[dl[first]][1]*0.2) first = i;
      for(var k = 0; k < K; k++){
        var bi = k ? 0 : first; if(k){ var bd = -1; for(i = 0; i < dl.length; i++) if(md[i] > bd){ bd = md[i]; bi = i; } }
        pick.push(dl[bi]);
        for(i = 0; i < dl.length; i++){ var ex = pts[dl[i]][0] - pts[dl[bi]][0], ey = pts[dl[i]][1] - pts[dl[bi]][1], dd = ex*ex + ey*ey; if(dd < md[i]) md[i] = dd; }
        md[bi] = -1;
      }
    }
    var near = pts.map(function(p){ var b = 0, bd = 1e9; pick.forEach(function(pi, n){ var ex = p[0] - pts[pi][0], ey = p[1] - pts[pi][1], dd = ex*ex + ey*ey; if(dd < bd){ bd = dd; b = n; } }); return b; });
    var rr = rng(23);
    unit = {pts: pts, d: d, isDeal: isDeal, pick: pick, near: near, a: ord.map(function(){ return r(); }), b: ord.map(function(){ return r(); }), c: ord.map(function(){ return r(); }), ra: []};
    for(i = 0; i < O; i++) unit.ra.push([rr(), rr(), rr()]);
  }

  function build(){
    var rc = cv.getBoundingClientRect(); cw = Math.max(1, rc.width); ch = Math.max(1, rc.height);
    dpr = Math.min(W.devicePixelRatio || 1, 2); cv.width = Math.round(cw*dpr); cv.height = Math.round(ch*dpr);
    if(!unit) mk();
    var fh = ch*0.84, pad = Math.min(20, cw*0.06);
    var sc = Math.min((cw - 2*pad)/FW, (fh - 14)/FH);
    var ox = (cw - FW*sc)/2 - FX*sc, oy = (fh - FH*sc)/2 - FY*sc + 6;
    SC = sc; OX = ox; OY = oy; cx0 = cw/2; cy0 = fh/2 + 6; bx = cw/2; by = oy + 36*sc;
    var R = Math.max(1.8, Math.min(4.6, unit.d*sc*0.35)), sIdx = {};
    unit.pick.forEach(function(i, n){ sIdx[i] = n; });
    var ys = unit.pts.map(function(p){ return p[1]; }), ymin = Math.min.apply(0, ys), ymax = Math.max.apply(0, ys);
    dots = unit.pts.map(function(p, i){
      var k = (ymax - p[1])/Math.max(1e-6, ymax - ymin), tx = ox + p[0]*sc, ty = oy + p[1]*sc;
      return {rx: tx - cx0, ry: ty - cy0, sx: tx + (unit.a[i] - .5)*cw*0.65, sy: ty + (unit.b[i] - .5)*ch*0.65,
        del: 80 + (k*0.65 + unit.c[i]*0.35)*1100, ph: unit.a[i]*6.283, r: R, fx: tx, fy: ty,
        deal: !!unit.isDeal[i], al: 0.66 + unit.c[i]*0.34, sh: sIdx[i] !== undefined, near: unit.near[i], g: unit.c[i], x: tx, y: ty, gx: tx, gy: ty};
    });
    sharks = unit.pick.map(function(i){ return dots[i]; });

    /* Compute sleek, guaranteed NON-OVERLAPPING constellation positions for the 13 Sharks */
    var bigR = cw < 480 ? Math.max(7.2, Math.min(9.5, cw*0.024)) : Math.max(10.5, Math.min(14.5, cw*0.027));
    var minGap = bigR * 3.1;
    sharks.forEach(function(s, idx){
      /* Arrange on a graceful golden-angle double ring centered in canvas, then relax */
      var ring = idx < 5 ? 0 : 1;
      var cnt = ring === 0 ? 5 : Math.max(1, sharks.length - 5);
      var pos = ring === 0 ? idx : idx - 5;
      var ang = (pos / cnt) * 6.283 - 1.57 + (ring ? 0.35 : 0);
      var radX = (ring === 0 ? 0.16 : 0.34) * Math.min(cw * 0.88, fh * 1.25);
      var radY = (ring === 0 ? 0.17 : 0.36) * fh;
      s.gx = cx0 + Math.cos(ang) * radX;
      s.gy = cy0 + Math.sin(ang) * radY;
      s.bigR = bigR;
    });
    for(var pass = 0; pass < 18; pass++){
      for(var a = 0; a < sharks.length; a++){
        for(var b = a + 1; b < sharks.length; b++){
          var dx = sharks[b].gx - sharks[a].gx, dy = sharks[b].gy - sharks[a].gy, dist = Math.hypot(dx, dy) || 0.1;
          if(dist < minGap){
            var push = (minGap - dist) * 0.4;
            sharks[a].gx -= dx/dist * push; sharks[a].gy -= dy/dist * push;
            sharks[b].gx += dx/dist * push; sharks[b].gy += dy/dist * push;
          }
        }
        sharks[a].gx = Math.max(bigR + 14, Math.min(cw - bigR - 14, sharks[a].gx));
        sharks[a].gy = Math.max(bigR + 12, Math.min(fh - bigR - 8, sharks[a].gy));
      }
    }

    var dl = dots.filter(function(d){ return d.deal; });
    var rx = cw*0.43, ry = fh*0.45;
    rings = unit.ra.map(function(a, j){ var L = j % 3, f = 0.88 + L*0.055; return {a0: a[0]*6.283, f: f, dir: L % 2 ? -1 : 1, rx: rx, ry: ry, src: dl[j % Math.max(1, dl.length)] || dots[0], st: a[1], al: 0.55 + a[2]*0.4}; });
  }

  var TEAL = [18, 81, 99], RUST = [161, 63, 28], INK = [21, 19, 17];
  function mix(a, b, k){ return 'rgb(' + Math.round(a[0] + (b[0] - a[0])*k) + ',' + Math.round(a[1] + (b[1] - a[1])*k) + ',' + Math.round(a[2] + (b[2] - a[2])*k) + ')'; }
  var cur = {rust:0, dim:0, gs:1, ring:0, gat:0}, from = {rust:0, dim:0, gs:1, ring:0, gat:0};
  var beat = 0, beatT = 0, morphT = 0, clock = 0;

  function setBeat(i, instant){
    beat = i; beatT = 0; morphT = 0;
    if(i === 0) fl0 = clock + (clock < 1500 ? 600 : 200);
    for(var key in cur) from[key] = cur[key];
    if(instant){ for(var k2 in cur) cur[k2] = BEATS[i].s[k2]; morphT = MORPH; }
    bCards.forEach(function(c, j){
      c.setAttribute('aria-pressed', j === i ? 'true' : 'false');
      bProgs[j].style.transform = 'scaleX(0)';
    });
    if(beatText) beatText.textContent = BEATS[i].cap;
    if(beatDot) beatDot.style.backgroundColor = BEATS[i].c;
  }
  function jump(i){ if(i === beat) return; setBeat(i); }

  function draw(still){
    var key, k = ease(morphT/MORPH), i, d, x, y;
    if(!still) for(key in cur) cur[key] = from[key] + (BEATS[beat].s[key] - from[key])*k;
    var ft = still ? 0 : clock - fl0, fa = 0, camk = 0;
    if(still) fa = 0.25;
    else if(ft >= 0 && ft <= 1150 && cur.gat < 0.3){ fa = ft < 280 ? ease(ft/280) : ft < 600 ? 1 : 1 - inout((ft - 600)/550); camk = Math.sin(Math.PI*clamp(ft/1150)); }
    var cam = 1 + 0.03*camk;
    ctx.setTransform(dpr*cam, 0, 0, dpr*cam, (1 - cam)*cw/2*dpr, (1 - cam)*ch/2*dpr);
    ctx.clearRect(-cw*0.1, -ch*0.1, cw*1.2, ch*1.2);

    /* Silky ocean surface (fades gently during shark constellation) */
    var wy = by + ch*0.03, wa = (1 - 0.85*cur.ring) * (1 - 0.75*cur.gat), gw = Math.sin(clock*0.00075), gl = still ? 0 : gw*cw*0.045*(1 - 0.85*cur.ring)*(1 - cur.gat);
    if(wa > 0.02){
      var wx0 = cw*0.04, wx1 = cw*0.96, fxw = bx + gl, wph2 = still ? 0 : clock*0.00095, wfade = wa*(still ? 1 : Math.min(1, clock/1400));
      var surfY = function(x0, ph, sc){ var dd = (x0 - fxw)/(cw*0.1), bump = -2.2*Math.exp(-dd*dd);
        return wy + (Math.sin(x0*0.02 + ph)*1.4 + Math.sin(x0*0.045 - ph*1.3 + 1.5)*0.7 + Math.sin(x0*0.009 + ph*0.4)*1.9)*sc + bump*sc; };
      var taper = function(x0){ var u = (x0 - wx0)/(wx1 - wx0); return Math.pow(Math.max(0, Math.sin(Math.PI*u)), 0.7); };
      var dg = ctx.createLinearGradient(0, wy - 3, 0, wy + ch*0.08); dg.addColorStop(0, 'rgba(18,81,99,0.13)'); dg.addColorStop(1, 'rgba(18,81,99,0)');
      ctx.globalAlpha = wfade; ctx.fillStyle = dg; ctx.beginPath();
      for(x = wx0; x <= wx1; x += 5){ y = surfY(x, wph2, 1); if(x === wx0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      for(x = wx1; x >= wx0; x -= 10) ctx.lineTo(x, wy + ch*0.08*taper(x) + 0.5);
      ctx.closePath(); ctx.fill();
      var LN = [[1,1,0.65,1.4],[0.6,0.7,0.26,1.0]];
      for(var ln = 0; ln < LN.length; ln++){
        var eg = ctx.createLinearGradient(wx0, 0, wx1, 0);
        eg.addColorStop(0, 'rgba(18,81,99,0)'); eg.addColorStop(0.18, 'rgba(18,81,99,' + LN[ln][2] + ')'); eg.addColorStop(0.82, 'rgba(18,81,99,' + LN[ln][2] + ')'); eg.addColorStop(1, 'rgba(18,81,99,0)');
        ctx.globalAlpha = wfade; ctx.strokeStyle = eg; ctx.lineWidth = LN[ln][3]; ctx.lineCap = 'round'; ctx.beginPath();
        var px0 = wx0, py0 = surfY(wx0, wph2*LN[ln][0] + ln*1.8, LN[ln][1]) + ln*5; ctx.moveTo(px0, py0);
        for(x = wx0 + 5; x <= wx1; x += 5){ y = surfY(x, wph2*LN[ln][0] + ln*1.8, LN[ln][1]) + ln*5; ctx.quadraticCurveTo(px0, py0, (px0 + x)/2, (py0 + y)/2); px0 = x; py0 = y; }
        ctx.lineTo(px0, py0); ctx.stroke();
      }
    }

    var sway = still ? 0 : Math.sin(clock*0.0011)*0.03*(1 - cur.gat), cs = Math.cos(sway), sn = Math.sin(sway), gs = cur.gs, now = clock;
    var gat = cur.gat, dim = cur.dim, rust = cur.rust;

    /* Clear, Elegant Shark Constellation Network with Gentle Traveling Pulses when gat > 0.22 */
    if(gat > 0.22){
      var netA = clamp((gat - 0.22) / 0.65);
      var maxDist = cw < 480 ? cw * 0.42 : cw * 0.34;
      ctx.save();
      ctx.lineCap = 'round';
      for(var sa = 0; sa < sharks.length; sa++){
        for(var sb = sa + 1; sb < sharks.length; sb++){
          var sx1 = sharks[sa].x, sy1 = sharks[sa].y, sx2 = sharks[sb].x, sy2 = sharks[sb].y;
          var sdist = Math.hypot(sx2 - sx1, sy2 - sy1);
          if(sdist < maxDist){
            var prox = 1 - sdist / maxDist;
            var edgeAl = netA * (0.24 + 0.34 * prox);
            var isWarm = (sa + sb) % 3 === 0;
            ctx.strokeStyle = isWarm ? ('rgba(161,63,28,' + (edgeAl * 0.88).toFixed(3) + ')') : ('rgba(18,81,99,' + edgeAl.toFixed(3) + ')');
            ctx.lineWidth = 1.15 + 0.65 * prox;
            ctx.beginPath(); ctx.moveTo(sx1, sy1); ctx.lineTo(sx2, sy2); ctx.stroke();
            /* Gentle luminous pulse gliding along select alliance edges */
            if(!still && (sa * 5 + sb) % 4 === 0){
              var pk = ((clock * 0.00055 + (sa * 0.23 + sb * 0.17)) % 1);
              var pxb = sx1 + (sx2 - sx1) * pk, pyb = sy1 + (sy2 - sy1) * pk;
              ctx.globalAlpha = netA * Math.sin(Math.PI * pk) * 0.85;
              ctx.fillStyle = isWarm ? '#a13f1c' : '#125163';
              ctx.beginPath(); ctx.arc(pxb, pyb, 2.3, 0, 6.283); ctx.fill();
              ctx.globalAlpha = 1;
            }
          }
        }
      }
      ctx.restore();
    }

    for(i = 0; i < dots.length; i++){
      d = dots[i];
      var ek = still ? 1 : clamp((now - d.del)/1100), e = ease(ek);
      var px = cx0 + d.rx*gs, py = cy0 + d.ry*gs, dxs = px - bx, dys = py - by;
      var fx = bx + dxs*cs - dys*sn + gl, fy = by + dxs*sn + dys*cs;
      x = d.sx + (fx - d.sx)*e; y = d.sy + (fy - d.sy)*e;
      if(!still){ x += Math.sin(now*0.0016 + d.ph)*1.0*e; y += Math.cos(now*0.0014 + d.ph)*1.0*e; }
      if(mouse.on && !still && gat < 0.2){
        var mdx = x - mouse.x, mdy = y - mouse.y, mdist = Math.hypot(mdx, mdy);
        if(mdist < 64 && mdist > 1){ var push = (1 - mdist/64)*12; x += mdx/mdist*push; y += mdy/mdist*push; }
      }
      var g = clamp(gat*1.5 - d.g*0.5), ge = inout(g);
      if(gat > 0 && !d.sh){
        var s = sharks[d.near];
        var tx2 = s.fx + (s.gx - s.fx)*inout(gat), ty2 = s.fy + (s.gy - s.fy)*inout(gat);
        x += (tx2 - x)*ge; y += (ty2 - y)*ge;
      }
      d.fx = fx; d.fy = fy; d.x = x; d.y = y;
      if(d.sh) continue;
      var shimmer = still ? 1 : 0.88 + 0.12*Math.sin(now*0.0038 + d.ph*2);
      var a = d.al*Math.min(1, ek*3)*(0.35 + 0.65*e)*shimmer;
      if(!d.deal) a *= 1 - 0.8*dim; else a *= 1 - 0.1*cur.ring;
      a *= 1 - ge*0.97; a *= 1 + 0.2*fa;
      if(a < 0.01) continue;
      ctx.globalAlpha = a; ctx.fillStyle = mix(TEAL, RUST, d.deal ? rust : 0);
      ctx.beginPath(); ctx.arc(x, y, d.r*(1 - 0.5*ge), 0, 6.283); ctx.fill();
    }

    if(fa > 0.01 && gat < 0.3){
      ctx.save();
      ctx.translate(gl, 0); ctx.translate(bx, by); ctx.rotate(sway); ctx.translate(-bx, -by);
      ctx.translate(cx0, cy0); ctx.scale(gs, gs); ctx.translate(-cx0, -cy0);
      ctx.translate(OX, OY); ctx.scale(SC, SC);
      var fgr = ctx.createLinearGradient(13, 2, 32, 36);
      fgr.addColorStop(0, '#2a8096'); fgr.addColorStop(0.35, '#125163'); fgr.addColorStop(1, '#072029');
      ctx.globalAlpha = fa*0.92; ctx.fillStyle = fgr; ctx.fill(FIN);
      ctx.save(); ctx.clip(FIN);
      var su = still ? 0.5 : clamp((clock - fl0 - 220)/1300);
      if(su > 0 && su < 1){
        ctx.translate(6 + su*44, 20); ctx.rotate(0.5);
        var sg = ctx.createLinearGradient(-8, 0, 8, 0);
        sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,.45)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.globalAlpha = fa*Math.sin(Math.PI*su); ctx.fillStyle = sg; ctx.fillRect(-8, -45, 16, 90);
      }
      ctx.restore();
      ctx.globalAlpha = fa*0.9; ctx.strokeStyle = 'rgba(215,244,252,.85)'; ctx.lineWidth = 0.5; ctx.stroke(LEAD);
      ctx.globalAlpha = fa*0.32; ctx.strokeStyle = 'rgba(215,244,252,.65)'; ctx.lineWidth = 0.3; ctx.stroke(TRAIL);
      ctx.restore();
    }

    if(cur.ring > 0.01){
      ctx.fillStyle = '#a13f1c';
      for(i = 0; i < rings.length; i++){
        var rg = rings[i], rk = ease(clamp(cur.ring*1.6 - rg.st*0.6)); if(rk <= 0) continue;
        var ang = rg.a0 + (still ? 0 : clock*0.00018*rg.dir), tx = cx0 + Math.cos(ang)*rg.rx*rg.f, ty = cy0 + Math.sin(ang)*rg.ry*rg.f;
        ctx.globalAlpha = rg.al*rk*Math.min(1, cur.ring*2);
        ctx.beginPath(); ctx.arc(rg.src.x + (tx - rg.src.x)*rk, rg.src.y + (ty - rg.src.y)*rk, 1.7, 0, 6.283); ctx.fill();
      }
    }

    /* Draw the 13 Shark constellation orbs cleanly spaced, with subtle luminous halo */
    var geS = inout(gat);
    for(i = 0; i < sharks.length; i++){
      d = sharks[i]; var ek2 = still ? 1 : clamp((now - d.del)/1100), e2 = ease(ek2);
      var sx = d.x + (d.gx - d.x)*geS + (still ? 0 : Math.sin(clock*0.0012 + i*1.1)*2.2*geS);
      var sy = d.y + (d.gy - d.y)*geS + (still ? 0 : Math.cos(clock*0.0010 + i*1.3)*2.2*geS);
      d.x = sx; d.y = sy;
      var rad = d.r*(1 - geS) + d.bigR*geS;
      if(geS > 0.05){
        ctx.globalAlpha = geS * 0.22; ctx.strokeStyle = '#125163'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(sx, sy, rad + 4.5 + Math.sin(clock*0.002 + i)*1.2, 0, 6.283); ctx.stroke();
        ctx.globalAlpha = geS; ctx.fillStyle = '#fbf6f0';
        ctx.beginPath(); ctx.arc(sx, sy, rad + 2.2, 0, 6.283); ctx.fill();
      }
      var a0 = d.al*Math.min(1, ek2*3)*(0.35 + 0.65*e2)*(1 - 0.1*cur.ring);
      ctx.globalAlpha = a0 + (1 - a0)*geS;
      ctx.fillStyle = geS > 0 ? mix(mix(TEAL, RUST, rust), INK, geS) : mix(TEAL, RUST, rust);
      ctx.beginPath(); ctx.arc(sx, sy, rad, 0, 6.283); ctx.fill();
      if(geS > 0.3){
        ctx.globalAlpha = (geS - 0.3)*0.9; ctx.fillStyle = '#ecb99b';
        ctx.beginPath(); ctx.arc(sx - rad*0.28, sy - rad*0.28, Math.max(1.5, rad*0.22), 0, 6.283); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  var run = false, inView = true, last = 0;
  function loop(ts){
    if(!run) return;
    var dt = Math.min(50, ts - (last || ts)); last = ts;
    clock += dt; morphT = Math.min(MORPH, morphT + dt);
    if(!hoverPause){
      beatT += dt;
      if(beatT >= BEAT && clock > 1800) setBeat((beat + 1) % NB);
      if(beatT >= BEAT && clock <= 1800) beatT = BEAT - 1;
    }
    if(bProgs[beat]) bProgs[beat].style.transform = 'scaleX(' + Math.min(1, beatT/BEAT).toFixed(3) + ')';
    draw(false);
    requestAnimationFrame(loop);
  }
  function start(){ if(run || reduce || !inView || doc.hidden) return; run = true; last = 0; requestAnimationFrame(loop); }
  function stop(){ run = false; }
  build(); setBeat(0, true);
  if(reduce){ draw(true); }
  else {
    if('IntersectionObserver' in W) new IntersectionObserver(function(es){ inView = es[es.length - 1].isIntersecting; if(inView) start(); else stop(); }, {threshold: 0}).observe(cv);
    doc.addEventListener('visibilitychange', function(){ if(doc.hidden) stop(); else start(); });
    start();
  }
  var rt; W.addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(function(){ var r2 = cv.getBoundingClientRect(); if(Math.abs(r2.width - cw) > 1 || Math.abs(r2.height - ch) > 1){ build(); if(reduce) draw(true); } }, 120); });
  LD.beat = jump;
}

/* =====================================================================
   2. JAW-DROPPING LUMINOUS AI NEURAL NETWORK ENGINE (Desktop AND Mobile!)
   - Deep dark ocean obsidian canvas
   - Flowing glowing Arabic transcript streams
   - Multi-layered holographic AI neural network with synaptic light pulses
   - Orbiting real Shark portraits with laser-thin energy arcs
   - Clean, airy extracted real deals table on BOTH Desktop AND Mobile!
   ===================================================================== */
var M = W.METHOD, mc = $('machc'), msec = $('how');
if(M && mc && msec && Array.isArray(M.lines) && M.lines.length){
  msec.hidden = false;

  [].forEach.call(doc.querySelectorAll('[data-count],[data-m]'), function(el){
    var key = el.getAttribute('data-count') || el.getAttribute('data-m'), n = +M[key];
    if(!isFinite(n)) return;
    if(G.onView && G.count) G.onView(el, function(){ G.count(el, n, {ms: 1200}); });
    else el.textContent = nf(n);
  });

  var SH = SHARKS.map(function(n, i){
    var parts = n.split(' '), slug = SLUG[n], ph = PHOTO[slug];
    var o = {name: n, ini: parts[0].charAt(0) + (parts[1] ? parts[1].charAt(0) : ''),
      img: null, ok: false, a0: i/Math.max(1, SHARKS.length)*6.283, x: 0, y: 0, r: 22, hot: 0};
    if(ph){ var im = new Image(); im.onload = function(){ o.ok = true; }; im.src = ph.src; o.img = im; }
    return o;
  });
  var shIndex = {}; SH.forEach(function(s, i){ shIndex[s.name] = i; });

  var srl = doc.createElement('ul'); srl.className = 'ld-sr';
  SH.forEach(function(s){ var li = doc.createElement('li'); li.textContent = s.name; srl.appendChild(li); });
  $('mach').appendChild(srl);
  var tip = doc.createElement('div'); tip.className = 'ld-tip'; tip.setAttribute('aria-hidden', 'true'); $('mach').appendChild(tip);

  function fm(n){ return n >= 1e6 ? '\u2066' + (Math.round(n/1e5)/10) + '\u2069م' : '\u2066' + Math.round(n/1e3) + '\u2069ألف'; }
  var rows = [];
  P.forEach(function(p){
    if(!(p.ask && p.ask.currency === 'EGP' && +p.ask.amount >= 1e6 && (p.cluster_outcome === 'yes' || p.cluster_outcome === 'no') && p.bucket)) return;
    var of = null;
    (p.offers || []).some(function(o){
      if(o && +o.amount >= 1e5 && +o.equity > 0 && +o.equity <= 100 && o.sharks && o.sharks.length && NAMES[o.sharks[0]] && shIndex[NAMES[o.sharks[0]]] !== undefined){ of = o; return true; }
      return false;
    });
    if(of) rows.push({
      sh: shIndex[NAMES[of.sharks[0]]],
      v: [null, SECTOR[p.bucket] || p.bucket, fm(+p.ask.amount), fm(+of.amount) + ' · \u2066' + (Math.round(+of.equity*10)/10) + '%\u2069', p.cluster_outcome === 'yes' ? '✓ صفقة' : 'مفيش'],
      vm: [null, SECTOR[p.bucket] || p.bucket, fm(+of.amount) + ' · \u2066' + Math.round(+of.equity) + '%\u2069', p.cluster_outcome === 'yes' ? '✓ صفقة' : 'مفيش'],
      deal: p.cluster_outcome === 'yes'
    });
  });

  var HEAD_D = ['شارك','المجال','الطلب','العرض','النتيجة'];
  var HEAD_M = ['شارك','المجال','العرض','النتيجة'];
  var mx = mc.getContext('2d'), mdpr = 1, mw = 0, mh = 0, vert = false;
  var FONT = '"Readex Pro","Segoe UI",Tahoma,sans-serif', FONTH = 'Alexandria,"Readex Pro",sans-serif';
  var L = {}, lanes = [], frags = [], intake = [], tablerows = [], chips = [], arcs = [], sparks = [], casc = [], grid = {cols:7, rows:7, pts:[]};
  var enginePulse = 0, mclock = 0, jobT = 0, sparkT = 0, mrun = false, mlast = 0, mIn = false, tipS = -1, tipTimer = 0;
  var mrnd = rng(91), rowRnd = rng(17), lineI = 0;
  var lineDeck = (M.lines || []).slice();
  for(var li0 = lineDeck.length - 1; li0 > 0; li0--){
    var lj0 = Math.floor(mrnd() * (li0 + 1));
    var tmpL = lineDeck[li0]; lineDeck[li0] = lineDeck[lj0]; lineDeck[lj0] = tmpL;
  }

  function buildMatrix(){
    /* Sculpted Architectural AI Processor Matrix (original iconic grid structure + subtle neural depth + synaptic sparks) */
    grid.cols = vert ? 7 : 7;
    grid.rows = vert ? 5 : 8;
    grid.pts = [];
    for(var i = 0; i < grid.cols; i++){
      grid.pts[i] = [];
      for(var j = 0; j < grid.rows; j++){
        var u = grid.cols > 1 ? i / (grid.cols - 1) - 0.5 : 0;
        var v = grid.rows > 1 ? j / (grid.rows - 1) - 0.5 : 0;
        /* Subtle lens curvature gives the matrix a refined 3D architectural elegance */
        var warp = 1 - 0.08 * (u*u + v*v);
        grid.pts[i][j] = {
          x: L.E.x + u * L.ew * warp,
          y: L.E.y + v * L.eh * warp,
          u: i / Math.max(1, grid.cols - 1),
          v: j / Math.max(1, grid.rows - 1)
        };
      }
    }
  }

  function triggerCascade(ci, cj, boost){
    casc.push({i: ci, j: cj, t0: mclock});
    enginePulse = Math.max(enginePulse, boost || 0.75);
    /* Fire 3 crisp synaptic light pulses racing along the matrix paths */
    for(var k = 0; k < 3; k++){
      var dir = Math.floor(mrnd() * 3); /* 0=horiz, 1=vert, 2=diag */
      var si = Math.max(0, Math.min(grid.cols - 1, ci + Math.floor((mrnd() - 0.5) * 3)));
      var sj = Math.max(0, Math.min(grid.rows - 1, cj + Math.floor((mrnd() - 0.5) * 3)));
      var ti = dir === 1 ? si : Math.max(0, Math.min(grid.cols - 1, si + (vert ? (mrnd() < 0.5 ? 1 : -1) : -1)));
      var tj = dir === 0 ? sj : Math.max(0, Math.min(grid.rows - 1, sj + (vert ? 1 : (mrnd() < 0.5 ? 1 : -1))));
      if(si !== ti || sj !== tj) sparks.push({si:si, sj:sj, ti:ti, tj:tj, t0:mclock + k*70, dur:360 + mrnd()*300, warm:mrnd() < 0.55});
    }
  }

  function mbuild(){
    var rc = mc.getBoundingClientRect(); mw = Math.max(1, rc.width); mh = Math.max(1, rc.height);
    mdpr = Math.min(W.devicePixelRatio || 1, 2);
    mc.width = Math.round(mw*mdpr); mc.height = Math.round(mh*mdpr);
    vert = mw < 760;

    if(vert){
      /* MOBILE: Speech descends VERTICALLY -> dissolves into glowing intake photons -> pierces INTO the Architectural Matrix -> Orbiting Sharks -> Deal Table */
      L.slots = 3; L.rowH = 44;
      var tH = L.rowH * 4;
      L.T = {x: 14, y: mh - tH - 10, w: mw - 28, h: tH};
      L.sr = mw < 370 ? 15 : 17;
      L.ew = Math.min(mw * 0.50, 192); L.eh = 110;
      L.E = {x: mw / 2, y: Math.max(166 + L.eh/2 + L.sr, 146 + (L.T.y - 146) * 0.52)};
      L.rx = Math.min(mw / 2 - L.sr - 12, L.ew / 2 + L.sr + 28);
      L.ry = Math.min((L.T.y - 146) / 2 - L.sr - 6, L.eh / 2 + L.sr + 26);
      var cfM = [.15, .32, .33, .20], xM = L.T.x + L.T.w;
      L.cols = cfM.map(function(f){ var w = L.T.w * f; xM -= w; return {x: xM, w: w, c: xM + w/2}; });
      L.f = 12;
      lanes = [{x: mw / 2, v: 0.036, size: 12.8, a: 0.80, last: null}];
      L.y0 = 14;
      /* Text stops cleanly right above the top shark portraits, then shoots glowing light photons straight INTO the matrix! */
      L.D = Math.max(76, (L.E.y - L.ry - L.sr - 10) - L.y0);
    } else {
      /* DESKTOP: Speech glides LEFT -> dissolves into intake photons right before the orbit -> shoots INTO the Matrix -> Orbiting Sharks -> Deal Table */
      L.slots = 5; L.rowH = Math.min(54, mh * 0.78 / 6);
      L.T = {x: Math.max(24, mw * 0.035), y: (mh - L.rowH * 6) / 2, w: Math.min(460, mw * 0.35), h: L.rowH * 6};
      L.sr = mw > 1200 ? 24 : 21;
      L.ew = Math.min(185, mw * 0.135); L.eh = Math.min(266, mh * 0.52);
      L.E = {x: L.T.x + L.T.w + (mw - (L.T.x + L.T.w)) * 0.40, y: mh / 2};
      L.rx = L.ew / 2 + L.sr + 44; L.ry = Math.min(mh / 2 - L.sr - 14, L.eh / 2 + L.sr + 30);
      var cfD = [.11, .26, .18, .26, .19], xD = L.T.x + L.T.w;
      L.cols = cfD.map(function(f){ var w = L.T.w * f; xD -= w; return {x: xD, w: w, c: xD + w/2}; });
      L.f = 12.5;
      lanes = [];
      var nL = 6;
      for(var i = 0; i < nL; i++) lanes.push({y: 54 + i*(mh - 108)/(nL - 1), v: 0.028 + ((i*37) % 4)*0.006, size: 12.5 + (i % 2)*0.8, a: 0.64 + (i % 3)*0.08, last: null});
      L.x0 = mw - 16;
      /* Travel up to the right orbit boundary, then convert into luminous photons piercing straight INTO the matrix! */
      L.D = Math.max(90, L.x0 - (L.E.x + L.rx + L.sr + 12));
    }
    buildMatrix();
  }

  function spawnFrag(init, laneI){
    var lane = lanes[laneI === undefined ? Math.floor(mrnd() * lanes.length) : laneI];
    if(!lane || !lineDeck.length) return;
    var text = lineDeck[lineI++ % lineDeck.length];
    mx.font = '400 ' + lane.size + 'px ' + FONT;
    var words = text.split(' ').filter(Boolean), sp = mx.measureText(' ').width || 4, tot = 0;
    var wArr = words.map(function(t){ var w = mx.measureText(t).width; tot += w; return {t: t, w: w}; });
    tot += sp * Math.max(0, words.length - 1);
    var need = vert ? 34 : (tot + 46);
    if(lane.last && !init && lane.last.s < need) return;
    var hot = -1, best = 0;
    wArr.forEach(function(w, k){ if(w.t.length >= 3 && w.w > best){ best = w.w; hot = k; } });
    var jit = vert ? (mrnd() - 0.5) * Math.min(Math.max(0, mw - tot - 36), 80) : 0;
    var f = {lane: lane, words: wArr, tw: tot, sp: sp, hot: hot, jit: jit, s: init || 0, noticed: false};
    if(!lane.last || f.s <= lane.last.s) lane.last = f;
    frags.push(f);
  }

  function addRow(){
    if(!rows.length) return;
    var rec = rows[Math.floor(rowRnd() * rows.length)];
    var nC = vert ? 4 : 5;
    var r = {v: vert ? rec.vm : rec.v, sh: rec.sh, slot: -0.6, cells: new Array(nC).fill(0), deal: rec.deal};
    tablerows.forEach(function(o){ o.k++; }); r.k = 0; tablerows.push(r);
    if(tablerows.length > L.slots + 2) tablerows.shift();
    for(var c = 1; c < nC; c++) chips.push({r: r, c: c, t0: mclock + c*180 + 500, dur: 920, done: false});
    arcs.push({r: r, s: rec.sh, t0: mclock, dur: 1250, done: false});
    SH[rec.sh].hot = 1;
    triggerCascade(Math.floor(grid.cols/2), Math.floor(grid.rows/2), 1);
  }

  function rr(x, y, w, h, r){ mx.beginPath(); mx.moveTo(x + r, y); mx.arcTo(x + w, y, x + w, y + h, r); mx.arcTo(x + w, y + h, x, y + h, r); mx.arcTo(x, y + h, x, y, r); mx.arcTo(x, y, x + w, y, r); mx.closePath(); }
  function bez(a, b, c, t){ var u = 1 - t; return u*u*a + 2*u*t*b + t*t*c; }

  function drawSharkOrb(s, x, y, r, small, al){
    mx.save(); mx.globalAlpha = al;
    if(!small && s.hot > 0.06){
      var hg = mx.createRadialGradient(x, y, r*0.6, x, y, r + 15);
      hg.addColorStop(0, 'rgba(243,146,100,' + (0.6*s.hot).toFixed(2) + ')');
      hg.addColorStop(1, 'rgba(243,146,100,0)');
      mx.fillStyle = hg; mx.beginPath(); mx.arc(x, y, r + 15, 0, 6.283); mx.fill();
    }
    mx.fillStyle = '#0c2731'; mx.beginPath(); mx.arc(x, y, r, 0, 6.283); mx.fill();
    if(s.ok){
      mx.save(); mx.beginPath(); mx.arc(x, y, r - 1.8, 0, 6.283); mx.clip();
      var iw = s.img.naturalWidth; mx.drawImage(s.img, 0, 0, iw, iw, x - r, y - r, r*2, r*2); mx.restore();
    } else {
      mx.fillStyle = '#ecb99b'; mx.font = '700 ' + (r*0.72).toFixed(1) + 'px ' + FONTH;
      mx.textAlign = 'center'; mx.textBaseline = 'middle'; mx.fillText(s.ini, x, y + 1);
    }
    mx.strokeStyle = s.hot > 0.15 ? '#f39264' : 'rgba(236,185,155,.48)';
    mx.lineWidth = small ? 1.4 : (s.hot > 0.15 ? 2.4 : 1.6);
    mx.beginPath(); mx.arc(x, y, r - 0.8, 0, 6.283); mx.stroke();
    mx.restore();
  }

  function drawMatrixCore(t, still){
    var E = L.E, NC = grid.cols, NR = grid.rows, i, j, k;
    /* 1. Soft atmospheric energy aura behind the floating sculptural processor matrix (ZERO boxed rectangle!) */
    var rad = Math.max(L.ew, L.eh) * 1.12;
    var bg = mx.createRadialGradient(E.x, E.y, 6, E.x, E.y, rad);
    bg.addColorStop(0, 'rgba(79,208,232,' + (0.22 + 0.16*enginePulse).toFixed(3) + ')');
    bg.addColorStop(0.42, 'rgba(161,63,28,' + (0.10 + 0.14*enginePulse).toFixed(3) + ')');
    bg.addColorStop(1, 'rgba(7,25,33,0)');
    mx.fillStyle = bg; mx.beginPath(); mx.arc(E.x, E.y, rad, 0, 6.283); mx.fill();

    /* Floating concentric holographic halo rings + shark orbit track (pure futuristic geometry, zero box!) */
    mx.save();
    var rA = still ? 0 : t * 0.00025;
    mx.strokeStyle = 'rgba(79,208,232,' + (0.14 + 0.12*enginePulse).toFixed(2) + ')';
    mx.lineWidth = 1;
    mx.setLineDash([12, 18]);
    mx.beginPath(); mx.ellipse(E.x, E.y, L.ew * 0.62, L.eh * 0.62, 0, rA, rA + 6.283); mx.stroke();
    mx.strokeStyle = 'rgba(236,185,155,.11)'; mx.setLineDash([2, 7]);
    mx.beginPath(); mx.ellipse(E.x, E.y, L.rx, L.ry, 0, 0, 6.283); mx.stroke();
    mx.restore();

    /* 2. Compute node illumination: holographic scan sweep + ripple cascades + breathing wave */
    var scan = still ? 0.5 : (t * 0.00055) % 1, lit = [];
    for(i = 0; i < NC; i++){
      lit[i] = [];
      for(j = 0; j < NR; j++){
        var pt = grid.pts[i][j];
        var dist = Math.hypot(pt.u - 0.5, pt.v - 0.5);
        var wv = 0.5 + 0.5 * Math.sin(dist * 9 - t * 0.0036);
        var axis = vert ? pt.v : (1 - pt.u);
        var sweep = Math.max(0, 1 - Math.abs(axis - scan) * 5.2);
        var cs = 0;
        for(k = 0; k < casc.length; k++){
          var cc = casc[k], d2 = Math.hypot(i - cc.i, j - cc.j), ph = (t - cc.t0) * 0.0065;
          cs += Math.max(0, 1 - Math.abs(d2 - ph) * 0.85) * Math.max(0, 1 - (t - cc.t0) / 1600);
        }
        lit[i][j] = Math.min(1, 0.16 * wv + 0.45 * sweep + 0.9 * cs + 0.14 * enginePulse);
      }
    }

    /* 3. Orthogonal + Delicate Diagonal Neural Lattice Lines */
    mx.lineWidth = 1;
    for(i = 0; i < NC; i++){
      for(j = 0; j < NR; j++){
        var p = grid.pts[i][j], L1 = lit[i][j];
        if(i < NC - 1){
          var q = grid.pts[i + 1][j], mxL = Math.max(L1, lit[i + 1][j]);
          mx.globalAlpha = 0.10 + 0.36 * mxL;
          mx.strokeStyle = mxL > 0.62 ? '#f39264' : '#4fd0e8';
          mx.beginPath(); mx.moveTo(p.x, p.y); mx.lineTo(q.x, q.y); mx.stroke();
        }
        if(j < NR - 1){
          var q2 = grid.pts[i][j + 1], mxL2 = Math.max(L1, lit[i][j + 1]);
          mx.globalAlpha = 0.10 + 0.36 * mxL2;
          mx.strokeStyle = mxL2 > 0.62 ? '#f39264' : '#4fd0e8';
          mx.beginPath(); mx.moveTo(p.x, p.y); mx.lineTo(q2.x, q2.y); mx.stroke();
        }
        /* Subtle diagonal neural filaments on alternating cells for deep AI lattice beauty */
        if(i < NC - 1 && j < NR - 1 && (i + j) % 2 === 0){
          var q3 = grid.pts[i + 1][j + 1], mxL3 = Math.max(L1, lit[i + 1][j + 1]);
          mx.globalAlpha = 0.04 + 0.14 * mxL3;
          mx.strokeStyle = '#4fd0e8';
          mx.beginPath(); mx.moveTo(p.x, p.y); mx.lineTo(q3.x, q3.y); mx.stroke();
        }
      }
    }

    /* 4. High-Speed Luminous Synaptic Sparks Racing Through the Lattice */
    for(k = 0; k < sparks.length; k++){
      var sp = sparks[k], kk = (t - sp.t0) / sp.dur;
      if(kk < 0 || kk > 1) continue;
      var a1 = grid.pts[sp.si][sp.sj], b1 = grid.pts[sp.ti][sp.tj], ek = ease(kk), tk = Math.max(0, ek - 0.5);
      var hx = a1.x + (b1.x - a1.x)*ek, hy = a1.y + (b1.y - a1.y)*ek;
      var tx2 = a1.x + (b1.x - a1.x)*tk, ty2 = a1.y + (b1.y - a1.y)*tk;
      mx.globalAlpha = 0.95 * Math.sin(Math.PI * kk);
      mx.strokeStyle = sp.warm ? '#f39264' : '#4fd0e8'; mx.lineWidth = 2.2; mx.lineCap = 'round';
      mx.beginPath(); mx.moveTo(tx2, ty2); mx.lineTo(hx, hy); mx.stroke();
      mx.fillStyle = sp.warm ? '#ffe1cd' : '#d8f9ff';
      mx.beginPath(); mx.arc(hx, hy, 2.8, 0, 6.283); mx.fill();
    }

    /* 5. Glowing Processor Nodes (with bloom halos when activated) */
    for(i = 0; i < NC; i++){
      for(j = 0; j < NR; j++){
        var pn = grid.pts[i][j], L0 = lit[i][j];
        var hot = L0 > 0.6;
        if(L0 > 0.55){
          mx.globalAlpha = (L0 - 0.55) * 0.55;
          mx.fillStyle = hot ? '#f39264' : '#4fd0e8';
          mx.beginPath(); mx.arc(pn.x, pn.y, 5.5 + 5 * L0, 0, 6.283); mx.fill();
        }
        mx.globalAlpha = 0.35 + 0.65 * L0;
        mx.fillStyle = hot ? '#ffd4ba' : '#6be0f5';
        mx.beginPath(); mx.arc(pn.x, pn.y, 1.8 + 2.3 * L0, 0, 6.283); mx.fill();
      }
    }
    mx.globalAlpha = 1;
  }

  function mdraw(still){
    var i, c, E = L.E, T = L.T, t = mclock, nC = vert ? 4 : 5;
    mx.setTransform(mdpr, 0, 0, mdpr, 0, 0);
    mx.clearRect(0, 0, mw, mh);

    /* 1. Sculpted Architectural Neural Matrix Core */
    drawMatrixCore(t, still);

    /* 2. Incoming Arabic Transcript Phrases -> Dissolve Cleanly Before Orbit Into Luminous Photons Piercing the Matrix! */
    mx.save();
    mx.direction = 'rtl'; mx.textAlign = 'center'; mx.textBaseline = 'middle';
    for(i = 0; i < frags.length; i++){
      var d = frags[i], k0 = clamp(d.s / L.D);
      var fx, fy;
      if(vert){
        /* Descends vertically from top, funneling toward center, and dissolves cleanly right before top shark portraits */
        var funnel = 1 - ease(k0) * 0.55;
        fx = E.x + d.jit * funnel;
        fy = L.y0 + d.s;
      } else {
        /* Glides horizontally from right; leading left edge approaches right orbit boundary without ever overlapping portraits */
        var maxCenterX = mw - 14 - d.tw * 0.5;
        var minCenterX = (L.E.x + L.rx + L.sr + 14) + d.tw * 0.5;
        var startX = Math.max(minCenterX + 40, maxCenterX + 40);
        fx = startX - k0 * (startX - minCenterX);
        fy = d.lane.y + (E.y - d.lane.y) * ease(k0) * 0.28;
      }
      var fadeIn = Math.min(1, k0 / 0.18);
      var fadeOut = 1 - clamp((k0 - 0.68) / 0.32);
      var env = fadeIn * fadeOut;
      if(env > 0.01){
        var hotK = d.hot >= 0 ? Math.max(0, Math.sin(Math.PI * clamp((k0 - 0.24) / 0.44))) : 0;
        var scF = 1 - clamp((k0 - 0.68) / 0.32) * 0.14;
        mx.save();
        mx.translate(fx, fy); mx.scale(scF, scF);
        var cx = d.tw / 2;
        for(var wi = 0; wi < d.words.length; wi++){
          var w = d.words[wi], wc = cx - w.w / 2;
          var isHot = wi === d.hot && hotK > 0;
          mx.font = (isHot ? '700 ' : '400 ') + d.lane.size + 'px ' + FONT;
          mx.fillStyle = isHot ? '#f39264' : '#b2cbd3';
          mx.globalAlpha = isHot ? Math.min(1, env * (0.78 + 0.45 * hotK)) : d.lane.a * env;
          mx.fillText(w.t, wc, 0);
          cx -= w.w + d.sp;
        }
        mx.restore();
      }
      /* As phrase dissolves at the intake boundary, fire luminous light photons straight INTO the Neural Matrix nodes! */
      if(!d.noticed && k0 > 0.72 && !still){
        d.noticed = true;
        var ti = vert ? Math.floor(mrnd() * grid.cols) : grid.cols - 1;
        var tj = vert ? 0 : Math.floor(mrnd() * grid.rows);
        var sx0 = vert ? fx : (fx - d.tw * 0.42);
        var sy0 = fy;
        intake.push({sx: sx0, sy: sy0, ti: ti, tj: tj, t0: mclock, dur: 520 + mrnd()*160, warm: d.hot >= 0, hit: false});
      }
    }
    mx.restore(); mx.globalAlpha = 1;

    /* 2b. Luminous Speech-to-Matrix Intake Photons Piercing Directly Into the Neural Grid */
    for(i = 0; i < intake.length; i++){
      var ip = intake[i], ik = (t - ip.t0) / ip.dur;
      if(ik < 0 || ik > 1.05) continue;
      var dst = grid.pts[ip.ti] && grid.pts[ip.ti][ip.tj];
      if(!dst) continue;
      var ie = inout(clamp(ik)), it = Math.max(0, ie - 0.42);
      var cpx = (ip.sx + dst.x) * 0.5, cpy = (ip.sy + dst.y) * 0.5 + (vert ? 0 : (E.y - ip.sy)*0.2);
      mx.save();
      mx.globalAlpha = 0.88 * Math.sin(Math.PI * clamp(ik));
      mx.strokeStyle = ip.warm ? '#f39264' : '#4fd0e8';
      mx.lineWidth = 1.9; mx.lineCap = 'round';
      mx.beginPath();
      for(var iq = 0; iq <= 10; iq++){
        var tq = it + (ie - it) * iq / 10;
        var px = bez(ip.sx, cpx, dst.x, tq), py = bez(ip.sy, cpy, dst.y, tq);
        if(iq) mx.lineTo(px, py); else mx.moveTo(px, py);
      }
      mx.stroke();
      var hx = bez(ip.sx, cpx, dst.x, ie), hy = bez(ip.sy, cpy, dst.y, ie);
      mx.fillStyle = ip.warm ? '#ffe1cd' : '#d8f9ff';
      mx.beginPath(); mx.arc(hx, hy, 2.7, 0, 6.283); mx.fill();
      mx.restore();
      if(ik >= 0.92 && !ip.hit){
        ip.hit = true;
        triggerCascade(ip.ti, ip.tj, 0.72);
      }
    }
    mx.globalAlpha = 1;

    /* 3. Orbiting Shark Portraits Around the Matrix */
    var ang0 = still ? 0 : t * 0.00011;
    for(i = 0; i < SH.length; i++){
      var s = SH[i], an = s.a0 + ang0;
      s.x = E.x + Math.cos(an)*L.rx; s.y = E.y + Math.sin(an)*L.ry; s.r = L.sr;
      s.hot *= still ? 1 : 0.982;
      drawSharkOrb(s, s.x, s.y, s.r, false, 1);
    }

    /* 4. Clean Borderless Dark-Glass Extracted Deals Table */
    mx.fillStyle = 'rgba(252,246,239,.045)'; rr(T.x, T.y, T.w, T.h, 18); mx.fill();
    mx.font = '600 11.5px ' + FONTH; mx.fillStyle = '#ecb99b'; mx.direction = 'rtl'; mx.textAlign = 'center'; mx.textBaseline = 'middle';
    var HEAD = vert ? HEAD_M : HEAD_D;
    for(c = 0; c < nC; c++) mx.fillText(HEAD[c], L.cols[c].c, T.y + L.rowH*0.5);
    mx.strokeStyle = 'rgba(252,246,239,.1)'; mx.lineWidth = 1;
    mx.beginPath(); mx.moveTo(T.x + 10, T.y + L.rowH); mx.lineTo(T.x + T.w - 10, T.y + L.rowH); mx.stroke();

    tablerows.forEach(function(r){
      r.slot += (r.k - r.slot)*(still ? 1 : 0.12);
      if(r.slot > L.slots + 0.15) return;
      var ry = T.y + L.rowH*(1 + r.slot) + L.rowH*0.5;
      var fade = r.slot > L.slots - 0.85 ? clamp(1 - (r.slot - (L.slots - 0.85))/0.95) : 1;
      if(r.slot > 0.05 || r.cells[1] > 0){
        mx.strokeStyle = 'rgba(252,246,239,.06)'; mx.globalAlpha = fade;
        mx.beginPath(); mx.moveTo(T.x + 12, ry + L.rowH/2); mx.lineTo(T.x + T.w - 12, ry + L.rowH/2); mx.stroke();
      }
      for(c = 0; c < nC; c++){
        var u = r.cells[c]; if(u <= 0) continue;
        mx.globalAlpha = fade * Math.min(1, u*1.5);
        if(c === 0){ drawSharkOrb(SH[r.sh], L.cols[0].c, ry, Math.min(14, L.rowH*0.32), true, fade*Math.min(1, u*1.5)); continue; }
        var isLast = c === nC - 1;
        mx.font = (isLast && r.deal ? '700 ' : '500 ') + L.f + 'px ' + FONT;
        mx.fillStyle = isLast ? (r.deal ? '#4fd0e8' : '#8aa2ab') : '#fcf6ef';
        mx.fillText(r.v[c], L.cols[c].c, ry, L.cols[c].w - 8);
      }
    });
    mx.globalAlpha = 1;

    /* 5. Energy Arcs & Data Pulses Emerging Out of the Matrix Into the Table */
    arcs.forEach(function(a0){
      var k = (mclock - a0.t0)/a0.dur; if(k < 0 || k > 1.2) return;
      var kk = clamp(k), s = SH[a0.s], ty = T.y + L.rowH*1.5, dx = L.cols[0].c;
      var cxp = (s.x + dx)/2 + (E.x - (s.x + dx)/2)*0.3, cyp = (s.y + ty)/2 + (E.y - (s.y + ty)/2)*0.3;
      var te = inout(kk), tt = Math.max(0, te - 0.45);
      mx.globalAlpha = 0.85*(1 - clamp((k - 1)/0.2)); mx.strokeStyle = '#f39264'; mx.lineWidth = 1.8; mx.lineCap = 'round';
      mx.beginPath();
      for(var q = 0; q <= 14; q++){ var tq = tt + (te - tt)*q/14; var px = bez(s.x, cxp, dx, tq), py = bez(s.y, cyp, ty, tq); if(q) mx.lineTo(px, py); else mx.moveTo(px, py); }
      mx.stroke();
      mx.fillStyle = '#ffe0cb'; mx.beginPath(); mx.arc(bez(s.x, cxp, dx, te), bez(s.y, cyp, ty, te), 3, 0, 6.283); mx.fill();
      if(k >= 1 && !a0.done){ a0.done = true; a0.r.cells[0] = 0.01; }
    });
    chips.forEach(function(ch0){
      var k = (mclock - ch0.t0)/ch0.dur; if(k < 0 || k >= 1.1) return;
      var kk = clamp(k), te = inout(kk), cell = L.cols[ch0.c], ty = T.y + L.rowH*1.5;
      var sx = E.x + (vert ? (ch0.c - 1.5)*22 : -L.ew*0.42), sy = E.y + (vert ? L.eh*0.42 : (ch0.c - 2)*18);
      var x1 = bez(sx, (sx + cell.c)/2, cell.c, te), y1 = bez(sy, (sy + ty)/2 - 10, ty, te);
      mx.globalAlpha = Math.min(1, kk*5)*(1 - clamp((kk - 0.88)/0.12));
      mx.fillStyle = '#4fd0e8'; mx.beginPath(); mx.arc(x1, y1, 3.2, 0, 6.283); mx.fill();
      mx.globalAlpha *= 0.32; mx.beginPath(); mx.arc(x1, y1, 8, 0, 6.283); mx.fill();
      if(k >= 0.88 && !ch0.done){ ch0.done = true; ch0.r.cells[ch0.c] = 0.01; }
    });
    mx.globalAlpha = 1;
    placeTip();
  }

  function placeTip(){
    if(tipS < 0){ tip.classList.remove('is-on'); return; }
    var s = SH[tipS]; tip.textContent = s.name; tip.classList.add('is-on');
    var w = tip.offsetWidth || 90, x = Math.max(8, Math.min(mw - w - 8, s.x - w/2)), y = s.y - s.r - 36;
    if(y < 6) y = s.y + s.r + 8;
    tip.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
  }
  function hitShark(e){
    var rc = mc.getBoundingClientRect(), x = e.clientX - rc.left, y = e.clientY - rc.top, b = -1, bd = 1e9;
    SH.forEach(function(s, i){ var dd = Math.hypot(s.x - x, s.y - y); if(dd < s.r + 10 && dd < bd){ bd = dd; b = i; } });
    return b;
  }
  mc.addEventListener('pointermove', function(e){ if(e.pointerType === 'mouse'){ tipS = hitShark(e); placeTip(); } });
  mc.addEventListener('pointerleave', function(){ tipS = -1; placeTip(); });
  mc.addEventListener('pointerdown', function(e){
    var h = hitShark(e); tipS = h; placeTip(); clearTimeout(tipTimer);
    if(h >= 0 && e.pointerType !== 'mouse') tipTimer = setTimeout(function(){ tipS = -1; placeTip(); }, 2200);
  });

  function mstep(dt){
    mclock += dt; enginePulse *= Math.pow(0.992, dt*0.5);
    for(var i = 0; i < frags.length; i++) frags[i].s += frags[i].lane.v*dt;
    frags = frags.filter(function(f){ if(f.s >= L.D){ if(f.lane.last === f) f.lane.last = null; return false; } return true; });
    spawnFrag(0);
    jobT += dt; if(jobT > 2600){ jobT = 0; addRow(); }
    sparkT -= dt;
    if(sparkT <= 0){
      sparkT = 150 + mrnd()*210;
      var si = Math.floor(mrnd()*grid.cols), sj = Math.floor(mrnd()*grid.rows);
      var horiz = mrnd() < 0.5;
      var ti = horiz ? Math.max(0, Math.min(grid.cols - 1, si + (mrnd() < 0.5 ? 1 : -1))) : si;
      var tj = horiz ? sj : Math.max(0, Math.min(grid.rows - 1, sj + (mrnd() < 0.5 ? 1 : -1)));
      if(si !== ti || sj !== tj) sparks.push({si:si, sj:sj, ti:ti, tj:tj, t0:mclock, dur:380 + mrnd()*320, warm:mrnd() < 0.4});
    }
    sparks = sparks.filter(function(s){ return mclock - s.t0 < s.dur; });
    intake = intake.filter(function(ip){ return mclock - ip.t0 < ip.dur * 1.1; });
    casc = casc.filter(function(c){ return mclock - c.t0 < 1650; });
    tablerows.forEach(function(r){ for(var c = 0; c < r.cells.length; c++) if(r.cells[c] > 0 && r.cells[c] < 1) r.cells[c] = Math.min(1, r.cells[c] + dt/320); });
    chips = chips.filter(function(c){ return mclock - c.t0 < c.dur*1.2; });
    arcs = arcs.filter(function(a){ return mclock - a.t0 < a.dur*1.25; });
  }
  function mloop(ts){ if(!mrun) return; var dt = Math.min(50, ts - (mlast || ts)); mlast = ts; mstep(dt); mdraw(false); requestAnimationFrame(mloop); }
  function mstart(){ if(mrun || reduce || !mIn || doc.hidden) return; mrun = true; mlast = 0; requestAnimationFrame(mloop); }
  function mstop(){ mrun = false; }
  function prefill(){
    frags = []; lanes.forEach(function(l){ l.last = null; });
    if(vert){ for(var n = 0; n < 4; n++) spawnFrag(8 + n * (L.D / 4.2), 0); }
    else lanes.forEach(function(l, li){ spawnFrag(20 + ((li*0.33) % 1)*L.D*0.65, li); });
  }

  G.ready(function(){
    mbuild(); prefill();
    if(reduce){
      for(var i = 0; i < 3 && rows.length; i++){ var rec = rows[(i*7) % rows.length]; tablerows.push({v: vert ? rec.vm : rec.v, sh: rec.sh, slot: 2 - i, k: 2 - i, cells: [1,1,1,1,1], deal: rec.deal}); }
      mdraw(true);
    } else {
      addRow(); jobT = 1300;
      if('IntersectionObserver' in W) new IntersectionObserver(function(es){ mIn = es[es.length - 1].isIntersecting; if(mIn) mstart(); else mstop(); }, {threshold: 0}).observe(mc);
      else { mIn = true; mstart(); }
      doc.addEventListener('visibilitychange', function(){ if(doc.hidden) mstop(); else mstart(); });
    }
    var mrt; W.addEventListener('resize', function(){ clearTimeout(mrt); mrt = setTimeout(function(){ mbuild(); prefill(); if(reduce) mdraw(true); }, 150); });
  });
}

/* ---------- 3. SERENE BORDERLESS LOGO MARQUEE ---------- */
function slugify(n){ return String(n).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
fetch('assets/img/credits.json').then(function(r){ return r.json(); }).then(function(j){
  var wall = $('wall'), sec = $('logos'); if(!wall || !j || !j.logos) return;
  var by = {};
  P.forEach(function(p){
    if(!p.name || !p.bucket) return;
    var c = j.logos[slugify(p.name)]; if(!c) return;
    var v = (p.ask && +p.ask.valuation) || 0;
    by[p.bucket] = by[p.bucket] || {};
    if(!by[p.bucket][p.name] || by[p.bucket][p.name].v < v) by[p.bucket][p.name] = {v: v, c: c, n: p.name};
  });
  var buckets = Object.keys(by).sort(function(a, b){ return Object.keys(by[b]).length - Object.keys(by[a]).length; });
  var rowsH = ['', ''], rowN = [0, 0], total = 0;
  buckets.forEach(function(b){
    var its = Object.keys(by[b]).map(function(k){ return by[b][k]; }).sort(function(x, y){ return y.v - x.v; });
    var r = rowN[0] <= rowN[1] ? 0 : 1; rowN[r] += its.length + 1; total += its.length;
    rowsH[r] += '<span class="ld-sector">' + (SECTOR[b] || b) + '</span>' + its.map(function(it){
      return '<span class="ld-logo-tile' + (it.c.onDark ? ' is-dark' : '') + '" tabindex="0" role="img" aria-label="' + esc(it.n) + '"><img src="assets/img/' + it.c.file + '" alt="" decoding="async" loading="lazy"></span>';
    }).join('');
  });
  if(!total) return;
  var rowEls = [];
  rowsH.forEach(function(h, i){
    if(!h) return;
    var row = doc.createElement('div'); row.className = 'ld-row';
    row.innerHTML = '<div class="ld-track">' + h + '</div><div class="ld-track" aria-hidden="true">' + h.replace(/tabindex="0"/g, 'tabindex="-1"') + '</div>';
    wall.appendChild(row); rowEls.push({el: row, dir: i ? -1 : 1, pos: 0, hold: 0});
  });
  sec.hidden = false;
  [].forEach.call(wall.querySelectorAll('.ld-logo-tile'), function(t){
    t.addEventListener('click', function(){ t.classList.toggle('is-on'); });
  });
  if(reduce) return;
  var wIn = false, wRun = false, last = 0, hover = false;
  rowEls.forEach(function(r){
    r.el.addEventListener('mouseenter', function(){ hover = true; });
    r.el.addEventListener('mouseleave', function(){ hover = false; });
    function hold(){ r.hold = 2500; }
    r.el.addEventListener('touchstart', hold, {passive: true});
    r.el.addEventListener('wheel', hold, {passive: true});
    r.el.addEventListener('scroll', function(){ if(r.hold > 0) r.pos = r.el.scrollLeft; }, {passive: true});
  });
  function wloop(ts){
    if(!wRun) return; var dt = Math.min(50, ts - (last || ts)); last = ts;
    rowEls.forEach(function(r){
      var h = r.el.firstChild ? r.el.firstChild.offsetWidth : 0; if(!h) return;
      if(r.hold > 0){ r.hold -= dt; if(r.hold <= 0) r.pos = r.el.scrollLeft; return; }
      if(hover) return;
      if(!r.init){ r.init = true; r.pos = r.dir > 0 ? 1 : h - 1; }
      r.pos += r.dir*dt*0.022; if(r.pos >= h) r.pos -= h; if(r.pos <= 0) r.pos += h;
      r.el.scrollLeft = r.pos;
    });
    requestAnimationFrame(wloop);
  }
  function wstart(){ if(wRun || !wIn || doc.hidden) return; wRun = true; last = 0; requestAnimationFrame(wloop); }
  if('IntersectionObserver' in W) new IntersectionObserver(function(es){ wIn = es[es.length - 1].isIntersecting; if(wIn) wstart(); else wRun = false; }, {threshold: 0}).observe(wall);
  else { wIn = true; wstart(); }
  doc.addEventListener('visibilitychange', function(){ if(doc.hidden) wRun = false; else wstart(); });
}).catch(function(){});

LD.ready = true;
})();
