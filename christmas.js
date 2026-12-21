/* ===== CHRISTMAS (temporary) =====
   Santa cap on the logo + falling snow.
   Switches itself off after 5 January. To remove for good:
   delete christmas.js and christmas.css and the two tags marked "christmas" in index.html. */
(function () {
  var now = new Date(), m = now.getMonth(), d = now.getDate();
  if (!(m === 11 || (m === 0 && d <= 5))) return;

  /* ---- Santa cap on the logo ---- */
  var svg = document.querySelector('.logo svg');
  if (svg) {
    var NS = 'http://www.w3.org/2000/svg', g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'santa');
    g.innerHTML =
      '<g transform="translate(24 7) rotate(-16)">' +
      '<path d="M-13 1C-12-11-4-19 6-19c6 0 11 3 14 9l-5 3c-3 3-3 6-1 9z" fill="#d7263d"/>' +
      '<path d="M-13 1C-12-11-4-19 6-19c3 0 5 .5 7 1.600C6-16-5-9-8 1z" fill="#ff5a6e" opacity=".55"/>' +
      '<circle cx="20.500" cy="-9.500" r="4" fill="#fff"/>' +
      '<rect x="-16" y="-2.500" width="32" height="7.500" rx="3.750" fill="#fff"/>' +
      '<rect x="-16" y="1.500" width="32" height="3.500" rx="1.750" fill="#dfe6f3" opacity=".7"/>' +
      '</g>';
    svg.appendChild(g);
  }

  /* ---- Snowfall: crystal snowflakes + soft specks ---- */
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cv = document.createElement('canvas');
  cv.className = 'snow'; cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, flakes = [], raf = 0, last = 0;
  var root = document.documentElement, theme = '', crystals = [], speck = null;

  /* one six-armed crystal, drawn once into an offscreen sprite */
  function crystal(variant, col) {
    var S = 96, c = document.createElement('canvas'); c.width = c.height = S;
    var g = c.getContext('2d'); g.translate(S / 2, S / 2);
    g.strokeStyle = col; g.fillStyle = col; g.lineCap = 'round';
    var R = S / 2 - 5;
    for (var k = 0; k < 6; k++) {
      g.save(); g.rotate(k * Math.PI / 3);
      g.lineWidth = variant === 2 ? 5 : 3.200;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(R, 0); g.stroke();
      g.lineWidth = variant === 2 ? 3.400 : 2.400;
      var branches = variant === 0 ? [[.45, .3], [.72, .22]] : variant === 1 ? [[.35, .26], [.6, .34], [.82, .16]] : [[.55, .3]];
      branches.forEach(function (b) {
        var x = R * b[0], L = R * b[1];
        g.beginPath(); g.moveTo(x, 0); g.lineTo(x + L * .7, -L); g.moveTo(x, 0); g.lineTo(x + L * .7, L); g.stroke();
      });
      if (variant === 2) { g.beginPath(); g.arc(R, 0, 3.600, 0, 6.2832); g.fill(); }
      g.restore();
    }
    g.beginPath(); g.arc(0, 0, 4, 0, 6.2832); g.fill();
    return c;
  }
  function softDot(col) {
    var S = 32, c = document.createElement('canvas'); c.width = c.height = S;
    var g = c.getContext('2d'), gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    gr.addColorStop(0, col); gr.addColorStop(.45, col.replace(/[\d.]+\)$/, '.55)')); gr.addColorStop(1, col.replace(/[\d.]+\)$/, '0)'));
    g.fillStyle = gr; g.fillRect(0, 0, S, S); return c;
  }
  function sprites() {
    var t = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    if (t === theme) return; theme = t;
    var col = t === 'light' ? '#7f9ccc' : '#ffffff';
    crystals = [crystal(0, col), crystal(1, col), crystal(2, col)];
    speck = softDot(t === 'light' ? 'rgba(127,156,204,1)' : 'rgba(255,255,255,1)');
  }

  function make(initial) {
    var big = Math.random() < .42;             /* crystal or soft speck */
    var size = big ? 9 + Math.random() * 15 : 3 + Math.random() * 5;
    return { x: Math.random() * W, y: initial ? Math.random() * H : -30, big: big, size: size,
             v: 24 + size * (big ? 2.200 : 3.200) + Math.random() * 16,
             ph: Math.random() * 6.28, sw: 10 + Math.random() * 26, sp: .5 + Math.random() * .6,
             rot: Math.random() * 6.28, rs: (Math.random() - .5) * (big ? 1.100 : 0),
             k: Math.floor(Math.random() * 3), a: big ? .55 + Math.random() * .4 : .4 + Math.random() * .45 };
  }
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.round(Math.min(110, Math.max(30, W / 13)));
    while (flakes.length < n) flakes.push(make(true));
    flakes.length = n;
  }
  function draw(t) {
    raf = requestAnimationFrame(draw);
    var dt = Math.min((t - last) / 1000 || 0, .05); last = t;
    sprites();
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.v * dt; f.ph += dt * f.sp; f.rot += f.rs * dt;
      if (f.y > H + 30) { flakes[i] = f = make(false); }
      var x = f.x + Math.sin(f.ph) * f.sw;
      ctx.globalAlpha = f.a;
      if (f.big) {
        ctx.save(); ctx.translate(x, f.y); ctx.rotate(f.rot);
        ctx.drawImage(crystals[f.k], -f.size / 2, -f.size / 2, f.size, f.size);
        ctx.restore();
      } else {
        var d = f.size * 2; ctx.drawImage(speck, x - d / 2, f.y - d / 2, d, d);
      }
    }
    ctx.globalAlpha = 1;
  }
  function start() { if (!raf && !reduce) { last = performance.now(); raf = requestAnimationFrame(draw); } }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
  size(); addEventListener('resize', size);
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  if (reduce) { draw(0); cancelAnimationFrame(raf); raf = 0; } else start();
})();
