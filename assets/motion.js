/* =====================================================================
   الطلب والعرض · v2 · motion.js
   The motion library that goes with system.css. Vanilla, native APIs only:
   IntersectionObserver, Web Animations, CSS scroll-driven animations with a
   fallback, View Transitions. One scroll listener and one frame loop for the
   whole page. Everything is exposed on window.G.

   G.reduced            true while the reader asks for reduced motion (live)
   G.fine               true on a hovering, fine pointer
   G.ease               {out, inOut, expo, dwell} easing functions
   G.fmt(n, digits)     a number in Western digits
   G.ready(fn)          run after fonts are ready (measure text only then)
   G.reveal(root)       [data-g-in], [data-g-bars], [data-g-stagger]: one entrance, once
   G.count(el, to, o)   count a figure to its value (retargets from where it is)
   G.draw(path, o)      draw a path on (pathLength="1" and class g-draw)
   G.lines(el)          split a headline by line, never by letter
   G.pin(act, fn, o)    pinned scene: fn(progress 0..1) on a smoothed playhead
   G.onView(el, fn, o)  run fn once when el is in view
   G.tween(o)           a small frame tween, returns a cancel function
   G.spring(o)          a critically damped spring for released, dragged things
   G.tip                the shared tooltip: G.tip.bind(el, textFn)
   G.swap(fn)           same-document view transition when the browser has it
   ===================================================================== */
