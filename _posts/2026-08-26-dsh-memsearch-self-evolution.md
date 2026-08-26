---
layout: post
title: "DSH 的「一切皆插件」，被我们用成了 Agent 的自进化"
categories: AI-Agent
---

DeepSeek Harness(DSH) 的口号，大家都有所了解，一切皆插件。

![DSH 官方页 Everything is a plugin](/images/dsh-memsearch/everything-is-a-plugin.png)

我们一直在做的 Agent 记忆框架 MemSearch，现在也正式接入 DSH 插件了。

![MemSearch 接入 DSH 插件](/images/dsh-memsearch/whats-new.png)

它能给 DSH 带来三个非常实用的能力：

第一，**永久记忆**。今后，你使用 DSH 时，跨天、跨会话，你做过的事、下过的决策，都会沉淀成持久化记忆，不再跟着聊天窗口清零。

第二，**跨 Agent 共享记忆**。同一份记忆，在 Claude Code、Codex、DSH 之间自然流动。也就是说，你可以直接用 DSH 就能续上你之前用 CC 或 Codex 时留下的记忆，不需要做任何手动迁移。

第三，**自进化**。记忆不只是回放过去，还能长成下一次可调用的能力，这会让你用 DSH 越来越顺手。**这个是重头戏，放到最后讲。**

你只要使用，以下命令，就能让你的 DSH 具备 MemSearch 的能力：

```bash
uv tool install "memsearch[onnx]"
dsh plugin --profile web add @zilliz/memsearch-dsh
```

我们具体来看，这次 MemSearch 接入 DSH 插件，带来了这三大能力。

## 第一，先让 DSH 不再失忆

现在的 Agent 记忆系统，大多都在做长期记忆，只是程度不同。

我们给 DSH 的，是同一件事，但落点更彻底：跨多久、跨多少会话，你的操作记录都会持久化存下来，随时能被语义检索捞回来。

装好插件之后，你不需要做任何额外动作。正常聊天、正常开发，记忆就自动记下来了。等下次你再问起，它把当时你是怎么想的，Agent 怎么帮忙做的，所有相关历史，一起递给你。

这事你可能天天在撞。大项目跨会话、换模型、换工具开发，你用着用着就会冒出一句：

> "这个功能我好像以前规划过，当时怎么想的，现在全忘了。"

> "当时决策要用 Postgres，是因为讨论过什么原因吗？"

也就是说，我们 MemSearch 的记忆，不仅是要记住最终的一个状态，我们还要记住「来时的路」。这能够方便用户进行溯源、反思，和长期的持续开发迭代。包括后面很火的开源记忆框架，比如MemPalace，也是这个思路。这也就是我们觉得所谓长期记忆真正的价值所在。

![MemPalace](/images/dsh-memsearch/mempalace.png)


## 第二，记忆不再只属于某一个 Agent

共享这件事，比看起来更实用。

你在 Claude Code 里攒下的记忆，装上 DSH 插件后直接接着用，不需要迁移；反过来也一样。用 DSH 写功能、换 Codex 做 Code Review、再让 Claude Code 写端到端测试，后来的 Agent 都能接上前一个留下的决策和进度。


![MemSearch 让记忆在 Claude Code、Codex 和 DSH 之间共享](/images/dsh-memsearch/cross-agent-shared-memory.png)

今天，这家的新模型出来了，是 SOTA，我想试试，明天，那家的 harness 更新了新功能，我想体验一下。但这个不会影响我当前的开发，我可以随意切换不同主流的 Agent，我的记忆，我的经验，我的知识，都可以跟着我走。而且不需要做任何手动迁移。

当然，这里有一个前提，就是你必须要先给你的对应的 Agent 装上 MemSearch 插件。所以，从今天起，你就可以到我们的安装页面给你常用的 Agent 装上 MemSearch 插件，后面如果还需要切换 Agent，你什么都不用做，记忆就自动同步了。

## 第三，让 Agent 学会进化

第三种能力，是我们最兴奋的那个。它和 DSH 的「一切皆插件」绑在一起。

DSH 开放的不只是工具层：模型、会话、存储，连决定 Agent 怎么一步步干的 loop 和调度，都是可替换的插件。

对比一下 Claude Code。它的插件给的是 Skill、子代理、Hook 这类能力，是在给一个已经定型的 Agent 加零件。DSH 是另一个量级：承载这些零件的那台机器本身(Harness)，也能拆开重组。

| 对比维度 | Claude Code | DeepSeek Harness（DSH） |
| --- | --- | --- |
| 产品定位 | 编码 Agent | 可组合的 Agent Harness |
| 扩展方式 | 在核心 Agent Loop 之上增加扩展层 | 一切皆插件 |
| 插件范围 | Skills、Subagents、Hooks、MCP | 模型、工具、Skills、会话、沙箱、存储、Agent Loop、调度、UI |
| Agent Loop | 属于 Claude Code 的核心 Harness | 本身也是可替换的插件 |
| 定制方式 | 为现有 Agent 增加能力 | 通过配置选择、替换和重组能力 |

到这里，「自进化」这个词才真正落下来。人替 Agent 换掉一部分能力，Harness 被反复改写，能力边界不再出厂就定死。

这就是「一切皆插件」真正的野心。而 MemSearch，恰好就是冲这个方向来的。

### 进化需要燃料

但要让 Agent 进化，得先有燃料。

Agent 得先用一段时间，积累你用了它多久、习惯是什么、环境给了什么反馈。没有这些，它根本不知道该往哪个方向变，只能把瞎猜包装成改进。

