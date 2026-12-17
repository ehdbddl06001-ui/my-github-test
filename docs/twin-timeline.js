/* <twin-timeline-core> */
const MEDKOS_TIMELINE = (() => {
  "use strict";
  // MedKOS subset of the Phenopacket timeline. Preserve the separate genomic prior.
  function timeline(c) {
    if (!["public_benchmark","synthetic_educational"].includes(c.privacy_tier)) throw RangeError("공개 범위 오류");
    let previous = -Infinity;
    const events = c.phenopacket_timeline.map((event,i) => {
      const time = Date.parse(event.timestamp);
      if (!Number.isFinite(time) || time<previous) throw RangeError("관측 시간 순서 오류");
      previous = time;
      return {label:"t"+i, timestamp:event.timestamp, ecg:event.ecg || {},
        labs:event.labs || [], medications:event.medications || [],
        cultures_mic:event.cultures_mic || [], codes:event.fhir_omop_codes || []};
    });
    return {prior:c.genomic_prior,events};
  }

  function describe(row) {
    const join = (xs,fn) => xs.map(fn).join(" · ") || "기록 없음";
    const e = row.ecg;
    return [
      ["ECG", "QTc " + (e.qtc_ms == null ? "미상" : e.qtc_ms+" ms") + " · " + (e.rhythm || "리듬 미상")],
      ["ECG 모델", e.ai_risk_score == null ? "측정 대기" : e.ai_risk_score+" (CI "+e.ci_low+"–"+e.ci_high+")"],
      ["검사", join(row.labs,l=>[l.name,l.value,l.unit].join(" "))],
      ["약물", join(row.medications,m=>m.drug+" · "+m.dose)],
      ["배양 / MIC", join(row.cultures_mic,m=>[m.organism,m.antibiotic,m.mic].join(" · "))],
      ["FHIR / OMOP", join(row.codes,c=>c)]
    ];
  }

  // Illustrative log-odds pool, with positive weights. Endpoint propagation
  // gives an envelope over all combinations of the input uncertainty intervals.
  function computeLateFusionRisk({coding,noncoding,ecg}) {
    const components = [];
    function add(name,s,w) {
      if (!s || ![s.ci_low,s.score,s.ci_high].every(Number.isFinite) ||
          !(0<=s.ci_low && s.ci_low<=s.score && s.score<=s.ci_high && s.ci_high<=1))
        throw RangeError("입력 점수와 신뢰구간이 필요합니다.");
      const logit = p => {
        const q = Math.min(.99999,Math.max(.00001,p));
        return w*Math.log(q/(1-q));
      };
      components.push({name,score:s.score,ci_low:s.ci_low,ci_high:s.ci_high,
        effect:logit(s.score),low:logit(s.ci_low),high:logit(s.ci_high)});
    }
    add("코딩",coding,.35);
    if (noncoding) add("비코딩",noncoding,.15);
    add("ECG", {...ecg, score:ecg.ai_risk_score},.5);
    // QTc is a measured covariate. Treat it as fixed, never as a stand-alone prediction.
    if (ecg.qtc_ms != null) {
      if (!Number.isFinite(ecg.qtc_ms) || ecg.qtc_ms<=0) throw RangeError("QTc 범위 오류");
      const shift = Math.max(-1,Math.min(1,(ecg.qtc_ms-450)/100));
      const layer = components.at(-1);
      layer.effect += shift; layer.low += shift; layer.high += shift;
    }
    const pool = key=>1/(1+Math.exp(-components.reduce((sum,c)=>sum+c[key],0)));
    const total = components.reduce((sum,c)=>sum+Math.abs(c.effect),0);
    const contributions = components.map(c=>({...c,percent:total ? 100*Math.abs(c.effect)/total : 0}));
    return {score:pool("effect"),ci_low:pool("low"),ci_high:pool("high"),contributions};
  }

  function frequencyFlag(s) {
    const pair = [s.gnomad_af,s.kova2_af];
    if (!pair.every(p=>Number.isFinite(p) && p>=0 && p<=1)) return "pending";
    return s.kova2_af>s.gnomad_af ? "review" : "no_excess";
  }

  function stageGates(audit={}) {
    const metrics = audit.temporal || {};
    const improved = ["genomic","ecg","combined"].every(k=>Number.isFinite(metrics[k])) &&
      metrics.combined < Math.min(metrics.genomic,metrics.ecg);
    const gates = [
      ["표 3개·그림 3개·해석 보고서와 도메인·GoF/LoF·KOVA 2 비교", audit.phase0_review],
      ["비코딩 또는 AMR 확장 1건 완료와 연구실 검토", audit.extension_review],
      ["시간 분할에서 두 단독 모델 대비 결합 Brier 개선 및 한국인 보정 점검", improved && audit.korean_review],
      ["단일 약물의 실측 기반 갱신 및 MAE·95% PI 적중률 검토", audit.pkpd_review],
      ["익명 3D 벤치마크와 전향 검증 계획, IRB·SaMD 경로 검토", audit.imaging_review]
    ];
    return gates.map(([label,passed],phase)=>({phase,label,go:passed===true}));
  }

  // Only link known public application pages. Preserve the case and time, never raw observations.
  function twinLinks(c,time,source) {
    if (c.case_id !== "twin-vt" || !/^t[0-9]+$/.test(time) ||
        !c.phenopacket_timeline[Number(time.slice(1))]) return [];
    const query = "?twin=twin-vt&gene=SCN5A&time="+time;
    return [["atlas3d","MRI 흉터와 마진","#heart"],["structbio","SCN5A 변이 해석","#variantLab"],
      ["research","ECG와 기여도","#cardioDesk"]].filter(([page])=>page!==source)
      .map(([page,label,hash])=>({label,href:page+".html"+query+hash}));
  }

  return Object.freeze({timeline,twinLinks,describe,computeLateFusionRisk,frequencyFlag,stageGates});
})();
/* </twin-timeline-core> */
if (typeof module !== "undefined") module.exports = MEDKOS_TIMELINE;
if (typeof window !== "undefined") window.MEDKOS_TIMELINE = MEDKOS_TIMELINE;