(function(){
'use strict';
var doc = document, html = doc.documentElement, W = window;
var G = W.G = W.G || {};

/* ---------- environment ---------- */
var mqReduce = W.matchMedia('(prefers-reduced-motion: reduce)');
var mqFine = W.matchMedia('(hover: hover) and (pointer: fine)');
G.reduced = mqReduce.matches; G.fine = mqFine.matches;
function onMq(mq, fn){ if(mq.addEventListener) mq.addEventListener('change', fn); else if(mq.addListener) mq.addListener(fn); }
onMq(mqReduce, function(){ G.reduced = mqReduce.matches; html.classList.toggle('g-reduced', G.reduced); doc.dispatchEvent(new CustomEvent('g:motionchange')); });
onMq(mqFine, function(){ G.fine = mqFine.matches; });
html.classList.add('js'); html.classList.toggle('g-reduced', G.reduced);
G.rtl = (html.getAttribute('dir') || '').toLowerCase() === 'rtl';

/* ---------- easing ---------- */
function bez(x1, y1, x2, y2){          /* cubic-bezier as a function, so JS motion uses the same curves as the CSS tokens */
  function A(a, b){ return 1 - 3*b + 3*a; } function B(a, b){ return 3*b - 6*a; } function C(a){ return 3*a; }
  function calc(t, a, b){ return ((A(a,b)*t + B(a,b))*t + C(a))*t; }
  function slope(t, a, b){ return 3*A(a,b)*t*t + 2*B(a,b)*t + C(a); }
  return function(x){ if(x <= 0) return 0; if(x >= 1) return 1; var t = x, i, s, cx;
    for(i = 0; i < 8; i++){ s = slope(t, x1, x2); if(Math.abs(s) < 1e-6) break; cx = calc(t, x1, x2) - x; t -= cx / s; }
    return calc(Math.min(1, Math.max(0, t)), y1, y2); };
}
G.ease = {
  out: bez(.23, 1, .32, 1),
  inOut: bez(.77, 0, .175, 1),
  expo: function(t){ return t >= 1 ? 1 : 1 - Math.pow(1 - t, 4); },
  linear: function(t){ return t; },
  /* fast at the edges, settles in the middle of an act, where the copy peaks */
  dwell: function(x, L){ L = L == null ? .3 : L; return (1 - L)*x + L*(4*Math.pow(x - .5, 3) + .5); }
};
G.clamp = function(x, a, b){ return x < a ? a : x > b ? b : x; };
G.lerp = function(a, b, t){ return a + (b - a)*t; };
/* progress of x inside [a,b], clamped: the building block of a scrubbed scene */
G.span = function(x, a, b){ return G.clamp((x - a)/(b - a), 0, 1); };

/* ---------- numbers: Western digits everywhere ---------- */
var nf = {};
G.fmt = function(n, digits){ digits = digits || 0; var k = 'd' + digits;
  if(!nf[k]) nf[k] = new Intl.NumberFormat('en-US', {minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: true});
  return nf[k].format(n); };

G.ready = function(fn){ var done = false; function go(){ if(done) return; done = true; fn(); }
  var f = doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve();
  function start(){ f.then(go, go); setTimeout(go, 1500); }         /* a slow font never holds the page hostage */
  if(doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start(); };

/* ---------- one frame loop ---------- */
/* Frames normally come from requestAnimationFrame. When frames stall (a background tab, a print or capture run),
   a slow timer keeps the clock moving, so a count or a draw always reaches its final value. */
var jobs = [], rafId = 0, dogId = 0, lastT = 0;
function now(){ return W.performance && performance.now ? performance.now() : Date.now(); }
function frame(){ var t = now(); if(rafId){ W.cancelAnimationFrame(rafId); rafId = 0; } clearTimeout(dogId); lastT = t; var keep = [], i;
  for(i = 0; i < jobs.length; i++){ if(jobs[i].dead) continue; if(jobs[i].fn(t) !== false) keep.push(jobs[i]); }
  jobs = keep.concat(jobs.slice(i)); if(jobs.length) arm(); }
function arm(){ if(!rafId) rafId = W.requestAnimationFrame(frame); clearTimeout(dogId); dogId = setTimeout(frame, 120); }
function addJob(fn){ var j = {fn: fn, dead: false}; jobs.push(j); if(!rafId) arm(); return function(){ j.dead = true; }; }
G.loop = addJob;

/* G.tween({from, to, ms, ease, delay, step, done}) -> cancel() */
G.tween = function(o){ var t0 = null, from = o.from == null ? 0 : o.from, to = o.to == null ? 1 : o.to, ms = o.ms || 600, ease = o.ease || G.ease.out, delay = o.delay || 0;
  if(G.reduced && !o.force){ o.step(to, 1); if(o.done) o.done(); return function(){}; }
  return addJob(function(t){ if(t0 == null) t0 = t; var k = (t - t0 - delay)/ms; if(k < 0) return true; if(k >= 1){ o.step(to, 1); if(o.done) o.done(); return false; }
    o.step(from + (to - from)*ease(k), k); return true; }); };

/* a critically damped spring. G.spring({from, to, velocity, response, step, done}) -> {cancel, retarget(to)} */
G.spring = function(o){ var x = o.from, v = o.velocity || 0, to = o.to, w = 2*Math.PI/((o.response || .35)), last = null, dead = false;
  if(G.reduced){ o.step(to); if(o.done) o.done(); return {cancel: function(){}, retarget: function(){}}; }
  addJob(function(t){ if(dead) return false; if(last == null) last = t; var dt = Math.min(.034, (t - last)/1000); last = t;
    var a = -w*w*(x - to) - 2*w*v; v += a*dt; x += v*dt;
    if(Math.abs(x - to) < .01 && Math.abs(v) < .01){ o.step(to); if(o.done) o.done(); return false; }
    o.step(x); return true; });
  return {cancel: function(){ dead = true; }, retarget: function(n){ to = n; }}; };

/* ---------- in view, once ---------- */
G.onView = function(el, fn, o){ o = o || {};
  if(!('IntersectionObserver' in W)){ fn(el); return; }
  var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ io.unobserve(e.target); fn(e.target); } }); },
    {threshold: o.threshold == null ? 0 : o.threshold, rootMargin: o.margin || '0px 0px -12% 0px'});
  io.observe(el); };

/* ---------- reveal choreography ----------
   [data-g-in]           one block, one entrance: opacity plus a small rise
   [data-g-in="fade"]    opacity only (axes, captions)
   [data-g-bars]         bars grow from the inline start, values follow
   [data-g-stagger]      on a parent: its [data-g-in] children get shrinking gaps (0, 110, 190, 250, ...)
   A block that has entered fires "g:in" on itself, so its chart can start on the same beat. */
