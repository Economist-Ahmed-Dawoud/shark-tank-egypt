/* =====================================================================
   الطلب والعرض · v4 · motion.js
   Unified Shell (Brand Nav + 5-Tab Mobile Dock + Footer + Credits),
   Motion Engine (Reveal, Count, Draw, Tween, Spring, Spotlight, Tooltip).
   ===================================================================== */
(function(){
'use strict';
var doc = document, html = doc.documentElement, W = window;
var G = W.G = W.G || {};

var mqReduce = W.matchMedia('(prefers-reduced-motion: reduce)');
var mqFine = W.matchMedia('(hover: hover) and (pointer: fine)');
G.reduced = mqReduce.matches;
G.fine = mqFine.matches;
function onMq(mq, fn){ if(mq.addEventListener) mq.addEventListener('change', fn); else if(mq.addListener) mq.addListener(fn); }
onMq(mqReduce, function(){ G.reduced = mqReduce.matches; html.classList.toggle('g-reduced', G.reduced); doc.dispatchEvent(new CustomEvent('g:motionchange')); });
onMq(mqFine, function(){ G.fine = mqFine.matches; });
html.classList.add('js');
html.classList.toggle('g-reduced', G.reduced);
G.rtl = (html.getAttribute('dir') || 'rtl').toLowerCase() === 'rtl';

/* ---------- Easing & Math ---------- */
function bez(x1, y1, x2, y2){
  function A(a, b){ return 1 - 3*b + 3*a; } function B(a, b){ return 3*b - 6*a; } function C(a){ return 3*a; }
  function calc(t, a, b){ return ((A(a,b)*t + B(a,b))*t + C(a))*t; }
  function slope(t, a, b){ return 3*A(a,b)*t*t + 2*B(a,b)*t + C(a); }
  return function(x){ if(x <= 0) return 0; if(x >= 1) return 1; var t = x, i, s, cx;
    for(i = 0; i < 8; i++){ s = slope(t, x1, x2); if(Math.abs(s) < 1e-6) break; cx = calc(t, x1, x2) - x; t -= cx / s; }
    return calc(Math.min(1, Math.max(0, t)), y1, y2); };
}
G.ease = {
  out: bez(.22, 1, .36, 1),
  inOut: bez(.77, 0, .175, 1),
  expo: function(t){ return t >= 1 ? 1 : 1 - Math.pow(1 - t, 4); },
  linear: function(t){ return t; }
};
G.clamp = function(x, a, b){ return x < a ? a : x > b ? b : x; };
G.lerp = function(a, b, t){ return a + (b - a)*t; };
G.span = function(x, a, b){ return G.clamp((x - a)/(b - a), 0, 1); };

/* ---------- Formatting Helpers ---------- */
var nf = {};
G.fmt = function(n, digits){
  digits = digits || 0; var k = 'd' + digits;
  if(!nf[k]) nf[k] = new Intl.NumberFormat('en-US', {minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: true});
  return nf[k].format(n);
};
G.pct = function(x){
  if(x == null || !isFinite(x)) return '—';
  return '\u2066' + Math.round(x) + '%\u2069';
};
G.money = function(v){
  if(v == null || !isFinite(v)) return '—';
  var a = Math.abs(v);
  if(a >= 1e9) return '\u2066' + (Math.round(v / 1e8) / 10) + '\u2069 مليار';
  if(a >= 1e6){
    var m = v / 1e6;
    return '\u2066' + (a >= 1e7 ? Math.round(m) : Math.round(m * 10) / 10) + '\u2069 مليون';
  }
  if(a >= 1e3) return '\u2066' + Math.round(v / 1e3) + '\u2069 ألف';
  return '\u2066' + Math.round(v) + '\u2069';
};
G.esc = function(s){
  return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
};
G.qt = function(arr, q){
  var a = arr.filter(function(x){ return x != null && isFinite(x); }).sort(function(x, y){ return x - y; });
  if(!a.length) return null;
  var i = (a.length - 1)*q, lo = Math.floor(i), hi = Math.ceil(i);
  return a[lo] + (a[hi] - a[lo])*(i - lo);
};
G.med = function(arr){ return G.qt(arr, 0.5); };

G.ready = function(fn){
  var done = false; function go(){ if(done) return; done = true; fn(); }
  var f = doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve();
  function start(){ f.then(go, go); setTimeout(go, 1200); }
  if(doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
};

/* ---------- Shared Frame Loop ---------- */
var jobs = [], rafId = 0, dogId = 0;
function now(){ return W.performance && performance.now ? performance.now() : Date.now(); }
function frame(){
  var t = now(); if(rafId){ W.cancelAnimationFrame(rafId); rafId = 0; } clearTimeout(dogId);
  var keep = [], i;
  for(i = 0; i < jobs.length; i++){ if(jobs[i].dead) continue; if(jobs[i].fn(t) !== false) keep.push(jobs[i]); }
  jobs = keep.concat(jobs.slice(i));
  if(jobs.length) arm();
}
function arm(){ if(!rafId) rafId = W.requestAnimationFrame(frame); clearTimeout(dogId); dogId = setTimeout(frame, 120); }
function addJob(fn){ var j = {fn: fn, dead: false}; jobs.push(j); if(!rafId) arm(); return function(){ j.dead = true; }; }
G.loop = addJob;

G.tween = function(o){
  var t0 = null, from = o.from == null ? 0 : o.from, to = o.to == null ? 1 : o.to, ms = o.ms || 600, ease = o.ease || G.ease.out, delay = o.delay || 0;
  if(G.reduced && !o.force){ o.step(to, 1); if(o.done) o.done(); return function(){}; }
  return addJob(function(t){
    if(t0 == null) t0 = t;
    var k = (t - t0 - delay)/ms; if(k < 0) return true;
    if(k >= 1){ o.step(to, 1); if(o.done) o.done(); return false; }
    o.step(from + (to - from)*ease(k), k); return true;
  });
};

G.spring = function(o){
  var x = o.from, v = o.velocity || 0, to = o.to, w = 2*Math.PI/(o.response || .35), last = null, dead = false;
  if(G.reduced){ o.step(to); if(o.done) o.done(); return {cancel: function(){}, retarget: function(){}}; }
  addJob(function(t){
    if(dead) return false; if(last == null) last = t; var dt = Math.min(.034, (t - last)/1000); last = t;
    var a = -w*w*(x - to) - 2*w*v; v += a*dt; x += v*dt;
    if(Math.abs(x - to) < .01 && Math.abs(v) < .01){ o.step(to); if(o.done) o.done(); return false; }
    o.step(x); return true;
  });
  return {cancel: function(){ dead = true; }, retarget: function(n){ to = n; }};
};

/* ---------- Viewport & Reveal Choreography ---------- */
G.onView = function(el, fn, o){
  o = o || {};
  if(!('IntersectionObserver' in W)){ fn(el); return; }
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ io.unobserve(e.target); fn(e.target); } });
  }, {threshold: o.threshold == null ? 0 : o.threshold, rootMargin: o.margin || '0px 0px -8% 0px'});
  io.observe(el);
};

