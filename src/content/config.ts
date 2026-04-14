import { defineCollection, z } from 'astro:content';

const DOMAIN_ENUM = z.enum([
  'content', 'engineering', 'data', 'business', 'learning',
  'legal', 'lifestyle', 'ops', 'docs', 'advanced',
]);

const agentSchema = z.object({
  name: z.string(),
  title: z.string(),
  summary: z.string(),
  body: z.string(),
});

const skillSchema = z.object({
  name: z.string(),
  title: z.string(),
  summary: z.string(),
  files: z.array(z.string()),
});

const harnessCollection = defineCollection({
  type: 'data',
  schema: z.object({
    id: z.string(),
    lang: z.enum(['ko', 'en']),
    number: z.number().int().min(1).max(100),
    title: z.string(),
    domain: DOMAIN_ENUM,
    tags: z.array(z.string()),
    description: z.string(),
    agents: z.array(agentSchema),
    skills: z.array(skillSchema),
    claudeMd: z.string(),
    rawPaths: z.object({
      claudeMd: z.string(),
      agents: z.array(z.string()),
      skills: z.array(z.string()),
    }),
  }),
});

export const collections = {
  harness: harnessCollection,
};
