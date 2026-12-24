---
layout: post
title: "MCP Is Being Abandoned: How Fast Can a 'Standard' Die?"
categories: AI-Coding
---

In mid-March, Perplexity CTO Denis Yarats told the audience at Ask 2026 that his team was moving away from MCP for internal tools and going back to REST APIs and CLIs.

![Morgan relaying Perplexity CTO's announcement to drop MCP](https://zc277584121.github.io/images/mcp-vs-skills/morgan-perplexity-drops-mcp.png)

The room barely reacted. YC CEO Garry Tan wrote "MCP sucks honestly" when he shared the clip on social media. His complaints were about context use and authentication. He said he'd written a CLI wrapper in 30 minutes to replace it.

![Garry Tan publicly criticizing MCP on X](https://zc277584121.github.io/images/mcp-vs-skills/garry-tan-mcp-sucks-tweet.png)

A year earlier, when the number of MCP servers seemed to double every week, I'd have had a hard time imagining that reaction. A common way to connect tools to AI applications seemed like exactly what we needed. I'd even built an MCP server myself.

I began to question whether I needed MCP for every integration once I saw how much context those tools used.

## The cost of loading every tool at startup

In one measurement, three servers covering GitHub, Playwright, and an IDE integration took up 143K tokens in tool definitions. That's roughly 72% of a 200K-token context window. The agent had less than 30% left before it even started work.

I worry as much about the choices the model has to make as I do about the token bill. Give it 100 tool schemas up front and it has to pick its next move with all 100 in view.

![MCP vs Skills context window usage comparison](https://zc277584121.github.io/images/mcp-vs-skills/context-window-mcp-vs-skills.png)

Researchers call this effect "context rot." In the results above, tool selection accuracy fell from 43% to below 14% as the number of tools grew.

The setup I'm talking about loads every tool description into the session at startup. You pay the context cost of a tool even if the agent never calls it.

What I like about Skills is how little I have to load at first. The agent sees each Skill's name, a short description, and the conditions for using it. That can take a few dozen tokens. It reads the full instructions only after it decides the Skill is relevant.

This is called progressive disclosure. With a handful of tools I wouldn't spend much time thinking about it. With a hundred, the difference is hard to miss.

## What a tool signature leaves out

MCP gives a client a consistent way to discover a tool, invoke it, and get a result back. When I write a tool for an agent, I often need to tell it a few more things.

### Discovering the next command

A flat list of function signatures tells the agent very little about where it is in a workflow or which options it should explore next.

Consider `git`. I can ask for `--help`, find the subcommand I need, and then read just its options. An agent working on `git log` can do the same without carrying the full documentation for `git commit` and `git push` in its context.

![MCP flat tool space vs CLI + Skills hierarchical structure](https://zc277584121.github.io/images/mcp-vs-skills/flat-tools-vs-cli-subcommands.png)

### Knowing what to do when a call fails

Suppose a command fails. Should the agent try again, check a prerequisite, or stop and tell me? A function signature rarely answers that question.

A Skill gives me a place to write down that procedure in Markdown. I can tell the agent when to start, what to check before making the call, which errors it can recover from, and when I want to hear about them.

![Passive tools vs active skills: two agent collaboration models](https://zc277584121.github.io/images/mcp-vs-skills/flat-mcp-vs-hierarchical-skills.png)

### Filtering results with the agent's own model

This one hits close to home. Six months ago, we built the claude-context MCP project to provide contextual code retrieval for Claude Code. When a user asked a question, MCP retrieved relevant conversation fragments from a Milvus vector database and fed them back into the context.

Once the feature was working, the problem became obvious: out of the top 10 retrieved results, maybe 3 were actually useful. The other 7 were noise. Without filtering, dumping everything back to the outer agent hurt response quality — sometimes the irrelevant history fragments actively misled it.

I tried reranking inside the server. The small models I tried made too many mistakes, and a threshold of 0.7 might work for one query while another needed 0.8. I could have used a larger model, but our server ran in a separate process with no direct access to the agent's model. I'd have to set up another client, manage another API key, and write the code to call it.

I already had a model capable of judging the results. It was running the agent. Could I let it look through the candidates without putting all of them into the main conversation?

![MCP needs separate LLM vs Skills reuse the agent's own LLM](https://zc277584121.github.io/images/mcp-vs-skills/llm-reuse-mcp-vs-skills.png)

With a Skill I could describe a short procedure. Run a vector search, look at the top 10 hits, and decide which ones are worth keeping. The agent can make that judgment with the model it already uses.

We ended up doing this in the MemSearch extension for Claude Code. The memory recall Skill runs in a dedicated subagent. It starts with a vector search, expands the promising hits, and can go back to the raw conversation if the details are still unclear. Only the passages the subagent selects go back to the main conversation.

![memsearch three-layer progressive recall flow](https://zc277584121.github.io/images/mcp-vs-skills/memsearch-progressive-recall-flow.png)

I hadn't minded the process boundary when the server was reading or writing records. I cared about it a lot once I wanted the agent to make decisions halfway through a search. Moving those decisions into a Skill let me keep the retrieval code simple.

## Where I'd still use MCP

Two comments near the top of a Hacker News thread titled "When does MCP make sense vs CLI?" caught my eye. One said "CLI tools are like precision instruments" and the other said "CLIs also feel snappier than MCPs."

MCP has been donated to the Linux Foundation. With over 10,000 active servers and 97 million SDK downloads a month, there's a lot of working software behind it.

I think the best argument for keeping both interfaces is that a Skill describes a procedure and MCP gives the agent access to the tools that carry it out.

![Abhay Bhargav: Skills are recipes, MCP is tools](https://zc277584121.github.io/images/mcp-vs-skills/abhay-skills-recipe-mcp-tools.png)

My next question is whether I need a server to give the agent that access. For tools on my own machine, I usually don't.

The local setup most developers encounter uses MCP over stdio. That's where I've had the most trouble with communication between processes, keeping environments straight, and fitting tool descriptions into the context window. If there's already a good CLI, I'd start there.

![MCP's two faces: local stdio mode vs enterprise HTTP mode](https://zc277584121.github.io/images/mcp-vs-skills/mcp-stdio-vs-http-comparison.png)

I'd make a different choice for a shared platform over HTTP. A team may want one place to manage permissions, authenticate users with OAuth, and collect logs and telemetry. It's a lot of work to do that consistently across a collection of independent CLIs.

That's why the word "internally" matters in Yarats's comment. My reading is that Perplexity was pulling back mainly on stdio for internal tools. You lose that distinction in a headline like "Perplexity drops MCP."

I still remember why people adopted MCP so quickly. Each AI application used to need its own integration with each tool. Giving them a common interface saved real engineering work. I expect that to keep mattering most to teams that have to manage access across many users and applications.

## How I'd expose a new tool

For everyday local operations, I'd give the agent a CLI it can explore with `--help`. For calls to an external service, I'd use its REST API. I'd put the procedure, including the parts that need judgment, in a Skill.

The conventions for sharing Skills are still evolving. What I'd keep even if the format changed is the ability to load instructions a little at a time.

For our memory search, I wanted the agent to decide which 3 of the 10 results belonged in the conversation. Letting a subagent do the reading meant the other 7 never had to take up space in the main session.
