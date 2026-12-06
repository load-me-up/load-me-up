/*
  loadmeup – Residue wall.
  1. Sizes the text in each .brick-copy to its brick: a binary
     search between 14px and 72px for the largest size that fits.
  2. Sets italics: a text brick with fewer than 110 characters gets
     .is-italic. Override on the p: data-italic="yes" forces italic,
     data-italic="no" forces roman.
  3. Honours data-max on a .brick-copy: the largest font size in px
     for that text (default 72).
  4. Wires the play buttons on sound bricks.
  No dependencies. Runs on load, when fonts arrive and on resize.
*/
(function () {
  var ITALIC_BELOW = 110;
  var MIN = 14;
  var MAX = 72;
  var STEP = 0.25;
  var FUDGE = 0.75;
  var wall = document.getElementById("wall");
  var timer = null;

  if (!wall) {
    return;
  }

  function fits(el) {
    return el.scrollHeight <= el.clientHeight + FUDGE &&
      el.scrollWidth <= el.clientWidth + FUDGE;
  }

  function fitOne(el) {
    var cap = parseFloat(el.getAttribute("data-max"));
    var lo = MIN;
    var hi = cap > MIN && cap < MAX ? cap : MAX;
    var best = MIN;
    var mid;
    var guard = 0;

    el.style.fontSize = MIN + "px";
    if (!fits(el)) {
      return;
    }
    while (hi - lo > STEP && guard < 40) {
      mid = (lo + hi) / 2;
      el.style.fontSize = mid + "px";
      if (fits(el)) {
        best = mid;
        lo = mid;
      } else {
        hi = mid;
      }
      guard += 1;
    }
    el.style.fontSize = best + "px";
  }

  function setItalics() {
    var copies = wall.querySelectorAll(".brick-copy");
    var i;
    var mode;
    var on;
    for (i = 0; i < copies.length; i++) {
      mode = copies[i].getAttribute("data-italic");
      if (mode === "yes") {
        on = true;
      } else if (mode === "no") {
        on = false;
      } else {
        on = Array.from(copies[i].textContent.trim()).length < ITALIC_BELOW;
      }
      copies[i].classList.toggle("is-italic", on);
    }
  }

  function layout() {
    var copies = wall.querySelectorAll(".brick-copy");
    var i;
    wall.setAttribute("data-fit", "");
    setItalics();
    for (i = 0; i < copies.length; i++) {
      fitOne(copies[i]);
    }
  }

  function schedule() {
    if (timer) {
      clearTimeout(timer);
    }
    timer = setTimeout(layout, 120);
  }

  function wireSound() {
    var buttons = wall.querySelectorAll(".brick-play");
    var i;
    function bind(btn) {
      var audio = btn.parentNode.querySelector("audio");
      if (!audio) {
        return;
      }
      function sync(on) {
        btn.classList.toggle("is-on", on);
        btn.setAttribute("aria-label", on ? "Pause" : "Play");
      }
      btn.addEventListener("click", function () {
        if (audio.paused) {
          audio.play();
        } else {
          audio.pause();
        }
      });
      audio.addEventListener("play", function () { sync(true); });
      audio.addEventListener("pause", function () { sync(false); });
      audio.addEventListener("ended", function () { sync(false); });
    }
    for (i = 0; i < buttons.length; i++) {
      bind(buttons[i]);
    }
  }

  function start() {
    layout();
    wireSound();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(layout);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
  window.addEventListener("load", layout);
  window.addEventListener("resize", schedule);
})();
