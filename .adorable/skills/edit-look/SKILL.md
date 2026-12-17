---
name: edit-look
description: Recipes for small changes to the look of Tiffany's portfolio - sizes, spacing, colors from the palette, phone display, the fixed texts of the pages (titles, buttons, menu, footer), hiding, moving or adding a simple element. Read it before any change to the look.
---

# Small changes to the look

The whole look is in one CSS file, `src/app/globals.css`. The pages are four `.tsx` files.
A small change touches **one or two places**: a value, a color, a text, an element moved or hidden.

## Is it small?

Small (do it): make something bigger, smaller, closer or further apart; another color **of the palette**; change a fixed text
of the pages; hide or show something (everywhere, or only on phones); move an element or a home section; add a button or a
line of text styled like an existing one; more or fewer contour lines.

Not small (send it to Tâm, see `.adorable/AGENTS.md`):

- It needs more than about **20 changed lines**, a new file, or a file not listed below.
- A new kind of element (carousel, menu that opens, filter, form, map, new animation), anything that reacts to clicks
  other than a link, or a redesign ("refais la page d’accueil", "change tout le style").
- New fonts, a color **outside the palette**, or changing the identity colors `--ink`, `--ink-home`, `--lime`, `--lime-pale`, or the title font and its bold (`--display-stroke`).
- The project strip’s behaviour, the content blocks’ HTML, the browser tab title, the share image, the page addresses.

## Where things are

| What Tiffany sees | File | CSS class in `globals.css` |
| --- | --- | --- |
| Blue top bar: "Tran Tiffany.", menu "Projets · À propos", white "CV ↓" button | `src/components/SiteChrome.tsx` (`SiteHeader`) | `.site-header`, `.site-brand`, `.site-nav`, `.pill-solid` |
| Home: huge name "Tran Tiffany." (2nd word green) | `src/app/page.tsx` | `.hero h1`, `.hero h1 span` |
| Home: intro sentence (its words: skill `edit-content`) | `src/lib/site.ts` | `.hero-lede` |
| Home: "CV" and "Portfolio" buttons | `src/app/page.tsx` | `.hero-actions`, `.pill`, `.pill-lime` |
| Round green sticker "design de médiation" | `src/app/page.tsx` | `.sticker`, `.hero .sticker` |
| Contour lines on blue | `<Rings … />` in the `.tsx` files | `.hero > .rings`, `.site-header .rings`, `.site-footer .rings`, `.next-project .rings` |
| Home: strip of project images with arrows | (behaviour: Tâm) | `.strip`, `.strip-tile`, `.strip-label`, `.strip-controls` |
| Home: "Projets." numbered list | `src/app/page.tsx` | `.section-title`, `.index-row`, `.index-number`, `.index-name`, `.index-sub`, `.index-year` |
| Home: "À propos." portrait, text, contacts, PDF buttons | `src/app/page.tsx` | `.about`, `.about-portrait`, `.about-text`, `.contact-list`, `.doc-links` |
| Footer: big name, contact links, small sentence | `src/components/SiteChrome.tsx` (`SiteFooter`) | `.site-footer`, `.site-footer-name`, `.site-footer-links`, `.site-footer small` |
| Project page: numbers 01… on the left | `src/app/projets/[slug]/page.tsx` | `.project-index` |
| Project page: "← Tous les projets", title, subtitle, year/context pills | same | `.back-link`, `.project-title`, `.project-subtitle`, `.project-meta` |
| Project page: round sticker with the number | same | `.project-head .sticker` |
| Project page: cover image | same | `.project-cover` (shape: `aspect-ratio`) |
| Project page: text and images | (the content itself: skill `edit-content`) | `.block-text`, `.block-h2` (section titles), `.block-h3`, `.block-caption`, `.block-quote`, `.block-divider`… |
| Project page: giant letter at the bottom | same | `.project-end`, `.project-letter` |
| Project page: blue "Projet suivant →" band | same | `.next-project`, `.next-label`, `.next-name`, `.next-sub`, `.next-tile` |
| "Page introuvable." | `src/app/not-found.tsx` | `.not-found` |

Find a class: `rg -n "\.index-name" src/app/globals.css`. Find a text: `rg -n "Tous les projets" src/`.
The name "Tran Tiffany." is written 3 times: top bar and footer (`SiteChrome.tsx`), home (`page.tsx`).

## The palette (color tokens)

Colors are **tokens**: write `var(--keyword)`, never `#a2b524`, `rgb(…)` or a color name. Tokens switch by themselves in dark mode.

| Token | Use |
| --- | --- |
| `--ink` | ultramarine blue: blue bands, buttons on white. Not for text on the page (unreadable in dark mode): use `--heading` |
| `--ink-home` | brighter blue of the home page's big blue area (`.hero` uses it as its `--ink`); project pages keep `--ink` |
| `--heading` | titles on the page (blue, pale blue in dark mode) |
| `--text` / `--muted` | normal text / secondary text (grey) |
| `--keyword` | green text on the page (the bold keywords) |
| `--lime` | vivid green: green text **on blue**, stickers, green buttons, lines, dots, waves |
| `--lime-pale` | pale green: only the light tint when hovering the project list |
| `--on-ink` | white, on blue |
| `--paper` / `--paper-alt` | page background / slightly tinted background |
| `--line` | thin separator lines |

