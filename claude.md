# CLAUDE.md — Book Collection App

> This file gives AI assistants instant context about this codebase.
> Read this before touching any file.

---

## What This App Does

A personal **book collection browser** — a rich, interactive web app that displays ~900 books parsed from a CSV. Users can search, filter by category, shuffle the collection, and see a deterministic "Book of the Day." It is _read-only_: no user accounts, no mutations, no backend.

Live URL (local): `http://localhost:5173` (Vite dev server)

---

## Tech Stack

| Layer      | Technology                                                                   |
| ---------- | ---------------------------------------------------------------------------- |
| Framework  | React 19 + Vite 7                                                            |
| UI library | Chakra UI v2 (`@chakra-ui/react`)                                            |
| Animations | Framer Motion 12                                                             |
| Scrolling  | Lenis 1.3 (eased wheel scroll; `src/utils/smoothScroll.js`)                  |
| Icons      | Lucide React                                                                 |
| Language   | JavaScript (JSX) — no TypeScript                                             |
| Styling    | Chakra semantic tokens + inline Chakra props (no Tailwind, no raw CSS files) |
| Data       | ~900-book CSV embedded as a JS string in `src/data/csvString.js`             |

---

## Project Structure

```
src/
├── App.jsx                      # Root — owns all state (search, category, booksList)
├── main.jsx                     # ReactDOM.createRoot entry point
├── theme.js                     # Chakra extendTheme — colors, fonts, semantic tokens
│
├── components/
│   ├── Header.jsx               # Sticky glassmorphism header: book count, title, dark-mode toggle, Tech Stack modal trigger
│   ├── BookOfTheDay.jsx         # Deterministic daily pick banner (seeded RNG from day-of-year)
│   ├── Controls.jsx             # Search input (debounced), category <Select>, Shuffle button
│   ├── BookGrid.jsx             # Framer Motion animated grid; AnimatePresence with mode="popLayout"
│   ├── BookCard.jsx             # Individual card + HighlightText component; exports getCategoryStyles
│   ├── BookDetailDrawer.jsx     # Right-side Chakra Drawer with full book details + "Visit Link" button
│   ├── NoResults.jsx            # Empty state: says what didn't match; Show all matches / Ask the Library about "…" / Clear
│   ├── ReadingBenefitsDrawer.jsx # Right-side drawer: ten benefits of reading (header "Click me" button)
│   ├── TechStackModal.jsx       # Chakra Modal listing the tech stack
│   └── BooksTableModal.jsx      # Export → "View as table": the CSV as a dataframe-style table
│
├── data/
│   ├── csvString.js             # Raw CSV exported as `csvData` (486 KB — do NOT edit manually)
│   └── parsedBooks.js           # CSV parser → exports `books` (array) and `categories` (Set)
│
└── hooks/
    └── useDebounce.js           # Generic debounce hook (150 ms used for search)
```

---

## Design System (`src/theme.js`)

All colors are **semantic tokens** that auto-switch between light and dark mode. Always reference them by name, never hardcode hex values.

| Token             | Light                  | Dark                     | Usage                   |
| ----------------- | ---------------------- | ------------------------ | ----------------------- |
| `bg`              | `#fcf8e8` (warm cream) | `#050507`                | Page background         |
| `surface`         | `rgba(67,52,34,0.05)`  | `rgba(255,255,255,0.03)` | Card backgrounds        |
| `surfaceHover`    | `rgba(67,52,34,0.08)`  | `rgba(255,255,255,0.08)` | Inputs, hover states    |
| `borderPrimary`   | `rgba(67,52,34,0.15)`  | `rgba(255,255,255,0.1)`  | Card/input borders      |
| `textPrimary`     | `#3d3021`              | `#f0f0f5`                | Headings, primary text  |
| `textSecondary`   | `#6e5b4b`              | `#a0a0b0`                | Subtext, metadata       |
| `accentPrimary`   | `#b08d57` (warm amber) | `#00f2ff` (cyan)         | Highlights, badges, CTA |
| `accentSecondary` | `#7d6b5d`              | `#7000ff`                | Secondary accents       |
| `accentMagenta`   | `#a64d4d`              | `#ff00ea`                | Unused currently        |

**Fonts:**

- Headings → `'Outfit', sans-serif`
- Body → `'Inter', sans-serif`
- Book of the Day banner → `'Libre Baskerville', serif`
- Reading notes in `BookDetailDrawer` → `'Inter', sans-serif`
- "Recommended by …" line in `BookDetailDrawer` → `'Faculty Glyphic', serif`
- App title → `'Franklin Gothic', serif`