var STAG = [0, 80, 150, 210, 260, 300];
G.stagger = function(i){ return STAG[Math.min(i, STAG.length - 1)]; };

G.reveal = function(root){
  root = root || doc;
  [].forEach.call(root.querySelectorAll('[data-g-stagger]'), function(p){
    [].forEach.call(p.querySelectorAll('[data-g-in],[data-g-bars]'), function(c, i){
      if(!c.style.getPropertyValue('--g-d')) c.style.setProperty('--g-d', G.stagger(i) + 'ms');
    });
  });
  [].forEach.call(root.querySelectorAll('[data-g-bars]'), function(p){
    [].forEach.call(p.querySelectorAll('.g-bar-row'), function(r, i){
      r.style.setProperty('--g-d', Math.min(i * 55, 280) + 'ms');
    });
  });
  [].forEach.call(root.querySelectorAll('[data-g-in],[data-g-bars]'), function(el){
    if(el.classList.contains('is-in')) return;
    if(G.reduced){ el.classList.add('is-in'); return; }
    G.onView(el, function(){
      el.classList.add('is-in');
      el.dispatchEvent(new CustomEvent('g:in', {bubbles: true}));
    }, {threshold: el.hasAttribute('data-g-bars') ? .15 : 0});
  });
};

G.count = function(el, to, o){
  o = o || {}; var digits = o.digits || 0, suf = o.suffix || '', pre = o.prefix || '';
  var fin = pre + G.fmt(to, digits) + suf;
  el.setAttribute('aria-label', fin);
  if(el._gc) el._gc();
  var from = el._gv != null ? el._gv : (o.from || 0);
  if(G.reduced || o.instant){ el._gv = to; el.textContent = fin; return; }
  el._gc = G.tween({from: from, to: to, ms: o.ms || 950, delay: o.delay || 0, ease: G.ease.expo,
    step: function(v, k){ el._gv = v; el.textContent = k >= 1 ? fin : pre + G.fmt(digits ? v : Math.round(v), digits) + suf; }});
};

