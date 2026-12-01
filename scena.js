/* Mind · la scena: scorrendo si entra nell'abbraccio del pittogramma, e dall'altra parte c'è un mare di grani che respira */
function scena(o) {
  var DPR = Math.min(2, devicePixelRatio || 1), box = o.box, palco = o.palco, cv = o.cv, gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  var q = 0, qs = 0, W, H, f, N = 0, HOLE = [.4655, .5985], fan = 0, mp = [-9999, -9999], act = 0, actT = 0, last = 0;
  function sm(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x) }
  function leggi() { var r = box.getBoundingClientRect(), tot = box.offsetHeight - innerHeight; q = Math.min(1, Math.max(0, -r.top / Math.max(1, tot))); if (M.RM) qs = q < .45 ? 0 : 1 }
  addEventListener('scroll', leggi, { passive: true }); addEventListener('resize', leggi); leggi(); qs = q;

  function testi() { // testi della testata e testo "dentro"
    var fuori = 1 - sm(.02, .2, qs), den = sm(.72, .88, qs);
    o.fuori.forEach(function (e) { e.style.opacity = fuori; e.style.visibility = fuori < .01 ? 'hidden' : 'visible' }); if (o.slitta) o.slitta.style.transform = 'translateX(' + (-60 * (1 - fuori)).toFixed(1) + 'px)';
    o.dentro.style.opacity = den; o.dentro.style.visibility = den < .01 ? 'hidden' : 'visible'; o.dentro.style.transform = 'translateY(' + (34 * (1 - den)).toFixed(1) + 'px)';
    document.body.classList.toggle('dentro', qs > .5 && box.getBoundingClientRect().bottom > 80); o.pb.style.display = qs > .08 ? 'none' : '';
  }
  function senzaGL() { palco.style.backgroundColor = ''; testi(); palco.classList.toggle('buio', qs > .5) }
  if (!gl) {
    M.stipple(cv, { d: M.PK, vb: [0, 0, 107.65, 114.72], c: M.C.prugna, place: function (w, h) { var g = o.fig(w, h); return { x: g.x, y: g.y, s: g.h / 114.72 } } });
    addEventListener('scroll', function () { qs = q; senzaGL(); cv.style.opacity = 1 - sm(.1, .5, q) }, { passive: true }); senzaGL(); return;
  }
  function prog(v, fr) { var p = gl.createProgram();[[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, fr]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); gl.attachShader(p, s) }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p)); return p }
  function loc(p, l) { var r = {}; l.forEach(function (k) { r[k] = gl.getUniformLocation(p, k) }); return r }

  var P1 = prog(
    'attribute vec2 p;attribute vec4 r;attribute float n;uniform vec2 V,C,O,Mp;uniform vec3 F;uniform float s,t,d,T,D,S,A,hf,tel;varying float a;varying float lu;' +
    'void main(){' +
    // testata: identica a prima
    'float e=1.-s;float far=r.x*r.x*r.x;float an=6.2832*r.y;float low=.3+1.5*smoothstep(.15,.95,p.y+p.x*.25);vec2 q=p;vec2 dr=vec2(cos(an),sin(an))*(.004+far*.5)+vec2(.12,.2)*far;q+=dr*low*(.1+.9*e)*(1.-.7*D);q+=vec2(sin(p.y*7.+t*.35+r.z*6.28),cos(p.x*7.+t*.3+r.w*6.28))*.012*(.15+e)*low;' +
    // tuffo: la profondità si apre e la camera attraversa il vuoto
    'float zz=(r.z-.5)*.62*D;float den=1.-T+zz*(.35+.65*T);float vis=step(.018,den);float sc=1./max(den,.018);vec2 px=C+(q-O)*F.z*sc;float ps=d*(.9+.8*r.w)*mix(1.,min(sc,7.),.42);float al=(1.-.55*far*e)*.9*vis*smoothstep(.018,.09,den)*step(n,hf);' +
    // mare
    'float zd=1./mix(2.5,.21,r.z);float wx=(r.y*2.-1.)*1.12*zd;float h=sin(wx*1.8+t*.32)*.5+sin(zd*2.6-t*.45+wx*.9)*.55+.28*sin(wx*4.6-t*.27+zd*3.4);float sy=.52+(.34+h*(.15+.05*s))/zd;vec2 se=vec2((.5+(r.y*2.-1.)*.56),sy)*V;vec2 dm=(se-Mp)/(V.y*.34);float dd=length(dm);se.y+=sin(dd*8.-t*3.2)*exp(-dd*dd*1.6)*V.y*.032*A;' +
    'float k=clamp((S*1.7-r.x*.7),0.,1.);k=k*k*(3.-2.*k);vec2 from=mix(se+(normalize(se-V*.5+.01)*V.x*(.25+.5*r.w)),px,vis*step(n,hf));vec2 pos=mix(from,se,k);' +
    'float sl=.16+.84*smoothstep(-.45,.95,h);float as=min(1.,sl*mix(1.25,.7,r.z));a=mix(al,as,k);lu=mix(0.,sl,k);float szs=d*mix(2.1,1.15,r.z)*(tel>.5?.85:1.);gl_PointSize=mix(ps,szs,k);' +
    'gl_Position=vec4(pos/V*2.-1.,0.,1.);gl_Position.y*=-1.;}',
    'precision highp float;uniform vec3 c0,c1,c2;uniform float S;varying float a;varying float lu;void main(){vec3 c=mix(c0,mix(c1,c2,smoothstep(.55,1.,lu)),S);gl_FragColor=vec4(c,1.)*a;}');
  var U1 = loc(P1, ['V', 'C', 'O', 'F', 's', 't', 'd', 'T', 'D', 'S', 'A', 'Mp', 'hf', 'tel', 'c0', 'c1', 'c2']);
  // la porta: il vuoto dell'abbraccio (tracciato originale), con il bordo in grana
  var P2 = prog('attribute vec3 v;uniform vec2 V,C,O;uniform float z;varying float e;void main(){vec2 px=C+(v.xy-O)*z;e=v.z;gl_Position=vec4(px/V*2.-1.,0.,1.);gl_Position.y*=-1.;}',
    'precision highp float;uniform float g,d;uniform vec3 c;varying float e;float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}void main(){float n=hs(floor(gl_FragCoord.xy/d));float k=g*smoothstep(1.02,.8,e);float a=step(n,k)*step(.004,k);gl_FragColor=vec4(c,1.)*a;}');
  var U2 = loc(P2, ['V', 'C', 'O', 'z', 'g', 'd', 'c']);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  var b1 = gl.createBuffer(), b2 = gl.createBuffer(), ap = gl.getAttribLocation(P1, 'p'), ar = gl.getAttribLocation(P1, 'r'), an = gl.getAttribLocation(P1, 'n'), av = gl.getAttribLocation(P2, 'v');

  (function () { // contorno del vuoto, campionato dal tracciato
    var sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), pt = document.createElementNS('http://www.w3.org/2000/svg', 'path'); sv.setAttribute('style', 'position:absolute;width:0;height:0'); pt.setAttribute('d', M.PKI); sv.appendChild(pt); document.body.appendChild(sv);
    var L = pt.getTotalLength(), n = 180, v = [HOLE[0], HOLE[1], 0]; for (var i = 0; i <= n; i++) { var k = pt.getPointAtLength(L * (i % n) / n); v.push(k.x / 114.72, k.y / 114.72, 1) } fan = n + 2; sv.remove();
    gl.bindBuffer(gl.ARRAY_BUFFER, b2); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  })();
  var of = document.createElement('canvas'); of.width = 431; of.height = 459; var oc = of.getContext('2d', { willReadFrequently: true }); oc.scale(4, 4); oc.fill(new Path2D(M.PK), 'evenodd'); var AL = oc.getImageData(0, 0, 431, 459).data;
  function size() {
    W = cv.clientWidth; H = cv.clientHeight; if (!W) return; cv.width = W * DPR; cv.height = H * DPR; gl.viewport(0, 0, cv.width, cv.height); f = o.fig(W, H);
    var n = W < 860 ? 42000 : 105000; if (n !== N) {
      N = n; var A = new Float32Array(N * 7), i = 0; while (i < N) { var x = Math.random(), y = Math.random(); if (AL[((y * 459 | 0) * 431 + (x * 431 | 0)) * 4 + 3] < 128) continue; A.set([x * .9384, y, Math.random(), Math.random(), Math.random(), Math.random(), Math.random()], i * 7); i++ }
      gl.bindBuffer(gl.ARRAY_BUFFER, b1); gl.bufferData(gl.ARRAY_BUFFER, A, gl.STATIC_DRAW);
    }
  }
  size(); new ResizeObserver(size).observe(cv);
  palco.addEventListener('pointermove', function (e) { var r = palco.getBoundingClientRect(); mp = [e.clientX - r.left, e.clientY - r.top]; actT = 1 }); palco.addEventListener('pointerleave', function () { actT = 0 });
  palco.addEventListener('touchmove', function (e) { var r = palco.getBoundingClientRect(), k = e.touches[0]; mp = [k.clientX - r.left, k.clientY - r.top]; actT = 1 }, { passive: true }); palco.addEventListener('touchend', function () { actT = 0 });
  function rgb(k) { return M.C[k].map(function (x) { return x / 255 }) }
  var c0 = rgb('prugna'), c1 = rgb('lavanda'), c2 = rgb('avorio'), cS = rgb('scura');

  function quadro(s, t) {
    var dt = Math.min(.05, Math.max(0, t - last)); last = t; leggi(); if (!M.RM) qs += (q - qs) * Math.min(1, dt * 5.5); if (Math.abs(q - qs) < .0004) qs = q; testi(); if (!W) return; act += (actT - act) * Math.min(1, dt * 2);
    var D = sm(0, .34, qs), T = Math.pow(sm(.03, .62, qs), .85) * .975, S = Math.min(1, Math.max(0, (qs - .43) / .43)), z = 1 + .03 * s, h = f.h * z, fx = f.x - (h - f.h) * .47, fy = f.y - (h - f.h) * .5;
    var hx = fx + HOLE[0] * h, hy = fy + HOLE[1] * h, ce = sm(0, .42, qs), C = [hx + (W / 2 - hx) * ce, hy + (H * .5 - hy) * ce], sc = 1 / (1 - T), pieno = qs > .6;
    if (pieno) gl.clearColor(cS[0], cS[1], cS[2], 1); else gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (!pieno && qs > .004) { gl.useProgram(P2); gl.bindBuffer(gl.ARRAY_BUFFER, b2); gl.enableVertexAttribArray(av); gl.vertexAttribPointer(av, 3, gl.FLOAT, false, 0, 0); gl.uniform2f(U2.V, W, H); gl.uniform2f(U2.C, C[0], C[1]); gl.uniform2f(U2.O, HOLE[0], HOLE[1]); gl.uniform1f(U2.z, h * sc); gl.uniform1f(U2.g, sm(.0, .24, qs)); gl.uniform1f(U2.d, Math.max(1, Math.round(DPR * .8))); gl.uniform3f(U2.c, cS[0], cS[1], cS[2]); gl.drawArrays(gl.TRIANGLE_FAN, 0, fan) }
    gl.useProgram(P1); gl.bindBuffer(gl.ARRAY_BUFFER, b1);[[ap, 2, 0], [ar, 4, 8], [an, 1, 24]].forEach(function (k) { gl.enableVertexAttribArray(k[0]); gl.vertexAttribPointer(k[0], k[1], gl.FLOAT, false, 28, k[2]) });
    gl.uniform2f(U1.V, W, H); gl.uniform2f(U1.C, C[0], C[1]); gl.uniform2f(U1.O, HOLE[0], HOLE[1]); gl.uniform2f(U1.Mp, mp[0], mp[1]); gl.uniform3f(U1.F, 0, 0, h);
    gl.uniform1f(U1.s, s + (1 - s) * D * .7); gl.uniform1f(U1.t, t % 4000); gl.uniform1f(U1.d, DPR * 1.05); gl.uniform1f(U1.T, T); gl.uniform1f(U1.D, D); gl.uniform1f(U1.S, S); gl.uniform1f(U1.A, act); gl.uniform1f(U1.hf, Math.min(1, Math.max(9000, f.h * f.h * .085) / N)); gl.uniform1f(U1.tel, W < 860 ? 1 : 0);
    gl.uniform3f(U1.c0, c0[0], c0[1], c0[2]); gl.uniform3f(U1.c1, c1[0], c1[1], c1[2]); gl.uniform3f(U1.c2, c2[0], c2[1], c2[2]);
    gl.drawArrays(gl.POINTS, 0, N);
  }
  M.subs.push(quadro); if (M.RM) addEventListener('scroll', function () { quadro(1, 0) }, { passive: true });
}
