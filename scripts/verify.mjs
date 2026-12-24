import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = (path) => join('dist', path);
const read = (path) => readFileSync(dist(path), 'utf8');
const home = read('index.html');
const feed = read('feed.xml');
const sitemap = read('sitemap-0.xml');
const posts = JSON.parse(read('search.json'));
const urls = new Set();
const issues = (page, message) => `${page}: ${message}`;
let images = 0;

assert(posts.length, 'No published articles found');
for (const { href } of posts) {
  assert(!urls.has(href), issues(href, 'Duplicate article path'));
  urls.add(href);
  const html = read(href);
  assert(home.includes(`href="${href}"`), issues(href, 'Missing from homepage'));
  assert(feed.includes(`${href}</link>`), issues(href, 'Missing from RSS'));
  assert(sitemap.includes(`${href}</loc>`), issues(href, 'Missing from sitemap'));
  assert.equal(html.match(/<h1(?:\s|>)/g)?.length, 1, issues(href, 'Expected one title'));
  assert.match(html, /[1-9]\d* min read/, issues(href, 'Missing reading time'));
  for (const [, src] of html.matchAll(/<img [^>]*src="(\/images\/[^"]+)"/g)) {
    assert(statSync(dist(decodeURI(src.split(/[?#]/)[0]))).isFile(), issues(href, src));
    images++;
  }
}
console.log(`Verified ${posts.length} posts and ${images} embedded images.`);
