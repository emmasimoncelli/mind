/* Mind · la scena: scorrendo, il pittogramma di grani si trasforma in un mare di grani che respira.
   Tre modi in prova: 1 l'abbraccio si chiude, 2 la figura diventa il mare, 3 la testa guida. */
function scena(o) {
  var DPR = Math.min(2, devicePixelRatio || 1), box = o.box, palco = o.palco, cv = o.cv, gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  var q = 0, qs = 0, W, H, f, N = 0, mp = [-9999, -9999], act = 0, actT = 0, last = 0, modo = o.modo || 1;
  function sm(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x) }
  function mix(a, b, k) { return a.map(function (v, i) { return Math.round(v + (b[i] - v) * k) }) }
  function leggi() { var r = box.getBoundingClientRect(), tot = box.offsetHeight - innerHeight; q = Math.min(1, Math.max(0, -r.top / Math.max(1, tot))); if (M.RM) qs = q < .45 ? 0 : 1 }
  addEventListener('scroll', leggi, { passive: true }); addEventListener('resize', leggi); leggi(); qs = q;
  function buio() { return sm(.4, .56, qs) }
  function testi() {
    var fuori = 1 - sm(.02, .2, qs), den = sm(.72, .88, qs), b = buio();
    o.fuori.forEach(function (e) { e.style.opacity = fuori; e.style.visibility = fuori < .01 ? 'hidden' : 'visible' }); if (o.slitta) o.slitta.style.transform = 'translateX(' + (-60 * (1 - fuori)).toFixed(1) + 'px)';
    if (o.mid) { var mi = sm(.84, .94, qs); o.mid.style.opacity = mi; o.mid.style.visibility = mi < .01 ? 'hidden' : 'visible'; o.mid.style.transform = 'translateY(' + (18 * (1 - mi)).toFixed(1) + 'px)'; o.mid.style.color = 'rgb(' + mix(M.C.prugna, M.C.avorio, b).join(',') + ')' }
    o.dentro.style.opacity = den; o.dentro.style.visibility = den < .01 ? 'hidden' : 'visible'; o.dentro.style.transform = 'translateY(' + (34 * (1 - den)).toFixed(1) + 'px)';
    palco.style.backgroundColor = 'rgb(' + mix(M.C.avorio, M.C.scura, b).join(',') + ')';
    document.body.classList.toggle('dentro', b > .5 && box.getBoundingClientRect().bottom > 80); o.pb.style.display = qs > .08 ? 'none' : '';
  }
  if (!gl) {
    M.stipple(cv, { d: M.PK, vb: [0, 0, 107.65, 114.72], c: M.C.prugna, place: function (w, h) { var g = o.fig(w, h); return { x: g.x, y: g.y, s: g.h / 114.72 } } });
    addEventListener('scroll', function () { qs = q; testi(); cv.style.opacity = 1 - sm(.1, .4, q) }, { passive: true }); testi(); return { modo: function () { } };
  }
  function prog(v, fr) { var p = gl.createProgram();[[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, fr]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); gl.attachShader(p, s) }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p)); return p }
  var P1 = prog(
    'precision highp float;attribute vec2 p;attribute vec4 r;attribute float n;uniform vec2 V,Mp;uniform vec3 F;uniform vec2 Z;uniform float s,t,d,G,S,A,hf,tel,modo;varying float a;varying float lu;varying float gv;' +
    'void main(){gv=step(.8,fract(r.w*17.31+r.z*3.7));' +
    // testata, identica a prima
    'float e=(1.-s)*(1.-smoothstep(0.,.18,G));float far=r.x*r.x*r.x;float an=6.2832*r.y;float low=.3+1.5*smoothstep(.15,.95,p.y+p.x*.25);vec2 q=p;vec2 dr=vec2(cos(an),sin(an))*(.004+far*.5)+vec2(.12,.2)*far;q+=dr*low*(.1+.9*e)*.55;q+=vec2(sin(p.y*7.+t*.35+r.z*6.28),cos(p.x*7.+t*.3+r.w*6.28))*.012*(.15+e)*low;' +
    'float ax=abs(p.x-.469);float k=0.;float ps=d*(.9+.8*r.w)*(1.+.5*gv);float vis=step(n,hf);' +
    // 1 · l'abbraccio si chiude: la figura cresce, le braccia si alzano e si aprono oltre i bordi
    'if(modo<1.5){float D=G;float arm=smoothstep(.1,.38,ax)*(1.-smoothstep(.5,.72,p.y));vec2 c=vec2(.469,.36);vec2 o=(q-c)*(1.+D*.9);o.x*=1.+arm*D*1.9;o.y-=arm*D*(ax*.8+.04);q=c+o+Z*D;ps*=1.+D*.7;k=clamp(S*1.7-r.x*.7,0.,1.);}' +
    // 2 · la figura diventa il mare: si scioglie dal basso, la testa per ultima
    'else if(modo<2.5){float L=G*.55+S*1.25;float rel=clamp((L-(1.-p.y)-r.x*.3)*2.6,0.,1.);q.y+=rel*(.18+.25*r.w);q.x+=(r.y-.5)*rel*.2;k=clamp(S*1.6-(1.-p.y)*.5-r.x*.3,0.,1.)*step(.001,rel);}' +
    // 3 · la testa guida: la testa sale, il resto la segue piano e ricade nel mare
    'else{float lag=pow(p.y,.85);q.y-=G*.55*(1.-lag*.75);q.x+=sin(p.y*8.+t*.4+r.z*2.)*.03*G*lag;k=clamp(S*1.9-(1.-p.y)*.7-r.x*.3,0.,1.);}' +
    'float v2=modo<1.5?smoothstep(n-.04,n,hf+G*.45):vis;vis=max(vis,v2);vec2 px=F.xy+q*F.z;float al=(1.-.55*far*e)*.9*vis;' +
    // mare
    'float zd=1./mix(2.5,.21,r.z);float wx=(r.y*2.-1.)*1.12*zd;float h=sin(wx*1.8+t*.32)*.5+sin(zd*2.6-t*.45+wx*.9)*.55+.28*sin(wx*4.6-t*.27+zd*3.4);float sy=.52+(.34+h*(.15+.05*s))/zd;vec2 se=vec2((.5+(r.y*2.-1.)*.56),sy)*V;vec2 dm=(se-Mp)/(V.y*.34);float dd=length(dm);se.y+=sin(dd*8.-t*3.2)*exp(-dd*dd*1.6)*V.y*.032*A;' +
    'k=k*k*(3.-2.*k);vec2 from=mix(se,px,vis);vec2 pos=mix(from,se,k);' +
    'float sl=.16+.84*smoothstep(-.45,.95,h);float as=min(1.,sl*mix(1.25,.7,r.z));a=mix(al,as,k)*mix(1.,k,1.-vis);lu=mix(0.,sl,k);float szs=d*mix(1.75,.95,r.z)*(tel>.5?.85:1.);gl_PointSize=mix(ps,szs,k);' +
    'gl_Position=vec4(pos/V*2.-1.,0.,1.);gl_Position.y*=-1.;}',
    'precision highp float;uniform vec3 c0,c1,c2,c3;varying float a;varying float lu;varying float gv;void main(){float rr=length(gl_PointCoord-.5);float m=1.-smoothstep(.32,.5,rr);vec3 c=mix(mix(c0,c3,gv),mix(c1,c2,smoothstep(.55,1.,lu)),step(.001,lu));gl_FragColor=vec4(c,1.)*a*m;}');
  var U = {}; ['V', 'F', 'Z', 's', 't', 'd', 'G', 'S', 'A', 'Mp', 'hf', 'tel', 'modo', 'c0', 'c1', 'c2', 'c3'].forEach(function (k) { U[k] = gl.getUniformLocation(P1, k) });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  var b1 = gl.createBuffer(), ap = gl.getAttribLocation(P1, 'p'), ar = gl.getAttribLocation(P1, 'r'), an = gl.getAttribLocation(P1, 'n');
  var of = document.createElement('canvas'); of.width = 431; of.height = 459; var oc = of.getContext('2d', { willReadFrequently: true }); oc.scale(4, 4); oc.fill(new Path2D(M.PK), 'evenodd'); var AL = oc.getImageData(0, 0, 431, 459).data;
  function size() {
    W = cv.clientWidth; H = cv.clientHeight; if (!W) return; cv.width = W * DPR; cv.height = H * DPR; gl.viewport(0, 0, cv.width, cv.height); f = o.fig(W, H);
    var n = W < 860 ? 26000 : 62000; if (n !== N) {
      N = n; var A = new Float32Array(N * 7), i = 0; while (i < N) { var x = Math.random(), y = Math.random(); if (AL[((y * 459 | 0) * 431 + (x * 431 | 0)) * 4 + 3] < 128) continue; A.set([x * .9384, y, Math.random(), Math.random(), Math.random(), Math.random(), Math.random()], i * 7); i++ }
      gl.bindBuffer(gl.ARRAY_BUFFER, b1); gl.bufferData(gl.ARRAY_BUFFER, A, gl.STATIC_DRAW);
    }
  }
  size(); new ResizeObserver(size).observe(cv);
  palco.addEventListener('pointermove', function (e) { var r = palco.getBoundingClientRect(); mp = [e.clientX - r.left, e.clientY - r.top]; actT = 1 }); palco.addEventListener('pointerleave', function () { actT = 0 });
  palco.addEventListener('touchmove', function (e) { var r = palco.getBoundingClientRect(), k = e.touches[0]; mp = [k.clientX - r.left, k.clientY - r.top]; actT = 1 }, { passive: true }); palco.addEventListener('touchend', function () { actT = 0 });
  function rgb(k) { return M.C[k].map(function (x) { return x / 255 }) }
  var pr = rgb('prugna'), la = rgb('lavanda'), av = rgb('avorio'), ol = rgb('oliva');

  function quadro(s, t) {
    var dt = Math.min(.05, Math.max(0, t - last)); last = t; leggi(); if (!M.RM) qs += (q - qs) * Math.min(1, dt * 5.5); if (Math.abs(q - qs) < .0004) qs = q; testi(); if (!W) return; act += (actT - act) * Math.min(1, dt * 2);
    var G = sm(.04, .44, qs), S = Math.min(1, Math.max(0, (qs - .42) / .38)), z = 1 + .1 * s, h = f.h * z, b = buio();
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(P1); gl.bindBuffer(gl.ARRAY_BUFFER, b1);
    [[ap, 2, 0], [ar, 4, 8], [an, 1, 24]].forEach(function (k) { gl.enableVertexAttribArray(k[0]); gl.vertexAttribPointer(k[0], k[1], gl.FLOAT, false, 28, k[2]) });
    gl.uniform2f(U.V, W, H); gl.uniform2f(U.Mp, mp[0], mp[1]); gl.uniform3f(U.F, f.x - (h - f.h) * .47, f.y - (h - f.h) * .5, h); gl.uniform2f(U.Z, (W / 2 - (f.x + .469 * h)) / h, (H * .42 - (f.y + .36 * h)) / h);
    gl.uniform1f(U.s, s); gl.uniform1f(U.t, t % 4000); gl.uniform1f(U.d, DPR * 1.75); gl.uniform1f(U.G, G); gl.uniform1f(U.S, S); gl.uniform1f(U.A, act); gl.uniform1f(U.modo, modo);
    gl.uniform1f(U.hf, Math.min(1, Math.max(5500, f.h * f.h * .038) / N)); gl.uniform1f(U.tel, W < 860 ? 1 : 0);
    gl.uniform3f(U.c0, pr[0] + (la[0] - pr[0]) * b, pr[1] + (la[1] - pr[1]) * b, pr[2] + (la[2] - pr[2]) * b); gl.uniform3f(U.c1, la[0], la[1], la[2]); gl.uniform3f(U.c2, av[0], av[1], av[2]); gl.uniform3f(U.c3, ol[0] + (la[0] - ol[0]) * b, ol[1] + (la[1] - ol[1]) * b, ol[2] + (la[2] - ol[2]) * b);
    gl.drawArrays(gl.POINTS, 0, N);
  }
  M.subs.push(quadro); if (M.RM) addEventListener('scroll', function () { quadro(1, 0) }, { passive: true });
  return { modo: function (m) { modo = m } };
}
