/* Quickies: copy buttons for the shortcut replies. */
(function () {
  var rows = document.querySelectorAll(".quickie");
  var status = document.getElementById("quickie-status");
  var timers = new WeakMap();

  function legacyCopy(text) {
    var field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.top = "0";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    var done = false;
    try {
      done = document.execCommand("copy");
    } catch (err) {}
    document.body.removeChild(field);
    return done;
  }

  function flash(button, label) {
    button.textContent = label;
    clearTimeout(timers.get(button));
    timers.set(button, setTimeout(function () {
      button.textContent = "copy";
    }, 1600));
  }

  function tell(message) {
    if (status) status.textContent = message;
  }

  Array.prototype.forEach.call(rows, function (row) {
    var button = row.querySelector(".quickie-copy");
    var phrase = row.querySelector(".quickie-phrase");
    if (!button || !phrase) return;

    button.addEventListener("click", function () {
      var text = phrase.textContent.trim();
      var ok = function () {
        flash(button, "copied");
        tell("Reply copied.");
      };
      var fail = function () {
        flash(button, "select it");
        tell("Copy failed. Select the reply and copy it yourself.");
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(ok, function () {
          if (legacyCopy(text)) ok(); else fail();
        });
      } else if (legacyCopy(text)) {
        ok();
      } else {
        fail();
      }
    });
  });
})();
