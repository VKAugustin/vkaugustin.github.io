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

  /* ---- Snowfall ---- */
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cv = document.createElement('canvas');
  cv.className = 'snow'; cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, flakes = [], raf = 0, last = 0;
  var root = document.documentElement;

  function make(initial) {
    var r = Math.random() * 2.4 + .8;
    return { x: Math.random() * W, y: initial ? Math.random() * H : -10, r: r,
             v: 22 + r * 14 + Math.random() * 14, ph: Math.random() * 6.28, sw: 8 + Math.random() * 22,
             a: .45 + Math.random() * .45 };
  }
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.round(Math.min(130, Math.max(36, W / 11)));
    while (flakes.length < n) flakes.push(make(true));
    flakes.length = n;
  }
  function draw(t) {
    raf = requestAnimationFrame(draw);
    var dt = Math.min((t - last) / 1000 || 0, .05); last = t;
    var light = root.getAttribute('data-theme') === 'light';
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = light ? '#8aa3cf' : '#ffffff';
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.v * dt; f.ph += dt * .8;
      var x = f.x + Math.sin(f.ph) * f.sw;
      if (f.y > H + 10) { flakes[i] = f = make(false); }
      ctx.globalAlpha = f.a * (light ? .85 : 1);
      ctx.beginPath(); ctx.arc(x, f.y, f.r, 0, 6.2832); ctx.fill();
    }
  }
  function start() { if (!raf && !reduce) { last = performance.now(); raf = requestAnimationFrame(draw); } }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
  size(); addEventListener('resize', size);
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  if (reduce) { /* still frame, no motion */ last = 0; draw(0); cancelAnimationFrame(raf); raf = 0; } else start();
})();
