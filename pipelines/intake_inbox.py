"""외부 자료 검토함. add TYPE VALUE [--title ...], import-json FILE,
list, analyze [ID], promote ID --dry-run/--apply. 웹 가져오기는 경로를 열지 않는다.
공개 초안은 content/inbox/*.json 에만 쓴다. 저작물·메모는 서지 식별자만 허용한다.
"""
import argparse
import hashlib
import json
import re
import shutil
import unicodedata
from pathlib import Path
from urllib.parse import urlsplit, unquote

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ("pdf", "lecture_note", "captured_question")
WEB = ("pmid", "doi", "paper_url", "memo")
META = ("title", "authors", "source", "pubdate")


def clean(value):
    return " ".join(unicodedata.normalize("NFKC", str(value or "")).split())


def normalize(raw):
    kind, value = raw.get("type"), clean(raw.get("value"))
    if kind not in WEB + ASSETS or not value:
        raise ValueError("자료 유형 또는 값 오류")
    data = {k: clean(raw[k]) for k in META if raw.get(k)}
    if kind == "paper_url":
        url = urlsplit(value)
        if url.scheme not in ("http", "https") or not url.hostname or url.username:
            raise ValueError("논문 URL 오류")
        if url.hostname in ("doi.org", "dx.doi.org"):
            raw = dict(raw, doi=unquote(url.path.strip("/")))
        elif url.hostname == "pubmed.ncbi.nlm.nih.gov":
            raw = dict(raw, pmid=url.path.strip("/"))
    for key, pattern in (("pmid", r"[1-9]\d{0,8}"), ("doi", r"10\.\d{4,9}/[a-z0-9\-._;()/:]+")):
        field = value if key == kind else clean(raw.get(key))
        if field:
            field = re.sub(r"^(?:pmid:|doi:|https?://(?:dx\.)?doi\.org/)\s*", "", field.lower())
            if not re.fullmatch(pattern, field, flags=re.ASCII):
                raise ValueError(key + " 형식 오류")
            data[key] = field
    return dict(data, type=kind, value=data.get(kind, value))


def tokens(text):
    return set(re.findall(r"[\w가-힣]{3,}", clean(text).casefold())) - {"the", "and", "for", "with"}


def analyze(item, catalog):
    duplicates, editions, matches = [], [], []
    terms = tokens(item.get("title", "") + " " + (item["value"] if item["type"] == "memo" else ""))
    for row in catalog:
        same = any(item.get(k) and item[k] == clean(row.get(k)).lower() for k in ("pmid", "doi"))
        title = clean(row.get("title")).casefold()
        if same or (title and title == clean(item.get("title")).casefold()):
            other = any(item.get(k) and row.get(k) and item[k] != clean(row[k]).lower() for k in ("pmid", "doi", "pubdate"))
            (editions if other else duplicates).append(row["id"])
        overlap = terms & tokens(title + " " + str(row.get("topic", "")))
        if overlap:
            matches.append((-len(overlap), row["id"]))
    return dict(duplicates=sorted(set(duplicates)), editions=sorted(set(editions)),
                candidates=[cid for _, cid in sorted(matches)[:8]])


def catalog():
    from export_search_web import CONTENT_DIR, _title, load
    graph = (ROOT / "docs/constellation.js").read_text(encoding="utf-8")
    nodes = json.loads(graph.split("window.MEDKOS_CONSTELLATION = ")[1].strip().rstrip(";"))["nodes"]
    rows = {n["id"]: n for n in nodes}
    for path in CONTENT_DIR.rglob("*.md"):
        doc = load(path)
        if not doc.errors:
            rows[doc.id] = dict(doc.meta, title=_title(doc))
    return rows.values()


def safe(root, *parts):
    path = root
    for part in parts:
        path = path / part
        if path.is_symlink() or not path.resolve().is_relative_to(root.resolve()):
            raise ValueError("격리 경로 오류")
    return path


def write(path, item):
    path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    with path.open("x", encoding="utf-8") as stream:
        json.dump(item, stream, ensure_ascii=False, indent=2)
        stream.write("\n")


def add(raw, rows, root=ROOT, allow_file=False):
    item = normalize(raw)
    asset = item["type"] in ASSETS
    if asset:
        if not allow_file:
            raise ValueError("첨부 파일은 add 명령으로만 등록하세요")
        path = Path(raw["value"])
        if not path.is_file() or path.is_symlink():
            raise ValueError("파일을 확인하세요")
        # hashlib.file_digest 는 파이썬 3.11 부터다 — PC(3.10)에서도 돌게 조각으로 읽는다.
        sha = hashlib.sha256()
        with path.open("rb") as source:
            for block in iter(lambda: source.read(1 << 20), b""):
                sha.update(block)
        digest = sha.hexdigest()
        item["value"] = "assets/" + digest
    key = hashlib.sha256(json.dumps(item, sort_keys=True).encode()).hexdigest()[:24]
    target = safe(root, ".private", "inbox", key + ".json")
    if not target.exists():
        if asset:
            dest = safe(root, ".private", "inbox", "assets", digest)
            dest.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
            if not dest.exists():
                with path.open("rb") as src, dest.open("xb") as out:
                    shutil.copyfileobj(src, out)
        write(target, dict(item, id=key, analysis=analyze(item, rows)))
    return key


def read(key, root=ROOT):
    if not re.fullmatch("[0-9a-f]{24}", key):
        raise ValueError("자료 ID 오류")
    return json.loads(safe(root, ".private", "inbox", key + ".json").read_text(encoding="utf-8"))


def promote(key, apply=False, root=ROOT):
    item = normalize(read(key, root))
    fields = ("pmid", "doi") + (META if item["type"] in ("pmid", "doi", "paper_url") else ())
    draft = {k: item[k] for k in fields if item.get(k)}
    if not draft:
        raise ValueError("공개 가능한 서지정보가 없습니다")
    draft["needs_human_review"] = True
    if apply:
        dest = safe(root, "content", "inbox", key + ".json")
        write(dest, draft)
    return draft


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="cmd", required=True)
    one = sub.add_parser("add")
    one.add_argument("type", choices=WEB + ASSETS)
    one.add_argument("value")
    for key in META + ("pmid", "doi"):
        one.add_argument("--" + key)
    sub.add_parser("import-json").add_argument("file", type=Path)
    sub.add_parser("list")
    sub.add_parser("analyze").add_argument("id", nargs="?")
    promote_cmd = sub.add_parser("promote")
    promote_cmd.add_argument("id")
    flags = promote_cmd.add_mutually_exclusive_group(required=True)
    flags.add_argument("--dry-run", action="store_true")
    flags.add_argument("--apply", action="store_true")
    args = parser.parse_args()
    if args.cmd == "promote":
        print(json.dumps(promote(args.id, args.apply), ensure_ascii=False))
    elif args.cmd in ("add", "import-json"):
        rows = catalog()
        batch = [vars(args)] if args.cmd == "add" else json.loads(args.file.read_text(encoding="utf-8"))
        if not isinstance(batch, list) or not all(isinstance(r, dict) for r in batch):
            parser.error("자료 배열이 필요합니다")
        for raw in batch:
            key = add(raw, rows, allow_file=args.cmd == "add")
            print(key, read(key)["analysis"])
    else:
        rows = catalog() if args.cmd == "analyze" else None
        keys = [args.id] if getattr(args, "id", None) else sorted(p.stem for p in safe(ROOT, ".private", "inbox").glob("*.json"))
        for key in keys:
            item = read(key)
            print(key, item["type"], analyze(item, rows) if rows is not None else item["analysis"])


if __name__ == "__main__":
    main()
