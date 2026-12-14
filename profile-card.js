/* ProfileCard — React Bits 组件的无 React 移植（弹簧、光照、全息参数与原文一致） */
(function () {
  "use strict";

  const THEMES = {
    dark: {
      "pc-frame-edge": "rgba(255, 255, 255, 0.08)",
      "pc-frame-highlight": "rgba(255, 255, 255, 0.07)",
      "pc-sheen": "rgba(255, 255, 255, 0.16)",
      "pc-blend": "color-dodge",
      "pc-holo-filter": "hue-rotate(0deg)",
      "pc-shade": "rgba(0, 0, 0, 0.4)"
    },
    light: {
      "pc-frame-edge": "rgba(24, 24, 27, 0.07)",
      "pc-frame-highlight": "rgba(255, 255, 255, 0.95)",
      "pc-sheen": "rgba(255, 255, 255, 0)",
      "pc-blend": "multiply",
      "pc-holo-filter": "invert(1) hue-rotate(180deg)",
      "pc-shade": "rgba(24, 24, 27, 0.14)"
    }
  };

  const CONFIG = {
    holo: 0.8,
    glare: 0.5,
    tiltStrength: 12,
    parallax: 8,
    intro: true
  };

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function currentTheme() {
    const attr = document.documentElement.getAttribute("data-theme");
    if (attr === "light") return "light";
    if (attr === "dark") return "dark";
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }

  function attach(el) {
    if (el.__pcBound) return;
    el.__pcBound = true;

    const palette = currentTheme();
    el.classList.add("profile-card");
    const vars = THEMES[palette];
    Object.keys(vars).forEach(k => el.style.setProperty("--" + k, vars[k]));
    el.style.setProperty("--pc-holo", String(CONFIG.holo));
    el.style.setProperty("--pc-glare", String(CONFIG.glare));
    el.style.setProperty("--pc-parallax", CONFIG.parallax + "px");
    el.style.setProperty("--pc-pattern", "linear-gradient(#000, #000)");
    el.style.setProperty("--pc-pattern-size", "100% 100%");
    el.style.setProperty("--pc-holo-gain", "0.75");
    el.style.setProperty("--pc-holo-detail", "0");

    ["sheen", "holo", "glare", "shade", "rim"].forEach(name => {
      const span = document.createElement("span");
      span.className = "profile-card__" + name;
      span.setAttribute("aria-hidden", "true");
      el.appendChild(span);
    });

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const size = { width: el.offsetWidth, height: el.offsetHeight };
    const x = { p: 0, v: 0, target: 0 };
    const y = { p: 0, v: 0, target: 0 };
    const light = { p: 0, target: 0 };
    let raf = 0;
    let last = 0;
    let slowUntil = 0;

    const write = () => {
      const angle = reduced ? 0 : CONFIG.tiltStrength;
      const tilt = Math.min(1, Math.hypot(x.p, y.p));
      const style = el.style;
      style.setProperty("--pc-light-x", ((x.p + 1) * 0.5 * size.width).toFixed(1) + "px");
      style.setProperty("--pc-light-y", ((y.p + 1) * 0.5 * size.height).toFixed(1) + "px");
      style.setProperty("--pc-pointer-x", ((x.p + 1) * 50).toFixed(2) + "%");
      style.setProperty("--pc-pointer-y", ((y.p + 1) * 50).toFixed(2) + "%");
      style.setProperty("--pc-band-x", (50 + x.p * 15).toFixed(2) + "%");
      style.setProperty("--pc-band-y", (50 + y.p * 15).toFixed(2) + "%");
      style.setProperty("--pc-rotate-x", (y.p * angle).toFixed(3) + "deg");
      style.setProperty("--pc-rotate-y", (-x.p * angle).toFixed(3) + "deg");
      style.setProperty("--pc-shift-x", (x.p * (reduced ? 0 : CONFIG.parallax)).toFixed(2) + "px");
      style.setProperty("--pc-shift-y", (y.p * (reduced ? 0 : CONFIG.parallax)).toFixed(2) + "px");
      style.setProperty("--pc-reach", tilt.toFixed(4));
      style.setProperty("--pc-tilt", (tilt * light.p).toFixed(4));
      style.setProperty("--pc-active", light.p.toFixed(4));
    };

    const frame = now => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      const slow = now < slowUntil;
      const stiffness = slow ? 24 : 120;
      const damping = slow ? 9 : 16;
      const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        [x, y].forEach(axis => {
          axis.v += (stiffness * (axis.target - axis.p) - damping * axis.v) * h;
          axis.p += axis.v * h;
        });
      }
      const tau = light.target > light.p ? 0.18 : slow ? 0.9 : 0.45;
      light.p += (light.target - light.p) * (1 - Math.exp(-dt / tau));
      write();
      const moving =
        Math.abs(x.target - x.p) > 0.0005 ||
        Math.abs(y.target - y.p) > 0.0005 ||
        Math.abs(x.v) > 0.0005 ||
        Math.abs(y.v) > 0.0005 ||
        Math.abs(light.target - light.p) > 0.002;
      if (moving) {
        raf = requestAnimationFrame(frame);
      } else {
        x.p = x.target;
        y.p = y.target;
        light.p = light.target;
        write();
        raf = 0;
      }
    };

    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const aim = (nx, ny, on) => {
      x.target = clamp(nx, -1, 1);
      y.target = clamp(ny, -1, 1);
      light.target = on === false ? 0 : 1;
      slowUntil = 0;
      wake();
    };

    const aimAt = event => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      aim(((event.clientX - rect.left) / rect.width) * 2 - 1, ((event.clientY - rect.top) / rect.height) * 2 - 1);
    };

    const release = () => aim(0, 0, false);
    const onEnter = event => {
      if (event.pointerType === "mouse") aimAt(event);
    };
    const onMove = event => {
      if (event.pointerType === "mouse") aimAt(event);
    };
    const onLeave = event => {
      if (event.pointerType === "mouse") release();
    };

    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);

    const observer = new ResizeObserver(() => {
      size.width = el.offsetWidth;
      size.height = el.offsetHeight;
      write();
    });
    observer.observe(el);

    if (CONFIG.intro && !reduced) {
      x.p = 0.62;
      y.p = -0.55;
      light.p = 1;
      slowUntil = performance.now() + 1400;
      write();
      wake();
    } else {
      write();
    }
  }

  function refresh(root) {
    // 下载条 + modal 整张 panel 都有 ProfileCard 特效
    const scope = root || document;
    const nodes = scope.querySelectorAll(".dl-btn, .modal .panel");
    for (let i = 0; i < nodes.length; i++) {
      if (!nodes[i].__pcBound) attach(nodes[i]);
    }
  }

  refresh();
  new MutationObserver(mutations => {
    // 只处理新增节点，避免每次 subtree 变化都全量重查 35+ 次
    for (const m of mutations) {
      for (const node of m.addedNodes) {
        if (node.nodeType !== 1) continue;
        const el = /** @type {Element} */ (node);
        if (el.matches && el.matches(".dl-btn, .modal .panel")) refresh(el);
        if (el.querySelectorAll) refresh(el);
      }
    }
  }).observe(document.body, { childList: true, subtree: true });
})();