G.draw = function(target, o){
  o = o || {}; var list = target.length != null && !target.tagName ? [].slice.call(target) : [target];
  list.forEach(function(p, i){
    if(!p || p.classList.contains('is-drawn')) return;
    var delay = (o.delay || 0) + (o.each ? i * o.each : 0);
    if(G.reduced || !p.animate){ p.classList.add('is-drawn'); return; }
    var a = p.animate([{strokeDashoffset: o.reverse ? -1 : 1}, {strokeDashoffset: 0}],
      {duration: o.ms || 1100, delay: delay, easing: 'cubic-bezier(.77,0,.175,1)', fill: 'both'});
    p.classList.add('is-drawn');
    a.onfinish = function(){ try{ a.cancel(); }catch(e){} };
  });
};

/* ---------- Pointer Spotlight on Interactive Cards ---------- */
function bindSpotlights(){
  if(!G.fine) return;
  doc.addEventListener('pointermove', function(e){
    var c = e.target.closest && e.target.closest('.g-card--spot');
    if(!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left).toFixed(1) + 'px');
    c.style.setProperty('--my', (e.clientY - r.top).toFixed(1) + 'px');
  }, {passive: true});
}

/* ---------- Shared Tooltip ---------- */
G.tip = (function(){
  var el, cur = null, timer = 0, warm = 0;
  function node(){
    if(el) return el;
    el = doc.createElement('div'); el.className = 'g-tip'; el.setAttribute('role', 'tooltip'); el.id = 'g-tip';
    doc.body.appendChild(el);
    doc.addEventListener('keydown', function(e){ if(e.key === 'Escape') close(); });
    doc.addEventListener('pointerdown', function(e){ if(cur && !cur.contains(e.target)) close(); }, {passive: true});
    W.addEventListener('scroll', close, {passive: true});
    return el;
  }
  function fill(c){
    var n = node(); n.textContent = ''; if(c == null) return false;
    if(typeof c === 'string') c = {text: c};
    if(c.title){ var b = doc.createElement('b'); b.textContent = c.title; n.appendChild(b); }
    (c.lines || (c.text ? [c.text] : [])).forEach(function(s){ var d = doc.createElement('div'); d.textContent = s; n.appendChild(d); });
    return true;
  }
  function place(t, pt){
    var n = node(), r = t.getBoundingClientRect(), x = pt ? pt.x : r.left + r.width/2, y = pt ? pt.y : r.top;
    var w = n.offsetWidth, h = n.offsetHeight, vw = html.clientWidth;
    var tx = G.clamp(x - w/2, 10, vw - w - 10), ty = y - h - 12;
    if(ty < 10) ty = (pt ? pt.y : r.bottom) + 12;
    n.style.setProperty('--tx', Math.round(tx) + 'px');
    n.style.setProperty('--ty', Math.round(ty) + 'px');
  }
  function open(t, fn, pt){
    clearTimeout(timer); var wait = (Date.now() - warm < 350 || cur) ? 0 : 180;
    timer = setTimeout(function(){
      if(!fill(fn(t))) return;
      var n = node(); n.classList.toggle('is-warm', wait === 0 && !!cur); cur = t; place(t, pt);
      n.classList.add('is-open'); t.setAttribute('aria-describedby', 'g-tip');
    }, wait);
  }
  function close(){ clearTimeout(timer); if(!cur) return; warm = Date.now(); cur.removeAttribute('aria-describedby'); cur = null; if(el) el.classList.remove('is-open', 'is-warm'); }
  function bind(t, fn){
    t.addEventListener('pointerenter', function(e){ if(e.pointerType === 'mouse') open(t, fn); });
    t.addEventListener('pointerleave', function(e){ if(e.pointerType === 'mouse') close(); });
    t.addEventListener('focus', function(){ if(t.matches(':focus-visible')) open(t, fn); });
    t.addEventListener('blur', close);
    t.addEventListener('click', function(){ if(cur === t) close(); else { warm = Date.now(); open(t, fn); } });
  }
  return {bind: bind, open: open, close: close};
})();

