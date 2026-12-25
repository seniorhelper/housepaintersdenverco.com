/* Raking light hero. The wall is a height field built here (roller stipple plus four flaws). A bar light
   skims it at a low angle: bumps shade and throw shadows from the height data, nothing is painted on. */
(function () {
  "use strict";
  var hero = document.querySelector(".rk"); if (!hero) { return; }
  var cv = hero.querySelector("canvas"), lamp = hero.querySelector(".rk-lamp"), count = hero.querySelector(".rk-count"), tip = hero.querySelector(".rk-tip");
  var tags = [].slice.call(hero.querySelectorAll(".rk-tag")), text = hero.querySelector(".rk-text"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" }); if (!gl) { hero.classList.add("still"); hero.querySelector("picture").innerHTML = '<img src="/images/hero/wall-lit.webp" alt="Illustration: a low work light showing roller lap marks, a missed patch, a nail pop and a drip">'; return; }
  var VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  var FS = [
    "precision highp float;uniform sampler2D M,F;uniform vec2 R;uniform float D;uniform vec3 L;uniform float B,A,G,T,FH,FX,FW;",
    "vec4 m(vec2 q){return texture2D(M,q/vec2(R.x,R.y-FH));}",
    "float hh(vec4 t){return t.b*8.-2.;}",
    "float n1(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}",
    "void main(){vec2 q=vec2(gl_FragCoord.x,0.)/D;q.y=R.y-gl_FragCoord.y/D;float wb=R.y-FH;",
    "vec3 warm=vec3(1.,.86,.64);vec3 cool=mix(vec3(.74,.86,1.),vec3(1.),A);vec3 c;",
    /* bar light, five points along it */
    "float lit=0.,rel=0.;vec2 qw=vec2(q.x,min(q.y,wb));vec4 t=m(qw);vec2 s=(t.rg*255.-128.)/127.;s=s*abs(s)*1.6;float h=hh(t);",
    "for(int i=0;i<5;i++){float f=float(i)/2.-1.;vec2 d=vec2(L.x,L.y+f*B)-qw;float r=length(d);vec2 u=d/max(r,1.);",
    "float cs=smoothstep(-.02,.22,u.x)*(.35+.65*max(u.x,0.));float tn=L.z/max(r,L.z*1.4);tn=max(tn,.075);",
    "float e=cs/(1.+pow(r/T,1.75))*smoothstep(3.,26.,r);",
    "float k=max(0.,1.+dot(-s,u)/tn*.62);k=k/(1.+.17*k)*1.17;",
    "float sh=1.;if(q.y<wb&&e>.01){float o=h+.18;for(int j=1;j<9;j++){float z=float(j);float w=z*z*.72+z*.6+n1(gl_FragCoord.xy+z)*1.6;if(w<r){float a=hh(m(qw+u*w))-(o+w*tn*1.15);sh=min(sh,1.-smoothstep(0.,.55,a));}}}",
    "lit+=e*.2;rel+=e*k*mix(.16,1.,sh)*.2;}",
    "if(q.y<wb){",
    "vec3 al=mix(vec3(.0125,.150,.123),vec3(.020,.176,.147),t.a*(.14+.66*G));",
    "float sky=1.+dot(s,vec2(.02,.05));float vg=mix(1.,.86+.2*smoothstep(R.x,0.,q.x),.6);",
    "float up=smoothstep(0.,60.,wb-q.y);",
    "c=al*cool*A*sky*vg*1.02*(.8+.2*up);",
    "c+=al*warm*G*rel*3.5+warm*G*pow(max(rel-lit*1.2,0.),1.6)*.020;",
    "}else{vec2 uv=vec2((q.x-FX)/FW,(q.y-wb)/FH);c=texture2D(F,vec2(clamp(uv.x,0.,1.),uv.y)).rgb;c=pow(c,vec3(2.2));",
    "float d=q.y-wb;float g=lit*exp(-d/140.);float side=smoothstep(R.x*1.0,R.x*.2,abs(q.x-L.x+T));c=c*cool*(A*1.02)+c*warm*G*(g*1.9+.10*side);}",
    "c=c*1.12;c=pow(c/(1.+c*.12),vec3(1./2.2));c+=(n1(gl_FragCoord.xy)-.5)/255.*1.6;gl_FragColor=vec4(c,1.);}"].join("\n");
  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { throw new Error(gl.getShaderInfoLog(o)); } return o; }
  var P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P, 0, "p"); gl.linkProgram(P); gl.useProgram(P); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  var U = {}; ["M", "F", "R", "D", "L", "B", "A", "G", "T", "FH", "FX", "FW"].forEach(function (n) { U[n] = gl.getUniformLocation(P, n); });
  function tex(unit) { var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (a) { gl.texParameteri(gl.TEXTURE_2D, a[0], a[1]); }); }
  tex(0); tex(1); gl.uniform1i(U.M, 0); gl.uniform1i(U.F, 1);

  /* ---------- the wall ---------- */
  var N = 512, tile = null, seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function blur(a, r) { /* wrapped box blur, three passes, close to a gaussian */
    var b = new Float32Array(N * N), w = 2 * r + 1, p, i, j, s, o, y;
    for (p = 0; p < 3; p++) {
      for (j = 0; j < N; j++) { o = j * N; s = 0; for (i = -r; i <= r; i++) { s += a[o + ((i + N) & 511)]; } for (i = 0; i < N; i++) { b[o + i] = s / w; s += a[o + ((i + r + 1) & 511)] - a[o + ((i - r + N) & 511)]; } }
      for (i = 0; i < N; i++) { s = 0; for (j = -r; j <= r; j++) { s += b[((j + N) & 511) * N + i]; } for (j = 0; j < N; j++) { y = j * N + i; a[y] = s / w; s += b[((j + r + 1) & 511) * N + i] - b[((j - r + N) & 511) * N + i]; } }
    }
    var v = 0; for (i = 0; i < N * N; i++) { v += a[i] * a[i]; } v = Math.sqrt(v / N / N); for (i = 0; i < N * N; i++) { a[i] /= v; } return a;
  }
  function noise(r) { var a = new Float32Array(N * N); for (var i = 0; i < a.length; i++) { a[i] = rnd() - 0.5; } return blur(a, r); }
  function stipple() { var a = noise(1), b = noise(2), c = noise(7), t = new Float32Array(N * N), v; for (var i = 0; i < t.length; i++) { v = b[i] + a[i] * 0.28; v = v > 0 ? v * 0.62 : v * 0.3; t[i] = (v * (0.8 + c[i] * 0.18)) * 0.42 + c[i] * 0.05; } return t; }
  function ss(a, b, x) { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function ga(x, s) { return Math.exp(-x * x / (2 * s * s)); }
  var W = 0, H = 0, wall = 0, fl = 0, spots = [], K = 1, x0 = 0, bs = 1;
  function plan() { /* where the flaws sit for this screen */
    var wide = W >= 860, L, T, w, h;
    var tb = text.getBoundingClientRect(), hb = hero.getBoundingClientRect();
    if (wide) { L = Math.max(tb.right - hb.left - 40, W * 0.5); T = 0; } else { L = 0; T = tb.bottom - hb.top; }
    w = W - L; h = wall - T; x0 = L; K = wide ? Math.min(1.25, W / 1366) : Math.min(0.78, 0.36 + h / 620);
    spots = wide ? [[L + w * 0.60, h * 0.27], [L + w * 0.30, h * 0.62], [L + w * 0.66, h * 0.70], [L + w * 0.22, h * 0.22]]
      : [[w * 0.64, T + h * 0.33], [w * 0.33, T + h * (h < 240 ? 0.68 : 0.71)], [w * 0.70, Math.min(T + h * 0.86, wall - 36)], [w * (h < 240 ? 0.13 : 0.25), T + h * 0.24]];
  }
  /* 0 lap marks, 1 missed patch, 2 nail pop, 3 drip */
  function bake() {
    if (!tile) { tile = stipple(); }
    bs = Math.min(1.35, Math.max(1, Math.min(window.devicePixelRatio || 1, 1.35))); while (W * bs * H * bs > 2.6e6) { bs *= 0.9; }
    var w = Math.round(W * bs), h = Math.round(wall * bs), hA = new Float32Array(w * h), mk = new Uint8Array(w * h), i, j, x, y, o, v, a, k, d, r, e;
    var q = spots, lap = q[0], mis = q[1], nail = q[2], dr = q[3], lw = 92 * K, ll = 104 * K;
    for (j = 0; j < h; j++) {
      y = j / bs; var tj = (Math.round(y * 0.98) & 511) * N;
      for (i = 0; i < w; i++) {
        x = i / bs; o = j * w + i; v = tile[tj + ((x * 0.98 + (y >> 9) * 131) & 511)]; a = 1; k = 0;
        /* long, faint roller lanes over the whole wall */
        d = ((x + 11 * Math.sin(y * 0.006)) % (lw * 1.55)) - 6; k += 0.20 * ga(d, 2.6);
        /* lap marks: fat edges left where one roller pass dried before the next */
        d = y - lap[1]; e = ss(ll * 1.25, ll * 0.7, Math.abs(d + 8 * Math.sin(x * 0.05)));
        if (e > 0) {
          var tl = d * 0.10 + 3 * Math.sin(y * 0.021), z = x - lap[0] - tl;
          for (var n = -1; n < 2; n++) { r = z - n * lw; k += e * (2.0 - 0.3 * Math.abs(n)) * ga(r - 1.5 * Math.sin(y * 0.09 + n), 2.3 * K); k += e * 0.7 * ss(0, 2, r) * ss(17 * K, 6, r); if (r > 0 && r < 17 * K) { a = 1 + 0.7 * e; } }
        }
        /* missed patch: the bare, smoother wall shows as a shallow step */
        var mx = (x - mis[0]) / (66 * K), my = (y - mis[1]) / (36 * K);
        if (mx * mx + my * my < 4) { d = Math.sqrt(mx * mx + my * my) + 0.13 * Math.sin(Math.atan2(my, mx) * 3 + 1) + 0.07 * Math.sin(Math.atan2(my, mx) * 7) + 0.05 * tile[(j & 511) * N + (i & 511)]; e = ss(1.03, 0.94, d); a *= 1 - 0.88 * e; k -= 1.5 * e; k += 0.9 * ga((d - 1.07) * 60 * K, 3); mk[o] = 255 * e; }
        /* nail pop: a dome, a cracked ring */
        r = Math.sqrt((x - nail[0]) * (x - nail[0]) + (y - nail[1]) * (y - nail[1])); e = 12.5 * K;
        if (r < e * 3) { d = r / e; k += 4.4 * Math.pow(Math.max(0, 1 - d * d), 0.75) + 0.8 * ga(d - 1.45, 0.42); var an = Math.atan2(y - nail[1], x - nail[0]); k -= 1.6 * ga((d - 1.04 - 0.05 * Math.sin(an * 5)) * e, 1.1) * ss(-0.5, 0.35, Math.sin(an - 0.5)); a *= d < 1.4 ? 0.55 : 1; }
        /* drip: a run that thins, then a bead */
        d = y - dr[1]; r = x - dr[0] - 1.6 * Math.sin(y * 0.045);
        if (Math.abs(r) < 26 && d > -62 * K && d < 74 * K) {
          e = ss(-60 * K, -14 * K, d) * ss(55 * K, 50 * K, d); var g = (3.4 + 2.2 * ss(0, -50 * K, d)) * K; k += 2.5 * e * Math.sqrt(Math.max(0, 1 - Math.pow(r / g / 1.5, 2)));
          var by = d - 50 * K, br = 7.4 * K, bb = 1 - (r * r) / (br * br) - Math.pow(by / (by > 0 ? br : br * 1.9), 2); if (bb > 0) { k = Math.max(k, 5 * Math.sqrt(bb)); a = 0.1; } if (e > 0.3 && Math.abs(r) < g * 1.4) { a = 0.15; }
        }
        hA[o] = v * a * 0.62 + k;
      }
    }
    var out = new Uint8Array(w * h * 4), sx, sy, l, u;
    for (j = 0; j < h; j++) { for (i = 0; i < w; i++) {
      o = j * w + i; l = i ? o - 1 : o; r = i < w - 1 ? o + 1 : o; u = j ? o - w : o; d = j < h - 1 ? o + w : o;
      sx = (hA[r] - hA[l]) * 0.5 * bs / 1.6; sy = (hA[d] - hA[u]) * 0.5 * bs / 1.6;
      sx = (sx < 0 ? -1 : 1) * Math.sqrt(Math.min(1, Math.abs(sx))); sy = (sy < 0 ? -1 : 1) * Math.sqrt(Math.min(1, Math.abs(sy)));
      o *= 4; out[o] = 128 + sx * 127; out[o + 1] = 128 + sy * 127; out[o + 2] = Math.max(0, Math.min(255, (hA[o >> 2] + 2) / 8 * 255)); out[o + 3] = mk[o >> 2];
    } }
    gl.activeTexture(gl.TEXTURE0); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, out);
  }

  /* ---------- state ---------- */
  var x = 0, y = 0, tx = 0, ty = 0, A = 1, G = 0, on = false, mode = "wait", t0 = 0, last = 0, raf = 0, seen = true, grab = null, dpr = 1, lh = 0, half = 0, found = [0, 0, 0, 0], nf = 0, dirty = true;
  function dims() {
    W = hero.clientWidth; H = hero.clientHeight; var wide = W >= 860;
    lh = wide ? Math.min(330, Math.max(250, H * 0.46)) : Math.min(210, H * 0.3); half = lh * 0.262;
    fl = wide ? Math.max(84, Math.min(H * 0.17, W * 0.092)) : 50; wall = H - fl;
    dpr = Math.min(1.5, window.devicePixelRatio || 1); while (W * H * dpr * dpr > 2.6e6) { dpr *= 0.93; }
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); gl.viewport(0, 0, cv.width, cv.height);
    lamp.style.height = lh + "px"; plan(); bake();
    tags.forEach(function (t, i) { var s = spots[i], up = i === 3 ? -(70 * K) : i === 0 ? 0 : (i === 1 ? 46 : 26) * K; t.style.left = s[0] - (i === 0 && H < 540 && W < 860 ? 62 : 0) + "px"; var b = i === 2, ty0 = s[1] + (i === 0 ? 118 * K : i === 3 ? 74 * K : up); if (b) { t.classList.add("over"); ty0 = s[1] - 24 * K - 32; } t.style.top = Math.min(ty0, wall - 34) + "px"; });
    dirty = true;
  }
  function box() { var wide = W >= 860; return wide ? [x0 + 140, W - 112, lh * 0.38, wall - lh * 0.5] : [W * 0.36, W - 24, spots[3][1] + 4, wall - lh * 0.40]; }
  function hold() { var b = box(); tx = Math.max(b[0], Math.min(b[1], tx)); ty = Math.max(b[2], Math.min(b[3], ty)); }
  function paint() {
    var u = U, wide = W >= 860; gl.uniform2f(u.R, W, H); gl.uniform1f(u.D, cv.width / W); gl.uniform3f(u.L, x - lh * 0.056, y, 15 * K); gl.uniform1f(u.B, half); gl.uniform1f(u.A, A); gl.uniform1f(u.G, G); gl.uniform1f(u.T, wide ? 175 * K : 145);
    gl.uniform1f(u.FH, fl); var fw = wide ? W * 1.0 : fl / 0.19; if (wide) { fw = fl / 0.19 > W ? fl / 0.19 : W; } gl.uniform1f(u.FW, fw); gl.uniform1f(u.FX, W - fw * (wide ? 1 : 1.0));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    /* the sprite's bar centre is 36% down the picture */
    lamp.style.transform = "translate(" + (x - lh * 0.125).toFixed(1) + "px," + (y - lh * 0.36).toFixed(1) + "px)";
  }
  function look() { /* a flaw counts once the light really rakes it */
    if (G < 0.6) { return; }
    spots.forEach(function (s, i) {
      if (found[i]) { return; } var dx = x - s[0], dy = Math.abs(y - s[1]), wide = W >= 860;
      if (dx > 18 * K && dx < (wide ? 250 : 190) * K && dy < half + (wide ? 44 : 30)) { found[i] = 1; nf++; tags[i].classList.add("on"); tell(); }
    });
  }
  function tell() {
    count.textContent = nf + " of 4 flaws found"; if (nf < 4) { return; }
    hero.classList.add("all"); tip.textContent = "Now check a real wall.";
    text.querySelector('a[href="#estimate"]').addEventListener("click", function () { var m = document.getElementById("home-est-m"); if (m && !m.value) { m.value = "Final walkthrough: please check for lap marks, missed patches, nail pops and drips."; } });
  }
  var WAY = null;
  function route() { var b = box(), s = spots, wide = W >= 860; WAY = wide ? [[0, b[1], s[0][1]], [1.0, b[1] - 10, s[0][1]], [2.9, s[0][0] + 118 * K, s[0][1]], [4.9, s[2][0] + 95 * K, s[2][1]]] : [[0, b[1], s[0][1]], [0.9, b[1] - 4, s[0][1]], [2.4, Math.min(b[1], s[0][0] + 86), s[0][1] + 10], [3.9, Math.min(b[1], s[2][0] + 78), s[2][1]]]; }
  function step(t) {
    raf = 0; if (!seen || document.hidden) { return; }
    var dt = Math.min(50, Math.max(1, t - last)); last = t;
    var e = (t - t0) / 1000;
    if (e > 0.35 && !on) { on = true; hero.classList.add("lit"); }
    if (on) { var kA = 1 - Math.exp(-dt / 330), f = e < 0.55 ? (Math.sin(e * 70) > 0 ? 0.7 : 0.25) : 1; A += (0.24 - A) * kA; G += (f - G) * (1 - Math.exp(-dt / 60)); if (Math.abs(A - 0.24) < 0.002) { A = 0.24; } if (Math.abs(G - 1) < 0.004) { G = 1; } }
    if (mode === "auto") {
      var i = 1; while (i < WAY.length - 1 && e > WAY[i][0]) { i++; } var a = WAY[i - 1], b = WAY[i], q = ss(a[0], b[0], e); tx = a[1] + (b[1] - a[1]) * q; ty = a[2] + (b[2] - a[2]) * q; if (e > 5.2) { mode = "sway"; }
    }
    if (mode === "sway") { var z = e - 5.2, l = WAY[WAY.length - 1]; tx = l[1] + Math.sin(z * 0.7) * 16; ty = l[2] - Math.sin(z * 0.43) * 7; if (z > 40) { mode = "hand"; } }
    hold(); var k = 1 - Math.exp(-dt / (grab ? 40 : 110)), dx = (tx - x) * k, dy = (ty - y) * k; x += dx; y += dy;
    paint(); look();
    if (mode === "hand" && !grab && Math.abs(tx - x) + Math.abs(ty - y) < 0.15 && A === 0.24 && G === 1) { return; }
    raf = requestAnimationFrame(step);
  }
  function go() { if (!raf && mode !== "wait") { last = performance.now(); raf = requestAnimationFrame(step); } }
  function begin() {
    dims(); route(); hero.classList.add("live");
    if (calm) { mode = "hand"; A = 0.24; G = 1; on = true; hero.classList.add("lit"); x = tx = WAY[2][1]; y = ty = WAY[2][2]; hold(); paint(); look(); return; }
    x = tx = WAY[0][1]; y = ty = WAY[0][2]; paint(); mode = "auto"; t0 = last = performance.now(); go();
  }
  function hand() { if (mode === "wait") { return; } if (mode !== "hand") { mode = "hand"; hero.classList.add("held"); } on = true; go(); }
  function pt(e) { var r = hero.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function down(e) { var p = pt(e); hand(); if (e.currentTarget === lamp) { grab = [x - p[0], y - p[1]]; } else { grab = [0, 0]; tx = p[0]; ty = p[1]; } try { e.currentTarget.setPointerCapture(e.pointerId); } catch (z) { /* fine */ } }
  function move(e) { if (!grab) { return; } var p = pt(e); tx = p[0] + grab[0]; ty = p[1] + grab[1]; go(); }
  function up() { grab = null; }
  var pad = hero.querySelector(".rk-pad");
  [lamp, pad].forEach(function (n) { n.addEventListener("pointerdown", down); n.addEventListener("pointermove", move); ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (v) { n.addEventListener(v, up); }); });
  pad.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse" && !grab && mode === "hand") { var p = pt(e); tx = p[0] + 10; ty = p[1]; go(); } });
  lamp.addEventListener("keydown", function (e) { var k = { ArrowLeft: [-26, 0], ArrowRight: [26, 0], ArrowUp: [0, -26], ArrowDown: [0, 26] }[e.key]; if (!k) { return; } e.preventDefault(); hand(); tx += k[0]; ty += k[1]; hold(); if (calm) { go(); } });
  document.addEventListener("visibilitychange", go);
  if (window.IntersectionObserver) { new IntersectionObserver(function (e) { seen = e[0].isIntersecting; document.documentElement.classList.toggle("hero-on", e[0].intersectionRatio > 0.45); go(); }, { threshold: [0, 0.45, 0.5] }).observe(hero); }
  var rz = 0, lw = innerWidth; addEventListener("resize", function () { if (innerWidth === lw) { return; } lw = innerWidth; clearTimeout(rz); rz = setTimeout(function () { if (mode === "wait") { return; } dims(); route(); tx = x = Math.min(x, W - 40); hold(); if (mode === "hand") { x = tx; y = ty; paint(); } go(); }, 160); });
  cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); hero.classList.remove("live"); mode = "wait"; });
  var f = new Image(); f.onload = function () { gl.activeTexture(gl.TEXTURE1); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, f); requestAnimationFrame(function () { setTimeout(begin, 30); }); }; f.src = hero.getAttribute("data-floor");
})();
