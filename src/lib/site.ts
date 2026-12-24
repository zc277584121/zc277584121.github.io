export const name = 'Cheney Zhang';
export const focusAreas = 'AI agents, memory, search, vector databases, and model research';
export const description = `I work on ${focusAreas} at Zilliz and contribute to several open-source projects.`;
export const socials = [
  { label: 'GitHub', icon: 'github', href: 'https://github.com/zc277584121' },
  { label: 'LinkedIn', icon: 'linkedin', href: 'https://www.linkedin.com/in/cheney-zhang-61b795318/' },
  { label: 'X', icon: 'x', href: 'https://x.com/ChenZhang0815' },
  { label: 'RSS', icon: 'rss', href: '/feed.xml' },
] as const;

export const projects = [
  {
    name: 'MemSearch',
    slug: 'memsearch',
    stars: 3103,
    short: 'Memory for AI agents',
    summary: 'Persistent, Markdown-based memory for AI agents.',
  },
  {
    name: 'Claude Context',
    slug: 'claude-context',
    stars: 12794,
    short: 'Semantic code search',
    summary: 'Semantic code search for Claude Code and other coding agents.',
  },
  {
    name: 'Vector Graph RAG',
    slug: 'vector-graph-rag',
    stars: 351,
    short: 'Multi-hop retrieval',
    summary: 'Multi-hop retrieval with vectors, without a graph database.',
  },
] as const;

export function repository(slug: string) {
  return 'https://github.com/zilliztech/' + slug;
}

// Refresh counts in CI. Keep a working offline preview and tolerate GitHub rate limits.
export async function starsFor(project: (typeof projects)[number]) {
  let stars: number = project.stars;
  if (process.env.CI) {
    try {
      const response = await fetch('https://api.github.com/repos/zilliztech/' + project.slug, {
        signal: AbortSignal.timeout(4500),
      });
      if (response.ok) stars = (await response.json()).stargazers_count ?? stars;
    } catch {
      console.warn(`Using saved star count for ${project.name}`);
    }
  }
  return stars >= 1000 ? (stars / 1000).toFixed(1) + 'k' : String(stars);
}
