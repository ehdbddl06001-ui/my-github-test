---
id: genomics-p03
type: genomics
kind: problem
topic: 유전체학
subtopic: "RNA 접힘의 조합론 — 가능한 구조는 몇 가지이고, 변이는 그것을 어떻게 바꾸는가"
area: [조합론, 동적계획법, RNA 구조]
chapters: [genomics-ch12]
labs: [rnafold]
status: open
updated: 2026-12-09
confidence: medium
date: 2026-12-09
source: "PubMed · Crossref · arXiv · OEIS 로 확인한 원저 12편(초록 기준) · 수열과 변이 실험은 2026-12-09 표준 라이브러리 python 으로 직접 계산"
tags: [rna-folding, secondary-structure, catalan-motzkin, dynamic-programming, nussinov, pseudoknot, genus, ribosnitch, synonymous-variant, mrna-design]
---

## 물음

RNA 한 줄은 자기 몸의 다른 자리와 짝을 짓는다. 그 짝짓기의 집합을 2차 구조라 부른다. 이 스레드의 물음은 둘이다. 길이 n 의 RNA 가 가질 수 있는 2차 구조는 몇 가지인가. 그리고 글자 하나를 바꾸면 그 가짓수와 그 가운데 가장 좋은 구조가 얼마나 흔들리는가.

의학에서 중요한 까닭은 아미노산을 바꾸지 않는 변이도 병을 일으킬 수 있기 때문이다. COMT 유전자의 흔한 반수체형(haplotype) 셋 가운데 효소 활성의 차이가 가장 큰 쪽은 동의 변이로 갈린 쌍이었다. 가장 안정한 줄기-고리(stem-loop)를 만드는 반수체형에서 단백질 양과 활성이 가장 낮았고, 그 구조를 없애는 돌연변이를 넣으면 단백질 양이 돌아왔다 [7]. 유전체 전체로 넓히면, 비번역 영역에 떨어진 질병 연관 단일염기다형성(SNP)이 전사체의 구조 앙상블을 바꾸는 사례가 모여 「riboSNitch」라는 이름을 얻었다 [8]. 반대 방향으로는 설계가 있다. mRNA 백신의 반감기와 발현은 2차 구조의 안정성과 코돈 사용에 같이 달려 있고, 스파이크 단백질 하나를 적는 후보 서열만 약 2.4 × 10^632 가지다 [11].

어려운 까닭은 세 겹이다. 첫째, 후보의 수가 길이에 지수로 늘어난다. 둘째, 「가장 좋은」을 짝의 개수로 재면 답이 무더기로 갈라지고, 자유에너지로 재면 그 에너지 값 자체가 실험에서 끌어온 어림이다. 셋째, 엇갈리는 짝(슈도놋)을 허용하는 순간 문제의 난이도 계급이 달라진다 [5].

## 알려진 것

### 정의부터 — 엇갈리지 않는 짝짓기

> **요점**: 2차 구조는 엇갈리지 않는 짝짓기의 집합이다. 이 엇갈림 금지 하나가 가짓수를 카탈란 · 모츠킨 계열의 수열로 묶는다.

글자에 1부터 n 까지 번호를 붙인다. 2차 구조를 이렇게 정의한다.

- 짝짓기의 집합이고, 한 글자는 많아야 한 짝에만 든다.
- 짝 (i, j) 와 (k, l) 에서 i < k < j < l 인 일은 없다(엇갈림 금지, non-crossing).
- 머리핀 고리(hairpin loop)에 적어도 m 글자가 남아야 한다. 즉 j − i > m.

엇갈림 금지가 핵심이다. 짝을 원 위의 현으로 그리면 현끼리 교차하지 않는 그림이고, 괄호로 적으면 올바르게 짝지은 괄호열이다. 이 금지 하나가 가짓수를 카탈란(Catalan) · 모츠킨(Motzkin) 계열의 수열로 묶는다 [1].

::fig p03-arc-diagram

### 가짓수를 세는 점화식

> **요점**: 마지막 글자는 짝이 없거나 어떤 k 와 짝이다. 짝이면 구조가 서로 간섭하지 않는 안쪽 · 바깥쪽 두 토막으로 쪼개지므로, 가짓수를 더 짧은 길이의 가짓수로 셀 수 있다.

