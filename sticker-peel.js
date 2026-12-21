/* StickerPeel — React Bits 移植 · vanilla JS
 * 鼠标靠近贴纸 → 一边卷起来 (peel back) + 高光 + 阴影 + 弹簧物理
 * 用法：StickerPeel.mount(el, { imageSrc, width, peelBackHoverPct, ... })
 */
(function () {
  if (window.StickerPeel) return;

  const GRID = 96;
  const PAD = 0.18;
  const MAX_TEXTURE = 1024;
  const MASK_SIZE = 96;
  const LIGHT_HEIGHT = 260;
  const FINISHES = { gloss: 0, matte: 1, holo: 2 };
  let stack = 1;

  const VERTEX = `#version 300 es
in vec2 aGrid;
uniform vec2 uCanvas;
uniform vec2 uMesh;
uniform vec2 uCenter;
uniform vec2 uDir;
uniform float uFold;
uniform float uRadius;
uniform float uAngle;
uniform float uScale;
uniform float uLift;
uniform int uPass;
uniform vec2 uShadowOffset;
uniform vec2 uShadowSlope;
out vec2 vUv;
out float vFold;
out vec3 vNormal;
out vec3 vPos;
out float vHeight;
out float vCurl;
const float PI = 3.14159265;

void main() {
  vec2 local = (aGrid - 0.5) * uMesh;
  float s = dot(local, uDir);
  float d = uFold - s;
  vec3 normal = vec3(0.0, 0.0, 1.0);
  float z = 0.0;
  vec2 p = local;
  if (d > 0.0) {
    float theta = d / uRadius;
    float along = uFold + d - PI * uRadius;
    z = 2.0 * uRadius;
    normal = vec3(0.0, 0.0, -1.0);
    if (theta < PI) {
      along = uFold - uRadius * sin(theta);
      z = uRadius * (1.0 - cos(theta));
      normal = vec3(uDir * sin(theta), cos(theta));
    }
    p += (along - s) * uDir;
  }
  float c = cos(uAngle);
  float sn = sin(uAngle);
  vec2 turned = vec2(c * p.x - sn * p.y, sn * p.x + c * p.y) * uScale;
  vNormal = vec3(c * normal.x - sn * normal.y, sn * normal.x + c * normal.y, normal.z);
  vUv = aGrid;
  vFold = d;
  vCurl = z * uScale;
  float height = z * uScale + uLift;
  vec2 screen = uCenter + turned;
  float depth = 0.0;
  if (uPass == 0 || uPass == 2) {
    vHeight = uPass == 0 ? height : z * uScale;
    screen += uShadowOffset + uShadowSlope * vHeight;
  } else {
    vHeight = height;
    depth = clamp(-height / 1000.0, -1.0, 1.0);
  }
  vPos = vec3(uCenter + turned, height);
  gl_Position = vec4(screen.x / uCanvas.x * 2.0 - 1.0, 1.0 - screen.y / uCanvas.y * 2.0, depth, 1.0);
}`;

  const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uImage;
uniform int uPass;
uniform int uFinish;
uniform vec3 uBack;
uniform vec3 uLight;
uniform float uShine;
uniform float uShadow;
uniform float uTexel;
uniform float uLod;
uniform float uRadius;
uniform vec2 uGlint;
in vec2 vUv;
in float vFold;
in vec3 vNormal;
in vec3 vPos;
in float vHeight;
in float vCurl;
out vec4 outColor;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

vec3 spectrum(float t) {
  t = fract(t) * 6.0;
  vec3 a = vec3(1.0, 0.478, 0.46);
  vec3 b = vec3(1.0, 0.928, 0.38);
  vec3 c = vec3(0.659, 1.0, 0.38);
  vec3 d = vec3(0.52, 1.0, 0.968);
  vec3 e = vec3(0.48, 0.584, 1.0);
  vec3 f = vec3(0.68, 0.52, 1.0);
  if (t < 1.0) return mix(a, b, t);
  if (t < 2.0) return mix(b, c, t - 1.0);
  if (t < 3.0) return mix(c, d, t - 2.0);
  if (t < 4.0) return mix(d, e, t - 3.0);
  if (t < 5.0) return mix(e, f, t - 4.0);
  return mix(f, a, t - 5.0);
}

float bars(float t) {
  t = fract(t) * 12.0;
  if (t < 3.8) return mix(0.08, 0.6, t / 3.8);
  if (t < 4.5) return mix(0.6, 0.72, (t - 3.8) / 0.7);
  if (t < 5.2) return mix(0.72, 0.6, (t - 4.5) / 0.7);
  if (t < 10.0) return mix(0.6, 0.08, (t - 5.2) / 4.8);
  return 0.08;
}

void main() {
  if (uPass == 0) {
    float alpha;
    if (vFold > 0.0) {
      alpha = textureLod(uImage, vUv, log2(max(1.5 * uTexel, 1.0))).a * (1.0 - smoothstep(0.0, uRadius, vCurl));
    } else {
      alpha = textureLod(uImage, vUv, log2(max((1.2 + vHeight * 0.55) * uTexel, 1.0))).a;
    }
    outColor = vec4(0.0, 0.0, 0.0, alpha * uShadow / (1.0 + vHeight * 0.03));
    return;
  }
  if (uPass == 2) {
    if (vFold <= 0.0) discard;
    float alpha = textureLod(uImage, vUv, log2(max(uTexel, 1.0))).a * smoothstep(0.0, uRadius, vCurl);
    outColor = vec4(alpha);
    return;
  }
  if (uPass == 1 && vFold > 0.0) discard;
  if (uPass == 3 && vFold <= 0.0) discard;
  vec4 art = textureLod(uImage, vUv, uLod);
  if (art.a < 0.004) discard;
  bool front = vNormal.z >= 0.0;
  vec3 n = normalize(front ? vNormal : -vNormal);
  vec3 toLight = normalize(uLight - vPos);
  vec3 halfway = normalize(toLight + vec3(0.0, 0.0, 1.0));
  float diffuse = max(dot(n, toLight), 0.0);
  float nh = max(dot(n, halfway), 0.0);
  vec3 key = normalize(vec3(-0.45, -0.6, 0.66));
  float shade = clamp(0.5 + 0.25 * dot(n, key) / key.z + 0.25 * n.z, 0.5, front ? 1.0 : 1.08);
  if (uPass == 1) shade = 1.0;
  vec3 color;
  if (!front) {
    float grain = hash(floor(vUv * 700.0)) * 0.06 - 0.03;
    color = uBack * (0.7 + 0.3 * diffuse + grain) * art.a + vec3(pow(nh, 24.0) * 0.2 * uShine) * art.a;
  } else if (uFinish == 1) {
    color = art.rgb * (0.8 + 0.22 * diffuse) + vec3(pow(nh, 8.0) * 0.08 * uShine) * art.a;
  } else if (uFinish == 2) {
    vec3 albedo = art.rgb / art.a;
    float lum = dot(albedo, vec3(0.299, 0.587, 0.114));
    float foil = smoothstep(0.5, 0.92, lum);
    vec2 q = vUv - uGlint;
    float near = exp(-dot(q, q) * 3.0);
    float tilt = dot(n.xy, vec2(0.6, 0.8)) * 1.6;
    vec3 rainbow = spectrum((vUv.x + vUv.y) * 0.85 - (uGlint.x + uGlint.y) * 1.2 + tilt);
    float streak = bars((vUv.x - vUv.y) * 2.6 + uGlint.x * 1.8 - uGlint.y * 0.6 + tilt * 0.5);
    float band = smoothstep(0.32, 0.7, streak);
    vec3 silver = vec3(0.8, 0.82, 0.86) * (0.88 + 0.16 * diffuse);
    vec3 film = mix(silver, rainbow * 1.08, clamp(band * (0.55 + 0.45 * near) + 0.18 * near, 0.0, 1.0));
    vec3 ink = albedo * (0.86 + 0.14 * diffuse) + rainbow * band * 0.22 * (0.4 + 0.6 * near);
    vec3 base = mix(albedo * (0.86 + 0.14 * diffuse), mix(ink, film, foil), uShine * 0.6 + 0.4);
    vec2 cell = floor(vUv * 180.0);
    vec2 jitter = vec2(hash(cell), hash(cell + 7.3)) * 0.6 + 0.2;
    float dist = length(fract(vUv * 180.0) - jitter);
    vec3 facet = normalize(vec3(vec2(hash(cell + 2.1), hash(cell + 5.7)) * 2.0 - 1.0, 1.6));
    float glint = pow(max(dot(facet, halfway), 0.0), 60.0) * smoothstep(0.32, 0.05, dist) * step(0.55, hash(cell + 3.1)) * (0.15 + 0.85 * foil);
    color = (base + spectrum(hash(cell) + uGlint.x) * glint * 1.6 * uShine + vec3(pow(nh, 140.0) * 0.4 * uShine)) * art.a;
  } else {
    color = art.rgb * (0.86 + 0.16 * diffuse) + vec3(pow(nh, 220.0) * 0.4 + pow(nh, 24.0) * 0.03) * uShine * art.a;
  }
  float bend = uPass == 3 ? smoothstep(0.0, uRadius * 0.6, vCurl) : 0.0;
  float glare = pow(max(dot(n, normalize(key + vec3(0.0, 0.0, 1.0))), 0.0), 28.0) * bend * (0.18 + 0.3 * uShine);
  outColor = vec4(min(color * shade + vec3(glare) * art.a, vec3(art.a)), art.a);
}`;

  const POST_VERTEX = `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

  const POST_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uSource;
uniform vec2 uStep;
uniform float uSigma;
uniform float uStrength;
uniform int uMode;
in vec2 vUv;
out vec4 outColor;

void main() {
  if (uMode == 1) {
    outColor = vec4(0.0, 0.0, 0.0, texture(uSource, vUv).a * uStrength);
    return;
  }
  vec4 sum = vec4(0.0);
  float total = 0.0;
  for (int i = -8; i <= 8; i++) {
    float offset = float(i);
    float weight = exp(-0.5 * offset * offset / (uSigma * uSigma));
    sum += texture(uSource, vUv + uStep * offset) * weight;
    total += weight;
  }
  outColor = sum / total;
}`;

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const wrapAngle = a => Math.atan2(Math.sin(a), Math.cos(a));
  const toRad = d => (d * Math.PI) / 180;

  const spring = (state, key, target, freq, damp, dt) => {
    const omega = 2 * Math.PI * freq;
    const velKey = key + "V";
    state[velKey] += (omega * omega * (target - state[key]) - 2 * damp * omega * state[velKey]) * dt;
    state[key] += state[velKey] * dt;
  };

  function compile(gl, type, src) {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return sh;
    console.warn("[StickerPeel] shader compile fail:", gl.getShaderInfoLog(sh));
    gl.deleteShader(sh);
    return null;
  }

  function link(gl, vs, fs) {
    const v = compile(gl, gl.VERTEX_SHADER, vs);
    const f = compile(gl, gl.FRAGMENT_SHADER, fs);
    const p = gl.createProgram();
    if (!v || !f || !p) return null;
    gl.attachShader(p, v);
    gl.attachShader(p, f);
    gl.bindAttribLocation(p, 0, "aGrid");
    gl.linkProgram(p);
    gl.deleteShader(v); gl.deleteShader(f);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { gl.deleteProgram(p); return null; }
    const U = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    const u = {};
    for (let i = 0; i < U; i++) {
      const info = gl.getActiveUniform(p, i);
      if (info) u[info.name] = gl.getUniformLocation(p, info.name);
    }
    return { program: p, uniforms: u };
  }

  function convexHull(pts) {
    const s = pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    if (s.length < 3) return s;
    const cross = (o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
    const lo = [];
    s.forEach(p=>{ while(lo.length>=2 && cross(lo[lo.length-2],lo[lo.length-1],p)<=0) lo.pop(); lo.push(p); });
    const up = [];
    for (let i=s.length-1;i>=0;i--) { while(up.length>=2 && cross(up[up.length-2],up[up.length-1],s[i])<=0) up.pop(); up.push(s[i]); }
    return lo.slice(0,-1).concat(up.slice(0,-1));
  }

  function mount(rootEl, opts) {
    opts = opts || {};
    const settings = {
      imageSrc: opts.imageSrc,
      width: Math.max(16, opts.width || 160),
      rotate: toRad(opts.rotate || 0),
      peelDirection: toRad(opts.peelDirection || 0),
      hoverPeel: clamp(opts.peelBackHoverPct != null ? opts.peelBackHoverPct : 25, 0, 100) / 100,
      activePeel: clamp(opts.peelBackActivePct != null ? opts.peelBackActivePct : 40, 0, 100) / 100,
      curlRadius: Math.max(2, opts.curlRadius || 14),
      finish: FINISHES[opts.finish || "gloss"] ?? 0,
      backColor: opts.backColor || "#d4d4d8",
      lighting: clamp(opts.lightingIntensity != null ? opts.lightingIntensity : 0.5, 0, 1),
      shadow: clamp(opts.shadowIntensity != null ? opts.shadowIntensity : 0.6, 0, 1),
      followPointer: opts.followPointer !== false,
      initialPosition: opts.initialPosition || "center",
      intro: opts.intro !== false,
      dpr: opts.dpr,
      className: opts.className || ""
    };

    // Build internal structure
    const parent = rootEl.parentElement || rootEl;
    rootEl.style.pointerEvents = "none";
    rootEl.style.position = "relative";
    rootEl.style.width = settings.width + "px";
    const naturalH = 160; // assume square-ish until loaded
    rootEl.style.height = naturalH + "px";
    rootEl.style.display = "block";

    // canvas container
    const wrap = document.createElement("div");
    wrap.className = "sticker-peel" + (settings.className ? " " + settings.className : "");
    wrap.style.cssText = "position:absolute;left:0;top:0;pointer-events:none;will-change:transform;overflow:visible;";

    const canvas = document.createElement("canvas");
    canvas.style.cssText = "display:block;width:100%;height:100%;pointer-events:none;";

    const hit = document.createElement("div");
    hit.style.cssText = "position:absolute;left:50%;top:50%;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;";

    wrap.appendChild(canvas);
    wrap.appendChild(hit);
    rootEl.appendChild(wrap);

    const gl = canvas.getContext("webgl2", {
      alpha: true, premultipliedAlpha: true, antialias: true, depth: true, stencil: false
    });
    if (!gl) { console.warn("[StickerPeel] WebGL2 not supported"); return; }

    const prog = link(gl, VERTEX, FRAGMENT);
    const post = link(gl, POST_VERTEX, POST_FRAGMENT);
    if (!prog || !post) { console.warn("[StickerPeel] shader link failed"); return; }
    const u = prog.uniforms, pu = post.uniforms;

    const targets = [0,1].map(() => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return { texture: t, buffer: gl.createFramebuffer(), width: 0, height: 0 };
    });
    function sizeTargets() {
      const W = Math.max(1, Math.round(view.size / 2));
      targets.forEach(tg => {
        if (tg.width === W) return;
        tg.width = tg.height = W;
        gl.bindTexture(gl.TEXTURE_2D, tg.texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, W, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, tg.buffer);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tg.texture, 0);
      });
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    // Mesh
    const verts = new Float32Array((GRID+1)*(GRID+1)*2);
    for (let y=0;y<=GRID;y++) for (let x=0;x<=GRID;x++) {
      const i=(y*(GRID+1)+x)*2; verts[i]=x/GRID; verts[i+1]=y/GRID;
    }
    const idx = new Uint16Array(GRID*GRID*6);
    let c=0;
    for (let y=0;y<GRID;y++) for (let x=0;x<GRID;x++) {
      const a=y*(GRID+1)+x, b=a+1, cc=a+GRID+1, dd=cc+1;
      idx.set([a,b,dd,a,dd,cc], c); c+=6;
    }
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);

    // Texture
    const texture = gl.createTexture();
    const scratch = document.createElement("canvas");
    const sctx = scratch.getContext("2d", { willReadFrequently: true });
    const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const colorCache = new Map();
    const parse = v => {
      const key = String(v);
      if (colorCache.has(key)) return colorCache.get(key);
      let rgb = [0.83,0.83,0.85];
      if (probe) {
        probe.clearRect(0,0,1,1);
        probe.fillStyle = "#d4d4d8";
        probe.fillStyle = key;
        probe.fillRect(0,0,1,1);
        const d = probe.getImageData(0,0,1,1).data;
        rgb = [d[0]/255, d[1]/255, d[2]/255];
      }
      colorCache.set(key, rgb); return rgb;
    };

    const sticker = { ready:false, aspect:1, meshX:1, meshY:1, texel:1, mask:null, maskW:1, maskH:1, hull:[] };
    const view = { ratio:1, size:1, density:0 };
    const bounds = { width:1, height:1 };

    const state = {
      peel:0, peelV:0, lift:0, liftV:0,
      dir: settings.peelDirection, hover:false, press:false,
      local: { x:0, y:0 },
      light: { x:0, y:0, z: LIGHT_HEIGHT },
      pointer: { x:0, y:0, inside:false },
      intro: settings.intro ? 0 : 1
    };
    if (state.intro < 1) {
      state.lift = 1.5; state.peel = 0.3; state.dir += 0.6;
    }

    let raf = 0, last = 0, alive = true, visible = true, loadedSrc = null;
    function h() { return settings.width * sticker.aspect; }

    function extentAlong(dx, dy) {
      const w = settings.width, he = h();
      if (!sticker.hull.length) {
        const half = (Math.abs(dx)*w + Math.abs(dy)*he)/2;
        return [-half, half];
      }
      let mn = Infinity, mx = -Infinity;
      sticker.hull.forEach(([px,py])=>{
        const v = px*w*dx + py*he*dy;
        if (v<mn) mn=v;
        if (v>mx) mx=v;
      });
      return [mn, mx];
    }

    function load(src) {
      loadedSrc = src; sticker.ready = false;
      if (!src) return;
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.decoding = "async";
      img.onload = () => {
        if (!alive || loadedSrc !== src) return;
        const iw = img.naturalWidth || 1, ih = img.naturalHeight || 1;
        const fit = Math.min(1, MAX_TEXTURE/(Math.max(iw,ih)*(1+2*PAD)));
        const w = Math.max(1, Math.round(iw*fit));
        const he = Math.max(1, Math.round(ih*fit));
        const padX = Math.round(w*PAD), padY = Math.round(he*PAD);
        scratch.width = w+padX*2; scratch.height = he+padY*2;
        sctx.clearRect(0,0,scratch.width,scratch.height);
        sctx.drawImage(img, padX, padY, w, he);
        // UPLOAD WITH PREMULTIPLIED ALPHA — THIS WAS THE WHITE SQUARE BUG!
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scratch);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        sticker.aspect = ih/iw;
        sticker.meshX = scratch.width/w; sticker.meshY = scratch.height/he;
        sticker.texel = scratch.width;
        // hull
        const mW = Math.max(8, Math.round(MASK_SIZE*Math.min(1,iw/ih)));
        const mH = Math.max(8, Math.round(MASK_SIZE*Math.min(1,ih/iw)));
        scratch.width = mW; scratch.height = mH;
        sctx.clearRect(0,0,mW,mH); sctx.drawImage(img,0,0,mW,mH);
        const px = sctx.getImageData(0,0,mW,mH).data;
        const mask = new Uint8Array(mW*mH).fill(255);
        const q = [];
        const visit = (x,y)=>{
          const i = y*mW+x;
          if (mask[i]===0 || px[i*4+3]>100) return;
          mask[i]=0; q.push(i);
        };
        for (let x=0;x<mW;x++) { visit(x,0); visit(x,mH-1); }
        for (let y=0;y<mH;y++) { visit(0,y); visit(mW-1,y); }
        while (q.length) {
          const i=q.pop(); const x=i%mW, y=(i-x)/mW;
          if (x>0) visit(x-1,y); if (x<mW-1) visit(x+1,y);
          if (y>0) visit(x,y-1); if (y<mH-1) visit(x,y+1);
        }
        const pts = [];
        for (let y=0;y<mH;y++) for (let x=0;x<mW;x++) {
          if (px[(y*mW+x)*4+3]>127) pts.push([(x+0.5)/mW-0.5, (y+0.5)/mH-0.5]);
        }
        sticker.mask = mask; sticker.maskW = mW; sticker.maskH = mH;
        sticker.hull = convexHull(pts);
        sticker.ready = true;
        layout(); wake();
      };
      img.src = src;
    }

    function toLocal(p) {
      const ang = -settings.rotate;
      const dx = p.x - bounds.width/2, dy = p.y - bounds.height/2;
      return { x: Math.cos(ang)*dx - Math.sin(ang)*dy, y: Math.sin(ang)*dx + Math.cos(ang)*dy };
    }
    function solid(loc) {
      if (!sticker.mask) return false;
      const mx = Math.floor((loc.x/settings.width + 0.5)*sticker.maskW);
      const my = Math.floor((loc.y/h() + 0.5)*sticker.maskH);
      if (mx<0||my<0||mx>=sticker.maskW||my>=sticker.maskH) return false;
      return sticker.mask[my*sticker.maskW+mx] > 100;
    }
    function parentPt(e) {
      const r = parent.getBoundingClientRect();
      return { x: e.clientX - r.left - parent.clientLeft, y: e.clientY - r.top - parent.clientTop };
    }

    const applyLayout = () => {
      view.ratio = Math.min(settings.dpr || window.devicePixelRatio || 1, 2);
      bounds.width = Math.max(1, rootEl.clientWidth);
      bounds.height = Math.max(1, h());
      const size = Math.ceil(Math.hypot(settings.width, h()) * 1.16 + 2*(36+settings.curlRadius));
      if (size !== view.size || view.ratio !== view.density) {
        view.size = size; view.density = view.ratio;
        wrap.style.width = size + "px"; wrap.style.height = size + "px";
        canvas.width = Math.round(size * view.ratio);
        canvas.height = Math.round(size * view.ratio);
      }
      hit.style.width = settings.width + "px";
      hit.style.height = h() + "px";
      state.light = { x: bounds.width/2 - settings.width*0.45, y: bounds.height/2 - h()*0.9, z: LIGHT_HEIGHT*1.6 };
    };

    const layout = () => { resizePending = true; wake(); };
    let resizePending = false;

    function draw() {
      const size = view.size;
      wrap.style.left = ((bounds.width/2 - size/2)) + "px";
      wrap.style.top = ((bounds.height/2 - size/2)) + "px";
      hit.style.width = settings.width + "px";
      hit.style.height = h() + "px";
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clearColor(0,0,0,0);
      gl.clearDepth(1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (!sticker.ready) return;
      const w = settings.width, he = h();
      const dx = -Math.sin(state.dir), dy = Math.cos(state.dir);
      const [start, end] = extentAlong(dx, dy);
      const peel = clamp(state.peel, 0, 1);
      const fold = start + peel * (end - start);
      const lift = Math.max(0, state.lift);
      const center = size/2;
      const count = GRID*GRID*6;
      const peeled = peel > 0.001;
      const ang = settings.rotate;
      const scale = 1;

      gl.useProgram(prog.program);
      gl.bindVertexArray(vao);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(u.uImage, 0);
      gl.uniform2f(u.uCanvas, size, size);
      gl.uniform2f(u.uMesh, w*sticker.meshX, he*sticker.meshY);
      gl.uniform2f(u.uCenter, center, center);
      gl.uniform2f(u.uDir, dx, dy);
      gl.uniform1f(u.uFold, fold);
      gl.uniform1f(u.uRadius, settings.curlRadius);
      gl.uniform1f(u.uAngle, ang);
      gl.uniform1f(u.uScale, scale);
      gl.uniform1f(u.uLift, lift*26);
      gl.uniform2f(u.uShadowOffset, 1.2, 2.4);
      gl.uniform2f(u.uShadowSlope, 0.28, 0.55);
      gl.uniform1i(u.uFinish, settings.finish);
      gl.uniform3fv(u.uBack, parse(settings.backColor));
      gl.uniform3f(u.uLight, state.light.x - (center - center), state.light.y - (center - center), state.light.z);
      gl.uniform1f(u.uShine, settings.lighting);
      gl.uniform1f(u.uShadow, settings.shadow*0.55);
      gl.uniform1f(u.uTexel, sticker.texel/(w*sticker.meshX));
      gl.uniform1f(u.uLod, Math.max(0, Math.log2(sticker.texel/(w*sticker.meshX*scale*view.ratio))));
      const glint = toLocal(state.light);
      gl.uniform2f(u.uGlint, glint.x/(w*sticker.meshX)+0.5, glint.y/(he*sticker.meshY)+0.5);
      gl.disable(gl.DEPTH_TEST);

      if (peeled) {
        sizeTargets();
        const [first, second] = targets;
        gl.bindFramebuffer(gl.FRAMEBUFFER, first.buffer);
        gl.viewport(0,0,first.width,first.height);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.disable(gl.BLEND);
        gl.uniform1i(u.uPass, 2);
        gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
        gl.useProgram(post.program);
        gl.uniform1i(pu.uSource, 1);
        gl.uniform1i(pu.uMode, 0);
        gl.uniform1f(pu.uSigma, Math.min(4, (2.5+settings.curlRadius*0.15)/2));
        gl.activeTexture(gl.TEXTURE1);
        gl.bindFramebuffer(gl.FRAMEBUFFER, second.buffer);
        gl.bindTexture(gl.TEXTURE_2D, first.texture);
        gl.uniform2f(pu.uStep, 1/first.width, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindFramebuffer(gl.FRAMEBUFFER, first.buffer);
        gl.bindTexture(gl.TEXTURE_2D, second.texture);
        gl.uniform2f(pu.uStep, 0, 1/first.height);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0,0,canvas.width,canvas.height);
        gl.useProgram(prog.program);
        gl.activeTexture(gl.TEXTURE0);
      }

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform1i(u.uPass, 0);
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
      gl.uniform1i(u.uPass, 1);
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
      if (peeled) {
        gl.useProgram(post.program);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, targets[0].texture);
        gl.uniform1i(pu.uMode, 1);
        gl.uniform1f(pu.uStrength, settings.shadow*0.6);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.useProgram(prog.program);
        gl.activeTexture(gl.TEXTURE0);
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LESS);
        gl.uniform1i(u.uPass, 3);
        gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
        gl.disable(gl.DEPTH_TEST);
      }
    }

    function wake() { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); }

    function frame(now) {
      raf = 0;
      if (resizePending) { resizePending=false; applyLayout(); }
      if (!visible || document.hidden) return;
      const dt = last ? clamp((now-last)/1000, 0.001, 1/30) : 1/60;
      last = now;
      if (state.intro < 1 && sticker.ready) state.intro = Math.min(1, state.intro + dt/1.1);

      const introHold = state.intro < 0.2;
      const peelTarget = introHold ? 0.3 : state.press ? settings.activePeel : state.hover ? settings.hoverPeel : 0;
      const isActive = state.press || state.hover;
      spring(state, "peel", peelTarget, isActive ? 3 : 3.6, isActive ? 0.7 : 0.62, dt);
      spring(state, "lift", state.press ? 0.6 : 0, 3.2, 0.55, dt);
      let dirTarget = settings.peelDirection;
      if (settings.followPointer && state.hover && Math.hypot(state.local.x, state.local.y) > Math.min(settings.width, h())*0.12) {
        dirTarget = Math.atan2(state.local.x, -state.local.y);
      }
      if (state.press && Math.hypot(state.local.x, state.local.y) > Math.min(settings.width, h())*0.12) {
        dirTarget = Math.atan2(state.local.x, -state.local.y);
      }
      if (!introHold) state.dir += wrapAngle(dirTarget - state.dir) * (1 - Math.exp(-dt/0.12));
      const lightTarget = state.pointer.inside
        ? { x: state.pointer.x, y: state.pointer.y, z: LIGHT_HEIGHT }
        : { x: bounds.width/2 - settings.width*0.45, y: bounds.height/2 - h()*0.9, z: LIGHT_HEIGHT*1.6 };
      const follow = 1 - Math.exp(-dt/0.08);
      state.light.x += (lightTarget.x - state.light.x) * follow;
      state.light.y += (lightTarget.y - state.light.y) * follow;
      state.light.z += (lightTarget.z - state.light.z) * follow;
      canvas.style.opacity = String(clamp(state.intro/0.12, 0, 1));
      draw();
      const moving = state.intro<1 || Math.abs(state.peel-peelTarget)>0.0005 || Math.abs(state.peelV)>0.0005 ||
        Math.abs(wrapAngle(dirTarget-state.dir))>0.002 || Math.hypot(lightTarget.x-state.light.x, lightTarget.y-state.light.y, lightTarget.z-state.light.z)>0.5;
      if (moving) raf = requestAnimationFrame(frame); else last = 0;
    }

    // Events
    function onMove(e) {
      const p = parentPt(e);
      state.pointer.x = p.x; state.pointer.y = p.y;
      state.pointer.inside = p.x>=0 && p.y>=0 && p.x<=bounds.width && p.y<=bounds.height;
      const local = toLocal(p);
      const over = solid(local);
      state.hover = over;
      if (over) hit.style.cursor = "grab"; else hit.style.cursor = "";
      state.local = local;
      wake();
    }
    function onLeave() { state.hover = false; hit.style.cursor = ""; wake(); }

    hit.addEventListener("pointermove", onMove);
    hit.addEventListener("pointerleave", onLeave);
    hit.addEventListener("pointerdown", function(e){ state.press = true; hit.setPointerCapture && hit.setPointerCapture(e.pointerId); e.preventDefault(); wake(); });
    hit.addEventListener("pointerup", function(e){ state.press = false; hit.releasePointerCapture && hit.releasePointerCapture(e.pointerId); wake(); });
    hit.addEventListener("pointercancel", function(){ state.press = false; wake(); });
    window.addEventListener("pointermove", onMove, { passive:true });

    const ro = new ResizeObserver(()=>{ layout(); wake(); });
    ro.observe(parent);
    const io = new IntersectionObserver(es=>{
      visible = es.some(e=>e.isIntersecting);
      if (visible) { last=0; wake(); }
    });
    io.observe(parent);
    document.addEventListener("visibilitychange", ()=>{ last=0; wake(); });

    load(settings.imageSrc);
    applyLayout();
    wake();
  }

  window.StickerPeel = { mount, wrap: mount };
})();
