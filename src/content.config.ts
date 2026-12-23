import { defineCollection, type SchemaContext } from "astro:content"
import { glob } from "astro/loaders"
import { z } from "astro/zod"

const articleSchema = ({ image }: SchemaContext) =>
  z.object({
    title: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    date: z.iso.date(),
    coverImage: image(),
    description: z.string().optional(),
  })

export const collections = {
  blog: defineCollection({
    loader: glob({ base: "./src/blog", pattern: "**/*.md" }),
    schema: articleSchema,
  }),
  projects: defineCollection({
    loader: glob({ base: "./src/projects", pattern: "**/*.md" }),
    schema: articleSchema,
  }),
}