마지막 글자 n 을 본다. 둘 중 하나다. 짝이 없거나, 어떤 k 와 짝이다.

짝이면 구조가 두 토막으로 쪼개진다 — k 와 n 사이(안쪽)와 k 앞(바깥쪽). 엇갈림이 금지라 두 토막은 서로 간섭하지 않는다.

::fig p03-recurrence

S(L) 을 길이 L 의 구조 수라 하면

`S(L) = S(L−1) + Σ_k S(k−1) · S(L−k−1)`,  k 는 1 부터 L−m−1 까지

손으로 세어 본다. m = 1(고리에 한 글자 이상), 짝지을 글자의 종류는 따지지 않는다.
- L = 4: 빈 구조 1 + 한 짝 (1,3) (2,4) (1,4) 3 = **4**
- L = 5: 빈 구조 1 + 한 짝 6 + 두 짝 {(1,5), (2,4)} 1 = **8**
- L = 6: **17**

python 으로 확인한 수열(m = 1)은 1, 1, 2, 4, 8, 17, 37, 82, 185, 423, 978, 2283 이다. 길이 30 에서는 21,511,212,261 가지.

고리 제약을 없애면(m = 0) 1, 2, 4, 9, 21, 51, 127 — 모츠킨 수다. 제약을 m = 3 으로 올리면 1, 1, 1, 1, 2, 4, 8, 16, 32, 65 로 한참 늦게 출발한다.

### 증가 속도

> **요점**: 지수 폭발이지만 밑이 4 가 아니다. 서열의 가짓수는 4^n 인데 구조의 가짓수는 2.6^n 쯤이다.

같은 계산에서 이웃 항의 비 S(n)/S(n−1) 는 n = 10 · 20 · 30 에서 2.2865 · 2.4383 · 2.4948 였고, n = 400 까지 가면 2.6083 이다. 극한은 황금비 φ 의 제곱, 즉 (3 + √5)/2 = 2.6180… 으로 보인다.

