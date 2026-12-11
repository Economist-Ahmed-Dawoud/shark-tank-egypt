/* =====================================================================
   الطلب والعرض · v2 · network.js
   The shark network: data, a small deterministic force layout, and the SVG view.
   Used twice: as a still teaser on the home page and as the explorable page.

   Rules it keeps (the same as stats.html):
   - only representative pitches (rep === true);
   - an edge exists only through an offer that names its sharks and whose conf is high or medium;
   - a "deal" edge needs outcome === 'yes' and the shark in deal_with, and the shark's own clear offer;
   - a company is labelled only when pitches.js carries a verified `name` string; never by any other field;
   - sharks are all one size and are listed alphabetically: nothing here ranks them.
   ===================================================================== */
(function(){
'use strict';
var G = window.G, NS = 'http://www.w3.org/2000/svg';
var AR_BUCKET = {'Food & beverage':'أغذية ومشروبات','Fashion & beauty':'أزياء وتجميل','Fintech':'تقنية مالية','Health':'صحة','Education':'تعليم','Software & platforms':'برمجيات ومنصات','Manufacturing & industrial':'تصنيع وصناعة','Agriculture':'زراعة','Home & furniture':'منزل وأثاث','Logistics & mobility':'لوجستيات وتنقل','Other':'أخرى'};
var AR_SHARK = {'Ahmed El Sewedy':'أحمد السويدي','Ayman Abbas':'أيمن عباس','Mohamed Farouk':'محمد فاروق','Abdallah Sallam':'عبد الله سلام','Ahmed Tarek':'أحمد طارق','Dina Ghabbour':'دينا غبور','Hala El-Kasem':'هالة القاسم','Yasseen Mansour':'ياسين منصور','Mohamed Mansour':'محمد منصور','Hilda Louca':'هيلدا لوقا','Bishoy Azmy':'بيشوي عزمي','Hend Sabry':'هند صبري','Robert Herjavec':'روبرت هيرجافيك'};
function bk(b){ return AR_BUCKET[b] || 'أخرى'; }
function sn(n){ return AR_SHARK[n] || n; }
function nkey(c){ return String(c||'').split(' (')[0].toLowerCase().replace(/[^a-z0-9؀-ۿ]/g,'').replace(/s$/,''); }
function ckOf(p, pi){ return /^(un(known|named|identified))/i.test(p.company||'') || !nkey(p.company) ? 'p'+pi : 'c:'+nkey(p.company); }
function el(tag, attrs, parent){ var e = document.createElementNS(NS, tag); for(var k in attrs) e.setAttribute(k, attrs[k]); if(parent) parent.appendChild(e); return e; }

/* ---------- data ---------- */
function build(PITCHES){
  var P = (PITCHES||[]).filter(function(p){ return p.rep === true; });
  var cos = {}, order = [], S = {}, perBucket = {};
  function shark(n){ return S[n] || (S[n] = {name:n, ar:sn(n), cos:{}, deals:{}}); }
  P.forEach(function(p, pi){ var ck = ckOf(p, pi), ok = {};
    perBucket[p.bucket] = (perBucket[p.bucket]||0) + 1;
    (p.offers||[]).forEach(function(o){ if(!(o.sharks||[]).length || (o.conf !== 'high' && o.conf !== 'medium')) return;
      var c = cos[ck]; if(!c){ c = cos[ck] = {id:'c'+order.length, ck:ck, bucket:p.bucket, name:(p.name && typeof p.name === 'string') ? p.name : null, sh:{}}; order.push(ck); }
      o.sharks.forEach(function(n){ ok[n] = 1; if(!c.sh[n]) c.sh[n] = 'offer'; shark(n).cos[ck] = 1; }); });
    if(p.outcome === 'yes') (p.deal_with||[]).forEach(function(n){ if(!ok[n]) return; cos[ck].sh[n] = 'deal'; shark(n).deals[ck] = 1; });
  });
  var sharks = Object.keys(S).map(function(n){ var s = S[n], b = {};
    Object.keys(s.cos).forEach(function(ck){ var x = b[cos[ck].bucket] = b[cos[ck].bucket] || {inv:0, deal:0}; x.inv++; if(s.deals[ck]) x.deal++; });
    return {id:'s:'+n, name:n, ar:s.ar, nInv:Object.keys(s.cos).length, nDeal:Object.keys(s.deals).length, buckets:b}; })
    .sort(function(a, b){ return a.ar.localeCompare(b.ar, 'ar'); });                      /* alphabetical, never by count */
  var list = order.map(function(ck){ return cos[ck]; }), bs = {};
  list.forEach(function(c){ (bs[c.bucket] = bs[c.bucket] || []).push(c); });
  var buckets = Object.keys(bs).map(function(b){ return {id:'b:'+b, b:b, ar:bk(b), cos:bs[b], nPitch:perBucket[b]||0,
    sharks:sharks.filter(function(s){ return s.buckets[b]; })}; }).sort(function(a, b){ return a.ar.localeCompare(b.ar, 'ar'); });
  var nLinks = 0, nDeals = 0; list.forEach(function(c){ for(var n in c.sh){ nLinks++; if(c.sh[n] === 'deal') nDeals++; } });
  return {cos:list, sharks:sharks, buckets:buckets, nNamed:list.filter(function(c){ return c.name; }).length, nLinks:nLinks, nDeals:nDeals};
}

/* ---------- layout: anchors on two rings, then a short, deterministic relaxation ---------- */
function layout(D, w, h){
  var wide = w >= 700, cx = w/2, cy = h/2, rx = w/2 - (wide ? 150 : (w < 380 ? 78 : 64)), ry = h/2 - (wide ? 70 : 84), sc = wide ? 1 : .74;
  /* big and small sectors alternate around the ring, so the picture stays balanced */
  var bl = D.buckets.slice().sort(function(a, b){ return b.cos.length - a.cos.length || (a.b < b.b ? -1 : 1); }), seq = [], i0 = 0, i1 = bl.length - 1;
  while(i0 <= i1){ seq.push(bl[i0++]); if(i0 <= i1) seq.push(bl[i1--]); }
  var tot = 0, acc = 0, ang = {}; seq.forEach(function(b){ b._w = Math.sqrt(b.cos.length) + 1.3; tot += b._w; });
  var nodes = [], byId = {}, links = [], sectors = [];
  seq.forEach(function(b){ var a = -Math.PI/2 + 2*Math.PI*(acc + b._w/2)/tot; acc += b._w; ang[b.b] = a;
    var s = {id:b.id, type:'sector', d:b, a:a, x:cx + Math.cos(a)*rx, y:cy + Math.sin(a)*ry, r:(12 + Math.sqrt(b.cos.length)*7.4)*sc, nb:{}}; sectors.push(s); byId[s.id] = s; });
  D.cos.forEach(function(c, i){ var s = byId['b:'+c.bucket], k = s._k = (s._k||0) + 1, t = k*2.39996, rr = 5.2*sc*Math.sqrt(k), ns = Object.keys(c.sh).length;
    var n = {id:c.id, type:'co', d:c, x:s.x + Math.cos(t)*rr, y:s.y + Math.sin(t)*rr, vx:0, vy:0, ax:s.x, ay:s.y, ak:.22, r:(3.4 + Math.sqrt(ns)*1.25)*sc, q:.5, nb:{}};
    n.nb[s.id] = 1; s.nb[n.id] = 1; nodes.push(n); byId[n.id] = n; });
  /* each shark sits toward the sectors it offered in; the angles are then spread evenly on two inner rings */
  var sh = D.sharks.map(function(s){ var sx = 0, sy = 0; for(var b in s.buckets){ sx += Math.cos(ang[b])*s.buckets[b].inv; sy += Math.sin(ang[b])*s.buckets[b].inv; } return {s:s, a:Math.atan2(sy, sx)}; })
    .sort(function(a, b){ return a.a - b.a || (a.s.name < b.s.name ? -1 : 1); });
  sh.forEach(function(x, i){ var a = (sh.length ? sh[0].a : 0) + 2*Math.PI*i/sh.length, big = wide ? (i % 2 ? .56 : .3) : (i % 2 ? .78 : .4);
    var n = {id:x.s.id, type:'shark', d:x.s, x:cx + Math.cos(a)*rx*big, y:cy + Math.sin(a)*ry*big, vx:0, vy:0, r:10*sc, q:3.2, ak:.5, nb:{}}; n.ax = n.x; n.ay = n.y; nodes.push(n); byId[n.id] = n; });
  D.cos.forEach(function(c){ for(var nm in c.sh){ var a = byId['s:'+nm], b = byId[c.id]; links.push({s:a, t:b, deal:c.sh[nm] === 'deal'}); a.nb[b.id] = 1; b.nb[a.id] = 1; a.nb['b:'+c.bucket] = 1; byId['b:'+c.bucket].nb[a.id] = 1; } });
  var sim = {nodes:nodes, links:links, alpha:1, target:0, w:w, h:h};
  for(var i = 0; i < 320; i++){ tick(sim, sim.alpha); sim.alpha *= .987; }          /* at rest before the first paint */
  sim.alpha = 0;
  return {nodes:nodes, byId:byId, links:links, sectors:sectors, sim:sim, wide:wide, sc:sc, cx:cx, cy:cy};
}
function tick(sim, alpha){ var N = sim.nodes, L = sim.links, i, j, a, b, dx, dy, d2, d, min, f, m = 14;
  for(i = 0; i < N.length; i++){ a = N[i]; a.vx += (a.ax - a.x)*a.ak*alpha; a.vy += (a.ay - a.y)*a.ak*alpha; }
  for(i = 0; i < L.length; i++){ a = L[i].s; b = L[i].t; dx = b.x - a.x; dy = b.y - a.y; f = .0022*alpha; b.vx -= dx*f; b.vy -= dy*f; }
  for(i = 0; i < N.length; i++){ a = N[i]; for(j = i + 1; j < N.length; j++){ b = N[j]; dx = b.x - a.x; dy = b.y - a.y; d2 = dx*dx + dy*dy; if(d2 > 9000) continue; if(d2 < .01){ dx = .1*(i%3 - 1) + .05; dy = .1; d2 = .0225; }
    d = Math.sqrt(d2); min = a.r + b.r + ((a.type === 'shark' || b.type === 'shark') ? 12 : 2.6);
    if(d < min){ f = (min - d)/d*.5; if(a.fx == null){ a.x -= dx*f; a.y -= dy*f; } if(b.fx == null){ b.x += dx*f; b.y += dy*f; } }
    else { f = alpha*a.q*b.q*6/d2; a.vx -= dx*f; a.vy -= dy*f; b.vx += dx*f; b.vy += dy*f; } } }
  for(i = 0; i < N.length; i++){ a = N[i]; if(a.fx != null){ a.x = a.fx; a.y = a.fy; a.vx = a.vy = 0; continue; }
    a.vx *= .6; a.vy *= .6; a.x += a.vx; a.y += a.vy;
    if(a.x < m) a.x += (m - a.x)*.3; if(a.x > sim.w - m) a.x -= (a.x - sim.w + m)*.3; if(a.y < m) a.y += (m - a.y)*.3; if(a.y > sim.h - m) a.y -= (a.y - sim.h + m)*.3; }       /* a soft edge, not a wall */
}

/* ---------- labels: placed after layout so no label sits on another label, a ring or a mark ---------- */
function ovl(a, b){ var x = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), y = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); return x > 0 && y > 0 ? x*y : 0; }
function placeLabels(Lz, w, h){
  var obs = [], items = [], PAD = 2.5, rings = [];
  Lz.sectors.forEach(function(s){ var R = s.r + 9; s._R = R; var Rq = R*.82, q = {x0:s.x - Rq, y0:s.y - Rq, x1:s.x + Rq, y1:s.y + Rq, wt:6, own:null, ring:1};   /* a ring is round: its square is trimmed at the corners */ obs.push(q); rings.push(q); });
  Lz.nodes.forEach(function(n){ var r = n.r + (n.type === 'shark' ? 2.5 : 1); n._ob = {x0:n.x - r, y0:n.y - r, x1:n.x + r, y1:n.y + r, wt:n.type === 'shark' ? 6 : .5, own:n, r:r}; obs.push(n._ob); });
  Lz.sectors.forEach(function(s){ items.push({o:s, px:s.x, py:s.y, r0:s._R, pref:s.a, t:s.tEl, sector:true}); });
  Lz.nodes.forEach(function(n){ if(n.type === 'shark' && n.tEl) items.push({o:n, px:n.x, py:n.y, r0:n.r, pref:Math.PI/2, t:n.tEl}); });
  items.forEach(function(it){ var b = it.t.getBBox(); it.w = b.width + 2*PAD; it.h = b.height + 2*PAD; it.by = b.y + b.height/2 - (parseFloat(it.t.getAttribute('y')) || 0); });
  function best(it){ var bestC = Infinity, bestB = null, K = 14, D = 16, k, q;
    for(k = 0; k < K; k++) for(q = 0; q < D; q++){ var th = it.pref + (q%2 ? 1 : -1)*Math.ceil(q/2)*2*Math.PI/D, ux = Math.cos(th), uy = Math.sin(th), d = it.r0 + 2 + k*4.5,
      cx = it.px + ux*(d + it.w/2), cy = it.py + uy*(d + it.h/2), bx = {x0:cx - it.w/2, y0:cy - it.h/2, x1:cx + it.w/2, y1:cy + it.h/2, cx:cx, cy:cy}, c = k*(it.sector ? 7 : 1.6) + Math.ceil(q/2)*(it.sector ? 2.2 : .9), i, ob;
      c += (Math.max(0, 3 - bx.x0) + Math.max(0, bx.x1 - w + 3) + Math.max(0, 3 - bx.y0) + Math.max(0, bx.y1 - h + 3))*400;
      for(i = 0; i < obs.length && c < bestC; i++){ ob = obs[i]; if(ob.own === it.o) continue; c += ovl(bx, ob)*ob.wt*3; }
      if(c < bestC){ bestC = c; bestB = bx; } }
    bestB.cost = bestC; return bestB; }
  function put(it){ if(it.box) obs.splice(obs.indexOf(it.box), 1); var b = best(it); b.wt = it.sector ? 30 : 8; b.own = it.o; it.box = b; obs.push(b); }
  function nodeCost(n){ var c = 0, i, ob, me = n._ob; for(i = 0; i < obs.length; i++){ ob = obs[i]; if(ob === me || ob.own === n) continue; if(ob.ring || (ob.own && ob.own.type === 'shark')) c += ovl(me, ob)*ob.wt*3; } return c; }
  var pass;
  for(pass = 0; pass < 3; pass++) items.forEach(put);
  /* a shark whose label still cannot find room is nudged a few pixels, then its label is placed again */
  for(pass = 0; pass < 4; pass++) items.forEach(function(it){ if(it.sector || it.box.cost < 1) return;
    var n = it.o, x0 = n.x, y0 = n.y, bx = x0, by = y0, bc = it.box.cost + nodeCost(n), dx, dy, c, r = n._ob.r;
    for(dx = -18; dx <= 18; dx += 6) for(dy = -24; dy <= 24; dy += 6){ n.x = x0 + dx; n.y = y0 + dy; if(n.x < 30 || n.x > w - 30 || n.y < 14 || n.y > h - 26) continue;
      n._ob.x0 = n.x - r; n._ob.x1 = n.x + r; n._ob.y0 = n.y - r; n._ob.y1 = n.y + r; it.px = n.x; it.py = n.y; put(it); c = it.box.cost + nodeCost(n) + (Math.abs(dx) + Math.abs(dy))*.8;
      if(c < bc){ bc = c; bx = n.x; by = n.y; } }
    n.x = bx; n.y = by; n._ob.x0 = n.x - r; n._ob.x1 = n.x + r; n._ob.y0 = n.y - r; n._ob.y1 = n.y + r; it.px = n.x; it.py = n.y; put(it); });
  items.forEach(put);
  items.forEach(function(it){ var b = it.box;
    if(it.sector){ it.t.setAttribute('x', b.cx.toFixed(1)); it.t.setAttribute('y', (b.cy - it.by).toFixed(1)); [].forEach.call(it.t.children, function(c){ c.setAttribute('x', b.cx.toFixed(1)); }); }
    else { var rx = b.cx - it.o.x, ry = b.cy - it.o.y; it.t.setAttribute('x', rx.toFixed(1)); it.t.setAttribute('y', (ry - it.by).toFixed(1));
      /* a label that had to sit a little away from its dot gets a short hairline back to it */
      var qx = Math.max(b.x0 - it.o.x, Math.min(b.x1 - it.o.x, 0)), qy = Math.max(b.y0 - it.o.y, Math.min(b.y1 - it.o.y, 0)), gap = Math.hypot(qx, qy) - it.o.r;
      if(gap > 13){ var L = Math.hypot(qx, qy), ld = el('line', {x1:(qx/L*it.o.r).toFixed(1), y1:(qy/L*it.o.r).toFixed(1), x2:(qx - qx/L*2).toFixed(1), y2:(qy - qy/L*2).toFixed(1), 'class':'n-lead'}); it.o.g.insertBefore(ld, it.o.g.firstChild); } } });
}
/* sharks keep clear of the sector rings and of each other, so their labels have room */
function clearSharks(Lz, w, h){ var S = Lz.nodes.filter(function(n){ return n.type === 'shark'; }), gap = Lz.wide ? 46 : 54, it, i, j, a, b, s, dx, dy, d, R, m = 14;
  for(it = 0; it < 60; it++){
    S.forEach(function(a){ Lz.sectors.forEach(function(s){ R = s.r + 9 + a.r + 5; dx = a.x - s.x; dy = a.y - s.y; if(Math.abs(dx) < R && Math.abs(dy) < R){
        var px = R - Math.abs(dx), py = R - Math.abs(dy); if(px < py) a.x += (dx < 0 ? -1 : 1)*px*.6; else a.y += (dy < 0 ? -1 : 1)*py*.6; } }); });
    for(i = 0; i < S.length; i++) for(j = i + 1; j < S.length; j++){ a = S[i]; b = S[j]; dx = b.x - a.x; dy = b.y - a.y; d = Math.hypot(dx, dy) || .01;
      if(d < gap){ var f = (gap - d)/d*.25; a.x -= dx*f; a.y -= dy*f; b.x += dx*f; b.y += dy*f; } }
    S.forEach(function(a){ a.x = Math.max(m + 24, Math.min(w - m - 24, a.x)); a.y = Math.max(m + 8, Math.min(h - m - 22, a.y)); }); } }

