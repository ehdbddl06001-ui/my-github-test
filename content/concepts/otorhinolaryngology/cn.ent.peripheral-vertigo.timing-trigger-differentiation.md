---
id: cn.ent.peripheral-vertigo.timing-trigger-differentiation
type: concept
topic: Otorhinolaryngology
see_also: [Neurology, Emergency Medicine]
date: 2026-11-20
updated: 2026-11-20
version: 1
outline: ent.vertigo   # 기본틀 슬롯 — 이비인후과 손 슬롯 「말초성 어지럼 — 이석증·메니에르·전정신경염」
confidence: medium
roots: [cn.physio.vestibulo-ocular-reflex.head-impulse]
review_status: unreviewed
note_form: 2            # 판형 2 — 기본틀 빈 슬롯으로 쓴 정리본(오답 연결 없음)
title: "말초성 어지럼 — 시간·유발·청각 증상과 HINTS"
objective: "어지럼 환자에서 지속 시간·유발 요인·청각 증상과 HINTS 진찰로 이석증·전정신경염·메니에르병을 뇌졸중과 가른다"
objective_kind: 감별
condition: 말초성 어지럼(peripheral vertigo) — 양성 돌발성 두위 현훈(benign paroxysmal positional vertigo) · 전정신경염(vestibular neuritis) · 메니에르병(Ménière's disease), 감별 대상 후순환 뇌졸중
exams: [kmle, usmle]
figures_none: "판단 단서가 병력(시간·유발)과 진찰 소견(안진 방향·두부충동검사)이라 정지 영상이 시험 단서가 아니다"
summary:
  - "결론: 자세를 바꿀 때 수십 초 = 이석증, 며칠 계속 = 전정신경염(먼저 HINTS), 수 시간 발작+저음역 난청·이명 = 메니에르."
  - "시험 단서: 돌아누울 때 빙빙(BPPV), 감기 뒤 며칠 구토·한 방향 안진(vestibular neuritis), 귀 먹먹함·이명 반복(Ménière)."
  - "왜: 떨어진 이석은 중력 방향이 바뀔 때만 움직이고, 한쪽 전정신경이 갑자기 꺼지면 머리를 가만히 둬도 비대칭이 계속된다."
  - "급성 전정 증후군에서 두부충동검사 정상·방향이 바뀌는 안진·사편위 중 하나면 뇌졸중 — 초기 MRI 음성도 배제가 아니다."
  - "BPPV 는 영상·전정억제제 대신 이석 정복술(후반고리관은 Epley), 정복술 뒤 자세 제한은 하지 않는다."
pitfalls:
  - contrast: "두부충동검사에서 따라잡기 단속운동 = 위험 소견?"
    point: "따라잡기 단속운동(비정상 두부충동검사)은 말초 전정 기능 저하를 뜻한다. 급성 지속 어지럼에서 두부충동검사가 **정상**이면 오히려 중추성을 의심한다 [[harrison-22: 24장 p.163 표 24-1]] [[kattah-2009: Discussion]]."
  - contrast: "급성 어지럼 — 사지 실조·구음장애가 없으면 말초성?"
    point: "급성 전정 증후군 뇌졸중의 절반 이상은 사지 실조·구음장애 같은 뚜렷한 신경징후가 없다. 혼자 앉지 못할 정도의 몸통 실조는 중추성에서만 보였다(34 % vs 0 %) [[kattah-2009: Results]]."
  - contrast: "발병 직후 확산강조 MRI 음성 = 뇌졸중 배제?"
    point: "초기 확산강조 MRI 는 12 %에서 위음성이었고(모두 발병 48시간 안), 외측 연수·교뇌 경색에서는 민감도 72 %였다. 같은 시기 HINTS 위험 소견은 민감도 100 %였다 [[kattah-2009: Results]]."
  - contrast: "두부충동검사가 비정상이면 뇌졸중은 배제?"
    point: "AICA 영역 외측 교뇌 경색은 전정신경 뿌리를 침범해 두부충동검사가 비정상으로 나올 수 있다 — 사편위가 3명 중 2명에서 이를 바로잡았다. 그래서 세 가지를 함께 본다 [[kattah-2009: Results]]."
  - contrast: "BPPV 에 전정억제제·영상 검사?"
    point: "진단 기준에 맞는 BPPV 에는 영상·전정기능검사를 하지 않고, 항히스타민제·벤조디아제핀 같은 전정억제제를 일상적으로 쓰지 않는다 — 치료는 이석 정복술이다 [[aao-bppv-2017: Action statements]]. 억제제는 중추 보상을 늦춘다 [[harrison-22: 24장 p.165]]."
  - contrast: "전정신경염에 항바이러스제?"
    point: "효과가 입증되지 않아 대상포진 귀(Ramsay Hunt 증후군) 증거가 없으면 쓰지 않는다. 조기 스테로이드의 역할도 불확실하다 [[harrison-22: 24장 p.163]]."
  - contrast: "어지럼 없이 난청·이명·먹먹함만 반복 = 메니에르?"
    point: "어지럼이 없으면 메니에르병 진단과 맞지 않는다 — 오르내리는 감각신경성 난청·이명·먹먹함만 있으면 달팽이관 수종(cochlear hydrops)에 가깝다 [[harrison-22: 36장 p.246]]."
tables:
  - id: ddx
    section: "가르는 소견 — 시간·유발·청각 증상"
    title: "반복·급성 어지럼 — 병력으로 가르기"
    role: differential
    span: full
    columns: ["질환", "지속·양상", "유발", "청각 증상", "진찰"]
    rows:
      - ["양성 돌발성 두위 현훈(BPPV)", "1분 미만(보통 15–20초) 반복", "누울 때·일어날 때·위를 볼 때·돌아누울 때 — 항상 자세 변화", "없음", "Dix-Hallpike: 잠깐 나오는 상향·회선 안진(후반고리관)"]
      - ["전정신경염", "며칠 계속, 가만히 있어도 지속 · 구역·구토·동요시", "없음(머리 움직이면 악화)", "없음", "한 방향 수평 안진(병변 반대로 빠른 성분) · 고정하면 줄어듦 · 두부충동검사 비정상"]
      - ["메니에르병", "수 시간 발작(정의 20분~12시간), 사이에는 회복", "자발", "발작 때 한쪽 저음역 감각신경성 난청·이명·먹먹함, 오르내림", "청력검사: 비대칭 저음역 난청"]
      - ["후순환 뇌졸중", "갑자기 생겨 계속 · 일과성이면 수 분(TIA)", "자발", "대개 없음 · AICA 경색은 난청 동반", "HINTS 위험 소견 · 사편위 · 심한 몸통 실조"]
      - ["전정 편두통", "수 분~수 시간", "움직임·시각 자극에 예민", "드묾", "편두통 특징(빛·소리 공포, 시각 전조)"]
    note: "시간·유발 [[harrison-22: 24장 p.162–164]] · 메니에르 20분~12시간 [[barany-meniere-2015: 초록]] · 뇌졸중 소견 [[kattah-2009: Results]] · AICA 미로 경색 [[harrison-22: 36장 p.247]]."
  - id: tx
    section: "선택 — 진단별 첫 처치"
    title: "진단별 첫 처치와 하지 않는 것"
    role: treatment
    span: column
    columns: ["진단", "첫 처치", "하지 않는 것"]
    rows:
      - ["후반고리관 BPPV", "이석 정복술(Epley) — 1개월 안에 재평가 [[aao-bppv-2017: Action statements]]", "일상적 전정억제제 · 영상 · 정복술 뒤 자세 제한 [[aao-bppv-2017: Action statements]]"]
      - ["전정신경염", "처음 며칠만 전정억제제 → 빨리 일상 활동 · 전정 재활 [[harrison-22: 24장 p.163]]", "며칠 넘는 억제제 · 근거 없는 항바이러스제 [[harrison-22: 24장 p.163]]"]
      - ["메니에르병", "저염식 · 이뇨제 → 지속되면 고실 내 스테로이드·겐타마이신 → 수술 [[harrison-22: 24장 p.164]] [[harrison-22: 36장 p.247]]", "MRI 로 후미로 병변(소뇌다리뇌각 종양 등) 배제 없이 진단 확정 [[harrison-22: 36장 p.247]]"]
      - ["HINTS 위험 · 중추 의심", "뇌 MRI · 신경과 평가 — 응급 [[harrison-22: 24장 p.165]]", "초기 MRI 음성만으로 귀가 [[kattah-2009: Discussion]]"]
criteria:
  - id: hints
    name: HINTS(Head-Impulse–Nystagmus–Test-of-Skew)
    kind: 진단 기준
    population: "급성 전정 증후군(갑자기 생겨 며칠 가는 어지럼·안진·구역·보행 불안정) + 뇌졸중 위험인자 1개 이상, 반복 어지럼 병력 없음"
    statement: "위험 소견 셋 중 하나라도 있으면 중추성(뇌졸중) — ① 수평 두부충동검사 정상 ② 시선 방향에 따라 방향이 바뀌는 안진 ③ 교대 가림 검사에서 사편위(skew deviation). 민감도 100 % · 특이도 96 % [[kattah-2009: Results]]"
    exceptions: "단일 기관 · 한 명의 신경안과 전문의가 고위험군 101명을 본 연구다(중추성 76 %). 반복 어지럼(BPPV·메니에르)에는 적용하지 않는다 — 그 환자들은 연구에서 제외됐다 [[kattah-2009: Materials and Methods · Discussion]]"
    source: kattah-2009
    basis: current
    exams: [kmle, usmle]
  - id: meniere
    name: 확실한 메니에르병(Bárány 학회 등 2015)
    kind: 진단 기준
    population: "반복 어지럼 환자"
    statement: "발작성 어지럼(한 번 20분~12시간) + 저·중음역 감각신경성 난청 + 같은 귀의 오르내리는 귀 증상(청력·이명·먹먹함) [[barany-meniere-2015: 초록]]"
    exceptions: "어지럼·귀 증상이 20분~24시간이면 「가능성 있는(probable)」 메니에르병 [[barany-meniere-2015: 초록]]. 횟수 등 세부 조항은 전문을 보지 못해 싣지 않았다"
    source: barany-meniere-2015
    basis: current
    exams: [kmle, usmle]
sources:
  - id: harrison-22
    org: "McGraw Hill"
    title: "Harrison's Principles of Internal Medicine, 22nd ed."
    kind: textbook
    year: 2025
    citation: "Walker MF, Daroff RB. Chapter 24 Dizziness and Vertigo, pp.162–165 · Lalwani AK. Chapter 36 Disorders of Hearing, pp.246–247"
    checked_at: 2026-11-20
    checked: "드라이브 22판 24장 문서(H22_024, 인쇄쪽 162~165)를 처음부터 끝까지 읽음 — p.162 첫 질문(위험한가·전정성인가·말초/중추), 시간(초 = BPPV·기립성, 분 = 후순환 TIA, 시간 = 전정 편두통·메니에르), 한쪽 난청 = 말초; p.163 안진(빛에서 잘 보이면 중추 · 하향·방향 바뀌는 안진 = 소뇌), 두부충동검사, Dix-Hallpike(상향·회선), 전정신경염(가만히 있어도 지속 · HIT 정상이면 말초 가능성 낮음 · 위험인자 있는 노인은 소견 없어도 뇌졸중 평가 · 스테로이드 불확실 · 항바이러스제 근거 없음 · 억제제는 처음 며칠만), BPPV(1분 미만 15–20초 · 항상 자세 변화 · 이석 · Epley), 표 24-1 말초/중추; p.164 전정 편두통 · 메니에르(저음역 난청·귀 증상, 이뇨제·저염, 고실 내 스테로이드·겐타마이신) · 그림 24-1 Epley · 청신경초종; p.165 중추성 = 응급·뇌 MRI, 억제제는 단기만, 표 24-2(저나트륨 1000 mg/일). 36장 p.246–247 메니에르(어지럼 없으면 메니에르 아님 · 2 g/일 저염식 · MRI 로 후미로 배제) · AICA 미로 경색도 읽음"
    verified: text
  - id: kattah-2009
    org: "Kattah JC, Talkad AV, Wang DZ, Hsieh YH, Newman-Toker DE"
    title: "HINTS to diagnose stroke in the acute vestibular syndrome: three-step bedside oculomotor examination more sensitive than early MRI diffusion-weighted imaging"
    kind: trial
    year: 2009
    citation: "Stroke 2009;40(11):3504-10"
    doi: "10.1161/STROKEAHA.109.551234"
    pmid: "19762709"
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4593511/"
    checked_at: 2026-11-20
    checked: "PMC4593511 전문(PubMed MCP)을 처음부터 끝까지 읽음 — 대상(급성 전정 증후군 + 위험인자 ≥1, 반복 어지럼 제외, 101명 중 중추 76), 위험 HINTS(정상 h-HIT · 방향 바뀌는 안진 · 사편위) 민감도 100 % 특이도 96 % LR+ 25, 사편위 17 %(뇌간 30 %), 외측 교뇌 경색 3명 중 2명에서 비정상 h-HIT 를 사편위가 바로잡음, 초기 DWI 위음성 12 %(<48시간) · 외측 연수·교뇌 72 %, 뚜렷한 신경징후 51 %뿐, 심한 몸통 실조 34 % vs 0 %, 청각 증상은 AICA 영역 경색과 연관, 한계(단일 검사자 · 고위험 표본)"
    verified: text
  - id: aao-bppv-2017
    org: "AAO-HNSF (Bhattacharyya N, Gubbels SP, Schwartz SR, et al.)"
    title: "Clinical Practice Guideline: Benign Paroxysmal Positional Vertigo (Update)"
    kind: guideline
    year: 2017
    citation: "Otolaryngol Head Neck Surg 2017;156(3_suppl):S1-S47"
    doi: "10.1177/0194599816689667"
    pmid: "28248609"
    checked_at: 2026-11-20
    checked: "PubMed 초록만 읽음(PMC 전문 없음) — 강한 권고: Dix-Hallpike(머리 45° 돌리고 목 20° 젖힘)에서 회선·상향 안진이면 후반고리관 BPPV 진단 · 이석 정복술로 치료 · 정복술 뒤 자세 제한 반대; 권고: Dix-Hallpike 가 수평·무안진이면 누운 채 굴리기 검사 · 다른 원인과 감별 · 낙상 위험 등 평가 · 1개월 안 재평가 · 지속되면 다른 말초·중추 질환 평가 · 교육; 반대 권고: 영상 · 전정기능검사 · 전정억제제 일상 사용; 선택: 관찰 · 전정 재활. 정복술 횟수·성공률 등 본문 수치는 보지 못했다"
    verified: abstract
  - id: barany-meniere-2015
    org: "Lopez-Escamez JA, Carey J, Chung WH, et al.; Classification Committee of the Bárány Society 외"
    title: "Diagnostic criteria for Menière's disease"
    kind: consensus
    year: 2015
    citation: "J Vestib Res 2015;25(1):1-7"
    doi: "10.3233/VES-150549"
    pmid: "25882471"
    checked_at: 2026-11-20
    checked: "PubMed 초록만 읽음(PMC 전문 없음) — 확실한 메니에르병 = 발작성 어지럼 + 저·중음역 감각신경성 난청 + 오르내리는 귀 증상, 어지럼 20분~12시간; 가능성 있는 메니에르병 = 20분~24시간. 발작 횟수·청력 역치 세부 조항은 보지 못했다"
    verified: abstract
diagram:
  title: "어지럼 — 시간과 유발에서 HINTS 까지"
  nodes:
    - {id: start, kind: start, text: "빙빙 도는 어지럼"}
    - {id: hx, kind: info, text: "시간·유발·청각 증상을 묻는다"}
    - {id: dur, kind: decision, text: "며칠 계속되나?"}
    - {id: pos, kind: decision, text: "자세를 바꿀 때 수십 초?"}
    - {id: bppv, kind: end, text: "BPPV — Dix-Hallpike 확인 → Epley"}
    - {id: ear, kind: decision, text: "수 시간 + 저음역 난청·이명?"}
    - {id: men, kind: end, text: "메니에르 — 저염식·이뇨제"}
    - {id: vm, kind: end, text: "전정 편두통 등"}
    - {id: hints, kind: decision, text: "HINTS 위험 소견 하나라도?"}
    - {id: stroke, kind: alert, text: "중추성 — MRI 음성이어도 뇌졸중 평가"}
    - {id: vn, kind: end, text: "전정신경염 — 단기 대증·재활"}
  edges:
    - {from: start, to: hx}
    - {from: hx, to: dur}
    - {from: dur, to: hints, label: "예"}
    - {from: dur, to: pos, label: "반복 발작"}
    - {from: pos, to: bppv, label: "예"}
    - {from: pos, to: ear, label: "아니오"}
    - {from: ear, to: men, label: "예"}
    - {from: ear, to: vm, label: "아니오"}
    - {from: hints, to: stroke, label: "예"}
    - {from: hints, to: vn, label: "아니오"}
diagram_notes:
  - "수 분 가는 발작은 후순환 일과성 허혈발작을 먼저 생각한다(편두통 등도 가능) [[harrison-22: 24장 p.162]]."
  - "HINTS 위험 소견 = 두부충동검사 정상 · 시선에 따라 방향이 바뀌는 안진 · 사편위 — 셋 중 하나 [[kattah-2009: Results]]. 순수 수직·순수 회선 안진과 고정해도 줄지 않는 안진도 중추 소견이다 [[harrison-22: 24장 p.163 표 24-1]]."
  - "뚜렷한 소견이 없어도 혈관 위험인자가 있는 노인의 급성 전정 증후군은 뇌졸중을 평가한다 [[harrison-22: 24장 p.163]]."
  - "BPPV 는 Dix-Hallpike 에서 잠깐 나오는 상향·회선 안진으로 확인한다(후반고리관) [[harrison-22: 24장 p.163]] [[aao-bppv-2017: Action statements]]. Dix-Hallpike 가 수평 안진이거나 안진이 없으면 수평반고리관 BPPV 를 보려고 누운 채 굴리기 검사(supine roll test)를 한다 [[aao-bppv-2017: Action statements]]."
  - "짧은 어지럼이 일어설 때 생기면 기립성 저혈압도 생각한다 — 누운 채 돌아누울 때 생기는 것이 BPPV 쪽이다 [[harrison-22: 24장 p.162–163]]."
checks:
  - q: "아침에 일어나 돌아누울 때마다 20초쯤 빙빙 돈다. 청력은 정상. 진단 검사와 치료는?"
    a: "Dix-Hallpike 에서 상향·회선 안진이면 후반고리관 BPPV — Epley 이석 정복술. 영상·전정억제제는 쓰지 않는다."
  - q: "이틀째 계속되는 어지럼·구토. 두부충동검사 정상, 오른쪽을 보면 오른쪽, 왼쪽을 보면 왼쪽으로 뛰는 안진. 판단은?"
    a: "HINTS 위험 소견 두 개 — 중추성(후순환 뇌졸중)으로 보고 MRI·신경과 평가. 초기 MRI 음성이어도 배제하지 않는다."
  - q: "한쪽 귀가 먹먹하고 이명이 커지면서 3시간 어지럼이 반복된다. 청력검사에서 기대하는 소견과 첫 치료는?"
    a: "같은 귀의 저음역 감각신경성 난청(발작 사이 회복) — 메니에르병. 저염식·이뇨제로 시작하고 MRI 로 후미로 병변을 배제한다."
---

## 판단 — 왜 시간과 유발을 먼저 묻는가
- 환자가 고르는 말(빙빙·아찔·휘청)은 원인을 믿을 만하게 가리키지 못한다 — 그래서 첫 발작인지 · 한 번에 얼마나 가는지 · 무엇이 일으키는지 · 함께 오는 증상을 묻는다 [[harrison-22: 24장 p.162]].
- 시간으로 크게 나뉜다: 수 초 = BPPV · 기립성 저혈압(자세 변화가 유발), 수 분 = 후순환 일과성 허혈발작, 수 시간 = 전정 편두통 · 메니에르병, 며칠 계속 = 급성 전정 증후군(전정신경염 또는 뇌졸중) [[harrison-22: 24장 p.162–163]].
- 며칠 가는 어지럼에서 가장 중요한 질문은 「중추성인가」다 — 그래서 전정신경염이라는 결론보다 HINTS 가 먼저다 [[harrison-22: 24장 p.163]].

## 기전 — 비대칭이 어지럼을 만든다
- 어지럼(vertigo)은 두 미로 또는 그 중추 경로 입력이 갑자기 비대칭이 되어 생긴다. 양쪽이 같이 떨어지면 어지럼 없이 불균형·동요시만 남는다 [[harrison-22: 24장 p.162]].
- **BPPV**: 타원낭 평형반에서 떨어진 이석(탄산칼슘 결정)이 대개 후반고리관으로 들어가, 머리가 중력 방향을 바꿀 때만 움직이며 어지럼과 안진을 만든다 — 그래서 짧고 늘 자세가 유발한다 [[harrison-22: 24장 p.163]].
- **전정신경염**: 한쪽 전정 입력이 갑자기 꺼져 머리가 계속 도는 것처럼 느낀다 — 가만히 있어도 지속되고, 안진은 병변 반대로 빠른 성분을 가진 한 방향 수평 안진이다 [[harrison-22: 24장 p.163]].
- **메니에르병**: 내림프가 늘어난 내림프 수종(endolymphatic hydrops)으로 전정·달팽이관 털세포가 함께 상해 어지럼과 저음역 난청·이명·먹먹함이 같이 온다 [[harrison-22: 36장 p.246–247]].
- 청각 경로는 뇌간에 들어가자마자 양측이 되므로 한쪽 난청은 대개 말초를 가리킨다 — 예외는 청신경 뿌리 근처 병변과 AICA 영역 미로 경색이다 [[harrison-22: 24장 p.162]] [[harrison-22: 36장 p.247]].

## 가르는 소견 — 시간·유발·청각 증상
- 표가 다섯 질환의 시간·유발·청각 증상·진찰을 나란히 놓는다. 반복 어지럼은 시간과 유발로, 급성 지속 어지럼은 진찰(HINTS)로 가른다.
- **두부충동검사**: 목표를 보게 하고 머리를 작게(약 20°) 빠르게 돌린다. 전정안반사가 약하면 반대 방향 따라잡기 단속운동이 나온다 = 말초 [[harrison-22: 24장 p.163]].
- **HINTS**(기준 칸): 급성 전정 증후군 고위험군에서 위험 소견이 하나라도 있으면 중추성. 침상에서 약 1분이면 한다 [[kattah-2009: Discussion]].
- **음성 결과의 한계**: 초기 확산강조 MRI 는 48시간 안에 위음성이 있다. CT 는 급성 경색 민감도가 약 16 %로 낮고 후두와에서 특히 낮다 [[kattah-2009: Introduction · Results]].
- 메니에르가 의심되면 청력검사(비대칭 저음역 감각신경성 난청)를 하고, 원인 모를 한쪽 난청·전정기능 저하는 조영 MRI 로 신경초종을 배제한다 [[harrison-22: 24장 p.163–164]].

## 선택 — 진단별 첫 처치
- 치료는 진단을 따라간다 — 어지럼을 전정억제제로만 누르면 도움이 안 되고 회복을 늦출 수 있다 [[harrison-22: 24장 p.163]].
- BPPV 는 중력을 이용해 이석을 반고리관 밖으로 빼는 정복술이 치료다(표). 전정신경염은 대개 저절로 낫고, 억제제는 처음 며칠만 쓰고 전정 재활로 보상을 돕는다 [[harrison-22: 24장 p.163]].
- 메니에르병은 저염식·이뇨제가 처음이고, 반복되면 고실 내 스테로이드·겐타마이신, 그래도 안 되면 수술을 생각한다 — 난청·이명·먹먹함에는 효과적인 치료가 없다 [[harrison-22: 36장 p.247]].

## 권고와 예외
- BPPV 는 관찰 뒤 또는 치료 뒤 1개월 안에 다시 보고, 지속되면 남은 BPPV 나 다른 말초·중추 질환을 찾는다. 낙상 위험·이동 장애를 평가하고 재발 가능성을 교육한다 [[aao-bppv-2017: Action statements]].
- HINTS 근거는 반복 어지럼이 없는 고위험 급성 전정 증후군에서 나왔다 — 반복 어지럼·저위험 환자에게 그대로 옮기지 않는다 [[kattah-2009: Discussion]].
- 젊은 환자도 척추동맥 박리로 전정신경염을 흉내 내는 뇌졸중이 올 수 있다(연구의 뇌졸중 중 15명이 50세 미만) [[kattah-2009: Discussion]].
- 국내 교과서·KMLE 해설의 어지럼 감별 서술은 대조하지 않았다(검토 항목).

## 시험 쟁점 — 충돌·맥락·새 근거
- **Z1 맥락 · 메니에르 저염식의 수치** — 시험 기준: 첫 치료는 저염식 + 이뇨제(수치는 정답 단서로 쓰지 않는다) [[harrison-22: 24장 p.164]] / 다른 기준: 해리슨 22판 안에서도 36장은 「하루 2 g 저염식」 [[harrison-22: 36장 p.247]], 24장 표 24-2 는 「저나트륨(하루 1000 mg)」 [[harrison-22: 24장 p.165 표 24-2]] / 왜 다른가: 두 장의 저자가 다르고, 2 g 이 소금인지 나트륨인지 36장 문장이 밝히지 않는다 / 시험에서는: KMLE · USMLE 모두 「저염식」 자체를 고르게 하고 수치는 묻지 않는다고 보았다(작성자 판단 — 국가시험 해설과 대조하지 않았다).
- **Z2 새 근거 · 급성 어지럼에서 MRI 와 침상 진찰** — 시험 기준: 급성 전정 증후군은 HINTS 로 중추성을 가리고, 초기 MRI 음성으로 뇌졸중을 배제하지 않는다 [[kattah-2009: Results]] / 다른 기준: 해리슨 24장은 HINTS 라는 이름 없이 같은 요소(두부충동검사 정상 · 방향 바뀌는 안진)를 표로 들고, 소견이 없어도 위험인자 있는 노인은 뇌졸중을 평가하라고 쓴다 [[harrison-22: 24장 p.163]] / 왜 다른가: Kattah 2009 는 단일 기관 고위험 표본이라 일반 응급실 환자에서는 특이도가 낮아질 수 있다고 저자들이 적었다 [[kattah-2009: Discussion]] / 시험에서는: KMLE · USMLE 모두 「두부충동검사 정상 + 방향 바뀌는 안진 = 중추성 → MRI·입원」이 답이다(작성자 판단).
