import { getCollection, type CollectionEntry } from 'astro:content';
import { matchProjects } from './project-matching';
import { summaries } from './summaries';

const labels: Record<string, string> = {
  'AI-Agent': 'AI Agents',
  'AI-Coding': 'AI Coding',
  'Context-Engineering': 'Context Engineering',
};
const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

function plainText(body: string) {
  return body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[.*?\]\(.*?\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^#{1,6} .*$/gm, '')
    .replace(/<[^>\n]+>|https?:\/\/[^\s]+|[*_`>#]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function describe(entry: CollectionEntry<'posts'>) {
  const match = /^(\d{4})-(\d\d)-(\d\d)-(.+)$/.exec(entry.id);
  if (!match) throw new Error(`Use YYYY-MM-DD-title.md for ${entry.id}`);
  const [, year, month, day, slug] = match;
  const date = `${year}-${month}-${day}`;
  const { title, categories, description } = entry.data;
  const category = Array.isArray(categories) ? categories[0] : categories;
  const base = category.toLowerCase().replace(/\s+/g, '-');
  const href = `/${base}/${year}/${month}/${day}/${slug}.html`;
  const text = plainText(entry.body || '');
  const words = text.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)?.length || 0;
  const minutes = Math.max(1, Math.ceil(words / 220));
  const excerpt = text.length <= 155 ? text : text.slice(0, 155).replace(/\s+\S*$/, '') + '…';
  return {
    entry,
    slug,
    href,
    title,
    projectSlugs: matchProjects(title, entry.rendered?.html ?? text),
    date,
    minutes,
    text,
    topic: labels[category] || category,
    displayDate: dateFormat.format(new Date(date)),
    summary: description || summaries[slug] || excerpt,
  };
}

export type Post = ReturnType<typeof describe>;

export async function posts() {
  const today = new Date().toISOString().slice(0, 10);
  return (await getCollection('posts', ({ data }) => data.published))
    .map(describe)
    .filter((p) => p.date <= today)
    .sort((a, b) => b.date.localeCompare(a.date));
}
