(function () {
  if (!window.matchMedia || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  var COOL = 4000;
  var last = new WeakMap();
  var timers = new WeakMap();

  function jolt(el) {
    if (!el) {
      return;
    }
    var now = Date.now();
    if ((last.get(el) || 0) + COOL > now) {
      return;
    }
    last.set(el, now);
    var ms = 250 + Math.floor(Math.random() * 151);
    el.style.setProperty("--aq-ms", ms + "ms");
    el.classList.add("aq-glitch");
    var prev = timers.get(el);
    if (prev) {
      clearTimeout(prev);
    }
    timers.set(
      el,
      setTimeout(function () {
        el.classList.remove("aq-glitch");
        el.style.removeProperty("--aq-ms");
        timers.delete(el);
      }, ms)
    );
  }

  var poem = document.querySelector("article .poem");
  var title = document.querySelector("article header h1");
  var stanzas = [];

  if (poem) {
    var raw = poem.textContent.replace(/^\n+/, "").replace(/\n+$/, "");
    var parts = raw.split(/\n\n+/);
    poem.textContent = "";
    for (var i = 0; i < parts.length; i++) {
      var chunk = parts[i];
      if (!chunk) {
        continue;
      }
      var block = document.createElement("div");
      block.className = "aq-stanza";
      block.textContent = chunk;
      poem.appendChild(block);
      stanzas.push(block);
    }
  }

  if (matchMedia("(hover: hover)").matches) {
    function onOver(e) {
      jolt(e.currentTarget);
    }
    if (title) {
      title.addEventListener("pointerenter", onOver);
    }
    for (var s = 0; s < stanzas.length; s++) {
      stanzas[s].addEventListener("pointerenter", onOver);
    }
  }

  var scrolled = false;
  function onScroll() {
    if (scrolled) {
      return;
    }
    scrolled = true;
    window.removeEventListener("scroll", onScroll, { passive: true });
    jolt(title);
    for (var j = 0; j < stanzas.length; j++) {
      var box = stanzas[j].getBoundingClientRect();
      if (box.bottom > 0 && box.top < window.innerHeight) {
        jolt(stanzas[j]);
      }
    }
  }
  if (title || stanzas.length) {
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  if (stanzas.length && "IntersectionObserver" in window) {
    var seen = new WeakMap();
    var io = new IntersectionObserver(
      function (entries) {
        for (var k = 0; k < entries.length; k++) {
          var entry = entries[k];
          var node = entry.target;
          if (entry.isIntersecting) {
            if (!seen.get(node)) {
              seen.set(node, true);
              jolt(node);
            }
          } else {
            seen.set(node, false);
          }
        }
      },
      { threshold: 0.4 }
    );
    for (var n = 0; n < stanzas.length; n++) {
      io.observe(stanzas[n]);
    }
  }

  var list = document.querySelector("ul.pieces.poems");
  if (!list) {
    return;
  }

  var titles = list.querySelectorAll(":scope > li > a");
  if (!titles.length) {
    return;
  }

  function onFocus(e) {
    jolt(e.currentTarget);
  }
  for (var t = 0; t < titles.length; t++) {
    titles[t].addEventListener("focus", onFocus);
  }

  if (matchMedia("(hover: hover)").matches) {
    function onTitleOver(e) {
      jolt(e.currentTarget);
    }
    for (var h = 0; h < titles.length; h++) {
      titles[h].addEventListener("pointerenter", onTitleOver);
    }
  }

  if ("IntersectionObserver" in window) {
    var listSeen = false;
    var listIo = new IntersectionObserver(
      function (entries) {
        for (var e = 0; e < entries.length; e++) {
          if (!entries[e].isIntersecting || listSeen) {
            continue;
          }
          listSeen = true;
          listIo.disconnect();
          for (var i = 0; i < titles.length; i++) {
            (function (el, delay) {
              setTimeout(function () {
                jolt(el);
              }, delay);
            })(titles[i], i * 120);
          }
        }
      },
      { threshold: 0.2 }
    );
    listIo.observe(list);
  }
})();
