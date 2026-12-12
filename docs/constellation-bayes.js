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
  function mount(dialog, track, catalog) {
    function el(id) { return dialog.querySelector("#bz"+id); }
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
  return { likelihoodRatios:likelihoodRatios, bayesUpdate:bayesUpdate, entropyBits:entropyBits, infoGainBits:infoGainBits,
    sequentialUpdate:sequentialUpdate, decisionThresholds:decisionThresholds, decisionZone:decisionZone, mount:mount };
})();