G.swap = function(fn){ if(G.reduced || !doc.startViewTransition){ fn(); return null; } return doc.startViewTransition(fn); };

/* ---------- Unified 6-Page Architecture ---------- */
G.ROUTES = [
  {href: 'index.html', t: 'الرئيسية', short: 'الرئيسية', i: '<path d="M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z"/>'},
  {href: 'deals.html', t: 'الأرقام والعروض', short: 'العروض', i: '<path d="M4 20V11M10 20V5M16 20v-8M21 20v-5"/>'},
  {href: 'playbook.html', t: 'دليل النجاة', short: 'النجاة', i: '<path d="M12 3l7 4v5c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V7l7-4z"/><path d="M9.5 12.2l1.8 1.8 3.6-3.8"/>'},
  {href: 'sharks.html', t: 'الشاركس', short: 'الشاركس', i: '<circle cx="9" cy="8" r="3"/><path d="M3.5 19.5c0-3 2.5-5.5 5.5-5.5s5.5 2.5 5.5 5.5"/><circle cx="16.5" cy="9" r="2.3"/><path d="M15.5 14c2.8.3 5 2.5 5 5.5"/>'},
  {href: 'tape.html', t: 'المفاوضة لايف', short: 'لايف', i: '<path d="M3 12h3.5l2.5-6 4 12 2.5-6H21"/>'},
  {href: 'learn.html', t: 'دليل المبتدئ', short: 'تعلّم', i: '<path d="M3 6.5A2.5 2.5 0 0 1 5.5 4H11a2 2 0 0 1 2 2v13.5a1.5 1.5 0 0 0-1.5-1.5H5.5A2.5 2.5 0 0 1 3 15.5z"/><path d="M21 6.5A2.5 2.5 0 0 0 18.5 4H13a2 2 0 0 0-2 2v13.5a1.5 1.5 0 0 1 1.5-1.5h6A2.5 2.5 0 0 0 21 15.5z"/>'}
];

