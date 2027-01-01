import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const writings = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/writings' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    type: z.enum(['poem', 'essay', 'reflection', 'story', 'note']),
    language: z.enum(['en', 'hi']),
    script: z.enum(['deva', 'latn']).optional(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    draft: z.boolean().default(true),
    featured: z.boolean().default(false),
    excerpt: z.string().optional(),
    tags: z.array(z.string()).default([]),
    collection: z.string().optional(),
    translationOf: z.string().optional(),
  }),
});

export const collections = { writings };
