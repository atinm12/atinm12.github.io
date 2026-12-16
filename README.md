# atinm12.github.io

Atin Mathur's personal portfolio, presented as an interactive **open book**. Built as a
fast, static site (plain HTML / CSS / vanilla JS, no build step) and deployed on GitHub
Pages at **https://atinm12.github.io**.

## Structure

| File | Purpose |
| --- | --- |
| `index.html` | Page shell: header, book stage, foldout, templates. |
| `content.js` | **All content** and every `[PLACEHOLDER]`. Edit this to fill the site in. |
| `app.js` | The engine: page-flip, hash routing, keyboard/scroll/swipe, foldouts, guestbook. |
| `style.css` | Book design; responsive (single page below 768px); respects reduced motion. |
| `config.js` | Supabase URL + anon key for the guestbook (placeholders until filled in). |
| `supabase-setup.sql` | Creates the `notes` table + row-level-security policies. |
| `headshot.png` | Portrait. |
| `resume.pdf`, `og-image.png` | **Placeholders** — replace with the real files. |

## Filling it in

Open `content.js` and replace the `[ALL-CAPS BRACKETED]` placeholders (they render with a
yellow highlight on the live site so they're easy to spot). You never need to touch the
layout code.

## Guestbook

The "Notes to the Author" chapter reads approved notes from a Supabase table. Until
`config.js` has real values, the site shows local seed notes and the form displays a
friendly "coming soon" message. To enable it: run `supabase-setup.sql` in your Supabase
project, then paste the project URL and anon key into `config.js`.

## Deploy

GitHub Pages serves the repository root directly — just commit and push to `main`; no
build step. Settings → Pages → Branch: `main` / root.

---
Built with AI assistance (Anthropic's Claude via the Claude Code CLI); AI contributions
are cited inline in the source and in `PROMPT_LOG.md`.
