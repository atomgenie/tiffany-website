---
name: edit-content
description: Step-by-step recipes to edit Tiffany's portfolio content - project text, images, videos, PDFs, new projects, project order, intro, contacts, CV. Read it before any edit.
---

# Editing the portfolio content

All content is in JSON files and a few media folders. Follow the recipe that matches the request, then run `npm run check`.

## Rules

1. Visible text is in **French**. Use the typographic apostrophe `’` (as in `l’objet`), not `'`.
2. Never write image `width`/`height` by hand: copy them from what `npm run add-media` prints.
3. Never give a new image the name of an existing file. `npm run add-media` always picks a new name.
4. A project’s **slug** is its file name: `src/content/projets/<slug>.json`, media in `public/projets/<slug>/`.
5. JSON must stay valid: double quotes `"`, commas between items, no comma after the last item of a list.
6. After every change: `npm run check`, and fix every `ERROR`.

## Find things

- List the projects: `ls src/content/projets/`. Each file has a `"name"` (the title shown on the site).
- Find a text: `rg -n "a few words of it" src/content/projets/`. Search for 2–4 words: the text may be split in pieces.
- Order of projects on the site: the `entries` list in `src/lib/projects.ts` (1st line = project 01).

## Recipes

### Change text in a project

1. Find the text (see above) in `src/content/projets/<slug>.json`.
2. Change the words inside the quotes. Keep the structure `["text"]` / `["text", [["b"]]]` (see Rich text).
3. `npm run check`.

To add a paragraph, add a block `{"type": "text", "rich": [["Le nouveau paragraphe."]]},` in the `"blocks"` list at the right place.
For a section title, use a `sub_header` block (see Blocks).

### Add images, videos or PDFs

1. Run `npm run add-media -- <slug> .adorable/uploads/<file1> .adorable/uploads/<file2>`.
   It accepts photos (JPG, PNG, HEIC…), videos (MP4, MOV) and PDFs. It resizes, renames and copies them, then prints blocks like:
   ```
   { "type": "image", "media": { "src": "/projets/museum/photo-atelier.jpg", "width": 1800, "height": 2400 } },
   ```
2. Paste the printed blocks into the `"blocks"` list of `src/content/projets/<slug>.json`, where they should appear.
3. Optional: add a caption `"caption": [["Légende"]]`, or put two images side by side in a `column_list` (see Blocks).
4. `npm run check`.

YouTube video: no file needed. Add `{"type": "video", "youtube": "VIDEO_ID", "title": "Titre"}`.
`VIDEO_ID` is the 11 characters after `youtu.be/` or `watch?v=` in the link. Long videos are better on YouTube.

### Replace an image

1. `npm run add-media -- <slug> .adorable/uploads/<new file>`.
2. In the old image block, replace only the `"media": {…}` object with the printed one. Keep `caption` and `display`.
3. `npm run check`. If it warns that the old file is not used anymore, delete that file (`rm public/projets/<slug>/<old file>`).

### Remove an image, video or PDF

1. Delete its block from `"blocks"` (watch the commas).
2. `npm run check`, then delete the file it reports as not used anymore.

### Move a block

Cut the whole block `{ … },` and paste it at its new place in the `"blocks"` list. Then `npm run check`.

### Project details

At the top of `src/content/projets/<slug>.json`:

```json
{
  "slug": "la-retirada",
  "name": "La Retirada",
  "subtitle": "design de médiation (stage UOSMV)",
  "year": 2026,
  "context": "Un Œil Sur Ma Ville, Toulouse",
  "cover": {"src": "/projets/la-retirada/p22-1.jpg", "width": 2400, "height": 1699},
  "coverFocus": 0.5,
  "links": [{"label": "Voir la vidéo", "href": "https://youtu.be/…"}],
  "blocks": []
}
```

- `name`: the title. **No `.` at the end**: the site adds it. Changing it does not change the web address.
- Never change `slug` (ask Tâm).
- `year` is a number without quotes: `2026`.
- `cover`: the image on the home page and at the top of the project page. To change it, run `npm run add-media`
  and copy the printed `media` object (`{"src": …, "width": …, "height": …}`) as the `cover` value.
- `coverFocus`: which part of the cover stays visible when it is cropped: `0` = top, `0.5` = middle, `1` = bottom.
- `links`: buttons under the title. `href` starts with `https://` (or `mailto:` for an email).

### Add a project

1. Choose the slug from the name: lowercase, no accents, words joined by `-`. "Le Potager gourmand" → `le-potager-gourmand`.
2. `npm run new-project -- <slug> "Nom du projet"`. To place it after another project, add `--after <other-slug>`
   (default: last). It creates the project file and adds it to the list.
3. Add its images: `npm run add-media -- <slug> .adorable/uploads/<files>…`, paste the printed blocks into `"blocks"`.
4. Fill in `subtitle`, `year`, `context` and `cover`, write the text blocks, and delete the placeholder text.
5. `npm run check` and `npm run typecheck`.

### Reorder projects

In `src/lib/projects.ts`, move lines up or down in the `entries` list (e.g. the line `  museum,`). Keep the comma at the end of each line.
Do not touch the `import` lines. Then `npm run check` and `npm run typecheck`.

### Remove a project

Ask Tiffany to confirm first. Then:

