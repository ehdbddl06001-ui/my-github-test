/* 두 캔버스가 같은 시간 기준으로 감속한다. 속도 단위는 라디안/ms. */
function studioMotion(rotate, redraw, decayMs) {
  var tau = decayMs || 210;
  "use strict";
  var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var last = 0, vx = 0, vy = 0, frame = 0;
  function stop() {
    cancelAnimationFrame(frame);
    frame = vx = vy = 0;
    last = performance.now();
  }
  function drag(x, y) {
    var now = performance.now(), dt = Math.max(8, now - last);
    last = now;
    vx = x / dt; vy = y / dt;
    rotate(x, y);
  }
  function coast(now) {
    frame = 0;
    var dt = Math.max(0, now - last), decay = Math.exp(-dt / tau);
    last = now;
    if (motion.matches || dt > 120 || Math.hypot(vx, vy) < 0.00004) return;
    rotate(vx * tau * (1 - decay), vy * tau * (1 - decay));
    vx *= decay; vy *= decay;
    redraw();
    frame = requestAnimationFrame(coast);
  }
  function release() {
    if (motion.matches || performance.now() - last > 80) return;
    var cap = Math.max(1, Math.hypot(vx, vy) / 0.005);
    vx /= cap; vy /= cap;
    last = performance.now();
    frame = requestAnimationFrame(coast);
  }
  return { stop: stop, drag: drag, release: release, reduced: function () { return motion.matches; } };
}
// 해부 · 분자 뷰어 공통. 회전은 CSS 픽셀당 라디안, 휠은 픽셀로 환산한 뒤 지수 배율로 적용한다.
var MEDKOS_VIEW_CONTROLS = (function () {
  "use strict";
  var speeds = {
    fine:    {name:"정밀", rotate:0.006, wheel:0.0013, pinch:0.85, stopOnRelease:true},
    normal:  {name:"기본", rotate:0.014, wheel:0.0029, pinch:1.25},
    fast:    {name:"빠르게", rotate:0.021, wheel:0.0045, pinch:1.55}
  };
  var key = "medkos_view_speed", value = "normal";
  function valid(v) { return Object.prototype.hasOwnProperty.call(speeds,v); }
  try {
    var saved = localStorage.getItem(key);
    if (valid(saved)) value = saved;
  } catch (_) { /* 저장할 수 없으면 이 창에만 적용 */ }
  function current() { return speeds[value]; }
  function bind(select, changed) {
    Object.keys(speeds).forEach(function (v) { select.add(new Option(speeds[v].name, v)); });
    select.value = value;
    select.onchange = function () {
      if (!valid(select.value)) return;
      value = select.value;
      try { localStorage.setItem(key, value); } catch (_) {}
      if (changed) changed();
    };
  }
  function wheel(e) {
    var dy = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 140 : 1);
    // 트랙패드의 작은 변화는 그대로 합산하고 큰 휠 입력 한 번으로 화면이 사라지지 않도록 한다.
    return Math.exp(-Math.max(-140, Math.min(140, dy)) * current().wheel);
  }
  function zoomAt(cam, factor, x, y) {
    var z = Math.max(0.4, Math.min(8, cam.zoom * factor));
    var scale = z / cam.zoom;
    cam.pan = [x + (cam.pan[0] - x) * scale, y + (cam.pan[1] - y) * scale];
    cam.zoom = z;
  }
  return { current:current, bind:bind, wheel:wheel, zoomAt:zoomAt };
})();
