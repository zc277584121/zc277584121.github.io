---
layout: post
title: "Which Embedding Model Should You Actually Use in 2026? I Benchmarked 10 Models to Find Out"
categories: RAG
---

When I'm choosing an embedding model for a RAG system, an MTEB score only gets me so far. If someone asks a question in Chinese, will the model find the answer in an English document? If I keep only the first 256 dimensions of each vector to save space, how much accuracy will I lose? Those questions tell me more about whether it's worth switching from a model like OpenAI's text-embedding-3-small.

On March 10, 2026, Google released **Gemini Embedding 2 Preview**. It can embed text, images, video, audio, and PDFs in more than 100 languages. It produces 3072-dimensional vectors and supports Matryoshka Representation Learning (MRL), which lets you shorten the vectors.

![Gemini Embedding 2 multimodal architecture: five modality inputs mapped to a unified embedding space](https://zc277584121.github.io/images/embedding-models-2026/gemini-multimodal-diagram.png)

These are the benchmark results Google published with the release.

![Gemini Embedding 2 official benchmark comparison table](https://zc277584121.github.io/images/embedding-models-2026/gemini-benchmark-table.png)

I wanted to see how Gemini and the other 2025 and 2026 releases would handle some of the harder cases I run into when building search systems.

## The models I tested

I picked **10 models**, a mix of hosted APIs and open-source models I could run locally. I included OpenAI text-embedding-3-large and CLIP ViT-L-14 as familiar baselines.

| Model | From | Params | Dims | Modalities | Notes |
|-------|------|--------|------|------------|-------|
| **Gemini Embedding 2** | Google | Unknown | 3072 | Text/Image/Video/Audio/PDF | All-modality universal |
| **Jina Embeddings v4** | Jina AI | 3.8B | 2048 | Text/Image/PDF | MRL + LoRA multi-task |
| **Voyage Multimodal 3.5** | Voyage AI (MongoDB) | Unknown | 1024 | Text/Image/Video | Balanced across the board |
| **Qwen3-VL-Embedding-2B** | Alibaba Qwen | 2B | 2048 | Text/Image/Video | Open-source, lightweight multimodal |
| **Jina CLIP v2** | Jina AI | ~1B | 1024 | Text/Image | Modern CLIP architecture |
| **Cohere Embed v4** | Cohere | Unknown | Fixed | Text | Enterprise retrieval |
| **OpenAI 3-large** | OpenAI | Unknown | 3072 | Text | Most widely used |
| **BGE-M3** | BAAI | 568M | 1024 | Text | Open-source multilingual |
| **mxbai-embed-large** | Mixedbread AI | 335M | 1024 | Text | Lightweight, English-focused |
| **nomic-embed-text** | Nomic AI | 137M | 768 | Text | Ultra-lightweight |
| *CLIP ViT-L-14* | *OpenAI (2021)* | *428M* | *768* | *Text/Image* | *Classic baseline* |

What interested me about **Gemini Embedding 2** was that it was Google's first embedding model to handle all five types of input in one model.

![Gemini Embedding 2 — Google AI docs page](https://zc277584121.github.io/images/embedding-models-2026/gemini-embedding-2.png)

**Jina Embeddings v4** uses Qwen2.5-VL-3B (3.8B parameters) as its backbone. It accepts text, images, and PDFs and switches between three LoRA adapters depending on the task (`retrieval.query`, `retrieval.passage`, or `text-matching`).

![Jina Embeddings v4 — Jina AI product page](https://zc277584121.github.io/images/embedding-models-2026/jina-embeddings-v4.png)

**Jina CLIP v2** adapts the CLIP architecture to match images with text in multiple languages.

**Voyage Multimodal 3.5** handles text, images, and video. MongoDB acquired Voyage AI for $220M in February 2025.

![Voyage AI homepage](https://zc277584121.github.io/images/embedding-models-2026/voyage-mulimodal-3.5.png)

Alibaba's Qwen team released two sizes of **Qwen3-VL-Embedding**, 2B and 8B. I chose the 2B model because I could run it on a single consumer GPU with 11GB of memory.

![Qwen3-VL-Embedding-2B — Hugging Face model card](https://zc277584121.github.io/images/embedding-models-2026/qwen3-vl-embedding-2b.png)

I included **Cohere Embed v4** and **OpenAI 3-large** in the text tests. Both are common choices for RAG and appear regularly on the MTEB leaderboards.

![Cohere Embed v4](https://zc277584121.github.io/images/embedding-models-2026/cohere-embed-v4.png)

I use **BGE-M3** as a reference point for open-source Chinese embeddings. BAAI's 568M-parameter model supports more than 100 languages.

![BGE-M3 — Hugging Face model card](https://zc277584121.github.io/images/embedding-models-2026/bge-m3.png)

I also wanted to know how far I could get with smaller open-source models. **mxbai-embed-large** (335M) has done well on English MRL tasks, and **nomic-embed-text** (137M) is the smallest model in this comparison.

![mxbai-embed-large — Hugging Face model card](https://zc277584121.github.io/images/embedding-models-2026/mxbai-embed-large.png)

![nomic-embed-text — Hugging Face model card](https://zc277584121.github.io/images/embedding-models-2026/nomic-embed-text.png)

## What I wanted to measure

I started with the Massive Text Embedding Benchmark (**MTEB**). The text scores I looked at didn't tell me how well a Chinese query would match an English passage, how much I could shorten the vectors, or how reliably a model would find a fact in a document over 10K tokens long.

The Massive Multimodal Embedding Benchmark (**MMEB**) covers more types of input. For my purposes the distractors were too easy. I wanted to see what happened when two captions differed only in the material of a suitcase or the name on a sticker.

I settled on four tests covering text and image retrieval, Chinese and English retrieval, finding a single fact in a long document, and reducing vector dimensions with MRL.

## Evaluation Tasks and Results

### Round 1: Cross-Modal Retrieval (Text ↔ Image)

A shopper might describe an item in words or upload a photo. For a product catalog or a multimedia knowledge base, I want to know how well search works in both directions.

I took 200 images from COCO val2017 and used GPT-4o-mini to write a caption for each one. Then I added **3 hard negatives** per image. These are plausible captions with one or two details changed, giving me 600 distractors for the 200 image-text pairs.

Take this photo of a luggage rack.

![COCO sample: travel suitcases with stickers](https://zc277584121.github.io/images/embedding-models-2026/coco_sample_1.jpg)

> **Correct description**:
> *"The image features vintage brown leather suitcases with various travel stickers including 'California', 'Cuba', and 'New York', placed on a metal luggage rack against a clear blue sky."*
>
> **Hard negatives (single keyword swaps)**:
> - *leather suitcases* → *canvas backpacks*
> - *California* → *Florida*
> - *metal luggage rack* → *wooden shelf*
>
> The wrong captions still describe most of the photo accurately. Sometimes a single sticker gives away the answer.

I measured how often the correct match ranked first (R@1) in each direction and averaged the two scores to get `hard_avg_R@1`.

#### Results

I picked Qwen3-VL-2B because it fit on my GPU. I was surprised to see it finish first.

![Cross-modal retrieval ranking](https://zc277584121.github.io/images/embedding-models-2026/chart2_crossmodal.png)

It scored 0.945 on `hard_avg_R@1`, ahead of Gemini (0.928) and Voyage (0.900).

One possible explanation is the **modality gap**. I averaged all the text vectors, did the same for the image vectors, and measured the L2 distance between those two means. A smaller distance puts the centers of the two groups closer together in the embedding space.

![Modality gap concept diagram](https://zc277584121.github.io/images/embedding-models-2026/concept_modality_gap.png)

| Model | hard_avg_R@1 | Modality Gap | Params |
|-------|-------------|-------------|--------|
| Qwen3-VL-2B | **0.945** | **0.25** | 2B (open-source) |
| Gemini Embed 2 | 0.928 | 0.73 | Unknown (closed) |
| Voyage MM-3.5 | 0.900 | 0.59 | Unknown (closed) |
| Jina CLIP v2 | 0.873 | 0.87 | ~1B |
| CLIP ViT-L-14 | 0.768 | 0.83 | 428M |

Qwen3-VL-2B's gap was 0.25, compared with 0.73 for Gemini. That's encouraging if you want to keep images and text together in a single Milvus index without an extra alignment step. For this particular workload, I'd try the small open-source model alongside the hosted APIs.

### Round 2: Cross-Lingual Retrieval (Chinese ↔ English)

I wanted to reproduce a common problem in a bilingual knowledge base. The user asks in Chinese and the answer is in English, or the other way around.

I wrote 166 Chinese-English sentence pairs at three levels of difficulty and added 152 hard negatives in each language.

> **Difficulty levels**:
>
> | Level | Chinese | English | Hard Negative |
> |-------|---------|---------|---------------|
> | Easy | 我爱你。 | I love you. | — |
> | Medium | 这道菜太咸了。 | This dish is too salty. | *"This dish is too **sweet**."* / *"This **soup** is too salty."* |
> | Hard | **画蛇添足** | To gild the lily | *"To add fuel to the fire"* / *"To let the cat out of the bag"* |
>
> "画蛇添足" literally means "drawing legs on a snake." Matching it to "to gild the lily" requires the model to recognize what both idioms mean.

#### Results

![Crosslingual retrieval ranking](https://zc277584121.github.io/images/embedding-models-2026/chart4_crosslingual.png)

Gemini scored 0.997 overall. It was the only model to get every first choice right on the Hard subset (R@1 = 1.000), which included idioms like the one above.

| Model | hard_avg_R@1 | Easy | Medium | Hard (idioms) |
|-------|-------------|------|--------|---------------|
| Gemini Embed 2 | **0.997** | 1.000 | 1.000 | **1.000** |
| Qwen3-VL-2B | 0.988 | 1.000 | 1.000 | 0.969 |
| Jina v4 | 0.985 | 1.000 | 1.000 | 0.969 |
| Voyage MM-3.5 | 0.982 | 1.000 | 1.000 | 0.938 |
| OpenAI 3-large | 0.967 | 1.000 | 1.000 | 0.906 |
| Cohere v4 | 0.955 | 1.000 | 0.980 | 0.875 |
| BGE-M3 (568M) | 0.940 | 1.000 | 0.960 | 0.844 |
| nomic (137M) | 0.154 | 0.300 | 0.120 | 0.031 |
| mxbai (335M) | 0.120 | 0.220 | 0.080 | 0.031 |

The biggest gap was between eighth and ninth place. The top 8 models all scored above 0.93 on R@1. Both nomic and mxbai scored below 0.16, so I'd stick to English for those two.

### Round 3: Needle-in-a-Haystack

A contract or research paper can run to tens of thousands of characters. Sometimes a single sentence determines whether it's the document you want. Can an embedding of the whole document capture that difference?

I took Wikipedia articles ranging from 4K to 32K characters and inserted a made-up fact at the start, 25%, 50%, 75%, or the end. For each query, I checked whether the embedding of the article with the fact ranked ahead of the original.

> **Example**:
>
> *Needle*: *"The Meridian Corporation reported quarterly revenue of $847.3 million in Q3 2025."*
>
> *Query*: *"What was Meridian Corporation's quarterly revenue?"*
>
> *Haystack*: A 32,000-character Wikipedia article about photosynthesis, with the revenue fact hidden somewhere inside.

#### Results

The smaller models started to struggle earlier than I expected.

![Needle-in-a-Haystack heatmap](https://zc277584121.github.io/images/embedding-models-2026/chart_needle_heatmap.png)

| Model | 1K | 4K | 8K | 16K | 32K | Overall | Degradation |
|-------|-----|-----|-----|------|------|---------|------------|
| Gemini Embed 2 | 1.000 | 1.000 | 1.000 | 1.000 | 1.000 | **1.000** | 0% |
| OpenAI 3-large | 1.000 | 1.000 | 1.000 | — | — | **1.000** | 0% |
| Jina v4 | 1.000 | 1.000 | 1.000 | — | — | **1.000** | 0% |
| Cohere v4 | 1.000 | 1.000 | 1.000 | — | — | **1.000** | 0% |
| Qwen3-VL-2B | 1.000 | 1.000 | — | — | — | **1.000** | 0% |
| Voyage MM-3.5 | 1.000 | 1.000 | — | — | — | **1.000** | 0% |
| Jina CLIP v2 | 1.000 | 1.000 | 1.000 | — | — | **1.000** | 0% |
| BGE-M3 (568M) | 1.000 | 1.000 | **0.920** | — | — | 0.973 | 8% |
| mxbai (335M) | 0.980 | **0.600** | **0.400** | — | — | 0.660 | 58% |
| nomic (137M) | 1.000 | **0.460** | **0.440** | — | — | 0.633 | 56% |

> "—" means the length exceeds the model's context window or wasn't tested.

Gemini, OpenAI, Jina v4, and Cohere all came close to a perfect score within their context windows. Only Gemini got every example right across the full range from 4K to 32K characters. BGE-M3 (568M) slipped to 0.92 at 8K.

The two smallest models, mxbai and nomic, were down to 0.46 to 0.60 accuracy at 4K characters (roughly 1000 tokens) and 0.40 to 0.44 at 8K. If your documents average over 2000 words, I'd test the effect of document length before choosing either one.

### Round 4: MRL Dimension Compression

> **What is MRL?**
>
> MRL (Matryoshka Representation Learning) is a training technique that makes the first N dimensions of an embedding vector form a meaningful low-dimensional representation on their own. For example, a 3072-dim vector truncated to its first 256 dimensions can still retain decent semantic quality. Half the dimensions = half the storage cost.
>
> ![MRL concept diagram](https://zc277584121.github.io/images/embedding-models-2026/concept_mrl.png)

I used 150 sentence pairs from the Semantic Textual Similarity Benchmark (STS-B). Human raters scored each pair from 0 to 5. I generated full-length embeddings, then truncated them to 256, 512, and 1024 dimensions. At each length, I measured how closely the similarity rankings agreed with the human scores using Spearman's rank correlation (ρ).

#### Results

The chart compares each model's full vector with the first 256 dimensions, the smallest size I tested.

![MRL: Full Dimension vs 256 Dimension Quality](https://zc277584121.github.io/images/embedding-models-2026/chart_mrl_dumbbell.png)

| Model | ρ (Full dim) | ρ (256 dim) | Degradation |
|-------|-------------|-------------|-------------|
| Voyage MM-3.5 | 0.880 | 0.874 | 0.7% |
| Jina v4 | 0.833 | 0.828 | 0.6% |
| mxbai (335M) | 0.815 | 0.795 | 2.5% |
| nomic (137M) | 0.781 | 0.774 | 0.8% |
| OpenAI 3-large | 0.767 | 0.762 | 0.6% |
| Gemini Embed 2 | 0.683 | 0.689 | -0.8% |

Gemini ranked last in this round. mxbai-embed-large (just 335M params) placed third in MRL, beating OpenAI 3-large. Jina v4 and Voyage led because they were specifically trained with MRL objectives. Dimension compression ability has little to do with model size — what matters is whether it was explicitly trained for it.

> **Note**: MRL rankings reflect dimension-compression resilience, which is different from full-dimension semantic quality. Gemini's full-dimension retrieval is strong (proven in cross-lingual and cross-modal rounds), but it scored low on this slimming test. If you don't need dimension compression, this round's results matter less.

## Full Scorecard

| Model | Params | Cross-Modal | Cross-Lingual | Needle | MRL ρ |
|-------|--------|-------------|---------------|--------|-------|
| **Gemini Embed 2** | Unknown | 0.928 | **0.997** | **1.000** | 0.668 |
| **Voyage MM-3.5** | Unknown | 0.900 | 0.982 | 1.000 | **0.880** |
| **Jina v4** | 3.8B | — | 0.985 | 1.000 | 0.833 |
| **Qwen3-VL-2B** | 2B | **0.945** | 0.988 | 1.000 | 0.774 |
| **mxbai-embed-large** | 335M | — | 0.120 | 0.660 | 0.815 |
| **OpenAI 3-large** | Unknown | — | 0.967 | 1.000 | 0.760 |
| **BGE-M3** | 568M | — | 0.940 | 0.973 | 0.744 |
| **nomic-embed-text** | 137M | — | 0.154 | 0.633 | 0.780 |
| **Cohere v4** | Unknown | — | 0.955 | 1.000 | — |
| **Jina CLIP v2** | ~1B | 0.873 | 0.934 | 1.000 | — |
| *CLIP ViT-L-14* | *428M* | *0.768* | *0.030* | — | — |

> "—" means the model doesn't support that capability or wasn't tested. CLIP included as a 2021 baseline.

One thing is clear: **no single model wins every round**. Gemini leads in cross-lingual and long documents but ranks last in MRL. Qwen3-VL-2B takes first in cross-modal but is mid-pack on MRL. Voyage is consistently strong but never first. Every model's scorecard has a different shape.

## Conclusions and Selection Guide

### Round-by-Round Summary

In **cross-modal retrieval**, Qwen3-VL-2B (0.945) finished ahead of Gemini (0.928) and Voyage (0.900). It also had a much smaller modality gap than Gemini.

On the **cross-lingual test**, Gemini (0.997) got every idiom in the hard set right. All 8 of the leading models scored above 0.93, well ahead of the two small English models.

In the **needle-in-a-haystack test**, the larger models did well through 8K characters. The two smallest struggled by 4K. Only Gemini had a perfect score all the way to 32K.

**MRL compression**: Voyage (0.880) and Jina v4 (0.833) led, with less than 1% degradation when truncated to 256 dims. Gemini (0.668) ranked last.

### Gemini Embedding 2 Verdict

I'd start with Gemini for a bilingual collection of long documents. It ranked first on cross-lingual retrieval (0.997) and the needle test (1.000), and second on cross-modal retrieval (0.928). It also accepts five types of input. The other models in this comparison handle at most three.

**Weaknesses**: MRL compression ranked last (ρ=0.668), cross-modal accuracy beaten by open-source Qwen3-VL-2B.

If I needed to compress the vectors or match photos to very similar captions, I'd test the specialists before settling on Gemini.

### Choosing a model

I put the questions I'd ask about a new workload into this decision tree.

![Embedding model selection decision tree](https://zc277584121.github.io/images/embedding-models-2026/selection-decision-tree.png)

### Limitations

I didn't get to NVIDIA's NV-Embed-v2 or Jina v5-text. I also left out video, audio, PDFs, tables, and specialized tasks like code retrieval. The samples are small enough that I'd want to repeat the tests on more data before reading much into a narrow lead.

## The test I'd keep running

Five years ago I'd have expected to train a dedicated CLIP model for text and image retrieval. Now I can call one API for text, images, video, audio, and PDFs. I can also get good Chinese-English retrieval from an API without having to work out the alignment myself.

What surprised me most was how often I'd be happy to run a model locally. The 2B Qwen model beat every hosted API on the image test, and BGE-M3 kept up with most commercial services on Chinese-English search. Those results make me curious about the training data and objectives behind each model, especially when the smaller one wins.

A year from now I'd expect to have a different shortlist. I'd keep the suitcase example. If my users care whether the photo shows a leather suitcase or a canvas backpack, I want to know how often a new model gets that detail right.

I use [MTEB](https://huggingface.co/spaces/mteb/leaderboard), [MMTEB](https://huggingface.co/spaces/mteb/mmteb), and [MMEB](https://mmeb.github.io/) to find candidates, then run the same set of queries against my own data. The evaluation code is on [GitHub](https://github.com/zc277584121/mm-embedding-bench) if you'd like to try it with yours.
