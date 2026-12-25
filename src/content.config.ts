import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

/**
 * Blog articles: one Markdown file per article in src/content/blog/.
 * Copy rules (see CLAUDE.md): American English, readers addressed as "you", no em-dashes, generic host only.
 * The keyword plan behind each article lives in docs/seo/.
 */
const article = <C extends [string, ...string[]]>(categories: C) =>
  z.object({
    /** The H1. Contains the target keyword; a question where it reads naturally. */
    title: z.string(),
    /** The <title> tag when the H1 is too long: 60 characters max, keyword first. */
    seoTitle: z.string().max(60).optional(),
    /** Meta description: 155 characters max, keyword + an action. */
    description: z.string().max(155),
    /** The search phrase this article is written for (docs/seo/keyword-research-us-2026-11.md). */
    targetKeyword: z.string(),
    /** Short direct answer shown at the top. This is what Google AI Overviews and chatbots quote. */
    answer: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    /** Grouping on the blog index. */
    category: z.enum(categories),
    faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
    /**
     * The "try one question" game card shown mid-article (src/components/blog/GameCard.astro).
     * Optional: without it the article gets its category's default from copy.en.ts (blog.gameCardDefaults).
     * Write it like a real Tadam question about the person being celebrated, never a general knowledge one.
     */
    gameCard: z
      .object({
        /** A 16:9 studio frame in public/blog-hosts/: the /create hosts, plus santa, superhero and older-woman from the homepage cast, and themed hosts (nineties, valentine, engagement, hen, movie, film, music, patrick, eighties, wedding, mothersday). */
        host: z.enum(["ido", "noa", "lian", "football", "cartoon", "santa", "superhero", "older-woman", "nineties", "valentine", "engagement", "hen", "movie", "film", "music", "patrick", "eighties", "wedding", "mothersday"]),
        /** Who the party is about, used in the end box: "Make the party about <subject>". */
        subject: z.string(),
        question: z.string().max(70),
        answers: z.array(z.string().max(24)).length(4),
        /** Index (0 to 3) of the right answer. */
        correct: z.number().int().min(0).max(3),
        /** What the host says once the reader has picked an answer. */
        bubble: z.string().max(60),
      })
      .optional(),
    /** The game card goes right after this H2 section (1 = after the first section). Default 1, high up, so readers reach it. */
    gameCardAfter: z.number().int().min(1).max(12).default(1),
    draft: z.boolean().default(false),
  });

/** The blog: one Markdown file per article in src/content/blog/, served at /blog/<slug>/. */
const blog = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
  schema: article(["Bar and bat mitzvah", "Holidays and family", "Companies and teams", "Birthdays", "Weddings and events", "Trivia"]),
});

export const collections = { blog };
