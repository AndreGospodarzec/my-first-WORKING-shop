// The wordmark as raised metal. It melts from gold to silver, shell and onyx.
const box = document.querySelector('.metal'), cv = box?.querySelector('canvas'), tabs = [...document.querySelectorAll('.metals button[data-m]')], hold = document.querySelector('#hold');
const still = matchMedia('(prefers-reduced-motion: reduce)');
if (cv) start();
async function start() {
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return;
  try { await document.fonts.load('200px "Gilda Display"', 'Solenne'); } catch {}
  const FS = `precision highp float; uniform sampler2D tx; uniform vec2 px; uniform float t,a,b,k; varying vec2 uv;
  vec3 env(vec3 r,float m){                       // a dark room with three soft windows
    float s=smoothstep(-.35,.75,r.y+.25*sin(r.x*2.6+t*.25)); float w=smoothstep(.10,.0,abs(r.y-.42+.16*sin(r.x*3.+t*.35))-.07)+.8*smoothstep(.07,.0,abs(r.y+.22+.12*sin(r.x*4.-t*.3))-.03);
    vec3 lo,mi,hi; if(m<.5){lo=vec3(.25,.12,.05);mi=vec3(.80,.60,.34);hi=vec3(1.,.93,.76);} else if(m<1.5){lo=vec3(.16,.16,.18);mi=vec3(.66,.67,.70);hi=vec3(1.,1.,1.);}
    else if(m<2.5){lo=vec3(.66,.58,.54);mi=vec3(.88,.84,.78);hi=vec3(1.,.99,.96); mi+=.10*cos(6.283*(r.x*.9+r.y*1.3+vec3(0.,.33,.67)));} else {lo=vec3(.035,.03,.035);mi=vec3(.17,.155,.165);hi=vec3(.96,.93,.90);}
    vec3 c=mix(lo,mi,s); return mix(c,hi,clamp(w,0.,1.)); }
  float H(vec2 p){ vec4 q=texture2D(tx,p); return q.g*.75+q.b*.55; }
  void main(){ float A=texture2D(tx,uv).r; if(A<.004){gl_FragColor=vec4(0.);return;}
    vec2 e=px*1.5; vec2 g=vec2(H(uv+vec2(e.x,0.))-H(uv-vec2(e.x,0.)),H(uv+vec2(0.,e.y))-H(uv-vec2(0.,e.y)));
    float asp=px.y/px.x; vec2 p=vec2(uv.x*asp,uv.y)*2.4; vec2 f=vec2(cos(p.x*1.7+p.y*2.3+t*.55)+.5*cos(p.x*3.9-t*.7),sin(p.y*3.1-p.x*1.3+t*.45))*.26;
    vec3 n=normalize(vec3(-g*7.5+f,1.)); vec3 r=reflect(vec3((uv.x-.5)*-.5,0.,-1.),n);
    float edge=uv.x+.10*sin(uv.y*7.+t*1.3)+.04*sin(uv.y*19.-t*2.); float w=smoothstep(k*1.5-.25,k*1.5-.31,edge);
    vec3 c=mix(env(r,a),env(r,b),w); c+=vec3(1.,.88,.7)*.5*smoothstep(.05,.0,abs(edge-(k*1.5-.28)))*step(.001,k)*step(k,.999);
    gl_FragColor=vec4(c*A,A); }`;
  const sh = (ty, s) => { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, 'attribute vec2 q; varying vec2 uv; void main(){uv=q*.5+.5; gl_Position=vec4(q,0.,1.);}')); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P, 0, 'q'); const loc = gl.getAttribLocation(P, 'q'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(P, n), u = { px: U('px'), t: U('t'), a: U('a'), b: U('b'), k: U('k') };
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [q, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, q, v);
  // box blur that works everywhere (canvas filter is missing in some Safari versions)
  const blur = (s, w, h, r) => { let a = s; for (let n = 0; n < 3; n++) for (const [st, len, o] of [[1, w, h], [w, h, w]]) { const d = new Float32Array(a.length), q = st === 1 ? w : 1; for (let j = 0; j < o; j++) { const b0 = j * q; let acc = 0; for (let i = -r; i < len; i++) { if (i + r < len) acc += a[b0 + (i + r) * st]; if (i - r - 1 >= 0) acc -= a[b0 + (i - r - 1) * st]; if (i >= 0) d[b0 + i * st] = acc / (2 * r + 1); } } a = d; } return a; };
  let W = 0, HH = 0;
  function size() {
    const r = box.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2, 2200 / r.width), w = Math.round(r.width * d), h = Math.round(r.height * d); if (!w || (w === W && h === HH)) return; W = cv.width = w; HH = cv.height = h;
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.font = '200px "Gilda Display", Georgia, serif'; const m = x.measureText('Solenne').width;
    const fs = Math.min(200 * w * .97 / m, h * 1.12); x.font = `${fs}px "Gilda Display", Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineWidth = fs * .010; x.strokeText('Solenne', w / 2, h / 2 + fs * .355); x.fillText('Solenne', w / 2, h / 2 + fs * .355);
    const I = x.getImageData(0, 0, w, h), D = I.data, s = new Float32Array(w * h); for (let i = 0; i < s.length; i++) s[i] = D[i * 4 + 3] / 255;
    const b1 = blur(s, w, h, Math.max(1, Math.round(fs * .006))), b2 = blur(s, w, h, Math.max(2, Math.round(fs * .017)));
    for (let i = 0; i < s.length; i++) { D[i * 4] = s[i] * 255; D[i * 4 + 1] = b1[i] * 255; D[i * 4 + 2] = b2[i] * 255; D[i * 4 + 3] = 255; }
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, I); gl.viewport(0, 0, w, h); gl.uniform2f(u.px, 1 / w, 1 / h); draw();
  }
  let a = 0, b = 0, k = 0, T = 2, last = 0, wait = 0, auto = !still.matches, seen = true, raf = 0;
  const draw = () => { gl.uniform1f(u.t, T); gl.uniform1f(u.a, a); gl.uniform1f(u.b, b); gl.uniform1f(u.k, k); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const mark = m => tabs.forEach(n => n.setAttribute('aria-pressed', +n.dataset.m === m));
  const go = m => { if (k > 0) a = b; if (m === a) { b = a; k = 0; mark(m); return draw(); } b = m; k = .001; wait = 0; mark(m); if (still.matches) { a = b; k = 0; draw(); } };
  const tick = n => { const dt = Math.min(.05, (n - last) / 1000); last = n; T += dt; if (k > 0) { k += dt / 1.9; if (k >= 1) { a = b; k = 0; } } else if (auto && (wait += dt) > 4.2) go((a + 1) % 4); draw(); raf = requestAnimationFrame(tick); };
  let paused = still.matches;
  const run = () => { cancelAnimationFrame(raf); if (seen && !paused && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const label = () => { hold.textContent = paused ? 'Play' : 'Pause'; document.body.classList.toggle('held', paused); };
  tabs.forEach(n => n.onclick = () => { auto = false; go(+n.dataset.m); if (paused && k > 0) { a = b; k = 0; draw(); } });
  hold.onclick = () => { paused = !paused; auto = !paused; label(); run(); };
  hold.hidden = false; label(); size(); box.classList.add('on'); mark(0); draw();
  new ResizeObserver(size).observe(box); new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(box); document.addEventListener('visibilitychange', run); run();
}
