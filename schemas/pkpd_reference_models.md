# 표준 집단약동학(PopPK) · 약물유전(PGx) 수식 및 파라미터 검증표 (`schemas/pkpd_reference_models.md`)

이 문서는 **v103 (`docs/twin-pkpd.js`)** 약물유전 PK/PD 미니 트윈 시뮬레이터의 의학적·수리적 기준을 고정하기 위한 참조 사양이다.
`schemas/digital_twin_rules.md` 와 `schemas/twin_state.schema.json` 을 따른다.

> **구현 상태(2026-12-18)** — 이 사양은 **아직 `docs/twin-pkpd.js` 에 구현되지 않았다.** 지금 시뮬레이터는 무차원 노출을 쓰는 1구획 교육용 대리 모형이고, 화면 단위도 `INR 눈금` · `mcg/mL 눈금`(합성 눈금)이다. 이 문서에서 반영된 것은 §3.3 의 와파린 효과 지연(일차 지연 τ = 60 h) 하나다. §2 의 Goti 2구획 식 · `AUC24`, §3 의 IWPC 용량식, 검증 케이스 V1~V3 · W1~W3 는 시험으로 고정돼 있지 않다. 구현할 때는 ① 계수를 1차 원문과 사람이 대조하고 ② 검증 케이스를 `pipelines/test_pkpd_twin.py` 에 넣은 뒤 ③ 단위를 실제 단위로 되돌린다. 지시서 `prompts/upgrade_14_v103_pkpd_minitwin.md` 의 정정 블록과 같이 본다.

---

## 1. 목적 및 안전 경계

1. **합성/교육용 시뮬레이션 전용**: 이 문서와 v103 시뮬레이터는 의학 학습 및 VVUQ(예측 대 실측 보정) 교육 목적이며, **실제 환자 투약 결정에 사용할 수 없다**(`privacy_tier: "synthetic_educational"`).
2. **근거 무결성 원칙**: 아래에는 1차 문헌·공식 가이드라인에서 확인된 PMID/DOI, 구조 식, 계수만 수록한다. 원문 Table 2 의 미세 보조 상수나 잔차오차 상세 모수처럼 1차 원문 대조가 추가로 필요한 항목은 명시적으로 **`원문 Table 2 대조 필요`** 로 표기하고 임의로 채우지 않는다.

---

## 2. 반코마이신 (Vancomycin) 표준 PopPK 모델 및 AUC/MIC 기준

### 2.1 근거 문헌

| 구분 | 출처 | 핵심 내용 | 근거 표지 |
|---|---|---|---|
| **Goti et al. (2018)** | *Ther Drug Monit* 2018;40(2):212–221 · **PMID: 29470227** · DOI: `10.1097/FTD.0000000000000490` | 성인 입원환자(혈액투석 포함/비포함) 대상 2-컴파트먼트 1차 소실 PopPK 모델 (가장 널리 쓰이는 MIPD 표준 모델 중 하나) | 1차 문헌 확인 |
| **Thomson et al. (2009)** | *J Antimicrob Chemother* 2009 · **PMID: 19299472** | 성인 2-컴파트먼트 PopPK 모델 (전형적 `CL = 3.0 L/h`, `CrCl = 66 mL/min` 기준 10 mL/min 당 15.4% 변화, `Vss = 1.4 L/kg`) — 비교 검증용 | 1차 문헌 확인 |
| **ASHP / IDSA / PIDS / SIDP 2020 합의 지침** | Rybak et al., *Am J Health Syst Pharm* 2020;77(11):835–864 · **PMID: 32191793** · DOI: `10.1093/ajhp/zxaa036` (동반 요약 *Clin Infect Dis* **PMID: 32658968**) | 중증 MRSA 감염에서 목표 **`AUC24 / MIC = 400–600 mg·h/L`** (`MIC = 1 mg/L` 가정), 최저농도(trough) 단독 대신 **베이즈 MIPD 기반 AUC 모니터링** 권고 | 공식 가이드라인 |

### 2.2 Goti (2018, PMID: 29470227) 구조식 및 파라미터

