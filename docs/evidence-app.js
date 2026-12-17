/* 공개 번들의 검토 요약만 읽는다. 실제 검토 결과는 정리본에서 수정한다. */
(function () {
  "use strict";
  const data = window.MEDKOS_EVIDENCE_AUDIT;
  if (!data || !Array.isArray(data.rows)) return;
  const tabs = document.getElementById("evTabs"), grid = document.getElementById("evCards");
  const status = document.getElementById("evStatus"), more = document.getElementById("evMore");
  const filters = [
    ["P0 우선 보강", r => r.priority_tier === "P0_critical_54", "복습 도래 · 원문 대조 대기 · 자체 오답 보기 부족"],
    ["오답 연관 미대조", r => r.wrong_related, "이전 오답노트에만 남은 항목도 포함합니다."],
    ["원문 대조 대기", r => r.marks > 0, "본문 또는 요약에 대조 표시가 남아 있습니다."],
    ["진료지침 차이", r => r.guideline_diff.length, "정리본에 연결된 지침과 교과서의 비교 기록입니다."],
    ["논문 정정·철회 추적", r => r.retraction_status || r.source_alerts, "출처 접근이나 정정 기록만으로 본문 검토가 완료되지는 않습니다."],
    ["전체", () => true, "교과서 대조율은 해당 정리본에 등록된 교과서 출처 기준입니다."]
  ];
  const labels = {clean:"정정·철회 신호 없음",corrected:"정정 기록",concern:"우려 표명",retracted:"철회 기록"};
  const reviews = {reviewed:"사람 검토 완료",unreviewed:"검토 대기",needs_revision:"수정 필요"};
  function add(parent, tag, text, style) {
    const el = document.createElement(tag);
    if (style) el.className = style;
    el.textContent = text;
    parent.appendChild(el);
    return el;
  }
  function describe(v) {
    return v && typeof v === "object" ? Object.entries(v).map(([key,value]) => key + " " + describe(value)).join(" · ") : String(v);
  }
  function render(r) {
    const el = add(grid,"article","","card");
    const top = add(el,"div","","ev-tabs");
    add(top,"span",r.topic,"muted");
    add(top,"span",reviews[r.review_status] || r.review_status,"ev-badge");
    if (r.marks || r.unread) add(top,"span","원문 대조 대기","ev-badge ev-pending");
    add(el,"h2",r.title);
    const percent = r.textbook_total ? Math.round(100*r.textbook_checked/r.textbook_total) +
      "% (" + r.textbook_checked + "/" + r.textbook_total + ")" : "등록 출처 없음";
    add(el,"p","교과서 본문 대조 " + percent);
    add(el,"p","대조 표시 " + r.marks + "건 · 미대조 출처 " + r.unread + "개 · 감별 보기 보강 " + r.quiz_shortage + "문항","muted");
    add(el,"p","논문 추적 · " + (labels[r.retraction_status] || "확인 기록 없음") +
      (r.source_alerts ? " · 출처 재확인 " + r.source_alerts + "건" : ""));
    for (const diff of r.guideline_diff) add(el,"p","지침·교과서 차이 · " + describe(diff),"ev-diff");
    const log = add(el,"details","");
    add(log,"summary","검증 이력 " + r.verification_log.length + "건");
    const list = add(log,"ol","");
    for (const entry of r.verification_log) add(list,"li",describe(entry));
    const links = add(el,"div","","ev-tabs");
    add(links,"a","정리본 열기").href = "index.html?concept=" + encodeURIComponent(r.id);
    add(links,"a","학습서 필기").href = "index.html?view=shelf&note=" + encodeURIComponent(r.id);
  }
  let selected = [], count = 0;
  function append() {
    selected.slice(count,count+12).forEach(render);
    count = grid.childElementCount;
    more.hidden = count >= selected.length;
  }
  function choose(i) {
    Array.from(tabs.children).forEach((b,k) => b.setAttribute("aria-pressed",String(k === i)));
    selected = data.rows.filter(filters[i][1]);
    status.textContent = selected.length ? filters[i][2] : "해당 항목이 없습니다.";
    grid.replaceChildren();
    count = 0;
    append();
  }
  filters.forEach(([name,match],i) => {
    const b = add(tabs,"button",name + "(" + data.rows.filter(match).length + ")","chip");
    b.type = "button";
    b.onclick = () => choose(i);
  });
  more.onclick = append;
  choose(0);
})();
