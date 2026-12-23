---
layout: post
title: "Four Years of OpenAI, Anthropic, and the Road to Superintelligence"
categories: AI-Agent
---

Four years ago, at the end of 2022, AI for most people was just a chat window. You typed a question, waited for a few paragraphs of text, and went right back to doing the real work yourself.

Today, AI watches your screen in real time to operate your computer. It breaks through open problems in pure mathematics and complexity theory that touch the foundations of cryptography, while threatening jobs across almost every knowledge industry. For the first time, human habits can barely keep up with how fast it is moving.

Much of that momentum has been driven from the front by two labs: **OpenAI** and **Anthropic**. They set the pace on both capability and product direction, pushing each other through the breakthroughs that reshaped the wider industry.

🟢 **OpenAI** kept pushing how humans interact with machines, moving from the original chatbox and real-time voice to reasoning chains and live desktop control, and is now gearing up for a push into 3D and physical AI.

🟠 **Anthropic** built its momentum from software engineering and code, bringing sharp visual taste and repeatedly holding the top spot on the Artificial Analysis (AA) leaderboard, while pushing toward stronger intelligence and AI safety.

Using their releases side by side over these four years, you can feel the center of gravity shifting from typing prompts to handing over real work, across four distinct stages.

---

## 💬 Year One (2023): Trapped Inside the Chatbox

