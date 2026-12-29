import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { chapter, incident } from './lib/schema';

export const collections = {
  chapters: defineCollection({
    loader: glob({ base: './src/content/chapters', pattern: '*.mdx' }),
    schema: chapter,
  }),
  cases: defineCollection({
    loader: glob({ base: './src/content/cases', pattern: '*.yaml' }),
    schema: incident,
  }),
};
