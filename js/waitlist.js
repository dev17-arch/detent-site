/* Waitlist. Entries go straight to the Detent Google Form in the background, so joining
   is one step and the visitor never leaves the page. If that request fails, the old
   route opens the form in a new tab with every answer filled in. */
(function () {
  "use strict";

  var FORM = "https://docs.google.com/forms/d/e/1FAIpQLSfOgdW-DH60N5YJgamcOcKZ4h52SqnOv2nl8qDsDvSRBkydCw/";
  var F_EMAIL = "entry.1959141737";
  var F_AGENTS = "entry.361403345";
  var F_RUNS = "entry.1222738898";
  var RUNS = { "1": "1", "2-3": "2 to 3", "4+": "4 or more" };

  var form = document.getElementById("wl-form");
  if (!form) return;
  var email = document.getElementById("wl-email");
  var emailMsg = document.getElementById("wl-email-msg");
  var submit = document.getElementById("wl-submit");
  var status = document.getElementById("wl-status");
  var done = document.getElementById("wl-done");
  var doneEmail = document.getElementById("wl-done-email");
  var again = document.getElementById("wl-again");

  var EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
  var busy = false;

  function say(el, text, isError) {
    el.textContent = text;
    el.classList.toggle("is-error", !!isError);
  }

  function validEmail() {
    var v = email.value.trim();
    var problem = "";
    if (!v) problem = "Enter your email address.";
    else if (v.length > 254) problem = "That address is too long.";
    else if (!EMAIL.test(v)) problem = "That doesn't look like an email address. Check for a missing @ or dot.";
    emailMsg.textContent = problem;
    email.setAttribute("aria-invalid", problem ? "true" : "false");
    return problem ? null : v;
  }

  email.addEventListener("blur", function () { if (email.value.trim()) validEmail(); });
  email.addEventListener("input", function () {
    if (email.getAttribute("aria-invalid") === "true") validEmail();
  });

  function answers(address) {
    var p = new URLSearchParams();
    p.append(F_EMAIL, address);
    Array.prototype.forEach.call(form.querySelectorAll('input[name="agents"]:checked'), function (c) {
      if (c.value === "Other") {
        p.append(F_AGENTS, "__other_option__");
        p.append(F_AGENTS + ".other_option_response", "Something else");
      } else {
        p.append(F_AGENTS, c.value);
      }
    });
    var runs = RUNS[document.getElementById("wl-runs").value];
    if (runs) p.append(F_RUNS, runs);
    return p;
  }

  var SHARE_URL = "https://detentdesk.com/";
  var SHARE_TEXT = "Found a control panel for AI coding agents. Only the risky steps ask.";

  function showDone(address, oneStep) {
    doneEmail.textContent = address;
    if (oneStep) {
      var h = done.querySelector("h3");
      var p = done.querySelector("p");
      if (h) h.textContent = "You're on the list.";
      if (p) {
        p.textContent = "";
        p.appendChild(document.createTextNode("We'll write to "));
        var b = document.createElement("b");
        b.textContent = address;
        p.appendChild(b);
        p.appendChild(document.createTextNode(" the moment the campaign opens. Know a developer who runs agents? Send them Detent."));
      }
      if (!done.querySelector(".wl__share")) {
        var row = document.createElement("p");
        row.className = "wl__share";
        var x = document.createElement("a");
        x.href = "https://x.com/intent/post?text=" + encodeURIComponent(SHARE_TEXT) + "&url=" + encodeURIComponent(SHARE_URL);
        x.target = "_blank";
        x.rel = "noopener";
        x.textContent = "Share on X";
        var copy = document.createElement("button");
        copy.type = "button";
        copy.className = "link";
        copy.textContent = "Copy link";
        copy.addEventListener("click", function () {
          var ok = function () { copy.textContent = "Link copied"; };
          try { navigator.clipboard.writeText(SHARE_URL).then(ok, function () {}); } catch (err) { /* no clipboard */ }
        });
        row.appendChild(x);
        row.appendChild(document.createTextNode(" \u00b7 "));
        row.appendChild(copy);
        done.insertBefore(row, again || null);
      }
    }
    form.hidden = true;
    form.style.display = "none"; // the form's CSS display overrides [hidden]
    done.hidden = false;
  }

  function fallback(params) {
    params.append("usp", "pp_url");
    status.textContent = "";
    status.classList.add("is-error");
    status.appendChild(document.createTextNode("Your browser blocked the new tab. "));
    var a = document.createElement("a");
    a.href = FORM + "viewform?" + params.toString();
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = "Finish joining on Google Forms";
    status.appendChild(a);
    status.appendChild(document.createTextNode(", your answers are already filled in."));
  }

  function openForm(address) {
    // Old route: open the Google Form with the answers filled in (visitor presses Submit there).
    var params = answers(address);
    params.append("usp", "pp_url");
    var win = null;
    try { win = window.open(FORM + "viewform?" + params.toString(), "_blank"); } catch (err) { win = null; }
    if (!win) { fallback(answers(address)); return; }
    try { win.opener = null; } catch (err) { /* cross-origin already */ }
    say(status, "");
    showDone(address, false);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (busy) return;
    var address = validEmail();
    if (!address) { email.focus(); return; }
    address = address.toLowerCase();
    if (!window.fetch) { openForm(address); return; }
    busy = true;
    submit.disabled = true;
    say(status, "Adding you...");
    fetch(FORM + "formResponse", { method: "POST", mode: "no-cors", body: answers(address) })
      .then(function () {
        say(status, "");
        showDone(address, true);
        try { if (window.fbq) window.fbq("track", "Lead"); } catch (err) { /* no ad tag */ }
      }, function () {
        say(status, "");
        openForm(address);
      })
      .then(function () { busy = false; submit.disabled = false; });
  });

  if (again) again.addEventListener("click", function () {
    form.reset();
    done.hidden = true;
    form.hidden = false;
    form.style.display = "";
    email.focus();
  });
})();
