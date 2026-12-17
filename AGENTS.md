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

## Codex continuous roadmap (v98–v101)
> Previous cycle v94–v97 (`prompts/upgrade_05..08_*.md`) is completed and merged on `main`.

### 4-Week Upgrade Map
| Week | Version | Branch | Spec |
|---|---|---|---|
| Week 1 | v98 | `codex/v98-briefing-whatsnew` | `prompts/upgrade_09_v98_briefing_whatsnew.md` |
| Week 2 | v99 | `codex/v99-change-tracking-inbox` | `prompts/upgrade_10_v99_change_tracking_inbox.md` |
| Week 3 | v100 | `codex/v100-gap-map-clerkship` | `prompts/upgrade_11_v100_gap_map_clerkship.md` |
| Week 4 | v101 | `codex/v101-research-conflicts` | `prompts/upgrade_12_v101_research_conflicts.md` |

### Non-negotiable CI Guardrails (from `prompts/upgrade_04_gpt_nextgen.md` & `tests.yml`)
- **No hardcoded color values**: Never put `#hex`, `rgb()`, `rgba()`, `hsl()`, or `hsla()` outside the top `:root` and `html[data-theme="dark"]` token blocks in `docs/style.css` (`test_constellation.py`, `test_structbio.py`, `test_sync_key.py` enforce this).
- **Zero external CDN or npm JS libraries**: All UI, graph, 3D, and Bayesian logic must use pure JS + Canvas 2D and Python stdlib so the offline PWA keeps working.
- **Service Worker & HTML version sync**: Bump `VERSION` in `docs/sw.js` by `+1` per release (`medkos-v98` .. `medkos-v101`), sync `?v=` across all HTML files, and register any new JS/CSS assets in `docs/sw.js` `SHELL` using `./` relative paths (never `/...`).
- **Strict fact vs hypothesis separation**: Never inject unverified bridges, conflicts, or guesses into `fact` edges; never fabricate medical facts, textbook pages, PMIDs, or DOIs; any generated quiz/content draft must carry `needs_human_review: true`.
- **Private vs public boundary**: Copyrighted PDFs, lecture notes, and captured items from external intake stay strictly under `.private/` (never committed to public repo); only permitted metadata promotes to `content/`.
- **Fixed-fixture code tests**: Keep `pipelines/test_*.py` deterministic using fixed fixtures and pure Node/Python unit tests (never scan live `content/` inside PR code tests).
- **Windows encoding**: Always run Python commands with `PYTHONIOENCODING=utf-8` and `PYTHONUTF8=1`.

### Runner Commands
```bash
python pipelines/codex_roadmap.py --status
python pipelines/codex_roadmap.py --dry-run --all
python pipelines/codex_roadmap.py --week 1
python pipelines/codex_roadmap.py --all
python pipelines/codex_roadmap.py --resume
python pipelines/codex_roadmap.py --print-prompt v98-t1
```

