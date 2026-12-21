/**
 * The press: a web of newsprint running over rollers, printed as a halftone.
 * Raw WebGL2. Scrolling drives it; nothing is drawn when nothing moves.
 */
type V2 = [number, number];
interface Roller { c: V2; r: number; s: 1 | -1 } // s: +1 turns anticlockwise

const ROLLERS: Roller[] = [
  { c: [-7.5, -1.2], r: 0.5, s: -1 },
  { c: [-3.3, 1.15], r: 0.85, s: -1 },
  { c: [-1.5, -1.35], r: 0.7, s: 1 },
  { c: [1.0, 1.3], r: 1.05, s: -1 },
  { c: [3.2, -1.3], r: 0.7, s: 1 },
  { c: [8, 1.6], r: 0.5, s: -1 },
];
const WIDTH = 3.6;
const PAGE = 5.0; // length of one printed page along the web

const VS = `#version 300 es
in vec3 p; in vec3 n; in vec2 t; uniform mat4 m; out vec3 vn; out vec2 vt; out vec3 vp;
void main(){ vn=n; vt=t; vp=p; gl_Position=m*vec4(p,1.); }`;
const FS = `#version 300 es
precision highp float;
in vec3 vn; in vec2 vt; in vec3 vp; out vec4 o;
uniform sampler2D page; uniform float off, metal, cell; uniform vec3 eye;
void main(){
  vec3 n=normalize(vn), e=normalize(eye-vp);
  if(dot(n,e)<0.) n=-n;
  vec3 l=normalize(vec3(-.45,.8,.55));
  float d=max(dot(n,l),0.), s=pow(max(dot(n,normalize(l+e)),0.),28.);
  float lum, ink=0.;
  if(metal>.5){ float g=.5+.5*sin(vt.y*40.+off*6.); lum=.06+.3*d+.75*s+.05*g; }
  else { lum=.26+.82*d; ink=1.-texture(page,vec2(1.-vt.x,-vt.y-off)).r; }
  lum*=smoothstep(10.5,3.,vp.x);
  // 45 degree screen, the same ruling as the rest of the paper
  vec2 q=mat2(.7071,.7071,-.7071,.7071)*gl_FragCoord.xy/cell;
  vec2 f=fract(q)-.5;
  float rad=sqrt(clamp(1.-lum,0.,1.))*.74;
  float dot_=1.-smoothstep(rad-.09,rad+.09,length(f));
  float k=max(dot_,smoothstep(.35,.65,ink));
  vec3 paper=vec3(.925,.9,.84), black=vec3(.075,.068,.055);
  o=vec4(mix(paper,black,k),1.);
}`;

const mod = (a: number) => ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);

/** Belt path: common tangents joined by arcs. */
function belt() {
  const out: { p: V2; n: V2 }[] = [];
  const normals: V2[] = [];
  for (let i = 0; i < ROLLERS.length - 1; i++) {
    const a = ROLLERS[i], b = ROLLERS[i + 1];
    const dx = b.c[0] - a.c[0], dy = b.c[1] - a.c[1], D = Math.hypot(dx, dy);
    const ang = Math.atan2(dy, dx) + Math.acos((b.s * b.r - a.s * a.r) / D);
    normals.push([Math.cos(ang), Math.sin(ang)]);
  }
  for (let i = 0; i < ROLLERS.length; i++) {
    const { c, r, s } = ROLLERS[i];
    const nin = normals[i - 1] ?? normals[i], nout = normals[i] ?? normals[i - 1];
    const a0 = Math.atan2(-s * nin[1], -s * nin[0]), a1 = Math.atan2(-s * nout[1], -s * nout[0]);
    const sweep = s > 0 ? mod(a1 - a0) : -mod(a0 - a1);
    const N = Math.max(1, Math.ceil(Math.abs(sweep) / 0.07));
    for (let k = 0; k <= N; k++) {
      const a = a0 + (sweep * k) / N;
      const n: V2 = [Math.cos(a), Math.sin(a)];
      out.push({ p: [c[0] + (r + 0.015) * n[0], c[1] + (r + 0.015) * n[1]], n: [-s * n[0], -s * n[1]] });
    }
  }
  return out;
}

