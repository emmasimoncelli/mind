/* Mind · il listino: l'elenco completo a fisarmonica; dietro, un campo di pallini fluttua su tutta la sezione
   e, quando passi su un trattamento o lo apri, una parte dei pallini disegna la sua icona in grande. */

function dettaglio(t) { return '<p>' + t[5] + '<br><b>Ideale per</b> ' + t[6] + '</p><button class="btn" type="button" data-book="' + t[1] + '">Prenota</button>' }

var FORME = {};
function forme(N, altre) {
  return M.ready.then(function (j) {
    M.T.map(function (t) { return t[2] }).concat(altre || []).forEach(function (nome) { var t = [0, 0, nome];
      var k = t[2] + N; if (FORME[k]) return; var o = j[t[2]], v = o.v.split(' ').map(Number), c = document.createElement('canvas'); c.width = c.height = 220; var g = c.getContext('2d', { willReadFrequently: true });
      g.scale(220 / 72, 220 / 72); g.translate(-v[0], -v[1]); g.fill(new Path2D(o.d), 'evenodd'); var d = g.getImageData(0, 0, 220, 220).data, px = [];
      for (var q = 0; q < 220 * 220; q++) if (d[q * 4 + 3] > 120) px.push(q);
      FORME[k] = []; for (var n = 0; n < N; n++) { var p = px[(Math.random() * px.length) | 0]; FORME[k].push([(p % 220 + Math.random()) / 220, ((p / 220 | 0) + Math.random()) / 220]) }
    });
  });
}

/* pallini: i primi n si raccolgono nella forma, gli altri (liberi) restano sempre sparsi a fluttuare */
function campo(cv, o) {
  var x = cv.getContext('2d'), DPR = Math.min(2, devicePixelRatio || 1), N = o.n + (o.liberi || 0), P = [], W, H, vis = false, last = 0, forma = null, box = null;
  for (var i = 0; i < N; i++) P.push({ x: Math.random() * 1400, y: Math.random() * 2000, a: Math.random() * 6.28, s: .6 + Math.random() * .8, k: .7 + Math.random() * 1.5, r: i < o.n ? .75 + Math.random() * .6 : .6 + Math.random() * .6, libero: i >= o.n });
  function size() { var w = cv.clientWidth, h = cv.clientHeight; if (!w || (Math.abs(w - W) < 1 && Math.abs(h - H) < 1)) return; if (!W) P.forEach(function (p) { p.x = p.x / 1400 * w; p.y = p.y / 2000 * h }); else { if (w !== W) P.forEach(function (p) { p.x *= w / W }); var k = h / H; if (k > 1.3 || k < .77) P.forEach(function (p) { p.y *= k }) } W = w; H = h; cv.width = W * DPR; cv.height = H * DPR }
  size(); new ResizeObserver(size).observe(cv);
  function frame(now) {
    if (!vis) return; requestAnimationFrame(frame); var dt = Math.min(.05, (now - last) / 1000); last = now; if (!W) return; var t = now / 1000, bx = forma && (typeof box === 'function' ? box(W, H) : box);
    x.setTransform(DPR, 0, 0, DPR, 0, 0); x.clearRect(0, 0, W, H); x.fillStyle = o.col; x.beginPath();
    P.forEach(function (p, n) {
      if (forma && !p.libero) { var f = forma[n % forma.length], e = 1 - Math.exp(-p.k * 2.2 * dt); var mo = typeof o.mossa === "function" ? o.mossa() : (o.mossa || 1.5); p.x += (bx.x + f[0] * bx.s + Math.sin(t * .7 + n) * mo - p.x) * e; p.y += (bx.y + f[1] * bx.s + Math.cos(t * .6 + n * 1.3) * mo * .8 - p.y) * e }
      else { p.a += Math.sin(t * .3 + n) * .6 * dt; var sp = 14 * p.s * dt; p.x += Math.cos(p.a) * sp; p.y += Math.sin(p.a) * sp * .6 - 1.2 * dt; if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10; if (p.y < -10) p.y = H + 10; if (p.y > H + 10) p.y = -10 }
      var px = p.x, py = p.y, r = o.r * p.r; x.moveTo(px + r, py); x.arc(px, py, r, 0, 6.283);
    });
    x.fill();
  }
  new IntersectionObserver(function (e) { var v = e[0].isIntersecting; if (v && !vis) { vis = true; last = performance.now(); requestAnimationFrame(frame) } else if (!v) vis = false }).observe(cv);
  return { forma: function (f, b) { if (!f && forma) P.forEach(function (p) { p.a = Math.random() * 6.28 }); forma = f; box = b } };
}

function listinoSfondo(box) {
  var ls = box.querySelector('.ls'), cmp = box.querySelector('canvas.cmp'), tel = innerWidth < 861, NF = tel ? 1500 : 2800;
  var C = campo(cmp, { n: NF, liberi: tel ? 380 : 760, col: 'rgba(125,132,102,.26)', r: tel ? 1.15 : 1.2 });
  /* l'icona sta al centro della parte di sezione che stai guardando, grande */
  function dove(w, h) { var l = Math.min(w * (w < 861 ? .92 : .58), h * (w < 861 ? .62 : .8)); return { x: (w - l) / 2, y: (h - l) / 2, s: l } }
  var aperto = null;
  function mostra(t) { forme(NF).then(function () { C.forma(FORME[t[2] + NF], dove) }) }
  function riposo() { if (aperto) mostra(aperto); else C.forma(null) }
  M.T.forEach(function (t) {
    var r = document.createElement('div'); r.className = 'it'; r.innerHTML = '<button type="button" aria-expanded="false"><span class="nm">' + t[1] + '</span><span class="m">' + t[3] + ' min &nbsp; € ' + t[4] + '</span></button><div class="det"><div class="d"><div>' + dettaglio(t) + '</div></div></div>';
    ls.appendChild(r); M.acc(r);
    r.querySelector('button').addEventListener('click', function () {
      if (r.classList.contains('open')) { M.$$('.it.open', ls).forEach(function (x) { if (x !== r) { x.classList.remove('open'); x.querySelector('button').setAttribute('aria-expanded', false) } }); aperto = t; mostra(t) }
      else { aperto = null; riposo() }
    });
    r.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') mostra(t) });
    r.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') riposo() });
  });
}
