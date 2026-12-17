"""export_atlas_lesions.py — content/atlas/lesions.yaml + 검증 영상(개념 그림 · 영상 문항)을
3D 아틀라스 병변 번들(docs/atlas3d-lesions.js)로 내보낸다(결정론).

원칙:
- 임의 생성 그림을 쓰지 않고, MedKOS 가 이미 보유한 검증된 임상 영상(content/concepts/*/figures ·
  content/imaging/)만 3D 장면·부품과 연결한다.
- scene · parts · risk_parts · marker.part 는 docs/atlas3d-data.js 에 실제 존재하는 id 여야 한다.
- publish.py 번들 단계가 자동으로 실행해 새 영상 문항/정리본 그림이 늘면 함께 반영한다.

사용:
  python pipelines/export_atlas_lesions.py            # 검증 후 docs/atlas3d-lesions.js 생성
  python pipelines/export_atlas_lesions.py --check    # 계약 · 3D 부품 · 파일 존재 검증만
  python pipelines/export_atlas_lesions.py --selftest
"""
from __future__ import annotations

import hashlib
import html as html_mod
import json
import re
import sys
import tempfile
from datetime import date
from pathlib import Path
from typing import Any

import yaml

from concepts import load_concepts
from export_imaging_web import load_records as load_imaging_records

ROOT = Path(__file__).resolve().parent.parent
LESIONS_YAML = ROOT / "content" / "atlas" / "lesions.yaml"
ATLAS_DATA_JS = ROOT / "docs" / "atlas3d-data.js"
OUT = ROOT / "docs" / "atlas3d-lesions.js"

CATEGORIES = {
    "fracture": "골절",
    "dislocation": "탈구 · 아탈구",
    "vascular": "혈관",
    "lesion": "장기 · 종괴",
}
MODEL3D_TYPES = {
    "fracture_split",
    "fracture_buckle",
    "dislocation",
    "tumor_mass",
    "vascular_lesion",
    "herniation",
    "rupture",
    "calcification",
    "deformity",
    "tissue_remodel",
}
SURGICAL_KINDS = {
    "pin_fixation",
    "arthroplasty",
    "resection_wedge",
    "resection_margin",
    "laparoscopic_clip",
    "stent_drain",
    "decompression_repair",
}
POSTURES = {"standing", "supine", "lateral", "prone"}
CATEGORY_DEFAULT_MODEL3D = {
    "fracture": "fracture_split",
    "dislocation": "dislocation",
    "vascular": "vascular_lesion",
    "lesion": "tumor_mass",
}
SKIP_AUTO_MODALITIES = {
    "ECG", "CTG", "HISTOLOGY_IHC", "HISTOLOGY", "HISTOLOGY_HE",
    "BLOOD_SMEAR", "NICU_MONITOR",
}
MAX_AUTO_IMAGING = 3
_TAG_RE = re.compile(r"<[^>]+>")


def _plain(s: Any) -> str:
    txt = _TAG_RE.sub("", str(s or ""))
    return re.sub(r"\s+", " ", html_mod.unescape(txt)).strip()


def load_atlas_data(path: Path = ATLAS_DATA_JS) -> dict[str, Any]:
    raw = path.read_text(encoding="utf-8").strip()
    start = raw.index("{")
    end = raw.rindex("}") + 1
    return json.loads(raw[start:end])


def load_lesions_yaml(path: Path = LESIONS_YAML) -> list[dict[str, Any]]:
    if not path.exists():
        return []
    data = yaml.safe_load(path.read_text(encoding="utf-8")) or {}
    items = data.get("lesions") if isinstance(data, dict) else data
    return [x for x in (items or []) if isinstance(x, dict)]


def _validate_blender_item(
    lid: str,
    sid: str,
    bl: dict[str, Any],
    prefix: str,
    valid_parts: set[str],
    docs_root: Path,
    errs: list[str],
) -> None:
    for bk in ("glb", "video", "poster"):
        bp = str(bl.get(bk) or "").strip()
        if bp and not (docs_root / bp).exists():
            errs.append(f"{lid}: {prefix}.{bk} 파일 없음: {bp}")
    bpost = str(bl.get("posture") or "").strip()
    if bpost and bpost not in POSTURES:
        errs.append(f"{lid}: 알 수 없는 {prefix}.posture '{bpost}'")
    anns = bl.get("annotations")
    if anns is not None:
        if not isinstance(anns, list):
            errs.append(f"{lid}: {prefix}.annotations 는 리스트여야 함")
        else:
            for aidx, ann in enumerate(anns):
                if not isinstance(ann, dict):
                    errs.append(f"{lid}: {prefix}.annotations[{aidx}] 는 매핑이어야 함")
                    continue
                if not str(ann.get("id") or "").strip():
                    errs.append(f"{lid}: {prefix}.annotations[{aidx}].id 누락")
                if not (str(ann.get("en") or "").strip() or str(ann.get("ko") or "").strip()):
                    errs.append(f"{lid}: {prefix}.annotations[{aidx}] en/ko 라벨 누락")
                apart = str(ann.get("part") or "").strip()
                if apart and apart not in valid_parts:
                    errs.append(f"{lid}: scene '{sid}' 에 없는 {prefix}.annotations[{aidx}].part '{apart}'")
                trk = ann.get("track")
                if not isinstance(trk, list) or not trk:
                    errs.append(f"{lid}: {prefix}.annotations[{aidx}].track 비어 있음")


