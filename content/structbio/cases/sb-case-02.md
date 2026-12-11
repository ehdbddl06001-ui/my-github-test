---
id: sb-case-02
type: structbio
kind: case
topic: Structural Biology
subtopic: "KRAS G12C — 없던 주머니를 약이 열고, 시스테인에 붙는다"
uniprot: P01116
gene: KRAS
target_key: kras
pdb_ids: [4OBE, 6OIM, 4LUC]
mutations: [G12C, G12D, Q61H]
drugs: ["sotorasib(소토라십, AMG 510)"]
concepts: []
date: 2026-12-11
updated: 2026-12-11
confidence: medium
source: "문헌 5편(PubMed 로 번호 대조) + RCSB · AlphaFold DB 캐시(docs/assets/structbio/kras*.json, 2026-12-11 수집). 거리 · pLDDT 는 그 캐시에서 셈했다"
tags: [structbio, kras, g12c, covalent, switch-ii, undruggable]
---

## 임상·약리 맥락

KRAS 는 암에서 가장 흔히 변이되는 발암유전자이고 [2], 오랫동안 「약으로 못 잡는 표적」으로 불렸다. 까닭은 구조에 있었다: GTP · GDP 를 피코몰 수준으로 꽉 붙들고, 알려진 알로스테릭 조절 자리가 없었다 [1].

- 2013년, **G12C 변이의 시스테인에 비가역적으로 붙는** 작은 분자들이 보고됐다. 야생형에는 반응하지 않는다(시스테인이 없으므로). 결정 구조에서 **이전 Ras 구조에는 없던 새 주머니**가 스위치 II 아래에서 나타났다 [1].
- 그 분자들이 붙으면 스위치 I · II 가 흐트러지고, GTP 보다 GDP 를 좋아하게 바뀌고, Raf 와의 결합이 약해졌다 [1].
- 그 계열을 다듬어 임상에 들어간 첫 KRAS G12C 억제제가 AMG 510(sotorasib)이다. 전임상에서 종양이 줄고, 면역이 살아 있는 쥐에서는 염증성 미세환경과 지속적인 완치가 나왔다 [2].
- 2상 임상: 이전 치료를 받은 KRAS p.G12C 변이 진행성 비소세포폐암 126명 가운데 평가 가능한 124명에서 객관적 반응 37.1 %(완전반응 3.2 % · 부분반응 33.9 %), 반응 지속 기간 중앙값 11.1개월 [3].

## 구조적 기전

캐시에 담긴 두 실험 구조를 나란히 본다.

| 구조 | 무엇 | 해상도 | 사슬 · 잔기 |
| --- | --- | --- | --- |
| 4OBE | 야생형 KRas + GDP [4] | 1.24 Å | A, 1–169(169 잔기) |
| 6OIM | G12C + sotorasib(AMG 510) + GDP · Mg [2] | 1.65 Å | A, 0–169(167 잔기, 105–107 결손) |

::view kras-6oim
::view kras-4obe

캐시에서 Cα 기준 최소 거리를 셈하면 두 구조가 전혀 다른 이야기를 한다.

| 잔기 | 4OBE — GDP 까지 | 6OIM — GDP 까지 | 6OIM — sotorasib 까지 |
| --- | --- | --- | --- |
| 12 (G → C) | 4.0 Å | 4.2 Å | **3.5 Å** |
| G13 | 3.5 Å | 3.5 Å | 5.4 Å |
| T35(스위치 I) | 7.6 Å | 7.9 Å | 5.8 Å |
| Q61(스위치 II) | 12.2 Å | 11.1 Å | **4.0 Å** |
| H95 | 16.0 Å | — | **4.3 Å** |
| Y96 | 13.9 Å | — | **3.7 Å** |
| Q99 | 17.9 Å | — | **4.4 Å** |

읽는 법:

- 12번 잔기는 두 구조에서 똑같이 뉴클레오타이드 옆이다(4.0 · 4.2 Å). G12C 는 **GDP 결합 자리를 건드리는 변이가 아니다** — 거기 있던 글리신이 시스테인으로 바뀌어 **반응할 수 있는 손잡이**가 생긴 것이다. 약은 그 시스테인에 3.5 Å 로 가장 가까이 있다(공유결합).
- H95 · Y96 · Q99 는 야생형 + GDP 구조에서 뉴클레오타이드로부터 14~18 Å 떨어져 있다. 그런데 6OIM 에서는 약과 3.7~4.4 Å 다. **약이 있을 때만 쓰이는 자리**, 즉 스위치 II 주머니다 [1, 2].
- Q61(스위치 II)도 GDP 에서 11~12 Å 인데 약에서는 4.0 Å 다. 약이 스위치 II 쪽에 자리 잡는다는 문헌의 서술과 맞는다 [1].
- 6OIM 사슬을 UniProt 서열(P01116, 4A 아형)과 맞춰 보면 **G12C** 외에 C51S · C80L · C118S 가 나온다 — 다른 시스테인을 일부러 바꾼 구성체다(반응을 G12C 하나로 좁히려는 설계). 151 · 153 · 165~168번 차이는 4A / 4B 아형 차이다(캐시의 `diffs`).

