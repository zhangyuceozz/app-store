/* Magnet 组件（React Bits, JavaScript + CSS 变体）原生 JS 移植版
   来源：https://reactbits.dev/components/magnet
   将 React 组件中的弹簧跟随 / 磁场判定逻辑 1:1 移植到原生环境，用于进入页长按按钮 */
(function () {
  'use strict';

  var DEFAULT_SPRING = { stiffness: 170, damping: 16, mass: 1 };

  function smoothstep(edge0, edge1, value) {
    var t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  }

  var registry = new Set();
  var field = { pointer: null, owner: null };
  var detach = null;

  function reach(rect, pointer) {
    var dx = pointer.x - (rect.left + rect.width / 2);
    var dy = pointer.y - (rect.top + rect.height / 2);
    var outside = Math.hypot(
      Math.max(0, Math.abs(dx) - rect.width / 2),
      Math.max(0, Math.abs(dy) - rect.height / 2)
    );
    return { dx: dx, dy: dy, outside: outside };
  }

  function arbitrate() {
    var winner = null;
    var nearest = Infinity;
    var closest = Infinity;
    registry.forEach(function (entry) {
      var s = entry.settings;
      var near = null;
      if (field.pointer && !s.disabled && !entry.reduce) {
        near = reach(entry.wrapper.getBoundingClientRect(), field.pointer);
        if (near.outside > s.padding) near = null;
      }
      if (!s.exclusive) {
        if (near || entry.active) entry.wake();
        return;
      }
      if (!near) return;
      var center = Math.hypot(near.dx, near.dy);
      if (near.outside < nearest || (near.outside === nearest && center < closest)) {
        winner = entry;
        nearest = near.outside;
        closest = center;
      }
    });
    var previous = field.owner;
    field.owner = winner;
    if (previous && previous !== winner) previous.wake();
    if (winner) winner.wake();
  }

  function attach() {
    var onPointerMove = function (event) {
      if (event.pointerType === 'touch') return;
      field.pointer = { x: event.clientX, y: event.clientY };
      arbitrate();
    };
    var onLeave = function () {
      field.pointer = null;
      arbitrate();
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', arbitrate, { passive: true, capture: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('blur', onLeave);
    return function () {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', arbitrate, { capture: true });
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onLeave);
    };
  }

  function mountMagnet(wrapper, inner, opts) {
    var o = opts || {};
    var settings = {
      padding: Math.max(0, o.padding == null ? 100 : o.padding),
      disabled: !!o.disabled,
      strength: Math.max(0.1, o.magnetStrength == null ? 2 : o.magnetStrength),
      maxOffset: o.maxOffset,
      exclusive: o.exclusive !== false,
      axis: o.axis || 'both',
      tilt: o.tilt || 0,
      scale: o.scale == null ? 1 : o.scale,
      stiffness: Math.max(1, o.spring && o.spring.stiffness != null ? o.spring.stiffness : DEFAULT_SPRING.stiffness),
      damping: Math.max(0, o.spring && o.spring.damping != null ? o.spring.damping : DEFAULT_SPRING.damping),
      mass: Math.max(0.01, o.spring && o.spring.mass != null ? o.spring.mass : DEFAULT_SPRING.mass)
    };

    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var current = { x: 0, y: 0, tiltX: 0, tiltY: 0, scale: 1 };
    var velocity = { x: 0, y: 0, tiltX: 0, tiltY: 0, scale: 0 };
    var active = false;
    var raf = 0;
    var last = 0;

    function solve(target, dt) {
      var resting = true;
      Object.keys(current).forEach(function (key) {
        var force = settings.stiffness * (target[key] - current[key]) - settings.damping * velocity[key];
        velocity[key] += (force / settings.mass) * dt;
        current[key] += velocity[key] * dt;
        var epsilon = key === 'scale' ? 0.001 : 0.05;
        if (Math.abs(target[key] - current[key]) > epsilon || Math.abs(velocity[key]) > epsilon) resting = false;
      });
      return resting;
    }

    function measure() {
      var target = { x: 0, y: 0, tiltX: 0, tiltY: 0, scale: 1 };
      if (settings.disabled || reduce || !field.pointer) return { target: target, engaged: false };
      if (settings.exclusive && field.owner !== entry) return { target: target, engaged: false };
      var rect = wrapper.getBoundingClientRect();
      var r = reach(rect, field.pointer);
      if (r.outside > settings.padding) return { target: target, engaged: false };
      var pull = settings.padding > 0 ? 1 - smoothstep(settings.padding * 0.5, settings.padding, r.outside) : 1;
      var x = settings.axis === 'y' ? 0 : (r.dx / settings.strength) * pull;
      var y = settings.axis === 'x' ? 0 : (r.dy / settings.strength) * pull;
      if (settings.maxOffset !== undefined && settings.maxOffset !== null) {
        var length = Math.hypot(x, y);
        if (length > settings.maxOffset) {
          x *= settings.maxOffset / length;
          y *= settings.maxOffset / length;
        }
      }
      var nx = Math.max(-1, Math.min(1, r.dx / Math.max(rect.width / 2, 1)));
      var ny = Math.max(-1, Math.min(1, r.dy / Math.max(rect.height / 2, 1)));
      target.x = x;
      target.y = y;
      target.tiltX = -ny * settings.tilt * pull;
      target.tiltY = nx * settings.tilt * pull;
      target.scale = 1 + (settings.scale - 1) * pull;
      return { target: target, engaged: true };
    }

    function apply() {
      var x = current.x, y = current.y, tiltX = current.tiltX, tiltY = current.tiltY, scale = current.scale;
      var turned = Math.abs(tiltX) > 0.01 || Math.abs(tiltY) > 0.01;
      inner.style.transform = 'translate3d(' + x.toFixed(2) + 'px, ' + y.toFixed(2) + 'px, 0)' +
        (turned ? ' perspective(800px) rotateX(' + tiltX.toFixed(2) + 'deg) rotateY(' + tiltY.toFixed(2) + 'deg)' : '') +
        (Math.abs(scale - 1) > 0.0005 ? ' scale(' + scale.toFixed(4) + ')' : '');
    }

    function frame(now) {
      raf = 0;
      var dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
      last = now;
      var m = measure();
      var target = m.target, engaged = m.engaged;
      if (engaged !== active) {
        active = engaged;
        entry.active = engaged;
        if (engaged) wrapper.setAttribute('data-magnet-active', '');
        else wrapper.removeAttribute('data-magnet-active');
      }
      var steps = Math.ceil(dt / (1 / 120));
      var resting = true;
      for (var i = 0; i < steps; i++) resting = solve(target, dt / steps);
      if (resting) {
        Object.keys(current).forEach(function (key) {
          current[key] = target[key];
          velocity[key] = 0;
        });
      }
      apply();
      if (!resting) raf = requestAnimationFrame(frame);
      else last = 0;
    }

    function wake() {
      if (reduce) return;
      if (!raf) raf = requestAnimationFrame(frame);
    }

    var entry = { wrapper: wrapper, settings: settings, reduce: reduce, wake: wake, active: false };
    registry.add(entry);
    if (!detach) detach = attach();
  }

  function init() {
    var wrapper = document.getElementById('hold-magnet');
    if (!wrapper) return;
    var inner = wrapper.querySelector('.magnet__inner');
    if (!inner) return;
    mountMagnet(wrapper, inner, {
      padding: 100,
      magnetStrength: 2,
      maxOffset: 18,
      scale: 1.02
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