Other values: `--gutter` (page side margin), `--content-width` (width of the text column), `--radius` (rounded corners),
`--column-gap` (space between side-by-side columns).
Tiffany may ask to adjust a token (e.g. "le vert du texte un peu plus foncé"): change its value in the first `:root { … }`
(light mode), and in the `@media (prefers-color-scheme: dark)` one too if it is listed there and she means dark mode.
Never `--ink`, `--ink-home`, `--lime`, `--lime-pale` (send to Tâm). `--keyword` is the same green as `--lime`.

## Recipes

Before editing, **copy the exact lines you change** in your notes, so you can put them back if needed.

### Change a size or a spacing

1. Find the rule of the element (table above) and change only the value: `font-size: 30px;` → `font-size: 36px;`.
2. `clamp(40px, 6vw, 64px)` = smallest (phones), growing value, largest (big screens). To change "everywhere", change all three
   in proportion; for phones only, change the first; for big screens only, the last.
3. Search the class in the "responsive" part at the end of the file: if it is there, phones use that value instead.
4. Space *inside* an element is `padding`, space *around* it is `margin`, space *between* items is `gap`.
   Two values = top/bottom then left/right; four = top, right, bottom, left.

### Change a color

Replace the value with another token from the palette: `color: var(--heading);` → `color: var(--keyword);`.
On the blue bands (top bar, home, footer, "Projet suivant"), use `--on-ink` or `--lime`. Elsewhere, `--heading`, `--text`,
`--muted`, `--keyword`. Only exception: the translucent whites `rgba(255, 255, 255, 0.3)` of the contour lines and lines on blue.

### Only on phones (or only on computers)

At the end of `globals.css`, two blocks hold the phone rules: `@media (max-width: 640px) { … }` (phones) and
`@media (max-width: 900px) { … }` (phones and tablets). Add the rule **inside** the right block (before its last `}`),
with the same selector as the normal rule:

```css
@media (max-width: 640px) {
  /* existing rules… */

  .hero-lede {
    font-size: 16px;
  }
}
```

Never start a new `@media` for phones. For computers only, change the normal rule and put the old value back in the phone block.

### Hide or show an element

- Hide it: add `display: none;` to its rule, or in the phone block to hide it only on phones.
- To remove it for good from a page, delete the whole element in the `.tsx` file, from `<tag` to its matching `</tag>`
  (or the single `<… />`). Watch for elements inside it.
- An element hidden on phones (e.g. `.index-year`, the menu link "À propos") is shown again by removing its `display: none;`
  from the phone block.

### Change a fixed text of the pages

Texts that are not content: menu, buttons, section titles, "Tous les projets", "Projet suivant", the sticker, the footer sentence,
"Page introuvable". Find it with `rg -n "the words" src/` and change only the words between `>` and `<`:

```tsx
<small>Designer d’objets spécialisée en médiation · Toulouse</small>
```

- Keep the final full stop of titles ("Projets.", "À propos.", "Tran Tiffany."): it is part of her style.
- Use `’` for apostrophes. `{ } < >` can’t be typed in a text.
- `<br />` is a line break (the sticker uses it). The `↓` (download) and `↗` (external link) arrows are part of the text.
- Never change what is inside `{…}` (e.g. `{project.name}`, `{documents.cv.label}`): it comes from the content.

### Move an element or a home section

Cut the whole element, from `<tag` to its matching `</tag>`, and paste it at its new place, between two elements.
The home page has three sections, in order: `<section className="hero">`, `<section … id="projets">`, `<section … id="a-propos">`.
Keep `id="projets"` and `id="a-propos"`: the menu links point to them.

### Add a button, link or line of text

Copy an existing element and change its text and link:

```tsx
<a className="pill" href="https://www.instagram.com/…" target="_blank" rel="noopener noreferrer">
  Instagram ↗
</a>
```

- Link to a page of the site: `<Link href="/projets/museum">Museum</Link>` (no `target`).
- Classes for buttons: `pill` (outlined), `pill pill-lime` (green), `pill pill-solid` (white, on blue).
- A new contact belongs in `contacts` (skill `edit-content`), not here: it then appears in "À propos" and the footer.

### Contour lines

`<Rings className="rings" rings={12} seed={11} />`: `rings` is the number of lines, `seed` another shape (any whole number).
Their place, size and transparency are in the CSS (`.hero > .rings`: `right`, `top`, `width`, `color`).

### New CSS class

Only if no existing class fits: name it after its area (`hero-note`, `about-quote`), write its rule next to the related ones
in `globals.css`, and add `className="hero-note"` on the element (`className`, not `class`).

## Rules for `.tsx` files

You may only: change texts, change `className` or `rings`/`seed` values, and copy, move or delete whole elements.
Never add, remove or change: `import` lines, `"use client"`, `export`, functions, `{…}` expressions, `style={{…}}`, `onClick` or
other `on…`, `key`, `aria-…`, `ViewTransition`, the `<Image>` settings. Never edit `layout.tsx`, `ProjectStrip.tsx`, `Blocks.tsx`,
`RichText.tsx`, `Rings.tsx`.

## After every change

1. `npm run check-ui`. Fix every `ERROR`: it gives the file, the line and the fix. "answers 500" means a page is broken:
   the message below it shows the file and line. It also refuses changes to files you may not edit.
2. If you changed a `.tsx` file: `npm run typecheck` and `npm run lint`, no `error`.
3. Still an `ERROR` after 3 attempts: put back the lines you noted, run `npm run check-ui` again, and send the request to Tâm.
4. Tell Tiffany which page to look at. If the change is for phones, tell her to look at the preview at phone size.
   If it changes colors, mention that the site also has a dark mode (her computer’s setting) that follows the same palette.
