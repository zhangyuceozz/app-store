/* SwipeToast 组件（React Bits, JavaScript + CSS 变体）原生 JS 移植版
   来源：https://reactbits.dev/components/swipe-toast
   去掉 React / motion / hugeicons 依赖：用 Web Animations API + 原生指针事件实现同等交互 */
(function () {
  'use strict';

  var EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
  var FLICK = 0.11;
  var DEAD_ZONE = 3;
  var RESIST_PX = 24;
  var EXIT = 0.7;

  var active = null;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function rubberband(over, dim, c) {
    c = c == null ? 0.55 : c;
    return (over * dim * c) / (dim + c * Math.abs(over));
  }

  function velocityOf(hist) {
    if (hist.length < 2) return 0;
    var t0 = hist[0][0], y0 = hist[0][1];
    var t1 = hist[hist.length - 1][0], y1 = hist[hist.length - 1][1];
    return performance.now() - t1 > 100 ? 0 : (y1 - y0) / Math.max(1, t1 - t0);
  }

  function createToast(o, onFinish) {
    var title = o.title == null ? 'File archived' : o.title;
    var description = o.description == null ? '' : o.description;
    var icon = o.icon;
    var background = o.background || '#1c1c1e';
    var color = o.color || '#fafafa';
    var fuseColor = o.fuseColor || '#f5a524';
    var width = o.width == null ? 356 : o.width;
    var radius = o.radius == null ? 12 : o.radius;
    var slideMs = o.slideMs == null ? 400 : o.slideMs;
    var settleBounce = o.settleBounce == null ? 0.2 : o.settleBounce;
    var swipeDistance = o.swipeDistance == null ? 40 : o.swipeDistance;
    var duration = o.duration == null ? 4000 : o.duration;
    var fuse = o.fuse || 'bottom';
    var pauseOnHover = o.pauseOnHover !== false;
    var dismissible = o.dismissible !== false;

    var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    var root = document.createElement('div');
    root.className = 'swipe-toast' + (o.className ? ' ' + o.className : '');
    root.setAttribute('data-phase', 'open');
    root.setAttribute('data-inline', 'false');
    root.setAttribute('data-fuse', duration > 0 ? fuse : 'none');
    root.setAttribute('data-dismissible', dismissible ? 'true' : 'false');
    root.setAttribute('data-mounted', 'false');
    root.style.setProperty('--st-bg', background);
    root.style.setProperty('--st-ink', color);
    root.style.setProperty('--st-fuse', fuseColor);
    root.style.setProperty('--st-w', width + 'px');
    root.style.setProperty('--st-radius', radius + 'px');
    root.style.setProperty('--st-slide', slideMs + 'ms');

    root.innerHTML =
      '<div class="swipe-toast__gate"><div class="swipe-toast__lift">' +
        '<div class="swipe-toast__card" role="status" aria-live="polite" aria-atomic="true" tabindex="0">' +
          (icon ? '<span class="swipe-toast__icon" aria-hidden="true">' + icon + '</span>' : '') +
          '<span class="swipe-toast__body">' +
            '<span class="swipe-toast__title">' + esc(title) + '</span>' +
            (description ? '<span class="swipe-toast__desc">' + esc(description) + '</span>' : '') +
          '</span>' +
          '<i class="swipe-toast__fuse" aria-hidden="true"></i>' +
        '</div>' +
      '</div></div>';

    var card = root.querySelector('.swipe-toast__card');
    var fuseEl = root.querySelector('.swipe-toast__fuse');

    var phase = 'open';
    var leaving = false;
    var destroyed = false;
    var y = 0;
    var anim = null;
    var snapAnim = null;
    var closeTimer = 0;
    var drag = null;
    var pendingClose = null;
    var flags = { hover: false, interacting: false, focus: false, hidden: false };

    function setY(v) {
      y = v;
      card.style.transform = 'translateY(' + v + 'px)';
    }

    function syncFuse() {
      if (!anim) return;
      if (flags.hover || flags.interacting || flags.focus || flags.hidden) anim.pause();
      else if (anim.playState === 'paused') anim.play();
    }

    function startFuse() {
      if (duration <= 0 || !fuseEl || !fuseEl.animate) return;
      if (anim) {
        anim.onfinish = null;
        anim.cancel();
      }
      anim = fuseEl.animate(
        [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }],
        { duration: duration, easing: 'linear', fill: 'forwards' }
      );
      anim.onfinish = function () { close('timeout'); };
      syncFuse();
    }

    function finish(why) {
      if (phase === 'gone') return;
      phase = 'gone';
      root.setAttribute('data-phase', 'gone');
      leaving = false;
      if (onFinish) onFinish(why);
    }

    function close(why) {
      if (phase !== 'open' || leaving) return;
      if (drag) {
        pendingClose = why;
        return;
      }
      if (anim) anim.pause();
      var instant = why === 'escape';
      if (instant) root.setAttribute('data-instant', '');
      phase = 'closing';
      root.setAttribute('data-phase', 'closing');
      clearTimeout(closeTimer);
      closeTimer = setTimeout(function () { finish(why); }, instant ? 0 : slideMs * EXIT + 60);
    }

    function rescue() {
      clearTimeout(closeTimer);
      root.removeAttribute('data-instant');
      if (snapAnim) { snapAnim.cancel(); snapAnim = null; }
      setY(0);
      card.style.opacity = '1';
      phase = 'open';
      root.setAttribute('data-phase', 'open');
      startFuse();
    }

    function swipeOut(dy) {
      if (anim) anim.pause();
      leaving = true;
      pendingClose = null;
      if (!reduce) {
        var to = dy + card.offsetHeight;
        try {
          card.animate(
            [{ transform: 'translateY(' + dy + 'px)' }, { transform: 'translateY(' + to + 'px)' }],
            { duration: 300, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'forwards' }
          );
        } catch (_) {
          setY(to);
        }
      }
      try {
        var fade = card.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: EASE_OUT, fill: 'forwards' });
        fade.onfinish = function () { finish('swipe'); };
      } catch (_) {
        setTimeout(function () { finish('swipe'); }, 200);
      }
    }

    card.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || !dismissible || drag || leaving) return;
      if (e.target.closest && e.target.closest('button')) return;
      if (phase === 'closing') rescue();
      try { card.setPointerCapture(e.pointerId); } catch (_) {}
      if (snapAnim) { snapAnim.cancel(); snapAnim = null; }
      setY(0);
      drag = {
        id: e.pointerId,
        startY: e.clientY,
        grab: null,
        moved: false,
        hist: [[performance.now(), 0]]
      };
      flags.interacting = true;
      syncFuse();
    });

    card.addEventListener('pointermove', function (e) {
      var d = drag;
      if (!d || d.id !== e.pointerId) return;
      if (d.grab === null) {
        if (Math.abs(e.clientY - d.startY) < DEAD_ZONE) return;
        d.grab = e.clientY - y;
        card.dataset.swiping = '';
      }
      var raw = e.clientY - d.grab;
      var next = raw >= 0 ? raw : rubberband(raw, RESIST_PX);
      setY(next);
      d.moved = true;
      d.hist.push([performance.now(), next]);
      if (d.hist.length > 4) d.hist.shift();
    });

    function onPointerUp(e) {
      var d = drag;
      if (!d || d.id !== e.pointerId) return;
      drag = null;
      delete card.dataset.swiping;
      try { card.releasePointerCapture(e.pointerId); } catch (_) {}
      flags.interacting = false;
      var dy = y;
      var v = velocityOf(d.hist);
      if (e.type === 'pointerup' && dy > 0 && (v > FLICK || (dy >= swipeDistance && v >= 0))) {
        swipeOut(dy);
        return;
      }
      if (d.moved) {
        if (reduce) {
          setY(0);
        } else {
          var from = dy;
          var overshoot = 1 + Math.max(0, settleBounce) * 1.6;
          try {
            snapAnim = card.animate(
              [
                { transform: 'translateY(' + from + 'px)' },
                { transform: 'translateY(' + (-from * 0.06 * settleBounce * 5) + 'px)' },
                { transform: 'translateY(0px)' }
              ],
              { duration: 500, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
            );
            snapAnim.onfinish = function () {
              snapAnim = null;
              setY(0);
            };
          } catch (_) {
            setY(0);
          }
        }
      }
      var queued = pendingClose;
      pendingClose = null;
      if (queued) close(queued);
      else syncFuse();
    }
    card.addEventListener('pointerup', onPointerUp);
    card.addEventListener('pointercancel', onPointerUp);
    card.addEventListener('lostpointercapture', onPointerUp);

    card.addEventListener('pointerenter', function (e) {
      if (pauseOnHover && e.pointerType === 'mouse') {
        flags.hover = true;
        syncFuse();
      }
    });
    card.addEventListener('pointerleave', function (e) {
      if (e.pointerType === 'mouse') {
        flags.hover = false;
        syncFuse();
      }
    });
    card.addEventListener('focus', function () {
      flags.focus = true;
      syncFuse();
    });
    card.addEventListener('blur', function (e) {
      if (!card.contains(e.relatedTarget)) {
        flags.focus = false;
        syncFuse();
      }
    });
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && dismissible) {
        e.stopPropagation();
        close('escape');
      }
    });

    function onVisibility() {
      flags.hidden = document.hidden;
      syncFuse();
    }
    document.addEventListener('visibilitychange', onVisibility);

    function start() {
      requestAnimationFrame(function () {
        if (!destroyed) root.setAttribute('data-mounted', 'true');
      });
      startFuse();
    }

    function destroy() {
      destroyed = true;
      clearTimeout(closeTimer);
      if (anim) {
        anim.onfinish = null;
        anim.cancel();
        anim = null;
      }
      if (snapAnim) {
        snapAnim.cancel();
        snapAnim = null;
      }
      document.removeEventListener('visibilitychange', onVisibility);
      if (root.parentNode) root.parentNode.removeChild(root);
    }

    return { el: root, start: start, destroy: destroy, close: close };
  }

  function showSwipeToast(opts) {
    opts = opts || {};
    if (active) {
      active.destroy();
      active = null;
    }
    var toast = createToast(opts, function (why) {
      if (active === toast) active = null;
      toast.destroy();
      if (typeof opts.onClose === 'function') opts.onClose(why);
    });
    active = toast;
    document.body.appendChild(toast.el);
    toast.start();
    return toast;
  }

  window.showSwipeToast = showSwipeToast;
})();
