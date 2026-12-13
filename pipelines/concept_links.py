"""정리본 사이의 명시적 연결과 검토용 후보를 구분한다. 점수 계산은 표준 라이브러리만 쓴다."""
from __future__ import annotations

import html
import json
import math
import re
from collections import Counter, defaultdict
from pathlib import Path

MATH_LENSES = ("geometry", "algebra", "topology", "graph", "prob_info", "dynamics")

# ── 주제 이름 통일 ──────────────────────────────────────────────────────────────────
# 같은 과가 이름만 달라 성좌의 방향이 갈렸다(2026-12-12 실측: Hematology 5 · Hematology-Oncology 138 · Oncology 3,
# Obstetrics & Gynecology 21 · Obstetrics and Gynecology 6, General Surgery 7 · Surgery 110).
# 오른쪽 이름은 앱(docs/app.js SUBJ_ALIAS)과 가중치 표(pipelines/weak_weights.yaml topics)가 쓰는 과목 이름이다 —
# test_constellation.py 가 SUBJ_ALIAS 의 모든 줄이 여기서도 같은 곳으로 가는지 본다. Oncology 는 논문 수집 주제에만 있어 여기서 더한다.
TOPIC_CANON = {
    "순환기": "Cardiology", "호흡기": "Pulmonology", "소화기": "Gastroenterology", "신장": "Nephrology", "신장·비뇨기": "Nephrology",
    "내분비": "Endocrinology", "혈액종양": "Hematology", "혈액·종양": "Hematology", "Hematology-Oncology": "Hematology", "Oncology": "Hematology",
    "감염": "Infectious Disease", "류마티스": "Rheumatology", "근골격·류마티스": "Orthopedics", "알레르기": "Allergy",
    "신경": "Neurology", "신경과": "Neurology", "정신과": "Psychiatry", "정신건강의학과": "Psychiatry",
    "소아과": "Pediatrics", "소아청소년과": "Pediatrics", "산부인과": "Obstetrics & Gynecology", "Obstetrics and Gynecology": "Obstetrics & Gynecology",
    "외과": "General Surgery", "Surgery": "General Surgery", "안과": "Ophthalmology", "피부과": "Dermatology", "이비인후과": "Otorhinolaryngology",
    "응급·중환자": "Emergency Medicine", "예방의학·역학": "Preventive Medicine", "의료관계법규": "Medical Law",
    "병리·조직학": "Pathology", "약리": "Pharmacology", "영상의학": "Radiology", "기타마이너": "Other", "의학총론": "General Principles",
}


def canon_topic(topic) -> str:
    """카드에 적힌 주제 → 성좌가 쓰는 과목 이름 하나. 표에 없는 이름은 공백만 다듬어 그대로 둔다(뜻을 짐작하지 않는다)."""
    t = re.sub(r"\s+", " ", str(topic or "")).strip()
    return TOPIC_CANON.get(t, t) or "기타"


def read_related(path: Path | None = None) -> dict:
    text = (path or Path(__file__).resolve().parents[1] / "docs/related.js").read_text(encoding="utf-8")
    _, marker, payload = text.partition("window.MEDKOS_RELATED = ")
    if not marker:
        raise ValueError("related.js 형식 오류")
    return json.loads(payload.rstrip().removesuffix(";"))


def link_values(card: dict, field: str) -> list[str]:
    """유효한 목록의 문자열만 집계한다. 잘못된 필드는 concepts.py가 오류로 보고한다."""
    refs = card.get(field)
    return [v for v in refs if isinstance(v, str)] if isinstance(refs, list) else []


def see_also_pairs(cards: dict) -> list[tuple[str, str]]:
    """과목명은 단원 링크가 아니다. 역방향·중복은 한 쌍으로만 센다."""
    return sorted({tuple(sorted((cid, other))) for cid, c in cards.items()
                   for other in link_values(c, "see_also") if other in cards and other != cid})


def specificity(supports: dict, root: str) -> float:
    return 1 / math.log2(2 + len(supports.get(root, ())))


