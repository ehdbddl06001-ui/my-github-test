/* 교육용 임상 추론 랩. 시나리오는 가상 값이며, 환자 정보는 받거나 저장하지 않는다. */
var MEDKOS_CZ_BAYES = (function () {
  "use strict";
  /* <cz-bayes-core> */
  function probability(p) {
    if (!Number.isFinite(p) || p < 0 || p > 1) throw new RangeError("확률은 0과 1 사이여야 합니다.");
    return p;
  }
  // 확률이 양쪽에서 0인 관찰은 일어날 수 없다. 무한한 우도비와 구별한다.
  function ratio(a,b) { return a === 0 && b === 0 ? null : a / b; }
  function likelihoodRatios(sens, spec) {
    probability(sens); probability(spec);
    return { lrPos:ratio(sens, 1 - spec), lrNeg:ratio(1 - sens, spec) };
  }
  function bayesUpdate(prior, lr) {
    probability(prior);
    if (lr === null) return null;
    if (lr === Infinity) return prior === 0 ? null : 1;
    if (!Number.isFinite(lr) || lr < 0) throw new RangeError("음수 우도비는 사용할 수 없습니다.");
    return ratio(prior * lr, 1 - prior + prior * lr);
  }
  function entropyBits(p) {
    probability(p);
    return p === 0 || p === 1 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p);
  }
  function infoGainBits(prior, postPos, postNeg, sens, spec) {
    probability(prior); probability(sens); probability(spec);
    var positive = prior * sens + (1 - prior) * (1 - spec);
    var expected = (positive > 0 ? positive * entropyBits(postPos) : 0) +
                   (positive < 1 ? (1 - positive) * entropyBits(postNeg) : 0);
    return Math.max(0, entropyBits(prior) - expected);
  }
  function decisionZone(p, limits) {
    probability(p);
    if (p < limits.tTest) return "no-treat";
    if (p >= limits.tTreat) return "treat";
    return "test-or-abstain";
  }
  // 보류 효용 0, 즉시 치료 pB−(1−p)H, 추가 검사 후 양성일 때만 치료 pSeB−(1−p)(1−Sp)H−C.
  // 세 인자만 주면 완전한 추가 검사를 가정한다. 검사 이득이 없으면 단일 임계치로 합친다.
  function decisionThresholds(benefit, harm, testCost, post, sens, spec) {
    if (![benefit,harm,testCost].every(Number.isFinite) || benefit <= 0 || harm <= 0 || testCost < 0)
      throw new RangeError("이득과 손실은 양수, 검사 비용은 0 이상이어야 합니다.");
    var se = probability(sens == null ? 1 : sens), sp = probability(spec == null ? 1 : spec);
    var cut = harm / (benefit + harm);
    var useful = testCost < cut * benefit * (se + sp - 1);
    var fp = (1 - sp) * harm, tn = sp * harm;
    var limits = {
      tTest:useful ? (fp + testCost) / (se * benefit + fp) : cut,
      tTreat:useful ? (tn - testCost) / ((1 - se) * benefit + tn) : cut
    };
    if (post != null) limits.zone = decisionZone(post, limits);
    return limits;
  }
  function updateTest(prior, test, result) {
    var ratios = likelihoodRatios(test.sens,test.spec);
    var plus = result === true || result === "+" || result === "positive";
    if (!plus && result !== false && result !== "-" && result !== "negative") throw new RangeError("검사 결과를 지정하세요.");
    return bayesUpdate(prior, plus ? ratios.lrPos : ratios.lrNeg);
  }
  function sequentialUpdate(prior, test1, result1, test2, result2) {
    var first = updateTest(prior, test1, result1);
    return { post1:first, post2:first === null ? null : updateTest(first, test2, result2) };
  }
  var stages = ["chief_complaint_history","physical_exam","ddx_ranking","test_selection",
                "post_test_update","diagnosis_treatment_feedback"];
  function startClinicalCase(pilot) {
    return {pilot:pilot,step:stages[0],probability:probability(pilot.prior),history:[],cost:0,
            invasive:false,unnecessary:false,done:false};
  }
  // 문진과 진찰에 별도 우도비가 주어지지 않아 모형의 기준값은 검사를 고를 때까지 유지한다.
  function advanceClinicalCase(state,answer) {
    var i = state.history.length, p = state.probability, pilot = state.pilot;
    if (state.done || state.step !== stages[i] || answer.step !== state.step) throw new RangeError("단계 순서 오류");
    var estimate = probability(answer.estimate);
    var next = Object.assign({},state);
    if (i === 2) {
      if (![0,1].includes(answer.rank)) throw new RangeError("우선 감별을 고르세요.");
      next.rank = answer.rank;
    }
    if (i === 3) {
      if (!Number.isInteger(answer.test) || !pilot.tests[answer.test]) throw new RangeError("검사를 고르세요.");
      var t = pilot.tests[answer.test], ratios = likelihoodRatios(t.sens,t.spec);
      next.test = answer.test;
      next.lr = t.positive ? ratios.lrPos : ratios.lrNeg;
      next.probability = bayesUpdate(p,next.lr);
      if (next.probability == null) throw new RangeError("관찰할 수 없는 결과입니다.");
      next.cost = t.cost;
      next.invasive = t.invasive;
      // 같은 결과를 한 번 더 요청해도 독립 근거가 아니다. 비용과 부담만 더한다.
      next.duplicate = answer.repeat === true;
      if (next.duplicate) next.cost += t.cost;
      var limits = decisionThresholds(pilot.benefit,pilot.harm,t.cost,p,t.sens,t.spec);
      next.unnecessary = next.duplicate || limits.zone !== "test-or-abstain";
    }
    if (i === 5) {
      if (!["no-treat","test-or-abstain","treat"].includes(answer.decision)) throw new RangeError("판단을 고르세요.");
      next.decision = answer.decision;
      next.zone = decisionThresholds(pilot.benefit,pilot.harm,pilot.tests[0].cost,p).zone;
      next.done = true;
    }
    next.history = state.history.concat({step:state.step,estimate:estimate,reference:p,error:Math.abs(estimate-p)});
    next.step = stages[i+1] || null;
    return next;
  }


  /* </cz-bayes-core> */

  function percent(p) {
    if (p > 0 && p < 0.0001) return "<0.01%";
    if (p < 1 && p > 0.9999) return ">99.99%";
    return (p * 100).toFixed(p < 0.01 || p > 0.99 ? 2 : 1).replace(/\.?0+$/, "") + "%";
  }
  function makePlot(el, description) {
    el.setAttribute("aria-label", description);
    var width = el.clientWidth, height = el.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    el.width = Math.round(width*dpr); el.height = Math.round(height*dpr);
    var ctx = el.getContext("2d"), css = getComputedStyle(el);
    function color(token) { return css.getPropertyValue("--"+token).trim(); }
    ctx.scale(dpr,dpr);
    ctx.lineJoin = "round";
    return {
      w:width, h:height, color:color,
      line:function (points, token, size, dash) {
        ctx.beginPath(); ctx.lineWidth = size || 1; ctx.strokeStyle = color(token);
        ctx.setLineDash(dash || []);
        points.forEach(function (pt,i) { if (i) ctx.lineTo(pt[0],pt[1]); else ctx.moveTo(pt[0],pt[1]); });
        ctx.stroke();
      },
      dot:function (x,y,token) {
        ctx.fillStyle = color(token); ctx.beginPath(); ctx.arc(x,y,3.6,0,Math.PI*2); ctx.fill();
        ctx.lineWidth = 1; ctx.strokeStyle = color("card"); ctx.setLineDash([]); ctx.stroke();
      },
      text:function (t,x,y,align,token) {
        ctx.font = "11px system-ui, sans-serif"; ctx.textAlign = align || "center"; ctx.textBaseline = "middle";
        ctx.fillStyle = color(token || "muted"); ctx.fillText(t,x,y);
      },
      rect:function (x,y,w,h,token) {
        ctx.fillStyle = color(token); ctx.fillRect(x,y,w,h);
      }
    };
  }
  function nomogram(el, priors, ratios) {
    var g = makePlot(el, "사전확률 " + percent(priors[0]) + ", 1차 LR " + ratios[0].toPrecision(3) +
      ", 1차 사후 " + percent(priors[1]) + ", 2차 LR " + ratios[1].toPrecision(3) + ", 최종 " + percent(priors[2]));
    var a = 47, b = g.w/2, c = g.w-a, mid = g.h/2+8;
    function logOdds(p) { return Math.log10(p/(1-p)); }
    var bound = Math.ceil(Math.max(3, ...priors.map(function (p) { return Math.abs(logOdds(p)); })));
    var k = (g.h/2-27)/bound;
    [a,b,c].forEach(function (x,i) {
      g.text(["사전확률","우도비","사후확률"][i],x,10,"center","ink");
      g.line([[x,mid-bound*k],[x,mid+bound*k]],"border-strong",1.5);
    });
    // 양끝 축의 방향은 서로 반대다. 중앙 축 눈금 간격은 절반이라 세 점이 한 직선 위에 놓인다.
    for (var h=-bound; h<=bound; h++) {
      var y = mid+k*h;
      g.line([[a-3,y],[a+3,y]],"muted"); g.line([[c-3,y],[c+3,y]],"muted");
      if (Math.abs(h) <= 3 && (k >= 13 || h%2 === 0)) {
        g.text(percent(1/(1+Math.pow(10,-h))),a-6,y,"right");
        g.text(percent(1/(1+Math.pow(10,h))),c+6,y,"left");
      }
    }
    for (var j=-3; j<=3; j++) {
      var v = mid-k*j/2;
      g.line([[b-3,v],[b+3,v]],"muted");
      if (k >= 24 || j%2 === 0) g.text(String(Math.pow(10,j)),b+5,v,"left");
    }
    ratios.forEach(function (lr,i) {
      var token = i ? "fig2" : "accent", y0 = mid+k*logOdds(priors[i]), y1 = mid-k*logOdds(priors[i+1]);
      g.line([[a,y0],[c,y1]],token,2,i ? [5,3] : []);
      g.dot(a,y0,token); g.dot(b,mid-k*Math.log10(lr)/2,token); g.dot(c,y1,token);
    });
  }
  function curves(el,prior,ratios) {
    var g = makePlot(el, "사전확률에 따른 두 검사 후의 사후확률 곡선. 세로선은 현재 " + percent(prior));
    var x = function (p) { return 35 + p*(g.w-57); }, y = function (p) { return g.h-30-p*(g.h-47); };
    [0,.25,.5,.75,1].forEach(function (p) {
      g.line([[x(0),y(p)],[x(1),y(p)]],"border");
      g.text(p*100+"%",x(0)-5,y(p),"right"); g.text(p*100+"%",x(p),g.h-16);
    });
    g.line([[x(prior),y(0)],[x(prior),y(1)]],"muted",1,[3,3]);
    [ratios[0],ratios[0]*ratios[1]].forEach(function (lr,i) {
      var points = [], token = i ? "fig2" : "accent";
      for (var t=0; t<=320; t++) {
        var p = t/320;
        points.push([x(p),y(bayesUpdate(p,lr))]);
      }
      g.line(points,token,2,i ? [5,3] : []);
      g.dot(x(prior),y(bayesUpdate(prior,lr)),token);
    });
  }
  function decisionBar(el,limits,p) {
    var g = makePlot(el,"검사 임계치 " + percent(limits.tTest) + ", 치료 임계치 " + percent(limits.tTreat) + ", 사후확률 " + percent(p));
    var stops = [0, limits.tTest, limits.tTreat, 1];
    function x(v) { return 4 + (g.w-8)*v; }
    ["ok","warn","bad"].forEach(function (token,i) {
      g.rect(x(stops[i]),23,x(stops[i+1])-x(stops[i]),14,token);
    });
    g.line([[x(p),17],[x(p),42]],"ink",2);
    g.text(percent(p),Math.max(26,Math.min(g.w-26,x(p))),9,"center","ink");
  }

  var scenarios = [
    { name:"웨어러블 ECG", title:"1유도 ECG 심방세동(AF) 선별과 선택적 기권",
      priors:[["일반인",1],["65세 이상 고위험",12]], tests:["1유도 ECG 알림","재확인 ECG"], values:[90,95,96,98], utility:[8,5,0.25] },
    { name:"폐색전증", title:"폐색전증(PE) · Wells 위험군별 가상 사전확률",
      priors:[["낮음",4],["중간",20],["높음",60]], tests:["D-dimer","CTPA"], values:[96,48,91,95], utility:[12,4,0.38] },
    { name:"급성 흉통", title:"급성 흉통 · 고감도 트로포닌 연속 판정",
      priors:[["외래 저위험",3],["응급실 고위험",32]], tests:["첫 hs-Troponin","추적 hs-Troponin"], values:[86,89,94,92], utility:[10,6,0.3] },
    { name:"패혈증·내성균", title:"패혈증 · 다제내성균 가능성과 경험적 항생제 선택의 불확실성",
      priors:[["낮은 유병률",6],["높은 유병률",35]], tests:["내성균 위험 선별","신속 분자진단"], values:[75,68,94,94], utility:[12,7,0.48] }
  ];
  // 기존 교육용 랩의 가상 검사 성능·효용만 재사용한다. 임상 권고와 구별한다.
  function clinicalPilots() {
    return [
      {watch:"심방세동",other:"동부정맥",history:"간헐적으로 두근거려 웨어러블 기록을 확인하러 왔습니다.",
       exam:"맥박의 간격이 불규칙합니다.",results:[true,false],invasive:[false,false],
       review:"cn.cardio.palpitations.arrhythmia-evaluation"},
      {watch:"폐색전증",other:"폐렴",history:"갑자기 숨이 차고 숨을 들이쉴 때 통증이 있습니다.",
       exam:"호흡이 빠르고 한쪽 종아리에 부종이 보입니다.",results:[false,true],invasive:[true,true],
       review:"cn.pulm.pulmonary-embolism.intermediate-high-risk-management"},
      {watch:"급성 심근 손상",other:"흉벽 통증",history:"가슴을 누르는 듯한 통증으로 응급실에 왔습니다.",
       exam:"흉벽을 눌러도 같은 통증이 재현되지 않습니다.",results:[true,true],invasive:[true,true],
       review:"cn.cardio.ischemic-ecg-localization.culprit-artery"}
    ].map(function (pilot,i) {
      var s = scenarios[i];
      return Object.assign(pilot,{name:s.name,prior:s.priors[1][1]/100,benefit:s.utility[0],harm:s.utility[1],
        tests:s.tests.map(function (name,k) {
          return {name:name,sens:s.values[2*k]/100,spec:s.values[2*k+1]/100,positive:pilot.results[k],
                  cost:s.utility[2],invasive:pilot.invasive[k]};
        })});
    });
  }
  function mountClinicalSimulator(container,catalog) {
    var pilots = clinicalPilots(), state, selected = 0, steps = [];
    const sessions = window.MEDKOS_SESSIONS;
    var titles = ["주호소와 병력","신체 진찰","감별 우선순위","검사 선택","검사 후 확률","진단·치료 판단"];
    var decisions = {"no-treat":"치료 보류","test-or-abstain":"추가 확인","treat":"치료 선택"};
    var form = container.querySelector("form"), pick = container.querySelector("select");
    pilots.forEach(function (p,i) { pick.add(new Option(p.name,i)); });
    function add(tag,text) {
      var child = document.createElement(tag);
      child.textContent = text;
      form.appendChild(child);
      return child;
    }
    function choice(key,entries) {
      var select = add("select","");
      select.name = key;
      select.setAttribute("aria-label",titles[state.history.length]);
      Object.entries(entries).forEach(function (entry) { select.add(new Option(entry[1],entry[0])); });
    }
    function render() {
      var p = state.pilot, i = state.history.length;
      form.replaceChildren();
      var heading = add("h3",state.done ? "판단 과정 돌아보기" : (i+1) + "/6 · " + titles[i]);
      heading.tabIndex = -1;
      if (container.open) heading.focus();
      add("p",p.history + (i ? " " + p.exam : ""));
      if (state.done) {
        var list = add("ol","");
        state.history.forEach(function (h,k) {
          var line = document.createElement("li");
          line.textContent = titles[k] + " · 내 추정 " + percent(h.estimate) + " / 모형 " + percent(h.reference) +
            " · 차이 " + (h.error*100).toFixed(1) + "%p";
          list.appendChild(line);
        });
        add("p","우선 감별 " + [p.watch,p.other][state.rank] + " · " + p.watch + " 모형 확률 " + percent(state.probability));
        add("p","내 선택 " + decisions[state.decision] + " · 가상 효용 모형 " + decisions[state.zone] +
          " (추가 확인은 완전한 검사로 가정)");
        add("p","상대 비용 " + state.cost.toFixed(2) + " · " + (state.invasive ? "채혈·조영 등 신체 부담 있음" : "비침습") +
          (state.duplicate ? " · 중복 검사에 비용만 추가하고 우도비를 중복 적용하지 않았습니다." :
           state.unnecessary ? " · 가상 효용상 추가 검사의 이득이 없습니다." : " · 가상 효용상 검사 이득이 있습니다."));
        var node = catalog.get(p.review);
        if (node) add("a","성좌에서 복습 · " + node.title).href = "constellation.html#scope=study&node=" + encodeURIComponent(node.id);
        return;
      }
      add("p","추정 대상 · " + p.watch + " / 가상 사전확률 " + percent(p.prior) +
        " · 문진·진찰에는 별도 우도비를 두지 않습니다.");
      if (i === 2) choice("rank",[p.watch + " 우선",p.other + " 우선"]);
      if (i === 3) {
        choice("test",p.tests.map(function (t) {
          return t.name + " · 가상 비용 " + t.cost + (t.invasive ? " · 신체 부담 있음" : " · 비침습");
        }));
        var repeat = document.createElement("input");
        repeat.name = "repeat"; repeat.type = "checkbox";
        add("label"," 동일 결과 재요청").prepend(repeat);
      }
      if (i >= 4) {
        var t = p.tests[state.test];
        add("p",t.name + (t.positive ? " 양성 · LR+ " : " 음성 · LR− ") + state.lr.toPrecision(3) +
          " · 민감도 " + percent(t.sens) + " · 특이도 " + percent(t.spec));
        add("p","사후 오즈 = 사전확률 / (1 − 사전확률) × 우도비");
      }
      if (i === 5) {
        add("p","모형의 사후확률 " + percent(state.probability) + " · 가상 이득 " + p.benefit + " / 손실 " + p.harm);
        choice("decision",decisions);
      }
      var prob = document.createElement("input");
      prob.type = "number"; prob.name = "estimate"; prob.min = 0; prob.max = 100; prob.step = "any"; prob.required = true;
      add("label","현재 추정 확률(%) ").appendChild(prob);
      add("button",i === 5 ? "피드백 보기" : "다음 단계").type = "submit";
    }
    function reset() {
      steps = [];
      selected = Number(pick.value);
      state = startClinicalCase(pilots[selected]);
      render();
    }
    form.onsubmit = function (e) {
      e.preventDefault();
      if (state.done) return;
      var data = new FormData(form);
      const answer = {step:state.step,estimate:Number(data.get("estimate"))/100,
        rank:Number(data.get("rank")),test:Number(data.get("test")),repeat:data.has("repeat"),decision:data.get("decision")};
      state = advanceClinicalCase(state,answer);
      steps.push(answer);
      sessions?.put("clinical_sim",state.done ? null : {selected,steps});
      render();
    };
    pick.onchange = container.querySelector("[data-restart]").onclick = () => { reset(); sessions?.put("clinical_sim",null); };
    container.hidden = false;
    const saved = new URLSearchParams(location.search).get("from") === "workup_order" ? null : sessions?.get("clinical_sim");
    if (saved && pilots[saved.selected]) {
      try {
        pick.value = saved.selected;
        selected = saved.selected;
        steps = saved.steps;
        state = steps.reduce(advanceClinicalCase,startClinicalCase(pilots[selected]));
        render();
        return;
      } catch (_) { steps = []; }
    }
    reset();
  }


  function mount(dialog, track, catalog) {
    function el(id) { return dialog.querySelector("#bz"+id); }
    if (window.MEDKOS_FEATURES?.ENABLE_PKPD_MINITWIN && !el("Basics").querySelector("[data-pkpd]")) {
      const link = document.createElement("a");
      link.href = "research.html#pkpdDesk";
      link.dataset.pkpd = "1";
      link.textContent = "PK/PD · 관측으로 베이즈 갱신 연습";
      el("Basics").appendChild(link);
    }
    if (catalog) ["02", "05", "15", "20", "27", "36"].forEach(function (num) {
      var card = catalog.get("ailab-basics-" + num);
      if (!card || !card.url) return;
      var link = document.createElement("a");
      link.href = card.url;
      link.textContent = num + " · " + card.title.split(" — ")[0];
      el("Basics").appendChild(link);
    });
    var selected, model, results;
    var zones = {"no-treat":"치료 보류", "test-or-abstain":"추가검사 · 선택적 기권", treat:"즉시 치료"};
    function button(key,value,label,on) {
      return '<button type="button" data-' + key + '="' + value + '" aria-pressed="' + on + '">' + label + '</button>';
    }
    function range(key,label,min,max,step) {
      return '<label for="bz'+key+'"><span>'+label+'</span><output id="bz'+key+'Out" for="bz'+key+'"></output>' +
        '<input type="range" id="bz'+key+'" data-param="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+model[key]+'"></label>';
    }
    function configure(i) {
      selected = scenarios[i];
      var v = selected.values, u = selected.utility;
      model = { prior:selected.priors[0][1], se1:v[0], sp1:v[1], se2:v[2], sp2:v[3], benefit:u[0], harm:u[1], cost:u[2], se3:95, sp3:97 };
      results = [true,true];
      el("Case").textContent = selected.title;
      el("Track").hidden = !track || i !== 0;
      if (track) el("Track").href = track.url;
      el("Presets").innerHTML = scenarios.map(function (s,k) { return button("case",k,s.name,k===i); }).join("");
      el("Priors").innerHTML = selected.priors.map(function (item) {
        return button("prior",item[1],item[0]+" "+item[1]+"%",false);
      }).join("");
      el("Inputs").innerHTML = range("prior","사전확률",0.1,95,0.1) + selected.tests.map(function (name,j) {
        var n = j+1;
        return '<section><div class="bz-test"><b>'+n+'차 · '+name+'</b><div class="bz-pick" role="group" aria-label="'+n+'차 결과">' +
          button("result",j+"+","양성",true) + button("result",j+"-","음성",false) + '</div></div>' +
          range("se"+n,"민감도",1,99.9,0.1) + range("sp"+n,"특이도",1,99.9,0.1) +
          '<p class="bz-gain" id="bzGain'+n+'"></p></section>';
      }).join("");
      el("Utilities").innerHTML = range("benefit","치료 이득 B",1,20,0.5) + range("harm","치료 손실 H",1,20,0.5) +
        range("cost","검사 비용 C",0,10,0.01) + range("se3","추가 민감도",50,100,1) + range("sp3","추가 특이도",50,100,1);
      render();
    }
    function render() {
      if (!dialog.open || !model) return;
      var prior = model.prior/100;
      var tests = [1,2].map(function (n) { return { sens:model["se"+n]/100, spec:model["sp"+n]/100 }; });
      var updates = sequentialUpdate(prior,tests[0],results[0],tests[1],results[1]);
      var probs = [prior, updates.post1, updates.post2];
      var limits = decisionThresholds(model.benefit,model.harm,model.cost,updates.post2,model.se3/100,model.sp3/100);
      Object.keys(model).forEach(function (k) {
        el(k+"Out").textContent = String(model[k]) + (/^(se|sp|prior)/.test(k) ? "%" : "");
      });
      dialog.querySelectorAll("[data-prior]").forEach(function (b) {
        b.setAttribute("aria-pressed",String(Number(b.dataset.prior) === model.prior));
      });
      dialog.querySelectorAll("[data-result]").forEach(function (b) {
        var r = b.dataset.result;
        b.setAttribute("aria-pressed",String(results[Number(r[0])] === (r[1] === "+")));
      });
      var ratios = tests.map(function (test,i) {
        var pair = likelihoodRatios(test.sens,test.spec), before = probs[i];
        var gain = infoGainBits(before,bayesUpdate(before,pair.lrPos),bayesUpdate(before,pair.lrNeg),test.sens,test.spec);
        var lr = results[i] ? pair.lrPos : pair.lrNeg;
        el("Gain"+(i+1)).textContent = (results[i] ? "LR+ " : "LR− ") + Number(lr.toPrecision(3)) + " · 기대 정보이득 " + gain.toFixed(3) + " bit";
        return lr;
      });
      dialog.querySelector(".bz-flow").innerHTML = probs.map(function (p,i) {
        return '<span>'+(i ? i+'차 '+(results[i-1] ? "양성" : "음성") : "사전확률")+'<b>'+percent(p)+'</b></span>';
      }).join('<span aria-hidden="true">→</span>');
      var pos = likelihoodRatios(tests[0].sens,tests[0].spec).lrPos;
      el("PPV").textContent = "1차 양성예측도(PPV) · " + selected.priors.map(function (item) {
        return "유병률 "+item[1]+"% → "+percent(bayesUpdate(item[1]/100,pos));
      }).join(" / ") + " · 현재 "+percent(bayesUpdate(prior,pos));
      el("Zone").textContent = zones[limits.zone];
      el("Limits").textContent = "검사 임계치 "+percent(limits.tTest)+" · 치료 임계치 "+percent(limits.tTreat) +
        (limits.tTest === limits.tTreat ? " · 추가 검사의 기대 이득 없음" : "");
      nomogram(el("Fagan"),probs,ratios);
      curves(el("Curve"),prior,ratios);
      decisionBar(el("Bar"),limits,updates.post2);
    }
    dialog.addEventListener("input",function (e) {
      var key = e.target.dataset.param;
      if (key) { model[key] = Number(e.target.value); render(); }
    });
    dialog.addEventListener("click",function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      var d = b.dataset;
      if (d.case != null) {
        configure(Number(d.case));
        el("Presets").querySelector('[aria-pressed="true"]').focus();
      } else if (d.prior != null) {
        el("prior").value = model.prior = Number(d.prior);
        render();
      } else if (d.result != null) {
        results[Number(d.result[0])] = d.result[1] === "+";
        render();
      }
    });
    new ResizeObserver(render).observe(el("Fagan"));
    new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
    return function () {
      dialog.showModal();
      if (!model) configure(0); else render();
      dialog.scrollTop = 0;
    };
  }
  return { startClinicalCase:startClinicalCase, advanceClinicalCase:advanceClinicalCase, mountClinicalSimulator:mountClinicalSimulator,
    likelihoodRatios:likelihoodRatios, bayesUpdate:bayesUpdate, entropyBits:entropyBits, infoGainBits:infoGainBits,
    sequentialUpdate:sequentialUpdate, decisionThresholds:decisionThresholds, decisionZone:decisionZone, mount:mount };
})();