Google Fonts are loaded externally (check `index.html`).

---

## State Management (`App.jsx`)

All critical state lives in `App.jsx` — no context, no Zustand, no Redux.

```js
const [searchQuery, setSearchQuery]; // raw input value (not debounced)
const [selectedCategory, setSelectedCategory]; // active category filter
const [booksList, setBooksList]; // ordered book array (mutated by Shuffle)

const debouncedSearchQuery = useDebounce(searchQuery, 150); // passed to BookGrid
```

**`filteredBooks`** (memoized): Applies category filter first, then search filter across `title`, `author`, `category`, and `summary`. Passed to `<BookGrid>` and used to update the header count.

**Shuffle**: Fisher-Yates on `booksList`, then resets both `searchQuery` and `selectedCategory`.

---

## Animation Architecture (`BookGrid.jsx`)

This is the most nuanced part — read carefully before changing.

- `MotionSimpleGrid` = `motion(SimpleGrid)` with `layout` prop → the grid itself animates its height.
- `AnimatePresence mode="popLayout"` wraps all cards inside the grid. **`initial={false}`** prevents entrance animations on first load.
- Each card is a `MotionBox` with `layout` prop and custom `cardVariants`:
  - `hidden`: `{ opacity: 0, y: 22, scale: 0.97 }`
  - `visible`: staggered via `custom={idx}`, delay capped at index 14 (15 items max stagger) to keep snappy perf.
  - `exit`: `{ opacity: 0, scale: 0.95, duration: 0.15 }`

**Why `mode="popLayout"`?** Earlier attempts with `mode="sync"` caused exiting cards to stay in-flow and push remaining cards down, creating a jarring layout jump. `popLayout` removes exiting cards from flow immediately.