- **구조 모델**: 2-컴파트먼트 선형 소실 모델 (`CL`, `V1`, `V2`, `Q`)
- **주요 공변량 식 (비투석 입원환자 기준)**:
  - $$\text{CL (L/h)} = 4.5 \times \left(\frac{\text{CrCl}}{120}\right)^{0.8}$$
    *(Cockcroft-Gault $\text{CrCl}$ 은 흔히 최대 `150 mL/min` 으로 상한 처리)*
  - $$V_1 \text{ (L)} = 58.4 \times \left(\frac{\text{BW}}{70}\right)$$
  - $$V_2 \text{ (L)} = 38.4$$
  - $$Q \text{ (L/h)} = 6.5$$
- **개체 간 변이(BSV / IIV, 지수 오차 모형 기준 일반 보고 CV%)**:
  - `CL`: 약 `39.8%` (`omega_CL ≈ 0.398`)
  - `V1`: 약 `81.6%`
  - `V2`: 약 `57.1%`
- **원문 대조 보류 항목**:
  - 혈액투석(`DIAL = 1`) 공변량 계수 및 비례/가법 잔차오차($\sigma_{\text{prop}}, \sigma_{\text{add}}$)의 정확한 원문 추정치 → **`원문 Table 2 대조 필요`** (v103 교육용 시뮬레이터에서는 비투석 환자 범위로 한정하고, 관측 오차 표준편차는 교육용 보수 기본값(예: 비례 `15%` + 가법 `1.0 mg/L`)임을 UI에 명시).

### 2.3 v103 순수 JS 닫힌 해 & 베이즈 MAP 갱신식

v103 (`docs/twin-pkpd.js`) 에서는 2-컴파트먼트 선형 미분방정식의 수치적분(작은 step $\Delta t$, 예: `0.1 h` RK2/Euler) 또는 1-컴파트먼트 간헐적 정맥주입 닫힌 해(비교용)를 순수 JS 로 계산한다:

