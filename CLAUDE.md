# CLAUDE.md

News/briefing site: articles are researched and summarised by Claude on request.

## Stack
- Next.js 15, React 18, TypeScript, plain CSS (`app/globals.css`); no Tailwind
- Always use `yarn`. `yarn dev` serves on http://localhost:3000. Type-check with `yarn tsc --noEmit`.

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
tags: ["security", "ai"]  # optional, lowercase, hyphens not spaces (enforced in lib/posts.ts)
author: "ai"           # shows the AI-compiled tag and disclosure
---
```

4. Body structure: short lede paragraph, then `## 1. Fact`, `## 2. Effect`, `## 3. Reference` (sources grouped as
   Primary sources / News & analysis / Social). Use `###` for sub-sections; they feed the "In this article" sidebar.
5. Language: write in the language the user asks for (default Thai prose with English technical terms, matching the
   existing posts). Do not translate existing content.
6. Never invent quotes, figures or links. Mark speculation as such and note conflicting reports.
7. When a story develops, edit the post and bump `maturity` to `budding`; use `evergreen` once it's settled.

Markdown supported by `lib/markdown.ts`: headings, lists, blockquotes, links, images, code, `---`, `:::gallery`,
`:::graph`, `:::chart`. No tables.

`:::graph` draws a static SVG at build time (`lib/graph.ts`). One item per line; after `|` an optional label and style
words (`dashed`, `blue` `orange` `green` `purple` `gray`). Any equation in x and y works (`y^2 = x^3 - x + 1`, `y = sin(x)`).
Check every point and value you plot.

```
:::graph x=-2..2.5 y=-2.5..2.5 caption="..."
y^2 = x^3 - x + 1 | label
y = 1 | label | dashed gray
point -1, 1 | P
segment 1, 1 -> 1, -1 | label | dashed orange
:::
```

`:::chart` draws a static line chart of data series (`lib/chart.ts`), with independent axis scales (years against
prices). One series per line: comma-separated `x y` pairs, then after `|` a label and style words (`dashed`, a colour,
`right` to use the second y-axis `y2`). Right-axis labels sit on the left axis's grid lines, so choose `y` and `y2` so
both land on round numbers.

```
:::chart x=2019.6..2027.4 y=0..600 y2=0..180 ylabel="USD" y2label="USD/bbl" caption="..."
2020 308, 2021 298, 2022 362 | Return fare | blue
2020 47, 2021 78, 2022 139 | Jet fuel | orange right
:::
```

## Deployment
Deployed on Vercel (Next.js preset, `yarn build`); the GitHub remote is `origin`. All pages are static, built from
`content/posts` at build time, so a new or edited article only goes live after a new deploy.
Do not push or deploy without the user asking.
