/* 모형에 실제로 들어 있는 같은 종류의 혈관만 순서대로 표시한다.
   혈류 방향을 공부하는 대표 경로이며 개인별 분지, 혈역학, 메시 간 접합을 추정하지 않는다. */
(function () {
  "use strict";
  const paths = {
    heart: [
      ["왼심장동맥 · 앞심실사이가지", "artery", "ascending-aorta", "trunk-of-left-coronary-artery",
        "trunk-of-anterior-interventricular-branch-of-left-coronary-a", "diagonal-branch-of-anterior-descending-branch-of-left-corona"],
      ["왼심장동맥 · 휘돌이가지", "artery", "ascending-aorta", "trunk-of-left-coronary-artery", "circumflex-branch-of-left-coronary-artery"],
      ["오른심장동맥 · 모서리가지", "artery", "ascending-aorta", "trunk-of-right-coronary-artery", "marginal-branch-of-right-coronary-artery"],
      ["큰심장정맥 · 심장정맥굴", "vein", "anterior-interventricular-vein", "great-cardiac-vein", "coronary-sinus"],
      ["중간심장정맥 · 심장정맥굴", "vein", "middle-cardiac-vein", "coronary-sinus"],
      ["왼팔머리정맥 · 위대정맥", "vein", "left-brachiocephalic-vein", "superior-vena-cava"],
      ["대동맥활 · 왼빗장밑동맥", "artery", "ascending-aorta", "arch-of-aorta", "left-subclavian-artery"],
      ["허파동맥 · 왼쪽", "artery", "pulmonary-trunk", "left-pulmonary-artery"],
      ["허파동맥 · 오른쪽", "artery", "pulmonary-trunk", "right-pulmonary-artery"],
    ],
    "bp3d-neck": [
      ["대동맥활 · 왼속목동맥", "artery", "arch-of-aorta", "left-common-carotid-artery", "left-internal-carotid-artery"],
      ["대동맥활 · 왼척추동맥", "artery", "arch-of-aorta", "left-subclavian-artery", "left-vertebral-artery"],
      ["왼속목정맥 · 왼팔머리정맥", "vein", "left-internal-jugular-vein", "left-brachiocephalic-vein"],
      ["왼빗장밑정맥 · 왼팔머리정맥", "vein", "left-subclavian-vein", "left-brachiocephalic-vein"],
    ],
    "o3d-gluteal-thigh": [
      ["넙다리동맥 · 오금동맥", "artery", "femoral-artery", "popliteal-artery"],
      ["오금정맥 · 넙다리정맥", "vein", "popliteal-vein", "femoral-vein"],
    ],
    "o3d-leg-foot": [
      ["오금동맥 · 발등동맥", "artery", "popliteal-artery", "anterior-tibial-artery", "dorsal-pedis-artery"],
    ],
  };
  function resolve(scene, parts) {
    if (!Object.hasOwn(paths, scene)) return [];
    const known = new Map(parts.map(p => [p.id, p]));
    return paths[scene].flatMap(([name, cls, ...ids]) => {
      const steps = ids.map(id => known.get(id));
      if (!steps.every(p => p && p.cls === cls && p.vis !== 0 && (p.ko || p.en))) return [];
      return [{name, cls, ids, steps}];
    });
  }
  window.MEDKOS_VESSELS = {resolve};
})();
