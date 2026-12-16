# Prompt Log

This file logs the human prompts used to build this website with AI assistance
(Anthropic's Claude, via the Claude Code CLI). Every code change was generated or
edited by the AI in response to the prompts below; the AI's contributions are also
cited inline as comments in the source files.

Prompts are listed in chronological order, reproduced verbatim. Short confirmations
(e.g. "yes", "push") are kept for completeness. Some prompts included a reference
image, noted where applicable.

---

### Prompt 1
```
on the website, i want the top to be a small bio. i want it to say: "Hi! My name is Atin Mathur and I'm from Princeton, NJ. I'm a student at Carnegie Mellon University majoring in Information Systems and Human-Computer Interaction. On campus, you can find me in different organizations around campus, taking classes, or eating halal food." i want to keep it simple, as after i finish putting the info on the website i will make the ui better. how would it look when you do this
```

### Prompt 2
```
i need to cite ai through comments for when i use it, so do that when u make changes.
```

### Prompt 3
```
these are four experiences:
This summer, I worked as a Research Assistant at CMU's McLearn Lab under Prof. Bruce M. McLaren, developing and evaluating an LLM-powered Socratic dialogue tutoring system targeting students' decimal misconceptions.

TailorTab is a Chrome extension that surfaces search results tailored to a user's common search patterns and the time of day. It placed 3rd out of 1,300+ teams at the Mind the Product World Product Day Hackathon.

At Zetheta Algorithms, I built an autonomous financial research agent that plans and executes multi-step research tasks, pulling from 10+ tools and a 3-layer memory system to limit hallucinations.

Riseva is an AI-powered educational tool with 15 customizable parameters that lets teachers guide an LLM's output to shape student thinking, delivering personalized student responses and real-time insights into how students are reasoning. It placed 2nd out of 60+ teams at ProdHacks.

make an experience section below the bio
```

### Prompt 4
```
add placeholders for these things, and a menu on the top of the screen:

* About You: Include your bio, photo, interests, and skills. Make it personal and engaging.
* Projects: Showcase your work. Start with placeholders for future projects, but include this portfolio project itself.
* Contact Information: Provide ways for visitors to reach you (email, GitHub, LinkedIn, etc.)
* Use a clean, modern design that's easy to read and navigate
* Be sure to properly credit any sources for images or text or templates you use
```

### Prompt 5
```
what info do i still need to enter myself
```

### Prompt 6
```
label the bio. then, create a top header with bio, experience, contact me sections.
```

### Prompt 7
```
make the website pickleball themed.
```

### Prompt 8
```
make the website ui pickleball themed.
```

### Prompt 9
```
before u do anythign quick question, should all the website be made in index.html or r you making more files
```

### Prompt 10
```
yes split it, whatever you think is best
```

### Prompt 11
```
remove the pickleball design, go back to how it was before
```

### Prompt 12 _(included a reference image)_
```
this is the ui i want you to make. remove the bounce to explore text. use this ui, but keep the info from my website. if there is any info on the ui that i dont currently have in my webstie, add place holders.
```

### Prompt 13
```
are you working
```

### Prompt 14
```
if i view the link should i be able to see the changes right now
```

### Prompt 15 _(included a reference image)_
```
make the left menu go all the way to the right, or as much as possible until the design is still good.
```

### Prompt 16 _(included a reference image)_
```
add this headshot in the bio section
```

### Prompt 17
```
remove the logo
```

### Prompt 18
```
the headshot is a png, not jpg
```

### Prompt 19
```
its there
```

### Prompt 20
```
yes
```

### Prompt 21 _(included a reference image)_
```
as i said before, make the left menu go all the way to the left to eliminate the empty space. also, why isnt the picture showing
```

### Prompt 22
```
make the left menu go all the way to the lefy
```

### Prompt 23 _(included a reference image)_
```
replace all current pickleballs drawn on the webstie with this pickleball (but remove the white background on this image)
```

### Prompt 24
```
the file is called pickle.webp
```

### Prompt 25
```
push it
```

### Prompt 26
```
can you make the ball on the top be an animation and constantly look like its bouncing from left to right in the top of the page
```

### Prompt 27
```
push
```

### Prompt 28
```
tell me what info i need to fill in
```

### Prompt 29
```
linkedin url: https://www.linkedin.com/in/atinmathur12/

tailortab explore link: https://github.com/atinm12/TailorTab

remove links for riseva

remove the view all projects link

for email, use atinm@andrew.cmu.edu
```

### Prompt 30
```
push
```

### Prompt 31
```
for tailor tab, say 3rd/1300+ participants, for riseva say 2nd/60+ participants
```

### Prompt 32
```
yes
```

### Prompt 33
```
can you upload a copy of the prompt log in the github repo
```

### Prompt 34
```
yes, push
```

### Prompt 35
```
are all these requirements met:
[pasted the assignment's full "Detailed Requirements" and "Grading Rubric"
(content, technical, AI-usage, and interactivity requirements) — asking whether
the site satisfies all of them]
```

### Prompt 36 _(included a reference image)_
```
my skills: Java, Python, SQL, HTML, CSS, JavaScript, Microsoft Office Suite, English, Hindi, Spanish
```

### Prompt 37 _(provided as an attached specification document)_
```
Rebuild my portfolio as an "open book" website. [Full ~200-line spec attached as
claude-code-prompt-book-website.md.] The home page shows a book already open on a
desk; each section is a chapter reached by turning pages, wrapping a fast, real-HTML
site with shareable URLs, keyboard support and a separate mobile layout.

Key requirements: remove old projects (This Portfolio Website, Crossy Road, Guess the
Weather, Ask Atin, Classwork Organizer, Heard It, Idea Storer, SkillBridge) and the
Connex AI experience; show my OK before deleting any files. Keep headshot.png. Put all
content in one data file so placeholders can be filled without touching layout code;
never invent facts — write unknowns as [ALL-CAPS BRACKETED] placeholders and highlight
them. Chapters: Home, About, Projects, Experience, Leadership, Outside of Work, Connect,
Notes to the Author (a Supabase-backed guestbook with seed-note fallback). Projects
(TailorTab, Riseva, + 3 placeholder projects) and roles each get a summary page with a
"Read the full story" deep-dive foldout. Page turning via contents rows, page corners,
edge arrows, arrow keys, scroll (one flip per gesture) and swipe; hash URLs per chapter
and item; respect prefers-reduced-motion; mobile layout at 375px with a compact chapter
menu. Persistent header with brand + Resume/Email. Build plan first, then build; list
every placeholder and explain deployment when done.
```

---

## Open-book rebuild (Prompt 37)

The site was rebuilt from a single-page layout into an interactive "open book."
Architecture (plain HTML/CSS/JS, no build step, deploys as-is on GitHub Pages):

- **`index.html`** — shell: persistent header, book stage, foldout, ribbon tabs.
- **`content.js`** — all content and every `[PLACEHOLDER]`; the only file to edit to fill things in.
- **`app.js`** — the engine: a custom CSS-3D page-flip (keeps real selectable text and
  links, unlike a flip library), hash routing + history, keyboard/scroll/swipe input,
  deep-dive foldouts, and the guestbook.
- **`style.css`** — book visual design, responsive (single-page below 768px), reduced-motion.
- **`config.js`** + **`supabase-setup.sql`** — guestbook backend (Supabase, loaded lazily
  only when configured; falls back to local seed notes with a "coming soon" form).
- **`resume.pdf`**, **`og-image.png`** — placeholders to replace with real files.
