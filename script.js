/* =========================================================
   Vidushan Sivabalan — portfolio, prototype 2
   Plain JS · no dependencies
   ========================================================= */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  /* ---------- toast ---------- */
  const toastEl = $('#toast');
  let toastT;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  /* ---------- images (Base64 from images.js) + favicon ---------- */
  const IM = window.IMAGES || {};
  $$('img[data-img]').forEach(img => { if (IM[img.dataset.img]) img.src = IM[img.dataset.img]; });
  (() => {
    const svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'><rect width='48' height='48' rx='10' fill='%2305070d'/><path d='M24 6l15 8.7v17.6L24 41 9 32.3V14.7z' fill='none' stroke='%23ffc20e' stroke-width='2.5' stroke-linejoin='round'/><path d='M16 19l5 11 3-7 3 7 5-11' fill='none' stroke='%23f4f0e4' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/></svg>";
    const l = document.createElement('link');
    l.rel = 'icon'; l.href = 'data:image/svg+xml,' + svg;
    document.head.appendChild(l);
  })();

  /* ---------- theme (circular reveal via View Transitions) ---------- */
  const themeBtn = $('#themeBtn');
  const metaTheme = $('meta[name="theme-color"]');
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    try { localStorage.setItem('theme2', t); } catch (e) {}
    if (metaTheme) metaTheme.content = t === 'dark' ? '#05070d' : '#f7f5ee';
  }
  setTheme(root.getAttribute('data-theme') || 'dark');
  themeBtn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    if (!document.startViewTransition || reduce) { setTheme(next); return; }
    const r = themeBtn.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = document.startViewTransition(() => setTheme(next));
    vt.ready.then(() => root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
      { duration: 700, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
    )).catch(() => {});
  });

  /* ---------- reveal on scroll ---------- */
  const rvIO = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rvIO.unobserve(e.target); } });
  }, { threshold: .1, rootMargin: '0px 0px -5% 0px' });
  $$('.rv').forEach(el => rvIO.observe(el));

  /* ---------- pointer-follow light on .spot panels ---------- */
  document.addEventListener('pointermove', e => {
    const s = e.target.closest && e.target.closest('.spot');
    if (!s) return;
    const r = s.getBoundingClientRect();
    s.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    s.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  /* ---------- rotating word in the hero title ---------- */
  (() => {
    const el = $('#rot');
    const words = ['trustworthy', 'accurate', 'reliable', 'consistent', 'queryable', 'AI-ready'];
    if (reduce) return;
    let w = 0, i = words[0].length, dir = -1;
    const tick = () => {
      const word = words[w];
      el.textContent = word.slice(0, i);
      let wait = dir < 0 ? 55 : 95;
      if (dir > 0 && i === word.length) { dir = -1; wait = 2200; }
      else if (dir < 0 && i === 0) { dir = 1; w = (w + 1) % words.length; wait = 350; }
      else i += dir;
      setTimeout(tick, wait);
    };
    setTimeout(tick, 2600);
  })();

  /* ---------- scroll-lit statement ---------- */
  const lit = $('#lit');
  let words = [];
  if (lit) {
    const text = lit.textContent.trim();
    lit.setAttribute('aria-label', text.replace(/\*/g, ''));
    lit.textContent = '';
    text.split(/\s+/).forEach(tok => {
      // keep trailing punctuation outside the underlined keyword
      const m = tok.replace(/\*/g, '').match(/^(.*?)([,.;:!?]*)$/);
      const s = document.createElement('span');
      s.className = 'w' + (tok.startsWith('*') ? ' k' : '');
      s.textContent = m[1];
      const t = document.createElement('span');
      t.className = 'w';
      t.textContent = m[2] + ' ';
      [s, t].forEach(n => { n.setAttribute('aria-hidden', 'true'); lit.appendChild(n); words.push(n); });
    });
  }

  /* ---------- count-up ---------- */
  const countIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    countIO.unobserve(e.target);
    const el = e.target, to = +el.dataset.count, suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = to + suf; return; }
    const t0 = performance.now(), dur = 1500;
    const step = t => {
      const p = clamp((t - t0) / dur, 0, 1), v = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(to * v) + suf;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => countIO.observe(el));

  /* ---------- scroll: progress bar, lit words, nav spy ---------- */
  const bar = $('.progress span');
  const spyLinks = $$('[data-spy]');
  const spyMap = spyLinks.map(a => ({ a, el: document.getElementById(a.dataset.spy) })).filter(o => o.el);
  let ticking = false;
  function onScroll() {
    ticking = false;
    const max = root.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;

    if (lit && words.length) {
      const r = lit.getBoundingClientRect();
      const p = clamp((innerHeight * .85 - r.top) / (r.height + innerHeight * .3), 0, 1);
      const n = Math.round(p * (words.length + 2));
      words.forEach((w, i) => w.classList.toggle('on', i < n));
    }

    let cur = null;
    let best = -1e9;
    spyMap.forEach(o => { const t = o.el.getBoundingClientRect().top; if (t <= innerHeight * .4 && t > best) { best = t; cur = o; } });
    spyLinks.forEach(a => a.classList.toggle('on', !!cur && a === cur.a));
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* =========================================================
     Isometric data-pipeline scene (hero)
     extract -> validate (gate) -> publish (clean cube)
     ========================================================= */
  (function scene() {
    const svg = $('#sceneSvg'), world = $('#world'), host = $('#scene');
    if (!svg || !world) return;

    const S = 40, C = Math.cos(Math.PI / 6);
    const P = (x, y, z) => [(x - y) * C * S, (x + y) * .5 * S - z * S];
    const f = n => n.toFixed(1);
    const pts = a => a.map(p => f(p[0]) + ',' + f(p[1])).join(' ');

    // axis-aligned box: x..x+w, y..y+d, z..z+h   (visible faces: top, left(+y), right(+x))
    function box(x, y, z, w, d, h, o = {}) {
      const k = o.k || 'bx';
      const t = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)];
      const l = [P(x, y + d, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x, y + d, z)];
      const r = [P(x + w, y, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x + w, y, z)];
      let rows = '';
      if (o.rows) for (const q of [.36, .66]) {
        const a = P(x + w * .2, y + d, z + h * q), b = P(x + w * .8, y + d, z + h * q);
        rows += `<path class="row" d="M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}"/>`;
      }
      return `<g class="${k}${o.g ? ' g' : ''}"><polygon class="top" points="${pts(t)}"/><polygon class="left" points="${pts(l)}"/><polygon class="right" points="${pts(r)}"/>${rows}</g>`;
    }
    const path = (arr, cls) => `<path class="${cls}" d="M${arr.map(p => f(p[0]) + ' ' + f(p[1])).join('L')}"/>`;

    /* ----- static pieces ----- */
    // decorative dashed wires + nodes (like blueprint traces)
    let wires = '';
    wires += path([P(-2, 2.5, 0), P(-4.6, 2.5, 0), P(-4.6, 4.6, 0)], 'wire');
    wires += path([P(11.4, -11.4, 0), P(14.5, -11.4, 0), P(14.5, -6, 0)], 'wire');
    [P(-4.6, 4.6, 0), P(14.5, -6, 0)].forEach(p => { wires += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="3" fill="var(--muted)"/>`; });
    // ghost cube (empty wireframe)
    const gx = -7.2, gy = 1.6;
    wires += box(gx, gy, 0, 1.6, 1.6, 1.6, { k: 'cube-out' });

    // clean platform + 3x3x3 cube
    const CX = 7.5, CY = -13, CZ = .35;
    let clean = box(6.8, -13.6, 0, 4.6, 4.4, CZ, { k: 'slab' });
    clean += box(CX, CY, CZ, 3, 3, 3, { k: 'cube-out' });
    const cellList = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) cellList.push({ i, j, k });
    cellList.sort((a, b) => (a.i + a.j + a.k) - (b.i + b.j + b.k) || a.k - b.k);
    cellList.forEach((c, n) => { c.n = n; clean += `<g class="c3d" data-n="${n}">${box(CX + c.i + .03, CY + c.j + .03, CZ + c.k, .94, .94, .94)}</g>`; });

    // conveyor
    const leg2 = box(8.2, -9.2, 0, 1.6, 8.4, .25, { k: 'slab' });
    const leg1 = box(3, -.8, 0, 6.8, 1.6, .25, { k: 'slab' });
    const belt = `<path class="belt-flow" d="M${f(P(3.4, 0, .26)[0])} ${f(P(3.4, 0, .26)[1])}L${f(P(9, 0, .26)[0])} ${f(P(9, 0, .26)[1])}L${f(P(9, -9.2, .26)[0])} ${f(P(9, -9.2, .26)[1])}"/>`;

    // raw stack
    let raw = box(-2, -2.5, 0, 5, 5, .35, { k: 'slab' });
    const rawBoxes = [[-1.2, -1.2, 0], [-.1, -1.2, 0], [1, -1.2, 0], [-1.2, -.1, 0], [-.1, -.1, 0], [1, -.1, 0], [-.65, -.65, 1.05], [.45, -.65, 1.05]]
      .map(([x, y, z]) => ({ x, y, z: z + .35 })).sort((a, b) => (a.x + a.y + a.z) - (b.x + b.y + b.z));
    rawBoxes.forEach(b => { raw += box(b.x, b.y, b.z, 1, 1, 1, { rows: true }); });

    // gate (arch over the belt at x = 6)
    const gateBack = box(5.8, -1.5, 0, .4, .4, 2.25);
    const gateFront = box(5.8, 1.5, 0, .4, .4, 2.25) + box(5.8, -1.5, 2.25, .4, 3.4, .3);
    const q = [P(6, -1.1, .25), P(6, 1.1, .25), P(6, 1.1, 2.25), P(6, -1.1, 2.25)];
    const plane = `<polygon id="gPlane" class="gate-plane" points="${pts(q)}"/>` +
      `<path class="gate-edge" d="M${f(q[0][0])} ${f(q[0][1])}L${f(q[3][0])} ${f(q[3][1])}M${f(q[1][0])} ${f(q[1][1])}L${f(q[2][0])} ${f(q[2][1])}"/>`;

    world.innerHTML =
      `<g>${wires}</g>` +
      `<g id="g-clean">${clean}</g>` +
      `<g>${leg2}${leg1}${belt}</g>` +
      `<g id="g-raw" class="pick">${raw}</g>` +
      `<g class="gate-part">${gateBack}</g>` +
      `<g id="blocks"></g>` +
      `<g class="gate-part">${gateFront}${plane}</g>`;

    /* ----- fit viewBox to content & place the dashed callout cards ----- */
    const bb = world.getBBox();
    const vb = [bb.x - 40, bb.y - 120, bb.width + 80, bb.height + 70];
    svg.setAttribute('viewBox', vb.join(' '));
    svg.style.aspectRatio = (vb[2] / vb[3]).toFixed(3);
    const place = (name, x, y, z, len) => {
      const el = $(`.co[data-hl="${name}"]`, host); if (!el) return;
      const [sx, sy] = P(x, y, z);
      el.style.left = ((sx - vb[0]) / vb[2] * 100).toFixed(2) + '%';
      el.style.top = ((sy - vb[1]) / vb[3] * 100).toFixed(2) + '%';
      el.style.setProperty('--len', len + 'px');
    };
    place('raw', 0, -.6, 2.55, 56);
    place('gate', 6, 0, 2.7, 44);
    place('clean', 9, -11.5, 3.6, 56);

    /* ----- hover on cards highlights the matching part of the scene ----- */
    const targets = { raw: () => $$('#g-raw'), gate: () => $$('.gate-part'), clean: () => $$('#g-clean') };
    $$('.co', host).forEach(co => {
      const on = v => targets[co.dataset.hl]().forEach(g => g.classList.toggle('hl', v));
      co.addEventListener('pointerenter', () => on(true));
      co.addEventListener('pointerleave', () => on(false));
    });

    /* ----- pipeline state ----- */
    const cellEls = $$('.c3d', world);
    const bxOf = n => cellEls[n].firstElementChild;
    // pseudo-random but fixed fill order inside each layer
    const order = cellEls.map((_, n) => n);
    const PRE = 9;
    const persistGold = n => n % 3 === 0;
    let filled = 0;
    function setCell(n, on) {
      cellEls[n].classList.toggle('on', on);
      bxOf(n).classList.toggle('g', on && persistGold(n));
    }
    for (let n = 0; n < PRE; n++) { setCell(n, true); filled++; }

    const gPlane = $('#gPlane', world), blocksG = $('#blocks', world);
    const gatePulse = () => { gPlane.classList.add('on'); setTimeout(() => gPlane.classList.remove('on'), 380); };

    const L1 = 8.75 - 2.4, L2 = -.45 + 10.0, LEN = L1 + L2, SPEED = 2.5;
    const blocks = [];
    function spawn() {
      if (blocks.length > 6) return;
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      el.innerHTML = box(0, 0, 0, .9, .9, .9, { rows: true });
      blocksG.appendChild(el);
      blocks.push({ s: 0, el, gold: false, gated: false });
    }
    function place3(b) {
      let px, py, pz = .25;
      if (b.s <= L1) { px = 2.4 + b.s; py = -.45; }
      else { px = 8.75; py = -.45 - (b.s - L1); }
      if (b.s < 1.2) pz = .25 + (1.2 - b.s) * .8;                // drops onto the belt
      const t = P(px, py, pz);
      b.el.setAttribute('transform', `translate(${f(t[0])} ${f(t[1])})`);
      b.el.style.opacity = b.s < .6 ? b.s / .6 : (LEN - b.s < .6 ? Math.max(0, (LEN - b.s) / .6) : 1);
      if (!b.gold && px > 6.2 && py > -1) { b.gold = true; b.el.firstElementChild.classList.add('g'); }
      if (!b.gated && px + .45 > 6) { b.gated = true; gatePulse(); }
    }
    function arrive() {
      if (filled >= 27) return;
      const n = order[filled++];
      setCell(n, true);
      cellEls[n].classList.add('flash');
      bxOf(n).classList.add('g');
      setTimeout(() => { cellEls[n].classList.remove('flash'); bxOf(n).classList.toggle('g', persistGold(n)); }, 1300);
      if (filled >= 27) {
        setTimeout(() => {
          for (let m = 27 - 1; m >= PRE - 3; m--) setTimeout(() => setCell(order[m], false), (27 - m) * 70);
          filled = PRE - 3;
        }, 2600);
      }
    }

    // click the raw stack to send a batch
    const rawG = $('#g-raw', world);
    let lastClick = 0;
    const burst = () => {
      const now = performance.now(); if (now - lastClick < 700) return; lastClick = now;
      for (let i = 0; i < 3; i++) setTimeout(spawn, i * 360);
    };
    rawG.addEventListener('click', burst);
    $('.co[data-hl="raw"]', host).addEventListener('click', burst);

    /* ----- animation loop (paused when off-screen / tab hidden) ----- */
    let visible = true, last = 0, spawnT = 0, running = false;
    new IntersectionObserver(es => { visible = es[0].isIntersecting; kick(); }).observe(host);
    document.addEventListener('visibilitychange', kick);
    function kick() { if (!running && visible && !document.hidden && !reduce) { running = true; last = performance.now(); requestAnimationFrame(loop); } }
    function loop(t) {
      if (!visible || document.hidden) { running = false; return; }
      const dt = Math.min(.05, (t - last) / 1000); last = t;
      spawnT -= dt;
      if (spawnT <= 0) { spawn(); spawnT = 1.9; }
      for (let i = blocks.length - 1; i >= 0; i--) {
        const b = blocks[i];
        b.s += SPEED * dt;
        if (b.s >= LEN) { b.el.remove(); blocks.splice(i, 1); arrive(); continue; }
        place3(b);
      }
      requestAnimationFrame(loop);
    }
    if (reduce) { for (let n = PRE; n < 18; n++) { setCell(n, true); } }
    kick();

    /* ----- gentle pointer parallax ----- */
    if (!reduce && matchMedia('(pointer:fine)').matches) {
      let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
      const anim = () => {
        cx += (tx - cx) * .08; cy += (ty - cy) * .08;
        host.style.setProperty('--px', cx.toFixed(3)); host.style.setProperty('--py', cy.toFixed(3));
        raf = (Math.abs(tx - cx) > .001 || Math.abs(ty - cy) > .001) ? requestAnimationFrame(anim) : 0;
      };
      host.addEventListener('pointermove', e => {
        const r = host.getBoundingClientRect();
        tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5;
        if (!raf) raf = requestAnimationFrame(anim);
      });
      host.addEventListener('pointerleave', () => { tx = ty = 0; if (!raf) raf = requestAnimationFrame(anim); });
    }
  })();

  /* =========================================================
     Lab: interactive data-quality demo
     ========================================================= */
  (function dq() {
    const table = $('#dqTable'); if (!table) return;
    const tbody = $('tbody', table), log = $('#dqLog');
    const bRun = $('#dqRun'), bFix = $('#dqFix'), bReset = $('#dqReset');
    const mI = $('#mIssues'), mF = $('#mFixed'), mE = $('#mEsc');

    const DATA = [
      ['1', 'Nimal Perera', 'nimal@example.com', 'LK', '2024-03-02'],
      ['2', 'nimal perera', 'nimal@example.com', 'LK', '2024-03-02'],
      ['3', 'Ayesha Khan', null, 'Lk', '2024-04-11'],
      ['4', 'Ravi Kumar', 'ravi.kumar@example', 'India', '11/04/2024'],
      ['5', 'Sara Fernando', 'sara@example.com', 'LK', '2024-13-40'],
      ['6', 'John Smith', 'john@example.com', ' United Kingdom ', '2024-05-19'],
    ];
    const ISO = { lk: 'LK', 'sri lanka': 'LK', india: 'IN', in: 'IN', 'united kingdom': 'GB', uk: 'GB', gb: 'GB' };
    const COLS = ['id', 'name', 'email', 'country', 'joined'];

    let rows, issues, token = 0, scanned = false;

    function render() {
      rows = DATA.map(r => r.slice());
      tbody.innerHTML = '';
      rows.forEach(r => {
        const tr = document.createElement('tr');
        r.forEach(v => {
          const td = document.createElement('td');
          if (v == null) { td.textContent = 'null'; td.classList.add('nul'); } else td.textContent = v.replace(/ /g, ' ');
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
    }

    function check() {
      const out = [], seen = new Map();
      rows.forEach((r, ri) => {
        const id = r[0];
        const key = r[1].trim().toLowerCase() + '|' + (r[2] || '').toLowerCase();
        if (seen.has(key)) {
          out.push({ ri, ci: -1, kind: 'dup', msg: `row ${id}: duplicate of row ${rows[seen.get(key)][0]}`, done: `row ${id}: duplicate removed` });
          return;
        }
        seen.set(key, ri);
        // email
        if (r[2] == null || r[2] === '') out.push({ ri, ci: 2, kind: 'esc', msg: `row ${id}: email is null`, done: `row ${id}: ticket raised — email missing at source` });
        else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(r[2])) out.push({ ri, ci: 2, kind: 'esc', msg: `row ${id}: email malformed "${r[2]}"`, done: `row ${id}: ticket raised — cannot guess the email` });
        // country
        if (!/^[A-Z]{2}$/.test(r[3])) {
          const code = ISO[r[3].trim().toLowerCase()];
          if (code) out.push({ ri, ci: 3, kind: 'fix', val: code, msg: `row ${id}: country "${r[3].trim()}" not ISO-2`, done: `row ${id}: country "${r[3].trim()}" → "${code}"` });
          else out.push({ ri, ci: 3, kind: 'esc', msg: `row ${id}: unknown country`, done: `row ${id}: ticket raised — unknown country` });
        }
        // date
        const d = r[4];
        if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) {
          const m = d.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
          if (m) out.push({ ri, ci: 4, kind: 'fix', val: `${m[3]}-${m[2]}-${m[1]}`, msg: `row ${id}: date "${d}" not ISO-8601`, done: `row ${id}: date "${d}" → "${m[3]}-${m[2]}-${m[1]}"` });
          else out.push({ ri, ci: 4, kind: 'esc', msg: `row ${id}: unreadable date`, done: `row ${id}: ticket raised — unreadable date` });
        } else {
          const t = new Date(d + 'T00:00:00Z');
          if (isNaN(t) || t.toISOString().slice(0, 10) !== d) out.push({ ri, ci: 4, kind: 'esc', msg: `row ${id}: "${d}" is not a real date`, done: `row ${id}: ticket raised — impossible date` });
        }
      });
      return out;
    }

    const line = (cls, txt) => {
      const p = document.createElement('p');
      p.className = cls; p.textContent = txt;
      log.appendChild(p); log.scrollTop = log.scrollHeight;
    };
    const cellOf = (ri, ci) => tbody.children[ri].children[ci];
    const counts = { i: 0, f: 0, e: 0 };
    const paint = () => { mI.textContent = counts.i; mF.textContent = counts.f; mE.textContent = counts.e; };

    function reset() {
      token++; scanned = false;
      render(); issues = [];
      counts.i = counts.f = counts.e = 0; paint();
      log.innerHTML = '<p class="muted">$ waiting for input…</p>';
      bRun.disabled = false; bFix.disabled = true;
    }

    async function run() {
      const my = ++token;
      bRun.disabled = true; bFix.disabled = true;
      render(); counts.i = counts.f = counts.e = 0; paint();
      log.innerHTML = '';
      line('muted', '$ validate customers_sample.csv --rules unique,email,iso2,iso8601');
      issues = check();
      for (let ri = 0; ri < rows.length; ri++) {
        const tr = tbody.children[ri];
        tr.classList.add('scan');
        await sleep(reduce ? 60 : 430); if (my !== token) return;
        issues.filter(x => x.ri === ri).forEach(x => {
          if (x.ci < 0) [...tr.children].forEach(td => td.classList.add('bad'));
          else cellOf(ri, x.ci).classList.add('bad');
          counts.i++; paint(); line('l-bad', '✗ ' + x.msg);
        });
        tr.classList.remove('scan');
      }
      const nf = issues.filter(x => x.kind !== 'esc').length, ne = issues.length - nf;
      line('l-sum', `found ${issues.length} issues — ${nf} safe to auto-fix, ${ne} need a human`);
      scanned = true; bRun.disabled = false; bFix.disabled = false;
      bRun.querySelector('span').textContent = 're-run validation';
    }

    async function fix() {
      if (!scanned) return;
      const my = token;
      bFix.disabled = true; bRun.disabled = true;
      line('muted', '$ apply --safe-fixes --escalate-rest');
      for (const x of issues) {
        await sleep(reduce ? 60 : 520); if (my !== token) return;
        const tr = tbody.children[x.ri];
        if (x.kind === 'dup') {
          [...tr.children].forEach(td => td.classList.remove('bad'));
          tr.classList.add('gone'); counts.f++; line('l-ok', '✓ ' + x.done);
        } else if (x.kind === 'fix') {
          const td = cellOf(x.ri, x.ci);
          rows[x.ri][x.ci] = x.val; td.textContent = x.val;
          td.classList.remove('bad'); td.classList.add('fixed'); counts.f++; line('l-ok', '✓ ' + x.done);
        } else {
          const td = cellOf(x.ri, x.ci);
          td.classList.remove('bad'); td.classList.add('esc');
          const tk = document.createElement('span'); tk.className = 'tk'; tk.textContent = '↗ ticket'; td.appendChild(tk);
          counts.e++; line('l-esc', '↗ ' + x.done);
        }
        paint();
      }
      const held = new Set(issues.filter(x => x.kind === 'esc').map(x => x.ri));
      const dups = new Set(issues.filter(x => x.kind === 'dup').map(x => x.ri));
      const clean = rows.length - held.size - dups.size;
      line('l-sum', `publish: ${clean} clean rows → end users · ${held.size} rows held until the source answers`);
      toast('validation complete — clean rows published');
      bRun.disabled = false;
    }

    bRun.addEventListener('click', run);
    bFix.addEventListener('click', fix);
    bReset.addEventListener('click', () => { reset(); bRun.querySelector('span').textContent = 'run validation'; });
    reset();
  })();

  /* =========================================================
     Lab v2: tabs, live data stream, spot-the-difference
     ========================================================= */
  (function labTabs() {
    const tabs = $$('.lab-tabs [role="tab"]');
    const show = name => {
      tabs.forEach(t => {
        const on = t.dataset.tab === name;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        $('#pn-' + t.dataset.tab).hidden = !on;
      });
      document.dispatchEvent(new CustomEvent('labtab', { detail: name }));
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => show(t.dataset.tab));
      t.addEventListener('keydown', e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        n.focus(); show(n.dataset.tab);
      });
    });
  })();

  /* ---------- live data stream (canvas) ---------- */
  (function stream() {
    const cv = $('#stCanvas'); if (!cv) return;
    const ctx = cv.getContext('2d');
    const panel = $('#pn-stream');
    const els = { ring: $('#stRing'), score: $('#stScore'), proc: $('#stProc'), caught: $('#stCaught'), leak: $('#stLeak'), msg: $('#stMsg') };
    let W = 0, H = 0, dpr = 1, col = {}, small = false;

    const GATES = [{ k: 'null', label: 'not_null', x: .27, flash: 0 }, { k: 'dup', label: 'unique', x: .44, flash: 0 }, { k: 'fmt', label: 'valid_format', x: .61, flash: 0 }];
    const readCol = () => {
      const cs = getComputedStyle(root), g = n => cs.getPropertyValue(n).trim();
      col = { head: g('--head'), body: g('--body'), muted: g('--muted'), gold: g('--gold'), line: g('--s-line'), line2: g('--stroke2'), panel: g('--panel2'), bg: g('--bg') };
    };
    readCol();
    new MutationObserver(readCol).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

    const resize = () => {
      dpr = Math.min(2, devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      small = W < 560;
      const xs = small ? [.2, .36, .52] : [.27, .44, .61];
      GATES.forEach((g, i) => { g.x = xs[i]; });
    };
    new ResizeObserver(resize).observe(cv); resize();

    const rules = { null: true, dup: true, fmt: true };
    let noise = .25;
    let recs = [], sparks = [], heapP = [], heapQ = [], win = [];
    let st = { total: 0, caught: 0, leaked: 0 };
    const laneY = () => H * .32, badY = () => H * .78, binX = () => W * (small ? .7 : .8);

    function spawn(forceBad) {
      const bad = forceBad || Math.random() < noise;
      recs.push({ x: -10, y: laneY() + (Math.random() - .5) * 14, ty: laneY(), defect: bad ? ['null', 'dup', 'fmt'][Math.floor(Math.random() * 3)] : null,
        caught: false, passed: {}, v: W * (.13 + Math.random() * .035), s: 8 + Math.random() * 2.5, a: 0, done: false, fade: 1 });
      st.total++;
    }
    function burst(x, y) {
      for (let i = 0; i < 9; i++) { const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 90; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, life: .7 }); }
    }

    let spawnT = 0, tPhase = 0;
    function step(dt) {
      tPhase += dt;
      spawnT -= dt;
      while (spawnT <= 0) { spawn(false); spawnT += .17 + Math.random() * .13; }
      for (let i = recs.length - 1; i >= 0; i--) {
        const r = recs[i];
        r.x += r.v * dt; r.a = Math.min(1, r.a + dt * 4); r.y += (r.ty - r.y) * Math.min(1, dt * 5);
        for (const g of GATES) {
          const gx = g.x * W;
          if (!r.passed[g.k] && r.x >= gx) {
            r.passed[g.k] = true;
            if (rules[g.k] && r.defect === g.k && !r.caught) { r.caught = true; r.ty = badY(); g.flash = 1; st.caught++; if (!reduce) burst(gx, r.y); }
          }
        }
        if (r.x >= binX() && !r.done) {
          r.done = true;
          if (r.caught) { heapQ.push('q'); if (heapQ.length > 60) heapQ.shift(); }
          else {
            const clean = !r.defect;
            if (!clean) st.leaked++;
            heapP.push(clean ? 'c' : 'b'); if (heapP.length > 60) heapP.shift();
            win.push(clean); if (win.length > 80) win.shift();
          }
        }
        if (r.done) { r.fade -= dt * 6; if (r.fade <= 0) recs.splice(i, 1); }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 220 * dt;
        if (p.life <= 0) sparks.splice(i, 1);
      }
      GATES.forEach(g => { g.flash = Math.max(0, g.flash - dt * 2.2); });
    }

    function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
    function heap(arr, x0, y0, w, h) {
      const cell = 11, cols = Math.max(1, Math.floor((w - 12) / cell)), rows = Math.floor((h - 12) / cell);
      const cap = cols * rows, list = arr.slice(-cap);
      list.forEach((t, i) => {
        const cx = x0 + 6 + (i % cols) * cell, cy = y0 + h - 6 - cell + 1 - Math.floor(i / cols) * cell;
        if (t === 'c') { ctx.fillStyle = col.head; ctx.globalAlpha = .75; rr(cx, cy, 8, 8, 2); ctx.fill(); }
        else if (t === 'q') { ctx.fillStyle = col.gold; ctx.globalAlpha = .9; rr(cx, cy, 8, 8, 2); ctx.fill(); }
        else { // leaked bad record
          ctx.globalAlpha = 1; ctx.strokeStyle = col.gold; ctx.lineWidth = 1.2; rr(cx, cy, 8, 8, 2); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(cx + 2, cy + 2); ctx.lineTo(cx + 6, cy + 6); ctx.moveTo(cx + 6, cy + 2); ctx.lineTo(cx + 2, cy + 6); ctx.stroke();
        }
      });
      ctx.globalAlpha = 1;
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.font = '11px "JetBrains Mono", monospace'; ctx.textBaseline = 'middle';
      const bx = binX(), pubY = H * .08, pubH = H * .48, qY = H * .6, qH = H * .36;
      // pipes
      ctx.lineWidth = 1; ctx.strokeStyle = col.line2; ctx.setLineDash([4, 6]); ctx.lineDashOffset = -tPhase * 18;
      ctx.beginPath(); ctx.moveTo(0, laneY()); ctx.lineTo(bx, laneY()); ctx.stroke();
      ctx.globalAlpha = .7; ctx.beginPath(); ctx.moveTo(GATES[0].x * W, badY()); ctx.lineTo(bx, badY()); ctx.stroke(); ctx.globalAlpha = 1;
      ctx.setLineDash([]);
      // source label
      ctx.fillStyle = col.muted; ctx.textAlign = 'left'; ctx.fillText('source →', 12, laneY() - 22);
      // gates
      GATES.forEach(g => {
        const gx = g.x * W, on = rules[g.k];
        ctx.globalAlpha = on ? 1 : .35;
        ctx.strokeStyle = col.line; ctx.setLineDash([3, 5]); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(gx, H * .12); ctx.lineTo(gx, H * .95); ctx.stroke(); ctx.setLineDash([]);
        if (g.flash > 0) {
          ctx.strokeStyle = col.gold; ctx.globalAlpha = g.flash; ctx.lineWidth = 2; ctx.shadowColor = col.gold; ctx.shadowBlur = 16;
          ctx.beginPath(); ctx.moveTo(gx, H * .12); ctx.lineTo(gx, H * .95); ctx.stroke(); ctx.shadowBlur = 0; ctx.lineWidth = 1;
        }
        ctx.globalAlpha = on ? 1 : .4;
        ctx.textAlign = 'center'; ctx.fillStyle = on ? col.head : col.muted;
        const nm = small ? g.label.replace('not_', '').replace('valid_', '') : g.label;
        ctx.fillText(nm + (on ? '' : (small ? '×' : ' (off)')), gx, H * .06);
        ctx.globalAlpha = 1;
      });
      // bins
      ctx.strokeStyle = col.line2; ctx.setLineDash([3, 4]); ctx.lineWidth = 1;
      rr(bx + 8, pubY, W - bx - 20, pubH, 10); ctx.stroke();
      rr(bx + 8, qY, W - bx - 20, qH, 10); ctx.stroke(); ctx.setLineDash([]);
      ctx.textAlign = 'left'; ctx.fillStyle = col.muted;
      ctx.fillText('published', bx + 16, pubY + 12);
      ctx.fillStyle = col.gold; ctx.fillText(small ? 'quarantine' : 'quarantine ↗ ticket', bx + 16, qY + 12);
      heap(heapP, bx + 8, pubY + 18, W - bx - 20, pubH - 18);
      heap(heapQ, bx + 8, qY + 18, W - bx - 20, qH - 18);
      // records
      recs.forEach(r => {
        const al = r.a * Math.max(0, r.fade);
        ctx.globalAlpha = al;
        if (r.caught) { ctx.fillStyle = col.gold; ctx.shadowColor = col.gold; ctx.shadowBlur = 10; }
        else { ctx.fillStyle = col.head; ctx.shadowBlur = 0; }
        rr(r.x - r.s / 2, r.y - r.s / 2, r.s, r.s, 2.5); ctx.fill(); ctx.shadowBlur = 0;
        if (r.defect && !r.caught) { ctx.fillStyle = col.gold; ctx.beginPath(); ctx.arc(r.x + r.s / 2, r.y - r.s / 2, 2.4, 0, 6.3); ctx.fill(); }
      });
      ctx.globalAlpha = 1;
      sparks.forEach(p => { ctx.globalAlpha = Math.max(0, p.life / .7); ctx.fillStyle = col.gold; ctx.fillRect(p.x, p.y, 2.2, 2.2); });
      ctx.globalAlpha = 1;
    }

    function ui() {
      const clean = win.filter(Boolean).length, score = win.length ? Math.round(clean / win.length * 100) : 100;
      els.ring.style.strokeDashoffset = 100 - score;
      els.score.textContent = score;
      els.proc.textContent = st.total; els.caught.textContent = st.caught; els.leak.textContent = st.leaked;
      const off = Object.keys(rules).filter(k => !rules[k]);
      let msg, warn = false;
      if (!off.length) msg = st.caught ? `All rules on — ${st.caught} bad records stopped before reaching users and sent to quarantine for a ticket.` : 'All rules on — bad records are caught before they reach users.';
      else if (st.leaked > 0) { msg = `⚠ Rule${off.length > 1 ? 's' : ''} off (${off.map(k => GATES.find(g => g.k === k).label).join(', ')}): ${st.leaked} bad record${st.leaked > 1 ? 's' : ''} leaked into published data.`; warn = true; }
      else msg = 'Rule switched off — watch what slips through…';
      els.msg.textContent = msg; els.msg.classList.toggle('warn', warn);
    }

    /* loop */
    let visible = true, last = 0, running = false;
    const active = () => visible && !document.hidden && !panel.hidden;
    function kick() { if (!running && active()) { running = true; last = performance.now(); requestAnimationFrame(loop); } }
    function loop(t) {
      if (!active()) { running = false; return; }
      const dt = Math.min(.25, (t - last) / 1000) * (reduce ? .5 : 1); last = t;
      step(dt); draw(); requestAnimationFrame(loop);
    }
    new IntersectionObserver(es => { visible = es[0].isIntersecting; kick(); }).observe(cv);
    document.addEventListener('visibilitychange', kick);
    document.addEventListener('labtab', kick);
    setInterval(ui, 160);

    /* controls */
    $$('.rule').forEach(b => b.addEventListener('click', () => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', on); rules[b.dataset.rule] = on;
    }));
    const nz = $('#stNoise'), nv = $('#stNoiseV');
    nz.addEventListener('input', () => { noise = nz.value / 100; nv.textContent = nz.value + '%'; });
    $('#stChaos').addEventListener('click', () => { for (let i = 0; i < 16; i++) setTimeout(() => spawn(true), i * 70); });
    $('#stReset').addEventListener('click', () => { recs = []; sparks = []; heapP = []; heapQ = []; win = []; st = { total: 0, caught: 0, leaked: 0 }; ui(); });
    ui(); kick();
  })();

  /* ---------- spot the difference (game) ---------- */
  (function diff() {
    const grid = $('#dfGrid'); if (!grid) return;
    const ROUNDS = [
      { title: 'supplier invoice', rows: [
        ['invoice no', 'INV-2024-0371', 'INV-2024-0317', 'digits transposed — a classic manual-entry slip'],
        ['supplier', 'Lanka Tea Exports (Pvt) Ltd', 'Lanka Tea Exports (Pvt) Ltd'],
        ['date', '14 Mar 2024', '2024-03-14', null, true],
        ['amount (LKR)', '248,500.00', '284,500.00', 'two digits swapped — the amount is off by LKR 36,000'],
        ['quantity', '120 kg', '120 kg'],
        ['city', 'Kandy', 'Kandy'],
        ['status', 'Paid', 'Pending', 'status not updated from the source system'],
      ] },
      { title: 'customer profile', rows: [
        ['customer id', 'C-88417', 'C-88417'],
        ['name', 'Dilani Wickramasinghe', 'Dilani Wickramasingha', 'one-letter typo in the surname'],
        ['phone', '+94 71 482 9306', '+94 71 482 9360', 'last two digits swapped'],
        ['email', 'dilani.w@mail.lk', 'dilani.w@mail.lk'],
        ['city', 'Nuwara Eliya', 'Nuwara Eliya'],
        ['birth date', '1998-07-21', '1998-07-12', 'day and month mixed up (dd-mm vs mm-dd)'],
        ['plan', 'Premium', 'Premium'],
      ] },
      { title: 'shipment record', rows: [
        ['order no', 'SH-550214', 'SH-550214'],
        ['weight', '12.5 kg', '125 kg', 'decimal point lost — ten times too heavy'],
        ['origin', 'Colombo', 'Colombo'],
        ['destination', 'Jaffna', 'Galle', 'wrong destination copied from the previous row'],
        ['carrier', 'Blue Line', 'Blue Line'],
        ['eta', '02 May 2024', '2024-05-02', null, true],
        ['dispatched', 'Yes', 'No', 'flag inverted during data entry'],
      ] },
    ];
    const T = 40;
    const best0 = () => { try { return +localStorage.getItem('dqBest') || 0; } catch (e) { return 0; } };
    const $r = $('#dfRound'), $t = $('#dfTitle'), $s = $('#dfScore'), $b = $('#dfBest'), $time = $('#dfTime');
    const over = $('#dfOver'), overT = $('#dfOverT'), overP = $('#dfOverP'), start = $('#dfStart');
    const bHint = $('#dfHint'), bSub = $('#dfSubmit'), bNext = $('#dfNext'), note = $('#dfNote');
    let ri = 0, total = 0, left = T, timer = 0, phase = 'idle', hints = 0, roundHints = 0;
    $b.textContent = best0();

    const isDiff = row => row[1] !== row[2] && !row[4];
    function build() {
      const R = ROUNDS[ri];
      grid.innerHTML = '<div class="df-h lbl"></div><div class="df-h src">source document</div><div class="df-h cap">captured data</div>';
      R.rows.forEach((row, i) => {
        grid.insertAdjacentHTML('beforeend', `<div class="df-l">${row[0]}</div><div class="df-s" data-i="${i}">${row[1]}</div><div class="df-c"><button type="button" data-i="${i}" aria-pressed="false">${row[2]}</button></div>`);
      });
      $r.textContent = `${ri + 1}/3`; $t.textContent = R.title; $s.textContent = total;
      $$('.df-c button', grid).forEach(b => b.addEventListener('click', () => {
        if (phase !== 'play') return;
        b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
      }));
    }
    function tick() {
      left -= .1; $time.style.setProperty('--t', Math.max(0, left / T));
      if (left <= 0) submit();
    }
    function begin() {
      phase = 'play'; left = T; roundHints = 0;
      build(); grid.classList.remove('locked'); over.hidden = true;
      bSub.disabled = false; bHint.disabled = false; bNext.hidden = true; bSub.hidden = false; bHint.hidden = false;
      note.textContent = 'Click the captured value you think is wrong. Same value, different format = fine.';
      clearInterval(timer); timer = setInterval(tick, 100);
    }
    function submit() {
      if (phase !== 'play') return;
      clearInterval(timer); phase = 'review';
      const R = ROUNDS[ri]; let hit = 0, fp = 0, miss = 0; const lines = [];
      $$('.df-c button', grid).forEach(b => {
        const row = R.rows[+b.dataset.i], flagged = b.getAttribute('aria-pressed') === 'true', real = isDiff(row);
        b.disabled = true; b.removeAttribute('aria-pressed');
        if (real && flagged) { b.classList.add('ok'); hit++; }
        else if (real) { b.classList.add('miss'); miss++; }
        else if (flagged) { b.classList.add('fp'); fp++; }
        if (real) lines.push(`${flagged ? '✓' : '✗'} ${row[0]}: ${row[3]}`);
      });
      const bonus = hit === 0 ? 0 : Math.floor(Math.max(0, left)) * 2;
      const pts = Math.max(0, hit * 100 - fp * 60 - roundHints * 40 + bonus);
      total += pts; $s.textContent = total;
      bSub.hidden = true; bHint.hidden = true; bNext.hidden = false;
      bNext.querySelector('span').textContent = ri === 2 ? 'see results' : 'next round';
      note.innerHTML = `<span class="w">+${pts} pts — ${hit}/3 found${fp ? `, ${fp} false alarm${fp > 1 ? 's' : ''}` : ''}${miss ? `, ${miss} missed` : ''}${bonus ? `, +${bonus} time bonus` : ''}</span>${lines.join('<br>')}`;
    }
    function finish() {
      phase = 'end';
      const prev = best0(), isBest = total > prev;
      if (isBest) { try { localStorage.setItem('dqBest', total); } catch (e) {} $b.textContent = total; }
      const rank = total >= 800 ? 'Data detective' : total >= 520 ? 'Sharp eyes' : total >= 250 ? 'Getting warmer' : 'Keep practising';
      grid.classList.add('locked'); over.hidden = false;
      overT.textContent = rank;
      overP.innerHTML = `<span class="big">${total}</span>points${isBest ? ' — a new personal best!' : ` — your best is ${prev}.`}<br><br>This is what I do every day: compare captured data with its source, find the discrepancy and raise a ticket.`;
      start.querySelector('span').textContent = 'play again';
      bSub.hidden = false; bHint.hidden = false; bSub.disabled = true; bHint.disabled = true; bNext.hidden = true;
      note.textContent = 'Max score is about 1,100 — can you beat it?';
    }
    start.addEventListener('click', () => { ri = 0; total = 0; hints = 0; begin(); });
    bSub.addEventListener('click', submit);
    bNext.addEventListener('click', () => { if (ri === 2) finish(); else { ri++; begin(); } });
    bHint.addEventListener('click', () => {
      if (phase !== 'play') return;
      const R = ROUNDS[ri];
      const open = R.rows.map((r, i) => ({ r, i })).filter(o => isDiff(o.r) && $$('.df-c button', grid)[o.i].getAttribute('aria-pressed') !== 'true');
      if (!open.length) { toast('you have already flagged every difference you can'); return; }
      const pick = open[Math.floor(Math.random() * open.length)].i;
      const el = $$('.df-s', grid)[pick]; el.classList.remove('hint'); void el.offsetWidth; el.classList.add('hint');
      roundHints++; hints++; toast('hint: look at the highlighted source value (−40)');
    });
    // pause the clock while another tab is open
    document.addEventListener('labtab', e => {
      if (phase !== 'play') return;
      clearInterval(timer);
      if (e.detail === 'diff') timer = setInterval(tick, 100);
    });
    build();
  })();

  /* ---------- contact: copy e-mail, mailto form, clock ---------- */
  (() => {
    const copyBtn = $('#copyMail'), mail = $('#mailLink');
    copyBtn.addEventListener('click', async () => {
      const txt = mail.textContent.trim();
      try { await navigator.clipboard.writeText(txt); }
      catch (e) {
        const t = document.createElement('textarea'); t.value = txt; document.body.appendChild(t); t.select();
        try { document.execCommand('copy'); } catch (_) {} t.remove();
      }
      copyBtn.querySelector('span').textContent = 'copied';
      toast('email address copied');
      setTimeout(() => { copyBtn.querySelector('span').textContent = 'copy'; }, 1800);
    });

    const form = $('#cform');
    const TO = 'vidushan.svka@gmail.com';
    // Paste your Formspree form link here, e.g. 'https://formspree.io/f/abcdwxyz'
    // (free: formspree.io -> New form). It is safe to keep in public code.
    // While empty, the form simply opens the visitor's email app instead.
    const FORM_URL = 'https://formspree.io/f/mrpkyyyr';
    const noteEl = $('.note', form);
    if (noteEl) noteEl.textContent = FORM_URL ? 'Your message is delivered straight to my inbox.' : 'Opens your email app with the message ready to send.';
    const sendBtn = $('button[type="submit"]', form), sendLbl = $('span', sendBtn);
    const mailtoFallback = (name, email, text) => {
      const body = `${text}\n\n— ${name} (${email})`;
      location.href = `mailto:${TO}?subject=${encodeURIComponent('Hello from your portfolio — ' + name)}&body=${encodeURIComponent(body)}`;
    };
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const name = $('#fName'), email = $('#fEmail'), msg = $('#fMsg');
      let ok = true;
      [[name, v => v.trim().length > 1], [email, v => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)], [msg, v => v.trim().length > 4]].forEach(([el, test]) => {
        const good = test(el.value); el.parentElement.classList.toggle('err', !good); if (!good) ok = false;
      });
      if (!ok) { toast('please fill in all fields'); return; }
      const data = { name: name.value.trim(), email: email.value.trim(), message: msg.value.trim() };
      // hidden honeypot: bots fill it in, people never see it
      if ($('#fHoney').value) { toast('message sent — thank you!'); form.reset(); return; }
      if (!FORM_URL) { toast('opening your email app…'); mailtoFallback(data.name, data.email, data.message); return; }
      sendBtn.disabled = true; sendLbl.textContent = 'Sending…';
      const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15000);
      try {
        const res = await fetch(FORM_URL, {
          method: 'POST', signal: ctl.signal,
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({ name: data.name, email: data.email, message: data.message, _subject: 'Portfolio message from ' + data.name })
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || json.ok === false || json.error) throw new Error(json.error || 'send failed');
        form.reset(); sendLbl.textContent = 'Sent ✓';
        toast('message sent — thank you, I will reply soon!');
        setTimeout(() => { sendLbl.textContent = 'Send message'; }, 3500);
      } catch (err) {
        sendLbl.textContent = 'Send message';
        toast('could not send directly — opening your email app instead');
        mailtoFallback(data.name, data.email, data.message);
      } finally { clearTimeout(timer); sendBtn.disabled = false; }
    });
    $$('input, textarea', form).forEach(el => el.addEventListener('input', () => el.parentElement.classList.remove('err')));

    $('#year').textContent = new Date().getFullYear();
  })();
})();