def validate_lesions(
    lesions: list[dict[str, Any]],
    atlas_data: dict[str, Any],
    concepts: dict[str, dict[str, Any]],
    imaging_by_id: dict[str, dict[str, Any]],
    docs_root: Path = ROOT / "docs",
) -> list[str]:
    """계약 · 3D 장면/부품 · 정리본/영상 · 디스크 파일 존재를 검증한다."""
    errs: list[str] = []
    scenes = {s["id"]: s for s in atlas_data.get("scenes", [])}
    areas = set(atlas_data.get("areas", []))
    part_names_by_scene = {
        sid: {n[2] for n in sc.get("names", []) if len(n) >= 3}
        for sid, sc in scenes.items()
    }
    seen_ids: set[str] = set()

    for idx, item in enumerate(lesions):
        lid = str(item.get("id") or f"#{idx}")
        if not item.get("id"):
            errs.append(f"{lid}: id 누락")
        elif lid in seen_ids:
            errs.append(f"{lid}: 중복된 id")
        seen_ids.add(lid)

        for req in ("title", "category", "area", "scene", "summary"):
            if not str(item.get(req) or "").strip():
                errs.append(f"{lid}: 필수 필드 '{req}' 누락")

        cat = str(item.get("category") or "")
        if cat and cat not in CATEGORIES:
            errs.append(f"{lid}: 알 수 없는 category '{cat}'")

        area = str(item.get("area") or "")
        if area and area not in areas:
            errs.append(f"{lid}: atlas3d-data areas 에 없는 부위 '{area}'")

        sid = str(item.get("scene") or "")
        if sid not in scenes:
            errs.append(f"{lid}: 존재하지 않는 3D scene '{sid}'")
            continue

        valid_parts = part_names_by_scene[sid]
        parts = [str(p) for p in item.get("parts") or []]
        if not parts:
            errs.append(f"{lid}: parts 가 비어 있음")
        for p in parts:
            if p not in valid_parts:
                errs.append(f"{lid}: scene '{sid}' 에 없는 part '{p}'")
        for rp in [str(p) for p in item.get("risk_parts") or []]:
            if rp not in valid_parts:
                errs.append(f"{lid}: scene '{sid}' 에 없는 risk_part '{rp}'")

        mk = item.get("marker")
        if isinstance(mk, dict) and mk.get("part"):
            if str(mk["part"]) not in valid_parts:
                errs.append(f"{lid}: scene '{sid}' 에 없는 marker.part '{mk['part']}'")

        m3d = item.get("model3d")
        if m3d is not None:
            if not isinstance(m3d, dict):
                errs.append(f"{lid}: model3d 는 매핑이어야 함")
            else:
                mtype = str(m3d.get("type") or "")
                if mtype not in MODEL3D_TYPES:
                    errs.append(f"{lid}: 알 수 없는 model3d.type '{mtype}'")
                mpart = str(m3d.get("part") or "")
                if mpart and mpart not in valid_parts:
                    errs.append(f"{lid}: scene '{sid}' 에 없는 model3d.part '{mpart}'")
                for extra_k in ("spotPart", "secondaryPart"):
                    ev = str(m3d.get(extra_k) or "")
                    if ev and ev not in valid_parts:
                        errs.append(f"{lid}: scene '{sid}' 에 없는 model3d.{extra_k} '{ev}'")
                for extra_p in m3d.get("parts") or []:
                    if str(extra_p) not in valid_parts:
                        errs.append(f"{lid}: scene '{sid}' 에 없는 model3d.parts '{extra_p}'")

        surg = item.get("surgical")
        if surg is not None:
            if not isinstance(surg, dict):
                errs.append(f"{lid}: surgical 은 매핑이어야 함")
            else:
                skind = str(surg.get("kind") or "")
                if skind not in SURGICAL_KINDS:
                    errs.append(f"{lid}: 알 수 없는 surgical.kind '{skind}'")
                if not str(surg.get("label") or "").strip():
                    errs.append(f"{lid}: surgical.label 누락")
                spart = str(surg.get("part") or "")
                if spart and spart not in valid_parts:
                    errs.append(f"{lid}: scene '{sid}' 에 없는 surgical.part '{spart}'")
                spost = str(surg.get("posture") or "").strip()
                if spost and spost not in POSTURES:
                    errs.append(f"{lid}: 알 수 없는 surgical.posture '{spost}'")

        bl = item.get("blender")
        if bl is not None:
            if not isinstance(bl, dict):
                errs.append(f"{lid}: blender 는 매핑이어야 함")
            else:
                _validate_blender_item(lid, sid, bl, "blender", valid_parts, docs_root, errs)
                views = bl.get("views")
                if views is not None:
                    if not isinstance(views, list) or not views:
                        errs.append(f"{lid}: blender.views 는 비어있지 않은 리스트여야 함")
                    else:
                        seen_v: set[str] = set()
                        for vidx, vw in enumerate(views):
                            if not isinstance(vw, dict):
                                errs.append(f"{lid}: blender.views[{vidx}] 는 매핑이어야 함")
                                continue
                            vid = str(vw.get("id") or "").strip()
                            if not vid:
                                errs.append(f"{lid}: blender.views[{vidx}].id 누락")
                            elif vid in seen_v:
                                errs.append(f"{lid}: 중복된 blender.views id '{vid}'")
                            seen_v.add(vid)
                            if not str(vw.get("video") or "").strip():
                                errs.append(f"{lid}: blender.views[{vidx}].video 누락")
                            _validate_blender_item(lid, sid, vw, f"blender.views[{vidx}]", valid_parts, docs_root, errs)

        staging = item.get("staging")
        if staging is not None:
            if not isinstance(staging, dict):
                errs.append(f"{lid}: staging 은 매핑이어야 함")
            else:
                sites = staging.get("sites")
                if not isinstance(sites, list) or not sites:
                    errs.append(f"{lid}: staging.sites 가 비어 있음")
                else:
                    for sidx, st in enumerate(sites):
                        if not isinstance(st, dict):
                            errs.append(f"{lid}: staging.sites[{sidx}] 는 매핑이어야 함")
                            continue
                        if not str(st.get("id") or "").strip() or not str(st.get("label") or "").strip():
                            errs.append(f"{lid}: staging.sites[{sidx}] id/label 누락")
                        sp = str(st.get("part") or "")
                        if sp not in valid_parts:
                            errs.append(f"{lid}: scene '{sid}' 에 없는 staging.site.part '{sp}'")
                stages = staging.get("stages")
                if not isinstance(stages, list) or not stages:
                    errs.append(f"{lid}: staging.stages 가 비어 있음")
                else:
                    for stidx, sg in enumerate(stages):
                        if not isinstance(sg, dict):
                            errs.append(f"{lid}: staging.stages[{stidx}] 는 매핑이어야 함")
                            continue
                        if not str(sg.get("id") or "").strip() or not str(sg.get("label") or "").strip():
                            errs.append(f"{lid}: staging.stages[{stidx}] id/label 누락")
                        for sk in ("invade_parts", "thrombus_parts", "node_parts", "met_parts"):
                            for xp in sg.get(sk) or []:
                                if str(xp) not in valid_parts:
                                    errs.append(f"{lid}: scene '{sid}' 에 없는 staging.stages[{stidx}].{sk} '{xp}'")

        for cid in [str(x) for x in item.get("concepts") or []]:
            if cid not in concepts:
                errs.append(f"{lid}: 존재하지 않는 concept '{cid}'")
                continue
            for f in concepts[cid].get("figures") or []:
                fsrc = str(f.get("file") or "")
                if fsrc.startswith("docs/"):
                    fsrc = fsrc[len("docs/"):]
                if fsrc and not (docs_root / fsrc).exists():
                    errs.append(f"{lid}: 정리본 '{cid}' 그림 파일 없음: {fsrc}")

        for qid in [str(x) for x in item.get("imaging") or []]:
            q = imaging_by_id.get(qid)
            if not q:
                errs.append(f"{lid}: 존재하지 않는 imaging '{qid}'")
                continue
            fig = q.get("figureImg") or {}
            src = str(fig.get("src") or "")
            if not src or not (docs_root / src).exists():
                errs.append(f"{lid}: 문항 '{qid}' 영상 파일 없음: {src}")

    return errs


