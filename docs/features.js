/* 각각 false로 배포하거나 이 기기에서 같은 이름의 localStorage 값을 "off"로 설정해 끈다. */
window.MEDKOS_FEATURES = (function () {
  "use strict";
  function enabled(key, rollout) {
    try { return rollout && localStorage.getItem(key) !== "off"; }
    catch (e) { return rollout; }
  }
  return Object.freeze({
    ENABLE_CONSTELLATION_BRIDGE_QUIZ:enabled("ENABLE_CONSTELLATION_BRIDGE_QUIZ",true),
    ENABLE_IMAGING_TWIN_BRIDGE:enabled("ENABLE_IMAGING_TWIN_BRIDGE",true),
    ENABLE_PKPD_MINITWIN:enabled("ENABLE_PKPD_MINITWIN",true),
    ENABLE_CLINICAL_SIMULATOR:enabled("ENABLE_CLINICAL_SIMULATOR",true)
  });
})();
