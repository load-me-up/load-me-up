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

  /* Poem-plate wave: whole figure (field + video + caption). */
  var WAVE_COOL = 3000;
  var waveLast = new WeakMap();
  var waveTimers = new WeakMap();
  var plates = document.querySelectorAll("figure.poem-plate");

  if (plates.length) {
    var useFilter = true;
    var ua = navigator.userAgent || "";
    if (/Safari/i.test(ua) && !/Chrome|Chromium|CriOS|Edg|Android/i.test(ua)) {
      useFilter = false;
    }

    function ensureWaveSvg() {
      if (document.getElementById("aq-wave")) {
        return;
      }
      var ns = "http://www.w3.org/2000/svg";
      var svg = document.createElementNS(ns, "svg");
      svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("focusable", "false");
      svg.setAttribute("width", "0");
      svg.setAttribute("height", "0");
      svg.style.cssText =
        "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none";
      var defs = document.createElementNS(ns, "defs");
      var filter = document.createElementNS(ns, "filter");
      filter.setAttribute("id", "aq-wave");
      filter.setAttribute("x", "-8%");
      filter.setAttribute("y", "-8%");
      filter.setAttribute("width", "116%");
      filter.setAttribute("height", "116%");
      filter.setAttribute("color-interpolation-filters", "sRGB");
      var turb = document.createElementNS(ns, "feTurbulence");
      turb.setAttribute("id", "aq-wave-turb");
      turb.setAttribute("type", "turbulence");
      turb.setAttribute("baseFrequency", "0.0001 0.12");
      turb.setAttribute("numOctaves", "2");
      turb.setAttribute("seed", "3");
      turb.setAttribute("result", "aqNoise");
      var disp = document.createElementNS(ns, "feDisplacementMap");
      disp.setAttribute("id", "aq-wave-disp");
      disp.setAttribute("in", "SourceGraphic");
      disp.setAttribute("in2", "aqNoise");
      disp.setAttribute("scale", "0");
      disp.setAttribute("xChannelSelector", "R");
      disp.setAttribute("yChannelSelector", "G");
      filter.appendChild(turb);
      filter.appendChild(disp);
      defs.appendChild(filter);
      svg.appendChild(defs);
      document.body.appendChild(svg);
    }

    if (useFilter) {
      ensureWaveSvg();
      var probe = document.createElement("div");
      probe.style.filter = "url(#aq-wave)";
      if (!probe.style.filter || probe.style.filter.indexOf("url") === -1) {
        useFilter = false;
      }
    }
    if (!useFilter) {
      document.documentElement.classList.add("aq-wave-fallback");
    }

    var seedTimers = new WeakMap();

    function stopSeedJitter(plate) {
      var sid = seedTimers.get(plate);
      if (sid) {
        clearInterval(sid);
        seedTimers.delete(plate);
      }
      var turb = document.getElementById("aq-wave-turb");
      if (turb) {
        turb.setAttribute("seed", "3");
      }
    }

    function startSeedJitter(plate) {
      if (!useFilter) {
        return;
      }
      stopSeedJitter(plate);
      var turb = document.getElementById("aq-wave-turb");
      if (!turb) {
        return;
      }
      function tick() {
        turb.setAttribute("seed", String(1 + Math.floor(Math.random() * 9999)));
      }
      tick();
      var gap = 60 + Math.floor(Math.random() * 21);
      seedTimers.set(plate, setInterval(tick, gap));
    }

    function rampDisp(ms) {
      var disp = document.getElementById("aq-wave-disp");
      if (!disp || !useFilter) {
        return;
      }
      var start = performance.now();
      var peak = 6;
      function frame(now) {
        var p = Math.min(1, (now - start) / ms);
        disp.setAttribute("scale", String(Math.sin(p * Math.PI) * peak));
        if (p < 1) {
          requestAnimationFrame(frame);
        } else {
          disp.setAttribute("scale", "0");
        }
      }
      requestAnimationFrame(frame);
    }

    function wave(plate) {
      if (!plate) {
        return;
      }
      var now = Date.now();
      if ((waveLast.get(plate) || 0) + WAVE_COOL > now) {
        return;
      }
      if (plate.classList.contains("aq-waving")) {
        return;
      }
      waveLast.set(plate, now);
      var ms = 400 + Math.floor(Math.random() * 201);
      plate.style.setProperty("--aq-wave-ms", ms + "ms");
      plate.classList.add("aq-waving");
      startSeedJitter(plate);
      rampDisp(ms);
      var prev = waveTimers.get(plate);
      if (prev) {
        clearTimeout(prev);
      }
      waveTimers.set(
        plate,
        setTimeout(function () {
          stopSeedJitter(plate);
          plate.classList.remove("aq-waving");
          plate.style.removeProperty("--aq-wave-ms");
          waveTimers.delete(plate);
        }, ms)
      );
    }

    var canHover = matchMedia("(hover: hover)").matches;

    for (var p = 0; p < plates.length; p++) {
      (function (plate) {
        if (!plate.hasAttribute("tabindex")) {
          plate.setAttribute("tabindex", "0");
        }
        plate.addEventListener("focusin", function () {
          wave(plate);
        });
        if (canHover) {
          plate.addEventListener("pointerenter", function () {
            wave(plate);
          });
        }
      })(plates[p]);
    }

    if (!canHover && "IntersectionObserver" in window) {
      var wavedOnce = new WeakMap();
      var plateIo = new IntersectionObserver(
        function (entries) {
          for (var wi = 0; wi < entries.length; wi++) {
            var entry = entries[wi];
            var node = entry.target;
            if (!entry.isIntersecting || wavedOnce.get(node)) {
              continue;
            }
            wavedOnce.set(node, true);
            plateIo.unobserve(node);
            wave(node);
          }
        },
        { threshold: 0.35 }
      );
      for (var q = 0; q < plates.length; q++) {
        plateIo.observe(plates[q]);
      }
    }
  }

  /* Encounters list-title jolt (Cleanup). Early-return only after plate wave. */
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
          for (var li = 0; li < titles.length; li++) {
            (function (el, delay) {
              setTimeout(function () {
                jolt(el);
              }, delay);
            })(titles[li], li * 120);
          }
        }
      },
      { threshold: 0.2 }
    );
    listIo.observe(list);
  }
})();