def _part_label_map(sc: dict[str, Any]) -> dict[str, str]:
    out: dict[str, str] = {}
    for n in sc.get("names", []):
        if len(n) >= 3:
            ko, en, pid = str(n[0] or ""), str(n[1] or ""), str(n[2])
            out[pid] = f"{en} ({ko})" if (en and ko and en != ko) else (en or ko or pid)
    return out


def _concept_media(cid: str, c: dict[str, Any]) -> list[dict[str, Any]]:
    out = []
    for f in c.get("figures") or []:
        fsrc = str(f.get("file") or "")
        if fsrc.startswith("docs/"):
            fsrc = fsrc[len("docs/"):]
        if not fsrc.startswith("assets/figures/"):
            continue
        out.append({
            "kind": "concept",
            "src": fsrc,
            "modality": str(f.get("kind") or "IMAGE").upper(),
            "title": str(c.get("title") or cid),
            "findings": str(f.get("shows") or ""),
            "look": [str(x) for x in f.get("look_for") or []],
            "answer": str(c.get("title") or ""),
            "caption": str(f.get("label") or ""),
            "conceptId": cid,
            "qid": "",
            "credit": str(f.get("credit") or ""),
            "license": str(f.get("license") or ""),
            "url": str(f.get("url") or ""),
            "auto": False,
        })
    return out


