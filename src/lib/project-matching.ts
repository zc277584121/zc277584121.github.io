import { ELEMENT_NODE, TEXT_NODE, parse, type ElementNode } from 'ultrahtml';
import { projects, repository } from './site.ts';

const matchers = projects.map(({ name, slug }) => {
  // Split camel case before folding case so "MemSearch" also matches "mem search".
  const words = name.replace(/([a-z])([A-Z])/g, '$1 $2').match(/[a-z0-9]+/gi)!;
  const pattern = words.join(String.raw`[\s_\p{Pd}]*`);
  return {
    slug,
    name: new RegExp(`(?<![a-z0-9])${pattern}(?![a-z0-9])`, 'iu'),
    repo: repository(slug).toLowerCase(),
  };
});

export function matchProjects(title: string, html: string) {
  const links = new Set<string>();

  function recordLink(href: string) {
    const url = URL.parse(href.startsWith('//') ? 'https:' + href : href);
    if (!url || !['http:', 'https:'].includes(url.protocol)) return;
    const [, owner, repo] = url.pathname.toLowerCase().split('/');
    if (!owner || !repo) return;
    const host = url.host.replace(/^www\./, '');
    links.add(`https://${host}/${owner}/${repo.replace(/\.git$/, '')}`);
  }

  // Read the rendered article so reference links and autolinks have real destinations.
  function content(node: ElementNode['children'][number]): string {
    if (node.type === TEXT_NODE) return node.value;
    if (node.type !== ELEMENT_NODE || ['pre', 'script', 'style'].includes(node.name)) return ' ';
    if (node.name === 'a' && node.attributes.href) recordLink(node.attributes.href);
    return node.children.map(content).join('');
  }

  const children: ElementNode['children'] = parse(html).children;
  // Keep URL paths out of name matching, including bare GitHub URLs without a scheme.
  const urls = /(?:https?:\/\/|(?<![\w./@-])(?:www\.)?github\.com\/)[^\s<>()。，；！？]+/gi;
  const prose = [title, ...children.map(content)].map((part) =>
    part.normalize('NFKC').replace(urls, (value) => {
      const href = value.replace(/[.,;:!?]+$/, '');
      recordLink(/^https?:/i.test(href) ? href : 'https://' + href);
      return ' ';
    }),
  );
  return matchers
    .filter(({ name, repo }) => links.has(repo) || prose.some((part) => name.test(part)))
    .map(({ slug }) => slug);
}
