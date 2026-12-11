// 자동 생성 파일 — 수정하지 마세요.
// 원본: content/concepts/**/*.md  →  `python pipelines/export_concepts_web.py`로 재생성
window.MEDKOS_CONCEPTS = Object.assign(window.MEDKOS_CONCEPTS || {}, {
 "cn.physio.csf-dynamics.production-and-intracranial-pressure": {
  "id": "cn.physio.csf-dynamics.production-and-intracranial-pressure",
  "title": "뇌척수액 균형 — 만드는 양이 두개내압을 정한다",
  "objective": "뇌척수액의 생성과 흡수가 두개내압을 정하는 과정, 압력이 오르면 시신경에서 유두부종과 일시적 시야 흐림이 생기는 이유, 탄산탈수소효소를 막으면 압력이 내려가는 이유를 설명한다",
  "objectiveKind": "기전",
  "condition": "뇌척수액 역학(cerebrospinal fluid dynamics)과 두개내압",
  "topic": "Physiology",
  "seeAlso": [
   "Neurology",
   "Ophthalmology"
  ],
  "version": 1,
  "updated": "2026-12-01",
  "reviewStatus": "unreviewed",
  "hash": "eaee5f4c5bdf5356",
  "summary": [
   "결론: 두개내압은 뇌척수액의 생성과 흡수의 균형에서 나오고, 생성을 줄이면 압력이 내려간다.",
   "시험 단서: 양쪽 유두부종(papilledema) + 자세를 바꿀 때 몇 초 시력 흐림 + 맹점 확대 — 뇌척수액 성분은 정상.",
   "왜: 맥락얼기의 탄산탈수소효소가 뇌척수액 분비의 속도를 쥐고 있어, 그 효소를 막으면 생성이 줄어든다.",
   "압력이 올라도 시력(시력표)은 오래 유지된다 — 압력 전달이 축삭 겉에서 시작해 안쪽으로 가기 때문이다."
  ],
  "slots": [
   {
    "kind": "conclusion",
    "label": "핵심 결론",
    "text": "두개내압은 뇌척수액의 생성과 흡수의 균형에서 나오고, 생성을 줄이면 압력이 내려간다.",
    "raw": "결론:",
    "groups": [
     {
      "lead": "",
      "items": [
       "두개내압은 뇌척수액의 생성과 흡수의 균형에서 나오고, 생성을 줄이면 압력이 내려간다."
      ]
     }
    ],
    "html": "두개내압은 뇌척수액의 생성과 흡수의 균형에서 나오고, 생성을 줄이면 압력이 내려간다."
   },
   {
    "kind": "cue",
    "label": "발문 단서",
    "text": "양쪽 유두부종(papilledema) + 자세를 바꿀 때 몇 초 시력 흐림 + 맹점 확대 — 뇌척수액 성분은 정상.",
    "raw": "시험 단서:",
    "groups": [
     {
      "lead": "",
      "items": [
       "양쪽 유두부종(papilledema) + 자세를 바꿀 때 몇 초 시력 흐림 + 맹점 확대 — 뇌척수액 성분은 정상."
      ]
     }
    ],
    "html": "양쪽 유두부종(papilledema) + 자세를 바꿀 때 몇 초 시력 흐림 + 맹점 확대 — 뇌척수액 성분은 정상."
   },
   {
    "kind": "why",
    "label": "왜 이 판단인가",
    "text": "맥락얼기의 탄산탈수소효소가 뇌척수액 분비의 속도를 쥐고 있어, 그 효소를 막으면 생성이 줄어든다.",
    "raw": "왜:",
    "groups": [
     {
      "lead": "",
      "items": [
       "맥락얼기의 탄산탈수소효소가 뇌척수액 분비의 속도를 쥐고 있어, 그 효소를 막으면 생성이 줄어든다."
      ]
     }
    ],
    "html": "맥락얼기의 탄산탈수소효소가 뇌척수액 분비의 속도를 쥐고 있어, 그 효소를 막으면 생성이 줄어든다."
   },
   {
    "kind": "more",
    "label": "",
    "text": "압력이 올라도 시력(시력표)은 오래 유지된다 — 압력 전달이 축삭 겉에서 시작해 안쪽으로 가기 때문이다.",
    "raw": "",
    "groups": [
     {
      "lead": "",
      "items": [
       "압력이 올라도 시력(시력표)은 오래 유지된다 — 압력 전달이 축삭 겉에서 시작해 안쪽으로 가기 때문이다."
      ]
     }
    ],
    "html": "압력이 올라도 시력(시력표)은 오래 유지된다 — 압력 전달이 축삭 겉에서 시작해 안쪽으로 가기 때문이다."
   }
  ],
  "issues": {
   "none": true,
   "ref": "대조: 해리슨 22판 34장 p.228~229",
   "items": []
  },
  "layer": "basic",
  "discipline": "physiology",
  "roots": [],
  "rootsNone": "",
  "rootSupports": [
   "cn.neuro.idiopathic-intracranial-hypertension.acetazolamide"
  ],
  "outline": "physio.neuro",
  "order": 10,
  "series": [],
  "examPoints": {},
  "checklists": [],
  "sections": [
   {
    "title": "정상 — 만들고 흐르고 흡수하는 한 바퀴",
    "deep": false,
    "html": "<p>뇌척수액은 맥락얼기에서 분비되어 뇌실 → 거미막밑 공간을 지나 거미막 과립 등으로 흡수된다. 분비는 상피세포의 이온 수송에 딸린 과정이고, 그 수송에는 탄산탈수소효소가 만드는 중탄산이 쓰인다(전공 교과서 미대조). 두개골은 늘어나지 않으므로 두개내압은 뇌 · 피 · 뇌척수액이 차지한 부피의 합으로 정해지고, 생성과 흡수가 맞아떨어지는 동안 압력은 일정하게 유지된다.</p>",
    "issue": false
   },
   {
    "title": "고장 — 균형이 어긋나는 세 갈래",
    "deep": false,
    "html": "<p>생성이 많아지거나 흡수 · 유출이 느려지면 같은 결과(압력 상승)가 된다. 그래서 유두부종을 보면 ① 공간을 차지하는 병변 ② 경막정맥굴 혈전 · 동정맥 단락 ③ 그 둘이 없는 경우로 갈라 본다 <sup>[1 34장 p.229]</sup>. 세 번째가 특발두개내압상승이고, 영상이 정상이면서 <strong>개방압만 높고 뇌척수액 성분은 정상</strong>이라는 배제로 진단한다 <sup>[1 34장 p.229]</sup>.</p>",
    "issue": false
   },
   {
    "title": "소견으로 — 압력이 시신경에서 보이는 이유",
    "deep": false,
    "html": "<ul>\n<li>거미막밑 공간은 시신경을 감싸고 눈까지 이어진다. 압력이 오르면 축삭 수송이 막혀 시신경판이 부어오르고, 양쪽이 함께 부은 이 모습을 유두부종이라고 부른다 <sup>[1 34장 p.228]</sup>.</li>\n<li>자세를 급히 바꿀 때 시신경머리의 관류가 잠깐 떨어져 몇 초간 시야가 흐려진다 — 길어지거나 저절로 생기면 더 위험하다 <sup>[1 34장 p.229]</sup>.</li>\n<li>부은 시신경판은 생리적 맹점을 넓히므로 시야에서 맹점 확대 · 주변 좁아짐이 먼저 나타나고, 가운데 시력은 늦게까지 남는다 <sup>[1 34장 p.229]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "임상 판단으로 — 이 기전이 가르는 선택",
    "deep": false,
    "html": "<ul>\n<li>압력을 내리는 길이 「생성 줄이기」이므로 탄산탈수소효소억제제가 약물 치료의 자리에 온다 — 압력이 내려가면 시야가 좋아진다 <sup>[1 34장 p.229]</sup>.</li>\n<li>시력이 아니라 <strong>시야</strong>가 추적 지표다. 시력 손실이 심하거나 진행하면 약을 기다리지 않고 단락술로 넘어간다 <sup>[1 34장 p.229]</sup>.</li>\n<li>체중 감량은 원인 쪽을 줄이는 치료라 함께 간다 <sup>[1 34장 p.229]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "시험 쟁점 — 충돌·맥락·새 근거",
    "deep": false,
    "html": "<ul>\n<li>해당 없음(대조: 해리슨 22판 34장 p.228~229)</li>\n</ul>",
    "issue": true
   }
  ],
  "tables": [
   {
    "title": "두개내압이 오르는 길",
    "columns": [
     "어긋나는 자리",
     "결과"
    ],
    "rows": [
     [
      "생성이 많다 · 흡수가 느리다(성분은 정상)",
      "개방압만 오른다 → 배제로 특발두개내압상승 <sup>[1 34장 p.229]</sup>"
     ],
     [
      "유출 길이 막힌다(경막정맥굴 혈전 · 동정맥 단락)",
      "같은 압력 상승 — 영상 · MR 정맥조영으로 가른다 <sup>[1 34장 p.229]</sup>"
     ],
     [
      "공간을 차지하는 병변이 늘었다",
      "압력 상승 + 국소 신경 징후 — 영상으로 배제한다 <sup>[1 34장 p.229]</sup>"
     ]
    ],
    "note": ""
   }
  ],
  "pitfalls": [
   {
    "contrast": "유두부종 vs 다른 시신경 부종 — 「시신경이 부었으면 같은 것」",
    "point": "유두부종은 두개내압 상승으로 생긴 <b>양쪽</b> 시신경판 부종만 가리키고, 시신경염 · 허혈성 시신경병증의 부종은 「시신경판 부종」으로 따로 부른다 <sup>[1 34장 p.228]</sup>. 한쪽만 부었으면 압력 문제보다 그 신경 자체의 문제를 먼저 본다.",
    "exception": "",
    "cites": ""
   },
   {
    "contrast": "부종이 줄었으니 좋아졌다?",
    "point": "압력이 계속 높은 상태에서 시신경판 부종이 줄어드는 것은 좋아진 신호가 아니라 신경이 위축되어 가는 불길한 신호다 <sup>[1 34장 p.229]</sup>.",
    "exception": "",
    "cites": ""
   },
   {
    "contrast": "시력이 정상이니 압력은 높지 않다?",
    "point": "유두부종에서 시력은 심하거나 오래되거나 망막중심부 부종 · 출혈이 겹칠 때만 떨어진다 <sup>[1 34장 p.229]</sup>. 먼저 망가지는 것은 시야(맹점 확대 · 주변 좁아짐)다.",
    "exception": "",
    "cites": ""
   }
  ],
  "diagramNotes": [],
  "criteria": [
   {
    "id": "opening",
    "name": "개방압 측정 조건",
    "kind": "검사 기준",
    "population": "유두부종 환자에서 영상이 정상일 때",
    "statement": "옆으로 누운 자세(lateral decubitus)에서 허리천자로 거미막밑 개방압을 잰다 — 자세가 틀리면 값이 틀린다 [[harrison-22: 34장 p.229]]",
    "source": "harrison-22",
    "basis": "current",
    "exams": [
     "usmle",
     "kmle"
    ]
   }
  ],
  "sources": [
   {
    "id": "harrison-22",
    "org": "McGraw Hill",
    "title": "Harrison's Principles of Internal Medicine, 22nd ed.",
    "kind": "textbook",
    "citation": "Loscalzo J, Fauci AS, Kasper DL, et al (eds). Harrison's Principles of Internal Medicine, 22e. 34장 Disorders of the Eye p.220–237",
    "checked": "본문 대조(드라이브 22판 장별 문서 H22_034) — p.228: 유두부종은 두개내압 상승으로 생긴 양쪽 시신경판 부종만 가리키고 다른 원인의 부종은 「시신경판 부종」으로 부른다, 두통은 흔하지만 필수는 아니다. p.229: 일시적 시야 흐림은 자세를 급히 바꿀 때 몇 초간 생기며 길거나 저절로 생기면 더 위험, 시력은 심하거나 오래되거나 망막중심부 부종 · 출혈이 있을 때만 떨어진다, 시야에서 맹점 확대 · 주변 좁아짐, 압력이 계속 높은 채 부종이 줄면 신경 위축의 불길한 신호; 평가는 영상으로 병변 배제 → MR 정맥조영으로 경막정맥굴 혈전 · 동정맥 단락 확인 → 옆으로 누운 자세의 허리천자 개방압(값이 틀리기 쉬운 함정), 압력은 높고 뇌척수액이 정상이면 배제로 특발두개내압상승; 탄산탈수소효소억제제(아세타졸아마이드)가 뇌척수액 생성을 줄여 두개내압을 낮추고 시야를 좋게 한다, 체중 감량이 중요하며 식사로 못 줄이면 GLP-1 수용체 작용제 권고, 시력 손실이 심하거나 진행하면 지체 없이 단락술(허리-복강)",
    "doi": "",
    "pmid": "",
    "verified": "text",
    "year": "2025",
    "checkedAt": "2026-12-01",
    "url": ""
   }
  ],
  "checks": [],
  "variants": [
   {
    "id": "cn.physio.csf-dynamics.production-and-intracranial-pressure#v1",
    "context": "같은 기전을 약의 작용점으로 묻는다",
    "stem": "26세 여자가 두 달 전부터 아침에 심한 두통이 있고 귀에서 박동성 소리가 들린다고 해서 왔다. 체질량지수 34 kg/m² 이다. 교정시력은 양쪽 1.0 이고 안저에서 양쪽 시신경판이 부어 있다. 뇌 MRI 와 MR 정맥조영은 정상이고, 옆으로 누운 자세의 허리천자에서 개방압이 320 mmH2O 로 높으며 뇌척수액 세포 · 단백 · 포도당은 정상이다. 이 환자에게 투여할 약이 두개내압을 낮추는 기전은?",
    "options": [
     "탄산탈수소효소를 막아 뇌척수액 생성을 줄인다",
     "거미막 과립의 뇌척수액 흡수를 늘린다",
     "뇌혈관을 수축시켜 뇌혈류량을 줄인다",
     "혈액뇌장벽의 투과성을 낮춰 뇌부종을 줄인다",
     "삼투압을 올려 뇌 조직에서 물을 끌어낸다"
    ],
    "answer": 1,
    "explanation": "영상이 정상이고 뇌척수액 성분이 정상인데 개방압만 높으면 배제로 특발두개내압상승이다. 치료로 쓰는 탄산탈수소효소억제제(아세타졸아마이드)는 맥락얼기의 효소를 막아 뇌척수액 **생성**을 줄여 압력을 낮추고 시야를 좋게 한다 [[harrison-22: 34장 p.229]]. 흡수를 늘리거나(B) 삼투로 물을 빼는(E) 약이 아니고, 혈류 · 장벽에 작용하는 것(C · D)도 이 약의 기전이 아니다.",
    "of": "",
    "changed": "",
    "flip": false
   }
  ],
  "figures": [],
  "diagramTitle": "",
  "geo": null,
  "steps": [],
  "questions": [],
  "hasErrors": false
 },
 "cn.physio.distal-rta.alpha-intercalated-h-secretion": {
  "id": "cn.physio.distal-rta.alpha-intercalated-h-secretion",
  "title": "원위 신세관산증 — 산혈증에도 소변 pH 가 5.5 를 넘는다",
  "objective": "정상 음이온 차 대사산증에서 소변 음이온 차·소변 pH·혈청 칼륨으로 원위(1형) 신세관산증을 가려 집합관 H+ 분비 장애로 설명하고 근위(2형)·4형과 구별한다",
  "objectiveKind": "기전",
  "condition": "원위(1형) 신세관산증(distal renal tubular acidosis, type 1 RTA)",
  "topic": "Nephrology",
  "seeAlso": [
   "Physiology",
   "Rheumatology"
  ],
  "version": 3,
  "updated": "2026-11-26",
  "reviewStatus": "unreviewed",
  "hash": "e311dc4005b78a73",
  "summary": [
   "결론: 정상 음이온 차 산증 + 소변 음이온 차 양수 + 소변 pH > 5.5 + 저칼륨 = 원위(1형) 신세관산증.",
   "시험 단서: 신석회화·결석, 근력 저하(저칼륨), 쇼그렌병·암포테리신 B — distal (type 1) RTA.",
   "왜: 집합관이 H+ 를 내보내지 못해 산혈증에도 소변을 산성화하지 못하고 암모늄 배설이 낮다.",
   "근위(2형)는 혈청 중탄산이 낮아진 상태에서 소변 pH < 5.5 로 산성화된다 — 흔히 Fanconi(포도당뇨·인산뇨).",
   "4형은 고칼륨혈증 — 알도스테론 결핍·저항, 고칼륨이 암모니아 생성을 억제한다."
  ],
  "slots": [
   {
    "kind": "conclusion",
    "label": "핵심 결론",
    "text": "정상 음이온 차 산증 + 소변 음이온 차 양수 + 소변 pH > 5.5 + 저칼륨 = 원위(1형) 신세관산증.",
    "raw": "결론:",
    "groups": [
     {
      "lead": "",
      "items": [
       "정상 음이온 차 산증 + 소변 음이온 차 양수 + 소변 pH &gt; 5.5 + 저칼륨 = 원위(1형) 신세관산증."
      ]
     }
    ],
    "html": "정상 음이온 차 산증 + 소변 음이온 차 양수 + 소변 pH &gt; 5.5 + 저칼륨 = 원위(1형) 신세관산증."
   },
   {
    "kind": "cue",
    "label": "발문 단서",
    "text": "신석회화·결석, 근력 저하(저칼륨), 쇼그렌병·암포테리신 B — distal (type 1) RTA.",
    "raw": "시험 단서:",
    "groups": [
     {
      "lead": "",
      "items": [
       "신석회화·결석",
       "근력 저하(저칼륨)",
       "쇼그렌병·암포테리신 B — distal (type 1) RTA."
      ]
     }
    ],
    "html": "신석회화·결석, 근력 저하(저칼륨), 쇼그렌병·암포테리신 B — distal (type 1) RTA."
   },
   {
    "kind": "why",
    "label": "왜 이 판단인가",
    "text": "집합관이 H+ 를 내보내지 못해 산혈증에도 소변을 산성화하지 못하고 암모늄 배설이 낮다.",
    "raw": "왜:",
    "groups": [
     {
      "lead": "",
      "items": [
       "집합관이 H+ 를 내보내지 못해 산혈증에도 소변을 산성화하지 못하고 암모늄 배설이 낮다."
      ]
     }
    ],
    "html": "집합관이 H+ 를 내보내지 못해 산혈증에도 소변을 산성화하지 못하고 암모늄 배설이 낮다."
   },
   {
    "kind": "more",
    "label": "",
    "text": "근위(2형)는 혈청 중탄산이 낮아진 상태에서 소변 pH < 5.5 로 산성화된다 — 흔히 Fanconi(포도당뇨·인산뇨).",
    "raw": "",
    "groups": [
     {
      "lead": "",
      "items": [
       "근위(2형)는 혈청 중탄산이 낮아진 상태에서 소변 pH &lt; 5.5 로 산성화된다 — 흔히 Fanconi(포도당뇨·인산뇨)."
      ]
     }
    ],
    "html": "근위(2형)는 혈청 중탄산이 낮아진 상태에서 소변 pH &lt; 5.5 로 산성화된다 — 흔히 Fanconi(포도당뇨·인산뇨)."
   },
   {
    "kind": "more",
    "label": "",
    "text": "4형은 고칼륨혈증 — 알도스테론 결핍·저항, 고칼륨이 암모니아 생성을 억제한다.",
    "raw": "",
    "groups": [
     {
      "lead": "",
      "items": [
       "4형은 고칼륨혈증 — 알도스테론 결핍·저항, 고칼륨이 암모니아 생성을 억제한다."
      ]
     }
    ],
    "html": "4형은 고칼륨혈증 — 알도스테론 결핍·저항, 고칼륨이 암모니아 생성을 억제한다."
   }
  ],
  "issues": {
   "none": false,
   "ref": "",
   "items": [
    {
     "id": "Z1",
     "kind": "새 근거",
     "title": "소변 음이온 차의 신뢰도",
     "exam": "소변 음이온 차 양수 = 암모늄 배설 낮음 = 신세관 원인 <sup>[1 58장 p.372]</sup>",
     "other": "계산값과 실제 소변 암모늄의 상관이 약해 소변 암모늄을 직접 재자는 제안 <sup>[1 58장 p.372]</sup>",
     "why": "소변에 다른 음이온(케톤 등)이 많으면 계산이 암모늄을 반영하지 못한다(원문 미대조)",
     "onexam": "KMLE · USMLE 모두 소변 음이온 차 해석을 그대로 묻는다.",
     "body": ""
    }
   ]
  },
  "layer": "clinical",
  "discipline": "physiology",
  "roots": [],
  "rootsNone": "",
  "rootSupports": [],
  "outline": "h55",
  "order": 4,
  "series": [],
  "examPoints": {},
  "checklists": [],
  "sections": [
   {
    "title": "기전 — 집합관이 산을 내보내지 못하면",
    "deep": false,
    "html": "<p>콩팥은 매일 생기는 비휘발성 산을 근위세관의 중탄산 재흡수와 원위 네프론의 H+ 분비(적정산·암모늄으로 배설)로 처리한다. 원위(1형)에서는 집합관의 H+ 분비가 떨어져 산혈증인데도 소변을 산성화하지 못하고(pH &gt; 5.5), H+ 를 가둘 암모늄 배설도 낮다(소변 음이온 차 양수) <sup>[1 58장 p.372]</sup>. H+ 를 내보내는 세포가 집합관의 α-사이세포(H+-ATPase)라는 세포 수준의 설명은 해리슨 이 장에서 확인하지 않았다. 대부분 저구연산뇨·고칼슘뇨가 함께 생겨 알칼리 소변에서 인산칼슘이 가라앉아 신결석·신석회화·뼈 질환이 흔하고, 저칼륨혈증이 근력 저하를 낸다 <sup>[1 58장 p.372]</sup>.</p>",
    "issue": false
   },
   {
    "title": "가르는 소견 — 소변 음이온 차·소변 pH·칼륨",
    "deep": false,
    "html": "<ul>\n<li><strong>음이온 차가 정상인가</strong>: 정상 음이온 차 산증에서는 Cl 상승이 HCO3 감소와 거의 같다 — 어긋나면 혼합 장애를 생각한다 <sup>[1 58장 p.372]</sup>.</li>\n<li><strong>위장관인가 콩팥인가</strong>: 소변 음이온 차 [Na+ + K+]u − [Cl−]u 가 음수면 암모늄 배설이 늘어 위장관, 양수면 신세관이다. 설사에서도 소변 pH 는 대개 6 을 넘으므로 pH 만으로 가르지 않는다 <sup>[1 58장 p.372]</sup>.</li>\n<li><strong>어느 신세관인가</strong>: 칼륨이 높으면 4형, 낮으면 소변 pH 를 본다 — 중탄산이 이미 낮은데 pH &gt; 5.5 면 원위, &lt; 5.5 면 근위 <sup>[1 58장 p.372]</sup>.</li>\n<li>호흡 보상은 Winter 식(1.5 × HCO3 + 8 ± 2)으로 확인한다 <sup>[1 58장 p.367]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "권고와 예외",
    "deep": false,
    "html": "<ul>\n<li>원위형은 먼저 저칼륨을 교정한 뒤 알칼리로 중탄산 24~26 meq/L 를 유지하면 결석이 줄고 골밀도·성장·신기능이 지켜진다 <sup>[1 58장 p.373]</sup>.</li>\n<li>쇼그렌병은 간질 신염으로 신세관 기능 장애와 산증을 일으킬 수 있고, 신세관산증 증상은 쇼그렌병을 의심할 단서다. 신세관산증 환자에게 경구 NaHCO3 를 준다 <sup>[1 373장 p.2877]</sup> <sup>[1 373장 p.2878]</sup> <sup>[1 373장 p.2879]</sup>.</li>\n<li>약물(암포테리신 B·이포스파미드)도 원위형을 일으킨다 <sup>[1 58장 p.372]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "시험 쟁점 — 충돌·맥락·새 근거",
    "deep": false,
    "html": "<ul>\n<li><strong>Z1 새 근거 · 소변 음이온 차의 신뢰도</strong> — 시험 기준: 소변 음이온 차 양수 = 암모늄 배설 낮음 = 신세관 원인 <sup>[1 58장 p.372]</sup> / 다른 기준: 계산값과 실제 소변 암모늄의 상관이 약해 소변 암모늄을 직접 재자는 제안 <sup>[1 58장 p.372]</sup> / 왜 다른가: 소변에 다른 음이온(케톤 등)이 많으면 계산이 암모늄을 반영하지 못한다(원문 미대조) / 시험에서는: KMLE · USMLE 모두 소변 음이온 차 해석을 그대로 묻는다.</li>\n</ul>",
    "issue": true
   }
  ],
  "tables": [
   {
    "title": "정상 음이온 차 대사산증 — 어디서 산이 남나",
    "columns": [
     "원인",
     "소변 음이온 차·pH",
     "칼륨·동반 소견"
    ],
    "rows": [
     [
      "설사(위장관 중탄산 손실)",
      "음수(암모늄↑), pH 대개 &gt; 6 <sup>[1 58장 p.372]</sup>",
      "저칼륨, 설사 병력"
     ],
     [
      "원위(1형) 신세관산증",
      "양수(암모늄↓), 산혈증에도 pH &gt; 5.5 <sup>[1 58장 p.372]</sup>",
      "저칼륨, 저구연산뇨·고칼슘뇨 → 결석·신석회화·뼈 질환 <sup>[1 58장 p.372]</sup>"
     ],
     [
      "근위(2형) 신세관산증",
      "중탄산 낮을 때 pH &lt; 5.5, 알칼리 투여 시 &gt; 5.5 <sup>[1 58장 p.372]</sup>",
      "포도당뇨·아미노산뇨·인산뇨(Fanconi), 알칼리 치료 중 저칼륨 <sup>[1 58장 p.372]</sup>"
     ],
     [
      "4형(전반적 원위 네프론 장애)",
      "암모늄 배설 늘 감소 <sup>[1 58장 p.372]</sup>",
      "GFR 에 비해 큰 고칼륨, 당뇨병성 신증·폐쇄성 요로병증·간질 질환 <sup>[1 58장 p.372]</sup>"
     ]
    ],
    "note": ""
   }
  ],
  "pitfalls": [
   {
    "contrast": "근위(2형) vs 원위(1형) — 둘 다 저칼륨에 소변 pH 가 높을 수 있다?",
    "point": "근위형의 소변 pH 는 혈청 중탄산이 낮아진 상태에서는 5.5 아래로 내려가고, 알칼리를 투여할 때만 5.5 를 넘는다. 이미 산혈증(중탄산 낮음)인데 소변 pH 가 5.5 를 넘으면 원위형이다. 신석회화·결석도 원위형의 특징이다(저구연산뇨·고칼슘뇨).",
    "exception": "근위형은 흔히 포도당뇨·아미노산뇨·인산뇨(Fanconi)를 동반한다 — 정상 혈당의 포도당뇨가 보이면 근위형 쪽이다.",
    "cites": "<sup>[1 58장 p.372]</sup>"
   },
   {
    "contrast": "4형 vs 1형",
    "point": "4형은 칼륨·산 분비가 함께 떨어져 GFR 저하에 비해 고칼륨혈증이 크다. 칼륨이 낮으면 4형이 아니다.",
    "exception": "",
    "cites": "<sup>[1 58장 p.372]</sup>"
   },
   {
    "contrast": "설사 vs 신세관산증 — 소변 pH 가 6 을 넘으면 신장 탓?",
    "point": "설사에서도 산혈증·저칼륨이 암모늄 생성을 늘려 소변 pH 가 6 을 넘을 수 있다. 소변 음이온 차가 음수(암모늄 많음)면 위장관, 양수(암모늄 적음)면 신세관이다.",
    "exception": "소변 음이온 차는 실제 소변 암모늄과의 상관이 약하다는 연구가 있다 — 가능하면 소변 암모늄을 잰다.",
    "cites": "<sup>[1 58장 p.372]</sup>"
   }
  ],
  "diagramNotes": [
   "근위형은 흔히 포도당뇨·아미노산뇨·인산뇨(Fanconi)를 동반한다 — 소변 음이온 차만으로 원위형과 늘 갈리지는 않는다 <sup>[1 58장 p.372]</sup>.",
   "원위형의 신결석·신석회화는 저구연산뇨·고칼슘뇨 때문이다 <sup>[1 58장 p.372]</sup>.",
   "원인: 쇼그렌병(간질 신염) <sup>[1 373장 p.2877]</sup>, 약물(암포테리신 B·이포스파미드) <sup>[1 58장 p.372]</sup>.",
   "호흡 보상 확인: 예상 Paco2 = 1.5 × HCO3 + 8 ± 2(Winter 식) <sup>[1 58장 p.367]</sup>."
  ],
  "criteria": [
   {
    "id": "drta",
    "name": "원위(1형) 신세관산증의 특징",
    "kind": "진단 기준",
    "population": "정상 음이온 차 대사산증",
    "statement": "저칼륨혈증, 정상 음이온 차 대사산증, 낮은 소변 암모늄 배설(소변 음이온 차 양수), 그 산혈증에 맞지 않게 높은 소변 pH(> 5.5). 대부분 저구연산뇨·고칼슘뇨가 있어 신결석·신석회화·뼈 질환이 흔하다 [[harrison-22: 58장 p.372]]",
    "exceptions": "약물(암포테리신 B·이포스파미드)과 유전 원인이 있다 [[harrison-22: 58장 p.372]]. 쇼그렌병의 간질 신염이 신세관 기능 장애와 산증을 일으키고, 치료하지 않은 산증은 신석회화로 갈 수 있다 [[harrison-22: 373장 p.2877]]",
    "source": "harrison-22",
    "basis": "current",
    "exams": [
     "usmle",
     "kmle"
    ]
   },
   {
    "id": "uag",
    "name": "소변 음이온 차",
    "kind": "계산",
    "population": "정상 음이온 차 대사산증",
    "statement": "소변 음이온 차 = [Na+ + K+]u − [Cl−]u. 음수면 소변 암모늄이 적절히 늘어 신장 밖 원인, 양수면 암모늄이 낮아 신세관 원인을 시사한다 [[harrison-22: 58장 p.372]]",
    "exceptions": "계산값과 실제 소변 암모늄의 상관이 약하다는 연구가 있어 소변 암모늄 직접 측정을 권한다 [[harrison-22: 58장 p.372]]",
    "source": "harrison-22",
    "basis": "current",
    "exams": [
     "usmle",
     "kmle"
    ]
   },
   {
    "id": "drta-tx",
    "name": "원위 신세관산증의 치료",
    "kind": "치료 권고",
    "population": "원위(1형) 신세관산증",
    "statement": "먼저 저칼륨혈증을 교정하고, 그 뒤 구연산 나트륨이나 NaHCO3 로 혈청 중탄산을 24~26 meq/L 로 유지한다 — 결석 빈도 감소·골밀도 개선·성장 회복·신기능 보존 [[harrison-22: 58장 p.373]]",
    "exceptions": "근위형은 알칼리가 소변 중탄산·칼륨 배설을 늘려 칼륨 보충이 거의 늘 필요하다 [[harrison-22: 58장 p.373]]",
    "source": "harrison-22",
    "basis": "current",
    "exams": [
     "usmle",
     "kmle"
    ]
   }
  ],
  "sources": [
   {
    "id": "harrison-22",
    "org": "McGraw Hill",
    "title": "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 58: Acidosis and Alkalosis; Chapter 373: Sjögren's Disease",
    "kind": "textbook",
    "citation": "Harrison's Principles of Internal Medicine, 22e. 58장 p.367, 372–373; 373장 p.2877–2879",
    "checked": "드라이브 22판 장별 문서 H22_58·H22_373 본문 대조 — Winter 식 Paco2 = 1.5×HCO3 + 8 ± 2(58장 p.367) · 정상 음이온 차 산증은 Cl·HCO3 상호 변화, 설사에서 소변 pH 대개 > 6(암모늄↑), 소변 음이온 차 정의·해석·상관 한계, 근위형(Fanconi, 중탄산 낮을 때 pH < 5.5·알칼리 시 > 5.5, 알칼리 치료 시 저칼륨), 원위형 특징(저칼륨·정상 음이온 차·암모늄↓·pH > 5.5·저구연산뇨·고칼슘뇨·결석·신석회화·뼈 질환), 4형(고칼륨 불균형, 암모늄 감소), 표 58-5 약물 원인(암포테리신 B·이포스파미드)(58장 p.372) · 치료: 원위형 칼륨 먼저 교정 뒤 알칼리로 HCO3 24–26, 근위형 칼륨 보충, 4형 고칼륨이 암모니아 생성 억제(58장 p.373) · 쇼그렌병 간질 신염·신세관 기능 장애 ± 산증·치료 안 한 산증의 신석회화(373장 p.2877), 신세관산증 증상이 쇼그렌병을 의심할 단서(373장 p.2878), 신세관산증 환자에 경구 NaHCO3(373장 p.2879). 집합관 α-사이세포 H+-ATPase 라는 세포 수준 기전은 이 두 장에서 확인하지 않았다(표 58-5 의 유전자 설명은 대조에 쓰지 않음)",
    "doi": "",
    "pmid": "",
    "verified": "text",
    "year": "2025",
    "checkedAt": "2026-11-03",
    "url": ""
   }
  ],
  "checks": [
   {
    "q": "중탄산 15, 음이온 차 9, 소변 음이온 차 +29, 소변 pH 6.6, 칼륨 2.9. 어느 신세관산증인가?",
    "a": "원위(1형). 산혈증인데 소변을 산성화하지 못하고(pH > 5.5) 암모늄 배설이 낮으며(음이온 차 양수) 칼륨이 낮다."
   },
   {
    "q": "근위형도 소변 pH 가 높을 수 있는데 원위형과 무엇으로 가르나?",
    "a": "혈청 중탄산이 이미 낮을 때의 소변 pH. 근위형은 그때 5.5 아래로 산성화되고, 알칼리를 줄 때만 5.5 를 넘는다."
   }
  ],
  "variants": [
   {
    "id": "cn.physio.distal-rta.alpha-intercalated-h-secretion#v1",
    "context": "같은 정상 음이온 차 산증, 원인과 소변 소견을 바꾼 변형",
    "stem": "A 63-year-old man comes to the physician because of fatigue and low back pain for 4 months. He has not had vomiting or diarrhea and takes no medications. Examination shows tenderness over the lumbar spine. Serum studies show sodium 138 mEq/L, potassium 3.1 mEq/L, chloride 113 mEq/L, bicarbonate 16 mEq/L, glucose 94 mg/dL, phosphorus 1.9 mg/dL and creatinine 1.1 mg/dL. Arterial pH is 7.32. Urinalysis shows pH 5.1 and 2+ glucose, and urine amino acids are increased. Serum protein electrophoresis shows a monoclonal spike, and urine immunofixation shows free κ light chains. An x-ray of the abdomen shows no renal calcifications. Which of the following best explains his acid-base disturbance?",
    "options": [
     "Reduced aldosterone effect on the cortical collecting duct",
     "Loss of bicarbonate from the gastrointestinal tract",
     "Decreased bicarbonate reabsorption in the proximal tubule",
     "Impaired hydrogen ion secretion by α-intercalated cells of the collecting duct",
     "Accumulation of unmeasured organic acids in the plasma"
    ],
    "answer": 3,
    "explanation": "The anion gap is normal (138 − 113 − 16 = 9). With bicarbonate already low, he can acidify the urine to pH 5.1, so distal H+ secretion is intact. Glucosuria with a normal serum glucose, hypophosphatemia and aminoaciduria indicate generalized proximal tubular dysfunction (Fanconi syndrome) from light chains — proximal (type 2) RTA with reduced bicarbonate reabsorption. Potassium is low, so this is not type 4.",
    "of": "usmle-2026-0236",
    "changed": "결석·신수질 석회화·쇼그렌병·산혈증에도 소변 pH 6.6·포도당뇨 없음 → 다발골수종 경쇄·정상 혈당의 포도당뇨·저인산혈증·아미노산뇨·산혈증에서 소변 pH 5.1 ⇒ 정답이 원위 H+ 분비 장애에서 근위 중탄산 재흡수 감소로",
    "flip": true
   },
   {
    "id": "cn.physio.distal-rta.alpha-intercalated-h-secretion#v2",
    "context": "겉모습만 바꾼 변형",
    "stem": "A 29-year-old woman is being treated in the hospital for disseminated cryptococcal infection. On day 12 of amphotericin B therapy, she reports leg weakness. She has not had vomiting or diarrhea. Serum studies show sodium 140 mEq/L, potassium 2.8 mEq/L, chloride 116 mEq/L, bicarbonate 16 mEq/L, glucose 101 mg/dL, phosphorus 3.4 mg/dL and creatinine 1.0 mg/dL. Arterial pH is 7.32. Urine studies show pH 6.4, sodium 50 mEq/L, potassium 35 mEq/L, chloride 55 mEq/L, and no glucose. Which of the following best explains her acid-base disturbance?",
    "options": [
     "Reduced aldosterone effect on the cortical collecting duct",
     "Accumulation of unmeasured organic acids in the plasma",
     "Impaired hydrogen ion secretion by α-intercalated cells of the collecting duct",
     "Decreased bicarbonate reabsorption in the proximal tubule",
     "Loss of bicarbonate from the gastrointestinal tract"
    ],
    "answer": 3,
    "explanation": "The cause and patient differ, but the deciding clues are the same: normal anion gap (140 − 116 − 16 = 8), positive urine anion gap (50 + 35 − 55 = +30, low ammonium), urine pH above 5.5 despite acidemia, and hypokalemia. This is distal (type 1) RTA; amphotericin B is a recognized drug cause. No glucosuria and a normal phosphorus argue against proximal RTA, and the low potassium argues against type 4.",
    "of": "usmle-2026-0236",
    "changed": "41세 여자·쇼그렌병·결석 → 29세 여자·암포테리신 B 치료 중, 결석 대신 신석회화만, 수치를 바꿈 ⇒ 정상 음이온 차·소변 음이온 차 양수·산혈증에도 소변 pH > 5.5·저칼륨이라는 결정 단서는 같아 답은 그대로 원위 H+ 분비 장애",
    "flip": false
   },
   {
    "id": "cn.physio.distal-rta.alpha-intercalated-h-secretion#v3",
    "context": "같은 저칼륨 정상 음이온 차 산증, 원인이 설사인 경우",
    "stem": "38세 여자가 3주 전부터 하루 6~8번 묽은 설사를 하고 2주 전부터 팔다리에 힘이 없어서 왔다. 열은 없고 이뇨제나 완하제는 먹지 않는다. 혈압 104/66 mmHg, 맥박 96회/분, 호흡 20회/분, 체온 36.8 ℃. 혈청 나트륨 137 mmol/L, 칼륨 2.8 mmol/L, 염소 113 mmol/L, 중탄산염 14 mmol/L, 동맥혈 pH 7.28, 혈당 90 mg/dL, 인 3.2 mg/dL. 소변 pH 6.2, 소변 나트륨 · 칼륨 · 염소는 각각 28 · 20 · 70 mmol/L 이고 소변 포도당은 음성이다. 신장 초음파는 정상이다. 산-염기 장애의 원인으로 가장 가능성 높은 것은?",
    "options": [
     "설사에 의한 산증",
     "4형 신세뇨관 산증",
     "2형(근위) 신세뇨관 산증",
     "탄산탈수효소 억제제에 의한 산증",
     "1형(원위) 신세뇨관 산증"
    ],
    "answer": 1,
    "explanation": "음이온 차는 137 − 113 − 14 = 10 으로 정상이다. 원 문항은 소변 음이온 차가 양수(+20)라 콩팥의 암모늄 배설 장애(원위형)였지만, 여기서는 28 + 20 − 70 = −22 로 음수다 — 콩팥이 암모늄을 많이 내보내고 있으니 산 배설은 정상이고 중탄산이 장으로 빠진 것이다. 설사에서도 산혈증 · 저칼륨이 암모니아 생성을 늘려 소변 pH 가 6 을 넘을 수 있으므로 소변 pH 만으로 원위형이라 하지 않는다. 신석회화도 없다.",
    "of": "kmle-2026-1972",
    "changed": "소변 음이온 차 +20·설사 없음 → 3주째 하루 6~8번 묽은 설사, 소변 음이온 차 −22 — 암모늄 배설이 늘어난 장관 중탄산 소실이 되어 정답이 설사에 의한 산증으로 바뀐다(소변 pH 6.2 는 그대로 높다)",
    "flip": true
   },
   {
    "id": "cn.physio.distal-rta.alpha-intercalated-h-secretion#v4",
    "context": "반복 신결석으로 온 여자",
    "stem": "35세 여자가 2년 동안 세 번째 요로결석으로 왼쪽 옆구리가 아파서 왔다. 설사 · 구토는 없고 복용하는 약은 없다. 혈압 116/74 mmHg, 맥박 80회/분, 호흡 18회/분, 체온 36.7 ℃. 혈청 나트륨 140 mmol/L, 칼륨 3.0 mmol/L, 염소 115 mmol/L, 중탄산염 16 mmol/L, 동맥혈 pH 7.31, 혈당 88 mg/dL, 인 3.6 mg/dL. 소변 pH 6.6, 소변 나트륨 · 칼륨 · 염소는 각각 45 · 32 · 52 mmol/L, 소변 포도당 음성. 복부 CT 에서 양쪽 신장 수질에 석회화와 왼쪽 요관 결석이 보인다. 가장 가능성 높은 진단은?",
    "options": [
     "1형(원위) 신세뇨관 산증",
     "설사에 의한 산증",
     "2형(근위) 신세뇨관 산증",
     "4형 신세뇨관 산증",
     "탄산탈수효소 억제제에 의한 산증"
    ],
    "answer": 1,
    "explanation": "환자와 내원 이유가 달라도 단서는 같다 — 음이온 차 140 − 115 − 16 = 9(정상), 소변 음이온 차 45 + 32 − 52 = +25(암모늄 배설 낮음), 산혈증에도 소변 pH 6.6, 저칼륨, 신수질 석회화 · 반복 결석(저구연산뇨 · 고칼슘뇨, 알칼리 소변에서 인산칼슘 침착). 1형(원위) 신세뇨관 산증이다. 포도당뇨 · 저인산이 없어 근위형이 아니고 칼륨이 낮아 4형이 아니며 설사 · 약물이 없다.",
    "of": "kmle-2026-1972",
    "changed": "44세 여자·쇼그렌·근위부 근력 저하 → 35세 여자·반복 신결석·리튬 등 약물 없음·수치 바꿈 — 정상 음이온 차, 소변 음이온 차 양수, 산혈증에도 소변 pH > 5.5, 저칼륨, 신석회화라는 결정 단서가 그대로라 답은 1형(원위)",
    "flip": false
   }
  ],
  "figures": [],
  "diagramTitle": "정상 음이온 차 대사산증 — 어느 신세관인가",
  "geo": {
   "title": "정상 음이온 차 대사산증 — 어느 신세관인가",
   "w": 567.0,
   "h": 559.0,
   "nodes": [
    {
     "id": "start",
     "kind": "start",
     "kindLabel": "시작",
     "lines": [
      "정상 음이온 차 대사산증"
     ],
     "w": 196,
     "h": 47,
     "x": 242.0,
     "y": 16.0
    },
    {
     "id": "uag",
     "kind": "decision",
     "kindLabel": "판단",
     "lines": [
      "소변 음이온 차가 양수인가?"
     ],
     "w": 196,
     "h": 47,
     "x": 242.0,
     "y": 85.0
    },
    {
     "id": "calc",
     "kind": "info",
     "kindLabel": "추가 정보 필요",
     "lines": [
      "소변 Na·K·Cl 로 음이온 차",
      "계산"
     ],
     "w": 196,
     "h": 64,
     "x": 242.0,
     "y": 175.0
    },
    {
     "id": "gi",
     "kind": "end",
     "kindLabel": "결론",
     "lines": [
      "신장 밖 원인 — 설사 등",
      "위장관 손실"
     ],
     "w": 196,
     "h": 64,
     "x": 355.0,
     "y": 282.0
    },
    {
     "id": "k",
     "kind": "decision",
     "kindLabel": "판단",
     "lines": [
      "혈청 칼륨이 높은가?"
     ],
     "w": 196,
     "h": 47,
     "x": 129.0,
     "y": 282.0
    },
    {
     "id": "type4",
     "kind": "end",
     "kindLabel": "결론",
     "lines": [
      "4형 — 알도스테론 결핍·저항"
     ],
     "w": 196,
     "h": 47,
     "x": 16.0,
     "y": 372.0
    },
    {
     "id": "uph",
     "kind": "decision",
     "kindLabel": "판단",
     "lines": [
      "산혈증에서 소변 pH > 5.5",
      "인가?"
     ],
     "w": 196,
     "h": 64,
     "x": 242.0,
     "y": 372.0
    },
    {
     "id": "distal",
     "kind": "end",
     "kindLabel": "결론",
     "lines": [
      "원위(1형) — 집합관 H+ 분비",
      "장애"
     ],
     "w": 196,
     "h": 64,
     "x": 129.0,
     "y": 479.0
    },
    {
     "id": "prox",
     "kind": "end",
     "kindLabel": "결론",
     "lines": [
      "근위(2형) — 중탄산 재흡수",
      "장애"
     ],
     "w": 196,
     "h": 64,
     "x": 355.0,
     "y": 479.0
    }
   ],
   "edges": [
    {
     "from": "start",
     "to": "uag",
     "points": [
      [
       340.0,
       63.0
      ],
      [
       340.0,
       85.0
      ]
     ],
     "label": null
    },
    {
     "from": "uag",
     "to": "k",
     "points": [
      [
       291.0,
       132.0
      ],
      [
       291.0,
       161.0
      ],
      [
       226.0,
       161.0
      ],
      [
       226.0,
       268.0
      ],
      [
       194.3,
       268.0
      ],
      [
       194.3,
       282.0
      ]
     ],
     "label": {
      "lines": [
       "양수"
      ],
      "w": 30.0,
      "h": 17,
      "x": 276.0,
      "y": 136.0
     }
    },
    {
     "from": "uag",
     "to": "gi",
     "points": [
      [
       389.0,
       132.0
      ],
      [
       389.0,
       161.0
      ],
      [
       454.0,
       161.0
      ],
      [
       454.0,
       268.0
      ],
      [
       485.7,
       268.0
      ],
      [
       485.7,
       282.0
      ]
     ],
     "label": {
      "lines": [
       "음수"
      ],
      "w": 30.0,
      "h": 17,
      "x": 374.0,
      "y": 136.0
     }
    },
    {
     "from": "uag",
     "to": "calc",
     "points": [
      [
       340.0,
       132.0
      ],
      [
       340.0,
       175.0
      ]
     ],
     "label": {
      "lines": [
       "모름"
      ],
      "w": 30.0,
      "h": 17,
      "x": 325.0,
      "y": 136.0
     }
    },
    {
     "from": "calc",
     "to": "k",
     "points": [
      [
       307.3,
       239.0
      ],
      [
       307.3,
       268.0
      ],
      [
       259.7,
       268.0
      ],
      [
       259.7,
       282.0
      ]
     ],
     "label": {
      "lines": [
       "양수"
      ],
      "w": 30.0,
      "h": 17,
      "x": 292.3,
      "y": 243.0
     }
    },
    {
     "from": "calc",
     "to": "gi",
     "points": [
      [
       372.7,
       239.0
      ],
      [
       372.7,
       268.0
      ],
      [
       420.3,
       268.0
      ],
      [
       420.3,
       282.0
      ]
     ],
     "label": {
      "lines": [
       "음수"
      ],
      "w": 30.0,
      "h": 17,
      "x": 357.7,
      "y": 243.0
     }
    },
    {
     "from": "k",
     "to": "type4",
     "points": [
      [
       194.3,
       329.0
      ],
      [
       194.3,
       358.0
      ],
      [
       114.0,
       358.0
      ],
      [
       114.0,
       372.0
      ]
     ],
     "label": {
      "lines": [
       "높음"
      ],
      "w": 30.0,
      "h": 17,
      "x": 179.3,
      "y": 333.0
     }
    },
    {
     "from": "k",
     "to": "uph",
     "points": [
      [
       259.7,
       329.0
      ],
      [
       259.7,
       358.0
      ],
      [
       340.0,
       358.0
      ],
      [
       340.0,
       372.0
      ]
     ],
     "label": {
      "lines": [
       "낮음"
      ],
      "w": 30.0,
      "h": 17,
      "x": 244.7,
      "y": 333.0
     }
    },
    {
     "from": "uph",
     "to": "distal",
     "points": [
      [
       307.3,
       436.0
      ],
      [
       307.3,
       465.0
      ],
      [
       227.0,
       465.0
      ],
      [
       227.0,
       479.0
      ]
     ],
     "label": {
      "lines": [
       "예"
      ],
      "w": 19.0,
      "h": 17,
      "x": 297.8,
      "y": 440.0
     }
    },
    {
     "from": "uph",
     "to": "prox",
     "points": [
      [
       372.7,
       436.0
      ],
      [
       372.7,
       465.0
      ],
      [
       453.0,
       465.0
      ],
      [
       453.0,
       479.0
      ]
     ],
     "label": {
      "lines": [
       "아니오"
      ],
      "w": 41.0,
      "h": 17,
      "x": 352.2,
      "y": 440.0
     }
    }
   ]
  },
  "steps": [
   {
    "id": "start",
    "num": 1,
    "kind": "시작",
    "marker": "시작",
    "text": "정상 음이온 차 대사산증",
    "note": "",
    "branches": [
     {
      "label": "다음",
      "to": 2,
      "toText": "소변 음이온 차가 양수인가?"
     }
    ]
   },
   {
    "id": "uag",
    "num": 2,
    "kind": "판단",
    "marker": "판단",
    "text": "소변 음이온 차가 양수인가?",
    "note": "",
    "branches": [
     {
      "label": "양수",
      "to": 4,
      "toText": "혈청 칼륨이 높은가?"
     },
     {
      "label": "음수",
      "to": 5,
      "toText": "신장 밖 원인 — 설사 등 위장관 손실"
     },
     {
      "label": "모름",
      "to": 3,
      "toText": "소변 Na·K·Cl 로 음이온 차 계산"
     }
    ]
   },
   {
    "id": "calc",
    "num": 3,
    "kind": "추가 정보 필요",
    "marker": "추가 정보 필요",
    "text": "소변 Na·K·Cl 로 음이온 차 계산",
    "note": "",
    "branches": [
     {
      "label": "양수",
      "to": 4,
      "toText": "혈청 칼륨이 높은가?"
     },
     {
      "label": "음수",
      "to": 5,
      "toText": "신장 밖 원인 — 설사 등 위장관 손실"
     }
    ]
   },
   {
    "id": "k",
    "num": 4,
    "kind": "판단",
    "marker": "판단",
    "text": "혈청 칼륨이 높은가?",
    "note": "",
    "branches": [
     {
      "label": "높음",
      "to": 6,
      "toText": "4형 — 알도스테론 결핍·저항"
     },
     {
      "label": "낮음",
      "to": 7,
      "toText": "산혈증에서 소변 pH > 5.5 인가?"
     }
    ]
   },
   {
    "id": "gi",
    "num": 5,
    "kind": "결론",
    "marker": "결론",
    "text": "신장 밖 원인 — 설사 등 위장관 손실",
    "note": "",
    "branches": []
   },
   {
    "id": "type4",
    "num": 6,
    "kind": "결론",
    "marker": "결론",
    "text": "4형 — 알도스테론 결핍·저항",
    "note": "",
    "branches": []
   },
   {
    "id": "uph",
    "num": 7,
    "kind": "판단",
    "marker": "판단",
    "text": "산혈증에서 소변 pH > 5.5 인가?",
    "note": "",
    "branches": [
     {
      "label": "예",
      "to": 8,
      "toText": "원위(1형) — 집합관 H+ 분비 장애"
     },
     {
      "label": "아니오",
      "to": 9,
      "toText": "근위(2형) — 중탄산 재흡수 장애"
     }
    ]
   },
   {
    "id": "distal",
    "num": 8,
    "kind": "결론",
    "marker": "결론",
    "text": "원위(1형) — 집합관 H+ 분비 장애",
    "note": "",
    "branches": []
   },
   {
    "id": "prox",
    "num": 9,
    "kind": "결론",
    "marker": "결론",
    "text": "근위(2형) — 중탄산 재흡수 장애",
    "note": "",
    "branches": []
   }
  ],
  "questions": [
   "kmle-2026-1972",
   "usmle-2026-0236"
  ],
  "hasErrors": false
 },
 "cn.physio.glomerular-hemodynamics.ace-inhibitor-bilateral-ras": {
  "id": "cn.physio.glomerular-hemodynamics.ace-inhibitor-bilateral-ras",
  "title": "사구체 혈역학 — 신동맥협착에서 ACE억제제가 GFR 을 떨어뜨린다",
  "objective": "수입·수출세동맥 저항이 사구체 모세혈관압과 GFR 을 정하는 원리로, 관류압이 낮아진 콩팥(양측 신동맥협착·단일 콩팥 협착)이 안지오텐신II 의 수출세동맥 수축에 기대어 GFR 을 지탱함을 설명하고, ACE억제제·ARB 가 이 보상을 없애 급성신손상을 일으키는 기전을 NSAID(수입세동맥 확장 차단) 기전과 구별한다",
  "objectiveKind": "기전",
  "condition": "양측 신동맥협착에서 ACE억제제 유발 급성신손상",
  "topic": "Physiology",
  "seeAlso": [
   "Nephrology",
   "Cardiology"
  ],
  "version": 2,
  "updated": "2026-10-11",
  "reviewStatus": "unreviewed",
  "hash": "83d8364dd76e10e4",
  "summary": [
   "결론: 양측 신동맥협착에서 GFR 은 안지오텐신II 의 수출세동맥 수축에 기대고, ACE억제제·ARB 가 이를 없앤다.",
   "시험 단서: 양측 신동맥협착(bilateral renal artery stenosis)·단일 콩팥 + ACE억제제·ARB 시작 뒤 크레아티닌 급상승.",
   "왜: 들어오는 압력이 낮은데 뒷문(수출세동맥)까지 열리면 사구체 모세혈관압이 떨어진다 — 구조 손상이 아니다.",
   "NSAID 는 반대쪽 문 — 프로스타글란딘의 수입세동맥 확장을 막는다. ACE억제제는 수입세동맥을 수축시키지 않는다.",
   "한쪽 협착이면 반대쪽이 메워 크레아티닌 변화가 작다. ACE억제제·ARB 중 GFR 감소는 재개통 고려 요인이다."
  ],
  "slots": [
   {
    "kind": "conclusion",
    "label": "핵심 결론",
    "text": "양측 신동맥협착에서 GFR 은 안지오텐신II 의 수출세동맥 수축에 기대고, ACE억제제·ARB 가 이를 없앤다.",
    "raw": "결론:",
    "groups": [
     {
      "lead": "",
      "items": [
       "양측 신동맥협착에서 GFR 은 안지오텐신II 의 수출세동맥 수축에 기대고, ACE억제제·ARB 가 이를 없앤다."
      ]
     }
    ],
    "html": "양측 신동맥협착에서 GFR 은 안지오텐신II 의 수출세동맥 수축에 기대고, ACE억제제·ARB 가 이를 없앤다."
   },
   {
    "kind": "cue",
    "label": "발문 단서",
    "text": "양측 신동맥협착(bilateral renal artery stenosis)·단일 콩팥 + ACE억제제·ARB 시작 뒤 크레아티닌 급상승.",
    "raw": "시험 단서:",
    "groups": [
     {
      "lead": "",
      "items": [
       "양측 신동맥협착(bilateral renal artery stenosis)·단일 콩팥 + ACE억제제·ARB 시작 뒤 크레아티닌 급상승."
      ]
     }
    ],
    "html": "양측 신동맥협착(bilateral renal artery stenosis)·단일 콩팥 + ACE억제제·ARB 시작 뒤 크레아티닌 급상승."
   },
   {
    "kind": "why",
    "label": "왜 이 판단인가",
    "text": "들어오는 압력이 낮은데 뒷문(수출세동맥)까지 열리면 사구체 모세혈관압이 떨어진다 — 구조 손상이 아니다.",
    "raw": "왜:",
    "groups": [
     {
      "lead": "",
      "items": [
       "들어오는 압력이 낮은데 뒷문(수출세동맥)까지 열리면 사구체 모세혈관압이 떨어진다 — 구조 손상이 아니다."
      ]
     }
    ],
    "html": "들어오는 압력이 낮은데 뒷문(수출세동맥)까지 열리면 사구체 모세혈관압이 떨어진다 — 구조 손상이 아니다."
   },
   {
    "kind": "more",
    "label": "",
    "text": "NSAID 는 반대쪽 문 — 프로스타글란딘의 수입세동맥 확장을 막는다. ACE억제제는 수입세동맥을 수축시키지 않는다.",
    "raw": "",
    "groups": [
     {
      "lead": "",
      "items": [
       "NSAID 는 반대쪽 문 — 프로스타글란딘의 수입세동맥 확장을 막는다",
       "ACE억제제는 수입세동맥을 수축시키지 않는다."
      ]
     }
    ],
    "html": "NSAID 는 반대쪽 문 — 프로스타글란딘의 수입세동맥 확장을 막는다. ACE억제제는 수입세동맥을 수축시키지 않는다."
   },
   {
    "kind": "more",
    "label": "",
    "text": "한쪽 협착이면 반대쪽이 메워 크레아티닌 변화가 작다. ACE억제제·ARB 중 GFR 감소는 재개통 고려 요인이다.",
    "raw": "",
    "groups": [
     {
      "lead": "",
      "items": [
       "한쪽 협착이면 반대쪽이 메워 크레아티닌 변화가 작다",
       "ACE억제제·ARB 중 GFR 감소는 재개통 고려 요인이다."
      ]
     }
    ],
    "html": "한쪽 협착이면 반대쪽이 메워 크레아티닌 변화가 작다. ACE억제제·ARB 중 GFR 감소는 재개통 고려 요인이다."
   }
  ],
  "issues": {
   "none": true,
   "ref": "대조: 해리슨 278장 p.2088–2090",
   "items": []
  },
  "layer": "basic",
  "discipline": "physiology",
  "roots": [],
  "rootsNone": "",
  "rootSupports": [],
  "outline": "physio.renal",
  "order": 4,
  "series": [],
  "examPoints": {},
  "checklists": [],
  "sections": [
   {
    "title": "기전 — 협착 뒤 콩팥이 안지오텐신II 에 기대는 이유",
    "deep": false,
    "html": "<p><strong>사구체 여과율(glomerular filtration rate, GFR)</strong> 은 사구체 모세혈관압에서 보우만주머니압과 혈장 교질삼투압을 뺀 순여과압과 여과 계수로 정해진다. 급격히 변하는 것은 모세혈관압이고, 이 압력은 앞문(수입세동맥)과 뒷문(수출세동맥)의 저항이 정한다.</p>\n<ul>\n<li>정상 콩팥은 관류압이 넓은 범위에서 변해도 수입세동맥 근원성 반응과 세뇨관-사구체 되먹임으로 GFR 을 지킨다(자가조절).</li>\n<li>협착 뒤 관류압이 이 범위 아래로 떨어지면 레닌이 나와 안지오텐신II 가 만들어진다 <sup>[1 278장 p.2088]</sup>. 안지오텐신II 는 전신 혈관을 수축시켜 신관류압을 올리고, 수출세동맥을 수입세동맥보다 더 수축시켜 모세혈관압을 지탱한다 — 이때 GFR 은 안지오텐신II 에 <strong>의존</strong>한다.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "기전에서 소견으로 — 며칠 안의 크레아티닌 급상승",
    "deep": false,
    "html": "<ul>\n<li>ACE억제제는 안지오텐신II 생성을, ARB 는 수용체를 막아 수출세동맥이 풀린다. 들어오는 압력은 낮은데 뒷문까지 열리면 모세혈관압이 떨어지고 GFR 이 급감한다 — 투약 며칠~1주 안의 크레아티닌 급상승.</li>\n<li>혈역학적 변화라 소변검사는 대개 깨끗하고, 약을 끊으면 대개 되돌아간다.</li>\n<li>양측(또는 기능하는 단일 콩팥) 협착이어야 전체 GFR 이 크게 떨어진다. 한쪽 협착이면 반대쪽이 메워 크레아티닌 변화가 작다.</li>\n<li>같은 원리로 캡토프릴 신장스캔은 캡토프릴이 여과압을 떨어뜨려 좌우 관류 차이를 키운다 <sup>[1 278장 p.2089]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "가르는 소견 — 혈역학적 GFR 감소와 다른 손상",
    "deep": false,
    "html": "<ul>\n<li><strong>NSAID 유발</strong>: 수입세동맥 쪽 — 프로스타글란딘 매개 확장이 막혀 들어오는 혈류가 준다. 탈수·심부전·간경변에서 잘 생긴다.</li>\n<li><strong>급성 세뇨관 괴사·간질신염</strong>: 원주·백혈구·세뇨관 손상 소견이 있다.</li>\n<li><strong>신경색·혈전</strong>: 옆구리 통증·발열·백혈구 증가·LDH 극단적 상승 <sup>[1 278장 p.2090]</sup>.</li>\n<li><strong>콜레스테롤 색전</strong>: 혈관조영·혈관 수술 뒤 1~14일, 그물울혈반·발가락 괴저·일시적 호산구증가 <sup>[1 278장 p.2089–2090]</sup>.</li>\n<li>확인: 혈청 크레아티닌·칼륨을 ACE억제제·ARB 시작 전과 시작 뒤 짧은 간격으로 잰다. 신동맥협착은 도플러 초음파(최고 수축기 속도 &gt;200 cm/s 면 의미 있는 협착)·CT 혈관조영 등으로 본다 <sup>[1 278장 p.2089]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "선택 — 약을 끊고 재평가한다",
    "deep": false,
    "html": "<p>ACE억제제·ARB 로 GFR 이 떨어지면 약을 끊거나 줄이고 다른 강압제로 바꾸며, 크레아티닌 회복을 확인한다. 동맥경화성 신동맥협착의 기본 치료는 레닌-안지오텐신계 차단을 포함한 약물 치료·금연·스타틴·아스피린이지만, 이 약으로 GFR 이 떨어지는 것은 혈관 재개통을 고려하는 요인이다 <sup>[1 278장 p.2089–2090]</sup>.</p>",
    "issue": false
   },
   {
    "title": "권고와 예외",
    "deep": false,
    "html": "<ul>\n<li>혈압이 조절되고 신기능이 안정적이면 약물 치료와 추적이 재개통과 비슷한 성적을 보였다.</li>\n<li>신기능의 빠른·반복 감소, ACE억제제·ARB 중 GFR 감소, 설명되지 않는 반복 심부전은 재개통을 고려하는 요인이다 <sup>[1 278장 p.2089–2090 표 278-2]</sup>.</li>\n<li>관류가 떨어진 콩팥(심부전·탈수·간경변)에서는 두 기전이 겹쳐 이뇨제+ACE억제제+NSAID 조합이 특히 위험하다.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "시험 쟁점 — 충돌·맥락·새 근거",
    "deep": false,
    "html": "<ul>\n<li>해당 없음(대조: 해리슨 278장 p.2088–2090)</li>\n</ul>",
    "issue": true
   }
  ],
  "tables": [
   {
    "title": "세동맥 톤과 GFR",
    "columns": [
     "변화",
     "사구체 모세혈관압",
     "GFR",
     "예"
    ],
    "rows": [
     [
      "수입세동맥 확장",
      "↑",
      "↑",
      "프로스타글란딘"
     ],
     [
      "수입세동맥 수축",
      "↓",
      "↓",
      "NSAID(확장 차단)·칼시뉴린억제제"
     ],
     [
      "수출세동맥 수축",
      "↑",
      "↑(유지)",
      "안지오텐신II"
     ],
     [
      "수출세동맥 확장",
      "↓",
      "↓",
      "ACE억제제·ARB"
     ]
    ],
    "note": "표준 신장 생리. 임상 대조는 harrison-21: 278장 p.2088–2090"
   }
  ],
  "pitfalls": [
   {
    "contrast": "ACE억제제 AKI vs NSAID AKI — 어느 세동맥인가",
    "point": "ACE억제제·ARB 는 수출세동맥의 안지오텐신II 수축을 없애 여과압을 낮춘다. NSAID 는 프로스타글란딘이 유지하던 수입세동맥 확장을 막아 들어오는 혈류를 줄인다. 두 약 모두 「세동맥 톤」을 바꿔 GFR 을 떨어뜨리지만 작용하는 문이 다르고, ACE억제제는 수입세동맥을 직접 수축시키지 않는다.",
    "exception": "관류가 떨어진 콩팥(심부전·탈수·간경변)에서는 두 기전이 겹쳐 이뇨제+ACE억제제+NSAID 조합이 특히 위험하다.",
    "cites": ""
   },
   {
    "contrast": "크레아티닌 상승 = 약물의 직접 세뇨관 독성?",
    "point": "혈역학적 GFR 감소는 구조 손상이 아니라 여과압의 변화이므로 약을 끊으면 대개 되돌아간다. 세뇨관 괴사처럼 원주·세뇨관 표지로 시작하는 손상과 구별한다.",
    "exception": "",
    "cites": ""
   },
   {
    "contrast": "ACE억제제가 협착 부위에 혈전을 만든다?",
    "point": "급격한 크레아티닌 상승은 혈전·경색이 아니라 여과압 소실로 설명된다. 신경색은 옆구리 통증·발열·LDH 의 극단적 상승이 동반된다 <sup>[1 278장 p.2090]</sup>.",
    "exception": "",
    "cites": "<sup>[1 278장 p.2090]</sup>"
   }
  ],
  "diagramNotes": [],
  "criteria": [],
  "sources": [
   {
    "id": "harrison-21",
    "org": "McGraw Hill",
    "title": "Harrison's Principles of Internal Medicine, 21st ed. — Chapter 278: Renovascular Disease",
    "kind": "textbook",
    "citation": "Loscalzo J, Kasper DL, Longo DL, et al (eds). Harrison's Principles of Internal Medicine, 21e. 278장 p.2088–2090",
    "checked": "본문 대조(드라이브 문서) — p.2088 관류압 감소 → 레닌-안지오텐신계 활성·나트륨 배설 감소·교감신경 활성, 초기 안지오텐신 의존 고혈압; p.2089 표 278-1 캡토프릴 신장스캔(캡토프릴에 의한 여과압 저하가 관류 차이를 키움); p.2090 표 278-2 혈관재개통 고려 요인에 「ACE억제제·ARB 치료 중 GFR 감소」, 신경색의 옆구리 통증·발열·LDH 상승. 수입·수출세동맥 기전 자체는 이 장에 서술되지 않아 표준 생리로 남긴다",
    "doi": "",
    "pmid": "",
    "verified": "text",
    "year": "2022",
    "checkedAt": "2026-09-23",
    "url": ""
   }
  ],
  "checks": [
   {
    "q": "양측 신동맥협착 환자에서 GFR 이 안지오텐신II 에 의존하는 이유는?",
    "a": "관류압이 낮아 수출세동맥을 안지오텐신II 로 수축시켜야만 사구체 모세혈관압을 유지할 수 있기 때문이다."
   },
   {
    "q": "NSAID 로 인한 혈역학적 GFR 감소는 어느 세동맥의 변화인가?",
    "a": "프로스타글란딘 매개 수입세동맥 확장이 차단된 수입세동맥 쪽 변화다."
   }
  ],
  "variants": [
   {
    "id": "cn.physio.glomerular-hemodynamics.ace-inhibitor-bilateral-ras#v1",
    "context": "Clue changed so the answer changes — NSAID instead of ACE inhibitor",
    "stem": "A 76-year-old woman with chronic heart failure on stable doses of furosemide and metoprolol takes ibuprofen 800 mg three times daily for 10 days for knee osteoarthritis. Her serum creatinine rises from 1.1 to 2.6 mg/dL. Urinalysis shows no casts, protein, or blood. Renal ultrasound shows normal-sized kidneys without hydronephrosis, and Doppler shows no renal artery stenosis. Which of the following best explains the decline in her glomerular filtration rate?",
    "options": [
     "Acute thrombosis of the main renal artery",
     "Loss of angiotensin II-mediated efferent arteriolar constriction",
     "Obstruction of the renal tubules by drug crystals",
     "Loss of prostaglandin-mediated afferent arteriolar dilation, reducing glomerular capillary pressure",
     "Immune complex deposition in the glomerular basement membrane"
    ],
    "answer": 4,
    "explanation": "In a volume-contracted kidney (heart failure plus loop diuretic), prostaglandins dilate the afferent arteriole to preserve glomerular perfusion. NSAIDs block prostaglandin synthesis, the afferent arteriole narrows, glomerular capillary pressure falls, and GFR drops. No ACE inhibitor or ARB is involved and there is no renal artery stenosis, so the efferent (angiotensin II) mechanism of the original item does not apply. A bland urinalysis argues against glomerulonephritis and crystal nephropathy.",
    "of": "usmle-2026-0039",
    "changed": "Replaced lisinopril in bilateral renal artery stenosis with high-dose ibuprofen in a patient with volume-contracted heart failure (no ACE inhibitor started) → the GFR fall now comes from loss of prostaglandin-mediated afferent dilation, so the answer moves from 'loss of angiotensin II efferent constriction' to 'afferent arteriolar constriction'",
    "flip": true
   },
   {
    "id": "cn.physio.glomerular-hemodynamics.ace-inhibitor-bilateral-ras#v2",
    "context": "Surface changed, answer the same — enalapril after flash pulmonary edema",
    "stem": "A 69-year-old woman returns for follow-up 10 days after being started on enalapril. She was recently hospitalized for sudden pulmonary edema with a blood pressure of 188/104 mm Hg, and CT angiography during that admission showed 80% stenosis of both renal arteries. Her serum creatinine was 1.2 mg/dL before enalapril and is now 3.1 mg/dL; potassium is 4.8 mEq/L. Urinalysis is bland. Which of the following best explains the change in her renal function?",
    "options": [
     "Cholesterol emboli released from the stenotic segments",
     "Direct afferent arteriolar constriction by enalapril",
     "Enalapril-induced acute interstitial nephritis",
     "Enalapril-induced thrombosis of both renal arteries",
     "Removal of angiotensin II-mediated efferent arteriolar constriction that had maintained glomerular filtration pressure"
    ],
    "answer": 5,
    "explanation": "The key facts are unchanged: bilateral renal artery stenosis lowers renal perfusion pressure, so GFR depends on angiotensin II constricting the efferent arteriole. An ACE inhibitor removes that support, glomerular capillary pressure falls, and creatinine rises sharply within days [[harrison-21: 278장 p.2088–2090]]. ACE inhibitors do not constrict the afferent arteriole; a bland urinalysis and the timing argue against interstitial nephritis, and atheroemboli typically follow an angiographic procedure rather than drug initiation.",
    "of": "usmle-2026-0039",
    "changed": "Changed age/sex (69-year-old woman), drug name (enalapril instead of lisinopril), presentation (routine follow-up after a flash pulmonary edema admission), and order of facts; kept bilateral renal artery stenosis + new ACE inhibitor + sharp creatinine rise with normal potassium → answer is still loss of angiotensin II efferent constriction",
    "flip": false
   }
  ],
  "figures": [],
  "diagramTitle": "",
  "geo": null,
  "steps": [],
  "questions": [
   "usmle-2026-0039"
  ],
  "hasErrors": false
 },
 "cn.physio.hypoxemia.shunt-oxygen-unresponsive": {
  "id": "cn.physio.hypoxemia.shunt-oxygen-unresponsive",
  "title": "저산소혈증 기전 — 산소에 안 오르면 션트",
  "objective": "PaCO2 와 폐포-동맥 산소분압 차이(A-a 차이)로 저산소혈증의 다섯 기전을 나누고, 100 % 산소 흡입에 PaO2 가 거의 오르지 않는 것이 환기 없는 폐포를 지나는 혈액(션트)의 표지인 이유를 설명한다",
  "objectiveKind": "기전",
  "condition": "저산소혈증(hypoxemia)의 기전 감별 — 폐내 션트(intrapulmonary shunt), 무기폐",
  "topic": "Physiology",
  "seeAlso": [
   "Pulmonology",
   "Anesthesiology"
  ],
  "version": 1,
  "updated": "2026-11-24",
  "reviewStatus": "unreviewed",
  "hash": "5b671511683ce01d",
  "summary": [
   "결론: A-a 차이가 크고 100 % 산소에도 PaO2 가 거의 오르지 않으면 션트(shunt)다.",
   "시험 단서: 수술 뒤 얕은 호흡 · 한 엽의 균질 음영과 용적 감소(atelectasis), PaCO2 정상~낮음, 100 % O2 뒤 PaO2 < 100 mm Hg.",
   "왜: 환기가 전혀 없는 폐포를 지난 혈액은 흡입 산소를 만나지 못한 채 동맥혈에 섞인다.",
   "낮은 V/Q · 확산 장애 · 환기 저하는 환기가 남아 있어 100 % 산소 몇 분이면 PaO2 가 크게 오른다."
  ],
  "slots": [
   {
    "kind": "conclusion",
    "label": "핵심 결론",
    "text": "A-a 차이가 크고 100 % 산소에도 PaO2 가 거의 오르지 않으면 션트(shunt)다.",
    "raw": "결론:",
    "groups": [
     {
      "lead": "",
      "items": [
       "A-a 차이가 크고 100 % 산소에도 PaO2 가 거의 오르지 않으면 션트(shunt)다."
      ]
     }
    ],
    "html": "A-a 차이가 크고 100 % 산소에도 PaO2 가 거의 오르지 않으면 션트(shunt)다."
   },
   {
    "kind": "cue",
    "label": "발문 단서",
    "text": "수술 뒤 얕은 호흡 · 한 엽의 균질 음영과 용적 감소(atelectasis), PaCO2 정상~낮음, 100 % O2 뒤 PaO2 < 100 mm Hg.",
    "raw": "시험 단서:",
    "groups": [
     {
      "lead": "",
      "items": [
       "수술 뒤 얕은 호흡 · 한 엽의 균질 음영과 용적 감소(atelectasis)",
       "PaCO2 정상~낮음",
       "100 % O2 뒤 PaO2 &lt; 100 mm Hg."
      ]
     }
    ],
    "html": "수술 뒤 얕은 호흡 · 한 엽의 균질 음영과 용적 감소(atelectasis), PaCO2 정상~낮음, 100 % O2 뒤 PaO2 &lt; 100 mm Hg."
   },
   {
    "kind": "why",
    "label": "왜 이 판단인가",
    "text": "환기가 전혀 없는 폐포를 지난 혈액은 흡입 산소를 만나지 못한 채 동맥혈에 섞인다.",
    "raw": "왜:",
    "groups": [
     {
      "lead": "",
      "items": [
       "환기가 전혀 없는 폐포를 지난 혈액은 흡입 산소를 만나지 못한 채 동맥혈에 섞인다."
      ]
     }
    ],
    "html": "환기가 전혀 없는 폐포를 지난 혈액은 흡입 산소를 만나지 못한 채 동맥혈에 섞인다."
   },
   {
    "kind": "more",
    "label": "",
    "text": "낮은 V/Q · 확산 장애 · 환기 저하는 환기가 남아 있어 100 % 산소 몇 분이면 PaO2 가 크게 오른다.",
    "raw": "",
    "groups": [
     {
      "lead": "",
      "items": [
       "낮은 V/Q · 확산 장애 · 환기 저하는 환기가 남아 있어 100 % 산소 몇 분이면 PaO2 가 크게 오른다."
      ]
     }
    ],
    "html": "낮은 V/Q · 확산 장애 · 환기 저하는 환기가 남아 있어 100 % 산소 몇 분이면 PaO2 가 크게 오른다."
   }
  ],
  "issues": {
   "none": false,
   "ref": "",
   "items": [
    {
     "id": "Z1",
     "kind": "맥락",
     "title": "확산 장애의 산소 반응",
     "exam": "확산 장애는 환기가 되는 폐포라 100 % 산소로 교정된다(생리학 교과서 서술 — 전공 교과서 미대조)",
     "other": "해리슨 42장은 확산 장애를 중심 청색증의 원인 목록에만 올리고 산소 반응을 적지 않는다 <sup>[1 42장 p.278]</sup>",
     "why": "임상 교과서는 흔한 두 기전(V/Q · 환기 저하)과 션트만 산소 반응으로 대조한다",
     "onexam": "USMLE · KMLE 모두 「100 % 산소에 거의 안 오름」은 션트 하나만 가리킨다.",
     "body": ""
    }
   ]
  },
  "layer": "basic",
  "discipline": "physiology",
  "roots": [],
  "rootsNone": "",
  "rootSupports": [],
  "outline": "physio.respiratory",
  "order": 6,
  "series": [
   {
    "id": "cn.physio.hypoxemia.shunt-oxygen-unresponsive",
    "title": "저산소혈증 기전 — 산소에 안 오르면 션트",
    "kind": "기전"
   },
   {
    "id": "cn.pulm.hypoxemia.hypoventilation-normal-aa-gradient",
    "title": "저산소혈증 — 폐포-동맥 차가 정상이면 저환기다",
    "kind": "기전"
   }
  ],
  "examPoints": {},
  "checklists": [],
  "sections": [
   {
    "title": "정상 — 폐포 산소와 A-a 차이",
    "deep": false,
    "html": "<p>동맥혈 산소분압(PaO2)은 폐포 산소분압(PAO2)을 넘지 못한다. 폐포 기체식 PAO2 = FiO2 × (대기압 − 47) − PaCO2/0.8 로, 해수면 실내 공기에서 약 150 − PaCO2/0.8 이다. 정상 폐는 폐포와 동맥 사이 차이(A-a 차이)가 작다. 환기와 관류가 고르지 않은 곳이 생기면 저산소 폐혈관 수축이 환기가 나쁜 곳의 혈액을 잘 환기되는 곳으로 돌려 불균형을 줄인다 <sup>[1 42장 p.277]</sup>.</p>",
    "issue": false
   },
   {
    "title": "고장 — 다섯 기전이 PaO2 를 낮추는 방식",
    "deep": false,
    "html": "<ul>\n<li><strong>폐포에 산소가 덜 들어온다</strong> — 흡입 산소 분압 저하(고지대)와 전체 폐포 환기 저하. 폐 자체는 정상이라 A-a 차이가 정상이다. 환기 저하는 PaCO2 가 오르고, 고지대는 과환기로 PaCO2 가 내려간다 <sup>[1 42장 p.277]</sup>.</li>\n<li><strong>폐 안에서 교환이 어긋난다</strong> — A-a 차이가 커진다. 환기가 부족한 폐포의 관류(낮은 V/Q)가 가장 흔하고 <sup>[1 42장 p.277]</sup>, 두꺼워진 막을 건너는 확산 장애 <sup>[1 42장 p.278]</sup>, 환기가 전혀 없는 폐포의 관류(션트, V/Q = 0)가 있다 — 무기폐 · 폐동정맥 연결 <sup>[1 42장 p.277]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "소견으로 — 100 % 산소 반응이 가르는 이유",
    "deep": false,
    "html": "<ul>\n<li>낮은 V/Q 와 환기 저하는 100 % 산소 몇 분으로 대개 교정된다 <sup>[1 42장 p.277]</sup> — 환기가 조금이라도 있으면 질소가 씻겨 나가고 폐포 PO2 가 수백 mm Hg 로 오른다.</li>\n<li>션트는 FiO2 100 % 로 일부만 교정된다 <sup>[1 42장 p.277]</sup>. 환기 없는 폐포를 지난 혈액은 산소를 못 만나고, 정상 폐포를 지난 혈액은 이미 포화되어 산소를 더 실을 수 없다. 폐 밖의 우좌 션트(청색증 선천 심질환)도 같다 <sup>[1 42장 p.277]</sup>.</li>\n<li>션트 환자도 저산소증이 호흡을 자극하므로 PaCO2 는 정상이거나 낮다.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "임상 판단으로 — 이 기전이 가르는 선택",
    "deep": false,
    "html": "<ul>\n<li>수술 뒤 통증으로 깊게 숨쉬지 못하면 한 엽이 닫혀(무기폐) 션트가 생긴다 — 산소 농도를 올리기보다 기침 · 심호흡 · 흡인으로 폐포를 다시 연다.</li>\n<li>산소에 잘 오르는 저산소혈증(낮은 V/Q)은 산소 투여 자체가 치료가 된다.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "시험 쟁점 — 충돌·맥락·새 근거",
    "deep": false,
    "html": "<ul>\n<li><strong>Z1 맥락 · 확산 장애의 산소 반응</strong> — 시험 기준: 확산 장애는 환기가 되는 폐포라 100 % 산소로 교정된다(생리학 교과서 서술 — 전공 교과서 미대조) / 다른 기준: 해리슨 42장은 확산 장애를 중심 청색증의 원인 목록에만 올리고 산소 반응을 적지 않는다 <sup>[1 42장 p.278]</sup> / 왜 다른가: 임상 교과서는 흔한 두 기전(V/Q · 환기 저하)과 션트만 산소 반응으로 대조한다 / 시험에서는: USMLE · KMLE 모두 「100 % 산소에 거의 안 오름」은 션트 하나만 가리킨다.</li>\n</ul>",
    "issue": true
   }
  ],
  "tables": [
   {
    "title": "저산소혈증의 기전 — PaCO2 · A-a 차이 · 100 % 산소 반응",
    "columns": [
     "기전",
     "PaCO2",
     "A-a 차이",
     "100 % O2",
     "예"
    ],
    "rows": [
     [
      "흡입 산소 분압 저하",
      "낮음(과환기)",
      "정상",
      "교정",
      "고지대 <sup>[1 42장 p.277]</sup>"
     ],
     [
      "폐포 환기 저하",
      "높음",
      "정상",
      "교정",
      "아편유사제 과량 · 신경근 질환 <sup>[1 42장 p.277]</sup>"
     ],
     [
      "V/Q 불균형(낮은 V/Q)",
      "정상~낮음",
      "증가",
      "교정",
      "COPD · 천식 · 폐렴 일부 <sup>[1 42장 p.277]</sup>"
     ],
     [
      "확산 장애",
      "정상~낮음",
      "증가",
      "교정",
      "간질성 폐질환 <sup>[1 42장 p.278]</sup>"
     ],
     [
      "션트(V/Q = 0)",
      "정상~낮음",
      "증가",
      "거의 안 오름",
      "무기폐 · 폐동정맥루 · 청색증 선천 심질환 <sup>[1 42장 p.277]</sup>"
     ]
    ],
    "note": "흡입 산소 저하 · 환기 저하 · 낮은 V/Q · 션트의 산소 반응은 해리슨 42장이 적는다. 확산 장애의 산소 반응은 해리슨에 없는 생리학 교과서 서술이다(전공 교과서 미대조)."
   }
  ],
  "pitfalls": [
   {
    "contrast": "확산 장애 — 「막이 두꺼우면 산소가 못 건넌다」 vs 산소 농도를 올리면",
    "point": "확산 장애는 폐포에 환기가 되는 상태라, 100 % 산소로 폐포 PO2 를 크게 올리면 두꺼운 막을 건너는 압력 차이가 커져 PaO2 가 오른다. 이 환자는 산소에도 PaO2 가 78 mm Hg 에 그쳤고, 수술 뒤 하루 만에 막이 두꺼워질 병(간질성 폐질환)도 없으며 영상은 용적이 줄어든 엽 — 무기폐다. 확산 장애는 해리슨이 중심 청색증의 원인 목록에 올리는 기전이다 <sup>[1 42장 p.278]</sup>.",
    "exception": "운동처럼 모세혈관 통과 시간이 짧아지면 확산 장애의 저산소혈증이 드러난다 — 안정 시 PaO2 로는 잘 안 보인다.",
    "cites": "<sup>[1]</sup>"
   },
   {
    "contrast": "낮은 V/Q vs 션트 — 둘 다 A-a 차이가 크다",
    "point": "가장 흔한 저산소증은 환기가 부족한 폐포의 관류(V/Q 불균형)이고 100 % 산소 몇 분이면 교정된다. 무기폐처럼 환기가 아예 없는 폐포의 관류(폐내 우좌 션트)는 100 % 산소로 일부만 교정된다 <sup>[1 42장 p.277]</sup>.",
    "exception": "",
    "cites": "<sup>[1]</sup>"
   },
   {
    "contrast": "통증으로 얕게 숨쉰다 = 전체 폐포 환기 저하?",
    "point": "전체 환기 저하는 PaCO2 가 오르는 저산소혈증이다 <sup>[1 42장 p.277]</sup>. 이 환자는 PaCO2 34 mm Hg 로 오히려 과환기이고 A-a 차이가 크다 — 얕은 호흡은 전체 환기가 아니라 한 엽을 닫아(무기폐) 문제를 만들었다.",
    "exception": "",
    "cites": "<sup>[1]</sup>"
   }
  ],
  "diagramNotes": [],
  "criteria": [],
  "sources": [
   {
    "id": "harrison-22",
    "org": "McGraw Hill",
    "title": "Harrison's Principles of Internal Medicine, 22nd ed.",
    "kind": "textbook",
    "citation": "Loscalzo J, Fauci AS, Kasper DL, et al (eds). Harrison's Principles of Internal Medicine, 22e. 42장 Hypoxia and Cyanosis(Loscalzo J) p.276–279",
    "checked": "본문 대조(드라이브 문서 H22_042) — p.276–277 저산소 폐혈관 수축이 환기가 나쁜 곳의 혈액을 잘 환기되는 곳으로 돌린다(V/Q 불균형을 줄임); p.277 가장 흔한 호흡성 저산소증은 환기가 나쁜 폐포의 관류(V/Q 불균형), 환기 저하는 PaCO2 상승, 이 둘은 100 % O2 몇 분으로 대개 교정, 환기 없는 폐 부분의 관류(무기폐 · 폐동정맥 연결)인 폐내 우좌 션트는 FiO2 100 % 로 일부만 교정, 고지대 FiO2 저하는 과환기로 PaCO2 저하, 폐외 우좌 션트도 100 % O2 로 정상화 안 됨; p.278 표 42-1 중심 청색증 원인에 폐포 환기 저하 · V/Q 불균일 · 확산 장애 · 해부학적 션트",
    "doi": "",
    "pmid": "",
    "verified": "text",
    "year": "2025",
    "checkedAt": "2026-11-24",
    "url": ""
   }
  ],
  "checks": [
   {
    "q": "해수면에서 PaO2 56 · PaCO2 34 mm Hg 다. A-a 차이는 얼마이고 무엇을 뜻하나?",
    "a": "PAO2 ≈ 0.21 × (760 − 47) − 34/0.8 ≈ 150 − 43 ≈ 107 mm Hg 라 A-a 차이는 약 51 mm Hg 로 크다. 흡입 산소 저하나 전체 환기 저하가 아니라 폐 안의 가스 교환 장애(V/Q 불균형 · 확산 · 션트)다."
   },
   {
    "q": "션트에서 100 % 산소가 PaO2 를 거의 올리지 못하는 이유는?",
    "a": "환기가 없는 폐포를 지난 혈액은 흡입 산소를 만나지 못한다. 정상 폐포를 지난 혈액은 이미 거의 포화되어 산소를 더 실을 수 없으므로, 섞인 동맥혈의 PaO2 는 조금만 오른다."
   }
  ],
  "variants": [
   {
    "id": "cn.physio.hypoxemia.shunt-oxygen-unresponsive#v1",
    "context": "Postoperative hypoxemia that corrects with 100% oxygen",
    "stem": "A 63-year-old woman develops shortness of breath on the second day after an open cholecystectomy. Incisional pain has made her reluctant to cough, and she has a moist cough with thick sputum she cannot bring up. She has never smoked. The hospital is at sea level. Temperature is 37.4 °C (99.3 °F), pulse is 98/min, respirations are 24/min, and oxygen saturation is 89% on room air. Coarse crackles are heard over both lung bases; there is no dullness to percussion. Arterial blood gas on room air shows pH 7.46, PCO2 35 mm Hg, and PO2 58 mm Hg. After 20 minutes of 100% oxygen through a tight-fitting reservoir mask, PO2 is 540 mm Hg and PCO2 is 36 mm Hg. A chest x-ray shows patchy opacities at both bases without volume loss. Which of the following is the most likely primary mechanism of this patient's hypoxemia?",
    "options": [
     "Reduced overall alveolar ventilation that raises alveolar carbon dioxide",
     "Impaired diffusion of oxygen across a thickened alveolar-capillary membrane",
     "Reduced partial pressure of oxygen in the inspired air",
     "Lung units whose ventilation is reduced relative to their perfusion",
     "Blood flow through alveoli that are perfused but not ventilated"
    ],
    "answer": 4,
    "explanation": "The A-a gradient is wide (PAO2 about 106 vs PaO2 58) with a normal PCO2, so the problem is gas exchange within the lung, not hypoventilation (A) or low inspired oxygen (C). Unlike the original item, 100% oxygen raised PaO2 to 540 mm Hg: the poorly ventilated units still receive some ventilation, nitrogen is washed out, and their alveolar PO2 climbs. That response marks low V/Q units, here from secretions partly blocking small airways. A true shunt (E) would barely respond. Diffusion impairment (B) also corrects with oxygen but needs a thickened membrane that a 2-day postoperative patient does not have.",
    "of": "usmle-2026-0292",
    "changed": "100% O2 for 20 minutes raises PaO2 only to 78 → to 540 mm Hg, and the x-ray shows patchy basal opacities with retained secretions rather than a collapsed lobe — the lung units are still partly ventilated, so the answer moves from shunt to low V/Q units",
    "flip": true
   },
   {
    "id": "cn.physio.hypoxemia.shunt-oxygen-unresponsive#v2",
    "context": "Dense lobar consolidation with oxygen-refractory hypoxemia",
    "stem": "A 49-year-old woman comes to the emergency department because of 3 days of fever, productive cough with rust-colored sputum, and right-sided pleuritic chest pain. She has no history of lung disease. The hospital is at sea level. Temperature is 39.2 °C (102.6 °F), pulse is 112/min, respirations are 28/min, and oxygen saturation is 86% on room air. There is bronchial breathing with increased tactile fremitus over the right lower chest. A chest x-ray shows dense consolidation of the entire right lower lobe with air bronchograms. Arterial blood gas on room air shows pH 7.48, PCO2 32 mm Hg, and PO2 52 mm Hg; after 20 minutes of 100% oxygen through a tight-fitting reservoir mask, PO2 is 74 mm Hg. Which of the following best explains the response of her arterial PO2 to 100% oxygen?",
    "options": [
     "Reduced overall alveolar ventilation that raises alveolar carbon dioxide",
     "Impaired diffusion of oxygen across a thickened alveolar-capillary membrane",
     "Reduced partial pressure of oxygen in the inspired air",
     "Lung units whose ventilation is reduced relative to their perfusion",
     "Blood flow through alveoli that are perfused but not ventilated"
    ],
    "answer": 5,
    "explanation": "The setting changes from postoperative collapse to pneumonia, but the decisive finding is the same: a wide A-a gradient with low PCO2, and PaO2 that rises only from 52 to 74 mm Hg on 100% oxygen. Alveoli filled with exudate receive blood but no gas, so that blood never meets the inspired oxygen — an intrapulmonary shunt. Low V/Q units (D) and diffusion impairment (B) would correct, hypoventilation (A) would raise PCO2, and low inspired oxygen (C) is excluded at sea level.",
    "of": "usmle-2026-0292",
    "changed": "postoperative atelectasis in a 67-year-old man → lobar pneumococcal pneumonia with dense consolidation in a 49-year-old woman, presented with different labs order — alveoli filled with exudate are still perfused but not ventilated, and PaO2 barely rises on 100% oxygen, so the answer stays shunt",
    "flip": false
   }
  ],
  "figures": [],
  "diagramTitle": "",
  "geo": null,
  "steps": [],
  "questions": [
   "usmle-2026-0292"
  ],
  "hasErrors": false
 },
 "cn.physio.insulin-secretion.c-peptide-cosecretion": {
  "id": "cn.physio.insulin-secretion.c-peptide-cosecretion",
  "title": "인슐린 분비 — 프로인슐린이 잘려 C 펩티드와 함께 나온다",
  "objective": "베타세포가 프로인슐린을 잘라 인슐린과 C 펩티드를 함께 분비하는 과정과 포도당 · 설포닐우레아가 ATP 민감 칼륨 통로로 분비를 일으키는 경로로, 저혈당에서 인슐린 · C 펩티드 · 프로인슐린 조합이 내인성과 외인성 인슐린을 가르는 이유를 설명한다",
  "objectiveKind": "기전",
  "condition": "인슐린 생합성과 분비(insulin biosynthesis and secretion) — C 펩티드(C-peptide)",
  "topic": "Physiology",
  "seeAlso": [
   "Endocrinology",
   "Biochemistry"
  ],
  "version": 1,
  "updated": "2026-11-25",
  "reviewStatus": "unreviewed",
  "hash": "8fd45f60f4bde08a",
  "summary": [
   "결론: C 펩티드는 베타세포가 내보낸 인슐린에만 따라 나오므로 내인성 인슐린 분비의 표지다.",
   "시험 단서: 저혈당 + 인슐린↑ — C 펩티드↑면 베타세포(인슐린종 · 설포닐우레아), C 펩티드↓면 주사한 인슐린(exogenous insulin).",
   "왜: 프로인슐린이 잘린 두 조각이 한 과립에 담겨 함께 분비되고, 상품 인슐린에는 C 펩티드가 없다.",
   "설포닐우레아는 ATP 민감 칼륨 통로를 직접 닫아 포도당 없이도 베타세포가 분비하게 한다."
  ],
  "slots": [
   {
    "kind": "conclusion",
    "label": "핵심 결론",
    "text": "C 펩티드는 베타세포가 내보낸 인슐린에만 따라 나오므로 내인성 인슐린 분비의 표지다.",
    "raw": "결론:",
    "groups": [
     {
      "lead": "",
      "items": [
       "C 펩티드는 베타세포가 내보낸 인슐린에만 따라 나오므로 내인성 인슐린 분비의 표지다."
      ]
     }
    ],
    "html": "C 펩티드는 베타세포가 내보낸 인슐린에만 따라 나오므로 내인성 인슐린 분비의 표지다."
   },
   {
    "kind": "cue",
    "label": "발문 단서",
    "text": "저혈당 + 인슐린↑ — C 펩티드↑면 베타세포(인슐린종 · 설포닐우레아), C 펩티드↓면 주사한 인슐린(exogenous insulin).",
    "raw": "시험 단서:",
    "groups": [
     {
      "lead": "",
      "items": [
       "저혈당 + 인슐린↑ — C 펩티드↑면 베타세포(인슐린종 · 설포닐우레아)",
       "C 펩티드↓면 주사한 인슐린(exogenous insulin)."
      ]
     }
    ],
    "html": "저혈당 + 인슐린↑ — C 펩티드↑면 베타세포(인슐린종 · 설포닐우레아), C 펩티드↓면 주사한 인슐린(exogenous insulin)."
   },
   {
    "kind": "why",
    "label": "왜 이 판단인가",
    "text": "프로인슐린이 잘린 두 조각이 한 과립에 담겨 함께 분비되고, 상품 인슐린에는 C 펩티드가 없다.",
    "raw": "왜:",
    "groups": [
     {
      "lead": "",
      "items": [
       "프로인슐린이 잘린 두 조각이 한 과립에 담겨 함께 분비되고, 상품 인슐린에는 C 펩티드가 없다."
      ]
     }
    ],
    "html": "프로인슐린이 잘린 두 조각이 한 과립에 담겨 함께 분비되고, 상품 인슐린에는 C 펩티드가 없다."
   },
   {
    "kind": "more",
    "label": "",
    "text": "설포닐우레아는 ATP 민감 칼륨 통로를 직접 닫아 포도당 없이도 베타세포가 분비하게 한다.",
    "raw": "",
    "groups": [
     {
      "lead": "",
      "items": [
       "설포닐우레아는 ATP 민감 칼륨 통로를 직접 닫아 포도당 없이도 베타세포가 분비하게 한다."
      ]
     }
    ],
    "html": "설포닐우레아는 ATP 민감 칼륨 통로를 직접 닫아 포도당 없이도 베타세포가 분비하게 한다."
   }
  ],
  "issues": {
   "none": true,
   "ref": "대조: 해리슨 22판 415장 p.3198~3199, 418장 p.3231 · 3235~3236",
   "items": []
  },
  "layer": "basic",
  "discipline": "physiology",
  "roots": [],
  "rootsNone": "",
  "rootSupports": [
   "cn.endo.hypoglycemia.c-peptide-differential"
  ],
  "outline": "physio.endocrine",
  "order": 8,
  "series": [],
  "examPoints": {},
  "checklists": [],
  "sections": [
   {
    "title": "정상 — 프로인슐린 한 분자에서 둘이 나온다",
    "deep": false,
    "html": "<p>베타세포는 인슐린을 한 사슬의 프리프로인슐린으로 만들고, 신호 펩티드를 떼어 프로인슐린을 만든다. 프로인슐린 안쪽의 31 잔기 조각이 잘려 나가면 그 조각이 C 펩티드(연결 펩티드)이고, 남은 A · B 사슬이 이황화 결합으로 이어진 것이 인슐린이다. 둘은 같은 분비 과립에 담겨 함께 분비된다 <sup>[1 415장 p.3198]</sup>.</p>\n<ul>\n<li><strong>분비를 켜는 경로</strong> — 포도당이 베타세포로 들어가 글루코키나아제로 인산화되고(속도 결정 단계), 해당에서 생긴 ATP 가 ATP 민감 칼륨 통로를 닫는다. 막이 탈분극되면 전압 의존 칼슘 통로가 열려 인슐린이 분비된다 <sup>[1 415장 p.3199]</sup>.</li>\n<li><strong>꺼지는 방향</strong> — 혈당이 떨어지면 인슐린 분비가 먼저 줄어든다. 이것이 저혈당에 대한 첫 방어다 <sup>[1 418장 p.3231]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "고장 — 인슐린이 어디서 왔는가",
    "deep": false,
    "html": "<ul>\n<li><strong>베타세포가 멈추지 않는다</strong> — 인슐린종이나 분비촉진제에서는 저혈당에서도 분비가 계속되어 인슐린 · C 펩티드 · 프로인슐린이 함께 억제되지 않는다 <sup>[1 418장 p.3235]</sup>. 설포닐우레아 · 메글리티나이드는 ATP 민감 칼륨 통로의 한 단백에 붙어 포도당 신호 없이 통로를 닫는다 <sup>[1 415장 p.3199]</sup>.</li>\n<li><strong>밖에서 들어온 인슐린</strong> — 상품 인슐린에는 C 펩티드가 없다. 주사한 인슐린이 만든 저혈당은 베타세포 분비를 눌러 C 펩티드가 낮아진다 <sup>[1 418장 p.3236]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "소견으로 — 저혈당 때 세 가지를 함께 재는 이유",
    "deep": false,
    "html": "<ul>\n<li>수치는 정상 범위와 견주지 않고 그때의 혈당과 견준다 — 혈당 &lt; 55 mg/dL 에서 인슐린 ≥ 3 μU/mL · C 펩티드 ≥ 0.6 ng/mL · 프로인슐린 ≥ 5 pmol/L 이면 억제되지 않은 것이다 <sup>[1 418장 p.3235]</sup>.</li>\n<li>C 펩티드는 인슐린보다 천천히 제거되어 분비량을 더 안정적으로 보여 준다 <sup>[1 415장 p.3198]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "임상 판단으로 — 이 기전이 가르는 선택",
    "deep": false,
    "html": "<ul>\n<li>인슐린↑ · C 펩티드↓ → 외인성 인슐린 — 은밀한 또는 악의적 투여를 생각한다 <sup>[1 418장 p.3236]</sup>.</li>\n<li>인슐린↑ · C 펩티드↑ → 베타세포 분비 — 혈중 분비촉진제 선별이 음성이면 인슐린종을 찾는다 <sup>[1 418장 p.3235]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "시험 쟁점 — 충돌·맥락·새 근거",
    "deep": false,
    "html": "<ul>\n<li>해당 없음(대조: 해리슨 22판 415장 p.3198~3199, 418장 p.3231 · 3235~3236)</li>\n</ul>",
    "issue": true
   }
  ],
  "tables": [
   {
    "title": "저혈당 때 인슐린 · C 펩티드 · 프로인슐린",
    "columns": [
     "인슐린의 출처",
     "인슐린",
     "C 펩티드 · 프로인슐린"
    ],
    "rows": [
     [
      "정상 반응(인슐린 무관 저혈당)",
      "억제",
      "억제 <sup>[1 418장 p.3231]</sup>"
     ],
     [
      "베타세포 과분비 · 분비촉진제",
      "억제 안 됨",
      "억제 안 됨 <sup>[1 418장 p.3235]</sup>"
     ],
     [
      "외인성 인슐린 주사",
      "높음",
      "낮음 — 내인성 분비가 눌림 <sup>[1 418장 p.3236]</sup>"
     ]
    ],
    "note": ""
   }
  ],
  "pitfalls": [
   {
    "contrast": "C 펩티드가 정상 범위면 내인성 분비가 없다?",
    "point": "저혈당 때는 인슐린 분비가 거의 0 으로 떨어져야 정상이다. 인슐린 · C 펩티드 · 프로인슐린이 정상 범위여도 낮은 혈당에서 억제되지 않았다면 그것이 이상이다 <sup>[1 418장 p.3235]</sup>.",
    "exception": "",
    "cites": ""
   },
   {
    "contrast": "인슐린이 높고 C 펩티드도 높으면 인슐린종으로 확정?",
    "point": "설포닐우레아 · 메글리티나이드도 베타세포를 직접 자극해 같은 조합(인슐린↑ · C 펩티드↑)을 만든다 <sup>[1 415장 p.3199]</sup> <sup>[1 418장 p.3236]</sup>. 그래서 저혈당 때 혈중 분비촉진제 선별을 함께 잰다 <sup>[1 418장 p.3235]</sup>.",
    "exception": "",
    "cites": ""
   },
   {
    "contrast": "C 펩티드는 인슐린과 같은 속도로 사라진다?",
    "point": "C 펩티드는 인슐린보다 천천히 제거되어 분비량을 더 안정적으로 보여 준다 <sup>[1 415장 p.3198]</sup>.",
    "exception": "",
    "cites": ""
   }
  ],
  "diagramNotes": [],
  "criteria": [],
  "sources": [
   {
    "id": "harrison-22",
    "org": "McGraw Hill",
    "title": "Harrison's Principles of Internal Medicine, 22nd ed.",
    "kind": "textbook",
    "citation": "Loscalzo J, Fauci AS, Kasper DL, et al (eds). Harrison's Principles of Internal Medicine, 22e. 415장 Diabetes Mellitus: Diagnosis, Classification, and Pathophysiology p.3195–3204 · 418장 Hypoglycemia p.3230–3236",
    "checked": "본문 대조(드라이브 22판 장별 문서 H22_415 · H22_418) — 415장 p.3198 인슐린 생합성: 86 아미노산 프리프로인슐린 → 신호 펩티드 제거로 프로인슐린 → 안쪽 31 잔기 조각이 잘려 C 펩티드, A(21) · B(30) 사슬은 이황화 결합, 인슐린과 C 펩티드는 분비 과립에 함께 저장되어 함께 분비, C 펩티드는 인슐린보다 천천히 제거되어 분비 표지 · 저혈당에서 내인성/외인성 구별, 70 mg/dL 넘는 포도당이 인슐린 합성 자극; p.3199 포도당 → 글루코키나아제(속도 결정) → 해당 · ATP → ATP 민감 K⁺ 통로 억제(설포닐우레아 · 메글리티나이드 결합 부위 + Kir6.2) → 탈분극 → 전압 의존 칼슘 통로 → 분비, 인크레틴은 공복 혈당 이상일 때만. 418장 p.3231 혈당이 떨어지면 인슐린 분비 감소가 첫 방어; p.3235 저혈당 때 인슐린 · C 펩티드 · 프로인슐린은 정상보다 높을 필요 없이 부적절하게 높으면 된다, 결정적 소견 인슐린 ≥ 3 μU/mL · C 펩티드 ≥ 0.6 ng/mL · 프로인슐린 ≥ 5 pmol/L(혈당 < 55 mg/dL), 분비촉진제 선별; p.3236 분비촉진제는 C 펩티드 상승, 외인성 인슐린은 C 펩티드 저하(분비 억제)",
    "doi": "",
    "pmid": "",
    "verified": "text",
    "year": "2025",
    "checkedAt": "2026-11-25",
    "url": ""
   }
  ],
  "checks": [],
  "variants": [
   {
    "id": "cn.physio.insulin-secretion.c-peptide-cosecretion#v1",
    "context": "같은 기전, 다른 원인 — 분비촉진제가 만든 저혈당",
    "stem": "70세 남자가 아침에 식은땀을 흘리며 횡설수설해 가족이 데리고 왔다. 당뇨병은 없고, 함께 사는 아내가 당뇨병으로 먹는 약이 있다. 응급실에서 잰 혈당은 38 mg/dL 이고 포도당 주사 뒤 증상이 바로 좋아졌다. 저혈당 때 채혈한 혈장 인슐린은 18 μU/mL, C 펩티드는 3.1 ng/mL, 프로인슐린은 12 pmol/L 다. 이 환자의 C 펩티드가 높은 이유로 옳은 것은?",
    "options": [
     "베타세포의 ATP 민감 칼륨 통로가 닫혀 내인성 인슐린 분비가 일어났다",
     "주사한 인슐린 제제에 C 펩티드가 섞여 있었다",
     "콩팥에서 C 펩티드 제거가 빨라졌다",
     "인슐린 수용체 항체가 C 펩티드 분비를 자극했다",
     "간에서 인슐린이 분해되며 C 펩티드가 생겼다"
    ],
    "answer": 1,
    "explanation": "저혈당인데 인슐린 · C 펩티드 · 프로인슐린이 모두 억제되지 않았다 — 베타세포가 분비하고 있다. 아내의 약(설포닐우레아 같은 분비촉진제)은 ATP 민감 칼륨 통로를 닫아 막을 탈분극시키고 칼슘을 들여와 프로인슐린에서 잘린 인슐린과 C 펩티드를 함께 내보낸다. 주사한 인슐린에는 C 펩티드가 없어 오히려 C 펩티드가 낮아진다(B). C 펩티드는 간에서 인슐린이 분해되어 생기는 것이 아니라 분비 과립 안에서 프로인슐린이 잘릴 때 생긴다(E). 인슐린종과 가르려면 혈중 분비촉진제를 선별한다.",
    "of": "",
    "changed": "",
    "flip": false
   }
  ],
  "figures": [],
  "diagramTitle": "",
  "geo": null,
  "steps": [],
  "questions": [],
  "hasErrors": false
 },
 "cn.physio.right-ventricle.afterload-interdependence": {
  "id": "cn.physio.right-ventricle.afterload-interdependence",
  "title": "우심실 후부하 — 늘어난 우심실이 좌심실을 누른다",
  "objective": "폐동맥이 갑자기 막혀 우심실 후부하가 오를 때 우심실 확장 · 심실중격 이동 · 우관상동맥 관류 저하가 좌심실 충만과 체혈압을 떨어뜨리는 과정을 설명하고, BNP · 트로포닌 · 우심실/좌심실 비가 오르는 이유를 기전으로 잇는다",
  "objectiveKind": "기전",
  "condition": "급성 우심실 압력 과부하와 심실 상호의존(ventricular interdependence)",
  "topic": "Physiology",
  "seeAlso": [
   "Cardiology",
   "Pulmonology"
  ],
  "version": 1,
  "updated": "2026-12-02",
  "reviewStatus": "unreviewed",
  "hash": "8ba48c3c40b401dd",
  "summary": [
   "결론: 급성 폐동맥 폐쇄 → 우심실 벽 긴장↑ → 우심실 확장 → 중격이 좌심실을 눌러 충만↓ → 박출량 · 혈압↓.",
   "시험 단서: 폐색전증의 우심실/좌심실 지름 비 > 1, BNP · 트로포닌 상승, 심초음파 McConnell 징후 — RV pressure overload.",
   "왜: 좌심실 자체는 정상이다 — 같은 심막 안에서 늘어난 우심실과 밀린 중격이 좌심실의 이완기 충만을 막는다.",
   "벽 긴장이 우관상동맥을 눌러 산소 공급이 줄면 우심실 미세경색 → 트로포닌, 늘어난 심근에서 BNP 가 나온다."
  ],
  "slots": [
   {
    "kind": "conclusion",
    "label": "핵심 결론",
    "text": "급성 폐동맥 폐쇄 → 우심실 벽 긴장↑ → 우심실 확장 → 중격이 좌심실을 눌러 충만↓ → 박출량 · 혈압↓.",
    "raw": "결론:",
    "groups": [
     {
      "lead": "",
      "items": [
       "급성 폐동맥 폐쇄 → 우심실 벽 긴장↑ → 우심실 확장 → 중격이 좌심실을 눌러 충만↓ → 박출량 · 혈압↓."
      ]
     }
    ],
    "html": "급성 폐동맥 폐쇄 → 우심실 벽 긴장↑ → 우심실 확장 → 중격이 좌심실을 눌러 충만↓ → 박출량 · 혈압↓."
   },
   {
    "kind": "cue",
    "label": "발문 단서",
    "text": "폐색전증의 우심실/좌심실 지름 비 > 1, BNP · 트로포닌 상승, 심초음파 McConnell 징후 — RV pressure overload.",
    "raw": "시험 단서:",
    "groups": [
     {
      "lead": "",
      "items": [
       "폐색전증의 우심실/좌심실 지름 비 &gt; 1",
       "BNP · 트로포닌 상승",
       "심초음파 McConnell 징후 — RV pressure overload."
      ]
     }
    ],
    "html": "폐색전증의 우심실/좌심실 지름 비 &gt; 1, BNP · 트로포닌 상승, 심초음파 McConnell 징후 — RV pressure overload."
   },
   {
    "kind": "why",
    "label": "왜 이 판단인가",
    "text": "좌심실 자체는 정상이다 — 같은 심막 안에서 늘어난 우심실과 밀린 중격이 좌심실의 이완기 충만을 막는다.",
    "raw": "왜:",
    "groups": [
     {
      "lead": "",
      "items": [
       "좌심실 자체는 정상이다 — 같은 심막 안에서 늘어난 우심실과 밀린 중격이 좌심실의 이완기 충만을 막는다."
      ]
     }
    ],
    "html": "좌심실 자체는 정상이다 — 같은 심막 안에서 늘어난 우심실과 밀린 중격이 좌심실의 이완기 충만을 막는다."
   },
   {
    "kind": "more",
    "label": "",
    "text": "벽 긴장이 우관상동맥을 눌러 산소 공급이 줄면 우심실 미세경색 → 트로포닌, 늘어난 심근에서 BNP 가 나온다.",
    "raw": "",
    "groups": [
     {
      "lead": "",
      "items": [
       "벽 긴장이 우관상동맥을 눌러 산소 공급이 줄면 우심실 미세경색 → 트로포닌, 늘어난 심근에서 BNP 가 나온다."
      ]
     }
    ],
    "html": "벽 긴장이 우관상동맥을 눌러 산소 공급이 줄면 우심실 미세경색 → 트로포닌, 늘어난 심근에서 BNP 가 나온다."
   }
  ],
  "issues": {
   "none": true,
   "ref": "대조: 해리슨 290장 p.2158~2164",
   "items": []
  },
  "layer": "basic",
  "discipline": "physiology",
  "roots": [],
  "rootsNone": "",
  "rootSupports": [
   "cn.pulm.pulmonary-embolism.intermediate-high-risk-management"
  ],
  "outline": "physio.cardiac",
  "order": 2,
  "series": [],
  "examPoints": {},
  "checklists": [],
  "sections": [
   {
    "title": "정상 — 우심실은 폐순환에 맞춰 일한다",
    "deep": false,
    "html": "<ul>\n<li>우심실이 내보낸 피는 폐동맥을 지나 좌심방 · 좌심실로 돌아온다 — 좌심실이 내보낼 피는 우심실 박출에 달려 있다.</li>\n<li>두 심실은 심실중격과 심막을 함께 쓴다. 한쪽의 크기가 갑자기 바뀌면 다른 쪽의 충만이 따라 바뀐다(심실 상호의존).</li>\n</ul>",
    "issue": false
   },
   {
    "title": "고장 — 후부하가 갑자기 오르면 우심실이 늘어난다",
    "deep": false,
    "html": "<ul>\n<li>폐동맥이 막히고 세로토닌 같은 매개물이 혈관을 좁히면 폐동맥압과 폐혈관 저항이 오른다 <sup>[1 290장 p.2158]</sup>.</li>\n<li>우심실 벽 긴장이 오르면 우심실이 늘어나고 기능이 떨어진다. 중격이 원래 정상인 좌심실 쪽으로 불룩해져 좌심실의 이완기 확장 · 충만을 막는다 <sup>[1 290장 p.2158]</sup>.</li>\n<li>벽 긴장은 우관상동맥도 눌러 산소 공급을 줄인다 — 우심실 허혈 · 미세경색이 수축을 더 떨어뜨린다 <sup>[1 290장 p.2158]</sup>.</li>\n<li>좌심실이 덜 차면 박출량과 체혈압이 떨어지고, 체혈압이 떨어지면 우관상동맥 관류가 더 줄어 순환 붕괴로 간다 <sup>[1 290장 p.2158]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "소견으로 — 표지자 · 영상이 오르는 이유",
    "deep": false,
    "html": "<ul>\n<li>BNP 는 늘어난 심근에서, 트로포닌은 우심실 미세경색에서 나온다 — 둘 다 악화 위험의 표지다 <sup>[1 290장 p.2160]</sup>.</li>\n<li>우심실이 커진 CT(우심실/좌심실 비 &gt; 1)는 30일 사망 위험이 높다는 뜻이고, 심초음파의 McConnell 징후는 우심실 자유벽 운동 저하다 <sup>[1 290장 p.2161]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "임상 판단으로 — 이 고리가 가르는 선택",
    "deep": false,
    "html": "<ul>\n<li>혈압이 유지되는 동안은 고리가 끝(저혈압)까지 가지 않았다 — 항응고로 시작하고 감시한다. 저혈압이면 혈전용해로 폐쇄를 풀어 후부하를 낮춘다 <sup>[1 290장 p.2164]</sup>.</li>\n<li>폐색전증 쇼크에서 수액은 약 500 mL 로 그치고, 노르에피네프린으로 체혈압을 올리며 도부타민으로 우심실 수축을 돕는다 <sup>[1 290장 p.2163]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "시험 쟁점 — 충돌·맥락·새 근거",
    "deep": false,
    "html": "<ul>\n<li>해당 없음(대조: 해리슨 290장 p.2158~2164)</li>\n</ul>",
    "issue": true
   }
  ],
  "tables": [
   {
    "title": "급성 우심실 압력 과부하 — 소견과 기전",
    "columns": [
     "소견",
     "생기는 기전"
    ],
    "rows": [
     [
      "BNP · NT-proBNP 상승",
      "늘어난 심근에서 분비 <sup>[1 290장 p.2160]</sup>"
     ],
     [
      "트로포닌 상승",
      "우심실 미세경색 <sup>[1 290장 p.2160]</sup>"
     ],
     [
      "CT 우심실/좌심실 지름 비 &gt; 1",
      "우심실 확장 — 30일 사망 위험 증가 <sup>[1 290장 p.2161]</sup>"
     ],
     [
      "McConnell 징후",
      "우심실 자유벽 운동 저하, 첨부는 정상 · 과운동 <sup>[1 290장 p.2161]</sup>"
     ],
     [
      "V1–V4 T파 역전",
      "우심실 긴장 · 허혈 <sup>[1 290장 p.2160]</sup>"
     ]
    ],
    "note": ""
   }
  ],
  "pitfalls": [
   {
    "contrast": "우심실이 늘어났으니 수액을 더?",
    "point": "압력 과부하로 늘어난 우심실에 수액을 많이 주면 벽 긴장 · 허혈이 커지고 중격이 더 밀려 좌심실 충만이 오히려 준다. 폐색전증 쇼크의 수액은 500 mL 정도로 제한하고 노르에피네프린으로 체혈압(우관상동맥 관류압)을 올린다.",
    "exception": "우심실 경색처럼 후부하가 정상이고 수축력이 떨어진 우심실은 전부하에 기대므로 수액이 치료다 — 고장의 종류가 다르다.",
    "cites": "<sup>[1 290장 p.2163]</sup>"
   },
   {
    "contrast": "트로포닌 상승 = 관상동맥 폐쇄?",
    "point": "폐색전증의 트로포닌은 관상동맥 폐쇄가 아니라 우심실 벽 긴장이 우관상동맥을 누르고 산소 수요를 늘려 생기는 우심실 미세경색에서 온다.",
    "exception": "",
    "cites": "<sup>[1 290장 p.2158]</sup> <sup>[1 290장 p.2160]</sup>"
   }
  ],
  "diagramNotes": [],
  "criteria": [],
  "sources": [
   {
    "id": "harrison-22",
    "org": "McGraw Hill",
    "title": "Harrison's Principles of Internal Medicine, 22nd ed.",
    "kind": "textbook",
    "citation": "Harrison's Principles of Internal Medicine, 22e. 290장 Deep-Venous Thrombosis and Pulmonary Thromboembolism p.2154–2165",
    "checked": "본문 대조(드라이브 장별 문서 H22_290) — p.2158 병태생리(폐동맥 폐쇄 · 신경체액 매개물(세로토닌)로 폐동맥압 · 폐혈관 저항 상승, 우심실 벽 긴장 → 확장 · 기능장애와 BNP, 중격이 정상 좌심실을 눌러 이완기 충만 저하, 벽 긴장이 우관상동맥을 눌러 허혈 · 미세경색과 트로포닌, 좌심실 박출량 · 체혈압 저하와 순환 붕괴, 사강 증가), 대량 · 아대량 분류; p.2160 트로포닌 = 우심실 미세경색, BNP = 심근 신장, V1–V4 T파 역전; p.2161 CT 우심실/좌심실 비 > 1 과 30일 사망, McConnell 징후; p.2163 쇼크의 수액 500 mL, 과다 수액이 벽 긴장 · 허혈 · 중격 이동을 악화, 노르에피네프린 · 도부타민; p.2164 혈전용해의 세 가지 효과",
    "doi": "",
    "pmid": "",
    "verified": "text",
    "year": "2025",
    "checkedAt": "2026-12-02",
    "url": ""
   }
  ],
  "checks": [
   {
    "q": "폐색전증에서 좌심실 박출량이 떨어지는 직접 기전은?",
    "a": "늘어난 우심실 쪽에서 심실중격이 좌심실로 밀려 좌심실 이완기 충만이 준다.",
    "d": [
     "좌심실 수축력이 먼저 떨어진다",
     "좌관상동맥이 색전으로 막힌다",
     "좌심실 후부하가 갑자기 오른다"
    ]
   },
   {
    "q": "폐색전증에서 트로포닌이 오르는 이유는?",
    "a": "우심실 벽 긴장이 우관상동맥을 눌러 생긴 우심실 미세경색.",
    "d": [
     "좌전하행지 혈전 폐쇄",
     "심막염의 심외막 염증",
     "신기능 저하로 배설이 줄어서"
    ]
   },
   {
    "q": "폐색전증 쇼크에서 수액을 제한하는 이유는?",
    "a": "우심실 벽 긴장 · 허혈이 커지고 중격 이동이 심해져 좌심실 충만이 더 준다.",
    "d": [
     "폐부종이 먼저 생겨서",
     "혈전용해제와 섞이지 않아서",
     "우심실 전부하가 이미 낮아서"
    ]
   }
  ],
  "variants": [
   {
    "id": "cn.physio.right-ventricle.afterload-interdependence#v1",
    "context": "폐색전증 쇼크의 수액 반응을 기전으로 묻는 변형",
    "stem": "62세 여자가 수술 뒤 5일째 갑자기 숨이 차고 어지러워 CT 폐동맥조영에서 양쪽 주폐동맥의 큰 색전이 확인되었다. 혈압 84/56 mmHg, 맥박 124회/분, 목정맥이 늘어나 있다. 심초음파에서 우심실이 크게 늘어나고 심실중격이 좌심실 쪽으로 밀려 좌심실이 작고 D자 모양이다. 생리식염수 2 L 를 빠르게 주었더니 혈압이 76/50 mmHg 로 더 떨어졌다. 수액 뒤 혈압이 더 떨어진 기전으로 가장 적절한 것은?",
    "options": [
     "혈액이 희석되어 산소 운반이 줄었다",
     "미주신경 반사로 맥박이 느려졌다",
     "좌심실 후부하가 올라 박출량이 줄었다",
     "우심실 확장 · 중격 이동이 심해져 좌심실 충만이 줄었다",
     "폐부종으로 저산소증이 심해졌다"
    ],
    "answer": 4,
    "explanation": "압력 과부하로 늘어난 우심실에 용적을 더하면 벽 긴장과 우심실 허혈이 커지고, 같은 심막 안에서 중격이 좌심실 쪽으로 더 밀려 좌심실 이완기 충만이 줄어 박출량과 혈압이 떨어진다. 그래서 폐색전증 쇼크의 수액은 약 500 mL 로 제한하고 노르에피네프린으로 체혈압을 올린다.",
    "of": "",
    "changed": "기전 확인 문항 — 우심실 압력 과부하에서 좌심실 충만이 줄어드는 고리를 묻는다",
    "flip": false
   }
  ],
  "figures": [],
  "diagramTitle": "",
  "geo": null,
  "steps": [],
  "questions": [],
  "hasErrors": false
 },
 "cn.physio.sinoatrial-node.autonomic-rate-control": {
  "id": "cn.physio.sinoatrial-node.autonomic-rate-control",
  "title": "동결절 자동능 — 미주신경이 평소 속도를 늦춘다",
  "objective": "동결절 세포의 4기 자발 탈분극과 자율신경 조절을 설명해, 쉴 때 부교감 우세 · 내재 심박수 · 호흡에 따른 심박 변동과 단련된 사람의 서맥이 정상인 이유를 가른다",
  "objectiveKind": "기전",
  "condition": "동결절 자동능과 자율신경 조절(sinoatrial node automaticity, autonomic control)",
  "topic": "Physiology",
  "seeAlso": [
   "Cardiology"
  ],
  "version": 1,
  "updated": "2026-12-05",
  "reviewStatus": "unreviewed",
  "hash": "e3fffba02091bd34",
  "summary": [
   "결론: 동결절은 4기 자발 탈분극으로 스스로 뛰고, 쉴 때는 부교감(미주신경)이 그 속도를 늦춰 60~100회/분이 된다.",
   "시험 단서: 아트로핀 · 심장 이식 뒤 100~110회/분, 들숨에 빨라지는 맥, 단련된 운동선수의 40회/분 미만 서맥(intrinsic heart rate, vagal tone).",
   "왜: 미주신경 긴장이 빠지거나 교감이 늘면 4기 기울기가 가팔라져 문턱에 빨리 닿는다 — 박동원은 그대로라 P파 모양은 같다.",
   "증상 없는 미주신경성 서맥 · 휴지는 병이 아니다 — 증상과 느린 맥이 함께 올 때만 동결절 기능부전을 따진다."
  ],
  "slots": [
   {
    "kind": "conclusion",
    "label": "핵심 결론",
    "text": "동결절은 4기 자발 탈분극으로 스스로 뛰고, 쉴 때는 부교감(미주신경)이 그 속도를 늦춰 60~100회/분이 된다.",
    "raw": "결론:",
    "groups": [
     {
      "lead": "",
      "items": [
       "동결절은 4기 자발 탈분극으로 스스로 뛰고, 쉴 때는 부교감(미주신경)이 그 속도를 늦춰 60~100회/분이 된다."
      ]
     }
    ],
    "html": "동결절은 4기 자발 탈분극으로 스스로 뛰고, 쉴 때는 부교감(미주신경)이 그 속도를 늦춰 60~100회/분이 된다."
   },
   {
    "kind": "cue",
    "label": "발문 단서",
    "text": "아트로핀 · 심장 이식 뒤 100~110회/분, 들숨에 빨라지는 맥, 단련된 운동선수의 40회/분 미만 서맥(intrinsic heart rate, vagal tone).",
    "raw": "시험 단서:",
    "groups": [
     {
      "lead": "",
      "items": [
       "아트로핀 · 심장 이식 뒤 100~110회/분",
       "들숨에 빨라지는 맥",
       "단련된 운동선수의 40회/분 미만 서맥(intrinsic heart rate, vagal tone)."
      ]
     }
    ],
    "html": "아트로핀 · 심장 이식 뒤 100~110회/분, 들숨에 빨라지는 맥, 단련된 운동선수의 40회/분 미만 서맥(intrinsic heart rate, vagal tone)."
   },
   {
    "kind": "why",
    "label": "왜 이 판단인가",
    "text": "미주신경 긴장이 빠지거나 교감이 늘면 4기 기울기가 가팔라져 문턱에 빨리 닿는다 — 박동원은 그대로라 P파 모양은 같다.",
    "raw": "왜:",
    "groups": [
     {
      "lead": "",
      "items": [
       "미주신경 긴장이 빠지거나 교감이 늘면 4기 기울기가 가팔라져 문턱에 빨리 닿는다 — 박동원은 그대로라 P파 모양은 같다."
      ]
     }
    ],
    "html": "미주신경 긴장이 빠지거나 교감이 늘면 4기 기울기가 가팔라져 문턱에 빨리 닿는다 — 박동원은 그대로라 P파 모양은 같다."
   },
   {
    "kind": "more",
    "label": "",
    "text": "증상 없는 미주신경성 서맥 · 휴지는 병이 아니다 — 증상과 느린 맥이 함께 올 때만 동결절 기능부전을 따진다.",
    "raw": "",
    "groups": [
     {
      "lead": "",
      "items": [
       "증상 없는 미주신경성 서맥 · 휴지는 병이 아니다 — 증상과 느린 맥이 함께 올 때만 동결절 기능부전을 따진다."
      ]
     }
    ],
    "html": "증상 없는 미주신경성 서맥 · 휴지는 병이 아니다 — 증상과 느린 맥이 함께 올 때만 동결절 기능부전을 따진다."
   }
  ],
  "issues": {
   "none": true,
   "ref": "대조: 해리슨 22판 251장 p.1917~1922",
   "items": []
  },
  "layer": "basic",
  "discipline": "physiology",
  "roots": [],
  "rootsNone": "",
  "rootSupports": [
   "cn.cardio.sinus-arrhythmia.ecg-recognition"
  ],
  "outline": "physio.cardiac",
  "order": 2,
  "series": [],
  "examPoints": {},
  "checklists": [],
  "sections": [
   {
    "title": "정상 — 스스로 뛰는 동결절",
    "deep": false,
    "html": "<p>동결절 세포는 진짜 휴지 전위가 없고, 활동 전위가 끝나면 4기 자발 탈분극으로 다시 문턱에 닿는다 — funny 전류(If)와 T · L형 칼슘 전류가 4기를 만들고, 0기 상승은 빠른 나트륨이 아니라 느린 칼슘 전류다 <sup>[1 251장 p.1917]</sup> <sup>[1 251장 p.1918]</sup>. 동결절의 4기가 가장 빨라 정상 심장의 박동원이 된다 <sup>[1 251장 p.1917]</sup>.</p>",
    "issue": false
   },
   {
    "title": "고장 — 자율신경이 기울기를 바꾼다",
    "deep": false,
    "html": "<ul>\n<li>쉴 때는 부교감이 우세하고, 부교감이 빠지거나 교감이 늘면 탈분극 속도가 빨라진다 <sup>[1 251장 p.1917]</sup>.</li>\n<li>자율신경을 모두 막은 내재 심박수는 100~110회/분이고 나이 10년마다 5~6회/분 줄어든다 <sup>[1 251장 p.1918]</sup>.</li>\n<li>박동을 시작하는 자리는 심박수에 따라 동결절 안에서 위 · 아래로 옮겨 간다 <sup>[1 251장 p.1918]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "소견으로 — 호흡성 변동과 운동선수 서맥",
    "deep": false,
    "html": "<ul>\n<li>들숨 때 미주신경 긴장이 반사적으로 억제되어 심박이 빨라지고 날숨에 느려진다 — 호흡성 동부정맥 <sup>[1 254장 p.1935]</sup>. 박동원이 그대로라 P파 · PR 은 같다.</li>\n<li>미주 긴장이 높은 단련된 운동선수는 쉴 때 40회/분 미만일 수 있고, 수면 중 서맥 · 휴지도 흔하다 <sup>[1 251장 p.1922]</sup>.</li>\n<li>심장 이식 뒤에는 신경이 끊겨 쉴 때 90~110회/분이 정상이다 <sup>[1 251장 p.1920]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "임상 판단으로 — 증상이 병을 가른다",
    "deep": false,
    "html": "<ul>\n<li>미주신경성 서맥 · 휴지 · 호흡성 변동은 증상이 없으면 검사 · 심박조율 대상이 아니다 <sup>[1 251장 p.1922]</sup>.</li>\n<li>증상과 느린 맥 · 휴지가 함께 오면 동결절 기능부전을 의심해 활동 심전도로 관련을 확인한다 — 판단은 임상 정리본 「동부정맥 — 같은 P파, 서서히 변하는 PP」 에 둔다 <sup>[1 251장 p.1918]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "시험 쟁점 — 충돌·맥락·새 근거",
    "deep": false,
    "html": "<ul>\n<li>해당 없음(대조: 해리슨 22판 251장 p.1917~1922)</li>\n</ul>",
    "issue": true
   }
  ],
  "tables": [
   {
    "title": "심박수를 정하는 것 — 어디서 얼마나",
    "columns": [
     "상태",
     "심박수",
     "까닭"
    ],
    "rows": [
     [
      "쉴 때(85세 미만)",
      "60~100회/분 <sup>[1 251장 p.1917]</sup>",
      "부교감 우세 <sup>[1 251장 p.1918]</sup>"
     ],
     [
      "자율신경 차단(아트로핀 등)",
      "100~110회/분 <sup>[1 251장 p.1918]</sup>",
      "내재 심박수 — 미주 억제가 없다"
     ],
     [
      "심장 이식 뒤",
      "90~110회/분 <sup>[1 251장 p.1920]</sup>",
      "신경 절단(탈신경)"
     ],
     [
      "방실결절 자동능",
      "20~60회/분 <sup>[1 252장 p.1924]</sup>",
      "동결절이 멈출 때의 예비 박동원"
     ]
    ],
    "note": ""
   }
  ],
  "pitfalls": [
   {
    "contrast": "느린 맥 = 동결절 병?",
    "point": "단련된 운동선수는 쉴 때 40회/분 미만일 수 있고, 증상 없는 동서맥 · 높은 미주 긴장에 따른 휴지는 나쁜 결과와 관련이 없어 심박조율기 대상이 아니다 <sup>[1 251장 p.1922]</sup>.",
    "exception": "",
    "cites": ""
   },
   {
    "contrast": "동결절이 스스로 내는 속도 = 쉴 때 심박수?",
    "point": "자율신경을 모두 막은 내재 심박수는 100~110회/분이다 — 쉴 때 60~100회/분인 것은 부교감이 평소 늦추고 있기 때문이다 <sup>[1 251장 p.1918]</sup>.",
    "exception": "",
    "cites": ""
   },
   {
    "contrast": "P파 모양이 조금 달라지면 다른 박동원?",
    "point": "동결절 안에서 박동을 시작하는 자리는 빠를 때 위로, 느릴 때 아래로 옮겨 가 심박수에 따라 P파가 약간 달라 보일 수 있다 <sup>[1 251장 p.1918]</sup>.",
    "exception": "",
    "cites": ""
   }
  ],
  "diagramNotes": [],
  "criteria": [],
  "sources": [
   {
    "id": "harrison-22",
    "org": "McGraw Hill",
    "title": "Harrison's Principles of Internal Medicine, 22nd ed. — Chapter 251: The Bradyarrhythmias: Disorders of the Sinoatrial Node · Chapter 252 · Chapter 254",
    "kind": "textbook",
    "citation": "Harrison's Principles of Internal Medicine, 22e. 251장 p.1917–1918, 1920, 1922 · 252장 p.1924 · 254장 p.1935",
    "checked": "드라이브 22판 장별 문서 H22_251 본문 대조 — 쉴 때 60~100회/분, 평소 부교감 우세, 부교감 제거·교감 증가로 탈분극 속도 증가, 탈신경 심장 약 100회/분, 동결절은 휴지 전위 덜 음성 · 느린 4기 탈분극 · 0기는 칼슘 전류(p.1917) · 4기는 funny 전류(If)와 T·L형 칼슘 전류, 85세 미만에서 쉴 때 심박수는 부교감 영향이 크고 아트로핀 뒤 내재 심박수 100~110회/분, 심박수에 따라 시작 자리가 위·아래로 옮겨 P파가 약간 달라짐, 나이 들며 부교감 감소(p.1918) · 심장 이식 뒤 정상 안정 심박수 90~110회/분(p.1920) · 단련된 운동선수 40회/분 미만 가능, 증상 없는 동서맥·높은 미주 긴장 휴지는 심박조율 대상 아님(p.1922) · 방실결절 자동능 20~60회/분(H22_251 문서 끝 252장 첫 쪽 p.1924). 254장 p.1935(들숨 때 미주 긴장 반사적 억제 — 호흡성 동부정맥)는 cn.cardio.sinus-arrhythmia.ecg-recognition 의 22판 대조(2026-11-11)에서 옮김. 생리학 전공 교과서는 아직 읽기 도구가 없어(textbook_check: pending) 해리슨으로 대조",
    "doi": "",
    "pmid": "",
    "verified": "text",
    "year": "2025",
    "checkedAt": "2026-12-05",
    "url": ""
   }
  ],
  "checks": [
   {
    "q": "자율신경을 모두 막았을 때의 내재 심박수는?",
    "a": "약 100~110회/분.",
    "d": [
     "약 60~70회/분",
     "약 40~50회/분",
     "약 140~150회/분"
    ]
   },
   {
    "q": "쉴 때 동결절 속도를 주로 정하는 것은?",
    "a": "부교감(미주신경) 긴장.",
    "d": [
     "교감신경 긴장",
     "순환 카테콜아민",
     "방실결절의 자동능"
    ]
   },
   {
    "q": "동결절 세포의 0기 상승을 맡는 전류는?",
    "a": "느린 칼슘 전류.",
    "d": [
     "빠른 나트륨 전류",
     "바깥 칼륨 전류",
     "염소 전류"
    ]
   }
  ],
  "variants": [
   {
    "id": "cn.physio.sinoatrial-node.autonomic-rate-control#v1",
    "context": "건강한 젊은이에게 아트로핀을 준 뒤의 심박수",
    "stem": "A 22-year-old man volunteers for a physiology study. He is healthy and runs 30 km per week. His resting pulse is 52/min and regular, and his ECG shows sinus rhythm with identical P waves and a constant PR interval. After intravenous propranolol and then atropine are given to block both autonomic inputs to the heart, his heart rate rises to 104/min while the P waves keep the same shape. Which of the following best explains his resting heart rate before the drugs?",
    "options": [
     "Intrinsic sinoatrial node disease with fibrosis",
     "Predominant parasympathetic slowing of sinoatrial node phase 4 depolarization",
     "Shift of the pacemaker to the atrioventricular node",
     "Reduced fast sodium current during sinoatrial node phase 0",
     "Increased sympathetic tone with downregulated beta receptors"
    ],
    "answer": 2,
    "explanation": "With both autonomic inputs blocked, the sinoatrial node fires at its intrinsic rate of about 100–110/min. A resting rate far below that reflects tonic vagal slowing of phase 4 depolarization, which is pronounced in young, well-conditioned people. Sinoatrial node upstroke depends on slow calcium current, not fast sodium channels, and the unchanged P waves exclude a junctional pacemaker.",
    "of": "",
    "changed": "핵심 변형 — 자율신경 차단 뒤의 심박수로 쉴 때 부교감 우세를 묻는다",
    "flip": false
   }
  ],
  "figures": [],
  "diagramTitle": "",
  "geo": null,
  "steps": [],
  "questions": [],
  "hasErrors": false
 },
 "cn.physio.thermoregulation.fever-vs-hyperthermia": {
  "id": "cn.physio.thermoregulation.fever-vs-hyperthermia",
  "title": "체온 조절 — 발열은 설정점, 고체온은 열 균형",
  "objective": "시상하부 설정점이 오르는 발열(사이토카인 → PGE2)과 설정점은 그대로인데 열 생산 · 흡수가 손실을 넘는 고체온을 구별하고, 해열제가 발열에만 듣는 이유를 설명한다",
  "objectiveKind": "기전",
  "condition": "발열(fever)과 고체온(hyperthermia) — 열사병 · 약물 유발 고체온의 기전",
  "topic": "Physiology",
  "seeAlso": [
   "Emergency Medicine",
   "Psychiatry",
   "Infectious Disease"
  ],
  "version": 1,
  "updated": "2026-11-28",
  "reviewStatus": "unreviewed",
  "hash": "1fc8f195ec3d79b9",
  "summary": [
   "결론: 발열은 시상하부 설정점이 오른 것이고, 고체온은 설정점은 그대로인데 열이 빠져나가는 속도를 넘는 것이다.",
   "시험 단서: 더위 노출 · 땀을 막는 약 · 근육을 굳히는 약 뒤 체온 상승, 해열제에 안 떨어짐 — hyperthermia, not fever.",
   "왜: 해열제는 시상하부의 PGE2 를 줄여 설정점을 내리는데, 고체온에는 내릴 설정점의 이상이 없다.",
   "발열은 오르는 동안 말초 혈관이 수축해 피부가 찰 수 있고, 열사병 · 땀을 막는 약의 고체온은 피부가 덥고 건조하다."
  ],
  "slots": [
   {
    "kind": "conclusion",
    "label": "핵심 결론",
    "text": "발열은 시상하부 설정점이 오른 것이고, 고체온은 설정점은 그대로인데 열이 빠져나가는 속도를 넘는 것이다.",
    "raw": "결론:",
    "groups": [
     {
      "lead": "",
      "items": [
       "발열은 시상하부 설정점이 오른 것이고, 고체온은 설정점은 그대로인데 열이 빠져나가는 속도를 넘는 것이다."
      ]
     }
    ],
    "html": "발열은 시상하부 설정점이 오른 것이고, 고체온은 설정점은 그대로인데 열이 빠져나가는 속도를 넘는 것이다."
   },
   {
    "kind": "cue",
    "label": "발문 단서",
    "text": "더위 노출 · 땀을 막는 약 · 근육을 굳히는 약 뒤 체온 상승, 해열제에 안 떨어짐 — hyperthermia, not fever.",
    "raw": "시험 단서:",
    "groups": [
     {
      "lead": "",
      "items": [
       "더위 노출 · 땀을 막는 약 · 근육을 굳히는 약 뒤 체온 상승",
       "해열제에 안 떨어짐 — hyperthermia",
       "not fever."
      ]
     }
    ],
    "html": "더위 노출 · 땀을 막는 약 · 근육을 굳히는 약 뒤 체온 상승, 해열제에 안 떨어짐 — hyperthermia, not fever."
   },
   {
    "kind": "why",
    "label": "왜 이 판단인가",
    "text": "해열제는 시상하부의 PGE2 를 줄여 설정점을 내리는데, 고체온에는 내릴 설정점의 이상이 없다.",
    "raw": "왜:",
    "groups": [
     {
      "lead": "",
      "items": [
       "해열제는 시상하부의 PGE2 를 줄여 설정점을 내리는데, 고체온에는 내릴 설정점의 이상이 없다."
      ]
     }
    ],
    "html": "해열제는 시상하부의 PGE2 를 줄여 설정점을 내리는데, 고체온에는 내릴 설정점의 이상이 없다."
   },
   {
    "kind": "more",
    "label": "",
    "text": "발열은 오르는 동안 말초 혈관이 수축해 피부가 찰 수 있고, 열사병 · 땀을 막는 약의 고체온은 피부가 덥고 건조하다.",
    "raw": "",
    "groups": [
     {
      "lead": "",
      "items": [
       "발열은 오르는 동안 말초 혈관이 수축해 피부가 찰 수 있고, 열사병 · 땀을 막는 약의 고체온은 피부가 덥고 건조하다."
      ]
     }
    ],
    "html": "발열은 오르는 동안 말초 혈관이 수축해 피부가 찰 수 있고, 열사병 · 땀을 막는 약의 고체온은 피부가 덥고 건조하다."
   }
  ],
  "issues": {
   "none": true,
   "ref": "대조: 해리슨 22판 20장 p.133~136 · 478장 p.3772~3776",
   "items": []
  },
  "layer": "basic",
  "discipline": "physiology",
  "roots": [],
  "rootsNone": "",
  "rootSupports": [
   "cn.psy.nms.serotonin-syndrome-differential"
  ],
  "outline": "physio.neuro",
  "order": 10,
  "series": [],
  "examPoints": {},
  "checklists": [],
  "sections": [
   {
    "title": "정상 — 시상하부가 열 생산과 손실을 맞춘다",
    "deep": false,
    "html": "<p>체온은 시상하부(전시각 앞 · 뒤)가 피부의 온 · 냉 수용체 신호와 그곳을 적시는 혈액 온도를 함께 받아 조절한다 <sup>[1 20장 p.133]</sup>. 중추 온도 조절기는 앞시상하부 시각전핵이고, 자율신경으로 피부 혈관을 넓히고 땀을 내 열을 버린다 <sup>[1 478장 p.3772]</sup>. 열은 증발 · 복사 · 전도 · 대류로 빠지며 증발이 가장 효율적이지만 상대 습도가 70 % 를 넘으면 점점 효과가 떨어진다 <sup>[1 478장 p.3772]</sup>.</p>",
    "issue": false
   },
   {
    "title": "고장 — 설정점이 오르거나, 열 균형이 무너진다",
    "deep": false,
    "html": "<ul>\n<li><strong>발열</strong> — 감염 · 염증이 만든 IL-1 · IL-6 · TNF 가 시상하부 혈관 내피(종말판 혈관기관)에서 PGE2 를 늘리고, PGE2 가 EP3 수용체 → 아교세포 cAMP 로 설정점을 올린다 <sup>[1 20장 p.135]</sup>. 그러면 혈관 수축 · 떨림 · 비떨림 열 생산이 새 설정점에 닿을 때까지 이어진다 <sup>[1 20장 p.134]</sup>.</li>\n<li><strong>고체온</strong> — 설정점은 그대로이고 발열 물질도 없다. 외부 열 노출이나 내부 열 생산이 몸이 열을 버리는 능력을 넘는다 <sup>[1 20장 p.134]</sup>.</li>\n<li>약은 열을 버리는 쪽을 막는다 — 항콜린제는 땀을 막고, 페노티아진 · 헤테로고리 항우울제는 시각전핵 기능을 방해하며, 칼슘 통로 차단제 · 베타 차단제는 말초 혈류를 줄인다 <sup>[1 478장 p.3773]</sup>. 각성제 등은 근육 활동과 열 생산을 늘린다 <sup>[1 478장 p.3773]</sup>.</li>\n<li>42 °C 를 넘으면 열에 약한 효소가 멈추고 산화적 인산화가 되돌릴 수 없이 탈짝지어진다 <sup>[1 478장 p.3775]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "소견으로 — 피부 · 해열제 반응이 가른다",
    "deep": false,
    "html": "<ul>\n<li>발열이 오르는 동안은 손발부터 혈관이 수축해 피부가 차고 춥게 느낀다. 열사병 · 땀을 막는 약의 고체온은 피부가 덥고 건조하다 <sup>[1 20장 p.134]</sup>.</li>\n<li>해열제는 뇌 사이클로옥시게나제를 막아 PGE2 를 줄여 설정점을 내린다 <sup>[1 20장 p.136]</sup>. 그래서 발열(41.5 °C 넘는 과고열도)은 조금이라도 떨어지지만 고체온은 떨어지지 않는다 <sup>[1 20장 p.134]</sup>. 고용량 해열제도 정상 체온은 낮추지 않는다 — 정상 체온 조절에는 PGE2 가 관여하지 않는다 <sup>[1 20장 p.136]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "임상 판단으로 — 이 기전이 가르는 선택",
    "deep": false,
    "html": "<ul>\n<li>체온 상승 직전의 일(더위 노출 · 체온 조절을 방해하는 약)이 고체온을 가리킨다 <sup>[1 20장 p.134]</sup>. 감별에는 악성 고열증 · 신경이완제 악성 증후군 · 세로토닌 증후군 · 항콜린 중독이 들어간다 <sup>[1 478장 p.3773]</sup> — 어느 쪽인지는 노출 약 · 근육 · 자율신경 소견으로 가른다(임상 정리본).</li>\n<li>고체온의 치료는 해열제가 아니라 빠른 냉각이다. 살리실산은 탈짝지음을 악화시키고, 단트롤렌은 악성 고열증이 원인이 아니면 효과가 없다 <sup>[1 478장 p.3776]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "시험 쟁점 — 충돌·맥락·새 근거",
    "deep": false,
    "html": "<ul>\n<li>해당 없음(대조: 해리슨 22판 20장 p.133~136 · 478장 p.3772~3776)</li>\n</ul>",
    "issue": true
   }
  ],
  "tables": [
   {
    "title": "발열 vs 고체온",
    "columns": [
     "항목",
     "발열",
     "고체온"
    ],
    "rows": [
     [
      "시상하부 설정점",
      "오른다(예 37 → 39 °C) <sup>[1 20장 p.134]</sup>",
      "그대로 <sup>[1 20장 p.134]</sup>"
     ],
     [
      "원인",
      "발열 사이토카인(IL-1 · IL-6 · TNF) → 뇌 PGE2 <sup>[1 20장 p.135]</sup>",
      "외부 열 · 내부 열 생산이 손실을 넘음, 발열 물질 없음 <sup>[1 20장 p.134]</sup>"
     ],
     [
      "피부",
      "오르는 동안 혈관 수축으로 찰 수 있다 <sup>[1 20장 p.134]</sup>",
      "열사병 · 땀 억제 약이면 덥고 건조 <sup>[1 20장 p.134]</sup>"
     ],
     [
      "해열제",
      "대개 조금이라도 떨어진다 <sup>[1 20장 p.134]</sup>",
      "듣지 않는다 <sup>[1 20장 p.134]</sup>"
     ]
    ],
    "note": ""
   }
  ],
  "pitfalls": [],
  "diagramNotes": [],
  "criteria": [],
  "sources": [
   {
    "id": "harrison-22",
    "org": "McGraw Hill",
    "title": "Harrison's Principles of Internal Medicine, 22nd ed.",
    "kind": "textbook",
    "citation": "Loscalzo J, Fauci AS, Kasper DL, et al (eds). Harrison's Principles of Internal Medicine, 22e. 20장 Fever(Dinarello CA, Surana NK) p.133–137 · 478장 Heat-Related Illnesses(Danzl DF) p.3772–3776",
    "checked": "본문 대조(드라이브 문서 H22_020 · H22_478) — 20장 p.133 시상하부(전시각 앞 · 뒤)가 피부 온도 수용체 신호와 혈액 온도를 통합; p.134 발열 = 설정점 상승(37 → 39 °C), 혈관 수축 · 떨림 · 비떨림 열 생산으로 새 설정점까지, 설정점이 내려가면 혈관 확장 · 땀; 고체온 = 설정점 그대로, 발열 물질 없음, 열 손실 능력을 넘는 상승, 해열제에 반응 없음, 열사병 · 땀 억제 약이면 피부가 덥고 건조, 발열은 혈관 수축으로 피부가 찰 수 있음; p.135 IL-1 · IL-6 · TNF → 시상하부 혈관 내피(종말판 혈관기관)의 PGE2 → EP3 → 아교세포 cAMP → 설정점 상승; p.136 해열제는 뇌 사이클로옥시게나제를 막아 PGE2 를 줄임, 고용량 해열제도 정상 체온은 낮추지 않음(정상 체온 조절에 PGE2 역할 없음); 478장 p.3772 중추 온도 조절기는 앞시상하부 시각전핵, 자율신경으로 피부 혈관 확장 · 땀; 증발이 가장 효율적, 습도 > 70 % 에서 떨어짐; p.3773 항콜린제는 땀을 막고, 페노티아진 · 헤테로고리 항우울제는 시각전핵 기능을 방해(중추 도파민 고갈); 칼슘 통로 차단제 · 베타 차단제는 말초 혈류를 줄여 땀을 막음; 감별 표 478-1 에 악성 고열증 · 신경이완제 악성 증후군 · 세로토닌 증후군 · 항콜린 중독; p.3775 42 °C 넘으면 효소 기능 상실 · 산화적 인산화 탈짝지음; p.3776 해열제는 환경성 고체온에 역할 없음, 살리실산은 탈짝지음 악화, 단트롤렌은 악성 고열증이 아니면 무효",
    "doi": "",
    "pmid": "",
    "verified": "text",
    "year": "2025",
    "checkedAt": "2026-11-28",
    "url": ""
   }
  ],
  "checks": [
   {
    "q": "발열이 오르는 동안 환자가 춥다고 느끼는 이유는?",
    "a": "설정점이 오르면 혈액 온도가 새 설정점보다 낮은 상태가 되어 혈관운동 중추가 말초 혈관을 수축시키고(손발부터) 떨림 · 간의 비떨림 열 생산을 늘린다. 피부로 가는 피가 줄어 춥게 느낀다."
   },
   {
    "q": "열사병에서 해열제를 쓰지 않는 이유는?",
    "a": "해열제는 뇌 PGE2 를 줄여 오른 설정점을 내리는 약이다. 열사병은 설정점이 아니라 열 균형의 붕괴라 효과가 없고, 살리실산은 산화적 인산화를 더 끊고 아세트아미노펜은 간에 부담을 준다. 빠른 냉각이 치료다."
   }
  ],
  "variants": [
   {
    "id": "cn.physio.thermoregulation.fever-vs-hyperthermia#v1",
    "context": "체온 상승의 기전 — 설정점 상승인가 열 균형 붕괴인가",
    "stem": "67세 남자가 이틀 전부터 기침과 누런 가래가 나고 열이 나서 왔다. 오한이 들어 이불을 덮고 떨었다고 한다. 체온은 39.6 ℃였고 손발은 차가웠다. 흉부 X선에서 오른쪽 아래엽에 경화가 있다. 아세트아미노펜을 먹은 지 2시간 뒤 체온은 38.1 ℃로 내려갔다. 이 환자의 체온 상승 기전으로 옳은 것은?",
    "options": [
     "시상하부 체온 설정점의 상승",
     "땀샘 기능 억제로 인한 열 손실 감소",
     "골격근 강직으로 인한 열 생산 증가",
     "외부 열 흡수가 열 손실을 넘음",
     "산화적 인산화의 탈짝지음"
    ],
    "answer": 1,
    "explanation": "감염이 만든 발열 사이토카인이 시상하부에서 PGE2 를 늘려 설정점을 올렸다. 그래서 오르는 동안 말초 혈관이 수축해 손발이 차고 떨림으로 열을 만들며, 해열제가 PGE2 를 줄이자 체온이 떨어졌다. 땀 억제(B) · 근강직(C) · 외부 열(D) · 탈짝지음(E)은 설정점이 그대로인 고체온의 기전이고 해열제에 반응하지 않는다.",
    "of": "",
    "changed": "더위 속 작업 뒤 의식 변화 · 덥고 건조한 피부 → 폐렴 증상과 오한 · 해열제에 38.1 °C 로 떨어짐 — 설정점이 오른 발열이라 답이 바뀐다",
    "flip": true
   }
  ],
  "figures": [],
  "diagramTitle": "",
  "geo": null,
  "steps": [],
  "questions": [],
  "hasErrors": false
 },
 "cn.physio.thyroid-hormone-synthesis.tsh-follicle": {
  "id": "cn.physio.thyroid-hormone-synthesis.tsh-follicle",
  "title": "갑상샘 호르몬 합성 — TSH 가 여포의 요오드 공정을 돌린다",
  "objective": "여포세포가 요오드를 들여와(NIS) 콜로이드의 타이로글로불린에 붙이고(TPO) 다시 거둬 T4 · T3 를 내는 과정과 TSH 되먹임으로, 단백질 자리 · 방사성 요오드 섭취 · 자율 결절에서 TSH 가 낮은 이유를 설명한다",
  "objectiveKind": "기전",
  "condition": "갑상샘 호르몬 합성과 TSH 조절(thyroid hormone synthesis and TSH regulation)",
  "topic": "Physiology",
  "seeAlso": [
   "Endocrinology",
   "Histology"
  ],
  "version": 1,
  "updated": "2026-11-26",
  "reviewStatus": "unreviewed",
  "hash": "8b8b6a46a6b24d86",
  "summary": [
   "결론: 요오드는 바닥쪽 NIS 로 들어와 꼭대기쪽에서 TPO 가 콜로이드의 타이로글로불린에 붙이고, TSH 가 그 공정 전체를 켠다.",
   "시험 단서: 콜로이드를 채운 갈색 = 타이로글로불린, 열결절 + 낮은 TSH = 자율 기능 — NIS, TPO, thyroglobulin, TSH receptor.",
   "왜: 갑상샘 밖에는 NIS 가 거의 없어 방사성 요오드가 갑상샘(과 기능하는 조직)에만 모이고, T4 · T3 가 TSH 를 되먹임으로 누른다.",
   "TSH 수용체가 체세포 돌연변이로 늘 켜지면 그 클론이 TSH 없이 호르몬을 만들어 자율 기능 결절이 된다."
  ],
  "slots": [
   {
    "kind": "conclusion",
    "label": "핵심 결론",
    "text": "요오드는 바닥쪽 NIS 로 들어와 꼭대기쪽에서 TPO 가 콜로이드의 타이로글로불린에 붙이고, TSH 가 그 공정 전체를 켠다.",
    "raw": "결론:",
    "groups": [
     {
      "lead": "",
      "items": [
       "요오드는 바닥쪽 NIS 로 들어와 꼭대기쪽에서 TPO 가 콜로이드의 타이로글로불린에 붙이고, TSH 가 그 공정 전체를 켠다."
      ]
     }
    ],
    "html": "요오드는 바닥쪽 NIS 로 들어와 꼭대기쪽에서 TPO 가 콜로이드의 타이로글로불린에 붙이고, TSH 가 그 공정 전체를 켠다."
   },
   {
    "kind": "cue",
    "label": "발문 단서",
    "text": "콜로이드를 채운 갈색 = 타이로글로불린, 열결절 + 낮은 TSH = 자율 기능 — NIS, TPO, thyroglobulin, TSH receptor.",
    "raw": "시험 단서:",
    "groups": [
     {
      "lead": "",
      "items": [
       "콜로이드를 채운 갈색 = 타이로글로불린",
       "열결절 + 낮은 TSH = 자율 기능 — NIS",
       "TPO",
       "thyroglobulin",
       "TSH receptor."
      ]
     }
    ],
    "html": "콜로이드를 채운 갈색 = 타이로글로불린, 열결절 + 낮은 TSH = 자율 기능 — NIS, TPO, thyroglobulin, TSH receptor."
   },
   {
    "kind": "why",
    "label": "왜 이 판단인가",
    "text": "갑상샘 밖에는 NIS 가 거의 없어 방사성 요오드가 갑상샘(과 기능하는 조직)에만 모이고, T4 · T3 가 TSH 를 되먹임으로 누른다.",
    "raw": "왜:",
    "groups": [
     {
      "lead": "",
      "items": [
       "갑상샘 밖에는 NIS 가 거의 없어 방사성 요오드가 갑상샘(과 기능하는 조직)에만 모이고, T4 · T3 가 TSH 를 되먹임으로 누른다."
      ]
     }
    ],
    "html": "갑상샘 밖에는 NIS 가 거의 없어 방사성 요오드가 갑상샘(과 기능하는 조직)에만 모이고, T4 · T3 가 TSH 를 되먹임으로 누른다."
   },
   {
    "kind": "more",
    "label": "",
    "text": "TSH 수용체가 체세포 돌연변이로 늘 켜지면 그 클론이 TSH 없이 호르몬을 만들어 자율 기능 결절이 된다.",
    "raw": "",
    "groups": [
     {
      "lead": "",
      "items": [
       "TSH 수용체가 체세포 돌연변이로 늘 켜지면 그 클론이 TSH 없이 호르몬을 만들어 자율 기능 결절이 된다."
      ]
     }
    ],
    "html": "TSH 수용체가 체세포 돌연변이로 늘 켜지면 그 클론이 TSH 없이 호르몬을 만들어 자율 기능 결절이 된다."
   }
  ],
  "issues": {
   "none": true,
   "ref": "대조: 해리슨 22판 394장 p.3021~3026",
   "items": []
  },
  "layer": "basic",
  "discipline": "physiology",
  "roots": [],
  "rootsNone": "",
  "rootSupports": [
   "cn.endo.thyroid-hormone-synthesis.thyroglobulin-colloid-localization",
   "cn.endo.thyroid-nodule.low-tsh-scan-first"
  ],
  "outline": "physio.endocrine",
  "order": 8,
  "series": [
   {
    "id": "cn.endo.thyroid-hormone-synthesis.thyroglobulin-colloid-localization",
    "title": "갑상샘 IHC — 콜로이드를 채우면 타이로글로불린",
    "kind": "기전"
   },
   {
    "id": "cn.physio.thyroid-hormone-synthesis.tsh-follicle",
    "title": "갑상샘 호르몬 합성 — TSH 가 여포의 요오드 공정을 돌린다",
    "kind": "기전"
   }
  ],
  "examPoints": {},
  "checklists": [],
  "sections": [
   {
    "title": "정상 — 여포세포의 요오드 공정",
    "deep": false,
    "html": "<p>갑상샘은 여포세포가 콜로이드를 둘러싼 둥근 여포들로 되어 있고, 여포세포는 바닥쪽(혈액)과 꼭대기쪽(여포 안)이 갈린 극성 세포다 <sup>[1 394장 p.3021]</sup>.</p>\n<ul>\n<li><strong>들여오기</strong> — 바닥쪽 막의 NIS 가 혈중 요오드를 끌어들인다. NIS 는 갑상샘에 가장 많고 침샘 · 수유 중 유방 · 태반에 조금 있을 뿐이다 <sup>[1 394장 p.3022]</sup>.</li>\n<li><strong>붙이기</strong> — 꼭대기 막에서 TPO 가 과산화수소로 요오드를 산화해 콜로이드의 타이로글로불린 티로신에 붙이고, 요오드티로신끼리 결합시켜 T4 · T3 를 만든다 <sup>[1 394장 p.3023]</sup>.</li>\n<li><strong>꺼내기</strong> — 타이로글로불린을 세포 안으로 다시 거둬 리소좀에서 잘라 T4 · T3 를 혈액으로 내보낸다 <sup>[1 394장 p.3023]</sup>.</li>\n<li><strong>조절</strong> — 시상하부 TRH → 뇌하수체 TSH → 갑상샘 호르몬, 그리고 T4 · T3 가 TRH · TSH 를 누르는 음성 되먹임 고리다. TSH 수용체는 Gs 로 cAMP 를 올려 공정 전체를 켠다 <sup>[1 394장 p.3021]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "고장 — 공정 어디가 깨지나",
    "deep": false,
    "html": "<ul>\n<li><strong>TPO · 타이로글로불린 결함</strong> — 호르몬을 못 만들어 TSH 가 오르고 갑상샘종이 커진다(선천 갑상샘 기능 저하의 드문 원인) <sup>[1 394장 p.3023]</sup>.</li>\n<li><strong>펜드린 결함</strong> — 요오드 유기화가 모자라 갑상샘종과 감각신경 난청(펜드레드 증후군) <sup>[1 394장 p.3022]</sup>.</li>\n<li><strong>TSH 수용체가 늘 켜짐</strong> — 체세포 활성 돌연변이가 한 클론을 키워 TSH 없이 일하는 자율 기능 결절이 된다 <sup>[1 394장 p.3023]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "소견으로 — 단백질 자리 · 섭취 · TSH",
    "deep": false,
    "html": "<ul>\n<li>면역조직화학에서 콜로이드가 물들면 그 단백질은 분비되어 여포 안에 쌓이는 타이로글로불린이다. NIS 는 바닥쪽, TPO 는 꼭대기 막 쪽에 놓인다.</li>\n<li>정상 갑상샘은 24시간에 123I 의 10~25 %를 섭취하고 그레이브스병에서는 70~90 %까지 오른다 <sup>[1 394장 p.3022]</sup>.</li>\n<li>자율 결절이 호르몬을 내면 TSH 가 눌리고 나머지 조직의 섭취가 줄어 결절만 진하게 보인다(열결절).</li>\n</ul>",
    "issue": false
   },
   {
    "title": "임상 판단으로 — 이 기전이 가르는 선택",
    "deep": false,
    "html": "<ul>\n<li>결절이 있는데 TSH 가 정상 아래면 미세침흡인 전에 스캔으로 기능 결절인지 본다 — 열결절은 거의 악성이 아니다 <sup>[1 394장 p.3026]</sup>.</li>\n<li>갑상샘 조직 판독에서 콜로이드를 채운 갈색은 타이로글로불린으로 읽는다.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "시험 쟁점 — 충돌·맥락·새 근거",
    "deep": false,
    "html": "<ul>\n<li>해당 없음(대조: 해리슨 22판 394장 p.3021~3026)</li>\n</ul>",
    "issue": true
   }
  ],
  "tables": [
   {
    "title": "합성 단계와 맡은 단백질 · 자리",
    "columns": [
     "단계",
     "단백질",
     "자리"
    ],
    "rows": [
     [
      "요오드 들여오기",
      "NIS(나트륨-요오드 공동수송체)",
      "바닥쪽 막(혈액 쪽)"
     ],
     [
      "요오드 내보내기",
      "펜드린",
      "꼭대기 막(여포 안 쪽)"
     ],
     [
      "산화 · 요오드화 · 결합",
      "TPO + 과산화수소(DUOX)",
      "꼭대기 막 — 콜로이드의 타이로글로불린"
     ],
     [
      "저장",
      "타이로글로불린",
      "콜로이드"
     ],
     [
      "거둬들여 잘라 냄",
      "리소좀 단백분해",
      "여포세포 안 → T4 · T3 분비"
     ],
     [
      "조절",
      "TSH 수용체(Gs → cAMP)",
      "바닥쪽 막"
     ]
    ],
    "note": "해리슨 그림 394-2 와 본문의 단계를 옮겼다 <sup>[1 394장 p.3021]</sup>."
   }
  ],
  "pitfalls": [
   {
    "contrast": "타이로글로불린은 세포 안에 있다?",
    "point": "여포세포가 만든 타이로글로불린은 여포 안 공간으로 분비되어 콜로이드를 이룬다 — 콜로이드는 대량의 타이로글로불린을 담은 단백질 액이다 <sup>[1 394장 p.3021]</sup>. 요오드화 · 결합은 꼭대기 막에서 콜로이드 쪽으로 일어나고, 호르몬은 다시 세포 안으로 거둬 리소좀에서 잘라 낸다 <sup>[1 394장 p.3023]</sup>.",
    "exception": "",
    "cites": ""
   },
   {
    "contrast": "자율 결절도 TSH 에 따라 움직인다?",
    "point": "체세포 활성 TSH 수용체 돌연변이는 그 여포세포 클론을 늘려 자율 기능 결절을 만든다 <sup>[1 394장 p.3023]</sup>. 결절이 TSH 없이 호르몬을 만들면 되먹임으로 TSH 가 눌리고, 나머지 정상 조직의 섭취도 줄어 스캔에서 결절만 「뜨겁다」.",
    "exception": "",
    "cites": ""
   }
  ],
  "diagramNotes": [],
  "criteria": [],
  "sources": [
   {
    "id": "harrison-22",
    "org": "McGraw Hill",
    "title": "Harrison's Principles of Internal Medicine, 22nd ed.",
    "kind": "textbook",
    "citation": "Loscalzo J, Fauci AS, Kasper DL, et al (eds). Harrison's Principles of Internal Medicine, 22e. 394장 Thyroid Gland Physiology and Testing p.3020–3027",
    "checked": "본문 대조(드라이브 문서 H22_394 — 생리학 교과서는 아직 읽을 수 없어 해리슨 기전 서술로 대조) — p.3021 여포 = 콜로이드(대량의 타이로글로불린)를 둘러싼 극성 여포세포, TSH 가 바닥쪽 수용체에 붙어 타이로글로불린 재흡수 · 단백분해 · 분비를 일으킴, TRH → TSH → T4 · T3 의 음성 되먹임(TRβ2), 그림 394-2; p.3022 NIS 는 바닥쪽 막, 갑상샘에 가장 많고 침샘 · 수유 유방 · 태반에 조금, 정상 24시간 123I 섭취 10~25 % · 그레이브스병 70~90 %, NIS 덕에 동위원소 스캔 · 치료, 펜드린은 꼭대기 막에서 요오드 유출; p.3023 TPO 와 DUOX 의 과산화수소로 산화 · 요오드화 · 결합, 타이로글로불린을 다시 거둬 리소좀에서 T4 · T3 방출, TSH 수용체는 Gs → cAMP, 체세포 활성 돌연변이 → 클론 증식 · 자율 기능 결절; p.3026 TSH 가 낮은 결절에서 스캔으로 기능 결절 확인, 열결절은 거의 악성이 아님",
    "doi": "",
    "pmid": "",
    "verified": "text",
    "year": "2025",
    "checkedAt": "2026-11-26",
    "url": ""
   }
  ],
  "checks": [],
  "variants": [
   {
    "id": "cn.physio.thyroid-hormone-synthesis.tsh-follicle#v1",
    "context": "방사성 요오드 스캔의 원리",
    "stem": "갑상선 기능 항진증으로 123I 섭취 스캔을 하려는 환자에게 검사 원리를 설명하려 한다. 투여한 방사성 요오드가 침샘 · 수유 중 유방 같은 몇 곳을 빼면 거의 갑상샘에만 모이는 것은 여포세포의 어느 단백질 때문인가?",
    "options": [
     "꼭대기 막의 펜드린",
     "바닥쪽 막의 나트륨-요오드 공동수송체",
     "요오드티로신 탈요오드효소",
     "갑상샘 과산화효소",
     "타이로글로불린"
    ],
    "answer": 2,
    "explanation": "요오드 섭취는 여포세포 바닥쪽 막의 나트륨-요오드 공동수송체(NIS)가 맡고, NIS 는 갑상샘에 가장 많고 침샘 · 수유 중 유방 · 태반에만 조금 있다 — 그래서 방사성 요오드로 스캔 · 치료를 할 수 있다. TPO 는 꼭대기 막에서 요오드를 붙이는 효소, 펜드린은 요오드를 여포 안으로 내보내는 통로, 타이로글로불린은 요오드가 붙는 단백질이다.",
    "of": "",
    "changed": "방사성 요오드 섭취의 기전을 묻는 기초 문항 — 요오드를 들여오는 단백질과 자리",
    "flip": false
   }
  ],
  "figures": [],
  "diagramTitle": "",
  "geo": null,
  "steps": [],
  "questions": [],
  "hasErrors": false
 },
 "cn.physio.ventricular-activation.bundle-branch-block": {
  "id": "cn.physio.ventricular-activation.bundle-branch-block",
  "title": "심실 탈분극 순서 — 늦게 깨는 쪽으로 QRS 끝이 향한다",
  "objective": "중격(왼→오) → 양 심실 동시 탈분극의 두 벡터로 정상 V1 rS·V6 qR 을 설명하고, 한쪽 각이 막히면 QRS 가 넓어지며 끝부분 벡터가 늦게 탈분극하는 심실 쪽으로 향하는 원리로 우각차단(V1 rSR′)·좌각차단(V1 QS·V6 R)과 이차 ST-T 변화를 설명한다",
  "objectiveKind": "기전",
  "condition": "각차단의 심전도 기전(우각차단·좌각차단)",
  "topic": "Physiology",
  "seeAlso": [
   "Cardiology"
  ],
  "version": 1,
  "updated": "2026-11-23",
  "reviewStatus": "unreviewed",
  "hash": "403ca0afa8d35e81",
  "summary": [
   "결론: 각차단에서 QRS 는 넓어지고(완전 ≥ 120 ms), QRS 벡터는 탈분극이 늦어진 심실 쪽으로 향한다.",
   "시험 단서: V1 rSR′·V6 넓은 S = 우각차단(right bundle branch block), V1 넓은 QS·V6 넓은 R = 좌각차단.",
   "왜: 막힌 쪽 심실은 전도계가 아니라 심근을 타고 느리게 깨므로 마지막에 그쪽 벡터만 홀로 남는다.",
   "각차단의 T 파는 QRS 마지막 굴절과 반대 — 탈분극 순서가 바뀐 결과(이차 변화)이지 허혈이 아니다."
  ],
  "slots": [
   {
    "kind": "conclusion",
    "label": "핵심 결론",
    "text": "각차단에서 QRS 는 넓어지고(완전 ≥ 120 ms), QRS 벡터는 탈분극이 늦어진 심실 쪽으로 향한다.",
    "raw": "결론:",
    "groups": [
     {
      "lead": "",
      "items": [
       "각차단에서 QRS 는 넓어지고(완전 ≥ 120 ms), QRS 벡터는 탈분극이 늦어진 심실 쪽으로 향한다."
      ]
     }
    ],
    "html": "각차단에서 QRS 는 넓어지고(완전 ≥ 120 ms), QRS 벡터는 탈분극이 늦어진 심실 쪽으로 향한다."
   },
   {
    "kind": "cue",
    "label": "발문 단서",
    "text": "V1 rSR′·V6 넓은 S = 우각차단(right bundle branch block), V1 넓은 QS·V6 넓은 R = 좌각차단.",
    "raw": "시험 단서:",
    "groups": [
     {
      "lead": "",
      "items": [
       "V1 rSR′·V6 넓은 S = 우각차단(right bundle branch block)",
       "V1 넓은 QS·V6 넓은 R = 좌각차단."
      ]
     }
    ],
    "html": "V1 rSR′·V6 넓은 S = 우각차단(right bundle branch block), V1 넓은 QS·V6 넓은 R = 좌각차단."
   },
   {
    "kind": "why",
    "label": "왜 이 판단인가",
    "text": "막힌 쪽 심실은 전도계가 아니라 심근을 타고 느리게 깨므로 마지막에 그쪽 벡터만 홀로 남는다.",
    "raw": "왜:",
    "groups": [
     {
      "lead": "",
      "items": [
       "막힌 쪽 심실은 전도계가 아니라 심근을 타고 느리게 깨므로 마지막에 그쪽 벡터만 홀로 남는다."
      ]
     }
    ],
    "html": "막힌 쪽 심실은 전도계가 아니라 심근을 타고 느리게 깨므로 마지막에 그쪽 벡터만 홀로 남는다."
   },
   {
    "kind": "more",
    "label": "",
    "text": "각차단의 T 파는 QRS 마지막 굴절과 반대 — 탈분극 순서가 바뀐 결과(이차 변화)이지 허혈이 아니다.",
    "raw": "",
    "groups": [
     {
      "lead": "",
      "items": [
       "각차단의 T 파는 QRS 마지막 굴절과 반대 — 탈분극 순서가 바뀐 결과(이차 변화)이지 허혈이 아니다."
      ]
     }
    ],
    "html": "각차단의 T 파는 QRS 마지막 굴절과 반대 — 탈분극 순서가 바뀐 결과(이차 변화)이지 허혈이 아니다."
   }
  ],
  "issues": {
   "none": true,
   "ref": "대조: 해리슨 247장 p.1870–1872",
   "items": []
  },
  "layer": "basic",
  "discipline": "physiology",
  "roots": [],
  "rootsNone": "",
  "rootSupports": [
   "cn.cardio.complete-rbbb.ecg-recognition",
   "cn.cardio.qrs-axis.limb-lead-polarity"
  ],
  "outline": "physio.cardiac",
  "order": 2,
  "series": [],
  "examPoints": {},
  "checklists": [],
  "sections": [
   {
    "title": "정상 — 두 벡터가 V1 rS·V6 qR 을 만든다",
    "deep": false,
    "html": "<p>심실 탈분극은 두 단계다. 먼저 <strong>중격</strong>이 왼쪽에서 오른쪽·앞으로 짧게 깨고(벡터 1), 이어 <strong>양 심실이 동시에</strong> 깨는데 두꺼운 좌심실이 우세해 벡터 2 는 왼쪽·뒤로 향한다. 그래서 V1 은 작은 중격 r 뒤 큰 S, V6 는 작은 중격 q 뒤 큰 R 을 그린다 <sup>[1 247장 p.1870]</sup>. 빠른 이유는 히스속 → 좌·우각 → 푸르키녜 섬유의 전도계가 양 심실을 거의 동시에 깨우기 때문이다.</p>",
    "issue": false
   },
   {
    "title": "고장 — 한쪽 각이 막히면",
    "deep": false,
    "html": "<ul>\n<li>막힌 쪽 심실은 전도계 대신 심근을 타고 천천히 깬다 → QRS 가 넓어진다(완전 각차단 ≥ 120 ms, 불완전 110~120 ms) <sup>[1 247장 p.1871]</sup>.</li>\n<li>QRS 벡터는 <strong>탈분극이 늦어진 쪽</strong>으로 향한다 <sup>[1 247장 p.1871]</sup>.</li>\n<li>우각차단: 중격·좌심실은 정상 순서라 처음은 정상과 같고, 끝에 우심실만 남아 끝부분 벡터가 오른쪽·앞으로 → V1 rSR′, V6 qRS(넓은 S) <sup>[1 247장 p.1871]</sup>.</li>\n<li>좌각차단: 중격이 오른쪽에서 왼쪽으로 거꾸로 깨고 좌심실이 늦어 주 벡터가 왼쪽·뒤로 → V1 넓은 QS, V6 넓은 R(중격 q 없음) <sup>[1 247장 p.1871]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "소견으로 — 넓은 QRS 와 반대 방향 T 파",
    "deep": false,
    "html": "<ul>\n<li>각차단의 T 파는 QRS 마지막 굴절과 반대 방향이다 — 탈분극 순서가 바뀌어 재분극 순서도 바뀐 <strong>이차</strong> 변화다 <sup>[1 247장 p.1872]</sup>.</li>\n<li>허혈·전해질 이상·디곡신은 심근의 전기 성질 자체가 바뀐 <strong>일차</strong> ST-T 변화이고, 둘은 함께 있을 수 있다(좌각차단의 우측 흉부유도 T 역전 등은 허혈의 단서가 될 수 있다) <sup>[1 247장 p.1872]</sup>.</li>\n<li>우심실 조율은 좌심실이 늦게 깨므로 좌각차단과 같은 모양에 조율 스파이크가 앞선다 <sup>[1 247장 p.1871]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "임상 판단으로 — 어느 쪽이 늦나가 답을 가른다",
    "deep": false,
    "html": "<ul>\n<li>넓은 QRS 를 보면 V1 의 끝부분 방향으로 어느 심실이 늦게 깨는지를 가린다 — 끝이 위(R′)면 우각차단, 넓은 QS 면 좌각차단. 읽는 순서·축 판단은 임상 정리본 「완전 우각차단 — 넓은 QRS·V1 rsR′·V6 넓은 S」.</li>\n<li>구조 심질환이 없는 사람에서는 우각차단이 좌각차단보다 흔하고, 우각차단은 심방중격결손 같은 선천 질환에서도 보인다. 좌각차단은 관상동맥질환·고혈압성 심질환·대동맥판막질환·심근병증의 표지인 경우가 많다 <sup>[1 247장 p.1871–1872]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "시험 쟁점 — 충돌·맥락·새 근거",
    "deep": false,
    "html": "<ul>\n<li>해당 없음(대조: 해리슨 247장 p.1870–1872)</li>\n</ul>",
    "issue": true
   }
  ],
  "tables": [
   {
    "title": "탈분극 순서와 V1·V6 모양",
    "columns": [
     "상태",
     "중격 · 끝부분 벡터",
     "V1",
     "V6"
    ],
    "rows": [
     [
      "정상",
      "왼→오 · 왼쪽·뒤(좌심실 우세)",
      "작은 r + 큰 S",
      "작은 q + 큰 R"
     ],
     [
      "우각차단",
      "왼→오(정상) · 오른쪽·앞(우심실 늦음)",
      "rSR′",
      "qRS(넓은 S)"
     ],
     [
      "좌각차단",
      "오→왼(거꾸로) · 왼쪽·뒤(좌심실 늦음)",
      "넓은 QS",
      "넓은 R"
     ]
    ],
    "note": "<sup>[1 247장 p.1870–1871]</sup>"
   }
  ],
  "pitfalls": [
   {
    "contrast": "우각차단 vs 좌각차단 — 무엇이 바뀌나",
    "point": "우각차단은 중격(왼→오)과 좌심실의 앞부분은 정상이고 끝에 우심실만 늦게 깨 끝부분 벡터가 오른쪽·앞으로 향한다(V1 rSR′). 좌각차단은 중격부터 오른→왼으로 거꾸로 깨고 주 벡터가 왼쪽·뒤로 가 V1 은 넓은 QS, V6 는 넓은 R 이다 <sup>[1 247장 p.1871]</sup>.",
    "exception": "",
    "cites": ""
   },
   {
    "contrast": "각차단의 역전된 T 파 = 허혈?",
    "point": "각차단의 ST-T 는 바뀐 탈분극 순서를 따라가는 이차 변화로, T 파가 QRS 마지막 굴절과 반대 방향이다. 허혈·전해질·디곡신의 일차 변화는 QRS 와 무관하게 심근 자체의 전기 성질이 바뀐 것이고, 둘은 함께 있을 수 있다 <sup>[1 247장 p.1872]</sup>.",
    "exception": "",
    "cites": ""
   }
  ],
  "diagramNotes": [],
  "criteria": [],
  "sources": [
   {
    "id": "harrison-22",
    "org": "McGraw Hill",
    "title": "Harrison's Principles of Internal Medicine, 22nd ed.",
    "kind": "textbook",
    "citation": "Loscalzo J, Fauci AS, Kasper DL, et al (eds). Harrison's Principles of Internal Medicine, 22e. 247장 Electrocardiography p.1870–1872",
    "checked": "본문 대조(드라이브 문서 H22_247) — p.1870 그림 247-6 심실 탈분극 두 단계(중격 왼→오·앞, 양 심실 동시·좌심실 우세로 왼쪽·뒤), V1 작은 r + 큰 S·V6 작은 q; p.1871 각차단: 완전 ≥ 120 ms·불완전 110~120 ms, QRS 벡터는 탈분극이 늦어진 쪽으로, 우각차단 끝부분 벡터 오른쪽·앞(V1 rSR′·V6 qRS), 좌각차단 중격 오→왼·주 벡터 왼쪽·뒤(V1 QS·V6 R), 구조 심질환 없는 사람에서 우각차단이 더 흔함·심방중격결손; p.1872 각차단의 이차 ST-T(T 파가 QRS 마지막 굴절과 반대), 일차 ST-T 변화(허혈·전해질·디곡신)와 공존 가능",
    "doi": "",
    "pmid": "",
    "verified": "text",
    "year": "2025",
    "checkedAt": "2026-11-23",
    "url": ""
   }
  ],
  "checks": [
   {
    "q": "우각차단에서 V1 끝에 R′ 이 생기는 이유는?",
    "a": "우심실이 마지막에 홀로 늦게 탈분극해 끝부분 벡터가 오른쪽·앞, 곧 V1 쪽으로 향하기 때문이다."
   },
   {
    "q": "좌각차단에서 정상 중격 q 파가 V6 에서 사라지는 이유는?",
    "a": "중격이 오른쪽에서 왼쪽으로 거꾸로 탈분극해 V6 를 향하는 벡터로 시작하기 때문이다."
   }
  ],
  "variants": [
   {
    "id": "cn.physio.ventricular-activation.bundle-branch-block#v1",
    "context": "단서를 바꿔 답이 바뀌는 변형 — V1 QS·V6 R",
    "stem": "68세 남자가 고혈압으로 추적 중 찍은 12유도 심전도에서 동리듬, QRS 폭 150 ms 이다. V1 은 넓고 깊은 QS 파이고, I·V6 는 중격 q 파 없이 넓은 R 파이며 T 파는 QRS 와 반대 방향이다. 이 QRS 모양을 가장 잘 설명하는 것은?",
    "options": [
     "중격이 오른쪽에서 왼쪽으로 탈분극하고 좌심실이 늦게 깨어 주 벡터가 왼쪽·뒤로 향한다",
     "좌전섬유속만 막혀 전두면 축이 왼쪽으로 치우친다",
     "심근 허혈로 활동전위가 짧아져 T 파가 뒤집힌다",
     "방실결절 전도가 느려져 심실 탈분극 전체가 지연된다",
     "우심실이 마지막에 홀로 탈분극해 끝부분 벡터가 오른쪽·앞으로 향한다"
    ],
    "answer": 1,
    "explanation": "좌각차단은 중격 탈분극부터 오른→왼으로 거꾸로 일어나 V6 의 중격 q 파가 사라지고, 좌심실이 늦게 깨어 주 벡터가 왼쪽·뒤로 향한다 — V1 넓은 QS, V6 넓은 R [[harrison-22: 247장 p.1871]]. T 파가 QRS 와 반대인 것은 바뀐 탈분극 순서를 따르는 이차 변화다 [[harrison-22: 247장 p.1872]]. V1 rSR′ 이었다면 A(우각차단)가 답이었다. 방실결절 지연은 PR 을 늘리지 QRS 를 넓히지 않고, 좌전섬유속 차단은 QRS 가 넓지 않다.",
    "of": "",
    "changed": "V1 rSR′·V6 넓은 S 대신 V1 넓은 QS·V6 넓은 R(중격 q 없음)을 주었다 → 늦게 깨는 심실이 우심실에서 좌심실로 바뀌어 답이 좌각차단의 기전이 된다",
    "flip": true
   }
  ],
  "figures": [],
  "diagramTitle": "",
  "geo": null,
  "steps": [],
  "questions": [],
  "hasErrors": false
 },
 "cn.physio.ventricular-preload.frank-starling": {
  "id": "cn.physio.ventricular-preload.frank-starling",
  "title": "심실 전부하 — 이완기말 길이가 박출량을 정한다",
  "objective": "전부하 · 후부하 · 수축력이 1회 박출량을 정하는 원리(스탈링 법칙)를 설명하고, 수축력이 떨어진 심실일수록 박출량이 전부하에 기대는 이유로 정맥 확장제 · 혈액량 감소가 우심실 경색에서 혈압을 무너뜨리는 과정을 설명한다",
  "objectiveKind": "기전",
  "condition": "스탈링 법칙(Frank-Starling law)과 심실 전부하(preload)",
  "topic": "Physiology",
  "seeAlso": [
   "Cardiology"
  ],
  "version": 1,
  "updated": "2026-11-27",
  "reviewStatus": "unreviewed",
  "hash": "3bf0f2db03284f5f",
  "summary": [
   "결론: 1회 박출량은 전부하(이완기말 길이)에 비례하고 후부하에 반비례하며, 수축력이 그 곡선의 높이를 정한다.",
   "시험 단서: 하벽 경색 + 저혈압 + 목정맥 확장 + 맑은 폐, 질산염 · 모르핀 뒤 혈압 하강 — preload-dependent ventricle.",
   "왜: 수축력이 떨어진 심실은 아래로 처진 기능 곡선 위에 있어 같은 박출량을 내려면 더 많은 충만이 필요하다.",
   "전부하를 정하는 것: 혈액량 · 체위 · 흉강 · 심낭 압력 · 정맥 긴장도 · 골격근 펌프 · 심방 수축."
  ],
  "slots": [
   {
    "kind": "conclusion",
    "label": "핵심 결론",
    "text": "1회 박출량은 전부하(이완기말 길이)에 비례하고 후부하에 반비례하며, 수축력이 그 곡선의 높이를 정한다.",
    "raw": "결론:",
    "groups": [
     {
      "lead": "",
      "items": [
       "1회 박출량은 전부하(이완기말 길이)에 비례하고 후부하에 반비례하며, 수축력이 그 곡선의 높이를 정한다."
      ]
     }
    ],
    "html": "1회 박출량은 전부하(이완기말 길이)에 비례하고 후부하에 반비례하며, 수축력이 그 곡선의 높이를 정한다."
   },
   {
    "kind": "cue",
    "label": "발문 단서",
    "text": "하벽 경색 + 저혈압 + 목정맥 확장 + 맑은 폐, 질산염 · 모르핀 뒤 혈압 하강 — preload-dependent ventricle.",
    "raw": "시험 단서:",
    "groups": [
     {
      "lead": "",
      "items": [
       "하벽 경색 + 저혈압 + 목정맥 확장 + 맑은 폐",
       "질산염 · 모르핀 뒤 혈압 하강 — preload-dependent ventricle."
      ]
     }
    ],
    "html": "하벽 경색 + 저혈압 + 목정맥 확장 + 맑은 폐, 질산염 · 모르핀 뒤 혈압 하강 — preload-dependent ventricle."
   },
   {
    "kind": "why",
    "label": "왜 이 판단인가",
    "text": "수축력이 떨어진 심실은 아래로 처진 기능 곡선 위에 있어 같은 박출량을 내려면 더 많은 충만이 필요하다.",
    "raw": "왜:",
    "groups": [
     {
      "lead": "",
      "items": [
       "수축력이 떨어진 심실은 아래로 처진 기능 곡선 위에 있어 같은 박출량을 내려면 더 많은 충만이 필요하다."
      ]
     }
    ],
    "html": "수축력이 떨어진 심실은 아래로 처진 기능 곡선 위에 있어 같은 박출량을 내려면 더 많은 충만이 필요하다."
   },
   {
    "kind": "more",
    "label": "",
    "text": "전부하를 정하는 것: 혈액량 · 체위 · 흉강 · 심낭 압력 · 정맥 긴장도 · 골격근 펌프 · 심방 수축.",
    "raw": "",
    "groups": [
     {
      "lead": "",
      "items": [
       "전부하를 정하는 것: 혈액량 · 체위 · 흉강 · 심낭 압력 · 정맥 긴장도 · 골격근 펌프 · 심방 수축."
      ]
     }
    ],
    "html": "전부하를 정하는 것: 혈액량 · 체위 · 흉강 · 심낭 압력 · 정맥 긴장도 · 골격근 펌프 · 심방 수축."
   }
  ],
  "issues": {
   "none": true,
   "ref": "대조: 해리슨 244장 p.1846~1852, 286장 p.2118 · 2123",
   "items": []
  },
  "layer": "basic",
  "discipline": "physiology",
  "roots": [],
  "rootsNone": "",
  "rootSupports": [
   "cn.cardio.rv-infarction.avoid-preload-reduction"
  ],
  "outline": "physio.cardiac",
  "order": 2,
  "series": [],
  "examPoints": {},
  "checklists": [],
  "sections": [
   {
    "title": "정상 — 늘어난 근육이 더 세게 수축한다",
    "deep": false,
    "html": "<p>심근이 줄어드는 정도, 곧 1회 박출량은 세 가지가 정한다 — 수축 시작 때의 근육 길이(전부하 · preload), 수축하며 이겨야 할 장력(후부하 · afterload), 수축력(contractility) <sup>[1 244장 p.1850]</sup>. 전부하는 수축 시작 때의 근절 길이를 정하고, 수축력은 근절이 약 2.2 μm 일 때 가장 크다. 일정 범위 안에서 심실 수축력이 이완기말 길이에 따르는 것이 스탈링 법칙(Frank-Starling law)이며, 생체에서 이완기말 길이는 이완기말 용적과 거의 같이 움직인다 <sup>[1 244장 p.1850]</sup>. 전부하는 혈액량과 그 분포(체위 · 흉강 · 심낭 압력 · 정맥 긴장도 · 골격근 펌프), 심방 수축이 정한다 — 정맥 긴장도가 정맥 용량을 바꿔 전부하를 움직인다 <sup>[1 244장 p.1846]</sup> <sup>[1 244장 p.1852]</sup>.</p>",
    "issue": false
   },
   {
    "title": "고장 — 수축력이 떨어지면 전부하에 기댄다",
    "deep": false,
    "html": "<ul>\n<li>박출량은 전부하에 비례하고 후부하에 반비례한다. 수축력이 떨어진 심장은 정상이거나 높은 이완기말 용적에서도 박출량이 작다 — 기능 곡선이 아래 · 오른쪽으로 처진다 <sup>[1 244장 p.1850]</sup>.</li>\n<li>처진 곡선 위에서는 같은 박출량을 내려고 더 큰 충만이 필요하므로, 전부하가 줄면 박출량이 크게 떨어진다.</li>\n<li>정상 심장은 혈액량이 조금 줄거나 심방 수축을 잃어도 교감신경이 수축력 · 심박수 · 정맥 긴장도를 올려 안정 시 심박출을 지킨다 <sup>[1 244장 p.1851]</sup>. 다친 심실에는 이 여유가 없다.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "소견으로 — 우심실이 다치면 오른쪽에 고이고 왼쪽이 빈다",
    "deep": false,
    "html": "<ul>\n<li>하벽 경색의 약 1/3 에 우심실 괴사가 있다. 우심실이 피를 앞으로 보내지 못하면 오른쪽에 피가 고여 목정맥 확장 · 쿠스마울 징후 · 간 비대가 생기고, 폐로 가는 피가 줄어 좌심이 덜 차 저혈압이 온다 — 폐는 맑다 <sup>[1 286장 p.2123]</sup>.</li>\n<li>니트로글리세린은 전부하를 낮춰 산소 요구를 줄이고, 모르핀은 교감신경에 의한 정맥 수축을 풀어 정맥 고임으로 심박출 · 혈압을 떨어뜨릴 수 있다 <sup>[1 286장 p.2118]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "임상 판단으로 — 전부하를 지킬 때와 줄일 때",
    "deep": false,
    "html": "<ul>\n<li>우심실 경색: 수액으로 우심실 전부하를 지키고, 질산염처럼 전부하를 빼앗는 약을 피한다 <sup>[1 286장 p.2118]</sup> <sup>[1 286장 p.2123]</sup>. 처치 순서는 임상 정리본 「우심실 경색 — 전부하에 기대니 질산염을 피한다」.</li>\n<li>폐울혈이 있는 좌심부전은 반대로 충만 압력이 이미 높아 전부하를 낮추는 니트로글리세린이 증상을 덜고 <sup>[1 286장 p.2118]</sup>, 혈관 확장제로 후부하를 낮추면 심박출이 는다 <sup>[1 244장 p.1851]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "시험 쟁점 — 충돌·맥락·새 근거",
    "deep": false,
    "html": "<ul>\n<li>해당 없음(대조: 해리슨 244장 p.1846~1852, 286장 p.2118 · 2123)</li>\n</ul>",
    "issue": true
   }
  ],
  "tables": [
   {
    "title": "1회 박출량을 정하는 세 가지",
    "columns": [
     "결정 요인",
     "무엇으로 정해지나",
     "박출량"
    ],
    "rows": [
     [
      "전부하",
      "혈액량 · 체위 · 흉강 · 심낭 압력 · 정맥 긴장도 · 골격근 펌프 · 심방 수축",
      "늘면 증가"
     ],
     [
      "후부하",
      "전신 혈관 저항 · 동맥 탄성 · 동맥 혈액량 · 심실벽 장력(반지름 · 두께)",
      "늘면 감소"
     ],
     [
      "수축력",
      "세포 안 칼슘 · 교감신경 · 카테콜아민 · 허혈 · 심근 괴사",
      "곡선의 높이"
     ]
    ],
    "note": "<sup>[1 244장 p.1850]</sup> <sup>[1 244장 p.1852]</sup>"
   }
  ],
  "pitfalls": [
   {
    "contrast": "전부하 vs 후부하 — 혈관 확장제는 늘 박출량을 늘린다?",
    "point": "동맥을 넓혀 후부하를 줄이면 박출량이 늘지만, 정맥을 넓혀 정맥 용량이 커지면 전부하가 줄어 박출량이 준다. 수축력이 떨어진 심실이 전부하에 기대고 있을 때는 정맥 확장이 박출량과 혈압을 함께 떨어뜨린다 <sup>[1 244장 p.1850]</sup> <sup>[1 244장 p.1851]</sup>.",
    "exception": "",
    "cites": ""
   },
   {
    "contrast": "목정맥 확장 = 순환 혈액량 과다?",
    "point": "목정맥압은 우심 충만 압력을 비춘다. 우심실이 다쳐 피를 앞으로 보내지 못하면 혈액량이 늘지 않아도 우심 쪽 압력이 오르고, 좌심은 덜 차서 박출이 준다 — 이때 목정맥 확장은 수액을 막을 이유가 아니다 <sup>[1 286장 p.2123]</sup>.",
    "exception": "",
    "cites": ""
   }
  ],
  "diagramNotes": [],
  "criteria": [],
  "sources": [
   {
    "id": "harrison-22",
    "org": "McGraw Hill",
    "title": "Harrison's Principles of Internal Medicine, 22nd ed.",
    "kind": "textbook",
    "citation": "Loscalzo J, Fauci AS, Kasper DL, et al (eds). Harrison's Principles of Internal Medicine, 22e. 244장 Basic Biology of the Cardiovascular System p.1846, 1850–1852; 286장 ST-Segment Elevation Myocardial Infarction p.2118, 2123",
    "checked": "본문 대조(드라이브 문서 H22_244 · H22_286) — 244장 p.1846 정맥 긴장도가 정맥 용량과 전부하를 정한다; p.1850 박출량의 세 결정 요인(전부하 · 후부하 · 수축력), 최적 근절 길이 약 2.2 μm, 스탈링 법칙(수축력은 이완기말 길이 — 생체에서는 이완기말 용적 — 에 따른다), 박출량은 전부하에 비례 · 후부하에 반비례, 수축력이 떨어지면 정상 또는 높은 이완기말 용적에서도 박출량이 준다, 기능 곡선의 이동; p.1851 후부하(라플라스 법칙), 혈관 확장제로 후부하가 줄면 심박출량이 는다, 혈액량 감소 · 심방 수축 상실은 보상 기전으로 견딘다; p.1852 표 244-2 박출량 결정 요인 · 286장 p.2118 니트로글리세린은 전부하를 낮춰 산소 요구를 줄인다, 수축기 < 90 mmHg · 우심실 경색 의심이면 질산염을 피한다, 모르핀의 정맥 고임이 심박출 · 혈압을 떨어뜨린다; p.2123 하벽 경색의 약 1/3 에 우심실 괴사, 목정맥 확장 · 쿠스마울 징후, 치료는 우심실 전부하를 지키는 수액",
    "doi": "",
    "pmid": "",
    "verified": "text",
    "year": "2025",
    "checkedAt": "2026-11-27",
    "url": ""
   }
  ],
  "checks": [
   {
    "q": "수축력이 떨어진 심실의 박출량이 정맥 확장제에 더 민감한 이유는?",
    "a": "기능 곡선이 아래로 처져 같은 박출량에 더 큰 이완기말 용적이 필요하므로, 전부하가 조금만 줄어도 박출량이 크게 떨어진다."
   },
   {
    "q": "우심실 경색에서 수액이 치료인 이유는?",
    "a": "다친 우심실은 들어온 피만큼만 내보내므로 전부하를 늘려야 폐 순환과 좌심 충만이 유지된다."
   }
  ],
  "variants": [
   {
    "id": "cn.physio.ventricular-preload.frank-starling#v1",
    "context": "단서를 바꿔 답이 바뀌는 변형 — 폐울혈이 있는 좌심부전",
    "stem": "64세 남자가 2시간 전부터 가슴이 조이고 숨이 차서 왔다. 혈압 148/92 mmHg, 맥박 104회/분, 산소포화도 89 % 이다. 양쪽 폐 아래쪽에 수포음이 들리고 목정맥은 약간 확장되어 있다. 심전도에서 V1~V4 의 ST 분절이 올라가 있고 흉부 X선에서 폐울혈이 보인다. 이 환자에게 정맥 내 니트로글리세린이 증상을 덜어 주는 주된 혈역학 기전은?",
    "options": [
     "방실결절 전도를 늦춰 이완기 충만 시간을 늘린다",
     "심근 칼슘 유입을 늘려 수축력을 높인다",
     "정맥 용량을 늘려 좌심실 전부하와 폐모세혈관 압력을 낮춘다",
     "동방결절을 억제해 심박수를 늦춘다",
     "순환 혈액량을 늘려 박출량을 높인다"
    ],
    "answer": 3,
    "explanation": "이 환자는 폐 수포음 · 폐울혈로 좌심 충만 압력이 이미 높다. 니트로글리세린은 정맥을 넓혀 전부하를 낮추고 산소 요구를 줄인다 [[harrison-22: 286장 p.2118]]. 원래 상황처럼 하벽 경색 · 저혈압 · 맑은 폐의 우심실 경색이었다면 다친 우심실이 전부하에 기대므로 같은 작용이 혈압을 무너뜨려 질산염을 피한다 [[harrison-22: 286장 p.2118]] — 같은 약이 전부하의 위치에 따라 이득도 해도 된다.",
    "of": "",
    "changed": "하벽 경색 · 목정맥 확장 · 맑은 폐 대신 전벽 경색 · 폐 수포음 · 산소포화도 저하 · 혈압 정상을 주었다 → 좌심 충만 압력이 이미 높아 전부하를 줄이는 것이 이득이 되고, 정답이 「정맥을 넓혀 전부하를 줄인다」로 바뀐다",
    "flip": true
   }
  ],
  "figures": [],
  "diagramTitle": "",
  "geo": null,
  "steps": [],
  "questions": [],
  "hasErrors": false
 },
 "cn.physio.ventricular-repolarization.long-qt": {
  "id": "cn.physio.ventricular-repolarization.long-qt",
  "title": "심실 재분극 — 칼륨 전류가 줄면 QT 가 길어진다",
  "objective": "심실 활동전위의 3기 재분극을 IKr·IKs 가 끝낸다는 것으로 QT 간격을 설명하고, 칼륨 전류 감소(유전·약물·저칼륨)나 나트륨 전류 지연이 QT 를 늘려 조기후탈분극 → 토르사드를 일으키는 경로와 유전형별 방아쇠의 차이를 설명한다",
  "objectiveKind": "기전",
  "condition": "QT 연장과 토르사드 드 푸앵트의 이온 기전(선천·후천 QT연장증후군)",
  "topic": "Physiology",
  "seeAlso": [
   "Cardiology",
   "Pharmacology"
  ],
  "version": 1,
  "updated": "2026-11-24",
  "reviewStatus": "unreviewed",
  "hash": "62b152b80bed53eb",
  "summary": [
   "결론: QT 는 심실 활동전위 길이이고, 3기 재분극을 끝내는 IKr·IKs 가 줄면 QT 가 길어진다.",
   "시험 단서: 운동·수영 중 실신 + 긴 QTc = LQT1(IKs, KCNQ1), 소리·감정 = LQT2(IKr, KCNH2), 수면 중 = LQT3(INa, SCN5A).",
   "왜: 길어진 2~3기에 조기후탈분극(early afterdepolarization)이 생기고, 재분극이 고르지 않은 심실에서 토르사드가 된다.",
   "QT 를 늘리는 약 대부분은 IKr 을 막는다 — Ⅲ군·IA군 항부정맥제, 마크롤라이드, 항정신병약, 메타돈."
  ],
  "slots": [
   {
    "kind": "conclusion",
    "label": "핵심 결론",
    "text": "QT 는 심실 활동전위 길이이고, 3기 재분극을 끝내는 IKr·IKs 가 줄면 QT 가 길어진다.",
    "raw": "결론:",
    "groups": [
     {
      "lead": "",
      "items": [
       "QT 는 심실 활동전위 길이이고, 3기 재분극을 끝내는 IKr·IKs 가 줄면 QT 가 길어진다."
      ]
     }
    ],
    "html": "QT 는 심실 활동전위 길이이고, 3기 재분극을 끝내는 IKr·IKs 가 줄면 QT 가 길어진다."
   },
   {
    "kind": "cue",
    "label": "발문 단서",
    "text": "운동·수영 중 실신 + 긴 QTc = LQT1(IKs, KCNQ1), 소리·감정 = LQT2(IKr, KCNH2), 수면 중 = LQT3(INa, SCN5A).",
    "raw": "시험 단서:",
    "groups": [
     {
      "lead": "",
      "items": [
       "운동·수영 중 실신 + 긴 QTc = LQT1(IKs, KCNQ1)",
       "소리·감정 = LQT2(IKr, KCNH2)",
       "수면 중 = LQT3(INa, SCN5A)."
      ]
     }
    ],
    "html": "운동·수영 중 실신 + 긴 QTc = LQT1(IKs, KCNQ1), 소리·감정 = LQT2(IKr, KCNH2), 수면 중 = LQT3(INa, SCN5A)."
   },
   {
    "kind": "why",
    "label": "왜 이 판단인가",
    "text": "길어진 2~3기에 조기후탈분극(early afterdepolarization)이 생기고, 재분극이 고르지 않은 심실에서 토르사드가 된다.",
    "raw": "왜:",
    "groups": [
     {
      "lead": "",
      "items": [
       "길어진 2~3기에 조기후탈분극(early afterdepolarization)이 생기고, 재분극이 고르지 않은 심실에서 토르사드가 된다."
      ]
     }
    ],
    "html": "길어진 2~3기에 조기후탈분극(early afterdepolarization)이 생기고, 재분극이 고르지 않은 심실에서 토르사드가 된다."
   },
   {
    "kind": "more",
    "label": "",
    "text": "QT 를 늘리는 약 대부분은 IKr 을 막는다 — Ⅲ군·IA군 항부정맥제, 마크롤라이드, 항정신병약, 메타돈.",
    "raw": "",
    "groups": [
     {
      "lead": "",
      "items": [
       "QT 를 늘리는 약 대부분은 IKr 을 막는다 — Ⅲ군·IA군 항부정맥제, 마크롤라이드, 항정신병약, 메타돈."
      ]
     }
    ],
    "html": "QT 를 늘리는 약 대부분은 IKr 을 막는다 — Ⅲ군·IA군 항부정맥제, 마크롤라이드, 항정신병약, 메타돈."
   }
  ],
  "issues": {
   "none": true,
   "ref": "대조: 해리슨 250장 p.1910–1913 · 262장 p.1969–1970",
   "items": []
  },
  "layer": "basic",
  "discipline": "physiology",
  "roots": [],
  "rootsNone": "",
  "rootSupports": [
   "cn.cardio.long-qt-syndrome.first-line-drug"
  ],
  "outline": "physio.cardiac",
  "order": 2,
  "series": [],
  "examPoints": {},
  "checklists": [],
  "sections": [
   {
    "title": "정상 — 3기 재분극이 QT 의 끝을 정한다",
    "deep": false,
    "html": "<p>심실 활동전위의 각 시기가 표면 심전도에 그대로 찍힌다 — 0기(나트륨 전류의 빠른 상승)는 QRS, 1~2기는 ST 분절, 3기 재분극은 T 파다 <sup>[1 250장 p.1910]</sup>. 2기 고평부는 들어오는 L형 칼슘 전류와 나가는 칼륨 전류의 균형이고, 칼슘 전류가 꺼진 뒤 <strong>지연 정류 칼륨 전류 IKr(KCNH2/HERG)·IKs(KCNQ1)</strong> 가 계속 열려 3기를 끝낸다 <sup>[1 250장 p.1911]</sup>. 그래서 QT 간격은 심실 활동전위 길이의 표면 지표다. 두 전류가 서로를 보완해 하나가 약해져도 다른 하나가 재분극을 끝내는 여유를 재분극 예비력(repolarization reserve)이라 부른다.</p>",
    "issue": false
   },
   {
    "title": "고장 — 재분극 예비력이 깎이면",
    "deep": false,
    "html": "<ul>\n<li>칼륨 통로를 늦게 닫거나 약하게 만드는 변이가 선천 QT연장증후군의 대부분이다 <sup>[1 250장 p.1911]</sup>. 세 유형이 80~90 %이고 깎이는 전류가 달라 방아쇠가 다르다(표) <sup>[1 262장 p.1970]</sup>.</li>\n<li>LQT3 은 반대 방향 — 나트륨 통로가 제때 닫히지 않아 고평부에 들어오는 전류가 남는다 <sup>[1 262장 p.1970]</sup>. 심박이 느릴수록 고평부가 길어 수면 중 사건이 난다.</li>\n<li>IKs 는 교감 자극(β 수용체 → cAMP)으로 커져 빠른 심박에서 활동전위를 줄이는 전류다. 이것이 없는 LQT1 은 운동 중 QT 가 제대로 짧아지지 못해 운동·수영이 방아쇠가 된다.</li>\n<li>후천형은 같은 통로를 바깥에서 누른다 — 칼륨 재분극 전류를 막는 약(소탈롤·도페틸라이드·이부틸라이드, 에리트로마이신, 할로페리돌, 메타돈), 저칼륨·저마그네슘·저칼슘, 서맥 <sup>[1 262장 p.1969–1970]</sup>. 유전 변이가 있으면 같은 약에도 더 쉽게 길어진다.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "소견으로 — 조기후탈분극에서 토르사드로",
    "deep": false,
    "html": "<ul>\n<li>2~3기가 길어지면 그 사이 칼슘 통로가 다시 열려 <strong>조기후탈분극(EAD)</strong> 이 생기고, 세포 안 칼슘 부하가 이를 돕는다 <sup>[1 250장 p.1913]</sup>.</li>\n<li>QT 연장이 심실마다 고르지 않으면 EAD 가 만든 박동이 비정상 파면을 퍼뜨려 QRS 축이 꼬이듯 바뀌는 다형 심실빈맥 — <strong>토르사드 드 푸앵트(torsades de pointes)</strong> 가 된다 <sup>[1 250장 p.1913]</sup>. 대개 저절로 멈춰 실신으로 끝나고, 지속되면 심실세동이 된다 <sup>[1 262장 p.1969]</sup>.</li>\n<li>후천형은 기외수축 → 보상 휴지 → 다음 박동의 QT 가 더 길어진 자리에 기외수축이 떨어지는 <strong>휴지 의존형(긴–짧은 간격)</strong> 으로 시작한다 <sup>[1 262장 p.1969]</sup>.</li>\n<li>4기에 생기는 <strong>지연후탈분극(DAD)</strong> 은 다른 기전이다 — 세포 안 칼슘 과부하(디기탈리스 독성 · 허혈 · 카테콜아민)로 양방향 심실빈맥을 만들고 QT 와 무관하다 <sup>[1 250장 p.1913]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "임상 판단으로 — 어느 전류를 어떻게 돕나",
    "deep": false,
    "html": "<ul>\n<li>선천형(특히 LQT1·LQT2)의 예방은 교감 방아쇠를 끊는 비선택 베타차단제(나돌롤·프로프라놀롤)이고, 모든 유형에서 QT 를 늘리는 약(대부분 IKr 차단)을 피한다 <sup>[1 262장 p.1970]</sup>. 단계별 선택·위험도는 임상 정리본 「선천 QT연장증후군 — 1차 약은 비선택 베타차단제」.</li>\n<li>후천형의 급성 토르사드는 휴지 의존형이라 정맥 마그네슘, 그래도 반복되면 심박을 100~120회/분으로 올려(이소프로테레놀·조율) 휴지를 없애고, 원인 약·전해질을 바로잡는다 <sup>[1 262장 p.1969]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "시험 쟁점 — 충돌·맥락·새 근거",
    "deep": false,
    "html": "<ul>\n<li>해당 없음(대조: 해리슨 250장 p.1910–1913 · 262장 p.1969–1970)</li>\n</ul>",
    "issue": true
   }
  ],
  "tables": [
   {
    "title": "유전형 — 무엇이 줄고 언제 터지나",
    "columns": [
     "유형",
     "유전자 · 전류",
     "사건이 나는 때"
    ],
    "rows": [
     [
      "LQT1",
      "KCNQ1 · IKs 감소",
      "운동, 특히 수영"
     ],
     [
      "LQT2",
      "KCNH2 · IKr 감소",
      "갑작스러운 소리 · 감정"
     ],
     [
      "LQT3",
      "SCN5A · INa 비활성화 지연",
      "수면 중"
     ]
    ],
    "note": "세 유형이 선천 QT연장증후군의 80~90 % <sup>[1 262장 p.1970]</sup>"
   }
  ],
  "pitfalls": [
   {
    "contrast": "QT 연장 = 탈분극이 느린 것?",
    "point": "QT 는 QRS 시작부터 T 파 끝까지이고, 길어지는 몫은 대개 2기(ST 분절)·3기(T 파) — 재분극이다. 3기는 칼슘 전류가 꺼지고 IKr·IKs 가 계속 열려 끝나므로 이 칼륨 통로가 늦게 닫히거나 약해지면 QT 가 는다 <sup>[1 250장 p.1910–1911]</sup>. QRS 가 넓어지는 것(탈분극·전도 지연)과 다르다.",
    "exception": "",
    "cites": ""
   },
   {
    "contrast": "토르사드의 방아쇠 — 빠른 심박 vs 느린 심박",
    "point": "후천 QT 연장의 토르사드는 기외수축 뒤 긴 휴지(긴–짧은 간격)에서 시작하는 휴지 의존형이고 서맥·저칼륨·저마그네슘이 거든다 — 그래서 급성기엔 마그네슘과 심박 올리기(이소프로테레놀·조율 100~120회/분)가 듣는다 <sup>[1 262장 p.1969]</sup>. 반면 LQT1 은 운동(특히 수영) 중에 사건이 나 비선택 베타차단제가 예방약이다 <sup>[1 262장 p.1970]</sup>.",
    "exception": "",
    "cites": ""
   }
  ],
  "diagramNotes": [],
  "criteria": [],
  "sources": [
   {
    "id": "harrison-22",
    "org": "McGraw Hill",
    "title": "Harrison's Principles of Internal Medicine, 22nd ed.",
    "kind": "textbook",
    "citation": "Loscalzo J, Fauci AS, Kasper DL, et al (eds). Harrison's Principles of Internal Medicine, 22e. 250장 Principles of Clinical Cardiac Electrophysiology p.1910–1913; 262장 Polymorphic Ventricular Tachycardia and Ventricular Fibrillation p.1969–1970",
    "checked": "본문 대조(드라이브 문서 H22_250 · H22_262) — p.1910–1911 그림 250-1 활동전위 0~4기와 심전도 대응(0기 QRS, 1~2기 ST, 3기 T), 2기 고평부 = 칼륨 재분극 전류와 칼슘 전류의 균형, 3기 = 칼슘 전류 불활성화 + IKr·IKs 지속, IKr = KCNH2(HERG)·IKs = KCNQ1, 칼륨 통로를 늦게 닫는 변이가 선천 QT 연장; p.1913 조기후탈분극 2~3기·세포 안 칼슘 부하가 돕고 불균일 QT 연장에서 토르사드, QT 연장 약·저칼륨·저마그네슘·서맥, 지연후탈분극 4기(디기탈리스·허혈·카테콜아민, 양방향 VT), 표 250-1; p.1969 후천 QT 연장 휴지 의존형 시작, 칼륨 재분극 전류를 막는 약(소탈롤·도페틸라이드·이부틸라이드·에리트로마이신·할로페리돌·메타돈), 마그네슘 1~2 g·이소프로테레놀/조율 100~120회/분; p.1970 표 262-1 LQT1 IKs(KCNQ1)·LQT2 IKr(KCNH2)·LQT3 INa 비활성화 지연(SCN5A) 80~90 %, LQT1 운동·수영·LQT2 소리·감정·LQT3 수면, 비선택 베타차단제(나돌롤·프로프라놀롤)",
    "doi": "",
    "pmid": "",
    "verified": "text",
    "year": "2025",
    "checkedAt": "2026-11-24",
    "url": ""
   }
  ],
  "checks": [
   {
    "q": "IKr 차단제가 QT 를 늘리는 이유는?",
    "a": "3기 재분극을 끝내는 칼륨 유출이 줄어 활동전위가 길어지고, 그 길이가 표면 심전도의 QT 이기 때문이다."
   },
   {
    "q": "조기후탈분극과 지연후탈분극은 활동전위의 어느 시기에 생기나?",
    "a": "조기후탈분극은 2~3기(QT 연장 → 토르사드), 지연후탈분극은 4기(세포 안 칼슘 과부하 — 디기탈리스 독성 · 양방향 심실빈맥)."
   }
  ],
  "variants": [
   {
    "id": "cn.physio.ventricular-repolarization.long-qt#v1",
    "context": "단서를 바꿔 답이 바뀌는 변형 — 소리 · 감정 방아쇠",
    "stem": "17세 여자가 새벽에 휴대전화 알람 소리에 깬 직후 쓰러졌다가 1분 만에 깨어났다. 전에도 크게 놀랐을 때 비슷한 일이 있었다. 복용 약은 없고 혈청 칼륨·마그네슘은 정상이다. 12유도 심전도에서 QTc 는 510 ms 이고 T 파는 낮고 갈라져 있다. 이 환자에서 기능이 줄어든 것으로 가장 가능성이 높은 것은?",
    "options": [
     "4기 내향 정류 칼륨 전류(IK1)",
     "1기 일과성 외향 칼륨 전류(Ito)",
     "3기 재분극의 느린 지연 정류 칼륨 전류(IKs)",
     "0기 나트륨 전류의 비활성화",
     "3기 재분극의 빠른 지연 정류 칼륨 전류(IKr)"
    ],
    "answer": 5,
    "explanation": "갑작스러운 소리·감정에 사건이 나는 것은 LQT2 이고, KCNH2 변이로 IKr 이 줄어 3기 재분극이 늦어진다 [[harrison-22: 262장 p.1970]]. 운동·수영 중이었다면 IKs(KCNQ1, LQT1 — A), 수면 중이었다면 나트륨 전류 비활성화 지연(SCN5A, LQT3)이 답이다. 나트륨 전류는 비활성화가 늦어지는 것이지 기능이 줄어든 것이 아니어서 C 는 방향이 반대다. IK1 은 안정 막전위를, Ito 는 1기를 정하고 Ito 이상은 브루가다 증후군 쪽이다.",
    "of": "",
    "changed": "운동 중 실신 대신 새벽 알람 소리에 놀라 쓰러진 병력과 T 파가 낮고 갈라진 모양을 주었다 → 깎인 전류가 IKs 에서 IKr 로 바뀌어 답이 KCNH2(IKr) 가 된다",
    "flip": true
   }
  ],
  "figures": [],
  "diagramTitle": "",
  "geo": null,
  "steps": [],
  "questions": [],
  "hasErrors": false
 },
 "cn.physio.vestibulo-ocular-reflex.head-impulse": {
  "id": "cn.physio.vestibulo-ocular-reflex.head-impulse",
  "title": "전정안반사 — 한쪽이 꺼지면 머리 충동에 눈이 따라간다",
  "objective": "양쪽 미로의 긴장성 입력 균형과 전정안반사(VOR)로, 한쪽 말초 전정 손상이 지속성 어지럼·한 방향 안진·비정상 머리 충동 검사를 만들고 소뇌·뇌간 병변은 반사를 남긴 채 방향이 바뀌는 안진을 만드는 이유를 설명한다",
  "objectiveKind": "기전",
  "condition": "전정안반사와 전정 비대칭(vestibulo-ocular reflex, vestibular asymmetry)",
  "topic": "Physiology",
  "seeAlso": [
   "Neurology",
   "Otolaryngology"
  ],
  "version": 1,
  "updated": "2026-11-25",
  "reviewStatus": "unreviewed",
  "hash": "577623f93c574d37",
  "summary": [
   "결론: 머리 충동 검사가 비정상이면 반사 고리의 말초(미로·전정신경)가 꺼진 것이고, 정상이면 말초 손상이 아니다.",
   "시험 단서: 가만히 있어도 계속되는 어지럼 + 안진, 한쪽으로 빠르게 머리를 돌릴 때 교정 단속운동(catch-up saccade).",
   "왜: 양쪽 미로의 쉬는 신호가 서로 상쇄되다가 한쪽이 꺼지면 뇌는 머리가 계속 도는 것으로 읽는다.",
   "양쪽이 함께 꺼지면 비대칭이 없어 어지럼 대신 불균형·동요시(oscillopsia)가 생긴다."
  ],
  "slots": [
   {
    "kind": "conclusion",
    "label": "핵심 결론",
    "text": "머리 충동 검사가 비정상이면 반사 고리의 말초(미로·전정신경)가 꺼진 것이고, 정상이면 말초 손상이 아니다.",
    "raw": "결론:",
    "groups": [
     {
      "lead": "",
      "items": [
       "머리 충동 검사가 비정상이면 반사 고리의 말초(미로·전정신경)가 꺼진 것이고, 정상이면 말초 손상이 아니다."
      ]
     }
    ],
    "html": "머리 충동 검사가 비정상이면 반사 고리의 말초(미로·전정신경)가 꺼진 것이고, 정상이면 말초 손상이 아니다."
   },
   {
    "kind": "cue",
    "label": "발문 단서",
    "text": "가만히 있어도 계속되는 어지럼 + 안진, 한쪽으로 빠르게 머리를 돌릴 때 교정 단속운동(catch-up saccade).",
    "raw": "시험 단서:",
    "groups": [
     {
      "lead": "",
      "items": [
       "가만히 있어도 계속되는 어지럼 + 안진",
       "한쪽으로 빠르게 머리를 돌릴 때 교정 단속운동(catch-up saccade)."
      ]
     }
    ],
    "html": "가만히 있어도 계속되는 어지럼 + 안진, 한쪽으로 빠르게 머리를 돌릴 때 교정 단속운동(catch-up saccade)."
   },
   {
    "kind": "why",
    "label": "왜 이 판단인가",
    "text": "양쪽 미로의 쉬는 신호가 서로 상쇄되다가 한쪽이 꺼지면 뇌는 머리가 계속 도는 것으로 읽는다.",
    "raw": "왜:",
    "groups": [
     {
      "lead": "",
      "items": [
       "양쪽 미로의 쉬는 신호가 서로 상쇄되다가 한쪽이 꺼지면 뇌는 머리가 계속 도는 것으로 읽는다."
      ]
     }
    ],
    "html": "양쪽 미로의 쉬는 신호가 서로 상쇄되다가 한쪽이 꺼지면 뇌는 머리가 계속 도는 것으로 읽는다."
   },
   {
    "kind": "more",
    "label": "",
    "text": "양쪽이 함께 꺼지면 비대칭이 없어 어지럼 대신 불균형·동요시(oscillopsia)가 생긴다.",
    "raw": "",
    "groups": [
     {
      "lead": "",
      "items": [
       "양쪽이 함께 꺼지면 비대칭이 없어 어지럼 대신 불균형·동요시(oscillopsia)가 생긴다."
      ]
     }
    ],
    "html": "양쪽이 함께 꺼지면 비대칭이 없어 어지럼 대신 불균형·동요시(oscillopsia)가 생긴다."
   }
  ],
  "issues": {
   "none": true,
   "ref": "대조: 해리슨 22판 24장 p.162~164",
   "items": []
  },
  "layer": "basic",
  "discipline": "physiology",
  "roots": [],
  "rootsNone": "",
  "rootSupports": [
   "cn.neuro.acute-vestibular-syndrome.central-signs-mri"
  ],
  "outline": "physio.neuro",
  "order": 10,
  "series": [],
  "examPoints": {},
  "checklists": [],
  "sections": [
   {
    "title": "정상 — 양쪽 미로가 쉬는 신호를 상쇄한다",
    "deep": false,
    "html": "<p>반규관의 유모세포는 머리가 가만히 있어도 전정신경에 일정한 신호(긴장성 발화)를 보낸다. 머리가 한쪽으로 돌면 그쪽 신경 발화가 늘고 반대쪽은 줄어, 뇌간 전정핵은 <strong>양쪽의 차이</strong>를 머리 회전으로 읽는다. 전정안반사(vestibulo-ocular reflex, VOR)는 이 차이로 눈을 머리와 반대 방향으로 같은 크기만큼 돌려, 머리가 움직여도 시선이 표적에 머문다.</p>",
    "issue": false
   },
   {
    "title": "고장 — 한쪽이 꺼지면 머리가 도는 것으로 읽힌다",
    "deep": false,
    "html": "<p>한쪽 미로나 전정신경이 갑자기 꺼지면 가만히 있어도 양쪽 차이가 생겨 뇌는 머리가 계속 도는 것으로 읽는다 — 지속성 회전성 어지럼·구역·안진·불균형이다 <sup>[1 24장 p.162]</sup> <sup>[1 24장 p.163]</sup>. 양쪽이 함께 꺼지면 차이가 없어 어지럼은 없고, 머리가 움직일 때 시선을 붙잡지 못해 동요시와 어둠 속 불균형이 생긴다 <sup>[1 24장 p.164]</sup>. 결손이 천천히 생기면 중추가 그 비대칭을 보상한다 <sup>[1 24장 p.164]</sup>.</p>",
    "issue": false
   },
   {
    "title": "소견으로 — 머리 충동 검사와 안진이 생기는 이유",
    "deep": false,
    "html": "<ul>\n<li>머리 충동 검사: 약 20도의 빠른 회전에서 약한 쪽으로 돌리면 반사가 모자라 눈이 머리에 끌려가고, 표적으로 돌아오는 반대 방향 교정 단속운동이 보인다 <sup>[1 24장 p.163]</sup>.</li>\n<li>말초 안진: 건강한 쪽 우세로 눈이 손상 쪽으로 천천히 밀리고, 빠른 성분은 손상 반대쪽으로 뛴다. 시각 고정이 이 안진을 억제한다 <sup>[1 24장 p.163]</sup>.</li>\n<li>소뇌·뇌간 병변은 반사 고리의 말초를 건드리지 않아 머리 충동 검사가 정상이다. 대신 주시를 붙잡는 회로가 깨져 주시 방향마다 바뀌는 안진이 나온다 <sup>[1 24장 p.163]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "임상 판단으로 — 정상 반사가 중추를 가리킨다",
    "deep": false,
    "html": "<ul>\n<li>급성 지속성 어지럼에서 머리 충동 검사가 정상이면 말초 손상 가능성이 낮아 중추(뇌졸중)를 평가한다 — 임상 판단은 「급성 전정 증후군 — 정상 머리 충동 검사는 중추다」.</li>\n<li>천천히 진행하는 한쪽 감각신경성 난청 + 손상 쪽 머리 충동 검사 이상은 소뇌교각 종양을 생각한다 <sup>[1 24장 p.164]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "시험 쟁점 — 충돌·맥락·새 근거",
    "deep": false,
    "html": "<ul>\n<li>해당 없음(대조: 해리슨 22판 24장 p.162~164)</li>\n</ul>",
    "issue": true
   }
  ],
  "tables": [
   {
    "title": "병변 자리에 따른 전정 소견",
    "columns": [
     "병변",
     "어지럼",
     "머리 충동 검사",
     "안진"
    ],
    "rows": [
     [
      "한쪽 말초, 갑자기",
      "지속성 회전성",
      "손상 쪽으로 돌릴 때 교정 단속운동",
      "한 방향, 손상 반대쪽으로 뜀"
     ],
     [
      "한쪽 말초, 천천히",
      "거의 없음(보상)",
      "손상 쪽 비정상",
      "뚜렷하지 않음"
     ],
     [
      "양쪽 말초",
      "없음 — 불균형·동요시",
      "양쪽 모두 비정상",
      "없음"
     ],
     [
      "소뇌·뇌간",
      "지속성일 수 있음",
      "정상",
      "방향이 바뀜·수직·주시로 안 줄어듦"
     ]
    ],
    "note": "<sup>[1 24장 p.163–164]</sup>"
   }
  ],
  "pitfalls": [
   {
    "contrast": "머리 충동 검사 정상 = 안심?",
    "point": "지속성 어지럼이 있는데 머리 충동 검사가 정상이면 반사 고리의 말초가 살아 있다는 뜻이라, 어지럼은 소뇌·뇌간 쪽에서 왔다고 본다 <sup>[1 24장 p.163]</sup>.",
    "exception": "",
    "cites": ""
   },
   {
    "contrast": "안진이 있으면 다 말초?",
    "point": "말초 손상의 안진은 한 방향이고 손상 반대쪽으로 빠른 성분이 뛰며 주시로 억제된다. 주시 방향에 따라 바뀌거나 순수 수직·회전형이거나 주시로 줄지 않으면 중추다 <sup>[1 24장 p.163]</sup>.",
    "exception": "",
    "cites": ""
   },
   {
    "contrast": "천천히 자라는 전정신경초종도 어지럼?",
    "point": "결손이 천천히 생기면 중추가 보상해 어지럼이 거의 없다 — 머리 충동 검사만 손상 쪽에서 비정상이다 <sup>[1 24장 p.164]</sup>.",
    "exception": "",
    "cites": ""
   }
  ],
  "diagramNotes": [],
  "criteria": [],
  "sources": [
   {
    "id": "harrison-22",
    "org": "McGraw Hill",
    "title": "Harrison's Principles of Internal Medicine, 22nd ed.",
    "kind": "textbook",
    "citation": "Harrison's Principles of Internal Medicine, 22e. 24장 Dizziness and Vertigo p.162–165",
    "checked": "본문 대조(드라이브 22판 장별 문서 H22_024) — p.162 급성 한쪽 손상은 양쪽 미로 입력의 갑작스러운 불균형으로 어지럼, 양쪽 손상은 불균형·동요시, 대칭적 양쪽 저하는 어지럼 없음 · p.163 머리 충동 검사(약 20도의 빠른 회전, VOR 결손 시 반대 방향 교정 단속운동, 한쪽·양쪽 결손 구별), 표 24-1(말초 안진은 한 방향·손상 반대쪽으로 뜀·주시로 억제, 방향이 바뀌는 안진·순수 수직/회전형은 중추, 지속성 어지럼에서 머리 충동 징후가 없으면 중추) · p.164 전정신경초종은 서서히 생겨 중추 보상으로 어지럼이 없고 손상 쪽 머리 충동 검사 비정상, 양쪽 저하는 양방향 비정상·어둠에서 불균형. 반규관 유모세포의 긴장성 발화와 양쪽 상쇄 기전 서술은 이 장에 없어 표준 생리로 두었다(전공 교과서 미대조)",
    "doi": "",
    "pmid": "",
    "verified": "text",
    "year": "2025",
    "checkedAt": "2026-11-25",
    "url": ""
   }
  ],
  "checks": [
   {
    "q": "오른쪽 전정신경염에서 머리를 오른쪽으로 빠르게 돌리면 눈은 어떻게 움직이는가?",
    "a": "오른쪽 반사가 약해 눈이 머리를 따라 오른쪽으로 끌려가고, 표적으로 돌아오려 왼쪽으로 교정 단속운동이 생긴다."
   },
   {
    "q": "양쪽 전정 기능이 함께 떨어진 환자에게 회전성 어지럼이 없는 이유는?",
    "a": "양쪽 입력이 함께 줄어 비대칭이 없기 때문이다 — 대신 어둠에서 불균형, 걸을 때 동요시가 생긴다."
   }
  ],
  "variants": [
   {
    "id": "cn.physio.vestibulo-ocular-reflex.head-impulse#v1",
    "context": "급성 지속성 어지럼, 머리 충동 검사 정상",
    "stem": "A 67-year-old man with hypertension and diabetes has had constant vertigo, nausea, and unsteadiness since he woke up 6 hours ago. He cannot sit without support. Nystagmus beats to the left on left gaze and to the right on right gaze. When the examiner rapidly rotates his head about 20 degrees to either side while he fixates on the examiner's nose, his eyes stay on the target without any corrective saccade. Hearing is normal. Which of the following best explains the head impulse finding?",
    "options": [
     "Otoconia displaced into the posterior semicircular canal",
     "Loss of tonic firing of the left vestibular nerve",
     "Loss of tonic firing of both vestibular nerves",
     "Endolymphatic hydrops of one labyrinth",
     "An intact labyrinth-to-vestibular-nerve limb of the vestibulo-ocular reflex"
    ],
    "answer": 5,
    "explanation": "A normal head impulse test means the peripheral limb of the vestibulo-ocular reflex (labyrinth and vestibular nerve) is working on both sides; a unilateral or bilateral nerve loss would produce catch-up saccades. Together with direction-changing gaze-evoked nystagmus and inability to sit, this points to a cerebellar or brainstem lesion. BPPV and Ménière's disease cause episodic, not constant, vertigo.",
    "of": "",
    "changed": "핵심 변형 — 지속성 어지럼에서 정상 머리 충동 검사가 뜻하는 반사 고리의 자리를 묻는다",
    "flip": false
   }
  ],
  "figures": [],
  "diagramTitle": "",
  "geo": null,
  "steps": [],
  "questions": [],
  "hasErrors": false
 },
 "cn.physio.vwf-multimer-processing.adamts13-cleavage": {
  "id": "cn.physio.vwf-multimer-processing.adamts13-cleavage",
  "title": "폰빌레브란트인자 가공 — 자르는 효소가 멈추면 혈소판이 붙는다",
  "objective": "내피세포가 내보낸 초거대 폰빌레브란트인자 다량체를 ADAMTS13 이 자르는 정상 과정과, 그 효소가 막혔을 때 혈소판 부착·응집·분열적혈구·정상 응고 검사가 함께 나오는 이유를 설명한다",
  "objectiveKind": "기전",
  "condition": "폰빌레브란트인자(von Willebrand factor, VWF) 다량체 가공과 ADAMTS13",
  "topic": "Physiology",
  "seeAlso": [
   "Hematology",
   "Emergency Medicine"
  ],
  "version": 1,
  "updated": "2026-12-01",
  "reviewStatus": "unreviewed",
  "hash": "2c0a7ab97bb068d2",
  "summary": [
   "결론: 지혈의 세기는 VWF 다량체의 크기로 조절되고, 그 크기를 ADAMTS13 이 잘라 정한다.",
   "시험 단서: 분열적혈구(schistocytes) + 혈소판감소 + 정상 PT · aPTT — ADAMTS13 활성 < 10 %.",
   "왜: 잘리지 않은 초거대 다량체가 흐르는 피 속에서 혈소판을 붙잡아 미세혈관 혈전을 만든다.",
   "응고인자는 소모되지 않아 PT · aPTT 가 정상이다 — 소모성 응고장애와 갈리는 자리."
  ],
  "slots": [
   {
    "kind": "conclusion",
    "label": "핵심 결론",
    "text": "지혈의 세기는 VWF 다량체의 크기로 조절되고, 그 크기를 ADAMTS13 이 잘라 정한다.",
    "raw": "결론:",
    "groups": [
     {
      "lead": "",
      "items": [
       "지혈의 세기는 VWF 다량체의 크기로 조절되고, 그 크기를 ADAMTS13 이 잘라 정한다."
      ]
     }
    ],
    "html": "지혈의 세기는 VWF 다량체의 크기로 조절되고, 그 크기를 ADAMTS13 이 잘라 정한다."
   },
   {
    "kind": "cue",
    "label": "발문 단서",
    "text": "분열적혈구(schistocytes) + 혈소판감소 + 정상 PT · aPTT — ADAMTS13 활성 < 10 %.",
    "raw": "시험 단서:",
    "groups": [
     {
      "lead": "",
      "items": [
       "분열적혈구(schistocytes) + 혈소판감소 + 정상 PT · aPTT — ADAMTS13 활성 &lt; 10 %."
      ]
     }
    ],
    "html": "분열적혈구(schistocytes) + 혈소판감소 + 정상 PT · aPTT — ADAMTS13 활성 &lt; 10 %."
   },
   {
    "kind": "why",
    "label": "왜 이 판단인가",
    "text": "잘리지 않은 초거대 다량체가 흐르는 피 속에서 혈소판을 붙잡아 미세혈관 혈전을 만든다.",
    "raw": "왜:",
    "groups": [
     {
      "lead": "",
      "items": [
       "잘리지 않은 초거대 다량체가 흐르는 피 속에서 혈소판을 붙잡아 미세혈관 혈전을 만든다."
      ]
     }
    ],
    "html": "잘리지 않은 초거대 다량체가 흐르는 피 속에서 혈소판을 붙잡아 미세혈관 혈전을 만든다."
   },
   {
    "kind": "more",
    "label": "",
    "text": "응고인자는 소모되지 않아 PT · aPTT 가 정상이다 — 소모성 응고장애와 갈리는 자리.",
    "raw": "",
    "groups": [
     {
      "lead": "",
      "items": [
       "응고인자는 소모되지 않아 PT · aPTT 가 정상이다 — 소모성 응고장애와 갈리는 자리."
      ]
     }
    ],
    "html": "응고인자는 소모되지 않아 PT · aPTT 가 정상이다 — 소모성 응고장애와 갈리는 자리."
   }
  ],
  "issues": {
   "none": true,
   "ref": "대조: 해리슨 22판 120장 p.924~925",
   "items": []
  },
  "layer": "basic",
  "discipline": "physiology",
  "roots": [],
  "rootsNone": "",
  "rootSupports": [
   "cn.heme.ttp.immediate-plasma-exchange"
  ],
  "outline": "physio.blood",
  "order": 5,
  "series": [],
  "examPoints": {},
  "checklists": [],
  "sections": [
   {
    "title": "정상 — 큰 다량체를 잘라 지혈의 세기를 맞춘다",
    "deep": false,
    "html": "<p>내피세포는 폰빌레브란트인자를 초고분자량 다량체로 분비한다. 다량체가 클수록 손상된 혈관벽에서 혈소판을 잘 붙잡으므로, 그대로 두면 지혈이 과해진다. 혈장 금속단백분해효소 ADAMTS13 이 이 다량체를 작은 다량체로 잘라 정상 범위로 맞춘다 <sup>[1 120장 p.925]</sup>. 흐르는 피의 전단력이 다량체를 펼쳐 자를 자리를 내놓기 때문에, 가공은 혈류가 빠른 미세혈관에서 특히 중요하다(전공 교과서 미대조).</p>",
    "issue": false
   },
   {
    "title": "고장 — 가위가 멈추면",
    "deep": false,
    "html": "<p>ADAMTS13 에 대한 자가항체(또는 선천 결핍)로 효소가 일하지 못하면 초고분자량 다량체가 혈장에 남는다 <sup>[1 120장 p.925]</sup>. 남은 다량체는 손상이 없는 혈관에서도 혈소판을 붙잡아 응집시키고, 그 결과가 미세혈관의 혈소판 혈전이다. 효소가 아예 없는 사람도 증상은 발작적으로만 생기므로, 효소 결핍은 필요 조건이고 발병에는 내피 자극 같은 두 번째 요인이 더 있어야 한다 <sup>[1 120장 p.925]</sup>.</p>",
    "issue": false
   },
   {
    "title": "소견으로 — 세 가지가 함께 오는 이유",
    "deep": false,
    "html": "<ul>\n<li><strong>혈소판감소</strong> — 혈소판이 미세혈전에 쓰여 줄어든다(생성 저하가 아니다).</li>\n<li><strong>분열적혈구와 용혈</strong> — 혈전으로 좁아진 혈관을 지나던 적혈구가 찢긴다. LDH · 비포합 빌리루빈이 오르고 합토글로빈이 줄며, 자가면역 용혈이 아니므로 직접 항글로불린검사는 음성이다 <sup>[1 120장 p.924]</sup>.</li>\n<li><strong>정상 PT · aPTT</strong> — 소모되는 것은 혈소판이고 응고인자 · 피브리노겐은 아니다. 응고인자가 소모되는 파종혈관내응고에서는 PT(흔히 aPTT)가 늘어난다 <sup>[1 120장 p.924]</sup>.</li>\n<li><strong>장기 증상</strong> — 뇌 · 신장 · 심장의 미세혈관이 막혀 신경 증상 · 신기능 저하가 온다.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "임상 판단으로 — 이 기전이 가르는 선택",
    "deep": false,
    "html": "<ul>\n<li>원인이 「효소를 막는 항체 + 남은 다량체」라 혈장교환이 항체를 빼고 효소를 채우는 두 일을 한꺼번에 한다 <sup>[1 120장 p.925]</sup>.</li>\n<li>혈소판은 소모되고 있으므로, 생명을 위협하는 출혈이 없으면 수혈로 채우지 않는다.</li>\n<li>ADAMTS13 활성 &lt; 10 % 가 진단적이지만, 결과를 기다리는 동안 혈전은 계속 생긴다 — 치료 시작은 검사 결과보다 앞선다 <sup>[1 120장 p.925]</sup>.</li>\n</ul>",
    "issue": false
   },
   {
    "title": "시험 쟁점 — 충돌·맥락·새 근거",
    "deep": false,
    "html": "<ul>\n<li>해당 없음(대조: 해리슨 22판 120장 p.924~925)</li>\n</ul>",
    "issue": true
   }
  ],
  "tables": [
   {
    "title": "ADAMTS13 이 막히면 무엇이 어떻게 되나",
    "columns": [
     "단계",
     "결과"
    ],
    "rows": [
     [
      "초거대 다량체가 남는다",
      "혈소판 부착·응집 → 미세혈관 혈전 <sup>[1 120장 p.925]</sup>"
     ],
     [
      "혈소판이 혈전에 쓰인다",
      "혈소판감소(소모성)"
     ],
     [
      "적혈구가 좁아진 혈관을 지난다",
      "분열적혈구 · LDH·비포합 빌리루빈 상승 · 합토글로빈 감소 <sup>[1 120장 p.924]</sup>"
     ],
     [
      "응고인자·피브리노겐은 그대로",
      "PT · aPTT 정상 <sup>[1 120장 p.924]</sup>"
     ]
    ],
    "note": ""
   }
  ],
  "pitfalls": [
   {
    "contrast": "다량체가 크면 지혈에 좋다?",
    "point": "VWF 는 클수록 혈소판을 잘 붙인다. 그래서 정상에서도 초거대 다량체는 분비된 뒤 바로 잘려 나간다 — 남으면 지혈이 아니라 혈전이 된다 <sup>[1 120장 p.925]</sup>.",
    "exception": "",
    "cites": ""
   },
   {
    "contrast": "효소가 없으면 늘 발병한다?",
    "point": "ADAMTS13 이 선천적으로 없는 사람도 발작적으로만 증상이 생긴다(첫 임신 등) — 효소 결핍 하나로는 부족하고 내피 자극 같은 두 번째 요인이 필요하다 <sup>[1 120장 p.925]</sup>.",
    "exception": "",
    "cites": ""
   },
   {
    "contrast": "혈소판이 줄었으니 만들지 못한 것?",
    "point": "여기서 혈소판은 미세혈전에 쓰여 줄어든 것이다(소모). 그래서 수혈한 혈소판도 같은 혈전의 재료가 된다.",
    "exception": "",
    "cites": ""
   }
  ],
  "diagramNotes": [],
  "criteria": [
   {
    "id": "adamts13",
    "name": "ADAMTS13 활성 기준",
    "kind": "진단 기준",
    "population": "미세혈관병성 용혈빈혈 환자",
    "statement": "ADAMTS13 활성 < 10 % [[harrison-22: 120장 p.925]]",
    "source": "harrison-22",
    "basis": "current",
    "exams": [
     "usmle",
     "kmle"
    ]
   }
  ],
  "sources": [
   {
    "id": "harrison-22",
    "org": "McGraw Hill",
    "title": "Harrison's Principles of Internal Medicine, 22nd ed.",
    "kind": "textbook",
    "citation": "Loscalzo J, Fauci AS, Kasper DL, et al (eds). Harrison's Principles of Internal Medicine, 22e. 120장 Disorders of Platelets and Vessel Wall p.921–928",
    "checked": "본문 대조(드라이브 22판 장별 문서 H22_120) — p.924: 혈전성 미세혈관병증의 정의(혈소판감소 + 도말의 분열적혈구 + 용혈 증거: LDH·비포합 빌리루빈 상승, 합토글로빈 감소 + 미세혈관 혈전), 파종혈관내응고에서는 응고인자·피브리노겐 소모로 PT(흔히 aPTT) 연장, PT·aPTT 는 TTP·HUS 에서 특징적으로 정상. p.925 Fig.120-4 와 본문: 내피세포가 만든 초고분자량 VWF 다량체를 혈장 금속단백분해효소 ADAMTS13 이 작은 다량체로 가공하고, 효소가 억제되면 초고분자량 다량체가 혈소판 응집·혈전을 일으킨다; 선천 결핍자도 첫 임신 등 발작적으로만 발병해 효소 결핍만으로는 충분하지 않다; ADAMTS13 활성 < 10 % 는 진단적",
    "doi": "",
    "pmid": "",
    "verified": "text",
    "year": "2025",
    "checkedAt": "2026-12-01",
    "url": ""
   }
  ],
  "checks": [],
  "variants": [
   {
    "id": "cn.physio.vwf-multimer-processing.adamts13-cleavage#v1",
    "context": "같은 기전을 검사 소견으로 묻는다",
    "stem": "38세 여자가 3일 전부터 열이 나고 말이 어눌해져 왔다. 혈압 128/76 mmHg, 체온 38.1 ℃ 이다. 혈색소 8.4 g/dL, 혈소판 18,000/μL, LDH 980 U/L, 합토글로빈 감소, 직접 항글로불린검사 음성이고 말초혈액도말에 분열적혈구가 보인다. 프로트롬빈시간과 활성화부분트롬보플라스틴시간은 정상이다. 이 환자에서 혈소판이 줄어든 기전은?",
    "options": [
     "초거대 폰빌레브란트인자 다량체에 의한 혈소판 응집과 소모",
     "골수 거핵세포 생성 저하",
     "항혈소판 자가항체에 의한 비장 내 파괴",
     "응고인자와 피브리노겐의 전신 소모",
     "비장 울혈에 의한 혈소판 격리"
    ],
    "answer": 1,
    "explanation": "분열적혈구 · 용혈 소견 · 혈소판감소에 PT · aPTT 가 정상이면 응고인자 소모(D)가 아니라 혈소판 혈전이 주인공인 혈전성 미세혈관병증이다. ADAMTS13 이 막혀 잘리지 않은 초거대 VWF 다량체가 혈소판을 붙잡아 응집시키고, 그 혈전에 혈소판이 쓰여 줄어든다 [[harrison-22: 120장 p.925]]. 생성 저하(B)나 자가항체(C)는 분열적혈구를 만들지 않고 직접 항글로불린검사도 음성이다.",
    "of": "",
    "changed": "",
    "flip": false
   }
  ],
  "figures": [],
  "diagramTitle": "",
  "geo": null,
  "steps": [],
  "questions": [],
  "hasErrors": false
 }
});