var STAG = [0, 110, 190, 250, 300, 340];
G.stagger = function(i){ return STAG[Math.min(i, STAG.length - 1)]; };
G.reveal = function(root){ root = root || doc;
  [].forEach.call(root.querySelectorAll('[data-g-stagger]'), function(p){
    [].forEach.call(p.querySelectorAll('[data-g-in],[data-g-bars]'), function(c, i){ if(!c.style.getPropertyValue('--g-d')) c.style.setProperty('--g-d', G.stagger(i) + 'ms'); }); });
  [].forEach.call(root.querySelectorAll('[data-g-bars]'), function(p){
    [].forEach.call(p.querySelectorAll('.g-bars__row'), function(r, i){ r.style.setProperty('--g-d', (Math.min(i, 6) === i ? [0, 60, 110, 150, 185, 215, 240][i] : 240) + 'ms'); }); });
  [].forEach.call(root.querySelectorAll('[data-g-in],[data-g-bars]'), function(el){
    if(el.classList.contains('is-in')) return;
    G.onView(el, function(){ el.classList.add('is-in'); el.dispatchEvent(new CustomEvent('g:in', {bubbles: true})); }, {threshold: el.hasAttribute('data-g-bars') ? .25 : 0}); }); };

/* ---------- counting figures ----------
   G.count(el, to, {ms, digits, suffix, from}). The element gets its width reserved in ch, the final value as its
   accessible name, and a retargetable tween: a changed filter counts from the value on screen, never from zero. */
G.count = function(el, to, o){ o = o || {}; var digits = o.digits || 0, suf = o.suffix || '', pre = o.prefix || '';
  var fin = pre + G.fmt(to, digits) + suf;
  el.classList.add('g-count'); el.style.setProperty('--ch', String(fin.length)); el.setAttribute('aria-label', fin);
  if(el._gc) el._gc();
  var from = el._gv != null ? el._gv : (o.from || 0);
  if(G.reduced || o.instant){ el._gv = to; el.textContent = fin; return; }
  el._gc = G.tween({from: from, to: to, ms: o.ms || 1400, delay: o.delay || 0, ease: G.ease.expo,
    step: function(v, k){ el._gv = v; el.textContent = k >= 1 ? fin : pre + G.fmt(digits ? v : Math.round(v), digits) + suf; }}); };

/* ---------- draw-on ----------
   G.draw(pathOrList, {ms, delay, ease, reverse}). Paths carry pathLength="1" and class g-draw. */
G.draw = function(target, o){ o = o || {}; var list = target.length != null && !target.tagName ? [].slice.call(target) : [target];
  list.forEach(function(p, i){ if(!p || p.classList.contains('is-drawn')) return;
    var delay = (o.delay || 0) + (o.each ? G.stagger(i)*(o.each/110) : 0);
    if(G.reduced || !p.animate){ p.classList.add('is-drawn'); return; }
    var from = o.reverse ? -1 : 1;
    var a = p.animate([{strokeDashoffset: from}, {strokeDashoffset: 0}], {duration: o.ms || 1200, delay: delay, easing: o.easing || 'cubic-bezier(.77,0,.175,1)', fill: 'both'});
    p.classList.add('is-drawn');
    a.onfinish = function(){ try{ a.cancel(); }catch(e){} }; }); };

/* ---------- headline by line ----------
   Words are wrapped, measured, then regrouped into line masks. Arabic is never split inside a word, and the spaces
   between words stay real text, so copying and screen readers get the sentence. */
