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
  5. Writes each brick's hover number as a lowercase roman numeral
     (i, ii, iii…), taken from the residue-N id. The anchor stays
     #residue-N. If the brick has data-source, the credit is shown
     after the numeral (with a link when data-source-href is set).
  6. Pauses looping videos when the visitor prefers reduced motion.
  7. Toggles sound on video bricks that have a .brick-vol button:
     the film or the button flips mute, and the label reads "sound"
     or "mute".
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


  function toRoman(n) {
    var map = [
      [1000, "m"], [900, "cm"], [500, "d"], [400, "cd"],
      [100, "c"], [90, "xc"], [50, "l"], [40, "xl"],
      [10, "x"], [9, "ix"], [5, "v"], [4, "iv"], [1, "i"]
    ];
    var s = "";
    var i;
    for (i = 0; i < map.length; i++) {
      while (n >= map[i][0]) {
        s += map[i][1];
        n -= map[i][0];
      }
    }
    return s;
  }

  function labelBricks() {
    var nos = wall.querySelectorAll(".brick-no");
    var i, no, brick, match, n, label, stale, s, src, href, sep, credit;
    for (i = 0; i < nos.length; i++) {
      no = nos[i];
      brick = no.closest ? no.closest(".brick") : no.parentNode;
      match = brick && brick.id && /residue-(\d+)/.exec(brick.id);
      n = match ? parseInt(match[1], 10) : parseInt(no.textContent, 10);
      if (n > 0) {
        no.textContent = toRoman(n);
      }
      label = no.parentNode;
      if (!label || !label.classList || !label.classList.contains("brick-label")) {
        label = document.createElement("span");
        label.className = "brick-label";
        no.parentNode.insertBefore(label, no);
        label.appendChild(no);
      }
      stale = label.querySelectorAll(".brick-sep, .brick-source");
      for (s = 0; s < stale.length; s++) {
        stale[s].parentNode.removeChild(stale[s]);
      }
      src = brick ? brick.getAttribute("data-source") : null;
      href = brick ? brick.getAttribute("data-source-href") : null;
      if (src) {
        sep = document.createElement("span");
        sep.className = "brick-sep";
        sep.setAttribute("aria-hidden", "true");
        sep.textContent = " · ";
        if (href) {
          credit = document.createElement("a");
          credit.className = "brick-source";
          credit.setAttribute("href", href);
          credit.setAttribute("rel", "noopener");
          credit.textContent = src;
        } else {
          credit = document.createElement("span");
          credit.className = "brick-source";
          credit.textContent = src;
        }
        label.appendChild(sep);
        label.appendChild(credit);
      }
    }
  }

  function respectReducedMotion() {
    var query = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    var vids = wall.querySelectorAll("video");
    var i;
    function apply() {
      var reduce = query && query.matches;
      for (i = 0; i < vids.length; i++) {
        if (reduce) {
          vids[i].pause();
        } else if (vids[i].paused) {
          vids[i].play();
        }
      }
    }
    apply();
    if (query) {
      if (query.addEventListener) {
        query.addEventListener("change", apply);
      } else if (query.addListener) {
        query.addListener(apply);
      }
    }
  }

  function start() {
    labelBricks();
    layout();

  function syncVol(btn, video) {
    var on = !video.muted;
    btn.textContent = on ? "mute" : "sound";
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.setAttribute("aria-label", on ? "Turn sound off" : "Turn sound on");
  }

  function wireVideoSound() {
    var buttons = wall.querySelectorAll(".brick-vol");
    var i;
    function bind(btn) {
      var video = btn.parentNode.querySelector("video");
      if (!video) {
        return;
      }
      syncVol(btn, video);
      btn.addEventListener("click", function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        video.muted = !video.muted;
        syncVol(btn, video);
      });
      video.addEventListener("click", function () {
        video.muted = !video.muted;
        syncVol(btn, video);
      });
    }
    for (i = 0; i < buttons.length; i++) {
      bind(buttons[i]);
    }
  }

    wireSound();
    wireVideoSound();
    respectReducedMotion();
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
