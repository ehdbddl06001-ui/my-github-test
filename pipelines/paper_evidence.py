"""논문 피드와 성좌가 공유하는 원문 표지. 부재 시 값을 추정하지 않는다."""
import re


# 명시된 설계 표지만 기록한다. 제목과 초록 경계에서 합성한 구문은 금지한다.
STUDY_CUES = [(name, re.compile(r"\b(?:" + pattern + r")\b", re.I)) for name, pattern in (
    ("guideline", r"guidelines?|consensus statements?|practice recommendations?"),
    ("meta", r"meta[\s‐‑–-]?analys(?:is|es)|systematic reviews?"),
    ("rct", r"(?<!non-)(?<!non )randomi[sz]ed(?:[\s‐‑–-]+controlled)?|"
            r"phase[\s-]+(?:2|3|ii|iii)(?: clinical)? trials?|clinical trials?"),
    ("cohort", r"cohorts?|prospective|retrospective|registr(?:y|ies)|case[\s‐‑–-]+control|cross[\s‐‑–-]+sectional"),
    ("preclinical", r"mice|murine|in[\s-]+vitro|organoids?|xenografts?|cell lines?|rat models?"),
    ("review", r"reviews?"),
)]


# ── 설계 판정 순서(2026-12-18 고침) ────────────────────────────────────────────────────────────────
# 전에는 등급 높은 낱말부터 「제목 → 초록」을 한꺼번에 봐서, 초록에 guideline 한 낱말("according to current
# guidelines")만 있어도 증례 보고 · 코호트 · 무작위 시험이 최상위 「지침」이 됐다(지침 226편 중 65편).
#   1) 제목이 스스로 밝힌 설계가 먼저다. 증례 보고 · 증례 모음은 근거 단계를 매기지 않는다(other).
#   2) 지침은 그 문서가 지침일 때만: 제목이 밝히거나, 초록이 "this guideline · these guidelines" 처럼 자기를 가리킬 때.
#      guideline-directed therapy · adherence to guidelines 같은 수식 · 대상 표현은 지침이 아니다.
#      제목에 지침 낱말과 1차 연구 설계(코호트 · 무작위)가 같이 있으면 연구 설계를 따른다 — 지침을 다룬 연구다.
#   3) 나머지 설계는 제목에 없으면 초록의 표지를 본다(전과 같음).
_SEP = r"[\s‐‑–-]"
_G_WORD = (r"(?:guidelines?|consensus (?:statements?|reports?|documents?|recommendations?|conference|definitions?)|"
           r"practice (?:recommendations?|parameters?)|position (?:statements?|papers?)|scientific statements?|"
           r"expert consensus|(?:treatment|clinical|practice|interim) guidance|guidance (?:documents?|statements?)|"
           r"controversies conference)")
_G_TITLE = re.compile(
    r"(?<!adherence to )(?<!compliance with )(?<!according to )(?<!concordance with )(?<!versus )(?<!beyond )"
    r"\b" + _G_WORD + r"\b(?!" + _SEP + r"(?:directed|recommended|based|concordant|guided|adherent|defined|indicated|"
    r"adherence|concordance|compliance|implementation|awareness|discordan\w*)\b)"
    # 낱말 guideline 없이 기관이 낸 권고문 — "recommendations of the ACIP", "report of the Joint National Committee",
    # "consensus of the … Subcommittee", NCCN 판("Version 1.2019").
    r"|\brecommendations (?:of|from|by) the\b|^recommendations for\b"
    r"|\breport of the (?:\w+ ){0,6}?(?:committee|task force|panel|working group|commission)\b"
    r"|\bconsensus of the\b|\bversion \d+\.\d{4}\b", re.I)
_G_SELF = re.compile(
    r"\b(?:this|these|the present)\s+(?:(?:updated?|revised|new|clinical|practice|evidence" + _SEP + r"based|joint|"
    r"international|consensus|focused|executive)\s+){0,3}" + _G_WORD + r"\b"
    r"|\b(?:guidelines?|writing|consensus) (?:panel|committee|development group|task force)\b"
    r"|\btask force (?:recommends?|suggests?|developed|was convened)\b", re.I)
