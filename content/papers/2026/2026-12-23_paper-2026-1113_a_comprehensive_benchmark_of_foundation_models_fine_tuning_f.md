---
id: paper-2026-1113
type: paper
topic: Pathology
source: "PubMed / IEEE transactions on bio-medical engineering"
journal: "IEEE transactions on bio-medical engineering"
pmid: "43227412"
doi: "10.1109/TBME.2026.3766486"
authors: ["Dausort Manon", "Zanella Maxime", "Khoury Karim El", "Macq Benoit"]
url: "https://pubmed.ncbi.nlm.nih.gov/43227412/"
pubdate: "2026-12-22"
confidence: medium
date: 2026-12-23
tags: [scraped, pubmed]
related: []
---

## Title
A Comprehensive Benchmark of Foundation Models Fine-Tuning for Cytological Image Classification

## Authors
Dausort Manon, Zanella Maxime, Khoury Karim El, Macq Benoit

## Journal / DOI
IEEE transactions on bio-medical engineering · DOI: 10.1109/TBME.2026.3766486 · PMID: 43227412
https://pubmed.ncbi.nlm.nih.gov/43227412/

## Abstract
**OBJECTIVE:** Cytological image classification remains challenging for deep learning because annotated datasets are scarce and expert labeling is costly. Foundation models offer strong transfer capabilities in low-data regimes, but their adaptation to cytological image classification has not been systematically studied. This work benchmarks foundation model adaptation for few-shot cytological image classification.

**METHODS:** We evaluate ten foundation models, including vision transformers and vision-language models pre-trained on natural, biomedical, histopathological, hematological, and cervical cytology data, on ten public cytological datasets across different organs. We compare linear probing, Low-Rank Adaptation (LoRA), prompt-learning, and adapter-based methods, with full fine-tuning and a ResNet-50 as baselines, and study backbone scaling, pre-training strategies, cross-domain transfer, and textual information. All evaluations are performed in a few-shot setting with 1 to 16 samples per class, on ten seeds.

**RESULTS:** LoRA gives the strongest average performance among parameter-efficient methods, though not uniformly, and is not significantly different from full fine-tuning with about 190 times fewer trainable parameters. Larger backbones help mainly with very few samples, with diminishing gains at the largest scales. Histopathology-pretrained models tend to perform better in low-shot settings, whereas general-purpose models become competitive with more labeled data; cytology-oriented pre-training brings no clear advantage. Ensembling models with different pre-training domains improves average performance.

**CONCLUSION:** Parameter-efficient fine-tuning, particularly LoRA, is effective for adapting foundation models to cytological image classification under limited annotations.

**SIGNIFICANCE:** These results guide the choice of foundation model and adaptation strategy when few annotated cytology images are available. Source code is available on GitHub https://github.com/mdausort/Cytology_Benchmark.

## Summary
<!-- TODO: /gen-paper 로 핵심을 자기 언어로 요약 -->

## Clinical Impact
<!-- TODO: 이 연구가 왜 practice-changing인가 -->

## Guideline 변화
<!-- TODO: 이전 가이드라인과 무엇이 달라졌나 -->

## My Ideas
<!-- TODO: 후속 아이디어/연구 메모 -->
