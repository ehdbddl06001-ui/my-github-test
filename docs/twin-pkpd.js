/* <pkpd-core> */
const MEDKOS_PKPD = (() => {
  "use strict";
  const warning = "합성/교육용 시뮬레이션이며 실제 임상 투약 결정에 사용할 수 없음";
  const privacy = Object.freeze({ privacy_tier:"synthetic_educational", warning });
  const defaults = { drug:"warfarin", weight:70, age:50, cyp2c9:"normal",
    vkorc1:"normal", interaction:false, egfr:90, interval:12 };
  function checked(raw) {
    const x = { ...defaults, ...raw };
    function range(v,a,b) { return Number.isFinite(v) && a <= v && v <= b; }
    if (!["warfarin","vancomycin"].includes(x.drug) || !range(x.weight,35,160) ||
        !range(x.age,18,95) || !range(x.egfr,10,150) || ![8,12,24].includes(x.interval) ||
        !["normal","reduced","poor"].includes(x.cyp2c9) || !["normal","sensitive"].includes(x.vkorc1) ||
        typeof x.interaction !== "boolean") throw RangeError("합성 시나리오 범위를 확인하세요.");
    return Object.fromEntries(Object.keys(defaults).map(k => [k,x[k]]));
  }

  // Arbitrary, dimensionless exposures. No clinical doses or CPIC dosing coefficients.
  // A(t+dt) = (A(t) + pulse) exp(-k dt). Sample just BEFORE a scheduled pulse.
  //
  // 와파린의 효과는 노출을 바로 따라가지 않는다 — 이미 만들어진 응고인자가 반감기대로 줄어야 INR 이 오른다.
  // 그래서 효과에 일차 지연(τ = 60 h, schemas/pkpd_reference_models.md §3.3 의 48–72 h 가운데)을 둔다.
  // 지연이 없던 첫 구현은 첫 노출 24시간 뒤 1.78 을 냈다(2026-12-18 고침: 1일 1.30 · 3일 1.83 · 7일 2.31).
  // 세로축은 INR · mcg/mL 를 흉내 낸 합성 눈금이다. 실제 수치가 아니므로 단위 문자열에 「눈금」을 붙인다.
  // 표준 집단약동학 모형(Goti 2018 · IWPC 2009)은 아직 구현하지 않았다 — 같은 기준 문서의 「구현 상태」 참고.
  const WARFARIN_LAG_H = 60;
  function exposure(x) {
    const war = x.drug === "warfarin";
    const interval = war ? 24 : x.interval;
    const elimination = war ? Math.log(2)/36 * ({normal:1,reduced:.72,poor:.48})[x.cyp2c9]
      * (x.interaction ? .7 : 1) * Math.exp((50-x.age)/180) :
      Math.log(2)/8 * (x.egfr/90) * Math.pow(70/x.weight,.25);
    const sensitivity = x.vkorc1 === "sensitive" ? 1.4 : 1;
    const values = [], lag = 1 - Math.exp(-1/WARFARIN_LAG_H);
    let amount = 0, effect = 0;
    for (let hour=0; hour <= (war ? 240 : 96); hour++) {
      if (!war || hour % 24 === 0) {
        const response = war ? effect : amount;
        // Relative error at low concentrations prevents clipping the prior
        // band at zero. The pre-exposure concentration at t=0 is fixed.
        const noise = war ? .15 : Math.min(1.2,.20*response);
        values.push({hour,response,noise,trough:!war && hour>0 && hour%interval===0});
      }
      if (hour % interval === 0) amount += (war ? 1 : 20) * 70/x.weight;
      amount *= Math.exp(-elimination);
      if (war) effect += (sensitivity * 2.4 * amount/(1.3+amount) - effect) * lag;
    }
    return { values, baseline:war ? 1 : 0, unit:war ? "INR 눈금" : "mcg/mL 눈금" };
  }

  // Latent response scale ~ N(1, .24²), independent observation noise conditional on exposure.
  function predict(x, model, point, posterior) {
    const mean = Math.max(0, model.baseline + point.response * posterior.mean);
    const half = 1.96 * Math.sqrt(point.noise**2 + point.response**2 * posterior.variance);
    return { sim_id:x.drug + "-" + point.hour, model_type:"pkpd",
      intervention:x.drug + " · 합성 " + point.hour + " h" + (point.trough ? " · trough" : ""),
      predicted_mean:mean, pi_95_low:Math.max(0,mean-half), pi_95_high:mean+half, unit:model.unit };
  }

  function simulate(raw={}) {
    const inputs = checked(raw), model = exposure(inputs);
    const posterior = {mean:1,variance:.24**2};
    return { ...computeVvuqMetrics([]), inputs, observations:[], phenopacket_timeline:[], hours:model.values.map(p=>p.hour),
      troughHours:model.values.filter(p=>p.trough).map(p=>p.hour),
      simulations:model.values.map(p=>predict(inputs,model,p,posterior)) };
  }
  // Evaluate the prediction issued BEFORE each observation, avoiding look-ahead.
  function computeVvuqMetrics(pairs) {
    const n = pairs.length;
    const error = pairs.reduce((a,p)=>a+Math.abs(p.value-p.forecast.predicted_mean),0);
    const hits = pairs.filter(p=>p.forecast.pi_95_low<=p.value && p.value<=p.forecast.pi_95_high).length;
    const calibration_note = n ? "갱신 직전 예측과 합성 관측 " + n +
      "건 비교 · 소표본 적중률로 임상 보정을 입증할 수 없습니다." : "관측 대기";
    return { ...privacy, calibration_note, vvuq:{
      has_observed_update:n>0, brier_score:null, ece:null, korean_calibration_checked:false,
      mae:n ? error/n : null, pi95_coverage:n ? hits/n : null, limitations:[warning,calibration_note]
    }};
  }

  // Gaussian conjugacy: posterior mean equals MAP. Replay in temporal order so
  // each observation is used exactly once and the history is immutable.
  function updateWithObservation(state, observation) {
    const inputs = checked(state.inputs), model = exposure(inputs);
    const obs = (state.observations || []).concat({hour:observation.hour,value:observation.value});
    const pairs = [], posterior = {mean:1,variance:.24**2};
    let cursor = 0;
    const simulations = model.values.map(point => {
      const forecast = predict(inputs, model, point, posterior);
      const o = obs[cursor];
      if (o && o.hour === point.hour) {
        if (!point.response || !Number.isFinite(o.value) || o.value < model.baseline ||
            o.value > (inputs.drug === "warfarin" ? 10 : 100)) throw RangeError("합성 관측 범위를 확인하세요.");
        const variance = 1/(1/posterior.variance + point.response**2/point.noise**2);
        posterior.mean = variance * (posterior.mean/posterior.variance +
          point.response*(o.value-model.baseline)/point.noise**2);
        posterior.variance = variance;
        pairs.push({forecast,value:o.value});
        cursor++;
      }
      return forecast;
    });
    if (cursor !== obs.length) throw RangeError("이전 관측 이후의 시점을 선택하세요.");
    const phenopacket_timeline = obs.map(o => ({
      timestamp:new Date(Date.UTC(2000,0,1,o.hour)).toISOString(),
      labs:[{name:inputs.drug === "warfarin" ? "INR" : "Vancomycin",value:o.value,unit:model.unit}]
    }));
    return {...simulate(inputs), simulations, observations:obs, phenopacket_timeline,
      ...computeVvuqMetrics(pairs)};
  }

  return Object.freeze({simulate,warning,updateWithObservation,computeVvuqMetrics});
})();
/* </pkpd-core> */
if (typeof module !== "undefined") module.exports = MEDKOS_PKPD;
if (typeof window !== "undefined") window.MEDKOS_PKPD = MEDKOS_PKPD;
