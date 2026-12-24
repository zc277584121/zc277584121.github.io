---
layout: post
title: "Four Years of OpenAI, Anthropic, and the Road to Superintelligence"
categories: AI-Agent
---

When I started using ChatGPT four years ago, at the end of 2022, I did a lot of copying and pasting. I'd take a problem from my editor to a chat window, wait for a few paragraphs of advice, and carry the answer back to the editor to see if it worked.

Today an AI can watch a live feed of your screen and operate the computer alongside you. Models have also made progress on open problems in pure mathematics and complexity theory that touch the foundations of cryptography. Across much of the knowledge economy, people are trying to work out which parts of their jobs they'll still be doing a few years from now.

I've followed **OpenAI** and **Anthropic** especially closely. Using their products side by side, I've often found that a release from one changed what I expected from the other.

🟢 With **OpenAI**, the changes I noticed first were in how I interacted with the model. I went from typing to talking, waiting while a model worked through a problem, and eventually sharing a live view of my desktop. OpenAI is now turning more of its attention to 3D and physical AI.

🟠 With **Anthropic**, I kept coming back for the coding tools and Claude's eye for layout and typography. Its models repeatedly topped the Artificial Analysis (AA) leaderboard as the lab worked on both capabilities and safety.

When I think back over those four years, I can usually place a release by remembering how much of the work I still had to do myself.

***

## 💬 Year One (2023): Life in a chat window

