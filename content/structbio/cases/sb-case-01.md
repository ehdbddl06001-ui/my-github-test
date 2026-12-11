---
id: sb-case-01
type: structbio
kind: case
topic: Structural Biology
subtopic: "ABL1 T315I — 문지기 잔기 하나가 약을 밀어내는 방식"
uniprot: P00519
gene: ABL1
target_key: abl1
pdb_ids: [2HYY, 3IK3, 5MO4]
mutations: [T315I, Y253H, E255K]
drugs: ["imatinib(이매티닙)", "ponatinib(포나티닙)", "asciminib(아시미닙)"]
concepts: []
date: 2026-12-11
updated: 2026-12-11
confidence: medium
source: "문헌 6편(PubMed 로 번호 대조) + RCSB · AlphaFold DB 캐시(docs/assets/structbio/abl1*.json, 2026-12-11 수집). 거리 · pLDDT 는 그 캐시에서 셈했다"
tags: [structbio, abl1, cml, resistance, gatekeeper]
---

## 임상·약리 맥락

만성 골수성 백혈병(chronic myeloid leukemia, CML)은 BCR::ABL1 융합 단백질이 늘 켜져 있는 티로신 키나아제라서 생긴다. imatinib(이매티닙)이 그 키나아제를 막는다.

- imatinib 에 듣다가 재발한 환자들을 보니, 아홉 명 가운데 여섯 명에서 ABL 키나아제 도메인의 **트레오닌 하나가 아이소류신으로 바뀌어** 있었다. 그 트레오닌은 약과 수소결합을 이루는 자리였다. 세 명에서는 BCR-ABL 유전자 증폭이었다 [1].
- 2세대 약(nilotinib · dasatinib)이 나온 뒤에도 이 변이는 **모든 약에 교차 내성**이라 남은 문제였다 [2].
- ponatinib(포나티닙)은 그 자리를 비켜 가도록 설계됐다. T315I 를 포함한 모든 시험 변이를 억제했고 [2], 2상 임상에서 만성기 CML 환자 267명 중 56 % 가 주요 세포유전학적 반응을 보였다 — T315I 가 있는 하위군에서는 70 % 였다 [3].
- asciminib(아시미닙, ABL001)은 아예 다른 자리에 붙는다. 활성 부위가 아니라 미리스토일 주머니에 들어가 키나아제를 비활성 모양으로 묶는다. 촉매 부위 억제제와 **내성 변이의 양상이 달라서**, 둘을 같이 쓴 쥐에서는 완전한 질병 조절이 나왔다 [4].

번호 주의: 임상 문헌의 「T315」는 ABL1b 번호다. UniProt P00519(동형 IA)에서도 315번이 트레오닌이고(캐시로 확인), 같은 잔기를 ABL1a 번호로 T334 라 부르는 논문도 있다 — 5MO4 의 제목이 그렇다 [4].

## 구조적 기전

캐시에 담긴 두 실험 구조를 나란히 본다.

| 구조 | 무엇 | 해상도 | 사슬 · 잔기 |
| --- | --- | --- | --- |
| 2HYY | 야생형 ABL 키나아제 도메인 + imatinib [5] | 2.40 Å | A, 235–498(263 잔기) |
| 3IK3 | T315I 변이 + ponatinib(AP24534) [2] | 1.90 Å | A, 228–513(280 잔기) |
| 5MO4 | ABL1(T334I_D382N) + asciminib + nilotinib [4] | 2.17 Å | 좌표는 캐시에 없음(메타데이터만) |

::view abl1-2hyy

캐시에서 Cα 기준 최소 거리를 셈하면 두 구조에서 약이 같은 틈에 들어 있다.

| 잔기 | 2HYY — imatinib 까지 | 3IK3 — ponatinib 까지 |
| --- | --- | --- |
| 315(T → I) | 5.0 Å | 5.5 Å |
| M318(경첩) | 3.8 Å | 3.6 Å |
| K271(촉매 라이신) | 4.3 Å | 4.0 Å |
| E286(αC 나선) | 5.8 Å | 5.3 Å |
| D381(DFG) | 4.0 Å | 3.9 Å |
| Y253(P-고리) | 5.3 Å | 6.4 Å |

::view abl1-3ik3

- 315번은 두 엽 사이 경첩 옆, **ATP 주머니의 문지기** 자리다. 두 약 모두 그 바로 옆을 지난다.
- 트레오닌의 곁사슬에는 수소결합을 줄 수 있는 −OH 가 있다. 아이소류신에는 없고, 대신 가지 달린 탄화수소가 더 큰 자리를 차지한다. 수소결합 하나가 사라지고 입체 장애가 생긴다 — imatinib 이 이 자리의 트레오닌과 수소결합을 이룬다는 점이 처음부터 지적됐다 [1].
- ponatinib 은 삼중결합(에티닐) 연결기로 그 자리를 **얇게** 통과한다 [2]. 거리 표에서 보듯 315번과의 간격은 비슷한데, 그 틈을 지나는 부분의 굵기가 다르다.
- 3IK3 의 사슬을 UniProt 서열과 맞춰 보면 다른 잔기 네 개가 나온다: V228G · **T315I** · N336S · Q513R. T315I 가 바로 이 케이스의 변이이고, 나머지는 구성체 · 아형 차이다(캐시의 `diffs`).

