#!/usr/bin/env python3
"""export_constellation_web.py — 「🌌 3D 지식 성좌 · 수학적 추론 마인드맵」 번들을 만든다(결정론, 2026-12-11).

왜: 논문 · 정리본 · 기초 기전 · 유전체학 · 수학 카드가 화면마다 따로 놀았다. 한 공간에 놓고, 무엇이 무엇과 왜 이어지는지를
    근거와 함께 보이고, 여섯 수학 렌즈(기하학 · 대수학 · 위상수학 · 그래프 · 확률/정보 · 동역학)로 주제를 넓혀 본다.

노드(본문 · 초록은 싣지 않는다 — 번들 2.5 MB 이내):
  { id, kind, title, topic, sub, year, citations, landmark, tags, x, y, z, layer, cluster, url, deg, tier }
  논문은 트랙 전송·출처 확인용 date(스크랩 날짜), pmid, doi도 싣는다. year는 발행 연도만 쓴다.
  kind   lens(여섯 렌즈) · math(AI 기초 실험실 카드) · basic(기초 정리본) · genomics · structbio · concept · atlas · paper · prep · lab · reasoning
  layer  0 수학 · 추론 렌즈   1 기초의학 · 유전체 · 구조   2 임상 정리본   3 논문   4 논문 준비 · 추론 마인드맵

엣지 — 사실(fact)과 가설(hypothesis)을 섞지 않는다:
  fact        저장소에 적힌 관계와 글자 · 통계 근거뿐이다(의미 판단 ✗).
              variant  구조 케이스의 유전자와 변이가 논문에 함께 명시됨
              related  유전체·병변·연구 용어 또는 정리본 ↔ 논문(export_related_web.py 가 만든 docs/related.js — 제목 · 초록에 용어)
              root     임상 정리본 → 기초 정리본(roots)
              same-disease · shared-root  임상 정리본끼리 같은 질환 슬러그 · 같은 기초 뿌리
              chapter  유전체학 장 ↔ 열린 문제 스레드
              link     논문 준비 genomics_links · 3분 카드 deep · 구조생물학 concepts · 구조생물학 본문이 가리키는 문서 · 같은 표적
              lens     카드에 적힌 분야(group · area) → 렌즈 대응표 · 구조생물학 모듈의 math_lenses
              related  (구조생물학 케이스 ↔ 논문도) 논문 제목 · 초록에 케이스의 약 이름 — export_related_web.py 와 같은 기준
              sim      논문 ↔ 논문 — 영어 제목 + 초록의 TF-IDF 코사인(표준 라이브러리만). 임계 0.18 이상 · 논문마다 위 4편 ·
                       겹치는 핵심어 2개 이상. why = 공유 핵심어 3~4개 + 반올림한 점수.
  hypothesis  추론 마인드맵(content/reasoning/*.md)이 세운 연결 — 화면에서 점선 + 「가설」.
              seed     seed_ids(출발점)        lens    카드가 쓴 렌즈      lens-ref  렌즈 소절이 언급한 문서
              branch   「검증 안 된 추측(가설 가지)」 한 줄      lexicon  논문 제목에 렌즈 낱말(글자 일치일 뿐)
              principle  정량·생물물리 표지가 제안하는 모델링 관점(인과 아님)

좌표: 고정 씨앗(SEED)의 해시와 + − × ÷ √ 만 쓰는 힘 배치 — 같은 입력이면 같은 좌표다. 방향 = 주제(클러스터), 반지름 = layer.

추론 마인드맵 계약(--check 가 본다): schemas/frontmatter.md 「추론 마인드맵 (reasoning)」.

산출물: docs/constellation.js   window.MEDKOS_CONSTELLATION = { generated, stats, lenses, clusters, nodes, edges, maps, discoveries }
사용: python pipelines/export_constellation_web.py [--check]
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import os
import re
import sys
from datetime import date
from pathlib import Path

from concepts import math_lens_errors
from concept_links import TOPIC_CANON, canon_topic, read_related, see_also_pairs
from frontmatter import load
from paper_evidence import authors_short, evidence_fields, study_design

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content"
OUT = ROOT / "docs" / "constellation.js"
RELATED_JS = ROOT / "docs" / "related.js"
SEED = 20261211

# ── 렌즈 ────────────────────────────────────────────────────────────────────────────
# head = 카드의 `### 소제목`, area = 카드에 적힌 분야 이름(group · area)에 이 글자가 있으면 그 렌즈,
# terms = 논문 제목에서 찾는 낱말(글자 일치 — 가설 엣지 lexicon). 흔한 말(model · network 하나만)은 넣지 않는다.
LENSES = [
    {"key": "geometry", "ko": "기하학", "head": "기하학", "blurb": "모양 · 거리 · 곡률 · 좌표계",
     "area": ["기하"], "terms": ["geometry", "geometric", "curvature", "morphometry", "morphometric", "shape analysis", "manifold"]},
    {"key": "algebra", "ko": "대수학", "head": "대수학", "blurb": "대칭 · 군 · 선형 구조 · 부호",
     "area": ["대수", "정수론", "유한체", "부호"], "terms": ["algebraic", "matrix factorization", "tensor", "symmetry", "eigen", "linear algebra"]},
    {"key": "topology", "ko": "위상수학", "head": "위상수학", "blurb": "끊지 않으면 변하지 않는 것 · 구멍 · 매듭",
     "area": ["위상", "매듭"], "terms": ["topology", "topological", "persistent homology", "knot", "supercoiling"]},
    {"key": "graph", "ko": "그래프·네트워크", "head": "그래프·네트워크", "blurb": "점과 선 · 경로 · 군집 · 흐름",
     "area": ["그래프", "네트워크", "조합"], "terms": ["graph", "network analysis", "network meta-analysis", "phylogenetic", "phylogeny", "clonal lineages", "transmission network"]},
    {"key": "prob_info", "ko": "확률·정보이론", "head": "확률·정보이론", "blurb": "불확실성 · 분포 · 엔트로피 · 추정",
     "area": ["확률", "정보", "분지"], "terms": ["bayesian", "entropy", "stochastic", "probabilistic", "markov", "information theory", "conformal"]},
    {"key": "dynamics", "ko": "동역학·제어", "head": "동역학·제어", "blurb": "시간에 따른 변화 · 안정성 · 되먹임",
     "area": ["동역학", "제어", "미분방정식"], "terms": ["dynamics", "dynamical", "oscillation", "oscillations", "kinetics", "feedback control", "time-kill", "bifurcation"]},
]
LENS_KEYS = [l["key"] for l in LENSES]
LENS_BY_HEAD = {l["head"]: l["key"] for l in LENSES}
LENS_NAME = {l["key"]: l["ko"] for l in LENSES}
# 렌즈 여섯 개는 한가운데 정팔면체의 꼭짓점에 놓는다.
LENS_AXIS = {"geometry": (1, 0, 0), "algebra": (-1, 0, 0), "topology": (0, 1, 0), "graph": (0, -1, 0), "prob_info": (0, 0, 1), "dynamics": (0, 0, -1)}

LAYER_NAME = ["수학 · 추론 렌즈", "기초의학 · 유전체 · 구조", "임상 정리본", "논문", "연구 · 추론"]
LAYER_R = [34.0, 62.0, 88.0, 116.0, 144.0]          # 반지름 = 추상화 층
LENS_R = 20.0
KIND_LAYER = {"lens": 0, "math": 0, "basic": 1, "genomics": 1, "structbio": 1, "concept": 2, "atlas": 2, "paper": 3, "prep": 4, "lab": 4, "reasoning": 4}
KIND_NAME = {"lens": "추론 렌즈", "math": "AI 기초 · 수학", "basic": "기초 정리본", "genomics": "유전체학", "structbio": "구조생물학",
             "concept": "임상 정리본", "atlas": "3D 해부·병변", "paper": "논문", "lab": "AI랩 카드", "prep": "논문 준비", "reasoning": "추론 마인드맵"}

# ── 구조생물학 케이스 ↔ 논문 ────────────────────────────────────────────────────────
SB_MAX_PER_CASE = 8                                   # 케이스마다 논문 8편까지(제목 일치 먼저 · 최신순) — export_related_web.py 와 같다
SB_ABBR = re.compile(r"[A-Z0-9]{3,10}")               # 유전자 · 변이 · PDB 번호 같은 짧은 약어

# ── 추론 마인드맵 계약 ──────────────────────────────────────────────────────────────
RS_ID = re.compile(r"^rs-\d{4}-\d{4}$")
RS_SECTIONS = ["중심 물음", "6대 렌즈 확장", "논문·개념 연결 근거", "검증 안 된 추측(가설 가지)", "스레드"]
RS_STATUS = ("exploring", "synthesized", "parked")
SPEAKERS = ("Claude", "나")
TURN = re.compile(r"^### +(\S+) +· +(\d{4}-\d{2}-\d{2})\s*$")
BRANCH = re.compile(r"^- +\*\*\[([^\]]+)\]\*\*\s*(.+)$")
DATE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
# 본문이 가리키는 MedKOS 문서 id — 저장소에 실제로 있어야 한다.
DOC_ID = re.compile(
    r"(?<![A-Za-z0-9.-])(paper-\d{4}-\d{4}|cn\.[a-z0-9-]+\.[a-z0-9-]+\.[a-z0-9-]+|genomics-(?:ch|p)\d{2}|ailab-basics-\d{2}|"
    r"paper-prep-\d{2}|ailab-\d{4}-\d{4}|rs-\d{4}-\d{4}|sb-(?:mod|case)-\d{2}|sb-run-\d{4}-\d{4})(?![A-Za-z0-9])")
PMID = re.compile(r"PMID[:\s]*(\d{5,9})", re.I)

# ── 논문 ↔ 논문(TF-IDF) ─────────────────────────────────────────────────────────────
SIM_MIN = 0.18          # 코사인 임계
SIM_TOP_K = 4           # 논문마다 위 K편
SIM_SHARED_MIN = 2      # 겹치는 핵심어(두 낱말 구가 있으면 그 낱말 하나짜리는 세지 않는다)
TITLE_WEIGHT = 3        # 제목의 낱말은 세 번 센다
MAX_TERMS = 60          # 논문마다 무거운 낱말 60개까지
DF_MAX_FRAC, DF_MAX_FLOOR = 0.12, 3   # 너무 흔한 낱말은 뺀다(논문의 12 % 넘게 나오면)
WORD = re.compile(r"[a-z][a-z0-9]*(?:-[a-z0-9]+)*", re.I | re.ASCII)
STOP = set("""
a about above after again against all also although am among an and any are as at be because been before being below between both
but by can could did do does doing down during each either et al few for from further had has have having he her here hers him his how
however i if in into is it its itself may me might more most much must my no nor not of off on once one only or other our out over
own per same she should since so some such than that the their them then there these they this those through to too two under until
up upon us very was we were what when where whereas which while who whom why will with within without would you your
""".split()) | set("""
aim aims background conclusion conclusions context design discussion findings importance interpretation introduction materials
measures method methods objective objectives outcome outcomes participants purpose result results setting significance summary
study studies trial trials patient patients clinical treatment treatments therapy disease diseases associated association associations
risk risks group groups using used use data analysis analyses compared comparison significantly significant among including included
year years month months day days rate rates higher lower high low increased decreased increase decrease effect effects total mean
median review reviews randomized controlled evidence case cases report reports research based approach approaches level levels
respectively overall performed evaluated evaluate assessed assess investigated investigate identified identify observed showed shown
show demonstrated suggest suggests suggesting reported remains remain well new novel potential role first second three four five six
ci hr or95 ratio odds confidence interval intervals versus vs non pubmed abstract article articles author authors doi pmid published
publication journal copyright rights reserved elsevier wiley springer statement task force committee society association college
american european heart endorsed developed collaboration guideline guidelines recommendations update focused practice executive
management diagnosis prevention 2023 2024 2025 2026 age aged adult adults men women male female population cohort follow-up followup
baseline primary secondary endpoint endpoints multivariate multivariable univariate regression model models adjusted
tertiary center centers centre centres united states prevalence incidence meta-analysis systematic prospero pooled
sensitivity specificity economic cost costs cost-effective cost-effectiveness validation validated development chinese
better content meeting involvement interventions intervention remained view comparing indicators complicated larger
plus weighting registration number
""".split())
LENS_GENERIC = {"network", "model", "dynamic", "information", "graphical"}   # 이 낱말 하나로는 렌즈를 잇지 않는다
LEXICON_MAX = 24        # 렌즈마다 글자 일치 가설은 24편까지(랜드마크 · 인용 · 최신순)

# 렌즈별 태그 우선순위. 주제 일반어, 카드 번호, 단계 자체로는 분류하지 않는다.
BASICS_LENS_TAGS = {
    "algebra": ("gradient-descent", "logistic-regression", "regularization", "convolution", "embedding",
                "pca", "attention", "transformer", "linear-probing", "confusion-matrix"),
    "geometry": ("embedding", "pca", "cosine-similarity", "clustering", "receptive-field", "roc",
                 "radon-transform", "threshold"),
    "dynamics": ("gradient-descent", "post-deployment-monitoring", "concept-drift", "covariate-shift",
                 "control-chart", "continuous-monitoring", "sir-model", "reaction-diffusion"),
    "graph": ("confounding", "confounding-by-indication", "simpson-paradox", "rag", "retrieval"),
    "topology": ("topology", "linking-number", "supercoiling"),
    "prob_info": (
        "sensitivity", "specificity", "ppv", "npv", "bayes", "likelihood-ratio", "roc", "auroc",
        "class-imbalance", "logistic-regression", "bias-variance", "cross-validation", "independence",
        "bootstrap", "confidence-interval", "p-value", "calibration", "brier-score", "dataset-shift",
        "verification-bias", "confounding", "sample-size", "net-benefit", "decision-curve", "llm",
        "selective-prediction", "conformal-prediction", "uncertainty", "fairness", "parallel-serial-testing",
        "confounding-by-indication", "propensity-score", "missing-data", "kappa", "censoring",
        "survival-analysis", "llm-evaluation", "wearable", "seed-variance",
        "tripod-ai",  # 예측모형의 표본·검증·보정 보고
    ),
}
METHOD_TAGS = frozenset({
    "conformal-prediction", "selective-prediction", "calibration", "domain-shift", "subgroup-fairness",
    "inter-rater", "ptb-xl", "uncertainty", "luria-delbruck", "rna-folding", "distillation", "abstention",
    "bootstrap", "propensity-score", "survival-analysis", "brier-score", "decision-curve", "cross-validation",
})

PRINCIPLE_MAX = 40
PRINCIPLE_TERMS = {
    "dynamics": (
        "pharmacokinetics", "pharmacokinetic", "pharmacodynamics", "pharmacodynamic", "compartmental model",
        "half-life", "homeostasis", "feedback loop", "negative feedback", "positive feedback", "autoregulation",
        "reentry", "reentrant", "action potential", "depolarization", "repolarization", "pressure-volume",
        "hemodynamics", "hemodynamic", "enzyme kinetics", "receptor kinetics", "michaelis-menten",
        "tubuloglomerular", "circadian rhythm", "약동학", "약력학", "반감기", "항상성", "음성 되먹임",
        "양성 되먹임", "자가조절", "활동전위", "탈분극", "재분극", "혈역학", "세뇨관 사구체 되먹임",
    ),
    "geometry": (
        "wall stress", "shear stress", "laplace", "poiseuille", "ventricular remodeling", "vascular remodeling",
        "strain imaging", "morphometry", "binding pocket", "allosteric", "conformational change", "finite element",
        "biomechanics", "biomechanical", "stereochemistry", "전단 응력", "벽 응력", "라플라스", "결합 주머니",
    ),
    "prob_info": (
        "likelihood ratio", "pretest probability", "brier score", "conformal prediction", "selective prediction",
        "decision curve", "net benefit", "kaplan-meier", "cox proportional", "competing risks", "propensity score",
        "mendelian randomization", "mendelian randomisation", "target trial emulation", "causal inference",
        "diagnostic accuracy", "roc curve", "auroc", "branching process", "clonal evolution", "polygenic risk",
        "false discovery", "mutual information", "우도비", "검사 전 확률", "사전확률", "사후확률", "성향 점수",
    ),
    "graph": (
        "protein-protein interaction", "signaling pathway", "signalling pathway", "metabolic pathway",
        "gene regulatory network", "transmission network", "phylogenetic", "phylogeny", "clonal spread",
        "contact tracing", "neural circuit", "functional connectivity", "co-expression", "graph neural network",
        "신호전달 경로", "대사 경로", "접촉자 추적", "신경 회로",
    ),
    "topology": (
        "supercoiling", "topoisomerase", "linking number", "chromatin loop", "loop extrusion", "persistent homology",
        "reentrant circuit", "spiral wave", "scroll wave", "phase singularity", "초나선", "위상이성질화효소",
    ),
    "algebra": (
        "matrix factorization", "principal component", "dimensionality reduction", "eigenvalue", "icosahedral",
        "chirality", "enantiomer", "linear mixed", "latent class", "factor analysis", "행렬 분해", "주성분 분석",
        "차원 축소", "거울상 이성질체",
    ),
}

# ── 배치 ────────────────────────────────────────────────────────────────────────────
GOLDEN = math.pi * (3.0 - math.sqrt(5.0))
ITERS = 24
DISC_MIN, DISC_GAIN, DISC_MAX = 5.0, 2.1, 34.0
RADIAL_JITTER = 9.0


# ═══════════════════════════════════════════════════════════════════════════════════
# 글 가르기
# ═══════════════════════════════════════════════════════════════════════════════════
def split_sections(body: str) -> tuple[list[str], dict[str, str]]:
    """`## 제목` 으로 가른다(순서도 돌려준다). 코드 덩이 안의 `## ` 은 제목이 아니다."""
    order: list[str] = []
    out: dict[str, str] = {}
    name, buf, fence = None, [], False
    for line in re.sub(r"<!--.*?-->", "", body, flags=re.DOTALL).splitlines():
        if line.strip().startswith("```"):
            fence = not fence
        if line.startswith("## ") and not fence:
            if name is not None:
                out[name] = "\n".join(buf).strip()
            name, buf = line[3:].strip(), []
            order.append(name)
        elif name is not None:
            buf.append(line)
    if name is not None:
        out[name] = "\n".join(buf).strip()
    return order, out


def _head(text: str) -> str:
    return re.sub(r"\s*·\s*", "·", text.strip())


def parse_lens_sections(text: str) -> tuple[dict[str, str], list[str]]:
    """「6대 렌즈 확장」 안의 `### 렌즈 이름` 소절 → {렌즈 열쇠: 글}."""
    out: dict[str, str] = {}
    errs: list[str] = []
    key, buf = None, []

    def flush() -> None:
        if key is not None:
            out[key] = "\n".join(buf).strip()

    for line in text.splitlines():
        if line.startswith("### "):
            flush()
            head = _head(line[4:])
            key, buf = LENS_BY_HEAD.get(head), []
            if key is None:
                errs.append(f"렌즈 소제목 「{line[4:].strip()}」 — 허용: {' / '.join(LENS_BY_HEAD)}")
            elif key in out:
                errs.append(f"렌즈 소제목 중복: {head}")
        elif key is not None:
            buf.append(line)
    flush()
    return out, errs


def lens_key(name: str) -> str | None:
    name = _head(name)
    if name in LENS_KEYS:
        return name
    return LENS_BY_HEAD.get(name)


def parse_branches(text: str) -> tuple[list[dict], list[str]]:
    """「검증 안 된 추측(가설 가지)」 — `- **[렌즈]** 가설 …` 한 줄이 가지 하나(이어지는 들여쓴 줄은 붙인다)."""
    out: list[dict] = []
    errs: list[str] = []
    for line in text.splitlines():
        if not line.strip():
            continue
        m = BRANCH.match(line)
        if m:
            k = lens_key(m.group(1))
            if k is None:
                errs.append(f"가설 가지의 렌즈 「{m.group(1)}」 — 허용: {' / '.join(LENS_BY_HEAD)}")
                continue
            out.append({"lens": k, "text": m.group(2).strip()})
        elif line.startswith("- "):
            errs.append(f"가설 가지는 `- **[렌즈]** …` 로 시작한다: {line[:40]}")
        elif out and line[:1] in (" ", "\t"):
            out[-1]["text"] += " " + line.strip()
    return out, errs


def parse_thread(text: str) -> tuple[list[dict], list[str]]:
    turns: list[dict] = []
    errs: list[str] = []
    cur = None
    for line in text.splitlines():
        if line.startswith("### "):
            m = TURN.match(line)
            if not m or m.group(1) not in SPEAKERS:
                errs.append(f"스레드 차례 형식: `### Claude · YYYY-MM-DD` 또는 `### 나 · YYYY-MM-DD` — {line[:50]}")
                cur = None
                continue
            cur = {"who": "claude" if m.group(1) == "Claude" else "me", "date": m.group(2), "md": ""}
            turns.append(cur)
        elif cur is not None:
            cur["md"] += line + "\n"
    for t in turns:
        t["md"] = t["md"].strip()
    return turns, errs


def build_map(meta: dict, body: str, name: str, known: set[str], pmids: set[str]) -> tuple[dict, list[str]]:
    """추론 마인드맵 카드 하나 → (화면용 묶음, 오류). known = 저장소에 있는 문서 id, pmids = 저장소 논문의 PMID."""
    errs: list[str] = []
    rid = str(meta.get("id", ""))
    if not RS_ID.match(rid):
        errs.append(f"id 「{rid}」 — rs-YYYY-NNNN (state.next_id('reasoning'))")
    if name and Path(name).stem != rid:
        errs.append(f"파일 이름과 id 가 다르다: {name}")
    if meta.get("type") != "reasoning" or meta.get("kind") != "map":
        errs.append("type: reasoning · kind: map 이어야 한다")
    title = str(meta.get("subtopic") or "").strip()
    if not title:
        errs.append("subtopic(주제명) 누락")
    status = meta.get("status")
    if status not in RS_STATUS:
        errs.append(f"status 「{status}」 — 허용: {' / '.join(RS_STATUS)}")
    if not DATE.match(str(meta.get("updated", ""))):
        errs.append("updated: YYYY-MM-DD 누락")
    if meta.get("confidence") == "high":
        errs.append("confidence: high 는 모델이 찍지 않는다(medium)")
    if meta.get("review_status") == "reviewed":
        errs.append("review_status: reviewed 는 사람만 표시한다")
    seeds = [str(s) for s in (meta.get("seed_ids") or [])]
    if not seeds:
        errs.append("seed_ids 가 비었다")
    for s in seeds:
        if s not in known:
            errs.append(f"seed_ids 의 「{s}」 — 저장소에 없는 id")
    lenses = [str(l) for l in (meta.get("lenses") or [])]
    for l in lenses:
        if l not in LENS_KEYS:
            errs.append(f"lenses 의 「{l}」 — 허용: {', '.join(LENS_KEYS)}")
    if len(set(lenses)) < 2:
        errs.append("lenses 는 둘 이상")

    order, sec = split_sections(body)
    missing = [s for s in RS_SECTIONS if not sec.get(s)]
    if missing:
        errs.append("본문 절 누락 · 빈 절: " + ", ".join(f"## {s}" for s in missing))
    elif [s for s in order if s in RS_SECTIONS] != RS_SECTIONS:
        errs.append("본문 절 순서: " + " → ".join(RS_SECTIONS))
    lens_text, e = parse_lens_sections(sec.get("6대 렌즈 확장", ""))
    errs += e
    if len(lens_text) < 2:
        errs.append("「6대 렌즈 확장」 에 렌즈 소절(### …)이 둘 이상 있어야 한다")
    if set(lens_text) != set(l for l in lenses if l in LENS_KEYS):
        errs.append(f"lenses({sorted(set(lenses))}) 와 렌즈 소절({sorted(lens_text)})이 다르다")
    for k, t in lens_text.items():
        if not t:
            errs.append(f"렌즈 소절 「{LENS_NAME[k]}」 이 비었다")
    branches, e = parse_branches(sec.get("검증 안 된 추측(가설 가지)", ""))
    errs += e
    if not branches:
        errs.append("「검증 안 된 추측(가설 가지)」 에 `- **[렌즈]** …` 가지가 하나 이상 있어야 한다")
    turns, e = parse_thread(sec.get("스레드", ""))
    errs += e
    if not turns:
        errs.append("「스레드」 에 차례가 없다")
    if turns and not any(t["who"] == "claude" and re.search(r"[?？]", t["md"]) for t in turns):
        errs.append("「스레드」 의 Claude 차례에 사용자가 답할 질문(물음표)이 있어야 한다")

    evidence = sec.get("논문·개념 연결 근거", "")
    if evidence and not DOC_ID.search(evidence):
        errs.append("「논문·개념 연결 근거」 에 저장소 문서 id 가 하나도 없다")
    for ref in sorted(set(DOC_ID.findall(body))):
        if ref not in known and ref != rid:
            errs.append(f"본문이 가리키는 「{ref}」 — 저장소에 없는 id")
    for p in sorted(set(PMID.findall(body))):
        if p not in pmids:
            errs.append(f"PMID {p} — 저장소 논문 카드에 없는 번호(확인한 것만 적는다)")

    refs_by_lens = {k: sorted(set(DOC_ID.findall(t))) for k, t in lens_text.items()}
    return {
        "id": rid, "title": title, "status": status or "", "updated": str(meta.get("updated", "")), "date": str(meta.get("date", "")),
        "lenses": [l for l in LENS_KEYS if l in lens_text], "seeds": seeds,
        "question": sec.get("중심 물음", ""), "lensText": {k: lens_text[k] for k in LENS_KEYS if k in lens_text},
        "evidence": evidence, "branches": branches, "thread": turns,
        "_refs": refs_by_lens, "_tags": [str(t) for t in (meta.get("tags") or [])],
    }, errs


# ═══════════════════════════════════════════════════════════════════════════════════
# 논문 ↔ 논문 — TF-IDF 코사인(표준 라이브러리만)
# ═══════════════════════════════════════════════════════════════════════════════════
def term_counts(title: str, abstract: str) -> dict[str, int]:
    """낱말 하나 + 이웃한 두 낱말 구. 불용어를 사이에 둔 두 낱말은 구로 잇지 않는다."""
    counts: dict[str, int] = {}
    for text, w in ((title, TITLE_WEIGHT), (abstract, 1)):
        prev = None
        for raw in WORD.findall(str(text)):
            t = raw.lower()
            # 대소문자를 접기 전에 표적 약어(ER 등)를 구별한다. STUDY 같은 대문자 소제목은 거른다.
            acronym = raw.isupper() and len(raw) >= 2
            if t in STOP or (len(t) < 3 and not acronym):
                prev = None
                continue
            counts[t] = counts.get(t, 0) + w
            if prev:
                counts[prev + " " + t] = counts.get(prev + " " + t, 0) + w
            prev = t
    return counts


def tfidf_vectors(papers: list[dict]) -> list[dict[str, float]]:
    """논문마다 길이 1 로 맞춘 {낱말: 무게}. 한 편에만 나오는 낱말 · 너무 흔한 낱말은 뺀다."""
    n = len(papers)
    counts = [term_counts(p.get("title", ""), p.get("abstract", "")) for p in papers]
    df: dict[str, int] = {}
    for c in counts:
        for t in c:
            df[t] = df.get(t, 0) + 1
    df_max = max(DF_MAX_FRAC * n, DF_MAX_FLOOR)
    vecs: list[dict[str, float]] = []
    for c in counts:
        w: dict[str, float] = {}
        for t in sorted(c):
            d = df[t]
            if d < 2 or d > df_max:
                continue
            w[t] = (1.0 + math.log(c[t])) * (math.log((n + 1.0) / (d + 1.0)) + 1.0)
        if len(w) > MAX_TERMS:
            keep = sorted(w, key=lambda t: (-round(w[t], 9), t))[:MAX_TERMS]
            w = {t: w[t] for t in sorted(keep)}
        norm = math.sqrt(sum(v * v for v in w.values()))
        vecs.append({t: v / norm for t, v in w.items()} if norm > 0 else {})
    return vecs


def shared_terms(a: dict[str, float], b: dict[str, float]) -> list[str]:
    """두 논문이 함께 가진 핵심어 — 무게의 곱이 큰 순.
    두 낱말 구가 있으면 그 안의 낱말 하나짜리는 빼고, 낱말을 공유하는 연쇄 바이그램(A B · B C)은 한 묶음에서 가장 무거운 하나만 남긴다."""
    shared = [t for t in a if t in b]
    inside = {w for t in shared if " " in t for w in t.split(" ")}
    kept = [t for t in shared if " " in t or t not in inside]
    # 무게의 곱은 9자리로 끊어 견준다 — log 의 끝자리가 플랫폼마다 달라 사실상 같은 두 낱말의 순서가 PC 와 Actions 에서
    # 뒤집혔다(2026-12-12 실측: 같은 입력인데 넷째 핵심어가 inattention ↔ adhd symptoms). 같으면 이름순.
    def _rank_key(t: str) -> tuple[float, str]:
        return (-round(a[t] * b[t], 9), t)

    # 낱말을 공유하는 구끼리 연결 성분으로 묶어 긴 용어 1개가 2~4개로 중복 계산되지 않게 한다.
    by_word: dict[str, list[str]] = {}
    for t in kept:
        for w in t.split(" "):
            by_word.setdefault(w, []).append(t)
    visited: set[str] = set()
    reps: list[str] = []
    for start in sorted(kept):
        if start in visited:
            continue
        comp: list[str] = []
        stack = [start]
        visited.add(start)
        while stack:
            cur = stack.pop()
            comp.append(cur)
            for w in cur.split(" "):
                for nxt in by_word[w]:
                    if nxt not in visited:
                        visited.add(nxt)
                        stack.append(nxt)
        reps.append(min(comp, key=_rank_key))
    return sorted(reps, key=_rank_key)


def paper_bridge_analysis(nodes, edges, papers, vecs, thin=frozenset()):
    """유사도 후보와 실제 기록된 경로를 따로 본다. 그래프를 수정하지 않는다.

    공통 중점(verified_bridge)은 **기록된 연결**(related · link · root …)만으로 정한다. 글자 유사도 엣지(rel="sim")는
    kind 가 fact 여도 「재어 보니 낱말이 겹친다」일 뿐이라 중점 판정에서 뺀다 — 전에는 「A 와 비슷한 B 가 C 와도 비슷하다」가
    중점으로 세어져 1,168쌍 중 1,081쌍이 유사도뿐이었다(2026-12-18 실측). 걸음 수(graphHops)는 전처럼 sim 도 따라간다.

    연구 공백(research_gap)은 견줄 글이 있는 논문끼리만 본다. thin(= thin_papers: 초록 없는 카드 · 철회 · 정정 공지)이
    끼면 제목 낱말 하나로 유사도가 1.00 이 된다 — 공백 60쌍 중 54쌍이 그랬다. 지침 · 종설끼리의 쌍도 연구 공백이 아니다.
    """
    by = {n["id"]: n for n in nodes}
    vectors = vecs if isinstance(vecs, dict) else {p["id"]: v for p, v in zip(papers, vecs)}
    fact, recorded, possible = ({key: set() for key in by} for _ in range(3))
    for e in edges:
        a, b = e["a"], e["b"]
        if a not in by or b not in by:
            continue
        if e["kind"] == "fact":
            fact[a].add(b)
            fact[b].add(a)
            if e.get("rel") != "sim":
                recorded[a].add(b)
                recorded[b].add(a)
        elif e["kind"] == "hypothesis" and (e["rel"] in {"principle", "reasoning", "lens", "lens-ref"}
                                            or {by[a]["kind"], by[b]["kind"]} & {"reasoning", "lens"}):
            possible[a].add(b)
            possible[b].add(a)

    def distances(start):
        dist = {start: 0}
        frontier = {start}
        for depth in range(1, 5):
            frontier = {x for v in frontier for x in fact[v] if x not in dist}
            if not frontier:
                break
            dist.update(dict.fromkeys(frontier, depth))
        return dist

    def eligible(i):
        n = by[i]
        return n["kind"] in {"basic", "concept", "structbio", "genomics"} or (
            n["kind"] == "paper" and (n.get("landmark") or n.get("studyType") == "review"))

    ids = sorted(p["id"] for p in papers if p["id"] in by and p["id"] in vectors)
    terms = {}
    for i in ids:
        for term, w in vectors[i].items():
            terms.setdefault(term, []).append((i, w))

    def topic(i):
        return by[i].get("topic", "")

    # 양쪽의 상위 20개 목록을 합친 뒤 순서 없는 한 쌍당 한 번만 계산한다.
    pairs = {}
    for i in ids:
        dots = {}
        for term, weight in sorted(vectors[i].items()):
            for j, w in terms[term]:
                if i != j:
                    dots[j] = dots.get(j, 0.) + weight * w
        choices = [(topic(i) == topic(j), -round(min(1., sim), 6), j)
                   for j, sim in dots.items() if sim >= .14]
        for _, neg, j in sorted(choices)[:20]:
            pairs[tuple(sorted((i, j)))] = -neg

    hubs, hypotheses, gaps = {}, [], []
    source = None
    for (a, c), sim in sorted(pairs.items()):
        if a != source:
            source, dist = a, distances(a)
        hops = dist.get(c)
        cross = topic(a) != topic(c)
        # 4걸음까지 경로가 없으면 이격도 1. 직접 연결부터 한 걸음마다 0.25씩 더한다.
        separation = ((hops or 5) - 1) / 4
        score = round(min(100., (55 * sim + 45 * separation) * (1.25 if cross else 1)), 2)
        row = dict(a=a, c=c, sim=sim, graphHops=hops, crossTopic=cross, gapTension=score)
        centers = sorted(i for i in recorded[a] & recorded[c] if eligible(i))
        if centers:
            for i in centers:
                hub = hubs.setdefault(i, dict(id=i, kind="verified_bridge", pairs=[], topics=set(), centrality=0.))
                hub["pairs"].append(row)
                hub["topics"].update([topic(a), topic(c)])
                hub["centrality"] += 1 / len(centers)
            continue
        common = shared_terms(vectors[a], vectors[c])[:4]
        via = sorted((possible[a] & (possible[c] | fact[c])) | (fact[a] & possible[c]))
        if via or len(common) >= 2:
            hypotheses.append(dict(row, kind="hypothesis_bridge", via=via, sharedTerms=common, needsVerification=True))
            continue
        if hops in (1, 2):
            continue
        if a in thin or c in thin or {by[a].get("studyType"), by[c].get("studyType")} <= NO_SINGLE_RESULT:
            continue
        # 공백의 범위는 현재 번들이다. 논문 두 편의 ID가 같으면 재빌드 후에도 키가 같다.
        gid = "gap-" + hashlib.sha256((a + "\n" + c).encode()).hexdigest()[:16]
        notes = sorted(i for i in fact[a] | fact[c] if by[i]["kind"] in ("concept", "basic"))
        axis = " · ".join(common)
        query = [*common]
        for key in (a, c):
            unique = [t for t in vectors[key] if t not in common and " " not in t]
            if unique:
                query.append(min(unique, key=lambda t: (-vectors[key][t], t)))
        gaps.append(dict(row, kind="research_gap", gapId=gid, score=score, sharedTerms=common,
                         disconnectReasons=["4걸음 안에 사실 경로 없음" if hops is None else f"사실 경로 {hops}걸음",
                                            "공통 중점 미확인"], suspectedAxis=axis,
                         pubmedQuery=" AND ".join(f'"{t}"[Title/Abstract]' for t in dict.fromkeys(query)),
                         openalexQuery=" ".join(dict.fromkeys(query)), relatedNotes=notes[:8]))

    def rank(row):
        return (-row["gapTension"], -row["sim"], row["a"], row["c"])

    for hub in hubs.values():
        hub["centrality"] = round(hub["centrality"], 5)
        hub["pairCount"] = len(hub["pairs"])
        hub["topics"] = sorted(hub["topics"])
        hub["pairs"].sort(key=rank)
    return {"bridgeHubs": sorted(hubs.values(), key=lambda h: (-h["centrality"], h["id"])),
            "hypothesisBridges": sorted(hypotheses, key=rank), "researchGaps": sorted(gaps, key=rank)[:60]}


THIN_ABSTRACT = 200   # 글자. 이보다 짧으면 「초록 없음」 자리표이거나 한 줄 요지다
NOTICE_TITLE = re.compile(
    r"^\W*(?:(?:statement of retraction|retraction|retracted|erratum|corrigendum|expression of concern|reply to|"
    r"letter to the editor|comment on|response by\b[^:]{1,80}\bto)\b|"
    # 「Correction of hyponatremia …」 · 「Response to cardiac resynchronization …」 는 연구 제목이다 — 공지 꼴일 때만 거른다
    r"corrections?(?=\s*(?::|to\b|for\b|$))|response to(?=\s*(?::|[\"“]|letters?\b|comments?\b)))",
    re.I,
)
# 수집기 둘(scrape_papers · scrape_landmark_papers)이 쓰는 자리표는 「(PubMed에 초록 없음)」 이고, 정정 공지는 PubMed 초록 자리에
# 「[This corrects the article DOI: …]」 한 줄만 있다. 앞의 말을 못 알아봐 초록 없는 107편을 하나도 거르지 못했다(2026-12-22 실측).
_PLACEHOLDER_ABSTRACT = re.compile(
    r"\(?\s*(?:pubmed\s*에\s*)?(?:초록\s*없음|no abstract[^)]*)\s*\)?|\[\s*this (?:corrects|retracts) the article\b[^\]]*\]\.?", re.I)


def _is_placeholder_abstract(abstract: str) -> bool:
    """'(PubMed에 초록 없음)' · '(no abstract available)' 같은 빈 초록 자리표인지 본다."""
    text = " ".join(str(abstract or "").split())
    return bool(text) and bool(_PLACEHOLDER_ABSTRACT.fullmatch(text))


def thin_papers(papers):
    """낱말 유사도로 견줄 글이 없는 논문 — 초록이 없거나 한 줄이거나, 철회 · 정정 공지."""
    return {p["id"] for p in papers
            if len(" ".join(str(p.get("abstract") or "").split())) < THIN_ABSTRACT
            or NOTICE_TITLE.search(str(p.get("title") or ""))}


def detect_gap_resolutions(gaps, recent_papers, paper_vecs):
    """기존 공백의 두 논문을 모두 잇는 새 단서. 인용 횟수만으로 동시 인용을 추측하지 않는다."""
    def cosine(a, b):
        x, y = paper_vecs.get(a, {}), paper_vecs.get(b, {})
        return round(min(1., sum(x[t] * y.get(t, 0.) for t in sorted(x))), 6)

    candidates = {}
    for gap in gaps:
        a, c = gap["a"], gap["c"]
        for p in recent_papers:
            pid = p["id"]
            if pid in (a, c):
                continue
            sa, sc = cosine(a, pid), cosine(c, pid)
            signals = []
            if min(sa, sc) >= SIM_MIN:
                signals.append("양쪽 논문과 높은 텍스트 유사도")
            concepts = set(p.get("concepts") or [])
            if all(concepts.intersection(gap.get(key, [])) for key in ("conceptsA", "conceptsC")):
                signals.append("양쪽 정리본과 연결")
            if {a, c}.issubset(p.get("cites") or []):
                signals.append("양쪽 논문을 함께 인용")
            if signals:
                candidates[(gap["gapId"], pid)] = dict(
                    kind="bridged_by_new_paper", gapId=gap["gapId"], a=a, c=c, paperId=pid,
                    simA=sa, simC=sc, signals=signals, needsVerification=True)
    return sorted(candidates.values(), key=lambda r: (-len(r["signals"]), -min(r["simA"], r["simC"]),
                                                       r["gapId"], r["paperId"]))


def resolution_alerts(previous, papers, vecs, nodes, edges):
    """발행 연도가 아니라 이전 번들 대비 새로 들어온 ID로 판별한다. 재생성 때도 후보를 재검증한다."""
    old = {n["id"] for n in previous.get("nodes", []) if n["kind"] == "paper"}
    if not old:
        return []
    d = previous.get("discoveries", {})
    gaps = {g["gapId"]: g for g in d.get("researchGaps", [])}
    kept = {}
    for row in d.get("gapResolutions", []):
        gaps.setdefault(row["gapId"], row["gap"])
        kept.setdefault(row["gapId"], set()).add(row["paperId"])
    vectors = {p["id"]: v for p, v in zip(papers, vecs)}
    added = vectors.keys() - old
    if not added and not kept:
        return []
    clinical = {n["id"] for n in nodes if n["kind"] in ("basic", "concept")}
    concepts = {}
    for edge in edges:
        if edge["kind"] != "fact":
            continue
        for a, b in [(edge["a"], edge["b"]), (edge["b"], edge["a"])]:
            if a in vectors and b in clinical:
                concepts.setdefault(a, set()).add(b)
    by_id = {p["id"]: dict(p, concepts=concepts.get(p["id"], set())) for p in papers}
    alerts = []
    for gid, gap in gaps.items():
        if gap["a"] not in vectors or gap["c"] not in vectors:
            continue
        pair = dict(gap, conceptsA=concepts.get(gap["a"], set()), conceptsC=concepts.get(gap["c"], set()))
        recent = [by_id[k] for k in sorted(added | kept.get(gid, set())) if k in by_id]
        for row in detect_gap_resolutions([pair], recent, vectors):
            # 새 중점이 생겨 기존 공백이 순위 밖으로 나가도 검토할 당시의 두 출처를 보인다.
            alerts.append(dict(row, gap=gap))
    return sorted(alerts, key=lambda r: (-len(r["signals"]), -min(r["simA"], r["simC"]),
                                         r["gapId"], r["paperId"]))[:60]


# 해석을 덧붙이지 않고 초록에 실제로 있는 짧은 단서만 싣는다.
CUE_PATTERNS = {
    "populationCue": r"\b(?:\d[\d,]*\s+)?(?:patients|participants|adults|children|women|men|infants) (?:with|aged|who|undergoing|receiving)\b",
    "outcomeCue": r"\b(?:results?|findings|conclusions?)\s*:|\b(?:was|were)\s+(?:associated with|significantly|not associated)",
    "limitationsCue": r"\b(?:limitations?|limited by|small sample size|residual confounding|selection bias)\b",
    "followUpCue": r"\b(?:median |mean )?follow[- ]?up\b|\b(?:for|after|at|over) \d+(?:\.\d+)? (?:days|weeks|months|years)\b",
    "endpointCue": r"\b(?:primary|main|secondary) (?:efficacy |clinical |safety )?(?:outcome|end ?point|measure)s?\b",
}
# 병명 속 낱말("reduced ejection fraction")과 "non-inferior" 는 방향 단서가 아니다.
OPPOSED = (
    re.compile(r"\b(?:benefits?|beneficial|reduction|reduced(?! (?:left ventricular )?ejection fraction)|effective|"
               r"improved|decreased risk|lower risk)\b", re.I),
    re.compile(r"\b(?:no (?:significant |clinical )?(?:benefits?|difference|reduction|effect)|not effective|"
               r"did not (?:improve|reduce)|null|increased risk|higher risk|(?<!non-)(?<!non )(?<!not )inferior)\b", re.I),
)
# 방향 단서를 찾는 구간과 걸러낼 쌍(2026-12-18 고침). 전에는 제목 + 초록 어디서든 낱말을 찾아, 배경 문장의 "increased risk"
# 한 마디로 방향이 정해졌고 상충 후보 1위가 같은 지침의 2016 · 2021판이었다.
VERDICT_MARK = re.compile(r"\b(?:conclusions?|interpretation|in conclusion|in summary)\b\s*[:.]?", re.I)
EDITION_WORDS = re.compile(r"\b(?:19|20)\d{2}\b|\b\d+(?:st|nd|rd|th)\b|\b(?:updated?|updates|revised|revision|focused|version|"
                           r"edition|executive summary|part [ivx\d]+)\b")
NO_SINGLE_RESULT = {"guideline", "review"}   # 여러 결과를 모아 적은 문서 — 낱말 하나로 방향을 말할 수 없다


def verdict_text(abstract):
    """결론 구간 — "Conclusion(s):" 같은 표지 뒤, 없으면 초록의 마지막 두 문장. 배경 · 방법 문장은 보지 않는다."""
    text = " ".join(str(abstract or "").replace("**", "").split())
    marks = list(VERDICT_MARK.finditer(text))
    if marks:
        return text[marks[-1].end():].strip()
    return " ".join(re.split(r"(?<=[.!?])\s+", text)[-2:])


def edition_key(title):
    """판 · 연도만 다른 같은 문서를 한 열쇠로 — "2016 … Guidelines" 와 "2021 … Guidelines: update"."""
    return " ".join(re.findall(r"[a-z]+", EDITION_WORDS.sub(" ", str(title or "").lower())))


def comparison_cues(abstract):
    text = " ".join(str(abstract or "").replace("**", "").split())
    found = {}
    for key, pattern in CUE_PATTERNS.items():
        match = re.search(pattern, text, re.I)
        if not match:
            continue
        end = re.search(r"[.!?](?=\s|$)|$", text[match.end():])
        stop = match.end() + end.start()
        start = match.start()
        if key == "outcomeCue" and not match[0].endswith(":"):
            start = text.rfind(". ", 0, start) + 2 if ". " in text[:start] else 0
        sample = text[start:stop].strip()
        if len(sample) > 135:
            sample = sample[:135].rsplit(" ", 1)[0] + "…"
        if sample:
            found[key] = sample
    return found


def detect_conflicting_evidence(papers, similarities=None):
    """초록 결론 구간의 방향 단서가 서로 다른 쌍. 원문 검토 전 가설이며 엣지를 생성하지 않는다.

    지침 · 종설은 빼고(여러 결과를 모은 문서), 판 · 연도만 다른 같은 문서끼리도 뺀다. 그래도 낱말 비교일 뿐이라
    대상 · 평가지표가 같은지는 사람이 원문에서 확인해야 한다.
    """
    directions, editions = {}, {}
    for paper in papers:
        if (study_design(paper.get("title"), paper.get("abstract"))[0] in NO_SINGLE_RESULT
                or NOTICE_TITLE.search(str(paper.get("title") or ""))):
            continue
        editions[paper["id"]] = edition_key(paper.get("title"))
        text = verdict_text(paper.get("abstract"))
        negative = OPPOSED[1].search(text)
        positive = OPPOSED[0].search(OPPOSED[1].sub(" ", text))
        if bool(positive) != bool(negative):
            directions[paper["id"]] = (bool(positive), (positive or negative)[0])
    pairs = similar_papers(papers) if similarities is None else similarities
    rows = []
    for pair in pairs:
        a, b = sorted((pair["a"], pair["b"]))
        if a not in directions or b not in directions or directions[a][0] == directions[b][0]:
            continue
        if pair["score"] < SIM_MIN or len(pair["terms"]) < SIM_SHARED_MIN:
            continue
        if editions[a] and editions[a] == editions[b]:
            continue
        rows.append(dict(a=a, b=b, kind="hypothesis", verification_status="needs_fulltext_review",
                         cueA=directions[a][1], cueB=directions[b][1], score=pair["score"], terms=pair["terms"]))
    return sorted(rows, key=lambda r: (-r["score"], r["a"], r["b"]))

def similar_papers(papers: list[dict], vecs=None) -> list[dict]:
    """논문 ↔ 논문 사실 엣지. 의미를 읽지 않는다 — 글자가 겹친 낱말과 그 통계만 남긴다."""
    ids = [p["id"] for p in papers]
    if vecs is None:
        vecs = tfidf_vectors(papers)
    skip = {
        i for i, p in enumerate(papers)
        if NOTICE_TITLE.search(str(p.get("title") or ""))
        or _is_placeholder_abstract(str(p.get("abstract") or ""))
    }
    inv: dict[str, list[tuple[int, float]]] = {}
    for i, v in enumerate(vecs):
        if i in skip:
            continue
        for t, w in v.items():
            inv.setdefault(t, []).append((i, w))
    picked: dict[tuple[int, int], float] = {}
    for i, v in enumerate(vecs):
        if i in skip:
            continue
        acc: dict[int, float] = {}
        for t, w in v.items():
            for j, wj in inv[t]:
                if j != i:
                    acc[j] = acc.get(j, 0.0) + w * wj
        cands = []
        for j, s in acc.items():
            s = round(s, 4)
            if s >= SIM_MIN and len(shared_terms(v, vecs[j])) >= SIM_SHARED_MIN:
                cands.append((-s, ids[j], j))
        cands.sort()
        for neg, _, j in cands[:SIM_TOP_K]:
            picked[(min(i, j), max(i, j))] = -neg
    edges = []
    for (i, j), s in sorted(picked.items(), key=lambda kv: (ids[kv[0][0]], ids[kv[0][1]])):
        terms = shared_terms(vecs[i], vecs[j])[:4]
        score = round(s, 2)
        a, b = sorted((ids[i], ids[j]))
        edges.append({"a": a, "b": b, "kind": "fact", "rel": "sim", "terms": terms, "score": score,
                      "why": "공유 핵심어 " + " · ".join(terms) + f" (유사도 {score:.2f})"})
    return edges


# ═══════════════════════════════════════════════════════════════════════════════════
# 결정론 배치
# ═══════════════════════════════════════════════════════════════════════════════════
def h01(*parts) -> float:
    """고정 씨앗 해시 → [0, 1). 순서 · 플랫폼과 무관하다."""
    h = hashlib.sha256("|".join(str(p) for p in (SEED,) + parts).encode("utf-8")).digest()
    return int.from_bytes(h[:6], "big") / float(1 << 48)


def _norm(v):
    l = math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) or 1.0
    return (v[0] / l, v[1] / l, v[2] / l)


def _cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def cluster_dirs(keys: list[str]) -> dict[str, tuple[float, float, float]]:
    """클러스터마다 구면 위 방향 하나(피보나치 격자 — 이름순). 삼각함수 값은 바로 반올림해 플랫폼 차이를 지운다."""
    out = {}
    n = len(keys)
    for i, k in enumerate(sorted(keys)):
        z = 1.0 - 2.0 * (i + 0.5) / n
        r = math.sqrt(max(0.0, 1.0 - z * z))
        a = i * GOLDEN
        out[k] = _norm((round(r * math.cos(a), 6), round(r * math.sin(a), 6), round(z, 6)))
    return out


def tangent_basis(d):
    a = (0.0, 0.0, 1.0) if abs(d[2]) < 0.9 else (1.0, 0.0, 0.0)
    e1 = _norm(_cross(a, d))
    return e1, _cross(d, e1)


def layout_disc(ids: list[str], layer_of: dict[str, int], links: list[tuple]) -> dict[str, tuple[float, float]]:
    """클러스터 하나를 단위 원판에 편다. 처음 자리 = 해바라기 나선(해시 순서), 그 뒤 같은 층끼리 밀고 이어진 것끼리 당긴다.
    links 원소는 (a, b) 또는 (a, b, w). + − × ÷ √ 만 쓴다(나선의 cos · sin 은 6자리로 반올림) — 같은 입력이면 같은 자리."""
    n = len(ids)
    if n == 1:
        return {ids[0]: (0.0, 0.0)}
    order = sorted(ids, key=lambda i: (h01("ord", i), i))
    pos: dict[str, list[float]] = {}
    for rank, i in enumerate(order):
        r = math.sqrt((rank + 0.5) / n)
        a = rank * GOLDEN
        pos[i] = [round(r * math.cos(a), 6), round(r * math.sin(a), 6)]
    groups: dict[int, list[str]] = {}
    for i in sorted(ids):
        groups.setdefault(layer_of[i], []).append(i)
    pair_w: dict[tuple[str, str], float] = {}
    for link in links:
        a, b = link[0], link[1]
        w = float(link[2]) if len(link) >= 3 else 1.0
        if a in pos and b in pos and a != b:
            key = (a, b) if a < b else (b, a)
            if key not in pair_w or w > pair_w[key]:
                pair_w[key] = w
    pairs = sorted((a, b, w) for (a, b), w in pair_w.items())
    for it in range(ITERS):
        temp = 0.10 * (1.0 - it / ITERS) + 0.004
        disp = {i: [0.0, 0.0] for i in pos}
        for g in groups.values():
            m = len(g)
            if m < 2:
                continue
            k = 0.85 / math.sqrt(m)
            cut = 9.0 * k * k
            for x in range(m):
                pa, da = pos[g[x]], disp[g[x]]
                for y in range(x + 1, m):
                    pb = pos[g[y]]
                    dx, dy = pa[0] - pb[0], pa[1] - pb[1]
                    d2 = dx * dx + dy * dy
                    if d2 > cut:
                        continue
                    f = k * k / (d2 + 1e-6)
                    da[0] += dx * f
                    da[1] += dy * f
                    db = disp[g[y]]
                    db[0] -= dx * f
                    db[1] -= dy * f
        for a, b, w in pairs:
            pa, pb = pos[a], pos[b]
            dx, dy = pa[0] - pb[0], pa[1] - pb[1]
            f = 0.35 * w
            disp[a][0] -= dx * f
            disp[a][1] -= dy * f
            disp[b][0] += dx * f
            disp[b][1] += dy * f
        for i in pos:
            dx, dy = disp[i][0] - pos[i][0] * 0.06, disp[i][1] - pos[i][1] * 0.06
            d = math.sqrt(dx * dx + dy * dy)
            if d > temp:
                dx, dy = dx / d * temp, dy / d * temp
            pos[i][0] += dx
            pos[i][1] += dy
    rmax = max(math.sqrt(p[0] * p[0] + p[1] * p[1]) for p in pos.values()) or 1.0
    return {i: (pos[i][0] / rmax, pos[i][1] / rmax) for i in pos}


def place(nodes: list[dict], edges: list[dict]) -> list[dict]:
    """노드마다 (x, y, z) 를 채우고 클러스터 목록을 돌려준다. 방향 = 클러스터, 반지름 = layer."""
    by_cluster: dict[str, list[dict]] = {}
    for nd in nodes:
        by_cluster.setdefault(nd["cluster"], []).append(nd)
    dirs = cluster_dirs([c for c in by_cluster if c != "lens"])
    cluster_of = {nd["id"]: nd["cluster"] for nd in nodes}
    layer_of = {nd["id"]: nd["layer"] for nd in nodes}
    links: dict[str, list[tuple[str, str, float]]] = {}
    for e in edges:
        if e["kind"] == "fact" and cluster_of.get(e["a"]) == cluster_of.get(e["b"]):
            w = round(min(1.8, max(0.35, float(e.get("score", 0.3)) * 2.5)), 6) if e.get("rel") == "sim" else 1.0
            links.setdefault(cluster_of[e["a"]], []).append((e["a"], e["b"], w))
    clusters = []
    for c in sorted(by_cluster):
        members = sorted(by_cluster[c], key=lambda nd: nd["id"])
        if c == "k:math":
            # 기존 과목별 방향과 7단계 좌표를 보존한다. 새로 분류된 카드는 축별로 균일 면적 원판에 놓는다.
            discs = {}
            for nd in members:
                if nd.get("_lens"):
                    discs.setdefault(nd["_lens"], []).append(nd)
            for key, cards in discs.items():
                ax = LENS_AXIS[key]
                e1, e2 = tangent_basis(ax)
                for i, nd in enumerate(cards):
                    theta = i * GOLDEN
                    radius = 22 * math.sqrt((i + 0.5) / len(cards))
                    along = LAYER_R[0] + 5 + (i % 3 - 1) * 3
                    u, v = radius * math.cos(theta), radius * math.sin(theta)
                    nd["x"], nd["y"], nd["z"] = (round(ax[k] * along + e1[k] * u + e2[k] * v, 2) for k in range(3))
            if discs:
                unplaced = [nd for nd in members if not nd.get("_lens")]
                if not unplaced:
                    clusters.append({"id": c, "label": "", "x": 0.0, "y": 0.0, "z": 0.0, "n": len(members)})
                    continue
                members = unplaced
        if c == "lens":
            for nd in members:
                if nd["kind"] == "lens":
                    ax = LENS_AXIS[nd["id"].split(":", 1)[1]]
                    nd["x"], nd["y"], nd["z"] = (round(ax[0] * LENS_R, 2), round(ax[1] * LENS_R, 2), round(ax[2] * LENS_R, 2))
                else:                                  # 렌즈에 붙은 수학 카드 — 그 렌즈 축 둘레
                    ax = LENS_AXIS[nd["_lens"]]
                    e1, e2 = tangent_basis(ax)
                    u, v = (h01("u", nd["id"]) - 0.5) * 22.0, (h01("v", nd["id"]) - 0.5) * 22.0
                    r = LAYER_R[0] - 6.0 + h01("r", nd["id"]) * 10.0
                    nd["x"], nd["y"], nd["z"] = (round(ax[k] * r + e1[k] * u + e2[k] * v, 2) for k in range(3))
            clusters.append({"id": c, "label": "추론 렌즈 · 수학 카드", "x": 0.0, "y": 0.0, "z": 0.0, "n": len(members)})
            continue
        d = dirs[c]
        e1, e2 = tangent_basis(d)
        uv = layout_disc([nd["id"] for nd in members], layer_of, links.get(c, []))
        per_layer: dict[int, int] = {}
        for nd in members:
            per_layer[nd["layer"]] = per_layer.get(nd["layer"], 0) + 1
        for nd in members:
            # 대형 묶음도 반지름 상한에 똑같이 뭉치지 않도록 접평면의 각도 여백을 늘린다.
            disc = min(DISC_MAX, DISC_MIN + DISC_GAIN * math.sqrt(per_layer[nd["layer"]]))
            disc *= 1 + 0.085 * math.log1p(len(members))
            r = LAYER_R[nd["layer"]] + (h01("rad", nd["id"]) - 0.5) * RADIAL_JITTER
            u, v = uv[nd["id"]]
            nd["x"], nd["y"], nd["z"] = (round(d[k] * r + (e1[k] * u + e2[k] * v) * disc, 2) for k in range(3))
        top = max(per_layer)
        clusters.append({"id": c, "label": members[0]["_clabel"], "x": round(d[0] * (LAYER_R[top] + 16), 2),
                         "y": round(d[1] * (LAYER_R[top] + 16), 2), "z": round(d[2] * (LAYER_R[top] + 16), 2), "n": len(by_cluster[c])})
    return clusters


# ═══════════════════════════════════════════════════════════════════════════════════
# 원본 읽기 → 그래프
# ═══════════════════════════════════════════════════════════════════════════════════
def _metas(folder: Path, pattern: str = "*.md") -> list[tuple[dict, str, str]]:
    out = []
    for p in sorted(folder.rglob(pattern)) if folder.exists() else []:
        d = load(p)
        if d.meta.get("id"):
            out.append((dict(d.meta), d.body, p.name))
    return out


def load_sources() -> dict:
    """저장소의 원본을 읽는다. 시험은 이 함수를 쓰지 않고 build() 에 고정 픽스처를 준다."""
    from export_papers_web import load_records
    from export_atlas_lesions import load_lesions_yaml
    from concepts import load_questions
    papers = load_records()
    prep = [dict(m, _body=b) for m, b, _ in _metas(CONTENT / "ailab" / "paper-prep")]
    cited = {ref for t in prep for ref in DOC_ID.findall(t["_body"])}
    cited.update(ref for t in prep for ref in (t.get("related") or []))
    lab = [m for m, _, _ in _metas(CONTENT / "ailab", "ailab-????-????.md")
           if m["id"] in cited and m.get("type") == "ailab"]
    concepts = {str(m["id"]): m for m, _, _ in _metas(CONTENT / "concepts") if m.get("type") == "concept"}
    return {
        "papers": papers,
        "qidObjectives": {qid: q["objective"] for qid, q in load_questions().items() if q.get("objective")},
        "concepts": concepts,
        "genomics": [dict(m, _body=b) for m, b, _ in _metas(CONTENT / "genomics")],
        "atlas": load_lesions_yaml(),
        "basics": [m for m, _, _ in _metas(CONTENT / "ailab" / "basics")],
        "prep": prep, "lab": lab,
        "structbio": [dict(m, _body=b) for m, b, _ in _metas(CONTENT / "structbio")],
        "reasoning": [{"meta": m, "body": b, "name": n} for m, b, n in _metas(CONTENT / "reasoning")],
        "related": load_related(),
    }


def load_related() -> dict:
    """정리본 ↔ 논문 표. export_related_web.py 가 바로 앞 단계에서 쓴 docs/related.js 를 읽는다 — 같은 규칙을 한 번 더 돌리면
    50초가 든다(논문 × 정리본 × 용어 정규식). 파일이 없거나 깨졌으면 그 규칙으로 직접 계산한다."""
    try:
        return read_related(RELATED_JS)
    except (OSError, ValueError):
        pass
    from export_related_web import build as build_related
    return build_related()


def _short(text: str, n: int) -> str:
    text = re.sub(r"\s+", " ", str(text or "")).strip()
    return text if len(text) <= n else text[: n - 1].rstrip() + "…"


def _tags(meta: dict) -> list[str]:
    drop = {"scraped", "pubmed", "landmark", "paper-prep"}
    return [str(t) for t in (meta.get("tags") or []) if str(t) not in drop][:6]


def area_lenses(label: str) -> list[str]:
    """카드에 적힌 분야 이름(group · area) → 렌즈 열쇠(대응표 LENSES[].area)."""
    return [l["key"] for l in LENSES if any(a in label for a in l["area"])]


def tag_lookup(card: dict) -> dict[str, str]:
    return {t.casefold(): t for t in sorted(str(v).strip() for v in (card.get("tags") or []))}


def basics_lenses(card: dict) -> dict[str, str]:
    """분야를 명시한 7단계는 기존 분류를 유지한다. 그 밖에는 태그를 원문 그대로 인용한다."""
    group = str(card.get("group") or "")
    area = area_lenses(group) if card.get("stage") == 7 else []
    if area:
        return {k: f"카드에 적힌 분야 「{group}」" for k in area[:2]}
    tags = tag_lookup(card)
    matches = []
    for key, terms in BASICS_LENS_TAGS.items():
        for rank, term in enumerate(terms):
            if term in tags:
                matches.append((rank, key, tags[term]))
                break
    return {key: f"AI 기초 카드 태그 「{tag}」 → {LENS_NAME[key]}" for _, key, tag in sorted(matches)[:2]}


# 영문·한글 용어는 하나의 구절 안에서만 찾는다. 태그·요약 항목을 이어 붙여 표현을 만들지 않는다.
_SEP = r"[\s‐‑‒–—-]+"
_PRINCIPLE = {
    key: re.compile(r"(?<!\w)(?:" + "|".join(_SEP.join(map(re.escape, re.split(_SEP, t)))
                                             for t in sorted(terms, key=lambda s: (-len(s), s))) +
                    r")(?=$|[^\w]|(?:은|는|이|가|와|과|에|의|을|를|으로|에서|로)(?!\w))", re.I)
    for key, terms in PRINCIPLE_TERMS.items()
}


def principle_hits(text: str, minimum: int = 1) -> dict[str, str]:
    """초록은 같은 용어가 두 번 이상 나와야 한다. 서로 다른 표지의 횟수를 합치지 않는다."""
    hits = {}
    # 한 구절이 두 렌즈의 표지를 함께 포함할 수 있다(reentrant / reentrant circuit).
    for key, pattern in _PRINCIPLE.items():
        counts = {}
        for match in pattern.finditer(str(text or "")):
            term = re.sub(_SEP, "-", match.group().casefold())
            counts[term] = counts.get(term, 0) + 1
            if counts[term] == minimum:
                hits[key] = match.group()
                break
    return hits


def principle_edges(papers: list[dict], concepts: dict, existing: list[dict]) -> list[dict]:
    blocked = {(e["a"], e["b"]) for e in existing if e["kind"] == "fact" or e["rel"] == "lexicon"}
    out = []

    def add(nid, key, term, where):
        lens = "lens:" + key
        if (nid, lens) in blocked or (lens, nid) in blocked:
            return
        blocked.add((nid, lens))
        out.append({"a": nid, "b": lens, "kind": "hypothesis", "rel": "principle",
                    "why": f"정량·생물물리 원리 표지 「{term}」 ({where} 일치 · 모델링 관점, 인과 아님)"})

    ranked = {k: [] for k in LENS_KEYS}
    for p in papers:
        pid = p["id"]
        title = principle_hits(p.get("title"))
        hits = principle_hits(p.get("abstract"), 2)
        hits.update(title)
        for key, term in hits.items():
            lens = "lens:" + key
            if (pid, lens) not in blocked and (lens, pid) not in blocked:
                ranked[key].append((key not in title, not p.get("landmark"), -(p.get("citations") or 0),
                                    str(p.get("pubdate") or ""), pid, term))
    for key, rows in ranked.items():
        rows.sort(key=lambda r: r[4])
        rows.sort(key=lambda r: r[3], reverse=True)
        rows.sort(key=lambda r: r[:3])
        for abstract, _, _, _, pid, term in rows[:PRINCIPLE_MAX]:
            add(pid, key, term, "논문 초록 2회 이상" if abstract else "논문 제목")
    for cid, card in sorted(concepts.items()):
        for field, label in (("title", "제목"), ("condition", "질환명"), ("tags", "태그"), ("summary", "요약")):
            value = card.get(field)
            for part in sorted(map(str, value)) if isinstance(value, list) else [value]:
                for key, term in principle_hits(part).items():
                    add(cid, key, term, "정리본 " + label)
    return out


def lexicon_hits(title: str) -> dict[str, str]:
    """논문 제목에 든 렌즈 낱말 → {렌즈: 낱말}. 낱말 경계로만, 대소문자 무시."""
    low = " " + re.sub(r"[^a-z0-9-]+", " ", str(title).lower()) + " "
    out = {}
    for l in LENSES:
        for t in l["terms"]:
            if t not in LENS_GENERIC and f" {t} " in low:
                out[l["key"]] = t
                break
    return out


def medical_summary(value) -> str:
    """정리본 summary의 첫 두 문장. 목록 경계와 소수점(예: 0.5)을 보존한다."""
    parts = value if isinstance(value, list) else [value]
    sentences = [s for part in parts if part for s in re.split(r"(?<=[.!?。])\s+", str(part).strip()) if s]
    return _short(" ".join(sentences[:2]), 180)


# 학술어의 허용 목록은 검색어 후보일 뿐, 실제 카드와 논문 양쪽에 적힌 것만 쓴다.
GENOME_TERMS = (
    "alternative splicing", "genetic code", "double helix", "whole exome", "whole genome sequencing",
    "genome wide association", "clonal evolution", "dna repair", "mismatch repair", "dna methylation",
    "long read sequencing", "copy number variation", "single nucleotide polymorphism", "drug resistance",
    "tumor evolution", "rna folding", "rna sequencing", "loop extrusion", "synonymous variant",
    "proteoform", "pangenome", "supercoiling", "chromatin", "methylation", "plasmid", "crispr", "ribosome",
    "polygenic", "transcriptome", "proteome", "proteomics", "exome", "epigenetics", "nucleosome",
    "histone", "telomerase", "topoisomerase", "transposon", "microsatellite", "pseudogene",
    "bacteriophage", "operon", "microrna", "mirna", "lncrna", "gwas", "ribosnitch", "pseudoknot",
)
TRACK_TERMS = {
    "ecg": ("ecg", "electrocardiogram", "electrocardiography", "electrocardiographic"),
    "electrocardiogram": ("electrocardiogram", "ecg"), "ptb-xl": ("ptb xl",),
    "conformal-prediction": ("conformal prediction", "conformal selective prediction", "conformal"),
    "conformal": ("conformal",), "selective-prediction": ("selective prediction",),
    "domain-shift": ("domain shift",), "inter-rater": ("inter rater",), "lidc-idri": ("lidc idri",),
    "chexpert": ("chexpert",), "mimic-iv": ("mimic iv",), "ham10000": ("ham10000",),
    "subgroup-fairness": ("subgroup fairness",), "rna-folding": ("rna folding",),
    "luria-delbruck": ("luria delbruck",),
}


def genomics_terms(card: dict) -> list[str]:
    from export_related_web import _pattern
    text = " ".join([str(card.get(k) or "") for k in ("subtopic", "title", "_body")] +
                    [str(t) for t in (card.get("tags") or [])])
    return [term for term in GENOME_TERMS if _pattern(term).search(text)]


def lesion_terms(card: dict) -> list[str]:
    """영문 병변명 단위로 자른다. 괄호 속 기관명·약어, 병기·촬영법 단독은 쓰지 않는다."""
    name = re.sub(r"\([^()]*\)", " ", str(card.get("en") or ""))
    terms = set()
    for phrase in re.split(r"[,/&;—]|\band\b", name):
        text = re.sub(r"\s+", " ", phrase.replace("-", " ")).lower().strip()
        text = re.sub(r" (?:mri|lge|staging|deformity|on ctpa)$", "", text)
        if text in {"glioblastoma", "sacroiliitis", "papilledema", "fibroadenoma", "endophthalmitis",
                    "hemopneumothorax", "chondrocalcinosis"} or (
                len(text.split()) >= 2 and re.search(
                    r"\b(?:fracture|dislocation|subluxation|scoliosis|herniation|carcinoma|cancer|epiglottitis|"
                    r"tamponade|stroke|aneurysm|occlusion|dissection|embolism|rupture|retinopathy|sclerosis|"
                    r"injury|spondyloarthritis|arthritis|cholecystitis|leiomyoma|teratoma|mole|abscess|"
                    r"papilloma|nodule|tumor|paralysis|epiphysis)\b", text)):
            terms.add(text)
    return sorted(terms, key=lambda t: (-len(t), t))


def ranked_hits(rows: list, limit: int) -> list:
    """제목, 발행일 내림차순, id 순. 입력 순서를 바꿔도 같은 논문을 고른다."""
    rows.sort(key=lambda r: r[2])
    rows.sort(key=lambda r: r[1], reverse=True)
    rows.sort(key=lambda r: r[0])
    return rows[:limit]


def anchor_edges(src: dict, papers: list[dict], ids: set[str]) -> list[dict]:
    from export_related_web import match, _pattern
    out = []
    concepts = src.get("concepts") or {}
    pids = {p["id"] for p in papers}
    lab_ids = {m["id"] for m in (src.get("lab") or [])}

    def link(a, b, why, rel="link"):
        out.append({"a": a, "b": b, "kind": "fact", "rel": rel, "why": why})

    def literature(nid, label, terms, limit, skip=(), *, allow_ecg=False):
        if not terms or limit <= 0:
            return
        rows = []
        for p in papers:
            if p["id"] in skip:
                continue
            title, abstract = str(p.get("title") or ""), str(p.get("abstract") or "")
            hit = match(terms, title, abstract, allow_ecg=allow_ecg)
            if hit:
                rows.append((hit[0] != "t", str(p.get("pubdate") or ""), p["id"], hit))
        for _, _, pid, (how, term) in ranked_hits(rows, limit):
            where = "제목" if how == "t" else "초록"
            link(nid, pid, f"논문 {where}에 {label} 「{term}」", "related")

    for g in src.get("genomics") or []:
        literature(g["id"], "유전체학 용어", genomics_terms(g), 6)
    for lesion in src.get("atlas") or []:
        for cid in sorted(set(lesion.get("concepts") or []) & concepts.keys()):
            link(lesion["id"], cid, "3D 아틀라스 병변의 concepts에 명시된 정리본")
        literature(lesion["id"], "아틀라스 병변명", lesion_terms(lesion), 6)
    for t in src.get("prep") or []:
        tid = t["id"]
        cited = (set(DOC_ID.findall(str(t.get("_body") or ""))) & ids) - {tid}
        linked = set(t.get("genomics_links") or []) & ids
        for gid in sorted(linked):
            link(tid, gid, "논문 준비 트랙의 genomics_links")
        for ref in sorted(cited - linked - pids):
            link(tid, ref, "논문 준비 트랙 본문이 가리키는 문서")
        for ref in sorted((set(t.get("related") or []) & lab_ids) - cited):
            link(tid, ref, "논문 준비 트랙의 related에 명시된 AI랩 카드")
        direct = sorted(cited & pids)[:8]
        for pid in direct:
            link(tid, pid, "논문 준비 트랙 본문이 가리키는 논문")
        keys = list(t.get("tags") or []) + list(t.get("datasets") or [])
        terms = sorted({term for k in keys for term in TRACK_TERMS.get(str(k).lower(), ())}, key=lambda x: (-len(x), x))
        if not terms:
            continue
        literature(tid, "연구 트랙 용어", terms, 8 - len(direct), direct, allow_ecg=True)
        for cid, card in concepts.items():
            if cid in cited:
                continue
            # 정리본 본문 전체의 우연한 언급은 제외한다.
            text = " ".join([str(card.get(k) or "") for k in ("title", "condition")] + list(map(str, card.get("tags") or [])))
            term = next((s for s in terms if _pattern(s).search(text)), None)
            if "ecg" in terms and "심전도" in text:
                term = "심전도 (ECG)"
            if term:
                link(tid, cid, f"정리본 제목·질환명·태그에 연구 트랙 용어 「{term}」")
    return out


def case_terms(meta: dict) -> tuple[list[str], list[str]]:
    """구조생물학 케이스 → (풀어쓴 이름, 짧은 약어).
    풀어쓴 이름 = `drugs` 의 괄호 앞 영어 성분명(5자 이상). 짧은 약어 = `gene` · `mutations` · `pdb_ids`(대문자 · 숫자 3~10자)."""
    names: list[str] = []
    for d in meta.get("drugs") or []:
        m = re.match(r"\s*([A-Za-z][A-Za-z0-9 \-]*[A-Za-z0-9])", str(d))
        t = re.sub(r"\s+", " ", m.group(1).replace("-", " ")).strip().lower() if m else ""
        if len(t) >= 5 and t not in names:
            names.append(t)
    abbr: list[str] = []
    for x in [meta.get("gene")] + list(meta.get("mutations") or []) + list(meta.get("pdb_ids") or []):
        x = str(x or "").strip()
        if SB_ABBR.fullmatch(x) and re.search(r"[A-Z]", x) and x not in abbr:
            abbr.append(x)
    return sorted(names, key=lambda t: (-len(t), t)), abbr


def case_paper_match(names: list[str], abbr: list[str], title: str, abstract: str) -> tuple[str, str] | None:
    """(how, term) — export_related_web.match 와 같은 기준이다.
    · 약 이름이 **제목**에 낱말 경계로 있으면 't'. 제목에 없고 **초록**에 여러 번(두 낱말 이름 2번 · 한 낱말 이름 3번 이상)이면 'a'.
    · 짧은 약어(KRAS · G12C · 2HYY)는 뜻이 여럿이거나 너무 흔해 혼자서는 잇지 않는다 — 그 케이스의 약 이름이 글 어딘가에
      한 번은 나오고, 약어가 제목에 있을 때만 't'.
    · 별도로 유전자와 그 변이가 같은 구절에 있을 때는 약물명 없이도 variant로 분리한다."""
    from export_related_web import TITLE_TAIL, _pattern
    head = TITLE_TAIL.sub("", title) or title
    both = title + " " + abstract
    for t in names:
        if _pattern(t).search(head):
            return "t", t
    if any(_pattern(t).search(both) for t in names):
        for t in abbr:
            if _pattern(t).search(head):
                return "t", t
    if abbr and re.fullmatch(r"[A-Z][A-Z0-9]{2,9}", abbr[0]):
        for how, text in (("t", head), ("a", abstract)):
            for mutation in abbr[1:]:
                if not re.fullmatch(r"[A-Z][1-9][0-9]*[A-Z]", mutation):
                    continue
                # 서로 다른 유전자 목록에서 변이를 잘못 가져오지 않도록 두 표지 사이의 말을 제한한다.
                gene = re.escape(abbr[0])
                if re.search(rf"(?<![A-Za-z0-9]){gene}[\s:/(–^-]+(?:mutations?,?\s+(?:comprising|including)\s+)?(?:p\.)?"
                             rf"{mutation}(?![A-Za-z0-9])", text):
                    return how, f"{abbr[0]} {mutation}"
    for t in names:
        if len(_pattern(t).findall(abstract)) >= (2 if " " in t else 3):
            return "a", t
    return None


def structbio_paper_edges(cases: list[dict], papers: list[dict], skip: set[tuple[str, str]]) -> list[dict]:
    """케이스 ↔ 논문 사실 엣지. skip = 본문이 이미 가리킨 (케이스, 논문) — 같은 둘을 두 번 잇지 않는다."""
    out: list[dict] = []
    for c in sorted(cases, key=lambda m: str(m["id"])):
        names, abbr = case_terms(c)
        if not names and not (c.get("gene") and c.get("mutations")):
            continue
        rows = []
        for p in papers:
            if (str(c["id"]), p["id"]) in skip:
                continue
            m = case_paper_match(names, abbr, str(p.get("title", "")), str(p.get("abstract", "")))
            if m:
                # 같은 위치에서 직접 약물명이 확인된 기존 문헌을 먼저 보존한다.
                priority = (m[0] != "t", m[1] not in names and m[1] not in abbr)
                rows.append((priority, str(p.get("pubdate") or p.get("date") or ""), p["id"], m))
        for _, _, pid, (how, term) in ranked_hits(rows, SB_MAX_PER_CASE):
            where = "제목" if how == "t" else "초록"
            variant = term not in names and term not in abbr
            label = "유전자·변이 조합" if variant else "표적·약 용어"
            out.append({"a": str(c["id"]), "b": pid, "kind": "fact", "rel": "variant" if variant else "related",
                        "why": f"논문 {where}에 {label} 「{term}」"})
    return out


def clinical_edges(concepts: dict) -> list[dict]:
    """작은 묶음은 모든 쌍, 6개가 넘으면 id 순 첫 단원에서 뻗는 별 모양으로 제한한다."""
    groups = {}
    for cid, c in sorted(concepts.items()):
        if c.get("layer") == "basic":
            continue
        parts = cid.split(".")
        if len(parts) >= 4 and parts[0] == "cn" and parts[2]:
            groups.setdefault(("same-disease", parts[2]), []).append(cid)
        for root in sorted(set(c.get("roots") or [])):
            if concepts.get(root, {}).get("layer") == "basic":
                groups.setdefault(("shared-root", root), []).append(cid)
    evidence = {}
    for (rel, key), members in sorted(groups.items()):
        label = "같은 질환 단원" if rel == "same-disease" else "공통 기초 뿌리"
        for i, a in enumerate(members if len(members) <= 6 else members[:1]):
            for b in members[i + 1:]:
                evidence.setdefault((a, b, rel), []).append(f"{label} 「{key}」")
    return [{"a": a, "b": b, "kind": "fact", "rel": rel, "why": " · ".join(why)}
            for (a, b, rel), why in evidence.items()]


def discoveries(nodes: list[dict], edges: list[dict]) -> dict:
    """차수는 중복 제거한 선 수. 빈자리는 정리본·추론과 직접 이어지지 않은 논문 수로 순위를 낸다."""
    by_id = {n["id"]: n for n in nodes}
    links = {i: [] for i in by_id}
    for e in edges:
        links[e["a"]].append(by_id[e["b"]])
        links[e["b"]].append(by_id[e["a"]])
    topics, bridges = {}, []
    for i, n in by_id.items():
        adjacent = links[i]
        n["deg"] = len(adjacent)
        ambient = n["kind"] == "paper" and not n["landmark"] and n["deg"] < 2
        n["tier"] = "ambient" if ambient else "core"
        cross = [o for o in adjacent if o["cluster"] != n["cluster"]]
        if len({o["cluster"] for o in cross}) >= 2:
            bridges.append({"id": i, "cross": len(cross)})
        if n["kind"] == "paper":
            topic = topics.setdefault(n["topic"], {"topic": n["topic"], "papers": 0, "links": 0, "uncovered": 0})
            count = sum(o["kind"] in ("concept", "basic", "reasoning") for o in adjacent)
            topic["papers"] += 1
            topic["links"] += count
            topic["uncovered"] += int(not count)
    holes = [t for t in topics.values() if t["uncovered"]]
    holes.sort(key=lambda t: (-t["uncovered"], t["links"], t["topic"]))
    bridges.sort(key=lambda b: (-b["cross"], b["id"]))
    isolated = sum(n["deg"] == 0 for n in nodes)
    return {"holes": holes[:3], "bridges": bridges[:5],
            "isolatedStats": {"total": len(nodes), "connected": len(nodes) - isolated, "isolated": isolated,
                              "core": sum(n["tier"] == "core" for n in nodes)}}


def build(src: dict, today: str | None = None) -> tuple[dict, list[str]]:
    """원본 묶음 → (번들, 오류). 파일을 읽지 않는다."""
    errors: list[str] = []
    nodes: list[dict] = []
    edges: list[dict] = []
    seen: set[str] = set()

    def node(nid, kind, title, topic, sub, cluster, clabel, url, year=None, citations=None, landmark=False, tags=None, **extra):
        if nid in seen:
            errors.append(f"id 중복: {nid}")
            return
        seen.add(nid)
        nodes.append({"id": nid, "kind": kind, "title": str(title) if kind == "paper" else _short(title, 150), "topic": str(topic or ""), "sub": str(sub or "") if kind == "paper" else _short(sub, 60),
                      "year": year, "citations": citations, "landmark": bool(landmark), "tags": tags or [],
                      "x": 0.0, "y": 0.0, "z": 0.0, "layer": KIND_LAYER[kind], "cluster": cluster, "url": url, "_clabel": clabel, **extra})

    def edge(a, b, kind, rel, why, **extra):
        edges.append({"a": a, "b": b, "kind": kind, "rel": rel, "why": why, **extra})

    # 렌즈
    for l in LENSES:
        node("lens:" + l["key"], "lens", l["ko"], "추론 렌즈", l["blurb"], "lens", "", "constellation.html#lens=" + l["key"])

    # 논문
    papers = sorted(src.get("papers") or [], key=lambda p: p["id"])
    paper_ids = {p["id"] for p in papers}
    for p in papers:
        cites = sorted({cid for cid in p.get("cites") or [] if isinstance(cid, str) and cid in paper_ids and cid != p["id"]})
        # 스크랩 날짜가 발표 연도를 대신하면 과거 근거가 최신 논문처럼 표시된다.
        yr = str(p.get("pubdate") or "")[:4]
        topic = canon_topic(p.get("topic"))
        node(p["id"], "paper", p.get("title") or p["id"], topic, p.get("journal", ""), "t:" + topic, topic, "papers.html?id=" + p["id"],
             date=str(p.get("date") or ""), pmid=str(p.get("pmid") or ""), doi=str(p.get("doi") or ""),
             year=int(yr) if re.fullmatch(r"[1-9][0-9]{3}", yr) else None, citations=p.get("citations") if isinstance(p.get("citations"), int) else None,
             landmark=p.get("landmark"), tags=_tags(p), authorsShort=authors_short(p.get("authors")),
             **({"cites": cites} if cites else {}),
             **evidence_fields(p.get("title"), p.get("abstract")), **comparison_cues(p.get("abstract")))

    # 정리본(임상 · 기초)
    concepts = src.get("concepts") or {}
    for cid in sorted(concepts):
        c = concepts[cid]
        topic = canon_topic(c.get("topic"))
        kind = "basic" if c.get("layer") == "basic" else "concept"
        node(cid, kind, c.get("title") or cid, topic, c.get("objective_kind") or c.get("condition") or "", "t:" + topic, topic,
             "index.html?concept=" + cid, year=int(str(c.get("date"))[:4]) if str(c.get("date", ""))[:4].isdigit() else None, tags=_tags(c),
             summary=medical_summary(c.get("summary")))

    for lesion in sorted(src.get("atlas") or [], key=lambda item: item["id"]):
        lid = lesion["id"]
        node(lid, "atlas", lesion["title"], "3D 해부·병변", lesion.get("area"), "k:atlas", "3D 해부·병변",
             "atlas3d.html#lesion=" + lid, tags=[str(lesion.get("en") or "")], summary=_short(lesion.get("summary"), 180))

    for card in sorted(src.get("lab") or [], key=lambda item: item["id"]):
        node(card["id"], "lab", card.get("subtopic") or card["id"], "AI랩", card.get("kind"), "k:prep", "논문 준비",
             "ailab.html#card-" + card["id"], tags=_tags(card))

    # 유전체학
    for g in sorted(src.get("genomics") or [], key=lambda m: str(m["id"])):
        gid = str(g["id"])
        sub = ("장 " + str(g.get("chapter", "")) if g.get("kind") == "chapter" else "열린 문제 스레드") + (" · " + str(g.get("status")) if g.get("status") else "")
        node(gid, "genomics", g.get("subtopic") or gid, "유전체학", sub, "t:유전체학", "유전체학", "genomics.html#" + gid, tags=_tags(g))

    # AI 기초 실험실(수학 카드) — 분야가 렌즈에 닿으면 그 렌즈 둘레에 놓는다
    for b in sorted(src.get("basics") or [], key=lambda m: str(m["id"])):
        bid = str(b["id"])
        hits = basics_lenses(b)
        central = b.get("stage") == 7 and area_lenses(str(b.get("group") or ""))
        sub = f"{b.get('stage', '')}단계" + (" · " + str(b.get("group")) if b.get("group") else "")
        extra = {"_lens": next(iter(hits))} if hits else {}
        node(bid, "math", b.get("subtopic") or bid, "AI 기초", sub, "lens" if central else "k:math", "AI 기초 실험실", "ailab-basics.html#" + bid, tags=_tags(b), **extra)
        for key, why in hits.items():
            edge(bid, "lens:" + key, "fact", "lens", why)

    # 논문 준비
    for t in sorted(src.get("prep") or [], key=lambda m: str(m["id"])):
        tid = str(t["id"])
        node(tid, "prep", t.get("subtopic") or tid, "논문 준비", "트랙 " + str(t.get("track", "")), "k:prep", "논문 준비", "research.html#" + tid, tags=_tags(t))

    # 구조생물학(있을 때)
    for s in sorted(src.get("structbio") or [], key=lambda m: str(m["id"])):
        sid = str(s["id"])
        node(sid, "structbio", s.get("subtopic") or sid, "구조생물학", str(s.get("kind") or ""), "k:structbio", "구조생물학", "structbio.html#" + sid, tags=_tags(s))

    # 추론 마인드맵
    pmids = {str(p.get("pmid")) for p in papers if p.get("pmid")}
    known = set(seen)
    rs_docs = sorted(src.get("reasoning") or [], key=lambda d: str(d["meta"].get("id", "")))
    known |= {str(d["meta"].get("id", "")) for d in rs_docs}
    maps = []
    for d in rs_docs:
        m, errs = build_map(d["meta"], d["body"], d.get("name", ""), known, pmids)
        errors += [f"{d.get('name') or m['id']}: {e}" for e in errs]
        node(m["id"], "reasoning", m["title"] or m["id"], "추론 마인드맵", m["status"], "k:reasoning", "추론 마인드맵",
             "constellation.html#node=" + m["id"], year=int(m["date"][:4]) if m["date"][:4].isdigit() else None, tags=m.pop("_tags"))
        maps.append(m)

    ids = set(seen)

    # ── 사실 엣지 ──
    edges += clinical_edges(concepts)
    for cid, rows in sorted(((src.get("related") or {}).get("concepts") or {}).items()):
        for r in rows:
            if cid in ids and r["id"] in ids:
                where = "제목" if r.get("how") == "t" else "초록"
                edge(cid, r["id"], "fact", "related", f"논문 {where}에 용어 「{r.get('term', '')}」")
    transfer_pairs = set(see_also_pairs(concepts))
    for first, second in sorted(transfer_pairs):
        edge(first, second, "fact", "link", "정리본의 관련 단원(see_also)")
    for cid in sorted(concepts):
        invalid = math_lens_errors(concepts[cid])
        errors.extend(f"{cid}: {msg}" for msg in invalid)
        if not invalid:
            for key in sorted(set(concepts[cid].get("math_lenses", []))):
                edge(cid, "lens:" + key, "fact", "lens", "정리본의 수학·원리 렌즈(math_lenses)")
        for root in concepts[cid].get("roots") or []:
            if str(root) in ids:
                edge(cid, str(root), "fact", "root", "임상 정리본의 기초 뿌리(roots)")
    for g in src.get("genomics") or []:
        gid = str(g["id"])
        for ch in g.get("chapters") or []:                       # 스레드 → 장(장의 problems 는 같은 선의 반대쪽이라 한 번만)
            if str(ch) in ids:
                edge(str(ch), gid, "fact", "chapter", "유전체학 장 ↔ 열린 문제 스레드")
    for b in src.get("basics") or []:
        bid = str(b["id"])
        if b.get("deep") and str(b["deep"]) in ids:
            edge(bid, str(b["deep"]), "fact", "link", "3분 카드의 이어 읽기(deep)")
        for track in src.get("prep") or []:
            shared = METHOD_TAGS.intersection(tag_lookup(b), tag_lookup(track))
            if shared:
                edge(bid, track["id"], "fact", "link", "AI 기초와 논문 준비의 공통 방법론 태그 「" + " · ".join(sorted(shared)) + "」")
    for g in src.get("genomics") or []:
        label = " · ".join(str(a) for a in (g.get("area") or []))
        for k in area_lenses(label):
            edge(str(g["id"]), "lens:" + k, "fact", "lens", f"스레드에 적힌 분야 「{label}」")
    edges += anchor_edges(src, papers, ids)
    sb_docs = sorted(src.get("structbio") or [], key=lambda m: str(m["id"]))
    genomic_ids = {str(g["id"]) for g in src.get("genomics") or []}
    sb_ids = {str(s["id"]) for s in sb_docs}
    sb_pairs: dict[tuple[str, str], list[str]] = {}      # 구조생물학 문서끼리는 한 쌍에 선 하나(근거를 모은다)
    sb_cited: set[tuple[str, str]] = set()
    for s in sb_docs:
        sid = str(s["id"])
        for gid in sorted(genomic_ids.intersection(s.get("genomics_links") or [])):
            edge(sid, gid, "fact", "link", "구조화학 카드의 genomics_links")
        for cid in s.get("concepts") or []:
            if str(cid) in ids:
                edge(sid, str(cid), "fact", "link", "구조생물학 카드의 concepts")
        for k in s.get("math_lenses") or []:              # 모듈 ↔ 렌즈
            if str(k) in LENS_KEYS:
                edge(sid, "lens:" + str(k), "fact", "lens", "구조화학 모듈의 수학 렌즈")
        for ref in sorted(set(DOC_ID.findall(str(s.get("_body") or "")))):   # 본문이 가리키는 문서(저장소에 있는 것만)
            if ref == sid or ref not in ids:
                continue
            if ref in sb_ids:
                sb_pairs.setdefault(tuple(sorted((sid, ref))), []).append("본문의 교차 참조")
            else:
                sb_cited.add((sid, ref))
                edge(sid, ref, "fact", "link", "구조화학 본문이 가리키는 문서")
    by_target: dict[str, list[str]] = {}
    for s in sb_docs:
        if s.get("target_key"):
            by_target.setdefault(str(s["target_key"]), []).append(str(s["id"]))
    for key in sorted(by_target):                         # 같은 표적 — 그 표적의 첫 케이스(없으면 첫 문서)에 모은다
        members = sorted(by_target[key])
        cases_ = [m for m in members if m.startswith("sb-case-")]
        anchor = (cases_ or members)[0]
        for m in members:
            if m != anchor:
                sb_pairs.setdefault(tuple(sorted((anchor, m))), []).append(f"같은 표적 「{key}」")
    for (a, b) in sorted(sb_pairs):
        why = []
        for w in sb_pairs[(a, b)]:
            if w not in why:
                why.append(w)
        edge(a, b, "fact", "link", "구조화학 " + " · ".join(why))
    edges += structbio_paper_edges([s for s in sb_docs if s.get("kind") == "case"], papers, sb_cited)
    vecs = tfidf_vectors(papers)
    similarities = similar_papers(papers, vecs)
    edges += similarities
    conflict_candidates = detect_conflicting_evidence(papers, similarities)

    # ── 가설 엣지(추론 마인드맵) ──
    for m in maps:
        for s in m["seeds"]:
            if s in ids:
                edge(m["id"], s, "hypothesis", "seed", "추론 마인드맵의 출발점(seed_ids)")
        for k in m["lenses"]:
            edge(m["id"], "lens:" + k, "hypothesis", "lens", f"이 마인드맵이 쓴 렌즈 — {LENS_NAME[k]}")
        for k, refs in sorted(m.pop("_refs").items()):
            for ref in refs:
                if ref in ids and ref != m["id"]:
                    edge(ref, "lens:" + k, "hypothesis", "lens-ref", f"{m['id']} 의 {LENS_NAME[k]} 확장에서 언급")
        for br in m["branches"]:
            edge(m["id"], "lens:" + br["lens"], "hypothesis", "branch", "가설 가지: " + _short(br["text"], 150))
    # 제목에 렌즈 낱말 — 글자 일치일 뿐이라 가설로 둔다(렌즈마다 랜드마크 · 인용 · 최신순 LEXICON_MAX 편)
    lex: dict[str, list] = {}
    for p in papers:
        for k, term in lexicon_hits(p.get("title", "")).items():
            lex.setdefault(k, []).append((not p.get("landmark"), -(p.get("citations") or 0), str(p.get("pubdate") or ""), p["id"], term))
    for k in sorted(lex):
        rows = sorted(lex[k], key=lambda r: r[3])
        rows = sorted(rows, key=lambda r: r[2], reverse=True)          # 최신순(안정 정렬)
        rows = sorted(rows, key=lambda r: (r[0], r[1]))                # 랜드마크 먼저 · 인용 많은 순
        for _, _, _, pid, term in rows[:LEXICON_MAX]:
            edge(pid, "lens:" + k, "hypothesis", "lexicon", f"제목에 낱말 「{term}」 — 글자 일치일 뿐(의미 판단 아님)")
    edges += principle_edges(papers, concepts, edges)

    # 엣지 정리 — 끝점이 있어야 하고, 같은 선은 한 번만
    uniq: dict[tuple, dict] = {}
    for e in edges:
        if e["a"] not in ids or e["b"] not in ids:
            errors.append(f"엣지 끝점이 없다: {e['a']} — {e['b']} ({e['rel']})")
            continue
        if e["a"] == e["b"]:
            continue
        uniq.setdefault((e["kind"], e["rel"], e["a"], e["b"]), e)
    edges = [uniq[k] for k in sorted(uniq)]

    # 새 단원 다리는 구조 배치와 길 찾기에 쓴다. sky의 기존 과목 원판과 사다리 방향은 유지한다.
    clusters = place(nodes, [e for e in edges if e["rel"] != "link" or (e["a"], e["b"]) not in transfer_pairs])
    for nd in nodes:
        if not all(math.isfinite(nd[k]) for k in ("x", "y", "z")):
            errors.append(f"좌표가 유한하지 않다: {nd['id']}")
        for k in [k for k in nd if k.startswith("_")]:
            del nd[k]
    by_kind: dict[str, int] = {}
    for nd in nodes:
        by_kind[nd["kind"]] = by_kind.get(nd["kind"], 0) + 1
    by_rel: dict[str, int] = {}
    for e in edges:
        by_rel[e["rel"]] = by_rel.get(e["rel"], 0) + 1
    data = {
        "generated": today or date.today().isoformat(),
        "stats": {"nodes": len(nodes), "edges": len(edges), "fact": sum(e["kind"] == "fact" for e in edges),
                  "hypothesis": sum(e["kind"] == "hypothesis" for e in edges), "kinds": dict(sorted(by_kind.items())), "rels": dict(sorted(by_rel.items()))},
        "lenses": [{"key": l["key"], "ko": l["ko"], "blurb": l["blurb"], "axis": list(LENS_AXIS[l["key"]])} for l in LENSES],
        "layers": LAYER_NAME, "kinds": KIND_NAME,
        "discoveries": {**discoveries(nodes, edges), **paper_bridge_analysis(nodes, edges, papers, vecs, thin_papers(papers)),
                        "conflictCandidates": conflict_candidates,
                        "gapResolutions": resolution_alerts(src.get("previous", {}), papers, vecs, nodes, edges)},
        "qidObjectives": {qid: obj for qid, obj in sorted(src.get("qidObjectives", {}).items())
                          if isinstance(obj, str) and obj.startswith("cn.")},
        "clusters": clusters, "nodes": nodes, "edges": edges, "maps": maps,
    }
    return data, errors


def dump(data: dict) -> str:
    """한 줄에 레코드 하나 — git 차이가 바뀐 줄만 나오게."""
    def rows(items):
        return "[\n" + ",\n".join(json.dumps(x, ensure_ascii=False, separators=(",", ":")) for x in items) + "\n]"
    head = {k: v for k, v in data.items() if k not in ("nodes", "edges", "maps", "clusters")}
    body = json.dumps(head, ensure_ascii=False, separators=(",", ":"))[:-1]
    return ("// 자동 생성 파일 — 수정하지 마세요.\n"
            "// 원본: content/{papers,concepts,genomics,ailab,reasoning,structbio,atlas}  →  `python pipelines/export_constellation_web.py`로 재생성\n"
            "window.MEDKOS_CONSTELLATION = " + body
            + ',\n"clusters":' + rows(data["clusters"]) + ',\n"nodes":' + rows(data["nodes"])
            + ',\n"edges":' + rows(data["edges"]) + ',\n"maps":' + rows(data["maps"]) + "};\n")


SIZE_LIMIT = 2_500_000   # 성좌 번들 상한(CLAUDE.md 「3D 지식 성좌」)
SIZE_WARN = 2_250_000    # 여기부터 미리 알린다


def size_notice(size: int) -> str:
    """번들 크기에 대한 알림 문장. 여유가 있으면 빈 문자열."""
    if size > SIZE_LIMIT:
        return (f"성좌 번들 {size / 1e6:.2f} MB — 상한 {SIZE_LIMIT / 1e6:.1f} MB 를 넘었습니다. "
                "논문 유사 엣지 · discoveries 를 줄여야 합니다.")
    if size > SIZE_WARN:
        return f"성좌 번들 {size / 1e6:.2f} MB — 상한 {SIZE_LIMIT / 1e6:.1f} MB 에 가깝습니다."
    return ""


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true", help="검증만(번들을 쓰지 않는다)")
    ap.add_argument("--report-gaps", action="store_true", help="새 논문 연결 후보 수를 수집 로그에 표시")
    args = ap.parse_args()
    src = load_sources()
    if OUT.exists():
        raw = OUT.read_text(encoding="utf-8").partition("window.MEDKOS_CONSTELLATION = ")[2]
        if raw:
            try:
                src["previous"] = json.loads(raw.strip().removesuffix(";"))
            except json.JSONDecodeError as e:
                # 옛 번들이 깨져 있어도(병합 충돌 표식 등) 멈추지 않는다 — 「새 논문이 메운 공백」 알림만 이번에 건너뛴다.
                print(f"[WARN] 이전 성좌 번들을 읽지 못해 처음부터 만듭니다({e.msg} · {e.lineno}행)")
    data, errors = build(src)
    if args.report_gaps:
        print("신규 논문 연결 후보(원문 대조 대기)", len(data["discoveries"]["gapResolutions"]))
    if errors:
        for e in errors:
            print(f"[FAIL] {e}")
        print(f"\n지식 성좌 검증 실패 {len(errors)}건")
        return 1
    s = data["stats"]
    text = dump(data)
    size = len(text.encode("utf-8"))
    over = size_notice(size)
    if args.check:
        # 사람이 돌리는 검증에서만 상한 초과를 실패로 본다.
        if size > SIZE_LIMIT:
            print(f"[FAIL] {over}")
            return 1
        if over:
            print(f"[WARN] {over}")
        print(f"지식 성좌 검증 통과 (노드 {s['nodes']} · 사실 {s['fact']} · 가설 {s['hypothesis']} · 추론 마인드맵 {len(data['maps'])})")
        return 0
    # 쓰는 경로(publish.py · 논문 수집 워크플로)는 상한을 넘어도 멈추지 않는다. 여기서 exit 1 이면 publish.py 가
    # 번들 단계에서 끝나 매일 도는 문항 · 정리본 게시가 전부 막힌다(2026-12-18 — 0.76 MB 가 엿새 만에 2.04 MB 가 됐다).
    if over:
        print(f"[WARN] {over}")
        if os.environ.get("GITHUB_ACTIONS"):
            print(f"::warning title=성좌 번들 크기::{over}")
    OUT.write_text(text, encoding="utf-8", newline="\n")
    print(f"생성: {OUT.relative_to(ROOT)} (노드 {s['nodes']} · 사실 엣지 {s['fact']} · 가설 엣지 {s['hypothesis']} · {size / 1e6:.2f} MB"
          + (" · ⚠ 크기 상한 확인" if over else "") + ")")
    return 0


if __name__ == "__main__":
    sys.exit(main())
