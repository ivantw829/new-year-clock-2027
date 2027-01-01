/* 美術素材與陣型：15 種陣型兩兩疊加，每一幕、每一分鐘的組合都不同 */
window.Art = (function () {
  var F = ['sakura', 'lotus', 'mum', 'sun', 'lily', 'hibiscus', 'dahlia', 'blue', 'rose', 'plum', 'teal', 'chrome', 'goldf'].map(function (n) { return 'f_' + n; });
  var O = ['2027', '2027c', 'fu', 'fa', 'le', 'disco', 'bell', 'flute', 'glasshour', 'gem', 'knot', 'knot2', 'star', 'heart', 'crown', '101', 'lantern', 'boba', 'cracker', 'gift', 'saturn', 'butterfly', 'moon', 'clock', 'sheep', 'popper', 'spring', 'blob'].map(function (n) { return 'o_' + n; });
  var OLD = ['peony', 'chrome-star', 'crystal', 'daisy', 'chrome', 'bubble', 'spark', 'glass', 'orb2', 'point', 'brain', 'thorn'];
  var src = function (n) { return OLD.indexOf(n) < 0 ? 'assets/art/' + n + '.webp' : 'assets/' + n + '.webp'; };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, keep = [];
  addEventListener('load', function () { F.concat(O).forEach(function (n, i) { ['', 'h_'].forEach(function (h) { setTimeout(function () { var m = new Image(); m.src = src(h + n); if (m.decode) m.decode().catch(function () {}); keep.push(m); }, 400 + i * 60); }); }); });
  var R = function (n) { var x = Math.sin(n * 78.233 + 3.1) * 43758.5453; return x - Math.floor(x); }, P2 = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  var up = function (a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, pop = function (x) { x = Math.max(0, Math.min(1, x)); return 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2); };
  /* 每個陣型：(第幾個, 總數, 進度 0–1, 亂數種子, 方向) → [x vw, y vh, 角度, 大小] */
  var FORM = [
    function (k, n, p, s, d) { var a = k / n * P2 + d * p * 3, r = 40 * up(0, .25, p) + 45 * up(.78, 1, p); return [cos(a) * r, sin(a) * r, d * p * 400, pop(p * 4) * (1 - up(.9, 1, p))]; },
    function (k, n, p, s, d) { var q = p * 1.5 - R(s + k) * .5, v = (R(s + k * 3) - .5) * 110; return [v * q, 60 - 330 * q + 330 * q * q, d * 500 * q + k * 40, q < 0 || q > 1 ? 0 : .7 + .6 * R(k + s)]; },
    function (k, n, p, s, d) { var q = p * 1.6 - R(s + k) * .6; return [(k / n - .5) * 112 + 6 * sin(q * 9 + k), -72 + 144 * q, d * 260 * q + k * 60, .6 + .7 * R(s + k * 2)]; },
    function (k, n, p, s, d) { var a = k / n * P2, m = Math.max(Math.abs(cos(a)), Math.abs(sin(a))), z = pop(p * 5 - (k / n) * 2) * (1 - up(.82, .98, p)); return [cos(a) / m * 47, sin(a) / m * 45, d * (90 * p + k * 50), 1.35 * z]; },
    function (k, n, p, s, d) { var q = p * 1.5 - k / n * .5, a = d * (q * 8 + k * .3); q = Math.max(0, q); return [cos(a) * q * 75, sin(a) * q * 75, a * 60, Math.min(1.5, q * 2.2)]; },
    function (k, n, p, s, d) { var row = k % 4, dir = row % 2 ? d : -d, x = ((k / n * 1 + p * .75) % 1) * 150 - 75; return [dir * x, (row - 1.5) * 29, dir * p * 360, .95 * up(0, .08, p) * (1 - up(.92, 1, p))]; },
    function (k, n, p, s, d) { var c = 7, x = k % c, y = Math.floor(k / c), rows = Math.ceil(n / c), z = pop(p * 5 - (x + y * 1.4) * .22) * (1 - up(.72, .9, p - (c - x) * .012)); return [(x - 3) * 15.5, (y - (rows - 1) / 2) * 88 / Math.max(1, rows - 1), d * 180 * (1 - z) + 25 * sin(p * 9 + k), z]; },
    function (k, n, p, s, d) { var q = (p * 1.8 + k / n) % 1, a = k * 2.39996 + d * q; return [cos(a) * 80 * q * q, sin(a) * 80 * q * q, d * q * 240, 2.3 * q * q * up(0, .1, p) * (1 - up(.9, 1, p))]; },
    function (k, n, p, s, d) { var o = k % 2, a = k / n * P2 + (o ? 1 : -1) * d * p * 4.2, x = cos(a) * (o ? 46 : 30), y = sin(a) * (o ? 14 : 40), t = d * .45; return [x * cos(t) - y * sin(t), x * sin(t) + y * cos(t), a * 57, (.75 + .35 * sin(a)) * up(0, .15, p) * (1 - up(.88, 1, p))]; },
    function (k, n, p, s, d) { var q = p * 1.7 - R(s + k) * .7, o = (R(s + k * 5) - .5) * 130; return [d * (-85 + 170 * q) + o * .3, -75 + 150 * q - o * .5, q * 700, .7 + .8 * R(k * 7 + s)]; },
    function (k, n, p, s, d) { return [(k / (n - 1) - .5) * 108, d * 34 * sin(k * .55 + p * 13) * up(0, .2, p), 30 * sin(p * 12 + k), pop(p * 5 - k / n * 1.5) * (1 - up(.85, 1, p + k / n * .1))]; },
    function (k, n, p, s, d) { var arm = k % 5, r = (Math.floor(k / 5) + 1) / Math.ceil(n / 5) * 58, a = arm / 5 * P2 + d * (p * 5 + r * .012); return [cos(a) * r, sin(a) * r, a * 57, (.55 + r / 75) * pop(p * 4 - r / 90) * (1 - up(.86, 1, p))]; },
    function (k, n, p, s, d) { var b = R(s + k) * .7, z = pop((p - b) * 9) * (1 - up(b + .2, b + .3, p)); return [(R(s + k * 3) - .5) * 98, (R(s + k * 7) - .5) * 92, d * 140 * (p - b), 1.5 * z]; },
    function (k, n, p, s, d) { var a = k / n * P2, r = 95 * (1 - up(0, .4, p)) + 16 + 110 * up(.62, 1, p); return [cos(a + d * p * 2) * r, sin(a + d * p * 2) * r, d * p * 720, 1.05 * up(0, .05, p)]; },
    function (k, n, p, s, d) { var l = k % 2 ? 1 : -1, c = 1 - up(0, .3, p) + up(.75, 1, p); return [l * (30 + 6 * (k % 3) * 1.4 + 48 * c), (Math.floor(k / 2) / Math.max(1, n / 2 - 1) - .5) * 96, l * d * (p * 160 + k * 30), 1.25]; }
  ];
  function put(box, f, names, n, size, s, d, dur, late) {
    for (var k = 0; k < n; k++) {
      var im = new Image(), fr = [], z = size * (.8 + .4 * R(s + k * 11)); im.src = src(names[k % names.length]); im.alt = ''; im.style.width = z + 'vmin'; im.style.height = z + 'vmin';
      for (var j = 0; j <= 30; j++) { var v = FORM[f](k, n, j / 30, s, d); fr.push({ transform: 'translate(-50%,-50%) translate(' + v[0].toFixed(2) + 'vw,' + v[1].toFixed(2) + 'vh) rotate(' + v[2].toFixed(1) + 'deg) scale(' + Math.max(0, v[3]).toFixed(3) + ')' }); }
      box.append(im); im.animate(fr, { duration: dur, delay: -late, fill: 'both' });
    }
  }
  function pick(s, n, from) { var a = [], i = 0; while (a.length < n && i < 99) { var x = from[Math.floor(R(s + i++ * 1.7) * from.length)]; if (a.indexOf(x) < 0) a.push(x); } return a; }
  function burst(box, i, dur, late, dense) {              // i：第幾幕（0–29）或 100＋剩餘分鐘
    box.textContent = ''; if (calm) return; var a = i % 15, b = (i * 7 + 4 + Math.floor(i / 15) * 3) % 15; if (a === b) b = (b + 5) % 15;
    var h = function (l, s) { return l.map(function (n, k) { return n.indexOf('_') === 1 && R(s + k * 5) < .35 ? 'h_' + n : n; }); }, d = R(i + 9) > .5 ? 1 : -1;
    put(box, a, h(pick(i * 13 + 1, 5, F), i), Math.round(21 * dense), 25, i * 17 + 2, d, dur, late);
    put(box, b, h([O[(i * 2) % 28], O[(i * 2 + 1 + Math.floor(i / 14)) % 28], O[(i * 5 + 9) % 28]], i + 50).concat(OLD[i % 12]), Math.round(10 * dense), 24, i * 29 + 5, -d, dur, late);
  }
  /* 素材煙火：從爆炸點噴出、減速、受重力落下。x,y 為 -1–1，rad 為半徑（半個畫面高＝1） */
  function pops(box, x, y, rad, seed) {
    if (calm || box.childElementCount > (window.Show && Show.ms > 19 ? 24 : 58)) return; var n = 10 + Math.floor(R(seed) * 6), two = pick(seed * 3 + 7, 2, R(seed + 2) < .6 ? F : O), rings = R(seed + 4) > .5, drop = 16 + 18 * R(seed + 6), dur = 1900 + 900 * R(seed + 8), asp = Math.min(1, innerWidth / innerHeight * .75);
    for (var k = 0; k < n; k++) {
      var im = new Image(), a = k / n * P2 + R(seed + 5), m = rad * 62 * asp * (rings ? (k % 2 ? 1 : .55) : .5 + .6 * R(seed + k)), z = (8 + 8 * R(seed + k * 3)) * (.7 + rad * .5), t = (R(seed + k * 9) - .5) * 900, fr = [];
      im.src = src((k % 5 === 4 ? 'h_' : '') + two[k % 2]); im.alt = ''; im.style.width = im.style.height = z + 'vmin';
      for (var j = 0; j <= 14; j++) { var q = j / 14, e = 1 - Math.exp(-4.2 * q); fr.push({ transform: 'translate(-50%,-50%) translate(' + (x * 50).toFixed(2) + 'vw,' + (-y * 50).toFixed(2) + 'vh) translate(' + (cos(a) * m * e).toFixed(2) + 'vh,' + (sin(a) * m * e + drop * q * q).toFixed(2) + 'vh) rotate(' + (t * e).toFixed(0) + 'deg) scale(' + (pop(q * 7) * (1 - up(.6, 1, q))).toFixed(3) + ')' }); }
      box.append(im); im.animate(fr, { duration: dur, fill: 'both' }).onfinish = (function (g) { return function () { g.remove(); }; })(im);
    }
  }
  return { burst: burst, pops: pops, all: F.concat(O) };
})();
