---
layout: post
title: "What is a Semantic Highlight Model?"
categories: RAG
---

## How keyword highlighting works

Search for "raincoat" on a shopping site and you'll usually see the word "raincoat" highlighted in the product titles. It's an easy way to see why each item matched.

![E-commerce search highlight example](https://zc277584121.github.io/images/highlight-preview/e-commerce-search.png)

A search engine such as Elasticsearch finds the matching terms in each result and wraps them in tags, often `<em>`. The site can then style those words in a different color.

This works well when I know the word I'm looking for. It works less well when I'm looking for an answer.

## When the answer uses different words

### Product search

Suppose I ask, "How fast is this iPhone?" A listing might mention an A15 Bionic chip, a benchmark score above one million, and smooth performance in everyday use. The description tells me quite a bit about speed without ever using the word "fast."

A literal match might highlight the product name and skip the part I wanted to read.

### Retrieval for question answering

Say I ask a retrieval-augmented generation (RAG) system, "How can I speed up my Python code?" A vector search finds the right technical guide. A keyword highlighter picks out "Python" and "code" throughout the page.

The two sentences I'd like to see are "Use vectorized NumPy operations in place of loops" and "Avoid creating the same object on every iteration." Neither repeats the terms the highlighter picked out. I still have to read the guide to find them.

### Searches run by an agent

An agent may break my request into several questions before it starts searching. That puts another step between my words and the evidence I need.

If I ask for an analysis of recent market trends, the agent might start with a much longer query.

> "Retrieve Q4 2024 consumer electronics industry sales data, year-over-year growth rates, major competitor market share changes, and supply chain cost fluctuations."

A keyword highlighter might flag every mention of "2024" or "sales data." Two of the most useful findings could easily go unmarked.

- "The iPhone 15 series drove the market recovery."
- "Chip shortages pushed costs up by 15%."

For a person, the cost of all those missed passages is reading time. An agent has to spend part of its context window on the surrounding text.

## Semantic highlighting

I wanted the highlighter to score each sentence against the question. In the iPhone example, it should pick out the chip and the benchmark score even if the product description never mentions speed.

![Traditional Highlight vs Semantic Highlight](https://zc277584121.github.io/images/highlight-preview/traditional_vs_semantic_highlight.png)

I could ask a large language model to pick the sentences. The problem is how often I'd have to ask. Every search can return several passages, and the user is already waiting for the results.

My target was a model small enough to run on the search server, a few hundred megabytes in size, with inference measured in milliseconds. I also needed it to work in both Chinese and English.

## Models I tried

### OpenSearch

OpenSearch released a dedicated semantic highlighter this year, `opensearch-semantic-highlighter-v1`.

![OpenSearch Semantic Highlighter](https://zc277584121.github.io/images/highlight-preview/opensearch_page.png)

Its BERT encoder accepts up to 512 tokens, roughly 300 to 400 Chinese characters or 400 to 500 English words. Product pages and technical guides can easily run past a thousand words. If I truncate a guide to fit, the answer may be in the part I cut off.

I also wanted the model to work on material unlike the examples it saw during training. A model trained on news, for example, might struggle with customer reviews. In my earlier tests, the OpenSearch model's F1 dropped from 0.72 on in-domain data to 0.46 on out-of-domain data.

For my use case, there was a simpler reason to keep looking. The model didn't support Chinese.

### Provence and XProvence

Naver trained Provence for context pruning. A pruner selects the sentences to send to a language model. A highlighter can use those same predictions to decide what to mark on the page.

![Provence](https://zc277584121.github.io/images/highlight-preview/provence_page.png)

Provence worked well in English. Its multilingual counterpart, XProvence, supports more than a dozen languages, including Chinese, Japanese, and Korean. It looked like the closest fit.

In the English evaluations I looked at, XProvence trailed Provence slightly. I also wanted to know how well it handled Chinese. The list of supported languages gave me no sense of how much Chinese text the model had seen during training.

There's a further trade-off between pruning and highlighting. When I prune a passage for an LLM, I'd sooner keep an extra sentence than risk losing a detail the model needs. When I highlight a page for a reader, I want to be selective. A page that's half yellow is hard to scan.

The license settled the question for my project. Both models use CC BY-NC 4.0, which rules out commercial use.

### Open Provence

I found the training code I needed in **Open Provence**.

![Open Provence](https://zc277584121.github.io/images/highlight-preview/openprovence_page.png)

The project reproduces the Provence training pipeline and includes tools for data preparation and evaluation, along with pretrained models in several sizes. Its MIT license suited my project.

The available models covered English and Japanese. I'd have to add Chinese myself.

### Deciding to train a bilingual model

I needed a model that could handle long documents in both languages, adapt to unfamiliar topics, and select just a few sentences for display. I also wanted to distribute it under a permissive license such as MIT or Apache 2.0.

Open Provence gave me a way to train that model without writing the entire pipeline from scratch.

## My Training Approach

Most of my work went into the labels. For each question and document, I asked Qwen3 8B to select the sentences that supplied the answer and explain its choices.

![LLM Annotation Flow](https://zc277584121.github.io/images/highlight-preview/llm_annotation_flow.png)

Keeping the explanation alongside the labels helped in two ways. I could inspect a questionable annotation and see why the model chose that sentence. If I later repeated the annotation with a different model, I'd have a record of how the original decision was made. I also wanted the model to check its choices as it worked through the question.

I ended up with **more than a million training examples**, split evenly between Chinese and English.

I started with BGE-M3 Reranker v2, a 0.6B-parameter model with an 8,192-token context window. Using the Open Provence training pipeline, I ran three epochs on eight A100 GPUs. Training took about five hours.

I'll cover the choice of base model, the annotation process, and the dataset in more detail in a follow-up post.

## Evaluation on English and Chinese documents

I compared the bilingual model with Open Provence, Naver's Provence and XProvence, and the OpenSearch semantic highlighter. The evaluation covered four datasets.

- Multi-span question answering in English (`multispanqa`) and Chinese (`multispanqa_zh`)
- Out-of-domain Wikipedia passages in English (`wikitext2`) and Chinese (`wikitext2_zh`)

**English Datasets**

![Average F1 on English datasets](https://zc277584121.github.io/images/highlight-preview/avg_f1_english.png)

**Chinese Datasets**

![Average F1 on Chinese datasets](https://zc277584121.github.io/images/highlight-preview/avg_f1_chinese.png)

My model had the highest average F1 among the models I tested across the two languages. The gap with XProvence was especially noticeable on the Chinese datasets.

What mattered to me was being able to use the same model for both languages. The English-only alternatives couldn't cover the Chinese queries, and I didn't want to give up English accuracy to add Chinese support.

## A screenplay and the play that inspired it

One example shows why I wanted to look beyond average F1. The passage names both the writers of a film and the author of the play it was based on.

**Question**

"Who wrote The Killing of a Sacred Deer?"

**Passage** (5 sentences)

```
1. The Killing of a Sacred Deer is a 2017 psychological horror film directed by Yorgos Lanthimos,
   with a screenplay by Lanthimos and Efthymis Filippou.

2. The film stars Colin Farrell, Nicole Kidman, Barry Keoghan, Raffey Cassidy,
   Sunny Suljic, Alicia Silverstone, and Bill Camp.

3. The story is based on the ancient Greek playwright Euripides' play Iphigenia in Aulis.

4. The film tells the story of a cardiac surgeon (Farrell) who secretly
   befriends a teenager (Keoghan) connected to his past.

5. He introduces the boy to his family, who then mysteriously fall ill.
```

Sentence 1 credits the screenplay to Lanthimos and Efthymis Filippou. Sentence 3 mentions Euripides, who wrote the play. Both sentences are about authorship, but only the first answers the question about the film.

**Sentences selected by each model**

| Model | Found Correct Answer | Prediction |
|------|---------------------|-----------|
| **My Model** | ✓ | Selected sentences 1 (correct) and 3 |
| XProvence v1 | ✗ | Only selected sentence 3, **missed correct answer** |
| XProvence v2 | ✗ | Only selected sentence 3, **missed correct answer** |

**Relevance scores**

| Sentence | My Model | XProvence v1 | XProvence v2 |
|---------|---------|-------------|-------------|
| Sentence 1 (film screenplay, **correct answer**) | **0.915** | 0.133 | 0.081 |
| Sentence 3 (original play, distractor) | 0.719 | **0.947** | **0.802** |

Both versions of XProvence ranked the sentence about Euripides highest, with scores of 0.947 and 0.802. Lowering the selection threshold from 0.5 to 0.2 still wouldn't have surfaced the screenplay credit. Its scores were just 0.133 and 0.081.

My model gave the screenplay credit 0.915 and the sentence about the play 0.719. At a threshold of 0.5 it selected both. That matters if you're building a highlighter. The right answer came first, but the reader still saw an extra sentence about the wrong writer.

I'll share more examples and a fuller evaluation in a follow-up.

## Trying the preview

I've published the preview weights on Hugging Face.

https://huggingface.co/zilliz/semantic-highlight-bilingual-pre

If you try it, I'd be interested in examples where the model highlights a plausible sentence but misses the one that answers your question.

I'm working on serving the model through Milvus. Suppose a RAG query brings back five documents, each several hundred words long. I'd like to be able to scan the highlighted passages and tell whether the retriever found the evidence I needed. That would make it easier to decide whether to debug retrieval or look at what the generator did with the evidence.

I expect that kind of inspection to become a routine part of search and RAG systems.

***

**Related links**

- Open Provence Project: https://github.com/hotchpotch/open_provence
- Provence Paper: https://arxiv.org/abs/2501.16214
- XProvence Model: https://huggingface.co/naver/xprovence-reranker-bgem3-v1
- OpenSearch Semantic Highlighter: https://huggingface.co/opensearch-project/opensearch-semantic-highlighter-v1
- Milvus: https://milvus.io