### 예측 모델은 여기서 무엇을 해 주나

AlphaFold DB 의 KRAS 모델(AF-P01116-F1, v6)은 평균 pLDDT 91.5, 77.8 % 가 90 을 넘는다. G12 는 94, H95 95, Y96 96, Q99 94 — 주머니를 이루는 잔기들의 국소 신뢰도가 모두 높다. PAE 평균 7.3 Å 로 한 덩어리로 잘 정해져 있다.

그런데 이 모델에는 **GDP · GTP · 마그네슘이 없고, 약도 없다.** 그래서 「스위치 II 주머니가 열려 있는가」를 이 모델로 판정할 수 없다. 높은 pLDDT 가 「리간드까지 맞다」는 뜻이 아니라는 5단계의 경고가 여기서 그대로 쓰인다.

::view kras

## 변이·결합 포켓 해석

- **G12C** — 12번이 시스테인이 되면서 공유결합 억제제의 표적이 된다. 야생형 KRAS 에는 그 자리에 시스테인이 없어 반응하지 않는다 — 이것이 선택성의 근거다 [1].
- **G12D · Q61H** — 시스테인이 아니다. 같은 전략을 쓸 수 없다(공유결합할 손잡이가 없다). 변이마다 다른 약이 필요하다는 뜻이고, 「KRAS 억제제」를 한 덩어리로 말할 수 없는 까닭이다.
- **스위치 II 주머니** — 리간드가 열어 주는 자리. 야생형 + GDP 구조만 보면 존재를 알 수 없다(위 거리 표).
- **GDP 쪽으로 기울이기** — 억제제가 붙으면 스위치가 흐트러져 GTP 선호가 꺾이고 Raf 결합이 약해진다 [1]. 즉 약은 「효소를 막는다」기보다 **단백질을 꺼진 상태로 기울인다**.

## AlphaFold·실험 구조 한계

- 두 구조의 차이에는 변이(G12C) · 약(sotorasib) · 구성체(시스테인 셋 치환) 셋이 섞여 있다. 주머니가 「약 때문에 열렸다」는 결론은 문헌 [1, 2] 의 비교에서 오고, 이 두 구조만으로는 세 요인을 가를 수 없다.
- 거리 표는 **Cα** 기준이다. 공유결합 자체(G12C 의 황 원자와 약의 탄소)는 곁사슬 원자 사이의 일이고, 이 표로는 「가장 가깝다」까지만 말할 수 있다.
- 6OIM 은 105–107번이 보이지 않는다(캐시의 잔기 번호 `res` 가 104 다음 108 로 건너뛴다). 4OBE 는 169번까지 보이지만, KRAS 의 막 부착에 쓰이는 C 말단(170~189번, C186 의 프레닐화)은 두 구조 모두에 없다. 세포막에서의 배치는 이 구조로 말할 수 없다.
- AlphaFold 모델은 단량체 · 리간드 없음 · 4A 아형이다. 아형 번호 차이(151 · 153 · 165~168)를 모른 채 결정 구조와 번호를 맞추면 틀린다.
- 예측 구조는 유용한 가설이지 실험 구조의 대체가 아니라는 점은 실험 지도와의 직접 비교에서 확인됐다 [5].

## 문헌

1. Ostrem JM 외. K-Ras(G12C) inhibitors allosterically control GTP affinity and effector interactions. Nature 2013. PMID 24256730 · doi:10.1038/nature12796
2. Canon J 외. The clinical KRAS(G12C) inhibitor AMG 510 drives anti-tumour immunity. Nature 2019. PMID 31666701 · doi:10.1038/s41586-019-1694-1
3. Skoulidis F 외. Sotorasib for Lung Cancers with KRAS p.G12C Mutation. N Engl J Med 2021. PMID 34096690 · doi:10.1056/NEJMoa2103695
4. Hunter JC 외. In situ selectivity profiling and crystal structure of SML-8-73-1, an active site inhibitor of oncogenic K-Ras G12C. Proc Natl Acad Sci U S A 2014. PMID 24889603 · doi:10.1073/pnas.1404639111 (4OBE 의 대표 문헌)
5. Terwilliger TC 외. AlphaFold predictions are valuable hypotheses and accelerate but do not replace experimental structure determination. Nat Methods 2024. PMID 38036854 · doi:10.1038/s41592-023-02087-4