**Batched rendering**: `CardList` renders the first 60 matching books and adds 60 more when an invisible sentinel comes within 1500px of the viewport (IntersectionObserver); a new search/filter/shuffle resets to 60. Each card also has `content-visibility: auto` (with transparent padding/negative margins so the hover lift isn't clipped). `CardList` is memoised separately from the fade driven by `isFiltering`, so keystrokes don't re-render cards. Rendering all 1,000+ cards made load, filtering, shuffle and theme toggles stall for ~1 s (4× CPU throttle). Heavy page sections (`BookGrid`, `Header`, `Controls`, `NewspaperBackground`) are `memo`ised so opening a drawer/modal doesn't re-render them.

**Card key**: `book.title` — assumed unique. If duplicates exist, keys would need to include index.

---

## Smooth Scrolling (`src/utils/smoothScroll.js`)

- Lenis is started once in `main.jsx` (`autoRaf`). It eases mouse-wheel/trackpad scrolling of the page; touch stays native, and it switches itself off for `prefers-reduced-motion`.
- Wheel events inside `[role="dialog"]`, `[role="menu"]` or `[data-lenis-prevent]` are left to the browser, so drawers, modals and menus scroll on their own. Add `data-lenis-prevent` to any new inner scroll area.
- While an `aria-modal` drawer/modal is open, Lenis is stopped so the page behind it can't scroll.
- Chakra's scroll lock (`blockScrollOnMount`) only runs for the first open modal and blocks wheel/touch outside it — so anything opened *on top* (e.g. `BookDetailDrawer` from `BooksTableModal`) can't scroll. `BooksTableModal` therefore turns it off and sets `overflow: hidden` on `<html>` itself; do the same for any modal that opens another drawer/modal over it.
- Programmatic scrolls go through `scrollToTop(y)` (not `window.scrollTo`) so they use the same easing. `window.scrollY` and scroll listeners keep working, because Lenis moves the real scroll position.

---

## Search Highlighting (`BookCard.jsx`)

`HighlightText` is a helper component (not exported) defined at the top of `BookCard.jsx`:

- Escapes the query for safe regex use.
- Splits the text string by the query (case-insensitive).
- Wraps matching parts in a Chakra `<Box as="mark">` with `bg="accentPrimary"` styling.
- Applied to: book `title`, `author`, and `oneLiner` fields.

The `searchQuery` prop flows: `App` → `BookGrid` → `BookCard`.

---

## Data Pipeline (`src/data/`)

```
csvString.js  →  parsedBooks.js  →  App.jsx (booksList state)
```

**`parsedBooks.js`** runs a custom CSV parser (handles quoted fields with commas) at module load time. It exports:

- `books`: Array of `{ id, title, author, category, link, summary, tags, keywords, coverUrl, recommender, ... }` objects
- `categories`: `Set<string>` of unique category strings

**Cleanup & enrichment applied at parse time** (precedence: curated > generated > CSV):

- `repairText` fixes mis-decoded UTF-8 ("RaÃºl" → "Raúl"); `cleanAuthor` strips Dr./MD/PhD.
- `categoryOverrides.js` also holds `titleOverrides` (CSV rows whose title is really a subtitle), `authorOverrides`, `excludedTitles` (duplicate rows) and `summaryOverrides`. Lookups accept the old CSV title too, so `bookCovers.js` etc. need no renames.
- `generatedBookMeta.js` (from `scripts/enrichBooks.mjs`, gpt-4.1) supplies summaries for books whose CSV summary was only a subtitle, 2 displayed `tags`, search-only `keywords`, and category fixes only where the old category was clearly wrong. `bookTags.js` still wins for tags. Review output in `reports/enrichment-review.md`.
- Every book object therefore has `tags` and `keywords` arrays — components read `book.tags`, not `bookTags`.
- `bookOneLiners.js` (from `scripts/generateOneLiners.mjs`, gpt-4.1, written from the final summary) gives each book `oneLiner`: "what is this book about in one sentence". Cards show `oneLiner` (falling back to `summary`); the full `summary` is shown only in `BookDetailDrawer`. Hand edits to that file are kept on rerun.

**After adding books**: `node scripts/enrichBooks.mjs` (only new titles) → `node scripts/generateOneLiners.mjs` (only new titles) → `npm run generate:embeddings` → `npm run eval:ask`.

**Warning**: `csvString.js` is ~486 KB. Vite will warn about chunk size during build. Do NOT restructure data or add dynamic imports without testing build output.

---

## Ask the Library (RAG) — `AskDrawer.jsx` + `src/utils/askSearch.js`

- **Index**: `public/embeddings.bin` (int8 vectors, ~530 KB) + `public/embeddings.meta.json` (titles, content hashes, scales, precomputed vectors for `src/data/askSuggestions.js`). Rows are keyed by **title**, not row id.
- **Rebuild**: `npm run generate:embeddings` re-embeds only books whose embedding text changed (and new suggestions); `--full` re-embeds everything. Run it after any CSV/summary/tag change.
- **Retrieval**: `hybridSearch` orders books by semantic similarity (text-embedding-3-small, 512d) plus a bonus for containing the question's terms weighted by rarity (IDF), so a telling term ("WWII", an author) separates close books while a common one ("women") doesn't reshuffle them. The list ends where the score drops 0.14 below the best (max 40; the drawer shows 15, then "Show more"). Plain BM25/rank fusion was tried and rejected: it rewards books that merely repeat a word. Returns `weak: true` when nothing really matches; the UI and librarian prompt say so.
- **Quality check**: `npm run eval:ask` compares the old semantic-only ranking with hybrid on a labelled query set. Run it before and after tuning any constant in `askSearch.js`.
- **API key**: never ship the OpenAI key to the browser (a key baked into the bundle was scraped and drained in Oct 2026). The site only calls the Cloudflare Worker in `proxy/` (URL from the `ASK_PROXY_URL` repo variable → `VITE_ASK_PROXY_URL`), which adds the key server-side. The Worker builds the OpenAI request bodies itself (`src/utils/askApi.js`), allows only `ALLOWED_ORIGINS`, and rate-limits 20 req/min per IP. Without `VITE_ASK_PROXY_URL`, Ask is hidden entirely (`ASK_ENABLED` in `src/utils/askConfig.js`): no Ask button, no "Ask the Library about …" on the empty state, no drawer. The key in `.env` is only for the Node scripts in `scripts/`.
- **Proxy deploy**: `.github/workflows/proxy.yml` (needs `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `OPENAI_API_KEY` secrets). Local: put `OPENAI_API_KEY=...` in `proxy/.dev.vars`, run `npx wrangler dev` in `proxy/`, and start Vite with `VITE_ASK_PROXY_URL=http://localhost:8787`.

---

## Key Components — Quick Reference

### `Header.jsx`

- Once the page's search box scrolls out of view (IntersectionObserver in `App.jsx`), the title is replaced by a compact search box sharing the same `searchQuery`; when that box scrolls back into view while the header box has focus, the cursor is handed to it, so only one search box shows. Changing the search/filters while deep in the list scrolls the results' start up under the header.

- Clicking the "Book Collection" title calls `onReset` (`handleReset` in `App.jsx`): clears search, category and People's Picks, restores the original book order and scrolls to the top
- Sticky with glassmorphism (`backdropFilter: blur(16px)`)
- Shrinks padding on scroll (`scrolled` state via `window.scrollY`)
- Animated amber underline expands on scroll
- "About" button (left of Tech Stack) opens `AboutModal.jsx`, a short "Why I read" note in Lora
- "Click me" button (left of About) opens `ReadingBenefitsDrawer.jsx`, a right-side drawer listing ten benefits of reading on one wooden signpost: odd-numbered benefits on planks pointing left, even-numbered on planks pointing right, each on its own level so they zigzag down the pole 1, 2, 3 … (each plank swings onto the post in turn with a Framer Motion spring; each plank painted its own soft colour (incl. yellow, orange, sea blue, light green) from `signPlank.1`–`signPlank.10` with dark `signText` lettering and a faint 1px `signPlankBorder` edge; `signWoodEdge`/`signText`/`signPole` tokens; the post stands in a slate-grey stone base (`signBase`); Rye heading, Lora lettering, no numbers on the planks; hovering a plank straightens it, nudges it 5px the way it points and deepens its shadow; reduced motion shows the finished post and skips the hover). The drawer body is a flex column: the post fills the height left under the heading, its ten rows share it, and the lettering is `clamp(12px, min(2.1dvh, 3.9vw), 19px)`, so the whole post fits the screen; below 420px of post height it scrolls
- Theme toggle (Moon/Sun) + Tech Stack modal trigger

### `NowReadingTag.jsx`

- "What I'm reading" paper tag hanging on twine at the top left, with clipped top corners, a reinforced eyelet and a stitched edge. It uses semantic tokens (`tagBg` and `tagTwine` were added for it), the Lora, Rye and Pacifico fonts, and a book-stack SVG in the three accents. The back is a ruled library card. The books are the titles listed in `src/data/currentlyReading.js` (up to 4; the card is sized for 3; with 4 it grows 40px while flipped to the list and shrinks back when flipped to the front; an empty list hides the tag).
- Tap flips it (3D `rotateY`) to show the books; tapping a book opens `BookDetailDrawer`. Dragging swings it about the top of the string, and it springs back into a slow idle sway. A drag only takes pointer capture once it passes 6px, so taps still reach the book buttons.
- It's rendered inside the same `zIndex={1}` layer as `Header` (at z 99, under the header's 100), so when the reader scrolls past 120px, or on phones, it tucks up under the glass header with only its rounded bottom showing. Tapping that bottom drops it down until the reader scrolls another 320px.
- Below ~1680px wide (md+), the page margin can't hold it, so `Controls.jsx` takes its left padding from `READING_TAG_CONTROLS_PL` (`src/components/readingTagLayout.js`), narrowing the search box and filters to start 232px from the edge. The tag (204px tall on md+; 244px while showing 4 books on its back) is sized to end above the first row of cards, which keeps its full width. Update `readingTagLayout.js` if the tag's size/position or the controls' `maxW`/padding change.

### `BookOfTheDay.jsx`

- Deterministic pick: seeded RNG using `year * 366 + dayOfYear`
- Changes pick every calendar day, same for all users
- Compact banner row between Header and Controls

### `Controls.jsx`

- Search: debounced input with clear (`X`) button
- Category: `<Select>` with sorted `Array.from(categories)`
- Shuffle: amber CTA button calls `onShuffle` in App
- Export menu: CSV of the shown books (category + People's Picks + search combined) or of all books. The Ask drawer has a matching "Download CSV" for all its results. Both use `src/utils/exportCsv.js` (columns: Title, Author, Category, Recommended by, Link, Description; UTF-8 BOM for Excel)
- Export menu also has "View as table": `BooksTableModal.jsx` shows the same CSV (`CSV_COLUMNS`) as a full-screen dataframe-style table — row index, sortable headers, Category and Recommended-by dropdowns plus Title and Author searches (all combined; searches are case/accent-insensitive), "rows × columns" shape, 200 rows at a time, Download CSV (of exactly what's shown) in the footer. Clicking a title opens `BookDetailDrawer` on top of the table. Rows are white striped with light gray (`tableBg`/`tableRowAlt`/`tableRowHover`/`tableBorder` tokens); the header keeps `tableHeadBg`. Shows the filtered books, or all books when nothing is filtered. Built to the `dataviz` skill: stat tiles, then a single-hue "Books by category" bar chart (`chartBar` token, validated against the app's own surfaces) whose bars filter the table below. Rules are in the comment at the top of the file

### `BookCard.jsx`

- Each card is a `<Box as="button">` with `data-group` (not `role="group"`) so `_groupHover` styles still fire
- Clicking a card calls `onSelect(book)` → opens `BookDetailDrawer` (external links now live in the drawer footer)
- Hover effect: `translateY(-8px)` + gradient top border reveal
- `h="full"` ensures cards in the same grid row share height

### `BookDetailDrawer.jsx`

- Chakra `<Drawer placement="right">` rendered once in `App.jsx`; `selectedBook` state + `useDisclosure` control it
- Shows category badge, title, author, tags, full summary; footer has Close + "Visit Link" (external)
- Each author name in "by …" is a button: it expands a "More by <author> on the shelf" list under it (the author's other books, A–Z, via `NextReadsList` with `showAuthor={false}`); clicking one opens it in the stacked drawer. Co-authors ("A and B", "A & B", "A, B") are separate buttons. `src/utils/authors.js` splits names and matches them ignoring case, accents and punctuation, so "Henry A Kissinger" = "Henry A. Kissinger"
- "Recommended by …" card uses the dusty-blue `recBg`/`recBorder` tokens (complements the orange accents)
- A book can have several recommenders: in `recommendations.js` set `recommender` to an array. `parsedBooks.js` exposes `recommenderList` (used by the People's Picks filter, so the book shows under each name) and `recommender`, the names joined with "and" (used for display, search, CSV export and embeddings)
- An optional `readingNote` (set in `recommendations.js`, e.g. who suggested the book) shows under the cover in a yellow callout (`noteBg`/`noteBorder`/`noteIcon` tokens) with a notebook icon; an optional `readingNotePoints` array is listed as bullets under it
- An optional `citedPapers` array (`[{ title, url, label? }]`, also in `recommendations.js`; titles use Fira Sans with a crimson→purple gradient (`paperTitleFrom`/`paperTitleTo` tokens); `label` shows in brackets after the title in italic blue (`paperLabel` token), e.g. "(RL)") shows below that as a "Papers cited in the book" list of external links, boxed in faint lavender (`papersBg`/`papersBorder` tokens)
- An optional `nextReads` array of collection titles (also in `recommendations.js`) shows last as a "Read next: books on similar topics" list, in a faint sage box (`nextReadsBg`/`nextReadsBorder` tokens; `NextReadsList.jsx`, Framer Motion: a plain list like the cited papers: book icon, title + author, eases right on hover; one staggered reveal; respects reduced motion); clicking one opens that book in a second `BookDetailDrawer` stacked on top. The drawer turns off Chakra's `blockScrollOnMount` and locks `<html>` overflow itself so the stacked drawer can scroll
- The "Surprise Me" button in `Controls.jsx` picks a random book from `filteredBooks` (respects active search/category filters) and opens it here

---

## Common Tasks

### Add a new field to book cards

1. Add the field name to the CSV and re-export `csvString.js`
2. Parse it in `parsedBooks.js` (add to `books.push({...})`)
3. Display it in `BookCard.jsx`
4. Optionally add it to the search filter in `App.jsx`

### Add a new component

- Place it in `src/components/`
- Use Chakra semantic tokens — **do not hardcode colors**
- Import and render in `App.jsx` or an existing component

### Change the search debounce delay

- Edit the `150` in `App.jsx`: `useDebounce(searchQuery, 150)`

### Add a new animation

- Framer Motion is already installed. Use `motion()` wrapping Chakra components.
- Keep exit animations short (`< 0.2s`) to avoid feeling sluggish during filtering.

---

## Known Issues / Future Work

- **Bundle size warning**: `csvString.js` chunk is large. Consider lazy-loading or fetching from `/public/` on mount.
- **Reading List ("My Shelf")**: Not yet implemented. Plan: LocalStorage-based per-book status (Want to Read / Reading / Read), toggled via icon buttons on each card.
- ~~**Detail Drawer**~~: ✅ Implemented (`BookDetailDrawer.jsx`). Future polish: cover image placeholder.
- **Keyboard Navigation**: ArrowKey navigation through cards and `Esc` to clear search would improve accessibility.
- **CLAUDE.md outdated?**: After any major architectural change (new state, new libraries, new components), update this file.

---

## Running Locally

```bash
cd /Users/senthilpalanivelu/my-reading
npm run dev        # starts Vite dev server at http://localhost:5173
npm run build      # production build (watch for chunk size warnings)
npm run preview    # preview production build locally
```
