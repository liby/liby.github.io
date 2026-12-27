import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const posts = defineCollection({
  loader: glob({ base: "./content/posts", pattern: "*/index.md" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      slug: z.string().optional(),
      author: z.string(),
      date: z.coerce.date(),
      hero: image(),
      excerpt: z.string().optional(),
    }),
});

const authors = defineCollection({
  loader: glob({ base: "./content/authors", pattern: "*.yml" }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      bio: z.string(),
      avatar: image(),
      social: z.array(z.object({ url: z.url() })),
      featured: z.boolean(),
    }),
});

export const collections = { posts, authors };
