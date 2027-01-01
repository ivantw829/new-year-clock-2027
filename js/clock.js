/* 校時：伺服器只給到整秒，所以把每次取樣安排在「秒針快要跳」的瞬間，用二分法夾出誤差區間 */
window.Clock = (function () {
  var TARGET = Date.UTC(2026, 11, 31, 16, 0, 0);          // 台灣 2027-01-01 00:00:00
  var P = performance, off = Date.now() - P.now(), base = off, err = null, src = '', busy = false, last = 0, good = 0, shift = 0, tried = false;
  function real() { return P.now() + off; }
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, Math.max(0, ms)); }); };
  async function get(url) {
    var c = new AbortController(), k = setTimeout(function () { c.abort(); }, 4000), a = P.now();
    try { var r = await fetch(url, { cache: 'no-store', signal: c.signal, credentials: 'omit' }), b = P.now(); return { a: a, b: b, x: await r.text() }; }
    finally { clearTimeout(k); }
  }
  /* Marzullo 演算法：找出最多樣本同意的區間，少數異常樣本自動被排除 */
  function agree(iv) {
    var e = [], c = 0, best = 0, lo, hi; iv.forEach(function (v) { e.push([v[0], 1], [v[1], -1]); });
    e.sort(function (a, b) { return a[0] - b[0] || b[1] - a[1]; });
    for (var i = 0; i < e.length; i++) { c += e[i][1]; if (c > best) { best = c; lo = e[i][0]; hi = e[i + 1][0]; } }
    return { lo: lo, hi: hi, n: best };
  }
  async function cloudflare() {
    var iv = [], rtts = [], g = null, bad = 0;
    for (var i = 0; i < 16; i++) {
      var rtt = rtts.length ? rtts.slice().sort(function (a, b) { return a - b; })[rtts.length >> 1] : 80;
      if (g) {                                            // 讓請求在預測的跳秒瞬間抵達
        var mid = (g.lo + g.hi) / 2, k = Math.ceil((P.now() + mid + rtt / 2 + 30) / 1000);
        await wait(k * 1000 - mid - rtt / 2 - P.now());
      }
      var s; try { s = await get('https://www.cloudflare.com/cdn-cgi/trace'); } catch (e) { if (++bad > 3) throw e; continue; }
      var m = /ts=(\d+)(?:\.(\d+))?/.exec(s.x); if (!m) throw 0;
      var S = +m[1] * 1000 + (+((m[2] || '') + '000').slice(0, 3));
      iv.push([S - s.b, S + (S % 1000 ? 1 : 1000) - s.a]); rtts.push(s.b - s.a); g = agree(iv);
      if (i > 8 && g.hi - g.lo < 70) break;
    }
    if (!g || g.n < iv.length * .6) throw 0;
    window.__sync = { iv: iv.length, agree: g.n, rtt: rtts.map(Math.round), lo: g.lo, hi: g.hi };
    return { off: (g.lo + g.hi) / 2, err: (g.hi - g.lo) / 2, src: 'Cloudflare' };
  }
  async function timenow() {
    var best = null;
    for (var i = 0; i < 5; i++) {
      var s = await get('https://time.now/developer/api/timezone/Asia/Taipei'), S = Date.parse(JSON.parse(s.x).utc_datetime);
      if (!(S > 0)) throw 0;
      var r = { off: S - (s.a + s.b) / 2, err: (s.b - s.a) / 2, src: 'time.now' };
      if (!best || r.err < best.err) best = r;
    }
    return best;
  }
  async function sync() {
    if (busy) return; busy = true;
    var r = null;
    try { r = await cloudflare(); } catch (e) { try { r = await timenow(); } catch (e2) {} }
    var left = TARGET - real();
    if (r && err !== null && r.err > err * 1.6 && P.now() - good < 900000) r = null;   // 網路抖動時沿用較準的舊結果
    if (r && !(left < 8000 && left > -1000)) { good = P.now(); off = r.off; base = Date.now() - P.now(); err = r.err; src = r.src; }
    tried = true; last = P.now(); busy = false;
  }
  setInterval(function () {
    var d = Date.now() - P.now() - base;                  // 電腦睡眠或系統時間被改過
    var left = TARGET - real();
    if (Math.abs(d) > 250) { if (err === null) off += d; base += d; last = good = -1e9; }
    if (left < 32000 && left > -302000 && err !== null) return; // 最後半分鐘鎖定，不再調整
    var gap = P.now() - last;
    if (gap > (err === null || err > 45 ? 8000 : 120000) || (left < 60000 && left > 45000 && gap > 20000)) sync();
  }, 1000);
  last = -1e9; sync();
  return {
    TARGET: TARGET, real: real, sync: sync,
    now: function () { return real() + shift; },
    demo: function (sec) { shift = sec === null ? 0 : TARGET + sec * 1000 - real(); },
    isDemo: function () { return shift !== 0; },
    status: function () {
      if (err !== null) return '已用 ' + src + ' 伺服器校時，誤差 ±' + Math.max(1, Math.ceil(err)) + ' 毫秒內';
      return tried ? '連不到校時伺服器，暫時使用這台裝置的時間' : '正在校時';
    }
  };
})();
