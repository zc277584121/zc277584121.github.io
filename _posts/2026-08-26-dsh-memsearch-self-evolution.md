---
layout: post
title: "How MemSearch Turns DSH Plugins into Agent Self-Evolution"
categories: AI-Agent
---

In DeepSeek Harness (DSH), "everything is a plugin." That includes the web interface, which turned out to be the part we most wanted to customize.

![The “Everything is a plugin” message on the DSH website](/images/dsh-memsearch/everything-is-a-plugin.png)

We've released a DSH plugin for MemSearch, the agent memory framework we've been building.

![MemSearch is now available for DSH](/images/dsh-memsearch/whats-new.png)

The plugin lets you pick up a discussion from last week, even if you started it in Claude Code or Codex. It can also spot a sequence of steps you keep repeating and draft a Skill for the next time you do the job.

MemSearch could already draft Skills. The problem was that the drafts sat in a directory you had to remember to check. In DSH we could put them right in the interface where you work, along with the history behind each suggestion.

To try it in the DSH web interface, run these two commands.

```bash
uv tool install "memsearch[onnx]"
dsh plugin --profile web add @zilliz/memsearch-dsh
```

## 1. Finding the reasons behind a decision

Once you've installed the plugin, keep working as usual. MemSearch records the history of your sessions in the background. When you come back to a topic, DSH can use semantic search to find earlier conversations about it, even if you describe it differently this time.

These are the kinds of questions I tend to ask a few months into a project.

> “I think I planned this feature before. What was the original idea?”

> “Why did we decide to use Postgres?”

The code will usually tell you which database the project uses. It's much less likely to tell you why the team picked it or what other options came up at the time. For that I'd want to find the original discussion, including what I was trying to do and what the agent suggested. Other open-source projects, such as MemPalace, take a similar approach to keeping that history.

![MemPalace](/images/dsh-memsearch/mempalace.png)

## 2. Picking up the same task in another agent

You can implement a feature in DSH, switch to Codex for a review, and ask Claude Code to write the end-to-end tests. Each agent can look up the decisions you made with the previous one.

![MemSearch shares memory across Claude Code, Codex, and DSH](/images/dsh-memsearch/cross-agent-shared-memory.png)

Install the MemSearch integration in each agent you use. DSH can then search the project history you've already accumulated in Claude Code, and Claude Code can find the work you did in DSH. There's no manual migration or sync step when you switch.

That matters to me when a new model or coding tool comes out. I can try it on a project I know well without first having to bring it up to speed by hand.

## 3. Turning repeated work into a Skill

In Claude Code, a plugin can add Skills, subagents, and hooks around the existing agent loop. DSH lets plugins replace the loop itself, along with the model, session handling, storage, orchestration, and parts of the UI.

That gives us a choice about where to put the review step for a Skill that MemSearch has drafted.

| Dimension | Claude Code | DeepSeek Harness (DSH) |
| --- | --- | --- |
| Product | Coding agent | Composable agent harness |
| Extension model | Adds extensions around the core agent loop | Everything is a plugin |
| Plugin scope | Skills, subagents, hooks, MCP | Models, tools, Skills, sessions, sandboxes, storage, agent loops, orchestration, UI |
| Agent loop | Part of Claude Code’s core harness | A replaceable plugin |
| Customization | Adds capabilities to an existing agent | Selects, replaces, and recomposes capabilities |

In our case, the first thing we wanted to change was how an agent learns a procedure from the person using it. What evidence should it collect before it suggests a change, and where should the person see that suggestion?

### What the plugin learns from project history

A single release tells us how you shipped one version. It takes a few more releases, along with the corrections you make as you go, to tell which steps you want the agent to repeat.

MemSearch keeps the daily history in the background. If you enable the optional summaries and scheduled jobs, it periodically updates two longer-lived files. `PROJECT.md` records the project's status, decisions, and risks. `USER.md` records your preferences and development habits.