_CASE_REPORT = re.compile(r"\bcase" + _SEP + r"+(?:reports?|series)\b|\ba (?:rare |unusual )?case of\b|:\s*a case\b", re.I)


def study_design(title: str, abstract: str) -> tuple[str, str]:
    title, abstract = title or "", abstract or ""
    if _CASE_REPORT.search(title):
        return "other", ""
    hits = {}
    for name, pattern in STUDY_CUES:
        if m := (_G_TITLE if name == "guideline" else pattern).search(title):
            hits[name] = m.group()
    if "meta" in hits:      # 「지침을 모은 체계적 문헌고찰」은 문헌고찰이다
        return "meta", hits["meta"]
    # 제목이 1차 연구라고 밝혔으면 그 설계다 — 「지침의 영향을 본 후향 코호트」는 지침이 아니다(paper-2026-0637).
    # rct 는 "randomi…" 로 밝힌 것만 친다: "clinical trials" 는 지침 제목(임상시험용 반응 기준 등)에도 나온다.
    if "guideline" in hits and ("cohort" in hits or hits.get("rct", "").lower().startswith("random")):
        del hits["guideline"]
    for name, _ in STUDY_CUES:
        if name in hits:
            return name, hits[name]
    for name, pattern in STUDY_CUES:
        if m := (_G_SELF if name == "guideline" else pattern).search(abstract):
            return name, m.group()
    return "other", ""


# 원문에서 자른 한 구절만 내보낸다. 연도·소수 뒷자리·범위 끝·잘린 지수는 세지 않는다.
_COUNT = r"(?:[1-9]\d{0,2}(?:[,\u2009\u202f]\d{3})+|[1-9]\d*)"
_N = re.compile(rf"\bn\s*=\s*{_COUNT}(?!\w|[.,·]\d|[%–-])", re.I)
_SAMPLE = re.compile(
    rf"(?<![\w.,·–-]){_COUNT}\s+(?:patients?|participants?|subjects?|individuals?|"
    r"adults?|children|infants?|women|men|volunteers?|cases?|controls?)\b(?![-‐ ]years?)", re.I)
_VALUE = r"(?:\d+(?:[.·]\d+)?|[.·]\d+)(?:[eE][+−-]?\d+|\s*[×x]\s*10[−-]?\d+)?%?"
_STAT = re.compile(
    r"\b(?:(?:a?HR|AUC|AUROC|OR|RR|(?i:hazard ratio|odds ratio|risk ratio|relative risk))"
    r"(?:\s*(?:[:=<>≤≥]|of|was)\s*|\s+)|[Pp](?:[- ]value)?\s*(?:[=<>≤≥]|[<>]=)\s*)"
    + _VALUE + r"(?:[-–]" + _VALUE + r")?(?!\w|[.,·]\d|\s*[×x]\s*10)")


def evidence_fields(title: str, abstract: str) -> dict:
    design, cue = study_design(title, abstract)
    text = abstract or ""
    sample = _N.search(text) or _SAMPLE.search(text)
    stat = _STAT.search(text)
    return {"studyType": design, "studyCue": cue,
            "sampleCue": sample.group() if sample else "", "statCue": stat.group() if stat else ""}


def authors_short(authors: list[str] | None) -> str:
    """scrape_papers의 LastName ForeName 순서. 단체명·경계가 모호한 복합명은 그대로 둔다."""
    if not isinstance(authors, list) or not authors or not authors[0]:
        return ""
    first = str(authors[0]).strip()
    if re.fullmatch(r"[\w’'-]+ [A-ZÀ-Þ][a-zà-ÿ]+(?: [A-Z]\.?)?", first) and not re.search(
            r"\b(?:The|Group|Trial|Study|Association|Society|Committee|Network|Collaboration|"
            r"Investigators|Consortium|Panel|Team|Working|Foundation|Institute|University)\b", first, re.I):
        surname, *names = first.split()
        first = surname + " " + "".join(name[0] for name in names)
    return first + (" et al." if first and len(authors) > 1 else "")
