// 자동 생성 파일 — 수정하지 마세요.
// 원본: content/ailab/paper-prep/*.md
//   → `python pipelines/export_research_web.py`로 재생성
window.MEDKOS_RESEARCH = {
 "generated": "2026-12-11",
 "stageOrder": [
  "idea",
  "literature",
  "protocol",
  "experiment",
  "writing",
  "submitted"
 ],
 "stages": {
  "idea": "가설 탐색",
  "literature": "문헌 정리",
  "protocol": "프로토콜 설계",
  "experiment": "실험 · 분석",
  "writing": "초고 작성",
  "submitted": "투고 · 수정"
 },
 "repoLabels": {
  "ecg-lab": "ehdbddl06001-ui/ecg-lab (실험 코드 분리)",
  "medkos": "MedKOS (유전체학 · 학습 통합)",
  "separate": "별도 실험 저장소 권장 (MedKOS엔 로드맵만)"
 },
 "tracks": [
  {
   "id": "paper-prep-01",
   "path": "content/ailab/paper-prep/paper-prep-01.md",
   "track": 1,
   "topic": "Medical Signal AI",
   "subtopic": "트랙 1 [Main] — 웨어러블(1·2유도) 심전도 지식 증류 & 다기관 Conformal Selective Prediction",
   "priority": "main",
   "stage": "protocol",
   "stageLabel": "프로토콜 설계",
   "pkRotation": "순환기내과 · 응급의학과 PK",
   "repoTarget": "ecg-lab",
   "repoLabel": "ehdbddl06001-ui/ecg-lab (실험 코드 분리)",
   "externalRepoUrl": "https://github.com/ehdbddl06001-ui/ecg-lab",
   "datasets": [
    "ptb-xl",
    "chapman-shaoxing",
    "mitdb"
   ],
   "datasetMeta": [
    {
     "key": "ptb-xl",
     "name": "PTB-XL 12-lead ECG",
     "modality": "ecg",
     "task": "심전도 진단 분류(다중 라벨)",
     "records": "21,837건 · 12유도 · 10초",
     "access": "open",
     "colabReady": true,
     "url": "https://physionet.org/content/ptb-xl/"
    },
    {
     "key": "chapman-shaoxing",
     "name": "Chapman-Shaoxing 12-lead ECG",
     "modality": "ecg",
     "task": "리듬 분류",
     "records": "10,646건 · 12유도",
     "access": "open",
     "colabReady": true,
     "url": "https://physionet.org/content/ecg-arrhythmia/"
    },
    {
     "key": "mitdb",
     "name": "MIT-BIH Arrhythmia",
     "modality": "ecg",
     "task": "부정맥 비트 분류",
     "records": "48건 · 2유도 · 30분",
     "access": "open",
     "colabReady": true,
     "url": "https://physionet.org/content/mitdb/"
    }
   ],
   "genomicsLinks": [],
   "targetJournals": [
    "IEEE Journal of Biomedical and Health Informatics (JBHI)",
    "Computers in Biology and Medicine",
    "npj Digital Medicine"
   ],
   "date": "2026-12-09",
   "updated": "2026-12-09",
   "tags": [
    "paper-prep",
    "main-track",
    "ecg",
    "conformal-prediction",
    "selective-prediction",
    "distillation",
    "domain-shift",
    "ecg-lab"
   ],
   "related": [
    "ailab-2026-0008",
    "ailab-2026-0010",
    "ailab-2026-0011",
    "ailab-2026-0012",
    "ailab-2026-0013",
    "ailab-2026-0014"
   ],
   "hypothesis": "12유도 심전도(`PTB-XL`) Teacher 모델의 진단 표현을 웨어러블 모사 단일·이중 유도(Lead I / Lead I+II) Student로 증류할 때, **Conformal Risk Control 기반 선택적 기권(Selective Abstention)**을 결합하면 병원·인구 코호트가 바뀌는 외부 평가(`Chapman-Shaoxing`, patient-wise `MIT-BIH`)에서도 전체 10~20% 불확실 판독만 전문의에게 보류하면서 고위험 부정맥의 위음성(False Negative)과 Risk–Coverage AUC를 유의미하게 낮출 수 있다.",
   "milestones": [
    {
     "step": 1,
     "title": "1. 질문 · Novelty 고정",
     "items": [
      "단순 부정맥 분류 AUROC 경쟁 대신 \"웨어러블 유도 축소 + 다기관 도메인 이동 + 안전한 기권(Abstention)\" 교차점으로 연구 질문 1문장 고정",
      "Primary Endpoint 확정: Risk–Coverage AUC (AURC), 80%/90% Coverage에서의 고위험군 FNR, 외부 코호트 ECE / Brier 점수",
      "Target Journal 2곳(IEEE JBHI, Computers in Biology and Medicine) 저자 규정·분량·체크리스트 확인"
     ]
    },
    {
     "step": 2,
     "title": "2. 문헌 · 연구 갭 정리",
     "items": [
      "`papers.html`에서 ECG 12→1/2유도 증류 및 Conformal/Selective Prediction 선행 논문 15편 이상 스크랩 및 `🏆 트랙에 담기` 완료",
      "선행 연구 갭 정리표 작성: \"유도 축소\" vs \"도메인 이동 보정\" vs \"선택적 기권\" 중 기존 연구가 동시에 다루지 못한 지점 증명",
      "Introduction용 3단 서사(임상 배경 → 웨어러블/도메인 이동 한계 → 본 연구의 기여 3가지) 골격 확정"
     ]
    },
    {
     "step": 3,
     "title": "3. 데이터 · 누수 방지 프로토콜",
     "items": [
      "`ecg-lab` 저장소에서 `PTB-XL`(21,837건) stratified patient-wise fold와 `Chapman-Shaoxing`(10,646건) · `MIT-BIH` DS1/DS2 분할 표 검증",
      "샘플링 레이트(100Hz/500Hz vs 360Hz), 기저선 표류(baseline wander) 필터링, 다중 코호트 진단 라벨 매핑(SCP-ECG ↔ SNOMED-CT/AAMI) 표준화 스펙 고정",
      "`AGENTS.md` 경계 준수: 모든 전처리·모델 실험 코드는 `ehdbddl06001-ui/ecg-lab`에만 두고 MedKOS에는 요약·URL만 기록"
     ]
    },
    {
     "step": 4,
     "title": "4. Baseline · Ablation 실측",
     "items": [
      "12유도 `PTB-XL` Teacher Baseline(Strodthoff benchmark `1D-ResNet` / `xresnet1d101`) 및 1·2유도 Student 단독 모델 학습(Colab)",
      "증류 Student + 불확실성 기법 비교 Ablation: Softmax Max-Prob vs MC-Dropout vs Deep Ensemble vs Temperature-Scaled Split/Adaptive Conformal Prediction",
      "독일(`PTB-XL`) → 중국(`Chapman-Shaoxing`) 및 `MIT-BIH` inter-patient 외부 코호트 Zero-shot · 소량 보정 평가 실행 및 결과 URL 연결"
     ]
    },
    {
     "step": 5,
     "title": "5. 통계 검정 · 그림/표",
     "items": [
      "Bootstrap 1,000회 95% 신뢰구간 + DeLong test(AUROC) + McNemar/paired bootstrap(Selective Risk 비교) 계산",
      "연령·성별·유도 수·심박수 구간별 서브그룹 민감도 분석 및 실패 사례 파형 시각화(Grad-CAM / Saliency 파형 오버레이)",
      "본문 핵심 그림 4종(아키텍처·증류 흐름, Risk–Coverage 곡선, 외부 코호트 Reliability Diagram, 사례 파형·기권 예시) 제작"
     ]
    },
    {
     "step": 6,
     "title": "6. 초고 작성 · 투고",
     "items": [
      "Methods(누수 방지·Conformal 정식화) → Results → Introduction → Discussion 순으로 영어 초고 작성",
      "TRIPOD+AI / CLAIM 보고 체크리스트 대조 및 재현 코드(`ecg-lab`) 정리·Tag 고정",
      "Cover Letter, Highlights, 권장 리뷰어 4인 목록 작성 후 투고"
     ]
    }
   ],
   "missions": [
    {
     "tag": "평일 15분",
     "text": "순환기/심전도 논문 2편을 `papers.html`에서 읽고 `🏆 트랙에 담기`로 이 트랙(`paper-prep-01`)에 2줄 메모와 함께 저장"
    },
    {
     "tag": "평일 15분",
     "text": "`PTB-XL` Teacher → Lead I / Lead I+II Student 중 **단일 유도(Lead I)**를 Main으로 할지 **이중 유도(Lead I+II)** 비교를 기본 매트릭스로 둘지 아래 스레드에 결정 답변 남기기"
    },
    {
     "tag": "평일 15분",
     "text": "`ailab-2026-0010`(MIT-BIH inter-patient `macro_f1: 0.3456`)과 `ailab-2026-0014`(PTB-XL 오픈 문제)을 훑고 라벨 하모니제이션에서 가장 까다로운 진단군 2개 메모하기"
    },
    {
     "tag": "주말 2시간",
     "text": "`ehdbddl06001-ui/ecg-lab` 세션에서 `PTB-XL` + `Chapman-Shaoxing` 공통 리듬/전도/ST-T 매핑 표 및 Experiment Spec Markdown 확정"
    }
   ],
   "decisions": [
    {
     "title": "Main 투고 1순위 트랙",
     "body": "본과 3학년 동안 실제 실험·코드·원고 완성의 주력 트랙을 트랙 1(ECG)로 고정한다(1주차 MIT-BIH `macro_f1` intra `0.8273` → inter `0.3456` 하락 실측에서 출발)."
    },
    {
     "title": "저장소 경계 엄수",
     "body": "실제 모델 학습 코드, 데이터 분할 스크립트, 실험 결과 JSON은 `ehdbddl06001-ui/ecg-lab`에만 두고, MedKOS에는 결정 사항 · 마일스톤 · 대화 스레드 · `ecg-lab` URL만 둔다."
    },
    {
     "title": "오픈 데이터 재현성",
     "body": "별도 IRB 심사 없이 바로 내려받을 수 있는 PhysioNet 공개 코호트(`PTB-XL`, `Chapman-Shaoxing`, `MIT-BIH`) 3종을 사용한다."
    }
   ],
   "issues": [
    {
     "title": "유도 조합 범위",
     "body": "웨어러블 대표로 `Lead I` 단독(애플워치형) vs `Lead I + II` 이중 유도(간이 패치형) 중 주 실험 구성을 어떻게 가져갈지 비교 필요 (`Lead I + II` 병행 ablation이 리뷰어 방어에 유리할 수 있음)."
    },
    {
     "title": "라벨 공간 통일 수준",
     "body": "`PTB-XL` 5개 superdiagnostic군 전체 vs 3개 코호트(`PTB-XL`, `Chapman-Shaoxing`, `MIT-BIH`) 교집합 부정맥/전도이상 공통 라벨 중 어느 쪽이 외부검증 N수와 임상 의미를 모두 살리는지 확인 필요."
    },
    {
     "title": "Conformal 보정용 소량 타겟 데이터 허용 여부",
     "body": "순수 Zero-shot(레이블 0개) vs 타겟 병원 100~300건 캘리브레이션(Labelled Calibration Set) 비교를 본 논문에 어디까지 넣을지 정해야 함."
    }
   ],
   "thread": [
    {
     "who": "Claude",
     "date": "2026-12-09",
     "md": "트랙 1을 본과 3학년 **Main 논문**으로 잡은 것은 아주 현실적인 선택입니다. 이미 MedKOS에 1주차 `MIT-BIH` 실측(`intra 0.8273` → `inter 0.3456`, [ailab-2026-0010](file:///c:/Users/user/work/medkos-daily/content/ailab/logs/ailab-2026-0010.md))과 2주차 `PTB-XL` 퀘스트([ailab-2026-0014](file:///c:/Users/user/work/medkos-daily/content/ailab/quests/ailab-2026-0014.md))가 있어 **백지에서 출발하지 않기 때문**입니다.\n\n제가 리뷰어 입장에서 지금 가장 먼저 고민하는 지점은 두 가지입니다. 첫째, `PTB-XL`은 5개 superdiagnostic(NORM/MI/STTC/CD/HYP) 중심이고 `Chapman-Shaoxing`·`MIT-BIH`는 부정맥·리듬 라벨 체계가 다릅니다. **리듬/부정맥 중심 공통 라벨**로 교차 검증을 깔끔하게 맞출지, 아니면 **PTB-XL 내 5군(유도 축소 + 캘리브레이션)**과 **부정맥 교차코호트(도메인 이동 + Conformal 기권)**를 Two-stage 실험으로 묶을지 설계가 중요합니다. 둘째, 임상 현장(순환기내과/응급실)에서 \"어떤 부정맥을 절대 놓치면 안 되는지\"를 Risk Weight에 반영할지 여부입니다.\n\n- 다음 대화까지 5분만 써서 답해 주세요:\n  1. 실제 임상 실습(또는 국시/USMLE 공부) 관점에서 **Smartwatch/단일 유도 ECG AI가 절대로 놓치면 안 된다(기권이든 확진이든 반드시 잡아야 한다)**고 생각하는 리듬/소견 2~3가지는 무엇인가요?\n  2. 외부 병원 데이터(`Chapman-Shaoxing`)를 검증할 때 **완전 Zero-shot** 결과만 보일까요, 아니면 **타겟 병원 소량(예: 200건) 보정 곡선**을 함께 비교하는 실험까지 넣는 쪽이 더 끌리나요?"
    }
   ],
   "resources": "- 실행 코드 저장소(경계 준수): [ehdbddl06001-ui/ecg-lab](https://github.com/ehdbddl06001-ui/ecg-lab)\n- 공개 데이터셋: [PTB-XL](https://physionet.org/content/ptb-xl/) · [Chapman-Shaoxing](https://physionet.org/content/ecg-arrhythmia/) · [MIT-BIH](https://physionet.org/content/mitdb/)\n- MedKOS 내부 출발점: `ailab-2026-0008`(1주차 intra 0.8273), `ailab-2026-0010`(inter 0.3456), `ailab-2026-0011`, `ailab-2026-0014`"
  },
  {
   "id": "paper-prep-02",
   "path": "content/ailab/paper-prep/paper-prep-02.md",
   "track": 2,
   "topic": "Medical Imaging Uncertainty",
   "subtopic": "트랙 2 [Sub] — 판독자 간 불일치(Aleatoric vs Epistemic) 기반 흉부 CT/X선 선택적 예측",
   "priority": "sub",
   "stage": "idea",
   "stageLabel": "가설 탐색",
   "pkRotation": "영상의학과 · 호흡기내과 PK",
   "repoTarget": "separate",
   "repoLabel": "별도 실험 저장소 권장 (MedKOS엔 로드맵만)",
   "externalRepoUrl": "",
   "datasets": [
    "lidc-idri",
    "chexpert",
    "nih-cxr14"
   ],
   "datasetMeta": [
    {
     "key": "lidc-idri",
     "name": "LIDC-IDRI (Lung CT)",
     "modality": "ct",
     "task": "폐결절 검출·분할",
     "records": "1,018 흉부 CT",
     "access": "open",
     "colabReady": false,
     "url": "https://www.cancerimagingarchive.net/collection/lidc-idri/"
    },
    {
     "key": "chexpert",
     "name": "CheXpert (Stanford)",
     "modality": "chest-xray",
     "task": "흉부질환 분류(불확실 라벨 포함)",
     "records": "224,316장 · 65,240명",
     "access": "registration",
     "colabReady": true,
     "url": "https://stanfordmlgroup.github.io/competitions/chexpert/"
    },
    {
     "key": "nih-cxr14",
     "name": "NIH ChestX-ray14",
     "modality": "chest-xray",
     "task": "흉부질환 14종 다중라벨 분류",
     "records": "112,120장 · 30,805명",
     "access": "open",
     "colabReady": true,
     "url": "https://nihcc.app.box.com/v/ChestXray-NIHCC"
    }
   ],
   "genomicsLinks": [],
   "targetJournals": [
    "Medical Image Analysis / MICCAI Workshop",
    "Radiology: Artificial Intelligence",
    "European Radiology"
   ],
   "date": "2026-12-09",
   "updated": "2026-12-09",
   "tags": [
    "paper-prep",
    "sub-track",
    "imaging",
    "uncertainty",
    "inter-rater",
    "lidc-idri",
    "chexpert",
    "selective-prediction"
   ],
   "related": [
    "ailab-2026-0001"
   ],
   "hypothesis": "`LIDC-IDRI`의 4인 판독자 다중 주석과 `CheXpert`의 `uncertain(-1)` 라벨을 다수결 0/1로 뭉개거나 버리지 않고 **판독자 분포(Aleatoric 모호함)와 모델 인식 부족(Epistemic 불확실성)을 Evidential/Soft-Label 구조로 분해**하면, 실제 임상 트리아지(\"즉시 판독 확정 / 단기 추적 CT / 전문의 이중 판독 회부\")의 의사결정 효율(Decision Curve & AURC)이 개선된다.",
   "milestones": [
    {
     "step": 1,
     "title": "1. 질문 · Novelty 고정",
     "items": [
      "\"다수결 라벨 붕괴 방지\" 및 \"Aleatoric vs Epistemic 분해에 따른 3-way 임상 트리아지\" 가설 정식화",
      "Clinical utility 지표 선정: Inter-rater Entropy와 예측 Aleatoric Entropy 간 상관(Spearman rho), Risk–Coverage AUC(AURC), Decision Curve Net Benefit",
      "Target 학회/저널(Radiology: AI, Medical Image Analysis, MICCAI Uncertainty Workshop) 수준 확인"
     ]
    },
    {
     "step": 2,
     "title": "2. 문헌 · 연구 갭 정리",
     "items": [
      "`papers.html`에서 `CheXpert` U-Ignore/U-Ones/Label Smoothing 비교 논문 및 `LIDC-IDRI` multi-annotator uncertainty 논문 12편 이상 수집",
      "흉부 X선(`CheXpert`) + 저선량 흉부 CT(`LIDC-IDRI`) 두 모달리티를 **동일한 불확실성 분해 프로토콜**로 검증하는 논문 갭 확인",
      "선행 Evidential Deep Learning / Probabilistic U-Net / Dirk-KL 방법론 장단점 표 정리"
     ]
    },
    {
     "step": 3,
     "title": "3. 데이터 · 누수 방지 프로토콜",
     "items": [
      "`LIDC-IDRI` 환자/스캔 ID 기준 분할 및 4인 판독자 악성도(1~5)·경계 합의도(consensus ratio) 추출 스펙 정의",
      "`CheXpert` training set의 `-1` 분포와 radiologist reference test set 분리 정책 정리 및 `NIH CXR14` 외부 일반화 매핑",
      "Colab GPU 메모리 한계 내 2.5D CT 패치 크기(예: 64×64×16) 및 흉부 X선 해상도(224/320px) 고정"
     ]
    },
    {
     "step": 4,
     "title": "4. Baseline · Ablation 실측",
     "items": [
      "Baseline 비교: `U-Ignore`, `U-Zeros`, `U-Ones`, Soft-Target Cross-Entropy 구현",
      "제안 방법: Dirichlet Evidential Head + Soft KL Loss + Test-Time Augmentation 기반 Epistemic/Aleatoric 분리",
      "`CheXpert` → `NIH CXR14` 외부검증 시 Epistemic 불확실성이 실제 OOD/병원 이동을 감지하는지 검증"
     ]
    },
    {
     "step": 5,
     "title": "5. 통계 검정 · 그림/표",
     "items": [
      "판독자 의견 일치 그룹(4:0) vs 분열 그룹(2:2) 별 모델 확률 보정 및 기권율 층화 분석",
      "흉부 CT 결절 사례별 Grad-CAM + 4인 마스크 불일치 히트맵 나란히 시각화",
      "Bootstrap 신뢰구간 및 Net Reclassification/Decision Curve 작성"
     ]
    },
    {
     "step": 6,
     "title": "6. 초고 작성 · 투고",
     "items": [
      "트랙 1(Main) 완료 또는 방학 집중 기간 진입 시 본 실험 전환 · 초고 작성",
      "CLAIM(Checklist for AI in Medical Imaging) 항목 체크",
      "별도 전용 코드 저장소 태그 고정 후 투고"
     ]
    }
   ],
   "missions": [
    {
     "tag": "평일 15분",
     "text": "호흡기내과/영상의학과 실습 중 CT·CXR 판독에서 실제로 전문의끼리도 갈리는 애매한 소견(예: GGN, 경계성 심비대, 경미한 간질음영) 2가지를 `연구 대화 스레드`에 메모"
    },
    {
     "tag": "평일 15분",
     "text": "`papers.html`에서 흉부 영상 불확실성/Multi-rater 관련 논문 1편 찾아 `🏆 트랙에 담기`로 이 트랙(`paper-prep-02`)에 연결"
    },
    {
     "tag": "평일 15분",
     "text": "4인 판독자가 2:2로 갈린 결절을 **정답 없음(추적 CT 대상)**으로 두는 것이 타당한지, 생검 최종 진단(또는 크기 변화)과 어떻게 엮어야 리뷰어를 설득할지 한 줄 생각 적기"
    },
    {
     "tag": "주말 2시간",
     "text": "*(Sub 트랙 — 트랙 1 진행 우선, PK 영상의학과 기간에만 집중)* `LIDC-IDRI` 메타데이터(4인 점수 분포 비율) 탐색 노트 1페이지 작성"
    }
   ],
   "decisions": [
    {
     "title": "운영 위치",
     "body": "본과 3학년 중 **Sub 트랙(아이디어·문헌·임상 관찰 누적)**으로 유지하고, 트랙 1(Main) 투고 이후 2순위 논문 또는 MICCAI/학회 단편 트랙으로 승격한다."
    },
    {
     "title": "데이터 조합",
     "body": "가입 없이 열 수 있는 `LIDC-IDRI`(4인 주석)와 `CheXpert`(uncertain 라벨, 무료 등록) · `NIH CXR14`를 표준 공개 벤치마크로 둔다."
    }
   ],
   "issues": [
    {
     "title": "LIDC-IDRI vs CheXpert 단일 집중 여부",
     "body": "한 논문에 CT 결절(LIDC-IDRI)과 X선(CheXpert) 두 도메인을 다 넣을지, 아니면 `LIDC-IDRI` 하나로 깊게 파고 `CheXpert`는 후속 확장으로 뺄지 결정 필요."
    },
    {
     "title": "Ground Truth vs Inter-Rater Consensus",
     "body": "\"결국 조직검사 결과가 맞느냐\" vs \"전향적 판독 시점의 불확실성 라우팅 자체가 임상 가치\"인지 논문의 서사 초점을 어디에 맞출지 고민 중."
    }
   ],
   "thread": [
    {
     "who": "Claude",
     "date": "2026-12-09",
     "md": "영상의학과 실습을 돌다 보면 가장 자주 부딪히는 현실은 \"판독문 자체가 이미 확률적이고 판독자 간 일치가 100%가 아니다\"라는 점입니다. 그런데 대부분 딥러닝 영상 논문은 애매한 `-1` 라벨을 지우거나(`U-Ignore`) 무조건 양성/음성(`U-Ones`/`U-Zeros`)으로 밀어 넣어 모델이 **근거 없는 99% 확신**을 내뱉게 만듭니다.\n\nSub 트랙으로 학기 중에는 코드보다 **임상적 서사와 문헌 갭**을 다져 두는 것이 핵심입니다. `LIDC-IDRI`는 결절마다 최대 4명의 영상의학과 의사가 1~5점 악성도와 마스크를 따로 남겼고, `CheXpert`는 애초에 `Uncertain` 클래스를 공식 설계한 데이터입니다.\n\n- 영상의학과 / 호흡기내과 PK를 돌거나 논문을 볼 때 아래 2가지만 메모해 주세요:\n  1. 실제 임상에서 **임상의가 AI에게 더 원하는 것**은 \"무조건 양성/음성 단답\"인가요, 아니면 **\"4명의 의사 의견도 2:2로 갈릴 만한 병변이니 3개월 추적 또는 상급자 판독을 권고\"**해 주는 트리아지 신호인가요?\n  2. 두 데이터 중 첫 시작은 **결절 패치 크기가 작아 Colab에서 돌리기 가벼운 `LIDC-IDRI`(4인 주석)**가 좋을까요, 아니면 **임상 익숙도가 높은 흉부 X선(`CheXpert`)**이 좋을까요?"
    }
   ],
   "resources": "- 공개 데이터셋: [LIDC-IDRI](https://wiki.cancerimagingarchive.net/display/Public/LIDC-IDRI) · [CheXpert](https://stanfordmlgroup.github.io/competitions/chexpert/) · [NIH ChestX-ray14](https://nihcc.app.box.com/v/ChestXray-NIHCC)\n- MedKOS 연계: [papers.html](papers.html)에서 호흡기·영상의학과 논문 스크랩 시 이 트랙(`paper-prep-02`) 선택 저장"
  },
  {
   "id": "paper-prep-03",
   "path": "content/ailab/paper-prep/paper-prep-03.md",
   "track": 3,
   "topic": "Clinical Calibration & Domain Shift",
   "subtopic": "트랙 3 [Sub] — 다기관 · 서브그룹 도메인 이동 하 Test-Time Calibration & 안전 기권",
   "priority": "sub",
   "stage": "idea",
   "stageLabel": "가설 탐색",
   "pkRotation": "중환자의학 · 피부과 PK",
   "repoTarget": "separate",
   "repoLabel": "별도 실험 저장소 권장 (MedKOS엔 로드맵만)",
   "externalRepoUrl": "",
   "datasets": [
    "mimic-iv",
    "ham10000"
   ],
   "datasetMeta": [
    {
     "key": "mimic-iv",
     "name": "MIMIC-IV (ICU EHR)",
     "modality": "tabular",
     "task": "임상 예측(사망·재입원 등)",
     "records": "중환자 40만+ 입원",
     "access": "credentialed",
     "colabReady": true,
     "url": "https://physionet.org/content/mimiciv/"
    },
    {
     "key": "ham10000",
     "name": "HAM10000 (Skin Lesion)",
     "modality": "derm",
     "task": "피부병변 7종 분류",
     "records": "10,015장",
     "access": "registration",
     "colabReady": true,
     "url": "https://dataverse.harvard.edu/dataset.xhtml?persistentId=doi:10.7910/DVN/DBW86T"
    }
   ],
   "genomicsLinks": [],
   "targetJournals": [
    "Journal of the American Medical Informatics Association (JAMIA)",
    "PLOS Digital Health",
    "Artificial Intelligence in Medicine"
   ],
   "date": "2026-12-09",
   "updated": "2026-12-09",
   "tags": [
    "paper-prep",
    "sub-track",
    "calibration",
    "domain-shift",
    "subgroup-fairness",
    "mimic-iv",
    "ham10000",
    "abstention"
   ],
   "related": [
    "ailab-2026-0001"
   ],
   "hypothesis": "내부 검증(단일 병원 `MIMIC-IV` 또는 특정 연령/부위 서브그룹 `HAM10000`)에서 높은 AUROC를 얻은 모델이라도 외부 병원(예: PhysioNet 다기관 ICU `eICU-CRD`)이나 소수 서브그룹으로 이동하면 **예측 확률이 실제 양성률과 크게 어긋나는 보정 붕괴(Calibration Drift)**가 발생하며, 타겟 라벨 없이 소량 비라벨 배치 통계와 경량 Calibration/Abstention 규칙만으로 치명적 과신 오분류를 크게 줄일 수 있다.",
   "milestones": [
    {
     "step": 1,
     "title": "1. 질문 · Novelty 고정",
     "items": [
      "\"AUROC 0.01 향상\"이 아니라 \"외부 병원/서브그룹 이동 시 AUROC는 비슷해도 **보정(ECE/ACE)과 운영 임계값 순이익(Net Benefit)**이 붕괴한다\"는 문제 제기 고정",
      "두 가지 경량 축 중 주력 선택: (A) `HAM10000` 서브그룹(연령/성별/병변부위) 이동 빠른 프로토타입 vs (B) `MIMIC-IV` → `eICU-CRD` 다기관 ICU 조기경보 외부검증",
      "핵심 지표: ECE, Adaptive Calibration Error(ACE), Brier Score, Standardized Net Benefit (DCA), Coverage@FixedRisk"
     ]
    },
    {
     "step": 2,
     "title": "2. 문헌 · 연구 갭 정리",
     "items": [
      "`papers.html`에서 의료 AI Calibration Drift 및 Test-Time Adaptation/Calibration(TTA/TTC) 문헌 12편 수집",
      "\"모델 파라미터 전체를 바꾸는 TTA는 의료기기 인허가/안전성 부담이 크다 → 출력층 온도/아핀 보정 + 기권 경계만 조정하는 저위험 보정\" 논거 정리",
      "TRIPOD / PROBAST 비뚤림 위험 체크포인트 파악"
     ]
    },
    {
     "step": 3,
     "title": "3. 데이터 · 누수 방지 프로토콜",
     "items": [
      "`HAM10000`: 동일 병변(`lesion_id`) 다중 촬영 이미지가 train/test에 섞이지 않도록 `lesion_id` 단위 분할 확인 및 서브그룹(연령·성별·해부 부위) OOD 스플릿 설계",
      "`MIMIC-IV`(CITI 자격 획득 후): 측정 빈도 자체(lab ordered frequency leakage) 및 퇴원 전 시간창 누수 차단 코호트 정의, Companion 다기관 코호트(eICU-CRD 등) 공통 변수 정렬",
      "전처리 스크립트 단계별 테스트 및 샘플 수 표 작성"
     ]
    },
    {
     "step": 4,
     "title": "4. Baseline · Ablation 실측",
     "items": [
      "Baseline: 무보정 모델 vs 소스셋 Temperature Scaling vs Isotonic Regression",
      "제안 방법 비교: Label-free Test-Time Batch Prior Alignment / Entropy-Weighted Temperature + Uncertainty Abstention",
      "각 외부 코호트·서브그룹에서 Net Benefit 변화 실측"
     ]
    },
    {
     "step": 5,
     "title": "5. 통계 검정 · 그림/표",
     "items": [
      "Reliability Diagram(Before vs After) 및 병원/서브그룹별 Calibration Slope & Intercept 표 작성",
      "Decision Curve Analysis (임계 확률 5%~40% 구간 Net Benefit)",
      "Worst-group FNR/ECE 변화 Bootstrap 95% CI 검증"
     ]
    },
    {
     "step": 6,
     "title": "6. 초고 작성 · 투고",
     "items": [
      "트랙 1 완료 후(또는 CITI 이수 완료 방학 기간) 본격 실행·집필",
      "코드/재현 파이프라인(MIMIC SQL 추출쿼리 또는 HAM10000 스플릿) 공개 및 투고"
     ]
    }
   ],
   "missions": [
    {
     "tag": "평일 15분",
     "text": "PhysioNet CITI 교육(\"Data or Specimens Only Research\") 이수 일정 캘린더에 1칸 잡기 (이미 계정이 있다면 자격 만료일만 확인)"
    },
    {
     "tag": "평일 15분",
     "text": "`HAM10000`에서 **연령/부위별 이동**을 먼저 실험 파일럿으로 돌릴지, **MIMIC-IV → 다기관 ICU**로 바로 갈지 내 선호를 아래 스레드에 기록"
    },
    {
     "tag": "평일 15분",
     "text": "`papers.html`에서 calibration / external validation / domain shift 논문 1편 검색 후 `🏆 트랙에 담기` 저장"
    },
    {
     "tag": "주말 2시간",
     "text": "*(Sub 트랙 — 방학 또는 ICU/피부과 PK 주간에 진행)* `HAM10000` `lesion_id` 중복 제거와 메타데이터(age, sex, localization) 분포 요약 1회 실행"
    }
   ],
   "decisions": [
    {
     "title": "운영 위치",
     "body": "본과 3학년 중 **Sub 트랙**으로 두며, 트랙 1과 달리 **확률 보정과 다기관/서브그룹 안전성**을 전담 축으로 키운다."
    },
    {
     "title": "경량 시작 전략",
     "body": "`MIMIC-IV` CITI 심사 대기 중에도 `HAM10000`(무료 등록)으로 Calibration + Subgroup Shift 파이프라인 코드를 미리 완성해 재사용할 수 있다."
    }
   ],
   "issues": [
    {
     "title": "파일럿 우선순위",
     "body": "`HAM10000` 영상 기반(빠른 Colab 실행)을 먼저 1편 독립 논문으로 낼지, ICU 정형/시계열(`MIMIC-IV` → 외부 다기관 ICU)의 테스트베드로만 쓸지 결정 필요."
    },
    {
     "title": "임상 Net Benefit 기준선",
     "body": "임상 의사가 실제로 행동을 바꾸는 임계 확률 구간(Decision Curve threshold range)을 어떤 임상 시나리오(예: 패혈증 조기경보 10~30% vs 흑색종 조직검사 5~20%)에 맞출지 정해야 함."
    }
   ],
   "thread": [
    {
     "who": "Claude",
     "date": "2026-12-09",
     "md": "해외 유수 임상 AI 저널(JAMIA, npj Digital Medicine 등)에서 요즘 가장 엄격하게 보는 포인트는 **\"그래서 다른 병원, 다른 환자군에 가져다 놓아도 확률 숫자를 그대로 믿고 처방/검사를 결정할 수 있나?\"**입니다. AUROC가 0.90이어도 외부 병원에서 확률 0.80이 실제 양성률 0.45라면 임상 트리아지 기준선은 완전히 붕괴합니다.\n\n트랙 3은 바로 그 **\"보정 붕괴(Calibration Drift) + 임상 순이익(Decision Curve)\"**을 정면으로 다루는 트랙입니다. 장점도 분명합니다. **`HAM10000`은 지금 당장 Colab에서 가볍게 프로토타입을 짤 수 있고**, 같은 보정·기권 평가 코드가 향후 `MIMIC-IV`(CITI 완료 후)나 트랙 1 ECG 결과에도 그대로 재사용됩니다.\n\n- 아래 2가지만 편하게 답해 주세요:\n  1. 현재 PhysioNet `credentialed`(CITI 수료) 자격을 이미 보유하고 계신가요, 아니면 `HAM10000` 같은 영상/메타데이터 서브그룹 이동 실험으로 보정 파이프라인을 먼저 검증해 두는 쪽이 더 빠를까요?\n  2. 중환자실(패혈증·사망 예측)과 피부과(악성 흑색종 감별) 중 본과 3학년 실습이나 관심 분야가 더 가까운 임상 시나리오는 어느 쪽인가요?"
    }
   ],
   "resources": "- 공개 데이터셋: [HAM10000](https://dataverse.harvard.edu/dataset.xhtml?persistentId=doi:10.7910/DVN/DBW86T) · [MIMIC-IV](https://physionet.org/content/mimiciv/) · 참고 MedKOS 카드: `ailab.html` 5주차(HAM10000) / 10~12주차(MIMIC-IV)\n- MedKOS 연계: [papers.html](papers.html)에서 Calibration · External Validation 문헌 누적"
  },
  {
   "id": "paper-prep-04",
   "path": "content/ailab/paper-prep/paper-prep-04.md",
   "track": 4,
   "topic": "Computational Genomics & Evolution",
   "subtopic": "트랙 4 [Sub] — 유전체학 깊이 읽기 · RNA 접힘 조합론 · 내성 진화 계산 연구",
   "priority": "sub",
   "stage": "literature",
   "stageLabel": "문헌 정리",
   "pkRotation": "기초의학 통합 · 종양내과 · 감염내과 PK",
   "repoTarget": "medkos",
   "repoLabel": "MedKOS (유전체학 · 학습 통합)",
   "externalRepoUrl": "",
   "datasets": [],
   "datasetMeta": [],
   "genomicsLinks": [
    "genomics-ch07",
    "genomics-ch12",
    "genomics-ch17",
    "genomics-p01",
    "genomics-p03",
    "genomics-p04"
   ],
   "targetJournals": [
    "Bioinformatics / PLOS Computational Biology (장기 확장 시)",
    "MedKOS 유전체학 창 깊이 읽기 + 작은 계산 실험(선행 기반)"
   ],
   "date": "2026-12-09",
   "updated": "2026-12-09",
   "tags": [
    "paper-prep",
    "sub-track",
    "genomics",
    "rna-folding",
    "evolution",
    "luria-delbruck",
    "dnatopo",
    "simulation"
   ],
   "related": [
    "genomics-ch07",
    "genomics-ch12",
    "genomics-ch17",
    "genomics-p01",
    "genomics-p03",
    "genomics-p04"
   ],
   "hypothesis": "MedKOS 유전체학 창의 교과서 뼈대 장(`ch12` 전사체, `ch17` 변이와 DNA 복구)을 수학·물리 원리 중심 깊이 읽기로 확장하고 열린 문제 스레드(`p01` DNA 위상, `p03` RNA 접힘 조합론, `p04` 내성과 종양 진화 확률)의 계산 시뮬레이션을 연결하면, **비전사체 RNA 구조 민감도** 또는 **항암 내성 Luria–Delbrück 조기 탐지 모형**에서 독립 계산생물학 소논문 주제 1건을 도출할 수 있다.",
   "milestones": [
    {
     "step": 1,
     "title": "1. 질문 · Novelty 고정",
     "items": [
      "유전체학 창의 열린 문제 `p01`(DNA 위상), `p03`(RNA 접힘 조합론), `p04`(내성·종양 진화 확률) 중 연구형 소주제 1개 후보 좁히기",
      "`papers.html` `🔬 유전체학 물음으로 복사`와 연동해 임상 유전/종양학 최신 문헌과 계산 수학 원리 연결",
      "시뮬레이션 기반 반증 가능 가설 1문장 정의 (예: 구조-기능 역설계 또는 내성 클론 조기 추정 오차)"
     ]
    },
    {
     "step": 2,
     "title": "2. 문헌 · 연구 갭 정리",
     "items": [
      "`genomics-ch12`(전사체 · `status: outline`) → `full` 깊이 읽기 확장 완료 (`export_genomics_web.py --check` 검증 포함)",
      "`genomics-ch17`(변이와 DNA 복구 · `status: outline`) → `full` 깊이 읽기 확장 완료 (`luria` 위젯과 연동)",
      "PubMed/bioRxiv/arXiv에서 실제 확인된 PMID/DOI/arXiv 번호만으로 `genomics-p03` · `genomics-p04` 문헌 보강"
     ]
    },
    {
     "step": 3,
     "title": "3. 데이터 · 누수 방지 프로토콜",
     "items": [
      "공개 유전체 벤치마크 선정(예: ClinVar 병원성 변이 또는 Rfam RNA 2차구조 패밀리, 종양 체세포 돌연변이 VAF 공개 코호트)",
      "Sequence Similarity / Family Split 기준 데이터 누수 차단(동일 RNA 패밀리나 근연 유전자가 train/test 양쪽에 들어가지 않도록 분리)",
      "MedKOS `## 작은 실험`용 30줄 내외 재현 numpy 시뮬레이션 설계"
     ]
    },
    {
     "step": 4,
     "title": "4. Baseline · Ablation 실측",
     "items": [
      "Classical 기준선(MFE 최소자유에너지 기반 Zuker/Nussinov 동적계획법 또는 고전 Luria–Delbrück 모형) 구현",
      "변이 민감도 / 희귀 클론 검출률 비교 실험",
      "유전체 언어모델 vs 물리·열역학 규칙 기반 모델 편향 비교"
     ]
    },
    {
     "step": 5,
     "title": "5. 통계 검정 · 그림/표",
     "items": [
      "구조 보존 대비 서열 유사도 구간별 F1 및 위양성율 분석",
      "MedKOS `docs/genomics-figs*.js` / `genomics-3d.js` 스타일에 맞는 수학적 직관 도해 초안 정리",
      "시뮬레이션 파라미터 스윕 감도 분석 표 완성"
     ]
    },
    {
     "step": 6,
     "title": "6. 초고 작성 · 투고",
     "items": [
      "트랙 1(Main)·방학 일정에 맞춰 MedKOS `/genomics` 스레드를 논문 초안(Methods + Simulation Results)으로 승격",
      "공개 벤치마크 코드 정리 및 프리프린트/학술지 투고 검토"
     ]
    }
   ],
   "missions": [
    {
     "tag": "평일 15분",
     "text": "[genomics.html#genomics-p03](genomics.html#genomics-p03) 또는 [genomics.html#genomics-p04](genomics.html#genomics-p04) 중 더 끌리는 스레드 1개를 읽고 내 생각 3줄 적기"
    },
    {
     "tag": "평일 15분",
     "text": "`papers.html`에서 유전체/종양학 논문 1편을 고른 뒤 `🔬 유전체학 물음으로 복사` 또는 `🏆 트랙에 담기`(`paper-prep-04`) 실행"
    },
    {
     "tag": "평일 15분",
     "text": "`ch12`(전사체)와 `ch17`(변이와 DNA 복구) 중 이번 달 `status: full`로 먼저 확장하고 싶은 장 1개 고르기"
    },
    {
     "tag": "주말 2시간",
     "text": "*(Sub 트랙)* 고른 장을 `/genomics` 프롬프트로 깊이 읽기 확장(4,000자+ · 그림 3개+)하고 `p03`/`p04` Claude 차례와 연결"
    }
   ],
   "decisions": [
    {
     "title": "MedKOS 내 직접 성장",
     "body": "트랙 4는 외부 데이터 다운로드 부담 없이 MedKOS의 기존 `content/genomics/` 스레드(`p01`~`p04`) 및 뼈대 장(`ch12`, `ch17`)과 맞물려 자란다."
    },
    {
     "title": "철저한 문헌 정직성",
     "body": "유전체학 계약(`export_genomics_web.py --check`)대로 실제 도구로 대조한 `PMID`/`DOI`/`arXiv` 번호만 남긴다."
    }
   ],
   "issues": [
    {
     "title": "트랙 4의 주력 방향",
     "body": "`p03`(RNA 접힘 조합론 · Nussinov/Zuker · RNA 언어모델 한계)과 `p04`(항암제 내성 확률 · Luria–Delbrück 분기 과정) 중 장기 논문 후보로 어느 쪽이 본인의 의학적 흥미(종양/감염 vs 분자유전)에 더 맞는가?"
    },
    {
     "title": "계산 실험 우선 vs 깊이 읽기 우선",
     "body": "먼저 `ch12`/`ch17` 교과서 뼈대를 `full`로 채운 뒤 작은 실험을 키울지, `p03`/`p04` 스레드 대화로 가설부터 좁힐지 선택 필요."
    }
   ],
   "thread": [
    {
     "who": "Claude",
     "date": "2026-12-09",
     "md": "트랙 4는 **실험 GPU나 병원 데이터 승인 없이도 수학적·생물학적 원리 깊이를 키우면서 자연스럽게 연구 주제를 건질 수 있는 트랙**입니다. 현재 [genomics-ch07](genomics.html#genomics-ch07)(진핵생물의 핵 유전체)은 이미 `full` 깊이 읽기가 완성되어 있고, [genomics-ch12](genomics.html#genomics-ch12)(전사체 · `rnafold` 위젯)와 [genomics-ch17](genomics.html#genomics-ch17)(변이와 DNA 복구 · `luria` 위젯)은 아직 `outline` 상태로 비어 있습니다.\n\n특히 `p03`(RNA 접힘의 조합론)은 **열역학 DP 알고리즘 vs 현대 RNA 파운데이션 모델의 family-split 누수 문제**로 바로 이어지고, `p04`(내성과 종양 진화의 확률)는 **내과/종양내과 PK에서 보는 항암·항생제 내성이 치료 전 확률 변동(`Luria–Delbrück`)인지 치료 후 유도인지**라는 핵심 질문과 맞닿아 있습니다.\n\n- 가볍게 두 가지만 정해 주세요:\n  1. 본과 3학년 내과/종양/감염 실습과 함께 읽었을 때, **`ch12` + `p03`(RNA 구조·접힘)**과 **`ch17` + `p04`(돌연변이·내성 확률)** 중 지금 머릿속에서 더 자주 떠오르는 쪽은 어느 쪽인가요?\n  2. 다음번 `/genomics` 세션에서 **먼저 `full` 장 하나 확장 + `작은 실험` 1개 돌리기** 중 무엇부터 해볼까요?"
    }
   ],
   "resources": "- MedKOS 유전체학 창: [genomics.html#genomics-ch07](genomics.html#genomics-ch07) (`full`) · [genomics.html#genomics-ch12](genomics.html#genomics-ch12) (`outline`) · [genomics.html#genomics-ch17](genomics.html#genomics-ch17) (`outline`)\n- 열린 문제 스레드: [genomics-p01](genomics.html#genomics-p01) · [genomics-p03](genomics.html#genomics-p03) · [genomics-p04](genomics.html#genomics-p04)\n- 관련 스킬: `.claude/skills/genomics/SKILL.md`"
  }
 ]
};
