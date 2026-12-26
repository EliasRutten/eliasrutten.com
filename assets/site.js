/* eliasrutten.com: small enhancements. All content is in the HTML; this file only adds behaviour. */
(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* toast */
  var toastEl = $("#toast"), toastT;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg; toastEl.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove("on"); }, 1900);
  }
  function copy(text, label) {
    var done = function () { toast(label + " copied"); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, function () { fallback(text); done(); });
    else { fallback(text); done(); }
  }
  function fallback(text) {
    var t = document.createElement("textarea"); t.value = text; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
    document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch (e) {} document.body.removeChild(t);
  }

  /* nav: shadow on scroll, mobile menu */
  var nav = $(".nav"), links = $("#links"), menuBtn = $("#menu-btn");
  window.addEventListener("scroll", function () { if (nav) nav.classList.toggle("scrolled", window.scrollY > 8); }, { passive: true });
  if (menuBtn && links) {
    menuBtn.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.addEventListener("click", function (e) {
      if (e.target.closest("a")) { links.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { links.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); } });
  }

  /* reveal on scroll */
  var rv = $$("[data-reveal]");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: .08 });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add("in"); });

  /* active section in nav */
  var navLinks = $$("#links a[href^='#']");
  if ("IntersectionObserver" in window && navLinks.length) {
    var map = {};
    navLinks.forEach(function (a) { var t = $(a.getAttribute("href")); if (t) map[t.id] = a; });
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.target.classList.contains("hero")) { if (e.isIntersecting) navLinks.forEach(function (x) { x.removeAttribute("aria-current"); }); return; }
        var a = map[e.target.id]; if (!a) return;
        if (e.isIntersecting) { navLinks.forEach(function (x) { x.removeAttribute("aria-current"); }); a.setAttribute("aria-current", "true"); }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (id) { so.observe(document.getElementById(id)); });
    var hero = $(".hero"); if (hero) so.observe(hero);
  }

  /* protected email: the address is never in the page source; it is assembled only when someone asks for it.
     The subject pills beside it set the subject line of the message (a mailto: subject, nothing else). */
  var emailBox = $("#email-box");
  if (emailBox) {
    var parts = ["moc", "nettursaile", "saile"]; // reversed pieces
    var rev = function (s) { return s.split("").reverse().join(""); };
    var addr = function () { return rev(parts[2]) + String.fromCharCode(64) + rev(parts[1]) + "." + rev(parts[0]); };
    var subject = "", mailLinks = [];
    var mailHref = function () { return "mailto:" + addr() + (subject ? "?subject=" + encodeURIComponent(subject) : ""); };
    var intents = $$("#intents [data-subject]");
    intents.forEach(function (b) {
      b.addEventListener("click", function () {
        var on = b.getAttribute("aria-pressed") !== "true";
        intents.forEach(function (x) { x.setAttribute("aria-pressed", x === b && on ? "true" : "false"); });
        subject = on ? b.getAttribute("data-subject") : "";
        mailLinks.forEach(function (l) { l.href = mailHref(); });
      });
    });
    $("#email-show").addEventListener("click", function () {
      var a = addr();
      var link = document.createElement("a");
      link.className = "v"; link.href = mailHref(); link.textContent = a;
      emailBox.innerHTML = ""; emailBox.appendChild(link);
      var acts = $("#email-acts");
      acts.innerHTML = "";
      var c = document.createElement("button"); c.type = "button"; c.className = "btn btn-ghost btn-sm"; c.textContent = "Copy";
      c.addEventListener("click", function () { copy(a, "Email address"); });
      var w = document.createElement("a"); w.className = "btn btn-primary btn-sm"; w.href = mailHref(); w.textContent = "Write";
      acts.appendChild(c); acts.appendChild(w);
      mailLinks = [link, w];
      link.focus();
    });
  }
  $$("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () { copy(b.getAttribute("data-copy"), b.getAttribute("data-label") || "Text"); });
  });

  var yr = $("#year"); if (yr) yr.textContent = new Date().getFullYear();

  var finePointer = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* nav: thin reading-progress line */
  if (nav) {
    var raf = 0;
    var progress = function () {
      raf = 0;
      var max = doc.scrollHeight - window.innerHeight;
      nav.style.setProperty("--read", max > 0 ? Math.min(1, window.scrollY / max).toFixed(4) : 0);
    };
    window.addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(progress); }, { passive: true });
    progress();
  }

  /* tiles: soft light follows the cursor; the hero globe (still or live) leans a few pixels toward it */
  if (finePointer && !reduce) {
    $$(".tile").forEach(function (t) {
      t.addEventListener("pointermove", function (e) {
        var r = t.getBoundingClientRect();
        t.style.setProperty("--mx", (e.clientX - r.left) + "px");
        t.style.setProperty("--my", (e.clientY - r.top) + "px");
      });
    });
    var stack = $(".h-stack"), globe = $("#h-orbit");
    if (stack && globe) {
      stack.addEventListener("pointermove", function (e) {
        var r = stack.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        globe.style.setProperty("--gx", (x * 14).toFixed(1) + "px");
        globe.style.setProperty("--gy", (y * 10).toFixed(1) + "px");
      });
      stack.addEventListener("pointerleave", function () { globe.style.setProperty("--gx", "0px"); globe.style.setProperty("--gy", "0px"); });
    }
  }

  /* newsletter numbers count up once when they come into view */
  var stats = $$(".stats dd");
  if (stats.length && "IntersectionObserver" in window && !reduce) {
    var so2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        so2.unobserve(e.target);
        var el = e.target, txt = el.textContent, m = txt.match(/[\d,]+/);
        if (!m) return;
        var end = parseInt(m[0].replace(/,/g, ""), 10), t0 = null;
        var step = function (ts) {
          if (!t0) t0 = ts;
          var k = Math.min(1, (ts - t0) / 1100), v = Math.round(end * (1 - Math.pow(1 - k, 3)));
          el.textContent = txt.replace(m[0], v.toLocaleString("en-GB"));
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: .6 });
    stats.forEach(function (d) { so2.observe(d); });
  }

  /* More writing: filter by type, show eight at first. A topic tag in About narrows the same list to that topic. */
  var list = $("#ix-list");
  if (list) {
    var rowsIx = $$("li", list), chips = $$(".ix-filters button"), more = $("#ix-more"), nEl = $("#ix-n");
    var tags = $$(".topics [data-topic]"), topicBox = $("#ix-topic"), topicName = $("#ix-topic-name"), topicClear = $("#ix-topic-clear");
    var LIMIT = 8, filter = "all", expanded = false, topic = "";
    var hasTopic = function (li) { return (" " + (li.getAttribute("data-topics") || "") + " ").indexOf(" " + topic + " ") >= 0; };
    var render = function (animate) {
      var shown = 0, match = 0;
      rowsIx.forEach(function (li) {
        var ok = (filter === "all" || li.getAttribute("data-type") === filter) && (!topic || hasTopic(li));
        if (ok) match++;
        var vis = ok && (expanded || !!topic || shown < LIMIT);
        if (vis) shown++;
        var was = !li.hidden;
        li.hidden = !vis;
        li.classList.remove("ix-in", "ix-hit");
        if (vis && animate && !reduce) { void li.offsetWidth; li.style.animationDelay = (was ? 0 : Math.min(shown, 10) * 25) + "ms"; li.classList.add("ix-in"); }
        if (vis && topic && animate) li.classList.add("ix-hit");
      });
      if (more) { more.hidden = expanded || !!topic || match <= LIMIT; if (nEl) nEl.textContent = match; }
      return match;
    };
    var setChip = function (f) { filter = f; chips.forEach(function (x) { x.setAttribute("aria-pressed", x.getAttribute("data-f") === f ? "true" : "false"); }); };
    var setTopic = function (t, label) {
      topic = t || "";
      tags.forEach(function (x) { var on = !!topic && x.getAttribute("data-topic") === topic; x.classList.toggle("on", on); if (on) x.setAttribute("aria-current", "true"); else x.removeAttribute("aria-current"); });
      var n = render(true);
      if (topicBox) { topicBox.hidden = !topic; if (topic && topicName) topicName.textContent = label + " · " + n + (n === 1 ? " piece" : " pieces"); }
    };
    chips.forEach(function (b) {
      b.addEventListener("click", function () {
        setChip(b.getAttribute("data-f"));
        if (topic) setTopic(""); else render(true);
      });
    });
    tags.forEach(function (a) {
      a.addEventListener("click", function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        setChip("all");
        setTopic(a.getAttribute("data-topic"), a.textContent);
        var target = $("#writing");
        if (target) target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      });
    });
    if (topicClear) topicClear.addEventListener("click", function () { setTopic(""); });
    if (more) more.addEventListener("click", function () { expanded = true; render(true); });
    render(false);
    /* read.js adds the newest pieces from the shared list */
    document.addEventListener("rd:list", function () { rowsIx = $$("li", list); render(false); });
  }

  /* impact: the outcome nearest the middle of the screen lights up as you scroll */
  var stepsLi = $$(".steps li");
  if (stepsLi.length && "IntersectionObserver" in window) {
    var stepIo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        stepsLi.forEach(function (x) { x.classList.toggle("is-on", x === e.target); });
      });
    }, { rootMargin: "-42% 0px -42% 0px" });
    stepsLi.forEach(function (li) { stepIo.observe(li); });
  }

  /* hero: the live imperial stack behind the portrait.
     The still globe is the picture until the frame (/imperial-stack/?ambient=1, this site's own address) says it is ready; with reduced motion,
     data saving or no WebGL the still stays and the four pills are plain links into the interactive. Live, the pills switch the flow on the
     globe in place (postMessage; v2/cinema.js answers), "Pause globe" holds it, and it rests once the hero has been scrolled past. */
  var heroEl = $("#hero"), orbit = $("#h-orbit"), pills = $$("#st-pills .pill"), pauseBtn = $("#globe-pause");
  if (heroEl && orbit) {
    var frame = null, live = false, userPaused = false, away = false;
    var say = function (m) { if (!frame || !frame.contentWindow) return; m.isx = "ambient"; try { frame.contentWindow.postMessage(m, location.origin); } catch (e) { /* the still stays */ } };
    var syncPause = function () {
      heroEl.classList.toggle("is-away", away);
      if (pauseBtn) { pauseBtn.setAttribute("aria-pressed", userPaused ? "true" : "false"); pauseBtn.textContent = userPaused ? "Play globe" : "Pause globe"; }
      if (live) say({ paused: userPaused || away });
    };
    var press = function (p) { pills.forEach(function (x) { x.setAttribute("aria-pressed", x === p ? "true" : "false"); }); };
    var goLive = function () {
      if (live) return; live = true;
      heroEl.classList.add("is-live");
      pills.forEach(function (x) { x.setAttribute("role", "button"); });
      press(pills[0]);
      if (pauseBtn) pauseBtn.hidden = false;
      syncPause();
    };
    window.addEventListener("message", function (e) {
      if (e.origin !== location.origin || !frame || e.source !== frame.contentWindow) return;
      var d = e.data; if (!d || d.isx !== "ambient") return;
      if (d.state === "ready") goLive();
    });
    pills.forEach(function (p) {
      p.addEventListener("click", function (e) {
        if (!live || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;   /* not live: the link opens the interactive at that step */
        e.preventDefault();
        userPaused = false; press(p); syncPause();
        say({ hash: p.getAttribute("data-corridor") });
      });
      p.addEventListener("keydown", function (e) { if (live && (e.key === " " || e.key === "Spacebar")) { e.preventDefault(); p.click(); } });
    });
    if (pauseBtn) pauseBtn.addEventListener("click", function () { userPaused = !userPaused; syncPause(); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { away = !e.isIntersecting; }); syncPause(); }, { threshold: .04 }).observe(heroEl);
    }
    var canGl = function () { try { var c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))); } catch (e) { return false; } };
    var saveData = !!(navigator.connection && navigator.connection.saveData);
    var startLive = function () {
      if (frame || !canGl()) return;
      frame = document.createElement("iframe");
      frame.className = "h-live"; frame.title = "The imperial stack, live globe";
      frame.setAttribute("aria-hidden", "true"); frame.setAttribute("tabindex", "-1"); frame.setAttribute("scrolling", "no");
      frame.src = "/imperial-stack/?ambient=1&alt=2.3&lat=40&rate=1.2";
      orbit.appendChild(frame);
    };
    if (!reduce && !saveData) {
      var soon = function () { if ("requestIdleCallback" in window) requestIdleCallback(startLive, { timeout: 1500 }); else setTimeout(startLive, 300); };
      if (document.readyState === "complete") soon(); else window.addEventListener("load", soon);
    }
  }
})();
