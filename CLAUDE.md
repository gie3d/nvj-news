# CLAUDE.md

News/briefing site: articles are researched and summarised by Claude on request.

## Stack
- Next.js 15, React 18, TypeScript, plain CSS (`app/globals.css`); no Tailwind
- Theme tokens (palette, Geist, cards, pills) come from `../obsidian-yearbook/src/app/globals.css`
- Always use `yarn`. `yarn dev` serves on http://localhost:3040. Type-check with `yarn tsc --noEmit`.

## Writing an article
1. Research with web search; prefer primary sources (official statements, filings, papers), then reputable press.
2. Create `content/posts/YYYY-MM-DD-short-slug.md`; the filename is the URL slug.
3. Front matter (same model as gie-blog, without color/size/tilt):

```yaml
---
title: ""
excerpt: ""        # one-sentence dek shown under the headline
date: "YYYY-MM-DD"
maturity: "seedling"   # seedling=Developing, budding=Updated, evergreen=Final, link=Brief
topic: "Tech"          # the article's category; free-form; listed in the homepage sidebar, page at /topic/<slug>
tags: ["Security", "AI"]  # optional; listed in the homepage sidebar as filters
author: "ai"           # shows the AI-compiled tag and disclosure
---
```

4. Body structure: short lede paragraph, then `## 1. Fact`, `## 2. Effect`, `## 3. Reference` (sources grouped as
   Primary sources / News & analysis / Social). Use `###` for sub-sections; they feed the "In this article" sidebar.
5. Language: write in the language the user asks for (default Thai prose with English technical terms, matching the
   existing posts). Do not translate existing content.
6. Never invent quotes, figures or links. Mark speculation as such and note conflicting reports.
7. When a story develops, edit the post and bump `maturity` to `budding`; use `evergreen` once it's settled.

Markdown supported by `lib/markdown.ts`: headings, lists, blockquotes, links, images, code, `---`, `:::gallery`.
No tables.

## Deployment
Not set up yet. Do not push or deploy without the user asking.
