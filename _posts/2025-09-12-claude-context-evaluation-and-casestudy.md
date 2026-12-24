---
layout: post
title: "Claude Context Quantitative Evaluation Analysis"
categories: AI-Coding
---

# Claude Context Quantitative Evaluation Analysis

When I released Claude Context, people kept asking whether it was worth running a vector index when Claude Code could already use `grep`. I had demos showing the tool finding the right file. They didn't tell me how often plain text search would have found it too.

So I ran the same agent on 30 tasks with and without Claude Context. Both setups averaged 0.40 F1. What changed was how much code the agent had to read to get there.

## What developers wanted to know

The discussion on Reddit and developer forums kept coming back to the cost of adding another search tool. A few comments capture the disagreement.

Developers who were happy with `grep` pointed out that Claude Code and Gemini CLI already used it to find code.

> "Why overcomplicate things when grep works perfectly fine?"

> "Vector databases? Embeddings? Classic over-engineering!"

> "These fancy new tools are just hype—doubt they actually perform better"

Others liked being able to add semantic search to both tools by connecting Claude Context through MCP.

> "grep is limited to literal string matching—it's completely blind to code semantics"

> "Claude Context delivers dramatically better retrieval precision and speed"

> "This represents the evolutionary leap in code search technology"

The comment that stuck with me came from someone who wanted to see a comparison.

> "I don't care about the philosophy—just show me which approach actually works better in practice"

That gave me a way to frame the experiment. Would access to semantic search change which files the agent found or how much work it took to find them?

## Comparing the same agent with and without Claude Context

The baseline agent could search with `grep`, read files, and edit them. In the second setup I gave it one more tool, Claude Context via MCP. It could still use all of the baseline tools.

I kept GPT-4o-mini, the ReAct agent loop, the runtime environment, and the tasks the same. I measured retrieval quality with precision, recall, and F1. I also tracked token use, tool calls, and the cost of processing a task.

### Selecting the tasks

I drew the tasks from Princeton NLP's [SWE-bench Verified](https://www.swebench.com/) dataset. It contains 500 real software issues that developers reviewed by hand. Each task runs in a container so I could reproduce the same environment for both setups.

I chose 30 tasks that I estimated would take a developer 15 to 60 minutes each. Each required changes to exactly two files. That kept the number of target files constant across tasks.

I ran each setup three times on the full set and averaged the results, for six runs in all.

## Results

The two setups tied on F1, but one used about 29,000 fewer tokens per task.

