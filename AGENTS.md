# AGENTS.md — Codex operating rules (MedKOS)

## Mission
This repository is MedKOS: a personal medical knowledge platform (KMLE/USMLE questions,
paper cards, disease/drug cards, and the AI-lab **study** track) plus the
deterministic pipelines and the static site that publish it.

ECG arrhythmia **research** moved to `ehdbddl06001-ui/ecg-lab` on 2026-08-17.
Experiment specs, experiment code, research handoffs and quest notebooks live there.

## Repository boundary — read this first

| Task | Repository |
|---|---|
| Study card, exam question, paper card | **here** |
| Pipeline, indexer, exporter, site, skill, routine | **here** |
| AI-lab weekly card, run log, quest roadmap, mentor note | **here** (`content/ailab/`) |
| Experiment spec, experiment code, measured result, research conclusion | **ecg-lab** |

One task lives in one repository. Never open a PR that touches both. If an AI-lab quest card
here needs a real experiment, queue it here and link the ecg-lab spec **by URL** — relative
paths do not resolve across repositories.

## Source of truth
- Follow `CLAUDE.md` and `schemas/frontmatter.md`. `CLAUDE.md` wins on conflict.
- Medical knowledge: `content/**/*.md`. `db/` and Google Drive are derived.
- Executed code: the committed notebook plus its ingested run log (`kind: log`).
- Never infer results from an unexecuted or stale notebook. `pipelines/ingest_run.py`
  writes measured numbers; an LLM does not type them in.

## Non-negotiables
- Every `.md` carries frontmatter per `schemas/frontmatter.md`.
- Deterministic work — parsing, DB writes, ID issuing, counting, file moves — goes through
  `pipelines/*.py`. An agent does not do it by hand.
- Exam questions keep answers separated from the stem (`answer_separated: true`).
- Never write to the database directly. Never store content outside `content/`.
- Never reuse or roll back an id.
- Anything under `.private/` (old anatomy source PDFs, page images, masks) is never committed.
- Conflicting sources: keep source/edition/date and lower `confidence` instead of picking one.

## Required workflow
1. Read `CLAUDE.md`, and the spec if the task names one.
2. Start from updated `main`.
3. Codex branch: `codex/<task>`; Claude Code branch: `claude/<task>`; shared: `agent/<task>`.
   Two agents never edit the same branch or the same file concurrently.
4. Publish with one command: `python pipelines/publish.py -m "<message>"`.
   It validates frontmatter, rebuilds the index and the `docs/` bundle, merges `main`, and
   pushes. Doing the steps by hand drops one of them — that has actually happened.
5. `publish.py` splits lanes by path. Content (`content/**`, `docs/**`, `notebooks/**`,
   `state/ailab_progress.json`) pushes to `main` directly. Code (`pipelines/**`,
   `.claude/**`, `CLAUDE.md`, `schemas/**`, everything else) is refused on `main` — use
   `--branch claude/<task>` or `codex/<task>`, open a PR, and **merge it in the same
   session**. An unmerged PR means the next day's routine rebuilds the same files from
   scratch (measured 2026-08-17).
6. Exam questions are never published on a branch — that path is blocked on purpose, because
   PR-routed questions caused duplicate id issuance.

## Tests
```bash
python pipelines/indexer.py --check     # frontmatter validation
python pipelines/test_state.py
python pipelines/test_datasets.py
python pipelines/test_deepen.py
python pipelines/test_landmark.py
python pipelines/merge_state.py --selftest
python pipelines/publish.py --selftest
```

## File movement
- Do not move Drive assets merely to tidy paths; old notebooks depend on them.
  Drive root `MyDrive/MedKOS/ecg-model/` keeps its name after the repository split.
- Do not commit secrets, tokens, rclone configuration, raw datasets, or checkpoints.
- `db/*.sqlite` is derived and gitignored — rebuild with `indexer.py`, never commit.

## Codex continuous roadmap (v102–v105 — Digital Twin, Internal-Medicine-First)
> Previous cycles v94–v97 (PR #323) are merged on `main`, and v98–v101 are implemented in PR #325 (`codex/v101-research-conflicts`).
> Digital Twin long-term architecture & privacy boundaries are governed by `schemas/digital_twin_rules.md` and `schemas/twin_state.schema.json`.

### 4-Week Upgrade Map
| Week | Version | Branch | Spec |
|---|---|---|---|
| Week 1 | v102 | `codex/v102-variant-lab` | `prompts/upgrade_13_v102_variant_lab.md` |
| Week 2 | v103 | `codex/v103-pkpd-minitwin` | `prompts/upgrade_14_v103_pkpd_minitwin.md` |
| Week 3 | v104 | `codex/v104-multimodal-cardio` | `prompts/upgrade_15_v104_multimodal_cardio.md` |
| Week 4 | v105 | `codex/v105-imaging-twin-bridge` | `prompts/upgrade_16_v105_imaging_twin_bridge.md` |

### Non-negotiable CI & Digital Twin Guardrails
- **No hardcoded color values**: Never put `#hex`, `rgb()`, `rgba()`, `hsl()`, or `hsla()` outside the top `:root` and `html[data-theme="dark"]` token blocks in `docs/style.css` (`test_constellation.py`, `test_structbio.py`, `test_sync_key.py` enforce this).
- **Zero external CDN or npm JS libraries**: All UI, graph, 3D, PK/PD, and Bayesian logic must use pure JS + Canvas 2D and Python stdlib so the offline PWA keeps working.
- **Service Worker & HTML version sync**: Bump `VERSION` in `docs/sw.js` by `+1` per release (`medkos-v102` .. `medkos-v105`), sync `?v=` across all HTML files, and register any new JS/CSS assets in `docs/sw.js` `SHELL` using `./` relative paths (never `/...`).
- **Digital Twin privacy & VVUQ (`schemas/digital_twin_rules.md`)**: Never commit personal PHI, WGS VCFs, or raw CT/MRI DICOMs (`privacy_tier` is restricted to `public_benchmark` or `synthetic_educational` via `pipelines/test_twin_schema.py`); always propagate uncertainty bounds (`ci_low`/`ci_high`, `pi_95_low`/`pi_95_high`) and never claim `l4_verified_twin` without observed updates.
- **Strict fact vs hypothesis separation**: Never inject unverified bridges, conflicts, or guesses into `fact` edges; never fabricate medical facts, residue positions, textbook pages, PMIDs, or DOIs; any generated quiz/content draft must carry `needs_human_review: true`.
- **Fixed-fixture code tests**: Keep `pipelines/test_*.py` deterministic using fixed fixtures and pure Node/Python unit tests (never scan live `content/` inside PR code tests).
- **Windows encoding**: Always run Python commands with `PYTHONIOENCODING=utf-8` and `PYTHONUTF8=1`.

### Runner Commands
```bash
python pipelines/codex_roadmap.py --status
python pipelines/codex_roadmap.py --dry-run --all
python pipelines/codex_roadmap.py --week 1
python pipelines/codex_roadmap.py --all
python pipelines/codex_roadmap.py --resume
python pipelines/codex_roadmap.py --print-prompt v102-t1
```

