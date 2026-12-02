/* Mind · il nome sul buono scritto a mano: dal carattere corsivo si ricava la linea centrale
   di ogni tratto, e una punta di stilografica la ripercorre da sinistra a destra. */
function scritturaAMano(cv, font, inchiostro) {
  var DPR = Math.min(2, devicePixelRatio || 1), x = cv.getContext('2d'), anim = 0;
  function scheletro(nome, W, H, fs) {
    var c = document.createElement('canvas'); c.width = W; c.height = H; var o = c.getContext('2d', { willReadFrequently: true });
    o.font = fs + 'px ' + font; o.textBaseline = 'alphabetic'; o.fillText(nome, fs * .08, H * (+cv.dataset.b || .72));
    var d = o.getImageData(0, 0, W, H).data, B = new Uint8Array(W * H), i, k;
    for (i = 0; i < W * H; i++) B[i] = d[i * 4 + 3] > 90 ? 1 : 0;
    // assottigliamento (Zhang-Suen): resta la linea centrale dei tratti
    var cambia = true, del = [];
    function n(p, dx, dy) { return B[p + dy * W + dx] }
    while (cambia) {
      cambia = false;
      for (var pass = 0; pass < 2; pass++) {
        del.length = 0;
        for (var y = 1; y < H - 1; y++) for (var xx = 1; xx < W - 1; xx++) {
          var p = y * W + xx; if (!B[p]) continue;
          var P2 = n(p, 0, -1), P3 = n(p, 1, -1), P4 = n(p, 1, 0), P5 = n(p, 1, 1), P6 = n(p, 0, 1), P7 = n(p, -1, 1), P8 = n(p, -1, 0), P9 = n(p, -1, -1);
          var b = P2 + P3 + P4 + P5 + P6 + P7 + P8 + P9; if (b < 2 || b > 6) continue;
          var s = [P2, P3, P4, P5, P6, P7, P8, P9, P2], a = 0; for (k = 0; k < 8; k++) if (!s[k] && s[k + 1]) a++; if (a !== 1) continue;
          if (pass === 0 ? (P2 * P4 * P6 || P4 * P6 * P8) : (P2 * P4 * P8 || P2 * P6 * P8)) continue;
          del.push(p);
        }
        if (del.length) { cambia = true; del.forEach(function (q) { B[q] = 0 }) }
      }
    }
    // percorso: si parte dal tratto più a sinistra e si segue la linea, staccando la penna quando finisce
    var pts = [], vis = new Uint8Array(W * H), NB = [[1, 0], [1, -1], [1, 1], [0, -1], [0, 1], [-1, 0], [-1, -1], [-1, 1]];
    function vicini(p) { var r = []; NB.forEach(function (v) { var q = p + v[1] * W + v[0]; if (B[q] && !vis[q]) r.push(q) }); return r }
    var resto = []; for (i = 0; i < W * H; i++) if (B[i]) resto.push(i);
    resto.sort(function (a, b) { return a % W - b % W });
    var penna = null;
    for (var ri = 0; ri < resto.length; ri++) {
      var start = resto[ri]; if (vis[start]) continue;
      // meglio partire da una estremità del tratto
      var stack = [start];
      penna = true;
      while (stack.length) {
        var cur = stack.pop(); if (vis[cur]) continue; vis[cur] = 1;
        pts.push([cur % W, (cur / W) | 0, penna]); penna = false;
        var v = vicini(cur);
        if (!v.length && stack.length) penna = true;
        v.sort(function (a, b) { return (b % W) - (a % W) }); v.forEach(function (q) { stack.push(q) });
      }
    }
    return pts;
  }
  function scrivi(nome) {
    cancelAnimationFrame(anim);
    var W = cv.clientWidth, H = cv.clientHeight; if (!W) return; cv.width = W * DPR; cv.height = H * DPR; x.setTransform(DPR, 0, 0, DPR, 0, 0); x.clearRect(0, 0, W, H);
    if (!nome) return;
    var fs = H * (+cv.dataset.f || .74), S = 2, pts;
    var mis = document.createElement('canvas').getContext('2d'); mis.font = fs + 'px ' + font; var w = mis.measureText(nome).width; if (w > W * .9) fs *= W * .9 / w;
    pts = scheletro(nome, Math.round(W * S), Math.round(H * S), fs * S);
    var r = fs * .026, tot = pts.length, dur = Math.min(2.8, .7 + nome.length * .17) * 1000, t0 = performance.now(), fatti = 0, sd = 3;
    function rnd() { sd = (sd * 16807) % 2147483647; return sd / 2147483647 }
    x.fillStyle = inchiostro || '#1d1820';
    function tratto(n) {
      for (; fatti < n; fatti++) {
        var p = pts[fatti], px = p[0] / S, py = p[1] / S, q = pts[fatti - 1];
        var rr = r * (.78 + .32 * rnd()) * (p[2] ? 1.25 : 1); // un po' d'inchiostro in più dove la penna si appoggia
        x.globalAlpha = .9; x.beginPath(); x.arc(px, py, rr, 0, 6.283); x.fill();
        if (q && !p[2]) { var dx = px - q[0] / S, dy = py - q[1] / S, dd = Math.hypot(dx, dy); if (dd > rr * .8 && dd < r * 6) for (var j = 1; j < dd / (rr * .6); j++) { x.beginPath(); x.arc(px - dx * j * rr * .6 / dd, py - dy * j * rr * .6 / dd, rr, 0, 6.283); x.fill() } }
      }
    }
    if (M.RM) { tratto(tot); return }
    (function f(now) { var k = Math.min(1, (now - t0) / dur); tratto(Math.round(tot * (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2) * .4 + tot * k * .6)); if (k < 1) anim = requestAnimationFrame(f) })(t0);
  }
  return scrivi;
}
