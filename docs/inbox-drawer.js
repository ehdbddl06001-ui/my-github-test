/* 브라우저의 메모는 직접 내보낼 때만 이동한다. */
(() => {
  "use strict";
  const key = "medkos_local_inbox";
  const dialog = document.createElement("dialog");
  dialog.className = "mk-dialog";
  dialog.setAttribute("aria-labelledby","inboxTitle");
  dialog.innerHTML = '<form method="dialog" class="today-head"><h2 id="inboxTitle">내 수집함</h2><button>닫기</button></form>' +
    '<p>이 기기에만 보관됩니다. 환자 정보나 저작물 원문은 입력하지 마세요.</p>' +
    '<form id="intake"><select aria-label="자료 종류" name="type"><option value="pmid">PMID</option>' +
    '<option value="doi">DOI</option><option value="paper_url">논문 URL</option><option value="memo">메모</option></select>' +
    '<input required maxlength="2000" name="value" aria-label="수집할 값"><button>저장</button></form>' +
    '<p role="status"></p><ol></ol><button id="inboxExport">JSON 내보내기</button>' +
    '<p>내보낸 파일은 비공개로 보관하세요.</p><code>python pipelines/intake_inbox.py import-json medkos-inbox.json</code>';
  document.body.append(dialog);
  const msg = dialog.querySelector("[role=status]"), list = dialog.querySelector("ol");
  function update(change) {
    try {
      const rows = JSON.parse(localStorage.getItem(key) || "[]");
      if (!Array.isArray(rows) || rows.some(r => !r || typeof r.value !== "string" ||
          !["pmid","doi","paper_url","memo"].includes(r.type))) throw Error();
      if (change) {
        change(rows);
        localStorage.setItem(key,JSON.stringify(rows));
      }
      list.replaceChildren(...rows.map(({type,value},index) => {
        const li = document.createElement("li"), remove = document.createElement("button");
        remove.textContent = "삭제";
        remove.onclick = () => update(items => items.splice(index,1));
        li.append(type + " · " + value + " ",remove);
        return li;
      }));
      msg.textContent = rows.length + "건 보관 중";
      return rows;
    } catch (_) { msg.textContent = "저장소 형식과 남은 용량을 확인하세요."; }
  }
  document.getElementById("inboxOpen").onclick = () => { update(); dialog.showModal(); };
  dialog.querySelector("#intake").onsubmit = e => {
    e.preventDefault();
    const form = e.target, type = form.elements.type.value, value = form.elements.value.value.trim();
    const patterns = {pmid:/^[1-9]\d{0,8}$/, doi:/^(?:https?:\/\/doi.org\/)?10\.\d{4,9}\/[a-z0-9\-._;()/:]+$/i,
      paper_url:/^https?:\/\/[^\s@]+$/i, memo:/\S/};
    if (!patterns[type].test(value)) { msg.textContent = "입력 형식을 확인하세요."; return; }
    if (update(rows => rows.push({type,value}))) form.reset();
  };
  dialog.querySelector("#inboxExport").onclick = () => {
    const rows = update();
    if (!rows) return;
    const a = document.createElement("a");
    a.download = "medkos-inbox.json";
    a.href = URL.createObjectURL(new Blob([JSON.stringify(rows)],{type:"application/json"}));
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href),1000);
  };
})();
