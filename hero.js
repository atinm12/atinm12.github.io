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
  }

  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }

  // If the user flips reduced-motion on, clear any parallax transforms we set.
  function onReduceChange() {
    if (reduce.matches) {
      for (var i = 0; i < layers.length; i++) layers[i].style.transform = "";
    }
    update();
  }
  if (reduce.addEventListener) reduce.addEventListener("change", onReduceChange);
  else if (reduce.addListener) reduce.addListener(onReduceChange); // older Safari

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  update(); // set initial state
})();
