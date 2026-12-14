---
id: paper-2026-1053
type: paper
topic: Pathology
source: "PubMed / Physica medica : PM : an international journal devoted to the applications of physics to medicine and biology : official journal of the Italian Association of Biomedical Physics (AIFB)"
journal: "Physica medica : PM : an international journal devoted to the applications of physics to medicine and biology : official journal of the Italian Association of Biomedical Physics (AIFB)"
pmid: "43181194"
doi: "10.1016/j.ejmp.2026.107355"
authors: ["Palazzo Gabriele", "Ricciardi Giuseppe", "Ubeira-Gabellini Maria Giulia", "Scarfò Federico", "Doglioni Claudio", "Fiorino Claudio"]
url: "https://pubmed.ncbi.nlm.nih.gov/43181194/"
pubdate: "2026-12-12"
confidence: medium
date: 2026-12-14
tags: [scraped, pubmed]
related: []
---

## Title
Vetr-AI: A unified framework for model-agnostic whole-slide image analysis

## Authors
Palazzo Gabriele, Ricciardi Giuseppe, Ubeira-Gabellini Maria Giulia, Scarfò Federico, Doglioni Claudio, Fiorino Claudio

## Journal / DOI
Physica medica : PM : an international journal devoted to the applications of physics to medicine and biology : official journal of the Italian Association of Biomedical Physics (AIFB) · DOI: 10.1016/j.ejmp.2026.107355 · PMID: 43181194
https://pubmed.ncbi.nlm.nih.gov/43181194/

## Abstract
**INTRODUCTION:** Most deep-learning tools for digital pathology are closed-source or tied to a single model architecture, limiting methodological experimentation and quality-assurance (QA) potential. We present Vetr-AI, an open-source, model-agnostic framework for end-to-end whole-slide image (WSI) analysis.

**METHODS:** Vetr-AI decouples slide-level processing (tiling, spatial aggregation, evaluation) from model-specific logic, allowing interchangeable detection and segmentation models using a common interface. We evaluated it using the public PANDA dataset (∼10000 prostate biopsy WSIs) and an internal cohort on three scenarios: tissue segmentation, a demonstration of multi-class tumour segmentation, and interoperability with existing WSI libraries. For tissue segmentation, a fine-tuned YOLO11s-seg model was compared with SAM, MedSAM and SAM2, run with and without box prompts; performance was quantified with the Dice Similarity Coefficient (DSC) and paired Wilcoxon signed-rank tests.

**RESULTS:** For tissue segmentation, YOLO achieved the highest median DSC (0.92) on a 92-slide in-domain subset, with prompted SAM2 close behind (0.91) and MedSAM worst (0.81; all p<0.001). On out-of-domain internal slides the two-step advantage emerged: fine-tuning YOLO on 20 slides raised median DSC from 0.72 to 0.83 and SAM2 refinement reached 0.89. For tumour segmentation, the same interface showed multi-class support (benign, tumour) rather than segmentation accuracy. For library interoperability, the full pipeline ran on a single 16GB mid-range GPU, with segmentations passed directly to LazySlide, which could not execute deep-learning segmentation using the same GPU. Model weights can be loaded from Hugging Face or locally.

**CONCLUSIONS:** Vetr-AI provides a transparent, lightweight foundation for WSI analysis and QA, interoperable with QuPath via GeoJSON.

## Summary
<!-- TODO: /gen-paper 로 핵심을 자기 언어로 요약 -->

## Clinical Impact
<!-- TODO: 이 연구가 왜 practice-changing인가 -->

## Guideline 변화
<!-- TODO: 이전 가이드라인과 무엇이 달라졌나 -->

## My Ideas
<!-- TODO: 후속 아이디어/연구 메모 -->