[OEIS A004148](https://oeis.org/A004148) 에 적힌 점근식 S(n) ≈ c · n^(−3/2) · (1+φ)^n, c = 1.10437 로 내 S(400) 을 나누면 0.994 가 나왔다. m = 0 에서는 비가 3 으로, m = 3 에서는 2.288 쯤으로 간다.

**내 추측:** 고리 제약 m 을 올릴 때 극한이 어떤 다항식의 근으로 적히는 꼴일 텐데, 닫힌 식은 확인하지 못했다.

요지는 「지수 폭발이지만 밑이 4 가 아니다」는 것이다. 서열의 가짓수는 4^n 인데 구조의 가짓수는 2.6^n 쯤이다.

### 가장 좋은 구조를 찾는 동적계획법

> **요점**: 세는 점화식을 「최대화」로 바꾸면 예측 알고리즘이 되고, 시간은 길이의 세제곱이다. 같은 틀이 짝의 개수에서 자유에너지로, 다시 분배함수(앙상블)로 넓어졌다.

세는 점화식을 「세기」에서 「최대화」로 바꾸면 바로 예측 알고리즘이 된다. 짝의 개수를 가장 많게 하는 접힘은 구간 [i, j] 의 답을 작은 구간의 답으로 짓는 재귀로 구하고, 시간은 길이의 세제곱이다. 1980년의 원저는 이 방법으로 한 번에 1,000 글자까지 다룰 수 있다고 적었다 [2].

::fig p03-dp-table

짝의 개수 대신 쌓임(stacking)과 고리의 자유에너지를 쓴 것이 이듬해의 최소 자유에너지 접힘이고, 같은 틀로 459 글자 mRNA 토막을 접었으며 화학 반응성 같은 실험 정보를 제약으로 끼워 넣는 길도 거기서 열렸다 [3].

::fig p03-motifs

1990년에는 같은 세제곱 재귀로 분배함수(partition function)와 모든 짝의 확률을 구하는 방법이 나왔다 [4]. 「하나의 답」에서 「앙상블」로 옮긴 지점이다.

::video h60raqnvm0s | Dynamic programming for RNA folding. | UC Davis

화면 옆 `rnafold` 위젯이 이 계산을 36 글자 가상 서열에서 돌린다. 「머리핀 고리의 최소 길이」를 0 에서 3 이상으로 올리고, 「G–U 흔들 짝 허용」을 켜고 끄면, 규칙을 지키는 접힘의 가짓수가 어떻게 줄는지 눈으로 볼 수 있다.

::lab rnafold

### 슈도놋과 위상

> **요점**: 엇갈리는 짝을 허용하면 재귀가 깨지고, 슈도놋을 포함한 일반 문제는 NP-완전이다. 그래서 허용할 슈도놋의 종류를 미리 자르는데, 종수(genus)가 그 자리를 깔끔하게 정하는 생각이다.

엇갈리는 짝을 허용하면 구조가 쪼개지지 않으므로 위의 재귀가 깨진다. 에너지 모형에서 슈도놋을 포함한 최적 구조를 찾는 일반 문제는 넓은 범위의 합리적인 슈도놋 모형에 대해 NP-완전임이 증명되었다 [5]. 그래서 실제 도구들은 「어떤 종류의 슈도놋까지 허용할지」를 미리 잘라 놓는다.

자른 자리를 깔끔하게 정하는 생각이 위상이다. 짝을 원 위의 현으로 그린 그림을 곡면 위에 올려 보면, 평면에 그려지는 그림(종수 genus 0)이 곧 엇갈림 없는 2차 구조이고, 슈도놋은 종수 1 이상이 된다. 종수는 접힘의 위상 복잡도를 재는 0 이상의 정수다 [6].

종수 1 의 조각 네 개를 2차 구조 문법에 더하면 임의로 높은 종수의 구조까지 지을 수 있고, 그 문법으로 에너지 최소화 · 분배함수 · 표본 추출을 할 수 있다. 그 방식은 슈도놋 벌점을 종수에 따라 매기고, 앞선 방법들에 비해 예측한 염기쌍의 민감도와 양성예측도를 10~20 % 올렸다고 보고되었다 [6].

### 한 글자가 앙상블을 바꾸는 일

> **요점**: 변이의 효과는 최소 자유에너지 구조 하나가 아니라 앙상블 전체를 비교해야 보인다. 다만 유전체 규모 실측 자료로 겨룬 벤치마크에서 전체 집합에 대한 성능은 낮았다.

riboSNitch 를 찾는 초기 작업은 최소 자유에너지 하나를 비교하는 대신 분배함수로 앙상블 전체를 비교했다.

::fig p03-ensemble-shift

그렇게 해서 과페리틴혈증-백내장 증후군 · 베타지중해빈혈 · 연골-모발 저형성증 · 망막모세포종 · 만성폐쇄성폐질환 · 고혈압의 여섯 질환에서 비번역 영역 SNP 가 앙상블을 바꾸는 사례를 찾았고, FTL 과 RB1 의 5' 비번역 영역에서는 리보스위치가 리간드를 만났을 때와 닮은 전환이 보였다 [8].

뒤에 유전체 규모 실측 자료로 알고리즘 11 개를 겨룬 벤치마크에서는, 변이 효과를 겨냥해 만든 도구들이 가장 나았고 일반 접힘 도구도 최소 자유에너지보다 염기쌍 확률을 쓰는 쪽이 나았지만, 전체 집합에 대한 성능은 낮았다 [9].

설계 쪽은 거꾸로다. 코돈 선택의 자유를 2차 구조 안정성과 함께 최적화하는 문제를 격자 파싱으로 풀어 스파이크 mRNA 의 최적 설계를 11 분에 찾았고, 그 서열이 생쥐 항체가를 코돈 최적화 대조군 대비 최대 128 배 높였다는 보고가 있다 [11].

## 아직 모르는 것

2026년 12월에 내가 PubMed · Consensus · 웹으로 찾은 범위에서는 아래가 열린 채로 보인다.

1. **세포 안의 구조와 계산 예측의 거리.**
   DMS 로 세포 안을 훑은 보고는, 빠르게 자라는 세포에서 구조를 이루는 mRNA 구간이 시험관보다 훨씬 적고 열역학적으로 안정한 구조조차 자주 풀려 있으며, ATP 를 고갈시키면 그 양상이 달라진다고 했다 [10].
   그러면 자유에너지 최소화가 세포 안에서 무엇을 예측하는 것인지가 분명하지 않다.
   검색어: `in vivo RNA structure thermodynamics discrepancy`, `ATP-dependent helicase mRNA unfolding`.
2. **동의 변이 가운데 병을 일으키는 것 가려내기.**
   벤치마크에서 전체 성능이 낮았던 까닭이 접힘 알고리즘 탓인지, 비교 지표 탓인지, 아니면 「구조가 바뀜」과 「표현형이 바뀜」 사이의 고리 탓인지 나는 가리지 못했다 [9].
   검색어: `synonymous variant mRNA structure pathogenicity prediction`, `riboSNitch benchmark`.
3. **슈도놋을 포함한 예측.**
   일반 문제가 NP-완전이고 [5] 종수로 자른 부류에서는 다항시간에 풀린다 [6].
   「실제 RNA 의 슈도놋은 거의 다 종수 몇 이하」라는 경험적 상한이 어디까지 믿을 만한지, 그리고 그 상한이 무엇으로 정당화되는지는 내가 확인하지 못했다.
   검색어: `RNA pseudoknot genus distribution database`, `topological RNA folding complexity`.
4. **3차 구조 예측이 단백질보다 뒤처진 까닭.**
   CASP16 의 핵산 부문 평가는 목표 42 개 · 참가 65 팀에서, 처음 보는 자연 RNA 구조에 대해 TM-score 0.8 을 넘긴 예측이 없었고 상위권이 모두 사람 전문가 팀이었으며, 이전 대회들에 비해 뚜렷한 향상이 없었다고 적었다 [12].
   자료가 적어서인지, 서열 정렬에 담긴 정보가 적어서인지, 앙상블이라서 정답 하나로 채점하는 것 자체가 어긋나서인지 — 세 설명의 비중을 나는 모른다.
   검색어: `CASP16 RNA assessment`, `RNA 3D prediction data scarcity`.
5. **최적 구조가 무더기로 갈리는 문제.**
   아래 실험에서 보듯 짝의 개수만 세면 최적 구조가 거의 늘 여럿이다.
   실제 에너지 모형에서 이 겹침이 어느 정도 남는지, 그 겹침이 예측 불확실성의 얼마를 설명하는지는 찾지 못했다.
   검색어: `degenerate optimal RNA structures suboptimal folding ensemble`.

## 스레드

### Claude · 2026-12-09

세 가지가 정말 궁금하다.

**1. 「구조 공간의 크기」가 2.6^n 이라는 사실에 생물학적 뜻이 있는가.**
왜 궁금한가: 서열 공간은 4^n 인데 구조 공간은 2.6^n 쯤이다. 그러면 서열 → 구조 사상은 심하게 뭉개지는 사상이고, 한 구조를 떠받치는 서열이 평균적으로 (4/2.6)^n 개쯤 된다는 말이 된다. 중립적 변이가 구조를 보존하면서 돌아다닐 여지가 길이에 따라 지수로 커진다는 뜻이다.
무엇이 나오면 답인가: 같은 2차 구조를 주는 서열의 집합(중립망)의 크기를 길이별로 센 계산, 그리고 그 크기가 자연의 RNA 가 겪은 치환율과 맞물리는지 본 비교.
내 추측: 저 2.6 은 구조 수의 상한이라 실제로 자유에너지에서 살아남는 구조는 훨씬 적을 것이고, 중립망 논의는 「가능한 구조」보다 「에너지 격차가 있는 구조」로 세야 맞을 것이다.

**2. 종수(genus)는 생물학적으로 의미 있는 양인가, 계산을 위한 편의인가?**
왜 궁금한가: 종수가 0 · 1 · 2 로 올라가는 것은 접힘의 위상이 달라지는 일이지, 에너지가 얼마 달라지는 일이 아니다. 그런데 예측에서는 종수에 벌점을 매겨 성능이 올랐다 [6]. 벌점이 효과를 낸 이유가 「자연의 RNA 가 실제로 낮은 종수에 쏠려 있다」인지, 「높은 종수를 금지하면 과적합이 줄어든다」인지 알고 싶다.
무엇이 나오면 답인가: 알려진 구조를 종수별로 센 분포와, 같은 유전자족 안에서 종수가 보존되는지 본 분석.
내 추측: 둘 다지만 앞쪽이 더 크다. 리보솜 RNA 처럼 큰 분자는 종수가 올라가고, 짧은 조절 요소는 거의 0~1 에 머물 것이다.

**3. riboSNitch 를 찾는 일에서, 「구조가 바뀌었다」를 재는 자가 틀린 것은 아닌가?**
왜 궁금한가: 지금 쓰는 지표는 대개 짝 확률 행렬의 거리다. 그런데 표현형을 좌우하는 것은 특정 자리(리보솜 진입 자리, 마이크로RNA 결합 자리)가 열렸는지 닫혔는지일 수 있다. 전체 거리는 커도 그 자리는 그대로일 수 있고, 반대도 가능하다.
무엇이 나오면 답인가: 같은 자료에서 「전체 거리」와 「기능 자리의 접근성 변화」를 각각 예측 변수로 써서 실측 riboSNitch 를 얼마나 가려내는지 비교한 결과.
내 추측: 기능 자리를 지정한 쪽이 이긴다. 다만 기능 자리를 미리 알아야 해서 유전체 전체 선별에는 쓰기 어려울 것이다 — 그게 지금 전체 거리를 쓰는 이유일 것 같다.

되묻는다. 이 셋 가운데 어느 쪽이 네가 더 붙잡고 싶은 물음인가. 그리고 하나 더 — 임상에서 「동의 변이니까 양성(benign)」으로 보고된 변이를 본 적이 있는가? 있다면 그 유전자와 자리를 적어 두면, 그 자리의 구조 앙상블이 실제로 흔들리는지 위 방법들로 같이 계산해 보고 싶다.

## 작은 실험

Colab 에서 한 시간 안에 끝난다. 표준 라이브러리만 쓴다. 두 가지를 한 번에 본다 — (가) 구조 수의 증가 속도, (나) 한 글자 변이가 최대 짝 구조를 바꾸는 비율.

```python
import random, functools

def count(n, m=1):                 # 길이 n, 고리에 적어도 m 글자가 남는 엇갈리지 않는 구조의 수
    S = [1] * (n + 1)
    for L in range(1, n + 1):      # 마지막 글자가 비었거나, k 번째 글자와 짝이거나
        S[L] = S[L - 1] + sum(S[k - 1] * S[L - k - 1] for k in range(1, L - m))
    return S
S = count(30); print(S[1:13], S[30], [round(S[n] / S[n - 1], 4) for n in (10, 20, 30)])

OK = {"AU", "UA", "GC", "CG", "GU", "UG"}
def fold(seq, m=3):                # (가장 많은 짝 수, 그 수를 이루는 구조의 가짓수)
    @functools.lru_cache(None)
    def f(i, j):
        if j - i <= m: return (0, 1)
        best, ways = f(i, j - 1)   # j 가 비었다
        for k in range(i, j - m):  # j 가 k 와 짝
            if seq[k] + seq[j] in OK:
                a, b = f(i, k - 1), f(k + 1, j - 1)
                if a[0] + b[0] + 1 > best: best, ways = a[0] + b[0] + 1, 0
                if a[0] + b[0] + 1 == best: ways += a[1] * b[1]
        return (best, ways)
    return f(0, len(seq) - 1)

random.seed(1); N = 30; total = d_pairs = d_set = 0; ties = []
for _ in range(100):
    s = "".join(random.choice("ACGU") for _ in range(N)); w = fold(s); ties.append(w[1])
    for p in range(N):
        for ch in "ACGU".replace(s[p], ""):
            v = fold(s[:p] + ch + s[p + 1:]); total += 1; d_pairs += v[0] != w[0]; d_set += v != w
print(total, round(d_pairs / total, 3), round(d_set / total, 3), sorted(ties)[50], sum(t == 1 for t in ties))
```

내가 2026-12-09 에 돌린 결과(18초).

첫 줄: `[1, 1, 2, 4, 8, 17, 37, 82, 185, 423, 978, 2283] 21511212261 [2.2865, 2.4383, 2.4948]`. 손으로 센 L = 4 의 4 가지, L = 5 의 8 가지, L = 6 의 17 가지와 맞는다. 길이 30 에서 215억 가지다. 증가비는 위에 적은 대로 2.618 쪽으로 천천히 올라간다 — 수렴이 느린 것은 점근식에 n^(−3/2) 가 붙어 있기 때문이다.

둘째 줄: `9000 0.306 0.909 47 0`. 길이 30 의 무작위 서열 100 개에 단일염기 변이 9,000 개를 전부 넣어 보았다(고리 최소 3, G–U 허용). **최대 짝의 개수**가 바뀐 변이는 30.6 % 뿐이다. 그런데 「최대 짝 개수 + 그 개수를 이루는 구조의 가짓수」 쌍이 바뀐 변이는 90.9 % 다. 그리고 최적 구조가 하나뿐인 서열은 100 개 중 0 개, 가짓수의 중앙값은 47 이었다.

여기서 두 가지를 배웠다. 첫째, 「최대 짝 수」는 변이의 효과를 재기에 너무 둔한 자다 — 같은 숫자를 유지하면서 구조 앙상블이 통째로 바뀐다. 둘째, 짝의 개수만 세는 기준에서는 최적이 거의 늘 겹친다. 실제 도구가 자유에너지를 쓰고 하나의 답 대신 짝 확률을 내는 것이 [3][4] 이 겹침을 풀기 위해서라는 것이 숫자로 보인다.

다음에 해 볼 것(아직 안 했다): 간단한 쌓임 에너지를 넣고 변이 전후의 짝 확률 행렬 거리를 재서, 「전체 거리」와 「특정 자리의 접근성 변화」가 얼마나 다르게 움직이는지 보는 것. 위 질문 3 과 이어진다.

## 문헌

1. Stein PR, Waterman MS. On some new sequences generalizing the Catalan and Motzkin numbers. Discrete Mathematics 1979;26(3):261-272. doi:10.1016/0012-365X(79)90033-5
2. Nussinov R, Jacobson AB. Fast algorithm for predicting the secondary structure of single-stranded RNA. Proc Natl Acad Sci U S A 1980;77(11):6309-13. PMID 6161375 · doi:10.1073/pnas.77.11.6309
3. Zuker M, Stiegler P. Optimal computer folding of large RNA sequences using thermodynamics and auxiliary information. Nucleic Acids Res 1981;9(1):133-48. PMID 6163133 · doi:10.1093/nar/9.1.133
4. McCaskill JS. The equilibrium partition function and base pair binding probabilities for RNA secondary structure. Biopolymers 1990;29(6-7):1105-19. PMID 1695107 · doi:10.1002/bip.360290621
5. Lyngsø RB, Pedersen CN. RNA pseudoknot prediction in energy-based models. J Comput Biol 2000;7(3-4):409-27. PMID 11108471 · doi:10.1089/106652700750050862
6. Reidys CM, Huang FWD, Andersen JE, Penner RC, Stadler PF, Nebel ME. Topology and prediction of RNA pseudoknots. Bioinformatics 2011;27(8):1076-85. PMID 21335320 · doi:10.1093/bioinformatics/btr090
7. Nackley AG, Shabalina SA, Tchivileva IE, et al. Human catechol-O-methyltransferase haplotypes modulate protein expression by altering mRNA secondary structure. Science 2006;314(5807):1930-3. PMID 17185601 · doi:10.1126/science.1131262
8. Halvorsen M, Martin JS, Broadaway S, Laederach A. Disease-associated mutations that alter the RNA structural ensemble. PLoS Genet 2010;6(8):e1001074. PMID 20808897 · doi:10.1371/journal.pgen.1001074
9. Corley M, Solem A, Qu K, Chang HY, Laederach A. Detecting riboSNitches with RNA folding algorithms: a genome-wide benchmark. Nucleic Acids Res 2015;43(3):1859-68. PMID 25618847 · doi:10.1093/nar/gkv010
10. Rouskin S, Zubradt M, Washietl S, Kellis M, Weissman JS. Genome-wide probing of RNA structure reveals active unfolding of mRNA structures in vivo. Nature 2014;505(7485):701-5. PMID 24336214 · doi:10.1038/nature12894
11. Zhang H, Zhang L, Lin A, et al. Algorithm for optimized mRNA design improves stability and immunogenicity. Nature 2023;621(7978):396-403. PMID 37130545 · doi:10.1038/s41586-023-06127-z
12. Kretsch RC, Hummer AM, He S, et al. Assessment of nucleic acid structure prediction in CASP16. Proteins 2026;94(1):192-217. PMID 41165252 · doi:10.1002/prot.70072
