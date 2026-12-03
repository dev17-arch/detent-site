/* The page below the 3D section. No dependencies.
   - the console: scroll scrubs five steps of an afternoon of agents
   - hold to stop
   - the phone: turns to face you, then Face ID approves
   - the agents marquee
   - the record: a real SHA-256 chain you can try to tamper with
   - counters and the price ladder */
(function () {
  "use strict";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function smooth(a, b, t) { var x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); }
  function progress(el) { var r = el.getBoundingClientRect(); var span = r.height - innerHeight; return span > 0 ? clamp(-r.top / span) : clamp((innerHeight - r.top) / (innerHeight + r.height)); }

  // Kickstarter: one address for every button. Empty = scroll to the sign-up.
  var KICKSTARTER_URL = "";
  if (KICKSTARTER_URL) $$("[data-ks]").forEach(function (a) { a.href = KICKSTARTER_URL; a.target = "_blank"; a.rel = "noopener"; });

  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (!e.isIntersecting) return; e.target.classList.add("in"); io.unobserve(e.target); if (e.target.__onIn) e.target.__onIn(); });
  }, { threshold: 0.2 }) : null;
  function onIn(el, fn) { if (!el) return; el.__onIn = fn; if (io) io.observe(el); else { el.classList.add("in"); if (fn) fn(); } }
  $$(".content .rv").forEach(function (el) { onIn(el); });

  /* ------------------------------------------------------------ console */
  var con = $("#how"), screen = $("#console");
  var POOLS = [
    [["npm test", "low"], ["git status", "low"], ["cat src/refunds.ts", "low"], ["npm run lint", "low"], ["git diff --stat", "low"], ["git commit -m 'refund rounding'", "med"], ["node scripts/seed.js", "med"]],
    [["rg useSession src", "low"], ["npm run build", "low"], ["pnpm test routes", "low"], ["sed -n 1,80p app/page.tsx", "low"], ["git add -p", "low"], ["git commit -m 'fix nav'", "med"], ["npm install zod", "med"]],
    [["yarn ios", "low"], ["eslint src --fix", "low"], ["jest --watch=false", "low"], ["cat package.json", "low"], ["git checkout -b feat/push", "low"], ["pod install", "med"]],
    [["terraform plan", "low"], ["kubectl get pods", "low"], ["aws s3 ls", "low"], ["helm lint charts/api", "low"], ["docker build -t api .", "med"], ["kubectl logs api-7f9", "low"]]
  ];
  var lanes = $$(".lane", screen), count = 0, countEl = $("#conCount"), step = -1, held = false, approved = false;
  var gate = $("#gate"), dialFill = $("#dialFill"), dialTick = $("#dialTick"), gateDeg = $("#gateDeg"), gatePill = $("#gatePill"), gateWhy = $("#gateWhy");
  var steps = $$("#conSteps li"), ticks = $$(".con__ticks i"), mini = $("#minichain");
  function push(i, text, risk, cls) {
    var ul = $("ul", lanes[i]);
    var li = document.createElement("li");
    if (cls) li.className = cls;
    li.innerHTML = "<code></code><i class='risk " + risk + "'>" + risk + "</i>";
    li.firstChild.textContent = text;
    ul.appendChild(li);
    while (ul.children.length > 26) ul.removeChild(ul.firstChild);
    return li;
  }
  var hot = null;
  function stream() {
    if (!screen) return;
    var r = screen.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) {
      var i = Math.floor(Math.random() * 4);
      if (!(i === 0 && held && !approved)) {
        var pool = POOLS[i], c = pool[Math.floor(Math.random() * pool.length)];
        push(i, c[0], c[1]);
        count += 1 + Math.floor(Math.random() * 3);
        countEl.textContent = count.toLocaleString("en-US") + " commands today";
      }
    }
    setTimeout(stream, reduce ? 900 : 180 + Math.random() * 220);
  }
  // fill each lane so the screen never starts empty
  if (screen) { for (var k = 0; k < 104; k++) { var li = k % 4, c0 = POOLS[li][k % POOLS[li].length]; push(li, c0[0], c0[1]); } count = 1180; stream(); }
  var records = 4811;
  function addRecord() {
    var li = document.createElement("li");
    li.className = "new";
    records++;
    li.innerHTML = "<b>#" + records + " approved</b>git push --force<br>prev 51be…07aa<br>sig ed25519 ✓";
    $$("li", mini).forEach(function (x) { x.classList.remove("new"); });
    mini.appendChild(li);
    while (mini.children.length > 3) mini.removeChild(mini.firstChild);
  }
  if (mini) {
    ["<b>#4810 blocked</b>terraform destroy<br>prev e04c…9b13", "<b>#4811 let through</b>npm test<br>prev 9f3a…c21e"].forEach(function (h) { var li = document.createElement("li"); li.innerHTML = h; mini.appendChild(li); });
  }
  function consoleFrame() {
    if (!con || !screen) return;
    var p = progress(con), s = Math.min(4, Math.floor(p * 5)), sub = p * 5 - s;
    ticks.forEach(function (t, i) { t.style.setProperty("--f", i < s ? 1 : i === s ? clamp(sub) : 0); });
    if (s !== step) {
      steps.forEach(function (li, i) { li.classList.toggle("is-on", i === s); });
      screen.className = "con__screen" + (s >= 1 ? " s1" : "") + (s >= 2 && s <= 3 ? " s2" : "") + (s >= 4 ? " s4" : "");
      if (s >= 2 && !held) {
        held = true;
        hot = push(0, "git push --force origin main", "high", "hot");
        lanes[0].classList.add("is-held");
        $("header em", lanes[0]).textContent = "waiting for you";
      }
      if (s < 2 && held) {
        held = false; approved = false;
        if (hot && hot.parentNode) hot.parentNode.removeChild(hot);
        lanes[0].classList.remove("is-held", "is-ok");
        $("header em", lanes[0]).textContent = "running";
      }
      if (s >= 4 && step < 4) addRecord();
      step = s;
    }
    // step 4 (index 3): the knob winds a full turn with the scroll, then the press
    var turn = s < 3 ? 0 : s > 3 ? 1 : smooth(0.05, 0.7, sub);
    var deg = Math.round(360 * turn);
    var ok = s > 3 || (s === 3 && sub > 0.82);
    dialFill.style.strokeDashoffset = 360 - deg;
    dialTick.style.transform = "rotate(" + deg + "deg)";
    gateDeg.textContent = deg + "°";
    gate.classList.toggle("is-armed", deg >= 360 && !ok);
    gate.classList.toggle("is-ok", ok);
    gatePill.textContent = ok ? "Approved" : deg >= 360 ? "Armed, press" : "High risk";
    gateWhy.textContent = ok ? "Approved by a person with a full turn and a press. Codex carries on." : deg >= 360 ? "Armed. Press the button within five seconds." : "Rewrites shared history on main. Waiting for a person.";
    if (ok !== approved && held) {
      approved = ok;
      lanes[0].classList.toggle("is-held", !ok);
      lanes[0].classList.toggle("is-ok", ok);
      $("header em", lanes[0]).textContent = ok ? "running" : "waiting for you";
      if (hot) { hot.classList.toggle("ok", ok); $(".risk", hot).textContent = ok ? "approved" : "high"; $(".risk", hot).className = "risk " + (ok ? "low" : "high"); }
    }
  }

  /* -------------------------------------------------------- hold to stop */
  var hold = $("#hold"), hring = $("#hring"), hmsg = $("#holdmsg"), ags = $("#agents"), halt = $("#stop"), t0 = 0, raf = 0, done = false, HOLD = 2000;
  if (hold) {
    var tick = function () {
      var p = Math.min(1, (performance.now() - t0) / HOLD);
      hring.style.strokeDashoffset = 100 * (1 - p);
      if (p < 1) { raf = requestAnimationFrame(tick); return; }
      done = true; ags.classList.add("stopped"); halt.classList.add("is-stopped");
      $$("li span:last-child", ags).forEach(function (s) { s.textContent = "stopped"; });
      hmsg.textContent = "Every agent stopped at its next step. Recorded.";
      if (navigator.vibrate) navigator.vibrate(60);
    };
    var down = function (e) { if (e) e.preventDefault(); if (hold.classList.contains("down")) return; hold.classList.add("down"); done = false; t0 = performance.now(); hmsg.textContent = "Keep holding…"; raf = requestAnimationFrame(tick); };
    var up = function () {
      if (!hold.classList.contains("down")) return;
      hold.classList.remove("down"); cancelAnimationFrame(raf); hring.style.strokeDashoffset = 100;
      if (done) setTimeout(function () { ags.classList.remove("stopped"); halt.classList.remove("is-stopped"); $$("li span:last-child", ags).forEach(function (s) { s.textContent = "running"; }); hmsg.textContent = "Started again with one message. Hold it again any time."; }, 2200);
      else hmsg.textContent = "Hold it for two full seconds.";
    };
    hold.addEventListener("pointerdown", down); hold.addEventListener("pointerup", up); hold.addEventListener("pointerleave", up); hold.addEventListener("pointercancel", up);
    hold.addEventListener("keydown", function (e) { if ((e.key === " " || e.key === "Enter") && !e.repeat) down(e); });
    hold.addEventListener("keyup", function (e) { if (e.key === " " || e.key === "Enter") up(); });
  }

  /* -------------------------------------------------------------- phone */
  var phoneSec = $("#phone"), ph = $("#ph"), fidText = $("#fidText");
  function phoneFrame() {
    if (!phoneSec || !ph) return;
    var p = progress(phoneSec);
    var turn = smooth(0, 0.45, p);
    if (!reduce) ph.style.transform = "rotateY(" + (-38 * (1 - turn)).toFixed(2) + "deg) rotateX(" + (14 * (1 - turn)).toFixed(2) + "deg) rotateZ(" + (-6 * (1 - turn)).toFixed(2) + "deg) translateY(" + (60 * (1 - turn)).toFixed(1) + "px)";
    ph.style.setProperty("--sheet", (110 * (1 - smooth(0.3, 0.55, p))).toFixed(1) + "%");
    var ring = smooth(0.55, 0.75, p), tk = smooth(0.75, 0.88, p);
    ph.style.setProperty("--ring", (100 - ring * 100).toFixed(1));
    ph.style.setProperty("--tick", (100 - tk * 100).toFixed(1));
    ph.style.setProperty("--glow", (tk * 0.5).toFixed(2));
    fidText.textContent = tk > 0.5 ? "Approved. Signed with your passkey." : ring > 0.05 ? "Checking your face…" : "Approve with Face ID";
  }

  /* ------------------------------------------------------------ marquee */
  // each row drifts on its own (row one left, row two right) and scrolling pushes it
  // further; the names are written twice, so the loop wraps at half the row's width
  var marq = $("#agentsx"), row1 = $("#row1"), row2 = $("#row2"), drift = 0, mOn = false, mLast = 0, mRaf = 0;
  function wrap(x, w) { return w > 0 ? ((x % w) + w) % w : 0; }
  function marqFrame() {
    if (!marq || !row1 || !row2 || reduce) return;
    var p = progress(marq), push = p * innerWidth * 0.9;
    row1.style.transform = "translateX(" + (-wrap(drift + push, row1.scrollWidth / 2)).toFixed(1) + "px)";
    row2.style.transform = "translateX(" + (wrap(drift + push, row2.scrollWidth / 2) - row2.scrollWidth / 2).toFixed(1) + "px)";
  }
  function marqTick(now) {
    drift += Math.min(64, now - (mLast || now)) * 0.08; mLast = now;
    marqFrame();
    mRaf = mOn ? requestAnimationFrame(marqTick) : 0;
  }
  if (marq && row1 && row2 && !reduce && "IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      mOn = es[0].isIntersecting;
      if (mOn && !mRaf) { mLast = 0; mRaf = requestAnimationFrame(marqTick); }
    }).observe(marq);
  }

  /* ------------------------------------------------------------- ledger */
  var blocksEl = $("#blocks"), tamper = $("#tamper"), restore = $("#restore"), intact = $("#intact");
  var REC = [
    { n: 4808, cmd: "npm test", who: "Let through by rules", t: "13:58:40" },
    { n: 4809, cmd: "kubectl rollout restart api", who: "Approved by a person, Aisha Khan, with a turn and a press", t: "14:00:02" },
    { n: 4810, cmd: "terraform destroy", who: "Blocked by a team rule", t: "14:01:17" },
    { n: 4811, cmd: "stripe refunds create --amount 4200", who: "Approved on a phone with Face ID", t: "14:01:55" },
    { n: 4812, cmd: "git push --force origin main", who: "Approved by a person, Aisha Khan, with a turn and a press", t: "14:02:11" }
  ];
  var stored = [];
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""); }
  function sha(s) {
    if (window.crypto && crypto.subtle) return crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)).then(hex);
    var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return Promise.resolve(("00000000" + (h >>> 0).toString(16)).slice(-8).repeat(8));
  }
  function short(h) { return h.slice(0, 4) + "…" + h.slice(-4); }
  function body(r, prev) { return [r.n, r.cmd, r.who, r.t, prev].join("|"); }
  // the hashes as they were written; then the page recomputes them from what each block says now
  function chain(recs) {
    var out = [], prev = "9f3ac21e00000000000000000000000000000000000000000000000000000000";
    return recs.reduce(function (pr, r) { return pr.then(function () { return sha(body(r, prev)).then(function (h) { out.push({ prev: prev, h: h }); prev = h; }); }); }, Promise.resolve()).then(function () { return out; });
  }
  function render(recs, edited) {
    return chain(recs).then(function (now) {
      blocksEl.innerHTML = "";
      var broken = -1;
      recs.forEach(function (r, i) {
        var li = document.createElement("li");
        // a block is bad if what it says no longer hashes to what was written, or its link points at a hash that no longer exists
        var bad = now[i].h !== stored[i].h;
        if (bad && broken < 0) broken = i;
        if (i === edited) li.classList.add("edited");
        else if (bad) li.classList.add("bad");
        li.innerHTML = "<div class='b1'><span>#" + r.n + "</span><span>" + r.t + "</span></div><code></code><div class='who'></div><div class='hash'><span>prev <b class='prev'></b></span><span>this <b></b></span></div>";
        $("code", li).textContent = r.cmd;
        $(".who", li).textContent = r.who;
        var bs = $$(".hash b", li);
        bs[0].textContent = short(stored[i].prev) + (i > 0 && bad && i !== edited ? " ≠ " + short(now[i - 1].h) : "");
        bs[1].textContent = short(i === edited ? now[i].h : stored[i].h);
        blocksEl.appendChild(li);
      });
      var span = $("span", intact);
      if (broken >= 0) { intact.classList.add("is-broken"); span.textContent = "Chain broken at #" + recs[broken].n + ". Every record after it fails to match."; }
      else { intact.classList.remove("is-broken"); span.textContent = "4,812 records intact"; }
    });
  }
  if (blocksEl) {
    chain(REC).then(function (h) { stored = h; return render(REC, -1); }).then(function () { onIn(blocksEl); });
    tamper.addEventListener("click", function () {
      var recs = REC.map(function (r) { return Object.assign({}, r); });
      recs[2].who = "Approved by a person";
      render(recs, 2).then(function () { tamper.hidden = true; restore.hidden = false; restore.focus(); });
    });
    restore.addEventListener("click", function () { render(REC, -1).then(function () { restore.hidden = true; tamper.hidden = false; tamper.focus(); }); });
  }

  /* --------------------------------------------------- counters, ladder */
  $$("[data-count]").forEach(function (b) {
    var to = Number(b.getAttribute("data-count"));
    onIn(b, function () {
      if (reduce) return;
      var t0 = performance.now();
      (function step(now) { var p = clamp((now - t0) / 1600), e = 1 - Math.pow(1 - p, 3); b.textContent = Math.round(to * e).toLocaleString("en-US"); if (p < 1) requestAnimationFrame(step); })(t0);
    });
  });

  /* ---------------------------------------- teams: rows unfold, hover image */
  var rows = $$(".unfold .u"), rowIn = rows.map(function (r) { return $(".u__in", r); });
  function unfoldFrame() {
    if (reduce || !rows.length) return;
    // read every position first, then write, so the browser lays out the page once
    var tops = rows.map(function (r) { return r.getBoundingClientRect().top; });
    tops.forEach(function (t, i) { rowIn[i].style.setProperty("--u", smooth(innerHeight * 0.98, innerHeight * 0.62, t).toFixed(3)); });
  }
  var cur = $("#uCursor"), curImg = cur && $("img", cur), fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (cur && fine && !reduce) {
    var mx = 0, my = 0, cx = 0, cy = 0, live = false, raf2 = 0;
    var follow = function () {
      cx += (mx - cx) * 0.16; cy += (my - cy) * 0.16;
      cur.style.left = cx.toFixed(1) + "px"; cur.style.top = cy.toFixed(1) + "px";
      cur.style.setProperty("--rot", ((mx - cx) * 0.04).toFixed(2) + "deg");
      if (live || Math.abs(mx - cx) > 0.5 || Math.abs(my - cy) > 0.5) raf2 = requestAnimationFrame(follow); else raf2 = 0;
    };
    rows.forEach(function (r) {
      r.addEventListener("pointerenter", function (e) {
        var src = r.getAttribute("data-img");
        if (curImg.getAttribute("src") !== src) curImg.setAttribute("src", src);
        if (!live) { cx = mx = e.clientX; cy = my = e.clientY; }
        live = true; cur.classList.add("is-on");
        if (!raf2) raf2 = requestAnimationFrame(follow);
      });
      r.addEventListener("pointermove", function (e) { mx = e.clientX; my = e.clientY; });
    });
    $$(".unfold").forEach(function (u) { u.addEventListener("pointerleave", function () { live = false; cur.classList.remove("is-on"); }); });
    // fetch the photos once the section is near, so the first hover is instant
    onIn($(".unfold"), function () { ["graphite", "silver", "top", "desk"].forEach(function (n) { new Image().src = "img/rows/" + n + ".webp"; }); });
  }

  /* ------------------------------------------ pricing: cards stack up */
  var cards = $$("#stack .card");
  function stackFrame() {
    if (reduce || !cards.length) return;
    var tops = cards.map(function (c) { return c.getBoundingClientRect().top; });
    cards.forEach(function (c, i) {
      // once the next card starts sliding over this one, this one shrinks back and dims a little
      var next = tops[i + 1];
      var cover = next === undefined ? 0 : smooth(innerHeight, tops[i] + 60, next);
      c.style.setProperty("--s", (1 - cover * 0.05 * (cards.length - i - 1)).toFixed(4));
      c.style.setProperty("--b", (1 - cover * 0.35).toFixed(3));
    });
  }

  /* --------------------------------------- faq: open on hover or tap */
  $$(".qa").forEach(function (qa) {
    var btn = $(".qa__q", qa), pinned = false;
    var set = function (open) { qa.classList.toggle("is-open", open); btn.setAttribute("aria-expanded", open ? "true" : "false"); };
    btn.addEventListener("click", function () { pinned = !qa.classList.contains("is-open") || !pinned; set(pinned); });
    if (fine) {
      qa.addEventListener("pointerenter", function () { set(true); });
      qa.addEventListener("pointerleave", function () { if (!pinned) set(false); });
    }
  });

  var ticking = false;
  // each piece runs on its own, so a problem in one never freezes the others
  var parts = [consoleFrame, phoneFrame, marqFrame, unfoldFrame, stackFrame];
  function frame() { ticking = false; parts.forEach(function (f) { try { f(); } catch (e) { if (window.console) console.error(e); } }); }
  addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener("resize", frame);
  frame();
})();