def _imaging_media(q: dict[str, Any], auto: bool = False) -> dict[str, Any] | None:
    fig = q.get("figureImg") or {}
    src = str(fig.get("src") or "")
    if not src:
        return None
    opts = q.get("options") or []
    ans_idx = int(q.get("answer") or 0) - 1
    ans_txt = str(opts[ans_idx]) if 0 <= ans_idx < len(opts) else ""
    core = ""
    for it in q.get("explanationItems") or []:
        if it.get("k") == "정답 핵심":
            core = _plain(it.get("v"))
            break
    if not core and q.get("explanationText"):
        core = _plain(str(q["explanationText"]).splitlines()[0])
    attr = q.get("attribution") or {}
    return {
        "kind": "imaging",
        "src": src,
        "modality": str(q.get("modality") or "IMAGE").upper(),
        "title": str(q.get("subtopic") or q.get("id")),
        "findings": core or str(fig.get("caption") or ""),
        "look": [],
        "answer": ans_txt,
        "caption": str(fig.get("caption") or ""),
        "conceptId": str(q.get("objective") or ""),
        "qid": str(q.get("id") or ""),
        "credit": str(attr.get("text") or attr.get("dataset") or ""),
        "license": str(attr.get("license") or ""),
        "url": str(attr.get("url") or ""),
        "auto": auto,
    }


def _float_list(val: Any, default: list[float], n: int) -> list[float]:
    if not isinstance(val, (list, tuple)) or not val:
        return list(default)
    out = [float(x) for x in val[:n]]
    while len(out) < n:
        out.append(default[len(out)])
    return out


def _normalize_model3d(item: dict[str, Any], marker_obj: dict[str, Any]) -> dict[str, Any]:
    raw = item.get("model3d") if isinstance(item.get("model3d"), dict) else {}
    cat = str(item.get("category") or "lesion")
    mtype = str(raw.get("type") or CATEGORY_DEFAULT_MODEL3D.get(cat, "tumor_mass"))
    part = str(raw.get("part") or marker_obj["part"])
    rel = _float_list(raw.get("rel"), marker_obj["rel"], 3)
    out: dict[str, Any] = {"type": mtype, "part": part, "rel": rel}
    for vec_key, vec_def in (
        ("normal", [0.15, 0.96, 0.15]),
        ("displacement", [0.15, -0.04, 0.10]),
        ("angulation", [0.0, 0.0, 0.0]),
        ("offset", [0.15, 0.10, -0.15]),
        ("rotation", [0.0, 0.0, 0.0]),
    ):
        if vec_key in raw:
            out[vec_key] = _float_list(raw.get(vec_key), vec_def, 3)
    for num_key in ("bulge", "radius", "length", "amplitude"):
        if raw.get(num_key) is not None:
            out[num_key] = float(raw[num_key])
    if "view_dir" in raw:
        out["viewDir"] = _float_list(raw.get("view_dir"), [0.0, 0.12, 1.0], 3)
    if raw.get("count") is not None:
        out["count"] = int(raw["count"])
    if raw.get("style"):
        out["style"] = str(raw["style"])
    for str_key in ("spotPart", "secondaryPart"):
        if raw.get(str_key):
            out[str_key] = str(raw[str_key])
    for bool_key in ("edema", "translucentHost", "mass", "gallstone"):
        if bool_key in raw:
            out[bool_key] = bool(raw[bool_key])
    if raw.get("parts"):
        out["parts"] = [str(p) for p in raw["parts"]]
    return out


