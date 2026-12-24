// Optional one-line introductions for the original essays.
export const summaries: Record<string, string> = {
  'four-years-openai-anthropic-superintelligence':
    'A year-by-year look at how OpenAI and Anthropic took AI from a chat window to agents that write code, use computers, and tackle open problems.',
  'jev-two-stage-graph-rag':
    'How we split graph retrieval into two decisions to find more of the evidence we needed and spend less time waiting for a model.',
  'jev-search-deep-evaluation':
    'I tested a small decision model on agent search, memory reranking, and multi-hop retrieval. Where does its speed pay off?',
  'dsh-memsearch-self-evolution':
    'How DeepSeek Harness can remember past decisions, share context across agents, and turn repeated work into reusable skills.',
  'understand-agent-memory':
    'What should an agent remember? A tour through conversation history, memory files, retrieval, and the skills an agent learns from experience.',
  'claude-code-memory-vs-memsearch':
    'A closer look at what Claude Code stores between sessions, how it retrieves memories, and what gets lost along the way.',
  'vector-graph-rag-multi-hop-without-graph-database':
    'How to follow relationships across documents using vector search and ID lookups in Milvus.',
  'mcp-abandoned-skills-as-better-agent-tool-interface':
    'Why some teams are replacing MCP tools with command-line interfaces and skills, and where each approach makes sense.',
  'embedding-models-benchmark-2026':
    'Ten embedding models, one retrieval benchmark, and the trade-offs I found between quality, speed, and cost.',
  'build-investment-agent-openclaw-exa-milvus':
    'How I put OpenClaw, Exa, and Milvus together to track overnight market news and keep a record of my decisions.',
  'article-draft':
    'Using a bilingual highlighting model to keep the relevant parts of retrieved documents and reduce the number of tokens sent to an LLM.',
  'context-engineering-and-pruning':
    'Why longer context windows still need careful pruning, and how to choose which passages to keep.',
  'claude-context-evaluation-and-casestudy':
    'Measuring how semantic code search changes the way Claude Code finds relevant files and uses tokens.',
  'build-code-retrieval-for-cc':
    'A bug hunt led me to build Claude Context. Here’s how it parses, indexes, and searches a codebase.',
  'semantic-highlight-preview':
    'How semantic highlighting finds the passages that answer a question, even when the exact keywords never appear.',
};