G.lines = function(el){ if(!el || el._gl) return; el._gl = 1;
  var label = el.textContent.replace(/\s+/g, ' ').trim();
  function build(){
    var words = [], walker = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n, nodes = [];
    while((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function(t){ var parts = t.nodeValue.split(/(\s+)/), f = doc.createDocumentFragment();
      parts.forEach(function(s){ if(!s) return; if(/^\s+$/.test(s)){ f.appendChild(doc.createTextNode(' ')); return; }
        var w = doc.createElement('span'); w.style.display = 'inline-block'; w.textContent = s; f.appendChild(w); words.push(w); });
      t.parentNode.replaceChild(f, t); });
    var rows = [], top = null;
    words.forEach(function(w){ var y = w.offsetTop; if(top == null || Math.abs(y - top) > 4){ rows.push([]); top = y; } rows[rows.length - 1].push(w.textContent); });
    el.textContent = '';
    rows.forEach(function(r, i){ var m = doc.createElement('span'), s = doc.createElement('span'); m.className = 'g-line'; s.textContent = r.join(' '); s.style.setProperty('--g-i', i);
      m.appendChild(s); el.appendChild(m); if(i < rows.length - 1) el.appendChild(doc.createTextNode(' ')); });
    el.setAttribute('aria-label', label); el.classList.add('g-lines');
    W.requestAnimationFrame(function(){ W.requestAnimationFrame(function(){ el.classList.add('is-in'); }); });
  }
  if(G.reduced){ el.classList.add('g-lines', 'is-in'); return; }
  build();
  /* a resize changes the breaks: fall back to plain text, already shown */
  var w0 = W.innerWidth; W.addEventListener('resize', function(){ if(W.innerWidth === w0 || !el.classList.contains('g-lines')) return; w0 = W.innerWidth; el.textContent = label; el.removeAttribute('aria-label'); el.classList.add('is-in'); }, {passive: true}); };

/* ---------- pinned scene ----------
   <section class="g-pin" style="--g-span:2.2"><div class="g-pin__stage">...</div></section>
   G.pin(act, fn, {smooth, min:{w,h}, fit}) calls fn(p, act) with p from 0 to 1 while the act crosses the viewport.
   The scroll position only sets a target; the playhead walks toward it, so a trackpad flick never stutters.
   When the screen is small, or the reader asked for reduced motion, the act is not pinned at all: the class
   is-pinned is absent, the stage is ordinary flow, and fn is not called (the page shows its still version).
   fit(): optional; return false when the pinned layout was measured and does not fit, then call refresh(). */
var acts = [], scrollBound = false, tick = false;
function measure(){ var vh = W.innerHeight; acts.forEach(function(a){ if(!a.on || !a.live) return; var r = a.el.getBoundingClientRect(), stage = a.stage ? a.stage.offsetHeight : vh;
  var d = r.height - stage; a.target = d > 0 ? G.clamp(-r.top/d, 0, 1) : 0; }); }
function walk(){ var moving = false; acts.forEach(function(a){ if(!a.on) return; var d = a.target - a.p;
  if(Math.abs(d) < .0004){ if(a.p !== a.target){ a.p = a.target; a.fn(a.p, a.el); } return; }
  a.p += d*(a.smooth); moving = true; a.fn(a.p, a.el); }); return moving; }
function onScroll(){ if(tick) return; tick = true; addJob(function(){ measure(); var m = walk(); if(!m) tick = false; return m; }); }
G.pin = function(el, fn, o){ o = o || {}; var a = {el: el, stage: el.querySelector('.g-pin__stage'), fn: fn, p: 0, target: 0, on: false, live: true, smooth: o.smooth || .2, min: o.min || {w: 900, h: 600}};
  function ok(){ return !G.reduced && W.innerWidth >= a.min.w && W.innerHeight >= a.min.h && !(o.fit && o.fit() === false); }
  function set(){ var want = ok(); if(want === a.on) return; a.on = want; el.classList.toggle('is-pinned', want); if(o.onMode) o.onMode(want); if(want){ measure(); a.p = a.target; fn(a.p, el); } }
  acts.push(a);
  if('IntersectionObserver' in W) new IntersectionObserver(function(es){ a.live = es[0].isIntersecting; if(a.live) onScroll(); }, {rootMargin: '20% 0px 20% 0px'}).observe(el);
  if(!scrollBound){ scrollBound = true; W.addEventListener('scroll', onScroll, {passive: true}); W.addEventListener('resize', function(){ acts.forEach(function(x){ x._set(); }); onScroll(); }, {passive: true});
    doc.addEventListener('g:motionchange', function(){ acts.forEach(function(x){ x._set(); }); }); }
  a._set = set; set(); if(o.onMode && !a.on) o.onMode(false);
  return {get pinned(){ return a.on; }, refresh: function(){ set(); onScroll(); }}; };

/* reading-progress hairline: native scroll() timeline when the browser has it, this otherwise */
function readFallback(){ var el = doc.querySelector('.g-read'); if(!el) return;
  if(W.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()')) return;
  var t = false; function up(){ t = false; var m = html.scrollHeight - W.innerHeight; el.style.setProperty('--g-read', m > 0 ? (W.scrollY/m).toFixed(4) : 0); }
  W.addEventListener('scroll', function(){ if(!t){ t = true; W.requestAnimationFrame(up); } }, {passive: true}); up(); }

/* ---------- tooltip ----------
   One element for the page. Opens on hover, on keyboard focus and on tap; Escape or a tap elsewhere closes it.
   Content goes in with textContent only. The first tooltip waits 250ms; while one is open the next is instant. */
G.tip = (function(){ var el, cur = null, timer = 0, warm = 0;
  function node(){ if(el) return el; el = doc.createElement('div'); el.className = 'g-tip'; el.setAttribute('role', 'tooltip'); el.id = 'g-tip'; doc.body.appendChild(el);
    doc.addEventListener('keydown', function(e){ if(e.key === 'Escape') close(); });
    doc.addEventListener('pointerdown', function(e){ if(cur && !cur.contains(e.target)) close(); }, {passive: true});
    W.addEventListener('scroll', close, {passive: true}); return el; }
  function fill(c){ var n = node(); n.textContent = ''; if(c == null) return false; if(typeof c === 'string') c = {text: c};
    if(c.title){ var b = doc.createElement('b'); b.textContent = c.title; n.appendChild(b); }
    (c.lines || (c.text ? [c.text] : [])).forEach(function(s){ var d = doc.createElement('div'); d.textContent = s; n.appendChild(d); }); return true; }
  function place(t, pt){ var n = node(), r = t.getBoundingClientRect(), x = pt ? pt.x : r.left + r.width/2, y = pt ? pt.y : r.top, w = n.offsetWidth, h = n.offsetHeight, vw = html.clientWidth;
    var tx = G.clamp(x - w/2, 8, vw - w - 8), ty = y - h - 10; if(ty < 8) ty = (pt ? pt.y : r.bottom) + 12;
    n.style.setProperty('--tx', Math.round(tx) + 'px'); n.style.setProperty('--ty', Math.round(ty) + 'px'); n.style.setProperty('--ox', Math.round(x - tx) + 'px'); }
  function open(t, fn, pt){ clearTimeout(timer); var wait = (Date.now() - warm < 400 || cur) ? 0 : 250;
    timer = setTimeout(function(){ if(!fill(fn(t))) return; var n = node(); n.classList.toggle('is-warm', wait === 0 && !!cur); cur = t; place(t, pt); n.classList.add('is-open'); t.setAttribute('aria-describedby', 'g-tip'); }, wait); }
  function close(){ clearTimeout(timer); if(!cur) return; warm = Date.now(); cur.removeAttribute('aria-describedby'); cur = null; if(el) el.classList.remove('is-open', 'is-warm'); }
  function bind(t, fn){
    t.addEventListener('pointerenter', function(e){ if(e.pointerType === 'mouse') open(t, fn); });
    t.addEventListener('pointerleave', function(e){ if(e.pointerType === 'mouse') close(); });
    t.addEventListener('focus', function(){ if(t.matches(':focus-visible')) open(t, fn); });
    t.addEventListener('blur', close);
    t.addEventListener('click', function(){ if(cur === t) close(); else { warm = Date.now(); open(t, fn); } }); }
  return {bind: bind, open: open, close: close}; })();

/* ---------- same-document view transition ---------- */
G.swap = function(fn){ if(G.reduced || !doc.startViewTransition){ fn(); return null; } return doc.startViewTransition(fn); };

/* the head snippet hides reveal blocks before first paint; if this file never ran, the snippet's timer shows them again */
G.loaded = true;
/* ---------- phone app shell: a bottom tab bar and a "more" sheet, the same on every page ---------- */
G.ROUTES = [
  {href: 'index.html', t: 'الرئيسية', tab: 1, i: '<path d="M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z"/>'},
  {href: 'offer.html', t: 'هيعرضوا كام؟', tab: 1, d: 'الشارك بيقيّم شركتك بكام', i: '<path d="M4 6h16M4 12h11M4 18h6"/>'},
  {href: 'stats.html', t: 'بالأرقام', tab: 1, d: 'البرنامج كله في 7 أسئلة', i: '<path d="M5 20v-8M12 20V5M19 20v-5"/>'},
  {href: 'network.html', t: 'مين مع مين', tab: 1, d: 'كل شارك عرض على مين', i: '<circle cx="6" cy="7" r="2.2"/><circle cx="18" cy="6" r="2.2"/><circle cx="12" cy="18" r="2.2"/><path d="M8 8l3 8M16.4 7.6 13 16M8.2 7h7.6"/>'},
  {href: 'who.html', t: 'مين بيدخل؟', d: 'حجم الشركات، بيطلبوا كام، وعايزين إيه', i: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.2c3 .2 5.5 2.6 5.5 5.8"/>'},
  {href: 'lab.html', t: 'صح ولا غلط؟', d: 'أفكار بنسمعها، جرّبناها على البيانات', i: '<path d="M9.5 3.5h5M10.5 3.5v6l-5 8.6A2 2 0 0 0 7.2 21h9.6a2 2 0 0 0 1.7-2.9l-5-8.6v-6"/><path d="M7.5 15h9"/>'},
  {href: 'mistakes.html', t: 'ليه انسحبوا؟', d: 'إيه اللي بيخلّي الشارك يقول «أنا خارج»', i: '<path d="M4 12.5 8.5 17 20 6"/>'},
  {href: 'ideas/01_deal_tape.html', t: 'المفاوضة لايف', d: 'كل مفاوضة، من الطلب لحد الصفقة', i: '<path d="M3 12h18M7 8v8M12 5.5v13M17 9v6"/>'},
  {href: 'ideas/04_offer_decoder.html', t: 'مش بس فلوس', d: 'رويالتي، قرض، ودفعات جوه العرض', i: '<path d="M7 3.5h7l4.5 4.5v12.5H7z"/><path d="M14 3.5V8h4.5M10 13h5M10 16.5h5"/>'}
];
function appShell(){ if(doc.querySelector('.g-tabs') || !html.classList.contains('g')) return;
  var me = doc.querySelector('script[src$="assets/motion.js"]'), base = me ? me.getAttribute('src').replace(/assets\/motion\.js$/, '') : '';
  var here = location.pathname.split('/').slice(-2).join('/'); if(!here || here.slice(-1) === '/') here += 'index.html';
  function cur(r){ return here === r.href || here.split('/').pop() === r.href; }
  function svg(i){ return '<svg viewBox="0 0 24 24" aria-hidden="true">' + i + '</svg>'; }
  var tabs = doc.createElement('nav'); tabs.className = 'g-tabs'; tabs.setAttribute('aria-label', 'الصفحات');
  var more = G.ROUTES.filter(function(r){ return !r.tab; }), inMore = more.some(cur);
  tabs.innerHTML = G.ROUTES.filter(function(r){ return r.tab; }).map(function(r){
    return '<a href="' + base + r.href + '"' + (cur(r) ? ' aria-current="page"' : '') + '>' + svg(r.i) + '<span>' + r.t + '</span></a>'; }).join('') +
    '<button type="button" aria-expanded="false" aria-controls="g-sheet"' + (inMore ? ' aria-current="page"' : '') + '>' + svg('<circle cx="5.5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18.5" cy="12" r="1.3"/>') + '<span>المزيد</span></button>';
  var sheet = doc.createElement('div'); sheet.className = 'g-sheet'; sheet.id = 'g-sheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', 'صفحات تانية');
  sheet.innerHTML = more.map(function(r){ return '<a href="' + base + r.href + '"' + (cur(r) ? ' aria-current="page"' : '') + '><span>' + svg(r.i) + '</span><span><b>' + r.t + '</b><small>' + r.d + '</small></span></a>'; }).join('');
  var scrim = doc.createElement('div'); scrim.className = 'g-scrim';
  doc.body.appendChild(scrim); doc.body.appendChild(sheet); doc.body.appendChild(tabs);
  var btn = tabs.querySelector('button');
  function set(open){ html.classList.toggle('g-sheet-open', open); btn.setAttribute('aria-expanded', String(open)); if(open){ var a = sheet.querySelector('a'); if(a) a.focus({preventScroll: true}); } }
  btn.addEventListener('click', function(){ set(!html.classList.contains('g-sheet-open')); });
  scrim.addEventListener('click', function(){ set(false); });
  doc.addEventListener('keydown', function(e){ if(e.key === 'Escape') set(false); }); }
function boot(){ readFallback(); appShell(); if(!html.hasAttribute('data-g-manual')) G.reveal(doc); }
if(doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();
})();
