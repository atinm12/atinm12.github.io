/*
 * app.js — the "open book" engine for Atin Mathur's portfolio.
 * Renders content.js into a page-flipping book: real HTML, shareable URLs,
 * keyboard / scroll / swipe, deep-dive foldouts, and a Supabase guestbook.
 * Built with AI (Claude) per Atin Mathur's rebuild spec. No framework, no build step.
 */
(function () {
  "use strict";

  var C = window.SITE_CONTENT;
  var CFG = window.SITE_CONFIG || {};

  /* ---------- small helpers ---------- */
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  // Escape, then highlight any [ALL-CAPS BRACKETED] placeholder token.
  function ph(s) {
    return esc(s).replace(/\[[^\]]*\]/g, function (m) {
      // only treat as placeholder when there are no lowercase letters inside
      if (/[a-z]/.test(m)) return m;
      return '<span class="placeholder">' + m + "</span>";
    });
  }
  function isPlaceholderValue(s) {
    return typeof s === "string" && /^\[[^\]]*\]$/.test(s) && !/[a-z]/.test(s);
  }
  function prefersReduced() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  function slugFor(chapterId, slug) { return "#" + chapterId + (slug ? "/" + slug : ""); }

  /* ---------- DOM refs ---------- */
  var book = document.getElementById("book");
  var staticLeft = document.getElementById("static-left");
  var leavesEl = document.getElementById("leaves");
  var ribbonsEl = document.getElementById("ribbons");
  var hintEl = document.getElementById("chapter-hint");
  var liveRegion = document.getElementById("live-region");
  var headerMenu = document.getElementById("header-menu");

  /* ---------- state ---------- */
  var pages = [];          // array of {node, chapterId, slug, label, posInChapter, chapterLen, number}
  var anchorIndex = {};    // "#chapter" / "#chapter/slug" -> page index
  var currentPage = 0;
  var numLeaves = 0;
  var numSpreads = 0;
  var mode = "";           // "desktop" | "mobile"
  var animating = false;
  var animTimer = null;
  var foldoutOpen = false;
  var mtrack = null;
  var tocListEl = null;

  /* =======================================================================
     BUILD PAGES
     ======================================================================= */
  function pageShell(chapterId, label, bodyNode, opts) {
    opts = opts || {};
    var p = el("div", "page");
    p.setAttribute("data-chapter", chapterId || "");
    // running header (chapter name + page number filled in later)
    var run = el("div", "page-running");
    run.appendChild(el("span", "run-label", esc(label || "")));
    run.appendChild(el("span", "run-num", ""));
    p.appendChild(run);
    // inner body
    var inner = el("div", "page-inner");
    inner.appendChild(bodyNode);
    p.appendChild(inner);
    // footer: position indicator + back-to-contents + page number
    var foot = el("div", "page-foot");
    var pos = el("span", "pos", opts.pos || "");
    var right = el("span", "foot-right");
    if (!opts.hideContents) {
      var btc = el("button", "back-to-contents", "Back to contents");
      btc.addEventListener("click", function () { navigate(anchorIndex["#home"] + 1, { history: true }); });
      right.appendChild(btc);
    }
    foot.appendChild(pos);
    foot.appendChild(right);
    p.appendChild(foot);
    p._inner = inner;
    return p;
  }

  function push(meta) { meta.number = pages.length + 1; pages.push(meta); return pages.length - 1; }

  /* ----- Home: left (cover) ----- */
  function buildHomeLeft() {
    var b = el("div", "home-left-body");
    var pf = C.profile;
    if (pf.photo) {
      var img = el("img", "home-photo");
      img.src = pf.photo; img.alt = "Portrait of " + pf.name;
      img.width = 300; img.height = 300; img.loading = "eager";
      b.appendChild(img);
    }
    b.appendChild(el("h1", "home-name", esc(pf.name)));
    b.appendChild(el("p", "home-headline", esc(pf.headline)));
    b.appendChild(el("p", "home-school", ph(pf.school) + "<br>Expected graduation: " + ph(pf.graduation)));
    b.appendChild(el("p", "home-interests",
      "<b>Interests:</b> " + pf.interests.map(ph).join(", ")));
    var cb = el("div", "contact-buttons");
    cb.innerHTML =
      '<a class="primary" href="mailto:' + esc(pf.contacts.email) + '">✉ Email</a>' +
      '<a href="' + esc(pf.contacts.linkedin) + '" target="_blank" rel="noopener">in LinkedIn</a>' +
      '<a href="' + esc(pf.contacts.github) + '" target="_blank" rel="noopener">GitHub</a>' +
      '<a href="' + esc(pf.contacts.resume) + '" target="_blank" rel="noopener">Resume (PDF)</a>';
    b.appendChild(cb);
    var p = pageShell("home", "Atin Mathur", b, { hideContents: true });
    p.classList.add("home-left");
    return p;
  }

  /* ----- Home: right (table of contents) ----- */
  /* Structure only here; rows are filled by fillTOC() once every page exists
     and has a number (buildTOC runs before the other pages are built). */
  function buildTOC() {
    var b = el("div", "toc-body");
    b.appendChild(el("h2", "toc-title", "Contents"));
    b.appendChild(el("p", "toc-sub", "Turn to any chapter — click a row, a page corner, the arrows, or just scroll."));
    var list = el("ul", "toc-list"); list.id = "toc-list";
    tocListEl = list;
    b.appendChild(list);
    return pageShell("home", "Contents", b, { hideContents: true });
  }
  function fillTOC() {
    var list = tocListEl;
    if (!list) return;
    list.innerHTML = "";
    C.chapters.forEach(function (ch) {
      if (ch.id === "home" || !ch.toc) return;
      var startIdx = anchorIndex["#" + ch.id];
      var startNum = (startIdx != null && pages[startIdx]) ? pages[startIdx].number : "–";
      var row = el("button", "toc-row");
      row.setAttribute("type", "button");
      row.innerHTML =
        '<span class="toc-name">' + esc(ch.label) + "</span>" +
        '<span class="toc-page">p. ' + startNum + ' <span class="arrow">→</span></span>' +
        '<span class="toc-desc">' + ph(ch.toc) + "</span>";
      row.addEventListener("click", function () { navigate(startIdx, { history: true, riffle: true }); });
      list.appendChild(row);
    });
  }

  /* ----- About ----- */
  function buildAbout() {
    var a = C.about, b = el("div", "about-body");
    b.appendChild(el("p", "chapter-eyebrow", esc(chapterPlayful("about"))));
    b.appendChild(el("h1", "page-title", "About"));
    a.paragraphs.forEach(function (para) { b.appendChild(el("p", null, ph(para))); });
    b.appendChild(el("h3", null, "Skills"));
    var sk = el("div", "tag-row");
    a.skills.forEach(function (s) { sk.appendChild(el("span", null, ph(s))); });
    b.appendChild(sk);
    b.appendChild(el("h3", null, "Languages"));
    var lg = el("div", "tag-row");
    a.languages.forEach(function (s) { lg.appendChild(el("span", null, ph(s))); });
    b.appendChild(lg);
    return pageShell("about", "About", b);
  }

  /* ----- A summary page (projects / experience / leadership share this) ----- */
  function buildSummary(item, chapterId, chapterLabel, pos) {
    var b = el("div", "summary-body");
    b.appendChild(el("p", "chapter-eyebrow", esc(chapterLabel)));
    var titleHtml = ph(item.title) + (item.role && chapterId !== "projects" ? "" : "");
    var h = el("h2", "page-title");
    h.innerHTML = ph(item.title) + (item.incoming ? '<span class="badge-incoming">Incoming</span>' : "");
    b.appendChild(h);
    if (item.role) b.appendChild(el("p", "sum-role", "<b>" + ph(item.role) + "</b>"));
    if (item.tagline) b.appendChild(el("p", "sum-tagline", ph(item.tagline)));

    // meta: role / team / dates / location
    var meta = el("div", "sum-meta");
    var bits = [];
    if (item.team) bits.push("<span><b>Team:</b> " + ph(item.team) + "</span>");
    if (item.dates) bits.push("<span><b>Dates:</b> " + ph(item.dates) + "</span>");
    if (item.location) bits.push("<span><b>Location:</b> " + ph(item.location) + "</span>");
    meta.innerHTML = bits.join("");
    if (bits.length) b.appendChild(meta);

    if (item.tags && item.tags.length) {
      var tr = el("div", "tag-row");
      item.tags.forEach(function (t) { tr.appendChild(el("span", null, ph(t))); });
      b.appendChild(tr);
    }
    if (item.problem) b.appendChild(el("p", "sum-problem", ph(item.problem)));
    if (item.outcomes && item.outcomes.length) {
      var ul = el("ul", "sum-outcomes");
      item.outcomes.forEach(function (o) { ul.appendChild(el("li", null, ph(o))); });
      b.appendChild(ul);
    }
    // image or placeholder box
    if (item.image) {
      var im = el("img"); im.src = item.image; im.alt = esc(item.title) + " screenshot"; im.loading = "lazy";
      b.appendChild(im);
    } else {
      b.appendChild(el("div", "img-box", "Image / GIF placeholder"));
    }
    // links (hide buttons with no link; show [PLACEHOLDER] links as non-clickable)
    if (item.links && item.links.length) {
      var lr = el("div", "link-row");
      item.links.forEach(function (lk) {
        if (isPlaceholderValue(lk.href)) {
          var span = el("span", "btn is-placeholder", esc(lk.label) + ": " + ph(lk.href));
          lr.appendChild(span);
        } else {
          var a = el("a", "btn");
          a.href = lk.href; a.target = "_blank"; a.rel = "noopener";
          a.textContent = lk.label + " ↗";
          lr.appendChild(a);
        }
      });
      b.appendChild(lr);
    }
    // Read the full story
    var full = el("button", "btn solid", "Read the full story →");
    full.addEventListener("click", function () { openFoldout(item, chapterLabel); });
    b.appendChild(full);

    return pageShell(chapterId, chapterLabel, b, { pos: pos });
  }

  /* ----- Outside of work ----- */
  function buildOutside() {
    var b = el("div", "outside-body");
    b.appendChild(el("p", "chapter-eyebrow", esc(chapterPlayful("outside"))));
    b.appendChild(el("h1", "page-title", "Outside of Work"));
    C.outside.forEach(function (h) {
      var row = el("div", "hobby");
      if (h.image) {
        var im = el("img"); im.src = h.image; im.alt = esc(h.title); im.loading = "lazy";
        row.appendChild(im);
      } else {
        row.appendChild(el("div", "img-box", "Image"));
      }
      var txt = el("div");
      txt.appendChild(el("h3", null, ph(h.title)));
      txt.appendChild(el("p", null, ph(h.description)));
      row.appendChild(txt);
      b.appendChild(row);
    });
    return pageShell("outside", "Outside of Work", b);
  }

  /* ----- Connect ----- */
  function buildConnect() {
    var pf = C.profile, b = el("div", "connect-body");
    b.appendChild(el("p", "chapter-eyebrow", esc(chapterPlayful("connect"))));
    b.appendChild(el("h1", "page-title", "Connect"));
    b.appendChild(el("p", null, ph(C.connect.message)));
    var ul = el("ul", "connect-links");
    ul.innerHTML =
      '<li><a href="mailto:' + esc(pf.contacts.email) + '">✉ ' + esc(pf.contacts.email) + "</a></li>" +
      '<li><a href="' + esc(pf.contacts.linkedin) + '" target="_blank" rel="noopener">in LinkedIn</a></li>' +
      '<li><a href="' + esc(pf.contacts.github) + '" target="_blank" rel="noopener">GitHub — ' + esc(pf.contacts.github.replace("https://", "")) + "</a></li>" +
      '<li><a href="' + esc(pf.contacts.resume) + '" target="_blank" rel="noopener">Resume (PDF)</a></li>';
    b.appendChild(ul);
    return pageShell("connect", "Connect", b);
  }

  /* ----- Notes / guestbook ----- */
  function buildNotes() {
    var b = el("div", "notes-body");
    b.appendChild(el("p", "chapter-eyebrow", esc(chapterPlayful("notes"))));
    b.appendChild(el("h1", "page-title", "Notes to the Author"));
    var wall = el("div", "notes-wall"); wall.id = "notes-wall";
    b.appendChild(wall);
    var readAll = el("div", "read-all-link"); readAll.id = "notes-readall";
    b.appendChild(readAll);
    var formHost = el("div"); formHost.id = "notes-form-host";
    b.appendChild(formHost);
    var p = pageShell("notes", "Notes to the Author", b);
    // populate asynchronously
    setTimeout(initGuestbook, 0);
    return p;
  }

  function chapterPlayful(id) {
    var c = C.chapters.filter(function (x) { return x.id === id; })[0];
    return c ? c.playful : "";
  }

  /* ----- End page ----- */
  function buildEnd() {
    var b = el("div", "end-body");
    b.appendChild(el("h2", "page-title", "The End —"));
    b.appendChild(el("p", "sum-tagline", "Thanks for reading all the way through."));
    var cb = el("div", "contact-buttons");
    cb.innerHTML =
      '<a class="primary" href="mailto:' + esc(C.profile.contacts.email) + '">✉ Email me</a>' +
      '<a href="' + esc(C.profile.contacts.resume) + '" target="_blank" rel="noopener">Resume (PDF)</a>';
    b.appendChild(cb);
    var p = pageShell("", "", b, { hideContents: true });
    p.classList.add("end-page");
    return p;
  }

  /* ----- assemble the whole book ----- */
  function buildBook() {
    pages = []; anchorIndex = {};

    push({ node: buildHomeLeft(), chapterId: "home" });
    anchorIndex["#home"] = 0;
    push({ node: buildTOC(), chapterId: "home" });

    anchorIndex["#about"] = pages.length;
    push({ node: buildAbout(), chapterId: "about" });

    anchorIndex["#projects"] = pages.length;
    C.projects.forEach(function (it, i) {
      var idx = push({ node: null, chapterId: "projects", slug: it.slug });
      pages[idx].node = buildSummary(it, "projects", "Projects", "Projects · " + (i + 1) + " of " + C.projects.length);
      anchorIndex["#projects/" + it.slug] = idx;
    });

    anchorIndex["#experience"] = pages.length;
    C.experience.forEach(function (it, i) {
      var idx = push({ node: null, chapterId: "experience", slug: it.slug });
      pages[idx].node = buildSummary(it, "experience", "Experience", "Experience · " + (i + 1) + " of " + C.experience.length);
      anchorIndex["#experience/" + it.slug] = idx;
    });

    anchorIndex["#leadership"] = pages.length;
    C.leadership.forEach(function (it, i) {
      var idx = push({ node: null, chapterId: "leadership", slug: it.slug });
      pages[idx].node = buildSummary(it, "leadership", "Leadership", "Leadership · " + (i + 1) + " of " + C.leadership.length);
      anchorIndex["#leadership/" + it.slug] = idx;
    });

    anchorIndex["#outside"] = pages.length;
    push({ node: buildOutside(), chapterId: "outside" });

    anchorIndex["#connect"] = pages.length;
    push({ node: buildConnect(), chapterId: "connect" });

    anchorIndex["#notes"] = pages.length;
    push({ node: buildNotes(), chapterId: "notes" });

    push({ node: buildEnd(), chapterId: "" }); // closing page

    // stamp page numbers into each node's running header + footer
    pages.forEach(function (m, i) {
      var node = m.node;
      var runNum = node.querySelector(".run-num");
      if (runNum) runNum.textContent = "p. " + (i + 1);
      var foot = node.querySelector(".page-foot");
      if (foot && !foot.querySelector(".foot-num")) {
        foot.querySelector(".foot-right").appendChild(el("span", "foot-num", " · p. " + (i + 1)));
      }
      node._meta = m;
    });

    fillTOC();
    buildRibbons();
    buildHeaderMenu();
  }

  /* =======================================================================
     RIBBON TABS + HEADER MENU
     ======================================================================= */
  function buildRibbons() {
    ribbonsEl.innerHTML = "";
    C.chapters.forEach(function (ch) {
      if (ch.id === "home") return;
      var r = el("button", "ribbon", esc(ch.label));
      r.setAttribute("role", "tab");
      r.dataset.chapter = ch.id;
      r.addEventListener("click", function () { navigate(anchorIndex["#" + ch.id], { history: true, riffle: true }); });
      ribbonsEl.appendChild(r);
    });
  }
  function buildHeaderMenu() {
    headerMenu.innerHTML = "";
    C.chapters.forEach(function (ch) {
      if (ch.id === "home") return;
      var btn = el("button", null, esc(ch.label));
      btn.dataset.chapter = ch.id;
      btn.addEventListener("click", function () {
        closeHeaderMenu();
        navigate(anchorIndex["#" + ch.id], { history: true, riffle: true });
      });
      headerMenu.appendChild(btn);
    });
  }
  function highlightChapter() {
    var id = pages[currentPage] ? pages[currentPage].chapterId : "";
    [].forEach.call(ribbonsEl.children, function (r) { r.classList.toggle("active", r.dataset.chapter === id); });
    [].forEach.call(headerMenu.children, function (r) { r.classList.toggle("active", r.dataset.chapter === id); });
  }

  /* =======================================================================
     LAYOUT  (desktop leaves  vs  mobile track)
     ======================================================================= */
  function detachAllPages() {
    pages.forEach(function (m) { if (m.node.parentNode) m.node.parentNode.removeChild(m.node); });
  }
  function buildDesktop() {
    detachAllPages();
    if (mtrack) { mtrack.remove(); mtrack = null; }
    staticLeft.innerHTML = ""; leavesEl.innerHTML = "";
    staticLeft.appendChild(pages[0].node);           // fixed left (cover)
    numLeaves = Math.ceil((pages.length - 1) / 2);
    numSpreads = Math.ceil(pages.length / 2);
    for (var i = 0; i < numLeaves; i++) {
      var leaf = el("div", "leaf");
      var front = el("div", "face front");
      var back = el("div", "face back");
      var fp = pages[1 + 2 * i], bp = pages[2 + 2 * i];
      if (fp) front.appendChild(fp.node); else front.classList.add("blank");
      if (bp) back.appendChild(bp.node); else back.classList.add("blank");
      leaf.appendChild(front); leaf.appendChild(back);
      leaf._index = i;
      leavesEl.appendChild(leaf);
    }
  }
  function buildMobile() {
    detachAllPages();
    staticLeft.innerHTML = ""; leavesEl.innerHTML = "";
    numSpreads = pages.length;
    mtrack = el("div", "m-track");
    pages.forEach(function (m) { mtrack.appendChild(m.node); });
    book.insertBefore(mtrack, book.firstChild);
  }

  function layout() {
    var want = (window.innerWidth < 768) ? "mobile" : "desktop";
    if (want === mode) return;
    mode = want;
    book.classList.toggle("mode-mobile", mode === "mobile");
    book.classList.toggle("mode-desktop", mode === "desktop");
    if (mode === "mobile") buildMobile(); else buildDesktop();
    render(false);
  }

  /* =======================================================================
     RENDER  (position the book to show currentPage)
     ======================================================================= */
  function render(animate, riffle) {
    currentPage = Math.max(0, Math.min(pages.length - 1, currentPage));
    if (mode === "mobile") renderMobile(animate);
    else renderDesktop(animate, riffle);
    updateChrome();
  }

  function renderDesktop(animate, riffle) {
    var spread = Math.floor(currentPage / 2);
    var leaves = [].slice.call(leavesEl.children);
    var reduce = prefersReduced();

    // which leaves change state?
    var changing = [];
    leaves.forEach(function (leaf, i) {
      var want = i < spread;
      var has = leaf.classList.contains("flipped");
      if (want !== has) changing.push({ leaf: leaf, i: i, want: want });
    });
    var forward = changing.length ? changing[0].want : true;
    changing.sort(function (a, b) { return forward ? a.i - b.i : b.i - a.i; });
    var d = changing.length;
    var doAnim = animate && !reduce && d > 0;
    var stagger = (riffle && d > 1) ? Math.min(110, Math.floor(800 / d)) : 0;
    var base = (d > 1 && stagger) ? 420 : 600;

    changing.forEach(function (c, idx) {
      c.leaf.style.transition = doAnim ? ("transform " + base + "ms ease " + (idx * stagger) + "ms") : "none";
      c.leaf.style.zIndex = String(90 + idx);
      c.leaf.classList.toggle("flipped", c.want);
    });

    if (doAnim) {
      animating = true;
      var total = base + (d - 1) * stagger + 40;
      clearTimeout(animTimer);
      animTimer = setTimeout(function () { animating = false; normalizeZ(); }, total);
    } else {
      void leavesEl.offsetHeight; // reflow so "none" takes effect
      normalizeZ();
    }

    // edge-thickness: left stack grows, right shrinks, as you move through
    var f = numSpreads > 1 ? spread / (numSpreads - 1) : 0;
    book.style.setProperty("--lw", (2 + f * 11).toFixed(1) + "px");
    book.style.setProperty("--rw", (2 + (1 - f) * 11).toFixed(1) + "px");

    // a11y: hide pages not in the visible spread
    var leftIdx = 2 * spread, rightIdx = 2 * spread + 1;
    pages.forEach(function (m, i) { m.node.setAttribute("aria-hidden", (i === leftIdx || i === rightIdx) ? "false" : "true"); });
  }

  function normalizeZ() {
    [].forEach.call(leavesEl.children, function (leaf, i) {
      leaf.style.transition = "";
      leaf.style.zIndex = leaf.classList.contains("flipped") ? String(numLeaves + i) : String(numLeaves - i);
    });
  }

  function renderMobile(animate) {
    if (!mtrack) return;
    var reduce = prefersReduced();
    pages.forEach(function (m, i) {
      var node = m.node;
      if (!animate || reduce) node.style.transition = "none"; else node.style.transition = "";
      node.setAttribute("data-state", i === currentPage ? "current" : (i < currentPage ? "prev" : "next"));
      node.setAttribute("aria-hidden", i === currentPage ? "false" : "true");
    });
    if (!animate || reduce) { void mtrack.offsetHeight; pages.forEach(function (m) { m.node.style.transition = ""; }); }
  }

  function updateChrome() {
    var atStart = currentPage <= 1 && mode === "desktop" ? currentPage === 0 : currentPage === 0;
    var lastIndex = pages.length - 1;
    // arrows
    setDisabled("edge-prev", currentPage <= 0);
    setDisabled("edge-next", currentPage >= lastIndex);
    setDisabled("m-prev", currentPage <= 0);
    setDisabled("m-next", currentPage >= lastIndex);
    highlightChapter();
    announce();
  }
  function setDisabled(id, v) { var n = document.getElementById(id); if (n) n.disabled = !!v; }

  function announce() {
    var m = pages[currentPage];
    if (!m || !liveRegion) return;
    var ch = C.chapters.filter(function (x) { return x.id === m.chapterId; })[0];
    liveRegion.textContent = (ch ? ch.label : "Page") + ", page " + (currentPage + 1) + " of " + pages.length;
  }

  /* =======================================================================
     NAVIGATION
     ======================================================================= */
  function navigate(index, opts) {
    opts = opts || {};
    if (index == null || isNaN(index)) return;
    index = Math.max(0, Math.min(pages.length - 1, index));
    var riffle = opts.riffle && Math.abs(Math.floor(index / 2) - Math.floor(currentPage / 2)) > 1;
    currentPage = index;
    hideHint();
    render(opts.animate !== false, riffle);
    if (opts.history) pushHash();
  }

  function next() {
    if (animating) return;
    if (mode === "desktop") {
      if (currentPage >= pages.length - 1) return;
      var targetSpread = Math.floor(currentPage / 2) + 1;
      var target = targetSpread * 2;
      // chapter-boundary hint
      if (crossesChapter(currentPage, target) && pendingBoundary !== target) {
        showHint(target); pendingBoundary = target; return;
      }
      pendingBoundary = null;
      navigate(Math.min(target, pages.length - 1), { history: true, animate: true });
    } else {
      if (currentPage >= pages.length - 1) return;
      navigate(currentPage + 1, { history: true, animate: true });
    }
  }
  function prev() {
    if (animating) return;
    pendingBoundary = null; hideHint();
    if (mode === "desktop") {
      var targetSpread = Math.floor(currentPage / 2) - 1;
      if (targetSpread < 0) return;
      navigate(targetSpread * 2, { history: true, animate: true });
    } else {
      if (currentPage <= 0) return;
      navigate(currentPage - 1, { history: true, animate: true });
    }
  }

  var pendingBoundary = null;
  function crossesChapter(from, toSpreadLeft) {
    var fromCh = pages[from] ? pages[from].chapterId : "";
    var toCh = pages[toSpreadLeft] ? pages[toSpreadLeft].chapterId : "";
    return toCh && fromCh && toCh !== fromCh && toCh !== "" && fromCh !== "home";
  }
  function showHint(targetIdx) {
    var ch = C.chapters.filter(function (x) { return x.id === pages[targetIdx].chapterId; })[0];
    if (!ch) return;
    hintEl.textContent = "Next chapter: " + ch.label + " →";
    hintEl.classList.add("show"); hintEl.setAttribute("aria-hidden", "false");
  }
  function hideHint() { hintEl.classList.remove("show"); hintEl.setAttribute("aria-hidden", "true"); }

  /* =======================================================================
     HASH ROUTING + HISTORY
     ======================================================================= */
  function hashForPage(i) {
    var m = pages[i];
    if (!m || !m.chapterId) return "#home";
    return "#" + m.chapterId + (m.slug ? "/" + m.slug : "");
  }
  function pushHash() {
    var h = hashForPage(currentPage);
    if (location.hash !== h) history.pushState({ page: currentPage }, "", h);
    else history.replaceState({ page: currentPage }, "", h);
  }
  function pageForHash(hash) {
    if (!hash || hash === "#" || hash === "#home") return 0;
    if (anchorIndex[hash] != null) return anchorIndex[hash];
    // chapter-only fallback
    var chapterOnly = "#" + hash.replace(/^#/, "").split("/")[0];
    if (anchorIndex[chapterOnly] != null) return anchorIndex[chapterOnly];
    return 0;
  }

  function onPopState() {
    if (foldoutOpen) { doCloseFoldout(); return; }
    var idx = pageForHash(location.hash);
    currentPage = idx;
    hideHint(); pendingBoundary = null;
    render(true, Math.abs(Math.floor(idx / 2) - Math.floor(currentPage / 2)) > 1);
  }

  /* =======================================================================
     DEEP-DIVE FOLDOUT
     ======================================================================= */
  var foldout = document.getElementById("foldout");
  var foldoutBody = document.getElementById("foldout-body");

  function openFoldout(item, chapterLabel) {
    var dd = item.deepDive || {};
    var h = "";
    h += '<h2>' + ph(item.title) + "</h2>";
    if (item.tagline) h += '<p class="sum-tagline">' + ph(item.tagline) + "</p>";
    h += section("Problem and who had it", dd.problem);
    h += section("Key decisions and tradeoffs", dd.decisions);
    h += section("What I built", dd.built);
    // optional sticky-note insert (extra, non-essential) echoing the stack
    h += '<div class="sticky-insert"><b>Stack at a glance</b><br>' + ph(dd.built || "[STACK]") + "</div>";
    h += section("Results", dd.results);
    h += section("Screenshots", dd.screenshots);
    h += section("What I learned", dd.learned);
    foldoutBody.innerHTML = h;
    foldout.classList.add("open");
    foldoutOpen = true;
    history.pushState({ foldout: true }, "", location.hash);
    foldoutBody.focus();
  }
  function section(title, body) {
    return "<h3>" + esc(title) + "</h3><p>" + ph(body || "[PLACEHOLDER]") + "</p>";
  }
  // Closing always goes through history so the back button stays in sync.
  function requestCloseFoldout() { if (foldoutOpen) history.back(); }
  function doCloseFoldout() {
    foldout.classList.remove("open");
    foldoutOpen = false;
  }

  /* =======================================================================
     GUESTBOOK
     ======================================================================= */
  var sb = null;
  function configFilled() {
    return CFG.SUPABASE_URL && CFG.SUPABASE_URL.indexOf("[") !== 0 &&
      CFG.SUPABASE_ANON_KEY && CFG.SUPABASE_ANON_KEY.indexOf("[") !== 0;
  }
  // Load the Supabase UMD client on demand (only when configured).
  var supabaseLoading = null;
  function loadSupabase() {
    if (window.supabase) return Promise.resolve(window.supabase);
    if (supabaseLoading) return supabaseLoading;
    supabaseLoading = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js";
      s.onload = function () { resolve(window.supabase); };
      s.onerror = function () { reject(new Error("supabase load failed")); };
      document.head.appendChild(s);
    });
    return supabaseLoading;
  }
  var BAD_WORDS = ["damn", "shit", "fuck", "bitch", "asshole", "bastard", "crap", "dick"]; // basic filter
  function hasProfanity(t) {
    var low = " " + t.toLowerCase().replace(/[^a-z ]/g, " ") + " ";
    return BAD_WORDS.some(function (w) { return low.indexOf(" " + w + " ") !== -1; });
  }
  function rateLimited() {
    var key = "guestbook_submits";
    var now = Date.now();
    var arr = [];
    try { arr = JSON.parse(localStorage.getItem(key) || "[]"); } catch (e) { arr = []; }
    arr = arr.filter(function (t) { return now - t < 3600000; });
    return { limited: arr.length >= 3, record: function () { arr.push(now); localStorage.setItem(key, JSON.stringify(arr)); } };
  }

  function noteCard(n) {
    var card = el("div", "note");
    card.appendChild(el("div", "note-msg", ph(n.message)));
    var by = "";
    if (n.name && n.role) by = "— " + esc(n.name) + ", " + ph(n.role);
    else if (n.name) by = "— " + esc(n.name);
    else if (n.role) by = "— " + ph(n.role);
    if (by) card.appendChild(el("div", "note-by", by));
    return card;
  }

  function renderNotes(list) {
    var wall = document.getElementById("notes-wall");
    var readAll = document.getElementById("notes-readall");
    if (!wall) return;
    wall.innerHTML = ""; readAll.innerHTML = "";
    // scale down as more notes arrive, min 14px; after that cap + "read all"
    var size = 15;
    if (list.length > 4) size = 14;
    wall.style.setProperty("--note-size", size + "px");
    var cap = (mode === "mobile") ? 6 : 8;
    var shown = list.slice(0, cap);
    shown.forEach(function (n) { wall.appendChild(noteCard(n)); });
    if (list.length > cap) {
      var btn = el("button", "btn", "Read all notes (" + list.length + ") →");
      btn.addEventListener("click", function () {
        var h = '<h2>All notes</h2><div class="notes-wall">' +
          list.map(function (n) {
            var by = n.name && n.role ? "— " + esc(n.name) + ", " + ph(n.role) : (n.name ? "— " + esc(n.name) : (n.role ? "— " + ph(n.role) : ""));
            return '<div class="note"><div class="note-msg">' + ph(n.message) + '</div>' + (by ? '<div class="note-by">' + by + "</div>" : "") + "</div>";
          }).join("") + "</div>";
        foldoutBody.innerHTML = h; foldout.classList.add("open"); foldoutOpen = true;
        history.pushState({ foldout: true }, "", location.hash); foldoutBody.focus();
      });
      readAll.appendChild(btn);
    }
  }

  function renderForm(enabled) {
    var host = document.getElementById("notes-form-host");
    if (!host) return;
    if (!enabled) {
      host.innerHTML = '<div class="coming-soon"><b>Guestbook coming soon.</b> The note form switches on once the Supabase backend is configured. For now, enjoy the sample notes above.</div>';
      return;
    }
    host.innerHTML = "";
    var form = el("form", "note-form");
    form.innerHTML =
      '<label for="n-msg">Your note <span style="color:var(--ink-soft)">(max 200)</span></label>' +
      '<textarea id="n-msg" maxlength="200" rows="3" required></textarea>' +
      '<div class="counter"><span id="n-count">0</span>/200</div>' +
      '<label for="n-name">Name <span style="color:var(--ink-soft)">(optional)</span></label>' +
      '<input id="n-name" type="text" maxlength="80">' +
      '<label for="n-role">Role or company <span style="color:var(--ink-soft)">(optional)</span></label>' +
      '<input id="n-role" type="text" maxlength="80" placeholder="e.g. Recruiter at Acme">' +
      '<div style="margin-top:12px"><button type="submit" class="btn solid">Leave a note</button></div>' +
      '<div class="form-msg" id="n-formmsg" role="status"></div>';
    host.appendChild(form);
    var msg = form.querySelector("#n-msg");
    var count = form.querySelector("#n-count");
    msg.addEventListener("input", function () { count.textContent = msg.value.length; });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var out = form.querySelector("#n-formmsg");
      var text = msg.value.trim();
      if (!text) { out.className = "form-msg err"; out.textContent = "Please write a note first."; return; }
      if (hasProfanity(text)) { out.className = "form-msg err"; out.textContent = "Let's keep it friendly — please reword your note."; return; }
      var rl = rateLimited();
      if (rl.limited) { out.className = "form-msg err"; out.textContent = "You've left a few notes already — please try again later."; return; }
      var payload = { message: text, name: form.querySelector("#n-name").value.trim() || null, role: form.querySelector("#n-role").value.trim() || null, approved: false };
      out.className = "form-msg"; out.textContent = "Sending…";
      sb.from("notes").insert(payload).then(function (res) {
        if (res.error) { out.className = "form-msg err"; out.textContent = "Something went wrong — please try again."; return; }
        rl.record();
        form.reset(); count.textContent = "0";
        out.className = "form-msg ok"; out.textContent = "Thanks! Your note will appear here after review.";
      }).catch(function () { out.className = "form-msg err"; out.textContent = "Something went wrong — please try again."; });
    });
  }

  function initGuestbook() {
    if (!configFilled()) {
      renderNotes(C.seedNotes);
      renderForm(false);
      return;
    }
    // Render seed notes immediately, then upgrade once Supabase is ready.
    renderNotes(C.seedNotes);
    loadSupabase().then(function (lib) {
      sb = lib.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY);
      renderForm(true);
      return sb.from("notes").select("message,name,role,created_at").eq("approved", true).order("created_at", { ascending: false });
    }).then(function (res) {
      if (res && res.data && res.data.length) renderNotes(res.data);
    }).catch(function () { renderNotes(C.seedNotes); renderForm(false); });
  }

  /* =======================================================================
     INPUT: keyboard / wheel / swipe / clicks
     ======================================================================= */
  function wireInput() {
    // header
    document.getElementById("brand").addEventListener("click", function () {
      requestCloseFoldoutIfOpen();
      navigate(0, { history: true, riffle: true });
    });
    document.getElementById("edge-prev").addEventListener("click", prev);
    document.getElementById("edge-next").addEventListener("click", next);
    document.getElementById("m-prev").addEventListener("click", prev);
    document.getElementById("m-next").addEventListener("click", next);

    // page-corner click: left half = prev, right half = next (desktop)
    book.addEventListener("click", function (e) {
      if (mode !== "desktop") return;
      if (e.target.closest("a,button,input,textarea,label,.toc-row")) return;
      var r = book.getBoundingClientRect();
      var cornerZone = 90; // only near the outer corners
      if (e.clientX > r.right - cornerZone) next();
      else if (e.clientX < r.left + cornerZone) prev();
    });

    // menu (mobile)
    document.getElementById("menu-btn").addEventListener("click", function () {
      var open = headerMenu.classList.toggle("open");
      this.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", function (e) {
      if (!headerMenu.contains(e.target) && e.target.id !== "menu-btn") closeHeaderMenu();
    });

    // keyboard
    document.addEventListener("keydown", function (e) {
      var t = e.target;
      if (t && (t.tagName === "TEXTAREA" || t.tagName === "INPUT")) return;
      if (e.key === "Escape") {
        if (foldoutOpen) { requestCloseFoldout(); return; }
        if (headerMenu.classList.contains("open")) { closeHeaderMenu(); return; }
      }
      if (foldoutOpen) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "PageDown") { e.preventDefault(); next(); }
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "PageUp") { e.preventDefault(); prev(); }
      else if (e.key === "Home") { e.preventDefault(); navigate(0, { history: true, riffle: true }); }
      else if (e.key === "End") { e.preventDefault(); navigate(pages.length - 1, { history: true, riffle: true }); }
    });

    // wheel: one flip per gesture, 300ms idle unlock, respects inner scroll
    var wheelLock = false, idleTimer = null;
    document.querySelector(".stage").addEventListener("wheel", function (e) {
      if (foldoutOpen) return;              // let the foldout scroll
      var inner = activeInner();
      if (inner && canScroll(inner, e.deltaY)) return; // let page content scroll
      e.preventDefault();
      clearTimeout(idleTimer);
      idleTimer = setTimeout(function () { if (!animating) wheelLock = false; }, 300);
      if (wheelLock || animating) return;
      if (Math.abs(e.deltaY) < 8 && Math.abs(e.deltaX) < 8) return;
      wheelLock = true;
      var dir = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (dir > 0) next(); else prev();
    }, { passive: false });

    // touch swipe
    var sx = 0, sy = 0, tracking = false;
    book.addEventListener("touchstart", function (e) {
      if (foldoutOpen) return;
      var t = e.touches[0]; sx = t.clientX; sy = t.clientY; tracking = true;
    }, { passive: true });
    book.addEventListener("touchend", function (e) {
      if (!tracking || foldoutOpen) return; tracking = false;
      var t = e.changedTouches[0];
      var dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { if (dx < 0) next(); else prev(); }
    }, { passive: true });

    // foldout close affordances
    document.getElementById("foldout-back").addEventListener("click", requestCloseFoldout);
    foldout.addEventListener("click", function (e) { if (e.target === foldout) requestCloseFoldout(); });

    window.addEventListener("popstate", onPopState);
    window.addEventListener("resize", onResize);
  }

  function requestCloseFoldoutIfOpen() { if (foldoutOpen) requestCloseFoldout(); }
  function closeHeaderMenu() {
    headerMenu.classList.remove("open");
    var b = document.getElementById("menu-btn"); if (b) b.setAttribute("aria-expanded", "false");
  }
  function activeInner() {
    var spread = Math.floor(currentPage / 2);
    var idx = (mode === "mobile") ? currentPage : (2 * spread + 1 <= pages.length - 1 ? 2 * spread + 1 : 2 * spread);
    // prefer the page under the cursor isn't tracked; use current right page then left
    var cand = mode === "mobile" ? [pages[currentPage]] : [pages[2 * spread], pages[2 * spread + 1]];
    for (var i = 0; i < cand.length; i++) { if (cand[i] && cand[i].node._inner) { } }
    var node = pages[mode === "mobile" ? currentPage : (2 * spread + 1 < pages.length ? 2 * spread + 1 : 2 * spread)];
    return node ? node.node._inner : null;
  }
  function canScroll(inner, deltaY) {
    if (!inner) return false;
    var canDown = inner.scrollTop + inner.clientHeight < inner.scrollHeight - 1;
    var canUp = inner.scrollTop > 0;
    return deltaY > 0 ? canDown : canUp;
  }

  var resizeTimer = null;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { layout(); render(false); }, 150);
  }

  /* =======================================================================
     BOOT
     ======================================================================= */
  function boot() {
    if (!C) { document.querySelector(".stage").innerHTML = "<p style='color:#fff'>Content failed to load.</p>"; return; }
    buildBook();
    mode = "";               // force layout() to build
    layout();
    currentPage = pageForHash(location.hash);
    history.replaceState({ page: currentPage }, "", hashForPage(currentPage));
    render(false);
    wireInput();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