MemSearch can also look for recurring workflows in the history and draft Skill files.

![MemSearch’s three memory layers: raw transcripts become episodic memory, which branches into semantic and procedural memory](/images/dsh-memsearch/visual-003-three-layer-memory.png)

Each of these three kinds of memory answers a different question.

| Layer | Question | Location |
| --- | --- | --- |
| **Episodic memory** | What happened yesterday? | Logs in `.memsearch/memory/*.md` |
| **Semantic memory** | What remains true over time? | `PROJECT.md` and `USER.md` |
| **Procedural memory** | How should this task be done? | `.memsearch/skill-candidates/` |

We call the process of turning a recurring workflow into a draft **Memory to Skill**. The files it produces follow the open Agent Skills standard.

Suppose you publish a package by updating the version number and changelog, running the build, and checking the installation in a clean environment. After that sequence shows up five or six times, MemSearch can draft a `release` Skill. Once you've reviewed and installed it, you can say "Publish a new version" and the agent can follow those steps.

Until then, the draft stays in `.memsearch/skill-candidates/`. I want a chance to check whether the agent has picked up a one-off workaround, hard-coded a particular remote, or copied a secret into the instructions. A mistake in a Skill can get repeated every time the agent runs it.

### Reviewing a draft in the Memory Dock

In other agents you can open the candidate directory yourself or ask a question like this one.

> “Have any new Skills been distilled?”

It's easy to forget to check. In DSH, we added a Memory Dock to the web interface. It shows the Skills waiting for review, the sessions they came from, and how often the pattern appeared.

![The MemSearch Memory Dock in DSH](/images/dsh-memsearch/dsh-memsearch-dock.jpg)

Click **Review** and the current task keeps running. On its next turn the agent reads the draft, checks it against the source material, and recommends whether to install it.

Only **Install** copies the file into the Skills directory that DSH loads. You can leave a candidate in the dock as long as you like.

![Reviewing a Memory to Skill candidate](/images/dsh-memsearch/memory-to-skill-review.jpg)

The next release gives MemSearch another example of how you use the procedure.

![The Memory to Skill closed loop: use the agent, accumulate memory, distill and review a Skill candidate, then install it](/images/dsh-memsearch/memory-to-skill-loop.png)

If you correct a step during that release, the correction becomes part of the history MemSearch can use to refine future drafts. You still decide which revisions to install. That's what we mean by **human-governed self-evolution** in this plugin.

Today the plugin proposes Skills. I'm curious how far the same review process could go in DSH. If I keep pausing a workflow at the same point to ask for a review, could the agent suggest adding a review stage there? It might also suggest a different preset or a change to how DSH coordinates the work.

We could explore those ideas with Cordis, the framework DSH uses to combine plugins in Creator Mode.

![Agent self-evolution](/images/dsh-memsearch/self-evolution.png)

For now, what I like most is being able to check a draft while the work is still fresh in my mind. I can look at the releases it came from and spot the workaround I only needed once.

## Related Links

- [MemSearch on GitHub](https://github.com/zilliztech/memsearch)
- [MemSearch plugin for DSH](https://zilliztech.github.io/memsearch/platforms/dsh/)
- [DeepSeek Harness website](https://deepseek.com/harness/en/)
- [DeepSeek Harness on GitHub](https://github.com/deepseek-ai/deepseek-harness)
- [DeepSeek Harness architecture](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/architecture.md)
- [Claude Code documentation](https://code.claude.com/docs/en/overview)
- [OpenAI Codex](https://openai.com/codex/)
- [MemPalace on GitHub](https://github.com/MemPalace/mempalace)
- [Agent Skills standard](https://agentskills.io/)
- [Cordis on GitHub](https://github.com/cordiverse/cordis)
- [Cordis paper: A Programming Paradigm for Spatiotemporal Composability](https://github.com/cordiverse/paper/blob/main/paper.pdf)
