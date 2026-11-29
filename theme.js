(function () {
  var root = document.documentElement;
  var key = "theme";
  var lightBar = "#F2F1EC";
  var darkBar = "#0B0B0B";

  function saved() {
    try {
      return sessionStorage.getItem(key);
    } catch (err) {
      return null;
    }
  }

  try {
    localStorage.removeItem(key);
  } catch (err) {}

  function darkNow() {
    return root.getAttribute("data-theme") === "dark";
  }

  function paint(dark) {
    if (dark) {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", dark ? darkBar : lightBar);
    }
  }

  function label(button) {
    if (!button) {
      return;
    }
    var name = darkNow() ? "Switch to light mode" : "Switch to dark mode";
    button.setAttribute("aria-label", name);
    button.setAttribute("title", name);
  }

  var media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  if (media) {
    var followSystem = function () {
      var choice = saved();
      if (choice === "light" || choice === "dark") {
        return;
      }
      paint(media.matches);
      label(document.getElementById("theme-toggle"));
    };
    if (media.addEventListener) {
      media.addEventListener("change", followSystem);
    } else if (media.addListener) {
      media.addListener(followSystem);
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    var button = document.getElementById("theme-toggle");
    if (!button) {
      return;
    }
    label(button);
    button.addEventListener("click", function () {
      var nextDark = !darkNow();
      paint(nextDark);
      try {
        sessionStorage.setItem(key, nextDark ? "dark" : "light");
      } catch (err) {}
      label(button);
    });
  });
}());
