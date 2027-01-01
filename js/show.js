window.Show = (function () {
  var box = document.getElementById('show'), cv = document.getElementById('gl'), words = document.getElementById('words'), props = document.getElementById('props');
  var gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var progs = [], post, pts, vao, fbo = [], q = .42, W, H, live = new Map(), cur = -1, avg = 16, fr = 0, XF = 1.3, prevT = -1, bad = [];
  var L = [['2027 新年快樂', '繁體中文'], ['明けましておめでとう', '日文'], ['Happy New Year', '英文'], ['새해 복 많이 받으세요', '韓文'], ['Bonne année', '法文'], ['Chúc mừng năm mới', '越南文'], ['Feliz Año Nuevo', '西班牙文'], ['สวัสดีปีใหม่', '泰文', 1], ['Frohes neues Jahr', '德文'], ['Selamat Tahun Baru', '印尼文'], ['Buon anno', '義大利文'], ['Manigong Bagong Taon', '菲律賓文'], ['С Новым годом', '俄文'], ['नया साल मुबारक', '印地文', 1], ['Szczęśliwego Nowego Roku', '波蘭文'], ['سنة جديدة سعيدة', '阿拉伯文', 1], ['Gott nytt år', '瑞典文'], ['Καλή χρονιά', '希臘文'], ['Feliz Ano Novo', '葡萄牙文'], ['Mutlu yıllar', '土耳其文'], ['Hyvää uutta vuotta', '芬蘭文'], ['Šťastný nový rok', '捷克文'], ['Heri ya mwaka mpya', '斯瓦希里文'], ['З Новим роком', '烏克蘭文'], ['Boldog új évet', '匈牙利文'], ['Gelukkig nieuwjaar', '荷蘭文'], ['La mulți ani', '羅馬尼亞文'], ['Sin-nî kiong-hí', '台語'], ['Hauʻoli Makahiki Hou', '夏威夷文'], ['2027，請多指教', '繁體中文']];
  var VS = '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0,1);}';
  var PV = `#version 300 es
precision highp float;layout(location=0) in vec3 q;uniform vec2 o;uniform float age,rad,gr,drag,life,tr,asp,px,tw;uniform vec3 c1,c2,c3;out vec3 v;
void main(){float k=float(gl_InstanceID),a=age-k*tr;gl_Position=vec4(9,9,0,1);gl_PointSize=1.;v=vec3(0);vec2 p;
if(age<0.){float u=1.+(age-k*.03)/1.1;if(q.z>.09||u<0.)return;float e=1.-(1.-u)*(1.-u);p=mix(vec2(o.x*.75,-1.1),o,e)+q.xy*.006;v=vec3(1.,.75,.4)*(1.-k/9.)*.5;gl_PointSize=px*2.6;}
else{float lf=life*(.7+.3*q.z);if(a<0.||a>lf)return;float f=1.-a/lf;p=o+q.xy*rad*(1.-exp(-a*drag))-vec2(0,gr*a*a);
vec3 c=mix(mix(c1,vec3(1),exp(-a*7.)),c2,smoothstep(.15,.7,a/lf));if(q.z>.78)c=c3;float t=1.-k/8.;
v=c*f*t*t*(1.-tw*.75*step(.45,a/lf)*step(.5,fract(q.z*37.+age*(5.+q.z*4.))));gl_PointSize=px*(5.2+3.8*q.z)*(.45+.55*t)*(.6+.4*f);}
gl_Position=vec4(p.x/1.,p.y,0,1);gl_Position.x=o.x+(p.x-o.x)/asp;if(age<0.)gl_Position.x=p.x;}`;
  var PF = '#version 300 es\nprecision highp float;in vec3 v;out vec4 O;void main(){float d=length(gl_PointCoord-.5)*2.;O=vec4(v*(exp(-d*d*4.)*1.5+exp(-d*d*30.)*1.6)*step(d,1.),1);}';
  function prog(v, f) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (s) { var h = gl.createShader(s[0]); gl.shaderSource(h, s[1]); gl.compileShader(h); gl.attachShader(p, h); }); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); return { p: p, u: null }; }
  function use(o, name) {
    if (o.bad) return false;
    if (!o.u) { if (!gl.getProgramParameter(o.p, gl.LINK_STATUS)) { o.bad = true; bad.push(name); console.error('SHADER ' + name, gl.getAttachedShaders(o.p).map(function (s) { return gl.getShaderInfoLog(s); }).join('') + gl.getProgramInfoLog(o.p)); return false; } o.u = {}; for (var i = 0, n = gl.getProgramParameter(o.p, gl.ACTIVE_UNIFORMS); i < n; i++) { var a = gl.getActiveUniform(o.p, i).name; o.u[a] = gl.getUniformLocation(o.p, a); } }
    gl.useProgram(o.p); return true;
  }
  function target(i) { var f = fbo[i] || (fbo[i] = { t: gl.createTexture(), f: gl.createFramebuffer() }); gl.bindTexture(gl.TEXTURE_2D, f.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, f.w = Math.max(8, W * q | 0), f.h = Math.max(8, H * q | 0), 0, gl.RGBA, gl.UNSIGNED_BYTE, null);[gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); });[gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); }); gl.bindFramebuffer(gl.FRAMEBUFFER, f.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, f.t, 0); }
  function size() { var d = Math.min(devicePixelRatio || 1, 1.5, 2048 / innerWidth); W = cv.width = Math.max(2, innerWidth * d | 0); H = cv.height = Math.max(2, innerHeight * d | 0); if (gl) { target(0); target(1); } }
  function setup() {
    if (!gl) return; progs = SCENES.map(function (s) { return prog(VS, GLSL_HEAD + s[2] + '\nvoid main(){vec2 p=(gl_FragCoord.xy*2.-R)/R.y;if(R.x<R.y)p*=1.25;O=vec4(clamp(scene(p,T),0.,4.),1);}'); });
    post = prog(VS, POST); pts = prog(PV, PF); vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    size(); var i = 0; (function warm() { if (i < progs.length) { if (cur < 0) scene(i, 1, 0, 8, 8); i++; setTimeout(warm, 120); } })(); // 先把每個場景畫一次，開演時不卡頓
  }
  function scene(i, t, slot, w, h) {
    var o = progs[i], f = fbo[slot]; if (!use(o, SCENES[i][0])) return; gl.bindVertexArray(vao); gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f.f); w = w || f.w; h = h || f.h; gl.viewport(0, 0, w, h); var c = SCENES[i][1].split(',');
    gl.uniform2f(o.u.R, w, h); gl.uniform1f(o.u.T, t); gl.uniform1f(o.u.B, calm ? 0 : Math.exp(-4 * (t * 2 % 1)) * .7); gl.uniform1f(o.u.N, Math.min(1, t / 10)); gl.uniform3f(o.u.uP, +c[0], +c[1], +c[2]); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function shells(t) {
    if (!use(pts, 'points')) return; var u = pts.u, asp = W / H; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    Fireworks.list.forEach(function (s, i) {
      var age = t - s.t, b = live.get(i); if (age < -1.15 || age > s.life) { if (b) { gl.deleteBuffer(b.b); gl.deleteVertexArray(b.v); live.delete(i); } return; }
      if (!b) { var a = Fireworks.points(s); b = { v: gl.createVertexArray(), b: gl.createBuffer(), n: a.length / 3 }; gl.bindVertexArray(b.v); gl.bindBuffer(gl.ARRAY_BUFFER, b.b); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); live.set(i, b); }
      if (age >= 0 && prevT < s.t && prevT >= 0 && age < .3) { Sound.boom(s.x, s.rad); if (!s.f) Art.pops(popBox, s.x, s.y, s.rad, i); }
      gl.bindVertexArray(b.v); gl.uniform2f(u.o, s.x, s.y); var pw = Math.min(1, asp * .75), v = { age: age, rad: s.rad * pw, gr: s.g, drag: s.drag, life: s.life, tr: s.tr, asp: asp, px: H / 620 * Math.max(.8, pw), tw: calm ? 0 : s.tw };
      for (var k in v) gl.uniform1f(u[k], v[k]);['c1', 'c2', 'c3'].forEach(function (k) { gl.uniform3fv(u[k], s[k]); }); gl.drawArraysInstanced(gl.POINTS, 0, b.n, 8);
    });
  }
  var R = function (n) { var x = Math.sin(n * 57.31 + 1.3) * 24634.6345; return x - Math.floor(x); };
  function enter(i, t0) {
    words.textContent = ''; props.textContent = ''; var l = L[i], p = document.createElement('p'), whole = l[2], big = i === 0 || i === 29, len = l[0].length, cjk = /[\u3040-\u9fff\uac00-\ud7af]/.test(l[0]);
    p.style.fontSize = 'min(' + Math.min(17, (cjk ? 86 : 150) / len) + 'vw,' + (big ? 27 : 22) + 'vh)'; p.style.transform = 'translateY(-50%) translateY(' + (big ? 0 : (R(i) - .5) * 34) + 'vh)'; if (l[1] === '阿拉伯文') p.dir = 'rtl';
    var parts = whole ? [l[0]] : l[0].split(/(\s+)/), n = 0, sx = (R(i + 40) - .5) * 160, sy = (R(i + 80) - .5) * 150, ro = (R(i + 120) - .5) * 300, sk = (R(i + 160) - .5) * 80, sz = .1 + R(i + 200) * 3.4, st = 25 + R(i + 240) * 70;
    parts.forEach(function (w) { if (/^\s+$/.test(w)) { p.append(' '); return; } var g = document.createElement('span'); g.style.whiteSpace = 'nowrap'; g.style.textShadow = 'none'; (whole ? [w] : Array.from(w)).forEach(function (c) {
      var s = document.createElement('span'); s.textContent = c; if (whole || (n + i) % 5 === 1 || c >= '0' && c <= '9') s.className = 'fire'; var d = Math.max(0, (i ? n * st : n * 12) - t0 * 1000), sg = i % 3 === 1 ? (n % 2 ? 1 : -1) : 1;
      if (t0 < 5) { s.animate([{ transform: calm ? 'none' : 'translate(' + sx * sg + 'vw,' + sy * sg + 'vh) rotate(' + ro * sg + 'deg) skewX(' + sk + 'deg) scale(' + sz + ')', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: i ? 900 + R(i + 9) * 600 : 420, delay: d, easing: 'cubic-bezier(.16,1.1,.3,1)', fill: 'both' });
        s.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: calm ? 'none' : 'translate(' + -sy * .5 * sg + 'vw,' + sx * .5 + 'vh) rotate(' + -ro * .6 + 'deg) scale(' + (3.6 - sz) + ')' }], { duration: 800, delay: 6800 - t0 * 1000 + n * 18, easing: 'ease-in', fill: 'forwards' }); } else s.style.opacity = 0;
      g.append(s); n++; }); p.append(g); }); words.append(p);
    Art.burst(props, i, 9800, t0 * 1000, innerWidth < 700 ? .6 : 1);
    document.getElementById('s-name').textContent = l[1];
  }
  var popBox = document.createElement('div'); popBox.id = 'pops'; props.after(popBox);
  addEventListener('resize', size); setup();
  return {
    bad: bad, get q() { return q; }, get ms() { return avg; },
    frame: function (t, dt) {
      if (box.hidden) { box.hidden = false; document.body.classList.add('showing'); prevT = t < .5 ? 0 : -1; if (t < .5) Sound.zero(); }
      var i = Math.min(29, t / 10 | 0), x = 0, lt = t - i * 10; if (i !== cur) { cur = i; enter(i, lt); }
      if (dt < 200) avg += (dt - avg) * .05; if (++fr > 25) { if (avg > 21 && q > .25) { q = Math.max(.25, q * Math.max(.6, 17 / avg)); size(); avg = 17; fr = 0; } else if (avg < 17.5 && fr > 300 && q < .55) { q = Math.min(.55, q * 1.06); size(); fr = 0; } }
      if (gl) {
        if (i < 29 && lt > 10 - XF) { x = (lt - 10 + XF) / XF; scene(i + 1, 0, 1); }                                   // 下一幕從第 0 秒的畫面接進來
        scene(i, lt, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.bindVertexArray(vao);
        if (use(post, 'post')) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, fbo[0].t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, fbo[1].t); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(post.u.a, 0); gl.uniform1i(post.u.b, 1); gl.uniform2f(post.u.R, W, H); gl.uniform1f(post.u.X, x); gl.uniform1f(post.u.K, i); gl.uniform1f(post.u.F, calm ? 0 : Math.exp(-t * 5.5) * .9); gl.drawArrays(gl.TRIANGLES, 0, 3); }
        shells(t);
      }
      prevT = t; box.style.opacity = t > 297 ? Math.max(0, (300 - t) / 3) : 1; Sound.run(t);
    },
    stop: function () { if (box.hidden) return; box.hidden = true; cur = -1; prevT = -1; document.body.classList.remove('showing'); words.textContent = props.textContent = popBox.textContent = ''; live.forEach(function (b) { gl.deleteBuffer(b.b); gl.deleteVertexArray(b.v); }); live.clear(); }
  };
})();