![Year One Timeline: 2022–2023 OpenAI and Anthropic Releases](https://zc277584121.github.io/images/four-years-openai-anthropic/timeline_year1_2023.png)

Looking back, 2023 feels remarkably simple. When ChatGPT launched on GPT-3.5 in November 2022, a blank text box could summarize messy notes, write boilerplate code, and answer general questions. The `gpt-3.5-turbo` API followed on March 1, 2023. Two weeks later, on March 14, `GPT-4` arrived and turned a weekend curiosity into a daily habit.

Anyone who wrote code or worked with documents that spring remembers the routine. You copied an error log or a chunk of spreadsheet data, pasted it into a browser tab, waited for tokens to stream down the screen, copied the answer back out, and tested whether it worked. `GPT-4V` added image understanding in September, and `GPT-4 Turbo` paired a 128K context window with `Custom GPTs` in November.

Anthropic spent 2023 laying its foundation. `Claude 1` and `Claude Instant` appeared on the exact same day as GPT-4, followed by `Claude 2` in July and `Claude 2.1` in November. While OpenAI chased broad versatility, Anthropic bet early on long memory: 100K tokens, then 200K. For the first time, you could drop an entire technical report or small repository into one prompt without chopping it into pieces.

Still, for most of us, year one played out inside the chatbox. We had to carry the answers back into the tools where we worked.

---

## 🧠 Year Two (2024): Seeing, Thinking, and Growing Hands

![Year Two Timeline: 2024 OpenAI and Anthropic Releases](https://zc277584121.github.io/images/four-years-openai-anthropic/timeline_year2_2024.png)

In 2024, both labs started pushing past the chatbox from opposite directions.

🎥 **Perception and live interfaces:** OpenAI pushed multimodal input and output first. February brought the preview of `Sora`, generating 60-second video clips with convincing physical consistency. Then in May came `GPT-4o` (followed by `GPT-4o mini` in July), unifying text, vision, and real-time voice in a single low-latency model that sounded natural on a voice call. Native image generation arrived on GPT-4o in March 2025, sparking a global wave of Studio Ghibli-style photo remixes.

🪟 **Winning over engineers:** Anthropic responded in March and June. The `Claude 3` family (`Opus`, `Sonnet`, and `Haiku`) gave GPT-4 a real peer. Three months later, `Claude 3.5 Sonnet` shipped alongside `Artifacts`. When you asked for a React component, a diagram, or a structured draft, Claude opened a live preview pane right next to the chat. On developer forums that summer, people kept telling the same story: they opened ChatGPT out of habit, tried Claude 3.5 Sonnet on one stubborn bug, and stayed.

⏳ **The autumn turn toward thinking:** On September 12, 2024, OpenAI released `o1-preview` and `o1-mini`, followed by the stable `o1` release and an `o3` preview in December. For the first time, a mainstream model paused before answering. Seeing the app pause to think for 25 seconds felt odd at first, almost as if the page had frozen. When the answer finally appeared on a thorny system design problem or math proof, you realized the model had spotted and corrected its own mistakes mid-thought. Intelligence could now scale by spending compute at inference time, alongside scaling pre-training.

🔌 **Hands and universal plugs:** That fall, Anthropic answered with two releases that shaped everything to come. In October, an upgraded `Claude 3.5 Sonnet (v2)` introduced `Computer Use` in public beta, letting the model inspect screenshots, move a cursor, and click buttons on a desktop. In November (right alongside `Claude 3.5 Haiku`), Anthropic open-sourced the **Model Context Protocol (MCP)**. At launch, MCP looked like dry backend plumbing. Within a year, it became the standard connector across the industry, replacing custom glue code for databases, APIs, and local developer tools.

---

## 🛠️ Year Three (2025): Walking Out of the Browser

![Year Three Timeline: 2025 OpenAI and Anthropic Releases](https://zc277584121.github.io/images/four-years-openai-anthropic/timeline_year3_2025.png)

If 2024 proved models could think and reach external tools, 2025 moved them out of the browser tab altogether.

In January and February, OpenAI rolled out `Operator` (an autonomous web-clicking agent), `o3-mini`, `Deep Research` (an o3-powered agent built to spend minutes reading dozens of sources), and `GPT-4.5` (codenamed Orion). On February 24, Anthropic shipped `Claude 3.7 Sonnet`, its first hybrid model with toggleable extended thinking, paired with a research preview called `Claude Code`.

⌨️ **Moving into the terminal:** `Claude Code` changed daily work for engineers more visibly than almost any release that year. It lived directly inside the terminal. You pointed it at a messy repository, asked it to refactor an authentication flow or trace a race condition, and watched it search files, edit code, run the test suite, read the failure log, and fix its own mistake before handing you a clean diff.

OpenAI pushed hard on the same front. On April 14, OpenAI released the 1M-context `GPT-4.1` family (`4.1`, `mini`, and `nano`). Two days later, it released `o3`, `o4-mini`, and the open-source [Codex CLI](https://openai.com/index/introducing-o3-and-o4-mini/). In May, OpenAI launched [Codex](https://openai.com/index/introducing-codex/), a cloud software engineering agent powered by a coding-tuned version of o3 that could follow repository instructions in `AGENTS.md`. By July, `ChatGPT Agent` merged Operator's browser control, Deep Research, and a virtual terminal into one workspace.

🧩 **Hardening models and repeatable skills:** Flagship models evolved around these agent loops too. In May, Anthropic's `Claude 4` (`Opus 4` and `Sonnet 4`) sharpened multi-step tool reliability, kicking off rapid releases through `Opus 4.1`, `Sonnet 4.5` (with the Claude Agent SDK), `Haiku 4.5`, and `Opus 4.5`. Late in 2025, Anthropic also opened the **Agent Skills (`SKILL.md`)** specification, packaging repeatable workflows into simple folders of instructions and scripts.

🔀 **Simplifying the model picker:** OpenAI spent late 2025 consolidating its sprawling lineup. After releasing open-weight reasoning models `gpt-oss` (`120b` and `20b` under Apache 2.0) on August 5, OpenAI launched `GPT-5` on August 7. Its biggest relief for everyday users was an internal router that automatically switched between quick replies and deep thinking, sparing people from manually choosing between `4o`, `o3`, and `4.1`. `Sora 2` brought synchronized native audio to video generation in September, while `GPT-5.1` and `GPT-5.2` (plus `GPT-5.2-Codex`) closed the year with stronger professional document and coding performance.

By December 2025, power users treated AI as a junior teammate with shell access.

---

## ⚡ Year Four (2026): Superintelligence Emerges

![Year Four Timeline: 2026 OpenAI and Anthropic Releases](https://zc277584121.github.io/images/four-years-openai-anthropic/timeline_year4_2026.png)

In 2026, AI crossed a clear threshold. Across autonomous coding, parallel sub-agents, real-time desktop control, and frontier mathematics, both labs delivered capabilities that began to surpass human specialists.

📂 **Bringing agents to non-coders:** Anthropic started the year on January 12 with `Claude Cowork`. If Claude Code locked agent power inside the command line, Cowork brought that same local-folder execution to a clean desktop interface. Analysts, marketers, and operations teams could point Claude at a folder and let it organize files, merge spreadsheets, and draft documents inside a sandbox. In February, `Claude Opus 4.6` introduced multi-agent teams, and `Claude Sonnet 4.6` brought a 1M-context beta and strong desktop navigation marks to everyday users.

OpenAI answered through spring and summer with `GPT-5.3-Codex` (and `5.3 Instant`), [GPT-5.4](https://openai.com/index/introducing-gpt-5-4/) (with up to 1M tokens of context), `GPT-5.5`, and `GPT-5.6`, which introduced the `Sol`, `Terra`, and `Luna` tier structure.

🚀 **The summer and autumn generation jump:** In June, Anthropic added a higher tier above Opus by launching `Claude Mythos 5` (for restricted high-security research after an April preview) alongside `Claude Fable 5`, a heavily safeguarded public tier that set new records on coding benchmarks such as SWE-bench. `Claude Sonnet 5` arrived on June 30, followed by `Claude Opus 5` on July 24 as the new default on Claude Max. In September, Anthropic shipped `Fable 5.1` and [Opus 5.5](https://www.anthropic.com/claude-opus-5-5). In Anthropic’s tests, Opus 5.5 cost roughly 40 percent less to run than Opus 5 on typical workloads. `Haiku 5.5` followed in October and `Mythos / Fable 5.2` in November.

OpenAI responded on September 3 with `GPT-6 Astra`, followed by `GPT-6 Sol` and `GPT-6 Luna` on September 22 and autumn updates across `GPT-6.1` and `6.2`. OpenAI trained GPT-6 Astra to [delegate work to parallel sub-agents](https://developers.openai.com/api/docs/guides/latest-model?model=gpt-6-astra), so several workers could tackle different parts of a complex request at once. Each tier took a clear role: `Astra` for deep reasoning and architecture, `Sol` for everyday tasks, `Terra` for visual speed, and `Luna` for high-volume workloads.

🧮 **Crossing into frontier mathematics and science:** Then came the moment in late November that shook even skeptics who still dismissed LLMs as fancy autocomplete. On November 20, 2026, Anthropic number theorist Levent Alpöge published a [formal proof of the Riemann Hypothesis and its generalization for Dirichlet L-functions](https://github.com/leanprover-community/riemann-hypothesis) developed alongside an internal research version of Claude. One day later, after independent checks, the Lean and Mathlib communities [certified the statement and proof of the Riemann Hypothesis](https://leanprover-community.github.io/blog/posts/riemann-hypothesis/). Days later, Anthropic followed with a 70-page paper and Lean 4 formalization from Claude proposing a solution to Valiant's nearly 50-year-old complexity conjecture (`VP ≠ VNP`), alongside concurrent complexity-theory breakthroughs from OpenAI.

Not long ago, people joked that LLMs could not even count the `r`s in `strawberry`. By late 2026, AI had moved past Olympiad contests into solving open problems at the edge of pure mathematics.

🔐 **Shaking classical cryptography and rethinking security limits:** Those mathematical leaps quickly spilled into cybersecurity. In December 2026, OpenAI and Anthropic issued a rare [joint statement](https://openai.com/index/joint-statement-recent-advances-cryptography/) revealing that internal tests of unreleased frontier models had independently uncovered mathematical weaknesses in classical internet cryptography protocols. Although finalized post-quantum standards remained intact, major tech platforms moved to accelerate full post-quantum cryptography migrations toward 2027.

That disclosure also forced a sharper debate over how frontier models should be restricted. Labs added safeguards to block offensive cryptanalysis and kept autonomous vulnerability models like `Claude Mythos` and OpenAI's `GPT-6.2 Cyber` (released December 21) behind vetted verification programs. At the same time, security teams and scientists pushed back against blanket refusals that hampered legitimate mathematical research and defensive auditing, prompting labs to relax everyday defensive guardrails while gating extreme offensive power.

⚡ **Closing the year in December:** On December 11, 2026, OpenAI released **[GPT-6.3 Astra](https://openai.com/index/introducing-gpt-6-3-astra/)**, pushing long-horizon autonomy and multimodal perception to a new level. Carrying over a 1M-token class window (roughly 1.05M total tokens), Astra processes raw sound and video natively as tokens rather than relying on separate transcription or frame-splitting pipelines, hitting 90.6 percent on hour-long LVBench video understanding. It also scored 89.6 percent on cross-language code migration. Even more striking for engineers and researchers was its **Persistent Mode** inside Codex, which lets Astra spend hours, sometimes more than a day, on a single task. Given up to 24 hours per problem, it scored 78.5 percent on OpenAI’s set of math research problems that were open when first posed.

Three days later, on December 14, OpenAI launched **Skydive** inside the ChatGPT desktop app (initially on macOS and expanding shortly after to Windows), powered by `GPT-6.1 Terra`. Anyone who tried early Computer Use tools in 2024 or 2025 remembered the frustration of watching an agent capture a screenshot, pause for three seconds, miss a button by a few pixels, and repeat. Skydive replaced that slow screenshot loop with a continuous live video feed of the screen paired with raw audio tokens. It reacts to loading spinners, pop-ups, and system cues in real time, and can even draw annotations directly on screen or pause whenever you move the mouse or press Escape. In [OpenAI’s tests](https://openai.com/index/meet-skydive/), Skydive responded to new information on screen 17 to 26 times faster than the same model using ChatGPT’s earlier computer controls.

One week later, on December 21, 2026, Anthropic closed out the year with **Claude Opus 5.6** and **Claude Sonnet 5.6** (making Sonnet 5.6 the default free model), tightening its edge in production coding reliability, front-end design taste, and spatial visual self-verification.

---

## 🧭 Looking Ahead: Where the Two Giants Point Next

Over four years, OpenAI and Anthropic arrived at a shared destination from two different angles. OpenAI kept widening what AI can perceive and touch, moving from text and voice to live desktop video streams, 3D spatial modeling, and physical AI. Anthropic kept raising the ceiling on depth and reliability, pairing top-tier software engineering and visual taste with formal verification, frontier science, and gated safety architecture.

Together, those trajectories point straight into year five. The competition is shifting away from who owns the smartest chat window toward who controls real-world execution and trusted verification. That shift carries clear consequences for software, work, and society.

🔍 **1. Verification becomes the scarcest link, and humans become the bottleneck.** Generating massive codebases or sprawling formal proofs now takes minutes, while checking whether they actually hold takes days or weeks. Human attention has turned into the slowest part of the loop. The most critical infrastructure in 2027 will be automated verifiers, formal checkers, and adversarial review systems capable of catching subtle failures before humans miss them.

🤝 **2. Digital intellectual moats collapse, raising the value of physical presence and real human networks.** Once high-level coding, drafting, and analysis become cheap and abundant on screens, purely intellectual barriers lose much of their protection. What grows harder to replicate is real-world execution, face-to-face credibility, and the trust embedded in genuine human social networks. Influence shifts toward people who can mobilize teams, take real accountability, and move things in the physical world.

🛡️ **3. Cybersecurity becomes existential infrastructure.** As AI uncovers zero-day flaws and weakens long-standing cryptographic assumptions faster than legacy patching cycles can keep up, security stops being a back-office compliance check. Post-quantum migration, identity verification, and defensive automation turn into survival requirements for every software platform, enterprise, and public institution.

🤖 **4. The next major era moves into robotics and the physical world.** Digital intelligence has largely proved itself inside text, code, and screens. The next multi-year wave belongs to embodied AI: robots that pair frontier reasoning and spatial vision with real-world dexterity across factories, logistics, medicine, and daily life. When intelligence finally gets legs and hands outside the monitor, the transformation of the past four years on screens will look like the warm-up.
