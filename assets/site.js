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

  /* protected email: the address is never in the page source; it is assembled only when someone asks for it */
  var emailBox = $("#email-box");
  if (emailBox) {
    var parts = ["moc", "nettursaile", "saile"]; // reversed pieces
    var rev = function (s) { return s.split("").reverse().join(""); };
    var addr = function () { return rev(parts[2]) + String.fromCharCode(64) + rev(parts[1]) + "." + rev(parts[0]); };
    $("#email-show").addEventListener("click", function () {
      var a = addr();
      var link = document.createElement("a");
      link.className = "v"; link.href = "mailto:" + a; link.textContent = a;
      emailBox.innerHTML = ""; emailBox.appendChild(link);
      var acts = $("#email-acts");
      acts.innerHTML = "";
      var c = document.createElement("button"); c.type = "button"; c.className = "btn btn-ghost btn-sm"; c.textContent = "Copy";
      c.addEventListener("click", function () { copy(a, "Email address"); });
      var w = document.createElement("a"); w.className = "btn btn-primary btn-sm"; w.href = "mailto:" + a; w.textContent = "Write";
      acts.appendChild(c); acts.appendChild(w);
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

  /* tiles: soft light follows the cursor; hero globe leans a few pixels toward it */
  if (finePointer && !reduce) {
    $$(".tile").forEach(function (t) {
      t.addEventListener("pointermove", function (e) {
        var r = t.getBoundingClientRect();
        t.style.setProperty("--mx", (e.clientX - r.left) + "px");
        t.style.setProperty("--my", (e.clientY - r.top) + "px");
      });
    });
    var stack = $(".h-stack"), globe = $(".h-globe");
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

  /* More writing: filter by type, show eight at first */
  var list = $("#ix-list");
  if (list) {
    var rowsIx = $$("li", list), chips = $$(".ix-filters button"), more = $("#ix-more"), nEl = $("#ix-n");
    var LIMIT = 8, filter = "all", expanded = false;
    var render = function (animate) {
      var shown = 0, match = 0;
      rowsIx.forEach(function (li) {
        var ok = filter === "all" || li.getAttribute("data-type") === filter;
        if (ok) match++;
        var vis = ok && (expanded || shown < LIMIT);
        if (vis) shown++;
        var was = !li.hidden;
        li.hidden = !vis;
        li.classList.remove("ix-in");
        if (vis && animate && !reduce) { void li.offsetWidth; li.style.animationDelay = (was ? 0 : Math.min(shown, 10) * 25) + "ms"; li.classList.add("ix-in"); }
      });
      if (more) { more.hidden = expanded || match <= LIMIT; if (nEl) nEl.textContent = match; }
    };
    chips.forEach(function (b) {
      b.addEventListener("click", function () {
        filter = b.getAttribute("data-f");
        chips.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        render(true);
      });
    });
    if (more) more.addEventListener("click", function () { expanded = true; render(true); });
    render(false);
  }
})();
