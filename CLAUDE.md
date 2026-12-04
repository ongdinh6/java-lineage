# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

"Gia phả Java" (Java Family Tree) is a bilingual Vietnamese/English site for Middle Java Developer interview prep. It is a frontend-only SPA: React 19, React Router, Vite, Tailwind CSS 4, TypeScript.

## Commands

```bash
npm run dev        # http://localhost:5173
npm run build      # type-check (tsc --noEmit), then build to dist/
npx tsc --noEmit   # type-check only
npm run preview    # serve the built dist/
```

There is no test runner or linter. The type-check is the only automated check.

## Architecture

### Content drives every page

All study material is typed data in `src/content/`, with one file per branch (`core.ts`, `oop.ts`, ...). `src/content/index.ts` combines them and adds everything that spans articles: `branches`, `kinships`, `shortTitles`, `scenarios` and `roadmap`. Pages import only from `src/content` (the index), so a new article appears in the tree, search and mock interview without page changes.

To add an article:

1. Add an entry to its branch file.
2. Add its `id` to `roadmap` in `src/content/index.ts`. `studyOrder`, which feeds the home page's next-up list, is derived from it.
3. If it relates to another branch, add a row to `kinships`. If its title is too long for a tree box, add it to `shortTitles`.

The type-check does not cover article ids: they are plain strings in `kinships`, `roadmap`, `shortTitles` and `Scenario.related`, and lookups use `!`. A typo compiles and then breaks at runtime, so open the affected pages after changing ids. Ids are also article URLs and are stored in users' saved progress, so renaming one breaks both.

A new branch needs more than content:

- the `BranchId` union in `types.ts`
- an entry in `branches`, whose order is the tree's left-to-right column order
- a `--color-<id>` in `src/index.css`, which must carry white text at AA contrast
- a `coverColor` entry in `src/components/shared.tsx`, written as a full class name so Tailwind finds it
- the full interview's hardcoded "8 questions" copy in `InterviewPage.tsx` (intro + one per branch + scenario)

`src/content/data/articles.json` and `kinships.json` hold the same 26 articles and 16 kinships in JSON form, with `shortTitle` and `day` (`[week, day]` in `roadmap`, zero-based) folded into each article. Nothing imports them; the `.ts` files are what the site shows.

### Two languages

Every user-facing string is an `L` (`{ vi, en }`), built with `t('vi', 'en')` and rendered with `tr()` from `useLang()`. This includes aria labels. Strings used in more than one place go in `ui` in `src/i18n.tsx`; one-off copy stays in its page. Each page sets its tab title with `useTitle`.

Inline code in `backticks` works only in strings rendered through `<Rich>`: section paragraphs, traps, question points and follow-up answers. Titles, summaries and question text are rendered as plain text.

The mock interview has its own language, separate from the UI language. That is why `PointList` and `FollowUp` take an optional `lang` prop.

### Saved data

Learned articles, interview history, language and theme go through `src/store.ts` (localStorage, keys prefixed `java-lineage:`). This is the intended place to swap in a backend later; `docs/BACKEND.md` explains why there is none yet and what the planned API and tables look like.

Two places bypass the store:

- The inline script in `index.html` reads the theme before first paint, so its key must match the store's prefix.
- `InterviewPage.tsx` keeps the interview in progress in sessionStorage, so it survives a refresh or a visit to an article.

### Tree layout

`TreePage.tsx` computes the desktop board's geometry from `branches` and `articles` at module load, using pixel constants that follow the 24px notebook grid. Below the `lg` breakpoint it renders a separate `NestedList`, so changes to the tree usually need both versions.

### Styling

Colors are CSS variables in `src/index.css`, with a light "school notebook" theme and a dark "chalkboard" theme switched by `data-theme` on `<html>`. Use the tokens (`bg-surface`, `text-muted`, `text-red`, ...) and the custom utilities (`btn-primary`, `btn-quiet`, `link`, `oly`) so both themes work. Red is the teacher's pen: ticks, scores and kinship lines.

### Speech input

`src/speech.ts` wraps the Web Speech API for spoken interview answers. Its automatic restart after silence and its non-continuous mode on Android work around browser behavior and are deliberate.

## Deployment

Routes are real paths (`/articles/hashmap`), so a static host must return `index.html` for any path that is not a file.

Pushing to `main` deploys to GitHub Pages through `.github/workflows/static.yml`. The site is served under `/java-lineage/`, so the workflow passes Vite's `--base`, and the router reads it from `import.meta.env.BASE_URL`. Use router links, or `BASE_URL` for files in `public/`, instead of hardcoded root paths in components. The workflow copies `index.html` to `404.html` so deep links load; Pages still sends them with a 404 status.