/* ---------- view ---------- */
var entered = false;                 /* the entrance plays once per page */
function mount(host, D, o){ o = o || {};
  if(host._netDestroy) host._netDestroy();
  var live = !!o.interactive, w = Math.round(host.clientWidth), h = Math.round(o.height ? o.height(w) : (w >= 700 ? Math.min(680, w*.62) : w*1.85));
  host.style.aspectRatio = w + ' / ' + h; host.textContent = '';
  var Lz = layout(D, w, h), sim = Lz.sim;
  clearSharks(Lz, w, h);
  var svg = el('svg', {viewBox:'0 0 '+w+' '+h, 'class':'n-root' + (live ? ' is-live' : ''), role: live ? 'group' : 'img', 'aria-label': o.label || 'شبكة الشاركس والمجالات'}, host);
  var view = el('g', {'class':'n-view'}, svg), gS = el('g', {'class':'n-sectors'}, view), gL = el('g', {'class':'n-links'}, view), gC = el('g', {'class':'n-cos'}, view), gH = el('g', {'class':'n-sharks'}, view);
  Lz.sectors.forEach(function(s){ var g = s.g = el('g', {'class':'n-sector', 'data-id':s.id}, gS);
    el('circle', {cx:s.x.toFixed(1), cy:s.y.toFixed(1), r:(s.r + 9).toFixed(1), 'class':'n-sector__ring'}, g);
    /* in an RTL text run "start" is the right edge; the label is centred on its box, so no side swap is needed */
    var t = s.tEl = el('text', {x:s.x.toFixed(1), y:s.y.toFixed(1), 'text-anchor':'middle', direction:'rtl', 'class':'n-sector__t'}, g); t.textContent = s.d.ar;
    /* on a narrow canvas a two-word sector name is set on two lines, so it fits beside its ring instead of drifting away from it */
    if(w < 520){ var wd = s.d.ar.split(' '); if(wd.length > 1){ var bi = 1, bm = 1e9, q2; for(q2 = 1; q2 < wd.length; q2++){ var m2 = Math.max(wd.slice(0, q2).join(' ').length, wd.slice(q2).join(' ').length); if(m2 < bm){ bm = m2; bi = q2; } }
      t.textContent = ''; var t1 = el('tspan', {x:s.x.toFixed(1)}, t), t2 = el('tspan', {x:s.x.toFixed(1), dy:'1.2em'}, t); t1.textContent = wd.slice(0, bi).join(' '); t2.textContent = wd.slice(bi).join(' '); } }
    if(live){ g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', 'مجال ' + s.d.ar + '، ' + s.d.cos.length + ' شركة');
      el('circle', {cx:s.x.toFixed(1), cy:s.y.toFixed(1), r:(s.r + 9).toFixed(1), 'class':'n-hit'}, g); } });
  Lz.links.forEach(function(l){ l.e = el('line', {'class':'n-link' + (l.deal ? ' is-deal' : '')}, gL); });
  Lz.nodes.forEach(function(n){
    if(n.type === 'co'){ n.g = el('g', {'class':'n-co', 'data-id':n.id}, gC); el('circle', {r:n.r.toFixed(1), 'class':'n-co__c'}, n.g); el('circle', {r:Math.max(12, n.r + 6), 'class':'n-hit'}, n.g);
      if(n.d.name && o.names !== false){ var t = el('text', {y:(-n.r - 6).toFixed(1), 'text-anchor':'middle', 'class':'n-co__t'}, n.g); t.textContent = n.d.name; } }
    else { n.g = el('g', {'class':'n-shark', 'data-id':n.id}, gH); el('circle', {r:22, 'class':'n-hit'}, n.g); el('circle', {r:n.r.toFixed(1), 'class':'n-shark__c g-ring'}, n.g);
      if(live){ var tx = n.tEl = el('text', {y:(n.r + 17).toFixed(1), 'text-anchor':'middle', direction:'rtl', 'class':'n-shark__t'}, n.g); tx.textContent = n.d.ar; }       /* the still teaser carries no shark names, so none are reserved room */
      if(live){ n.g.setAttribute('tabindex', '0'); n.g.setAttribute('role', 'button'); n.g.setAttribute('aria-label', n.d.ar + '، عرض على ' + n.d.nInv + ' شركة'); } } });
  placeLabels(Lz, w, h);

  /* ---- motion model: every node has a home (its layout position) and an offset from it that springs ---- */
  var nodes = Lz.nodes, N = nodes.length, stamp = 0;
  nodes.forEach(function(n){ n.hx = n.x; n.hy = n.y; n.ox = n.oy = n.wx = n.wy = n.tx = n.ty = 0; n.om = 10; n.ze = .6; n.dl = 0; n.f = 0; n.ls = []; n.adj = []; n.dd = -1; });
  Lz.links.forEach(function(l){ l.s.ls.push(l); l.t.ls.push(l); l.s.adj.push(l.t); l.t.adj.push(l.s); });
  Lz.sectors.forEach(function(s){ s.m = []; }); nodes.forEach(function(n){ if(n.type === 'co') Lz.byId['b:' + n.d.bucket].m.push(n); });
  function paintNode(n){ n.g.setAttribute('transform', 'translate(' + n.x.toFixed(2) + ' ' + n.y.toFixed(2) + ')'); }
  function paintLink(l){ l.e.setAttribute('x1', l.s.x.toFixed(2)); l.e.setAttribute('y1', l.s.y.toFixed(2)); l.e.setAttribute('x2', l.t.x.toFixed(2)); l.e.setAttribute('y2', l.t.y.toFixed(2)); }
  function paint(){ nodes.forEach(paintNode); Lz.links.forEach(paintLink); }
  function setPos(n){ n.x = n.hx + n.ox; n.y = n.hy + n.oy; }
  paint();

  var cancelLoop = null, lastT = 0, dragN = null, introT0 = null, near = null, dead = false;
  function wake(){ if(cancelLoop || dead) return; lastT = 0; cancelLoop = G.loop(step); }
  function step(t){
    var dt = lastT ? Math.min(.05, (t - lastT)/1000) : .0167, sub = Math.max(1, Math.ceil(dt/.0125)), hh = dt/sub, moving = false, i, q, n, ex, ey, w2, c, ch = [], lk;
    lastT = t; stamp++;
    if(introT0 != null){ if(t - introT0 > 700){ svg.classList.remove('is-intro'); introT0 = null; } else moving = true; }
    for(i = 0; i < N; i++){ n = nodes[i];
      if(n === dragN){ setPos(n); ch.push(n); moving = true; continue; }
      if(n.dl > 0){ n.dl -= dt*1000; moving = true; continue; }
      ex = n.ox - n.tx; ey = n.oy - n.ty;
      if(!ex && !ey && !n.wx && !n.wy) continue;
      w2 = n.om*n.om; c = 2*n.ze*n.om;
      for(q = 0; q < sub; q++){ n.wx += (-w2*ex - c*n.wx)*hh; n.wy += (-w2*ey - c*n.wy)*hh; n.ox += n.wx*hh; n.oy += n.wy*hh; ex = n.ox - n.tx; ey = n.oy - n.ty; }
      if(Math.abs(ex) + Math.abs(ey) < .06 && Math.abs(n.wx) + Math.abs(n.wy) < .3){ n.ox = n.tx; n.oy = n.ty; n.wx = n.wy = 0; } else moving = true;
      setPos(n); ch.push(n); }
    for(i = 0; i < ch.length; i++){ n = ch[i]; paintNode(n); for(q = 0; q < n.ls.length; q++){ lk = n.ls[q]; if(lk.st !== stamp){ lk.st = stamp; paintLink(lk); } } }
    if(!moving){ cancelLoop = null; return false; }
    return true; }
  function snapHome(){ nodes.forEach(function(n){ n.ox = n.oy = n.wx = n.wy = n.tx = n.ty = 0; n.dl = 0; setPos(n); }); paint(); }

  /* the entrance: from the centre outwards, once, when the network first scrolls into view */
  function intro(){ var cx = w/2, cy = h/2, far = 1; nodes.forEach(function(n){ far = Math.max(far, Math.hypot(n.hx - cx, n.hy - cy)); });
    nodes.forEach(function(n){ var k = Math.hypot(n.hx - cx, n.hy - cy)/far; n.ox = (cx - n.hx)*.94; n.oy = (cy - n.hy)*.94; n.wx = n.wy = 0; n.tx = n.ty = 0; n.om = 9.5; n.ze = .72; n.dl = 30 + k*230 + (n.type === 'shark' ? 0 : 60); setPos(n); });
    paint(); svg.classList.remove('is-pre'); introT0 = performance.now(); wake(); }
  if(live && !entered && !G.reduced){ svg.classList.add('is-pre', 'is-intro'); nodes.forEach(function(n){ n.ox = (w/2 - n.hx)*.94; n.oy = (h/2 - n.hy)*.94; setPos(n); }); paint();
    var start = function(){ if(entered || dead) return; entered = true; intro(); };
    if('IntersectionObserver' in window){ var io = new IntersectionObserver(function(es){ if(es.some(function(e){ return e.isIntersecting; })){ io.disconnect(); start(); } }, {threshold:.2}); io.observe(host); host._netIo = io; } else start(); }
  else if(live) entered = true;

  /* highlight: the chosen node, its neighbours and the links between them stay; the rest steps back */
  var sel = null, hov = null;
  function mark(id){ var n = id && Lz.byId[id], on = {}; svg.classList.toggle('has-sel', !!n);
    if(n){ on[n.id] = 1; for(var k in n.nb) on[k] = 1;
      if(n.type === 'sector') for(var q in n.nb) if(Lz.byId[q].type === 'co') for(var z in Lz.byId[q].nb) on[z] = 1; }
    var nOn = 0; Lz.nodes.forEach(function(x){ if(on[x.id] && x.type === 'co') nOn++; }); svg.classList.toggle('few-on', !!n && nOn <= 12);
    Lz.nodes.forEach(function(x){ x.g.classList.toggle('is-on', !!on[x.id]); x.g.classList.toggle('is-sel', !!n && x.id === n.id); });
    Lz.sectors.forEach(function(x){ x.g.classList.toggle('is-on', !!on[x.id]); x.g.classList.toggle('is-sel', !!n && x.id === n.id); });
    Lz.links.forEach(function(l){ var a = n && (n.type === 'sector' ? (on[l.s.id] && l.t.nb[n.id]) : (l.s.id === n.id || l.t.id === n.id)); l.e.classList.toggle('is-on', !!a); }); }
  function refresh(){ mark(hov || sel); }
  function select(id, quiet){ sel = id && Lz.byId[id] ? id : null; refresh(); if(o.onSelect && !quiet) o.onSelect(sel ? Lz.byId[sel] : null); }

  var api = {svg:svg, layout:Lz, select:select, get selected(){ return sel; }, zoomBy:function(){}, reset:function(){}, destroy:function(){ dead = true; if(cancelLoop){ cancelLoop(); cancelLoop = null; } if(host._netIo){ host._netIo.disconnect(); host._netIo = null; } }};
  host._netDestroy = api.destroy;
  [].forEach.call(svg.querySelectorAll('.n-co'), function(g){ var n = Lz.byId[g.getAttribute('data-id')];
    if(G && G.tip) G.tip.bind(g, function(){ var names = Object.keys(n.d.sh).map(sn).sort(function(a, b){ return a.localeCompare(b, 'ar'); }), deal = Object.keys(n.d.sh).filter(function(k){ return n.d.sh[k] === 'deal'; }).length;
      return {title: (o.names !== false && n.d.name) || (o.names === false ? 'شركة' : 'شركة من غير اسم'), lines:[bk(n.d.bucket), 'عرض عليها: ' + names.join('، '), deal ? 'الصفقة اتقفلت' : 'من غير صفقة']}; }); });
  if(G && G.fine){ svg.addEventListener('pointerover', function(e){ var g = e.target.closest && e.target.closest('[data-id]'); var id = g && g.getAttribute('data-id'); if(id !== hov && !drag){ hov = id; refresh(); } });
    svg.addEventListener('pointerleave', function(){ if(hov){ hov = null; refresh(); } }); }
  var drag = null;
  if(!live) return api;

  /* ---- explore: select, drag a node, pan, zoom ---- */
  var V = {k:1, x:0, y:0};
  function applyView(){ view.setAttribute('transform', 'translate(' + V.x.toFixed(1) + ' ' + V.y.toFixed(1) + ') scale(' + V.k.toFixed(3) + ')'); svg.classList.toggle('is-zoomed', V.k > 1.01); svg.classList.toggle('show-names', V.k >= 1.9); }
  function clampView(){ var mx = w*(V.k - 1), my = h*(V.k - 1); V.x = Math.min(0, Math.max(-mx, V.x)); V.y = Math.min(0, Math.max(-my, V.y)); }
  var zt = null;
  function zoomTo(k, px, py){ k = Math.max(1, Math.min(3, k)); px = px == null ? w/2 : px; py = py == null ? h/2 : py; var k0 = V.k, x0 = V.x, y0 = V.y, x1 = px - (px - x0)*k/k0, y1 = py - (py - y0)*k/k0;
    if(zt) zt(); zt = G.tween({ms:320, ease:G.ease.out, step:function(t){ V.k = k0 + (k - k0)*t; V.x = x0 + (x1 - x0)*t; V.y = y0 + (y1 - y0)*t; clampView(); applyView(); }}); }
  api.zoomBy = function(f){ zoomTo(V.k*f); }; api.reset = function(){ zoomTo(1); };
  function pt(e){ var r = svg.getBoundingClientRect(); return {x:((e.clientX - r.left)/r.width*w - V.x)/V.k, y:((e.clientY - r.top)/r.height*h - V.y)/V.k, sx:(e.clientX - r.left)/r.width*w, sy:(e.clientY - r.top)/r.height*h}; }

  /* dragging: the held node is the finger; its neighbours follow on damped springs, later and less with graph distance */
  var BASE = [1, .34, .13, .05], CAP = 80;
  function grab(n){ var q = [n], i, a, b, k; nodes.forEach(function(x){ x.dd = -1; x.f = 0; }); n.dd = 0;
    for(i = 0; i < q.length; i++){ a = q[i]; if(a.dd >= 3) continue; for(k = 0; k < a.adj.length; k++){ b = a.adj[k]; if(b.dd < 0){ b.dd = a.dd + 1; q.push(b); } } }
    nodes.forEach(function(x){ if(x === n){ x.dl = 0; return; } x.f = x.dd > 0 ? BASE[x.dd]*(x.type === 'shark' && n.type === 'co' ? .5 : 1) : 0; x.om = x.dd > 0 ? 15/(1 + .5*(x.dd - 1)) : 12; x.ze = .85; x.dl = 0; }); }
  function follow(){ var dn = dragN, dx = dn.ox, dy = dn.oy, best = null, bd = 1e9, i, s, d, m, g, px, py, mg, k;
    var pull = null;
    if(dn.type === 'shark'){ for(i = 0; i < Lz.sectors.length; i++){ s = Lz.sectors[i]; d = Math.hypot(dn.x - s.x, dn.y - s.y) - s._R; if(d < bd){ bd = d; best = s; } }
      if(best && bd < 70){ g = 1 - Math.max(0, bd)/70; g = g*g*(3 - 2*g); pull = {s:best, g:g}; } else best = null; }
    if(near !== (pull && pull.s)){ if(near) near.g.classList.remove('is-near'); near = pull && pull.s; if(near) near.g.classList.add('is-near'); }
    nodes.forEach(function(n){ if(n === dn) return; px = dx*n.f; py = dy*n.f;
      if(pull && n.type === 'co' && n.d.bucket === pull.s.d.b){ px += (dn.x - n.hx)*.2*pull.g; py += (dn.y - n.hy)*.2*pull.g; }
      mg = Math.hypot(px, py); if(mg > .01){ k = CAP*Math.tanh(mg/CAP)/mg; px *= k; py *= k; }
      n.tx = px; n.ty = py; });
    wake(); }
  svg.addEventListener('pointerdown', function(e){ if(drag || (e.pointerType === 'mouse' && e.button !== 0)) return;
    var g = e.target.closest('[data-id]'), n = g && Lz.byId[g.getAttribute('data-id')], p = pt(e), dn = n && n.type !== 'sector' ? n : null;
    drag = {id:e.pointerId, n:dn, g:g, p0:p, moved:false, vx:V.x, vy:V.y, pan:!n || n.type === 'sector', gx:dn ? dn.x - p.x : 0, gy:dn ? dn.y - p.y : 0, lt:0, lx:0, ly:0};
    if(drag.pan && V.k <= 1.01 && e.pointerType !== 'mouse') { drag.pan = false; if(!g){ drag = null; return; } }      /* an unzoomed touch on the ground scrolls the page */
    try{ svg.setPointerCapture(e.pointerId); }catch(x){} });
  svg.addEventListener('pointermove', function(e){ if(!drag || e.pointerId !== drag.id) return; var p = pt(e);
    if(!drag.moved){ if(Math.hypot(p.sx - drag.p0.sx, p.sy - drag.p0.sy) < 5) return; drag.moved = true; svg.classList.add('is-dragging'); if(G.tip) G.tip.close(); hov = null;
      if(drag.n){ dragN = drag.n; if(introT0 != null){ svg.classList.remove('is-intro'); introT0 = null; } dragN.wx = dragN.wy = 0; if(!G.reduced){ grab(dragN); wake(); } } }
    if(drag.n){ var n = drag.n, nx = Math.max(8, Math.min(w - 8, p.x + drag.gx)), ny = Math.max(8, Math.min(h - 8, p.y + drag.gy)), tn = e.timeStamp, dtm = tn - drag.lt;
      if(drag.lt && dtm > 0 && dtm < 100){ n.wx = .55*n.wx + .45*Math.max(-1500, Math.min(1500, (nx - n.hx - n.ox)/dtm*1000)); n.wy = .55*n.wy + .45*Math.max(-1500, Math.min(1500, (ny - n.hy - n.oy)/dtm*1000)); }
      drag.lt = tn; n.ox = nx - n.hx; n.oy = ny - n.hy;
      if(G.reduced){ setPos(n); paintNode(n); n.ls.forEach(paintLink); } else follow(); }                                 /* the node is the finger: 1 to 1, no easing */
    else if(drag.pan && V.k > 1.01){ V.x = drag.vx + (p.sx - drag.p0.sx); V.y = drag.vy + (p.sy - drag.p0.sy); clampView(); applyView(); } });
  function up(e){ if(!drag || e.pointerId !== drag.id) return; var d = drag; drag = null; svg.classList.remove('is-dragging'); try{ svg.releasePointerCapture(e.pointerId); }catch(x){}
    if(d.n && d.moved){ var dn = d.n, stale = e.timeStamp - d.lt > 90; dragN = null;
      if(near){ near.g.classList.remove('is-near'); near = null; }
      if(G.reduced){ snapHome(); return; }
      nodes.forEach(function(n){ n.tx = n.ty = 0; n.om = 12.5; n.ze = .62; n.dl = 0; });                    /* release: everything springs home, a little under-damped */
      dn.om = 12; dn.ze = .54; if(stale) dn.wx = dn.wy = 0; wake(); return; }
    if(d.moved) return;
    var id = d.g && d.g.getAttribute('data-id'), n = id && Lz.byId[id];
    if(n && n.type !== 'co') select(sel === id ? null : id); else if(!n) select(null); }
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('keydown', function(e){ var g = e.target.closest('[data-id]'), id = g && g.getAttribute('data-id');
    if((e.key === 'Enter' || e.key === ' ') && id){ e.preventDefault(); select(sel === id ? null : id); }
    else if(e.key === 'Escape'){ select(null); }
    else if(/^Arrow/.test(e.key) && g){ var set = [].slice.call(svg.querySelectorAll(g.classList.contains('n-shark') ? '.n-shark' : '.n-sector')), i = set.indexOf(g), step = (e.key === 'ArrowLeft' || e.key === 'ArrowDown') ? 1 : -1;
      e.preventDefault(); set[(i + step + set.length) % set.length].focus(); }
    else if(e.key === '+' || e.key === '='){ api.zoomBy(1.4); } else if(e.key === '-'){ api.zoomBy(1/1.4); } });
  svg.addEventListener('focusin', function(e){ var g = e.target.closest('[data-id]'); if(g && g.matches(':focus-visible')){ hov = g.getAttribute('data-id'); refresh(); } });
  svg.addEventListener('focusout', function(){ if(hov){ hov = null; refresh(); } });
  return api;
}
window.V2Net = {build:build, mount:mount, bk:bk, sn:sn};
})();
