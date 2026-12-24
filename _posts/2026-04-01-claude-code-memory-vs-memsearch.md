---
layout: post
title: "Claude Code's Memory System Is More Primitive Than You Think"
categories: AI-Coding
---

An extra `.map` file in a recent Claude Code npm package exposed 512,000 lines of TypeScript. When we looked through the source, I was curious about one part in particular. What would Claude remember if I came back to a project three months later?

There's a surprising amount of code devoted to taking notes and keeping them tidy. Claude can even "dream" about past sessions. The part that still feels primitive to me is finding a particular detail again, especially if I've switched to another coding agent in the meantime.

## Layer 1. The rules in CLAUDE.md

I can put coding conventions, architecture notes, test commands, and deployment instructions in `CLAUDE.md` at the project root. It's also a good place for a rule like "don't touch anything in the legacy directory."

Claude Code loads the whole file at the start of each session. In my experience it follows the instructions more reliably when I keep the file short.

The project file is one of three scopes. Personal instructions go in `~/.claude/CLAUDE.md`, and organizations can supply instructions through enterprise settings. All three depend on someone deciding ahead of time what to write down.

## Layer 2. The notes Claude takes for you

Say I correct Claude halfway through a debugging session. I probably won't open `CLAUDE.md` to record the exchange. Auto Memory lets Claude decide whether to keep a note of it.

Claude files these notes under four types. A `user` note describes a person's role or preferences. A correction or confirmation goes under `feedback`. Decisions and background go under `project`, and `reference` records where to find an external resource.

Each note gets a Markdown file in `~/.claude/projects/<project-path>/memory/` with its type and description in the front matter. Claude keeps the index in a separate file called `MEMORY.md`. Each entry points to a topic file and takes up fewer than 150 characters.

At the start of a session Claude Code loads the first 200 lines of the index. Claude can then open individual files as it needs them. A typical directory looks like this.

```
~/.claude/projects/-Users-me-myproject/memory/
├── MEMORY.md                  ← Index file, one pointer per line
├── user_role.md               ← "Backend engineer, fluent in Go, React beginner"
├── feedback_testing.md        ← "Integration tests must use real DB, no mocking"
├── project_auth_rewrite.md    ← "Auth rewrite driven by compliance, not tech debt"
└── reference_linear.md        ← "Pipeline bugs tracked in Linear INGEST project"

MEMORY.md contents (each line ≤150 chars):
- [User role](user_role.md) — Backend engineer, Go proficient, React beginner
- [Testing rule](feedback_testing.md) — Integration tests: no mocking the DB
- [Auth rewrite](project_auth_rewrite.md) — Compliance-driven, not tech debt
- [Bug tracker](reference_linear.md) — Pipeline bugs in Linear INGEST
```

I particularly like one instruction in the system prompt. To paraphrase it, memories are hints, and Claude should check the actual files before it acts. With model hallucination rates still in double digits, I'd want that check even on a note Claude wrote five minutes ago.

## Layer 3. How Auto Dream cleans up old notes

After a few dozen sessions, an entry about "yesterday's bug" has lost a fairly important piece of information. Which day was yesterday? Other notes may refer to a function that no longer exists or contradict a later decision.

Auto Dream is Claude Code's way of doing some housekeeping between sessions. It reads the memory files and session histories, looks for repeated topics and user feedback, resolves conflicts, replaces relative dates with calendar dates, and removes stale entries. It also tries to keep `MEMORY.md` under 200 lines.

Auto Dream runs automatically once 24 hours have passed since the last consolidation and there are at least 5 new sessions. You can also type "dream" to start one manually. A subagent does the work in the background while the main session continues.

