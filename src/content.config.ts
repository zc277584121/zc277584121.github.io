import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const collections = {
  posts: defineCollection({
    loader: glob({
      base: './_posts',
      pattern: '*.md',
      generateId: ({ entry }) => entry.replace(/\.md$/, ''),
    }),
    schema: z.object({
      title: z.string(),
      categories: z.union([z.string(), z.array(z.string())]).default('Writing'),
      description: z.string().optional(),
      published: z.boolean().default(true),
    }),
  }),
};
