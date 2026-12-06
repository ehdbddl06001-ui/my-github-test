// 자동 생성 파일 — 수정하지 마세요.
// 원본: content/atlas/lesions.yaml + content/concepts · content/imaging  →  `python pipelines/export_atlas_lesions.py`로 재생성
window.ATLAS3D_LESIONS = {
 "generated": "2026-12-06",
 "categories": {
  "fracture": "골절",
  "dislocation": "탈구 · 아탈구",
  "vascular": "혈관",
  "lesion": "장기 · 종괴"
 },
 "lesions": [
  {
   "id": "lesion.ortho.shoulder-axillary",
   "title": "어깨 탈구 · 위팔뼈 외과목 골절 (겨드랑신경 손상)",
   "en": "Shoulder dislocation / Surgical neck fracture of humerus (Axillary nerve)",
   "category": "fracture",
   "area": "어깨 · 팔 · 손",
   "scene": "o3d-upper-limb",
   "sceneTitle": "팔 전체 · 팔신경얼기",
   "parts": [
    "humerus"
   ],
   "partLabels": [
    "Humerus (위팔뼈)"
   ],
   "riskParts": [
    "axillary-nerve-superior-lateral-branch-cutaneous-nerve",
    "axillary-artery"
   ],
   "riskLabels": [
    "Axillary nerve - superior lateral branch cutaneous nerve (위가쪽위팔피부신경)",
    "Axillary artery (겨드랑동맥)"
   ],
   "marker": {
    "part": "humerus",
    "rel": [
     0.0,
     0.85,
     0.0
    ],
    "kind": "fracture"
   },
   "model3d": {
    "type": "fracture_split",
    "part": "humerus",
    "rel": [
     0.0,
     0.85,
     0.0
    ],
    "normal": [
     0.1,
     0.96,
     0.15
    ],
    "displacement": [
     0.22,
     -0.05,
     0.18
    ],
    "angulation": [
     0.0,
     0.0,
     -14.0
    ]
   },
   "surgical": null,
   "blender": null,
   "staging": null,
   "summary": "위팔뼈 외과목(surgical neck)을 감싸고 도는 겨드랑신경(axillary nerve)과 뒤위팔휘돌이동맥이 어깨 앞쪽 탈구·외과목 골절 시 함께 손상됩니다.",
   "keySigns": [
    "어깨뼈 관절오목에서 위팔뼈 머리가 빠진 위치(전하방 탈구) 확인",
    "위팔 가쪽 위쪽(어깨세모근 위) 감각 저하와 팔 벌림 약화 동반 여부 확인"
   ],
   "concepts": [],
   "media": [
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0636.png",
     "modality": "XR_MSK",
     "title": "응급·외상 — 손을 짚고 넘어진 뒤 팔을 못 움직이는 중년 여성",
     "findings": "The radiograph shows the humeral head displaced out of the glenoid fossa, lying inferior and medial to it beneath the coracoid process, with an empty glenoid and a small bony fragment at the inferior glenoid rim. With the arm held in abduction and external rotation and a squared-off shoulder, this is an anterior (subcoracoid) dislocation. The axillary nerve winds around the surgical neck just below the joint capsule and is the nerve most often stretched by an anterior dislocation. Its sensory territory is the skin over the lateral upper arm (regimental badge area), which must be documented before reduction so a deficit is not attributed to the maneuver.",
     "look": [],
     "answer": "Sensation over the lateral aspect of the upper arm",
     "caption": "Anteroposterior radiograph of the shoulder at the time of injury; one panel of the published case figure, no other change (PMC Open Access Subset, CC BY)",
     "conceptId": "",
     "qid": "imaging-2026-0636",
     "credit": "Concurrent Rotator Cuff Tear and Axillary Nerve Palsy Associated with Anterior Dislocation of the Shoulder and Large Glenoid Rim Fracture: A “Terrible Tetrad”. Case Rep Orthop. 2014 Jun 12;2014:312968. doi: 10.1155/2014/312968 (CC BY) — Figure 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC4082929/",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.ortho.supracondylar-humerus",
   "title": "소아 위팔뼈 과상부 골절",
   "en": "Pediatric supracondylar humeral fracture",
   "category": "fracture",
   "area": "어깨 · 팔 · 손",
   "scene": "o3d-upper-limb",
   "sceneTitle": "팔 전체 · 팔신경얼기",
   "parts": [
    "humerus"
   ],
   "partLabels": [
    "Humerus (위팔뼈)"
   ],
   "riskParts": [
    "brachial-artery",
    "median-nerve",
    "radial-nerve"
   ],
   "riskLabels": [
    "Brachial artery (위팔동맥)",
    "Median nerve (정중신경)",
    "Radial nerve (노신경)"
   ],
   "marker": {
    "part": "humerus",
    "rel": [
     0.0,
     0.08,
     0.0
    ],
    "kind": "fracture"
   },
   "model3d": {
    "type": "fracture_split",
    "part": "humerus",
    "rel": [
     0.0,
     0.12,
     0.0
    ],
    "normal": [
     0.05,
     0.98,
     0.1
    ],
    "displacement": [
     0.05,
     0.08,
     -0.35
    ],
    "angulation": [
     -22.0,
     0.0,
     6.0
    ],
    "viewDir": [
     -0.36,
     0.08,
     0.93
    ]
   },
   "surgical": {
    "kind": "pin_fixation",
    "label": "도수 정복 후 경피적 교차 K-강선 고정 (CRPP)",
    "note": "소아 전위 과상부 골절(Gartland II/III)에서 가쪽 K-강선 2~3개 또는 교차 고정 시 척골신경 손상에 유의해 삽입 각도를 잡습니다.",
    "part": "humerus",
    "rel": [
     0.0,
     0.12,
     0.0
    ],
    "posture": "supine",
    "axes": [
     [
      0.55,
      0.78,
      0.1
     ],
     [
      -0.55,
      0.78,
      0.1
     ]
    ],
    "length": 1.5,
    "steps": [
     "도수 견인·과굴곡으로 후방 전위 및 각형성 정복",
     "요골측/교차 K-강선 2개를 원위 골편에서 근위 피질까지 고정",
     "고정 후 요골동맥 맥박·정중/척골신경 기능 재확인"
    ]
   },
   "blender": {
    "views": [
     {
      "id": "crpp_flex",
      "tab_label": "📐 체위 · 굴곡 (CRPP)",
      "video": "assets/atlas3d/blender/supracondylar-crpp.mp4",
      "poster": "assets/atlas3d/blender/supracondylar-crpp-poster.png",
      "label": "Blender Cycles FHD · 팔꿈치 굴곡 폐쇄정복 & 가쪽 K-강선 2개 (CRPP)",
      "note": "수술대 팔 지지대(Armboard) 위 앙와위에서 팔꿈치 굴곡(24°→104°→70°)으로 정복한 뒤, 위팔동맥·정중신경·요골신경·자신경을 피해 가쪽 진입(Lateral-only) 발산 K-강선 2개를 삽입하고 핀 보호캡(Jurgan cap)과 후방 장상지 부목(Splint)으로 마무리하는 Full HD(1080p) 영상입니다. (심부 부종·개방성 상처 시 느슨한 반깁스 후 단계적 K-강선 발거)",
      "posture": "supine",
      "posture_label": "앙와위 · 팔 지지대 굴곡 (Supine Armboard Flexed CRPP)",
      "duration": 6.0,
      "poster_t": 0.7303,
      "stages": [
       {
        "t": 0.08,
        "label": "1. 앙와위 · 견인 정복 (24°)"
       },
       {
        "t": 0.34,
        "label": "2. 과굴곡 정복잠금 (104°)"
       },
       {
        "t": 0.56,
        "label": "3. 가쪽 경피 K-강선 2개"
       },
       {
        "t": 0.76,
        "label": "4. 신전 안정 · 신경혈관 확인 (70°)"
       },
       {
        "t": 0.96,
        "label": "5. 핀 보호캡 · 후방 부목 고정"
       }
      ],
      "annotations": [
       {
        "id": "brachialis",
        "en": "Brachialis muscle",
        "ko": "위팔근",
        "cls": "muscle",
        "abbr": "Brc",
        "short": "Brachialis m.",
        "part": "brachialis-muscle",
        "risk": false,
        "appear": [
         0.0,
         1.0
        ],
        "track": [
         [
          0.0,
          41.1,
          65.5
         ],
         [
          0.112,
          41.0,
          65.6
         ],
         [
          0.225,
          40.9,
          65.8
         ],
         [
          0.337,
          40.8,
          65.9
         ],
         [
          0.449,
          40.7,
          66.0
         ],
         [
          0.562,
          40.8,
          66.0
         ],
         [
          0.674,
          40.8,
          65.9
         ],
         [
          0.787,
          40.8,
          65.9
         ],
         [
          0.899,
          40.9,
          65.8
         ],
         [
          1.0,
          40.9,
          65.8
         ]
        ]
       },
       {
        "id": "biceps",
        "en": "Biceps brachii & tendon",
        "ko": "위팔두갈래근 · 힘줄",
        "cls": "muscle",
        "abbr": "Bic",
        "short": "Biceps m.",
        "part": "common-tendon-of-biceps-brachii",
        "risk": false,
        "appear": [
         0.0,
         1.0
        ],
        "track": [
         [
          0.0,
          35.1,
          61.6
         ],
         [
          0.112,
          35.0,
          61.6
         ],
         [
          0.225,
          34.8,
          61.7
         ],
         [
          0.337,
          34.6,
          61.9
         ],
         [
          0.449,
          34.6,
          61.9
         ],
         [
          0.562,
          34.6,
          61.9
         ],
         [
          0.674,
          34.6,
          61.8
         ],
         [
          0.787,
          34.7,
          61.8
         ],
         [
          0.899,
          34.7,
          61.7
         ],
         [
          1.0,
          34.8,
          61.7
         ]
        ]
       },
       {
        "id": "brachial_a",
        "en": "Brachial artery",
        "ko": "위팔동맥",
        "cls": "artery",
        "abbr": "BA",
        "short": "Brachial a.",
        "part": "brachial-artery",
        "risk": true,
        "appear": [
         0.0,
         1.0
        ],
        "track": [
         [
          0.0,
          62.7,
          48.5
         ],
         [
          0.112,
          62.6,
          48.4
         ],
         [
          0.225,
          61.1,
          47.2
         ],
         [
          0.337,
          53.4,
          44.4
         ],
         [
          0.449,
          48.0,
          48.4
         ],
         [
          0.562,
          48.0,
          48.4
         ],
         [
          0.674,
          48.0,
          48.4
         ],
         [
          0.787,
          55.1,
          43.3
         ],
         [
          0.899,
          57.7,
          42.8
         ],
         [
          1.0,
          57.7,
          42.8
         ]
        ]
       },
       {
        "id": "median_n",
        "en": "Median nerve",
        "ko": "정중신경",
        "cls": "nerve",
        "abbr": "MN",
        "short": "Median n.",
        "part": "median-nerve",
        "risk": true,
        "appear": [
         0.0,
         1.0
        ],
        "track": [
         [
          0.0,
          49.1,
          60.3
         ],
         [
          0.112,
          49.1,
          60.3
         ],
         [
          0.225,
          49.1,
          60.4
         ],
         [
          0.337,
          49.2,
          60.6
         ],
         [
          0.449,
          49.2,
          60.6
         ],
         [
          0.562,
          49.2,
          60.7
         ],
         [
          0.674,
          49.2,
          60.7
         ],
         [
          0.787,
          49.1,
          60.7
         ],
         [
          0.899,
          49.1,
          60.7
         ],
         [
          1.0,
          49.1,
          60.6
         ]
        ]
       },
       {
        "id": "radial_n",
        "en": "Radial nerve",
        "ko": "노신경",
        "cls": "nerve",
        "abbr": "RN",
        "short": "Radial n.",
        "part": "radial-nerve",
        "risk": true,
        "appear": [
         0.0,
         1.0
        ],
        "track": [
         [
          0.0,
          47.5,
          74.7
         ],
         [
          0.112,
          47.5,
          74.8
         ],
         [
          0.225,
          47.4,
          75.1
         ],
         [
          0.337,
          47.4,
          75.4
         ],
         [
          0.449,
          47.3,
          75.5
         ],
         [
          0.562,
          47.3,
          75.5
         ],
         [
          0.674,
          47.4,
          75.4
         ],
         [
          0.787,
          47.4,
          75.3
         ],
         [
          0.899,
          47.4,
          75.2
         ],
         [
          1.0,
          47.4,
          75.2
         ]
        ]
       },
       {
        "id": "ulnar_n",
        "en": "Ulnar nerve (Avoid medial!)",
        "ko": "자신경",
        "cls": "nerve",
        "abbr": "UN",
        "short": "Ulnar n.",
        "part": "ulnar-nerve",
        "risk": true,
        "appear": [
         0.38,
         1.0
        ],
        "track": [
         [
          0.0,
          50.1,
          69.9
         ],
         [
          0.112,
          50.2,
          70.0
         ],
         [
          0.225,
          50.2,
          70.2
         ],
         [
          0.337,
          50.2,
          70.5
         ],
         [
          0.449,
          50.2,
          70.6
         ],
         [
          0.562,
          50.2,
          70.6
         ],
         [
          0.674,
          50.2,
          70.6
         ],
         [
          0.787,
          50.2,
          70.6
         ],
         [
          0.899,
          50.2,
          70.6
         ],
         [
          1.0,
          50.2,
          70.6
         ]
        ]
       },
       {
        "id": "humerus_fx",
        "en": "Supracondylar humerus fracture",
        "ko": "과상부 골절 · 교차 정복",
        "cls": "bone",
        "abbr": "Fx",
        "short": "Humerus fx",
        "part": "humerus",
        "risk": false,
        "appear": [
         0.0,
         1.0
        ],
        "track": [
         [
          0.0,
          51.8,
          73.0
         ],
         [
          0.112,
          51.8,
          73.1
         ],
         [
          0.225,
          51.8,
          73.4
         ],
         [
          0.337,
          51.8,
          73.7
         ],
         [
          0.449,
          51.8,
          73.8
         ],
         [
          0.562,
          51.8,
          73.8
         ],
         [
          0.674,
          51.8,
          73.7
         ],
         [
          0.787,
          51.8,
          73.6
         ],
         [
          0.899,
          51.8,
          73.5
         ],
         [
          1.0,
          51.8,
          73.5
         ]
        ]
       }
      ]
     },
     {
      "id": "orif_open",
      "tab_label": "🔪 집도의 다층 절개 (ORIF)",
      "video": "assets/atlas3d/blender/supracondylar-orif-open.mp4",
      "poster": "assets/atlas3d/blender/supracondylar-orif-open-poster.png",
      "label": "Blender Cycles FHD · 다층 절개 · 혈관루프 견인 · 직시 정복 (ORIF)",
      "note": "구멍포 아래 온전한 피부에서 피부→피하지방→근막 순차 절개 후 위팔근·위팔노근 간격으로 접근하고, 위팔동맥·정중신경을 실리콘 혈관루프로 견인 보호하며 직시 정복·K-강선 고정한 뒤 견인기 제거 및 근막·피부 단속 봉합(부종 심할 시 지연 일차 봉합 고려)으로 마무리하는 Full HD(1080p) 영상입니다.",
      "posture": "supine",
      "posture_label": "앙와위 · 전외측 다층 절개 (Anterior Henry ORIF)",
      "duration": 6.0,
      "poster_t": 0.6966,
      "stages": [
       {
        "t": 0.1,
        "label": "1. 피부·지방·근막 절개"
       },
       {
        "t": 0.32,
        "label": "2. 근육 박리 · 혈관루프 보호"
       },
       {
        "t": 0.52,
        "label": "3. 골절 직시 정복"
       },
       {
        "t": 0.72,
        "label": "4. 가쪽 K-강선 내고정"
       },
       {
        "t": 0.96,
        "label": "5. 견인기 제거 · 다층 봉합"
       }
      ],
      "annotations": [
       {
        "id": "brachialis",
        "en": "Brachialis (Retracted)",
        "ko": "위팔근 · 견인",
        "cls": "muscle",
        "abbr": "Brc",
        "short": "Brachialis m.",
        "part": "brachialis-muscle",
        "risk": false,
        "appear": [
         0.22,
         0.8
        ],
        "track": [
         [
          0.0,
          40.7,
          62.5
         ],
         [
          0.112,
          40.6,
          62.7
         ],
         [
          0.225,
          40.6,
          54.8
         ],
         [
          0.337,
          40.8,
          43.4
         ],
         [
          0.449,
          40.7,
          43.3
         ],
         [
          0.562,
          40.8,
          43.4
         ],
         [
          0.674,
          40.9,
          43.4
         ],
         [
          0.787,
          41.0,
          44.1
         ],
         [
          0.899,
          40.5,
          62.8
         ],
         [
          1.0,
          40.6,
          62.8
         ]
        ]
       },
       {
        "id": "biceps",
        "en": "Biceps brachii & tendon",
        "ko": "위팔두갈래근 · 힘줄",
        "cls": "muscle",
        "abbr": "Bic",
        "short": "Biceps m.",
        "part": "common-tendon-of-biceps-brachii",
        "risk": false,
        "appear": [
         0.2,
         0.8
        ],
        "track": [
         [
          0.0,
          40.0,
          52.6
         ],
         [
          0.112,
          39.9,
          52.6
         ],
         [
          0.225,
          40.0,
          41.2
         ],
         [
          0.337,
          40.0,
          33.4
         ],
         [
          0.449,
          39.9,
          33.3
         ],
         [
          0.562,
          40.0,
          33.4
         ],
         [
          0.674,
          40.1,
          33.6
         ],
         [
          0.787,
          40.2,
          33.7
         ],
         [
          0.899,
          39.8,
          52.7
         ],
         [
          1.0,
          39.8,
          52.7
         ]
        ]
       },
       {
        "id": "brachioradialis",
        "en": "Brachioradialis",
        "ko": "위팔노근",
        "cls": "muscle",
        "abbr": "BR",
        "short": "Brachioradialis",
        "part": "brachioradialis-muscle",
        "risk": false,
        "appear": [
         0.2,
         0.8
        ],
        "track": [
         [
          0.0,
          44.1,
          61.3
         ],
         [
          0.112,
          44.1,
          61.4
         ],
         [
          0.225,
          43.9,
          67.8
         ],
         [
          0.337,
          43.8,
          72.4
         ],
         [
          0.449,
          43.8,
          72.5
         ],
         [
          0.562,
          43.8,
          72.4
         ],
         [
          0.674,
          43.9,
          72.2
         ],
         [
          0.787,
          43.9,
          71.9
         ],
         [
          0.899,
          44.0,
          61.5
         ],
         [
          1.0,
          44.0,
          61.5
         ]
        ]
       },
       {
        "id": "brachial_a",
        "en": "Brachial artery (Vessel loop)",
        "ko": "위팔동맥 · ⚠ 루프 견인",
        "cls": "artery",
        "abbr": "BA",
        "short": "Brachial a.",
        "part": "brachial-artery",
        "risk": true,
        "appear": [
         0.24,
         0.78
        ],
        "track": [
         [
          0.0,
          49.8,
          39.7
         ],
         [
          0.112,
          49.8,
          39.6
         ],
         [
          0.225,
          49.8,
          39.4
         ],
         [
          0.337,
          49.8,
          30.0
         ],
         [
          0.449,
          49.8,
          28.2
         ],
         [
          0.562,
          49.8,
          28.3
         ],
         [
          0.674,
          49.8,
          28.5
         ],
         [
          0.787,
          49.8,
          30.9
         ],
         [
          0.899,
          49.8,
          39.5
         ],
         [
          1.0,
          49.8,
          39.5
         ]
        ]
       },
       {
        "id": "median_n",
        "en": "Median nerve (Protected)",
        "ko": "정중신경 · ⚠ 루프 보호",
        "cls": "nerve",
        "abbr": "MN",
        "short": "Median n.",
        "part": "median-nerve",
        "risk": true,
        "appear": [
         0.25,
         0.78
        ],
        "track": [
         [
          0.0,
          57.1,
          43.2
         ],
         [
          0.112,
          57.1,
          43.2
         ],
         [
          0.225,
          57.3,
          43.1
         ],
         [
          0.337,
          57.4,
          33.9
         ],
         [
          0.449,
          57.5,
          32.1
         ],
         [
          0.562,
          57.4,
          32.2
         ],
         [
          0.674,
          57.4,
          32.4
         ],
         [
          0.787,
          57.3,
          34.6
         ],
         [
          0.899,
          57.2,
          43.1
         ],
         [
          1.0,
          57.2,
          43.1
         ]
        ]
       },
       {
        "id": "radial_n",
        "en": "Radial nerve (Lateral)",
        "ko": "노신경 · 가쪽 주의",
        "cls": "nerve",
        "abbr": "RN",
        "short": "Radial n.",
        "part": "radial-nerve",
        "risk": true,
        "appear": [
         0.28,
         0.78
        ],
        "track": [
         [
          0.0,
          44.8,
          62.2
         ],
         [
          0.112,
          44.7,
          62.3
         ],
         [
          0.225,
          44.6,
          59.2
         ],
         [
          0.337,
          44.4,
          57.0
         ],
         [
          0.449,
          44.4,
          57.0
         ],
         [
          0.562,
          44.4,
          57.0
         ],
         [
          0.674,
          44.5,
          56.9
         ],
         [
          0.787,
          44.5,
          56.8
         ],
         [
          0.899,
          44.7,
          62.4
         ],
         [
          1.0,
          44.7,
          62.4
         ]
        ]
       },
       {
        "id": "humerus_fx",
        "en": "Distal humerus fracture (ORIF)",
        "ko": "원위 상완골 골절 정복",
        "cls": "bone",
        "abbr": "Fx",
        "short": "Humerus fx",
        "part": "humerus",
        "risk": false,
        "appear": [
         0.32,
         0.78
        ],
        "track": [
         [
          0.0,
          50.3,
          51.5
         ],
         [
          0.112,
          50.3,
          51.5
         ],
         [
          0.225,
          50.3,
          51.5
         ],
         [
          0.337,
          50.3,
          51.5
         ],
         [
          0.449,
          50.3,
          51.6
         ],
         [
          0.562,
          50.3,
          51.5
         ],
         [
          0.674,
          50.3,
          51.5
         ],
         [
          0.787,
          50.3,
          51.5
         ],
         [
          0.899,
          50.3,
          51.5
         ],
         [
          1.0,
          50.3,
          51.5
         ]
        ]
       }
      ]
     }
    ],
    "video": "assets/atlas3d/blender/supracondylar-crpp.mp4",
    "poster": "assets/atlas3d/blender/supracondylar-crpp-poster.png",
    "poster_t": 0.7303,
    "posture": "supine",
    "posture_label": "앙와위 · 팔 지지대 굴곡 (Supine Armboard Flexed CRPP)",
    "label": "Blender Cycles FHD · 팔꿈치 굴곡 폐쇄정복 & 가쪽 K-강선 2개 (CRPP)",
    "note": "수술대 팔 지지대(Armboard) 위 앙와위에서 팔꿈치 굴곡(24°→104°→70°)으로 정복한 뒤, 위팔동맥·정중신경·요골신경·자신경을 피해 가쪽 진입(Lateral-only) 발산 K-강선 2개를 삽입하고 핀 보호캡(Jurgan cap)과 후방 장상지 부목(Splint)으로 마무리하는 Full HD(1080p) 영상입니다. (심부 부종·개방성 상처 시 느슨한 반깁스 후 단계적 K-강선 발거)",
    "duration": 6.0,
    "stages": [
     {
      "t": 0.08,
      "label": "1. 앙와위 · 견인 정복 (24°)"
     },
     {
      "t": 0.34,
      "label": "2. 과굴곡 정복잠금 (104°)"
     },
     {
      "t": 0.56,
      "label": "3. 가쪽 경피 K-강선 2개"
     },
     {
      "t": 0.76,
      "label": "4. 신전 안정 · 신경혈관 확인 (70°)"
     },
     {
      "t": 0.96,
      "label": "5. 핀 보호캡 · 후방 부목 고정"
     }
    ],
    "annotations": [
     {
      "id": "brachialis",
      "en": "Brachialis muscle",
      "ko": "위팔근",
      "cls": "muscle",
      "abbr": "Brc",
      "short": "Brachialis m.",
      "part": "brachialis-muscle",
      "risk": false,
      "appear": [
       0.0,
       1.0
      ],
      "track": [
       [
        0.0,
        41.1,
        65.5
       ],
       [
        0.112,
        41.0,
        65.6
       ],
       [
        0.225,
        40.9,
        65.8
       ],
       [
        0.337,
        40.8,
        65.9
       ],
       [
        0.449,
        40.7,
        66.0
       ],
       [
        0.562,
        40.8,
        66.0
       ],
       [
        0.674,
        40.8,
        65.9
       ],
       [
        0.787,
        40.8,
        65.9
       ],
       [
        0.899,
        40.9,
        65.8
       ],
       [
        1.0,
        40.9,
        65.8
       ]
      ]
     },
     {
      "id": "biceps",
      "en": "Biceps brachii & tendon",
      "ko": "위팔두갈래근 · 힘줄",
      "cls": "muscle",
      "abbr": "Bic",
      "short": "Biceps m.",
      "part": "common-tendon-of-biceps-brachii",
      "risk": false,
      "appear": [
       0.0,
       1.0
      ],
      "track": [
       [
        0.0,
        35.1,
        61.6
       ],
       [
        0.112,
        35.0,
        61.6
       ],
       [
        0.225,
        34.8,
        61.7
       ],
       [
        0.337,
        34.6,
        61.9
       ],
       [
        0.449,
        34.6,
        61.9
       ],
       [
        0.562,
        34.6,
        61.9
       ],
       [
        0.674,
        34.6,
        61.8
       ],
       [
        0.787,
        34.7,
        61.8
       ],
       [
        0.899,
        34.7,
        61.7
       ],
       [
        1.0,
        34.8,
        61.7
       ]
      ]
     },
     {
      "id": "brachial_a",
      "en": "Brachial artery",
      "ko": "위팔동맥",
      "cls": "artery",
      "abbr": "BA",
      "short": "Brachial a.",
      "part": "brachial-artery",
      "risk": true,
      "appear": [
       0.0,
       1.0
      ],
      "track": [
       [
        0.0,
        62.7,
        48.5
       ],
       [
        0.112,
        62.6,
        48.4
       ],
       [
        0.225,
        61.1,
        47.2
       ],
       [
        0.337,
        53.4,
        44.4
       ],
       [
        0.449,
        48.0,
        48.4
       ],
       [
        0.562,
        48.0,
        48.4
       ],
       [
        0.674,
        48.0,
        48.4
       ],
       [
        0.787,
        55.1,
        43.3
       ],
       [
        0.899,
        57.7,
        42.8
       ],
       [
        1.0,
        57.7,
        42.8
       ]
      ]
     },
     {
      "id": "median_n",
      "en": "Median nerve",
      "ko": "정중신경",
      "cls": "nerve",
      "abbr": "MN",
      "short": "Median n.",
      "part": "median-nerve",
      "risk": true,
      "appear": [
       0.0,
       1.0
      ],
      "track": [
       [
        0.0,
        49.1,
        60.3
       ],
       [
        0.112,
        49.1,
        60.3
       ],
       [
        0.225,
        49.1,
        60.4
       ],
       [
        0.337,
        49.2,
        60.6
       ],
       [
        0.449,
        49.2,
        60.6
       ],
       [
        0.562,
        49.2,
        60.7
       ],
       [
        0.674,
        49.2,
        60.7
       ],
       [
        0.787,
        49.1,
        60.7
       ],
       [
        0.899,
        49.1,
        60.7
       ],
       [
        1.0,
        49.1,
        60.6
       ]
      ]
     },
     {
      "id": "radial_n",
      "en": "Radial nerve",
      "ko": "노신경",
      "cls": "nerve",
      "abbr": "RN",
      "short": "Radial n.",
      "part": "radial-nerve",
      "risk": true,
      "appear": [
       0.0,
       1.0
      ],
      "track": [
       [
        0.0,
        47.5,
        74.7
       ],
       [
        0.112,
        47.5,
        74.8
       ],
       [
        0.225,
        47.4,
        75.1
       ],
       [
        0.337,
        47.4,
        75.4
       ],
       [
        0.449,
        47.3,
        75.5
       ],
       [
        0.562,
        47.3,
        75.5
       ],
       [
        0.674,
        47.4,
        75.4
       ],
       [
        0.787,
        47.4,
        75.3
       ],
       [
        0.899,
        47.4,
        75.2
       ],
       [
        1.0,
        47.4,
        75.2
       ]
      ]
     },
     {
      "id": "ulnar_n",
      "en": "Ulnar nerve (Avoid medial!)",
      "ko": "자신경",
      "cls": "nerve",
      "abbr": "UN",
      "short": "Ulnar n.",
      "part": "ulnar-nerve",
      "risk": true,
      "appear": [
       0.38,
       1.0
      ],
      "track": [
       [
        0.0,
        50.1,
        69.9
       ],
       [
        0.112,
        50.2,
        70.0
       ],
       [
        0.225,
        50.2,
        70.2
       ],
       [
        0.337,
        50.2,
        70.5
       ],
       [
        0.449,
        50.2,
        70.6
       ],
       [
        0.562,
        50.2,
        70.6
       ],
       [
        0.674,
        50.2,
        70.6
       ],
       [
        0.787,
        50.2,
        70.6
       ],
       [
        0.899,
        50.2,
        70.6
       ],
       [
        1.0,
        50.2,
        70.6
       ]
      ]
     },
     {
      "id": "humerus_fx",
      "en": "Supracondylar humerus fracture",
      "ko": "과상부 골절 · 교차 정복",
      "cls": "bone",
      "abbr": "Fx",
      "short": "Humerus fx",
      "part": "humerus",
      "risk": false,
      "appear": [
       0.0,
       1.0
      ],
      "track": [
       [
        0.0,
        51.8,
        73.0
       ],
       [
        0.112,
        51.8,
        73.1
       ],
       [
        0.225,
        51.8,
        73.4
       ],
       [
        0.337,
        51.8,
        73.7
       ],
       [
        0.449,
        51.8,
        73.8
       ],
       [
        0.562,
        51.8,
        73.8
       ],
       [
        0.674,
        51.8,
        73.7
       ],
       [
        0.787,
        51.8,
        73.6
       ],
       [
        0.899,
        51.8,
        73.5
       ],
       [
        1.0,
        51.8,
        73.5
       ]
      ]
     }
    ]
   },
   "staging": null,
   "summary": "팔꿈치를 펴고 손을 짚어 넘어질 때 위팔뼈 먼쪽 과상부(supracondylar)가 꺾이며 뒤로 전위됩니다. 앞쪽을 지나는 위팔동맥·정중신경(앞뼈사이신경) 손상 평가가 필수입니다.",
   "keySigns": [
    "팔꿈치 측면 X선에서 앞위팔선(anterior humeral line)이 작은머리(capitellum)를 지나지 못함",
    "뒤쪽 지방층 징후(posterior fat pad sign) 및 말초 맥박·구획증후군 확인"
   ],
   "concepts": [],
   "media": [
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0841.png",
     "modality": "XR_MSK",
     "title": "소아청소년 — 손을 짚고 넘어진 뒤 팔꿈치가 부은 아이",
     "findings": "X선에서 상완골 원위 과상부에 골절선과 골편이 있고 원위 골편이 변위되어 있으며 팔꿈치 성장판이 열려 있다 — 소아의 변위된 상완골 과상부 골절이다. 요골맥박이 없지만 손이 따뜻하고 분홍빛이며 모세혈관 재충전이 정상(관류되는 맥박 없는 손)이고, 엄지·검지로 동그라미를 못 만드는 것은 전골간신경 손상이다. 맥박 소실은 대개 변위된 골편이 상완동맥을 누르거나 꺾어서 생기므로 지체 없이 도수 정복과 경피 핀 고정을 먼저 하고, 정복 뒤 관류를 다시 평가한다.",
     "look": [],
     "answer": "응급 도수 정복과 경피 핀 고정",
     "caption": "팔꿈치를 포함한 상지 측면 단순 X선, 원본 그대로 크기 조정만 (figshare, CC BY 4.0 — 크롭·보정 없음) ※ 원 자료에 나이·성별·병력이 공개되어 있지 않아 발문의 나이·성별·임상 상황은 문항 구성을 위해 임의로 정했다 — 영상 소견은 원 자료 그대로",
     "conceptId": "",
     "qid": "imaging-2026-0841",
     "credit": "FracAtlas (figshare, CC BY 4.0)",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://figshare.com/articles/dataset/The_dataset/22363012",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.ortho.forearm-both-bone",
   "title": "소아 아래팔 노뼈·자뼈 골절",
   "en": "Pediatric forearm both-bone fracture",
   "category": "fracture",
   "area": "어깨 · 팔 · 손",
   "scene": "o3d-upper-limb",
   "sceneTitle": "팔 전체 · 팔신경얼기",
   "parts": [
    "radius",
    "ulna"
   ],
   "partLabels": [
    "Radius (노뼈)",
    "Ulna (자뼈)"
   ],
   "riskParts": [
    "median-nerve",
    "radial-nerve"
   ],
   "riskLabels": [
    "Median nerve (정중신경)",
    "Radial nerve (노신경)"
   ],
   "marker": {
    "part": "radius",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "kind": "fracture"
   },
   "model3d": {
    "type": "fracture_split",
    "part": "radius",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "normal": [
     0.18,
     0.95,
     0.0
    ],
    "displacement": [
     0.25,
     0.02,
     0.12
    ],
    "angulation": [
     10.0,
     0.0,
     -16.0
    ]
   },
   "surgical": null,
   "blender": null,
   "staging": null,
   "summary": "소아 전완부 골절은 각형성·전위 정도와 나이별 재형성 여력을 함께 보며, 도수 정복 후 장상지 석고 고정 시 구획증후군과 신경혈관 상태를 확인합니다.",
   "keySigns": [
    "노뼈·자뼈 몸통 연속성 소실 및 각형성/전위 확인",
    "팔꿉관절·손목관절을 함께 촬영해 몬테지아·갈레아치 탈구 배제"
   ],
   "concepts": [],
   "media": [
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0837.png",
     "modality": "XR_MSK",
     "title": "류마티스·근골격 — 놀이터에서 넘어진 아이의 전완 변형",
     "findings": "X선에서 요골과 척골 골간(중하 1/3)에 각각 가로 방향 피질 단절이 있고 원위 성장판이 열려 있다 — 소아의 전완 양골 간부 골절이다. 피부 상처가 없고(폐쇄성) 맥박·감각·운동이 정상이며 수동 신전 시 통증 악화가 없어 구획증후군 소견도 없다. 소아는 골막이 두껍고 재형성(remodeling) 능력이 커서 각 변형이 어느 정도 남아도 자라며 교정되므로, 대부분 진정 하 도수 정복 후 팔꿈치까지 포함한 장상지 석고 고정으로 치료한다.",
     "look": [],
     "answer": "진정 하 도수 정복 후 장상지 석고 고정",
     "caption": "단순 X선, 왼쪽 위 기관 로고와 좌우·촬영 표지는 원본의 것 — 크기 조정만 (figshare, CC BY 4.0 — 크롭·보정 없음) ※ 원 자료에 나이·성별·병력이 공개되어 있지 않아 발문의 나이·성별·임상 상황은 문항 구성을 위해 임의로 정했다 — 영상 소견은 원 자료 그대로",
     "conceptId": "",
     "qid": "imaging-2026-0837",
     "credit": "FracAtlas (figshare, CC BY 4.0)",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://figshare.com/articles/dataset/The_dataset/22363012",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0217.png",
     "modality": "XR_MSK",
     "title": "소아청소년 — 소파에서 떨어진 뒤 손목 통증",
     "findings": "The x-ray shows transverse metaphyseal fractures of the distal radius and ulna with periosteal new bone along the shafts and sclerosis at the fracture lines — findings of healing that take at least 7–14 days to appear in a child. A fracture that is weeks old does not fit a fall \"last night,\" and bruises of different colors on protected areas (back, buttocks) add to the concern. The fracture itself is nondisplaced and needs only immobilization, but a history inconsistent with the injury is a mandatory-reporting trigger; physicians must report a reasonable suspicion, not a proven case.",
     "look": [],
     "answer": "Splint the forearm and report suspected physical abuse to child protective services",
     "caption": "Anteroposterior radiograph of the right wrist and distal forearm, unaltered apart from scaling (GRAZPEDWRI-DX, figshare, CC BY 4.0)",
     "conceptId": "",
     "qid": "imaging-2026-0217",
     "credit": "GRAZPEDWRI-DX (figshare, CC BY 4.0)",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://figshare.com/articles/dataset/GRAZPEDWRI-DX/14825193",
     "auto": true
    }
   ]
  },
  {
   "id": "lesion.ortho.distal-radius-physeal",
   "title": "소아 원위 노뼈 성장판 골절 (Salter-Harris II형 · 치유 가골)",
   "en": "Distal radius physeal fracture (Salter-Harris II & callus healing)",
   "category": "fracture",
   "area": "어깨 · 팔 · 손",
   "scene": "o3d-hand",
   "sceneTitle": "손 · 손목",
   "parts": [
    "radius",
    "articular-cartilage-of-radius-distal-end"
   ],
   "partLabels": [
    "Radius (노뼈)",
    "Articular cartilage of radius distal end (노뼈 먼쪽끝 관절연골)"
   ],
   "riskParts": [
    "radial-artery"
   ],
   "riskLabels": [
    "Radial artery (노동맥)"
   ],
   "marker": {
    "part": "radius",
    "rel": [
     0.0,
     0.12,
     0.0
    ],
    "kind": "fracture"
   },
   "model3d": {
    "type": "fracture_split",
    "part": "radius",
    "rel": [
     0.0,
     0.18,
     0.0
    ],
    "normal": [
     0.08,
     0.96,
     0.2
    ],
    "displacement": [
     0.06,
     0.04,
     -0.28
    ],
    "angulation": [
     -18.0,
     0.0,
     5.0
    ]
   },
   "surgical": null,
   "blender": null,
   "staging": null,
   "summary": "손을 짚고 넘어질 때 원위 노뼈 성장판(비대층, zone of hypertrophy)과 골간단을 가로질러 발생합니다. 2~3주 추적 X선에서 골막 가골(periosteal callus) 형성을 확인합니다.",
   "keySigns": [
    "성장판과 골간단 삼각 골편(Thurston-Holland sign) 동반",
    "측면 X선에서 등쪽 전위 및 치유기 골막 반응·가골 확인"
   ],
   "concepts": [
    {
     "id": "cn.ortho.salter-harris-ii.healing-callus-cast",
     "title": "놓친 Salter-Harris II — 골막 신생골은 가골, 석고 고정"
    }
   ],
   "media": [
    {
     "kind": "concept",
     "src": "assets/figures/graz-0819_0768805556_02_wri-l2_f012.jpg",
     "modality": "RADIOGRAPH",
     "title": "놓친 Salter-Harris II — 골막 신생골은 가골, 석고 고정",
     "findings": "소아 원위 요골 성장판 골절(AO 소아 23r-E/2.1 — Salter-Harris II 형), 손목 측면",
     "look": [
      "열린 원위 요골 성장판과 그 바로 위 배측 골간단의 골절 부위",
      "배측 피질을 따라 얇게 붙은 골막 신생골"
     ],
     "answer": "놓친 Salter-Harris II — 골막 신생골은 가골, 석고 고정",
     "caption": "healing pediatric wrist fracture (periosteal reaction) · AO/OTA 소아 분류 23r-E/2.1; 23u-E/7 — 골절 주석 상자 1개",
     "conceptId": "cn.ortho.salter-harris-ii.healing-callus-cast",
     "qid": "",
     "credit": "GRAZPEDWRI-DX (figshare, CC BY 4.0)",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://figshare.com/articles/dataset/GRAZPEDWRI-DX/14825193",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0066.png",
     "modality": "XR_MSK",
     "title": "소아청소년 — 원위 요골 성장판 골절",
     "findings": "측면 X선에서 원위 요골 골간단의 골절선이 성장판까지 이어지고 삼각형 골간단 조각이 골단 쪽에 붙은 채 원위 골편이 배측으로 각형성되어 있으며, 요골 간부 배측을 따라 골막 신생골이 보이고 고정에 따른 골감소가 있다. 성장판을 지나면서 골간단 조각을 동반한 이 형태는 Salter-Harris II형 원위 요골 골절이고, 골막 신생골은 수상 3주가 지나 이미 치유가 진행 중임을 뜻한다. 성장판 골절은 수상 7~10일이 지나면 골절면이 미끄러지지 않고 붙어 있어 도수 정복을 하려면 힘을 가해야 하고, 그 힘이 성장판 연골을 다시 손상시켜 성장 정지를 일으킬 수 있다. 8세 여아는 성장이 4~5년 이상 남아 있고 각형성이 성장판 가까이의 시상면(손목 운동면)에 있으므로 재형성 능력이 크다. 따라서 정복하지 않고 고정을 유지해 유합을 마친 뒤 성장 정지 여부를 추적하는 것이 적절하다.",
     "look": [],
     "answer": "부목 고정을 유지하며 재형성을 기다리고 성장을 추적한다",
     "caption": "오른쪽 손목 측면 단순 X선, 원본 그대로 크기 조정만 (GRAZPEDWRI-DX, figshare, CC BY 4.0)",
     "conceptId": "",
     "qid": "imaging-2026-0066",
     "credit": "GRAZPEDWRI-DX (figshare, CC BY 4.0)",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://figshare.com/articles/dataset/GRAZPEDWRI-DX/14825193",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0109.png",
     "modality": "XR_MSK",
     "title": "소아청소년 — 치유 중인 소아 원위 요골 골절의 X선",
     "findings": "X선에서 원위 요골 골간단을 가로지르는 희미한 경화대가 있고 전위·각형성은 없으며 성장판은 열려 있어, 3주 전 외상에 따른 치유 중인 원위 요골 골절(경화대 = 골절선 주변의 새 뼈, 피질을 따라 얇은 골막 신생골)이다. 열·야간 통증·체중감소가 없고 백혈구·적혈구침강속도·C반응단백이 정상이며 압통이 국소적이어서 골수염이나 종양으로 인한 골막 반응을 의심할 이유가 없다. 따라서 짧은 팔 석고 또는 부목으로 고정해 통증을 줄이고 2~3주 뒤 추적한다. 생검·항생제·뼈 스캔은 필요 없고, 전위가 없어 정복과 핀 고정도 필요 없다.",
     "look": [],
     "answer": "짧은 팔 석고 고정 후 외래 추적",
     "caption": "왼쪽 손목 측면 단순 X선, 원본 그대로 크기 조정만 (GRAZPEDWRI-DX, figshare, CC BY 4.0)",
     "conceptId": "",
     "qid": "imaging-2026-0109",
     "credit": "GRAZPEDWRI-DX (figshare, CC BY 4.0)",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://figshare.com/articles/dataset/GRAZPEDWRI-DX/14825193",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0253.png",
     "modality": "XR_MSK",
     "title": "소아청소년 — 넘어지고 3주 뒤 손목 X선",
     "findings": "X선에서 원위 요골과 척골의 골간단, 성장판에서 조금 떨어진 같은 높이에 불규칙한 가로 경화대가 있고 요골 피질이 살짝 융기해 있다. 성장판 바로 옆이 아니라 손을 짚었던 손상 부위에, 양쪽 뼈가 같은 높이로, 테두리가 고르지 않게 보이는 것은 3주 된 골간단 골절이 가골과 새 골소주로 메워지며 단단해지는 모습이다. 처음에는 보이지 않던 골절도 2~3주 뒤 이렇게 경화대로 드러난다. 전위·각형성이 없으므로 추가 고정 없이 경과를 본다.",
     "look": [],
     "answer": "치유 중인 골절의 가골과 골소주 재형성",
     "caption": "오른쪽 손목·원위 전완 전후면 X선, 위치 표지는 원본의 것, 크기 조정만 (GRAZPEDWRI-DX, figshare, CC BY 4.0)",
     "conceptId": "",
     "qid": "imaging-2026-0253",
     "credit": "GRAZPEDWRI-DX (figshare, CC BY 4.0)",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://figshare.com/articles/dataset/GRAZPEDWRI-DX/14825193",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0322.png",
     "modality": "XR_MSK",
     "title": "소아청소년 — 자전거에서 떨어진 청소년의 손목 측면 X선",
     "findings": "측면 사진에서 원위 요골 성장판을 따라 골단이 등쪽으로 조금 밀렸고, 골간단 등쪽에 작은 삼각형 골편이 붙어 있다(방형회내근 지방선도 볼록하다). 성장판을 지나 골간단 골편을 남기는 골절은 Salter-Harris II형이다. 성장판을 지나는 골절선은 연골세포가 커지고 기질이 적은 비대층을 따라 가며, 줄기세포가 있는 휴지층·증식층은 골단 쪽에 남는다.",
     "look": [],
     "answer": "비대층",
     "caption": "오른쪽 손목 측면 단순 X선, 위치 표지는 원본의 것, 크기 조정만 (GRAZPEDWRI-DX, figshare, CC BY 4.0)",
     "conceptId": "cn.histo.growth-plate.hypertrophic-zone-fracture-plane",
     "qid": "imaging-2026-0322",
     "credit": "GRAZPEDWRI-DX (figshare, CC BY 4.0)",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://figshare.com/articles/dataset/GRAZPEDWRI-DX/14825193",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0426.png",
     "modality": "XR_MSK",
     "title": "소아청소년 — 넘어지고 12일 뒤 손목 측면 X선의 골막 새뼈",
     "findings": "X선에서 원위 요골 골간단을 가로지르는 골절과 원위 골편의 각형성이 있고, 골절 부위 한쪽 피질을 따라 희뿌연 골막 새뼈가 붙어 있다. 넘어진 지 12일이 지났고 열·발적이 없으며 백혈구·C-반응단백이 정상이므로, 이 새 뼈는 골절이 아물며 생긴 골막 가골이다.",
     "look": [],
     "answer": "치유 중인 골절의 골막 가골",
     "caption": "왼쪽 손목·원위 전완 측면 X선, 위치 표지는 원본의 것, 크기 조정만 (GRAZPEDWRI-DX, figshare, CC BY 4.0)",
     "conceptId": "",
     "qid": "imaging-2026-0426",
     "credit": "GRAZPEDWRI-DX (figshare, CC BY 4.0)",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://figshare.com/articles/dataset/GRAZPEDWRI-DX/14825193",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.ortho.distal-radius-torus",
   "title": "소아 원위 노뼈 융기 · 골간단 골절 (Torus / Buckle)",
   "en": "Pediatric distal radius torus (buckle) and metaphyseal fracture",
   "category": "fracture",
   "area": "어깨 · 팔 · 손",
   "scene": "o3d-hand",
   "sceneTitle": "손 · 손목",
   "parts": [
    "radius",
    "ulna"
   ],
   "partLabels": [
    "Radius (노뼈)",
    "Ulna (자뼈)"
   ],
   "riskParts": [
    "radial-artery"
   ],
   "riskLabels": [
    "Radial artery (노동맥)"
   ],
   "marker": {
    "part": "radius",
    "rel": [
     0.0,
     0.22,
     0.0
    ],
    "kind": "fracture"
   },
   "model3d": {
    "type": "fracture_buckle",
    "part": "radius",
    "rel": [
     0.0,
     0.22,
     0.0
    ],
    "bulge": 0.3,
    "style": "torus"
   },
   "surgical": null,
   "blender": null,
   "staging": null,
   "summary": "소아의 유연하고 구멍이 많은 골간단 뼈가 축방향 압박력을 받아 피질골이 바깥으로 볼록하게 융기(buckle)되는 안정 골절로, 정복 없이 부목/단상지 고정으로 치유됩니다.",
   "keySigns": [
    "원위 노뼈 등쪽/가쪽 피질의 국소적 돌출(torus) 또는 불완전 굴곡",
    "성장판 침범 여부와 완전 골절 여부를 전후·측면 X선에서 감별"
   ],
   "concepts": [
    {
     "id": "cn.ortho.torus-fracture.splint-no-reduction",
     "title": "소아 융기 골절 — 안정 골절이라 정복 없이 부목"
    }
   ],
   "media": [
    {
     "kind": "concept",
     "src": "assets/figures/graz-1469_0597634364_01_wri-l1_m006.jpg",
     "modality": "RADIOGRAPH",
     "title": "소아 융기 골절 — 안정 골절이라 정복 없이 부목",
     "findings": "소아 원위 요골 골간단 융기 골절(AO 소아 23-M/2.1), 손목 전후면",
     "look": [
      "성장판 바로 위 요골 골간단의 가로 경화선과 피질의 작은 굴곡",
      "골절선이 반대쪽 피질까지 이어지지 않고 전위가 없다"
     ],
     "answer": "소아 융기 골절 — 안정 골절이라 정복 없이 부목",
     "caption": "pediatric wrist fracture (initial exam) · AO/OTA 소아 분류 23-M/2.1 — 골절 주석 상자 1개",
     "conceptId": "cn.ortho.torus-fracture.splint-no-reduction",
     "qid": "",
     "credit": "GRAZPEDWRI-DX (figshare, CC BY 4.0)",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://figshare.com/articles/dataset/GRAZPEDWRI-DX/14825193",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0056.png",
     "modality": "XR_MSK",
     "title": "소아청소년 — 손목 외상 X선",
     "findings": "전후면 X선에서 원위 요골 골간단의 척측 피질이 국소적으로 불룩하게 융기하고 골간단을 가로지르는 희미한 경화선이 보이며, 피질의 완전한 단절·전위·각형성은 없고 성장판과 골단은 정상이다. 넘어지며 손을 짚은 소아의 이 소견은 원위 요골 융기(torus, buckle) 골절이다. 융기 골절은 압박에 의한 피질의 국소 좌굴로 본질적으로 안정된 불완전 골절이므로 정복이 필요 없고, 통증 조절과 보호를 위해 제거 가능한 부목으로 약 3주 고정하면 충분하다.",
     "look": [],
     "answer": "제거 가능한 손목 부목으로 3주 고정",
     "caption": "왼쪽 손목 전후면 단순 X선, 원본 그대로 크기 조정만 (GRAZPEDWRI-DX, figshare, CC BY 4.0)",
     "conceptId": "cn.ortho.torus-fracture.splint-no-reduction",
     "qid": "imaging-2026-0056",
     "credit": "GRAZPEDWRI-DX (figshare, CC BY 4.0)",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://figshare.com/articles/dataset/GRAZPEDWRI-DX/14825193",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0161.png",
     "modality": "XR_MSK",
     "title": "소아청소년 — 넘어진 뒤 손목 통증, X선 판독",
     "findings": "The x-ray shows a transverse fracture line across the distal radial metaphysis that passes through both cortices, with a step-off and slight displacement at the ulnar cortex. The radial physis is not involved; the distal ulnar metaphysis also shows a fracture line. A fracture that disrupts both cortices is a complete fracture (AO pediatric classification 23-M/3), not an incomplete buckle or greenstick fracture.",
     "look": [],
     "answer": "Complete fracture of the metaphysis",
     "caption": "Anteroposterior radiograph of the right wrist, unaltered apart from scaling (GRAZPEDWRI-DX, figshare, CC BY 4.0)",
     "conceptId": "",
     "qid": "imaging-2026-0161",
     "credit": "GRAZPEDWRI-DX (figshare, CC BY 4.0)",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://figshare.com/articles/dataset/GRAZPEDWRI-DX/14825193",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0168.png",
     "modality": "XR_MSK",
     "title": "류마티스·근골격 — 넘어진 소아의 손목 측면 X선과 고정 방법",
     "findings": "X선에서 원위 요골 골간단의 한쪽 피질이 각지게 꺾여 있으나 골절선이 반대쪽 피질까지 이어지지 않고 전위·각형성이 없으며 성장판도 침범하지 않았다 — 융기(torus) 골절이다. 안정 골절이라 정복이 필요 없고, 제거 가능한 손목 부목으로 약 3주 보호하면 석고와 같은 결과를 내며 추적 X선도 대개 필요 없다.",
     "look": [],
     "answer": "제거 가능한 손목 부목 3주",
     "caption": "왼쪽 손목 측면 단순 X선, 원본 그대로 크기 조정만 (GRAZPEDWRI-DX, figshare, CC BY 4.0)",
     "conceptId": "",
     "qid": "imaging-2026-0168",
     "credit": "GRAZPEDWRI-DX (figshare, CC BY 4.0)",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://figshare.com/articles/dataset/GRAZPEDWRI-DX/14825193",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0363.png",
     "modality": "XR_MSK",
     "title": "소아청소년 — 철봉에서 떨어진 아이의 손목 전후면 X선",
     "findings": "원위 요골 골간단을 성장판에서 약 3 cm 근위부에서 가로지르는 골절선과 요측 피질의 작은 단차가 있고, 원위 척골 골간단 피질이 살짝 부풀어 있다(융기 골절). 두 성장판은 열려 있고 골절선이 닿지 않으므로 Salter-Harris 손상이 아니라 골간단 골절이다. 손목 주름 3 cm 근위부의 압통 위치도 골간단과 맞는다.",
     "look": [],
     "answer": "성장판을 침범하지 않은 원위 요골 골간단 골절과 원위 척골 골간단 융기 골절",
     "caption": "오른쪽 손목·원위 전완 전후면 X선, 위치 표지는 원본의 것, 크기 조정만 (GRAZPEDWRI-DX, figshare, CC BY 4.0)",
     "conceptId": "",
     "qid": "imaging-2026-0363",
     "credit": "GRAZPEDWRI-DX (figshare, CC BY 4.0)",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://figshare.com/articles/dataset/GRAZPEDWRI-DX/14825193",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0722.png",
     "modality": "XR_MSK",
     "title": "소아 — 넘어져 손목을 짚은 아동의 손목 X선",
     "findings": "The radiograph shows a focal outward bulge of the cortex of the distal radial metaphysis without a fracture line, displacement or extension into the growth plate — a buckle (torus) fracture. In children the metaphysis is porous and compliant, so an axial load on an outstretched hand compresses and buckles the cortex instead of breaking through it. The physis is not involved, so this is not a Salter-Harris injury.",
     "look": [],
     "answer": "Porous, compliant metaphyseal bone that buckles under axial compression",
     "caption": "Anteroposterior radiograph of the left wrist; the L marker is the original, resized only (GRAZPEDWRI-DX, figshare, CC BY 4.0)",
     "conceptId": "",
     "qid": "imaging-2026-0722",
     "credit": "GRAZPEDWRI-DX (figshare, CC BY 4.0)",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://figshare.com/articles/dataset/GRAZPEDWRI-DX/14825193",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0766.png",
     "modality": "XR_MSK",
     "title": "소아 — 넘어지며 손을 짚은 청소년의 손목 통증",
     "findings": "The radiograph shows a transverse lucent line with a cortical step in the distal radial metaphysis and an oblique lucent line in the distal ulnar metaphysis, both well above the growth plates. Both physes are open and uninvolved, alignment is nearly anatomic, and the distal radioulnar joint is congruent. These are metaphyseal fractures of both distal forearm bones.",
     "look": [],
     "answer": "Metaphyseal fractures of the distal radius and ulna with intact physes",
     "caption": "Anteroposterior radiograph of the right wrist and distal forearm, unaltered apart from scaling (GRAZPEDWRI-DX, figshare, CC BY 4.0)",
     "conceptId": "",
     "qid": "imaging-2026-0766",
     "credit": "GRAZPEDWRI-DX (figshare, CC BY 4.0)",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://figshare.com/articles/dataset/GRAZPEDWRI-DX/14825193",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0780.png",
     "modality": "XR_MSK",
     "title": "소아 — 2주 전 넘어진 아이의 손목 측면 X선",
     "findings": "The lateral view shows a transverse sclerotic band in the distal radial metaphysis with an angular bend of the cortex and thin, smooth periosteal new bone along the cortex next to it. The physis is open and not involved, and alignment is preserved. Smooth periosteal new bone and sclerosis at a fracture site appear 7–14 days after injury, so this is a healing fracture whose age matches the 2-week history. An aligned metaphyseal fracture in a child is treated with immobilization alone; the remaining pain settles as it consolidates.",
     "look": [],
     "answer": "Immobilization in a short-arm cast or splint without reduction",
     "caption": "Lateral radiograph of the left wrist and distal forearm, unaltered apart from scaling (GRAZPEDWRI-DX, figshare, CC BY 4.0)",
     "conceptId": "",
     "qid": "imaging-2026-0780",
     "credit": "GRAZPEDWRI-DX (figshare, CC BY 4.0)",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://figshare.com/articles/dataset/GRAZPEDWRI-DX/14825193",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0867.png",
     "modality": "XR_MSK",
     "title": "소아청소년 — 넘어지고 열흘 뒤에도 손목이 아픈 아이",
     "findings": "X선에서 원위 요골과 척골의 골간단(성장판 바로 위)에 가로 골절선이 있고 주변에 골막반응·경화가 보인다 — 다친 지 열흘이 지나 치유가 시작된 골절이다. 성장판은 침범하지 않았고(Salter-Harris 골절이 아님) 각 변형도 거의 없다. 소아의 원위 전완 골간단 골절은 골막이 두껍고 재형성 능력이 커서, 변형이 작으면 석고(단상지) 고정 3~4주로 치료한다.",
     "look": [],
     "answer": "단상지 석고 고정",
     "caption": "오른쪽 손목·원위 전완 전후면 X선, 위치 표지는 원본의 것, 크기 조정만 (GRAZPEDWRI-DX, figshare, CC BY 4.0)",
     "conceptId": "",
     "qid": "imaging-2026-0867",
     "credit": "GRAZPEDWRI-DX (figshare, CC BY 4.0)",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://figshare.com/articles/dataset/GRAZPEDWRI-DX/14825193",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.ortho.scaphoid-fracture",
   "title": "손배뼈(주상골) 골절 (해부학적 코담배갑 압통)",
   "en": "Scaphoid fracture (Anatomical snuffbox tenderness)",
   "category": "fracture",
   "area": "어깨 · 팔 · 손",
   "scene": "o3d-hand",
   "sceneTitle": "손 · 손목",
   "parts": [
    "scaphoid"
   ],
   "partLabels": [
    "Scaphoid (손배뼈)"
   ],
   "riskParts": [
    "radial-artery"
   ],
   "riskLabels": [
    "Radial artery (노동맥)"
   ],
   "marker": {
    "part": "scaphoid",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "kind": "fracture"
   },
   "model3d": {
    "type": "fracture_split",
    "part": "scaphoid",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "normal": [
     0.35,
     0.85,
     0.2
    ],
    "displacement": [
     0.16,
     0.04,
     0.08
    ],
    "angulation": [
     8.0,
     0.0,
     -10.0
    ]
   },
   "surgical": {
    "kind": "pin_fixation",
    "label": "무두 압박나사 내고정 (Herbert screw)",
    "note": "주상골 허리 전위·근위극 골절 또는 빠른 복귀가 필요한 경우 장축을 따라 무두 나사를 삽입해 역행성 혈류를 보존하며 압박 고정합니다.",
    "part": "scaphoid",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "axes": [
     [
      0.35,
      0.85,
      0.2
     ]
    ],
    "length": 1.3,
    "steps": [
     "투시 영상 하 주상골 중심 장축 방향 가이드와이어 삽입",
     "골절면 간격을 조이는 무두 나사(headless compression screw) 삽입",
     "노동맥 등쪽 가지 혈류 보존 및 불유합 방지"
    ]
   },
   "blender": null,
   "staging": null,
   "summary": "노동맥(radial artery)의 등쪽 가지가 먼쪽에서 역행성으로 혈류를 공급하므로 허리부(waist) 골절 시 몸쪽 골편의 무혈성 괴사(AVN)·불유합 위험이 높습니다. 첫 X선이 정상이어도 엄지 포함 부목 고정 후 10~14일 뒤 재촬영합니다.",
   "keySigns": [
    "해부학적 코담배갑 압통이 있으나 초기 단순 X선은 정상(잠재 골절)일 수 있음",
    "주상골 허리부 횡선 골절선 및 10~14일 뒤 골흡수에 의한 선명한 골절선 확인"
   ],
   "concepts": [
    {
     "id": "cn.ortho.scaphoid-fracture.occult-imaging",
     "title": "잠복 주상골 골절 — 정상 X선이어도 엄지 포함 고정"
    }
   ],
   "media": [
    {
     "kind": "concept",
     "src": "assets/figures/graz-0663_0857365894_01_wri-r1_m014.jpg",
     "modality": "RADIOGRAPH",
     "title": "잠복 주상골 골절 — 정상 X선이어도 엄지 포함 고정",
     "findings": "골절이 보이지 않는 청소년 손목 전후면 X선 — 주상골 골절이 의심돼도 첫 X선은 이렇게 정상일 수 있다",
     "look": [
      "주상골 피질이 끊긴 곳 없이 이어진다",
      "원위 요골·척골 성장판이 열려 있다"
     ],
     "answer": "잠복 주상골 골절 — 정상 X선이어도 엄지 포함 고정",
     "caption": "pediatric wrist radiograph without fracture",
     "conceptId": "cn.ortho.scaphoid-fracture.occult-imaging",
     "qid": "",
     "credit": "GRAZPEDWRI-DX (figshare, CC BY 4.0)",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://figshare.com/articles/dataset/GRAZPEDWRI-DX/14825193",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0263.png",
     "modality": "XR_MSK",
     "title": "류마티스·근골격 — 손을 짚고 넘어진 청소년의 코담배갑 압통",
     "findings": "X선에서 원위 요골·척골의 성장판은 열려 있고 요골·척골·주상골의 피질은 끊긴 곳이 없으며 전위도 없다. 그러나 손을 뻗어 짚고 넘어진 뒤 코담배갑 압통과 엄지 축 방향 압박통이 있으면 주상골 골절을 의심해야 하고, 주상골 골절은 첫 X선에서 상당수가 보이지 않는다. 그래서 첫 X선이 정상이어도 엄지를 포함한 부목으로 고정하고 10~14일 뒤 다시 찍거나(골절선 주변 흡수로 선이 드러난다) 가능하면 MRI 로 확인한다.",
     "look": [],
     "answer": "엄지를 포함한 부목으로 고정하고 10~14일 뒤 재촬영한다",
     "caption": "오른쪽 손목·원위 전완 전후면 X선, 위치 표지는 원본의 것, 크기 조정만 (GRAZPEDWRI-DX, figshare, CC BY 4.0)",
     "conceptId": "cn.ortho.scaphoid-fracture.occult-imaging",
     "qid": "imaging-2026-0263",
     "credit": "GRAZPEDWRI-DX (figshare, CC BY 4.0)",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://figshare.com/articles/dataset/GRAZPEDWRI-DX/14825193",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0444.png",
     "modality": "XR_MSK",
     "title": "소아청소년 — 넘어진 뒤 해부학적 코담뱃갑 압통이 있는 청소년의 손목 X선",
     "findings": "넘어지며 손을 짚은 뒤 해부학적 코담뱃갑 압통과 엄지 축 압박 통증이 있으면 주상골 골절을 의심한다. 첫 X선은 주상골 골절의 일부를 놓치므로(잠복 골절), X선이 정상이어도 엄지 포함 부목으로 고정하고 10~14일 뒤 다시 진찰·촬영하거나 MRI 로 확인한다.",
     "look": [],
     "answer": "엄지 포함 부목 고정 후 10~14일 뒤 재평가",
     "caption": "오른쪽 손목·원위 전완 전후면 X선, 위치 표지는 원본의 것, 크기 조정만 (GRAZPEDWRI-DX, figshare, CC BY 4.0)",
     "conceptId": "",
     "qid": "imaging-2026-0444",
     "credit": "GRAZPEDWRI-DX (figshare, CC BY 4.0)",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://figshare.com/articles/dataset/GRAZPEDWRI-DX/14825193",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0612.png",
     "modality": "XR_MSK",
     "title": "근골격 — 손을 짚고 넘어진 뒤 손목 바깥쪽 통증",
     "findings": "The radiograph shows intact cortices of the distal radius and ulna with no fracture line, displacement, or periosteal reaction; the physes are nearly closed. Tenderness in the anatomic snuffbox and pain on axial loading of the thumb after a fall on an outstretched hand strongly suggest a scaphoid fracture, which is often invisible on initial radiographs. Such a clinically suspected fracture is immobilized in a thumb spica splint and re-imaged in 10 to 14 days (or evaluated earlier with MRI or CT if available).",
     "look": [],
     "answer": "Thumb spica immobilization with repeat imaging in 10 to 14 days",
     "caption": "Frontal radiograph of the right wrist and distal forearm; side marker as in the original, resized only (GRAZPEDWRI-DX, figshare, CC BY 4.0)",
     "conceptId": "",
     "qid": "imaging-2026-0612",
     "credit": "GRAZPEDWRI-DX (figshare, CC BY 4.0)",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://figshare.com/articles/dataset/GRAZPEDWRI-DX/14825193",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0788.png",
     "modality": "XR_MSK",
     "title": "근골격 — 농구하다 손 짚고 넘어진 고등학생의 손목 통증",
     "findings": "The radiograph shows no fracture line, cortical break, or displacement in the scaphoid or distal radius. However, after a fall on an outstretched hand, anatomic snuffbox tenderness and pain with axial loading of the thumb suggest a scaphoid fracture, and up to a fifth of scaphoid fractures are invisible on initial films. Because a missed fracture can progress to nonunion or avascular necrosis, she should be immobilized in a thumb spica and re-imaged in 10–14 days (or have MRI if available).",
     "look": [],
     "answer": "Thumb spica immobilization and repeat imaging in 10 to 14 days",
     "caption": "Posteroanterior radiograph of the right wrist and distal forearm; the R marker is from the original, unaltered apart from scaling (GRAZPEDWRI-DX, figshare, CC BY 4.0)",
     "conceptId": "",
     "qid": "imaging-2026-0788",
     "credit": "GRAZPEDWRI-DX (figshare, CC BY 4.0)",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://figshare.com/articles/dataset/GRAZPEDWRI-DX/14825193",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.ortho.distal-radius-gct",
   "title": "원위 노뼈 거대세포종(GCT) 병적 골절",
   "en": "Giant cell tumor of distal radius with pathologic fracture",
   "category": "lesion",
   "area": "어깨 · 팔 · 손",
   "scene": "o3d-hand",
   "sceneTitle": "손 · 손목",
   "parts": [
    "radius"
   ],
   "partLabels": [
    "Radius (노뼈)"
   ],
   "riskParts": [
    "ulna"
   ],
   "riskLabels": [
    "Ulna (자뼈)"
   ],
   "marker": {
    "part": "radius",
    "rel": [
     0.0,
     0.1,
     0.0
    ],
    "kind": "lesion"
   },
   "model3d": {
    "type": "tumor_mass",
    "part": "radius",
    "rel": [
     0.15,
     0.16,
     0.1
    ],
    "radius": 0.42,
    "style": "lobulated",
    "edema": true,
    "translucentHost": true
   },
   "surgical": null,
   "blender": null,
   "staging": null,
   "summary": "골단이 닫힌 젊은 성인의 장골 끝(골단–골간단, 특히 원위 노뼈·무릎 주변)에 편심성 골용해성 팽창 병변('비눗방울' 모양)이 생겨 가벼운 외상에도 병적 골절로 발견됩니다.",
   "keySigns": [
    "연골하 뼈까지 닿는 경계 분명한 편심성 골용해 병변(경화성 테두리 없음)",
    "피질골 비박 및 관절면 인접 병적 골절선 동반"
   ],
   "concepts": [],
   "media": [
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0802.png",
     "modality": "CT",
     "title": "근골격 — 넘어진 뒤 손목이 부러진 젊은 여성의 CT",
     "findings": "The CT shows an expansile, purely lytic lesion of the distal radius with a thinned, eggshell-like cortex that is broken (pathologic fracture). It occupies the metaphysis and extends to the subchondral bone beneath the articular surface, without matrix mineralization. In a skeletally mature 32-year-old with months of pain, an epiphyseal-metaphyseal lytic lesion reaching the joint surface at the distal radius — a classic site — is giant cell tumor of bone.",
     "look": [],
     "answer": "Giant cell tumor of bone",
     "caption": "Coronal CT of the right wrist, bone window — one panel cropped from a published figure, no other change (PMC Open Access, CC BY)",
     "conceptId": "",
     "qid": "imaging-2026-0802",
     "credit": "The use of denosumab in the setting of acute pathological fracture through giant cell tumour of bone. World J Surg Oncol. 2021 Feb 2;19:37. doi: 10.1186/s12957-021-02143-3 (CC BY) — Fig. 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7856762/",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.rheum.wrist-cppd-ra",
   "title": "손목 삼각섬유연골(TFCC) 석회화 · 류마티스 관절염 변형",
   "en": "Wrist TFCC chondrocalcinosis (CPPD) & Rheumatoid arthritis deformity",
   "category": "lesion",
   "area": "어깨 · 팔 · 손",
   "scene": "o3d-hand",
   "sceneTitle": "손 · 손목",
   "parts": [
    "triangular-fibro-cartilage-disc",
    "lunate-bone"
   ],
   "partLabels": [
    "Triangular fibro cartilage disc",
    "Lunate bone (반달뼈)"
   ],
   "riskParts": [
    "radius",
    "ulna"
   ],
   "riskLabels": [
    "Radius (노뼈)",
    "Ulna (자뼈)"
   ],
   "marker": {
    "part": "triangular-fibro-cartilage-disc",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "kind": "lesion"
   },
   "model3d": {
    "type": "calcification",
    "part": "triangular-fibro-cartilage-disc",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "radius": 0.2,
    "count": 7
   },
   "surgical": null,
   "blender": null,
   "staging": null,
   "summary": "CPPD에서는 자뼈 먼쪽끝과 손목뼈 사이의 삼각섬유연골복합체(TFCC)에 선형 석회침착이 보이며, 류마티스 관절염은 MCP·PIP·손목관절을 대칭적으로 침범해 관절간격 협소·미란·아탈구를 만듭니다.",
   "keySigns": [
    "자뼈 먼쪽끝 관절면 위 TFCC 내 얇은 선형 석회 음영(연골석회화증)",
    "손목뼈·MCP 관절 주위 골감소, 관절간격 소실, 변연부 미란과 척측 편위"
   ],
   "concepts": [
    {
     "id": "cn.rheum.cppd.crystal-diagnosis",
     "title": "가성통풍 — 약한 양성 복굴절 마름모 결정"
    }
   ],
   "media": [
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc13730182_figure8-705-45-1064-631.jpg",
     "modality": "RADIOGRAPH",
     "title": "가성통풍 — 약한 양성 복굴절 마름모 결정",
     "findings": "손목 X선 — 삼각섬유연골복합체(TFCC)의 석회 침착(연골석회화증)",
     "look": [
      "자쪽 손목, 자뼈 머리와 세모뼈 사이(화살촉)의 가는 석회 음영"
     ],
     "answer": "가성통풍 — 약한 양성 복굴절 마름모 결정",
     "caption": "「Differential diagnosis. Wrist chondrocalcinosis. (A, B) Sagittal volar (A) and ulnar coronal (B) sonograms, with wrist X‐ray (B) in a 70‐year‐old female patient with CTS and episodes of acute wrist pain. In (A), B‐mode sonogram shows bulging of the volar capsule and ligaments of the wrist due to diffuse calcific deposits (black arrowheads). Note the appearance of the deposits: Diffuse, linear, punctate (black arrowheads). In (B), the same deposits can be found at the level of the TFCC. (C) the X‐ray image shows calcific deposits within the TFCC (open arrowheads), typical of chondrocalcinosis.」 — Ultrasound Findings in Symptomatic HADD of the Hand and Wrist. A Case Series of 37 Patients",
     "conceptId": "cn.rheum.cppd.crystal-diagnosis",
     "qid": "",
     "credit": "Ultrasound Findings in Symptomatic HADD of the Hand and Wrist. A Case Series of 37 Patients. J Clin Ultrasound. 2026 Jul 13;54(9):2163–76. doi: 10.1002/jcu.70312 (CC BY) — FIGURE 8",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13730182/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0457.jpg",
     "modality": "XR",
     "title": "류마티스·근골격 — 손목·손허리손가락관절이 무너진 손 X선과 특이 자가항체",
     "findings": "The radiograph shows collapse and fusion of the carpal bones, destruction of the radiocarpal joint, erosions and subluxation at the metacarpophalangeal joints, and periarticular osteopenia, while the distal interphalangeal joints are relatively spared. With long-standing symmetric wrist/MCP synovitis and no psoriasis or nail disease, this is advanced rheumatoid arthritis. Anti-CCP antibody is the most specific test (about 95 % specificity) and predicts erosive disease.",
     "look": [],
     "answer": "Anti-cyclic citrullinated peptide antibody",
     "caption": "Posteroanterior radiograph of the hand and wrist — single published case figure, unaltered (PMC Open Access Subset, CC BY)",
     "conceptId": "",
     "qid": "imaging-2026-0457",
     "credit": "Radiographic Findings of Inflammatory Arthritis and Mimics in the Hands. Diagnostics (Basel). 2022 Sep 2;12(9):2134. doi: 10.3390/diagnostics12092134 (CC BY) — Figure 5",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9498090/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0888.png",
     "modality": "MG",
     "title": "외과계 — 검진 유방촬영의 미세석회",
     "findings": "확대 사진에 가늘고(fine) 가지를 치는 선형 미세석회가 관을 따라 구역성으로 모여 있다 — 관 안의 괴사 찌꺼기에 생긴 석회로, BI-RADS 5(악성 가능성 95% 이상)의 형태다(옆의 둥근 굵은 석회 1개는 양성형). 조직 확인이 반드시 필요하고, 이런 미세석회는 초음파로 보이지 않으므로 유방촬영으로 위치를 잡는 정위(입체정위) 진공보조 생검을 한다.",
     "look": [],
     "answer": "정위 진공보조 생검",
     "caption": "유방촬영 두미 방향 영상에서 병변 둘레만 잘라 확대한 사진 (TCIA, CC BY 3.0 — 크롭과 등비 축소만, 표시 없음) ※ 원 자료에 나이·성별·병력이 공개되어 있지 않아 발문의 나이·성별·임상 상황은 문항 구성을 위해 임의로 정했다 — 영상 소견은 원 자료 그대로",
     "conceptId": "",
     "qid": "imaging-2026-0888",
     "credit": "CBIS-DDSM, The Cancer Imaging Archive (CC BY 3.0) · P_01425 LEFT CC",
     "license": "Creative Commons Attribution 3.0 Unported",
     "url": "https://nbia.cancerimagingarchive.net/viewer/?series=1.3.6.1.4.1.9590.100.1.2.327202378213120326229296954042180395555",
     "auto": true
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0837.png",
     "modality": "XR_MSK",
     "title": "류마티스·근골격 — 놀이터에서 넘어진 아이의 전완 변형",
     "findings": "X선에서 요골과 척골 골간(중하 1/3)에 각각 가로 방향 피질 단절이 있고 원위 성장판이 열려 있다 — 소아의 전완 양골 간부 골절이다. 피부 상처가 없고(폐쇄성) 맥박·감각·운동이 정상이며 수동 신전 시 통증 악화가 없어 구획증후군 소견도 없다. 소아는 골막이 두껍고 재형성(remodeling) 능력이 커서 각 변형이 어느 정도 남아도 자라며 교정되므로, 대부분 진정 하 도수 정복 후 팔꿈치까지 포함한 장상지 석고 고정으로 치료한다.",
     "look": [],
     "answer": "진정 하 도수 정복 후 장상지 석고 고정",
     "caption": "단순 X선, 왼쪽 위 기관 로고와 좌우·촬영 표지는 원본의 것 — 크기 조정만 (figshare, CC BY 4.0 — 크롭·보정 없음) ※ 원 자료에 나이·성별·병력이 공개되어 있지 않아 발문의 나이·성별·임상 상황은 문항 구성을 위해 임의로 정했다 — 영상 소견은 원 자료 그대로",
     "conceptId": "",
     "qid": "imaging-2026-0837",
     "credit": "FracAtlas (figshare, CC BY 4.0)",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://figshare.com/articles/dataset/The_dataset/22363012",
     "auto": true
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0576.png",
     "modality": "XR_MSK",
     "title": "류마티스·근골격 — 넘어진 지 2주 지나도 아픈 소아의 손목 측면 X선",
     "findings": "The lateral radiograph shows an open distal radial physis with an oblique fracture line that runs from the physis into the dorsal metaphysis, isolating a small metaphyseal fragment, and a thin layer of periosteal new bone along the dorsal cortex. Displacement and angulation are minimal. This is a Salter-Harris type II fracture of the distal radius that was missed on the day of injury and is now 2 weeks into healing; the periosteal reaction is callus, not infection. A nondisplaced healing type II fracture is treated with cast immobilization for a further 3 to 4 weeks, and growth disturbance is uncommon.",
     "look": [],
     "answer": "Short arm cast immobilization for 3 to 4 weeks",
     "caption": "Lateral radiograph of the left wrist and distal forearm; side marker as in the original, resized only (GRAZPEDWRI-DX, figshare, CC BY 4.0)",
     "conceptId": "cn.ortho.salter-harris-ii.healing-callus-cast",
     "qid": "imaging-2026-0576",
     "credit": "GRAZPEDWRI-DX (figshare, CC BY 4.0)",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://figshare.com/articles/dataset/GRAZPEDWRI-DX/14825193",
     "auto": true
    }
   ]
  },
  {
   "id": "lesion.ortho.atlas-jefferson",
   "title": "고리뼈(C1) 제퍼슨 파열 골절 (축방향 압박)",
   "en": "Atlas (C1) Jefferson burst fracture",
   "category": "fracture",
   "area": "등 · 척주 · 척수",
   "scene": "zanat-spine",
   "sceneTitle": "척주 인대 · 척수 · 말총",
   "parts": [
    "atlas-c1"
   ],
   "partLabels": [
    "Atlas (C1) (고리뼈)"
   ],
   "riskParts": [
    "axis-c2"
   ],
   "riskLabels": [
    "Axis (C2) (중쇠뼈)"
   ],
   "marker": {
    "part": "atlas-c1",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "kind": "fracture"
   },
   "model3d": {
    "type": "fracture_split",
    "part": "atlas-c1",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "normal": [
     0.95,
     0.1,
     0.1
    ],
    "displacement": [
     0.22,
     0.0,
     0.06
    ],
    "angulation": [
     0.0,
     12.0,
     0.0
    ]
   },
   "surgical": null,
   "blender": null,
   "staging": null,
   "summary": "다이빙 등 정수리 축방향 압박 시 뒤통수뼈 관절융기가 쐐기처럼 고리뼈(C1)의 외측덩이를 바깥으로 밀어 앞고리·뒤고리가 함께 부러집니다. 횡인대(transverse ligament) 파열 여부가 안정성을 가릅니다.",
   "keySigns": [
    "축상 CT에서 고리뼈 앞·뒤고리 양측/다발 골절선 확인",
    "개구치(open-mouth) X선에서 C1 외측덩이의 C2 대비 양측 합계 7 mm 이상 외측 전위"
   ],
   "concepts": [
    {
     "id": "cn.ortho.atlas-burst-fracture.mechanism",
     "title": "고리뼈 파열 — 앞·뒤고리가 다 끊기면 축성 압박"
    }
   ],
   "media": [
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc10228685_figure1_c.jpg",
     "modality": "CT",
     "title": "고리뼈 파열 — 앞·뒤고리가 다 끊기면 축성 압박",
     "findings": "고리뼈(C1) 축상 CT — 불안정 제퍼슨 골절(저자 캡션: 오른쪽 앞고리, 뒤고리 두 곳, 왼쪽 가쪽덩이 골절)",
     "look": [
      "위쪽 화살표 — 앞고리의 끊긴 자리",
      "아래쪽 화살표 셋 — 뒤고리와 가쪽덩이 쪽의 끊긴 자리",
      "고리 가운데의 치아돌기"
     ],
     "answer": "고리뼈 파열 — 앞·뒤고리가 다 끊기면 축성 압박",
     "caption": "「Preoperative CT scan (bone window) of craniocervical junction. (A) Sagittal CT revealed a dislocated odontoid type II-C fracture (red arrow) and an intradiploic arachnoid cyst in posterior wall of the posterior fossa (blue circle). (B) Coronal CT revealed no lateral dislocation of the fracture of the odontoid process (red arrow). (C) Axial CT scan revealed an unstable Jefferson's fracture (with fracture of the anterior arch on the right, dual fractures of the posterior arch and fracture of the left lateral mass of C1) (yellow arrows).」 — Case report: Interdisciplinary treatment of complex C1/C2 fractures in a patient with concomitant three-vessel coronary artery disease requiring bypass surgery",
     "conceptId": "cn.ortho.atlas-burst-fracture.mechanism",
     "qid": "",
     "credit": "Case report: Interdisciplinary treatment of complex C1/C2 fractures in a patient with concomitant three-vessel coronary artery disease requiring bypass surgery. Front Surg. 2023 May 16;10:1123947. doi: 10.3389/fsurg.2023.1123947 (CC BY) — Figure 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10228685/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0331.png",
     "modality": "CT",
     "title": "응급·중환자·외상 — 오토바이 사고 뒤 위쪽 목 통증과 경추 CT",
     "findings": "The CT shows a markedly widened gap between the posterior cortex of the anterior arch of C1 and the anterior cortex of the dens (double-headed arrow) — an increased atlantodental interval — without a fracture line through the dens or C2 body. The transverse ligament of the atlas is the structure that holds the dens against the anterior arch; when it tears, C1 slides forward on C2 and the interval widens (normal in adults ≤3 mm).",
     "look": [],
     "answer": "Transverse ligament of the atlas",
     "caption": "Midsagittal CT of the cervical spine, bone window; the double-headed arrow is from the original figure (PMC Open Access Subset, CC BY — no cropping or adjustment)",
     "conceptId": "",
     "qid": "imaging-2026-0331",
     "credit": "Atlantoaxial Subluxation Related to Axial Spondylarthritis: A Case-Based Systematic Review. Mediterr J Rheumatol. 2024 Dec 31;35(4):563–72. doi: 10.31138/mjr.070624.asr (CC BY) — Figure 1.",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11778602/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0467.png",
     "modality": "CT",
     "title": "응급·중환자·외상 — 고속 충돌 뒤 위쪽 목 통증과 경추 축상 CT",
     "findings": "The axial CT shows two breaks in the ring of the atlas: one through the anterior arch near the midline and one through the posterior arch on the patient's right. A C1 ring fracture is stable only while the transverse ligament holds the dens against the anterior arch; if the ligament is torn (seen directly on MRI, or inferred when the lateral masses overhang C2 by more than about 7 mm in total), C1 can slide on C2 and the injury needs surgical stabilization or halo immobilization.",
     "look": [],
     "answer": "Transverse ligament of the atlas",
     "caption": "Axial CT of the upper cervical spine at the level of the atlas, bone window — one panel cropped from a published case figure; the arrows are the authors' original markings (PMC Open Access Subset, CC BY — no adjustment)",
     "conceptId": "",
     "qid": "imaging-2026-0467",
     "credit": "Traumatic combined vertical atlanto-occipital and atlanto-axial dislocations with 2-part fracture of the atlas: Two case reports. Medicine (Baltimore). 2019 Nov 1;98(44):e17776. doi: 10.1097/MD.0000000000017776 (CC BY) — Figure 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6946329/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0508.png",
     "modality": "CT",
     "title": "응급·중환자·외상 — 얕은 물에 다이빙한 뒤의 위쪽 목 통증",
     "findings": "The CT shows a ring broken in several places: one fracture of the anterior arch and fractures of the posterior arch and the junction of the left lateral mass and posterior arch (arrows), with the dens centered in the ring. A ring fractured both in front and behind is the burst (Jefferson) fracture of C1. It results from an axial load on the vertex — here diving into shallow water — that drives the occipital condyles down into the wedge-shaped lateral masses and forces them apart, breaking the ring at its weakest points. Neurologic deficits are usually absent because the canal widens rather than narrows.",
     "look": [],
     "answer": "Axial compression transmitted from the vertex through the occipital condyles",
     "caption": "Axial CT, bone window; arrows are from the original published figure — one panel cropped, no other change (PMC Open Access Subset, CC BY)",
     "conceptId": "cn.ortho.atlas-burst-fracture.mechanism",
     "qid": "imaging-2026-0508",
     "credit": "Case report: Interdisciplinary treatment of complex C1/C2 fractures in a patient with concomitant three-vessel coronary artery disease requiring bypass surgery. Front Surg. 2023 May 16;10:1123947. doi: 10.3389/fsurg.2023.1123947 (CC BY) — Figure 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10228685/",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.ortho.odontoid-c2",
   "title": "중쇠뼈(C2) 치아돌기 II형 골절 · 과신전 손상",
   "en": "Axis (C2) Type II odontoid fracture & Hangman injury",
   "category": "fracture",
   "area": "등 · 척주 · 척수",
   "scene": "zanat-spine",
   "sceneTitle": "척주 인대 · 척수 · 말총",
   "parts": [
    "axis-c2"
   ],
   "partLabels": [
    "Axis (C2) (중쇠뼈)"
   ],
   "riskParts": [
    "atlas-c1"
   ],
   "riskLabels": [
    "Atlas (C1) (고리뼈)"
   ],
   "marker": {
    "part": "axis-c2",
    "rel": [
     0.0,
     0.72,
     0.0
    ],
    "kind": "fracture"
   },
   "model3d": {
    "type": "fracture_split",
    "part": "axis-c2",
    "rel": [
     0.0,
     0.72,
     0.0
    ],
    "normal": [
     0.05,
     0.98,
     0.1
    ],
    "displacement": [
     0.04,
     0.02,
     -0.22
    ],
    "angulation": [
     -14.0,
     0.0,
     0.0
    ]
   },
   "surgical": null,
   "blender": null,
   "staging": null,
   "summary": "고령 낙상에서 턱을 부딪쳐 과신전될 때 빈발하는 II형 치아돌기(odontoid) 기저부 골절은 혈류 공급이 취약해 불유합 위험이 크고 불안정합니다.",
   "keySigns": [
    "시상·관상 경추 CT에서 치아돌기 기저부(몸통 이행부) 횡골절 및 전위",
    "고령 환자 경미한 두경부 외상 후 목 통증 시 측면 X선 한계로 경추 CT 필수"
   ],
   "concepts": [
    {
     "id": "cn.ortho.odontoid-fracture.diagnosis",
     "title": "치아돌기 골절 — 골절선이 허리에 머무나, 몸통으로 가나"
    }
   ],
   "media": [
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc10228685_figure1_a.jpg",
     "modality": "CT",
     "title": "치아돌기 골절 — 골절선이 허리에 머무나, 몸통으로 가나",
     "findings": "상부 경추 시상 CT — 전위된 II형 치아돌기 골절(저자 캡션: odontoid type II-C)",
     "look": [
      "빨간 화살표 — 치아돌기 기저부를 비스듬히 가로지르는 골절선",
      "골절선 아래 C2 몸통 해면골은 이어져 있음"
     ],
     "answer": "치아돌기 골절 — 골절선이 허리에 머무나, 몸통으로 가나",
     "caption": "「Preoperative CT scan (bone window) of craniocervical junction. (A) Sagittal CT revealed a dislocated odontoid type II-C fracture (red arrow) and an intradiploic arachnoid cyst in posterior wall of the posterior fossa (blue circle). (B) Coronal CT revealed no lateral dislocation of the fracture of the odontoid process (red arrow). (C) Axial CT scan revealed an unstable Jefferson's fracture (with fracture of the anterior arch on the right, dual fractures of the posterior arch and fracture of the left lateral mass of C1) (yellow arrows).」 — Case report: Interdisciplinary treatment of complex C1/C2 fractures in a patient with concomitant three-vessel coronary artery disease requiring bypass surgery",
     "conceptId": "cn.ortho.odontoid-fracture.diagnosis",
     "qid": "",
     "credit": "Case report: Interdisciplinary treatment of complex C1/C2 fractures in a patient with concomitant three-vessel coronary artery disease requiring bypass surgery. Front Surg. 2023 May 16;10:1123947. doi: 10.3389/fsurg.2023.1123947 (CC BY) — Figure 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10228685/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0321.png",
     "modality": "CT",
     "title": "응급·중환자·외상 — 넘어져 턱을 부딪친 초고령 여성의 목 통증",
     "findings": "정중시상 CT 에서 치아돌기가 C2 몸통과 만나는 기저부(잘록한 목)를 가로지르는 골절선이 있고, 치아돌기 골편이 앞아래로 밀리며 뒤로 꺾였다(화살표). 골절선 아래 C2 몸통의 피질과 해면골은 이어져 있어 몸통으로 뻗지 않는다. 기저부 골절은 Anderson-D'Alonzo II형이며, 고령자가 넘어져 목이 과신전·과굴곡되어 생기는 가장 흔한 경추 골절이다.",
     "look": [],
     "answer": "치아돌기 기저부 골절",
     "caption": "경추 정중시상 CT 뼈창, 원 그림의 한 패널 — 화살표·패널 문자는 원 그림의 것 (PMC Open Access Subset, CC BY — 보정 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0321",
     "credit": "Traumatic atlantoaxial anteroinferior subluxation with dens and Hangman fractures: A case report. Medicine (Baltimore). 2021 Jan 22;100(3):e24396. doi: 10.1097/MD.0000000000024396 (CC BY) — Figure 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7837991/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0445.png",
     "modality": "CT",
     "title": "응급·중환자·외상 — 넘어진 고령 남성의 목 통증과 시상 경추 CT",
     "findings": "The sagittal CT shows a fracture line crossing the base of the dens (arrow), at its junction with the C2 body, with slight displacement of the dens fragment; the line does not run down into the cancellous C2 body. In an older adult who falls forward onto the head, this is the typical type II odontoid fracture — the most common C2 fracture in the elderly.",
     "look": [],
     "answer": "Fracture through the base of the dens (type II odontoid fracture)",
     "caption": "Sagittal CT of the upper cervical spine and craniocervical junction, bone window — one panel cropped from a published case figure; the red arrow and blue ellipse are the authors' original markings (PMC Open Access Subset, CC BY — no adjustment)",
     "conceptId": "cn.ortho.odontoid-fracture.diagnosis",
     "qid": "imaging-2026-0445",
     "credit": "Case report: Interdisciplinary treatment of complex C1/C2 fractures in a patient with concomitant three-vessel coronary artery disease requiring bypass surgery. Front Surg. 2023 May 16;10:1123947. doi: 10.3389/fsurg.2023.1123947 (CC BY) — Figure 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10228685/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0409.jpg",
     "modality": "CT",
     "title": "류마티스·근골격 — 외상 없이 생긴 목 통증과 척수병증의 경추 CT",
     "findings": "The CT shows a separate, rounded ossicle surrounded by smooth corticated bone near the anterior arch of C1, while the top of the C2 body is rounded and smooth and no normal dens is present. Smooth cortical margins on both sides of the gap mean a long-standing developmental or remote-post-traumatic separation — os odontoideum — rather than an acute fracture. The upper motor neuron signs reflect atlantoaxial instability compressing the cord.",
     "look": [],
     "answer": "Os odontoideum",
     "caption": "Midsagittal CT reconstruction of the cervical spine; the asterisk is the authors' original marker — single published case figure, unaltered (PMC Open Access Subset, CC BY)",
     "conceptId": "",
     "qid": "imaging-2026-0409",
     "credit": "Os odontoideum associated with a retro-odontoid cyst treated with posterior C1–C3 fixation: A case report and literature review. Front Surg. 2023 Jan 6;9:1006167. doi: 10.3389/fsurg.2022.1006167 (CC BY) — Figure 2",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9852344/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0281.png",
     "modality": "CT",
     "title": "외과계 — 계단에서 넘어져 이마를 부딪친 뒤 목 통증",
     "findings": "The axial CT through C2 shows fracture lines through both sides of the neural arch at its junction with the vertebral body (the pars interarticularis/pedicles), separating the posterior elements from the body. This is a traumatic spondylolisthesis of the axis (hangman fracture). Striking the forehead in a fall drives the head into hyperextension while the body weight loads the spine axially, so the C2 neural arch fails between the C1 lateral masses above and the C3 facets below.",
     "look": [],
     "answer": "Hyperextension with axial loading",
     "caption": "Non-contrast axial CT — one panel cropped from a published case figure, arrows as in the original (PMC Open Access Subset, CC BY; no color adjustment)",
     "conceptId": "",
     "qid": "imaging-2026-0281",
     "credit": "Don’t Hang Around, It Could Be Incidental: A Case Report of Hangman’s Fracture and Review of the Literature. Cureus. 2024 Jun 27;16(6):e63285. doi: 10.7759/cureus.63285 (CC BY) — Figure 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11283068/",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.ortho.c1c2-subluxation",
   "title": "환추축추 회전 아탈구 · 고리뒤통수 탈구",
   "en": "Atlantoaxial rotatory subluxation & Craniocervical dislocation",
   "category": "dislocation",
   "area": "등 · 척주 · 척수",
   "scene": "zanat-spine",
   "sceneTitle": "척주 인대 · 척수 · 말총",
   "parts": [
    "atlas-c1",
    "axis-c2"
   ],
   "partLabels": [
    "Atlas (C1) (고리뼈)",
    "Axis (C2) (중쇠뼈)"
   ],
   "riskParts": [
    "intervertebral-disc-c2-c3"
   ],
   "riskLabels": [
    "Intervertebral disc C2-C3 (척추사이원반)"
   ],
   "marker": {
    "part": "atlas-c1",
    "rel": [
     0.0,
     0.35,
     0.0
    ],
    "kind": "dislocation"
   },
   "model3d": {
    "type": "dislocation",
    "part": "atlas-c1",
    "rel": [
     0.0,
     0.35,
     0.0
    ],
    "offset": [
     0.14,
     0.06,
     0.12
    ],
    "rotation": [
     6.0,
     26.0,
     -10.0
    ]
   },
   "surgical": null,
   "blender": null,
   "staging": null,
   "summary": "소아 외상·인두염(Grisel) 뒤 고개가 한쪽으로 기울고 돌아가지 않을 때 C1-C2 회전 아탈구를 의심합니다. 고리뒤통수 해리는 견인(traction) 금기이며 엄격 고정 후 후두-경추 유합술이 필요합니다.",
   "keySigns": [
    "축상 CT에서 C1 고리가 C2 위에 비대칭 회전·전위(ADI 증가 여부로 횡인대 평가)",
    "고리뒤통수 해리에서 기저-치돌기 간격(BDI > 12 mm) 확대 및 척추앞 연부조직 부종"
   ],
   "concepts": [
    {
     "id": "cn.ortho.atlantoaxial-rotatory-subluxation.diagnosis",
     "title": "환축추 회전 아탈구 — 고리가 통째로 돌았나, 끊어졌나"
    },
    {
     "id": "cn.ortho.craniocervical-dislocation.no-traction-fusion",
     "title": "두개경추 탈구 — 견인하지 말고 고정 후 유합"
    }
   ],
   "media": [
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc8078422_figure1_e.jpg",
     "modality": "CT",
     "title": "환축추 회전 아탈구 — 고리가 통째로 돌았나, 끊어졌나",
     "findings": "C1 축상 CT — 환추 고리가 회전하고 오른쪽 외측괴가 앞으로 전위(Fielding–Hawkins II형 회전 아탈구)",
     "look": [
      "끊어지지 않은 C1 고리가 정중선에 대해 돌아감(저자의 두 선)",
      "오른쪽 외측괴가 왼쪽보다 앞에 놓임"
     ],
     "answer": "환축추 회전 아탈구 — 고리가 통째로 돌았나, 끊어졌나",
     "caption": "「Lateral radiograph (A) showing anteriorly displaced transverse dens fracture along with ossiculum terminale (white arrow), increased atlanto-dental interval (ADI) of 4.5 mm (dark line), and increased anterior soft tissue swelling (dotted white arrows). Open mouth view (B) showing transverse dens fracture (white arrow), asymmetric distance between the lateral mass and dens (dark arrows), and anteriorly displaced right lateral mass of C1 (asterisk). Sagittal (C) and coronal (D) reconstructed computed tomography (CT) scans showing the same finding s more clearly. Axial CT (E and F) scans clearly showing anteriorly displaced and rotated right lateral mass of C1 to the left side and increased ADI of 4.5 mm, which indicating type II atlanto-axial rotatory subluxation (AARS) (according to Fielding and Hawkins classification).」 — Traumatic atlanto-axial rotatory subluxation and dens fracture with subaxial SCIWORA of Brown-Sequard syndrome: A case report",
     "conceptId": "cn.ortho.atlantoaxial-rotatory-subluxation.diagnosis",
     "qid": "",
     "credit": "Traumatic atlanto-axial rotatory subluxation and dens fracture with subaxial SCIWORA of Brown-Sequard syndrome: A case report. Medicine (Baltimore). 2021 Apr 23;100(16):e25588. doi: 10.1097/MD.0000000000025588 (CC BY) — Figure 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8078422/",
     "auto": false
    },
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc6946329_figure2_a.jpg",
     "modality": "RADIOGRAPH",
     "title": "두개경추 탈구 — 견인하지 말고 고정 후 유합",
     "findings": "외상성 고리뒤통수·고리중쇠 세로 탈구 — 기저-치돌기 간격 확대와 고리뼈 앞고리 골절 조각",
     "look": [
      "가는 화살표: 치돌기 끝보다 훨씬 위에 떨어진 기저",
      "굵은 화살표: 고리뼈 앞고리의 골절 조각"
     ],
     "answer": "두개경추 탈구 — 견인하지 말고 고정 후 유합",
     "caption": "「Lateral radiograph of the cervical spine revealed increased soft tissue swelling, horizontal split fracture of the anterior arch of the atlas (thick arrow), and increased basion-dental interval of 24 mm (arrow) (A). Sagittal MRI revealed complete rupture of the ligamentous complex (white arrows) and severe intramedullary cord hemorrhage at the occipito-cervical junction (thick arrow) (B). Coronal 2-D CT revealed vertical displacement of the occipital condyles (asterisks), and increased atlanto-axial joints (dotted arrows) (C). Sagittal 2-D CT revealed horizontal split fracture of the anterior arch of the atlas (thick arrows), increased atlanto-axial joints (dotted arrows), and increased basion-dental interval of 24 mm (arrow) (D). Axial CT revealed 2-part fracture of the atlas, including anterior arch fracture (thick arrow) and posterior arch fracture (arrow) (E and F). Parasagittal 2-D CT scans demonstrated vertical displacement of the occipital condyles (asterisks) with respect to the lateral mass of the atlas and posterior arch fracture of the atlas (arrowhead) (G and H). At 1 year post-surgery, plain radiographs of the cervical spine revealed solid fusion of the occipitocervical junction (I and J).」 — Traumatic combined vertical atlanto-occipital and atlanto-axial dislocations with 2-part fracture of the atlas: Two case reports",
     "conceptId": "cn.ortho.craniocervical-dislocation.no-traction-fusion",
     "qid": "",
     "credit": "Traumatic combined vertical atlanto-occipital and atlanto-axial dislocations with 2-part fracture of the atlas: Two case reports. Medicine (Baltimore). 2019 Nov 1;98(44):e17776. doi: 10.1097/MD.0000000000017776 (CC BY) — Figure 2",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6946329/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0283.png",
     "modality": "XR_MSK",
     "title": "소아청소년 — 넘어진 뒤 고개가 기울어진 아이의 경추 X선",
     "findings": "X선에서 C1 앞고리 뒷면과 치아돌기 앞면 사이(환추치간격, ADI)가 6 mm 로 넓어져 있다. 이 간격을 일정하게 붙잡아 두는 구조가 치아돌기 뒤를 가로지르는 환추 횡인대다. 소아의 정상 ADI 는 5 mm 이하(성인 3 mm 이하)이므로 6 mm 는 횡인대 손상으로 C1 이 C2 위에서 앞으로 미끄러진 환축추 불안정이다.",
     "look": [],
     "answer": "환추 횡인대",
     "caption": "중립 자세 측면 경추 X선, 양방향 화살표와 패널 문자는 원 그림의 것 — 출판된 증례 그림에서 한 패널만 잘라냄 (PMC Open Access Subset, CC BY — 보정 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0283",
     "credit": "Successful Non-operative Management of Unstable Jefferson Fracture With Transverse Atlantal Ligament Injury (Dickman Type I and IIb) in a Pediatric Patient: A Case Report. Cureus. 2024 Aug 22;16(8):e67522. doi: 10.7759/cureus.67522 (CC BY) — Figure 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11416153/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0433.png",
     "modality": "CT",
     "title": "소아청소년 — 철봉에서 떨어진 뒤 고개가 기운 아이의 환추 CT",
     "findings": "After minor trauma the child holds a 'cock-robin' posture (tilt to one side, chin rotated to the other) and cannot correct it. On the axial CT the ring of the atlas is rotated relative to the dens, with the right lateral mass displaced anteriorly — the atlas is locked in rotation on the axis. This is atlantoaxial rotatory subluxation (fixation).",
     "look": [],
     "answer": "Atlantoaxial rotatory subluxation",
     "caption": "Axial CT at the level of the atlas, bone window — one panel cropped from a published case figure; the two black lines and the panel letter are the authors' original markings (PMC Open Access Subset, CC BY — no adjustment)",
     "conceptId": "cn.ortho.atlantoaxial-rotatory-subluxation.diagnosis",
     "qid": "imaging-2026-0433",
     "credit": "Traumatic atlanto-axial rotatory subluxation and dens fracture with subaxial SCIWORA of Brown-Sequard syndrome: A case report. Medicine (Baltimore). 2021 Apr 23;100(16):e25588. doi: 10.1097/MD.0000000000025588 (CC BY) — Figure 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8078422/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0373.jpg",
     "modality": "CT",
     "title": "외과계 — 고속 충돌 뒤 두개-경추 이음부 CT",
     "findings": "정중시상 CT에서 기저골(basion)과 치아돌기 끝·환추 앞고리 사이가 크게 벌어져 있고 그 사이 연부조직이 넓다. 아래 경추의 정렬은 보존되어 있다. 고속 충돌 뒤 사지 근력 약화와 외전신경 마비가 함께 있으면 후두골과 환추를 잇는 인대(덮개막·날개인대)가 끊어진 환추-후두 탈구다. 인대성 손상이라 저절로 붙지 않으므로 견인을 피하고 내고정(후두-경추 고정술)으로 안정화한다.",
     "look": [],
     "answer": "후두-경추 고정술",
     "caption": "경추 정중시상 CT 재구성 뼈창, 화살표와 아래 방향 표지는 원 그림의 것 (PMC Open Access Subset, CC BY — 크롭·보정 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0373",
     "credit": "Atlanto-Occipital Dissociation With Catastrophic Neurological Injury: Ethical Challenges in the Intensive Care Setting. Cureus. 2025 Dec 13;17(12):e99105. doi: 10.7759/cureus.99105 (CC BY) — Figure 2",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12794498/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0431.jpg",
     "modality": "CT",
     "title": "응급·중환자·외상 — 오토바이 사고 뒤 두개-경추 이음부 CT 와 동반 손상 선별",
     "findings": "Both occipital condyle–C1 joints are widened and incongruent while the C1–C2 joints below are normal: atlanto-occipital (craniocervical) dissociation. This high-energy upper cervical injury is a high-risk criterion for blunt cerebrovascular injury of the vertebral and internal carotid arteries, which often causes stroke hours to days later. CT angiography of the head and neck is the screening test of choice, so antithrombotic therapy can be started before ischemia occurs.",
     "look": [],
     "answer": "CT angiography of the head and neck",
     "caption": "Coronal CT reconstruction of the craniocervical junction and cervical spine; red arrows are from the original figure (PMC Open Access Subset, CC BY — single-panel figure as published, no cropping or adjustment)",
     "conceptId": "",
     "qid": "imaging-2026-0431",
     "credit": "Atlanto-Occipital Dissociation With Catastrophic Neurological Injury: Ethical Challenges in the Intensive Care Setting. Cureus. 2025 Dec 13;17(12):e99105. doi: 10.7759/cureus.99105 (CC BY) — Figure 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12794498/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0575.png",
     "modality": "XR_MSK",
     "title": "응급·외상 — 정면 충돌 뒤 목 통증을 호소하는 젊은 여성의 경추 측면 X선",
     "findings": "측면 X선에서 머리뼈 기저(basion)가 치돌기 끝보다 훨씬 위에 떨어져 있어 기저-치돌기 간격이 크게 넓어졌고(가는 화살표), 고리뼈 앞고리에 골절 조각(굵은 화살표)과 척추앞 연부조직 부종이 있다. 두개골과 위쪽 경추를 잇는 인대(덮개막·날개인대)가 끊어진 두개경추(고리뒤통수) 탈구다. 이 손상은 인대성이라 저절로 붙지 않으며, 견인을 하면 수직 분리가 더 벌어져 뇌간·척수가 늘어난다. 신경학적 결손이 없어도 모래주머니·테이프로 머리를 엄격히 고정하고 견인 없이 후두골-경추 내고정 유합술을 한다.",
     "look": [],
     "answer": "경추를 엄격히 고정한 채 후두골-경추 유합술을 준비한다",
     "caption": "경추 측면 단순 X선, 화살표·패널 글자는 원 논문 그림의 것 — 한 패널만 잘라냄, 그 밖의 변경 없음 (PMC Open Access Subset, CC BY)",
     "conceptId": "cn.ortho.craniocervical-dislocation.no-traction-fusion",
     "qid": "imaging-2026-0575",
     "credit": "Traumatic combined vertical atlanto-occipital and atlanto-axial dislocations with 2-part fracture of the atlas: Two case reports. Medicine (Baltimore). 2019 Nov 1;98(44):e17776. doi: 10.1097/MD.0000000000017776 (CC BY) — Figure 2",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6946329/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0408.png",
     "modality": "XR_MSK",
     "title": "응급·중환자·외상 — 교통사고 뒤 목 통증과 측면 경추 X선",
     "findings": "측면 X선에서 C2 몸통이 C3 위로 앞쪽으로 밀리고 C2-3 사이가 각지게 꺾여 있으며 C2 몸통 뒤 신경궁에 단절이 보인다 — 이마를 부딪친 과신전·축성 부하로 생긴 C2 외상성 척추전방전위증(Hangman 골절)이다. 신경 결손이 없어도 불안정 손상이므로 고정을 유지한 채 경추 CT 로 골절선·전위 정도와 척추동맥 경로(횡돌기공)를 평가한 뒤 치료를 정한다.",
     "look": [],
     "answer": "경추 고정을 유지하고 경추 CT를 시행한다",
     "caption": "경추 측면 단순 X선 — 출판된 증례 그림 한 컷 그대로 (PMC Open Access Subset, CC BY — 자르기·보정 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0408",
     "credit": "Postoperative Dysphagia Subsequent to Posterior Fixation of an Axis Fracture Without Cranial Fixation: A Case Report. Cureus. 2023 Mar 25;15(3):e36664. doi: 10.7759/cureus.36664 (CC BY) — Figure 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10124316/",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.ortho.thoracolumbar-fracture",
   "title": "흉추 · 흉요추 외상성 파열골절 & 골다공증 압박골절",
   "en": "Thoracolumbar burst fracture & Osteoporotic compression fracture",
   "category": "fracture",
   "area": "등 · 척주 · 척수",
   "scene": "zanat-spine",
   "sceneTitle": "척주 인대 · 척수 · 말총",
   "parts": [
    "vertebra-t12",
    "vertebra-l1",
    "vertebra-t11"
   ],
   "partLabels": [
    "Vertebra T12 (열두째등뼈)",
    "Vertebra L1 (첫째허리뼈)",
    "Vertebra T11 (열한째등뼈)"
   ],
   "riskParts": [
    "cauda-equina"
   ],
   "riskLabels": [
    "Cauda equina (말총)"
   ],
   "marker": {
    "part": "vertebra-t12",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "kind": "fracture"
   },
   "model3d": {
    "type": "fracture_split",
    "part": "vertebra-t12",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "normal": [
     0.05,
     0.96,
     0.2
    ],
    "displacement": [
     0.0,
     -0.1,
     -0.18
    ],
    "angulation": [
     15.0,
     0.0,
     0.0
    ]
   },
   "surgical": {
    "kind": "pin_fixation",
    "label": "척추 후방 감압 및 척추경 나사 유합술 (Pedicle screw)",
    "note": "T11–L1 신경근 압박 골편(retropulsion) 감압 후 양측 척추경을 통해 티타늄 나사·로드로 척주를 안정화합니다.",
    "part": "vertebra-t12",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "posture": "prone",
    "axes": [
     [
      0.3,
      0.1,
      -0.95
     ],
     [
      -0.3,
      0.1,
      -0.95
     ]
    ],
    "length": 1.4,
    "steps": [
     "후궁절제술로 척추관 내 돌출 골편 감압 및 마미 신경 보호",
     "손상 상·하 분절 양측 척추경에 티타늄 나사 삽입",
     "로드 연결 및 척주 정렬 복원 후 골이식 유합"
    ]
   },
   "blender": null,
   "staging": null,
   "summary": "단단한 흉추와 유연한 요추가 만나는 흉요추 이행부(T11–L2)는 파열골절(burst fracture)과 압박골절이 가장 흔합니다. 뒤기둥(posterior column) 침범과 척추관 내 골편 돌출이 신경 손상을 결정합니다.",
   "keySigns": [
    "시상 CT에서 척추체 앞뒤 높이 감소 및 뒤쪽 골편의 척추관 후방 돌출(retropulsion)",
    "신경학적 결손 동반 외상성 불안정 골절은 조기 감압 및 후방 유합술 고려"
   ],
   "concepts": [],
   "media": [
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0762.jpg",
     "modality": "CT",
     "title": "응급 — 등 위로 무거운 물체가 떨어진 젊은 여성",
     "findings": "The CT shows the upper thoracic vertebra translated anteriorly over the vertebra below with loss of alignment of the vertebral bodies and spinal canal and a comminuted lower vertebral body. Translation means that the anterior, middle, and posterior columns are all disrupted — a fracture-dislocation, the most unstable thoracolumbar injury. Even with an intact neurologic examination, the spine cannot protect the cord, so reduction and posterior instrumented fusion are indicated.",
     "look": [],
     "answer": "Surgical reduction with posterior instrumented fusion",
     "caption": "Sagittal reformatted CT of the thoracic spine, bone window; the blue tint is from the original published figure, used without cropping (PMC Open Access Subset, CC BY)",
     "conceptId": "",
     "qid": "imaging-2026-0762",
     "credit": "Severe fracture-dislocation of the thoracic spine without any neurological deficit. World J Surg Oncol. 2017 Jan 5;15:3. doi: 10.1186/s12957-016-1070-7 (CC BY) — Fig. 2",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC5217254/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0682.png",
     "modality": "CT",
     "title": "응급·외상 — 교통사고 뒤 두 다리를 못 움직이는 환자의 척추 CT",
     "findings": "Sagittal CT shows loss of height of an upper lumbar vertebral body with a posterosuperior fragment retropulsed into the spinal canal; the axial CT shows a comminuted body with bone occupying the anterior canal, and the axial T2 MRI shows the thecal sac compressed at the same level. This is a burst fracture with failure of the anterior and middle columns and severe canal compromise. The patient has a complete motor and sensory deficit below the injury. A burst fracture with a neurologic deficit is unstable and requires early surgical decompression of the canal and instrumented stabilization.",
     "look": [],
     "answer": "Early surgical decompression and posterior stabilization",
     "caption": "A: sagittal CT (bone window) of the thoracolumbar spine; B: axial CT at the injured level; C: axial T2-weighted MRI at the same level. Panels A–C of a published case figure, panel D cropped, original panel letters and orientation markers kept (PMC Open Access Subset, CC BY)",
     "conceptId": "",
     "qid": "imaging-2026-0682",
     "credit": "Percutaneous pedicle screw fixation combined with transforaminal endoscopic spinal canal decompression for the treatment of thoracolumbar burst fracture with severe neurologic deficit: A case report. Medicine (Baltimore). 2020 May 22;99(21):e20276. doi: 10.1097/MD.0000000000020276 (CC BY) — Figure 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7249900/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0147.png",
     "modality": "MR",
     "title": "류마티스·근골격 — 넘어진 뒤 생긴 등 통증",
     "findings": "The MRI shows loss of height of a vertebral body at the thoracolumbar junction with a band of high STIR signal (bone marrow edema), indicating an acute compression fracture. It occurred after a fall from standing height, so it is a fragility fracture. In a postmenopausal woman, a low-trauma vertebral or hip fracture establishes the clinical diagnosis of osteoporosis regardless of a T-score in the osteopenic range. Secondary causes (hypercalcemia, renal disease, vitamin D deficiency, myeloma) are not suggested by the laboratory results. First-line therapy is an oral bisphosphonate such as alendronate, which reduces the risk of new vertebral fractures by about half.",
     "look": [],
     "answer": "Oral alendronate",
     "caption": "Sagittal STIR MRI of the thoracolumbar spine; a single panel cropped from a published multi-panel figure, panel letters removed, arrow as in the original (PMC Open Access Subset, CC BY; no resizing of proportions or color change)",
     "conceptId": "",
     "qid": "imaging-2026-0147",
     "credit": "Compression fracture of the T12 vertebra combined with diaphragmatic hernia after low-energy trauma: a case report and literature review. Front Surg. 2026 Aug 12;13:1851167. doi: 10.3389/fsurg.2026.1851167 (CC BY) — Figure 3",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13506679/",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.neuro.lumbar-disc-herniation",
   "title": "요추 추간판 탈출증 (L4–L5 · L5–S1 신경근 압박)",
   "en": "Lumbar disc herniation compressing nerve roots",
   "category": "lesion",
   "area": "등 · 척주 · 척수",
   "scene": "zanat-spine",
   "sceneTitle": "척주 인대 · 척수 · 말총",
   "parts": [
    "intervertebral-disc-l5-s1",
    "intervertebral-disc-l4-l5"
   ],
   "partLabels": [
    "Intervertebral disc L5-S1 (척추사이원반)",
    "Intervertebral disc L4-L5 (척추사이원반)"
   ],
   "riskParts": [
    "cauda-equina",
    "vertebra-l5"
   ],
   "riskLabels": [
    "Cauda equina (말총)",
    "Vertebra L5 (다섯째허리뼈)"
   ],
   "marker": {
    "part": "intervertebral-disc-l5-s1",
    "rel": [
     0.0,
     0.5,
     -0.35
    ],
    "kind": "lesion"
   },
   "model3d": {
    "type": "herniation",
    "part": "intervertebral-disc-l5-s1",
    "rel": [
     0.0,
     0.5,
     -0.35
    ],
    "offset": [
     0.22,
     -0.05,
     -0.45
    ],
    "radius": 0.34,
    "viewDir": [
     0.74,
     0.14,
     -0.66
    ]
   },
   "surgical": {
    "kind": "decompression_repair",
    "label": "현미경 요추 추간판 절제술 (Microdiscectomy)",
    "note": "황색인대를 열어 신경근을 견인한 뒤 신경근·경막낭을 누르는 돌출 추간판 조각을 선택적으로 감압 제거합니다.",
    "part": "intervertebral-disc-l5-s1",
    "rel": [
     0.0,
     0.5,
     -0.35
    ],
    "posture": "prone",
    "axes": [
     [
      0.2,
      0.0,
      -0.95
     ]
    ],
    "length": 1.3,
    "steps": [
     "후방 후궁간 창(laminotomy) 확보 및 신경근 확인",
     "압박된 신경근을 조심스럽게 내측 견인",
     "탈출된 수핵 조각 제거 후 신경근 자유 이동 확인"
    ]
   },
   "blender": {
    "video": "assets/atlas3d/blender/lumbar-microdiscectomy.mp4",
    "poster": "assets/atlas3d/blender/lumbar-microdiscectomy-poster.png",
    "label": "Blender Cycles FHD · 복와위 L5–S1 후방 미세현미경 디스크 절제술",
    "note": "복와위(Prone) 구멍포 아래 온전한 피부의 순차 절개와 척주세움근 견인 후 L5 후궁절제창·황색인대 절제, 척수경막·신경근 내측 견인 보호 및 탈출 수핵 적출을 거쳐, 견인기 제거 후 흉요근막·피하지방·피부 단속 봉합으로 마무리하는 Full HD(1080p) 영상입니다.",
    "posture": "prone",
    "posture_label": "복와위 · 후방 현미경 감압 (Prone Posterior Microdiscectomy)",
    "duration": 6.0,
    "poster_t": 0.5843,
    "stages": [
     {
      "t": 0.1,
      "label": "1. 복와위 · 다층 절개 · 근육 견인"
     },
     {
      "t": 0.3,
      "label": "2. L5 후궁창 · 황색인대 절제"
     },
     {
      "t": 0.52,
      "label": "3. 신경근 내측 견인 보호"
     },
     {
      "t": 0.74,
      "label": "4. 탈출 수핵 적출 · 감압"
     },
     {
      "t": 0.96,
      "label": "5. 근막·피부 단속 봉합 마무리"
     }
    ],
    "annotations": [
     {
      "id": "erector",
      "en": "Erector spinae muscle",
      "ko": "척주세움근",
      "cls": "muscle",
      "abbr": "ES",
      "short": "Erector spinae",
      "part": "right-erector-spinae-muscle",
      "risk": false,
      "appear": [
       0.2,
       0.78
      ],
      "track": [
       [
        0.0,
        39.3,
        24.9
       ],
       [
        0.112,
        39.1,
        24.6
       ],
       [
        0.225,
        38.9,
        25.1
       ],
       [
        0.337,
        38.7,
        25.1
       ],
       [
        0.449,
        38.6,
        24.9
       ],
       [
        0.562,
        38.7,
        25.1
       ],
       [
        0.674,
        38.8,
        25.4
       ],
       [
        0.787,
        39.0,
        25.7
       ],
       [
        0.899,
        38.9,
        24.2
       ],
       [
        1.0,
        39.0,
        24.3
       ]
      ]
     },
     {
      "id": "lamina_l5",
      "en": "Vertebra L5 (Lamina)",
      "ko": "제5요추 후궁",
      "cls": "bone",
      "abbr": "L5",
      "short": "L5 lamina",
      "part": "vertebra-l5",
      "risk": false,
      "appear": [
       0.2,
       0.78
      ],
      "track": [
       [
        0.0,
        45.6,
        60.8
       ],
       [
        0.112,
        45.5,
        61.0
       ],
       [
        0.225,
        45.4,
        61.4
       ],
       [
        0.337,
        45.2,
        61.8
       ],
       [
        0.449,
        45.2,
        61.9
       ],
       [
        0.562,
        45.2,
        61.8
       ],
       [
        0.674,
        45.3,
        61.6
       ],
       [
        0.787,
        45.3,
        61.4
       ],
       [
        0.899,
        45.4,
        61.2
       ],
       [
        1.0,
        45.4,
        61.2
       ]
      ]
     },
     {
      "id": "dura",
      "en": "Spinal dura / Cauda equina",
      "ko": "척수경막 · 말총",
      "cls": "nerve",
      "abbr": "CE",
      "short": "Cauda equina",
      "part": "cauda-equina",
      "risk": true,
      "appear": [
       0.22,
       0.78
      ],
      "track": [
       [
        0.0,
        50.8,
        56.1
       ],
       [
        0.112,
        50.8,
        56.2
       ],
       [
        0.225,
        50.8,
        56.3
       ],
       [
        0.337,
        50.8,
        56.5
       ],
       [
        0.449,
        50.8,
        56.5
       ],
       [
        0.562,
        50.8,
        56.5
       ],
       [
        0.674,
        50.8,
        56.4
       ],
       [
        0.787,
        50.8,
        56.3
       ],
       [
        0.899,
        50.8,
        56.3
       ],
       [
        1.0,
        50.8,
        56.2
       ]
      ]
     },
     {
      "id": "nerve_root",
      "en": "L5 / S1 Nerve root",
      "ko": "요추 신경근 · ⚠ 견인 감압",
      "cls": "nerve",
      "abbr": "NR",
      "short": "L5/S1 root",
      "part": "right-posterior-root-of-spinal-nerve",
      "risk": true,
      "appear": [
       0.28,
       0.78
      ],
      "track": [
       [
        0.0,
        44.6,
        41.6
       ],
       [
        0.112,
        44.6,
        41.4
       ],
       [
        0.225,
        44.4,
        41.2
       ],
       [
        0.337,
        44.2,
        41.0
       ],
       [
        0.449,
        43.3,
        50.4
       ],
       [
        0.562,
        42.9,
        54.9
       ],
       [
        0.674,
        42.9,
        52.9
       ],
       [
        0.787,
        43.0,
        52.2
       ],
       [
        0.899,
        43.1,
        52.1
       ],
       [
        1.0,
        43.1,
        52.1
       ]
      ]
     },
     {
      "id": "hernia",
      "en": "Herniated disc (L5–S1)",
      "ko": "탈출 수핵 조각",
      "cls": "bone",
      "abbr": "HNP",
      "short": "L5–S1 disc",
      "part": "intervertebral-disc-l5-s1",
      "risk": false,
      "appear": [
       0.24,
       0.66
      ],
      "track": [
       [
        0.0,
        51.6,
        47.8
       ],
       [
        0.112,
        51.7,
        47.7
       ],
       [
        0.225,
        51.7,
        47.7
       ],
       [
        0.337,
        51.8,
        47.6
       ],
       [
        0.449,
        51.8,
        47.6
       ],
       [
        0.562,
        51.8,
        47.6
       ],
       [
        0.674,
        52.1,
        42.3
       ],
       [
        0.787,
        54.9,
        25.0
       ],
       [
        0.899,
        54.8,
        25.3
       ],
       [
        1.0,
        54.8,
        25.4
       ]
      ]
     },
     {
      "id": "lumbar_a",
      "en": "Lumbar vessels",
      "ko": "요추 분절 동·정맥",
      "cls": "artery",
      "abbr": "LV",
      "short": "Lumbar v.",
      "part": "right-lumbar-arteries",
      "risk": true,
      "appear": [
       0.24,
       0.78
      ],
      "track": [
       [
        0.0,
        27.4,
        42.7
       ],
       [
        0.112,
        27.1,
        42.5
       ],
       [
        0.225,
        25.7,
        40.1
       ],
       [
        0.337,
        24.6,
        38.6
       ],
       [
        0.449,
        24.4,
        38.4
       ],
       [
        0.562,
        24.6,
        38.5
       ],
       [
        0.674,
        24.9,
        38.7
       ],
       [
        0.787,
        25.3,
        39.0
       ],
       [
        0.899,
        26.7,
        42.3
       ],
       [
        1.0,
        26.8,
        42.3
       ]
      ]
     }
    ]
   },
   "staging": null,
   "summary": "뒤세로인대(PLL)가 가운데서 버티므로 후외측(posterolateral) 탈출이 가장 흔하며, L4–L5 탈출은 L5 신경근(엄지 발등 굽힘 약화), L5–S1 탈출은 S1 신경근(발목 반사 감소·발바닥 굽힘 약화)을 누릅니다.",
   "keySigns": [
    "시상·축상 T2 강조 MRI에서 추간판의 후외측 돌출 및 신경근 압박",
    "정중앙 대량 탈출 시 말총증후군(안장 감각저하·배뇨장애) 응급 감압 필요"
   ],
   "concepts": [],
   "media": [
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0684.png",
     "modality": "MR",
     "title": "영상 판독 — 다리로 뻗치는 허리 통증의 요추 MRI 와 신경근",
     "findings": "시상면 T2 MRI 에서 가장 아래 요추 추간판(L5/S1)의 신호가 낮고 추간판 조직이 뒤로 돌출해(화살표) 경막낭 앞을 누른다. 위 분절 추간판의 뒤쪽 윤곽은 유지되어 있다. L5/S1 의 방정중 탈출은 그 높이에서 척추관을 지나 아래로 내려가는 S1 신경근을 누른다. S1 신경근이 담당하는 반사는 발목(아킬레스) 반사이므로 발목 반사 감소가 가장 가능성 높은 소견이다.",
     "look": [],
     "answer": "오른쪽 발목 반사 감소",
     "caption": "요추 시상면 T2 강조 MRI(정중선 오른쪽), 화살표는 원 그림의 것 — 아래 패널 문자를 잘라냄 (PMC Open Access Subset, CC BY)",
     "conceptId": "",
     "qid": "imaging-2026-0684",
     "credit": "Conjoined nerve root in a patient with lumbar disc herniation accompanied by a lumbosacral spine anomaly: a case report. J Med Case Rep. 2023 Feb 24;17:82. doi: 10.1186/s13256-022-03749-1 (CC BY) — Fig. 3",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9960683/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0660.png",
     "modality": "MR",
     "title": "신경 — 한쪽 다리로 뻗치는 허리 통증과 요추 MRI",
     "findings": "The axial T2-weighted image shows low-signal disc material extending posteriorly from the right posterolateral margin of the disc (arrow), indenting the right anterior thecal sac and filling the right lateral recess, while the left side is normal. The vertebral body signal is preserved and there is no fluid collection. Radicular pain after lifting, worsened by sitting and coughing, with a positive straight-leg raise matches a posterolateral disc herniation compressing a nerve root.",
     "look": [],
     "answer": "Posterolateral herniation of the nucleus pulposus",
     "caption": "Axial T2-weighted MRI of the lumbar spine at the lowest disc level; one panel of a published case figure, the arrow and R/L markers are the authors' original markings (PMC Open Access Subset, CC BY — no adjustment)",
     "conceptId": "",
     "qid": "imaging-2026-0660",
     "credit": "Conjoined nerve root in a patient with lumbar disc herniation accompanied by a lumbosacral spine anomaly: a case report. J Med Case Rep. 2023 Feb 24;17:82. doi: 10.1186/s13256-022-03749-1 (CC BY) — Fig. 3",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9960683/",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.ortho.scoliosis",
   "title": "청소년 특발성 척추측만증 (Cobb 각)",
   "en": "Adolescent idiopathic scoliosis",
   "category": "lesion",
   "area": "등 · 척주 · 척수",
   "scene": "zanat-spine",
   "sceneTitle": "척주 인대 · 척수 · 말총",
   "parts": [
    "vertebra-t4",
    "vertebra-t10",
    "vertebra-l1"
   ],
   "partLabels": [
    "Vertebra T4 (넷째등뼈)",
    "Vertebra T10 (열째등뼈)",
    "Vertebra L1 (첫째허리뼈)"
   ],
   "riskParts": [],
   "riskLabels": [],
   "marker": {
    "part": "vertebra-t10",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "kind": "lesion"
   },
   "model3d": {
    "type": "deformity",
    "part": "vertebra-t10",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "amplitude": 0.45,
    "parts": [
     "vertebra-t4",
     "vertebra-t10",
     "vertebra-l1"
    ]
   },
   "surgical": null,
   "blender": null,
   "staging": null,
   "summary": "척추의 가쪽 휨(측만)과 축 회전이 동반되는 3차원 변형으로, 기립 전척추 X선에서 Cobb 각도가 45~50° 이상이거나 진행하면 수술적 교정·유합술 적응증이 됩니다.",
   "keySigns": [
    "전후면 전척추 X선에서 흉추부 만곡과 척추뼈 고리뿌리(pedicle) 비대칭 회전",
    "Cobb 각도 25~40°(성장 잔여)는 보조기, 45~50° 이상은 후방 척추 유합술"
   ],
   "concepts": [],
   "media": [
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0753.png",
     "modality": "XR_MSK",
     "title": "근골격 — 학교 검진에서 발견된 청소년의 등 휨",
     "findings": "X선에서 환자 오른쪽으로 볼록한 큰 흉추 만곡과 반대쪽 요추 보상 만곡이 있고 반척추 같은 척추체 기형은 없다. 통증이 없고 신경학적 진찰이 정상인 13세 여자의 전형적 우측 흉추 만곡 — 청소년 특발성 측만증이다. Cobb 각이 65°로 50°를 넘으면 성장이 끝난 뒤에도 해마다 진행하고 폐 기능이 떨어질 수 있으므로 후방 척추 유합술이 적응이다.",
     "look": [],
     "answer": "후방 척추 유합술",
     "caption": "서서 찍은 전척추 전후면 X선, 양옆 흰 화살촉은 원 그림의 것 — 출판된 증례 그림에서 한 패널만 잘라냄 (PMC Open Access Subset, CC BY)",
     "conceptId": "",
     "qid": "imaging-2026-0753",
     "credit": "Case Report: Surgical correction of Lenke 1 adolescent idiopathic scoliosis with a single rod instrumentation. Front Surg. 2026 Aug 3;13:1775018. doi: 10.3389/fsurg.2026.1775018 (CC BY) — Figure 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13478779/",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.rheum.sacroiliitis",
   "title": "축성 척추관절염 — 엉치엉덩관절염 (천장관절염)",
   "en": "Axial spondyloarthritis — Sacroiliitis",
   "category": "lesion",
   "area": "관절",
   "scene": "o3d-lower-joints",
   "sceneTitle": "엉덩 · 무릎 · 발목 관절",
   "parts": [
    "art-cart-of-sacroiliac-joint-on-sacrum",
    "art-cart-of-sacroiliac-joint-on-hip-bone",
    "sacrum"
   ],
   "partLabels": [
    "Articular cartilage of sacroiliac joint on sacrum (엉치엉덩관절 관절연골 (엉치뼈))",
    "Articular cartilage of sacroiliac joint on hip bone (엉치엉덩관절 관절연골 (볼기뼈))",
    "Sacrum (엉치뼈)"
   ],
   "riskParts": [
    "hip-bone"
   ],
   "riskLabels": [
    "Hip bone (볼기뼈)"
   ],
   "marker": {
    "part": "art-cart-of-sacroiliac-joint-on-sacrum",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "kind": "lesion"
   },
   "model3d": {
    "type": "calcification",
    "part": "art-cart-of-sacroiliac-joint-on-sacrum",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "radius": 0.16,
    "count": 8
   },
   "surgical": null,
   "blender": null,
   "staging": null,
   "summary": "만성 염증성 요통을 보이는 젊은 성인에서 X선이 정상이어도 엉치엉덩관절 반축상 STIR MRI의 연골하 골수 부종(활동성 염증)으로 조기 진단합니다.",
   "keySigns": [
    "STIR/T2 지방억제 MRI에서 천장관절 연골하 골수 부종(고신호)",
    "진행기 X선·CT에서 관절면 미란, 연골하 경화, 관절 강직 확인"
   ],
   "concepts": [
    {
     "id": "cn.ortho.axial-spondyloarthritis.sacroiliac-mri",
     "title": "축성 척추관절염 — X선 정상이면 엉치엉덩관절 MRI"
    },
    {
     "id": "cn.rheum.axial-spa.nsaid-failure-biologic",
     "title": "축성 척추관절염 — NSAID 둘 실패 뒤엔 TNF·IL-17 억제제"
    }
   ],
   "media": [
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc13668895_fig2-752-0-1498-565.jpg",
     "modality": "MRI",
     "title": "축성 척추관절염 — X선 정상이면 엉치엉덩관절 MRI",
     "findings": "축성 척추관절염 — 엉치엉덩관절 반축상 STIR 의 엉치뼈 쪽 골수 부종(기저 영상)",
     "look": [
      "오른쪽 엉치엉덩관절 앞쪽 엉치뼈의 밝은 고신호(굵은 화살표)",
      "관절 맞은편 엉덩뼈 경화 주변의 가는 고신호 띠(가는 화살표)"
     ],
     "answer": "축성 척추관절염 — X선 정상이면 엉치엉덩관절 MRI",
     "caption": "「33-year-old woman with a clinical diagnosis of axSpA, Case 5, initial examinations, A anterior-posterior angulated radiograph of the sacroiliac joints (SIJs) and B–D MRI, semi-axial STIR image B, and semi-coronal T1-weighted image C and T1-weighted with fat saturation (FS) D. Radiographically, there is right-sided iliac sclerosis mainly located at the upper and middle part of the joint, also visible by MRI (asterisks). MRI in addition shows bone marrow edema (BME) at the right SIJ predominantly located anteriorly in the sacrum (arrows) with a slim brim of surrounding fat deposition (open arrows) extending to the subchondral area anteriorly (not shown). There is also a brim of BME peripherally to the iliac sclerosis (slim arrow)」 — Imaging characteristics of osteitis condensans ilii. A follow-up study",
     "conceptId": "cn.ortho.axial-spondyloarthritis.sacroiliac-mri",
     "qid": "",
     "credit": "Imaging characteristics of osteitis condensans ilii. A follow-up study. Skeletal Radiol. 2026 Sep 7;55(12):3347–60. doi: 10.1007/s00256-026-05360-7 (CC BY) — Fig. 2",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13668895/",
     "auto": false
    },
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc13564248_figure2.jpg",
     "modality": "RADIOGRAPH",
     "title": "축성 척추관절염 — NSAID 둘 실패 뒤엔 TNF·IL-17 억제제",
     "findings": "양측 천장관절염의 CT(축 단면)",
     "look": [
      "화살표 — 양쪽 천장관절 엉덩뼈 쪽 관절면",
      "좌우 천장관절면의 불규칙함과 그 옆 뼈의 밝아짐(경화)"
     ],
     "answer": "축성 척추관절염 — NSAID 둘 실패 뒤엔 TNF·IL-17 억제제",
     "caption": "「CT imaging demonstrated bilateral sacroiliitis. (arrows).」 — Combination Treatment of IL‐17 Inhibitor and JAK Inhibitor in Psoriatic Arthritis: A Case Report and Scoping Review",
     "conceptId": "cn.rheum.axial-spa.nsaid-failure-biologic",
     "qid": "",
     "credit": "Combination Treatment of IL‐17 Inhibitor and JAK Inhibitor in Psoriatic Arthritis: A Case Report and Scoping Review. Immun Inflamm Dis. 2026 Sep 11;14(9):e70515. doi: 10.1002/iid3.70515 (CC BY) — Figure 2",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13564248/",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.ortho.femoral-neck-fracture",
   "title": "대퇴경부(골두하) 골절 (대퇴골두 무혈성괴사 위험)",
   "en": "Displaced femoral neck (subcapital) fracture",
   "category": "fracture",
   "area": "볼기 · 다리 · 발",
   "scene": "o3d-gluteal-thigh",
   "sceneTitle": "볼기 · 넓적다리 · 오금",
   "parts": [
    "femur"
   ],
   "partLabels": [
    "Femur (넙다리뼈)"
   ],
   "riskParts": [
    "medial-circumflex-femoral-artery",
    "lateral-circumflex-femoral-artery"
   ],
   "riskLabels": [
    "Medial circumflex femoral artery (안쪽넙다리휘돌이동맥)",
    "Lateral circumflex femoral artery (가쪽넙다리휘돌이동맥)"
   ],
   "marker": {
    "part": "femur",
    "rel": [
     0.05,
     0.91,
     0.05
    ],
    "kind": "fracture"
   },
   "model3d": {
    "type": "fracture_split",
    "part": "femur",
    "rel": [
     0.05,
     0.91,
     0.05
    ],
    "normal": [
     0.7,
     0.7,
     0.1
    ],
    "displacement": [
     0.2,
     -0.18,
     0.1
    ],
    "angulation": [
     0.0,
     12.0,
     -20.0
    ],
    "viewDir": [
     0.12,
     0.16,
     0.98
    ]
   },
   "surgical": {
    "kind": "arthroplasty",
    "label": "인공고관절 반치환술 (Bipolar Hemiarthroplasty)",
    "note": "내측대퇴회선동맥 손상·AVN 고위험 고령 전위 골절은 대퇴골두·경부 절제 후 금속 주대(stem)와 인공 골두로 치환하고, 젊은 환자 비전위 골절은 유관나사 고정합니다.",
    "part": "femur",
    "rel": [
     0.05,
     0.91,
     0.05
    ],
    "posture": "lateral",
    "axes": [
     [
      -0.78,
      0.62,
      0.05
     ],
     [
      0.05,
      -0.99,
      0.0
     ]
    ],
    "length": 1.4,
    "steps": [
     "전위된 대퇴골두·경부 절제 및 비구 관절연골 상태 확인",
     "대퇴 골수강 확공(reaming) 후 금속 주대·경부 삽입",
     "이중극성(bipolar) 인공 골두 정복 및 관절 안정성 검증"
    ]
   },
   "blender": {
    "video": "assets/atlas3d/blender/femoral-neck-hemiarthroplasty.mp4",
    "poster": "assets/atlas3d/blender/femoral-neck-hemiarthroplasty-poster.png",
    "label": "Blender Cycles FHD · 측와위 양극성 반관절 치환술 (Posterior Approach)",
    "note": "측와위(Lateral Decubitus) 구멍포 내 온전한 피부에서 다층 절개 후 안쪽넙다리휘돌이혈관(MFCA)을 혈관루프로 전방 견인 분리하고 궁둥구멍근을 젖혀 궁둥신경을 보호한 뒤, 관절낭 이분·골두 적출·동축 스템 치환을 거쳐 회전근·관절낭 봉합 및 피부 스테이플(감염·단계적 재치환 시 개방형 VAC 처치 후 지연 봉합)로 마무리하는 Full HD(1080p) 영상입니다.",
    "posture": "lateral",
    "posture_label": "측와위 · 후외측 Moore 접근 (Lateral Decubitus)",
    "duration": 6.0,
    "poster_t": 0.6966,
    "stages": [
     {
      "t": 0.1,
      "label": "1. 측와위 다층 절개 · 근육 견인"
     },
     {
      "t": 0.28,
      "label": "2. MFCA 혈관루프 · 궁둥신경 보호"
     },
     {
      "t": 0.48,
      "label": "3. 관절낭 이분 · 골두 적출"
     },
     {
      "t": 0.72,
      "label": "4. 양극성 스템·헤드 동축 치환"
     },
     {
      "t": 0.96,
      "label": "5. 회전근·관절낭 봉합 · 스테이플"
     }
    ],
    "annotations": [
     {
      "id": "glut_max",
      "en": "Gluteus maximus",
      "ko": "큰볼기근",
      "cls": "muscle",
      "abbr": "GMx",
      "short": "Gluteus max.",
      "part": "gluteus-maximus-muscle",
      "risk": false,
      "appear": [
       0.2,
       0.78
      ],
      "track": [
       [
        0.0,
        46.0,
        61.5
       ],
       [
        0.112,
        45.9,
        61.7
       ],
       [
        0.225,
        46.3,
        71.6
       ],
       [
        0.337,
        46.3,
        76.1
       ],
       [
        0.449,
        46.2,
        76.3
       ],
       [
        0.562,
        46.2,
        76.1
       ],
       [
        0.674,
        46.3,
        75.8
       ],
       [
        0.787,
        46.4,
        75.4
       ],
       [
        0.899,
        45.6,
        61.7
       ],
       [
        1.0,
        45.7,
        61.6
       ]
      ]
     },
     {
      "id": "glut_med",
      "en": "Gluteus medius",
      "ko": "중간볼기근",
      "cls": "muscle",
      "abbr": "GMd",
      "short": "Gluteus med.",
      "part": "gluteus-medius-muscle",
      "risk": false,
      "appear": [
       0.2,
       0.78
      ],
      "track": [
       [
        0.0,
        34.9,
        74.9
       ],
       [
        0.112,
        34.6,
        74.6
       ],
       [
        0.225,
        32.9,
        43.8
       ],
       [
        0.337,
        32.2,
        31.6
       ],
       [
        0.449,
        32.1,
        31.4
       ],
       [
        0.562,
        32.2,
        31.6
       ],
       [
        0.674,
        32.4,
        31.9
       ],
       [
        0.787,
        32.5,
        32.2
       ],
       [
        0.899,
        34.1,
        75.1
       ],
       [
        1.0,
        34.2,
        75.1
       ]
      ]
     },
     {
      "id": "piriformis",
      "en": "Piriformis muscle",
      "ko": "궁둥구멍근",
      "cls": "muscle",
      "abbr": "Pir",
      "short": "Piriformis m.",
      "part": "piriformis-muscle",
      "risk": false,
      "appear": [
       0.24,
       0.78
      ],
      "track": [
       [
        0.0,
        41.3,
        46.0
       ],
       [
        0.112,
        41.2,
        45.9
       ],
       [
        0.225,
        40.8,
        49.8
       ],
       [
        0.337,
        40.2,
        63.5
       ],
       [
        0.449,
        40.1,
        63.6
       ],
       [
        0.562,
        40.2,
        63.5
       ],
       [
        0.674,
        40.3,
        63.4
       ],
       [
        0.787,
        40.5,
        61.2
       ],
       [
        0.899,
        41.0,
        45.6
       ],
       [
        1.0,
        41.1,
        45.7
       ]
      ]
     },
     {
      "id": "sciatic_n",
      "en": "Sciatic nerve (Posterior protect!)",
      "ko": "궁둥신경 · ⚠ 후방 주의",
      "cls": "nerve",
      "abbr": "SN",
      "short": "Sciatic n.",
      "part": "sciatic-nerve",
      "risk": true,
      "appear": [
       0.24,
       0.78
      ],
      "track": [
       [
        0.0,
        60.4,
        66.8
       ],
       [
        0.112,
        60.5,
        67.1
       ],
       [
        0.225,
        61.0,
        67.8
       ],
       [
        0.337,
        61.7,
        68.7
       ],
       [
        0.449,
        61.8,
        68.9
       ],
       [
        0.562,
        61.7,
        68.8
       ],
       [
        0.674,
        61.6,
        68.5
       ],
       [
        0.787,
        61.5,
        68.2
       ],
       [
        0.899,
        60.6,
        67.6
       ],
       [
        1.0,
        60.5,
        67.5
       ]
      ]
     },
     {
      "id": "mfca",
      "en": "Medial circumflex femoral a.",
      "ko": "안쪽넙다리휘돌이동맥 (AVN 위험)",
      "cls": "artery",
      "abbr": "MFCA",
      "short": "MFCA",
      "part": "medial-circumflex-femoral-artery",
      "risk": true,
      "appear": [
       0.24,
       0.78
      ],
      "track": [
       [
        0.0,
        52.3,
        47.8
       ],
       [
        0.112,
        52.3,
        47.8
       ],
       [
        0.225,
        52.3,
        42.4
       ],
       [
        0.337,
        52.5,
        25.8
       ],
       [
        0.449,
        52.6,
        25.6
       ],
       [
        0.562,
        52.5,
        25.7
       ],
       [
        0.674,
        52.5,
        26.0
       ],
       [
        0.787,
        52.3,
        32.5
       ],
       [
        0.899,
        52.3,
        47.8
       ],
       [
        1.0,
        52.3,
        47.8
       ]
      ]
     },
     {
      "id": "femur",
      "en": "Femur / Bipolar prosthesis",
      "ko": "대퇴경부 · 인공관절 주대",
      "cls": "bone",
      "abbr": "Stem",
      "short": "Femur / Stem",
      "part": "femur",
      "risk": false,
      "appear": [
       0.54,
       0.8
      ],
      "track": [
       [
        0.0,
        59.2,
        41.1
       ],
       [
        0.112,
        59.3,
        41.1
       ],
       [
        0.225,
        59.6,
        41.1
       ],
       [
        0.337,
        59.8,
        41.2
       ],
       [
        0.449,
        59.9,
        41.2
       ],
       [
        0.562,
        55.4,
        37.9
       ],
       [
        0.674,
        49.6,
        43.7
       ],
       [
        0.787,
        49.6,
        43.8
       ],
       [
        0.899,
        49.6,
        43.9
       ],
       [
        1.0,
        49.6,
        43.9
       ]
      ]
     },
     {
      "id": "acetab",
      "en": "Hip bone / Acetabulum",
      "ko": "볼기뼈 · 비구",
      "cls": "bone",
      "abbr": "Ace",
      "short": "Acetabulum",
      "part": "hip-bone",
      "risk": false,
      "appear": [
       0.34,
       0.78
      ],
      "track": [
       [
        0.0,
        32.9,
        52.7
       ],
       [
        0.112,
        32.7,
        52.6
       ],
       [
        0.225,
        32.3,
        52.3
       ],
       [
        0.337,
        32.0,
        52.0
       ],
       [
        0.449,
        31.8,
        51.9
       ],
       [
        0.562,
        31.9,
        51.9
       ],
       [
        0.674,
        32.1,
        52.0
       ],
       [
        0.787,
        32.3,
        52.1
       ],
       [
        0.899,
        32.5,
        52.2
       ],
       [
        1.0,
        32.5,
        52.3
       ]
      ]
     }
    ]
   },
   "staging": null,
   "summary": "대퇴골두 혈류 대부분을 공급하는 안쪽넙다리휘돌이동맥(MFCA)의 관절주머니내 가지가 대퇴경부를 따라 올라가므로, 전위된 관절주머니내(골두하·경부) 골절은 불유합·무혈성 괴사 위험이 높아 고령에서 인공관절 치환술을 시행합니다.",
   "keySigns": [
    "Shenton 선 불연속과 대퇴경부 골절선·외회전 단축 변형",
    "돌기사이 골절(extracapsular, 혈류 양호)과 달리 전위된 경부 골절은 고관절 치환술 적응"
   ],
   "concepts": [
    {
     "id": "cn.ortho.femoral-neck-fracture.arthroplasty-rationale",
     "title": "넙다리뼈목 골절 — 고령 전위면 치환, 이유는 골두 혈류"
    }
   ],
   "media": [
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc13480871_figure2-0-0-372-330.jpg",
     "modality": "RADIOGRAPH",
     "title": "넙다리뼈목 골절 — 고령 전위면 치환, 이유는 골두 혈류",
     "findings": "전위된 대퇴경부(골두하) 골절 — 수술 전 골반 전후면",
     "look": [
      "골두 바로 아래에서 경부가 끊기고 원위 골편이 위로 올라감(관절낭 안)",
      "반대쪽 엉덩관절의 경부 모양과 견준다"
     ],
     "answer": "넙다리뼈목 골절 — 고령 전위면 치환, 이유는 골두 혈류",
     "caption": "「Preoperative (A) and postoperative (B) radiographs of the hip. The preoperative pelvic radiograph shows a displaced subcapital femoral neck fracture, and the postoperative image demonstrates a hemiarthroplasty.」 — The first report of hypohidrotic ectodermal dysplasia caused by a novel mutation and accompanied with pathological femoral neck fracture: A case report",
     "conceptId": "cn.ortho.femoral-neck-fracture.arthroplasty-rationale",
     "qid": "",
     "credit": "The first report of hypohidrotic ectodermal dysplasia caused by a novel mutation and accompanied with pathological femoral neck fracture: A case report. Medicine (Baltimore). 2026 Aug 14;105(33):e50191. doi: 10.1097/MD.0000000000050191 (CC BY) — Figure 2.",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13480871/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0850.png",
     "modality": "XR_MSK",
     "title": "Orthopedics — older man unable to bear weight after a fall",
     "findings": "On the patient's right (the viewer's left) the femoral head still sits in the acetabulum, but the femoral neck is broken through and the shaft with the greater trochanter has ridden upward and outward, losing all contact with the head — a completely displaced intracapsular femoral neck fracture (Garden IV). The left hip is normal. This explains the shortened, externally rotated leg. In a displaced neck fracture the retinacular branches of the medial femoral circumflex artery that run along the neck are torn, so fixing the head back often ends in avascular necrosis or nonunion. In an older patient the standard treatment is therefore arthroplasty (hemiarthroplasty, or total hip arthroplasty in an active patient), done early to allow walking.",
     "look": [],
     "answer": "Hip arthroplasty",
     "caption": "Anteroposterior radiograph of the pelvis and proximal femurs — resized only, no crop or adjustment (figshare, CC BY 4.0) ※ The source dataset does not disclose age, sex, or history — the age, sex, and clinical scenario in the stem were assigned for this item; the image findings are unchanged",
     "conceptId": "",
     "qid": "imaging-2026-0850",
     "credit": "FracAtlas (figshare, CC BY 4.0)",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://figshare.com/articles/dataset/The_dataset/22363012",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.ortho.hip-dislocation",
   "title": "외상성 고관절 후방 탈구 (궁둥신경 손상)",
   "en": "Traumatic posterior hip dislocation (Sciatic nerve)",
   "category": "dislocation",
   "area": "볼기 · 다리 · 발",
   "scene": "o3d-gluteal-thigh",
   "sceneTitle": "볼기 · 넓적다리 · 오금",
   "parts": [
    "femur",
    "hip-bone"
   ],
   "partLabels": [
    "Femur (넙다리뼈)",
    "Hip bone (볼기뼈)"
   ],
   "riskParts": [
    "sciatic-nerve"
   ],
   "riskLabels": [
    "Sciatic nerve (궁둥신경)"
   ],
   "marker": {
    "part": "hip-bone",
    "rel": [
     0.15,
     0.4,
     0.0
    ],
    "kind": "dislocation"
   },
   "model3d": {
    "type": "dislocation",
    "part": "femur",
    "rel": [
     0.0,
     0.9,
     0.0
    ],
    "offset": [
     0.16,
     0.14,
     -0.26
    ],
    "rotation": [
     12.0,
     -22.0,
     8.0
    ],
    "viewDir": [
     -0.54,
     0.16,
     -0.82
    ]
   },
   "surgical": null,
   "blender": null,
   "staging": null,
   "summary": "앉은 자세의 계기판 충돌 등으로 고관절이 뒤쪽으로 탈구되면 넙다리뼈 머리가 바로 뒤를 지나는 궁둥신경(sciatic nerve, 특히 온종아리신경 분지)을 압박·손상시킵니다.",
   "keySigns": [
    "골반 AP에서 대퇴골두가 비구(acetabulum) 위·바깥쪽으로 이탈하고 작아 보임",
    "비구 뒤쪽 가장자리 골절 동반 및 발목 배측굴곡(궁둥신경) 신경학적 평가 필수"
   ],
   "concepts": [],
   "media": [
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0672.jpg",
     "modality": "XR_MSK",
     "title": "근골격 — 교통사고 뒤 양쪽 고관절 변형과 골반 X선",
     "findings": "On the radiograph the right acetabulum is empty and the right femoral head lies superior and lateral to it with the femur adducted — a posterior dislocation, the typical dashboard injury (axial load on a flexed, adducted hip). The left femoral head lies inferomedially over the obturator foramen with the femur abducted — an anterior (obturator-type) dislocation. The sciatic nerve runs directly behind the hip joint, so a posteriorly displaced femoral head (and posterior wall fragment) stretches or compresses it; it is injured in roughly 10–20 % of posterior dislocations, usually the peroneal division.",
     "look": [],
     "answer": "Sciatic nerve",
     "caption": "Anteroposterior radiograph of the pelvis taken on a spine board; the R marker is the original, resized only (PMC Open Access Subset, CC BY — no crop or adjustment)",
     "conceptId": "",
     "qid": "imaging-2026-0672",
     "credit": "Traumatic Bilateral Asymmetrical Hip Dislocation with Acetabular Fracture: A Case Report and Review of Current Evidence. Life (Basel). 2025 Mar 24;15(4):532. doi: 10.3390/life15040532 (CC BY) — Figure 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12028609/",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.ortho.scfe",
   "title": "대퇴골두골단분리증 (SCFE)",
   "en": "Slipped capital femoral epiphysis (SCFE)",
   "category": "dislocation",
   "area": "관절",
   "scene": "o3d-lower-joints",
   "sceneTitle": "엉덩 · 무릎 · 발목 관절",
   "parts": [
    "art-cart-of-femur-head",
    "femur"
   ],
   "partLabels": [
    "Articular cartilage of femur head (넙다리뼈머리 관절연골)",
    "Femur (넙다리뼈)"
   ],
   "riskParts": [
    "hip-bone"
   ],
   "riskLabels": [
    "Hip bone (볼기뼈)"
   ],
   "marker": {
    "part": "art-cart-of-femur-head",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "kind": "dislocation"
   },
   "model3d": {
    "type": "dislocation",
    "part": "art-cart-of-femur-head",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "offset": [
     0.18,
     -0.28,
     -0.22
    ],
    "rotation": [
     15.0,
     0.0,
     -24.0
    ]
   },
   "surgical": {
    "kind": "pin_fixation",
    "label": "정위치 유관나사 단일 고정술 (In situ pinning)",
    "note": "추가 미끄러짐과 AVN 위험을 줄이기 위해 무리한 도수 정복 없이 대퇴골두 중심(center-center)으로 단일 유관나사를 수직 삽입합니다.",
    "part": "art-cart-of-femur-head",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "axes": [
     [
      -0.75,
      0.65,
      0.1
     ]
    ],
    "length": 1.5,
    "steps": [
     "도수 정복 금지 — 미끄러진 현 위치 그대로 수술대 배치",
     "전면·측면 투시 상 성장판 수직(center-center) 방향으로 가이드핀 진입",
     "단일 6.5/7.3 mm 유관나사 삽입(관절면 5 mm 이내 관통 금지)"
    ]
   },
   "blender": null,
   "staging": null,
   "summary": "사춘기 성장 급증기·비만 청소년에서 대퇴경부 골간단이 앞위쪽으로 이동하고 대퇴골두 골단이 뒤아래쪽으로 미끄러집니다. 추가 전위와 무혈성 괴사를 막기 위해 정위치 나사 고정(in situ pinning)을 시행합니다.",
   "keySigns": [
    "Klein 선(대퇴경부 위쪽 모서리 연장선)이 대퇴골두 골단 바깥쪽을 지나지 못함",
    "개구리 다리 측면 X선에서 골단 미끄러짐이 가장 뚜렷함 (양측성 여부도 확인)"
   ],
   "concepts": [
    {
     "id": "cn.ortho.scfe.adolescent-limp-diagnosis",
     "title": "대퇴골두골단분리증 — 무릎 통증은 엉덩관절에서 찾는다"
    },
    {
     "id": "cn.ortho.scfe.in-situ-fixation",
     "title": "대퇴골두골단분리증 — 정복 없이 제자리 나사 고정"
    }
   ],
   "media": [
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc10626719_fig1.jpg",
     "modality": "RADIOGRAPH",
     "title": "대퇴골두골단분리증 — 무릎 통증은 엉덩관절에서 찾는다",
     "findings": "대퇴골두골단분리증 — 왼쪽 엉덩관절",
     "look": [
      "왼쪽(영상 오른쪽) 넙다리뼈머리 뼈끝과 목의 어긋난 정렬",
      "오른쪽 엉덩관절과 좌우 비교"
     ],
     "answer": "대퇴골두골단분리증 — 무릎 통증은 엉덩관절에서 찾는다",
     "caption": "「Slipped capital femoral epiphysis of the left hip」 — Atypical presentations of primary acquired hypothyroidism – a case series",
     "conceptId": "cn.ortho.scfe.adolescent-limp-diagnosis",
     "qid": "",
     "credit": "Atypical presentations of primary acquired hypothyroidism – a case series. BMC Endocr Disord. 2023 Nov 6;23:242. doi: 10.1186/s12902-023-01488-y (CC BY) — Fig. 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10626719/",
     "auto": false
    },
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc10626719_fig1.jpg",
     "modality": "RADIOGRAPH",
     "title": "대퇴골두골단분리증 — 정복 없이 제자리 나사 고정",
     "findings": "대퇴골두골단분리증 — 왼쪽 엉덩관절",
     "look": [
      "왼쪽(영상 오른쪽) 대퇴골두 골단과 목의 어긋난 정렬",
      "오른쪽 엉덩관절과 좌우 비교"
     ],
     "answer": "대퇴골두골단분리증 — 정복 없이 제자리 나사 고정",
     "caption": "「Slipped capital femoral epiphysis of the left hip」 — Atypical presentations of primary acquired hypothyroidism – a case series",
     "conceptId": "cn.ortho.scfe.in-situ-fixation",
     "qid": "",
     "credit": "Atypical presentations of primary acquired hypothyroidism – a case series. BMC Endocr Disord. 2023 Nov 6;23:242. doi: 10.1186/s12902-023-01488-y (CC BY) — Fig. 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10626719/",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.ortho.tibia-fracture",
   "title": "소아 정강뼈(경골) 나선·골절 (트램펄린 외상)",
   "en": "Pediatric tibial fracture",
   "category": "fracture",
   "area": "볼기 · 다리 · 발",
   "scene": "o3d-leg-foot",
   "sceneTitle": "종아리 · 발",
   "parts": [
    "tibia"
   ],
   "partLabels": [
    "Tibia (정강뼈)"
   ],
   "riskParts": [
    "fibula",
    "anterior-tibial-artery"
   ],
   "riskLabels": [
    "Fibula (종아리뼈)",
    "Anterior tibial artery (앞정강동맥)"
   ],
   "marker": {
    "part": "tibia",
    "rel": [
     0.0,
     0.35,
     0.0
    ],
    "kind": "fracture"
   },
   "model3d": {
    "type": "fracture_split",
    "part": "tibia",
    "rel": [
     0.0,
     0.35,
     0.0
    ],
    "normal": [
     0.35,
     0.9,
     0.18
    ],
    "displacement": [
     0.18,
     -0.04,
     0.14
    ],
    "angulation": [
     8.0,
     0.0,
     12.0
    ]
   },
   "surgical": null,
   "blender": null,
   "staging": null,
   "summary": "유아·아동이 트램펄린·미끄럼틀 등에서 비틀림 힘을 받은 뒤 다리를 딛지 못할 때 정강뼈 먼쪽/중간부 나선 골절이 흔합니다. 초기 X선에서 미세한 골절선만 보이기도 합니다.",
   "keySigns": [
    "정강뼈 몸통의 사선/나선 골절선(때로 초기엔 희미함)",
    "비전위·안정 골절은 장하지 석고 고정(long leg cast)으로 보존 치료"
   ],
   "concepts": [],
   "media": [
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0880.png",
     "modality": "XR_MSK",
     "title": "Orthopedics — a child who will not bear weight after a trampoline fall",
     "findings": "In the distal third of the tibial shaft there is a thin oblique fracture line crossing the cortex with almost no displacement or angulation; the fibula is intact, and the growth plates at the knee and ankle are open. A nondisplaced, closed tibial shaft fracture in a child with an intact fibula is stable: the thick periosteum and the intact fibula act as internal splints, and children remodel residual angulation well. The standard treatment is closed treatment in a long leg cast (knee flexed, ankle neutral), with repeat radiographs in 1–2 weeks to check alignment.",
     "look": [],
     "answer": "Long leg cast",
     "caption": "Anteroposterior radiograph of the lower leg — resized only, no crop or adjustment (figshare, CC BY 4.0) ※ The source dataset does not disclose age, sex, or history — the age, sex, and clinical scenario in the stem were assigned for this item; the image findings are unchanged",
     "conceptId": "",
     "qid": "imaging-2026-0880",
     "credit": "FracAtlas (figshare, CC BY 4.0)",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://figshare.com/articles/dataset/The_dataset/22363012",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.ophth.orbital-blowout",
   "title": "안와 바닥 파열골절 (눈확아래신경 포착)",
   "en": "Orbital floor blowout fracture (Infraorbital nerve)",
   "category": "fracture",
   "area": "머리 · 뇌 · 눈",
   "scene": "head-orbit",
   "sceneTitle": "머리뼈 · 눈확",
   "parts": [
    "left-maxilla",
    "left-zygomatic-bone"
   ],
   "partLabels": [
    "Left maxilla (왼위턱뼈)",
    "Left zygomatic bone (왼광대뼈)"
   ],
   "riskParts": [
    "left-optic-nerve"
   ],
   "riskLabels": [
    "Left optic nerve (왼시각신경)"
   ],
   "marker": {
    "part": "left-maxilla",
    "rel": [
     0.0,
     0.78,
     0.2
    ],
    "kind": "fracture"
   },
   "model3d": {
    "type": "fracture_split",
    "part": "left-maxilla",
    "rel": [
     0.0,
     0.78,
     0.2
    ],
    "normal": [
     0.05,
     0.96,
     0.25
    ],
    "displacement": [
     0.02,
     -0.22,
     -0.05
    ],
    "angulation": [
     14.0,
     0.0,
     0.0
    ]
   },
   "surgical": null,
   "blender": null,
   "staging": null,
   "summary": "안구에 가해진 둔상으로 가장 얇은 안와 바닥(위턱뼈 윗벽)이 위턱굴로 꺼지며 아래곧은근 포착(상방 주시 복시)과 눈확아래신경 손상(동측 뺨·윗입술 감각저하)을 일으킵니다.",
   "keySigns": [
    "관상 안와 CT에서 안와 바닥 뼈 결손 및 위턱굴 내 안와 지방·근육 탈출('눈물방울 징후')",
    "동측 볼·윗입술·잇몸 감각 저하 및 안구운동 제한(어린이는 trapdoor 골절 응급)"
   ],
   "concepts": [],
   "media": [
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0312.jpg",
     "modality": "CT",
     "title": "안과 — 교통사고로 얼굴을 부딪친 뒤 눈 주위 부종",
     "findings": "The coronal CT shows a comminuted fracture of the left orbital floor with bone fragments displaced into the left maxillary sinus (arrows), which is completely opacified by blood; the right maxillary sinus is aerated. The infraorbital nerve (a branch of V2) runs in a groove and canal in the orbital floor, so a floor (blowout) fracture commonly injures it, causing numbness of the cheek, side of the nose, upper lip, and upper gingiva.",
     "look": [],
     "answer": "Decreased sensation over the left cheek and upper lip",
     "caption": "Coronal CT of the facial bones, bone window; red arrows are from the original figure (PMC Open Access Subset, CC BY — no cropping or adjustment)",
     "conceptId": "",
     "qid": "imaging-2026-0312",
     "credit": "Emergency Lateral Canthotomy for Orbital Compartment Syndrome After a Motor Vehicle Collision at a Nontrauma Hospital. Cureus. 2026 May 23;18(5):e109510. doi: 10.7759/cureus.109510 (CC BY) — Figure 2",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13286041/",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.neuro.skull-base-cn",
   "title": "두개저 골절 — 하부 뇌신경(CN IX–XII) 손상",
   "en": "Skull base fracture injuring lower cranial nerves (CN IX–XII)",
   "category": "fracture",
   "area": "머리 · 뇌 · 눈",
   "scene": "zanat-head-unified",
   "sceneTitle": "머리 통합 — 뼈 · 뇌 · 뇌막 · 혈관 · 신경 · 눈 · 귀 · 얼굴",
   "parts": [
    "occipital-bone"
   ],
   "partLabels": [
    "Occipital bone (뒤통수뼈)"
   ],
   "riskParts": [
    "right-hypoglossal-nerve-xii",
    "right-glossopharyngeal-nerve-ix"
   ],
   "riskLabels": [
    "Right hypoglossal nerve (XII) (오른혀밑신경)",
    "Right glossopharyngeal nerve (IX) (오른혀인두신경)"
   ],
   "marker": {
    "part": "occipital-bone",
    "rel": [
     0.15,
     0.25,
     0.15
    ],
    "kind": "fracture"
   },
   "model3d": {
    "type": "fracture_split",
    "part": "occipital-bone",
    "rel": [
     0.15,
     0.25,
     0.15
    ],
    "normal": [
     0.75,
     0.35,
     0.55
    ],
    "displacement": [
     0.1,
     -0.08,
     0.04
    ],
    "angulation": [
     5.0,
     -8.0,
     6.0
    ]
   },
   "surgical": null,
   "blender": null,
   "staging": null,
   "summary": "뒤통수뼈 관절융기(occipital condyle) 및 목정맥구멍·혀밑신경관 주변 골절 시 혀인두·미주·더부·혀밑신경(Collet-Sicard/Vernet 증후군)이 마비되어 쉰 목소리·삼킴 곤란·혀 치우침이 생깁니다.",
   "keySigns": [
    "골 창(bone window) 두개저 CT에서 뒤통수뼈 관절융기/혀밑신경관 골절선",
    "동측 하부 뇌신경 마비 — 혀를 내밀면 병변 쪽으로 치우침(CN XII)"
   ],
   "concepts": [],
   "media": [
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0343.png",
     "modality": "CT",
     "title": "신경 — 머리 외상 뒤 쉰 목소리와 삼킴 곤란",
     "findings": "CT 에서 영상 왼쪽, 즉 환자 오른쪽 후두과가 여러 조각으로 부서져 있고 반대쪽 후두과는 온전하다. 후두과 바닥에는 혀밑신경관(XII)이, 바로 바깥 앞쪽에는 목정맥구멍(IX·X·XI)이 있어 후두과 골절은 아래쪽 뇌신경 마비(콜레-시카르 증후군)를 일으킨다. 쉰 목소리·삼킴 곤란(IX·X)에 더해 오른쪽 혀밑신경이 마비되면 오른쪽 턱끝혀근이 약해져 혀를 내밀 때 오른쪽(병변 쪽)으로 치우친다.",
     "look": [],
     "answer": "혀를 내밀면 오른쪽으로 치우친다.",
     "caption": "대후두공 높이의 축상 CT 뼈창 — 출판된 증례 그림에서 축상 패널 한 컷만 잘라냄 (PMC Open Access Subset, CC BY — 보정 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0343",
     "credit": "Occipital condyle fracture and lower cranial nerve palsy after blunt head trauma – a literature review and case report. J Trauma Manag Outcomes. 2015 Apr 11;9:2. doi: 10.1186/s13032-015-0024-3 (CC BY) — Figure 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC4403883/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0741.png",
     "modality": "ENDOSCOPY",
     "title": "이비인후과 — 서서히 쉰 목소리와 한쪽 성대의 위축",
     "findings": "The image shows a thin, bowed (atrophic) left vocal fold that is shorter than the right, with an asymmetric glottic gap and no mass or mucosal lesion. With the immobile left fold, this is left vocal fold paralysis. The palate elevates symmetrically, so the lesion is distal to the pharyngeal branches of the vagus — along the recurrent laryngeal nerve. The left nerve loops under the aortic arch, so imaging must cover the whole course from the skull base to the aortic arch to find a compressive lesion (in this patient's case, a mediastinal mass).",
     "look": [],
     "answer": "CT of the neck and chest from the skull base to the aortic arch",
     "caption": "Flexible laryngoscopy still image; the black arrow is from the original figure — one panel cropped, no other change (PMC Open Access Subset, CC BY)",
     "conceptId": "",
     "qid": "imaging-2026-0741",
     "credit": "Improvement in Recurrent Laryngeal Nerve Paralysis and Tracheal Deviation after Surgical Resection of a Mediastinal Parathyroid Cyst: A Case Report. Surg Case Rep. 2025 Jan 31;11(1):24-0083. doi: 10.70352/scrj.cr.24-0083 (CC BY) — Fig. 3",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11850213/",
     "auto": true
    }
   ]
  },
  {
   "id": "lesion.neuro.pituitary-sellar",
   "title": "뇌하수체 · 안장 부위 종괴 (시각교차 압박)",
   "en": "Pituitary / Sellar mass compressing the optic chiasm",
   "category": "lesion",
   "area": "머리 · 뇌 · 눈",
   "scene": "zanat-head-unified",
   "sceneTitle": "머리 통합 — 뼈 · 뇌 · 뇌막 · 혈관 · 신경 · 눈 · 귀 · 얼굴",
   "parts": [
    "adenohypophysis",
    "neurohypophysis"
   ],
   "partLabels": [
    "Adenohypophysis (샘뇌하수체)",
    "Neurohypophysis (신경뇌하수체)"
   ],
   "riskParts": [
    "optic-chiasm"
   ],
   "riskLabels": [
    "Optic chiasm (시각교차)"
   ],
   "marker": {
    "part": "adenohypophysis",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "kind": "lesion"
   },
   "model3d": {
    "type": "tumor_mass",
    "part": "adenohypophysis",
    "rel": [
     0.0,
     0.75,
     0.0
    ],
    "radius": 0.75,
    "style": "lobulated",
    "edema": false,
    "translucentHost": false
   },
   "surgical": {
    "kind": "decompression_repair",
    "label": "내시경 경접형동 접근 종양 절제술 (Transsphenoidal Approach, TSA)",
    "note": "개두술 없이 비강–나비굴(접형동)–안장 바닥을 통해 아래에서 종괴 내부를 감압해 위쪽 시각교차 압박을 풀어 줍니다.",
    "part": "adenohypophysis",
    "rel": [
     0.0,
     0.75,
     0.0
    ],
    "axes": [
     [
      0.0,
      0.65,
      0.75
     ]
    ],
    "length": 1.6,
    "steps": [
     "비강 경유 나비굴 앞벽 개방 및 터키안장 바닥 확인",
     "내경동맥·해면정맥동 손상 없이 경막 절개",
     "종괴 감압·절제 후 시각교차 하강 및 뇌척수액 누출 차단 재건"
    ]
   },
   "blender": null,
   "staging": null,
   "summary": "안장(sella turcica)에서 위로 자란 뇌하수체 거대샘종·두개인두종이 바로 위를 가로지르는 시각교차(optic chiasm)의 교차 섬유(코쪽 망막 섬유)를 아래에서 눌러 양이측 반맹을 유발합니다.",
   "keySigns": [
    "시상·관상 뇌 MRI에서 안장위수조로 솟아오른 종괴가 시각교차를 위로 들어 올림",
    "특징적 시야 결손: 양이측 반맹(bitemporal hemianopsia)"
   ],
   "concepts": [],
   "media": [
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0696.png",
     "modality": "MR",
     "title": "신경 — 두통과 시력 저하를 호소하는 남성의 안장 부위 종괴와 시야",
     "findings": "MRI 에서 안장(sella)에서 위로 솟아 안장위 수조까지 자란 약 2.5 cm 의 고르게 조영되는 종괴가 시신경교차를 아래에서 밀어 올리고, 양쪽 내경동맥 흐름 공백이 종괴 옆에 있다 — 뇌하수체 거대선종이다. 시신경교차에서 교차하는 것은 양쪽 눈의 코쪽 망막 섬유이고, 이것이 담당하는 것은 바깥쪽(관자쪽) 시야이므로 양이측 반맹이 생긴다. 측면에서 끼어드는 차를 늦게 본다는 증상과 일치한다.",
     "look": [],
     "answer": "양이측 반맹",
     "caption": "뇌 MRI 관상면 조영 증강 T1 강조영상, 원 그림의 A 패널만 잘라냄 — 방향 표지는 원본의 것 (PMC Open Access Subset, CC BY)",
     "conceptId": "",
     "qid": "imaging-2026-0696",
     "credit": "A case of thyroid hormone resistance with coincidental pituitary macroadenoma. JCEM Case Rep. 2026 Apr 8;4(4):luag051. doi: 10.1210/jcemcr/luag051 (CC BY) — Figure 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13069481/",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.neuro.stroke-mca-pca",
   "title": "급성 허혈성 뇌졸중 (MCA · 열공 · PCA 뇌경색 MRI)",
   "en": "Acute ischemic stroke (MCA, lacunar, and PCA territory MRI)",
   "category": "vascular",
   "area": "머리 · 뇌 · 눈",
   "scene": "brain",
   "sceneTitle": "뇌 · 뇌동맥",
   "parts": [
    "insular-part-of-left-middle-cerebral-artery",
    "postcommunicating-part-of-right-posterior-cerebral-artery"
   ],
   "partLabels": [
    "Insular part of left middle cerebral artery (왼중간대뇌동맥)",
    "Postcommunicating part of right posterior cerebral artery (오른뒤대뇌동맥)"
   ],
   "riskParts": [
    "sphenoid-part-of-left-middle-cerebral-artery"
   ],
   "riskLabels": [
    "Sphenoid part of left middle cerebral artery (왼중간대뇌동맥)"
   ],
   "marker": {
    "part": "insular-part-of-left-middle-cerebral-artery",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "kind": "vascular"
   },
   "model3d": {
    "type": "vascular_lesion",
    "part": "insular-part-of-left-middle-cerebral-artery",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "radius": 0.38,
    "length": 0.7,
    "style": "thrombus"
   },
   "surgical": null,
   "blender": null,
   "staging": null,
   "summary": "중간대뇌동맥(MCA) 폐색은 반대측 얼굴·팔 위주 마비와 실어증(우성 반구), 관통동맥(열공)은 얼굴·팔·다리 균등 순수운동마비, 뒤대뇌동맥(PCA)은 황반보존 동측 반맹을 일으킵니다.",
   "keySigns": [
    "DWI 고신호 + ADC 저신호 = 세포독성 부종을 동반한 급성 허혈성 뇌경색",
    "뇌혈관 영역(MCA 겉질 vs 내포 뒤다리 관통지 vs PCA 뒤통수엽)별 국소 신경학적 결손 대응"
   ],
   "concepts": [],
   "media": [
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0893.png",
     "modality": "MR",
     "title": "신경 — 이틀 전 시작된 오른쪽 마비와 말더듬",
     "findings": "MRI 에서 왼쪽 대뇌의 방실주위 백질과 두정엽 피질에 DWI 고신호가 있고 같은 자리가 ADC 에서 어둡다 — 물 분자의 확산이 제한된 급성 뇌경색(세포독성 부종)이고, 왼쪽 중대뇌동맥 영역이라 오른쪽 편마비·비유창성 실어증과 맞는다. 증상이 이틀 전 시작되어 정맥 혈전용해(4.5시간)와 혈전제거술(최대 24시간)의 시간창이 지났고, 심전도가 동리듬이라 항응고 적응증도 없다. 따라서 아스피린(항혈소판제)을 시작한다.",
     "look": [],
     "answer": "아스피린 투여",
     "caption": "뇌 MRI 같은 축상면의 두 영상 — 왼쪽 확산강조영상(DWI, b=1000), 오른쪽 겉보기확산계수(ADC) 지도, 화면 왼쪽 = 환자 오른쪽 (Zenodo 공개 데이터, CC BY 4.0) ※ 원 자료에 나이·성별·병력이 공개되어 있지 않아 발문의 나이·성별·임상 상황은 문항 구성을 위해 임의로 정했다 — 영상 소견은 원 자료 그대로",
     "conceptId": "",
     "qid": "imaging-2026-0893",
     "credit": "ISLES 2022 (Zenodo, CC BY 4.0) · strokecase0211",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://zenodo.org/records/7153326",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0881.png",
     "modality": "MR",
     "title": "Neurology — pure motor weakness in a patient with hypertension",
     "findings": "On the DWI image (left panel) there is a small bright lesion, about 1.5 cm, in the white matter just lateral to the body of the lateral ventricle on the screen's right; the ADC map (right panel) is dark at the same spot, so this is an acute infarct in the left corona radiata (radiological convention). The cortex is spared. A small deep (lacunar) infarct with a pure motor hemiparesis — no aphasia, field cut, or sensory loss — in a man with long-standing hypertension and diabetes is caused by lipohyalinosis (and microatheroma) of a single penetrating lenticulostriate artery.",
     "look": [],
     "answer": "Lipohyalinosis of a small penetrating artery",
     "caption": "Brain MRI, axial diffusion-weighted image (left) and ADC map (right) at the same level, radiological convention — no crop or adjustment (public challenge dataset on Zenodo, CC BY 4.0) ※ The source dataset does not disclose age, sex, or history — the age, sex, and clinical scenario in the stem were assigned for this item; the image findings are unchanged",
     "conceptId": "",
     "qid": "imaging-2026-0881",
     "credit": "ISLES 2022 (Zenodo, CC BY 4.0) · strokecase0095",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://zenodo.org/records/7153326",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0851.png",
     "modality": "MR",
     "title": "Neurology — sudden inability to stand from a chair",
     "findings": "On the DWI image (left panel) a bright lesion lies in the posterior lentiform nucleus and posterior limb of the internal capsule on the screen's right; the ADC map (right panel) is dark at the same spot — restricted diffusion, an acute infarct. MRI is displayed in radiological convention (the patient's left is on the screen's right), so this is the left striatocapsular region, supplied by the lenticulostriate branches of the MCA. The posterior limb carries the corticospinal and corticobulbar fibers packed closely together, so the deficit is contralateral (right) weakness of face, arm, and leg to a similar degree.",
     "look": [],
     "answer": "Weakness of the right face, arm, and leg to a similar degree",
     "caption": "Brain MRI, axial diffusion-weighted image (left) and ADC map (right) at the same level, radiological convention — no crop or adjustment (public challenge dataset on Zenodo, CC BY 4.0) ※ The source dataset does not disclose age, sex, or history — the age, sex, and clinical scenario in the stem were assigned for this item; the image findings are unchanged",
     "conceptId": "",
     "qid": "imaging-2026-0851",
     "credit": "ISLES 2022 (Zenodo, CC BY 4.0) · strokecase0245",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://zenodo.org/records/7153326",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0707.png",
     "modality": "MR",
     "title": "신경 — 심방세동 환자의 갑작스러운 시야 이상",
     "findings": "The diffusion-weighted image shows restricted diffusion (bright signal) in the medial occipital cortex along the calcarine region and the inferior temporo-occipital cortex on the image's left, which is the patient's right in radiologic convention. This is the territory of the right posterior cerebral artery; the left hemisphere is normal. Interruption of anticoagulation in atrial fibrillation explains a cardioembolic occlusion, and the clinical result is a left homonymous hemianopia without weakness or aphasia.",
     "look": [],
     "answer": "Right posterior cerebral artery",
     "caption": "Axial diffusion-weighted MR image of the brain, left panel of the published figure only; slice number cropped, displayed in radiologic convention (PMC Open Access Subset, CC BY — no other adjustment)",
     "conceptId": "",
     "qid": "imaging-2026-0707",
     "credit": "Case Report: Isolated homonymous hemianopia after reversal of anticoagulation with andexanet alfa. Front Neurol. 2026 Jul 30;17:1922229. doi: 10.3389/fneur.2026.1922229 (CC BY) — Figure 2",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13469638/",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.neuro.glioblastoma-ms",
   "title": "교모세포종(GBM) 부위·진행 3D & 다발경화증 MRI",
   "en": "Glioblastoma (lobe/butterfly callosal invasion) & Multiple sclerosis MRI",
   "category": "lesion",
   "area": "머리 · 뇌 · 눈",
   "scene": "brain",
   "sceneTitle": "뇌 · 뇌동맥",
   "parts": [
    "right-anterior-parietal-artery",
    "insular-part-of-right-middle-cerebral-artery",
    "right-superior-frontal-gyrus",
    "right-superior-parietal-lobule"
   ],
   "partLabels": [
    "Right anterior parietal artery (오른앞마루동맥)",
    "Insular part of right middle cerebral artery (오른중간대뇌동맥)",
    "Right superior frontal gyrus (오른위이마이랑)",
    "Right superior parietal lobule (오른위마루소엽)"
   ],
   "riskParts": [
    "corpus-callosum"
   ],
   "riskLabels": [
    "Corpus callosum (뇌들보)"
   ],
   "marker": {
    "part": "right-superior-frontal-gyrus",
    "rel": [
     0.0,
     0.55,
     0.0
    ],
    "kind": "lesion"
   },
   "model3d": {
    "type": "tumor_mass",
    "part": "right-superior-frontal-gyrus",
    "rel": [
     0.0,
     0.55,
     0.0
    ],
    "radius": 0.36,
    "style": "necrotic",
    "edema": true,
    "translucentHost": false
   },
   "surgical": {
    "kind": "resection_wedge",
    "label": "신경항법 유도 최대 안전 절제 범위 (5-ALA / FLAIR 경계)",
    "note": "고리 조영증강 중심 괴사·활발 종양 부위를 피질 기능 영역 손상 없이 최대한 절제하고 주변 혈관성 부종 경계를 구분합니다.",
    "part": "right-superior-frontal-gyrus",
    "rel": [
     0.0,
     0.55,
     0.0
    ],
    "radius": 0.54,
    "steps": [
     "신경항법(neuronavigation) 및 운동·언어 피질 매핑으로 접근 경로 설정",
     "5-ALA 형광 유도 하 조영증강 종양 코어 최대 안전 절제",
     "지혈 클립/전기소작 후 주변 FLAIR 침윤 경계(방사선+테모졸로미드 병행 대상) 확인"
    ]
   },
   "blender": null,
   "staging": {
    "sites": [
     {
      "id": "r-frontal",
      "label": "우측 전두엽 (Superior frontal)",
      "en": "Right superior frontal gyrus",
      "part": "right-superior-frontal-gyrus",
      "partLabel": "Right superior frontal gyrus (오른위이마이랑)",
      "rel": [
       0.0,
       0.55,
       0.0
      ],
      "surgical_note": "운동앞피질·보조운동영역 보존을 위한 각성/피질자극 매핑 후 최대 안전 절제 시행"
     },
     {
      "id": "r-parietal",
      "label": "우측 두정엽 (Superior parietal)",
      "en": "Right superior parietal lobule",
      "part": "right-superior-parietal-lobule",
      "partLabel": "Right superior parietal lobule (오른위마루소엽)",
      "rel": [
       0.0,
       0.52,
       0.0
      ],
      "surgical_note": "일차감각피질·시각방사 경로 보존을 고려한 뇌고랑 접근 절제"
     },
     {
      "id": "r-temporal",
      "label": "우측 측두엽 (Middle temporal)",
      "en": "Right middle temporal gyrus",
      "part": "right-middle-temporal-gyrus",
      "partLabel": "Right middle temporal gyrus (오른중간관자이랑)",
      "rel": [
       0.0,
       0.5,
       0.0
      ],
      "surgical_note": "측뇌실 측두각·시신경방사(Meyer loop) 침범 여부를 DTI 추적 후 절제"
     },
     {
      "id": "r-occipital",
      "label": "우측 후두엽 (Occipital lobe)",
      "en": "Right occipital lobe",
      "part": "right-occipital-lobe",
      "partLabel": "Right occipital lobe (오른뒤통수엽)",
      "rel": [
       0.0,
       0.5,
       0.0
      ],
      "surgical_note": "조거피질 시야 결손 위험을 설명하고 후두극 절제연 확보"
     }
    ],
    "stages": [
     {
      "id": "g2",
      "label": "Grade II–III (국한 침윤)",
      "tnm": "Localized FLAIR",
      "summary": "피질하 백질에 국한된 초기 침윤성 신경교종 단계로 정중선 이동이 경미합니다.",
      "radius_scale": 0.72,
      "invade_parts": [],
      "invadeLabels": [],
      "thrombus_parts": [],
      "thrombusLabels": [],
      "node_parts": [],
      "nodeLabels": [],
      "met_parts": [],
      "metLabels": [],
      "surgical_note": "T2/FLAIR 이상 신호 전 범위를 기능 보존 하에 아전/전절제 목표."
     },
     {
      "id": "g4-ring",
      "label": "Grade IV (고리 조영증강)",
      "tnm": "IDH-wt GBM",
      "summary": "중심 괴사·불규칙 고리 조영증강과 주변 혈관성 부종(FLAIR)이 뚜렷해집니다.",
      "radius_scale": 1.05,
      "invade_parts": [],
      "invadeLabels": [],
      "thrombus_parts": [],
      "thrombusLabels": [],
      "node_parts": [],
      "nodeLabels": [],
      "met_parts": [],
      "metLabels": [],
      "surgical_note": "조영증강 종양 핵 95% 이상 최대 안전 절제 + Stupp(RT+TMZ) 표준 치료."
     },
     {
      "id": "g4-butterfly",
      "label": "뇌량 침범 (Butterfly)",
      "tnm": "Corpus Callosum",
      "summary": "뇌량(corpus callosum) 백질로를 따라 반대쪽 반구로 교차 침범하는 나비 모양 교모세포종입니다.",
      "radius_scale": 1.32,
      "invade_parts": [
       "corpus-callosum"
      ],
      "invadeLabels": [
       "Corpus callosum (뇌들보)"
      ],
      "thrombus_parts": [],
      "thrombusLabels": [],
      "node_parts": [],
      "nodeLabels": [],
      "met_parts": [],
      "metLabels": [],
      "surgical_note": "양측 반구 침범 시 무리한 일괄 절제 대신 조직생검 후 방사선·항암 병합 치료 우선."
     },
     {
      "id": "g4-multifocal",
      "label": "반대반구 · 다발 파종",
      "tnm": "Multifocal Spread",
      "summary": "뇌량 침범과 더불어 반대쪽 전두엽까지 다발성 위성 병변이 파종된 진행기입니다.",
      "radius_scale": 1.5,
      "invade_parts": [
       "corpus-callosum"
      ],
      "invadeLabels": [
       "Corpus callosum (뇌들보)"
      ],
      "thrombus_parts": [],
      "thrombusLabels": [],
      "node_parts": [],
      "nodeLabels": [],
      "met_parts": [
       "left-superior-frontal-gyrus"
      ],
      "metLabels": [
       "Left superior frontal gyrus (왼위이마이랑)"
      ],
      "surgical_note": "증상 완화 감압 또는 표적 생검 후 전신/방사선 완화 요법 시행."
     }
    ]
   },
   "summary": "혈액뇌장벽(BBB) 파괴를 동반한 교모세포종은 중심 괴사·불규칙 고리 조영증강과 정중선 이동을 보이며, 다발경화증은 뇌실옆·피질옆 백질에 수직 배열(Dawson fingers)을 보입니다.",
   "keySigns": [
    "조영 T1에서 두껍고 불규칙한 고리 조영증강(중심 괴사) 및 광범위한 혈관성 부종",
    "FLAIR에서 뇌척수액 신호 억제 덕분에 뇌실 주변 탈수초 병변 선명히 관찰"
   ],
   "concepts": [
    {
     "id": "cn.neuro.glioblastoma.ring-enhancing-diagnosis",
     "title": "교모세포종 — 축내 종괴 + 두꺼운 고리 조영"
    },
    {
     "id": "cn.neuro.multiple-sclerosis.dissemination-diagnosis",
     "title": "다발경화증 — 공간·시간 파종을 모두 보여야 진단"
    }
   ],
   "media": [
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc13218906_figure3.jpg",
     "modality": "MRI",
     "title": "교모세포종 — 축내 종괴 + 두꺼운 고리 조영",
     "findings": "교모세포종 MRI — 조영 T1 의 고리 조영증강과 주변 부종(추적에서 커짐)",
     "look": [
      "B·D(조영 T1): 벽이 두껍고 고르지 않은 고리 조영증강, 가운데는 조영 안 됨",
      "A·C(T2·FLAIR): 병변을 둘러싼 넓은 부종"
     ],
     "answer": "교모세포종 — 축내 종괴 + 두꺼운 고리 조영",
     "caption": "「(A, B) MRI (November 26, 2024). (A) T2 TSE image showing the lesion with surrounding edema (arrow). (B) Contrast-enhanced T1-weighted image showing ring enhancement, with lesion measuring 2.6 cm × 2.2 cm (arrow). (C, D) MRI (January 21, 2025). (C) T2 FLAIR image showing further enlargement of the lesion with markedly increased peritumoral edema (arrow). (D) Contrast-enhanced T1-weighted image showing lesion measuring 2.7 cm × 2.5 cm with persistent ring enhancement (arrow). (E) MRI (September 1, 2025) T2 FLAIR image showing significant tumor progression with lesion measuring 5.0 cm × 8.0 cm after glioblastoma diagnosis (arrow).」 — Primary glioblastoma mimicking brain metastasis in ALK-positive lung adenocarcinoma: a case report and literature review",
     "conceptId": "cn.neuro.glioblastoma.ring-enhancing-diagnosis",
     "qid": "",
     "credit": "Primary glioblastoma mimicking brain metastasis in ALK-positive lung adenocarcinoma: a case report and literature review. Front Oncol. 2026 May 15;16:1837876. doi: 10.3389/fonc.2026.1837876 (CC BY) — Figure 3",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13218906/",
     "auto": false
    },
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc13354747_figure1.jpg",
     "modality": "MRI",
     "title": "다발경화증 — 공간·시간 파종을 모두 보여야 진단",
     "findings": "다발경화증 FLAIR — 여러 부위에 흩어진 백질 고신호 병변",
     "look": [
      "뇌실 주위·피질 가까이의 고신호 병변 여러 개 — 공간적 다발성",
      "종괴 효과가 없는 병변"
     ],
     "answer": "다발경화증 — 공간·시간 파종을 모두 보여야 진단",
     "caption": "「Brain MRI. Sagittal (A and B) and axial (C and D) fluid‐attenuated inversion recovery (FLAIR) sequences reveal multiple white matter non‐space‐occupying hyperintensities distributed across various regions, including the periventricular, subcortical and juxtacortical regions, brainstem and the cerebellum. The morphological appearance of these hyperintensities, for example, the “Dawson finger” appearance of the periventricular lesions, is consistent with multiple sclerosis.」 — Multiple Sclerosis in a Person With Hirschprung's Disease: A Case Report",
     "conceptId": "cn.neuro.multiple-sclerosis.dissemination-diagnosis",
     "qid": "",
     "credit": "Multiple Sclerosis in a Person With Hirschprung's Disease: A Case Report. Clin Case Rep. 2026 Jul 10;14(7):e72984. doi: 10.1002/ccr3.72984 (CC BY) — FIGURE 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13354747/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0115.png",
     "modality": "MR",
     "title": "신경 — 진행성 편마비 고령 환자의 뇌 MRI",
     "findings": "On the precontrast T1-weighted image, the white matter of the right frontal and insular region is lower in signal than the opposite side, the overlying sulci are effaced, and the right frontal horn of the lateral ventricle is narrowed — an intra-axial mass with mass effect. There is no crescentic extra-axial collection. Postcontrast images show a thick, irregular rim of enhancement around a central necrotic area. In a 73-year-old man with 4 weeks of progressive hemiparesis, headache, cognitive change, and a new seizure, with no fever, no immunocompromise, and no primary tumor on body CT, the most likely diagnosis is glioblastoma (IDH-wildtype), the most common malignant primary brain tumor in older adults.",
     "look": [],
     "answer": "Glioblastoma",
     "caption": "Axial T1-weighted MRI of the brain before contrast, standard display orientation (patient's right on the viewer's left) (The Cancer Imaging Archive, CC BY 4.0; converted from DICOM without cropping)",
     "conceptId": "cn.neuro.glioblastoma.ring-enhancing-diagnosis",
     "qid": "imaging-2026-0115",
     "credit": "The Cancer Imaging Archive (CC BY 4.0) · series …98465845",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://nbia.cancerimagingarchive.net/viewer/?series=1.3.6.1.4.1.14519.5.2.1.149661151351296133163682154226898465845",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0129.png",
     "modality": "MR",
     "title": "진단검사·영상의학 판독 — 뇌 MRI 시퀀스와 종괴 효과 읽기",
     "findings": "The cerebrospinal fluid in the lateral ventricle and sulci is bright and the white matter is darker than the gray matter, which identifies a T2-weighted image (CSF is dark on T1 and suppressed on FLAIR). In the standard display orientation the patient's right is on the viewer's left: there is a heterogeneous hyperintense intra-axial mass in the right frontoparietal deep white matter with finger-like surrounding hyperintensity (vasogenic edema), effacement of the right lateral ventricle, and displacement of the septum pellucidum toward the left (subfalcine shift). This matches her left hemiparesis and signs of raised intracranial pressure (morning headache, vomiting, papilledema).",
     "look": [],
     "answer": "T2-weighted image showing a right hemispheric mass with surrounding edema and leftward midline shift",
     "caption": "Axial MRI of the brain at the level of the lateral ventricles, standard display orientation (patient's right on the viewer's left) (The Cancer Imaging Archive, CC BY 4.0; converted from DICOM without cropping)",
     "conceptId": "",
     "qid": "imaging-2026-0129",
     "credit": "The Cancer Imaging Archive (CC BY 4.0) · series …13203111",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://nbia.cancerimagingarchive.net/viewer/?series=1.3.6.1.4.1.14519.5.2.1.159726640958288333855119953778013203111",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0836.png",
     "modality": "MR",
     "title": "신경 — 3주 동안 진행한 왼쪽 위약과 무관심",
     "findings": "조영 전 T1 에서 오른쪽 전두-섬엽에 경계가 불분명한 저신호 부위가 넓게 퍼져 있고 고랑이 지워지며 같은 쪽 측뇌실이 눌려 있다(종괴효과) — 침윤성 종괴다. 조영증강에서 두께가 고르지 않은 고리 조영증강과 중심 괴사, 고령, 3주에 걸친 진행, 다른 장기의 원발 종양 없음이 교모세포종을 가리킨다. 중심부에 확산 제한이 없는 것은 고름이 아닌 괴사이므로 뇌농양 가능성을 낮춘다.",
     "look": [],
     "answer": "교모세포종",
     "caption": "뇌 MRI 조영 전 T1 강조 축상면 1장, 표준 표시 방향 (TCIA, CC BY 4.0 — 크롭·보정 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0836",
     "credit": "The Cancer Imaging Archive (CC BY 4.0) · series …98465845",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://nbia.cancerimagingarchive.net/viewer/?series=1.3.6.1.4.1.14519.5.2.1.149661151351296133163682154226898465845",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0088.png",
     "modality": "MR",
     "title": "진단검사·영상의학 판독 — 종괴효과가 있는 뇌 병변의 다음 검사",
     "findings": "조영 전 T1 강조영상에서 환자 오른쪽 이마엽-섬엽에 경계가 불분명한 저신호 병변이 넓게 퍼져 회백질 경계와 고랑이 지워졌고, 같은 쪽 측뇌실 앞뿔이 눌려 좁아지며 중격이 반대쪽으로 밀려 있다 — 종괴효과를 가진 침윤성 병변이다. 6주에 걸친 진행성 두통(아침 악화·구역), 성격 변화, 반대쪽 편측 근력 약화와 바빈스키징후는 서서히 자라는 두개내 종괴에 합당하다. 종괴의 성격(종양·농양·전이)을 가르고 범위를 정하는 다음 검사는 가돌리늄 조영증강 MRI 이며, 종괴효과가 있는 상태에서 요추천자는 뇌탈출을 일으킬 수 있어 금기다. 경련이 없어 뇌파는 진단에 기여하지 않고, 경과가 급성 혈관 사건이 아니어서 경동맥 초음파·CT 혈관조영은 우선순위가 아니다.",
     "look": [],
     "answer": "가돌리늄 조영증강 뇌 MRI",
     "caption": "뇌 MRI 축상면 T1 강조영상(조영 전), 원본 그대로 크기 조정만 (The Cancer Imaging Archive, CC BY 4.0 — 크롭·창 조정 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0088",
     "credit": "The Cancer Imaging Archive (CC BY 4.0) · series …98465845",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://nbia.cancerimagingarchive.net/viewer/?series=1.3.6.1.4.1.14519.5.2.1.149661151351296133163682154226898465845",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.ophth.retinal-vascular-disc",
   "title": "망막혈관폐쇄(CRAO · CRVO) · 유두부종 · 당뇨망막병증 · 황반변성",
   "en": "Retinal vascular occlusion, Papilledema, Diabetic retinopathy & AMD",
   "category": "vascular",
   "area": "머리 · 뇌 · 눈",
   "scene": "hra-eye",
   "sceneTitle": "안구 (왼눈)",
   "parts": [
    "retina",
    "macula-macula-lutea",
    "optic-disc"
   ],
   "partLabels": [
    "Retina (망막)",
    "Macula (macula lutea) (황반)",
    "Optic disc (시각신경원반)"
   ],
   "riskParts": [],
   "riskLabels": [],
   "marker": {
    "part": "optic-disc",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "kind": "vascular"
   },
   "model3d": {
    "type": "tissue_remodel",
    "part": "retina",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "radius": 0.55,
    "style": "infarct_zone",
    "spotPart": "macula-macula-lutea"
   },
   "surgical": null,
   "blender": null,
   "staging": null,
   "summary": "망막중심동맥폐쇄(CRAO)는 창백한 허혈 망막 속 앵두반점, 망막중심정맥폐쇄(CRVO)는 전 사분면 출혈('피와 천둥'), 유두부종은 시신경유두 경계 소실과 정맥 울혈을 보입니다.",
   "keySigns": [
    "시신경유두(optic disc) 부종/경계 소실 vs 황반(macula) 체리 반점·드루젠·부종 비교",
    "당뇨망막병증의 미세동맥류·경성 삼출물·면화반 및 습성 AMD 맥락막 신생혈관"
   ],
   "concepts": [
    {
     "id": "cn.ophth.crao.arteritic-workup",
     "title": "망막중심동맥폐쇄 — 50세 이상은 동맥염부터 가린다"
    },
    {
     "id": "cn.ophth.crvo.neovascular-glaucoma-risk",
     "title": "중심망막정맥폐쇄 — 허혈형 뒤엔 신생혈관녹내장을 본다"
    },
    {
     "id": "cn.neuro.idiopathic-intracranial-hypertension.acetazolamide",
     "title": "특발두개내압상승 — 시력이 남으면 아세타졸아마이드"
    }
   ],
   "media": [
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc12919356_figure1-0-0-388-394.jpg",
     "modality": "FUNDUS",
     "title": "망막중심동맥폐쇄 — 50세 이상은 동맥염부터 가린다",
     "findings": "망막중심동맥폐쇄 — 창백한 망막과 황반의 체리빛 반점",
     "look": [
      "시신경유두 주변·뒤극부 망막이 하얗게 부은 부분(흰 화살촉)",
      "황반 중심의 붉은 점(가는 흰 화살표)"
     ],
     "answer": "망막중심동맥폐쇄 — 50세 이상은 동맥염부터 가린다",
     "caption": "「Findings of fundoscopy. Panel A shows the fundus of the patient’s right eye. There is retinal pallor (white arrowheads, indicating ischaemic inner retinal tissue), a cherry red spot (white thin arrow, reflecting preserved choroidal perfusion at the fovea), and a small area of normally perfused retina inferior to the optic disc due to a patent cilioretinal artery (white block arrow). Panel B shows the fundus of the contralateral, healthy (left) eye with a normally perfused retina and arteriolar narrowing (black arrow, a sign of chronic hypertensive vascular changes).」 — Central retinal artery occlusion in a patient with aortic valve papillary fibroelastoma: a case report",
     "conceptId": "cn.ophth.crao.arteritic-workup",
     "qid": "",
     "credit": "Central retinal artery occlusion in a patient with aortic valve papillary fibroelastoma: a case report. Eur Heart J Case Rep. 2026 Jan 25;10(2):ytag048. doi: 10.1093/ehjcr/ytag048 (CC BY) — Figure 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12919356/",
     "auto": false
    },
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc13268218_figure1-0-0-372-280.jpg",
     "modality": "FUNDUS",
     "title": "중심망막정맥폐쇄 — 허혈형 뒤엔 신생혈관녹내장을 본다",
     "findings": "중심망막정맥폐쇄 안저 — 네 사분면의 망막 내 출혈과 시신경유두 부종",
     "look": [
      "네 사분면 모두에 퍼진 불꽃·점 모양 출혈",
      "구불구불하게 늘어난 망막 정맥과 부은 시신경유두"
     ],
     "answer": "중심망막정맥폐쇄 — 허혈형 뒤엔 신생혈관녹내장을 본다",
     "caption": "「Multimodal imaging of central retinal vein occlusion in a young healthy adult following strenuous exercise. (a) Baseline color fundus image of the right eye showing optic disc edema, dilated and tortuous retinal veins, and widespread intraretinal hemorrhages. (b) Follow-up fundus image demonstrating a significant resolution of retinal hemorrhages and reduction in venous congestion following intravitreal anti-VEGF therapy. (c) Baseline optical coherence tomography (OCT) macula showing marked cystoid macular edema with multiple intraretinal cystic spaces and increased central macular thickness of 823 µm. (d) Follow-up OCT macula demonstrating significant reduction in intraretinal fluid with restoration of foveal contour and improved retinal architecture after treatment.VEGF: vascular endothelial growth factor」 — Central Retinal Vein Occlusion in a Young Healthy Man Following Strenuous Exercise: Multimodal Imaging and Treatment Response",
     "conceptId": "cn.ophth.crvo.neovascular-glaucoma-risk",
     "qid": "",
     "credit": "Central Retinal Vein Occlusion in a Young Healthy Man Following Strenuous Exercise: Multimodal Imaging and Treatment Response. Cureus. 2026 May 15;18(5):e108935. doi: 10.7759/cureus.108935 (CC BY) — Figure 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13268218/",
     "auto": false
    },
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc10704719_fig1.jpg",
     "modality": "FUNDUS",
     "title": "특발두개내압상승 — 시력이 남으면 아세타졸아마이드",
     "findings": "양쪽 눈의 뚜렷한 유두부종(papilledema)",
     "look": [
      "시신경유두 경계가 흐려지고 부어 오름",
      "유두 가장자리에서 혈관이 가려짐"
     ],
     "answer": "특발두개내압상승 — 시력이 남으면 아세타졸아마이드",
     "caption": "「Color fundus photograph: funduscopic photographs of both eyes showing marked papilledema」 — Severe bilateral papilledema after sigmoid sinus constriction surgery: a case report",
     "conceptId": "cn.neuro.idiopathic-intracranial-hypertension.acetazolamide",
     "qid": "",
     "credit": "Severe bilateral papilledema after sigmoid sinus constriction surgery: a case report. BMC Ophthalmol. 2023 Dec 8;23:500. doi: 10.1186/s12886-023-03252-1 (CC BY) — Fig. 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10704719/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0832.jpg",
     "modality": "FUNDUS",
     "title": "안과 — 두통과 일시적 시야 흐림이 있는 젊은 여성",
     "findings": "안저에서 양쪽 시신경유두가 크게 부어 경계가 지워지고 유두 주위 혈관이 가려진다 — 양측 유두부종이다. 비만한 젊은 여성에서 뇌 MRI·MR 정맥조영술이 정상이고 요추천자 개방압 34 cmH2O로 높지만 뇌척수액 성분은 정상이므로 특발두개내고혈압이다. 시력이 보존되어 있으므로 일차 치료는 아세타졸아마이드(탄산탈수효소 억제제)와 체중 감량이다.",
     "look": [],
     "answer": "아세타졸아마이드 투여와 체중 감량",
     "caption": "양안 컬러 안저 사진, OD·OS 표지는 원 그림의 것 — 출판된 증례 그림 한 컷 그대로 (PMC Open Access Subset, CC BY — 크롭·보정 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0832",
     "credit": "Severe bilateral papilledema after sigmoid sinus constriction surgery: a case report. BMC Ophthalmol. 2023 Dec 8;23:500. doi: 10.1186/s12886-023-03252-1 (CC BY) — Fig. 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10704719/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0877.jpg",
     "modality": "OCT",
     "title": "Ophthalmology — sudden distortion of central vision",
     "findings": "Beneath the fovea the retinal pigment epithelium (RPE) is lifted in an irregular mound (a fibrovascular pigment epithelial detachment) and there is dark subretinal fluid with hyperreflective material above it; the normal foveal pit is lost. Fluid under the retina in an older adult with new metamorphopsia means choroidal neovascularization — neovascular (wet) age-related macular degeneration. The treatment is intravitreal anti-VEGF injections (e.g., aflibercept, ranibizumab, bevacizumab, faricimab), started promptly because vision lost to scarring does not come back.",
     "look": [],
     "answer": "Intravitreal anti-VEGF injection",
     "caption": "Spectral-domain macular OCT, one horizontal B-scan through the fovea — resized only (Mendeley Data, CC BY 4.0) ※ The source dataset does not disclose age, sex, or history — the age, sex, and clinical scenario in the stem were assigned for this item; the image findings are unchanged",
     "conceptId": "",
     "qid": "imaging-2026-0877",
     "credit": "Kermany et al., Mendeley Data v2 (CC BY 4.0) — JPEG 재저장",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://data.mendeley.com/public-files/datasets/rscbjbr9sj/files/5699a1d8-d1b6-45db-bb92-b61051445347/file_downloaded",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0854.jpg",
     "modality": "OCT",
     "title": "Ophthalmology — gradual difficulty reading in an older smoker",
     "findings": "The OCT B-scan through the fovea shows a preserved foveal depression and, beneath it, several small dome-shaped elevations of the retinal pigment epithelium (RPE) band — drusen. There is no intraretinal or subretinal fluid and no hemorrhage. Drusen without fluid in an older smoker with gradual, mild loss of reading vision and no metamorphopsia is nonexudative (dry) age-related macular degeneration.",
     "look": [],
     "answer": "Nonexudative age-related macular degeneration",
     "caption": "Spectral-domain macular OCT, one horizontal B-scan through the fovea — resized only (Mendeley Data, CC BY 4.0) ※ The source dataset does not disclose age, sex, or history — the age, sex, and clinical scenario in the stem were assigned for this item; the image findings are unchanged",
     "conceptId": "",
     "qid": "imaging-2026-0854",
     "credit": "Kermany et al., Mendeley Data v2 (CC BY 4.0) — JPEG 재저장",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://data.mendeley.com/public-files/datasets/rscbjbr9sj/files/5699a1d8-d1b6-45db-bb92-b61051445347/file_downloaded",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0524.jpg",
     "modality": "FUNDUS",
     "title": "안과 — 당뇨병 환자의 시력 저하와 안저 소견",
     "findings": "안저 사진에서 시신경유두 이측의 황반 주위에 밝은 노란 경성삼출물이 여러 군집으로 모여 있고, 일부는 황반 중심에서 1 유두직경 안에 있다. 그 사이에 점상출혈·미세동맥류가 흩어져 있고 시신경유두나 망막의 신생혈관은 없다. 당뇨망막병증의 미세혈관 누출로 황반이 붓고 지질이 침착한 당뇨황반부종이 시력 저하와 변형시의 원인이다.",
     "look": [],
     "answer": "당뇨황반부종",
     "caption": "안저 사진, 원본 그대로 축소만 (IEEE DataPort, CC BY 4.0) ※ 발문의 임상 상황은 문항 구성을 위한 가정이다 — 원 데이터에는 나이·병력이 없다",
     "conceptId": "",
     "qid": "imaging-2026-0524",
     "credit": "IDRiD (IEEE DataPort, CC BY 4.0) · IDRiD_328",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://idrid.grand-challenge.org/Data/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0554.jpg",
     "modality": "FUNDUS",
     "title": "안과 — 오래된 당뇨병 환자의 정기 안저 검사",
     "findings": "The photograph shows many dot-and-blot intraretinal hemorrhages temporal to the macula and outside the inferior arcade, with a few flame-shaped hemorrhages. There are no new vessels on the optic disc or elsewhere and no preretinal or vitreous hemorrhage. Intraretinal hemorrhages without neovascularization in a patient with long-standing diabetes are nonproliferative diabetic retinopathy; the number of hemorrhages places it at the more advanced end of the nonproliferative stage.",
     "look": [],
     "answer": "Nonproliferative diabetic retinopathy",
     "caption": "Color fundus photograph, unaltered apart from scaling (IDRiD, IEEE DataPort, CC BY 4.0 — no crop or adjustment) ※ The clinical scenario in the stem is an authoring assumption — the source dataset has no age or clinical history",
     "conceptId": "",
     "qid": "imaging-2026-0554",
     "credit": "IDRiD (IEEE DataPort, CC BY 4.0) · IDRiD_004",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://idrid.grand-challenge.org/Data/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0727.jpg",
     "modality": "FUNDUS",
     "title": "안과 — 시력이 흐려진 당뇨병 환자의 황반 주위 노란 침착물",
     "findings": "황반을 둘러싸고 경계가 뚜렷한 밝은 노란 밀랍 같은 점들이 무리 지어 있고, 주변 망막에 점상·얼룩 출혈이 흩어져 있다. 당뇨망막병증의 경성삼출물이다. 투과성이 높아진 미세동맥류·모세혈관에서 혈장이 새면 물은 다시 흡수되고 큰 분자인 지단백·지질이 바깥망상층에 남아 노란 침착물이 된다.",
     "look": [],
     "answer": "혈관 밖으로 새어 나온 지단백과 지질",
     "caption": "안저 사진, 원본 그대로 축소만 (IEEE DataPort, CC BY 4.0) ※ 발문의 임상 상황은 문항 구성을 위한 가정이다 — 원 데이터에는 나이·병력이 없다",
     "conceptId": "",
     "qid": "imaging-2026-0727",
     "credit": "IDRiD (IEEE DataPort, CC BY 4.0) · IDRiD_022",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://idrid.grand-challenge.org/Data/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0909.jpg",
     "modality": "OCT",
     "title": "안과 — 고령 여성의 서서히 흐려지는 중심 시력",
     "findings": "OCT 에서 중심와 아래 망막색소상피가 여러 개의 돔 모양으로 솟아 있다(드루젠). 그 위 망막에 망막하액·망막내액이 없고 신경망막의 두께도 유지된다. 안저의 노란 점(드루젠), 서서히 진행한 시력 저하, 변시증과 출혈이 없다는 점을 더하면 건성(비삼출성) 연령관련황반변성이다.",
     "look": [],
     "answer": "건성 연령관련황반변성",
     "caption": "황반부 빛간섭단층촬영(OCT) 수평 단면 1장, 흑백 (Mendeley Data, CC BY 4.0 — 크롭·보정 없음) ※ 원 자료에 나이·성별·병력이 공개되어 있지 않아 발문의 나이·성별·임상 상황은 문항 구성을 위해 임의로 정했다 — 영상 소견은 원 자료 그대로",
     "conceptId": "",
     "qid": "imaging-2026-0909",
     "credit": "Kermany et al., Mendeley Data v2 (CC BY 4.0) — JPEG 재저장",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://data.mendeley.com/public-files/datasets/rscbjbr9sj/files/5699a1d8-d1b6-45db-bb92-b61051445347/file_downloaded",
     "auto": true
    }
   ]
  },
  {
   "id": "lesion.ophth.anterior-segment",
   "title": "수술 후 안내염(전방축농) · 안구내 금속 이물",
   "en": "Postoperative endophthalmitis (Hypopyon) & Intraocular foreign body",
   "category": "lesion",
   "area": "머리 · 뇌 · 눈",
   "scene": "hra-eye",
   "sceneTitle": "안구 (왼눈)",
   "parts": [
    "cornea",
    "iris",
    "lens"
   ],
   "partLabels": [
    "Cornea (각막)",
    "Iris (홍채)",
    "Lens (수정체)"
   ],
   "riskParts": [
    "vitreous-body-vitreous-humor"
   ],
   "riskLabels": [
    "Vitreous body (vitreous humor) (유리체)"
   ],
   "marker": {
    "part": "cornea",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "kind": "lesion"
   },
   "model3d": {
    "type": "tumor_mass",
    "part": "cornea",
    "rel": [
     0.0,
     0.25,
     0.15
    ],
    "radius": 0.24,
    "style": "cystic",
    "edema": false,
    "translucentHost": true
   },
   "surgical": null,
   "blender": null,
   "staging": null,
   "summary": "백내장 등 안구내 수술 뒤 발생하는 감염 안내염은 전방 아래쪽에 하얀 고름층(전방축농, hypopyon)과 유리체 혼탁을 보이며, 철 이물 잔류 시 안구 철침착증(siderosis)을 일으킵니다.",
   "keySigns": [
    "앞방 아래쪽 수평 경계의 전방축농과 결막 충혈·각막 부종",
    "안구내 금속 이물 확인에는 MRI 금기 — 안와 CT로 위치·크기 확인"
   ],
   "concepts": [
    {
     "id": "cn.ophth.postop-endophthalmitis.tap-inject-vs-vitrectomy",
     "title": "급성 수술 후 안내염 — 시력이 즉시 절제술을 가른다"
    }
   ],
   "media": [
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc13338094_figure1.jpg",
     "modality": "PHOTO",
     "title": "급성 수술 후 안내염 — 시력이 즉시 절제술을 가른다",
     "findings": "백내장 수술 뒤 안내염 — 전방축농(hypopyon)",
     "look": [
      "A·B·D: 전방 아래쪽에 고인 노랗거나 흰 층(전방축농)",
      "각막 위쪽 상처 주위의 침윤과 부종(A)"
     ],
     "answer": "급성 수술 후 안내염 — 시력이 즉시 절제술을 가른다",
     "caption": "「Sequential anterior segment photographs demonstrating disease progression and treatment response. (A) Initial presentation showing superior corneal wound infiltrate with surrounding stromal edema and anterior chamber hypopyon. (B) Three days following the first anterior chamber washout with intracameral antibiotics, showing partial improvement. (C) End of second anterior chamber washout demonstrating persistent corneal infiltration. (D) Three days postsecond anterior chamber washout with recurrent hypopyon. (E) Postcorneal biopsy showing a full‐thickness defect at the biopsy site. (F) Posttectonic corneal graft showing a clear graft with well‐opposed wound edges and resolved inflammation.」 — Refractory Staphylococcus hominis Endophthalmitis With Corneal Involvement Following Cataract Surgery: A Case Report",
     "conceptId": "cn.ophth.postop-endophthalmitis.tap-inject-vs-vitrectomy",
     "qid": "",
     "credit": "Refractory Staphylococcus hominis Endophthalmitis With Corneal Involvement Following Cataract Surgery: A Case Report. Case Rep Ophthalmol Med. 2026 Jul 6;2026:7782331. doi: 10.1155/crop/7782331 (CC BY) — Figure 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13338094/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0292.jpg",
     "modality": "CT",
     "title": "안과 — 금속 연마 작업자의 한쪽 만성 포도막염과 홍채 색 변화",
     "findings": "CT 에서 왼쪽 안구 앞쪽 가장자리에 점 모양의 고음영 이물이 있다. 금속 연마 작업자가 다친 기억 없이 한쪽 눈에 만성·재발성 포도막염을 겪고, 같은 눈의 홍채가 짙은 적갈색으로 변하고 동공이 커지며 수정체 앞낭 아래 갈색 침착이 생긴 것은 안구 안에 남은 철 이물에서 철이온이 녹아 조직에 쌓인 안구 철침착증이다.",
     "look": [],
     "answer": "안구 철침착증",
     "caption": "안와 축상 CT(뼈 창, 모니터 화면 촬영본), 빨간 화살표와 R·L 표지는 원 그림의 것 — 출판된 증례 그림 그대로 (PMC Open Access Subset, CC BY — 크롭·보정 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0292",
     "credit": "The Rusty Eye: Ocular Siderosis Masquerading as Chronic Anterior Uveitis. Cureus. 2026 Jan 11;18(1):e101280. doi: 10.7759/cureus.101280 (CC BY) — Figure 2",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12888828/",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.ent.larynx-tonsil",
   "title": "급성 후두개염 · 편도주위 농양 · 성대마비",
   "en": "Acute epiglottitis, Peritonsillar abscess & Vocal fold paralysis",
   "category": "lesion",
   "area": "얼굴 · 목 · 인두 · 후두",
   "scene": "hra-larynx",
   "sceneTitle": "후두 연골 · 목구멍편도",
   "parts": [
    "epiglottis-epiglottic-cartilage",
    "left-palatine-tonsil",
    "left-arytenoid-cartilage"
   ],
   "partLabels": [
    "Epiglottis (epiglottic cartilage) (후두덮개)",
    "Left palatine tonsil (왼목구멍편도)",
    "Left arytenoid cartilage (왼모뿔연골)"
   ],
   "riskParts": [
    "thyroid-cartilage",
    "cricoid-cartilage"
   ],
   "riskLabels": [
    "Thyroid cartilage (방패연골)",
    "Cricoid cartilage (반지연골)"
   ],
   "marker": {
    "part": "epiglottis-epiglottic-cartilage",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "kind": "lesion"
   },
   "model3d": {
    "type": "tissue_remodel",
    "part": "epiglottis-epiglottic-cartilage",
    "rel": [
     0.0,
     0.55,
     0.0
    ],
    "bulge": 0.34,
    "style": "wall_thickening"
   },
   "surgical": null,
   "blender": null,
   "staging": null,
   "summary": "후두개염은 침 흘림과 상기도 폐색 위험으로 검사 전 수술실 기도 확보가 우선이고, 편도주위 농양은 목젖 편위와 개구장애, 왼쪽 성대마비는 대동맥활 밑을 도는 왼쪽 되돌이후두신경 압박을 감별해야 합니다.",
   "keySigns": [
    "부어오른 체리빛 후두개(thumbprint sign) — 억지 인두 진찰 금지",
    "성대 위축·마비 시 두개저~대동맥활(aortopulmonary window)까지 경부·흉부 CT 필수"
   ],
   "concepts": [],
   "media": [
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0827.png",
     "modality": "ENDOSCOPY",
     "title": "감염 — 침을 흘리며 목소리가 먹먹해진 여성의 후두내시경",
     "findings": "The laryngoscopic image shows a markedly swollen, red, rounded epiglottis covering most of the laryngeal inlet, with whitish exudate — acute epiglottitis. She already has drooling, a tripod-like posture, a muffled voice, and inspiratory stridor: signs of impending airway obstruction. The airway must be secured in a controlled setting (operating room), typically by awake fiberoptic intubation, with a team ready for an emergency surgical airway. Antibiotics follow but do not replace airway control.",
     "look": [],
     "answer": "Intubation in the operating room with a team prepared for surgical airway",
     "caption": "Flexible laryngoscopic still image — one panel of a published figure, panel letter cropped, no other change (PMC Open Access, CC BY)",
     "conceptId": "",
     "qid": "imaging-2026-0827",
     "credit": "Acute epiglottitis in an older patient: a case report and review of the literature. J Med Case Rep. 2025 Oct 27;19:539. doi: 10.1186/s13256-025-05363-3 (CC BY) — Fig. 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12557858/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0683.jpg",
     "modality": "CT",
     "title": "이비인후과 — 입을 벌리기 힘든 인두통 환자의 경부 CT",
     "findings": "The CT shows a low-attenuation fluid collection with an enhancing rim lateral to the left palatine tonsil (arrow), bulging the lateral pharyngeal wall medially and narrowing the oropharyngeal airway toward the right. Together with trismus, odynophagia, and a muffled 'hot potato' voice, this is a peritonsillar abscess. A formed abscess is treated by draining the pus (needle aspiration or incision and drainage) together with antibiotics covering streptococci and oral anaerobes.",
     "look": [],
     "answer": "Needle aspiration or incision and drainage plus antibiotics",
     "caption": "Contrast-enhanced axial CT of the neck at the level of the oropharynx; the arrow is from the original figure, dental hardware artifact present, resized only (PMC Open Access Subset, CC BY)",
     "conceptId": "",
     "qid": "imaging-2026-0683",
     "credit": "Peritonsillar abscess caused by Prevotella bivia during home quarantine for coronavirus disease 2019: Case report. Medicine (Baltimore). 2022 May 27;101(21):e29469. doi: 10.1097/MD.0000000000029469 (CC BY) — Figure 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9276329/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0741.png",
     "modality": "ENDOSCOPY",
     "title": "이비인후과 — 서서히 쉰 목소리와 한쪽 성대의 위축",
     "findings": "The image shows a thin, bowed (atrophic) left vocal fold that is shorter than the right, with an asymmetric glottic gap and no mass or mucosal lesion. With the immobile left fold, this is left vocal fold paralysis. The palate elevates symmetrically, so the lesion is distal to the pharyngeal branches of the vagus — along the recurrent laryngeal nerve. The left nerve loops under the aortic arch, so imaging must cover the whole course from the skull base to the aortic arch to find a compressive lesion (in this patient's case, a mediastinal mass).",
     "look": [],
     "answer": "CT of the neck and chest from the skull base to the aortic arch",
     "caption": "Flexible laryngoscopy still image; the black arrow is from the original figure — one panel cropped, no other change (PMC Open Access Subset, CC BY)",
     "conceptId": "",
     "qid": "imaging-2026-0741",
     "credit": "Improvement in Recurrent Laryngeal Nerve Paralysis and Tracheal Deviation after Surgical Resection of a Mediastinal Parathyroid Cyst: A Case Report. Surg Case Rep. 2025 Jan 31;11(1):24-0083. doi: 10.70352/scrj.cr.24-0083 (CC BY) — Fig. 3",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11850213/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0812.png",
     "modality": "ENDOSCOPY",
     "title": "이비인후과 — 어릴 때부터 쉰 목소리가 반복된 남성의 기관지경",
     "findings": "The bronchoscopic image shows multiple exophytic, grape-like (cauliflower) papillary masses around the lumen just below the vocal cords, narrowing the airway by more than half. With hoarseness since early childhood, repeated excisions since 20 months of age, and biopsy showing squamous fronds around fibrovascular cores without invasion, this is recurrent respiratory papillomatosis, caused by low-risk HPV types 6 and 11, usually acquired at birth from the mother's genital tract.",
     "look": [],
     "answer": "Human papillomavirus types 6 and 11",
     "caption": "Flexible bronchoscopic still image — one panel of a published figure, panel letter cropped, no other change (PMC Open Access, CC BY)",
     "conceptId": "",
     "qid": "imaging-2026-0812",
     "credit": "Recurrent respiratory papillomatosis: the role of cidofovir. Respirol Case Rep. 2018 Oct 2;6(8):e00371. doi: 10.1002/rcr2.371 (CC BY) — Figure 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6167758/",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.cardio.aortic-dissection",
   "title": "급성 대동맥박리 · 외상성 대동맥 손상",
   "en": "Acute aortic dissection & Traumatic aortic injury",
   "category": "vascular",
   "area": "가슴 · 심장 · 허파 · 유방",
   "scene": "thorax-postmed",
   "sceneTitle": "기관지 · 뒤세로칸",
   "parts": [
    "arch-of-aorta",
    "descending-thoracic-aorta"
   ],
   "partLabels": [
    "Arch of aorta (대동맥활)",
    "Descending thoracic aorta (내림대동맥)"
   ],
   "riskParts": [
    "ascending-aorta"
   ],
   "riskLabels": [
    "Ascending aorta (오름대동맥)"
   ],
   "marker": {
    "part": "descending-thoracic-aorta",
    "rel": [
     0.0,
     0.72,
     0.0
    ],
    "kind": "vascular"
   },
   "model3d": {
    "type": "vascular_lesion",
    "part": "descending-thoracic-aorta",
    "rel": [
     0.0,
     0.72,
     0.0
    ],
    "radius": 0.38,
    "length": 0.85,
    "style": "dissection"
   },
   "surgical": {
    "kind": "stent_drain",
    "label": "Stanford B: TEVAR 스텐트그라프트 / A형: 오름대동맥 치환술",
    "note": "하행대동맥 원위부 열공을 덮는 흉부대동맥 혈관내 스텐트(TEVAR)로 가강 혈류를 차단하고 참강을 재확장하는 경로를 나타냅니다.",
    "part": "descending-thoracic-aorta",
    "rel": [
     0.0,
     0.72,
     0.0
    ],
    "axes": [
     [
      0.0,
      1.0,
      0.0
     ]
    ],
    "radius": 0.3,
    "length": 1.35,
    "steps": [
     "대퇴동맥 경유 가이드와이어를 참강(true lumen) 내로 진입 확인",
     "원위부 쇄골하동맥 기시부 보존하며 내막 열공 부위에 스텐트그라프트 전개",
     "가강 혈전 유도 및 내장·척수 관류(하반신 마비 예방) 확인"
    ]
   },
   "blender": null,
   "staging": null,
   "summary": "가슴·등으로 찢어지는 통증 또는 감속 외상(대동맥 협부, aortic isthmus)에서 발생합니다. 내막판(intimal flap)이 참강과 가강을 나누며, 혈관확장제 전에 먼저 정맥 베타차단제(esmolol/labetalol)로 심박수와 수축력을 낮춥니다.",
   "keySigns": [
    "조영 CT에서 내막판과 조영 정도·크기가 다른 참강/가강 확인",
    "Stanford A형(오름대동맥 침범)은 응급 수술, B형(하행대동맥)은 약물 심박수·혈압 조절"
   ],
   "concepts": [
    {
     "id": "cn.cardio.aortic-dissection.impulse-control-first",
     "title": "급성 대동맥박리 — 혈압보다 심박수·수축력을 먼저"
    }
   ],
   "media": [
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc13586086_fig4-0-1000-850-1549.jpg",
     "modality": "CT",
     "title": "급성 대동맥박리 — 혈압보다 심박수·수축력을 먼저",
     "findings": "대동맥박리 조영 CT(가로면) — 내막판이 참강과 가강을 나눈다",
     "look": [
      "하행 흉부대동맥 안을 가로지르는 얇은 선(내막판)",
      "내막판 양쪽으로 조영 정도가 다른 두 내강"
     ],
     "answer": "급성 대동맥박리 — 혈압보다 심박수·수축력을 먼저",
     "caption": "「a: Post-contrast high-resolution coronal plane of chest CT scan revealing aortic dissection extending from the arch (after the left subclavian artery) to the descending thoracic aorta showing the true lumen (star) and false lumen (big arrow) and the presence of adjoining mural thrombi. b: Post-contrast sagittal chest CT scan of the aortic arch and descending thoracic aorta revealing an intimal flap (small arrow) separating the true (star) and false lumens (big arrow) and the presence of adjoining mural thrombi. c: Post-contrast axial chest CT scan of the descending thoracic aorta revealing an intimal flap (small arrow) separating the true (star) and false lumens (big arrow), and the presence of adjoining mural thrombi. d: Post-contrast axial chest CT of the descending thoracic aorta highlighting the communication ‘entry tear’ (arrow) between the true and false lumens and the presence of adjoining mural thrombi (star)」 — Acute aortic dissection masquerading as large bowel obstruction: a case report",
     "conceptId": "cn.cardio.aortic-dissection.impulse-control-first",
     "qid": "",
     "credit": "Acute aortic dissection masquerading as large bowel obstruction: a case report. Egypt Heart J. 2026 Sep 17;78:68. doi: 10.1186/s43044-026-00775-y (CC BY) — Fig. 4",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13586086/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0291.jpg",
     "modality": "CT",
     "title": "순환기 — 오토바이 사고 뒤 가슴·등 통증과 높은 혈압",
     "findings": "The CT angiogram shows a thin linear filling defect within the lumen of the proximal descending thoracic aorta (intimal flap) with surrounding periaortic and left paravertebral soft tissue (mediastinal hematoma), plus left pleural fluid. After high-speed blunt trauma this is a blunt thoracic aortic injury distal to the left subclavian artery. While repair is arranged, the first step is anti-impulse therapy: an intravenous beta-blocker such as esmolol to bring the heart rate below about 100/min and the systolic pressure to roughly 100 to 120 mm Hg, which lowers the shear force on the injured wall.",
     "look": [],
     "answer": "Intravenous esmolol",
     "caption": "Axial contrast-enhanced CT angiography of the chest, arrow and R/L markers as in the original — single-panel figure as published (PMC Open Access Subset, CC BY; no cropping or color adjustment)",
     "conceptId": "",
     "qid": "imaging-2026-0291",
     "credit": "Successful Open Surgical Repair of Traumatic Stanford Type B Thoracic Aortic Dissection Following Motorcycle Trauma: A Case Report. Cureus. 2026 Mar 17;18(3):e105408. doi: 10.7759/cureus.105408 (CC BY) — Figure 2",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13086891/",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.pulm.pulmonary-embolism",
   "title": "안장 폐색전증 · 우심실 부담 (CT 폐동맥조영)",
   "en": "Saddle pulmonary embolism & RV strain on CTPA",
   "category": "vascular",
   "area": "가슴 · 심장 · 허파 · 유방",
   "scene": "thorax-postmed",
   "sceneTitle": "기관지 · 뒤세로칸",
   "parts": [
    "pulmonary-trunk",
    "left-pulmonary-artery",
    "right-pulmonary-artery"
   ],
   "partLabels": [
    "Pulmonary trunk (허파동맥)",
    "Left pulmonary artery (왼허파동맥)",
    "Right pulmonary artery (오른허파동맥)"
   ],
   "riskParts": [],
   "riskLabels": [],
   "marker": {
    "part": "pulmonary-trunk",
    "rel": [
     0.0,
     0.7,
     0.0
    ],
    "kind": "vascular"
   },
   "model3d": {
    "type": "vascular_lesion",
    "part": "pulmonary-trunk",
    "rel": [
     0.0,
     0.7,
     0.0
    ],
    "radius": 0.42,
    "length": 0.75,
    "style": "thrombus"
   },
   "surgical": null,
   "blender": null,
   "staging": null,
   "summary": "폐동맥 줄기 갈림부(saddle)와 양쪽 주폐동맥 내 조영 결손(혈전)이 보이며, 폐혈관 저항 급증으로 우심실 확장(RV/LV 비 > 1.0) 및 심실사이막 편평화가 동반되면 조기 위험도 분류 후 항응고·재관류를 결정합니다.",
   "keySigns": [
    "조영 CT 폐동맥조영(CTPA)에서 폐동맥 내강 안 저음영 충만결손",
    "우심실/좌심실 지름 비 > 1.0(우심실 부담) 여부로 중간-고위험군 감별"
   ],
   "concepts": [
    {
     "id": "cn.pulm.pulmonary-embolism.high-risk-reperfusion",
     "title": "고위험 폐색전증 — 쇼크면 금기 확인 뒤 전신 혈전용해"
    },
    {
     "id": "cn.pulm.pulmonary-embolism.intermediate-high-risk-management",
     "title": "중간-고위험 폐색전증 — 항응고·감시가 먼저, 혈전용해는 붕괴 때"
    }
   ],
   "media": [
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc12950287_figure3.jpg",
     "modality": "CT",
     "title": "고위험 폐색전증 — 쇼크면 금기 확인 뒤 전신 혈전용해",
     "findings": "안장 폐색전 — CT 폐동맥조영 축상면",
     "look": [
      "폐동맥 분지부에 걸친 충만 결손(화살표)",
      "좌우 폐동맥으로 이어지는 큰 혈전"
     ],
     "answer": "고위험 폐색전증 — 쇼크면 금기 확인 뒤 전신 혈전용해",
     "caption": "「CTA axial view of chest demonstrating saddle pulmonary embolism with a large clot burdenBlack arrows point to the thromboembolisms in the pulmonary artery.CTA, computed tomography angiography.」 — Syncope as the Sole Manifestation of a Saddle Pulmonary Embolism in a Hemodynamically Stable Patient",
     "conceptId": "cn.pulm.pulmonary-embolism.high-risk-reperfusion",
     "qid": "",
     "credit": "Syncope as the Sole Manifestation of a Saddle Pulmonary Embolism in a Hemodynamically Stable Patient. Cureus. 2026 Jan 30;18(1):e102660. doi: 10.7759/cureus.102660 (CC BY) — Figure 3",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12950287/",
     "auto": false
    },
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc13809852_figure3.jpg",
     "modality": "CT",
     "title": "중간-고위험 폐색전증 — 항응고·감시가 먼저, 혈전용해는 붕괴 때",
     "findings": "폐색전증 CT 폐동맥조영 — 좌심실보다 크게 늘어난 우심실(RV/LV 지름 비 > 1.0)",
     "look": [
      "노란 측정선 — 우심실 지름 56 mm",
      "눌려 작아진 좌심실 지름 16 mm"
     ],
     "answer": "중간-고위험 폐색전증 — 항응고·감시가 먼저, 혈전용해는 붕괴 때",
     "caption": "「Axial contrast‐enhanced computed tomography pulmonary angiography demonstrating marked right ventricular dilation relative to the left ventricle (RV diameter approximately 56 mm; LV diameter approximately 16 mm), with an increased RV/LV diameter ratio greater than 1.0, consistent with acute right ventricular pressure overload in the setting of pulmonary embolism.」 — Complete Atrioventricular Block: A Rare Presentation of Acute Submassive Pulmonary Embolism",
     "conceptId": "cn.pulm.pulmonary-embolism.intermediate-high-risk-management",
     "qid": "",
     "credit": "Complete Atrioventricular Block: A Rare Presentation of Acute Submassive Pulmonary Embolism. Clin Case Rep. 2026 Nov 25;14(11):e73845. doi: 10.1002/ccr3.73845 (CC BY) — FIGURE 3",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13809852/",
     "auto": false
    },
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc12950287_figure3.jpg",
     "modality": "CT",
     "title": "중간-고위험 폐색전증 — 항응고·감시가 먼저, 혈전용해는 붕괴 때",
     "findings": "CT 폐동맥조영 축상면 — 폐동맥이 좌우로 갈라지는 곳에 걸친 큰 혈전(안장 폐색전)",
     "look": [
      "검은 화살표 — 폐동맥 분지부의 조영되지 않는 충만 결손",
      "밝게 조영된 폐동맥 안의 어두운 혈전 띠"
     ],
     "answer": "중간-고위험 폐색전증 — 항응고·감시가 먼저, 혈전용해는 붕괴 때",
     "caption": "「CTA axial view of chest demonstrating saddle pulmonary embolism with a large clot burdenBlack arrows point to the thromboembolisms in the pulmonary artery.CTA, computed tomography angiography.」 — Syncope as the Sole Manifestation of a Saddle Pulmonary Embolism in a Hemodynamically Stable Patient",
     "conceptId": "cn.pulm.pulmonary-embolism.intermediate-high-risk-management",
     "qid": "",
     "credit": "Syncope as the Sole Manifestation of a Saddle Pulmonary Embolism in a Hemodynamically Stable Patient. Cureus. 2026 Jan 30;18(1):e102660. doi: 10.7759/cureus.102660 (CC BY) — Figure 3",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12950287/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0859.jpg",
     "modality": "CT",
     "title": "호흡기 — 갑자기 쓰러졌다가 깬 중년 남성의 CT 폐동맥조영",
     "findings": "CT 폐동맥조영에서 폐동맥 줄기가 좌우로 갈라지는 곳에 걸친 큰 충만 결손이 있다 — 안장 폐색전이다. 그러나 치료를 정하는 것은 혈전의 모양이 아니라 혈역학이다. 혈압이 정상(124/78)이어서 고위험(대량) 폐색전증이 아니고, 우심실 확장·트로포닌·BNP 상승이 있어 중간-고위험이다. 이 군의 일차 치료는 즉시 항응고(저분자량 헤파린 등)와 집중 감시이며, 혈전용해제는 감시 중 혈압이 떨어질 때 쓴다.",
     "look": [],
     "answer": "저분자량 헤파린 투여와 집중 감시",
     "caption": "흉부 CT 폐동맥조영 축상면 — 출판된 증례 그림 한 컷 그대로, 검은 화살표는 원 그림의 것 (PMC Open Access Subset, CC BY — 크롭·보정 없음) ※ 원 자료에 나이·성별·병력이 공개되어 있지 않아 발문의 나이·성별·임상 상황은 문항 구성을 위해 임의로 정했다 — 영상 소견은 원 자료 그대로",
     "conceptId": "cn.pulm.pulmonary-embolism.intermediate-high-risk-management",
     "qid": "imaging-2026-0859",
     "credit": "Syncope as the Sole Manifestation of a Saddle Pulmonary Embolism in a Hemodynamically Stable Patient. Cureus. 2026 Jan 30;18(1):e102660. doi: 10.7759/cureus.102660 (CC BY) — Figure 3",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12950287/",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.cardio.myocarditis-tamponade-coronary",
   "title": "심근염 LGE · 심장압전 · 가와사키 관상동맥류",
   "en": "Myocarditis LGE, Cardiac tamponade & Kawasaki coronary aneurysm",
   "category": "vascular",
   "area": "가슴 · 심장 · 허파 · 유방",
   "scene": "heart",
   "sceneTitle": "심장 안팎 · 큰혈관",
   "parts": [
    "wall-of-ventricle",
    "trunk-of-anterior-interventricular-branch-of-left-coronary-a"
   ],
   "partLabels": [
    "Wall of ventricle",
    "Trunk of anterior interventricular branch of left coronary artery (앞심실사이가지)"
   ],
   "riskParts": [
    "cavity-of-left-ventricle",
    "cavity-of-right-ventricle"
   ],
   "riskLabels": [
    "Cavity of left ventricle (심실안)",
    "Cavity of right ventricle (심실안)"
   ],
   "marker": {
    "part": "trunk-of-anterior-interventricular-branch-of-left-coronary-a",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "kind": "vascular"
   },
   "model3d": {
    "type": "tissue_remodel",
    "part": "wall-of-ventricle",
    "rel": [
     0.1,
     0.55,
     0.35
    ],
    "radius": 0.34,
    "style": "infarct_zone",
    "secondaryPart": "trunk-of-anterior-interventricular-branch-of-left-coronary-a"
   },
   "surgical": null,
   "blender": null,
   "staging": null,
   "summary": "허혈성 경색은 심내막하(subendocardial)부터 관상동맥 영역을 따르는 반면, 심근염·루푸스 LGE는 심외막하(subepicardial)를 침범합니다. 외상 뒤 심장압전은 우심실 이완기 허탈을 보이며 초음파 유도 심낭천자가 치료입니다.",
   "keySigns": [
    "LGE 층 구분: 관상동맥 영역 심내막하(허혈) vs 비허혈 심외막하(심근염)",
    "가와사키병 좌전하행지(LAD) 관상동맥류 및 심장압전 심낭삼출"
   ],
   "concepts": [
    {
     "id": "cn.cardio.cardiac-mri-lge.pattern-etiology",
     "title": "심장 MRI 지연조영 — 층과 분포가 원인을 가른다"
    },
    {
     "id": "cn.peds.kawasaki.acute-ivig",
     "title": "가와사키병 급성기 — 면역글로불린이 중심, 아스피린은 보조"
    }
   ],
   "media": [
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc13654238_figure6-150-95-1600-1098.jpg",
     "modality": "MRI",
     "title": "심장 MRI 지연조영 — 층과 분포가 원인을 가른다",
     "findings": "좌심실 전외측벽의 심외막하 LGE — 관상동맥 영역을 따르지 않는 비허혈 패턴(루푸스 심근염 의심 증례)",
     "look": [
      "빨간 화살표: 좌심실 측벽 바깥 가장자리(심외막 쪽)의 가는 밝은 띠"
     ],
     "answer": "심장 MRI 지연조영 — 층과 분포가 원인을 가른다",
     "caption": "「Cardiac magnetic resonance late gadolinium enhancement (LGE) imaging. Four-chamber late gadolinium enhancement (LGE) image demonstrates subepicardial enhancement involving the anterolateral left ventricular wall (red arrow), consistent with a non-ischemic pattern of myocardial injury. In the appropriate clinical and immunological context, this finding supports clinically suspected lupus myocarditis.」 — When the Heart Reveals Lupus: Severe Dilated Cardiomyopathy as the Initial Manifestation of Systemic Lupus Erythematosus",
     "conceptId": "cn.cardio.cardiac-mri-lge.pattern-etiology",
     "qid": "",
     "credit": "When the Heart Reveals Lupus: Severe Dilated Cardiomyopathy as the Initial Manifestation of Systemic Lupus Erythematosus. Cureus. 2026 Sep 11;18(9):e116094. doi: 10.7759/cureus.116094 (CC BY) — Figure 6",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13654238/",
     "auto": false
    },
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc13243305_figure1.jpg",
     "modality": "ULTRASOUND",
     "title": "가와사키병 급성기 — 면역글로불린이 중심, 아스피린은 보조",
     "findings": "가와사키병 — 좌전하행지의 거대 관상동맥류(심초음파)",
     "look": [
      "관상동맥이 풍선처럼 늘어난 거대 동맥류",
      "동맥류 안의 에코(혈전 — 저자 설명)"
     ],
     "answer": "가와사키병 급성기 — 면역글로불린이 중심, 아스피린은 보조",
     "caption": "「Giant left anterior descending coronary artery aneurysm with intraluminal thrombus.」 — Delayed diagnosis of incomplete Kawasaki disease in a 3-month-old infant leading to giant coronary aneurysms",
     "conceptId": "cn.peds.kawasaki.acute-ivig",
     "qid": "",
     "credit": "Delayed diagnosis of incomplete Kawasaki disease in a 3-month-old infant leading to giant coronary aneurysms. Oxf Med Case Reports. 2026 Jun 8;2026(6):omag086. doi: 10.1093/omcr/omag086 (CC BY) — Figure 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13243305/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0271.jpg",
     "modality": "CT",
     "title": "응급·중환자·외상 — 흉부 둔상 2주 뒤 생긴 저혈압과 경정맥 확장",
     "findings": "CT 에서 심장 둘레 전체를 넓은 고리 모양의 액체가 감싸고 있다(대량 심낭 삼출). 저혈압·빈맥·목정맥 확장·작은 심음(Beck 3징후)과 들숨 때 수축기 혈압이 10 mmHg 넘게 떨어지는 기이맥이 있어 심장눌림증이다. 흉부 둔상 뒤 몇 주에 걸쳐 심낭 삼출이 천천히 늘어 지연성으로 생길 수 있다. 쇼크를 동반한 심장눌림증은 즉시 심낭천자로 액체를 빼서 압력을 낮춘다.",
     "look": [],
     "answer": "초음파 유도 심낭천자",
     "caption": "흉부 조영증강 CT 축상면 — 출판된 증례 그림 한 컷 그대로, 화살표는 원 그림의 것 (PMC Open Access Subset, CC BY — 크롭·보정 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0271",
     "credit": "Life-Threatening Delayed Pericardial Tamponade Following Blunt Chest Trauma. Cureus. 2025 Apr 1;17(4):e81578. doi: 10.7759/cureus.81578 (CC BY) — Figure 4",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12045655/",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.pulm.thorax-trauma-parenchyma",
   "title": "혈기흉 · 가로막 파열 · ARDS · 폐결절 · 기도이물",
   "en": "Hemopneumothorax, Diaphragmatic rupture, ARDS, Lung nodule & Foreign body",
   "category": "lesion",
   "area": "가슴 · 심장 · 허파 · 유방",
   "scene": "thorax-postmed",
   "sceneTitle": "기관지 · 뒤세로칸",
   "parts": [
    "diaphragm",
    "right-main-bronchus-proper",
    "trachea"
   ],
   "partLabels": [
    "Diaphragm (가로막)",
    "Right main bronchus proper (오른기관지)",
    "Trachea (기관)"
   ],
   "riskParts": [
    "esophagus"
   ],
   "riskLabels": [
    "Esophagus (식도)"
   ],
   "marker": {
    "part": "diaphragm",
    "rel": [
     -0.25,
     0.5,
     0.0
    ],
    "kind": "lesion"
   },
   "model3d": {
    "type": "rupture",
    "part": "diaphragm",
    "rel": [
     -0.25,
     0.5,
     0.0
    ],
    "offset": [
     0.0,
     0.25,
     0.05
    ],
    "radius": 0.22
   },
   "surgical": {
    "kind": "stent_drain",
    "label": "폐쇄성 흉관 삽관술 경로 (안전 삼각 / 5번째 갈비사이공간)",
    "note": "혈기흉 배액 시 중간겨드랑선 앞쪽 5번째 갈비사이공간 위쪽 모서리로 흉관을 후상방(기흉) 또는 후하방(혈흉) 향해 거치합니다.",
    "part": "diaphragm",
    "rel": [
     -0.3,
     0.65,
     0.15
    ],
    "axes": [
     [
      -0.7,
      0.65,
      0.2
     ]
    ],
    "radius": 0.18,
    "length": 1.3,
    "steps": [
     "안전 삼각(넓은등근 앞·큰가슴근 뒤·유두선 위 4~5갈비사이) 국소마취",
     "갈비뼈 위쪽 모서리를 따라 늑간신경·혈관 피하여 흉막강 진입",
     "흉관 삽입 후 수봉배액병 연결(시간당 200 mL 이상 혈액 시 개흉술 고려)"
    ]
   },
   "blender": null,
   "staging": null,
   "summary": "복부 둔상 뒤 왼쪽 가로막이 파열되면 위·대장이 왼쪽 흉강으로 탈출합니다. 흉부 둔상 혈기흉은 즉시 흉관삽관술, 기도 이물 흡인은 강직 기관지내시경 제거가 필요합니다.",
   "keySigns": [
    "가로막 파열: 왼쪽 흉강 내 장관 가스·비위관 코일(collar sign)",
    "혈기흉·대량 흉수: 한쪽 흉곽 전체 불투명화와 종격동 반대측 편위"
   ],
   "concepts": [
    {
     "id": "cn.em.ards.lung-protective-ventilation",
     "title": "급성호흡곤란증후군 — 심장 원인 배제 뒤 첫 처치는 폐보호 환기"
    },
    {
     "id": "cn.pulm.hypersensitivity-pneumonitis.exposure-bal-diagnosis",
     "title": "과민성 폐렴 — 노출력 · 공기 걸림 · 세척액 림프구로 가른다"
    }
   ],
   "media": [
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc12928926_figure1-0-0-400-380.jpg",
     "modality": "RADIOGRAPH",
     "title": "급성호흡곤란증후군 — 심장 원인 배제 뒤 첫 처치는 폐보호 환기",
     "findings": "흡인 뒤 급성호흡곤란증후군 1일째 흉부 X선 — 양쪽 폐의 미만성 공기공간 음영",
     "look": [
      "양쪽 폐야 전체에 퍼진 흐린 공기공간 음영(한쪽에 몰리지 않음)",
      "기관내관·선이 보이는 기계환기 중 사진"
     ],
     "answer": "급성호흡곤란증후군 — 심장 원인 배제 뒤 첫 처치는 폐보호 환기",
     "caption": "「Sequential CXR illustrating the radiologic course in the postpartum patient. Day 1: diffuse bilateral air-space opacities consistent with chemical pneumonitis/early ARDS. Day 7: near-complete resolution and no tube following extubation on day 7. ARDS = acute respiratory distress syndrome.」 — Short-term corticosteroid therapy in aspiration pneumonitis complicated by acute respiratory distress syndrome: A case report",
     "conceptId": "cn.em.ards.lung-protective-ventilation",
     "qid": "",
     "credit": "Short-term corticosteroid therapy in aspiration pneumonitis complicated by acute respiratory distress syndrome: A case report. Medicine (Baltimore). 2026 Feb 20;105(8):e47816. doi: 10.1097/MD.0000000000047816 (CC BY) — Figure 1.",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12928926/",
     "auto": false
    },
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc13225593_figure1-400-0-777-322.jpg",
     "modality": "CT",
     "title": "과민성 폐렴 — 노출력 · 공기 걸림 · 세척액 림프구로 가른다",
     "findings": "비섬유성 과민성 폐렴의 고해상도 CT — 양쪽 폐에 흐린 소엽 중심 결절 · 간유리 음영 · 공기 걸림",
     "look": [
      "검은 화살표: 경계가 흐린 소엽 중심 결절",
      "흰 화살표: 혈관 · 기관지 벽이 비쳐 보이는 간유리 음영",
      "별표: 공기 걸림으로 어두운 소엽"
     ],
     "answer": "과민성 폐렴 — 노출력 · 공기 걸림 · 세척액 림프구로 가른다",
     "caption": "「Patient 1 - High-resolution computed tomography (HRCT) scans, coronal and axial planes. (A, B) baseline scans, (C, D) follow-up scanes. (A, B) Bilateral diffuse ill-defined centrilobular nodules (black arrows), an increase in lung density with visibility of vessels and bronchial walls - ground glass opacities (white arrows) and air trapping indicating nonfibrous HP (asterisks); (C, D) nearly complete regression of ground glass opacities.」 — Acute respiratory failure as a rare presentation of non-fibrotic hypersensitivity pneumonitis: Case series",
     "conceptId": "cn.pulm.hypersensitivity-pneumonitis.exposure-bal-diagnosis",
     "qid": "",
     "credit": "Acute respiratory failure as a rare presentation of non-fibrotic hypersensitivity pneumonitis: Case series. Medicine (Baltimore). 2026 May 29;105(22):e49011. doi: 10.1097/MD.0000000000049011 (CC BY) — Figure 1.",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13225593/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0301.jpg",
     "modality": "DX",
     "title": "호흡기 — 흉부 둔상 다음 날의 숨참",
     "findings": "선 자세 흉부 X선에서 오른쪽 흉곽 가운데 높이에 곧고 수평인 공기-액체 경계면이 있고, 그 위 바깥쪽에는 혈관 음영이 없는 공기와 안쪽으로 밀린 장측 흉막선이 보인다. 흉막강 안에 공기와 액체(외상 뒤이므로 피)가 함께 있다는 뜻이므로 오른쪽 혈기흉이다. 타진의 위쪽 과공명·아래쪽 둔탁도 같은 분포를 가리킨다.",
     "look": [],
     "answer": "오른쪽 혈기흉",
     "caption": "직립 전후 흉부 X선, 흰 화살표와 R 표지는 원 그림의 것 — 출판된 증례 그림 한 컷 그대로 (PMC Open Access Subset, CC BY — 크롭·보정 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0301",
     "credit": "Delayed Hemopneumothorax and Multiple Rib Fractures Following Blunt Chest Trauma. Cureus. 2026 Sep 2;18(9):e115642. doi: 10.7759/cureus.115642 (CC BY) — Figure 2",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13536977/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0280.jpg",
     "modality": "DX",
     "title": "호흡기 — 오토바이 사고 뒤 왼쪽 흉곽 전체의 음영",
     "findings": "The chest x-ray shows nearly uniform opacification of the entire left hemithorax from apex to base, obscuring the left hemidiaphragm and left heart border. After blunt chest trauma, together with decreased breath sounds and dullness to percussion, this is a large hemothorax. The first step is a large-bore chest tube to drain the blood and re-expand the lung; the initial output and the hourly drainage then decide whether thoracotomy is needed.",
     "look": [],
     "answer": "Left tube thoracostomy",
     "caption": "Anteroposterior chest x-ray, arrow as in the original — single-panel figure as published (PMC Open Access Subset, CC BY; no cropping or color adjustment)",
     "conceptId": "",
     "qid": "imaging-2026-0280",
     "credit": "The Paradox of Relief: Recognizing and Managing Re-expansion Pulmonary Edema Following Traumatic Hemothorax. Cureus. 2025 Oct 21;17(10):e95061. doi: 10.7759/cureus.95061 (CC BY) — Figure 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12633636/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0273.jpg",
     "modality": "DX",
     "title": "응급·중환자·외상 — 복부 둔상 뒤 왼쪽 흉곽의 장음",
     "findings": "X선에서 왼쪽 흉곽 아래·중간에 폐 혈관 음영이 없는 장관 가스 음영이 올라와 있고 왼쪽 가로막 윤곽이 보이지 않으며 종격이 오른쪽으로 밀려 있다. 왼쪽 윗배 둔상 뒤 왼쪽 가슴에서 장음이 들리고 배가 꺼져 보이는 것은 외상성 가로막 탈장이다. 흉관이나 바늘을 넣으면 탈출한 위·대장을 뚫을 수 있으므로 피하고, 비위관으로 위를 감압해 종격 압박을 줄인 뒤 수술(대개 개복)로 장기를 되돌리고 가로막을 봉합한다.",
     "look": [],
     "answer": "비위관을 넣어 감압한 뒤 응급 수술로 가로막을 교정한다",
     "caption": "반좌위 전후면 흉부 X선, 글자·좌우 표지는 원 그림의 것 — 출판된 증례 그림 한 컷 그대로 (PMC Open Access Subset, CC BY — 크롭·보정 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0273",
     "credit": "Point-of-Care Ultrasound for Traumatic Diaphragmatic Hernia in a Low- and Middle-Income Country: A Case Report. Cureus. 2025 Jul 9;17(7):e87630. doi: 10.7759/cureus.87630 (CC BY) — Figure 3",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12335322/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0705.png",
     "modality": "CT",
     "title": "호흡기 — 쉰 목소리를 호소하는 남성의 종격동 낭성 종괴",
     "findings": "CT 의 흉곽 입구 높이에서 기관 왼쪽에 경계가 매끈한 저음영 낭성 종괴가 있고 기관을 오른쪽으로 밀고 있다. 이 종괴는 기관과 식도 사이 고랑을 따라 올라가는 왼쪽 되돌이후두신경의 주행로를 차지한다. 되돌이후두신경은 윤상갑상근을 뺀 모든 후두 내근을 지배하므로 압박되면 같은 쪽 성대가 마비되어 쉰 목소리와 흡인(사레)이 생긴다.",
     "look": [],
     "answer": "왼쪽 되돌이후두신경의 압박",
     "caption": "흉부 조영 증강 CT 축상면, 단일 패널 그대로 — 빨간 화살표는 저자의 원래 표시 (PMC Open Access Subset, CC BY — 보정 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0705",
     "credit": "Improvement in Recurrent Laryngeal Nerve Paralysis and Tracheal Deviation after Surgical Resection of a Mediastinal Parathyroid Cyst: A Case Report. Surg Case Rep. 2025 Jan 31;11(1):24-0083. doi: 10.70352/scrj.cr.24-0083 (CC BY) — Fig. 2",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11850213/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0144.png",
     "modality": "CT",
     "title": "호흡기 — 폐암 선별 CT 에서 발견된 결절",
     "findings": "The lesion is a solid nodule — it has soft-tissue attenuation that completely obscures the lung vessels, with a slightly lobulated, irregular margin and no calcification. In a screening CT, a solid nodule of 15 mm or larger is Lung-RADS category 4B, for which the malignancy risk exceeds 15 %; it is evaluated with diagnostic chest CT, PET-CT, and/or tissue sampling rather than by short-interval surveillance. In a 61-year-old former heavy smoker, FDG PET-CT characterizes the nodule and stages the mediastinum before biopsy or resection.",
     "look": [],
     "answer": "Fluorodeoxyglucose PET-CT scan",
     "caption": "Axial chest CT, lung window, standard display orientation (patient's right on the viewer's left) (The Cancer Imaging Archive, CC BY 3.0; converted from DICOM without cropping)",
     "conceptId": "",
     "qid": "imaging-2026-0144",
     "credit": "LIDC-IDRI, The Cancer Imaging Archive (CC BY 3.0) · series …02774757 · LIDC XML 판독 윤곽",
     "license": "Creative Commons Attribution 3.0 Unported",
     "url": "https://nbia.cancerimagingarchive.net/viewer/?series=1.3.6.1.4.1.14519.5.2.1.6279.6001.204566802718283633558802774757",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0885.jpg",
     "modality": "DX",
     "title": "호흡기 — 검진 흉부 X선에서 발견된 폐결절",
     "findings": "흉부 X선에서 오른쪽 아래 폐야에 약 2.5 cm 의 둥근 결절이 있고 석회화는 보이지 않는다. 이전 영상과 비교할 수 없는 새로 발견된 폐결절의 첫 평가는 흉부 CT다 — X선은 겹친 구조 때문에 크기·경계(침상·분엽)·석회화 양상·고형/간유리 성분·다른 결절과 림프절을 제대로 보여 주지 못한다. 흡연력이 많은 63세라 악성 가능성이 높아 CT 소견에 따라 PET-CT·조직검사로 이어간다.",
     "look": [],
     "answer": "흉부 CT",
     "caption": "정면(후전면) 흉부 X선, 위치 표지는 원본의 것 — 흑백 변환·축소만 (TCIA, CC BY 3.0 — 크롭·보정·표시 없음) ※ 원 자료에 나이·성별·병력이 공개되어 있지 않아 발문의 나이·성별·임상 상황은 문항 구성을 위해 임의로 정했다 — 영상 소견은 원 자료 그대로",
     "conceptId": "",
     "qid": "imaging-2026-0885",
     "credit": "LIDC-IDRI (Armato SG III, et al.), The Cancer Imaging Archive, doi:10.7937/K9/TCIA.2015.LO9QL9SX, CC BY 3.0 — 흑백 JPEG 재저장 · 결절 표시 없음",
     "license": "Creative Commons Attribution 3.0 Unported",
     "url": "https://nbia.cancerimagingarchive.net/viewer/?series=1.3.6.1.4.1.14519.5.2.1.6279.6001.298718327861275033002179186448",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0674.png",
     "modality": "CT",
     "title": "소아 — 넘어진 뒤 호흡곤란이 심해진 걸음마기 아이의 흉부 CT",
     "findings": "The CT shows air in the trachea and right bronchial tree, but the left main bronchus stops abruptly just below the carina, and the entire left lung is airless and opaque. The mediastinum is pulled toward the opaque left side and the right lung is hyperexpanded — volume loss (complete atelectasis), not a space-occupying effusion or hemothorax. Abrupt bronchial cutoff with lobar or whole-lung collapse in a toddler indicates an endobronchial foreign body until proved otherwise, even without a witnessed choking episode. The diagnostic and therapeutic procedure of choice is rigid bronchoscopy under general anesthesia.",
     "look": [],
     "answer": "Rigid bronchoscopy",
     "caption": "Coronal reconstruction of a chest CT scan; one panel of a published case figure, side markers and scale text cropped at the edges, no other adjustment (PMC Open Access Subset, CC BY)",
     "conceptId": "",
     "qid": "imaging-2026-0674",
     "credit": "Foreign Body Aspiration in Children—Diagnostic Clues through a Clinical Case. Pediatr Rep. 2022 Feb 10;14(1):81–5. doi: 10.3390/pediatric14010012 (CC BY) — Figure 2",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8883880/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0013.png",
     "modality": "CT",
     "title": "흉부 CT 정상 해부 — 세로칸·가로막",
     "findings": "The density has a smooth, convex, sharply defined margin, is perfectly homogeneous, and the aerated lung wraps around it posteriorly and laterally without any air bronchograms, volume loss, or septal thickening. At the level of the lung bases the right hemidiaphragm rises higher than the left because of the liver; an axial slice cuts the top of the dome and displays the liver as a round soft-tissue 'mass' surrounded by lung. The normal left lung base and the heart at the same level confirm the level.",
     "look": [],
     "answer": "Dome of the right hemidiaphragm with the liver beneath it",
     "caption": "Axial chest CT, lung window, standard display orientation (patient's right on the viewer's left) (The Cancer Imaging Archive, CC BY 3.0; converted from DICOM with windowing only)",
     "conceptId": "cn.pulm.chest-ct-anatomy.diaphragm-level-structures",
     "qid": "imaging-2026-0013",
     "credit": "LIDC-IDRI, The Cancer Imaging Archive (CC BY 3.0) · series …43069436",
     "license": "Creative Commons Attribution 3.0 Unported",
     "url": "https://nbia.cancerimagingarchive.net/viewer/?series=1.3.6.1.4.1.14519.5.2.1.6279.6001.140642535005388188316143069436",
     "auto": true
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0012.png",
     "modality": "CT",
     "title": "흉부 CT 정상 해부 — 세로칸·가로막",
     "findings": "심실 높이에서 척추체의 왼쪽 앞에 붙어 있는 지름 2~3 cm 의 둥근 관 구조는 하행 흉부대동맥이다(뒤세로칸). 대동맥은 가로막의 두 다리(crura)와 정중활꼴인대 뒤로 지나는 대동맥구멍을 통해 배로 내려가며 그 높이는 제12등뼈다. 식도구멍은 T10, 대정맥구멍은 T8 이다.",
     "look": [],
     "answer": "제12등뼈(T12)",
     "caption": "흉부 CT 축상면, 폐창(lung window) — 표준 표시 방향(환자의 오른쪽이 그림의 왼쪽) (The Cancer Imaging Archive, CC BY 3.0 — DICOM 원본을 창 설정 외 가공 없이 변환)",
     "conceptId": "cn.pulm.chest-ct-anatomy.diaphragm-level-structures",
     "qid": "imaging-2026-0012",
     "credit": "LIDC-IDRI, The Cancer Imaging Archive (CC BY 3.0) · series …43069436",
     "license": "Creative Commons Attribution 3.0 Unported",
     "url": "https://nbia.cancerimagingarchive.net/viewer/?series=1.3.6.1.4.1.14519.5.2.1.6279.6001.140642535005388188316143069436",
     "auto": true
    }
   ]
  },
  {
   "id": "lesion.pulm.lung-cancer-staging",
   "title": "폐암 5엽 발생 · TNM 병기(N1–N3 · 종격동/SVC 침범) 3D 시뮬레이션",
   "en": "Lung Carcinoma — 5 Lobes & AJCC TNM Staging (N1–N3, SVC & Mediastinal Invasion)",
   "category": "lesion",
   "area": "가슴 · 심장 · 허파 · 유방",
   "scene": "zanat-thorax",
   "sceneTitle": "기관 · 기관지 · 미주신경",
   "parts": [
    "superior-lobe-of-right-lung",
    "inferior-lobe-of-right-lung",
    "superior-lobe-of-left-lung"
   ],
   "partLabels": [
    "Superior lobe of right lung (오른허파)",
    "Inferior lobe of right lung (오른허파)",
    "Superior lobe of left lung (왼허파)"
   ],
   "riskParts": [
    "trachea",
    "oesophagus",
    "superior-vena-cava",
    "thoracic-aorta"
   ],
   "riskLabels": [
    "Trachea (기관)",
    "Oesophagus (식도)",
    "Superior vena cava (위대정맥)",
    "Thoracic aorta (내림대동맥)"
   ],
   "marker": {
    "part": "superior-lobe-of-right-lung",
    "rel": [
     0.0,
     0.52,
     0.0
    ],
    "kind": "lesion"
   },
   "model3d": {
    "type": "tissue_remodel",
    "part": "superior-lobe-of-right-lung",
    "rel": [
     0.0,
     0.52,
     0.0
    ],
    "radius": 0.25,
    "style": "infiltrative_cancer",
    "edema": true,
    "translucentHost": true
   },
   "surgical": {
    "kind": "resection_wedge",
    "label": "해부학적 폐엽절제술(Lobectomy) & 종격동 림프절 곽청술",
    "note": "원발 폐엽의 폐동맥·폐정맥·기관지 분지를 결찰하고 N1/N2 림프절을 일괄 절제합니다.",
    "part": "superior-lobe-of-right-lung",
    "rel": [
     0.0,
     0.52,
     0.0
    ],
    "radius": 0.44,
    "steps": [
     "흉강경/개흉으로 원발 폐엽의 폐문부 혈관(폐동맥지·상/하폐정맥) 분리 결찰",
     "엽기관지 스테이플링 절단 및 폐 실질 절제(Stage I–II 근치 목적)",
     "폐문부(N1)·기관분기하/기관방 종격동(N2) 림프절 청소 및 동결절편 확인"
    ]
   },
   "blender": null,
   "staging": {
    "sites": [
     {
      "id": "rul",
      "label": "우상엽 (RUL)",
      "en": "Right upper lobe",
      "part": "superior-lobe-of-right-lung",
      "partLabel": "Superior lobe of right lung (오른허파)",
      "rel": [
       0.0,
       0.55,
       0.0
      ],
      "surgical_note": "우상엽 폐엽절제술 + 상기관방(4R)·기관분기하(7) 림프절 곽청 대상"
     },
     {
      "id": "rml",
      "label": "우중엽 (RML)",
      "en": "Right middle lobe",
      "part": "middle-lobe-of-right-lung",
      "partLabel": "Middle lobe of right lung (오른허파)",
      "rel": [
       0.0,
       0.5,
       0.0
      ],
      "surgical_note": "우중엽 폐엽절제술 (틈새 미발달 시 RUL/RLL 이엽절제 주의)"
     },
     {
      "id": "rll",
      "label": "우하엽 (RLL)",
      "en": "Right lower lobe",
      "part": "inferior-lobe-of-right-lung",
      "partLabel": "Inferior lobe of right lung (오른허파)",
      "rel": [
       0.0,
       0.48,
       0.0
      ],
      "surgical_note": "우하엽 폐엽절제술 + 하폐정맥 결찰 및 7·8·9번 림프절 청소"
     },
     {
      "id": "lul",
      "label": "좌상엽 (LUL)",
      "en": "Left upper lobe",
      "part": "superior-lobe-of-left-lung",
      "partLabel": "Superior lobe of left lung (왼허파)",
      "rel": [
       0.0,
       0.52,
       0.0
      ],
      "surgical_note": "좌상엽 폐엽절제술 + 대동맥창(AP window, #5)·대동맥방(#6) 림프절 청소"
     },
     {
      "id": "lll",
      "label": "좌하엽 (LLL)",
      "en": "Left lower lobe",
      "part": "inferior-lobe-of-left-lung",
      "partLabel": "Inferior lobe of left lung (왼허파)",
      "rel": [
       0.0,
       0.48,
       0.0
      ],
      "surgical_note": "좌하엽 폐엽절제술 및 기관분기하(#7) · 식도주위(#8) 림프절 곽청"
     }
    ],
    "stages": [
     {
      "id": "s1",
      "label": "Stage I (N0M0)",
      "tnm": "T1–2a N0 M0",
      "summary": "폐실질 내 ≤ 3–4 cm 국한 결절이며 폐문부·종격동 림프절 전이가 없는 조기 병기입니다.",
      "radius_scale": 0.75,
      "invade_parts": [],
      "invadeLabels": [],
      "thrombus_parts": [],
      "thrombusLabels": [],
      "node_parts": [],
      "nodeLabels": [],
      "met_parts": [],
      "metLabels": [],
      "surgical_note": "표준 폐엽절제술(VATS/RATS lobectomy) 또는 내과적 수술 불가 시 SBRT 시행."
     },
     {
      "id": "s2",
      "label": "Stage II (N1 폐문)",
      "tnm": "T2b–3 N1 M0",
      "summary": "동측 폐내·폐문부 림프절(N1, intrapulmonary/hilar nodes)로 전이가 시작된 단계입니다.",
      "radius_scale": 1.05,
      "invade_parts": [],
      "invadeLabels": [],
      "thrombus_parts": [],
      "thrombusLabels": [],
      "node_parts": [
       "intrapulmonary-nodes"
      ],
      "nodeLabels": [
       "Intrapulmonary nodes (허파속림프절)"
      ],
      "met_parts": [],
      "metLabels": [],
      "surgical_note": "폐엽절제술 + N1/N2 림프절 곽청술 후 백금기반 보조항암화학요법 병행."
     },
     {
      "id": "s3",
      "label": "Stage III (N2·SVC 침범)",
      "tnm": "T4 N2 M0",
      "summary": "동측 종격동 림프절(N2: 기관분기하·기관방·대동맥하) 전이와 기관·식도·위대정맥(SVC 증후군) 침범이 동반됩니다.",
      "radius_scale": 1.35,
      "invade_parts": [
       "trachea",
       "oesophagus"
      ],
      "invadeLabels": [
       "Trachea (기관)",
       "Oesophagus (식도)"
      ],
      "thrombus_parts": [
       "superior-vena-cava"
      ],
      "thrombusLabels": [
       "Superior vena cava (위대정맥)"
      ],
      "node_parts": [
       "inferior-tracheobronchial-nodes",
       "superior-tracheobronchial-nodes",
       "paratracheal-thoracic-nodes",
       "subaortic-nodes"
      ],
      "nodeLabels": [
       "Inferior tracheobronchial nodes (아래기관기관지림프절)",
       "Superior tracheobronchial nodes (위기관기관지림프절)",
       "Paratracheal thoracic nodes (기관곁림프절 (가슴))",
       "Subaortic nodes (대동맥밑림프절)"
      ],
      "met_parts": [],
      "metLabels": [],
      "surgical_note": "동시 항암방사선요법(CCRT) + 면역공고(Durvalumab); SVC 폐색 시 스텐트 고려."
     },
     {
      "id": "s4",
      "label": "Stage IV (N3 쇄골위·M1)",
      "tnm": "Any T N3 M1a/b",
      "summary": "쇄골위(N3, supraclavicular) 림프절 및 반대측 폐엽(M1)으로 원격 전이가 진행한 병기입니다.",
      "radius_scale": 1.55,
      "invade_parts": [
       "trachea"
      ],
      "invadeLabels": [
       "Trachea (기관)"
      ],
      "thrombus_parts": [],
      "thrombusLabels": [],
      "node_parts": [
       "paratracheal-thoracic-nodes",
       "left-supraclavicular-nodes",
       "right-supraclavicular-nodes"
      ],
      "nodeLabels": [
       "Paratracheal thoracic nodes (기관곁림프절 (가슴))",
       "Left supraclavicular nodes (왼빗장위림프절)",
       "Right supraclavicular nodes (오른빗장위림프절)"
      ],
      "met_parts": [
       "inferior-lobe-of-left-lung"
      ],
      "metLabels": [
       "Inferior lobe of left lung (왼허파)"
      ],
      "surgical_note": "근치 절제 적응 아님 — EGFR/ALK/ROS1 표적·면역항암 전신 치료(조직/액체 생검) 중심."
     }
    ]
   },
   "summary": "폐암은 원발 엽 위치(우상·중·하/좌상·하엽)와 림프절 단계(N1 폐문 → N2 종격동 → N3 쇄골위) 및 종격동 주요 구조(기관·식도·위대정맥) 침범 여부에 따라 수술 가능성과 치료 방침이 결정됩니다.",
   "keySigns": [
    "침상 경계(spiculation)·조영증강 폐결절 → PET-CT/EBUS-TBNA로 N1–N3 병기 결정",
    "우상엽 종양 진행 시 위대정맥(SVC) 압박·혈전으로 안면 부종·측부정맥 확장(SVC 증후군)"
   ],
   "concepts": [
    {
     "id": "cn.pulm.hypersensitivity-pneumonitis.exposure-bal-diagnosis",
     "title": "과민성 폐렴 — 노출력 · 공기 걸림 · 세척액 림프구로 가른다"
    }
   ],
   "media": [
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc13225593_figure1-400-0-777-322.jpg",
     "modality": "CT",
     "title": "과민성 폐렴 — 노출력 · 공기 걸림 · 세척액 림프구로 가른다",
     "findings": "비섬유성 과민성 폐렴의 고해상도 CT — 양쪽 폐에 흐린 소엽 중심 결절 · 간유리 음영 · 공기 걸림",
     "look": [
      "검은 화살표: 경계가 흐린 소엽 중심 결절",
      "흰 화살표: 혈관 · 기관지 벽이 비쳐 보이는 간유리 음영",
      "별표: 공기 걸림으로 어두운 소엽"
     ],
     "answer": "과민성 폐렴 — 노출력 · 공기 걸림 · 세척액 림프구로 가른다",
     "caption": "「Patient 1 - High-resolution computed tomography (HRCT) scans, coronal and axial planes. (A, B) baseline scans, (C, D) follow-up scanes. (A, B) Bilateral diffuse ill-defined centrilobular nodules (black arrows), an increase in lung density with visibility of vessels and bronchial walls - ground glass opacities (white arrows) and air trapping indicating nonfibrous HP (asterisks); (C, D) nearly complete regression of ground glass opacities.」 — Acute respiratory failure as a rare presentation of non-fibrotic hypersensitivity pneumonitis: Case series",
     "conceptId": "cn.pulm.hypersensitivity-pneumonitis.exposure-bal-diagnosis",
     "qid": "",
     "credit": "Acute respiratory failure as a rare presentation of non-fibrotic hypersensitivity pneumonitis: Case series. Medicine (Baltimore). 2026 May 29;105(22):e49011. doi: 10.1097/MD.0000000000049011 (CC BY) — Figure 1.",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13225593/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0674.png",
     "modality": "CT",
     "title": "소아 — 넘어진 뒤 호흡곤란이 심해진 걸음마기 아이의 흉부 CT",
     "findings": "The CT shows air in the trachea and right bronchial tree, but the left main bronchus stops abruptly just below the carina, and the entire left lung is airless and opaque. The mediastinum is pulled toward the opaque left side and the right lung is hyperexpanded — volume loss (complete atelectasis), not a space-occupying effusion or hemothorax. Abrupt bronchial cutoff with lobar or whole-lung collapse in a toddler indicates an endobronchial foreign body until proved otherwise, even without a witnessed choking episode. The diagnostic and therapeutic procedure of choice is rigid bronchoscopy under general anesthesia.",
     "look": [],
     "answer": "Rigid bronchoscopy",
     "caption": "Coronal reconstruction of a chest CT scan; one panel of a published case figure, side markers and scale text cropped at the edges, no other adjustment (PMC Open Access Subset, CC BY)",
     "conceptId": "",
     "qid": "imaging-2026-0674",
     "credit": "Foreign Body Aspiration in Children—Diagnostic Clues through a Clinical Case. Pediatr Rep. 2022 Feb 10;14(1):81–5. doi: 10.3390/pediatric14010012 (CC BY) — Figure 2",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8883880/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0885.jpg",
     "modality": "DX",
     "title": "호흡기 — 검진 흉부 X선에서 발견된 폐결절",
     "findings": "흉부 X선에서 오른쪽 아래 폐야에 약 2.5 cm 의 둥근 결절이 있고 석회화는 보이지 않는다. 이전 영상과 비교할 수 없는 새로 발견된 폐결절의 첫 평가는 흉부 CT다 — X선은 겹친 구조 때문에 크기·경계(침상·분엽)·석회화 양상·고형/간유리 성분·다른 결절과 림프절을 제대로 보여 주지 못한다. 흡연력이 많은 63세라 악성 가능성이 높아 CT 소견에 따라 PET-CT·조직검사로 이어간다.",
     "look": [],
     "answer": "흉부 CT",
     "caption": "정면(후전면) 흉부 X선, 위치 표지는 원본의 것 — 흑백 변환·축소만 (TCIA, CC BY 3.0 — 크롭·보정·표시 없음) ※ 원 자료에 나이·성별·병력이 공개되어 있지 않아 발문의 나이·성별·임상 상황은 문항 구성을 위해 임의로 정했다 — 영상 소견은 원 자료 그대로",
     "conceptId": "",
     "qid": "imaging-2026-0885",
     "credit": "LIDC-IDRI (Armato SG III, et al.), The Cancer Imaging Archive, doi:10.7937/K9/TCIA.2015.LO9QL9SX, CC BY 3.0 — 흑백 JPEG 재저장 · 결절 표시 없음",
     "license": "Creative Commons Attribution 3.0 Unported",
     "url": "https://nbia.cancerimagingarchive.net/viewer/?series=1.3.6.1.4.1.14519.5.2.1.6279.6001.298718327861275033002179186448",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0301.jpg",
     "modality": "DX",
     "title": "호흡기 — 흉부 둔상 다음 날의 숨참",
     "findings": "선 자세 흉부 X선에서 오른쪽 흉곽 가운데 높이에 곧고 수평인 공기-액체 경계면이 있고, 그 위 바깥쪽에는 혈관 음영이 없는 공기와 안쪽으로 밀린 장측 흉막선이 보인다. 흉막강 안에 공기와 액체(외상 뒤이므로 피)가 함께 있다는 뜻이므로 오른쪽 혈기흉이다. 타진의 위쪽 과공명·아래쪽 둔탁도 같은 분포를 가리킨다.",
     "look": [],
     "answer": "오른쪽 혈기흉",
     "caption": "직립 전후 흉부 X선, 흰 화살표와 R 표지는 원 그림의 것 — 출판된 증례 그림 한 컷 그대로 (PMC Open Access Subset, CC BY — 크롭·보정 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0301",
     "credit": "Delayed Hemopneumothorax and Multiple Rib Fractures Following Blunt Chest Trauma. Cureus. 2026 Sep 2;18(9):e115642. doi: 10.7759/cureus.115642 (CC BY) — Figure 2",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13536977/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0193.jpg",
     "modality": "GROSS",
     "title": "병리·조직 — 폐경 후 큰 난소 낭종의 악성 변화",
     "findings": "The opened cyst (star) contains a mass of matted hair with bone fragments (arrow) — a mature cystic teratoma (dermoid cyst). Malignant transformation occurs in about 1–2 % of these tumors, mainly in postmenopausal women with large (>10 cm), rapidly growing cysts with a solid mural component. About 80 % of these malignancies are squamous cell carcinomas, arising from the squamous epithelium that lines the cyst.",
     "look": [],
     "answer": "Squamous cell carcinoma",
     "caption": "Photograph of the opened surgical specimen — single-panel figure as published, star and arrow as in the original (PMC Open Access Subset, CC BY; no cropping or color change)",
     "conceptId": "cn.path.ovarian-mature-cystic-teratoma.malignant-transformation-type",
     "qid": "imaging-2026-0193",
     "credit": "Unexpected Malignancy: Squamous Cell Carcinoma Arising in an Ovarian Mature Cystic Teratoma Diagnosed Postoperatively. Cureus. 2025 Dec 8;17(12):e98775. doi: 10.7759/cureus.98775 (CC BY) — Figure 2",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12780604/",
     "auto": true
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0144.png",
     "modality": "CT",
     "title": "호흡기 — 폐암 선별 CT 에서 발견된 결절",
     "findings": "The lesion is a solid nodule — it has soft-tissue attenuation that completely obscures the lung vessels, with a slightly lobulated, irregular margin and no calcification. In a screening CT, a solid nodule of 15 mm or larger is Lung-RADS category 4B, for which the malignancy risk exceeds 15 %; it is evaluated with diagnostic chest CT, PET-CT, and/or tissue sampling rather than by short-interval surveillance. In a 61-year-old former heavy smoker, FDG PET-CT characterizes the nodule and stages the mediastinum before biopsy or resection.",
     "look": [],
     "answer": "Fluorodeoxyglucose PET-CT scan",
     "caption": "Axial chest CT, lung window, standard display orientation (patient's right on the viewer's left) (The Cancer Imaging Archive, CC BY 3.0; converted from DICOM without cropping)",
     "conceptId": "",
     "qid": "imaging-2026-0144",
     "credit": "LIDC-IDRI, The Cancer Imaging Archive (CC BY 3.0) · series …02774757 · LIDC XML 판독 윤곽",
     "license": "Creative Commons Attribution 3.0 Unported",
     "url": "https://nbia.cancerimagingarchive.net/viewer/?series=1.3.6.1.4.1.14519.5.2.1.6279.6001.204566802718283633558802774757",
     "auto": true
    }
   ]
  },
  {
   "id": "lesion.gs.breast-lesions",
   "title": "유방암 · 섬유샘종 · 관내유두종 · 미세석회 (US · MG · MRI)",
   "en": "Breast carcinoma, Fibroadenoma, Intraductal papilloma & Microcalcifications",
   "category": "lesion",
   "area": "가슴 · 심장 · 허파 · 유방",
   "scene": "hra-breast",
   "sceneTitle": "유방 · 젖샘관 (왼유방)",
   "parts": [
    "body-of-left-breast-mammary-lobes",
    "lactiferous-ducts-left-breast"
   ],
   "partLabels": [
    "Body of left breast (mammary lobes) (젖몸통)",
    "Lactiferous ducts (left breast) (젖샘관)"
   ],
   "riskParts": [
    "nipple-left-breast"
   ],
   "riskLabels": [
    "Nipple (left breast) (젖꼭지)"
   ],
   "marker": {
    "part": "body-of-left-breast-mammary-lobes",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "kind": "lesion"
   },
   "model3d": {
    "type": "tissue_remodel",
    "part": "body-of-left-breast-mammary-lobes",
    "rel": [
     0.18,
     0.58,
     0.15
    ],
    "radius": 0.24,
    "style": "infiltrative_cancer",
    "edema": true,
    "translucentHost": true
   },
   "surgical": {
    "kind": "resection_wedge",
    "label": "유방보존술 절제 안전 경계 + 감시림프절 생검",
    "note": "침상 종괴 중심에서 사방 안전 절제연(음성 경계)을 확보해 광범위 국소 절제(lumpectomy) 후 방사선 치료를 병행합니다.",
    "part": "body-of-left-breast-mammary-lobes",
    "rel": [
     0.18,
     0.58,
     0.15
    ],
    "radius": 0.36,
    "steps": [
     "종괴 촉진/초음파 표적화 및 액와 감시림프절 동정",
     "정상 유방 실질 포함 사방 음성 절제연 확보하여 광범위 국소 절제",
     "절제강 티타늄 클립 표식 후 술후 전유방 방사선 치료 계획"
    ]
   },
   "blender": null,
   "staging": {
    "sites": [
     {
      "id": "uoq",
      "label": "상외측 사분면 (UOQ)",
      "en": "Upper-outer quadrant",
      "part": "body-of-left-breast-mammary-lobes",
      "partLabel": "Body of left breast (mammary lobes) (젖몸통)",
      "rel": [
       0.22,
       0.62,
       0.16
      ],
      "surgical_note": "가장 흔한 유방암 호발 부위 — 액와 꼬리·감시림프절 연계 절제 주의"
     },
     {
      "id": "uiq",
      "label": "상내측 사분면 (UIQ)",
      "en": "Upper-inner quadrant",
      "part": "body-of-left-breast-mammary-lobes",
      "partLabel": "Body of left breast (mammary lobes) (젖몸통)",
      "rel": [
       -0.22,
       0.62,
       0.16
      ],
      "surgical_note": "내측 유방보존술 시 내유방 림프절(parasternal) 배액 경로 염두"
     },
     {
      "id": "loq",
      "label": "하외측 사분면 (LOQ)",
      "en": "Lower-outer quadrant",
      "part": "body-of-left-breast-mammary-lobes",
      "partLabel": "Body of left breast (mammary lobes) (젖몸통)",
      "rel": [
       0.22,
       0.34,
       0.16
      ],
      "surgical_note": "유방 하방 주름 변형 최소화를 위한 방사상/종양성형 절개 계획"
     },
     {
      "id": "central-duct",
      "label": "유륜뒤 주유관 (Retroareolar)",
      "en": "Central / Retroareolar duct",
      "part": "lactiferous-ducts-left-breast",
      "partLabel": "Lactiferous ducts (left breast) (젖샘관)",
      "rel": [
       0.0,
       0.52,
       0.25
      ],
      "surgical_note": "유두-유륜 복합체 침범 시 중심 유방절제 또는 유방전절제 필요"
     }
    ],
    "stages": [
     {
      "id": "s1",
      "label": "Stage I (T1 ≤2cm)",
      "tnm": "T1 N0",
      "summary": "≤ 2 cm 의 소형 종괴로 유선 실질 내에 국한되어 유방보존술이 가능한 단계입니다.",
      "radius_scale": 0.72,
      "invade_parts": [],
      "invadeLabels": [],
      "thrombus_parts": [],
      "thrombusLabels": [],
      "node_parts": [],
      "nodeLabels": [],
      "met_parts": [],
      "metLabels": [],
      "surgical_note": "유방보존술(BCT) + 감시림프절 생검(SLNB) + 전유방 방사선 치료."
     },
     {
      "id": "s2",
      "label": "Stage II (T2 2–5cm)",
      "tnm": "T2 N0–1",
      "summary": "2–5 cm 로 커지며 주변 Cooper 걸이인대 견인이 시작되는 단계입니다.",
      "radius_scale": 1.05,
      "invade_parts": [
       "suspensory-ligaments-of-left-breast"
      ],
      "invadeLabels": [
       "Suspensory ligaments of left breast (젖샘걸이인대)"
      ],
      "thrombus_parts": [],
      "thrombusLabels": [],
      "node_parts": [],
      "nodeLabels": [],
      "met_parts": [],
      "metLabels": [],
      "surgical_note": "종양 크기에 따라 선행항암화학요법 후 보존술 또는 유방절제술 고려."
     },
     {
      "id": "s3",
      "label": "Stage III (T4 인대·유두 침범)",
      "tnm": "T4 N2",
      "summary": "Cooper 인대 수축(skin dimpling), 유두 함몰·유륜 부종(peau d'orange)을 유발한 국소 진행기입니다.",
      "radius_scale": 1.38,
      "invade_parts": [
       "nipple-left-breast",
       "areola-left-breast",
       "suspensory-ligaments-of-left-breast"
      ],
      "invadeLabels": [
       "Nipple (left breast) (젖꼭지)",
       "Areola (left breast) (젖꽃판)",
       "Suspensory ligaments of left breast (젖샘걸이인대)"
      ],
      "thrombus_parts": [],
      "thrombusLabels": [],
      "node_parts": [],
      "nodeLabels": [],
      "met_parts": [],
      "metLabels": [],
      "surgical_note": "선행항암(NAT) 반응 평가 후 변형근치유방절제술(MRM) + 방사선 치료."
     },
     {
      "id": "s4",
      "label": "Stage IV (광범위 다발 유방 침윤)",
      "tnm": "T4 Diffuse / M1",
      "summary": "지방조직·유두·인대까지 다발성 위성 결절로 파급된 진행 단계입니다(액와 N1–N3는 우측 유방·액와 3D 병기 모델 연계).",
      "radius_scale": 1.6,
      "invade_parts": [
       "nipple-left-breast",
       "suspensory-ligaments-of-left-breast"
      ],
      "invadeLabels": [
       "Nipple (left breast) (젖꼭지)",
       "Suspensory ligaments of left breast (젖샘걸이인대)"
      ],
      "thrombus_parts": [],
      "thrombusLabels": [],
      "node_parts": [],
      "nodeLabels": [],
      "met_parts": [
       "fat-of-left-breast"
      ],
      "metLabels": [
       "Fat of left breast (유방 지방)"
      ],
      "surgical_note": "전신 항암·내분비/HER2 표적 치료 우선; 국소 출혈/궤양 완화 절제만 선별 고려."
     }
    ]
   },
   "summary": "젖샘 소엽과 젖샘관(유관)에서 기원하는 병변을 구분합니다: 섬유샘종(경계 좋은 타원형 평행 종괴), 침윤성 유관암(침상 경계·세로가 긴 non-parallel·후방음향그림자), 관내유두종(단일 유관 혈성 유두 분비물), DCIS 의심 미세석회(정위 생검).",
   "keySigns": [
    "유방 초음파 악성 시사 소견: 불규칙/침상 경계, taller-than-wide, 후방 그림자",
    "군집 다형성 미세석회화는 정위 진공보조 생검(stereotactic biopsy) 적응"
   ],
   "concepts": [],
   "media": [
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0413.png",
     "modality": "US",
     "title": "외과계 — 외상 없이 만져진 중년 여성의 유방 종괴와 초음파",
     "findings": "The ultrasound shows an irregular, hypoechoic solid mass with angular and spiculated margins and posterior acoustic shadowing. These are the features most predictive of malignancy (BI-RADS 5). In a 52-year-old woman with a new, firm, fixed mass and no trauma, the most likely diagnosis is invasive ductal carcinoma (invasive carcinoma of no special type); core needle biopsy would confirm it.",
     "look": [],
     "answer": "Invasive ductal carcinoma",
     "caption": "Gray-scale breast ultrasound, unaltered apart from scaling (The Cancer Imaging Archive, CC BY 4.0; no cropping or adjustment)",
     "conceptId": "",
     "qid": "imaging-2026-0413",
     "credit": "BrEaST-Lesions-USG, The Cancer Imaging Archive (CC BY 4.0) · case007",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://www.cancerimagingarchive.net/collection/breast-lesions-usg/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0304.png",
     "modality": "US",
     "title": "외과계 — 젊은 여성의 검진 유방 초음파 종괴",
     "findings": "초음파에서 피부와 평행한(가로가 세로보다 긴) 작은 타원형 종괴가 있고, 외곽이 매끈하고 명확하며 내부는 균일한 저에코이고 후방 음향 변화가 없다. 무에코가 아닌 고형 종괴이면서 양성 모양(타원·평행·외곽 명확)을 모두 갖추었고, 21세 무증상 여성이므로 섬유샘종이 가장 가능성 높다(BI-RADS 3).",
     "look": [],
     "answer": "섬유샘종",
     "caption": "회색조 초음파 한 컷, 표시 없음 (TCIA, CC BY 4.0 — 크롭·보정 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0304",
     "credit": "BrEaST-Lesions-USG, The Cancer Imaging Archive (CC BY 4.0) · case202",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://www.cancerimagingarchive.net/collection/breast-lesions-usg/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0384.png",
     "modality": "US",
     "title": "외과계 — 한 유관에서 나오는 피 섞인 유두 분비물과 유방 초음파",
     "findings": "영상에서 무에코로 확장된 관 속을 등~고에코의 고형 성분이 채우고 있다. 한 유관에서 저절로 나오는 피 섞인 분비물과 관 안의 고형 종괴가 함께 있으면 가장 흔한 원인은 관내유두종이다. 다만 같은 양상을 관상피내암도 보일 수 있어 중심부 바늘생검이나 해당 유관 절제로 조직을 확인한다.",
     "look": [],
     "answer": "관내유두종",
     "caption": "유방 초음파 회색조 영상, 원본 그대로 (TCIA, CC BY 4.0 — 자르기·보정 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0384",
     "credit": "BrEaST-Lesions-USG, The Cancer Imaging Archive (CC BY 4.0) · case036",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://www.cancerimagingarchive.net/collection/breast-lesions-usg/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0397.png",
     "modality": "US",
     "title": "외과계 — 석 달 사이 빠르게 커진 젊은 여성의 유방 종괴",
     "findings": "초음파에서 외곽이 명확하고 완만하게 분엽된 큰 타원형 등에코 고형 종괴가 보인다. 섬유샘종과 같은 양성 모양이지만 지름 4 cm 로 크고 석 달 사이 빠르게 커졌다는 점이 엽상종양을 시사한다. 무에코가 아니어서 낭이 아니고, 외곽이 명확해 암의 침상·불규칙 변연과 다르다.",
     "look": [],
     "answer": "엽상종양",
     "caption": "유방 초음파 회색조 영상, 원본 그대로 (TCIA, CC BY 4.0 — 자르기·보정 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0397",
     "credit": "BrEaST-Lesions-USG, The Cancer Imaging Archive (CC BY 4.0) · case078",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://www.cancerimagingarchive.net/collection/breast-lesions-usg/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0888.png",
     "modality": "MG",
     "title": "외과계 — 검진 유방촬영의 미세석회",
     "findings": "확대 사진에 가늘고(fine) 가지를 치는 선형 미세석회가 관을 따라 구역성으로 모여 있다 — 관 안의 괴사 찌꺼기에 생긴 석회로, BI-RADS 5(악성 가능성 95% 이상)의 형태다(옆의 둥근 굵은 석회 1개는 양성형). 조직 확인이 반드시 필요하고, 이런 미세석회는 초음파로 보이지 않으므로 유방촬영으로 위치를 잡는 정위(입체정위) 진공보조 생검을 한다.",
     "look": [],
     "answer": "정위 진공보조 생검",
     "caption": "유방촬영 두미 방향 영상에서 병변 둘레만 잘라 확대한 사진 (TCIA, CC BY 3.0 — 크롭과 등비 축소만, 표시 없음) ※ 원 자료에 나이·성별·병력이 공개되어 있지 않아 발문의 나이·성별·임상 상황은 문항 구성을 위해 임의로 정했다 — 영상 소견은 원 자료 그대로",
     "conceptId": "",
     "qid": "imaging-2026-0888",
     "credit": "CBIS-DDSM, The Cancer Imaging Archive (CC BY 3.0) · P_01425 LEFT CC",
     "license": "Creative Commons Attribution 3.0 Unported",
     "url": "https://nbia.cancerimagingarchive.net/viewer/?series=1.3.6.1.4.1.9590.100.1.2.327202378213120326229296954042180395555",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0863.png",
     "modality": "MG",
     "title": "외과계 — 검진 유방촬영에서 발견된 종괴",
     "findings": "확대 유방촬영에서 불규칙한 고밀도 종괴의 가장자리에서 가는 선이 사방으로 뻗는 침상(spiculated) 경계가 보인다 — 악성을 강하게 시사하는 BI-RADS 5 소견이다. 다음 단계는 치료가 아니라 조직 진단이고, 표준은 초음파(또는 정위) 유도 중심부 바늘생검이다. 중심부 생검은 침윤 여부·조직형·호르몬 수용체·HER2 를 알려 주어 수술 범위와 수술 전 치료를 정한다.",
     "look": [],
     "answer": "초음파 유도 중심부 바늘생검",
     "caption": "유방촬영 두미 방향 영상에서 병변 둘레만 잘라 확대한 사진 (TCIA, CC BY 3.0 — 크롭과 등비 축소만, 표시 없음) ※ 원 자료에 나이·성별·병력이 공개되어 있지 않아 발문의 나이·성별·임상 상황은 문항 구성을 위해 임의로 정했다 — 영상 소견은 원 자료 그대로",
     "conceptId": "",
     "qid": "imaging-2026-0863",
     "credit": "CBIS-DDSM, The Cancer Imaging Archive (CC BY 3.0) · P_00118 RIGHT CC",
     "license": "Creative Commons Attribution 3.0 Unported",
     "url": "https://nbia.cancerimagingarchive.net/viewer/?series=1.3.6.1.4.1.9590.100.1.2.145324071712988313837851767370236088245",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0323.png",
     "modality": "MR",
     "title": "진단검사·영상의학 판독 — 치밀유방 여성의 만져지는 종괴와 유방 MRI",
     "findings": "The subtraction MIP shows a round, intensely enhancing mass in the anterior breast whose rim is brighter than its center (rim enhancement), with increased vessels around it. Rim enhancement of a mass is among the MRI features with the highest positive predictive value for malignancy (BI-RADS 4–5), and a palpable mass must be sampled. The next step is tissue diagnosis by image-guided core needle biopsy (second-look ultrasonography-guided or MRI-guided).",
     "look": [],
     "answer": "Image-guided core needle biopsy",
     "caption": "Dynamic contrast-enhanced breast MRI, subtraction maximum intensity projection of the affected breast (TCIA, CC BY — no cropping or adjustment)",
     "conceptId": "",
     "qid": "imaging-2026-0323",
     "credit": "The Cancer Imaging Archive (CC BY 3.0) · TCGA-BH-A0DZ",
     "license": "Creative Commons Attribution 3.0 Unported",
     "url": "https://nbia.cancerimagingarchive.net/viewer/?series=1.3.6.1.4.1.14519.5.2.1.6450.4002.224581018865288380792704955785",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0385.png",
     "modality": "MR",
     "title": "영상 판독 — 유방암 수술 전 동적 조영증강 MRI 의 감산 영상",
     "findings": "영상에서 유방 안에 불규칙한 종괴가 밝게 증강되고, 굵어진 혈관이 여러 갈래로 종괴 쪽에 모여든다. 감산 영상은 조영 전 신호를 뺀 것이므로 밝은 부분은 조영제가 들어간 곳이다. 유방암은 VEGF 로 새 혈관을 많이 만들고 그 혈관은 내피 사이가 성기어 조영제가 빨리 들어가고 빨리 빠지므로 일찍 강하게 밝아진다.",
     "look": [],
     "answer": "종양 신생혈관의 증가와 높은 혈관 투과성",
     "caption": "유방 동적 조영증강 MRI 감산 최대강도투사(MIP) 영상, 원본 그대로 (TCIA, CC BY — 자르기·보정 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0385",
     "credit": "The Cancer Imaging Archive (CC BY 3.0) · TCGA-BH-A0E2",
     "license": "Creative Commons Attribution 3.0 Unported",
     "url": "https://nbia.cancerimagingarchive.net/viewer/?series=1.3.6.1.4.1.14519.5.2.1.6450.4002.155537552001506889957140934551",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0910.png",
     "modality": "MG",
     "title": "외과계 — 검진 유방촬영의 불규칙한 종괴",
     "findings": "유방촬영에서 경계가 불규칙하고 주변으로 가는 선(침상)이 뻗는 고밀도 종괴가 있다 — 2년 전에는 없던 병변이며 BI-RADS 5(악성 가능성 95% 이상)에 해당한다. BI-RADS 4·5 는 조직 진단이 다음 단계이고, 표준은 영상 유도(초음파 또는 정위) 중심부 바늘생검이다. 수술 범위·항암 순서는 조직형과 수용체(ER·PR·HER2) 결과를 본 뒤 정한다.",
     "look": [],
     "answer": "중심부 바늘생검",
     "caption": "유방촬영 내외사위(MLO) 영상에서 병변 둘레만 잘라 확대한 사진 (TCIA, CC BY 3.0 — 크롭과 등비 축소만, 표시 없음) ※ 원 자료에 나이·성별·병력이 공개되어 있지 않아 발문의 나이·성별·임상 상황은 문항 구성을 위해 임의로 정했다 — 영상 소견은 원 자료 그대로",
     "conceptId": "",
     "qid": "imaging-2026-0910",
     "credit": "CBIS-DDSM, The Cancer Imaging Archive (CC BY 3.0) · P_00296 LEFT MLO",
     "license": "Creative Commons Attribution 3.0 Unported",
     "url": "https://nbia.cancerimagingarchive.net/viewer/?series=1.3.6.1.4.1.9590.100.1.2.205940907212865861439105350533077325098",
     "auto": true
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0455.png",
     "modality": "US",
     "title": "외과계 — 20대 여성의 전형적 양성 소견 유방 종괴와 추적",
     "findings": "초음파에서 종괴는 타원형이고 외곽이 매끈하며 피부와 평행(가로가 세로보다 김)하고 얇은 피막이 있으며 후방 음향 그림자나 석회가 없다 — 섬유샘종의 전형적 소견으로 BI-RADS 3(악성 가능성 2 % 이하)이다. 젊고 위험인자가 없으며 진찰도 양성 소견과 일치하므로 6개월 뒤 초음파로 안정성을 확인하는 단기 추적이 원칙이다.",
     "look": [],
     "answer": "6개월 뒤 유방 초음파 추적",
     "caption": "유방 초음파 회색조 영상, 원본 그대로 (TCIA, CC BY 4.0 — 자르기·보정 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0455",
     "credit": "BrEaST-Lesions-USG, The Cancer Imaging Archive (CC BY 4.0) · case185",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://www.cancerimagingarchive.net/collection/breast-lesions-usg/",
     "auto": true
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0432.png",
     "modality": "US",
     "title": "외과계 — 폐경 후 여성의 단단한 유방 종괴와 초음파",
     "findings": "초음파에서 종괴가 불규칙한 모양, 세로가 긴 비평행 방향, 불명확·각진 외곽을 보인다 — 모두 악성을 시사하는 소견이라 BI-RADS 4~5 이다. 조직 진단이 다음 단계이며, 표준은 영상 유도 중심부 바늘생검이다(조직형·호르몬수용체·HER2 까지 확인).",
     "look": [],
     "answer": "초음파 유도 중심부 바늘생검",
     "caption": "유방 초음파 회색조 영상, 원본 그대로 (TCIA, CC BY 4.0 — 자르기·보정 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0432",
     "credit": "BrEaST-Lesions-USG, The Cancer Imaging Archive (CC BY 4.0) · case013",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://www.cancerimagingarchive.net/collection/breast-lesions-usg/",
     "auto": true
    }
   ]
  },
  {
   "id": "lesion.gs.breast-axillary-staging",
   "title": "유방암 흉벽 침범 & 액와 림프절(Level I–III · 내유 · 쇄골위) TNM 3D 병기",
   "en": "Breast Cancer — Pectoral Chest-Wall Invasion & Axillary/Internal Mammary Nodal Staging",
   "category": "lesion",
   "area": "가슴 · 심장 · 허파 · 유방",
   "scene": "zanat-shoulder-chest",
   "sceneTitle": "어깨 · 가슴벽",
   "parts": [
    "right-mammary-region",
    "right-sternocostal-head-of-pectoralis-major-muscle"
   ],
   "partLabels": [
    "Right mammary region (오른유방부위)",
    "Right sternocostal head of pectoralis major muscle (오른큰가슴근)"
   ],
   "riskParts": [
    "right-axillary-vein",
    "right-axillary-artery",
    "right-axillary-nerve",
    "right-pectoralis-minor-muscle"
   ],
   "riskLabels": [
    "Right axillary vein (오른겨드랑정맥)",
    "Right axillary artery (오른겨드랑동맥)",
    "Right axillary nerve (오른겨드랑신경)",
    "Right pectoralis minor muscle (오른작은가슴근)"
   ],
   "marker": {
    "part": "right-mammary-region",
    "rel": [
     -0.12,
     0.6,
     0.2
    ],
    "kind": "lesion"
   },
   "model3d": {
    "type": "tissue_remodel",
    "part": "right-mammary-region",
    "rel": [
     -0.12,
     0.6,
     0.2
    ],
    "radius": 0.24,
    "style": "infiltrative_cancer",
    "edema": true,
    "translucentHost": true
   },
   "surgical": {
    "kind": "resection_wedge",
    "label": "감시림프절 생검(SLNB) & 액와 림프절 곽청술(ALND Level I–II)",
    "note": "작은가슴근(pectoralis minor) 기준으로 Level I(외측) → II(뒤쪽) → III(내측/꼭대기) 림프절과 겨드랑정맥·신경 보존 범위를 확인합니다.",
    "part": "right-mammary-region",
    "rel": [
     -0.12,
     0.6,
     0.2
    ],
    "radius": 0.38,
    "steps": [
     "큰가슴근 흉벽 근막 박리 및 원발 유방 종괴 광범위 절제",
     "겨드랑 앞·외측(Level I) 감시림프절 동정 — 방사능·청색염료 추적",
     "ALND 시 긴가슴신경(long thoracic n.)·가슴등신경·겨드랑정맥 손상 회피"
    ]
   },
   "blender": null,
   "staging": {
    "sites": [
     {
      "id": "r-uoq",
      "label": "우측 상외측 (UOQ)",
      "en": "Right UOQ",
      "part": "right-mammary-region",
      "partLabel": "Right mammary region (오른유방부위)",
      "rel": [
       -0.12,
       0.6,
       0.2
      ],
      "surgical_note": "앞겨드랑(Level I) 림프절로 직통 배액 — 표준 감시림프절 표적 부위"
     },
     {
      "id": "r-central",
      "label": "우측 중심부 (Central)",
      "en": "Right central mammary",
      "part": "right-mammary-region",
      "partLabel": "Right mammary region (오른유방부위)",
      "rel": [
       0.06,
       0.54,
       0.22
      ],
      "surgical_note": "큰가슴근 근막 침범 여부를 MRI·초음파로 확인 후 절제"
     },
     {
      "id": "r-inner",
      "label": "우측 내측 (Inner quadrant)",
      "en": "Right medial mammary",
      "part": "right-mammary-region",
      "partLabel": "Right mammary region (오른유방부위)",
      "rel": [
       0.18,
       0.56,
       0.2
      ],
      "surgical_note": "내측 유방암은 흉골곁(내유방, parasternal) 림프절 배액 빈도가 증가합니다"
     }
    ],
    "stages": [
     {
      "id": "s1",
      "label": "Stage I (N0)",
      "tnm": "T1 N0 M0",
      "summary": "흉벽 근육과 액와 림프절 전이가 없는 초기 병기입니다.",
      "radius_scale": 0.78,
      "invade_parts": [],
      "invadeLabels": [],
      "thrombus_parts": [],
      "thrombusLabels": [],
      "node_parts": [],
      "nodeLabels": [],
      "met_parts": [],
      "metLabels": [],
      "surgical_note": "유방보존술 + 감시림프절 생검(SLNB, ≤2개 미세전이 시 추가 ALND 생략 가능)."
     },
     {
      "id": "s2",
      "label": "Stage II (Level I N1)",
      "tnm": "T2 N1 M0",
      "summary": "작은가슴근 외측의 앞·외·뒤 겨드랑 림프절(Level I N1) 전이가 관찰됩니다.",
      "radius_scale": 1.05,
      "invade_parts": [],
      "invadeLabels": [],
      "thrombus_parts": [],
      "thrombusLabels": [],
      "node_parts": [
       "right-anterior-axillary-nodes",
       "right-lateral-axillary-nodes",
       "right-posterior-axillary-nodes"
      ],
      "nodeLabels": [
       "Right anterior axillary nodes (오른앞겨드랑림프절)",
       "Right lateral axillary nodes (오른가쪽겨드랑림프절)",
       "Right posterior axillary nodes (오른뒤겨드랑림프절)"
      ],
      "met_parts": [],
      "metLabels": [],
      "surgical_note": "ALND(Level I–II) 또는 선행항암 반응 후 표적 액와절제술(TAD)."
     },
     {
      "id": "s3ab",
      "label": "Stage IIIA/B (흉근·Level II–III)",
      "tnm": "T3–4 N2–3a",
      "summary": "큰/작은가슴근 흉벽 침범 및 중심·꼭대기 겨드랑(Level II–III)·내유방 림프절(parasternal)까지 진행된 단계입니다.",
      "radius_scale": 1.38,
      "invade_parts": [
       "right-sternocostal-head-of-pectoralis-major-muscle",
       "right-pectoralis-minor-muscle"
      ],
      "invadeLabels": [
       "Right sternocostal head of pectoralis major muscle (오른큰가슴근)",
       "Right pectoralis minor muscle (오른작은가슴근)"
      ],
      "thrombus_parts": [],
      "thrombusLabels": [],
      "node_parts": [
       "right-central-axillary-nodes",
       "right-apical-axillary-nodes",
       "right-interpectoral-nodes",
       "right-parasternal-nodes"
      ],
      "nodeLabels": [
       "Right central axillary nodes (오른중심겨드랑림프절)",
       "Right apical axillary nodes (오른꼭대기겨드랑림프절)",
       "Right interpectoral nodes (오른가슴근사이림프절)",
       "Right parasternal nodes (오른복장곁림프절)"
      ],
      "met_parts": [],
      "metLabels": [],
      "surgical_note": "선행항암화학·표적치료 후 변형근치유방절제술 + 포괄적 구역방사선(PMRT+RNI)."
     },
     {
      "id": "s3c4",
      "label": "Stage IIIC/IV (쇄골위·정맥 침범)",
      "tnm": "N3b/c · Axillary Vein",
      "summary": "쇄골위(supraclavicular) N3 림프절 전이와 겨드랑정맥 침범/폐색 위험이 동반된 고위험 진행기입니다.",
      "radius_scale": 1.56,
      "invade_parts": [],
      "invadeLabels": [],
      "thrombus_parts": [
       "right-axillary-vein"
      ],
      "thrombusLabels": [
       "Right axillary vein (오른겨드랑정맥)"
      ],
      "node_parts": [
       "right-supraclavicular-nodes",
       "right-apical-axillary-nodes",
       "right-parasternal-nodes"
      ],
      "nodeLabels": [
       "Right supraclavicular nodes (오른빗장위림프절)",
       "Right apical axillary nodes (오른꼭대기겨드랑림프절)",
       "Right parasternal nodes (오른복장곁림프절)"
      ],
      "met_parts": [],
      "metLabels": [],
      "surgical_note": "전신 치료(호르몬/CDK4/6i, anti-HER2, 면역항암) 중심 + 구역 방사선 치료."
     }
    ]
   },
   "summary": "유방암 병기 평가에서는 작은가슴근을 해부학적 이정표로 삼아 액와 Level I(외측) → Level II(뒤·중심) → Level III(내측·꼭대기)와 내유방·쇄골위 림프절(N3) 파급 및 흉벽 근육(큰·작은가슴근) 침범 여부를 함께 판정합니다.",
   "keySigns": [
    "초음파에서 피질 두꺼워짐(>3 mm)·지방문(fatty hilum) 소실 림프절 → FNA/중심바늘생검",
    "Level III(꼭대기)·쇄골위 N3 전이는 수술 전 선행 전신치료 및 쇄골위/내유방 방사선 영역 결정"
   ],
   "concepts": [],
   "media": [
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0413.png",
     "modality": "US",
     "title": "외과계 — 외상 없이 만져진 중년 여성의 유방 종괴와 초음파",
     "findings": "The ultrasound shows an irregular, hypoechoic solid mass with angular and spiculated margins and posterior acoustic shadowing. These are the features most predictive of malignancy (BI-RADS 5). In a 52-year-old woman with a new, firm, fixed mass and no trauma, the most likely diagnosis is invasive ductal carcinoma (invasive carcinoma of no special type); core needle biopsy would confirm it.",
     "look": [],
     "answer": "Invasive ductal carcinoma",
     "caption": "Gray-scale breast ultrasound, unaltered apart from scaling (The Cancer Imaging Archive, CC BY 4.0; no cropping or adjustment)",
     "conceptId": "",
     "qid": "imaging-2026-0413",
     "credit": "BrEaST-Lesions-USG, The Cancer Imaging Archive (CC BY 4.0) · case007",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://www.cancerimagingarchive.net/collection/breast-lesions-usg/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0304.png",
     "modality": "US",
     "title": "외과계 — 젊은 여성의 검진 유방 초음파 종괴",
     "findings": "초음파에서 피부와 평행한(가로가 세로보다 긴) 작은 타원형 종괴가 있고, 외곽이 매끈하고 명확하며 내부는 균일한 저에코이고 후방 음향 변화가 없다. 무에코가 아닌 고형 종괴이면서 양성 모양(타원·평행·외곽 명확)을 모두 갖추었고, 21세 무증상 여성이므로 섬유샘종이 가장 가능성 높다(BI-RADS 3).",
     "look": [],
     "answer": "섬유샘종",
     "caption": "회색조 초음파 한 컷, 표시 없음 (TCIA, CC BY 4.0 — 크롭·보정 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0304",
     "credit": "BrEaST-Lesions-USG, The Cancer Imaging Archive (CC BY 4.0) · case202",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://www.cancerimagingarchive.net/collection/breast-lesions-usg/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0384.png",
     "modality": "US",
     "title": "외과계 — 한 유관에서 나오는 피 섞인 유두 분비물과 유방 초음파",
     "findings": "영상에서 무에코로 확장된 관 속을 등~고에코의 고형 성분이 채우고 있다. 한 유관에서 저절로 나오는 피 섞인 분비물과 관 안의 고형 종괴가 함께 있으면 가장 흔한 원인은 관내유두종이다. 다만 같은 양상을 관상피내암도 보일 수 있어 중심부 바늘생검이나 해당 유관 절제로 조직을 확인한다.",
     "look": [],
     "answer": "관내유두종",
     "caption": "유방 초음파 회색조 영상, 원본 그대로 (TCIA, CC BY 4.0 — 자르기·보정 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0384",
     "credit": "BrEaST-Lesions-USG, The Cancer Imaging Archive (CC BY 4.0) · case036",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://www.cancerimagingarchive.net/collection/breast-lesions-usg/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0397.png",
     "modality": "US",
     "title": "외과계 — 석 달 사이 빠르게 커진 젊은 여성의 유방 종괴",
     "findings": "초음파에서 외곽이 명확하고 완만하게 분엽된 큰 타원형 등에코 고형 종괴가 보인다. 섬유샘종과 같은 양성 모양이지만 지름 4 cm 로 크고 석 달 사이 빠르게 커졌다는 점이 엽상종양을 시사한다. 무에코가 아니어서 낭이 아니고, 외곽이 명확해 암의 침상·불규칙 변연과 다르다.",
     "look": [],
     "answer": "엽상종양",
     "caption": "유방 초음파 회색조 영상, 원본 그대로 (TCIA, CC BY 4.0 — 자르기·보정 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0397",
     "credit": "BrEaST-Lesions-USG, The Cancer Imaging Archive (CC BY 4.0) · case078",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://www.cancerimagingarchive.net/collection/breast-lesions-usg/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0385.png",
     "modality": "MR",
     "title": "영상 판독 — 유방암 수술 전 동적 조영증강 MRI 의 감산 영상",
     "findings": "영상에서 유방 안에 불규칙한 종괴가 밝게 증강되고, 굵어진 혈관이 여러 갈래로 종괴 쪽에 모여든다. 감산 영상은 조영 전 신호를 뺀 것이므로 밝은 부분은 조영제가 들어간 곳이다. 유방암은 VEGF 로 새 혈관을 많이 만들고 그 혈관은 내피 사이가 성기어 조영제가 빨리 들어가고 빨리 빠지므로 일찍 강하게 밝아진다.",
     "look": [],
     "answer": "종양 신생혈관의 증가와 높은 혈관 투과성",
     "caption": "유방 동적 조영증강 MRI 감산 최대강도투사(MIP) 영상, 원본 그대로 (TCIA, CC BY — 자르기·보정 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0385",
     "credit": "The Cancer Imaging Archive (CC BY 3.0) · TCGA-BH-A0E2",
     "license": "Creative Commons Attribution 3.0 Unported",
     "url": "https://nbia.cancerimagingarchive.net/viewer/?series=1.3.6.1.4.1.14519.5.2.1.6450.4002.155537552001506889957140934551",
     "auto": true
    }
   ]
  },
  {
   "id": "lesion.gs.gallbladder-cholecystitis",
   "title": "급성 담낭염 (초음파 담낭벽 비후)",
   "en": "Acute cholecystitis (Gallbladder wall thickening on US)",
   "category": "lesion",
   "area": "배 · 배안 · 콩팥",
   "scene": "abdomen-viscera",
   "sceneTitle": "복강 장기",
   "parts": [
    "gallbladder"
   ],
   "partLabels": [
    "Gallbladder (쓸개)"
   ],
   "riskParts": [
    "right-lobe-of-liver",
    "duodenum"
   ],
   "riskLabels": [
    "Right lobe of liver (오른간엽)",
    "Duodenum (샘창자)"
   ],
   "marker": {
    "part": "gallbladder",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "kind": "lesion"
   },
   "model3d": {
    "type": "tissue_remodel",
    "part": "gallbladder",
    "rel": [
     0.0,
     0.55,
     0.0
    ],
    "bulge": 0.22,
    "style": "wall_thickening",
    "translucentHost": true,
    "gallstone": true
   },
   "surgical": {
    "kind": "laparoscopic_clip",
    "label": "복강경 담낭절제술 (Calot 삼각 Critical View of Safety)",
    "note": "쓸개주머니관과 쓸개동맥 2개 구조물이 담낭으로만 들어가는 것을 확인한 뒤 티타늄 클립으로 결찰·절제해 총담관 손상을 방지합니다.",
    "part": "gallbladder",
    "rel": [
     0.0,
     0.2,
     0.0
    ],
    "posture": "supine",
    "axes": [
     [
      0.5,
      -0.7,
      0.2
     ]
    ],
    "radius": 0.48,
    "steps": [
     "Calot 삼각 지방·섬유조직 박리 및 Critical View of Safety(2구조물) 확보",
     "쓸개주머니관(cystic duct)과 쓸개동맥 각각 클립 결찰 후 절단",
     "간바닥(cystic plate)에서 염증성 담낭 박리·회수"
    ]
   },
   "blender": null,
   "staging": null,
   "summary": "담석이 담낭관을 막아 담낭 내압이 오르고 벽 부종(> 3~4 mm)·담낭주위 액체 저류·초음파 머피 징후가 나타납니다. 등급 I/II는 조기 복강경 담낭절제술이 표준입니다.",
   "keySigns": [
    "복부 초음파에서 두꺼워진 담낭벽(≥ 4 mm), 담석, 담낭주위 체액",
    "수술 전/중 쓸개관(총담관) 손상 예방을 위해 Calot 삼각 해부 확인"
   ],
   "concepts": [
    {
     "id": "cn.gs.acute-cholecystitis.grade2-early-lc",
     "title": "급성 담석 담낭염 — 등급과 수술 위험이 처치를 정한다"
    }
   ],
   "media": [
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc13150379_figure2-375-0-750-448.jpg",
     "modality": "ULTRASOUND",
     "title": "급성 담석 담낭염 — 등급과 수술 위험이 처치를 정한다",
     "findings": "급성 담낭염 초음파 — 두꺼워진 담낭벽(5.7 mm)",
     "look": [
      "측정 표시가 놓인 담낭 앞벽의 두께",
      "측정한 벽 아래의 검은(무에코) 담낭 내강"
     ],
     "answer": "급성 담석 담낭염 — 등급과 수술 위험이 처치를 정한다",
     "caption": "「Repeat right upper quadrant ultrasound (longitudinal view).(A) A 1.7 cm obstructing gallstone (arrow) within the gallbladder neck. (B) Thickening of the gallbladder wall measuring 5.7 mm (blue arrow). The liver parenchyma demonstrates diffusely increased echogenicity consistent with hepatic steatosis. No focal hepatic lesions are identified.」 — Recurrent Chest Pain as the Sole Initial Manifestation of Acute Cholecystitis: A Case Report and Diagnostic Challenge",
     "conceptId": "cn.gs.acute-cholecystitis.grade2-early-lc",
     "qid": "",
     "credit": "Recurrent Chest Pain as the Sole Initial Manifestation of Acute Cholecystitis: A Case Report and Diagnostic Challenge. Cureus. 2026 Apr 7;18(4):e106560. doi: 10.7759/cureus.106560 (CC BY) — Figure 2",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13150379/",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.gi.liver-hcc",
   "title": "간세포암(HCC) Couinaud 구역 · 문맥/간정맥 혈전 TNM 3D 병기",
   "en": "Hepatocellular carcinoma (HCC) — Couinaud Segments I–VIII & TNM Staging",
   "category": "lesion",
   "area": "배 · 배안 · 콩팥",
   "scene": "zanat-abdomen",
   "sceneTitle": "배안 · 배벽 — 그물막 · 쓸개관 · 배벽근육",
   "parts": [
    "liver",
    "posterior-medial-segment-of-liver-viii"
   ],
   "partLabels": [
    "Liver (간)",
    "Posterior medial segment of liver (VIII) (간 뒤안쪽구역 (VIII))"
   ],
   "riskParts": [
    "hepatic-portal-vein",
    "hepatic-veins",
    "proper-hepatic-artery",
    "gallbladder"
   ],
   "riskLabels": [
    "Hepatic portal vein (간문맥)",
    "Hepatic veins (간정맥)",
    "Proper hepatic artery (고유간동맥)",
    "Gallbladder (쓸개)"
   ],
   "marker": {
    "part": "posterior-medial-segment-of-liver-viii",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "kind": "lesion"
   },
   "model3d": {
    "type": "tissue_remodel",
    "part": "posterior-medial-segment-of-liver-viii",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "radius": 0.3,
    "style": "cirrhosis_nodular",
    "translucentHost": true,
    "mass": true
   },
   "surgical": {
    "kind": "resection_wedge",
    "label": "Couinaud 구역 해부학적 간절제 / RFA 안전 절제연 (≥1 cm)",
    "note": "간경변 결절 변화와 잔여 간기능(ICG·Child-Pugh)을 평가해 Couinaud 구역 문맥지 경계로 절제합니다.",
    "part": "posterior-medial-segment-of-liver-viii",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "posture": "supine",
    "radius": 0.48,
    "steps": [
     "간문부(Glissonean) 해당 Couinaud 구역 문맥지·간정맥 경계 확인",
     "종양 테두리 ≥ 1 cm 안전 절제연 설정 및 실질 절개(CUSA)",
     "절제면 문맥지·담관 지혈 클립 결찰 및 담즙 누출 점검"
    ]
   },
   "blender": null,
   "staging": {
    "sites": [
     {
      "id": "s8",
      "label": "VIII구역 (우상전구역)",
      "en": "Segment VIII",
      "part": "posterior-medial-segment-of-liver-viii",
      "partLabel": "Posterior medial segment of liver (VIII) (간 뒤안쪽구역 (VIII))",
      "rel": [
       0.0,
       0.5,
       0.0
      ],
      "surgical_note": "우측 앞구역(VIII) 단독 구역절제(Segmentectomy VIII) 또는 중간·우측 간정맥 박리"
     },
     {
      "id": "s7",
      "label": "VII구역 (우상후구역)",
      "en": "Segment VII",
      "part": "posterior-lateral-segment-of-liver-vii",
      "partLabel": "Posterior lateral segment of liver (VII) (간 뒤가쪽구역 (VII))",
      "rel": [
       0.0,
       0.5,
       0.0
      ],
      "surgical_note": "우후구역(VII) 절제 — 우간정맥·아래대정맥 인접 박리 및 삼각인대 절개 필요"
     },
     {
      "id": "s5",
      "label": "V구역 (우하전구역)",
      "en": "Segment V",
      "part": "anterior-medial-segment-of-liver-v",
      "partLabel": "Anterior medial segment of liver (V) (간 앞안쪽구역 (V))",
      "rel": [
       0.0,
       0.48,
       0.0
      ],
      "surgical_note": "담낭와(gallbladder bed) 인접 구역 — 필요 시 담낭절제 병행"
     },
     {
      "id": "s2",
      "label": "II구역 (좌외측상구역)",
      "en": "Segment II",
      "part": "left-posterior-lateral-segment-of-liver-ii",
      "partLabel": "Left posterior lateral segment of liver (II) (왼간 뒤가쪽구역 (II))",
      "rel": [
       0.0,
       0.5,
       0.0
      ],
      "surgical_note": "복강경 좌외측구역절제술(Left lateral sectionectomy) 접근 용이"
     },
     {
      "id": "s4",
      "label": "IV구역 (좌내측구역)",
      "en": "Segment IV",
      "part": "left-medial-segment-of-liver-iv",
      "partLabel": "Left medial segment of liver (IV) (왼간 안쪽구역 (IV))",
      "rel": [
       0.0,
       0.5,
       0.0
      ],
      "surgical_note": "중앙이구역절제(Central bisectionectomy) 고려 — 문맥지·중간간정맥 보존 핵심"
     }
    ],
    "stages": [
     {
      "id": "s1",
      "label": "Stage I (T1a/bN0)",
      "tnm": "T1 N0 M0",
      "summary": "해당 Couinaud 구역 내 단일 결절로 혈관 침범이 없는 근치적 절제·RFA 적응 단계입니다.",
      "radius_scale": 0.78,
      "invade_parts": [],
      "invadeLabels": [],
      "thrombus_parts": [],
      "thrombusLabels": [],
      "node_parts": [],
      "nodeLabels": [],
      "met_parts": [],
      "metLabels": [],
      "surgical_note": "단일 구역 해부학적 절제 또는 2–3 cm 이하 시 고주파 열치료(RFA)로 완치 기대."
     },
     {
      "id": "s2",
      "label": "Stage II (T2 다발·미세혈관)",
      "tnm": "T2 N0 M0",
      "summary": "미세혈관 침범을 동반한 진행 단일 종양 또는 다발성 결절(≤5 cm) 단계입니다.",
      "radius_scale": 1.08,
      "invade_parts": [],
      "invadeLabels": [],
      "thrombus_parts": [],
      "thrombusLabels": [],
      "node_parts": [],
      "nodeLabels": [],
      "met_parts": [],
      "metLabels": [],
      "surgical_note": "Milan 기준 내 간이식 평가, 잔여 간기능 보존 범위 내 부분 간절제·TACE."
     },
     {
      "id": "s3",
      "label": "Stage III (문맥·간정맥 혈전)",
      "tnm": "T3–4 N0 M0",
      "summary": "주요 간문맥·간정맥 내 종양혈전(PVTT/HVTT) 침범 및 담낭와 인접 파급이 발생한 국소 진행기입니다.",
      "radius_scale": 1.38,
      "invade_parts": [
       "gallbladder"
      ],
      "invadeLabels": [
       "Gallbladder (쓸개)"
      ],
      "thrombus_parts": [
       "hepatic-portal-vein",
       "hepatic-veins"
      ],
      "thrombusLabels": [
       "Hepatic portal vein (간문맥)",
       "Hepatic veins (간정맥)"
      ],
      "node_parts": [],
      "nodeLabels": [],
      "met_parts": [],
      "metLabels": [],
      "surgical_note": "주요 문맥 침범 시 전신 면역항암(atezo+bev/durva+treme)·TARE(방사선색전술) 우선."
     },
     {
      "id": "s4",
      "label": "Stage IV (N1·부신/원격)",
      "tnm": "Any T N1 / M1",
      "summary": "복강동맥·간문부 주위 림프절(N1) 및 부신/간외 장기로 원격 전이가 동반된 단계입니다.",
      "radius_scale": 1.56,
      "invade_parts": [],
      "invadeLabels": [],
      "thrombus_parts": [
       "hepatic-portal-vein"
      ],
      "thrombusLabels": [
       "Hepatic portal vein (간문맥)"
      ],
      "node_parts": [
       "coeliac-nodes",
       "cystic-node",
       "pre-aortic-nodes"
      ],
      "nodeLabels": [
       "Coeliac nodes (복강림프절)",
       "Cystic node (쓸개림프절)",
       "Pre-aortic nodes (대동맥앞림프절)"
      ],
      "met_parts": [
       "left-suprarenal-gland",
       "pancreas"
      ],
      "metLabels": [
       "Left suprarenal gland (왼부신)",
       "Pancreas (이자)"
      ],
      "surgical_note": "수술적 절제 금기 — 전신 표적/면역 병합 치료 및 완화적 처치 시행."
     }
    ]
   },
   "summary": "간경변·B형간염 환자에서 간동맥 혈류 비중이 큰 간세포암은 동맥기 조영증강 후 문맥기/지연기 씻김(washout)이 보이면 조직검사 없이 확진할 수 있으며, Couinaud 8구역 위치와 간문맥·간정맥 종양혈전 여부에 따라 절제·색전·전신 치료가 달라집니다.",
   "keySigns": [
    "간 초음파 감시에서 1 cm 이상 결절 → 다상 조영증강 복부 CT/MRI 시행",
    "동맥기 과조영증강 + 문맥기/지연기 조영 씻김(washout) · 문맥 혈전 동반 시 Stage III 이상"
   ],
   "concepts": [],
   "media": [
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0864.png",
     "modality": "CT",
     "title": "소화기 — C형 간경변 환자의 알파태아단백 상승",
     "findings": "CT 에서 간 좌엽 앞쪽에 경계가 울퉁불퉁한 불균일한 다결절 종괴가 있다. 간경변 환자의 종괴가 동맥기 조영·지연기 씻김을 보이고 알파태아단백 6,211이므로 조직검사 없이 간세포암으로 진단한다. 문맥 종양 혈전(혈관 침범)이 있어 간기능(Child-Pugh A)과 전신 상태가 좋아도 BCLC C(진행 병기)다. 진행 간세포암의 일차 치료는 전신 치료 — 아테졸리주맙(PD-L1 억제) + 베바시주맙(VEGF 억제)이다(IMbrave150: 소라페닙보다 생존 연장).",
     "look": [],
     "answer": "아테졸리주맙과 베바시주맙",
     "caption": "조영증강 복부 CT 문맥기 축상면 1장, 연부조직 창 (TCIA, CC BY 4.0 — 크롭·보정·분할 표시 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0864",
     "credit": "The Cancer Imaging Archive (CC BY 4.0) · HCC_064",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://nbia.cancerimagingarchive.net/viewer/?series=1.3.6.1.4.1.14519.5.2.1.1706.8374.290751000748704335669604888140",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0889.jpg",
     "modality": "ULTRASOUND",
     "title": "소화기 — B형간염 보유자의 간 초음파 종괴",
     "findings": "초음파에 간 실질 안의 약 6 cm 경계가 불분명한 불균일 에코 종괴가 있다. 6개월 전에 없던 1 cm 이상의 새 종괴이므로, 다음 검사는 다상 조영증강 CT(또는 MRI)다. B형간염 같은 고위험군에서 동맥기 조영 증강 + 문맥기·지연기 씻김이 보이면 조직검사 없이 간세포암으로 진단하고, 병기(혈관 침범·간외 전이)도 함께 본다. 알파태아단백이 정상에 가깝다고 간세포암을 배제하지 않는다.",
     "look": [],
     "answer": "다상 조영증강 복부 CT",
     "caption": "복부 초음파 B 모드 정지 영상, 부채꼴 밖만 지움 (Zenodo 공개 데이터, CC BY 4.0 — 표시·보정 없음) ※ 원 자료에 나이·성별·병력이 공개되어 있지 않아 발문의 나이·성별·임상 상황은 문항 구성을 위해 임의로 정했다 — 영상 소견은 원 자료 그대로",
     "conceptId": "",
     "qid": "imaging-2026-0889",
     "credit": "Xu et al., Annotated Ultrasound Liver images, Zenodo 10.5281/zenodo.7272660 (CC BY 4.0); Brief Bioinform 2023;24:bbac569 — 부채꼴 밖 지움 · 자름 · 흑백 JPEG 재저장",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://zenodo.org/records/7272660",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.gi.pyloric-esophagus-colon",
   "title": "대장암(분절·장간막 림프절·간전이 3D) · 비대유문협착 · 게실 농양",
   "en": "Colorectal Carcinoma Staging (Colon Segments · Nodes · Liver Mets) & GI Lesions",
   "category": "lesion",
   "area": "배 · 배안 · 콩팥",
   "scene": "zanat-abdomen",
   "sceneTitle": "배안 · 배벽 — 그물막 · 쓸개관 · 배벽근육",
   "parts": [
    "sigmoid-colon",
    "ascending-colon",
    "duodenum"
   ],
   "partLabels": [
    "Sigmoid colon (구불창자)",
    "Ascending colon (오름창자)",
    "Duodenum (샘창자)"
   ],
   "riskParts": [
    "descending-colon",
    "transverse-colon",
    "hepatic-portal-vein"
   ],
   "riskLabels": [
    "Descending colon (내림창자)",
    "Transverse colon (가로창자)",
    "Hepatic portal vein (간문맥)"
   ],
   "marker": {
    "part": "sigmoid-colon",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "kind": "lesion"
   },
   "model3d": {
    "type": "tissue_remodel",
    "part": "sigmoid-colon",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "bulge": 0.24,
    "radius": 0.26,
    "style": "wall_thickening",
    "translucentHost": true,
    "mass": true
   },
   "surgical": {
    "kind": "resection_wedge",
    "label": "대장암 분절별 결장절제(CME/D3) & 게실 농양 배농",
    "note": "원발 결장 분절의 혈관 기시부(CME/D3)까지 동맥·장간막 림프절을 일괄 절제합니다(국한성 게실 농양 ≥3–4 cm는 PCD 우선).",
    "part": "sigmoid-colon",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "radius": 0.42,
    "steps": [
     "장간막 림프절 배액 축(ileocolic / middle colic / IMA) 확인 및 중앙 혈관 결찰(CME)",
     "근위부·원위부 충분한 장관 안전 절제연 확보 후 단단/측단 문합",
     "국한성 게실 농양 동반 시 CT 유도 경피 배농(PCD) 후 1단계 절제"
    ]
   },
   "blender": null,
   "staging": {
    "sites": [
     {
      "id": "asc",
      "label": "오름결장 (Ascending)",
      "en": "Ascending colon",
      "part": "ascending-colon",
      "partLabel": "Ascending colon (오름창자)",
      "rel": [
       0.0,
       0.52,
       0.0
      ],
      "surgical_note": "우반결장절제술(Right hemicolectomy) — 회결장동맥·우결장동맥·우측결장림프절 일괄 절제"
     },
     {
      "id": "trans",
      "label": "가로결장 (Transverse)",
      "en": "Transverse colon",
      "part": "transverse-colon",
      "partLabel": "Transverse colon (가로창자)",
      "rel": [
       0.0,
       0.52,
       0.0
      ],
      "surgical_note": "확대 우반결장절제 또는 횡행결장절제 — 중간결장동맥(middle colic) 림프절 곽청"
     },
     {
      "id": "desc",
      "label": "내림결장 (Descending)",
      "en": "Descending colon",
      "part": "descending-colon",
      "partLabel": "Descending colon (내림창자)",
      "rel": [
       0.0,
       0.5,
       0.0
      ],
      "surgical_note": "좌반결장절제술(Left hemicolectomy) — 좌결장동맥 기시부 중심 림프절 청소"
     },
     {
      "id": "sig",
      "label": "구불결장 (Sigmoid)",
      "en": "Sigmoid colon",
      "part": "sigmoid-colon",
      "partLabel": "Sigmoid colon (구불창자)",
      "rel": [
       0.0,
       0.5,
       0.0
      ],
      "surgical_note": "전방절제술(AR) — 아래장간막동맥(IMA)·구불결장 림프절 청소 및 요관 보존"
     }
    ],
    "stages": [
     {
      "id": "s1",
      "label": "Stage I (T1–2N0)",
      "tnm": "T1–2 N0 M0",
      "summary": "점막하·고유근층까지 침범했으나 장간막 림프절 전이가 없는 초기 단계입니다.",
      "radius_scale": 0.78,
      "invade_parts": [],
      "invadeLabels": [],
      "thrombus_parts": [],
      "thrombusLabels": [],
      "node_parts": [],
      "nodeLabels": [],
      "met_parts": [],
      "metLabels": [],
      "surgical_note": "조기 점막하 침범 <1000 um 등 저위험 T1은 ESD 가능, 그 외 표준 결장절제술(보조항암 불필요)."
     },
     {
      "id": "s2",
      "label": "Stage II (T3–4 인접장기)",
      "tnm": "T3–4 N0 M0",
      "summary": "장벽 장막을 뚫고 인접 위·샘창자(duodenum) 장막·주변 조직까지 직접 침윤한 단계입니다.",
      "radius_scale": 1.08,
      "invade_parts": [
       "stomach",
       "duodenum"
      ],
      "invadeLabels": [
       "Stomach (위)",
       "Duodenum (샘창자)"
      ],
      "thrombus_parts": [],
      "thrombusLabels": [],
      "node_parts": [],
      "nodeLabels": [],
      "met_parts": [],
      "metLabels": [],
      "surgical_note": "En-bloc 인접장기 병합절제 가능; T4/폐색/천공 등 고위험 인자 시 보조항암 시행."
     },
     {
      "id": "s3",
      "label": "Stage III (N1–2 장간막)",
      "tnm": "Any T N1–2 M0",
      "summary": "결장주위(paracolic)·우/중/좌 결장동맥·구불결장 장간막 림프절(N1–N2)로 다발 전이한 병기입니다.",
      "radius_scale": 1.32,
      "invade_parts": [],
      "invadeLabels": [],
      "thrombus_parts": [],
      "thrombusLabels": [],
      "node_parts": [
       "right-colic-nodes",
       "middle-colic-nodes",
       "left-colic-nodes",
       "ileocolic-nodes",
       "paracolic-superior-mesenteric-nodes",
       "sigmoid-nodes"
      ],
      "nodeLabels": [
       "Right colic nodes (오른잘록창자림프절)",
       "Middle colic nodes (중간잘록창자림프절)",
       "Left colic nodes (왼잘록창자림프절)",
       "Ileocolic nodes (돌잘록창자림프절)",
       "Paracolic superior mesenteric nodes (잘록창자곁림프절)",
       "Sigmoid nodes (구불창자림프절)"
      ],
      "met_parts": [],
      "metLabels": [],
      "surgical_note": "CME/D3 근치 결장절제술 + 술후 Oxaliplatin 병합 보조항암(CAPEOX/FOLFOX) 필수."
     },
     {
      "id": "s4",
      "label": "Stage IV (M1 간·중심림프절)",
      "tnm": "Any T N+ M1a (Liver)",
      "summary": "중심 장간막/대동맥앞 림프절과 간문맥 경로를 통해 간 실질(liver)로 원격 전이한 병기입니다.",
      "radius_scale": 1.54,
      "invade_parts": [],
      "invadeLabels": [],
      "thrombus_parts": [
       "hepatic-portal-vein"
      ],
      "thrombusLabels": [
       "Hepatic portal vein (간문맥)"
      ],
      "node_parts": [
       "central-superior-mesenteric-nodes",
       "pre-aortic-nodes"
      ],
      "nodeLabels": [
       "Central superior mesenteric nodes (중심위창자간막림프절)",
       "Pre-aortic nodes (대동맥앞림프절)"
      ],
      "met_parts": [
       "liver"
      ],
      "metLabels": [
       "Liver (간)"
      ],
      "surgical_note": "절제 가능한 단일·소수 간전이 시 원발+간전이 동시/단계 절제 + 전신 항암·표적치료."
     }
    ]
   },
   "summary": "생후 3~6주 비담즙성 구토는 유문근 비후 초음파로, 구불창자 게실 농양(≥3–4 cm)은 CT 유도 경피배농(PCD)으로 치료합니다. 대장암은 원발 결장 분절(오름·가로·내림·구불)과 장간막 림프절(Stage III)·간전이(Stage IV) 여부에 따라 CME 수술과 항암 범위가 결정됩니다.",
   "keySigns": [
    "대장 조영/내시경 '사과속 징후(apple-core)', 병리 벽비후·장간막 림프절 비대 및 간 저음영 전이",
    "구불창자 주위 염증·벽비후 농양강 → 경피 배농(PCD) / 영아 유문부 표적 징후"
   ],
   "concepts": [
    {
     "id": "cn.peds.pyloric-stenosis.preop-resuscitation",
     "title": "비대유문협착증 — 수술보다 수액·전해질 교정이 먼저"
    },
    {
     "id": "cn.gs.diverticular-abscess.percutaneous-drainage",
     "title": "게실 농양 — 큰 농양·안정이면 경피 배농"
    }
   ],
   "media": [
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc11449378_figure2.jpg",
     "modality": "ULTRASOUND",
     "title": "비대유문협착증 — 수술보다 수액·전해질 교정이 먼저",
     "findings": "비대유문협착증 초음파 — 두꺼워진 유문근과 좁아진 내강(유문근 두께 4.5 mm·길이 15 mm로 계측)",
     "look": [
      "세로 실선 계측 — 유문근 두께",
      "가로 계측선 — 유문관 길이",
      "가운데 좁아진 내강을 따라 겹친 점막 줄"
     ],
     "answer": "비대유문협착증 — 수술보다 수액·전해질 교정이 먼저",
     "caption": "「USG abdomen (Case 1)Thickened pylorus measuring 4.5 mm and a symmetrically thickened and edematous wall of length 15 mm, with luminal narrowing.USG, ultrasound」 — Infantile Hypertrophic Pyloric Stenosis Without Metabolic Alkalosis: A Report of Two Cases",
     "conceptId": "cn.peds.pyloric-stenosis.preop-resuscitation",
     "qid": "",
     "credit": "Infantile Hypertrophic Pyloric Stenosis Without Metabolic Alkalosis: A Report of Two Cases. Cureus. 2024 Sep 3;16(9):e68548. doi: 10.7759/cureus.68548 (CC BY) — Figure 2",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11449378/",
     "auto": false
    },
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc13356615_fig4.jpg",
     "modality": "CT",
     "title": "게실 농양 — 큰 농양·안정이면 경피 배농",
     "findings": "게실 질환에 합병한 골반 농양 조영 CT(경피 배농관 삽입 상태)",
     "look": [
      "직장 옆 테두리가 조영되는 액체 모임(화살촉)",
      "배농관이 들어가 있다(저자 설명)"
     ],
     "answer": "게실 농양 — 큰 농양·안정이면 경피 배농",
     "caption": "「Admission day 5, Axial CECT in portal venous phase. Cope drainage catheter in situ. Within the pelvis adjacent to the right side of the rectum, there is a 4 × 6 cm abscess and on the left side of the pelvis there is a 2.4 cm abscess (white arrowheads). Uterus–white arrows.」 — Colosalpingeal fistula with pneumosalpinx secondary to diverticular disease",
     "conceptId": "cn.gs.diverticular-abscess.percutaneous-drainage",
     "qid": "",
     "credit": "Colosalpingeal fistula with pneumosalpinx secondary to diverticular disease. Radiol Case Rep. 2026 Jul 7;21(10):4419–25. doi: 10.1016/j.radcr.2026.06.017 (CC BY) — Fig. 4",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13356615/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0865.jpg",
     "modality": "ENDOSCOPY",
     "title": "소화기 — 반복되는 가슴쓰림과 신물",
     "findings": "내시경에서 위식도 접합부에서 위쪽으로 뻗는 붉은 선상의 점막 결손(미란)이 여러 개 있고 일부는 5 mm 이상이지만 점막 주름 사이로 서로 이어지지 않는다 — LA 분류 B 등급 역류성 식도염이다. 전형적인 가슴쓰림·신물에 경고 증상(연하곤란·체중 감소·출혈·빈혈)이 없다. 미란성 식도염의 일차 치료는 표준 용량 양성자펌프억제제 8주이며, 생활 습관 교정(체중 감량, 취침 전 식사 피하기, 침대 머리 높이기)을 함께 한다.",
     "look": [],
     "answer": "양성자펌프억제제 8주 투여",
     "caption": "상부위장관 내시경 사진 — 화면 네 귀퉁이의 장비 글자만 잘라냄 (HyperKvasir, CC BY 4.0 — 늘이기·색보정 없음) ※ 원 자료에 나이·성별·병력이 공개되어 있지 않아 발문의 나이·성별·임상 상황은 문항 구성을 위해 임의로 정했다 — 영상 소견은 원 자료 그대로",
     "conceptId": "",
     "qid": "imaging-2026-0865",
     "credit": "HyperKvasir (OSF, CC BY 4.0) · 1b0e781f-e2a4-440d-804c-fe8dd3a3f541.jpg",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://osf.io/mh9sj/files/osfstorage/5dfbdbeea95d73000a3aa9b4",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0565.jpg",
     "modality": "ENDOSCOPY",
     "title": "소화기 — 오래된 가슴쓰림으로 받은 상부 내시경",
     "findings": "The photograph shows salmon-colored mucosa extending above the gastroesophageal junction as a short tongue into the paler squamous lining, without ulcer or nodule. This appearance suggests Barrett esophagus, but the diagnosis requires histologic confirmation of intestinal metaplasia with goblet cells. Biopsies are taken from the abnormal segment (four-quadrant biopsies every 1-2 cm, plus any visible lesion), and a proton pump inhibitor is given for reflux and to allow accurate grading of dysplasia. Histology then sets surveillance or endoscopic therapy.",
     "look": [],
     "answer": "Mucosal biopsies and a daily proton pump inhibitor",
     "caption": "Upper endoscopic photograph as provided by the dataset, downscaled only (HyperKvasir, OSF, CC BY 4.0; no cropping or color adjustment) ※ The clinical scenario in the stem is an authoring assumption — the source dataset has no age or clinical history",
     "conceptId": "",
     "qid": "imaging-2026-0565",
     "credit": "HyperKvasir (OSF, CC BY 4.0) · 237b6b27-a102-46b7-9aa5-ba99c7bcb6c7.jpg",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://osf.io/mh9sj/files/osfstorage/5dfbc739fad251000c6abf84",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0542.jpg",
     "modality": "ENDOSCOPY",
     "title": "소화기 — 선별 대장내시경에서 발견된 용종",
     "findings": "The photograph shows a round, smooth-surfaced, semipedunculated polyp rising from otherwise normal colonic mucosa, without ulceration, central depression, or spontaneous bleeding. The appearance alone cannot tell an adenoma from a hyperplastic polyp, and adenomas are the precursor of most colorectal cancers, so the polyp should be removed endoscopically during the same colonoscopy and sent for histology; the surveillance interval is then set by the pathology.",
     "look": [],
     "answer": "Endoscopic polypectomy with histologic examination",
     "caption": "Colonoscopic photograph as provided by the dataset, downscaled only (HyperKvasir, OSF, CC BY 4.0; no cropping or color adjustment) ※ The clinical scenario in the stem is an authoring assumption — the source dataset has no age or clinical history",
     "conceptId": "",
     "qid": "imaging-2026-0542",
     "credit": "HyperKvasir (OSF, CC BY 4.0) · ebecb670-0071-4a53-ae55-bc1df538e0ca.jpg",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://osf.io/mh9sj/files/osfstorage/5dfbe7c50236b8000973f1e4",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.uro.kidney-rcc-trauma",
   "title": "신세포암(RCC) 극별 · 신정맥/IVC 혈전 TNM 3D & 복부대동맥류",
   "en": "Renal Cell Carcinoma — Pole/Hilar Sites & T1–T4/IVC Thrombus Staging",
   "category": "lesion",
   "area": "배 · 배안 · 콩팥",
   "scene": "zanat-abdomen",
   "sceneTitle": "배안 · 배벽 — 그물막 · 쓸개관 · 배벽근육",
   "parts": [
    "left-kidney",
    "right-kidney",
    "abdominal-aorta"
   ],
   "partLabels": [
    "Left kidney (왼콩팥)",
    "Right kidney (오른콩팥)",
    "Abdominal aorta (배대동맥)"
   ],
   "riskParts": [
    "left-renal-vein",
    "right-renal-vein",
    "inferior-vena-cava-abdominal-part",
    "left-renal-artery",
    "left-ureter"
   ],
   "riskLabels": [
    "Left renal vein (왼콩팥정맥)",
    "Right renal vein (오른콩팥정맥)",
    "Inferior vena cava (abdominal part) (아래대정맥)",
    "Left renal artery (왼콩팥동맥)",
    "Left ureter (왼요관)"
   ],
   "marker": {
    "part": "left-kidney",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "kind": "lesion"
   },
   "model3d": {
    "type": "tissue_remodel",
    "part": "left-kidney",
    "rel": [
     -0.15,
     0.58,
     0.0
    ],
    "radius": 0.3,
    "style": "infiltrative_cancer",
    "edema": true,
    "translucentHost": true
   },
   "surgical": {
    "kind": "resection_wedge",
    "label": "부분/근치 신장절제술 & IVC 종양혈전 제거술(Thrombectomy)",
    "note": "Stage I T1은 신동맥 일시 차단 하 부분 신절제, Stage III 신정맥·IVC 혈전은 혈관 겸자 차단 후 혈전 제거를 병행합니다.",
    "part": "left-kidney",
    "rel": [
     -0.15,
     0.58,
     0.0
    ],
    "posture": "lateral",
    "radius": 0.48,
    "steps": [
     "신문부(renal hilum) 박리 후 신동맥·신정맥·IVC 혈관 테이프 확보",
     "Stage I T1: 정상 신실질 보존 쐐기 부분절제 / Stage II+: Gerota 근막 포함 근치 절제",
     "Stage III T3b: IVC 정맥절개 후 종양혈전 일괄 적출 및 4-0 프롤린 봉합"
    ]
   },
   "blender": null,
   "staging": {
    "sites": [
     {
      "id": "l-upper",
      "label": "좌신 상극 (L Upper pole)",
      "en": "Left upper pole",
      "part": "left-kidney",
      "partLabel": "Left kidney (왼콩팥)",
      "rel": [
       -0.1,
       0.78,
       0.0
      ],
      "surgical_note": "좌측 부신 인접 상극 종괴 — 부분절제 시 상극 분지동맥 선택 차단 고려"
     },
     {
      "id": "l-lower",
      "label": "좌신 하극 (L Lower pole)",
      "en": "Left lower pole",
      "part": "left-kidney",
      "partLabel": "Left kidney (왼콩팥)",
      "rel": [
       0.05,
       0.24,
       0.0
      ],
      "surgical_note": "요관·생식선정맥 인접 하극 병변 — 요관 손상 회피 후 부분절제 유리"
     },
     {
      "id": "r-upper",
      "label": "우신 상극 (R Upper pole)",
      "en": "Right upper pole",
      "part": "right-kidney",
      "partLabel": "Right kidney (오른콩팥)",
      "rel": [
       0.1,
       0.78,
       0.0
      ],
      "surgical_note": "간 우엽·우부신 인접 — 우신정맥이 짧아 IVC 이행 평가가 중요"
     },
     {
      "id": "r-hilar",
      "label": "우신 문부 (R Mid-hilar)",
      "en": "Right mid-hilar",
      "part": "right-kidney",
      "partLabel": "Right kidney (오른콩팥)",
      "rel": [
       0.0,
       0.5,
       0.05
      ],
      "surgical_note": "중심 신동(renal sinus)·신우 인접 — 근치 신적출 또는 고난도 로봇 부분절제"
     }
    ],
    "stages": [
     {
      "id": "s1",
      "label": "Stage I (T1 ≤7cm)",
      "tnm": "T1a/b N0 M0",
      "summary": "신피막 내 7 cm 이하 국한 종괴로 신장 기능 보존 부분절제술(PN) 표준 적응입니다.",
      "radius_scale": 0.78,
      "invade_parts": [],
      "invadeLabels": [],
      "thrombus_parts": [],
      "thrombusLabels": [],
      "node_parts": [],
      "nodeLabels": [],
      "met_parts": [],
      "metLabels": [],
      "surgical_note": "신원보존 부분 신장절제술(Partial nephrectomy) — 5년 생존율 >90%."
     },
     {
      "id": "s2",
      "label": "Stage II (T2 >7cm)",
      "tnm": "T2 N0 M0",
      "summary": "7 cm 초과 대형 종양이나 아직 Gerota 근막 내 신실질에 국한된 단계입니다.",
      "radius_scale": 1.15,
      "invade_parts": [],
      "invadeLabels": [],
      "thrombus_parts": [],
      "thrombusLabels": [],
      "node_parts": [],
      "nodeLabels": [],
      "met_parts": [],
      "metLabels": [],
      "surgical_note": "근치적 신장절제술(Radical nephrectomy) 우선 고려."
     },
     {
      "id": "s3",
      "label": "Stage III (신정맥·IVC 혈전)",
      "tnm": "T3a/b N1 M0",
      "summary": "신정맥(renal vein) 및 아래대정맥(IVC) 내 종양혈전이 자라 올라가고 대동맥주위 림프절을 침범한 T3 병기입니다.",
      "radius_scale": 1.38,
      "invade_parts": [],
      "invadeLabels": [],
      "thrombus_parts": [
       "left-renal-vein",
       "right-renal-vein",
       "inferior-vena-cava-abdominal-part"
      ],
      "thrombusLabels": [
       "Left renal vein (왼콩팥정맥)",
       "Right renal vein (오른콩팥정맥)",
       "Inferior vena cava (abdominal part) (아래대정맥)"
      ],
      "node_parts": [
       "intermediate-lumbar-nodes",
       "lateral-aortic-nodes"
      ],
      "nodeLabels": [
       "Intermediate lumbar nodes (중간허리림프절)",
       "Lateral aortic nodes (가쪽대동맥림프절)"
      ],
      "met_parts": [],
      "metLabels": [],
      "surgical_note": "근치적 신적출 + IVC 정맥절개 종양혈전 제거술(흉부/간정맥 상방 시 심폐우회 협진)."
     },
     {
      "id": "s4",
      "label": "Stage IV (T4 부신·M1)",
      "tnm": "T4 / M1",
      "summary": "Gerota 근막 넘어 부신(suprarenal gland) 직접 침윤, IVC 혈전, 대정맥주위 림프절 및 간/췌장 원격전이가 동반됩니다.",
      "radius_scale": 1.56,
      "invade_parts": [
       "left-suprarenal-gland",
       "right-suprarenal-gland"
      ],
      "invadeLabels": [
       "Left suprarenal gland (왼부신)",
       "Right suprarenal gland (오른부신)"
      ],
      "thrombus_parts": [
       "left-renal-vein",
       "inferior-vena-cava-abdominal-part"
      ],
      "thrombusLabels": [
       "Left renal vein (왼콩팥정맥)",
       "Inferior vena cava (abdominal part) (아래대정맥)"
      ],
      "node_parts": [
       "lateral-aortic-nodes",
       "precaval-nodes",
       "retrocaval-nodes"
      ],
      "nodeLabels": [
       "Lateral aortic nodes (가쪽대동맥림프절)",
       "Precaval nodes (대정맥앞림프절)",
       "Retrocaval nodes (대정맥뒤림프절)"
      ],
      "met_parts": [
       "liver",
       "pancreas"
      ],
      "metLabels": [
       "Liver (간)",
       "Pancreas (이자)"
      ],
      "surgical_note": "면역항암·VEGF TKI 병합(pembro+axi, nivo+ipi 등) 중심; 선별적 세포감소 신적출 고려."
     }
    ]
   },
   "summary": "콩팥 겉질의 조영증강 고형 종괴(RCC)는 극 위치와 TNM 병기(신정맥/IVC 혈전·부신 침범·대동맥주위 림프절)에 따라 부분 vs 근치+혈전제거 vs 전신 면역/표적 치료가 나뉩니다. 신하 복부대동맥류 ≥5.5 cm는 EVAR/개복 교정 대상입니다.",
   "keySigns": [
    "동맥기 조영 CT에서 콩팥 실질 내 불균일 조영증강 종괴 · 신정맥/IVC 충만결손(종양혈전)",
    "콩팥동맥 아래쪽 배대동맥 직경 ≥ 5.5 cm 또는 급격 증가 시 복부대동맥류 교정"
   ],
   "concepts": [
    {
     "id": "cn.gs.abdominal-aortic-aneurysm.repair-threshold",
     "title": "복부대동맥류 — 무증상은 지름·성별, 증상은 크기 무관"
    }
   ],
   "media": [
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0840.png",
     "modality": "CT",
     "title": "신장·비뇨 — 육안적 혈뇨와 옆구리 통증",
     "findings": "CT 에서 왼쪽 신장에서 바깥으로 자라는 크고(9 cm) 불균일하게 조영되는 고형 종괴가 있고 내부에 조영되지 않는 괴사 부위가 있으며 지방은 보이지 않는다. 조영되는 고형 신장 종괴는 대부분 신세포암이다. 정맥 혈전·림프절·폐 전이가 없어 국한된 T2 병기다. 영상이 전형적인 큰 고형 종괴는 생검 결과와 관계없이 절제해야 하므로 생검이 치료를 바꾸지 않는다 — 근치적 신절제술이 치료다. 반대쪽 신장과 신기능이 정상이라 한쪽 신장을 모두 떼어도 된다.",
     "look": [],
     "answer": "근치적 신절제술",
     "caption": "조영증강 복부 CT 동맥기 축상면 1장, 연부조직 창, 표준 표시 방향 (TCIA, CC BY 3.0 — 크롭·보정·분할 표시 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0840",
     "credit": "The Cancer Imaging Archive (CC BY 3.0) · KiTS-00012",
     "license": "Creative Commons Attribution 3.0 Unported",
     "url": "https://nbia.cancerimagingarchive.net/viewer/?series=1.3.6.1.4.1.14519.5.2.1.6919.4624.187059680546581923288391608524",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0870.png",
     "modality": "CT",
     "title": "신장·비뇨 — 옆구리 덩이와 육안적 혈뇨",
     "findings": "CT 에서 왼쪽 신장에서 자라난 약 9 cm 의 고형 종괴가 불균일하게 조영되고 가운데에 괴사성 저음영이 있으며 지방 음영이 없다. 흡연하는 중년의 옆구리 덩이·육안적 혈뇨와 함께 신세포암(가장 흔한 아형은 투명세포암)이다. 투명세포 신세포암은 혈관이 풍부해 동맥기에 강하게, 불균일하게 조영되고 커지면 가운데가 괴사한다.",
     "look": [],
     "answer": "신세포암",
     "caption": "조영증강 복부 CT 동맥기 축상면 1장, 연부조직 창 (TCIA, CC BY 3.0 — 크롭·보정·분할 표시 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0870",
     "credit": "The Cancer Imaging Archive (CC BY 3.0) · KiTS-00107",
     "license": "Creative Commons Attribution 3.0 Unported",
     "url": "https://nbia.cancerimagingarchive.net/viewer/?series=1.3.6.1.4.1.14519.5.2.1.6919.4624.192467578275811907442514019163",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0765.png",
     "modality": "CT",
     "title": "외과계 — 검진에서 발견된 콩팥 고형 종괴",
     "findings": "CT 에서 왼쪽 콩팥에서 생긴 둥근 고형 종괴가 콩팥 피질보다 강하고 불균질하게 조영 증강되며 지방 음영이 없다. 조영 증강되는 고형 콩팥 종괴는 신세포암을 먼저 생각하고 수술로 떼어 조직을 확인한다. 전이가 없는 6 cm 종괴(T1b)이고 고혈압·당뇨로 신기능을 아껴야 하므로, 기술적으로 가능하면 콩팥을 남기는 부분 신절제술이 우선이다.",
     "look": [],
     "answer": "부분 신절제술",
     "caption": "조영증강 복부 CT, 동맥기 축상 단면 1장, 연부조직 창, 표준 표시 방향 (TCIA, CC BY 3.0 — 크롭·보정·분할 표시 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0765",
     "credit": "The Cancer Imaging Archive (CC BY 3.0) · KiTS-00202",
     "license": "Creative Commons Attribution 3.0 Unported",
     "url": "https://nbia.cancerimagingarchive.net/viewer/?series=1.3.6.1.4.1.14519.5.2.1.6919.4624.257059249056126220967076534005",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0540.png",
     "modality": "CT",
     "title": "신장·비뇨 — 우연히 발견된 신장 고형 종괴의 조영 CT",
     "findings": "The CT shows a round, solid mass about 4 cm in the mid portion of the right kidney that enhances heterogeneously and expands the renal contour; the left kidney is normal. A solid, enhancing renal mass without macroscopic fat is renal cell carcinoma until proved otherwise — 80-90% of such masses are malignant. In this patient, surgical pathology confirmed renal cell carcinoma (chromophobe type, pT1b).",
     "look": [],
     "answer": "Renal cell carcinoma",
     "caption": "Contrast-enhanced abdominal CT, arterial phase, single axial image, soft-tissue window, standard display orientation (TCIA, CC BY 3.0; no cropping, adjustment, or segmentation overlay)",
     "conceptId": "",
     "qid": "imaging-2026-0540",
     "credit": "The Cancer Imaging Archive (CC BY 3.0) · KiTS-00013",
     "license": "Creative Commons Attribution 3.0 Unported",
     "url": "https://nbia.cancerimagingarchive.net/viewer/?series=1.3.6.1.4.1.14519.5.2.1.6919.4624.116611286563714520615276995338",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0282.jpg",
     "modality": "CT",
     "title": "외과계 — 옆구리 둔상 뒤 육안적 혈뇨와 안정된 활력징후",
     "findings": "CT 에서 오른쪽 콩팥이 여러 조각으로 갈라지고 콩팥 둘레와 후복막에 넓은 혈종이 있다(고등급 둔상 콩팥 손상). 그러나 정질액 1 L 에 혈압이 회복되어 6시간 동안 유지되고 혈색소도 거의 떨어지지 않았으며 조영제 혈관외 유출이 없다. 혈역학이 안정된 둔상 콩팥 손상은 등급과 관계없이 비수술적 관찰(침상 안정·활력징후·연속 혈색소 측정)이 원칙이다.",
     "look": [],
     "answer": "침상 안정과 연속 혈색소 측정",
     "caption": "조영증강 복부 CT 축상면, R·P 표지와 화살표는 원 그림의 것 — 출판된 증례 그림 한 컷 그대로 (PMC Open Access Subset, CC BY — 크롭·보정 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0282",
     "credit": "Conservatively Managed Grade V Blunt Renal Injury. Cureus. 2025 Nov 20;17(11):e97369. doi: 10.7759/cureus.97369 (CC BY) — Figure 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12718121/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0918.png",
     "modality": "CT",
     "title": "신장·비뇨 — 우연히 발견된 신장 종괴",
     "findings": "CT 에서 한쪽 신장을 거의 대신할 만큼 큰(10 cm 이상) 불균일하게 조영되는 고형 종괴가 있다. 반대쪽 신장은 정상이다. 조영되는 고형 신장 종괴는 대부분 신세포암이고, 전이가 없는 국한성 종양이며 크기가 커서(7 cm 초과, T2) 부분절제가 어렵다 — 근치적 신장절제술이 진단과 치료를 함께 한다. 반대쪽 신장 기능이 정상이라 한쪽을 떼어도 된다.",
     "look": [],
     "answer": "근치적 신장절제술",
     "caption": "조영증강 복부 CT, 축상 단면 1장, 연부조직 창 (TCIA, CC BY 3.0 — 크롭·보정·분할 표시 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0918",
     "credit": "The Cancer Imaging Archive (CC BY 3.0) · KiTS-00181",
     "license": "Creative Commons Attribution 3.0 Unported",
     "url": "https://nbia.cancerimagingarchive.net/viewer/?series=1.3.6.1.4.1.14519.5.2.1.6919.4624.334085256695258417181273489436",
     "auto": true
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0817.png",
     "modality": "CT",
     "title": "신장·비뇨 — 검진에서 발견된 큰 콩팥 종괴의 병기 검사",
     "findings": "CT 에서 왼쪽 콩팥에서 바깥으로 자란 약 10 cm 의 불균질하게 조영 증강되는 고형 종괴가 있고 육안적 지방이 없다 — 혈관근지방종이 아닌 신세포암을 먼저 생각하며, 수술할 환자에게 생검은 필요 없다. 신세포암이 가장 흔히 전이하는 곳은 폐이므로 수술 전 병기 결정에 흉부 CT를 한다. 뼈 통증·ALP·칼슘이 정상이고 신경 증상이 없어 뼈스캔·뇌 MRI 는 필요 없다.",
     "look": [],
     "answer": "흉부 CT",
     "caption": "조영증강 복부 CT, 동맥기 축상 단면 1장, 연부조직 창, 표준 표시 방향 (TCIA, CC BY 3.0 — 크롭·보정·분할 표시 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0817",
     "credit": "The Cancer Imaging Archive (CC BY 3.0) · KiTS-00025",
     "license": "Creative Commons Attribution 3.0 Unported",
     "url": "https://nbia.cancerimagingarchive.net/viewer/?series=1.3.6.1.4.1.14519.5.2.1.6919.4624.861198396301824930873153074749",
     "auto": true
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0789.png",
     "modality": "CT",
     "title": "신장·비뇨 — 옆구리 통증과 높은 혈색소의 기전",
     "findings": "CT 에서 오른쪽 콩팥에서 생겨 신실질을 밀어내는 약 13 cm 의 큰 종괴가 있다 — 옆구리 통증·혈뇨와 함께 신세포암으로 보아야 한다. 여자에서 혈색소 18.1 g/dL 인데 에리스로포이에틴이 높고 산소포화도는 정상이며 백혈구·혈소판과 비장이 정상이다. 저산소 자극 없이 에리스로포이에틴이 높으므로 종양이 에리스로포이에틴을 만드는 부종양 적혈구증가증이다.",
     "look": [],
     "answer": "종양의 에리스로포이에틴 분비",
     "caption": "조영증강 복부 CT, 동맥기 축상 단면 1장, 연부조직 창, 표준 표시 방향 (TCIA, CC BY 3.0 — 크롭·보정·분할 표시 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0789",
     "credit": "The Cancer Imaging Archive (CC BY 3.0) · KiTS-00056",
     "license": "Creative Commons Attribution 3.0 Unported",
     "url": "https://nbia.cancerimagingarchive.net/viewer/?series=1.3.6.1.4.1.14519.5.2.1.6919.4624.492444591845205280171152909620",
     "auto": true
    }
   ]
  },
  {
   "id": "lesion.uro.bladder-rupture",
   "title": "복강내 방광 파열 (방광천장 파열 CT)",
   "en": "Intraperitoneal bladder rupture at the dome",
   "category": "lesion",
   "area": "골반 · 샅 · 생식기관",
   "scene": "hra-male-pelvis",
   "sceneTitle": "남성 방광 · 전립샘 · 정낭 · 요도",
   "parts": [
    "urinary-bladder-dome-hra-fundus-dome"
   ],
   "partLabels": [
    "Urinary bladder (dome; HRA: fundus, dome) (방광)"
   ],
   "riskParts": [
    "urinary-bladder-base-hra-fundus-base",
    "trigone-of-bladder"
   ],
   "riskLabels": [
    "Urinary bladder (base; HRA: fundus, base) (방광)",
    "Trigone of bladder (방광삼각)"
   ],
   "marker": {
    "part": "urinary-bladder-dome-hra-fundus-dome",
    "rel": [
     0.0,
     0.85,
     0.0
    ],
    "kind": "lesion"
   },
   "model3d": {
    "type": "rupture",
    "part": "urinary-bladder-dome-hra-fundus-dome",
    "rel": [
     0.0,
     0.85,
     0.0
    ],
    "offset": [
     0.0,
     0.35,
     0.0
    ],
    "radius": 0.34
   },
   "surgical": {
    "kind": "decompression_repair",
    "label": "복강내 방광 천장 2층 봉합술 (Two-layer Repair)",
    "note": "복막과 맞닿은 방광 천장 파열은 소변 복강 유출로 복막염이 생기므로 반드시 수술로 파열 부위를 확인하고 2층 흡수사 봉합 + 도뇨관 배액합니다.",
    "part": "urinary-bladder-dome-hra-fundus-dome",
    "rel": [
     0.0,
     0.85,
     0.0
    ],
    "axes": [
     [
      0.0,
      1.0,
      0.0
     ]
    ],
    "radius": 0.36,
    "steps": [
     "복강 내 유리 소변 세척 및 방광 천장 파열 가장자리 변연절제",
     "점막층–근육층(장막층) 흡수사 2층 연속·단속 봉합으로 방수 폐쇄",
     "유치도뇨관 거치 후 방광조영술로 누출 없음 확인 뒤 발관"
    ]
   },
   "blender": null,
   "staging": null,
   "summary": "충만한 방광 상태에서 하복부 둔상을 입으면 복막과 맞닿은 가장 약한 방광 천장(dome)이 찢어져 조영제·소변이 복강 내 장관 사이로 샙니다(복강내 파열 = 외과적 수술 봉합 필수).",
   "keySigns": [
    "방광조영 CT에서 방광 천장 결손 및 장관 사이로 퍼진 조영제(복막내)",
    "복막외 파열(도뇨관 배액)과 달리 복강내 파열은 반드시 수술적 봉합 필요"
   ],
   "concepts": [],
   "media": [
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0272.jpg",
     "modality": "CT",
     "title": "신장·비뇨 — 넘어진 뒤 복수와 크레아티닌 상승",
     "findings": "The CT shows a defect in the dome of the bladder wall with a large amount of free fluid around the bowel loops and in the pelvis. Ascitic fluid with a creatinine concentration far higher than serum is urine. A blow to a full bladder in an intoxicated man ruptures the dome, the weakest part covered by peritoneum, and urine leaks into the peritoneal cavity. The peritoneum reabsorbs urea and creatinine, raising serum values (pseudo-renal failure) even though the kidneys are normal. An intraperitoneal rupture does not heal with catheter drainage alone and requires operative repair.",
     "look": [],
     "answer": "Surgical repair of the bladder",
     "caption": "Contrast-enhanced coronal CT of the abdomen and pelvis — single-panel figure as published, arrow as in the original (PMC Open Access Subset, CC BY; no cropping or color adjustment)",
     "conceptId": "",
     "qid": "imaging-2026-0272",
     "credit": "Traumatic Intraperitoneal Bladder Rupture Presenting With Massive Ascites and Acute Kidney Injury Following a Ground-Level Fall. Cureus. 2025 Jul 8;17(7):e87550. doi: 10.7759/cureus.87550 (CC BY) — Figure 1",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12331415/",
     "auto": false
    }
   ]
  },
  {
   "id": "lesion.obgyn.uterus-ovary",
   "title": "자궁근종 MRI · 포상기태 · 난소 종양 · 성숙기형종",
   "en": "Uterine leiomyoma MRI, Hydatidiform mole & Ovarian teratoma/tumor",
   "category": "lesion",
   "area": "골반 · 샅 · 생식기관",
   "scene": "hra-female-pelvis",
   "sceneTitle": "여성 골반 · 자궁 · 자궁 인대 · 질 · 자궁동맥",
   "parts": [
    "body-of-uterus",
    "left-ovary"
   ],
   "partLabels": [
    "Body of uterus (자궁몸통)",
    "Left ovary (왼난소)"
   ],
   "riskParts": [
    "fundus-of-uterus",
    "cervix-of-uterus"
   ],
   "riskLabels": [
    "Fundus of uterus (자궁바닥)",
    "Cervix of uterus (자궁목)"
   ],
   "marker": {
    "part": "body-of-uterus",
    "rel": [
     0.0,
     0.5,
     0.0
    ],
    "kind": "lesion"
   },
   "model3d": {
    "type": "tissue_remodel",
    "part": "body-of-uterus",
    "rel": [
     0.05,
     0.55,
     0.0
    ],
    "radius": 0.35,
    "style": "infiltrative_cancer",
    "translucentHost": true
   },
   "surgical": {
    "kind": "resection_wedge",
    "label": "자궁근종절제술 (Myomectomy) 피막 박리 경계",
    "note": "임신 계획을 보존하는 경우 근종 거짓피막(pseudocapsule) 면을 따라 근종핵만 박리 절제한 뒤 자궁근층을 다층 봉합합니다.",
    "part": "body-of-uterus",
    "rel": [
     0.05,
     0.55,
     0.0
    ],
    "radius": 0.48,
    "steps": [
     "자궁 장막·근층 수직 절개 및 거짓피막 박리평면(cleavage plane) 확인",
     "영양 혈관 결찰하며 근종핵 완전 적출(점막하 접근 시 자궁내막 보존)",
     "자궁근층 다층 봉합으로 사강 제거 및 향후 임신 자궁파열 예방"
    ]
   },
   "blender": null,
   "staging": null,
   "summary": "점막하·근층내 자궁근종은 T2 MRI에서 경계 분명한 저신호 종괴로 월경과다·빈혈을 유발하며, 완전포상기태는 초음파 '눈보라/포도송이' 소견과 극심한 hCG 상승, 난소 성숙낭성기형종은 털·피지·석회화를 동반합니다.",
   "keySigns": [
    "T2 강조 골반 MRI에서 자궁근층 내 저신호 둥근 종괴와 자궁내막 압박(자궁근종)",
    "초음파 자궁강 내 다발성 무에코 소포('눈보라' 모양, 완전포상기태)"
   ],
   "concepts": [
    {
     "id": "cn.obgyn.hydatidiform-mole.diagnosis",
     "title": "포상기태 — 자궁 안이 찼고 β-hCG 가 높다"
    },
    {
     "id": "cn.path.ovarian-mature-cystic-teratoma.malignant-transformation-type",
     "title": "성숙낭성기형종 — 악성 변화는 편평 내막에서"
    }
   ],
   "media": [
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc13401662_figure3.jpg",
     "modality": "ULTRASOUND",
     "title": "포상기태 — 자궁 안이 찼고 β-hCG 가 높다",
     "findings": "완전포상기태 질식 초음파 — 자궁강을 채운 소포성 종괴",
     "look": [
      "화살표 사이 크기가 다른 작은 무에코 낭이 모인 벌집 모양",
      "태아·태낭이 보이지 않는다"
     ],
     "answer": "포상기태 — 자궁 안이 찼고 β-hCG 가 높다",
     "caption": "「Transvaginal ultrasoundTransvaginal ultrasound shows a vesicular mass in the cavum uteri, suggestive of a molar pregnancy, as shown between the arrows.」 — Complete Molar Pregnancy With Hyperthyroidism, High-Output Heart Failure and Peptoniphilus Species Bacteremia: A Case Report",
     "conceptId": "cn.obgyn.hydatidiform-mole.diagnosis",
     "qid": "",
     "credit": "Complete Molar Pregnancy With Hyperthyroidism, High-Output Heart Failure and Peptoniphilus Species Bacteremia: A Case Report. Cureus. 2026 Jun 25;18(6):e111523. doi: 10.7759/cureus.111523 (CC BY) — Figure 3",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13401662/",
     "auto": false
    },
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc13090612_figure3.jpg",
     "modality": "GROSS",
     "title": "포상기태 — 자궁 안이 찼고 β-hCG 가 높다",
     "findings": "포상기태 흡인 표본 — 포도송이 같은 수포성 융모",
     "look": [
      "투명한 작은 수포가 다발로 모인 모양(수포성 변성 융모)",
      "초음파의 무에코 낭이 이 수포에 해당한다"
     ],
     "answer": "포상기태 — 자궁 안이 찼고 β-hCG 가 높다",
     "caption": "「Intra-operative specimen showing products of conception with prominent hydropic villi.The image shows a translucent, grape-like vesicular architecture and characteristic honeycomb appearance.」 — Preeclampsia as the Presenting Symptom in Molar Pregnancy: A Case Report",
     "conceptId": "cn.obgyn.hydatidiform-mole.diagnosis",
     "qid": "",
     "credit": "Preeclampsia as the Presenting Symptom in Molar Pregnancy: A Case Report. Cureus. 2026 Mar 18;18(3):e105470. doi: 10.7759/cureus.105470 (CC BY) — Figure 3",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13090612/",
     "auto": false
    },
    {
     "kind": "concept",
     "src": "assets/figures/pmc-pmc12780604_figure2.jpg",
     "modality": "PHOTO",
     "title": "성숙낭성기형종 — 악성 변화는 편평 내막에서",
     "findings": "터진 난소 낭종(성숙낭성기형종) — 내강의 털·뼈 조각 덩어리",
     "look": [
      "위쪽 화살표 — 엉킨 털과 뼈 조각 덩어리",
      "별 — 열린 낭종 벽의 매끈한 안쪽 면"
     ],
     "answer": "성숙낭성기형종 — 악성 변화는 편평 내막에서",
     "caption": "「Ruptured right ovarian cyst (white star) containing hair and bone fragments (black arrow).」 — Unexpected Malignancy: Squamous Cell Carcinoma Arising in an Ovarian Mature Cystic Teratoma Diagnosed Postoperatively",
     "conceptId": "cn.path.ovarian-mature-cystic-teratoma.malignant-transformation-type",
     "qid": "",
     "credit": "Unexpected Malignancy: Squamous Cell Carcinoma Arising in an Ovarian Mature Cystic Teratoma Diagnosed Postoperatively. Cureus. 2025 Dec 8;17(12):e98775. doi: 10.7759/cureus.98775 (CC BY) — Figure 2",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12780604/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0892.png",
     "modality": "MR",
     "title": "부인과 — 월경량 과다와 빈혈의 골반 MRI",
     "findings": "T2 강조영상에서 자궁체부에 약 8 cm 의 둥근 종괴가 있고, 주변 근층과 경계가 뚜렷하며 내부가 근층보다 어두운(저신호) 소용돌이 모양이다. 종괴가 앞쪽 자궁강을 눌러 월경량 과다·철결핍 빈혈을, 방광을 눌러 빈뇨를 일으킨다. 경계가 뚜렷한 T2 저신호 자궁 종괴는 자궁근종의 전형이다.",
     "look": [],
     "answer": "자궁근종",
     "caption": "골반 MRI 시상면 T2 강조영상 1장, 화면 왼쪽 = 환자 앞쪽 (figshare, CC BY 4.0 — 크롭·보정·분할 표시 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0892",
     "credit": "Pan et al., figshare 23541312 (CC BY 4.0) · UMD_221129_147",
     "license": "Creative Commons Attribution 4.0 International",
     "url": "https://figshare.com/articles/dataset/UMD_zip/23541312",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0191.jpg",
     "modality": "MR",
     "title": "부인과 — 폐경 후 질 출혈과 난소 종괴",
     "findings": "The MRI shows a markedly thickened, high-signal endometrium surrounded by dark myometrium (arrow) — endometrial proliferation in a woman 14 years after menopause without hormone therapy. Together with breast tenderness and a solid ovarian mass, this points to an estrogen-secreting sex cord–stromal tumor. Adult granulosa cell tumor is the most common estrogen-producing ovarian tumor, typically in perimenopausal and postmenopausal women; up to half have endometrial hyperplasia and some have endometrial carcinoma.",
     "look": [],
     "answer": "Adult granulosa cell tumor",
     "caption": "Sagittal T2-weighted MRI of the pelvis — single-panel figure as published, arrow as in the original (PMC Open Access Subset, CC BY; no cropping or color change)",
     "conceptId": "",
     "qid": "imaging-2026-0191",
     "credit": "A Rare Case of Granulosa Cell Tumor Associated With Endometrial Carcinoma - A Case Report. Cureus. 2022 Nov 5;14(11):e31122. doi: 10.7759/cureus.31122 (CC BY) — Figure 2",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9721141/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0203.jpg",
     "modality": "ULTRASOUND",
     "title": "산과 — 무월경 뒤 질 출혈과 두근거림",
     "findings": "초음파에서 자궁강을 채운 고에코 종괴 안에 작은 낭성 공간이 벌집처럼 모여 있고(화살표) 태아는 보이지 않는다 — 완전포상기태다. β-hCG 가 85만으로 매우 높고, TSH 는 억제되었는데 유리 T4 가 높으며 안구돌출·갑상샘종이 없다. hCG 는 TSH 와 α 소단위가 같고 β 소단위·수용체 구조가 비슷해, 농도가 아주 높으면 TSH 수용체를 직접 자극한다. 기태 제거 뒤 hCG 가 떨어지면 갑상샘 기능도 정상화된다.",
     "look": [],
     "answer": "hCG 가 갑상샘자극호르몬 수용체를 자극한다",
     "caption": "질식 초음파 — 출판된 증례 그림 한 컷 그대로, 화살표·측정 표시는 원 그림의 것 (PMC Open Access Subset, CC BY — 크롭·보정 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0203",
     "credit": "Complete Molar Pregnancy With Hyperthyroidism, High-Output Heart Failure and Peptoniphilus Species Bacteremia: A Case Report. Cureus. 2026 Jun 25;18(6):e111523. doi: 10.7759/cureus.111523 (CC BY) — Figure 3",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13401662/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0262.jpg",
     "modality": "GROSS_PHOTO",
     "title": "부인과 — 임신 1삼분기에 시작된 고혈압과 흡입소파 검체",
     "findings": "The photograph shows numerous translucent, grape-like vesicles mixed with blood clot and no recognizable fetal tissue — hydropic chorionic villi of a hydatidiform mole. The uterus is much larger than dates (umbilicus at 13 weeks), beta-hCG is markedly increased and ultrasonography shows a multicystic intrauterine mass. Hypertension with proteinuria before 20 weeks of gestation in a woman who was normotensive a year earlier is preeclampsia occurring too early for an ordinary pregnancy; the classic explanation is a molar pregnancy, whose excess abnormal trophoblast drives the placental mechanism of preeclampsia ahead of schedule.",
     "look": [],
     "answer": "Hydatidiform mole",
     "caption": "Photograph of the evacuated uterine contents in a specimen container — single-panel figure as published (PMC Open Access Subset, CC BY; no cropping or color adjustment)",
     "conceptId": "",
     "qid": "imaging-2026-0262",
     "credit": "Preeclampsia as the Presenting Symptom in Molar Pregnancy: A Case Report. Cureus. 2026 Mar 18;18(3):e105470. doi: 10.7759/cureus.105470 (CC BY) — Figure 3",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13090612/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0193.jpg",
     "modality": "GROSS",
     "title": "병리·조직 — 폐경 후 큰 난소 낭종의 악성 변화",
     "findings": "The opened cyst (star) contains a mass of matted hair with bone fragments (arrow) — a mature cystic teratoma (dermoid cyst). Malignant transformation occurs in about 1–2 % of these tumors, mainly in postmenopausal women with large (>10 cm), rapidly growing cysts with a solid mural component. About 80 % of these malignancies are squamous cell carcinomas, arising from the squamous epithelium that lines the cyst.",
     "look": [],
     "answer": "Squamous cell carcinoma",
     "caption": "Photograph of the opened surgical specimen — single-panel figure as published, star and arrow as in the original (PMC Open Access Subset, CC BY; no cropping or color change)",
     "conceptId": "cn.path.ovarian-mature-cystic-teratoma.malignant-transformation-type",
     "qid": "imaging-2026-0193",
     "credit": "Unexpected Malignancy: Squamous Cell Carcinoma Arising in an Ovarian Mature Cystic Teratoma Diagnosed Postoperatively. Cureus. 2025 Dec 8;17(12):e98775. doi: 10.7759/cureus.98775 (CC BY) — Figure 2",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12780604/",
     "auto": false
    },
    {
     "kind": "imaging",
     "src": "assets/imaging/imaging-2026-0190.jpg",
     "modality": "CT",
     "title": "산과 — 포상기태 뒤 폐 결절과 상승하는 β-hCG",
     "findings": "그림에서 양폐에 경계가 매끈한 작은 결절이 여러 개 보인다(화살표) — 포상기태 뒤 β-hCG 가 3주 연속 오르므로 임신영양막종양(GTN)의 폐 전이이며 FIGO III 기다. 치료는 병기가 아니라 WHO 위험점수로 정한다: 나이 40세 미만 0, 선행 임신 포상기태 0, 간격 4개월 미만 0, 치료 전 hCG 10³~10⁴ 1, 최대 종양 3 cm 미만 0, 전이 부위 폐 0, 전이 수 1~4개 1, 이전 항암 실패 0 → 합계 2점, 저위험이다. 저위험 GTN 은 메토트렉세이트(또는 악티노마이신 D) 단독요법이 표준이고 완치율이 거의 100 %다.",
     "look": [],
     "answer": "메토트렉세이트 단독 항암화학요법",
     "caption": "흉부 CT 축상면 폐창 — 출판된 증례 그림 한 컷 그대로, 화살표는 원 그림의 것 (PMC Open Access Subset, CC BY — 크롭·보정 없음)",
     "conceptId": "",
     "qid": "imaging-2026-0190",
     "credit": "Rapid Progression of Molar Pregnancy to Choriocarcinoma With Pulmonary Metastases. Cureus. 2025 May 4;17(5):e83452. doi: 10.7759/cureus.83452 (CC BY) — Figure 2",
     "license": "CC BY",
     "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12133212/",
     "auto": true
    }
   ]
  }
 ],
 "byScene": {
  "o3d-upper-limb": [
   "lesion.ortho.shoulder-axillary",
   "lesion.ortho.supracondylar-humerus",
   "lesion.ortho.forearm-both-bone"
  ],
  "o3d-hand": [
   "lesion.ortho.distal-radius-physeal",
   "lesion.ortho.distal-radius-torus",
   "lesion.ortho.scaphoid-fracture",
   "lesion.ortho.distal-radius-gct",
   "lesion.rheum.wrist-cppd-ra"
  ],
  "zanat-spine": [
   "lesion.ortho.atlas-jefferson",
   "lesion.ortho.odontoid-c2",
   "lesion.ortho.c1c2-subluxation",
   "lesion.ortho.thoracolumbar-fracture",
   "lesion.neuro.lumbar-disc-herniation",
   "lesion.ortho.scoliosis"
  ],
  "o3d-lower-joints": [
   "lesion.rheum.sacroiliitis",
   "lesion.ortho.scfe"
  ],
  "o3d-gluteal-thigh": [
   "lesion.ortho.femoral-neck-fracture",
   "lesion.ortho.hip-dislocation"
  ],
  "o3d-leg-foot": [
   "lesion.ortho.tibia-fracture"
  ],
  "head-orbit": [
   "lesion.ophth.orbital-blowout"
  ],
  "zanat-head-unified": [
   "lesion.neuro.skull-base-cn",
   "lesion.neuro.pituitary-sellar"
  ],
  "brain": [
   "lesion.neuro.stroke-mca-pca",
   "lesion.neuro.glioblastoma-ms"
  ],
  "hra-eye": [
   "lesion.ophth.retinal-vascular-disc",
   "lesion.ophth.anterior-segment"
  ],
  "hra-larynx": [
   "lesion.ent.larynx-tonsil"
  ],
  "thorax-postmed": [
   "lesion.cardio.aortic-dissection",
   "lesion.pulm.pulmonary-embolism",
   "lesion.pulm.thorax-trauma-parenchyma"
  ],
  "heart": [
   "lesion.cardio.myocarditis-tamponade-coronary"
  ],
  "zanat-thorax": [
   "lesion.pulm.lung-cancer-staging"
  ],
  "hra-breast": [
   "lesion.gs.breast-lesions"
  ],
  "zanat-shoulder-chest": [
   "lesion.gs.breast-axillary-staging"
  ],
  "abdomen-viscera": [
   "lesion.gs.gallbladder-cholecystitis"
  ],
  "zanat-abdomen": [
   "lesion.gi.liver-hcc",
   "lesion.gi.pyloric-esophagus-colon",
   "lesion.uro.kidney-rcc-trauma"
  ],
  "hra-male-pelvis": [
   "lesion.uro.bladder-rupture"
  ],
  "hra-female-pelvis": [
   "lesion.obgyn.uterus-ovary"
  ]
 },
 "byConcept": {
  "cn.ortho.salter-harris-ii.healing-callus-cast": [
   {
    "id": "lesion.ortho.distal-radius-physeal",
    "scene": "o3d-hand",
    "title": "소아 원위 노뼈 성장판 골절 (Salter-Harris II형 · 치유 가골)",
    "category": "fracture"
   },
   {
    "id": "lesion.rheum.wrist-cppd-ra",
    "scene": "o3d-hand",
    "title": "손목 삼각섬유연골(TFCC) 석회화 · 류마티스 관절염 변형",
    "category": "lesion"
   }
  ],
  "cn.histo.growth-plate.hypertrophic-zone-fracture-plane": [
   {
    "id": "lesion.ortho.distal-radius-physeal",
    "scene": "o3d-hand",
    "title": "소아 원위 노뼈 성장판 골절 (Salter-Harris II형 · 치유 가골)",
    "category": "fracture"
   }
  ],
  "cn.ortho.torus-fracture.splint-no-reduction": [
   {
    "id": "lesion.ortho.distal-radius-torus",
    "scene": "o3d-hand",
    "title": "소아 원위 노뼈 융기 · 골간단 골절 (Torus / Buckle)",
    "category": "fracture"
   }
  ],
  "cn.ortho.scaphoid-fracture.occult-imaging": [
   {
    "id": "lesion.ortho.scaphoid-fracture",
    "scene": "o3d-hand",
    "title": "손배뼈(주상골) 골절 (해부학적 코담배갑 압통)",
    "category": "fracture"
   }
  ],
  "cn.rheum.cppd.crystal-diagnosis": [
   {
    "id": "lesion.rheum.wrist-cppd-ra",
    "scene": "o3d-hand",
    "title": "손목 삼각섬유연골(TFCC) 석회화 · 류마티스 관절염 변형",
    "category": "lesion"
   }
  ],
  "cn.ortho.atlas-burst-fracture.mechanism": [
   {
    "id": "lesion.ortho.atlas-jefferson",
    "scene": "zanat-spine",
    "title": "고리뼈(C1) 제퍼슨 파열 골절 (축방향 압박)",
    "category": "fracture"
   }
  ],
  "cn.ortho.odontoid-fracture.diagnosis": [
   {
    "id": "lesion.ortho.odontoid-c2",
    "scene": "zanat-spine",
    "title": "중쇠뼈(C2) 치아돌기 II형 골절 · 과신전 손상",
    "category": "fracture"
   }
  ],
  "cn.ortho.atlantoaxial-rotatory-subluxation.diagnosis": [
   {
    "id": "lesion.ortho.c1c2-subluxation",
    "scene": "zanat-spine",
    "title": "환추축추 회전 아탈구 · 고리뒤통수 탈구",
    "category": "dislocation"
   }
  ],
  "cn.ortho.craniocervical-dislocation.no-traction-fusion": [
   {
    "id": "lesion.ortho.c1c2-subluxation",
    "scene": "zanat-spine",
    "title": "환추축추 회전 아탈구 · 고리뒤통수 탈구",
    "category": "dislocation"
   }
  ],
  "cn.ortho.axial-spondyloarthritis.sacroiliac-mri": [
   {
    "id": "lesion.rheum.sacroiliitis",
    "scene": "o3d-lower-joints",
    "title": "축성 척추관절염 — 엉치엉덩관절염 (천장관절염)",
    "category": "lesion"
   }
  ],
  "cn.rheum.axial-spa.nsaid-failure-biologic": [
   {
    "id": "lesion.rheum.sacroiliitis",
    "scene": "o3d-lower-joints",
    "title": "축성 척추관절염 — 엉치엉덩관절염 (천장관절염)",
    "category": "lesion"
   }
  ],
  "cn.ortho.femoral-neck-fracture.arthroplasty-rationale": [
   {
    "id": "lesion.ortho.femoral-neck-fracture",
    "scene": "o3d-gluteal-thigh",
    "title": "대퇴경부(골두하) 골절 (대퇴골두 무혈성괴사 위험)",
    "category": "fracture"
   }
  ],
  "cn.ortho.scfe.adolescent-limp-diagnosis": [
   {
    "id": "lesion.ortho.scfe",
    "scene": "o3d-lower-joints",
    "title": "대퇴골두골단분리증 (SCFE)",
    "category": "dislocation"
   }
  ],
  "cn.ortho.scfe.in-situ-fixation": [
   {
    "id": "lesion.ortho.scfe",
    "scene": "o3d-lower-joints",
    "title": "대퇴골두골단분리증 (SCFE)",
    "category": "dislocation"
   }
  ],
  "cn.neuro.glioblastoma.ring-enhancing-diagnosis": [
   {
    "id": "lesion.neuro.glioblastoma-ms",
    "scene": "brain",
    "title": "교모세포종(GBM) 부위·진행 3D & 다발경화증 MRI",
    "category": "lesion"
   }
  ],
  "cn.neuro.multiple-sclerosis.dissemination-diagnosis": [
   {
    "id": "lesion.neuro.glioblastoma-ms",
    "scene": "brain",
    "title": "교모세포종(GBM) 부위·진행 3D & 다발경화증 MRI",
    "category": "lesion"
   }
  ],
  "cn.ophth.crao.arteritic-workup": [
   {
    "id": "lesion.ophth.retinal-vascular-disc",
    "scene": "hra-eye",
    "title": "망막혈관폐쇄(CRAO · CRVO) · 유두부종 · 당뇨망막병증 · 황반변성",
    "category": "vascular"
   }
  ],
  "cn.ophth.crvo.neovascular-glaucoma-risk": [
   {
    "id": "lesion.ophth.retinal-vascular-disc",
    "scene": "hra-eye",
    "title": "망막혈관폐쇄(CRAO · CRVO) · 유두부종 · 당뇨망막병증 · 황반변성",
    "category": "vascular"
   }
  ],
  "cn.neuro.idiopathic-intracranial-hypertension.acetazolamide": [
   {
    "id": "lesion.ophth.retinal-vascular-disc",
    "scene": "hra-eye",
    "title": "망막혈관폐쇄(CRAO · CRVO) · 유두부종 · 당뇨망막병증 · 황반변성",
    "category": "vascular"
   }
  ],
  "cn.ophth.postop-endophthalmitis.tap-inject-vs-vitrectomy": [
   {
    "id": "lesion.ophth.anterior-segment",
    "scene": "hra-eye",
    "title": "수술 후 안내염(전방축농) · 안구내 금속 이물",
    "category": "lesion"
   }
  ],
  "cn.cardio.aortic-dissection.impulse-control-first": [
   {
    "id": "lesion.cardio.aortic-dissection",
    "scene": "thorax-postmed",
    "title": "급성 대동맥박리 · 외상성 대동맥 손상",
    "category": "vascular"
   }
  ],
  "cn.pulm.pulmonary-embolism.high-risk-reperfusion": [
   {
    "id": "lesion.pulm.pulmonary-embolism",
    "scene": "thorax-postmed",
    "title": "안장 폐색전증 · 우심실 부담 (CT 폐동맥조영)",
    "category": "vascular"
   }
  ],
  "cn.pulm.pulmonary-embolism.intermediate-high-risk-management": [
   {
    "id": "lesion.pulm.pulmonary-embolism",
    "scene": "thorax-postmed",
    "title": "안장 폐색전증 · 우심실 부담 (CT 폐동맥조영)",
    "category": "vascular"
   }
  ],
  "cn.cardio.cardiac-mri-lge.pattern-etiology": [
   {
    "id": "lesion.cardio.myocarditis-tamponade-coronary",
    "scene": "heart",
    "title": "심근염 LGE · 심장압전 · 가와사키 관상동맥류",
    "category": "vascular"
   }
  ],
  "cn.peds.kawasaki.acute-ivig": [
   {
    "id": "lesion.cardio.myocarditis-tamponade-coronary",
    "scene": "heart",
    "title": "심근염 LGE · 심장압전 · 가와사키 관상동맥류",
    "category": "vascular"
   }
  ],
  "cn.em.ards.lung-protective-ventilation": [
   {
    "id": "lesion.pulm.thorax-trauma-parenchyma",
    "scene": "thorax-postmed",
    "title": "혈기흉 · 가로막 파열 · ARDS · 폐결절 · 기도이물",
    "category": "lesion"
   }
  ],
  "cn.pulm.hypersensitivity-pneumonitis.exposure-bal-diagnosis": [
   {
    "id": "lesion.pulm.thorax-trauma-parenchyma",
    "scene": "thorax-postmed",
    "title": "혈기흉 · 가로막 파열 · ARDS · 폐결절 · 기도이물",
    "category": "lesion"
   },
   {
    "id": "lesion.pulm.lung-cancer-staging",
    "scene": "zanat-thorax",
    "title": "폐암 5엽 발생 · TNM 병기(N1–N3 · 종격동/SVC 침범) 3D 시뮬레이션",
    "category": "lesion"
   }
  ],
  "cn.pulm.chest-ct-anatomy.diaphragm-level-structures": [
   {
    "id": "lesion.pulm.thorax-trauma-parenchyma",
    "scene": "thorax-postmed",
    "title": "혈기흉 · 가로막 파열 · ARDS · 폐결절 · 기도이물",
    "category": "lesion"
   }
  ],
  "cn.path.ovarian-mature-cystic-teratoma.malignant-transformation-type": [
   {
    "id": "lesion.pulm.lung-cancer-staging",
    "scene": "zanat-thorax",
    "title": "폐암 5엽 발생 · TNM 병기(N1–N3 · 종격동/SVC 침범) 3D 시뮬레이션",
    "category": "lesion"
   },
   {
    "id": "lesion.obgyn.uterus-ovary",
    "scene": "hra-female-pelvis",
    "title": "자궁근종 MRI · 포상기태 · 난소 종양 · 성숙기형종",
    "category": "lesion"
   }
  ],
  "cn.gs.acute-cholecystitis.grade2-early-lc": [
   {
    "id": "lesion.gs.gallbladder-cholecystitis",
    "scene": "abdomen-viscera",
    "title": "급성 담낭염 (초음파 담낭벽 비후)",
    "category": "lesion"
   }
  ],
  "cn.peds.pyloric-stenosis.preop-resuscitation": [
   {
    "id": "lesion.gi.pyloric-esophagus-colon",
    "scene": "zanat-abdomen",
    "title": "대장암(분절·장간막 림프절·간전이 3D) · 비대유문협착 · 게실 농양",
    "category": "lesion"
   }
  ],
  "cn.gs.diverticular-abscess.percutaneous-drainage": [
   {
    "id": "lesion.gi.pyloric-esophagus-colon",
    "scene": "zanat-abdomen",
    "title": "대장암(분절·장간막 림프절·간전이 3D) · 비대유문협착 · 게실 농양",
    "category": "lesion"
   }
  ],
  "cn.gs.abdominal-aortic-aneurysm.repair-threshold": [
   {
    "id": "lesion.uro.kidney-rcc-trauma",
    "scene": "zanat-abdomen",
    "title": "신세포암(RCC) 극별 · 신정맥/IVC 혈전 TNM 3D & 복부대동맥류",
    "category": "lesion"
   }
  ],
  "cn.obgyn.hydatidiform-mole.diagnosis": [
   {
    "id": "lesion.obgyn.uterus-ovary",
    "scene": "hra-female-pelvis",
    "title": "자궁근종 MRI · 포상기태 · 난소 종양 · 성숙기형종",
    "category": "lesion"
   }
  ]
 },
 "byQuestion": {
  "imaging-2026-0636": [
   {
    "id": "lesion.ortho.shoulder-axillary",
    "scene": "o3d-upper-limb",
    "title": "어깨 탈구 · 위팔뼈 외과목 골절 (겨드랑신경 손상)",
    "category": "fracture"
   }
  ],
  "imaging-2026-0841": [
   {
    "id": "lesion.ortho.supracondylar-humerus",
    "scene": "o3d-upper-limb",
    "title": "소아 위팔뼈 과상부 골절",
    "category": "fracture"
   }
  ],
  "imaging-2026-0837": [
   {
    "id": "lesion.ortho.forearm-both-bone",
    "scene": "o3d-upper-limb",
    "title": "소아 아래팔 노뼈·자뼈 골절",
    "category": "fracture"
   },
   {
    "id": "lesion.rheum.wrist-cppd-ra",
    "scene": "o3d-hand",
    "title": "손목 삼각섬유연골(TFCC) 석회화 · 류마티스 관절염 변형",
    "category": "lesion"
   }
  ],
  "imaging-2026-0217": [
   {
    "id": "lesion.ortho.forearm-both-bone",
    "scene": "o3d-upper-limb",
    "title": "소아 아래팔 노뼈·자뼈 골절",
    "category": "fracture"
   }
  ],
  "imaging-2026-0066": [
   {
    "id": "lesion.ortho.distal-radius-physeal",
    "scene": "o3d-hand",
    "title": "소아 원위 노뼈 성장판 골절 (Salter-Harris II형 · 치유 가골)",
    "category": "fracture"
   }
  ],
  "imaging-2026-0109": [
   {
    "id": "lesion.ortho.distal-radius-physeal",
    "scene": "o3d-hand",
    "title": "소아 원위 노뼈 성장판 골절 (Salter-Harris II형 · 치유 가골)",
    "category": "fracture"
   }
  ],
  "imaging-2026-0253": [
   {
    "id": "lesion.ortho.distal-radius-physeal",
    "scene": "o3d-hand",
    "title": "소아 원위 노뼈 성장판 골절 (Salter-Harris II형 · 치유 가골)",
    "category": "fracture"
   }
  ],
  "imaging-2026-0322": [
   {
    "id": "lesion.ortho.distal-radius-physeal",
    "scene": "o3d-hand",
    "title": "소아 원위 노뼈 성장판 골절 (Salter-Harris II형 · 치유 가골)",
    "category": "fracture"
   }
  ],
  "imaging-2026-0426": [
   {
    "id": "lesion.ortho.distal-radius-physeal",
    "scene": "o3d-hand",
    "title": "소아 원위 노뼈 성장판 골절 (Salter-Harris II형 · 치유 가골)",
    "category": "fracture"
   }
  ],
  "imaging-2026-0056": [
   {
    "id": "lesion.ortho.distal-radius-torus",
    "scene": "o3d-hand",
    "title": "소아 원위 노뼈 융기 · 골간단 골절 (Torus / Buckle)",
    "category": "fracture"
   }
  ],
  "imaging-2026-0161": [
   {
    "id": "lesion.ortho.distal-radius-torus",
    "scene": "o3d-hand",
    "title": "소아 원위 노뼈 융기 · 골간단 골절 (Torus / Buckle)",
    "category": "fracture"
   }
  ],
  "imaging-2026-0168": [
   {
    "id": "lesion.ortho.distal-radius-torus",
    "scene": "o3d-hand",
    "title": "소아 원위 노뼈 융기 · 골간단 골절 (Torus / Buckle)",
    "category": "fracture"
   }
  ],
  "imaging-2026-0363": [
   {
    "id": "lesion.ortho.distal-radius-torus",
    "scene": "o3d-hand",
    "title": "소아 원위 노뼈 융기 · 골간단 골절 (Torus / Buckle)",
    "category": "fracture"
   }
  ],
  "imaging-2026-0722": [
   {
    "id": "lesion.ortho.distal-radius-torus",
    "scene": "o3d-hand",
    "title": "소아 원위 노뼈 융기 · 골간단 골절 (Torus / Buckle)",
    "category": "fracture"
   }
  ],
  "imaging-2026-0766": [
   {
    "id": "lesion.ortho.distal-radius-torus",
    "scene": "o3d-hand",
    "title": "소아 원위 노뼈 융기 · 골간단 골절 (Torus / Buckle)",
    "category": "fracture"
   }
  ],
  "imaging-2026-0780": [
   {
    "id": "lesion.ortho.distal-radius-torus",
    "scene": "o3d-hand",
    "title": "소아 원위 노뼈 융기 · 골간단 골절 (Torus / Buckle)",
    "category": "fracture"
   }
  ],
  "imaging-2026-0867": [
   {
    "id": "lesion.ortho.distal-radius-torus",
    "scene": "o3d-hand",
    "title": "소아 원위 노뼈 융기 · 골간단 골절 (Torus / Buckle)",
    "category": "fracture"
   }
  ],
  "imaging-2026-0263": [
   {
    "id": "lesion.ortho.scaphoid-fracture",
    "scene": "o3d-hand",
    "title": "손배뼈(주상골) 골절 (해부학적 코담배갑 압통)",
    "category": "fracture"
   }
  ],
  "imaging-2026-0444": [
   {
    "id": "lesion.ortho.scaphoid-fracture",
    "scene": "o3d-hand",
    "title": "손배뼈(주상골) 골절 (해부학적 코담배갑 압통)",
    "category": "fracture"
   }
  ],
  "imaging-2026-0612": [
   {
    "id": "lesion.ortho.scaphoid-fracture",
    "scene": "o3d-hand",
    "title": "손배뼈(주상골) 골절 (해부학적 코담배갑 압통)",
    "category": "fracture"
   }
  ],
  "imaging-2026-0788": [
   {
    "id": "lesion.ortho.scaphoid-fracture",
    "scene": "o3d-hand",
    "title": "손배뼈(주상골) 골절 (해부학적 코담배갑 압통)",
    "category": "fracture"
   }
  ],
  "imaging-2026-0802": [
   {
    "id": "lesion.ortho.distal-radius-gct",
    "scene": "o3d-hand",
    "title": "원위 노뼈 거대세포종(GCT) 병적 골절",
    "category": "lesion"
   }
  ],
  "imaging-2026-0457": [
   {
    "id": "lesion.rheum.wrist-cppd-ra",
    "scene": "o3d-hand",
    "title": "손목 삼각섬유연골(TFCC) 석회화 · 류마티스 관절염 변형",
    "category": "lesion"
   }
  ],
  "imaging-2026-0888": [
   {
    "id": "lesion.rheum.wrist-cppd-ra",
    "scene": "o3d-hand",
    "title": "손목 삼각섬유연골(TFCC) 석회화 · 류마티스 관절염 변형",
    "category": "lesion"
   },
   {
    "id": "lesion.gs.breast-lesions",
    "scene": "hra-breast",
    "title": "유방암 · 섬유샘종 · 관내유두종 · 미세석회 (US · MG · MRI)",
    "category": "lesion"
   }
  ],
  "imaging-2026-0576": [
   {
    "id": "lesion.rheum.wrist-cppd-ra",
    "scene": "o3d-hand",
    "title": "손목 삼각섬유연골(TFCC) 석회화 · 류마티스 관절염 변형",
    "category": "lesion"
   }
  ],
  "imaging-2026-0331": [
   {
    "id": "lesion.ortho.atlas-jefferson",
    "scene": "zanat-spine",
    "title": "고리뼈(C1) 제퍼슨 파열 골절 (축방향 압박)",
    "category": "fracture"
   }
  ],
  "imaging-2026-0467": [
   {
    "id": "lesion.ortho.atlas-jefferson",
    "scene": "zanat-spine",
    "title": "고리뼈(C1) 제퍼슨 파열 골절 (축방향 압박)",
    "category": "fracture"
   }
  ],
  "imaging-2026-0508": [
   {
    "id": "lesion.ortho.atlas-jefferson",
    "scene": "zanat-spine",
    "title": "고리뼈(C1) 제퍼슨 파열 골절 (축방향 압박)",
    "category": "fracture"
   }
  ],
  "imaging-2026-0321": [
   {
    "id": "lesion.ortho.odontoid-c2",
    "scene": "zanat-spine",
    "title": "중쇠뼈(C2) 치아돌기 II형 골절 · 과신전 손상",
    "category": "fracture"
   }
  ],
  "imaging-2026-0445": [
   {
    "id": "lesion.ortho.odontoid-c2",
    "scene": "zanat-spine",
    "title": "중쇠뼈(C2) 치아돌기 II형 골절 · 과신전 손상",
    "category": "fracture"
   }
  ],
  "imaging-2026-0409": [
   {
    "id": "lesion.ortho.odontoid-c2",
    "scene": "zanat-spine",
    "title": "중쇠뼈(C2) 치아돌기 II형 골절 · 과신전 손상",
    "category": "fracture"
   }
  ],
  "imaging-2026-0281": [
   {
    "id": "lesion.ortho.odontoid-c2",
    "scene": "zanat-spine",
    "title": "중쇠뼈(C2) 치아돌기 II형 골절 · 과신전 손상",
    "category": "fracture"
   }
  ],
  "imaging-2026-0283": [
   {
    "id": "lesion.ortho.c1c2-subluxation",
    "scene": "zanat-spine",
    "title": "환추축추 회전 아탈구 · 고리뒤통수 탈구",
    "category": "dislocation"
   }
  ],
  "imaging-2026-0433": [
   {
    "id": "lesion.ortho.c1c2-subluxation",
    "scene": "zanat-spine",
    "title": "환추축추 회전 아탈구 · 고리뒤통수 탈구",
    "category": "dislocation"
   }
  ],
  "imaging-2026-0373": [
   {
    "id": "lesion.ortho.c1c2-subluxation",
    "scene": "zanat-spine",
    "title": "환추축추 회전 아탈구 · 고리뒤통수 탈구",
    "category": "dislocation"
   }
  ],
  "imaging-2026-0431": [
   {
    "id": "lesion.ortho.c1c2-subluxation",
    "scene": "zanat-spine",
    "title": "환추축추 회전 아탈구 · 고리뒤통수 탈구",
    "category": "dislocation"
   }
  ],
  "imaging-2026-0575": [
   {
    "id": "lesion.ortho.c1c2-subluxation",
    "scene": "zanat-spine",
    "title": "환추축추 회전 아탈구 · 고리뒤통수 탈구",
    "category": "dislocation"
   }
  ],
  "imaging-2026-0408": [
   {
    "id": "lesion.ortho.c1c2-subluxation",
    "scene": "zanat-spine",
    "title": "환추축추 회전 아탈구 · 고리뒤통수 탈구",
    "category": "dislocation"
   }
  ],
  "imaging-2026-0762": [
   {
    "id": "lesion.ortho.thoracolumbar-fracture",
    "scene": "zanat-spine",
    "title": "흉추 · 흉요추 외상성 파열골절 & 골다공증 압박골절",
    "category": "fracture"
   }
  ],
  "imaging-2026-0682": [
   {
    "id": "lesion.ortho.thoracolumbar-fracture",
    "scene": "zanat-spine",
    "title": "흉추 · 흉요추 외상성 파열골절 & 골다공증 압박골절",
    "category": "fracture"
   }
  ],
  "imaging-2026-0147": [
   {
    "id": "lesion.ortho.thoracolumbar-fracture",
    "scene": "zanat-spine",
    "title": "흉추 · 흉요추 외상성 파열골절 & 골다공증 압박골절",
    "category": "fracture"
   }
  ],
  "imaging-2026-0684": [
   {
    "id": "lesion.neuro.lumbar-disc-herniation",
    "scene": "zanat-spine",
    "title": "요추 추간판 탈출증 (L4–L5 · L5–S1 신경근 압박)",
    "category": "lesion"
   }
  ],
  "imaging-2026-0660": [
   {
    "id": "lesion.neuro.lumbar-disc-herniation",
    "scene": "zanat-spine",
    "title": "요추 추간판 탈출증 (L4–L5 · L5–S1 신경근 압박)",
    "category": "lesion"
   }
  ],
  "imaging-2026-0753": [
   {
    "id": "lesion.ortho.scoliosis",
    "scene": "zanat-spine",
    "title": "청소년 특발성 척추측만증 (Cobb 각)",
    "category": "lesion"
   }
  ],
  "imaging-2026-0850": [
   {
    "id": "lesion.ortho.femoral-neck-fracture",
    "scene": "o3d-gluteal-thigh",
    "title": "대퇴경부(골두하) 골절 (대퇴골두 무혈성괴사 위험)",
    "category": "fracture"
   }
  ],
  "imaging-2026-0672": [
   {
    "id": "lesion.ortho.hip-dislocation",
    "scene": "o3d-gluteal-thigh",
    "title": "외상성 고관절 후방 탈구 (궁둥신경 손상)",
    "category": "dislocation"
   }
  ],
  "imaging-2026-0880": [
   {
    "id": "lesion.ortho.tibia-fracture",
    "scene": "o3d-leg-foot",
    "title": "소아 정강뼈(경골) 나선·골절 (트램펄린 외상)",
    "category": "fracture"
   }
  ],
  "imaging-2026-0312": [
   {
    "id": "lesion.ophth.orbital-blowout",
    "scene": "head-orbit",
    "title": "안와 바닥 파열골절 (눈확아래신경 포착)",
    "category": "fracture"
   }
  ],
  "imaging-2026-0343": [
   {
    "id": "lesion.neuro.skull-base-cn",
    "scene": "zanat-head-unified",
    "title": "두개저 골절 — 하부 뇌신경(CN IX–XII) 손상",
    "category": "fracture"
   }
  ],
  "imaging-2026-0741": [
   {
    "id": "lesion.neuro.skull-base-cn",
    "scene": "zanat-head-unified",
    "title": "두개저 골절 — 하부 뇌신경(CN IX–XII) 손상",
    "category": "fracture"
   },
   {
    "id": "lesion.ent.larynx-tonsil",
    "scene": "hra-larynx",
    "title": "급성 후두개염 · 편도주위 농양 · 성대마비",
    "category": "lesion"
   }
  ],
  "imaging-2026-0696": [
   {
    "id": "lesion.neuro.pituitary-sellar",
    "scene": "zanat-head-unified",
    "title": "뇌하수체 · 안장 부위 종괴 (시각교차 압박)",
    "category": "lesion"
   }
  ],
  "imaging-2026-0893": [
   {
    "id": "lesion.neuro.stroke-mca-pca",
    "scene": "brain",
    "title": "급성 허혈성 뇌졸중 (MCA · 열공 · PCA 뇌경색 MRI)",
    "category": "vascular"
   }
  ],
  "imaging-2026-0881": [
   {
    "id": "lesion.neuro.stroke-mca-pca",
    "scene": "brain",
    "title": "급성 허혈성 뇌졸중 (MCA · 열공 · PCA 뇌경색 MRI)",
    "category": "vascular"
   }
  ],
  "imaging-2026-0851": [
   {
    "id": "lesion.neuro.stroke-mca-pca",
    "scene": "brain",
    "title": "급성 허혈성 뇌졸중 (MCA · 열공 · PCA 뇌경색 MRI)",
    "category": "vascular"
   }
  ],
  "imaging-2026-0707": [
   {
    "id": "lesion.neuro.stroke-mca-pca",
    "scene": "brain",
    "title": "급성 허혈성 뇌졸중 (MCA · 열공 · PCA 뇌경색 MRI)",
    "category": "vascular"
   }
  ],
  "imaging-2026-0115": [
   {
    "id": "lesion.neuro.glioblastoma-ms",
    "scene": "brain",
    "title": "교모세포종(GBM) 부위·진행 3D & 다발경화증 MRI",
    "category": "lesion"
   }
  ],
  "imaging-2026-0129": [
   {
    "id": "lesion.neuro.glioblastoma-ms",
    "scene": "brain",
    "title": "교모세포종(GBM) 부위·진행 3D & 다발경화증 MRI",
    "category": "lesion"
   }
  ],
  "imaging-2026-0836": [
   {
    "id": "lesion.neuro.glioblastoma-ms",
    "scene": "brain",
    "title": "교모세포종(GBM) 부위·진행 3D & 다발경화증 MRI",
    "category": "lesion"
   }
  ],
  "imaging-2026-0088": [
   {
    "id": "lesion.neuro.glioblastoma-ms",
    "scene": "brain",
    "title": "교모세포종(GBM) 부위·진행 3D & 다발경화증 MRI",
    "category": "lesion"
   }
  ],
  "imaging-2026-0832": [
   {
    "id": "lesion.ophth.retinal-vascular-disc",
    "scene": "hra-eye",
    "title": "망막혈관폐쇄(CRAO · CRVO) · 유두부종 · 당뇨망막병증 · 황반변성",
    "category": "vascular"
   }
  ],
  "imaging-2026-0877": [
   {
    "id": "lesion.ophth.retinal-vascular-disc",
    "scene": "hra-eye",
    "title": "망막혈관폐쇄(CRAO · CRVO) · 유두부종 · 당뇨망막병증 · 황반변성",
    "category": "vascular"
   }
  ],
  "imaging-2026-0854": [
   {
    "id": "lesion.ophth.retinal-vascular-disc",
    "scene": "hra-eye",
    "title": "망막혈관폐쇄(CRAO · CRVO) · 유두부종 · 당뇨망막병증 · 황반변성",
    "category": "vascular"
   }
  ],
  "imaging-2026-0524": [
   {
    "id": "lesion.ophth.retinal-vascular-disc",
    "scene": "hra-eye",
    "title": "망막혈관폐쇄(CRAO · CRVO) · 유두부종 · 당뇨망막병증 · 황반변성",
    "category": "vascular"
   }
  ],
  "imaging-2026-0554": [
   {
    "id": "lesion.ophth.retinal-vascular-disc",
    "scene": "hra-eye",
    "title": "망막혈관폐쇄(CRAO · CRVO) · 유두부종 · 당뇨망막병증 · 황반변성",
    "category": "vascular"
   }
  ],
  "imaging-2026-0727": [
   {
    "id": "lesion.ophth.retinal-vascular-disc",
    "scene": "hra-eye",
    "title": "망막혈관폐쇄(CRAO · CRVO) · 유두부종 · 당뇨망막병증 · 황반변성",
    "category": "vascular"
   }
  ],
  "imaging-2026-0909": [
   {
    "id": "lesion.ophth.retinal-vascular-disc",
    "scene": "hra-eye",
    "title": "망막혈관폐쇄(CRAO · CRVO) · 유두부종 · 당뇨망막병증 · 황반변성",
    "category": "vascular"
   }
  ],
  "imaging-2026-0292": [
   {
    "id": "lesion.ophth.anterior-segment",
    "scene": "hra-eye",
    "title": "수술 후 안내염(전방축농) · 안구내 금속 이물",
    "category": "lesion"
   }
  ],
  "imaging-2026-0827": [
   {
    "id": "lesion.ent.larynx-tonsil",
    "scene": "hra-larynx",
    "title": "급성 후두개염 · 편도주위 농양 · 성대마비",
    "category": "lesion"
   }
  ],
  "imaging-2026-0683": [
   {
    "id": "lesion.ent.larynx-tonsil",
    "scene": "hra-larynx",
    "title": "급성 후두개염 · 편도주위 농양 · 성대마비",
    "category": "lesion"
   }
  ],
  "imaging-2026-0812": [
   {
    "id": "lesion.ent.larynx-tonsil",
    "scene": "hra-larynx",
    "title": "급성 후두개염 · 편도주위 농양 · 성대마비",
    "category": "lesion"
   }
  ],
  "imaging-2026-0291": [
   {
    "id": "lesion.cardio.aortic-dissection",
    "scene": "thorax-postmed",
    "title": "급성 대동맥박리 · 외상성 대동맥 손상",
    "category": "vascular"
   }
  ],
  "imaging-2026-0859": [
   {
    "id": "lesion.pulm.pulmonary-embolism",
    "scene": "thorax-postmed",
    "title": "안장 폐색전증 · 우심실 부담 (CT 폐동맥조영)",
    "category": "vascular"
   }
  ],
  "imaging-2026-0271": [
   {
    "id": "lesion.cardio.myocarditis-tamponade-coronary",
    "scene": "heart",
    "title": "심근염 LGE · 심장압전 · 가와사키 관상동맥류",
    "category": "vascular"
   }
  ],
  "imaging-2026-0301": [
   {
    "id": "lesion.pulm.thorax-trauma-parenchyma",
    "scene": "thorax-postmed",
    "title": "혈기흉 · 가로막 파열 · ARDS · 폐결절 · 기도이물",
    "category": "lesion"
   },
   {
    "id": "lesion.pulm.lung-cancer-staging",
    "scene": "zanat-thorax",
    "title": "폐암 5엽 발생 · TNM 병기(N1–N3 · 종격동/SVC 침범) 3D 시뮬레이션",
    "category": "lesion"
   }
  ],
  "imaging-2026-0280": [
   {
    "id": "lesion.pulm.thorax-trauma-parenchyma",
    "scene": "thorax-postmed",
    "title": "혈기흉 · 가로막 파열 · ARDS · 폐결절 · 기도이물",
    "category": "lesion"
   }
  ],
  "imaging-2026-0273": [
   {
    "id": "lesion.pulm.thorax-trauma-parenchyma",
    "scene": "thorax-postmed",
    "title": "혈기흉 · 가로막 파열 · ARDS · 폐결절 · 기도이물",
    "category": "lesion"
   }
  ],
  "imaging-2026-0705": [
   {
    "id": "lesion.pulm.thorax-trauma-parenchyma",
    "scene": "thorax-postmed",
    "title": "혈기흉 · 가로막 파열 · ARDS · 폐결절 · 기도이물",
    "category": "lesion"
   }
  ],
  "imaging-2026-0144": [
   {
    "id": "lesion.pulm.thorax-trauma-parenchyma",
    "scene": "thorax-postmed",
    "title": "혈기흉 · 가로막 파열 · ARDS · 폐결절 · 기도이물",
    "category": "lesion"
   },
   {
    "id": "lesion.pulm.lung-cancer-staging",
    "scene": "zanat-thorax",
    "title": "폐암 5엽 발생 · TNM 병기(N1–N3 · 종격동/SVC 침범) 3D 시뮬레이션",
    "category": "lesion"
   }
  ],
  "imaging-2026-0885": [
   {
    "id": "lesion.pulm.thorax-trauma-parenchyma",
    "scene": "thorax-postmed",
    "title": "혈기흉 · 가로막 파열 · ARDS · 폐결절 · 기도이물",
    "category": "lesion"
   },
   {
    "id": "lesion.pulm.lung-cancer-staging",
    "scene": "zanat-thorax",
    "title": "폐암 5엽 발생 · TNM 병기(N1–N3 · 종격동/SVC 침범) 3D 시뮬레이션",
    "category": "lesion"
   }
  ],
  "imaging-2026-0674": [
   {
    "id": "lesion.pulm.thorax-trauma-parenchyma",
    "scene": "thorax-postmed",
    "title": "혈기흉 · 가로막 파열 · ARDS · 폐결절 · 기도이물",
    "category": "lesion"
   },
   {
    "id": "lesion.pulm.lung-cancer-staging",
    "scene": "zanat-thorax",
    "title": "폐암 5엽 발생 · TNM 병기(N1–N3 · 종격동/SVC 침범) 3D 시뮬레이션",
    "category": "lesion"
   }
  ],
  "imaging-2026-0013": [
   {
    "id": "lesion.pulm.thorax-trauma-parenchyma",
    "scene": "thorax-postmed",
    "title": "혈기흉 · 가로막 파열 · ARDS · 폐결절 · 기도이물",
    "category": "lesion"
   }
  ],
  "imaging-2026-0012": [
   {
    "id": "lesion.pulm.thorax-trauma-parenchyma",
    "scene": "thorax-postmed",
    "title": "혈기흉 · 가로막 파열 · ARDS · 폐결절 · 기도이물",
    "category": "lesion"
   }
  ],
  "imaging-2026-0193": [
   {
    "id": "lesion.pulm.lung-cancer-staging",
    "scene": "zanat-thorax",
    "title": "폐암 5엽 발생 · TNM 병기(N1–N3 · 종격동/SVC 침범) 3D 시뮬레이션",
    "category": "lesion"
   },
   {
    "id": "lesion.obgyn.uterus-ovary",
    "scene": "hra-female-pelvis",
    "title": "자궁근종 MRI · 포상기태 · 난소 종양 · 성숙기형종",
    "category": "lesion"
   }
  ],
  "imaging-2026-0413": [
   {
    "id": "lesion.gs.breast-lesions",
    "scene": "hra-breast",
    "title": "유방암 · 섬유샘종 · 관내유두종 · 미세석회 (US · MG · MRI)",
    "category": "lesion"
   },
   {
    "id": "lesion.gs.breast-axillary-staging",
    "scene": "zanat-shoulder-chest",
    "title": "유방암 흉벽 침범 & 액와 림프절(Level I–III · 내유 · 쇄골위) TNM 3D 병기",
    "category": "lesion"
   }
  ],
  "imaging-2026-0304": [
   {
    "id": "lesion.gs.breast-lesions",
    "scene": "hra-breast",
    "title": "유방암 · 섬유샘종 · 관내유두종 · 미세석회 (US · MG · MRI)",
    "category": "lesion"
   },
   {
    "id": "lesion.gs.breast-axillary-staging",
    "scene": "zanat-shoulder-chest",
    "title": "유방암 흉벽 침범 & 액와 림프절(Level I–III · 내유 · 쇄골위) TNM 3D 병기",
    "category": "lesion"
   }
  ],
  "imaging-2026-0384": [
   {
    "id": "lesion.gs.breast-lesions",
    "scene": "hra-breast",
    "title": "유방암 · 섬유샘종 · 관내유두종 · 미세석회 (US · MG · MRI)",
    "category": "lesion"
   },
   {
    "id": "lesion.gs.breast-axillary-staging",
    "scene": "zanat-shoulder-chest",
    "title": "유방암 흉벽 침범 & 액와 림프절(Level I–III · 내유 · 쇄골위) TNM 3D 병기",
    "category": "lesion"
   }
  ],
  "imaging-2026-0397": [
   {
    "id": "lesion.gs.breast-lesions",
    "scene": "hra-breast",
    "title": "유방암 · 섬유샘종 · 관내유두종 · 미세석회 (US · MG · MRI)",
    "category": "lesion"
   },
   {
    "id": "lesion.gs.breast-axillary-staging",
    "scene": "zanat-shoulder-chest",
    "title": "유방암 흉벽 침범 & 액와 림프절(Level I–III · 내유 · 쇄골위) TNM 3D 병기",
    "category": "lesion"
   }
  ],
  "imaging-2026-0863": [
   {
    "id": "lesion.gs.breast-lesions",
    "scene": "hra-breast",
    "title": "유방암 · 섬유샘종 · 관내유두종 · 미세석회 (US · MG · MRI)",
    "category": "lesion"
   }
  ],
  "imaging-2026-0323": [
   {
    "id": "lesion.gs.breast-lesions",
    "scene": "hra-breast",
    "title": "유방암 · 섬유샘종 · 관내유두종 · 미세석회 (US · MG · MRI)",
    "category": "lesion"
   }
  ],
  "imaging-2026-0385": [
   {
    "id": "lesion.gs.breast-lesions",
    "scene": "hra-breast",
    "title": "유방암 · 섬유샘종 · 관내유두종 · 미세석회 (US · MG · MRI)",
    "category": "lesion"
   },
   {
    "id": "lesion.gs.breast-axillary-staging",
    "scene": "zanat-shoulder-chest",
    "title": "유방암 흉벽 침범 & 액와 림프절(Level I–III · 내유 · 쇄골위) TNM 3D 병기",
    "category": "lesion"
   }
  ],
  "imaging-2026-0910": [
   {
    "id": "lesion.gs.breast-lesions",
    "scene": "hra-breast",
    "title": "유방암 · 섬유샘종 · 관내유두종 · 미세석회 (US · MG · MRI)",
    "category": "lesion"
   }
  ],
  "imaging-2026-0455": [
   {
    "id": "lesion.gs.breast-lesions",
    "scene": "hra-breast",
    "title": "유방암 · 섬유샘종 · 관내유두종 · 미세석회 (US · MG · MRI)",
    "category": "lesion"
   }
  ],
  "imaging-2026-0432": [
   {
    "id": "lesion.gs.breast-lesions",
    "scene": "hra-breast",
    "title": "유방암 · 섬유샘종 · 관내유두종 · 미세석회 (US · MG · MRI)",
    "category": "lesion"
   }
  ],
  "imaging-2026-0864": [
   {
    "id": "lesion.gi.liver-hcc",
    "scene": "zanat-abdomen",
    "title": "간세포암(HCC) Couinaud 구역 · 문맥/간정맥 혈전 TNM 3D 병기",
    "category": "lesion"
   }
  ],
  "imaging-2026-0889": [
   {
    "id": "lesion.gi.liver-hcc",
    "scene": "zanat-abdomen",
    "title": "간세포암(HCC) Couinaud 구역 · 문맥/간정맥 혈전 TNM 3D 병기",
    "category": "lesion"
   }
  ],
  "imaging-2026-0865": [
   {
    "id": "lesion.gi.pyloric-esophagus-colon",
    "scene": "zanat-abdomen",
    "title": "대장암(분절·장간막 림프절·간전이 3D) · 비대유문협착 · 게실 농양",
    "category": "lesion"
   }
  ],
  "imaging-2026-0565": [
   {
    "id": "lesion.gi.pyloric-esophagus-colon",
    "scene": "zanat-abdomen",
    "title": "대장암(분절·장간막 림프절·간전이 3D) · 비대유문협착 · 게실 농양",
    "category": "lesion"
   }
  ],
  "imaging-2026-0542": [
   {
    "id": "lesion.gi.pyloric-esophagus-colon",
    "scene": "zanat-abdomen",
    "title": "대장암(분절·장간막 림프절·간전이 3D) · 비대유문협착 · 게실 농양",
    "category": "lesion"
   }
  ],
  "imaging-2026-0840": [
   {
    "id": "lesion.uro.kidney-rcc-trauma",
    "scene": "zanat-abdomen",
    "title": "신세포암(RCC) 극별 · 신정맥/IVC 혈전 TNM 3D & 복부대동맥류",
    "category": "lesion"
   }
  ],
  "imaging-2026-0870": [
   {
    "id": "lesion.uro.kidney-rcc-trauma",
    "scene": "zanat-abdomen",
    "title": "신세포암(RCC) 극별 · 신정맥/IVC 혈전 TNM 3D & 복부대동맥류",
    "category": "lesion"
   }
  ],
  "imaging-2026-0765": [
   {
    "id": "lesion.uro.kidney-rcc-trauma",
    "scene": "zanat-abdomen",
    "title": "신세포암(RCC) 극별 · 신정맥/IVC 혈전 TNM 3D & 복부대동맥류",
    "category": "lesion"
   }
  ],
  "imaging-2026-0540": [
   {
    "id": "lesion.uro.kidney-rcc-trauma",
    "scene": "zanat-abdomen",
    "title": "신세포암(RCC) 극별 · 신정맥/IVC 혈전 TNM 3D & 복부대동맥류",
    "category": "lesion"
   }
  ],
  "imaging-2026-0282": [
   {
    "id": "lesion.uro.kidney-rcc-trauma",
    "scene": "zanat-abdomen",
    "title": "신세포암(RCC) 극별 · 신정맥/IVC 혈전 TNM 3D & 복부대동맥류",
    "category": "lesion"
   }
  ],
  "imaging-2026-0918": [
   {
    "id": "lesion.uro.kidney-rcc-trauma",
    "scene": "zanat-abdomen",
    "title": "신세포암(RCC) 극별 · 신정맥/IVC 혈전 TNM 3D & 복부대동맥류",
    "category": "lesion"
   }
  ],
  "imaging-2026-0817": [
   {
    "id": "lesion.uro.kidney-rcc-trauma",
    "scene": "zanat-abdomen",
    "title": "신세포암(RCC) 극별 · 신정맥/IVC 혈전 TNM 3D & 복부대동맥류",
    "category": "lesion"
   }
  ],
  "imaging-2026-0789": [
   {
    "id": "lesion.uro.kidney-rcc-trauma",
    "scene": "zanat-abdomen",
    "title": "신세포암(RCC) 극별 · 신정맥/IVC 혈전 TNM 3D & 복부대동맥류",
    "category": "lesion"
   }
  ],
  "imaging-2026-0272": [
   {
    "id": "lesion.uro.bladder-rupture",
    "scene": "hra-male-pelvis",
    "title": "복강내 방광 파열 (방광천장 파열 CT)",
    "category": "lesion"
   }
  ],
  "imaging-2026-0892": [
   {
    "id": "lesion.obgyn.uterus-ovary",
    "scene": "hra-female-pelvis",
    "title": "자궁근종 MRI · 포상기태 · 난소 종양 · 성숙기형종",
    "category": "lesion"
   }
  ],
  "imaging-2026-0191": [
   {
    "id": "lesion.obgyn.uterus-ovary",
    "scene": "hra-female-pelvis",
    "title": "자궁근종 MRI · 포상기태 · 난소 종양 · 성숙기형종",
    "category": "lesion"
   }
  ],
  "imaging-2026-0203": [
   {
    "id": "lesion.obgyn.uterus-ovary",
    "scene": "hra-female-pelvis",
    "title": "자궁근종 MRI · 포상기태 · 난소 종양 · 성숙기형종",
    "category": "lesion"
   }
  ],
  "imaging-2026-0262": [
   {
    "id": "lesion.obgyn.uterus-ovary",
    "scene": "hra-female-pelvis",
    "title": "자궁근종 MRI · 포상기태 · 난소 종양 · 성숙기형종",
    "category": "lesion"
   }
  ],
  "imaging-2026-0190": [
   {
    "id": "lesion.obgyn.uterus-ovary",
    "scene": "hra-female-pelvis",
    "title": "자궁근종 MRI · 포상기태 · 난소 종양 · 성숙기형종",
    "category": "lesion"
   }
  ]
 }
};
