---
layout: post
title: "Understanding Agent Memory: Four Layers from Chat History to Skills"
categories: AI-Agent
---

While I was building MemSearch, I kept walking my coding agent through the same release process. Eventually I had a stack of conversations about past releases. What I wanted the next time I shipped a version was a procedure the agent could follow.

Would you call that procedure a memory?

Over the past few months I've heard engineers use "memory" to mean everything from chat history to a vector database, a Markdown file, a skill, or the entire context an agent can draw on. When two people talk about improving memory, one might be trying to find an old conversation while the other wants to stop having it over and over again.

I've found it useful to think about the problem in four layers.

## Layer 1. Short-term and long-term memory

Short-term memory covers what's still in the context window and the small notes an assistant loads into it. A coding assistant might read a project instruction file, a workspace note about the task in progress, or a page of user preferences.

Long-term memory lets the agent search a much larger history and bring back the parts that seem relevant.

![A memory page in a coding assistant](https://zc277584121.github.io/images/understand-agent-memory/claude-memory-page.png)

That distinction tells me where to look for our last conversation about a release. It says very little about how to turn that conversation into instructions for the next one.

## Layer 2. The three kinds of memory in CoALA

In September 2023, the authors of [Cognitive Architectures for Language Agents](https://arxiv.org/abs/2309.02427) (CoALA) proposed a distinction I find more useful for that question. LangChain later used the same categories in [Memory for Agents](https://www.langchain.com/blog/memory-for-agents).

![CoALA paper overview](https://zc277584121.github.io/images/understand-agent-memory/coala-paper-overview.png)

CoALA identifies three types of long-term memory.

| Memory type | What it means for agents | Common implementation |
|-------------|--------------------------|-----------------------|
| Procedural memory | What the agent knows how to do | Skills, workflows, tools, SOPs |
| Semantic memory | Facts and knowledge the agent can use | RAG, knowledge bases, documents |
| Episodic memory | What the agent has experienced | Conversation history, task history, event logs |

Working memory roughly corresponds to the short-term context from the first layer. The other terms sound a bit academic, but by 2026 I could point to an example of each in my own release workflow.

**Episodic memory** is the record of what happened during the last release. I can look through the session and see which step failed and what we did about it.

**Semantic memory** covers facts the agent can look up, such as the package's dependencies or the rules in the release docs. A retrieval-augmented generation (RAG) system can give the agent access to that knowledge.

**Procedural memory** is knowing how to run the release. For a coding agent, a skill is one way to preserve that procedure.

![Three major types of agent memory](https://zc277584121.github.io/images/understand-agent-memory/agent-memory-types.png)

Think about debugging a service. I can remember the afternoon I spent tracking down a failure, recall what I read in the manual, and know how to diagnose the same problem next time. I'd like an agent to be able to do all three.

## Layer 3. Storing memories in Markdown

One design choice I like in OpenClaw is that it treats plain Markdown files as the source of truth. A vector index is something you build from those files and can build again.

![OpenClaw stores memory in plain Markdown files](https://zc277584121.github.io/images/understand-agent-memory/openclaw-memory-markdown.png)

If an agent gets one of my preferences wrong, I can open the file and correct it. I can also delete a note, review its history in Git, or copy the directory to another machine. That's how we wanted people to be able to work with their notes in [MemSearch](https://github.com/zilliztech/memsearch) too.

There's another reason I like writing memories in plain language. Consider this perfectly ordinary release preference.

> The user prefers shipping on Friday afternoon, but if the release is large, delay it to Monday unless the PM is pushing.

If I had to fill in a `release_day` field, would I put Friday or Monday? I'd need another field for the size of the release, a way to decide what counts as large, and somewhere to record the exception for the PM.

In a sentence, I can leave that judgment to the person or agent planning the release. A rigid schema can easily lose the exception, which may be the very thing I needed the agent to remember.

I like Geoffrey Hinton's comparison of language to Lego. The same small set of pieces can form a bridge, a spiral, a tower, or something peculiar to one situation. A note about Friday releases is a pretty mundane example, but it's the kind of thing I have to store all the time.

![Language shapes are memory shapes](https://zc277584121.github.io/images/understand-agent-memory/language-memory-shapes.png)

Markdown lets me keep the original wording and add structure where I have a use for it.

1. **Domain records.** Sales records, support tickets, medical events, and legal facts often need explicit fields and labels.
2. **Views for people.** A timeline, dashboard, or table can make it easier to inspect a long history.
3. **Relationships.** When the work involves many dependencies, it can help to extract triples or build a graph of the entities involved.

For the release preference, I'd keep the sentence in the file. If I later needed a calendar of planned releases, I'd build that view separately.

## Layer 4. Learning a skill from past work

An agent with a library of skills can usually find the one it needs. It reads a little metadata first, typically a name, a description, and the conditions for using it. Once it finds a match, it loads the full instructions. This is the same idea as progressive disclosure in a user interface.

I spend much more time writing those instructions and keeping them up to date.

![Skill discovery is solved, but creation and evolution still need a mechanism](https://zc277584121.github.io/images/understand-agent-memory/skill-discovery-gap.png)

When I write a skill by hand, I have to explain the background, specify when it should run, list the files to inspect, and describe how to check the result. Then I have to try it a few times to find the steps I forgot to mention.

![Manually describing a skill can require a long prompt](https://zc277584121.github.io/images/understand-agent-memory/skill-creator.png)

One way to improve a skill is to run several versions against an evaluation set and keep the one that scores best. That works if you have the tasks, test environments, and a reliable way to score each run. It's a lot to set up for a routine I perform every week.

For a repeated task, I already have a useful record of what works. Every time I release a package, debug the same service, or publish an article with an agent, the conversation captures part of the procedure. It also captures the places where I had to step in and correct it.

We use that history in MemSearch's `memory-to-skill` workflow.

### From the journal to a candidate skill

MemSearch scans the journals for workflows that recur across sessions. It drafts a skill for each promising one and saves it in a separate directory for review. If the release process changes, later journal entries can help revise the draft before anyone installs it.

I decide which drafts to install.

![Reviewing and installing a distilled skill](https://zc277584121.github.io/images/understand-agent-memory/memsearch-review-standard.gif)

I want that review step because the consequences of a mistake are different. A bad note might clutter a search result. A bad skill can run at the wrong time and carry out the wrong procedure.

This is the candidate MemSearch produced from those repeated release sessions I mentioned at the start.

![A distilled release skill candidate](https://zc277584121.github.io/images/understand-agent-memory/memsearch-candidate-skill.png)

Once I'd reviewed and installed it, I could invoke the skill the next time I cut a release. I no longer had to explain the steps from scratch. If I corrected one of those steps during a later release, that conversation would go into the journal too.

![The memory-to-skill loop](https://zc277584121.github.io/images/understand-agent-memory/memory-to-skill-loop.png)

The useful part for me is that the record of doing the work doubles as material for revising the instructions.

## Layer 4.5. Finding context across a team

There's a reason I hesitate to call this a fifth type of memory. A team's knowledge already lives in code repositories, design docs, Slack threads, issue trackers, meeting notes, and project specs. Those sources have different formats and ways of granting access.

For a particular task I might need one function, a few lines from an old discussion, and a note from my own journal. How does the agent find those pieces without my telling it where to look first?

A *context harness* lets an agent search and browse those sources through one interface. We're exploring that idea with [MFS](https://github.com/zilliztech/mfs).

![MFS architecture](https://zc277584121.github.io/images/understand-agent-memory/mfs-architecture.png)

MFS mounts each source as a file-like tree at a stable address. The agent can use skills to connect new sources, search across them, and open individual results.

Take a question like this one.

> What happens when our webhook retry fails?

The answer may be split across three places.

- The repository contains the retry logic.
- An old Slack thread explains why the team chose that behavior.
- My journal records what happened during a previous incident.

With a shared interface, the agent can follow the question from the code to the discussion and then check it against the incident. Otherwise I have to search each system separately and bring the pieces together myself.

## What I'd want the agent to remember

Think back to the Friday release. If I ask why we waited until Monday last time, I want the agent to find the conversation where we made that decision. If I ask when we usually ship, I want the rule with the exception intact. And when I ask it to prepare the next release, I want it to know the steps.

Those are three different requests I can make about the same afternoon's work. That's the distinction I'd start with when deciding what to store and how to retrieve it.

## References

1. CoALA paper, [Cognitive Architectures for Language Agents](https://arxiv.org/abs/2309.02427)
2. LangChain, [Memory for Agents](https://www.langchain.com/blog/memory-for-agents)
3. [MemSearch](https://github.com/zilliztech/memsearch)
4. [MFS](https://github.com/zilliztech/mfs)