function geometry() {
  const v: number[] = [], web: number[] = [], drums: number[] = [];
  const h = WIDTH / 2;
  let len = 0;
  const path = belt();
  path.forEach((q, i) => {
    if (i) len += Math.hypot(q.p[0] - path[i - 1].p[0], q.p[1] - path[i - 1].p[1]);
    v.push(q.p[0], q.p[1], -h, q.n[0], q.n[1], 0, 1, len / PAGE, q.p[0], q.p[1], h, q.n[0], q.n[1], 0, 0, len / PAGE);
    if (i) { const b = i * 2; web.push(b - 2, b - 1, b, b - 1, b + 1, b); }
  });
  for (const { c, r } of ROLLERS) {
    const base = v.length / 8, S = 40, H = h + 0.35;
    for (let k = 0; k <= S; k++) {
      const a = (k / S) * 2 * Math.PI, x = Math.cos(a), y = Math.sin(a);
      for (const z of [-H, H]) v.push(c[0] + r * x, c[1] + r * y, z, x, y, 0, 0, a);
      v.push(c[0] + r * x, c[1] + r * y, H, 0, 0, 1, 0, a, c[0], c[1], H, 0, 0, 1, 0, a);
      if (k) { const b = base + k * 4; drums.push(b - 4, b - 3, b, b - 3, b + 1, b, b - 2, b - 1, b + 2); }
    }
  }
  return { v: new Float32Array(v), i: new Uint16Array([...web, ...drums]), web: web.length, drums: drums.length };
}

/** One printed page, set in the site's faces with the site's own opening lines. */
async function pageTexture(photo: HTMLImageElement | null) {
  const W = 1024, H = 1422, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  await Promise.all(['80px Nameplate', '80px Banner', '20px Text', '80px Didone'].map((f) => document.fonts.load(f).catch(() => [])));
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = '#000';
  const fit = (t: string, font: string, x: number, y: number, w: number) => {
    g.font = `100px ${font}`;
    const s = (100 * w) / g.measureText(t).width;
    g.font = `${s}px ${font}`; g.fillText(t, x, y + s * 0.74);
    return y + s * 0.74;
  };
  g.textAlign = 'center'; g.font = '128px Nameplate'; g.fillText('Vryks Copy', W / 2, 140); g.textAlign = 'left';
  g.fillRect(50, 176, W - 100, 8); g.fillRect(50, 190, W - 100, 2);
  let y = fit('WORDS ARE FREE NOW.', 'Banner', 50, 214, W - 100) + 22;
  y = fit("THE RIGHT ONES AREN'T.", 'Banner', 50, y, W - 100) + 26;
  g.fillRect(50, y, W - 100, 3); y += 22;
  const pw = 540, px = (W - pw) / 2, ph = H - y - 150;
  if (photo?.naturalWidth) {
    const k = Math.max(pw / photo.naturalWidth, ph / photo.naturalHeight), sw = pw / k, sh = ph / k;
    g.drawImage(photo, (photo.naturalWidth - sw) / 2, (photo.naturalHeight - sh) / 4, sw, sh, px, y, pw, ph);
  } else g.fillRect(px, y, pw, ph);
  const words = 'Nobody complains about a forgettable homepage. They just leave. The ad gets skipped. The email stays unopened. You never see the sales you lost, so you keep paying for the words that lost them. '.split(' ');
  g.font = '21px Text';
  for (const x of [50, px + pw + 22]) {
    const w = px - 72; let line = '', ly = y + 18, i = x === 50 ? 0 : 9;
    while (ly < y + ph) {
      const next = line + words[i % words.length] + ' ';
      if (g.measureText(next).width > w) { g.fillText(line, x, ly); ly += 27; line = ''; } else { line = next; i++; }
    }
  }
  fit('Bring your worst page.', 'Didone', 50, H - 128, W - 100);
  return c;
}