def _normalize_surgical(item: dict[str, Any], marker_obj: dict[str, Any]) -> dict[str, Any] | None:
    raw = item.get("surgical")
    if not isinstance(raw, dict):
        return None
    out: dict[str, Any] = {
        "kind": str(raw.get("kind") or "pin_fixation"),
        "label": str(raw.get("label") or ""),
        "note": str(raw.get("note") or ""),
        "part": str(raw.get("part") or marker_obj["part"]),
        "rel": _float_list(raw.get("rel"), marker_obj["rel"], 3),
    }
    if raw.get("posture"):
        out["posture"] = str(raw["posture"]).strip()
    if isinstance(raw.get("axes"), list) and raw["axes"]:
        out["axes"] = [_float_list(ax, [0.0, 1.0, 0.0], 3) for ax in raw["axes"]]
    for num_key in ("radius", "length"):
        if raw.get(num_key) is not None:
            out[num_key] = float(raw[num_key])
    if isinstance(raw.get("steps"), list) and raw["steps"]:
        out["steps"] = [str(s).strip() for s in raw["steps"] if str(s).strip()]
    if "resect" in raw:
        out["resect"] = bool(raw["resect"])
    return out


def _media_rev(rel: str) -> str:
    """Short content hash of a docs/ media file (cache-busting query for re-rendered video).

    Video is fetched with Range requests, which bypass the service worker and hit the HTTP
    cache; without a content-keyed URL a re-rendered MP4 can be stitched from stale bytes.
    """
    fp = ROOT / "docs" / rel
    if not fp.is_file():
        return ""
    h = hashlib.sha1()
    with fp.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()[:10]


def _normalize_blender_view(raw: dict[str, Any]) -> dict[str, Any]:
    out: dict[str, Any] = {}
    for k in ("id", "tab_label", "glb", "video", "poster", "label", "note", "posture", "posture_label"):
        if raw.get(k):
            out[k] = str(raw[k])
    rev = "".join(_media_rev(out[k]) for k in ("video", "poster") if out.get(k))
    if rev:
        out["rev"] = hashlib.sha1(rev.encode("ascii")).hexdigest()[:10]
    if raw.get("duration") is not None:
        out["duration"] = float(raw["duration"])
    if raw.get("poster_t") is not None:
        out["poster_t"] = round(float(raw["poster_t"]), 4)
    if isinstance(raw.get("stages"), list) and raw["stages"]:
        out["stages"] = [
            {"t": float(s.get("t") or 0.0), "label": str(s.get("label") or "")}
            for s in raw["stages"]
            if isinstance(s, dict)
        ]
    if isinstance(raw.get("annotations"), list) and raw["annotations"]:
        anns: list[dict[str, Any]] = []
        for a in raw["annotations"]:
            if not isinstance(a, dict):
                continue
            item_a: dict[str, Any] = {
                "id": str(a.get("id") or ""),
                "en": str(a.get("en") or ""),
                "ko": str(a.get("ko") or ""),
                "cls": str(a.get("cls") or ""),
            }
            if a.get("abbr"):
                item_a["abbr"] = str(a["abbr"]).strip()
            if a.get("short"):
                item_a["short"] = str(a["short"]).strip()
            if a.get("part"):
                item_a["part"] = str(a["part"])
            if "risk" in a:
                item_a["risk"] = bool(a["risk"])
            app = a.get("appear")
            if isinstance(app, (list, tuple)) and len(app) >= 2:
                item_a["appear"] = [round(float(app[0]), 4), round(float(app[1]), 4)]
            elif app is not None:
                item_a["appear"] = [round(float(app), 4), 1.0]
            trk = a.get("track")
            if isinstance(trk, list):
                item_a["track"] = [
                    [round(float(p[0]), 4), round(float(p[1]), 4), round(float(p[2]), 4)]
                    for p in trk
                    if isinstance(p, (list, tuple)) and len(p) >= 3
                ]
            anns.append(item_a)
        if anns:
            out["annotations"] = anns
    return out


def _normalize_blender(item: dict[str, Any]) -> dict[str, Any] | None:
    raw = item.get("blender")
    if not isinstance(raw, dict):
        return None
    out = _normalize_blender_view(raw)
    if isinstance(raw.get("views"), list) and raw["views"]:
        norm_views = [_normalize_blender_view(v) for v in raw["views"] if isinstance(v, dict)]
        if norm_views:
            out["views"] = norm_views
            first = norm_views[0]
            for fk in ("video", "poster", "rev", "poster_t", "posture", "posture_label", "label", "note", "duration", "stages", "annotations"):
                if fk not in out and fk in first:
                    out[fk] = first[fk]
    return out or None


