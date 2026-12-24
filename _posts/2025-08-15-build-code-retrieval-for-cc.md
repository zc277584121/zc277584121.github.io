---
layout: post
title: "Building Code Retrieval for Claude Code from Scratch"
categories: AI-Coding
---

I spent five minutes helping Claude Code find a bug in my own codebase. For the first minute I watched it guess keywords, run `grep`, open a few files, and try another keyword. It was still looking when I started giving it hints.

![miss the bug](https://zc277584121.github.io/images/build_cc/miss_the_bug.png)

When we finally found the file, I counted about 10 lines that mattered. By my estimate, 99% of the code Claude had read along the way had nothing to do with the bug.

I was paying for all that code twice, in tokens and in time spent waiting for the next tool call. I could describe the bug pretty well. What I couldn't tell Claude was the name of the function responsible for it. That's exactly the piece of information that would have made `grep` useful.

Other people had run into much the same problem. I found [one report](https://github.com/anthropics/claude-code/issues/1315) and [another](https://github.com/anthropics/claude-code/issues/4556) in the Claude Code issue tracker.

![](https://zc277584121.github.io/images/build_cc/claude-code-issue.png)

## How Cursor indexes a codebase

In a [forum post](https://forum.cursor.com/t/codebase-indexing/36), Cursor's founders described how they index a codebase.

![](https://zc277584121.github.io/images/build_cc/cursor-reply.png)

Cursor splits the code into chunks, sends them to a server, and computes an embedding for each chunk. That gives it a way to look up code by describing what the code does. It's a familiar retrieval-augmented generation (RAG) setup.

I wanted something similar in Claude Code. I liked the simplicity of its command-line interface, and I could see how much work it would take to add an index behind it. Where do you cut a file so the chunks still make sense? How do you keep the index current while someone is editing? How long will it take to build and search the index as the repository grows?

## Building Claude Context

Cursor's implementation was part of a paid, closed-source product. I decided to build an open-source version I could use from Claude Code and take with me if I switched editors.

I called it **Claude Context**. It exposes code search through the Model Context Protocol (MCP), so other clients can use the same index.

### Choosing the stack

MCP let me offer the same tools to Claude Code, Gemini CLI, and Qwen Code. I picked TypeScript over Python so I could reuse the indexing code in a VS Code extension. It helped that both Claude Code and Gemini CLI were already written in TypeScript.

I used Zilliz Cloud, a managed Milvus service, for vector storage and search. I wanted low latency even with many queries coming in at once, and I wanted the option to scale storage and run multiple replicas without managing a database cluster myself.

The choice of embedding model depends on where the code can go and what kind of code you're searching. I started with three options.

- OpenAI for a general-purpose embedding model
- Voyage for models trained specifically on code
- Ollama for running the embedding model locally

I kept the embedding interface separate so I could add more providers later.

### Sharing the index across clients

I split the project into two layers. The core library parses code, builds and updates the vector index, and runs semantic searches. The MCP server and the VS Code extension handle the parts specific to each client.

That split lets me change the way I parse a Python file in one place and have both clients pick it up.

![](https://zc277584121.github.io/images/build_cc/Architecture.png)

### Using the core library

The library takes an embedding provider and a vector database as arguments to `Context`. You can use it directly, even if you have no use for an MCP server. This example indexes a project and searches for code that works with a vector database.

```typescript
import { Context, MilvusVectorDatabase, OpenAIEmbedding } from '@zilliz/claude-context-core';

// Initialize embedding provider
const embedding = new OpenAIEmbedding(...);

// Initialize vector database
const vectorDatabase = new MilvusVectorDatabase(...);

// Create context instance
const context = new Context({embedding, vectorDatabase});

// Index your codebase with progress tracking
const stats = await context.indexCodebase('./your-project');

// Perform semantic search
const results = await context.semanticSearch('./your-project', 'vector database operations');
```

## Where to split a file

Cutting every thousand characters can leave a function signature in one chunk and the body in the next. If a search returns only the body, the agent may have to open the file anyway to work out what it's looking at.

### Parsing the syntax tree

By default, I use [tree-sitter](https://github.com/tree-sitter/tree-sitter) to build an abstract syntax tree (AST). The tree gives me natural places to cut, so I can keep a function and its signature together.

Each language has its own parser. I can look for function declarations in JavaScript, class definitions in Python, methods in Java, and function definitions in Go.

![](https://zc277584121.github.io/images/build_cc/ast-example.png)

### Falling back to text splitting

Sometimes a file won't parse, or I don't have a parser for its language. In that case I use LangChain's `RecursiveCharacterTextSplitter`.

```typescript
// Use recursive character splitting to maintain code structure
const splitter = RecursiveCharacterTextSplitter.fromLanguage(language, {
    chunkSize: 1000,
    chunkOverlap: 200,
});
```

The fallback gives adjacent chunks 200 characters of overlap. It can still cut through a function, but there's a better chance of keeping enough of the surrounding code to make the match useful.

## Keeping up with edits

A one-line fix shouldn't make me pay to embed the whole repository again. To work out which files need another pass, I keep a snapshot of the codebase as a Merkle tree.

### Finding changed files

Each leaf holds the hash of a file. Each directory gets a hash computed from its children. At the top, a single root hash represents the whole codebase.

![](https://zc277584121.github.io/images/build_cc/merkle-tree.jpeg)

Editing a file changes the hashes along the path from that file to the root. I can follow that path in reverse to find the edit. Whenever a directory's hash matches the snapshot, I can skip that entire branch.



### Updating the index

The MCP server checks for changes every 5 minutes by default.

1. Compare the current root hash with the saved one. When they match, the check usually finishes in milliseconds.
2. If they differ, follow the changed branches to identify files that were added, deleted, or modified.
3. Remove stale entries and compute new vectors only for added or modified files.

### Saving the snapshot

Each codebase has its own snapshot file in `~/.context/merkle/`. It contains the file hashes and the serialized tree, so the server can pick up where it left off after a restart.

Change one function and Claude Context reindexes just the file that contains it.

## Designing the MCP server

### Getting from two tools to four

I started with two, `index_codebase` and `search_code`. I wanted to keep the list short because the model has to decide which tool to call at every step.

The problem with those two tools became clear on a large repository. The first call could tie up the client for the entire time it took to build the index.

![](https://zc277584121.github.io/images/build_cc/sync.png)

At the time, MCP had no built-in way to run that work in the background. I moved it into a background process on the server. The server could then return "indexing started" straight away.

![](https://zc277584121.github.io/images/build_cc/async.png)

That left me with a new question. If I went off to do something else and came back a few minutes later, how would I know whether the index was ready?

I had the background process save its progress so the client could ask whether the job was 50% complete, had finished, or had failed. I also wanted a way to throw away a suspect index and start over. That brought the tool count to four.

- `index_codebase` starts an indexing job.
- `search_code` searches the index.
- `get_indexing_status` reports progress or the outcome of the job.
- `clear_index` removes the index so I can rebuild it.

### Sharing API keys across clients

If you use both Claude Code and Gemini CLI, rotating an API key can mean editing two configuration files. So I let the MCP server read a shared file in my home directory, `~/.context/.env`.

```bash
# ~/.context/.env
OPENAI_API_KEY=your-api-key-here
MILVUS_TOKEN=your-milvus-token
```

For each setting, the server looks first in the process environment, then in the shared file, and finally falls back to the default value if there is one.

That ordering lets me try a different key for a single run without editing the file. In production I can supply credentials through environment variables and leave the file out entirely.

## Back to the bug

I [open-sourced](https://github.com/zilliztech/claude-context) Claude Context and published it to the [npm registry](https://www.npmjs.com/package/@zilliz/claude-context-mcp). To register the MCP server, run this command before starting Claude Code.

```bash
claude mcp add claude-context -e OPENAI_API_KEY=your-openai-api-key -e MILVUS_TOKEN=your-zilliz-cloud-api-key -- npx @zilliz/claude-context-mcp@latest
```

I indexed the repository where I'd hit the bug and described the same problem to Claude Code again.

![](https://zc277584121.github.io/images/build_cc/cc-showcase.gif)

This time Claude Code called `claude-context` and came back with the file, the line number, and an explanation of what had gone wrong. I could check the explanation against those 10 lines myself.

The same kind of search can help with refactoring, finding duplicate implementations, or looking for tests that cover a particular behavior.

## Early results on token use

![](https://zc277584121.github.io/images/build_cc/git-stars.png)

https://github.com/zilliztech/claude-context

Claude Context has picked up **2.6k+** stars on GitHub. Thanks to everyone who tried it and sent suggestions. Several people asked for a benchmark. Finding my bug was a useful first test, but it didn't tell me how often the tool would help or how much it would save.

In our preliminary tests, Claude Context used **40% fewer tokens** than the baseline at the same recall. When we held the token budget fixed, it found more of the relevant code.

If time and cost both scaled directly with token count, the savings on each would also be 40%. The token count is what we measured here.

![](https://zc277584121.github.io/images/build_cc/cc-vs-baseline.png)

I'll publish the test details in the GitHub repository as we finish the evaluation.

## What I'd like to work on next

I want to improve the ranking and add parsers for more languages. If you try Claude Context and a search misses a function you know is there, I'd be interested in the query you used and what you expected it to find. Those cases are particularly useful for testing changes to the retriever. Contributions are welcome too.