function matrix(aspect: number, eye: number[], at: number[], fov: number) {
  const sub = (a: number[], b: number[]) => a.map((x, i) => x - b[i]);
  const cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const nrm = (a: number[]) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
  const z = nrm(sub(eye, at)), x = nrm(cross([0, 1, 0], z)), y = cross(z, x);
  const f = 1 / Math.tan(fov / 2), n = 0.1, r = 60;
  const V = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1];
  const P = [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, (2 * r * n) / (n - r), 0];
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let q = 0; q < 4; q++) for (let k = 0; k < 4; k++) o[c * 4 + q] += P[k * 4 + q] * V[c * 4 + k];
  return o;
}

export async function startPress(cv: HTMLCanvasElement, still: boolean) {
  const gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' });
  if (!gl) return; // the poster photo underneath stays
  const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram()!;
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  ['p', 'n', 't'].forEach((a, i) => gl.bindAttribLocation(pr, i, a));
  gl.linkProgram(pr);

  const photo = new Image();
  photo.src = '/press-photo.webp';
  await photo.decode().catch(() => {});
  const tex = await pageTexture(photo);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  const geo = geometry();
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, geo.v, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geo.i, gl.STATIC_DRAW);
  [3, 3, 2].forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, [0, 12, 24][i]); });
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tex);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const an = gl.getExtension('EXT_texture_filter_anisotropic');
  if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  const U = (n: string) => gl.getUniformLocation(pr, n);
  const uM = U('m'), uOff = U('off'), uMetal = U('metal'), uCell = U('cell'), uEye = U('eye');
  gl.enable(gl.DEPTH_TEST);

  const dpr = Math.min(devicePixelRatio, 1.5);
  let off = 0.35, shown = -1, visible = true;
  const draw = () => {
    if (shown === off) return;
    shown = off;
    gl.clearColor(0.075, 0.068, 0.055, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(uOff, off); gl.uniform1f(uCell, 3.4 * dpr);
    gl.uniform1f(uMetal, 0); gl.drawElements(gl.TRIANGLES, geo.web, gl.UNSIGNED_SHORT, 0);
    gl.uniform1f(uMetal, 1); gl.drawElements(gl.TRIANGLES, geo.drums, gl.UNSIGNED_SHORT, geo.web * 2);
  };
  const cam = [-6, 5.2, 4.2, -1, 0, 0, 0.46]; // eye, target, field of view
  const size = () => {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    cv.width = w * dpr; cv.height = h * dpr; gl.viewport(0, 0, cv.width, cv.height);
    const eye = cam.slice(0, 3);
    gl.uniformMatrix4fv(uM, false, matrix(w / h, eye, cam.slice(3, 6), cam[6]));
    gl.uniform3fv(uEye, eye);
    shown = -1; draw();
  };
  new ResizeObserver(size).observe(cv); size();
  cv.classList.add('on');
  cv.addEventListener('webglcontextlost', () => cv.classList.remove('on'));
  if (still) { cv.dataset.done = '1'; return; }

  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(cv);
  // First run: up to speed, then the brake. After that the reader's hand is the motor.
  const t0 = performance.now(), RUN = 1500;
  let from = scrollY, raf = 0;
  const run = (t: number) => {
    const k = Math.min(1, (t - t0) / RUN);
    off = 0.35 + 0.85 * (1 - (1 - k) ** 2.2);
    draw();
    if (k < 1 && visible && scrollY === from) requestAnimationFrame(run); else cv.dataset.done = '1';
  };
  requestAnimationFrame(run);
  addEventListener('scroll', () => {
    if (raf || !visible) { from = visible ? from : scrollY; return; }
    raf = requestAnimationFrame(() => { raf = 0; off += (scrollY - from) / 620; from = scrollY; draw(); });
  }, { passive: true });
}
