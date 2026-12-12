/* 두 캔버스가 같은 시간 기준으로 감속한다. 속도 단위는 라디안/ms. */
function studioMotion(rotate, redraw) {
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
    var dt = Math.max(0, now - last), decay = Math.exp(-dt / 210);
    last = now;
    if (motion.matches || dt > 120 || Math.hypot(vx, vy) < 0.00004) return;
    rotate(vx * 210 * (1 - decay), vy * 210 * (1 - decay));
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
