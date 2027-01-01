/* 全部即時合成：倒數滴答、煙火爆炸、五分鐘不循環的電子樂 */
window.Sound = (function () {
  var C, out, noise, on = false, next = -1, mode = '';
  var R = function (n) { var x = Math.sin(n * 91.17 + 4.7) * 43758.5453; return x - Math.floor(x); };
  function init() {
    if (C) return; C = new (window.AudioContext || window.webkitAudioContext)();
    var cp = C.createDynamicsCompressor(); cp.threshold.value = -16; cp.ratio.value = 9; out = C.createGain(); out.gain.value = .75; out.connect(cp); cp.connect(C.destination);
    noise = C.createBuffer(1, C.sampleRate * 2, C.sampleRate); var d = noise.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function env(at, peak, dur, dst, atk) { var g = C.createGain(); atk = atk || .004; g.gain.setValueAtTime(.0001, at); g.gain.linearRampToValueAtTime(peak, at + atk); g.gain.exponentialRampToValueAtTime(.0001, at + atk + dur); g.connect(dst || out); return g; }
  function osc(type, f, at, dur, peak, f2, dst, atk, det) { var o = C.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, at); if (f2) o.frequency.exponentialRampToValueAtTime(f2, at + dur * .6); if (det) o.detune.value = det; o.connect(env(at, peak, dur, dst, atk)); o.start(at); o.stop(at + dur + (atk || 0) + .05); }
  function hiss(at, dur, peak, type, f, f2, pan) { var s = C.createBufferSource(), b = C.createBiquadFilter(), p = C.createStereoPanner(); s.buffer = noise; b.type = type; b.frequency.setValueAtTime(f, at); if (f2) b.frequency.exponentialRampToValueAtTime(f2, at + dur); p.pan.value = pan || 0; p.connect(out); s.connect(b); b.connect(env(at, peak, dur, p)); s.start(at, Math.random()); s.stop(at + dur + .1); }
  var hz = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };
  var PROG = [[0, 5, 7, 3], [0, 8, 3, 10], [0, 3, 8, 7], [0, 10, 8, 5], [0, 7, 8, 5], [0, 5, 3, 7]], PENT = [0, 3, 5, 7, 10, 12, 15, 17, 19];
  function step(n, at) {                                  // n：第幾個十六分音符，每步 0.125 秒
    var sc = n / 80 | 0, s16 = n % 16, bar = n / 16 | 0, act = n / 480 | 0, root = 45 + [0, 3, 5, -2, 2, 7][(sc * 5 + act) % 6], ch = PROG[(sc + act) % 6][bar % 4], brk = n % 480 > 432 && n % 480 < 464;
    if (s16 % 4 === 0 && !brk) { osc('sine', 150, at, .28, .75, 42); }
    if (s16 % 8 === 4 && !brk) hiss(at, .16, .28, 'bandpass', 1900);
    if (R(n + 7) < .45 + act * .1) hiss(at, .045, .09, 'highpass', 8000, 0, R(n) - .5);
    if (s16 % 4 === 2 || R(n * 3) < .25) osc(sc % 2 ? 'square' : 'sawtooth', hz(root - 12 + ch), at, .15, .11);
    if (s16 === 0) [0, 7, 12, sc % 2 ? 15 : 16, 19].forEach(function (k, i) { var f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900 + 2200 * (n % 80 / 80); f.connect(out); osc('sawtooth', hz(root + 12 + ch + (k === 16 ? 15 : k)), at, 1.9, .035, 0, f, .08, (i - 2) * 6); });
    if (R(n * 1.7 + sc * 13) < .5 + .08 * act) osc(['triangle', 'square', 'sine', 'sawtooth'][sc % 4], hz(root + 24 + PENT[R(n * 2.3 + 1) * PENT.length | 0]), at, .2 + R(n) * .25, sc % 4 % 2 ? .035 : .08);
    if (brk) hiss(at, .1, .02 + .16 * (n % 480 - 432) / 32, 'highpass', 1500 + 100 * (n % 480 - 432));
  }
  return {
    get on() { return on; },
    toggle: function (v) { on = v; init(); if (on) C.resume(); else C.suspend(); next = -1; },
    tick: function (n) { if (!on) return; var a = C.currentTime + .005; osc('sine', n <= 3 ? 1320 : 880, a, .22, .5); hiss(a, .05, .3, 'highpass', 3000); osc('sine', 90, a, .35, .6, 45); },
    minute: function (m) { if (!on) return; var a = C.currentTime + .02; for (var i = 0; i < 9; i++) osc(['triangle', 'sine', 'square'][m % 3], hz(57 + m % 7 + PENT[(i * (1 + m % 4) + m) % 9]), a + i * (.08 + m % 5 * .015), .5, m % 3 === 2 ? .06 : .18); hiss(a, 1.2, .12, 'highpass', 2500, 9000); },
    zero: function () { if (!on) return; var a = C.currentTime + .005; osc('sine', 120, a, 2.4, 1, 26); hiss(a, 3, .8, 'lowpass', 6000, 90); },
    boom: function (x, size) { if (!on) return; var a = C.currentTime + .005; hiss(a, .5 + size, .16 + size * .28, 'lowpass', 1500, 70, Math.max(-1, Math.min(1, x))); osc('sine', 95, a, .4, .22 + size * .2, 34); for (var i = 0; i < 5; i++) hiss(a + .35 + Math.random() * .8, .025, .06, 'highpass', 4500, 0, x); },
    run: function (t) {                                   // t：午夜後秒數
      if (!on || t < 0 || t > 298) { next = -1; return; }
      var ahead = document.hidden ? 1.6 : .3, k = Math.ceil(t / .125); if (next < k) next = k;
      while (next * .125 < t + ahead) { if (next * .125 > .6) step(next, C.currentTime + next * .125 - t + .005); next++; }
    }
  };
})();
