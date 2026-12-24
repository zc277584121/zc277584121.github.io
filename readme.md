# Cheney Zhang

[Blog](https://zc277584121.github.io/) · [RSS](https://zc277584121.github.io/feed.xml)

## Writing

Add a Markdown file under `_posts/YYYY-MM-DD-slug.md`. The filename sets the publication date and slug. Include a title and category in the frontmatter.

```markdown
---
title: "How I test a retrieval system"
categories: RAG
---

Start with a short introduction.

## The experiment

![Results](/images/retrieval/results.png)
```

Put images in `images/`. The public directory links to this folder. Use `##` headings for the article outline. Set `published: false` for a draft. The first paragraph supplies the default summary, and an optional `description` can override it. Reading time is computed at build time using 220 words per minute of prose.

Existing links follow `/category/YYYY/MM/DD/slug.html`. Keep the filename and category stable after publication. Search, topic filters, project links, the RSS feed, and the sitemap are generated from published posts.

The project list and related posts use the same matches. Mention a project in the title or article, or link to its GitHub repository or a page inside it. Matching ignores case and accepts spaces, hyphens, underscores, and joined words such as `ClaudeContext`. Each project counts once per article.

## Local development

Use Node 24 with npm.

```sh
nvm use 24
npm ci
npm run dev
```

Run `npm run build:ci` for type checks, a production build, and site checks. Run `npm run preview` to serve the resulting `dist/`. Analytics loads only on the production hostname.

## GitHub Pages

The Pages workflow builds Astro on pushes to `main` and publishes only `dist/`. The repository's Pages source must be set to GitHub Actions for the Astro deployment. The Markdown collection and image directory are shared with the original Jekyll site.
