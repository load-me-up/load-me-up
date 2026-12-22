/*
  loadmeup · toys · handle generator

  Builds a hookup-app handle from four picks (role, temperament,
  build, body hair) and an optional word of the visitor's own.
  Everything runs in the browser from the word lists below.
  Nothing is sent anywhere or stored.
*/
(function () {
  "use strict";

  /* ---------- word lists ---------- */

  var ROLES = {
    top: ["top", "breeder", "hung", "stud", "dom", "sir", "loader", "giver", "plough", "bull", "seed", "pumper", "daddy", "ram", "master", "pitcher", "top dog", "hard top", "big top", "top bloke", "strict top", "alpha", "4bottoms"],
    vers: ["vers", "flip", "switch", "either", "both ways", "versatile", "flip flop", "switcher", "all rounder", "two way", "give and take", "up and down", "both ends", "versy", "either way", "flipper", "versatile lad", "any which way", "turnabout", "both please"],
    bottom: ["bottom", "bttm", "hole", "btm", "catcher", "kneeler", "dump", "seat", "receiver", "pillow biter", "power bottom", "greedy", "hungry hole", "arse", "booty", "willing", "open now", "bends", "takes it", "on the knees", "face down", "4tops"]
  };

  var BUILDS = {
    slim: ["slim", "twink", "lean", "wiry", "lithe", "skinny", "slender", "lanky", "trim", "twunk", "narrow", "slight", "skinny bloke", "lean lad", "twinkish", "slim lad", "long lean", "thin lad"],
    average: ["bloke", "lad", "next door", "regular", "ordinary", "everyman", "normal", "dad bod", "mate", "plain", "everyday", "fella", "chap", "average joe", "regular bloke", "average bloke", "normal bloke", "just a bloke"],
    muscular: ["jock", "beef", "muscle", "built", "unit", "ripped", "stacked", "gym", "bulk", "solid", "tank", "hunk", "shredded", "pecs", "jacked", "beefcake", "pumped", "gym lad", "big arms", "muscle bloke"],
    fat: ["bear", "chub", "chubby", "belly", "cub", "chunky", "stocky", "big lad", "heavy", "fat lad", "round", "portly", "husky", "plump", "big boy", "soft belly", "chunk", "hefty", "tubby", "bear cub", "big bear"]
  };

  var HAIR = {
    hairy: ["hairy", "fur", "furry", "wolf", "otter", "bearded", "rug", "bushy", "pelt", "beard", "scruff", "woolly", "fuzz", "chest hair", "bristly", "shaggy", "grizzly", "untrimmed", "wild fur", "hairy bloke", "beardy man"],
    smooth: ["smooth", "bare", "shaved", "slick", "silky", "hairless", "waxed", "sleek", "baby smooth", "clean shaven", "satin", "polished", "trimmed", "glossy", "bare chest", "shorn", "smooth lad", "smooth bloke"]
  };

  /* Temperament words, and a few short phrases split on spaces so casing stays consistent. */
  var MOODS = {
    slut: ["raw", "bred", "load", "anon", "unlocked", "used", "pig", "kneel", "leak", "filth", "hungry", "now", "horny", "cum dump", "breed me", "use me", "door open", "loads only", "dirty", "wet", "sloppy", "gagging", "anytime", "needy", "greedy", "dripping", "cock", "dick", "spit", "cum", "jizz", "spunk", "wank", "rim", "fucked", "choke", "spank", "piss", "nasty", "sleazy", "shameless", "throat", "fuck toy", "cum slut", "glory hole", "bareback", "bb", "cum bucket", "fuck hole", "arse slut", "piss pig", "dick pig", "balls deep", "no lube", "all holes", "face fuck", "throat slut", "cum guzzler", "spit roast", "slutty", "filthy", "rude", "gaper", "cumsock", "cum dumpster"],
    prude: ["discreet", "polite", "coffee", "gsoh", "respectful", "proper", "decent", "chilled", "genuine", "sensible", "modest", "courteous", "quiet", "reserved", "kind", "chat first", "slow burn", "clean cut", "gentleman", "well mannered", "tea", "nice bloke", "sincere", "honourable", "shy", "tidy"]
  };

  var MOOD_PHRASES = {
    slut: ["raw only", "cum4me", "bred4fun", "load4load", "door unlocked", "use me now", "anon4anon", "hungry4it", "filthy bloke", "needy now", "no small talk", "wet and ready", "fuck me raw", "use my hole", "breed my arse", "pump and dump", "spit and go", "balls deep now", "fill me up", "gag on it", "ruin me", "take my load", "raw and dirty", "hole4hire", "suck and fuck", "fuck and suck", "no mercy", "dump in me", "choke me", "rim me now"],
    prude: ["coffee first", "no pics no chat", "no time wasters", "chat first", "gents only", "friends first", "tea first", "nothing rude", "genuine only", "respect please", "slow and steady", "polite bloke"]
  };

  /* ---------- captions ---------- */

  var CAPTIONS = {
    slut: {
      top: [
        "Reads like a promise, and not a polite one.",
        "Nobody tapping this expects conversation.",
        "States the terms before anyone has said hello.",
        "The kind of name that gets a reply at 2 a.m."
      ],
      vers: [
        "Keeps its options open and its intentions plain.",
        "Either way, and in no mood to discuss it.",
        "Flexible on position, firm on the point of the evening."
      ],
      bottom: [
        "An open invitation with the manners left out.",
        "Tells a stranger exactly what the evening is for.",
        "No introduction required, and none offered.",
        "The door is unlocked, as advertised."
      ]
    },
    prude: {
      top: [
        "A gentleman, allegedly.",
        "Offers coffee. Means something else entirely.",
        "Respectable on paper, and paper is patient."
      ],
      vers: [
        "Polite and flexible, hoping it goes further than coffee.",
        "Suggests a walk, perhaps, and see how it goes."
      ],
      bottom: [
        "Discreet and decent, with the phone face up on the bedside table.",
        "Asks for respect, and would settle for a Tuesday.",
        "GSOH required. Patience, too."
      ]
    }
  };

  var NUMBERS = ["69", "84", "86", "91", "77", "88", "99", "247", "24", "23", "42"];

  /* ---------- helpers ---------- */

  function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function chance(p) {
    return Math.random() < p;
  }

  function cap(word) {
    return word.charAt(0).toUpperCase() + word.slice(1);
  }

  function same(a, b) {
    a = a.toLowerCase().replace(/\s+/g, "");
    b = b.toLowerCase().replace(/\s+/g, "");
    return a === b || a.indexOf(b) !== -1 || b.indexOf(a) !== -1;
  }

  /* Picks from a list, avoiding anything that overlaps words already chosen. */
  function pickApart(list, chosen) {
    for (var i = 0; i < 30; i++) {
      var w = pick(list);
      var clash = chosen.some(function (c) { return same(c, w); });
      if (!clash) return w;
    }
    return null;
  }

  /*
    Cleans the visitor's word: keeps letters and digits only,
    splits on anything else, and returns the pieces. Pieces the
    visitor typed in capitals (BBC, UK) keep their capitals.
  */
  function cleanWord(raw) {
    if (!raw) return [];
    var text = String(raw).normalize ? String(raw).normalize("NFC") : String(raw);
    text = text.replace(/<[^>]*>/g, " ");
    return text
      .split(/[^\p{L}\p{N}]+/u)
      .filter(Boolean)
      .slice(0, 4)
      .map(function (piece) {
        return piece.length > 1 && piece === piece.toUpperCase() && /\p{L}/u.test(piece)
          ? { text: piece, keepCaps: true }
          : { text: piece.toLowerCase(), keepCaps: false };
      });
  }

  /* ---------- formatting ---------- */

  var ACRONYMS = { gsoh: true, bb: true };

  function showWord(word, keepCaps, style) {
    if ((keepCaps || ACRONYMS[word]) && style !== "lower") return word.toUpperCase();
    if (style === "lower") return word.toLowerCase();
    return word.split("4").map(cap).join("4");
  }

  function show(piece, style) {
    var parts = piece.text.split(/\s+/).filter(Boolean);
    if (style === "snake") {
      return parts.map(function (w) { return w.toLowerCase(); }).join("_");
    }
    if (style === "lower") {
      return parts.map(function (w) { return w.toLowerCase(); }).join("");
    }
    return parts.map(function (w) { return showWord(w, piece.keepCaps, "camel"); }).join("");
  }

  function plain(word) {
    return { text: word, keepCaps: false };
  }

  /*
    words: array of strings or custom pieces, in order.
    style: "camel", "snake", "lower" or "four".
  */
  function format(words, style, groups) {
    var pieces = words.map(function (w) { return typeof w === "string" ? plain(w) : w; });
    if (style === "snake") {
      return pieces.map(function (p) { return show(p, "snake"); }).join("_");
    }
    if (style === "lower") {
      return pieces.map(function (p) { return show(p, "lower"); }).join("");
    }
    if (style === "four" && groups && groups.length >= 2) {
      var headGroups = groups.slice(0, -1);
      var tailGroup = groups[groups.length - 1];
      var head = [].concat.apply([], headGroups).map(function (p) { return show(typeof p === "string" ? plain(p) : p, "camel"); }).join("");
      var tail = tailGroup.map(function (p) { return show(typeof p === "string" ? plain(p) : p, "camel"); }).join("");
      return head + "4" + tail;
    }
    return pieces.map(function (p) { return show(p, "camel"); }).join("");
  }

  function chooseStyle(count) {
    var r = Math.random();
    if (count >= 2 && r < 0.14) return "four";
    if (r < 0.5) return "camel";
    if (r < 0.72) return "snake";
    return "lower";
  }

  /* ---------- building a handle ---------- */

  function buildWords(opts) {
    var mood = opts.mood === "prude" ? "prude" : "slut";
    var role = ROLES[opts.role] ? opts.role : "vers";
    var build = BUILDS[opts.build] ? opts.build : "average";
    var hair = HAIR[opts.hair] ? opts.hair : "smooth";
    var custom = cleanWord(opts.word);

    var chosen = [];
    var groups = [];
    var customStrings = custom.map(function (c) { return c.text; });

    function add(list) {
      var w = pickApart(list, chosen.concat(customStrings));
      if (w) {
        chosen.push(w);
        groups.push([w]);
      }
    }

    var moodList = chance(0.28) ? MOOD_PHRASES[mood] : MOODS[mood];

    if (custom.length) {
      /* The visitor's word always appears, with one to three others. */
      var plan = pick([
        ["custom", "mood"],
        ["custom", "mood"],
        ["mood", "custom"],
        ["mood", "custom"],
        ["custom", "role"],
        ["hair", "custom"],
        ["build", "custom"],
        ["custom", "build", "mood"],
        ["mood", "hair", "custom"],
        ["role", "custom"],
        ["custom", "hair", "mood"],
        ["build", "custom", "role"]
      ]);
      plan.forEach(function (slot) {
        if (slot === "custom") groups.push(custom);
        else if (slot === "mood") add(moodList);
        else if (slot === "role") add(ROLES[role]);
        else if (slot === "build") add(BUILDS[build]);
        else if (slot === "hair") add(HAIR[hair]);
      });
    } else {
      var shape = pick([
        ["mood", "build", "role"],
        ["mood", "hair", "role"],
        ["hair", "build", "mood"],
        ["build", "role"],
        ["hair", "role", "mood"],
        ["mood", "build"],
        ["role", "mood"],
        ["build", "hair", "role"],
        ["mood", "role"],
        ["hair", "build"]
      ]);
      /* The temperament should usually show, so it is rarely left out. */
      if (shape.indexOf("mood") === -1 && chance(mood === "prude" ? 0.85 : 0.7)) {
        shape = shape.slice(0, 2).concat(["mood"]);
      }
      shape.forEach(function (slot) {
        if (slot === "mood") add(moodList);
        else if (slot === "role") add(ROLES[role]);
        else if (slot === "build") add(BUILDS[build]);
        else if (slot === "hair") add(HAIR[hair]);
      });
    }

    var limit = custom.length ? 24 : 20;
    function flatLength() {
      return [].concat.apply([], groups).reduce(function (n, w) { return n + (typeof w === "string" ? w : w.text).replace(/\s+/g, "").length; }, 0);
    }
    while (flatLength() > limit && groups.length > (custom.length ? 2 : 2)) {
      var longest = -1, longestLen = -1;
      groups.forEach(function (g, i) {
        if (g === custom) return;
        var len = g.reduce(function (n, w) { return n + (typeof w === "string" ? w : w.text).replace(/\s+/g, "").length; }, 0);
        if (len > longestLen) { longestLen = len; longest = i; }
      });
      if (longest === -1) break;
      groups.splice(longest, 1);
    }

    if (!groups.length) groups.push([pick(moodList)]);
    var words = [].concat.apply([], groups);
    return { words: words, groups: groups, mood: mood, role: role };
  }

  function makeHandle(opts) {
    var built = buildWords(opts);
    var style = chooseStyle(built.groups.length);
    var hasFour = built.words.some(function (w) { return (typeof w === "string" ? w : w.text).indexOf("4") !== -1; });
    if (style === "four" && hasFour) style = "camel";
    var handle = format(built.words, style, built.groups);

    /* No extra digits when the visitor's own word already ends in some. */
    var endsInDigits = /[0-9]/.test(handle);
    if (!endsInDigits && chance(0.3)) {
      var n = pick(NUMBERS);
      handle += style === "snake" ? "_" + n : n;
    } else if (!endsInDigits && chance(0.08)) {
      handle += style === "snake" ? "_uk" : style === "lower" ? "uk" : "UK";
    }
    return { handle: handle, caption: pick(CAPTIONS[built.mood][built.role]) };
  }

  /* Keeps a short memory so the same handle does not come back soon. */
  var recent = [];
  function generate(opts) {
    var result = makeHandle(opts);
    for (var i = 0; i < 40 && recent.indexOf(result.handle.toLowerCase()) !== -1; i++) {
      result = makeHandle(opts);
    }
    recent.push(result.handle.toLowerCase());
    if (recent.length > 12) recent.shift();
    return result;
  }

  /* ---------- page ---------- */

  function start() {
    var form = document.getElementById("handle-form");
    if (!form) return;

    var output = document.getElementById("handle-output");
    var caption = document.getElementById("handle-caption");
    var copyBtn = document.getElementById("handle-copy");
    var anotherBtn = document.getElementById("handle-another");
    var wordInput = document.getElementById("handle-word");
    var historyList = document.getElementById("handle-history");
    var historyBox = document.getElementById("handle-earlier");
    var status = document.getElementById("handle-status");
    var history = [];
    var copyTimer = null;

    function readOptions() {
      function value(name) {
        var el = form.querySelector('input[name="' + name + '"]:checked');
        return el ? el.value : "";
      }
      return {
        role: value("role"),
        mood: value("mood"),
        build: value("build"),
        hair: value("hair"),
        word: wordInput ? wordInput.value : ""
      };
    }

    function renderHistory() {
      if (!historyList || !historyBox) return;
      historyList.textContent = "";
      historyBox.hidden = history.length === 0;
      history.forEach(function (item) {
        var li = document.createElement("li");
        var b = document.createElement("button");
        b.type = "button";
        b.className = "earlier-handle";
        b.textContent = item.handle;
        b.title = "Copy " + item.handle;
        b.addEventListener("click", function () {
          output.textContent = item.handle;
          caption.textContent = item.caption;
          copyText(item.handle);
        });
        li.appendChild(b);
        historyList.appendChild(li);
      });
    }

    function next() {
      var current = output.textContent;
      var currentCaption = caption.textContent;
      if (current) {
        history.unshift({ handle: current, caption: currentCaption });
        history = history.slice(0, 5);
      }
      var result = generate(readOptions());
      output.textContent = result.handle;
      caption.textContent = result.caption;
      renderHistory();
    }

    function announce(text) {
      if (status) status.textContent = text;
    }

    function fallbackCopy(text) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (err) {}
      document.body.removeChild(area);
      return ok;
    }

    function copied() {
      copyBtn.textContent = "copied";
      announce("Handle copied.");
      clearTimeout(copyTimer);
      copyTimer = setTimeout(function () { copyBtn.textContent = "copy"; }, 1600);
    }

    function copyText(text) {
      if (!text) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(copied, function () {
          if (fallbackCopy(text)) copied();
        });
      } else if (fallbackCopy(text)) {
        copied();
      }
    }

    anotherBtn.addEventListener("click", next);
    copyBtn.addEventListener("click", function () { copyText(output.textContent); });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      next();
    });

    form.addEventListener("change", function (e) {
      if (e.target && e.target.type === "radio") next();
    });

    if (wordInput) {
      wordInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          next();
        }
      });
    }

    /* First handle, ready on arrival. */
    var first = generate(readOptions());
    output.textContent = first.handle;
    caption.textContent = first.caption;
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", start);
    } else {
      start();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { generate: generate, cleanWord: cleanWord };
  }
})();
