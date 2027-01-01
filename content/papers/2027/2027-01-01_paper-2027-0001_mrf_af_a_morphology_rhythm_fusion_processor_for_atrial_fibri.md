---
id: paper-2027-0001
type: paper
topic: Cardiology
source: "PubMed / IEEE transactions on biomedical circuits and systems"
journal: "IEEE transactions on biomedical circuits and systems"
pmid: "43262626"
doi: "10.1109/TBCAS.2026.3769265"
authors: ["Li Qikang", "Su Yitian", "Wang Lixun", "Wen Liang", "Xu Mengfan", "Wang Pengjun", "Zhang Huihong", "Zhang Yuejun"]
url: "https://pubmed.ncbi.nlm.nih.gov/43262626/"
pubdate: "2026-12-31"
confidence: medium
date: 2027-01-01
tags: [scraped, pubmed]
related: []
---

## Title
MRF-AF: A Morphology-Rhythm Fusion Processor for Atrial Fibrillation Detection with Load-Aware Dual-Branch Execution and Branch-Differentiated Pruning

## Authors
Li Qikang, Su Yitian, Wang Lixun, Wen Liang, Xu Mengfan, Wang Pengjun, Zhang Huihong, Zhang Yuejun

## Journal / DOI
IEEE transactions on biomedical circuits and systems · DOI: 10.1109/TBCAS.2026.3769265 · PMID: 43262626
https://pubmed.ncbi.nlm.nih.gov/43262626/

## Abstract
Atrial fibrillation (AF) is the most common sustained cardiac arrhythmia and is closely associated with increased risks of stroke, heart failure, and sudden cardiac death. Accurate and energy-efficient edge-side AF detection processors are therefore essential for long-term health monitoring. However, most existing methods focus on a single feature domain, limiting their detection performance under complex rhythm conditions. To address these challenges, this work presents a low-power arrhythmia processor. First, a morphology-rhythm fusion (MRF) network combines ECG morphological representations with three rhythm features through a dual-branch structure, improving inter-patient AF detection accuracy while maintaining low computational complexity. Second, a branch-differentiated channel pruning (BDCP) algorithm selectively removes redundant channels according to branch-specific channel importance, reducing computational complexity while preserving hardware-friendly mapping. Finally, load-aware dual-branch execution (LDBE) dynamically allocates and reuses PE resources according to the workloads of the two branches, thereby improving PE-array utilization. Measurement results demonstrate that the proposed MRF-AF processor, fabricated in a 55-nm CMOS process, achieves a 98.1% cross-patient accuracy on the MIT-BIH AFDB dataset. The synergistic combination of BDCP and LDBE yields a 2.55× energy reduction per inference compared with the unpruned baseline. At a 50% sparsity level, the test chip consumes only 0.3118 μJ per inference, achieving a dense-equivalent energy efficiency of 922GOPS/W. Compared with state-of-the-art arrhythmia detection processors, the proposed architecture reduces energy consumption per classification by 2.22× to 8.26×, demonstrating exceptional algorithm-hardware co-design efficiency.

## Summary
<!-- TODO: /gen-paper 로 핵심을 자기 언어로 요약 -->

## Clinical Impact
<!-- TODO: 이 연구가 왜 practice-changing인가 -->

## Guideline 변화
<!-- TODO: 이전 가이드라인과 무엇이 달라졌나 -->

## My Ideas
<!-- TODO: 후속 아이디어/연구 메모 -->
