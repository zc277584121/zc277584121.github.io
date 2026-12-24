import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';
import { imageSize } from 'image-size';
import { readFileSync } from 'node:fs';

const site = 'https://zc277584121.github.io';

// Keep the original Markdown portable between Jekyll and Astro.
const postMarkup = {
  name: 'post-markup',
  heading(node, ctx) {
    if (node.depth === 1 && ctx.textContent(node) === ctx.data.astro.frontmatter.title) {
      ctx.removeNode(node);
    }
  },
  image(node, ctx) {
    if (node.url.startsWith(site + '/images/')) ctx.setField(node, 'url', node.url.slice(site.length));
  },
};

const imageLayout = {
  name: 'image-layout',
  element: {
    filter: ['img'],
    visit(node, ctx) {
      const src = node.properties.src;
      if (!src.startsWith('/images/')) return;
      const path = new URL(src, site).pathname;
      const dimensions = imageSize(readFileSync('.' + decodeURI(path)));
      ctx.setProperty(node, 'width', dimensions.width);
      ctx.setProperty(node, 'height', dimensions.height);
      ctx.setProperty(node, 'loading', 'lazy');
      ctx.setProperty(node, 'decoding', 'async');
    },
  },
};

export default defineConfig({
  site,
  build: { format: 'file' },
  integrations: [
    sitemap({
      serialize(item) {
        const url = new URL(item.url);
        if (url.pathname !== '/' && !url.pathname.endsWith('.html')) {
          url.pathname = url.pathname.replace(/\/$/, '') + '.html';
          item.url = url.href;
        }
        return item;
      },
    }),
  ],
  markdown: {
    processor: satteri({ mdastPlugins: [postMarkup], hastPlugins: [imageLayout] }),
    shikiConfig: { theme: 'github-dark' },
  },
});
