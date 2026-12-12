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


def study_design(title: str, abstract: str) -> tuple[str, str]:
    for name, pattern in STUDY_CUES:
        for text in (title, abstract):
            if m := pattern.search(text or ""):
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