def _normalize_staging(
    item: dict[str, Any],
    marker_obj: dict[str, Any],
    labels: dict[str, str],
) -> dict[str, Any] | None:
    raw = item.get("staging")
    if not isinstance(raw, dict):
        return None
    norm_sites: list[dict[str, Any]] = []
    for st in raw.get("sites") or []:
        part = str(st.get("part") or marker_obj["part"])
        s_obj: dict[str, Any] = {
            "id": str(st.get("id") or ""),
            "label": str(st.get("label") or ""),
            "en": str(st.get("en") or ""),
            "part": part,
            "partLabel": labels.get(part, part),
            "rel": _float_list(st.get("rel"), marker_obj["rel"], 3),
        }
        if st.get("surgical_note"):
            s_obj["surgical_note"] = str(st["surgical_note"])
        norm_sites.append(s_obj)

    norm_stages: list[dict[str, Any]] = []
    for sg in raw.get("stages") or []:
        g_obj: dict[str, Any] = {
            "id": str(sg.get("id") or ""),
            "label": str(sg.get("label") or ""),
            "tnm": str(sg.get("tnm") or ""),
            "summary": str(sg.get("summary") or ""),
            "radius_scale": float(sg.get("radius_scale") if sg.get("radius_scale") is not None else 1.0),
        }
        for pkey, lkey in (
            ("invade_parts", "invadeLabels"),
            ("thrombus_parts", "thrombusLabels"),
            ("node_parts", "nodeLabels"),
            ("met_parts", "metLabels"),
        ):
            plist = [str(p) for p in sg.get(pkey) or []]
            g_obj[pkey] = plist
            g_obj[lkey] = [labels.get(p, p) for p in plist]
        if sg.get("surgical_note"):
            g_obj["surgical_note"] = str(sg["surgical_note"])
        norm_stages.append(g_obj)

    return {"sites": norm_sites, "stages": norm_stages}


def cardiac_overlay(scene):
    """A synthetic focus on the reference atlas. Never derive anatomy from medical files."""
    parts = _part_label_map(scene)
    wall = "wall-of-ventricle"
    artery = "trunk-of-anterior-interventricular-branch-of-left-coronary-a"
    if not {wall, artery} <= parts.keys():
        return None
    return {"scene": "heart", "part": wall, "vessel": artery, "rel": [0.1, 0.4, 0.4]}


