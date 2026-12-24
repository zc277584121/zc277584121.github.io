---
layout: post
title: "Bilingual Semantic Highlight & Context Pruning Model Release"
categories: [RAG]
---

# Bilingual Semantic Highlight & Context Pruning Model Release

## The cost of sending entire documents

A RAG system can find the right 10 documents and still send the language model tens of thousands of tokens for a single question. Each document might run to several thousand tokens, with only a few dozen sentences across the whole set that help answer the question.

You can see the waste when you read through a set of search results by hand. You can also see how easily the answer gets lost in the surrounding text. I wanted to automate the part where I'd underline the useful sentences.

***

## Two uses for the same highlights

Given a question and a document, a semantic highlighter picks out the sentences that help answer the question, even when they use different words. I can show those highlights to a reader or send just those sentences to the language model. That second use is called context pruning.

![Semantic Highlight workflow diagram showing automated sentence highlighting in retrieved documents](https://zc277584121.github.io/images/semantic-highlight-released/semantic-highlight-workflow.png)

In a case like the one above, pruning can cut token costs by 70% to 80% and help the model focus on the evidence. I also like having the highlights available when an answer is wrong. Did the search miss the document? Did the answer fall across a chunk boundary? Or was it there all along, buried in several pages of text?

I could ask another large language model to pick the sentences, but it would have to read all 10 documents first. I wanted a much smaller model that could do the job quickly and cheaply.

***

## Semantic Highlight for Chinese and English

Of the models I tried, some worked only in English, some had a 512-token limit, and others had licenses that ruled out commercial use. I also needed the model to handle types of documents it hadn't seen during training.

I trained **Semantic Highlight** for Chinese and English and released the weights under the MIT license. You can download them from Hugging Face at [zilliz/semantic-highlight-bilingual-v1](https://huggingface.co/zilliz/semantic-highlight-bilingual-v1).

![HuggingFace model card page](https://zc277584121.github.io/images/semantic-highlight-released/huggingface-model-card.png)

***

## Testing on unfamiliar documents

I evaluated the model on four datasets from domains outside the training distribution. I was particularly interested in how the results would change when I switched languages.

![Model evaluation results comparison on Chinese and English datasets](https://zc277584121.github.io/images/semantic-highlight-released/model-evaluation-results.png)

Semantic Highlight ranked first on all four datasets. Some of the other models supported only English, and several that did support Chinese scored much lower on the Chinese tests. On Chinese wikitext2, for example, the XProvence models scored between 0.45 and 0.47. Semantic Highlight scored 0.60.

***

## From token scores to highlights

The model reads the query and the passage together, in the form `[BOS] + Query + Context`. In a single pass it assigns every token in the passage a relevance score between 0 and 1.

![Token score aggregation to sentence score process diagram](https://zc277584121.github.io/images/semantic-highlight-released/semantic-highlight-with-sentence-filter.png)

I average the token scores within each sentence. Sentences above the threshold get highlighted in the search results. For context pruning, those are the sentences I keep.

***

## Adapting Provence

I borrowed the scoring method from Provence, a context pruning model that Naver presented at ICLR 2025.

![Provence paper](https://zc277584121.github.io/images/semantic-highlight-released/arxiv-provence-paper.png)

Provence treats pruning as a token classification problem. That choice matters for inference speed.

### Scoring every token in parallel

The BERT architecture is about 8 years old, but its encoder is a good fit here. It can score every position in a passage at once. A decoder generating a list of relevant sentences has to write out its response one token at a time.

All I need from the model is a set of scores. An encoder with 0.6B parameters can do that well, and averaging the scores and applying the threshold takes very little work.

***

## Starting from BGE-M3 Reranker v2

A reranker already knows how to judge the relevance of a passage to a query. I wanted to put that training to work at the level of individual sentences.

BGE-M3 Reranker v2 is a 0.6B-parameter multilingual encoder that works well in both Chinese and English. Its 8,192-token window also gives me room for much longer documents than a 512-token model can handle.

***

## Generating and checking the labels

I used the same starting point as the Open Provence team. They take public question-answering datasets and ask a small language model to mark the relevant sentences. They call the resulting annotations "silver labels."

Labeling millions of examples by hand was out of reach. The difficulty with using a model was that when I disagreed with a label, a list of sentence numbers gave me very little to go on.

I asked the annotator to explain its choices and saved the explanation in a **Think Process** field alongside **Query**, **Context**, and **Sentence Spans**. This gave the model a chance to check its selections. It also let me look at a bad annotation and judge whether to change the prompt or try a model with better knowledge of the subject. I could reuse good explanations as examples on a later labeling run.

![Annotation generation process using Qwen3 8B](https://zc277584121.github.io/images/semantic-highlight-released/annotation-generation.png)

I used Qwen3 8B for the annotations. It supports a thinking mode with `<think>` output, and the size worked well for this workload. Smaller models gave me less consistent labels, while larger ones took too long and cost too much to run. Serving Qwen locally with vLLM let me run many requests concurrently and pay for GPU time without a per-token API bill.

I ended up with over **5 million examples**, split evenly between Chinese and English. The English sources included MS MARCO, Natural Questions, and GooAQ. The Chinese sources included DuReader, Chinese Wikipedia, and mmarco_chinese.

I relabeled some examples from Open Provence and similar datasets. For others I started with raw text, generated queries and contexts, and then ran the same annotation process. I've released the annotated training data on Hugging Face.

![HuggingFace dataset page](https://zc277584121.github.io/images/semantic-highlight-released/zilliz-huggingface-datasets.png)

***

Training took about 9 hours on 8 A100 GPUs for 3 epochs. I uploaded the resulting model to [zilliz/semantic-highlight-bilingual-v1](https://huggingface.co/zilliz/semantic-highlight-bilingual-v1).

***

## What I reused from Open Provence

The Provence paper gave me the idea of using a small encoder for pruning. Open Provence's code gave me the training pipeline, data processing code, and model heads. Thanks to both teams for making that work available.

I changed the base model, built the bilingual dataset, and added explanations to the annotation process. For this release I trained only the pruning head and left the reranking head alone.

***

## Using the model

The weights are available on Hugging Face at [zilliz/semantic-highlight-bilingual-v1](https://huggingface.co/zilliz/semantic-highlight-bilingual-v1). The MIT license allows commercial use.


***

## Related Links

- Model Download: [zilliz/semantic-highlight-bilingual-v1](https://huggingface.co/zilliz/semantic-highlight-bilingual-v1)
- Open Provence Project: [hotchpotch/open_provence](https://github.com/hotchpotch/open_provence)
- Provence Paper: [arXiv:2501.16214](https://arxiv.org/abs/2501.16214)
- Provence Official Introduction: [Provence: efficient and robust context pruning for retrieval-augmented generation](https://huggingface.co/blog/nadiinchi/provence)
- Milvus: [milvus.io](https://milvus.io)
- Zilliz Cloud: [zilliz.com](https://zilliz.com)
