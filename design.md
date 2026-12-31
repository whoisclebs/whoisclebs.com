---
name: O Curioso
source: "Mockup whoisclebs-fonte (illustrated edition), ported to SvelteKit"
colors:
  black: "#191824"
  cream: "#FFF9ED"
  gold: "#FFD447"
  orange: "#EF502C"
  brick: "#B02E19"
  sky: "#9CBDF7"
  blue: "#3084C2"
  lime: "#DDF2A6"
  peach: "#FFCCBA"
  ice: "#C9E6FA"
typography:
  display:
    fontFamily: Figtree
    fontWeight: 830
    letterSpacing: "-0.046em"
  text:
    fontFamily: Figtree
    fontWeight: 500
  mono:
    fontFamily: JetBrains Mono
rounded:
  control: 0.82rem
  card: 1.25rem
  media: 0.9rem
  pill: 2rem
layout:
  pageMaxWidth: 1330px
  pageGutter: "6.5vw (5.25vw up to 760px)"
  articleMeasure: "36.5em, about 74 characters"
---

## Overview

whoisclebs.com is the personal site of a software engineer in João Pessoa, in
pt-BR and English. It looks like a small printed edition: cream paper, black
ink, a few flat inks, halftone dots. The star is **O Curioso**, a question mark
with two eyes and an orange dot for a body, who shows up in every drawing.

The implementation is plain CSS: custom properties in `src/styles/tokens.css`,
shared classes in `src/styles/base.css`, scoped styles in Svelte components.
There is no Tailwind. Exact values live in the tokens, not in this file.

## Themes

- **Light (paper) is the default** for everyone. The system preference is not
  followed: dark is a choice, made with the header button, the sun on the home
  desk, the terminal's `theme` command or the phone's app. It is stored in
  `localStorage` as `whoisclebs.theme`, and `src/app.html` applies it before
  the first paint.
- **Dark (ink)** swaps the semantic tokens through `data-theme="dark"`.
- **`.on-dark`** is a dark island inside any theme: terminal, menu drawer,
  contact band, pocket console, phone screen. Anything with a fixed dark
  background needs it, or its text turns dark on dark in the light theme.
- `scripts/check-contrast.mjs` checks every declared pair against WCAG AA in
  both themes.

## Colors

- **Gold** is the action color: the primary button, underlines, the sheet
  behind a print. Always with black text.
- **Orange** is for large shapes and the full stop after a title. It fails AA as
  small text; use **brick** for words on paper.
- **Sky** is water, clouds and focus on dark. **Blue** is focus on paper.
- **Lime, peach, ice** belong to the three featured project cards.
- **Pink** is only for easter eggs.

Do not add interface colors.

## Typography

One family, **Figtree**, does everything: weight 830 with tight tracking for
titles, 500 for text. **JetBrains Mono** is for code, commands, dates and
device screens. Both are self-hosted; only Figtree is preloaded.

Titles are in sentence case and end with an orange dot drawn in CSS (`.dot`).
Reading text goes from 18 to 20px at 1.75 line height.

## Shape, Depth and Motion

- Things that look printed have a 2px ink outline and a hard, unblurred shadow
  (`--shadow-hard`): the primary button, prints, dialogs, the current card.
- Prints sit on a gold sheet, tilted a couple of degrees the other way.
- Lists are separated by 1px rules, not boxes.
- Soft shadows only on physical objects (laptop, phone, console, books, die).
- Motion is short and springy. With `prefers-reduced-motion` nothing moves,
  scales or loops; opacity and color still change.
- Focus is a 3px outline on everything. Touch targets are at least 44px.

## Illustration

Art lives in `static/art`. The rules for new drawings:

- Colors: black, cream, gold, orange, sky. Nothing else, no gradients.
- Outlines of 5 to 8 units with round joins; shade with halftone dots.
- O Curioso uses the brand symbol from `src/lib/brand/symbol.ts`, with the
  orange dot below it. He is always doing something.
- Decorative drawings have an empty `alt`; the home desk describes itself.

The 404 scene (`src/lib/components/notfound/LostAtSea.svelte`) is inline SVG so
it can follow the theme: day on paper, night with a moon in the dark. O Curioso
is lost in a small boat and the Cabo Branco lighthouse is looking for him.

## Pages

- **Home:** name and one sentence next to the illustrated desk, whose objects
  are real buttons and links (computer opens the terminal, sun switches the
  theme, notebook, mug and key go to pages). Then the place bar, featured
  projects, latest writing, skills, a short story and the contact band. A
  greeting in several languages plays once per visit and can be skipped.
- **Header:** six destinations, language, theme and contact. Up to 990px the
  destinations move to a drawer. After the first screen a floating button opens
  the same drawer. Without JavaScript everything stays in the header as links.
- **Blog** (`/escrita/`): search and topic links. **Projetos:** featured,
  projects with a page of their own, public repositories with search.
- **Sobre** has the paper photos and the cartridge that opens the pocket
  console. **Livros** is a shelf. **Hobbies** has the d20 and the workbench: a
  laptop with the terminal on wide screens, a phone with apps on narrow ones.
- **Skills** is another site, `skills.whoisclebs.com`, in another repository.

## Objects

The laptop, phone, console, books and die are objects, not interface.

- They have real faces, thickness and one light source. If one looks like an
  icon, it is not finished.
- Text on a screen never sits under a 3D transform.
- Every transition can be interrupted. Reduced motion skips the lid swing and
  the boot video (`static/media/boot-v1.*`, the only video on the site).
- Never print an invented title on a book spine.

## Easter Eggs

They always need a gesture and load outside the entry bundle.

- `/` opens the terminal on the home page. `?` opens the shortcut panel. `g`
  then `a`, `p`, `s` or `h` navigates.
- The Konami code toggles neon mode. Typing `clebs`, `sudo` or `rm -rf` answers
  with a toast, and so do five taps on the footer wordmark.
- Nothing shown is fake telemetry: anything that looks like a measurement is
  measured in the browser or read from the site's content.

## Content Voice

Plain and direct, first person. No slogans, no emoji, no invented facts about
clients or employers. Interface labels are short and in sentence case. Every
string exists in pt-BR and English.

## Implementation Guidance

- Colors, type and spacing come from the semantic tokens. Raw hex is allowed in
  drawings and in the material of a physical object, scoped to its component.
- Islands (terminal, console, die, shelf, easter eggs) load with dynamic
  `import()`. The home entry bundle has a 90 KiB gzip budget. Keep Zod and long
  texts out of it: the header, the footer and the routes import from
  `src/lib/content/identity.ts`, never from `library.ts` or `schema.ts`.
- Every `<img>` carries `width` and `height`.
