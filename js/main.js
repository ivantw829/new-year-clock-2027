(function () {
  var $ = function (i) { return document.getElementById(i); }, two = function (n) { return String(n).padStart(2, '0'); }, B = document.body;
  var count = $('count'), ms = $('ms'), fin = $('final'), last = performance.now(), step = 16, secShown = '', finN = -1, head = '', statusAt = 0;
  function digits(el, s) { while (el.children.length < s.length) el.append(document.createElement('i')); while (el.children.length > s.length) el.lastChild.remove(); for (var i = 0; i < s.length; i++) { var c = el.children[i]; if (c.textContent !== s[i]) { c.textContent = s[i]; c.className = s[i] === ':' ? 'c' : 'fire'; } } }
  function big(n) {
    fin.textContent = ''; if (!n) return; var b = document.createElement('b'); b.className = 'fire'; b.textContent = n; fin.append(b);
    b.animate([{ transform: 'scale(1.7) rotate(' + (n % 2 ? 5 : -5) + 'deg)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .16 }, { transform: 'scale(.94)', opacity: 1, offset: .75 }, { transform: 'scale(.6)', opacity: 0 }], { duration: 1000, easing: 'ease-out', fill: 'both' }); Sound.tick(n);
  }
  function setHead(k) { if (head === k) return; head = k; $('head').innerHTML = k === 'after' ? '<b>2027</b><span>已經開始</span>' : '<span>距離</span><b>2027</b><span>還有</span>'; $('tag').textContent = k === 'after' ? '2027 新年快樂' : ''; }
  /* 倒數期間每過一分鐘：換配色、換陣型、換素材、標題報時 */
  var mLast = null, mTimer, mPops = [], PAL = [['#ffb04f', '#fb7d2c', '#ee4a1c'], ['#ffd1e6', '#ff5fa2', '#d3126a'], ['#c9fff4', '#2fd6c3', '#0a7f9c'], ['#fff3a0', '#ffc21a', '#f07a00'], ['#ead0ff', '#b46bff', '#6a22d9'], ['#e4ffb0', '#8fe03a', '#1f9a4d'], ['#cfe6ff', '#4d9bff', '#1c3fe0'], ['#ffd9b8', '#ff6b57', '#c4122f']];
  function minute(m) {
    if (m < 1) return; var c = PAL[m === 1 ? 0 : m % 8], h = $('head'); document.documentElement.style.setProperty('--fire', 'linear-gradient(180deg,' + c[0] + ' 8%,' + c[1] + ' 55%,' + c[2] + ' 100%)');
    Art.burst($('minute'), 100 + m, 9000, 0, .8); Sound.minute(m); clearTimeout(mTimer); mPops.forEach(clearTimeout); mPops = [];
    for (var z = 0; z < 9; z++) mPops.push(setTimeout(function (z) { var r = function (n) { var v = Math.sin((m * 9 + z) * 12.9 + n * 7.3) * 43758.5; return v - Math.floor(v); }, x = (z % 2 ? 1 : -1) * (.45 + .45 * r(1)), y = -.3 + 1 * r(2); Art.pops($('minute'), x, y, .45 + .4 * r(3), m * 31 + z); Sound.boom(x, .5); }, 200 + z * 700, z)); head = 'min'; h.innerHTML = '<span>只剩</span><b>' + m + '</b><span>分鐘</span>';
    [].forEach.call(h.children, function (s, i) { s.style.display = 'inline-block'; s.animate([{ transform: 'translateY(' + (m % 2 ? -1 : 1) * 60 + 'vh) rotate(' + (m % 5 - 2) * 40 + 'deg) scale(' + (m % 3 ? 2.5 : .1) + ')', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 800, delay: i * 110, fill: 'both', easing: 'cubic-bezier(.2,1.3,.35,1)' }); });
    mTimer = setTimeout(function () { $('minute').textContent = ''; if (head === 'min') head = ''; }, 9100);
  }
  window.__minute = minute;
  addEventListener('keydown', function (e) { if (e.key === 'm' || e.key === 'M') minute(1 + Math.floor(Math.random() * 59)); });
  function loop(f) {
    requestAnimationFrame(loop); var dt = f - last; last = f; if (dt > 4 && dt < 60) step += (dt - step) * .05;
    var real = Clock.TARGET - Clock.real();
    if (Clock.isDemo() && real < 15000 && real > -300000) endDemo();              // 真正的午夜優先
    var now = Clock.now() + step, left = Clock.TARGET - now, t = -left / 1000;    // 補上一格畫面的顯示延遲
    if (Clock.isDemo() && t >= 300) { endDemo(); return; }
    var tw = new Date(now + 288e5), clock = two(tw.getUTCHours()) + ':' + two(tw.getUTCMinutes()) + ':' + two(tw.getUTCSeconds());
    var n = left > 0 && left <= 10000 ? Math.ceil(left / 1000) : 0; if (n !== finN) { finN = n; big(n); B.classList.toggle('ten', n > 0); }
    if (t >= 0 && t < 300) { if (t < 1) document.documentElement.style.removeProperty('--fire'); if (head === 'min') { head = ''; $('minute').textContent = ''; mPops.forEach(clearTimeout); }
      Show.frame(t, dt); $('s-clock').textContent = tw.getUTCFullYear() + '.' + two(tw.getUTCMonth() + 1) + '.' + two(tw.getUTCDate()) + ' ' + clock;
      var r = Math.ceil(300 - t); $('s-left').textContent = (r / 60 | 0) + ':' + two(r % 60); return;
    }
    var mm = Math.floor(left / 60000); if (left > 0 && mLast !== null && mm < mLast && mLast - mm === 1) minute(mm + 1); mLast = left > 0 ? mm : null;
    Show.stop(); if (head !== 'min' || left <= 0) setHead(left > 0 ? 'before' : 'after');
    var a = Math.abs(left), s = Math.floor(a / 1000), h = Math.floor(s / 3600); count.classList.toggle('long', h > 99);
    digits(count, two(h) + ':' + two(Math.floor(s / 60) % 60) + ':' + two(s % 60)); digits(ms, String(Math.floor(a % 1000)).padStart(3, '0'));
    if (clock !== secShown) { secShown = clock; $('now').textContent = clock; document.title = (left > 0 ? count.textContent + ' 後 2027' : '2027 新年快樂'); }
    if (f - statusAt > 500) { statusAt = f; $('sync').textContent = Clock.status(); }
  }
  /* 按鈕 */
  var lock; async function awake() { try { lock = await navigator.wakeLock.request('screen'); } catch (e) {} }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) awake(); }); awake();
  function snd(v) { Sound.toggle(v); $('b-sound').textContent = '音效：' + (v ? '開' : '關'); $('b-sound').setAttribute('aria-pressed', v); }
  var touched = false; addEventListener('pointerdown', function (e) { if (!touched && !e.target.closest('#b-sound')) snd(true); touched = true; awake(); });
  $('b-sound').onclick = function () { snd(!Sound.on); };
  $('b-full').onclick = function () { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); };
  function endDemo() { Clock.demo(null); Show.stop(); $('demo').hidden = true; $('b-demo').textContent = '彩排'; finN = -1; }
  function demo(s) { Show.stop(); Clock.demo(s); $('demo').hidden = false; $('b-demo').textContent = '結束彩排'; finN = -1; }
  $('b-demo').onclick = function () { Clock.isDemo() ? endDemo() : demo(-11); };
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && Clock.isDemo()) endDemo(); });
  var q = new URLSearchParams(location.search).get('t'); if (q !== null && isFinite(+q)) demo(+q); window.__demo = demo;
  /* 游標閒置時藏起控制列、背景視差 */
  var idle, imgs = document.querySelectorAll('[data-d]'); addEventListener('pointermove', function (e) { B.classList.remove('idle'); clearTimeout(idle); idle = setTimeout(function () { B.classList.add('idle'); }, 2500); var x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; imgs.forEach(function (i) { i.style.setProperty('--x', x * i.dataset.d + 'px'); i.style.setProperty('--y', y * i.dataset.d + 'px'); }); }); idle = setTimeout(function () { B.classList.add('idle'); }, 2500);
  /* 本機展示：檔案一改就自動重載；倒數最後 30 秒到特效結束不重載 */
  if (location.hostname === '127.0.0.1') { var ver; setInterval(async function () { try { var v = await (await fetch('/__version', { cache: 'no-store' })).text(), l = Clock.TARGET - Clock.real(); if (ver === undefined) ver = v; if (v !== ver && !(l < 30000 && l > -301000) && !Clock.isDemo()) location.reload(); } catch (e) {} }, 1500); }
  requestAnimationFrame(loop);
})();