![Auto Dream Consolidation](https://zc277584121.github.io/images/claude-code-memory-vs-memsearch/agent-autodream-consolidation.png)

## Layer 4. KAIROS, an unreleased background mode

The first three layers have shipped or are rolling out. The fourth turned up in the source under the name KAIROS, which appears more than 150 times. It's behind a compile-time feature flag and hasn't appeared in a public release.

KAIROS looks like an experiment in running Claude Code as a background daemon. It keeps an append-only log of observations, decisions, and actions. At regular intervals a `<tick>` signal prompts it to decide whether to act or stay quiet. It defers work that would block the user for more than 15 seconds.

It also calls `autoDream`. The opening of the prompt for that step gives a sense of what Claude is asked to do.

> "# Dream: Memory Consolidation — You are performing a dream, a reflective pass over your memory files."

What's interesting about KAIROS is that it can keep observing the project and deciding when to act between those consolidation runs.

## Looking for an old Redis fix

Suppose I ask, "How did we resolve that Redis config issue last week?" Several things have to go right for Claude to answer.

First, the detail has to make it into a note. Auto Memory might keep the decision and leave out the code snippet, the commands we tried, or the reason we ruled out another fix. Auto Dream can tidy that note up, but it can't recover a missing detail from the note alone.

Then Claude has to find it. Only 200 lines of `MEMORY.md`, about 25KB, make it into the initial context. After a few months of work, old topics compete with new ones for those lines. Searching the files with `grep` helps if I remember the wording. A search for "port conflict during deployment" will miss a note that says "modified docker-compose port mapping."

Each layer adds machinery for managing the notes. I still wouldn't count on finding where an auth rewrite landed three months ago. And if I ask from OpenCode, OpenClaw, or Codex CLI, the agent doesn't have Claude Code's memory to begin with.

![Agent Memory Isolation](https://zc277584121.github.io/images/claude-code-memory-vs-memsearch/agent-memory-isolation.png)

The design makes sense for carrying a few important facts from one Claude Code session to the next. I wanted to be able to ask about the history of a project from whichever agent I happened to have open.

## Keeping project memory in MemSearch

We built MemSearch around a directory of Markdown files that lives independently of the agent.

![memsearch Project](https://zc277584121.github.io/images/claude-code-memory-vs-memsearch/memsearch-project.png)

A plugin captures the conversation. Everything below that plugin, from the search API to the files on disk, is shared across agents.

```
┌─────────────────────────────────────────┐
│         Agent Plugins (User Layer)       │
│  Claude Code · OpenClaw · OpenCode · Codex│
└──────────────────┬──────────────────────┘
                   ↓
┌──────────────────┴──────────────────────┐
│       memsearch CLI / Python API         │
│            (Developer Layer)             │
└──────────────────┬──────────────────────┘
                   ↓
┌──────────────────┴──────────────────────┐
│    Core: Chunker → Embedder → Milvus     │
│            (Engine Layer)                │
└──────────────────┬──────────────────────┘
                   ↓
┌──────────────────┴──────────────────────┐
│     Markdown Files (Source of Truth)      │
│          (Persistent Storage)            │
└─────────────────────────────────────────┘
```

The four plugins all use the same code to split the notes into chunks, embed them, and index them in Milvus. The CLI and Python API give you access to that code if you're building your own integration.

### Installing MemSearch

In Claude Code, run these two marketplace commands.

```bash
/plugin marketplace add zilliztech/memsearch
/plugin install memsearch
```

Claude Code needs no further configuration. For OpenClaw, run `openclaw plugins install clawhub:memsearch`. You can also install the command-line tool with uv.

```bash
uv tool install "memsearch[onnx]"
```

### Writing notes and recalling them

The plugin uses shell hooks to run at specific points in the agent's lifecycle. At the end of each turn, a Haiku model summarizes the exchange and appends it to the day's Markdown file. MemSearch indexes the new text in the background.

Claude can call the `memory-recall` skill directly, or a question about past work can trigger it. The skill runs in a separate subagent (`context: fork`), so the search tool definitions take up no tokens in the main conversation.

![memsearch Processing Workflow](https://zc277584121.github.io/images/claude-code-memory-vs-memsearch/memsearch-processing-workflow.png)

The notes are organized by date.

```
.memsearch/
└── memory/
    ├── 2026-03-28.md    ← One file per day
    ├── 2026-03-29.md
    ├── 2026-03-30.md
    └── 2026-04-01.md
```

I can read or edit a day's notes in any text editor, put the directory under Git, or copy it to another machine. The Markdown files are the source of truth. If I lose the vector index, I can rebuild it from those files.

### Following a Redis issue back to the conversation

I'd phrase a question about an old timeout differently depending on what I remembered. I might ask, "How did we fix that Redis timeout last week?" Or I might remember the exact function name, `handleTimeout`.

MemSearch runs both a vector search for related passages and a BM25 search for matching terms. Reciprocal rank fusion (RRF) combines the two rankings. That gives the subagent a starting point for either kind of question.

Take the port conflict from earlier. The subagent can look at three levels of detail, depending on what I ask.

**L1. Search the notes**

The subagent runs `memsearch search` to get the top matches from Milvus.

```
┌─ L1 Search Results ──────────────────────────────┐
│                                                   │
│  #a3f8c1 [score: 0.85] memory/2026-03-28.md      │
│  > Redis port conflict during deployment, default  │
│    6379 was occupied, switched to 6380, updated    │
│    docker-compose...                               │
│                                                   │
│  #b7e2d4 [score: 0.72] memory/2026-03-25.md      │
│  > Auth module rewrite complete, JWT replaced with │
│    session tokens, mobile token refresh was the    │
│    issue...                                        │
│                                                   │
│  #c9f1a6 [score: 0.68] memory/2026-03-20.md      │
│  > Database index optimization, added composite    │
│    index on users table, query time dropped from   │
│    800ms to 50ms...                                │
│                                                   │
└───────────────────────────────────────────────────┘
```

Each result includes a `chunk_hash`, a relevance score, the source file, and up to 200 characters of text. If I only wanted to know which port we switched to, the first preview already tells me it was 6380.

**L2. Read the full entry**

If I need to know which files we changed, the subagent can pass the first result's `chunk_hash` to `memsearch expand a3f8c1`.

```
┌─ L2 Expanded Result ─────────────────────────────┐
│                                                   │
│  ## 2026-03-28 Deployment Troubleshooting         │
│                                                   │
│  Redis port conflict investigation:                │
│  1. Redis container failed to start after          │
│     docker-compose up                              │
│  2. Host port 6379 occupied by another Redis       │
│     instance                                       │
│  3. Changed docker-compose.yml: "6380:6379"        │
│  4. Updated .env: REDIS_PORT=6380                  │
│  5. Synced config/database.py connection string     │
│                                                   │
│  Note: Only affects local dev; production is fine.  │
│                                                   │
│  [source: memory/2026-03-28.md  lines: 42-55]     │
└───────────────────────────────────────────────────┘
```

Now I can see that the change also touched `.env` and `config/database.py`, and that it applied only to local development.

**L3. Check the original conversation**

To see the exact command the agent ran to check the port, the subagent can fetch the original turn with `memsearch transcript <path> --turn <uuid>`.

```
┌─ L3 Raw Conversation ───────────────────────────┐
│                                                   │
│  [user] docker-compose up won't start, Redis says  │
│         port conflict, help me figure it out        │
│                                                   │
│  [agent] Checked host port usage...                │
│          Ran lsof -i :6379, found...               │
│          Suggesting port remap to 6380...          │
│          (tool_call: Bash "lsof -i :6379")         │
│          (tool_call: Edit "docker-compose.yml")    │
│                                                   │
│  [user] That worked. Anything else to change?       │
│                                                   │
│  [agent] Also need to update .env and database.py..│
│                                                   │
└───────────────────────────────────────────────────┘
```

The transcript includes my question, the agent's reply, and the call to `lsof -i :6379`. The subagent decides how far to follow the trail and sends only the relevant details back to the main session.

## Asking from a different agent

The next day I might open the same project in OpenCode. I still want to be able to ask about the port conflict I worked through in Claude Code.

MemSearch supports Claude Code, OpenClaw, OpenCode, and Codex CLI. All four plugins write the same Markdown format and use the same algorithm to derive the Milvus collection name from the project path. That lets one agent search the notes another one wrote.

![Four Agents One Memory](https://zc277584121.github.io/images/claude-code-memory-vs-memsearch/four-agents-one-md.png)

In the deployment example, OpenCode can look up yesterday's entry, find the port mapping, and check whether the change affected production. I don't need to remember which tool I was using when I made the change.

Teams can also point the Milvus backend at Zilliz Cloud and share a project's memory across machines. A new teammate can ask an agent about a past decision and use the answer as a starting point for digging through older discussions and docs.

### Using the CLI and Python API

For a custom integration, you can work with memory directly from the terminal.

```bash
# Index markdown files
memsearch index ./memory

# Search memories
memsearch search "Redis port conflict"

# Expand a memory's full content
memsearch expand a3f8c1

# Start file watcher for auto-indexing
memsearch watch ./memory

# Compact old memories
memsearch compact
```

The same operations are available in Python.

```python
from memsearch import MemSearch

mem = MemSearch(paths=["./memory"])
await mem.index()                          # Index markdown
results = await mem.search("Redis config") # Hybrid search
await mem.compact()                        # Compact old memories
await mem.watch()                          # Auto-index on file changes
```

For local development, MemSearch uses Milvus Lite with no extra configuration. You can also host Milvus in Docker or use Zilliz Cloud, which has a free tier.

The default embedding model runs locally on the CPU with ONNX. It needs neither a GPU nor an API call. You can switch to OpenAI or Ollama if you prefer.

***

I like Auto Dream's approach to cleaning up stale notes, and I'm curious to see what becomes of KAIROS. My own test for project memory is still that Redis question. Months from now, I want to find the command we ran and the reason we changed the port, even if I've switched coding tools twice by then.

The code is on GitHub at [https://github.com/zilliztech/memsearch](https://github.com/zilliztech/memsearch).
