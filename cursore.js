/* Mind · il cursore (solo con mouse o trackpad), oliva; sul listino diventa lilla, sul buio avorio.
   Tre proposte in prova: 1 respira · 2 scia · 3 anello */
var Cursore = (function () {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return { stile: function () { } };
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches, stile = '1', mx = -100, my = -100, x = -100, y = -100, rx = -100, ry = -100, sopra = false, testo = false, giu = false, col = 'oliva', last = 0, T0 = performance.now(), H = [];
  var st = document.createElement('style'); st.textContent =
    'html.cur,html.cur *{cursor:none!important}html.cur input,html.cur textarea,html.cur select{cursor:text!important}' +
    '.cur-el{position:fixed;left:0;top:0;z-index:100;pointer-events:none;opacity:0;transition:opacity .4s}html.cur .cur-el.on{opacity:1}' +
    '.cur-el{--cc:var(--oliva)}.cur-el.lavanda{--cc:var(--lavanda)}.cur-el.avorio{--cc:var(--avorio)}' +
    '.cur-d{width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:var(--cc);transition:opacity .4s,background .7s}' +
    '.cur-r{width:38px;height:38px;margin:-19px 0 0 -19px;border-radius:50%;border:1px solid var(--cc);transition:opacity .4s,border-color .7s,width .8s cubic-bezier(.25,.6,.25,1),height .8s cubic-bezier(.25,.6,.25,1),margin .8s cubic-bezier(.25,.6,.25,1),border-width .8s}' +
    '.cur-r.sopra{width:64px;height:64px;margin:-32px 0 0 -32px;border-width:1.5px}' +
    '.cur-c{inset:0;width:100vw;height:100vh}';
  document.head.appendChild(st);
  function el(c) { var e = document.createElement(c === 'cur-c' ? 'canvas' : 'div'); e.className = 'cur-el ' + c; document.body.appendChild(e); return e }
  var D = el('cur-d'), R = el('cur-r'), C = el('cur-c'), cx = C.getContext('2d'), DPR = Math.min(2, devicePixelRatio || 1);
  function size() { C.width = innerWidth * DPR; C.height = innerHeight * DPR } size(); addEventListener('resize', size);
  function leggi() {
    var e = document.elementFromPoint(mx, my) || document.body;
    sopra = !!e.closest('a,button,label,[role=button]'); testo = !!e.closest('input,textarea,select');
    col = e.closest('.tr') ? 'lavanda' : (e.closest('.fo,.scuro') || (document.body.classList.contains('dentro') && e.closest('.scena'))) ? 'avorio' : 'oliva';
  }
  addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; mx = e.clientX; my = e.clientY; leggi() }, { passive: true });
  addEventListener('scroll', function () { if (mx > -50) leggi() }, { passive: true });
  addEventListener('pointerdown', function () { giu = true }); addEventListener('pointerup', function () { giu = false });
  document.documentElement.addEventListener('mouseleave', function () { mx = my = -100 });
  var hex = { oliva: '#7D8466', lavanda: '#B4A9B8', avorio: '#EEE6DA' };
  function frame(now) {
    requestAnimationFrame(frame); var dt = Math.min(.05, (now - last) / 1000); last = now;
    var vis = mx > -50 && !testo, f = RM ? 1 : 1 - Math.exp(-14 * dt), g = RM ? 1 : 1 - Math.exp(-5 * dt);
    x += (mx - x) * f; y += (my - y) * f; rx += (mx - rx) * g; ry += (my - ry) * g;
    [D, R, C].forEach(function (e) { e.classList.remove('oliva', 'lavanda', 'avorio'); e.classList.add(col) });
    D.classList.toggle('on', vis && stile !== '2'); R.classList.toggle('on', vis && stile === '3'); C.classList.toggle('on', vis && stile === '2');
    if (stile === '1') { /* respira con lo stesso ritmo della testata; sopra un link si ferma, pieno */
      var ph = ((now - T0) / 1000 % 10) / 10, s = ph < .4 ? (1 - Math.cos(Math.PI * ph / .4)) / 2 : (1 + Math.cos(Math.PI * (ph - .4) / .6)) / 2;
      var k = sopra ? 2.4 : .75 + .75 * s; if (giu) k *= .8; if (RM) k = sopra ? 2.4 : 1.1;
      D.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + k.toFixed(3) + ')'; D.style.opacity = sopra ? .55 : '';
    }
    if (stile === '3') { /* anello che segue con calma, pallino preciso */
      D.style.transform = 'translate(' + mx + 'px,' + my + 'px) scale(' + (sopra ? 0 : giu ? .7 : .5) + ')'; D.style.opacity = '';
      R.classList.toggle('sopra', sopra); R.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
    }
    if (stile === '2') { /* scia: pochi pallini che svaniscono */
      H.unshift([x, y]); if (H.length > 22) H.pop();
      cx.setTransform(DPR, 0, 0, DPR, 0, 0); cx.clearRect(0, 0, innerWidth, innerHeight); cx.fillStyle = hex[col];
      for (var i = 0; i < 6; i++) { var p = H[Math.min(H.length - 1, i * 4)]; if (!p) break; cx.globalAlpha = 1 - i * .16; cx.beginPath(); cx.arc(p[0], p[1], (sopra && !i ? 9 : 5) * (1 - i * .13), 0, 6.283); cx.fill() }
      cx.globalAlpha = 1;
    }
  }
  requestAnimationFrame(frame);
  return { stile: function (s) { stile = s; document.documentElement.classList.add('cur') } };
})();