这本质上是一个记忆的后台整理能力，这个能力，MemSearch 一直在做。

打开可选功能、配上整理任务，它会定期从你的项目里提取出 `PROJECT.md` 和 `USER.md`：前者记项目长期的状态、决策和风险，后者记你的偏好和开发习惯。

此外，还有一个自动从你的长期记忆里，提取出常用的，重复出现的范式，把它蒸馏成 Skill 候选文件。

![MemSearch 三层记忆：原始 transcript 摘要成事件记忆，再分叉出语义记忆与程序记忆](/images/dsh-memsearch/visual-003-three-layer-memory.png)

归纳一下，MemSearch 的记忆分了三层，各回答一个问题：

| 层 | 回答的问题 | 落在哪里 |
| --- | --- | --- |
| **事件记忆** | 昨天发生了什么 | `.memsearch/memory/*.md` 日志 |
| **语义记忆** | 什么长期为真 | `PROJECT.md`、`USER.md` |
| **程序记忆** | 这件事该怎么做 | `.memsearch/skill-candidates/` |

前两层，很多记忆系统都有。第三层才是拉开差距的地方，我们吧这个能力叫做：**Memory to Skill**。

Memory to Skill 干的事，是把记忆里反复出现的范式，提炼成符合 Agent Skills 开放标准的 Skill 文件。

举个最小的例子。你每次发版本，都手动改版本号、更新变更记录、跑构建、再到干净环境验证安装。这套动作散落在记忆里，做了五六次。Memory to Skill 会把它蒸馏成一个叫 `release` 的 Skill。装好之后，下次你只说一句「发个版本」，Agent 就按这套流程走。

这里我们刻意不做成全自动。候选先躺在 `.memsearch/skill-candidates/` ，等人来 review。

为什么不直接装？因为蒸馏出来的东西不一定对。某个步骤可能带着一次性 workaround，某条命令可能写死了 remote，甚至混进了不该固化的秘密。让这些自动进入能力层，比记错一条笔记危险得多。

### Skill 发现

到这里，闭环在别的 Agent 里已经能跑。但轮到你去 review 时，得先知道这个功能存在，还得主动去打开文件、或者主动告诉 Agent，问问他：

> "现在有什么新的被蒸馏出来的 Skill 了吗？"

这件事，在别的 Agent 里，需要用户主动去惦记着，常容易忘。

DSH 改变了这一步。

因为它高度可定制，我们能在 DSH 的网页界面里直接挂一个 Memory Dock（悬浮面板）。这个 Dock 本身，就是 DSH 连 UI 都做成插件的直接产物。打开它，就能看到待处理的 Skill 候选：有多少个、从哪来、出现几次，以及 Review 和 Install 的入口。

![DSH MemSearch Dock](/images/dsh-memsearch/dsh-memsearch-dock.jpg)

你不用再惦记着去找 Skill，**Skill 会主动来找你**。我们也可以管他叫「Skill 发现」

你点一下 Review，不会打断正在跑的任务。审查请求排进 Agent 的下一轮，让它读候选、对来源、给建议，再交给你拍板。你点 Install，候选才被复制成 DSH 能加载的 Skill。下一次你再撞上同类问题，Agent 就多了一套能直接调用的流程。

![Memory to Skill Review](/images/dsh-memsearch/memory-to-skill-review.jpg)

这就形成了一个闭环：

```mermaid
flowchart LR
    A[使用 Agent] --> B[沉淀记忆]
    B --> C[蒸馏候选 Skill]
    C --> D[候选主动出现]
    D -->|人 Review| E[落盘安装]
    E --> A
```

记忆积累证据，重复范式被蒸馏成候选，候选主动出现在你眼前，你审查后落盘，落盘的能力又参与下一次工作。新的经验再回头修订候选，越用越贴合你的做法。DSH 让整个闭环变得更主动，更自然。

这就是我们说的「人类把关的自进化」。

**机器负责提出，人负责决定**，每一次长出能力，都有人看过、确认装上。

它离 Agent 自主重写整个 harness 还很远，但方向已经看得见。DSH 把一切都做成了插件，意味着这条路的想象空间，远不止多几个 Skill。

今天落盘的，是一份经过审查的 Skill。明天，同一批长期反馈，也许能帮你决定换哪种 preset、怎么调调度、在哪一环加审查。

这件事，只有 DSH 能做到，这也是它「创作者模式」背后的架构，Cordis，的愿景。

![Self Evolution](/images/dsh-memsearch/self-evolution.png)


到那时候，你的记忆不再只是回放过去，它会参与到 Agent 的每一次自我改造里。MemSearch DSH 插件，让它迈出了第一步。

## 相关链接

- [MemSearch GitHub](https://github.com/zilliztech/memsearch)
- [MemSearch DSH 插件文档](https://zilliztech.github.io/memsearch/platforms/dsh/)
- [DeepSeek Harness 官网](https://deepseek.com/harness/en/)
- [DeepSeek Harness GitHub](https://github.com/deepseek-ai/deepseek-harness)
- [DeepSeek Harness 架构文档](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/architecture.md)
- [Claude Code 官方文档](https://code.claude.com/docs/en/overview)
- [OpenAI Codex 官网](https://openai.com/codex/)
- [MemPalace GitHub](https://github.com/MemPalace/mempalace)
- [Agent Skills 开放标准](https://agentskills.io/)
- [Cordis GitHub](https://github.com/cordiverse/cordis)
- [Cordis 论文：A Programming Paradigm for Spatiotemporal Composability](https://github.com/cordiverse/paper/blob/main/paper.pdf)