def build_bundle(
    lesions: list[dict[str, Any]] | None = None,
    atlas_data: dict[str, Any] | None = None,
    concepts: dict[str, dict[str, Any]] | None = None,
    imaging_recs: list[dict[str, Any]] | None = None,
    docs_root: Path = ROOT / "docs",
) -> tuple[dict[str, Any], list[str]]:
    if lesions is None:
        lesions = load_lesions_yaml()
    if atlas_data is None:
        atlas_data = load_atlas_data()
    if concepts is None:
        concepts, _ = load_concepts()
    if imaging_recs is None:
        imaging_recs = load_imaging_records()

    imaging_by_id = {r["id"]: r for r in imaging_recs}
    errs = validate_lesions(lesions, atlas_data, concepts, imaging_by_id, docs_root=docs_root)
    if errs:
        return {}, errs

    scenes = {s["id"]: s for s in atlas_data.get("scenes", [])}
    out_lesions: list[dict[str, Any]] = []
    by_scene: dict[str, list[str]] = {}
    by_concept: dict[str, list[dict[str, str]]] = {}
    by_question: dict[str, list[dict[str, str]]] = {}

    def link_concept(cid: str, ref: dict[str, str]) -> None:
        arr = by_concept.setdefault(cid, [])
        if not any(x["id"] == ref["id"] for x in arr):
            arr.append(ref)

    def link_question(qid: str, ref: dict[str, str]) -> None:
        arr = by_question.setdefault(qid, [])
        if not any(x["id"] == ref["id"] for x in arr):
            arr.append(ref)

    for item in lesions:
        lid = str(item["id"])
        sid = str(item["scene"])
        sc = scenes[sid]
        labels = _part_label_map(sc)

        cids = [str(x) for x in item.get("concepts") or []]
        qids = [str(x) for x in item.get("imaging") or []]
        media: list[dict[str, Any]] = []
        for cid in cids:
            media.extend(_concept_media(cid, concepts[cid]))

        seen_q = set()
        for qid in qids:
            seen_q.add(qid)
            m = _imaging_media(imaging_by_id[qid], auto=False)
            if m:
                media.append(m)

        kws = [str(k).lower() for k in item.get("auto_keywords") or [] if str(k).strip()]
        auto_added = 0
        if kws:
            for r in imaging_recs:
                if auto_added >= MAX_AUTO_IMAGING:
                    break
                qid = r["id"]
                if qid in seen_q:
                    continue
                mod = str(r.get("modality") or "").upper()
                if mod in SKIP_AUTO_MODALITIES:
                    continue
                fig = r.get("figureImg") or {}
                src = str(fig.get("src") or "")
                if not src or not (docs_root / src).exists():
                    continue
                opts = r.get("options") or []
                ans_idx = int(r.get("answer") or 0) - 1
                ans_txt = str(opts[ans_idx]) if 0 <= ans_idx < len(opts) else ""
                hay = f"{r.get('subtopic', '')} {ans_txt}".lower()
                if any(k in hay for k in kws):
                    m = _imaging_media(r, auto=True)
                    if m:
                        media.append(m)
                        seen_q.add(qid)
                        auto_added += 1

        mk = item.get("marker") or {}
        marker_obj = {
            "part": str(mk.get("part") or (item["parts"][0] if item.get("parts") else "")),
            "rel": [float(x) for x in (mk.get("rel") or [0.0, 0.5, 0.0])[:3]],
            "kind": str(mk.get("kind") or item["category"]),
        }
        parts = [str(p) for p in item.get("parts") or []]
        risk_parts = [str(p) for p in item.get("risk_parts") or []]
        ref = {"id": lid, "scene": sid, "title": str(item["title"]), "category": str(item["category"])}

        out_lesions.append({
            "id": lid,
            "title": str(item["title"]),
            "en": str(item.get("en") or ""),
            "category": str(item["category"]),
            "area": str(item["area"]),
            "scene": sid,
            "sceneTitle": str(sc.get("title") or sid),
            "parts": parts,
            "partLabels": [labels.get(p, p) for p in parts],
            "riskParts": risk_parts,
            "riskLabels": [labels.get(p, p) for p in risk_parts],
            "marker": marker_obj,
            "model3d": _normalize_model3d(item, marker_obj),
            "surgical": _normalize_surgical(item, marker_obj),
            "blender": _normalize_blender(item),
            "staging": _normalize_staging(item, marker_obj, labels),
            "summary": str(item["summary"]),
            "keySigns": [str(x) for x in item.get("key_signs") or []],
            "concepts": [{"id": cid, "title": str(concepts[cid].get("title") or cid)} for cid in cids],
            "media": media,
        })
        by_scene.setdefault(sid, []).append(lid)
        for cid in cids:
            link_concept(cid, ref)
        for m in media:
            if m.get("conceptId"):
                link_concept(m["conceptId"], ref)
            if m.get("qid"):
                link_question(m["qid"], ref)

    bundle = {
        "generated": date.today().isoformat(),
        "categories": CATEGORIES,
        "lesions": out_lesions,
        "twinAnchor": cardiac_overlay(scenes.get("heart", {})),
        "byScene": by_scene,
        "byConcept": by_concept,
        "byQuestion": by_question,
    }
    return bundle, []


def write_bundle(bundle: dict[str, Any], out: Path = OUT) -> None:
    out.parent.mkdir(parents=True, exist_ok=True)
    payload = json.dumps(bundle, ensure_ascii=False, indent=1)
    out.write_text(
        "// 자동 생성 파일 — 수정하지 마세요.\n"
        "// 원본: content/atlas/lesions.yaml + content/concepts · content/imaging  →  `python pipelines/export_atlas_lesions.py`로 재생성\n"
        "window.ATLAS3D_LESIONS = " + payload + ";\n",
        encoding="utf-8",
        newline="\n",
    )