![Claude Context vs Baseline Performance Comparison](https://zc277584121.github.io/images/cc-evaluation/cc-vs-baseline.png)

### Average results per task

| Metric | Baseline (Pure grep search) | Claude Context Enhanced | Improvement |
|------|-----------------|--------------------------|----------|
| **Average F1-Score** | 0.40 | 0.40 | **Tied** |
| **Average Token Consumption** | 73,373 | 44,449 | **-39.4%** |
| **Average Tool Calls** | 8.3 | 5.3 | **-36.3%** |

**Adding Claude Context cut average token use by 39.4%.** The agent used 44,449 tokens per task, down from 73,373. That's a difference of 28,924 tokens. It also made about three fewer tool calls per task.

The two F1 scores agree to two decimal places. As the examples below show, that average hides differences on individual tasks.

### What that means in practice

The savings on an API bill depend on the model, the mix of input and output tokens, and how many tasks you run. For a heavy user, the difference could add up to hundreds of dollars a month. To estimate it for your own workload, apply your model's rates to the tokens you save across a month of tasks.

If a five-minute task took three minutes, that would be a 40% drop in elapsed time. I'd need to time the runs to know whether the token savings translated into that much of a speedup.

## Two searches from the execution logs

The averages hide two different outcomes. In the Django task, the two runs found different files. In the xarray task, they had the same hit rate, but one took a much longer route.

### Case 1. Finding the ISO year lookup in Django

Issue details at https://github.com/django/django/pull/14170

> **Problem description:**
> Django applied the `YearLookup` optimization for calendar years to `__iso_year` as well. The `BETWEEN` bounds can be wrong because an ISO week-numbering year can start or end on a different date from the calendar year.
>
> ```python
> # This should use EXTRACT('isoyear' FROM ...) but incorrectly uses BETWEEN
> DTModel.objects.filter(start_date__iso_year=2020)
> # Generates: WHERE "start_date" BETWEEN 2020-01-01 AND 2020-12-31
> # Should be: WHERE EXTRACT('isoyear' FROM "start_date") = 2020
> ```

**Baseline search**

```log
🔧 directory_tree()
⚙️ Result: Retrieved 3000+ lines of directory structure (~50k tokens)
   Problem: Massive information overload, no direct relevance

🔧 search_text('ExtractIsoYear')
⚙️ Result: Found 21 matches in multiple files:
   - django/db/models/functions/__init__.py:5 (import statement)
   - django/db/models/functions/__init__.py:31 (export list)  
   - django/db/models/functions/datetime.py:93 (ExtractIsoYear class)
   Problem: Most are irrelevant imports and registrations

🔧 edit_file('django/db/models/functions/datetime.py')
⚙️ Modified multiple registration statements, but this is the wrong solution direction
```

The agent searched for `ExtractIsoYear`. That turned up imports and registrations, and it edited the registration code in `datetime.py`. The bug was in the optimization applied by `YearLookup`.

**Search with Claude Context**

```log
🔧 search_code('YearLookup')
⚙️ Found 10 results for query: "YearLookup" in codebase
   1. Code snippet (python) [repo__django__django]
      Location: django/db/models/lookups.py:568-577
      Context: YearExact class with get_bound_params method
   2. Code snippet (python) [repo__django__django]  
      Location: django/db/models/lookups.py:538-569
      Context: YearLookup base class with year_lookup_bounds method

🔧 edit_file(django/db/models/lookups.py)
⚙️ Successfully modified core optimization logic, added ISO year handling
```

This time the agent queried `YearLookup`. The first two snippets pointed to `YearExact` and its base class in `django/db/models/lookups.py`. The agent could inspect the relevant logic immediately.

The query itself changed between runs, so the example shows how the two searches unfolded. It doesn't tell us what `grep` would have returned for `YearLookup`.

The baseline used 130,819 tokens in 8 calls and had a 0% hit rate. With Claude Context, the agent used 9,036 tokens in 3 calls and hit 50% of the target files. That's a 93% drop in token use for this task.

### Case 2. Tracking a change to the original array in xarray

Issue details at https://github.com/pydata/xarray/pull/6938

> **Problem description:**
> In xarray, calling `swap_dims()` could change the original object. In this example, the second call changes a dimension on `ds2` even though the caller never assigns the return value.
>
> ```python
> import numpy as np
> import xarray as xr
> 
> nz = 11
> ds = xr.Dataset({
>     "y": ("z", np.random.rand(nz)),
>     "lev": ("z", np.arange(nz) * 10),
> })
> 
> # This should not modify ds, but actually does
> ds2 = ds.swap_dims(z="lev").rename_dims(lev="z").reset_index("lev").reset_coords()
> ds2.swap_dims(z='lev')  # This unexpectedly modifies ds2['lev']
> 
> # ds2['lev'] now has dimension 'lev' instead of 'z'
> ```

**Baseline search**

```log
🔧 list_directory('repo__pydata__xarray')
⚙️ Result: Retrieved directory structure of multiple subdirectories
   Problem: Basic directory navigation, no targeted search

🔧 search_text('swap_dims')
⚙️ Result: Found 21 matches in core files:
   - xarray/core/common.py:600 (Dataset.swap_dims reference)
   - xarray/core/dataarray.py:753 (".rename() or .swap_dims() instead.")
   - xarray/core/dataarray.py:2026 (DataArray.swap_dims reference)
   - xarray/core/dataarray.py:2044 (def swap_dims method)
   Problem: Many matches in different contexts

🔧 read_file('xarray/core/dataarray.py', offset=2000, limit=40)
⚙️ Result: Read lines 2001-2040 showing rename method documentation
   
🔧 read_file('xarray/core/dataset.py', offset=3600, limit=40) 
⚙️ Result: Read lines 3601-3640 showing rename_dims method
```

The text search found 21 matches, including the method definition at line 2044 of `dataarray.py`. Look at the next read. It ended at line 2040, four lines short of that definition.

**Search with Claude Context**

```log
🔧 search_code('.swap_dims()')
⚙️ Found 10 results for query: ".swap_dims()" in codebase
   1. Code snippet (python) [repo__pydata__xarray]
      Location: xarray/tests/test_formatting_html.py:67-76
   2. Code snippet (python) [repo__pydata__xarray]
      Location: xarray/tests/test_dataset.py:2926-2979

🔧 edit_file('xarray/core/dataset.py')
⚙️ Successfully modified file, added dimension handling logic

🔧 edit_file('xarray/core/dataarray.py')
⚙️ Successfully modified file, ensured no modification of original DataArray
```

The search for `.swap_dims()` returned examples of the method in use, including two tests. The agent went on to edit `dataset.py` and `dataarray.py`.

Both runs had a 50% hit rate. The baseline used 41,999 tokens across 11 tool calls. With Claude Context, the agent used 15,826 tokens across 3 calls, a 62% reduction.

This case is the one I find most useful. The baseline had already found the right method name. The agent still spent tokens figuring out which match to read and how much of the file to open.

## Comparing the search paths

The diagrams show where the agent went back to the filesystem for more context.

### Baseline
![Baseline grep Method Workflow](https://zc277584121.github.io/images/cc-evaluation/baseline-grep-workflow.png)


### With Claude Context
![Claude Context Semantic Search Workflow](https://zc277584121.github.io/images/cc-evaluation/claude-context-workflow.png)


## Where the extra tokens go

A search for a known identifier is hard to beat with `grep`. The trouble starts when the issue describes the behavior and the agent has to guess what the developer named it.

Take these two functions. A literal search for `calculate_total_price` finds the first one. If the codebase uses the second name, the agent needs another query.
```python
# grep finds this easily
def calculate_total_price():
    pass

# But completely misses this semantically identical function
def compute_final_cost():
    pass
```

A broad query can create the opposite problem. In a repository with tens of thousands of files, a common word may have hundreds of matches. Even if 99% of the matches are irrelevant, the agent has to work out which ones to skip. A matching line alone may tell it very little about the enclosing class or the callers.

Claude Context ranks chunks by similarity to the query and returns the surrounding code with each match. That gives the agent a chance to recognize what a function does even if its name is unfamiliar. It can also rule out an irrelevant match without opening a separate file.

Either mechanism could explain some of the reduction in tool calls. The experiment measured their combined effect.

## What I'd take from the experiment

The number I keep coming back to is 28,924. That's how many tokens the agent saved on an average task, even though the two F1 scores were the same.

I'd still reach for `grep` when I know the exact symbol. I'd reach for semantic search when I've read several matching files and still can't tell which one is responsible for the behavior.

These results cover 30 tasks that each required two file changes. I'd want to try a wider range of repositories and task sizes before assuming the same savings elsewhere.

***

[Claude Context on GitHub](https://github.com/zilliztech/claude-context)

The project's `evaluation/` directory contains the data, code, and instructions for reproducing the experiment.
