/* The page below the 3D section: reveals, hold to stop, the phone, the
   agents ticker, the record chain and the tabs. No dependencies. */
(function () {
  "use strict";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }

  // Kickstarter: one address for every button. Empty = scroll to the sign-up.
  var KICKSTARTER_URL = "";
  if (KICKSTARTER_URL) $$("[data-ks]").forEach(function (a) { a.href = KICKSTARTER_URL; a.target = "_blank"; a.rel = "noopener"; });

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.25 });
    $$(".content .rv, .chain li").forEach(function (el) { io.observe(el); });
  } else $$(".content .rv, .chain li").forEach(function (el) { el.classList.add("in"); });

  // hold to stop
  var hold = $("#hold"), hring = $("#hring"), hmsg = $("#holdmsg"), ags = $("#agents"), t0 = 0, raf = 0, done = false, HOLD = 2000;
  if (hold) {
    var tick = function () { var p = Math.min(1, (performance.now() - t0) / HOLD); hring.style.strokeDashoffset = 100 * (1 - p); if (p < 1) { raf = requestAnimationFrame(tick); return; } done = true; ags.classList.add("stopped"); $$("li span:last-child", ags).forEach(function (s) { s.textContent = "stopped"; }); hmsg.textContent = "Every agent stopped at its next step. Recorded."; };
    var down = function (e) { if (e) e.preventDefault(); if (hold.classList.contains("down")) return; hold.classList.add("down"); done = false; t0 = performance.now(); hmsg.textContent = "Keep holding…"; raf = requestAnimationFrame(tick); };
    var up = function () { if (!hold.classList.contains("down")) return; hold.classList.remove("down"); cancelAnimationFrame(raf); hring.style.strokeDashoffset = 100;
      if (done) setTimeout(function () { ags.classList.remove("stopped"); $$("li span:last-child", ags).forEach(function (s) { s.textContent = "running"; }); hmsg.textContent = "Started again with one message. Hold the button to stop them."; }, 1800);
      else hmsg.textContent = "Hold it for two full seconds."; };
    hold.addEventListener("pointerdown", down); hold.addEventListener("pointerup", up); hold.addEventListener("pointerleave", up); hold.addEventListener("pointercancel", up);
    hold.addEventListener("keydown", function (e) { if ((e.key === " " || e.key === "Enter") && !e.repeat) down(e); });
    hold.addEventListener("keyup", function (e) { if (e.key === " " || e.key === "Enter") up(); });
  }

  // tabs
  var tabs = $$(".tabs button");
  tabs.forEach(function (b, i) {
    b.addEventListener("click", function () { tabs.forEach(function (x) { var on = x === b; x.setAttribute("aria-selected", on); $("#" + x.getAttribute("aria-controls")).hidden = !on; }); });
    b.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { var n = tabs[(i + 1) % tabs.length]; n.focus(); n.click(); } });
  });

  // phone, ticker
  var ph = $("#ph"), line = $("#line1"), tk = $("#agentsx"), ticking = false;
  function frame() {
    ticking = false;
    if (ph) { var r = ph.getBoundingClientRect(), c = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; if (!reduce) ph.style.transform = "rotate(" + (c * -10).toFixed(2) + "deg) translateY(" + (c * 60).toFixed(1) + "px)"; ph.classList.toggle("in", r.top < innerHeight * 0.7); }
    if (line && tk) { var q = tk.getBoundingClientRect(), p = clamp((innerHeight - q.top) / (innerHeight + q.height)); if (!reduce) line.style.transform = "translateX(" + (-p * (line.scrollWidth - innerWidth * 0.6)).toFixed(1) + "px)"; }
  }
  addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  frame();
})();
