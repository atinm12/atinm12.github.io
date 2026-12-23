/*
 * hero.js — intro reveal + multi-layer scroll parallax for the hero.
 * Modeled on andyhardy.co: layered elements translate at different rates tied to
 * scrollY, and a dark overlay fades in as the next section rises. Built with AI (Claude).
 */
(function () {
  "use strict";

  var hero = document.getElementById("hero");
  var layers = Array.prototype.slice.call(document.querySelectorAll(".parallax-layer"));
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  // ----- frame-based hand wave, driven by scroll POSITION -----
  // The character <img> src is swapped through frames/wave-00..(N-1).webp. At the
  // top the resting frame (0) shows, still; scrolling steps through the frames and
  // loops, so the hand waves while scrolling and holds in place when scrolling stops.
  var charImg = document.getElementById("hero-character");
  var FRAME_COUNT = 24;
  var SCROLL_PER_FRAME = 12;   // px of scroll per frame step: RAISE to slow the wave, LOWER to speed it up
  var TOP_THRESHOLD = 10;      // below this scrollY, stay on the resting frame
  var framesReady = false;     // true once every frame is preloaded (prevents flicker)
  var frameImgs = [];
  var curFrame = -1;

  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  (function preload() {
    var loaded = 0;
    for (var i = 0; i < FRAME_COUNT; i++) {
      var im = new Image();
      im.onload = im.onerror = function () {
        if (++loaded === FRAME_COUNT) { framesReady = true; update(); }
      };
      im.src = "frames/wave-" + pad2(i) + ".webp";
      frameImgs.push(im);
    }
  })();

  function setFrame(idx) {
    if (!framesReady || !charImg || idx === curFrame) return;
    curFrame = idx;
    charImg.src = frameImgs[idx].src;   // cached => instant swap, no network, no flicker
  }

  // ----- intro reveal: flip body.loaded once the page is ready -----
  function reveal() {
    // next frame so initial (hidden) styles are committed before transitioning
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { document.body.classList.add("loaded"); });
    });
  }
  if (document.readyState === "complete") reveal();
  else window.addEventListener("load", reveal);

  // ----- scroll parallax (rAF-throttled) -----
  var ticking = false;

  function update() {
    ticking = false;
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;

    if (!reduce.matches) {
      for (var i = 0; i < layers.length; i++) {
        var speed = parseFloat(layers[i].getAttribute("data-speed")) || 0;
        // higher speed => translate more with the page => lags => reads as further back
        layers[i].style.transform = "translate3d(0," + (y * speed).toFixed(2) + "px,0)";
      }
    }

    // 0 -> 1 across the first viewport; drives the darkening overlay
    var vh = hero.offsetHeight || window.innerHeight || 1;
    var progress = Math.min(1, Math.max(0, y / vh));
    hero.style.setProperty("--scroll-progress", progress.toFixed(3));

    // frame-based hand wave, driven by scroll POSITION (holds when not scrolling)
    if (charImg) {
      if (reduce.matches || y < TOP_THRESHOLD) {
        setFrame(0);                 // resting frame: at the top, or reduced-motion
      } else if (y < vh) {           // only animate while the hero is still visible
        setFrame(Math.floor((y - TOP_THRESHOLD) / SCROLL_PER_FRAME) % FRAME_COUNT);
      }
    }
  }

  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }

  // If the user flips reduced-motion on, clear any parallax transforms we set.
  function onReduceChange() {
    if (reduce.matches) {
      for (var i = 0; i < layers.length; i++) layers[i].style.transform = "";
    }
    update();   // re-evaluates the frame (forces resting frame under reduced motion)
  }
  if (reduce.addEventListener) reduce.addEventListener("change", onReduceChange);
  else if (reduce.addListener) reduce.addListener(onReduceChange); // older Safari

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  update(); // set initial state
})();
