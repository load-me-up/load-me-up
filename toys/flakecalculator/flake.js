/*
  loadmeup · toys · flake calculator

  Turns what he last said, his profile, the distance, the time
  and any extra red flags into a flake probability, an ETA and
  one dry verdict. Everything runs in the browser. Nothing is
  sent anywhere or stored.
*/
(function () {
  "use strict";

  /* ---------- weights ---------- */

  var BASE = 38;
  var MIN = 14;
  var MAX = 99;

  var WEIGHTS = {
    said: { shower: 28, onmyway: 8, later: 22, pic: 26, host: 6, outside: -8 },
    profile: { blank: 16, torso: 8, face: -6, notime: 18 },
    distance: { under1: -6, "1to5": 2, "5to15": 10, stuck: 22 },
    time: { day: -4, evening: 3, midnight: 10 }
  };

  var FLAG_WEIGHTS = { read: 8, fantasy: 7, rightnow: 6, okay: 5, video: 8, asleep: 9 };

  var DEFAULTS = { said: "later", profile: "torso", distance: "1to5", time: "evening" };

  /* ---------- verdicts ---------- */

  var VERDICTS = {
    low: [
      "He said outside now and he is outside now. Enjoy it while the app is still loading.",
      "A face, under a kilometre, and daylight. Statistically, a unicorn.",
      "Actually turning up. Put the kettle on, or don’t, depending on the plan.",
      "Low odds of a flake. Tidy the bedside table anyway, out of habit.",
      "He is close, he has a face, and it is daytime. Something must be wrong, but it isn’t."
    ],
    mid: [
      "Could go either way, like most of his messages.",
      "He asked “host?” and hasn’t said where. The ball is in your court, which is where it will stay.",
      "A torso and an evening. Reasonable odds, modest expectations.",
      "He might come round. He might also discover a sudden interest in laundry.",
      "Fifty-fifty, give or take the part of him that is already on the sofa."
    ],
    high: [
      "“Free later” has been later since Tuesday.",
      "“On my way” is a mood, not a journey.",
      "“Maybe tomorrow” is his way of saying never without the admin.",
      "He has asked for a video. The video is the date.",
      "Left on read. The read receipt is the most commitment you’ll get today.",
      "Endless fantasy chat, no postcode. He has already finished; the conversation just hasn’t noticed.",
      "He replied “okay” to your address. Riveting. Book nothing.",
      "Online “right now”, ignoring the message with your flat number in it."
    ],
    certain: [
      "He is still in the shower. The water company has issued a statement.",
      "“No timewasters” in the bio, and here you are, waiting.",
      "“Send one more pic.” He has enough pics now to open a small gallery, and no trousers on.",
      "Blank profile, past midnight, last seen typing. He is not coming.",
      "“Sorry, fell asleep.” Sent at 11 the next morning, with no follow-up.",
      "His distance hasn’t moved in half an hour. Neither has he, apart from his thumb.",
      "The shower excuse is older than the app, and still working.",
      "ETA: never. Put your trousers back on and make a cup of tea."
    ]
  };

  /* Verdicts tied to one particular sign, tried in order. */
  var SPECIFIC = [
    { when: function (s) { return s.said === "shower"; }, band: "certain",
      lines: ["He is still in the shower. The water company has issued a statement.",
              "The shower excuse is older than the app, and still working."] },
    { when: function (s) { return s.profile === "notime"; }, band: "any",
      lines: ["“No timewasters” in the bio, and here you are, waiting.",
              "He hates timewasters, apparently, and has spent the evening wasting yours."] },
    { when: function (s) { return s.said === "pic" || s.flags.indexOf("video") !== -1; }, band: "any",
      lines: ["“Send one more pic.” He has enough pics now to open a small gallery, and no trousers on.",
              "He is sorting himself out on the sofa. The sofa is very happy."] },
    { when: function (s) { return s.distance === "stuck"; }, band: "any",
      lines: ["His distance hasn’t moved in half an hour. Neither has he, apart from his thumb.",
              "The little distance marker is the most honest thing in the chat."] },
    { when: function (s) { return s.flags.indexOf("asleep") !== -1; }, band: "any",
      lines: ["“Sorry, fell asleep.” Sent at 11 the next morning, with no follow-up.",
              "He fell asleep last time. He will fall asleep again. It is a gift."] },
    { when: function (s) { return s.said === "later"; }, band: "high",
      lines: ["“Free later” has been later since Tuesday.",
              "“Maybe tomorrow” is his way of saying never without the admin."] },
    { when: function (s) { return s.said === "onmyway"; }, band: "any",
      lines: ["“On my way” is a mood, not a journey.",
              "On his way. Via the long route, the sofa and a small crisis."] }
  ];

  /* ---------- scoring ---------- */

  function normalise(state) {
    var s = {
      said: state && state.said,
      profile: state && state.profile,
      distance: state && state.distance,
      time: state && state.time,
      flags: []
    };
    Object.keys(DEFAULTS).forEach(function (k) {
      if (!WEIGHTS[k].hasOwnProperty(s[k])) s[k] = DEFAULTS[k];
    });
    var flags = (state && state.flags) || [];
    Object.keys(FLAG_WEIGHTS).forEach(function (f) {
      if (flags.indexOf(f) !== -1) s.flags.push(f);
    });
    return s;
  }

  function score(state) {
    var s = normalise(state);
    var total = BASE;
    Object.keys(DEFAULTS).forEach(function (k) {
      total += WEIGHTS[k][s[k]];
    });
    s.flags.forEach(function (f) { total += FLAG_WEIGHTS[f]; });
    return Math.max(MIN, Math.min(MAX, Math.round(total)));
  }

  function band(pct) {
    if (pct < 30) return "low";
    if (pct < 60) return "mid";
    if (pct < 85) return "high";
    return "certain";
  }

  function eta(state, pct) {
    var s = normalise(state);
    if (pct >= 97 && s.flags.indexOf("read") !== -1) return "already blocked you";
    if (pct >= 90) return "never";
    if (s.said === "shower" && pct >= 70) return "after the shower, so never";
    if (s.said === "onmyway" && s.distance === "stuck") return "stopped at McDonald’s";
    if (pct >= 75) return "next Thursday, maybe";
    if (pct >= 60) return "sometime this week, allegedly";
    if (pct >= 40) return "45 min late and weirdly apologetic";
    if (pct >= 30) return "within the hour, if the stars align";
    return "actually turning up – check your pulse";
  }

  /* Pool of verdicts for a state: specific lines first, then the band. */
  function verdictPool(state, pct) {
    var s = normalise(state);
    var b = band(pct);
    var pool = [];
    SPECIFIC.forEach(function (rule) {
      if ((rule.band === "any" || rule.band === b || (rule.band === "certain" && b === "high")) && rule.when(s)) {
        rule.lines.forEach(function (l) { if (pool.indexOf(l) === -1) pool.push(l); });
      }
    });
    VERDICTS[b].forEach(function (l) { if (pool.indexOf(l) === -1) pool.push(l); });
    return pool;
  }

  function assess(state, verdictIndex) {
    var pct = score(state);
    var pool = verdictPool(state, pct);
    var i = ((verdictIndex || 0) % pool.length + pool.length) % pool.length;
    return {
      score: pct,
      band: band(pct),
      eta: eta(state, pct),
      verdict: pool[i],
      poolSize: pool.length
    };
  }

  function summary(result) {
    return "Flake probability: " + result.score + "% – ETA: " + result.eta + ". " + result.verdict;
  }

  /* ---------- page ---------- */

  function start() {
    var form = document.getElementById("flake-form");
    if (!form) return;
    var scoreEl = document.getElementById("flake-score");
    var etaEl = document.getElementById("flake-eta");
    var verdictEl = document.getElementById("flake-verdict");
    var anotherBtn = document.getElementById("flake-another");
    var copyBtn = document.getElementById("flake-copy");
    var status = document.getElementById("flake-status");
    var verdictIndex = 0;
    var current = null;

    function readState() {
      var state = { flags: [] };
      ["said", "profile", "distance", "time"].forEach(function (k) {
        var el = form.querySelector('input[name="' + k + '"]:checked');
        state[k] = el ? el.value : DEFAULTS[k];
      });
      var boxes = form.querySelectorAll('input[name="flag"]:checked');
      for (var i = 0; i < boxes.length; i++) state.flags.push(boxes[i].value);
      return state;
    }

    function render() {
      current = assess(readState(), verdictIndex);
      scoreEl.textContent = current.score + "%";
      etaEl.textContent = current.eta;
      verdictEl.textContent = current.verdict;
    }

    function say(text) {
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

    form.addEventListener("change", function () {
      verdictIndex = 0;
      render();
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
    });

    anotherBtn.addEventListener("click", function () {
      verdictIndex += 1;
      render();
    });

    copyBtn.addEventListener("click", function () {
      if (!current) render();
      var text = summary(current);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          say("Copied.");
        }, function () {
          say(fallbackCopy(text) ? "Copied." : "Couldn’t copy.");
        });
      } else {
        say(fallbackCopy(text) ? "Copied." : "Couldn’t copy.");
      }
    });

    render();
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", start);
    } else {
      start();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { score: score, assess: assess, summary: summary, band: band, verdicts: VERDICTS };
  }
})();
