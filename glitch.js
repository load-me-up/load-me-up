(function () {
  var poems = document.querySelectorAll("article .poem");
  var title = document.querySelector("article header h1");
  var stanzas = [];

  /* Prefer innerHTML so inline markup (span.aq-load / span.line) survives the wrap.
     Run even under reduced motion so blank-line stanza gaps stay visible once
     lines are display:block (pre-line blank rows no longer apply).
     A page may split the poem around a mid-poem plate into more than one .poem. */
  for (var p = 0; p < poems.length; p++) {
    var poem = poems[p];
    var raw = poem.innerHTML.replace(/^\n+/, "").replace(/\n+$/, "");
    var parts = raw.split(/\n\n+/);
    poem.textContent = "";
    for (var i = 0; i < parts.length; i++) {
      var chunk = parts[i];
      if (!chunk) {
        continue;
      }
      var block = document.createElement("div");
      block.className = "aq-stanza";
      block.innerHTML = chunk;
      poem.appendChild(block);
      stanzas.push(block);
    }
  }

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

  /* Poem-plate wave: canvas strip overlay on video only. */
  var WAVE_COOL = 3000;
  var STRIP = 2;
  var PEAK_AMP = 8;
  var waveLast = new WeakMap();
  var waveBusy = new WeakMap();
  var plates = document.querySelectorAll("figure.poem-plate");

  if (plates.length) {
    function wave(plate) {
      if (!plate || waveBusy.get(plate)) {
        return;
      }
      var now = Date.now();
      if ((waveLast.get(plate) || 0) + WAVE_COOL > now) {
        return;
      }
      var video = plate.querySelector("video");
      if (!video || !video.videoWidth || video.readyState < 2) {
        return;
      }
      var w = video.clientWidth;
      var h = video.clientHeight;
      if (!w || !h) {
        return;
      }

      waveLast.set(plate, now);
      waveBusy.set(plate, true);

      var dpr = window.devicePixelRatio || 1;
      var canvas = document.createElement("canvas");
      canvas.className = "aq-wave-canvas";
      canvas.setAttribute("aria-hidden", "true");
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";

      var host = video.parentNode;
      if (getComputedStyle(host).position === "static") {
        host.style.position = "relative";
      }
      var vLeft = video.offsetLeft;
      var vTop = video.offsetTop;
      canvas.style.left = vLeft + "px";
      canvas.style.top = vTop + "px";
      host.insertBefore(canvas, video.nextSibling);
      video.style.visibility = "hidden";

      var ctx = canvas.getContext("2d");
      if (!ctx) {
        video.style.visibility = "";
        if (canvas.parentNode) {
          canvas.parentNode.removeChild(canvas);
        }
        waveBusy.set(plate, false);
        return;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var vw = video.videoWidth;
      var vh = video.videoHeight;
      var scaleY = vh / h;
      var ms = 600 + Math.floor(Math.random() * 201);
      var start = performance.now();

      function cleanup() {
        video.style.visibility = "";
        if (canvas.parentNode) {
          canvas.parentNode.removeChild(canvas);
        }
        waveBusy.set(plate, false);
      }

      function frame(t) {
        if (!video.videoWidth || video.readyState < 2) {
          cleanup();
          return;
        }
        var p = Math.min(1, (t - start) / ms);
        var amplitude = Math.sin(p * Math.PI) * PEAK_AMP;
        ctx.clearRect(0, 0, w, h);
        for (var y = 0; y < h; y += STRIP) {
          var sh = Math.min(STRIP, h - y);
          var offset = amplitude * Math.sin(y * 0.06 + t * 0.012);
          ctx.drawImage(
            video,
            0,
            y * scaleY,
            vw,
            sh * scaleY,
            offset,
            y,
            w,
            sh
          );
        }
        if (p < 1) {
          requestAnimationFrame(frame);
        } else {
          cleanup();
        }
      }
      requestAnimationFrame(frame);
    }

    var canHover = matchMedia("(hover: hover)").matches;

    for (var p = 0; p < plates.length; p++) {
      (function (plate) {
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

  /* Frontispiece host line — same aq-glitch jolt as Encounters titles. */
  var hostLine = document.querySelector(".frontispiece .intro.host");
  if (hostLine) {
    if (matchMedia("(hover: hover)").matches) {
      hostLine.addEventListener("pointerenter", function (e) {
        jolt(e.currentTarget);
      });
    }
    if ("IntersectionObserver" in window) {
      var hostSeen = false;
      var hostIo = new IntersectionObserver(
        function (entries) {
          for (var e = 0; e < entries.length; e++) {
            if (!entries[e].isIntersecting || hostSeen) {
              continue;
            }
            hostSeen = true;
            hostIo.disconnect();
            jolt(hostLine);
          }
        },
        { threshold: 0.2 }
      );
      hostIo.observe(hostLine);
    }
  }

  /* Frontispiece enter — same aq-glitch jolt as Encounters titles. */
  var enter = document.querySelector(".frontispiece .enter a");
  if (enter) {
    enter.addEventListener("focus", function (e) {
      jolt(e.currentTarget);
    });
    if (matchMedia("(hover: hover)").matches) {
      enter.addEventListener("pointerenter", function (e) {
        jolt(e.currentTarget);
      });
    }
    if ("IntersectionObserver" in window) {
      var enterSeen = false;
      var enterIo = new IntersectionObserver(
        function (entries) {
          for (var e = 0; e < entries.length; e++) {
            if (!entries[e].isIntersecting || enterSeen) {
              continue;
            }
            enterSeen = true;
            enterIo.disconnect();
            jolt(enter);
          }
        },
        { threshold: 0.2 }
      );
      enterIo.observe(enter);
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
