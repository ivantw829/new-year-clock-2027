/* 煙火：固定亂數種子排出整場節目表，每一發的造型、大小、顏色、位置都各自產生 */
window.Fireworks = (function () {
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var PI2 = Math.PI * 2, sin = Math.sin, cos = Math.cos, pow = Math.pow, abs = Math.abs, sqrt = Math.sqrt;
  function curve(f, n, r, j) { var o = []; for (var i = 0; i < n; i++) { var p = f(i / n, i); o.push([p[0] + (r() - .5) * (j || .03), p[1] + (r() - .5) * (j || .03)]); } return o; }
  function poly(v, close) { return function (u) { var m = v.length - (close ? 0 : 1), k = u * m, i = Math.floor(k), f = k - i, a = v[i], b = v[(i + 1) % v.length]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }; }
  function ngon(n, s, inner) { var v = [], m = inner ? n * 2 : n; for (var i = 0; i < m; i++) { var R = inner && i % 2 ? inner : 1, a = i / m * PI2 + s; v.push([sin(a) * R, cos(a) * R]); } return v; }
  function sphere(n, r, k) { var o = []; for (var i = 0; i < n; i++) { var z = r() * 2 - 1, a = r() * PI2, q = sqrt(1 - z * z), m = k + (1 - k) * r(); o.push([q * cos(a) * m, z * m]); } return o; }
  function text(s) { return function (n, r) {
    var c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), h = 120, f = '900 ' + h + 'px "Display Ming","Noto Serif TC","Songti TC",serif';
    g.font = f; var w = c.width = Math.ceil(g.measureText(s).width) + 8; c.height = 150; g.font = f; g.textBaseline = 'middle'; g.fillText(s, 4, 78);
    var d = g.getImageData(0, 0, w, 150).data, hit = [], o = [];
    for (var y = 0; y < 150; y += 2) for (var x = 0; x < w; x += 2) if (d[(y * w + x) * 4 + 3] > 128) hit.push([x, y]);
    n = Math.max(n, 1500); for (var i = 0; i < n && hit.length; i++) { var p = hit[r() * hit.length | 0], k = Math.min(110, 0.55 * w); o.push([(p[0] - w / 2) / k, (75 - p[1]) / k]); } return o; }; }
  var lines = function (segs) { return function (n, r) { var o = []; for (var i = 0; i < n; i++) { var s = segs[i % segs.length], u = r(); o.push([s[0] + (s[2] - s[0]) * u, s[1] + (s[3] - s[1]) * u]); } return o; }; };
  function wire(vs, es, r) { var a = r() * 3, b = r() * 3; var P = vs.map(function (v) { var x = v[0] * cos(a) - v[2] * sin(a), z = v[0] * sin(a) + v[2] * cos(a), y = v[1] * cos(b) - z * sin(b); return [x, y]; }); return es.map(function (e) { return [P[e[0]][0], P[e[0]][1], P[e[1]][0], P[e[1]][1]]; }); }
  var F = {
    菊: function (n, r) { return sphere(n, r, .92); },
    牡丹: function (n, r) { return sphere(n * .7, r, .97).concat(sphere(n * .3, r, .9).map(function (p) { return [p[0] * .45, p[1] * .45]; })); },
    環: function (n, r) { var t = .25 + r() * .7, a = r() * 3; return curve(function (u) { var x = cos(u * PI2), y = sin(u * PI2) * t; return [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)]; }, n, r); },
    雙環: function (n, r) { var a = r() * 3; return curve(function (u, i) { var s = i % 2 ? 1 : -1, x = cos(u * PI2), y = sin(u * PI2) * .3, b = a + s * .7; return [x * cos(b) - y * sin(b), x * sin(b) + y * cos(b)]; }, n, r); },
    心: function (n, r) { return curve(function (u, i) { var t = u * PI2, k = i % 3 ? 1 : .6; return [pow(sin(t), 3) * k, (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) / 16 * k]; }, n, r); },
    星: function (n, r) { return curve(poly(ngon(5 + (r() * 3 | 0), r(), .42), 1), n, r); },
    螺旋: function (n, r) { var k = 2 + (r() * 4 | 0), w = 1 + r() * 1.5; return curve(function (u, i) { var a = i % k / k * PI2 + u * PI2 * w; return [cos(a) * u, sin(a) * u]; }, n, r); },
    蝴蝶: function (n, r) { return curve(function (u) { var t = u * PI2 * 6, k = (Math.exp(cos(t)) - 2 * cos(4 * t) - pow(sin(t / 12), 5)) / 3.4; return [sin(t) * k, cos(t) * k]; }, n, r, .02); },
    玫瑰線: function (n, r) { var k = 2 + (r() * 6 | 0) + (r() > .5 ? .5 : 0); return curve(function (u) { var t = u * PI2 * 2, m = cos(k * t); return [cos(t) * m, sin(t) * m]; }, n, r); },
    椰子: function (n, r) { var k = 7 + (r() * 6 | 0), s = r(); return curve(function (u, i) { var a = i % k / k * PI2 + s, m = .15 + .85 * u; return [cos(a) * m, sin(a) * m + .12]; }, n, r, .05); },
    柳: function (n, r) { return sphere(n, r, .35).map(function (p) { return [p[0] * .8, abs(p[1]) * .7 - .1]; }); },
    方: function (n, r) { return curve(poly(ngon(4, r()), 1), n, r); },
    立方體: function (n, r) { var v = [], e = []; for (var i = 0; i < 8; i++) v.push([(i & 1) - .5, (i >> 1 & 1) - .5, (i >> 2 & 1) - .5].map(function (x) { return x * 1.25; })); for (i = 0; i < 8; i++) [1, 2, 4].forEach(function (b) { if (!(i & b)) e.push([i, i | b]); }); return lines(wire(v, e, r))(n, r); },
    八面體: function (n, r) { var v = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], e = []; for (var i = 0; i < 6; i++) for (var j = i + 1; j < 6; j++) if ((i ^ 1) !== j) e.push([i, j]); return lines(wire(v, e, r))(n, r); },
    原子: function (n, r) { return curve(function (u, i) { if (i % 8 === 0) return [(r() - .5) * .25, (r() - .5) * .25]; var a = i % 3 * PI2 / 6, x = cos(u * PI2 * 7), y = sin(u * PI2 * 7) * .28; return [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)]; }, n, r); },
    利薩如: function (n, r) { var a = 2 + (r() * 4 | 0), b = a + 1, d = r() * 3; return curve(function (u) { return [sin(a * u * PI2 + d), sin(b * u * PI2)]; }, n, r); },
    新月: function (n, r) { return sphere(n * 2.2, r, 0).filter(function (p) { var d = p[0] - .42; return d * d + p[1] * p[1] > .62 && p[0] * p[0] + p[1] * p[1] < 1; }); },
    花瓣: function (n, r) { var k = 5 + (r() * 5 | 0); return curve(function (u, i) { var t = u * PI2, m = (.55 + .45 * abs(cos(t * k / 2))) * (i % 4 ? 1 : .4); return [cos(t) * m, sin(t) * m]; }, n, r); },
    土星: function (n, r) { return sphere(n * .55, r, .9).map(function (p) { return [p[0] * .5, p[1] * .5]; }).concat(curve(function (u) { var x = cos(u * PI2) * 1.1, y = sin(u * PI2) * .28; return [x * .94 - y * .34, x * .34 + y * .94]; }, n * .45 | 0, r)); },
    無限: function (n, r) { return curve(function (u) { var t = u * PI2, d = 1 + sin(t) * sin(t); return [1.2 * cos(t) / d, 1.2 * sin(t) * cos(t) / d]; }, n, r, .05); },
    萬花尺: function (n, r) { var k = 3 + (r() * 7 | 0), d = .3 + r() * .5; return curve(function (u) { var t = u * PI2; return [(cos(t) + d * cos(k * t)) / (1 + d), (sin(t) - d * sin(k * t)) / (1 + d)]; }, n, r, .02); },
    雙股螺旋: function (n, r) { return curve(function (u, i) { var x = u * 2.4 - 1.2; if (i % 5 === 0) { x = Math.round(x * 6) / 6; return [x, sin(x * 6) * .4 * (r() * 2 - 1)]; } return [x, sin(x * 6) * .4 * (i % 2 ? 1 : -1)]; }, n, r); },
    雪花: function (n, r) { var s = [], q = .35 + r() * .3; for (var i = 0; i < 6; i++) { var a = i * PI2 / 6, c = cos(a), d = sin(a); s.push([0, 0, c, d]); [-1, 1].forEach(function (k) { var b = a + k * .9; s.push([c * q, d * q, c * q + cos(b) * .33, d * q + sin(b) * .33]); s.push([c * .75, d * .75, c * .75 + cos(b) * .2, d * .75 + sin(b) * .2]); }); } return lines(s)(n, r); },
    笑臉: function (n, r) { return curve(function (u, i) { var k = i % 6; if (k < 3) return [cos(u * PI2), sin(u * PI2)]; if (k === 3) return [-.35 + (r() - .5) * .16, .3 + (r() - .5) * .28]; if (k === 4) return [.35 + (r() - .5) * .16, .3 + (r() - .5) * .28]; var a = Math.PI * (1.15 + .7 * r()); return [cos(a) * .6, sin(a) * .6]; }, n, r); },
    台灣: function (n, r) { var v = [[121.55, 25.3], [122, 25.02], [121.85, 24.75], [121.6, 24.0], [121.35, 23.1], [120.9, 22.5], [120.85, 21.92], [120.7, 22.0], [120.6, 22.4], [120.25, 22.65], [120.05, 23.1], [120.15, 23.7], [120.5, 24.3], [120.9, 24.9], [121.1, 25.1]].map(function (p) { return [(p[0] - 121.02) * .62, (p[1] - 23.6) * .68]; }); return curve(poly(v, 1), n, r, .03); },
    魚: function (n, r) { return curve(function (u) { var t = u * PI2; return [cos(t) - sin(t) * sin(t) / 1.41 + .2, cos(t) * sin(t) * 1.1]; }, n, r, .04); },
    渦輪: function (n, r) { var k = 5 + (r() * 6 | 0); return curve(function (u, i) { var a = i % k / k * PI2 + u * u * 2.2, m = .3 + .7 * u; return [cos(a) * m, sin(a) * m]; }, n, r); },
    十字: function (n, r) { return sphere(n, r, .2).map(function (p) { return r() > .5 ? [p[0] * 1.1, p[1] * .1] : [p[0] * .1, p[1] * 1.1]; }); },
    網格: function (n, r) { var k = 4 + (r() * 4 | 0); return curve(function () { return [(r() * k + .5 | 0) / k * 2 - 1, (r() * k + .5 | 0) / k * 2 - 1]; }, n, r, .05); },
    皇冠: function (n, r) { return curve(poly([[-1, -.6], [-1, .6], [-.5, 0], [0, .8], [.5, 0], [1, .6], [1, -.6]], 1), n, r); },
    音符: function (n, r) { return curve(function (u, i) { var k = i % 5; if (k < 2) { var s = k ? .45 : -.55, a = r() * PI2, m = sqrt(r()); return [s + cos(a) * .24 * m, -.7 + sin(a) * .18 * m + (k ? .15 : 0)]; } if (k === 2) return [-.32, -.7 + r() * 1.4]; if (k === 3) return [.68, -.55 + r() * 1.4]; var q = r(); return [-.32 + q, .7 + q * .15 - (r() > .5 ? .12 : 0)]; }, n, r); },
    閃電: function (n, r) { return curve(poly([[.2, 1], [-.5, -.05], [0, -.05], [-.25, -1], [.55, .2], [.05, .2], [.5, 1]], 1), n, r); },
    柏拉圖: function (n, r) { var g = 1.618, v = [], e = []; [[0, 1, g], [1, g, 0], [g, 0, 1]].forEach(function (b) { for (var s = 0; s < 4; s++) { var k = 0; v.push(b.map(function (x) { return x === 0 ? 0 : x * ((s >> k++) & 1 ? 1 : -1) * .53; })); } }); for (var i = 0; i < 12; i++) for (var j = i + 1; j < 12; j++) { var d = Math.hypot(v[i][0] - v[j][0], v[i][1] - v[j][1], v[i][2] - v[j][2]); if (d < 1.1) e.push([i, j]); } return lines(wire(v, e, r))(n, r); }
  };
  var names = Object.keys(F), list = [], r = rng(20270101), deck = [];
  function draw() { if (!deck.length) { deck = names.slice(); for (var i = deck.length - 1; i > 0; i--) { var j = r() * (i + 1) | 0, x = deck[i]; deck[i] = deck[j]; deck[j] = x; } } return deck.pop(); }
  function hsl(h, s, l) { h = (h % 1 + 1) % 1; var f = function (n) { var k = (n + h * 12) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return [f(0), f(8), f(4)]; }
  function add(t, o) {
    var h = r(), sc = .4 + r() * .5, warm = t < 20 || t > 288;
    if (warm) h = .02 + r() * .1;
    list.push(Object.assign({ t: t, x: r() * 1.7 - .85, y: -.05 + r() * .75, rad: sc, f: null, name: draw(), n: 480 + r() * 520 | 0, seed: r() * 1e9 | 0, g: .035 + r() * .06, drag: 1.7 + r() * 1.8, life: 1.7 + r() * 1.7, tr: .012 + r() * .035, tw: r() < .35 ? 1 : 0,
      c1: hsl(h, 1, .62), c2: hsl(h + (warm ? .04 : .1 + r() * .5), 1, .55), c3: hsl(h + (warm ? .08 : r()), .9, .78) }, o || {}));
  }
  for (var t = .9; t < 297;) {
    var local = t % 60, act = t / 60 | 0; add(t);
    var gap = .66 - act * .06; if (local > 52) gap *= .4; if (t > 285) gap = .17;
    t += gap * (.45 + r() * 1.1);
  }
  [[-.55, .3], [0, .55], [.55, .3], [-.8, -.1], [.8, -.1]].forEach(function (p, i) { add(i * .07, { x: p[0], y: p[1], rad: .62, n: 850, life: 3.2, name: ['菊', '牡丹', '柳', '環', '椰子'][i] }); });
  [[8, '2027'], [27, '新年快樂'], [46, '台灣'], [73, '發'], [97, '平安'], [121, '健康'], [148, '自由'], [173, '好運'], [199, '開心'], [226, '有錢'], [252, '順利'], [286, '2027'], [292, '新年快樂']].forEach(function (w, i) {
    add(w[0], { f: text(w[1]), name: w[1], x: (i % 3 - 1) * .22, y: .22 + (i % 2) * .12, rad: .5 + (i % 4) * .045, n: 1700, g: .014, drag: 3.2, life: 4, tr: .008, tw: i % 2 });
  });
  list.sort(function (a, b) { return a.t - b.t; });
  return { list: list, points: function (s) {
    var q = rng(s.seed), p = (s.f || F[s.name])(s.n | 0, q), a = new Float32Array(p.length * 3), rt = s.f || s.name === '台灣' || s.name === '笑臉' || s.name === '音符' || s.name === '皇冠' ? 0 : (q() - .5) * .9, c = cos(rt), d = sin(rt);
    p.forEach(function (v, i) { a[i * 3] = v[0] * c - v[1] * d; a[i * 3 + 1] = v[0] * d + v[1] * c; a[i * 3 + 2] = q(); }); return a;
  } };
})();