class ConceptLinks:
    """기초 뿌리·관련 단원·공유 논문만 경로를 만든다. 렌즈는 점수 보조로만 쓴다."""

    def __init__(self, cards: dict, related: dict):
        self.cards = cards
        self.topic = {cid: canon_topic(c.get("topic")) for cid, c in cards.items()}
        self.basic = {cid for cid, c in cards.items() if c.get("layer") == "basic"}
        self.supports = defaultdict(set)
        self.direct = defaultdict(set)
        self.by_paper = defaultdict(set)
        self.roots, self.lenses, self.papers = {}, {}, {}
        for cid, c in cards.items():
            roots = set(link_values(c, "roots")) & self.basic
            self.roots[cid] = roots
            for root in roots:
                self.supports[root].add(cid)
            self.lenses[cid] = set(link_values(c, "math_lenses")).intersection(MATH_LENSES)
            refs = related.get("concepts", {}).get(cid, [])
            self.papers[cid] = {r["id"] for r in refs if r.get("id")}
            for pid in self.papers[cid]:
                self.by_paper[pid].add(cid)
        for a, b in see_also_pairs(cards):
            self.direct[a].add(b)
            self.direct[b].add(a)

    def brief(self, cid: str) -> dict:
        return {"id": cid, "title": self.cards[cid].get("title") or cid, "topic": self.topic[cid]}

    def evidence(self, cid: str, other: str) -> dict:
        roots = sorted(self.roots[cid] & self.roots[other])
        papers = sorted(self.papers[cid] & self.papers[other])
        lenses = sorted(self.lenses[cid] & self.lenses[other])
        direct = other in self.direct[cid]
        # JS learningTransferPaths와 동일. 직접 연결 2점, 기초마다 IDF, 논문 0.5점, 렌즈 0.25점.
        score = 2 * direct + sum(specificity(self.supports, r) for r in roots) + .5 * len(papers) + .25 * len(lenses)
        return {**self.brief(other), "score": round(score, 6), "hops": 1 if direct else 2,
                "viaRoots": [self.brief(r) for r in roots], "seeAlso": direct,
                "sharedPapers": len(papers), "sharedLenses": lenses}

    def fields(self, cid: str) -> dict:
        out = {"mathLenses": sorted(self.lenses[cid])}
        if cid in self.basic:
            groups = defaultdict(list)
            for other in sorted(self.supports[cid]):
                groups[self.topic[other]].append({"id": other, "title": self.brief(other)["title"]})
            out["supportsByTopic"] = [{"topic": t, "items": groups[t]}
                                      for t in sorted(groups, key=lambda t: (-len(groups[t]), t))]
        else:
            targets = self.direct[cid].copy()
            for root in self.roots[cid]:
                targets.update(self.supports[root])
            for pid in self.papers[cid]:
                targets.update(self.by_paper[pid])
            rows = [self.evidence(cid, x) for x in targets - self.basic if self.topic[x] != self.topic[cid]]
            out["crossTransfer"] = sorted(rows, key=lambda r: (-r["score"], r["hops"], r["id"]))[:10]
        return out


def keywords(card: dict) -> Counter:
    body = card.get("_body") or " ".join(s.get("title", "") + " " + s.get("html", "") for s in card.get("sections", []))
    words = Counter()
    for value, weight in ((card.get("title"), 3), (card.get("condition"), 3), (card.get("tags"), 2),
                          (card.get("summary"), 2), (body, 1)):
        text = " ".join(map(str, value)) if isinstance(value, list) else str(value or "")
        text = html.unescape(re.sub(r"<[^>]*>|\[\[.*?\]\]|`[^`]*`", " ", text))
        for token in re.findall(r"[a-z][a-z0-9]{1,}|[가-힣]{2,}", text.casefold()):
            token = re.sub(r"(?<=[가-힣]{2})(?:에서|으로|은|는|이|가|을|를|와|과|의)$", "", token)
            if token not in {"the","and","for","with","from","of","to","in","or","결론","시험","단서","판단","환자","치료","있다","한다"}:
                words[token] += weight
    return words


def tfidf(cards: dict) -> dict:
    counts = {cid: keywords(c) for cid, c in cards.items()}
    df = Counter(term for row in counts.values() for term in row)
    vectors = {}
    for cid, row in counts.items():
        v = {t: (1 + math.log(row[t])) * math.log((1 + len(cards)) / (1 + df[t])) for t in sorted(row)}
        norm = math.sqrt(math.fsum(x*x for x in v.values())) or 1
        vectors[cid] = {t: x/norm for t, x in v.items() if x}
    return vectors


def suggest_links(cards: dict, cid: str, related: dict, top: int = 5) -> dict:
    """검토 순서만 제안한다. 후보를 사실 그래프나 학습서에 쓰지 않는다."""
    graph, vectors = ConceptLinks(cards, related), tfidf(cards)
    groups = {"basic": [], "see_also": []}
    a = vectors[cid]
    for other in sorted(cards):
        if other == cid or other in graph.direct[cid] or other in graph.roots[cid] or cid in graph.roots[other]:
            continue
        basic = other in graph.basic
        if not basic and graph.topic[other] == graph.topic[cid]:
            continue
        b = vectors[other]
        common = sorted(a.keys() & b.keys(), key=lambda t: (-a[t]*b[t], t))
        cosine = math.fsum(a[t]*b[t] for t in common)
        row = graph.evidence(cid, other)
        score = row["score"] + 3 * cosine
        if basic:
            score *= .5 + specificity(graph.supports, other)
        if score <= 0:
            continue
        groups["basic" if basic else "see_also"].append({
            "kind": "candidate", **graph.brief(other), "score": round(score, 6), "cosine": round(cosine, 6),
            "keywords": common[:5], "roots": [r["id"] for r in row["viaRoots"]],
            "papers": sorted(graph.papers[cid] & graph.papers[other]), "lenses": row["sharedLenses"]})
    return {k: sorted(rows, key=lambda r: (-r["score"], r["id"]))[:top] for k, rows in groups.items()}