1. **간헐적 정맥주입 (주입시간 $T_{\text{inf}}$, 투여간격 $\tau$, 1-컴파트먼트 기준 참고식, 2-컴파트먼트는 수치적분 권장)**:
   - 주입 중 ($0 \le t' \le T_{\text{inf}}$):
     $$C(t') = \frac{R_0}{\text{CL}}\left(1 - e^{-k_e t'}\right) + C_{\text{pre}} e^{-k_e t'}, \quad R_0 = \frac{\text{Dose}}{T_{\text{inf}}},\; k_e = \frac{\text{CL}}{V}$$
   - 주입 종료 후 ($T_{\text{inf}} < t' \le \tau$):
     $$C(t') = C(T_{\text{inf}}) \, e^{-k_e (t' - T_{\text{inf}})}$$
   - 항정상태 24시간 AUC:
     $$\text{AUC}_{24} = \frac{\text{Daily Dose (mg/day)}}{\text{CL (L/h)}}$$
2. **베이즈 MAP 사후 갱신 (1D 격자 적분 · 외부 라이브러리 0)**:
   - 개인 청소율 모수 $\text{CL}_{\text{ind}}(\eta) = \text{CL}_{\text{pop}} \cdot \exp(\eta)$ 에 대해 $\eta \in [-3\omega, +3\omega]$ 격자(예: 121점) 위에서 로그 사후밀도 계산:
     $$\log p(\eta \mid C_{\text{obs}}) \propto -\frac{1}{2}\left(\frac{\eta}{\omega_{\text{CL}}}\right)^2 - \sum_{k} \left[\frac{(C_{\text{obs},k} - C_{\text{pred},k}(\eta))^2}{2\,\sigma_k^2(\eta)} + \log \sigma_k(\eta)\right]$$
   - 정규화된 사후확률 가중치 $w(\eta)$ 로 사후 평균 궤적과 **95% 예측구간(`pi_95_low`, `pi_95_high`)** 을 직접 도출한다.

### 2.4 반코마이신 검증 테스트 케이스 (`test_pkpd_twin.py` 용)

| 케이스 ID | 입력 공변량 · 투여 | 기대 사전값 (Goti 식) | 기대 동작 (검증 기준) |
|---|---|---|---|
| **V1 (정상 신기능)** | `BW = 70 kg`, `CrCl = 100 mL/min`, `1000 mg q12h` (2000 mg/day) | `CL ≈ 3.89 L/h`, `AUC24 ≈ 514 mg·h/L` | `AUC24` 가 목표 구간 `400–600 mg·h/L` 내부로 판정 |
| **V2 (중등도 신기능 저하)** | `BW = 70 kg`, `CrCl = 40 mL/min`, `1000 mg q12h` | `CL ≈ 1.87 L/h`, `AUC24 ≈ 1070 mg·h/L` | 목표 상한 `600` 초과 경고 및 감량/간격 연장 필요 표시 |
| **V3 (실측 고농도 입력 갱신)** | V1 조건에서 항정상태 직전 실측 trough `C_obs = 22.0 mg/L` 입력 (사전 예측 대비 높음) | 사후 `CL` 하향(`eta < 0`) | 사후 예측 trough 가 `22.0 mg/L` 쪽으로 이동하고, 사후 `95% PI` 폭이 사전 `95% PI` 폭보다 좁아지며 `vvuq.has_observed_update == True` |

---

## 3. 와파린 (Warfarin) 표준 약물유전 및 PK/PD 모델

### 3.1 근거 문헌

| 구분 | 출처 | 핵심 내용 | 근거 표지 |
|---|---|---|---|
| **IWPC (2009)** | International Warfarin Pharmacogenetics Consortium, *N Engl J Med* 2009 · **PMID: 19228618** · DOI: `10.1056/NEJMoa0809329` | 임상 + `CYP2C9` + `VKORC1` 유전형 기반 주간 유지용량 예측 표준 회귀식 | 1차 문헌 확인 |
| **Hamberg et al. (2007)** | *Clin Pharmacol Ther* 2007;81(4):529–538 · **PMID: 17301738** | Age, `CYP2C9`, `VKORC1` 을 포함한 S-와파린 PK–INR PD 모형 기초 | 1차 문헌 확인 |
| **Hamberg et al. (2010)** | *Clin Pharmacol Ther* 2010;87(6):727–734 · **PMID: 20410877** | `CYP2C9`(CL) · `VKORC1`(EC50 약 2배 차이) · 이중 transit 구획(`MTT1`, `MTT2`) 기반 INR 응답 모형 | 1차 문헌 확인 |

### 3.2 IWPC (2009, PMID: 19228618) 검증 완료 수식 및 계수표

$$\sqrt{\text{Weekly Dose (mg)}} = 5.6044 - 0.2614 \times \text{Age (decades)} + 0.0087 \times \text{Height (cm)} + 0.0128 \times \text{Weight (kg)} + \beta_{\text{VKORC1}} + \beta_{\text{CYP2C9}} + \beta_{\text{Race}} + \beta_{\text{Meds}}$$

| 항목 | 범주 | 계수 ($\beta$) |
|---|---|---|
| **VKORC1 (`-1639G>A` / rs9923231, 기준 `G/G`)** | `A/G` | `-0.8677` |
| | `A/A` | `-1.6974` |
| | `Unknown` | `-0.4854` |
| **CYP2C9 (기준 `*1/*1`)** | `*1/*2` | `-0.5211` |
| | `*1/*3` | `-0.9357` |
| | `*2/*2` | `-1.0616` |
| | `*2/*3` | `-1.9206` |
| | `*3/*3` | `-2.3312` |
| | `Unknown` | `-0.2188` |
| **Race (기준 White)** | `Asian` | `-0.1092` |
| | `Black or African American` | `-0.2760` |
| | `Missing or Mixed` | `-0.1032` |
| **병용 약물** | `Enzyme inducer` (rifampin, carbamazepine, phenytoin) | `+1.1816` |
| | `Amiodarone` | `-0.5503` |

- 주간 권장 용량: $\text{WeeklyDose} = \left(\sqrt{\text{Weekly Dose}}\right)^2$, 일일 용량 $\approx \text{WeeklyDose} / 7$.

### 3.3 Hamberg (2007/2010) 기전 연결 & v103 동적 INR 교육용 모델

- **문헌 기전 구조**:
  - S-와파린 청소율 `CL` 은 `CYP2C9` 대사 유전형(`*1`, `*2`, `*3`) 과 연령에 의해 감소한다.
  - `VKORC1` 유전형은 약효 민감도(`EC50`) 를 약 2배 범위에서 변화시킨다.
  - 응고인자 합성과 혈중 소실 지연 때문에 약물 투여 후 `INR` 상승까지 지연 시간(`MTT1`, `MTT2` 이중 transit 구획)이 존재한다.
- **원문 대조 보류 항목**:
  - Hamberg (2010) NONMEM 원문 Table 2 의 정확한 `MTT1`, `MTT2`, Hill 계수 $\gamma$, 비례/가법 잔차 분산 추정치 → **`원문 Table 2 대조 필요`**.
- **v103 교육용 동적 INR 대리식 (IWPC 앵커 + 베이즈 민감도 갱신)**:
  - IWPC 식에서 계산된 개인 일일 유지용량 $D_{\text{iwpc}}$ 를 목표 `INR = 2.5` (범위 `2.0–3.0`) 에 대응하는 기준 용량으로 두고, 일차 지연 응답 시정수($\tau_{\text{lag}} \approx 48\text{–}72\text{ h}$) 및 개체 민감도 승수 $S_{\text{ind}} = \exp(\eta_S)$ 로 시간별 $\text{INR}(t)$ 궤적과 `95% PI` 를 계산한다.
  - 사용자가 Day 3–5 실측 `INR` 을 입력하면 1D 격자 베이즈 MAP 로 $\eta_S$ 를 갱신해 이후 `INR` 궤적과 조정 용량을 산출한다(교육용 대리 모형임을 UI 에 명시).

### 3.4 와파린 검증 테스트 케이스 (`test_pkpd_twin.py` 용)

| 케이스 ID | 입력 공변량 · 유전형 | 기대 계산값 (IWPC 수식) | 기대 동작 (검증 기준) |
|---|---|---|---|
| **W1 (한국인 `VKORC1 A/A`, `CYP2C9 *1/*1`)** | 60세(`6.0` decades), `170 cm`, `70 kg`, `Asian`, `VKORC1 A/A`, `CYP2C9 *1/*1`, 병용약 없음 | $\sqrt{D} = 4.6044$ → 주간 `21.20 mg/wk` (`~3.03 mg/day`) | 수치 오차 `±0.05 mg/wk` 이내 일치 |
| **W2 (`CYP2C9 *1/*3` 추가)** | W1 동일 조건 + `CYP2C9 *1/*3` (`-0.9357`) | $\sqrt{D} = 3.6687$ → 주간 `13.46 mg/wk` (`~1.92 mg/day`) | W1 대비 권장 용량이 유의하게 감소 |
| **W3 (Day 4 과응고 실측 갱신)** | W1 조건에서 Day 4 실측 `INR = 3.5` 입력 (사전 예측 `~2.2`) | 사후 민감도 $\eta_S > 0$ 상향 | 권장 유지 용량이 하향 제안되고 사후 `95% PI` 폭이 축소되며 `vvuq.has_observed_update == True` |

---

## 4. VVUQ 검증 및 `twin_state.schema.json` 매핑 규칙

1. 모든 시뮬레이션 결과는 `simulations[]` 원소 규격(`sim_id`, `model_type: "pkpd"`, `intervention`, `predicted_mean`, `pi_95_low`, `pi_95_high`, `unit`)을 따른다.
2. 불변성 검사: `pi_95_low <= predicted_mean <= pi_95_high` 를 항상 만족해야 하며, 실측값 갱신 전에는 `maturity_stage: "l3_mechanism_sim"`, 실측값 1회 이상 반영 후에는 `vvuq.has_observed_update: true`, `mae`, `pi95_coverage` 를 산출해 `"l4_verified_twin"` 조건을 충족한다.