1. In `src/lib/projects.ts`, delete its `import … from "@/content/projets/<slug>.json";` line and its line in the `entries` list.
2. `rm src/content/projets/<slug>.json` and `rm -r public/projets/<slug>`.
3. `npm run check` and `npm run typecheck`. If another project links to it, remove that link.

### Intro, contacts, CV, portfolio

All in `src/lib/site.ts`. Change only the text between quotes.

- `intro`: the sentence at the top of the home page. The word "médiation" is shown in green automatically.
- `siteDescription`: the short description shown by search engines and when the site is shared.
- `contacts`: one line per contact. `value` is the text shown; `href` is the link:
  `mailto:adresse@exemple.fr`, `tel:0612345678` (no spaces), or `https://…` for a website.
- New CV or portfolio PDF:
  1. Copy it with a **new name**: `cp .adorable/uploads/<file>.pdf public/documents/tran-tiffany-cv-2027.pdf`
     (`tran-tiffany-portfolio-2027.pdf` for the portfolio).
  2. In `documents`, update `href` (`"/documents/tran-tiffany-cv-2027.pdf"`) and `label` (`"CV 2027"`).
  3. Delete the old PDF from `public/documents/`.
  4. `npm run check` and `npm run typecheck`. If the PDF is over 25 MiB, compress it:
     `gs -q -dNOPAUSE -dBATCH -dSAFER -sDEVICE=pdfwrite -dDownsampleColorImages=true -dColorImageResolution=200 -sOutputFile=public/documents/<new name>.pdf .adorable/uploads/<file>.pdf`

A new portrait or share image goes to Tâm (it needs a cut-out picture).

## Rich text

Texts (`rich`, `caption`) are a **list of pieces**. Each piece is `["text"]` or `["text", [styles]]`:

```json
"rich": [
  ["L’objectif de ce "],
  ["jeu de piste", [["b"]]],
  [" est de faire découvrir "],
  ["le musée", [["a", "https://www.museum.toulouse.fr"]]],
  ["."]
]
```

- Keep the spaces at the edges of pieces: `["Un "], ["mot", [["b"]]], [" ici."]`.
- Styles are lists inside a list: `[["b"]]`, `[["b"], ["i"]]`. Never `["b"]` alone.
- `["b"]` bold, shown as a **green keyword**: 1–3 key phrases per paragraph, as in her PDFs.
- `["i"]` italic. `["a", "https://…"]` a link. `["a", "/projets/<slug>"]` a link to another project.

## Blocks

`"blocks"` is a list of blocks separated by commas. Every kind of block:

```json
{"type": "text", "rich": [["Un paragraphe."]]}
{"type": "text"}
{"type": "sub_header", "rich": [["Titre de section"]]}
{"type": "sub_sub_header", "rich": [["Sous-titre"]]}
{"type": "quote", "rich": [["Une citation mise en avant."]], "size": "large"}
{"type": "bulleted_list", "rich": [["Premier point"]]}
{"type": "numbered_list", "rich": [["Première étape"]], "start": 1}
{"type": "callout", "icon": "💡", "color": "teal_background", "rich": [["Encadré."]], "children": []}
{"type": "divider"}
{"type": "image", "media": {"src": "/projets/<slug>/photo.jpg", "width": 1800, "height": 2400}, "caption": [["Légende"]], "display": {"width": 600}}
{"type": "video", "youtube": "dQw4w9WgXcQ", "title": "Titre de la vidéo"}
{"type": "video", "media": {"src": "/projets/<slug>/film.mp4"}}
{"type": "pdf", "media": {"src": "/projets/<slug>/dossier.pdf"}, "title": "Dossier de recherche"}
{"type": "file", "media": {"src": "/projets/<slug>/plans.zip"}, "title": "Télécharger les plans"}
```

- `{"type": "text"}` alone is an empty line (extra space).
- `sub_header` is the usual section title.
- A list is one block per item: three points = three `bulleted_list` blocks in a row.
- `divider` is the green wavy line between sections.
- Image `display.width` (in px) shows it smaller than the full width; `display.align` can be `"left"`, `"center"` or `"right"`.
- `pdf` shows the PDF in the page; `file` is only a download link.
- `color` (on text, titles, quotes, lists, callouts): `gray`, `brown`, `orange`, `yellow`, `green`, `teal`, `blue`, `purple`, `pink`, `red`,
  or the same with `_background` (`"teal_background"`). Use rarely.

Side by side (two images, or an image and a text): a `column_list` holds only `column` blocks.
Each column has a `ratio` (its share of the width, adding up to 1) and its own `children` blocks:

```json
{
  "type": "column_list",
  "children": [
    {"type": "column", "ratio": 0.5, "children": [
      {"type": "image", "media": {"src": "/projets/<slug>/a.jpg", "width": 1600, "height": 1200}}
    ]},
    {"type": "column", "ratio": 0.5, "children": [
      {"type": "text", "rich": [["Texte à côté de l’image."]]}
    ]}
  ]
}
```

On phones, columns are shown one under the other.

## Reading `npm run check`

- It ends with the number of errors. `0 errors` = done. Warnings don’t block.
- Each `ERROR` gives the file, the place and the fix. `blocks[3].children[0].media` = 4th block → its 1st child → `media`
  (counting starts at 0).
- A JSON syntax error gives a line and column: usually a missing or extra comma, or a missing quote.
