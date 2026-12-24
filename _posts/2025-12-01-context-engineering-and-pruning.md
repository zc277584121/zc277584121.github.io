---
layout: post
title: "Context Engineering and Pruning: Managing Long Context Windows in the Era of Million-Token LLMs"
categories: Context-Engineering
---

# Context Engineering and Pruning: Managing Long Context Windows in the Era of Million-Token LLMs

Several models on the LLM leaderboard now accept a million tokens in a single request. That leaves me with a practical question when I build a retrieval system. If ten documents fit in the context window, should I send all ten?

![LLM Context Window Leaderboard](https://zc277584121.github.io/images/context-pruning/llm-context-window-leaderboard.png)

A model can read every token I send it and still miss the answer. I pay for every irrelevant passage, and some of those passages give the model a plausible reason to answer the wrong question.

I wanted to know how much of a retrieved document I could cut before I started losing evidence. To find out, we compared three models on the same set of questions.

## Four ways long contexts go wrong

![Four Context Failure Modes](https://zc277584121.github.io/images/context-pruning/four-context-failure-modes.png)

These problems can look similar from the outside. The model gives a bad answer. What matters for debugging is how the information in the prompt led it there.

### 1. Context Clash

A user says "I like apples" in the morning and "I don't like fruit" at noon. Both statements are still in the conversation. Which one should the model act on?

### 2. Context Confusion

An agent has to choose a tool. A long list of irrelevant tool descriptions gives it more chances to pick one that sounds plausible but does the wrong thing.

### 3. Context Distraction

A model that answers a question correctly on its own may struggle when the same question comes with pages of unrelated text. Details in the prompt can distract it from what it already knows.

### 4. Context Poisoning

Suppose the model gets a fact wrong early in a conversation. Later turns quote the mistake as evidence. By the time the user spots it, several answers may depend on that one error.

## Where pruning fits in a RAG pipeline

Context engineering covers several ways to manage what the model sees. Retrieval-augmented generation (RAG) brings in documents. Tool loadout controls which tools are available. Context quarantine, summarization, and offloading give us ways to isolate information, condense it, or store it elsewhere.

I focused on **context pruning**, the step between retrieval and generation. A vector search might find exactly the right document, yet only two sentences in it answer the question. Pruning keeps those sentences and drops the rest.

If a pruner drops the sentence that explains an exception, the answer can look perfectly reasonable and still be wrong.

![RAG Pipeline with Context Pruning](https://zc277584121.github.io/images/context-pruning/rag-pipeline-with-context-pruning.png)

## How Provence decides which sentences to keep

I tried two open-source models from Naver AI Lab, Provence and its multilingual counterpart, XProvence.

![Provence Example Demo](https://zc277584121.github.io/images/context-pruning/provence-example-demo.png)

Provence takes a question and a retrieved document and decides which sentences to keep. You can then pass those sentences to the language model you already use.

I liked two things about this approach. First, the model reads the document as a whole. If a sentence begins with "it," the preceding sentence may be the only way to tell what "it" means. A model that scores each sentence in isolation misses that clue.

Second, I don't have to guess in advance whether to keep 5 sentences or 10. One question might need a single date. Another might need several facts scattered throughout the document.

Provence pairs the question with the document and feeds them into a cross-encoder. That lets it score the document and identify useful passages in the same forward pass.

![Provence Architecture Diagram](https://zc277584121.github.io/images/context-pruning/provence-architecture-diagram.png)

The encoder is fine-tuned from DeBERTa. During training it learns two tasks.

1. Assign a relevance score to the whole document. A high score, say 0.8, moves the document up the ranking.
2. Assign a binary label to each word. A 1 says to keep it and a 0 says to drop it.

At inference time, Provence groups the word predictions by sentence. With a majority rule, a sentence survives if more words are marked 1 than 0. Adjusting the threshold changes how much text gets through.

If you already run Provence as a reranker, pruning adds very little work. The encoder has already read the document. XProvence uses a similar training setup with multilingual data, including Chinese, English, and Korean.

## Comparing three pruning models

We wanted to know how often each model kept the evidence, how much unrelated text it let through, and how well it handled documents from unfamiliar domains. We compared the following models.

- Provence (naver/provence-reranker-debertav3-v1)
- XProvence (naver/XProvence)  
- OpenSearch Semantic Highlight (opensearch-project/opensearch-semantic-highlighter-v1), also a BERT-based pruning model

## Building the test set

We chose WikiText-2 because its Wikipedia articles vary in structure. Sometimes a single sentence answers a question. In other cases the answer depends on details several paragraphs apart. That gave us a way to test how well the models handled a different mix of documents.

We used GPT-4o-mini to generate questions from the articles and annotate the sentences needed to answer them. Each sample contained the question, the full article, and the sentence labels. We treated sentences containing evidence as positive examples and the remaining sentences as negatives.

We generated 300 samples, ranging from simple factual questions to multi-hop and analytical questions. Generating fresh questions reduced the chance that a model had already seen the exact question during training.

**Evaluation workflow**

![Experiment Process Flow](https://zc277584121.github.io/images/context-pruning/experiment-process-flow.png)

We ran a grid search for each model and chose the settings with the highest F1. Precision tells us how much of the retained text was relevant. Recall tells us how much of the relevant text survived.

## Results

![Experimental Results Comparison](https://zc277584121.github.io/images/context-pruning/experimental-results-comparison.png)

**Provence had the highest F1 at 66.76%.** Its precision was 69.53% and recall was 64.19%. The best settings in our grid search were `threshold=0.6` and `alpha=0.051`.

**XProvence kept the most evidence.** It reached 75.52% recall, but its precision was 48.37%. That means just over half the sentences it kept were irrelevant. Its F1 was 58.97%. I'd consider that trade-off for a multilingual application where missing evidence costs more than sending extra text.

**OpenSearch missed more of the evidence.** Its precision was 62.35%, but recall fell to 36.98%, bringing F1 down to 46.37%. A short prompt is of little use if the answer never makes it in.

## Using the same scores for search highlighting

I originally looked at Provence to cut down the text I sent to an LLM. Then I realized I could use the same sentence scores in the search interface.

Traditional search highlighting in Elasticsearch can wrap matching terms in `<em>` tags. That's useful when the document repeats the words in the query. But what if a passage answers the question in different words?

A semantic highlighter can use the pruner's relevance scores to find that passage. What changes is what we do with the scores.

![Context Pruning vs Semantic Highlight](https://zc277584121.github.io/images/context-pruning/context-pruning-vs-semantic-highlight.png)

For pruning, we drop low-scoring sentences before sending the text to the model. For highlighting, we leave the full document on screen and draw the reader's eye to the high-scoring sentences.

Milvus users have described this problem to us. Even when vector search finds the right chunks, they still have to read through them to find the answer. We're planning to bring semantic highlighting into Milvus so applications can use the same retrieval and reranking pipeline for search results, RAG, and document summaries.

## Choosing what to keep

For a RAG system, I'd start by reading the sentences the pruner threw away. Did it lose a qualification that changes the answer? For a search interface, I'd look at the opposite end. If half the page is highlighted, how much reading have we really saved? Those two questions lead me to different thresholds, even with the same model.