/* ---------- Unified Header, Mobile Dock, Footer & Credits ---------- */
function readFallback(){
  var el = doc.querySelector('.g-read'); if(!el) return;
  if(W.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()')) return;
  var t = false;
  function up(){ t = false; var m = html.scrollHeight - W.innerHeight; el.style.setProperty('--g-read', m > 0 ? (W.scrollY/m).toFixed(4) : 0); }
  W.addEventListener('scroll', function(){ if(!t){ t = true; W.requestAnimationFrame(up); } }, {passive: true});
  up();
}

function mountShell(){
  if(!html.classList.contains('g')) return;
  var path = location.pathname.split('/').pop() || 'index.html';
  if(path === '' || path === '/') path = 'index.html';

  /* Reading progress bar */
  if(!doc.querySelector('.g-read')){
    var rd = doc.createElement('div'); rd.className = 'g-read'; rd.setAttribute('aria-hidden', 'true');
    doc.body.prepend(rd);
  }

  /* Unified Sticky Brand Nav */
  var nav = doc.querySelector('.g-nav');
  if(nav){
    nav.innerHTML =
      '<div class="g-wrap"><div class="g-nav__in">' +
        '<a class="g-brand" href="index.html" aria-label="الطلب والعرض · الرئيسية">' +
          '<svg class="g-brand__fin" viewBox="0 0 48 48" aria-hidden="true">' +
            '<path class="fin-body" d="M7 35 C16 33 27 23 30 6 C31 20 38 30 44 35 Z"/>' +
            '<path class="fin-wave" d="M4 40 q5 -4 10 0 t10 0 t10 0 t10 0"/>' +
          '</svg>' +
          '<span class="g-brand__text"><span class="g-brand__word">الطلب والعرض</span><span class="g-brand__sub">مرجع شارك تانك مصر بالأرقام</span></span>' +
        '</a>' +
        '<nav class="g-nav__links" aria-label="أقسام الموقع">' +
          G.ROUTES.map(function(r){
            return '<a href="' + r.href + '"' + (path === r.href ? ' aria-current="page"' : '') + '>' + r.t + '</a>';
          }).join('') +
        '</nav>' +
      '</div></div>';

    var onSc = function(){ nav.classList.toggle('is-scrolled', W.scrollY > 14); };
    W.addEventListener('scroll', onSc, {passive: true});
    onSc();
  }

  /* Mobile Floating 5-Tab Dock (Every single page directly reachable!) */
  if(!doc.querySelector('.g-dock')){
    var dock = doc.createElement('nav');
    dock.className = 'g-dock';
    dock.setAttribute('aria-label', 'التنقل السريع');
    dock.innerHTML = G.ROUTES.map(function(r){
      return '<a href="' + r.href + '"' + (path === r.href ? ' aria-current="page"' : '') + '>' +
        '<svg viewBox="0 0 24 24" aria-hidden="true">' + r.i + '</svg><span>' + r.short + '</span></a>';
    }).join('');
    doc.body.appendChild(dock);
  }

  /* Unified Footer + Credits Modal */
  var foot = doc.querySelector('.g-footer');
  if(foot && !foot.hasAttribute('data-custom')){
    foot.innerHTML =
      '<div class="g-wrap">' +
        '<div class="g-footer__top">' +
          '<a class="g-brand" href="index.html">' +
            '<svg class="g-brand__fin" viewBox="0 0 48 48" aria-hidden="true">' +
              '<path class="fin-body" d="M7 35 C16 33 27 23 30 6 C31 20 38 30 44 35 Z"/>' +
              '<path class="fin-wave" d="M4 40 q5 -4 10 0 t10 0 t10 0 t10 0"/>' +
            '</svg>' +
            '<span class="g-brand__word">الطلب والعرض</span>' +
          '</a>' +
          '<nav class="g-footer__nav" aria-label="روابط الموقع">' +
            G.ROUTES.map(function(r){ return '<a href="' + r.href + '">' + r.t + '</a>'; }).join('') +
          '</nav>' +
        '</div>' +
        '<p class="g-footer__legal">تحليل مستقل لبيانات عروض برنامج شارك تانك مصر كما ظهرت في الحلقات المذاعة. غير تابع للبرنامج أو منتجيه، ولا يُعد نصيحة استثمارية.</p>' +
        '<p class="g-footer__credits"><button type="button" class="g-credit-btn" id="gCreditBtn">مصادر الصور والشعارات والبيانات</button></p>' +
      '</div>';

    var dlg = doc.getElementById('gCreditDlg');
    if(!dlg){
      dlg = doc.createElement('dialog');
      dlg.id = 'gCreditDlg';
      dlg.className = 'g-dlg';
      dlg.innerHTML = '<div class="g-dlg__in"><h2 class="g-dlg__t">مصادر الصور والشعارات</h2><div id="gCreditBody">جاري التحميل...</div><form method="dialog" style="margin-block-start:20px"><button class="g-btn g-btn--primary">إغلاق</button></form></div>';
      doc.body.appendChild(dlg);
    }
    var cbtn = doc.getElementById('gCreditBtn');
    if(cbtn){
      cbtn.addEventListener('click', function(){
        fetch('assets/img/credits.json').then(function(r){ return r.json(); }).then(function(j){
          var h = '<h3>صور الشاركس</h3><ul>';
          Object.keys(j.sharks || {}).forEach(function(k){
            var s = j.sharks[k];
            h += '<li>' + G.esc(s.name) + ': <a href="' + G.esc(s.page) + '" target="_blank" rel="noopener">المصدر</a> · ' + G.esc(s.author) + '</li>';
          });
          h += '</ul><h3>شعارات الشركات</h3><ul>';
          Object.keys(j.logos || {}).forEach(function(k){
            var s = j.logos[k];
            h += '<li>' + G.esc(s.name) + ': <a href="' + G.esc(s.site) + '" target="_blank" rel="noopener">الموقع الرسمي</a></li>';
          });
          h += '</ul><p style="margin-top:12px;color:var(--g-ink-3)">الشعارات ملك أصحابها ومعروضة فقط لتعريف الشركات التي ظهرت في الحلقات.</p>';
          doc.getElementById('gCreditBody').innerHTML = h;
          if(dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
        }).catch(function(){
          doc.getElementById('gCreditBody').textContent = 'كل البيانات محسوبة مباشرة من ملفات الحلقات المرفقة.';
          if(dlg.showModal) dlg.showModal();
        });
      });
    }
  }
}

/* Shared Arabic dictionaries so every page speaks ONE crystal-clear language */
G.AR = {
  bucket: {
    'Food & beverage': 'أكل ومشروبات',
    'Fashion & beauty': 'أزياء وتجميل',
    'Software & platforms': 'برمجيات ومنصات',
    'Manufacturing & industrial': 'صناعة وتصنيع',
    'Education': 'تعليم',
    'Home & furniture': 'بيت وأثاث',
    'Health': 'صحة',
    'Logistics & mobility': 'لوجستيات ونقل',
    'Fintech': 'تقنية مالية',
    'Agriculture': 'زراعة',
    'Other': 'مجالات أخرى'
  },
  stage: {
    'idea': 'فكرة على الورق',
    'pre-revenue': 'قبل أول بيعة',
    'early revenue': 'بدأت تبيع',
    'growth': 'شركة بتكبر',
    'mature': 'شركة مستقرة'
  },
  shark: {
    'Ahmed El Sewedy': 'أحمد السويدي',
    'Ayman Abbas': 'أيمن عباس',
    'Mohamed Farouk': 'محمد فاروق',
    'Abdallah Sallam': 'عبد الله سلام',
    'Ahmed Tarek': 'أحمد طارق',
    'Dina Ghabbour': 'دينا غبور',
    'Hala El-Kasem': 'هالة القاسم',
    'Hala El Kassem': 'هالة القاسم',
    'Hala Al Qasem': 'هالة القاسم',
    'Yasseen Mansour': 'ياسين منصور',
    'Mohamed Mansour': 'محمد منصور',
    'Hilda Louca': 'هيلدا لوقا',
    'Bishoy Azmy': 'بيشوي عزمي',
    'Hend Sabry': 'هند صبري',
    'Robert Herjavec': 'روبرت هيرجافيك'
  },
  sharkSlug: {
    'Ahmed El Sewedy': 'ahmed-el-sewedy',
    'Ayman Abbas': 'ayman-abbas',
    'Mohamed Farouk': 'mohamed-farouk',
    'Abdallah Sallam': 'abdallah-sallam',
    'Ahmed Tarek': 'ahmed-tarek',
    'Dina Ghabbour': 'dina-ghabbour',
    'Hala El-Kasem': 'hala-el-kasem',
    'Hala El Kassem': 'hala-el-kasem',
    'Hala Al Qasem': 'hala-el-kasem',
    'Yasseen Mansour': 'yasseen-mansour',
    'Mohamed Mansour': 'mohamed-mansour',
    'Bishoy Azmy': 'bishoy-azmy',
    'Hend Sabry': 'hend-sabry',
    'Robert Herjavec': 'robert-herjavec'
  }
};

G.loaded = true;
function boot(){
  mountShell();
  readFallback();
  bindSpotlights();
  if(!html.hasAttribute('data-g-manual')) G.reveal(doc);
}
if(doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();
})();
