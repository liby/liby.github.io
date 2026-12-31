# Bryan Lee's Blog

[Read the blog](https://liby.github.io/) or [subscribe by RSS](https://liby.github.io/rss.xml).

## Write a post

Create `content/posts/YYYY-MM-DD-slug/index.md`. Match `author` to a [profile](content/authors) and keep the cover and screenshots in the post’s `images` directory.

```md
---
title: My post
author: Bryan Lee
date: 2026-01-01
hero: ./images/hero.jpeg
excerpt: A short introduction for the archive and feed.
---

Write the article here.
```

The folder name becomes the URL unless the front matter sets `slug`. Keep that URL when renaming a folder or editing a title. Readers use it for bookmarks and feed readers use it as the item ID.

## Preview and publish

Use Node.js 26 and Bun 1.5.0. Run `bun install --frozen-lockfile --ignore-scripts`, then `bun run dev`. For a visual editor, run `bun run proxy` in a second terminal and open [Decap CMS](http://localhost:4321/admin/). It writes to your checkout.

Run `bun run check && bun run build && bun test` before opening a pull request to `develop`. Use `bun run preview` to inspect the generated site. On a push to `develop`, GitHub Actions publishes the tested `dist` directory directly to GitHub Pages.

## Change the design

Edit the [featured profile](content/authors/bryan-lee.yml) to update the footer and author page together. Change the headline and app name in [site settings](src/site/brand.mjs).

The [reading layout](src/ui) adapts [Novela](src/assets/LICENSE). The [Markdown plugins](src/integrations/markdown) preserve published bookmarks and use [Pierre Highlights](https://github.com/pierrecomputer/pierre/tree/main/packages/highlights) to generate both code themes at build time.

Commit only the original images used by a post or profile. Astro generates responsive sizes and app icons from those originals and the [favicon](src/site/icons.ts).

Code is licensed under MIT. Articles are licensed under [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/).
The [Marginleaf Bold webfont](src/assets/marginleaf-bold.woff2) uses the [SIL Open Font License 1.1](static/fonts/OFL.txt). See the [original font log](static/fonts/FONTLOG.txt).
