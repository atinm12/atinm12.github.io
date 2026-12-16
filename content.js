/*
 * content.js — ALL site content lives here.
 * Edit this file to fill in placeholders; you never need to touch the layout code.
 *
 * Placeholders: write them in square brackets in ALL CAPS, e.g. [GRADUATION DATE].
 * app.js automatically highlights any [BRACKETED TOKEN] in light yellow so it's
 * easy to spot what still needs filling in.
 *
 * Built with AI (Claude) per Atin Mathur's "open book" rebuild spec.
 */
window.SITE_CONTENT = {

  /* ---------- Profile / home spread ---------- */
  profile: {
    name: "Atin Mathur",
    headline: "Information Systems × HCI",
    school: "Carnegie Mellon University — Information Systems and Human-Computer Interaction",
    graduation: "[GRADUATION DATE]",
    photo: "headshot.png",
    // Real interests first, then the ones you asked me to add + a placeholder.
    interests: [
      "Human-Computer Interaction",
      "AI in Education",
      "Product Design",
      "Product Management",
      "Halal Food",
      "[OTHER PRODUCT INTERESTS]"
    ],
    contacts: {
      email: "atinm@andrew.cmu.edu",
      linkedin: "https://www.linkedin.com/in/atinmathur12",
      github: "https://github.com/atinm12",
      resume: "resume.pdf"
    }
  },

  /* ---------- Chapter order, labels, playful titles, TOC descriptions ---------- */
  /* "home" and "notes" are special-cased in app.js; the rest list their items.  */
  chapters: [
    { id: "home",       label: "Home",               playful: "Cover Spread",            toc: null },
    { id: "about",      label: "About",              playful: "Chapter 1: Who I Am",     toc: "How I went from Business to Information Systems, and what drives me" },
    { id: "projects",   label: "Projects",           playful: "Chapter 2: Things I've Shipped", toc: "Products I've designed and built, from hackathon wins to Chrome extensions" },
    { id: "experience", label: "Experience",         playful: "Chapter 3: Where I've Worked",   toc: "AI engineering and learning science research" },
    { id: "leadership", label: "Leadership",         playful: "Chapter 4: Leading Teams", toc: "Leading teams and client work" },
    { id: "outside",    label: "Outside of Work",    playful: "Chapter 5: Off the Clock", toc: "What I do when I'm not building" },
    { id: "connect",    label: "Connect",            playful: "Chapter 6: Let's Talk",    toc: "Email, LinkedIn, GitHub and my resume" },
    { id: "notes",      label: "Notes to the Author", playful: "Guestbook",              toc: "Leave me a message" }
  ],

  /* ---------- About ---------- */
  about: {
    paragraphs: [
      "I'm from Princeton, NJ, and I study at Carnegie Mellon University, majoring in Information Systems and Human-Computer Interaction.",
      "[ABOUT: STORY OF SWITCHING FROM BUSINESS TO INFORMATION SYSTEMS]",
      "[ABOUT: WHAT I'M LOOKING FOR]"
    ],
    skills: ["Java", "Python", "SQL", "HTML", "CSS", "JavaScript", "React", "TypeScript", "Microsoft Office Suite"],
    languages: ["English", "Hindi", "Spanish"]
  },

  /* ---------- Projects (in order) ---------- */
  /* Each project = one summary page. Links with a [BRACKETED] href are treated as
     placeholders; a project with no links at all simply shows no link buttons.   */
  projects: [
    {
      slug: "tailortab",
      title: "TailorTab",
      tagline: "An AI Chrome extension that turns your new tab into a live, personalized dashboard.",
      role: "[TAILORTAB ROLE]",
      team: "[TAILORTAB TEAM SIZE]",
      dates: "[TAILORTAB DATES]",
      problem: "A browser's new tab page is wasted space that shows the same thing for everyone.",
      outcomes: [
        "Placed 3rd of 1,300+ participants at Mind the Product's World Product Day.",
        "Users describe what they want in natural language; TailorTab finds a public API and renders it as a widget.",
        "[TAILORTAB OUTCOME 3]"
      ],
      image: null,
      links: [
        { label: "Repo", href: "https://github.com/atinm12/TailorTab" }
      ],
      deepDive: {
        problem: "[TAILORTAB: PROBLEM AND WHO HAD IT]",
        decisions: "[TAILORTAB: KEY DECISIONS AND TRADEOFFS]",
        built: "[TAILORTAB: WHAT I BUILT — STACK IN ONE LINE]",
        results: "[TAILORTAB: RESULTS]",
        screenshots: "[TAILORTAB: SCREENSHOTS]",
        learned: "[TAILORTAB: WHAT I LEARNED]"
      }
    },
    {
      slug: "riseva",
      title: "Riseva",
      tagline: "An AI teaching tool with 15 tunable parameters and real-time insight into student reasoning.",
      role: "[RISEVA ROLE]",
      team: "[RISEVA TEAM SIZE]",
      dates: "[RISEVA DATES]",
      problem: "Teachers can't see how a student is reasoning while they work, only the final answer.",
      outcomes: [
        "Placed 2nd of 60+ participants at ProdHacks.",
        "15 tunable parameters let an educator shape how the tutor responds.",
        "[RISEVA OUTCOME 3]"
      ],
      image: null,
      links: [
        { label: "Demo", href: "[RISEVA DEMO LINK]" },
        { label: "Repo", href: "[RISEVA REPO LINK]" }
      ],
      deepDive: {
        problem: "[RISEVA: PROBLEM AND WHO HAD IT]",
        decisions: "[RISEVA: KEY DECISIONS AND TRADEOFFS]",
        built: "[RISEVA: WHAT I BUILT — STACK IN ONE LINE]",
        results: "[RISEVA: RESULTS]",
        screenshots: "[RISEVA: SCREENSHOTS]",
        learned: "[RISEVA: WHAT I LEARNED]"
      }
    },
    {
      slug: "hackathon",
      title: "[HACKATHON PROJECT NAME]",
      tagline: "[HACKATHON TAGLINE]",
      role: "[HACKATHON ROLE]",
      team: "[HACKATHON TEAM SIZE]",
      dates: "[HACKATHON DATES]",
      problem: "[HACKATHON PROBLEM]",
      outcomes: ["[HACKATHON OUTCOME 1]", "[HACKATHON OUTCOME 2]"],
      image: null,
      links: [],
      deepDive: {
        problem: "[HACKATHON: PROBLEM AND WHO HAD IT]",
        decisions: "[HACKATHON: KEY DECISIONS AND TRADEOFFS]",
        built: "[HACKATHON: WHAT I BUILT — STACK IN ONE LINE]",
        results: "[HACKATHON: RESULTS]",
        screenshots: "[HACKATHON: SCREENSHOTS]",
        learned: "[HACKATHON: WHAT I LEARNED]"
      }
    },
    {
      slug: "andrew-inbox",
      title: "Andrew Inbox",
      tagline: "[ANDREW INBOX TAGLINE]",
      role: "[ANDREW INBOX ROLE]",
      team: "[ANDREW INBOX TEAM SIZE]",
      dates: "[ANDREW INBOX DATES]",
      problem: "[ANDREW INBOX PROBLEM]",
      outcomes: ["[ANDREW INBOX OUTCOME 1]", "[ANDREW INBOX OUTCOME 2]"],
      image: null,
      links: [],
      deepDive: {
        problem: "[ANDREW INBOX: PROBLEM AND WHO HAD IT]",
        decisions: "[ANDREW INBOX: KEY DECISIONS AND TRADEOFFS]",
        built: "[ANDREW INBOX: WHAT I BUILT — STACK IN ONE LINE]",
        results: "[ANDREW INBOX: RESULTS]",
        screenshots: "[ANDREW INBOX: SCREENSHOTS]",
        learned: "[ANDREW INBOX: WHAT I LEARNED]"
      }
    },
    {
      slug: "museum",
      title: "Museum Website Data Analysis + Redesign",
      tagline: "[MUSEUM TAGLINE]",
      role: "[MUSEUM ROLE]",
      team: "[MUSEUM TEAM SIZE]",
      dates: "[MUSEUM DATES]",
      problem: "[MUSEUM PROBLEM]",
      outcomes: ["[MUSEUM OUTCOME 1]", "[MUSEUM OUTCOME 2]"],
      image: null,
      links: [],
      deepDive: {
        problem: "[MUSEUM: PROBLEM AND WHO HAD IT]",
        decisions: "[MUSEUM: KEY DECISIONS AND TRADEOFFS]",
        built: "[MUSEUM: WHAT I BUILT — STACK IN ONE LINE]",
        results: "[MUSEUM: RESULTS]",
        screenshots: "[MUSEUM: SCREENSHOTS]",
        learned: "[MUSEUM: WHAT I LEARNED]"
      }
    }
  ],

  /* ---------- Experience (in order) ---------- */
  experience: [
    {
      slug: "knollwood",
      title: "Knollwood Investment Advisory",
      role: "Incoming AI Engineer Intern",
      incoming: true,
      team: "[KNOLLWOOD TEAM SIZE]",
      dates: "[SUMMER 2027 DATES]",
      location: "[LOCATION]",
      tagline: "[KNOLLWOOD TAGLINE]",
      problem: "[KNOLLWOOD PROBLEM]",
      outcomes: ["[KNOLLWOOD ROLE DESCRIPTION]"],
      tags: ["AI", "Engineering"],
      image: null,
      links: [],
      deepDive: {
        problem: "[KNOLLWOOD: PROBLEM AND WHO HAD IT]",
        decisions: "[KNOLLWOOD: KEY DECISIONS AND TRADEOFFS]",
        built: "[KNOLLWOOD: WHAT I BUILT — STACK IN ONE LINE]",
        results: "[KNOLLWOOD: RESULTS]",
        screenshots: "[KNOLLWOOD: SCREENSHOTS]",
        learned: "[KNOLLWOOD: WHAT I LEARNED]"
      }
    },
    {
      slug: "zetheta",
      title: "Zetheta Algorithms",
      role: "AI Engineer Intern",
      incoming: false,
      team: "[ZETHETA TEAM SIZE]",
      dates: "May – August 2026",
      location: "[ZETHETA LOCATION]",
      tagline: "An autonomous financial research agent across 10+ tools.",
      problem: "Financial research means stitching together many tools and sources by hand.",
      outcomes: [
        "Built an autonomous agent that plans and executes multi-step research across 10+ tools.",
        "Designed a 3-layer memory system that kept the hallucination rate under 2%.",
        "[ZETHETA OUTCOME 3]"
      ],
      tags: ["AI", "Agents", "Python"],
      image: null,
      links: [],
      deepDive: {
        problem: "[ZETHETA: PROBLEM AND WHO HAD IT]",
        decisions: "[ZETHETA: KEY DECISIONS AND TRADEOFFS]",
        built: "[ZETHETA: WHAT I BUILT — STACK IN ONE LINE]",
        results: "[ZETHETA: RESULTS]",
        screenshots: "[ZETHETA: SCREENSHOTS]",
        learned: "[ZETHETA: WHAT I LEARNED]"
      }
    },
    {
      slug: "mclearn",
      title: "CMU McLearn Lab",
      role: "Research Assistant",
      incoming: false,
      team: "[MCLEARN TEAM SIZE]",
      dates: "May – August 2026",
      location: "[MCLEARN LOCATION]",
      tagline: "An LLM-based Socratic tutoring system for decimal misconceptions.",
      problem: "Students carry persistent misconceptions about decimals that direct instruction doesn't fix.",
      outcomes: [
        "Built and evaluated an LLM-based Socratic tutoring system targeting decimal misconceptions.",
        "Worked under Prof. Bruce M. McLaren.",
        "[MCLEARN OUTCOME 3]"
      ],
      tags: ["LLMs", "Education", "HCI"],
      image: null,
      links: [],
      deepDive: {
        problem: "[MCLEARN: PROBLEM AND WHO HAD IT]",
        decisions: "[MCLEARN: KEY DECISIONS AND TRADEOFFS]",
        built: "[MCLEARN: WHAT I BUILT — STACK IN ONE LINE]",
        results: "[MCLEARN: RESULTS]",
        screenshots: "[MCLEARN: SCREENSHOTS]",
        learned: "[MCLEARN: WHAT I LEARNED]"
      }
    }
  ],

  /* ---------- Leadership ---------- */
  leadership: [
    {
      slug: "ucc",
      title: "CMU Undergraduate Consulting Club",
      role: "Project Lead",
      team: "[UCC TEAM SIZE]",
      dates: "[DATES]",
      tagline: "Leading a student consulting team for [CLIENT DESCRIPTION].",
      problem: "[UCC PROJECT DESCRIPTION]",
      outcomes: ["[UCC OUTCOMES]"],
      tags: ["Leadership", "Consulting"],
      image: null,
      links: [],
      deepDive: {
        problem: "[UCC: PROBLEM AND WHO HAD IT]",
        decisions: "[UCC: KEY DECISIONS AND TRADEOFFS]",
        built: "[UCC: WHAT WE DELIVERED]",
        results: "[UCC: RESULTS]",
        screenshots: "[UCC: SCREENSHOTS]",
        learned: "[UCC: WHAT I LEARNED]"
      }
    }
  ],

  /* ---------- Outside of Work ---------- */
  outside: [
    { title: "[HOBBY 1]", description: "[HOBBY 1 ONE-LINE DESCRIPTION]", image: null },
    { title: "[HOBBY 2]", description: "[HOBBY 2 ONE-LINE DESCRIPTION]", image: null },
    { title: "Halal Food", description: "[HALAL FOOD ONE-LINE DESCRIPTION]", image: null }
  ],

  /* ---------- Connect ---------- */
  connect: {
    message: "[CONNECT MESSAGE]"
  },

  /* ---------- Guestbook seed notes (local fallback when Supabase isn't configured) ---------- */
  /* Replace these with real notes, or just leave them: the live site only shows
     approved notes from Supabase once it's configured.                            */
  seedNotes: [
    { message: "[SEED NOTE 1 — replace me]", name: "Placeholder Visitor", role: "Recruiter at [COMPANY]" },
    { message: "[SEED NOTE 2 — replace me]", name: "", role: "" },
    { message: "[SEED NOTE 3 — replace me]", name: "Placeholder Visitor", role: "" }
  ]
};
