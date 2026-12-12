---
id: sb-case-04
type: structbio
kind: case
topic: Structural Biology
subtopic: "HBB E7V와 HbS — 헴에서 먼 한 자리와 겸상적혈구"
uniprot: P68871
gene: HBB
target_key: hbb
pdb_ids: [2HHB, 2HBS, 1HHO]
mutations: [E7V]
drugs: []
concepts: [cn.pulm.methemoglobinemia.mechanism]
genomics_links: [genomics-ch01, genomics-ch17]
views: [hbb-2hhb, hbb]
date: 2026-12-12
updated: 2026-12-12
confidence: medium
review_status: unreviewed
source: "2026-12-11 캐시 hbb.json · hbb-2hhb.json, targets.yaml 부위 주석과 메트헤모글로빈혈증 정리본. Cα 거리와 Kabsch–Horn 편차는 캐시에서 계산해 뷰어와 대조했다."
tags: [structbio, hbb, hbs, sickle-cell, heme, hemoglobin]
---

## 임상·약리 맥락

겸상적혈구병(sickle cell disease)의 HbS와 메트헤모글로빈(methemoglobin)은 모두 혈색소를 다루지만, 먼저 살펴볼 자리가 다르다. HbS에서는 β 사슬의 아미노산이 바뀐다. 메트헤모글로빈에서는 헴(heme) 철의 산화 상태가 바뀐다. 두 문제를 어떻게 그림에서 구별할까?

등록부의 **p.Glu7Val(E7V)**과 교과서의 **β6 Glu→Val**은 같은 자리다. UniProt P68871은 시작 메티오닌부터 센다. 2HHB B 사슬은 성숙 사슬의 첫 발린에서 시작하고, 캐시는 저자 번호에 1을 더했다. 따라서 화면에서는 7번을 찾는다. 여기에 붙어 있는 헴은 보조인자다.

## 구조적 기전

::view hbb-2hhb

2HHB는 탈산소 사람 혈색소의 X선 구조다 [1]. 해상도는 1.74 Å이며, 이 캐시에는 β 사슬 B의 2–147번이 빠짐없이 들어 있다. 7번의 글자는 E다. **이 화면에서 직접 보는 것은 치환 전의 자리**다.

2HHB에서 각 Cα로부터 HEM에 들어 있는 43개 원자 중 가장 가까운 원자까지 거리를 계산했다. 철 한 원자만 골라 잰 거리가 아니다. pLDDT는 별도의 예측 모델에서 읽었다.

| UniProt 자리 | 성숙 β 번호 | HEM까지 최소 거리 | 예측 pLDDT |
| --- | --- | --- | --- |
| E7 · HbS 자리 | 6 | 22.85 Å | 97 |
| E27 · HbE 자리 | 26 | 13.02 Å | 99 |
| H64 · 원위 히스티딘 | 63 | 6.76 Å | 99 |
| V68 | 67 | 4.21 Å | 98 |
| K83 · 2,3-BPG 자리 | 82 | 11.75 Å | 96 |
| H93 · 근위 히스티딘 | 92 | 6.58 Å | 97 |

Cα가 헴에 가장 가까운 잔기는 V68이다. 헴 철에 배위하는 근위 히스티딘 H93의 Cα는 뷰어의 포켓 기준인 6.5 Å 바깥이다. 이때 포켓 강조에서 H93이 빠져도 이상하지 않다. 철에 닿는 부분은 히스티딘의 곁사슬이다.

::view hbb

::compare hbb hbb-2hhb

AF-P68871-F1을 기준으로 2HHB를 겹쳤다. 양쪽 번호가 일치하는 146개 Cα만 사용했다. 예측의 첫 메티오닌은 비교에서 빠진다.

| 비교 기준 | 캐시로 계산한 값 |
| --- | --- |
| 전체 Cα RMSD | 0.50 Å |
| 편차 중앙값 | 0.41 Å |
| 최대 편차 | V2에서 1.43 Å |
| 편차 1 Å 미만 | 143 / 146 |
| 편차 2.5 Å 초과 | 0 / 146 |

## 변이·결합 포켓 해석

| 비교할 자리 | 헴까지의 Cα 기준 거리 | 정렬 후 Cα 편차 | 물음 |
| --- | --- | --- | --- |
| E7 | 22.85 Å | 0.17 Å | 다른 혈색소 분자와 만나는 면은 어떻게 달라질까? |
| H64 | 6.76 Å | 0.59 Å | 헴의 원위 쪽 환경은 어떤가? |
| H93 | 6.58 Å | 0.61 Å | 철에 배위하는 곁사슬은 어디에 놓이는가? |

- **E7V**에서 음전하를 띠던 글루탐산 자리에 소수성 발린이 들어온다. 탈산소 HbS가 서로 모여 긴 섬유를 이루는 현상을 이해하려면 이 표면과 이웃 분자의 접촉을 봐야 한다 [2]. 이 표로 뒷받침되는 관찰은 정상 E7이 자기 사슬의 헴에서 멀다는 점까지다.
- **철의 산화**는 `cn.pulm.methemoglobinemia.mechanism`에서 다룬다. Fe²⁺가 Fe³⁺가 되면 그 자리의 산소 운반에 문제가 생긴다. 혈장에 녹은 산소를 반영하는 PaO₂가 높아도 이 문제는 남는다.
- 같은 저산소 증상을 보더라도 적혈구가 모양을 잃는 과정과 헴이 산소를 싣지 못하는 과정을 구별해야 한다. 단일 사슬의 RMSD는 두 현상을 가르는 검사가 될 수 없다.

## AlphaFold·실험 구조 한계

예측 모델은 147개 잔기의 β 사슬 하나다. 평균 pLDDT 97.18, 평균 PAE 2.42 Å로 국소 접힘을 살펴보기 좋다. 여기에 헴이나 α 사슬, 이웃 혈색소 분자는 들어 있지 않다. E7에서 편차가 작은 이유를 생각할 때도 두 모델의 7번이 모두 글루탐산이라는 점이 먼저다.

등록된 2HBS는 탈산소 HbS, 1HHO는 산소화 혈색소다 [2, 3]. 두 항목은 서지 정보만 있어 이 저장소에서 HbS 섬유 사이 거리나 산소화 전후의 회전각을 측정할 수 없다. `sb-mod-05`의 국소 신뢰도와 복합체 해석을 함께 읽어 보자.

## 문헌

1. RCSB PDB 2HHB. The crystal structure of human deoxyhaemoglobin at 1.74 angstroms resolution. 대표 문헌 PMID 6726807 · doi:10.1016/0022-2836(84)90472-8
2. RCSB PDB 2HBS. The high resolution crystal structure of deoxyhemoglobin S. 대표 문헌 PMID 9325099 · doi:10.1006/jmbi.1997.1253
3. RCSB PDB 1HHO. Structure of human oxyhaemoglobin at 2.1 angstroms resolution. 대표 문헌 PMID 6644819 · doi:10.1016/S0022-2836(83)80313-1