![Year One Timeline: 2022–2023 OpenAI and Anthropic Releases](https://zc277584121.github.io/images/four-years-openai-anthropic/timeline_year1_2023.png)

ChatGPT launched on GPT-3.5 in November 2022. I could give it a page of messy notes to summarize, ask it to write boilerplate code, or use it for general questions. The `gpt-3.5-turbo` API followed on March 1, 2023. Two weeks later, on March 14, `GPT-4` arrived. That's when using ChatGPT became a daily habit for me.

That spring, the routine was much the same whether you were working with an error log or a spreadsheet. Paste a piece into the browser, watch the answer stream in, and try it out in the original application. In September, `GPT-4V` let you send an image too. November brought `GPT-4 Turbo` with a 128K context window, along with `Custom GPTs`.

Anthropic released `Claude 1` and `Claude Instant` on the same day as GPT-4, followed by `Claude 2` in July and `Claude 2.1` in November. What drew me to Claude was the context window. At 100K tokens and later 200K, I could fit an entire technical report or a small repository into a single prompt.

By December I was copying much bigger things into the chat window. I was still the one copying the answers back out.

***

## 🧠 Year Two (2024): Beyond the chat window

![Year Two Timeline: 2024 OpenAI and Anthropic Releases](https://zc277584121.github.io/images/four-years-openai-anthropic/timeline_year2_2024.png)

In 2024 I started to notice how much the interface mattered, even when I was asking the same questions.

OpenAI previewed `Sora` in February. It could generate 60-second clips in which objects moved and interacted surprisingly convincingly. In May, `GPT-4o` brought text, vision, and real-time voice together in a model that responded quickly enough for a natural conversation. `GPT-4o mini` followed in July. GPT-4o would get native image generation in March 2025, when Studio Ghibli-style photo remixes seemed to turn up everywhere.

Anthropic released the `Claude 3` family (`Opus`, `Sonnet`, and `Haiku`) in March, giving GPT-4 some serious competition. Three months later, `Claude 3.5 Sonnet` shipped with `Artifacts`. Ask for a React component, a diagram, or a draft and a live preview opened next to the chat. On developer forums that summer I kept seeing variations on the same story. Someone opened ChatGPT out of habit, tried Claude 3.5 Sonnet on a stubborn bug, and stayed.

On September 12, 2024, OpenAI released `o1-preview` and `o1-mini`. I remember how strange it felt to wait 25 seconds for an answer. At first it was hard to tell whether the page had frozen. On a difficult system design question or proof, the model could use that time to catch and correct mistakes before replying. Spending more compute at inference time had become another way to improve results alongside pretraining. December brought the stable `o1` release and a preview of `o3`.

Anthropic gave Claude a way to act on what it saw. In October, `Claude 3.5 Sonnet (v2)` introduced `Computer Use` in public beta. It could inspect a screenshot, move the cursor, and click a button. November brought `Claude 3.5 Haiku` and the open-source **Model Context Protocol (MCP)**. At first a common interface for databases, APIs, and local developer tools seemed like a fairly minor backend change. Within a year it had replaced a lot of the custom integration code developers used to write.

***

## 🛠️ Year Three (2025): Moving into the terminal

![Year Three Timeline: 2025 OpenAI and Anthropic Releases](https://zc277584121.github.io/images/four-years-openai-anthropic/timeline_year3_2025.png)

By 2025 I was spending more time with coding agents in the terminal. I could finally leave the error log where it was.

In January and February, OpenAI released `Operator`, an agent that could navigate the web, along with `o3-mini`, `Deep Research`, and `GPT-4.5` (codenamed Orion). Deep Research used o3 to spend several minutes reading dozens of sources for a single report.

On February 24, Anthropic shipped `Claude 3.7 Sonnet`, its first hybrid model with an option to turn on extended thinking. Alongside it came a research preview called `Claude Code`.

For my daily work, that preview mattered more than almost anything else released that year. I could open a terminal in a messy repository and ask Claude Code to refactor an authentication flow or track down a race condition. It could search the files, make an edit, run the tests, read the failure log, and try again. By the time I got involved, I often had a diff to review.

On April 14, OpenAI released the `GPT-4.1` family (`4.1`, `mini`, and `nano`) with a 1M-token context window. Two days later came `o3`, `o4-mini`, and the open-source [Codex CLI](https://openai.com/index/introducing-o3-and-o4-mini/). In May, OpenAI launched [Codex](https://openai.com/index/introducing-codex/), a cloud software engineering agent based on a version of o3 tuned for coding. It could read a repository's instructions from `AGENTS.md`. By July, `ChatGPT Agent` had brought Operator's browser controls, Deep Research, and a virtual terminal into one workspace.

Anthropic's `Claude 4` models (`Opus 4` and `Sonnet 4`) arrived in May and got better at using tools over a sequence of steps. `Opus 4.1`, `Sonnet 4.5` (with the Claude Agent SDK), `Haiku 4.5`, and `Opus 4.5` followed. Late in 2025, Anthropic opened the **Agent Skills (`SKILL.md`)** specification. Developers could now share a routine they wanted an agent to follow by packaging the instructions and scripts in a folder.

OpenAI released the open-weight reasoning models `gpt-oss` (`120b` and `20b` under Apache 2.0) on August 5, and `GPT-5` on August 7. What I appreciated about GPT-5 was how rarely I had to think about the model picker. An internal router chose between a quick reply and a longer reasoning pass. I used to have to decide for myself whether a question called for `4o`, `o3`, or `4.1`.

`Sora 2` added synchronized audio to generated video in September. `GPT-5.1`, `GPT-5.2`, and `GPT-5.2-Codex` closed the year with improvements in document work and coding.

By December 2025, some of us were working with an agent much as we would with a junior teammate who had shell access.

***

## ⚡ Year Four (2026): The case for superintelligence

![Year Four Timeline: 2026 OpenAI and Anthropic Releases](https://zc277584121.github.io/images/four-years-openai-anthropic/timeline_year4_2026.png)

In 2026, agents could spend hours on a coding task, divide the work among several subagents, and respond to changes on a live desktop. On some tasks, including problems in mathematics, I began to think we were seeing results beyond what individual specialists could do.

On January 12, Anthropic brought the ability to work in local folders to a desktop interface with `Claude Cowork`. An analyst could point Claude at a folder and have it organize files, merge spreadsheets, and draft documents in a sandbox. Marketing and operations teams could use it without opening a terminal.

In February, `Claude Opus 4.6` introduced multi-agent teams. `Claude Sonnet 4.6` brought a 1M-token context window in beta and scored well on desktop navigation tasks.

OpenAI's spring and summer releases included `GPT-5.3-Codex` and `5.3 Instant`, [GPT-5.4](https://openai.com/index/introducing-gpt-5-4/) with up to 1M tokens of context, `GPT-5.5`, and `GPT-5.6`. The last of these introduced the `Sol`, `Terra`, and `Luna` tiers.

In June, Anthropic added a tier above Opus. After an April preview, it released `Claude Mythos 5` for restricted high-security research. The public model, `Claude Fable 5`, came with extensive safeguards and set records on coding benchmarks including SWE-bench. `Claude Sonnet 5` arrived on June 30. `Claude Opus 5` became the default on Claude Max on July 24.

September brought `Fable 5.1` and [Opus 5.5](https://www.anthropic.com/claude-opus-5-5). In Anthropic's tests, Opus 5.5 cost roughly 40 percent less to run than Opus 5 on typical workloads. `Haiku 5.5` followed in October and `Mythos / Fable 5.2` in November.

OpenAI released `GPT-6 Astra` on September 3, followed by `GPT-6 Sol` and `GPT-6 Luna` on September 22 and updates to `GPT-6.1` and `6.2` in the fall. OpenAI trained GPT-6 Astra to [delegate work to parallel sub-agents](https://developers.openai.com/api/docs/guides/latest-model?model=gpt-6-astra), so several agents could work on different parts of the same request at once. The intended uses varied by tier. `Astra` handled deep reasoning and architecture, `Sol` everyday tasks, `Terra` visual work that needed a fast response, and `Luna` high-volume workloads.

The results that gave me the most pause came in late November. On November 20, 2026, Anthropic number theorist Levent Alpöge published a [formal proof of the Riemann Hypothesis and its generalization for Dirichlet L-functions](https://github.com/leanprover-community/riemann-hypothesis) developed alongside an internal research version of Claude. One day later, after independent checks, the Lean and Mathlib communities [certified the statement and proof of the Riemann Hypothesis](https://leanprover-community.github.io/blog/posts/riemann-hypothesis/). Days later, Anthropic followed with a 70-page paper and Lean 4 formalization from Claude proposing a solution to Valiant's nearly 50-year-old complexity conjecture (`VP ≠ VNP`), alongside concurrent complexity-theory breakthroughs from OpenAI.

I kept thinking of the old joke about asking a model to count the `r`s in `strawberry`. Even Olympiad problems, which had seemed so difficult a short time earlier, were a long way from an open question in pure mathematics.

In December 2026, OpenAI and Anthropic issued a rare [joint statement](https://openai.com/index/joint-statement-recent-advances-cryptography/) revealing that internal tests of unreleased frontier models had independently uncovered mathematical weaknesses in classical internet cryptography protocols. Although finalized post-quantum standards remained intact, major tech platforms moved to accelerate full post-quantum cryptography migrations toward 2027.

That disclosure also forced a sharper debate over how frontier models should be restricted. Labs added safeguards to block offensive cryptanalysis and kept autonomous vulnerability models like `Claude Mythos` and OpenAI's `GPT-6.2 Cyber` (released December 21) behind vetted verification programs. At the same time, security teams and scientists pushed back against blanket refusals that hampered legitimate mathematical research and defensive auditing, prompting labs to relax everyday defensive guardrails while gating extreme offensive power.

On December 11, 2026, OpenAI released **[GPT-6.3 Astra](https://openai.com/index/introducing-gpt-6-3-astra/)**. What caught my attention was **Persistent Mode** in Codex. Astra could work on a single task for hours, sometimes longer than a day. Given up to 24 hours per problem, it scored 78.5 percent on OpenAI's set of math research problems that were open when first posed.

Astra kept a context window of about 1.05M tokens and could process raw audio and video as tokens directly, without a separate transcription or frame-splitting pipeline. It scored 90.6 percent on hour-long video understanding in LVBench and 89.6 percent on cross-language code migration.

Three days later, on December 14, OpenAI launched **Skydive** in the ChatGPT desktop app, first on macOS and shortly afterward on Windows. It ran on `GPT-6.1 Terra`.

If you tried desktop agents in 2024 or 2025, you might remember waiting three seconds for a screenshot, watching the cursor miss a button by a few pixels, and waiting for another screenshot. Skydive used a continuous video feed of the screen and raw audio tokens. It could react to a loading spinner or a pop-up, draw on the screen, and pause when you moved the mouse or pressed Escape. In [OpenAI's tests](https://openai.com/index/meet-skydive/), Skydive responded to new information on screen 17 to 26 times faster than the same model using ChatGPT's earlier computer controls.

On December 21, 2026, Anthropic released **Claude Opus 5.6** and **Claude Sonnet 5.6**. Sonnet 5.6 became the default free model. The new models wrote more reliable production code, produced better front-end layouts, and could spot more mistakes in the way they positioned elements on screen.

***

## 🧭 What I'm watching in 2027

Looking back, I tend to remember OpenAI releases by what I could show the model, from a few lines of text to a live view of my desktop. With Anthropic, I think about how much of a job I could hand over to Claude in a repository. Both labs now have agents that can work for long stretches on their own. That leaves me with a different problem. How much of the result can I check in the time I have?

**Review time** already matters more to me than the speed of the first draft. An agent can generate a large patch or a long proof in minutes. A careful review might take days or weeks. I'd expect automated verification, formal checkers, and independent attempts to find errors to take up a much larger share of the engineering effort in 2027.

**Personal relationships** may matter more too. As drafting, coding, and analysis get cheaper, I think there's more value in being able to get a team together, earn someone's trust face to face, and take responsibility for what happens after a decision.

For **security teams**, the question is how quickly software platforms, businesses, and public institutions can update their systems. I expect post-quantum migration, identity checks, and automated defenses to become a much larger part of that work.

I'm also curious how much of this progress carries over to **robotics**. A robot in a factory, a warehouse, a hospital, or a home needs to combine spatial vision and reasoning with the dexterity to handle real objects. I suspect that's where we'll see the biggest changes over the next few years.

Four years ago, I was the one moving text between a chat window and an editor. I wonder how much of the next four I'll spend checking the work an agent did while I was away.