def selftest() -> int:
    atlas = {
        "areas": ["어깨 · 팔 · 손"],
        "scenes": [{"id": "o3d-hand", "title": "손 · 손목", "names": [["손배뼈", "Scaphoid", "scaphoid"], ["노동맥", "Radial artery", "radial-artery"]]}],
    }
    with tempfile.TemporaryDirectory() as td:
        docs = Path(td)
        (docs / "assets" / "imaging").mkdir(parents=True)
        (docs / "assets" / "imaging" / "im1.png").write_bytes(b"png")
        (docs / "assets" / "figures").mkdir(parents=True)
        (docs / "assets" / "figures" / "fig1.png").write_bytes(b"png")
        concepts = {
            "cn.ortho.scaphoid.test": {
                "title": "주상골 테스트",
                "figures": [{"file": "docs/assets/figures/fig1.png", "kind": "radiograph", "shows": "골절선", "look_for": ["허리"], "label": "lbl"}],
            }
        }
        imaging = [{
            "id": "imaging-2026-9991", "modality": "XR_MSK", "subtopic": "손목 통증",
            "options": ["주상골 부목 고정"], "answer": 1, "objective": "",
            "figureImg": {"src": "assets/imaging/im1.png", "caption": "wrist xr"},
            "explanationItems": [{"k": "정답 핵심", "v": "<b>주상골</b> 골절"}], "explanationText": "",
            "attribution": {"dataset": "D", "license": "CC BY", "url": "https://example.org", "text": "D"},
        }]
        good = [{
            "id": "lesion.test.scaphoid", "title": "주상골 골절", "en": "Scaphoid", "category": "fracture",
            "area": "어깨 · 팔 · 손", "scene": "o3d-hand", "parts": ["scaphoid"], "risk_parts": ["radial-artery"],
            "marker": {"part": "scaphoid", "rel": [0, 0.5, 0], "kind": "fracture"},
            "model3d": {"type": "fracture_split", "part": "scaphoid", "rel": [0, 0.5, 0], "displacement": [0.16, 0.04, 0.08]},
            "surgical": {"kind": "pin_fixation", "label": "무두 나사 고정", "part": "scaphoid", "axes": [[0.35, 0.85, 0.2]]},
            "staging": {
                "sites": [{"id": "waist", "label": "허리", "en": "Waist", "part": "scaphoid", "rel": [0, 0.5, 0]}],
                "stages": [{
                    "id": "s1", "label": "Stage I", "tnm": "T1N0M0", "summary": "국한", "radius_scale": 1.0,
                    "invade_parts": ["radial-artery"], "thrombus_parts": [], "node_parts": [], "met_parts": [],
                }],
            },
            "summary": "요약",
            "concepts": ["cn.ortho.scaphoid.test"], "imaging": ["imaging-2026-9991"],
        }]
        bundle, errs = build_bundle(good, atlas, concepts, imaging, docs_root=docs)
        assert not errs, errs
        assert len(bundle["lesions"]) == 1
        assert bundle["lesions"][0]["partLabels"][0] == "Scaphoid (손배뼈)"
        assert bundle["lesions"][0]["staging"]["stages"][0]["invadeLabels"][0] == "Radial artery (노동맥)"
        assert bundle["lesions"][0]["model3d"]["type"] == "fracture_split"
        assert bundle["lesions"][0]["surgical"]["kind"] == "pin_fixation"
        assert bundle["lesions"][0]["media"][1]["findings"] == "주상골 골절"
        assert "cn.ortho.scaphoid.test" in bundle["byConcept"]
        assert "imaging-2026-9991" in bundle["byQuestion"]
        bad = [dict(good[0], parts=["no-such-bone"])]
        _, errs2 = build_bundle(bad, atlas, concepts, imaging, docs_root=docs)
        assert errs2 and "no-such-bone" in errs2[0], errs2
        bad2 = [dict(good[0], model3d={"type": "bad_type"})]
        _, errs3 = build_bundle(bad2, atlas, concepts, imaging, docs_root=docs)
        assert errs3 and "model3d.type" in errs3[0], errs3
        bad3 = [dict(good[0], staging={"sites": [{"id": "s", "label": "S", "part": "missing-part"}], "stages": [{"id": "g", "label": "I"}]})]
        _, errs4 = build_bundle(bad3, atlas, concepts, imaging, docs_root=docs)
        assert errs4 and "missing-part" in errs4[0], errs4
    print("[ OK ] export_atlas_lesions selftest")
    return 0


def main() -> int:
    if "--selftest" in sys.argv:
        return selftest()
    bundle, errs = build_bundle()
    if errs:
        print(f"오류 {len(errs)}건:")
        for e in errs:
            print("  -", e)
        return 1
    if "--check" in sys.argv:
        n_media = sum(len(x["media"]) for x in bundle["lesions"])
        print(f"[ OK ] atlas lesions check: {len(bundle['lesions'])}개 병변 · 검증 영상 {n_media}건")
        return 0
    write_bundle(bundle)
    n_media = sum(len(x["media"]) for x in bundle["lesions"])
    print(f"생성: {OUT.relative_to(ROOT)} ({len(bundle['lesions'])}개 병변, 영상 {n_media}건, 정리본 {len(bundle['byConcept'])}개, 문항 {len(bundle['byQuestion'])}건)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