### 예측 모델은 여기서 무엇을 해 주나

AlphaFold DB 의 ABL1 모델(AF-P00519-F1, v6)은 평균 pLDDT 63.4 로 낮아 보인다. 그러나 잔기별로 보면 **키나아제 도메인(대략 242–493번)은 평균 92.4, 94 % 가 70 을 넘는다**. 문지기 T315 는 95 다. 평균을 끌어내린 것은 516–1021번의 길게 풀린 구간(전체의 49 % 가 50 이하)이다.

- 쓸 수 있는 것: 도메인의 접힘, 문지기 자리의 위치.
- 쓸 수 없는 것: 약이 어떻게 붙는지(모델에 약이 없다), T315I 가 결합에 미치는 영향(5단계 · 6단계의 경고 — 변이 서열을 다시 접는 것으로는 답이 안 된다).

## 변이·결합 포켓 해석

- **T315I** — 문지기. 수소결합 하나를 잃고 입체 장애를 얻는다. 촉매 부위에 붙는 약 전반에 교차 내성 [1, 2].
- **Y253H · E255K** — P-고리. 약이 선호하는 모양이 아닌 쪽으로 키나아제를 기울인다. 거리 표에서 Y253 은 약에서 5~6 Å 로, 직접 닿기보다 주머니 모양을 바꾸는 쪽이다.
- **미리스토일 주머니** — 활성 부위가 아니다. asciminib 이 여기 붙어 비활성 모양을 만들고, 그래서 내성 변이 목록이 촉매 부위 억제제와 겹치지 않는다 [4]. 두 약을 묶는 근거가 구조에서 나왔다.
- 임상으로 옮기면: 내성이 생겼을 때 **어느 자리의 변이인가**에 따라 다음 약이 갈린다. T315I 면 ponatinib(또는 asciminib), P-고리 변이면 다른 선택.

## AlphaFold·실험 구조 한계

- 2HYY 는 야생형 + imatinib, 3IK3 은 변이 + ponatinib 이다. **변이와 약이 같이 바뀌었으므로** 두 구조의 차이를 전부 변이 탓으로 돌릴 수 없다. 변이만 비교하려면 같은 약과 함께인 야생형 · 변이형 한 쌍이 필요하다.
- 거리 표는 **Cα** 기준 최소 거리다. 실제 결합은 곁사슬과 약의 원자 사이에서 일어난다. 「약이 이 잔기와 수소결합한다」는 결론은 이 표로 내릴 수 없고, 그 주장은 논문 [1, 2] 에서 가져왔다.
- 두 구조는 결정 안의 한 모양이다. 2HYY 는 275번이, 3IK3 은 386–391번이 보이지 않는다(캐시의 잔기 번호 `res` 가 그 자리에서 건너뛴다). 안 보이는 구간은 없는 것이 아니라 그 결정에서 정해지지 않은 것이다.
- AlphaFold 모델에는 약 · 마그네슘 · ATP 가 없다. 리간드와 환경을 넣지 않은 예측이라는 한계가 실험 지도와의 직접 비교에서 확인됐다 [6].
- 5MO4 는 좌표를 캐시에 담지 않았다(등록부 `structures` 에 없다). 미리스토일 주머니 이야기는 문헌 [4] 의 서술이고, 이 저장소의 구조로 확인한 것이 아니다.

## 문헌

1. Gorre ME 외. Clinical resistance to STI-571 cancer therapy caused by BCR-ABL gene mutation or amplification. Science 2001. PMID 11423618 · doi:10.1126/science.1062538
2. O'Hare T 외. AP24534, a pan-BCR-ABL inhibitor for chronic myeloid leukemia, potently inhibits the T315I mutant and overcomes mutation-based resistance. Cancer Cell 2009. PMID 19878872 · doi:10.1016/j.ccr.2009.09.028
3. Cortes JE 외. A phase 2 trial of ponatinib in Philadelphia chromosome-positive leukemias. N Engl J Med 2013. PMID 24180494 · doi:10.1056/NEJMoa1306494
4. Wylie AA 외. The allosteric inhibitor ABL001 enables dual targeting of BCR-ABL1. Nature 2017. PMID 28329763 · doi:10.1038/nature21702
5. Cowan-Jacob SW 외. Structural biology contributions to the discovery of drugs to treat chronic myelogenous leukaemia. Acta Crystallogr D Biol Crystallogr 2007. PMID 17164530 · doi:10.1107/S0907444906047287
6. Terwilliger TC 외. AlphaFold predictions are valuable hypotheses and accelerate but do not replace experimental structure determination. Nat Methods 2024. PMID 38036854 · doi:10.1038/s41592-023-02087-4
