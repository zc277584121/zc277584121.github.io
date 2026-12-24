import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { posts } from '../lib/posts';
import { name, description } from '../lib/site';

export async function GET({ site }: APIContext) {
  return rss({
    title: name,
    description,
    site: site!,
    items: (await posts()).map((p) => ({
      title: p.title,
      link: p.href,
      pubDate: new Date(p.date),
      description: p.summary,
      categories: [p.topic],
    })),
  });
}
