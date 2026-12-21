/* PixelCard — React Bits 组件的无 React 移植（下载弹窗面板专用）
   网格像素随鼠标出现/闪烁，颜色跟随站点黑白主题；离场后自动淡出并停止动画循环 */
(function () {
  "use strict";

  var GAP = 8;
  var SPEED = 28;
  var PIXEL_SIZE = 1.7;
  var REVEAL_MS = 600;
  var SPOTLIGHT = 0.35;
  var GLOW = 0.22;
  var OPACITY = 0.42;
  var FADE = 0.38;
  var APPEAR = 0.26;
  var EXIT = 0.22;

  var PALETTE = {
    dark: { colors: ["#f8fafc", "#f1f5f9", "#cbd5e1"], glow: "#cbd5e1" },
    light: { colors: ["#18181b", "#52525b", "#a1a1aa"], glow: "#71717a" }
  };

  function clamp(v, min, max) { return Math.min(Math.max(v, min), max); }

  function smoothstep(edge0, edge1, value) {
    var t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function easeOutBack(t) {
    var c = 1.9;
    var u = t - 1;
    return 1 + (c + 1) * u * u * u + c * u * u;
  }

  var _toRgbCtx = null;
  function toRgb(color) {
    if (!_toRgbCtx) {
      var c = document.createElement("canvas");
      c.width = 1; c.height = 1;
      _toRgbCtx = c.getContext("2d", { willReadFrequently: true });
    }
    if (!_toRgbCtx) return [255, 255, 255];
    _toRgbCtx.clearRect(0, 0, 1, 1);
    _toRgbCtx.fillStyle = "#fff";
    _toRgbCtx.fillStyle = color;
    _toRgbCtx.fillRect(0, 0, 1, 1);
    var d = _toRgbCtx.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2]];
  }

  function currentTone() {
    var t = document.documentElement.getAttribute("data-theme") || "auto";
    if (t === "dark") return "dark";
    if (t === "light") return "light";
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function mount(container) {
    var dummy = { destroy: function () {} };
    if (!container) return dummy;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return dummy;

    var canvas = document.createElement("canvas");
    canvas.className = "pixel-card-canvas";
    canvas.setAttribute("aria-hidden", "true");
    container.insertBefore(canvas, container.firstChild);
    var ctx = canvas.getContext("2d");
    if (!ctx) { canvas.remove(); return dummy; }

    var tone = currentTone();
    var settings = {
      colors: PALETTE[tone].colors.slice(),
      gap: GAP,
      speed: SPEED,
      pixelSize: PIXEL_SIZE,
      glowColor: toRgb(PALETTE[tone].glow),
      opacity: OPACITY,
      fade: FADE,
      tone: tone
    };

    var state = {
      alive: true,
      raf: 0,
      last: 0,
      time: 0,
      width: 0,
      height: 0,
      ratio: 1,
      key: "",
      count: 0,
      x: new Float32Array(0),
      y: new Float32Array(0),
      tint: new Uint8Array(0),
      size: new Float32Array(0),
      phase: new Float32Array(0),
      rate: new Float32Array(0),
      jitter: new Float32Array(0),
      presence: new Float32Array(0),
      delay: new Float32Array(0),
      mask: new Float32Array(0),
      maskKey: "",
      active: false,
      changedAt: 0,
      originX: 0,
      originY: 0,
      maxDistance: 1,
      pointerX: 0,
      pointerY: 0,
      spotX: 0,
      spotY: 0,
      spotVX: 0,
      spotVY: 0,
      spotPower: 0,
      hovering: false,
      dt: 1 / 60,
      releaseAt: -1,
      introAt: 0
    };

    function refreshPalette() {
      var now = currentTone();
      if (now === settings.tone) return;
      settings.tone = now;
      settings.colors = PALETTE[now].colors.slice();
      settings.glowColor = toRgb(PALETTE[now].glow);
    }

    function wake() {
      if (!state.raf && state.alive) state.raf = requestAnimationFrame(frame);
    }

    function schedule() {
      var span = REVEAL_MS / 1000;
      var far = 1;
      var i;
      for (i = 0; i < state.count; i++) {
        far = Math.max(far, Math.hypot(state.x[i] - state.originX, state.y[i] - state.originY));
      }
      state.maxDistance = far;
      for (i = 0; i < state.count; i++) {
        var distance = Math.hypot(state.x[i] - state.originX, state.y[i] - state.originY) / far;
        state.delay[i] = state.active
          ? distance * span * 0.82 + state.jitter[i] * span * 0.18
          : (1 - distance) * span * 0.45 + state.jitter[i] * span * 0.1;
      }
    }

    function setActiveState(value, x, y) {
      if (state.active === value) return;
      state.active = value;
      state.changedAt = state.time;
      if (value) {
        var usePointer = x !== undefined && y !== undefined;
        state.originX = usePointer ? x : state.width / 2;
        state.originY = usePointer ? y : state.height / 2;
      }
      schedule();
      wake();
    }

    function build() {
      var s = settings;
      var width = Math.max(1, Math.round(container.clientWidth));
      var height = Math.max(1, Math.round(container.scrollHeight || container.clientHeight));
      var ratio = Math.min(window.devicePixelRatio || 1, 2);
      var key = [width, height, ratio, s.gap, s.pixelSize, s.colors.join(",")].join("|");
      if (key === state.key) return;
      state.key = key;
      state.width = width;
      state.height = height;
      state.ratio = ratio;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.height = height + "px";

      var columns = Math.floor((width - 1) / s.gap) + 1;
      var rows = Math.floor((height - 1) / s.gap) + 1;
      var offsetX = (width - (columns - 1) * s.gap) / 2;
      var offsetY = (height - (rows - 1) * s.gap) / 2;
      var count = columns * rows;
      var previous = state.presence;
      state.count = count;
      state.x = new Float32Array(count);
      state.y = new Float32Array(count);
      state.tint = new Uint8Array(count);
      state.size = new Float32Array(count);
      state.phase = new Float32Array(count);
      state.rate = new Float32Array(count);
      state.jitter = new Float32Array(count);
      state.presence = new Float32Array(count);
      state.delay = new Float32Array(count);
      var i = 0;
      for (var col = 0; col < columns; col++) {
        for (var row = 0; row < rows; row++) {
          state.x[i] = offsetX + col * s.gap;
          state.y[i] = offsetY + row * s.gap;
          state.tint[i] = Math.floor(Math.random() * s.colors.length);
          state.size[i] = s.pixelSize * (0.25 + Math.random() * 0.75);
          state.phase[i] = Math.random() * Math.PI * 2;
          state.rate[i] = 0.55 + Math.random() * 0.9;
          state.jitter[i] = Math.random();
          if (previous.length) state.presence[i] = previous[Math.min(i, previous.length - 1)];
          i++;
        }
      }
      state.maxDistance = Math.hypot(width, height);
      if (!state.active) {
        state.originX = width / 2;
        state.originY = height / 2;
        state.spotX = state.originX;
        state.spotY = state.originY;
      }
      schedule();
    }

    function draw() {
      var s = settings;
      var width = state.width;
      var height = state.height;
      var ratio = state.ratio;
      var i;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);

      var maskKey = state.count + "|" + width + "|" + height + "|" + s.fade;
      if (state.maskKey !== maskKey) {
        state.maskKey = maskKey;
        state.mask = new Float32Array(state.count);
        var near = Math.min(width, height) * 0.05;
        var far = Math.min(width, height) * 0.42;
        for (i = 0; i < state.count; i++) {
          var edge = Math.min(state.x[i], width - state.x[i], state.y[i], height - state.y[i]);
          var tt = clamp((edge - near) / (far - near), 0, 1);
          state.mask[i] = 1 - s.fade * tt * tt * tt * (tt * (tt * 6 - 15) + 10);
        }
      }

      var presenceSum = 0;
      var elapsed = state.time - state.changedAt;
      var appearStep = state.dt / APPEAR;
      var exitStep = state.dt / EXIT;
      for (i = 0; i < state.count; i++) {
        var cur = state.presence[i];
        var ready = elapsed >= state.delay[i];
        var target = state.active ? (ready ? 1 : 0) : ready ? 0 : cur;
        if (target > cur) state.presence[i] = Math.min(1, cur + appearStep);
        else if (target < cur) state.presence[i] = Math.max(0, cur - exitStep);
        presenceSum += state.presence[i];
      }
      var presenceAvg = state.count ? presenceSum / state.count : 0;

      if (s.glow > 0 && presenceAvg > 0.001) {
        var rgb = s.glowColor;
        var cx = state.spotPower > 0.01 ? state.spotX : state.originX;
        var cy = state.spotPower > 0.01 ? state.spotY : state.originY;
        var reach = Math.max(width, height) * 0.85;
        var gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, reach);
        var strength = s.glow * s.opacity * 0.32 * Math.min(1, presenceAvg * 1.4);
        gradient.addColorStop(0, "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + strength + ")");
        gradient.addColorStop(0.45, "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + (strength * 0.35) + ")");
        gradient.addColorStop(1, "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + ",0)");
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
      }

      var spotRadius = Math.min(width, height) * 0.38 + 30;
      var spotStrength = SPOTLIGHT * state.spotPower;
      var twinkle = smoothstep(0, 100, s.speed) > 0 ? 1 : 0;
      var frequency = (s.speed / 35) * 1.35;

      for (var color = 0; color < s.colors.length; color++) {
        ctx.fillStyle = s.colors[color];
        for (i = 0; i < state.count; i++) {
          if (state.tint[i] !== color) continue;
          var presence = state.presence[i];
          if (presence <= 0.002) continue;
          var x = state.x[i];
          var y = state.y[i];
          var size = state.size[i];
          var alpha = 0.5 + presence * 0.38;
          if (twinkle) {
            var wave = Math.sin(state.phase[i] + state.time * frequency * state.rate[i]);
            size *= 0.62 + 0.38 * wave;
            alpha += 0.12 * wave + (state.jitter[i] > 0.92 ? 0.35 * Math.max(0, wave) : 0);
          }
          size *= easeOutBack(presence);
          var flash = presence < 1 && state.active ? Math.sin(presence * Math.PI) : 0;
          size *= 1 + flash * 0.9;
          alpha += flash * 0.6;
          if (spotStrength > 0.001) {
            var nearSpot = smoothstep(spotRadius, 0, Math.hypot(x - state.spotX, y - state.spotY));
            size *= 1 + spotStrength * nearSpot * nearSpot * 2.4;
            alpha += spotStrength * nearSpot * 0.45;
          }
          alpha = Math.min(1, alpha) * state.mask[i] * s.opacity;
          if (alpha <= 0.004) continue;
          if (size <= 0.05) continue;
          ctx.globalAlpha = alpha;
          ctx.fillRect(x - size * 0.5, y - size * 0.5, size, size);
        }
      }
      ctx.globalAlpha = 1;
      return presenceSum;
    }

    function frame(now) {
      state.raf = 0;
      if (!state.alive) return;
      var dt = state.last ? Math.min(0.05, (now - state.last) / 1000) : 1 / 60;
      state.last = now;
      state.dt = dt;
      state.time += dt;
      refreshPalette();
      build();

      if (state.introAt >= 0 && state.time >= state.introAt) {
        state.introAt = -1;
        if (!state.active) {
          setActiveState(true);
          state.releaseAt = state.time + REVEAL_MS / 1000 + 0.7;
        }
      }

      if (state.releaseAt >= 0 && state.time >= state.releaseAt && !state.hovering) {
        state.releaseAt = -1;
        setActiveState(false);
      }

      var want = state.hovering ? 1 : 0;
      state.spotPower += (want - state.spotPower) * (1 - Math.exp(-(want ? 6 : 3) * dt));
      var stiffness = 120;
      var damping = 2 * Math.sqrt(stiffness) * 0.9;
      state.spotVX += (stiffness * (state.pointerX - state.spotX) - damping * state.spotVX) * dt;
      state.spotVY += (stiffness * (state.pointerY - state.spotY) - damping * state.spotVY) * dt;
      state.spotX += state.spotVX * dt;
      state.spotY += state.spotVY * dt;

      var presence = draw();
      var settling =
        state.active ||
        state.introAt >= 0 ||
        presence > 0 ||
        state.spotPower > 0.002 ||
        Math.abs(state.spotVX) + Math.abs(state.spotVY) > 0.5;
      if (settling) state.raf = requestAnimationFrame(frame);
      else state.last = 0;
    }

    function local(event) {
      var rect = container.getBoundingClientRect();
      return [
        event.clientX - rect.left - container.clientLeft + container.scrollLeft,
        event.clientY - rect.top - container.clientTop + container.scrollTop
      ];
    }

    function onEnter(event) {
      var pt = local(event);
      state.hovering = event.pointerType !== "touch";
      state.pointerX = pt[0];
      state.pointerY = pt[1];
      if (state.spotPower < 0.01) {
        state.spotX = pt[0];
        state.spotY = pt[1];
        state.spotVX = 0;
        state.spotVY = 0;
      }
      state.releaseAt = -1;
      state.introAt = -1;
      refreshPalette();
      setActiveState(true, pt[0], pt[1]);
      wake();
    }

    function onMove(event) {
      var pt = local(event);
      state.pointerX = pt[0];
      state.pointerY = pt[1];
      wake();
    }

    function onLeave(event) {
      state.hovering = false;
      if (event.pointerType === "touch") {
        state.releaseAt = state.time + 1.2;
      } else {
        setActiveState(false);
      }
      wake();
    }

    container.addEventListener("pointerenter", onEnter);
    container.addEventListener("pointermove", onMove);
    container.addEventListener("pointerleave", onLeave);
    container.addEventListener("pointercancel", onLeave);

    var ro = null;
    if (window.ResizeObserver) {
      ro = new ResizeObserver(function () { build(); wake(); });
      ro.observe(container);
    }
    function onResize() { build(); wake(); }
    window.addEventListener("resize", onResize);

    build();
    state.originX = state.width / 2;
    state.originY = state.height / 2;
    state.pointerX = state.originX;
    state.pointerY = state.originY;
    state.spotX = state.originX;
    state.spotY = state.originY;
    wake();

    return {
      destroy: function () {
        if (!state.alive) return;
        state.alive = false;
        cancelAnimationFrame(state.raf);
        state.raf = 0;
        if (ro) ro.disconnect();
        window.removeEventListener("resize", onResize);
        container.removeEventListener("pointerenter", onEnter);
        container.removeEventListener("pointermove", onMove);
        container.removeEventListener("pointerleave", onLeave);
        container.removeEventListener("pointercancel", onLeave);
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      }
    };
  }

  window.PixelCardModal = { mount: mount };
})();
