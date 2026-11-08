/* ==========================================================================
   Sad Keenanda Adityo — portfolio interactions
   Vanilla JS, no dependencies. Everything degrades gracefully.
   ========================================================================== */
(function () {
  "use strict";

  var html = document.documentElement;
  var body = document.body;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var clamp = function (v, min, max) { return Math.min(max, Math.max(min, v)); };

  /* ---------------------------------------------------------------- Loader */
  var loader = $("#loader");
  var loaderBar = $("#loaderBar");
  var loaderPct = $("#loaderPct");

  function finishLoading() {
    html.classList.add("is-loaded");
    body.classList.remove("is-loading");
    if (loader) {
      loader.classList.add("is-done");
      window.setTimeout(function () {
        if (loader && loader.parentNode) loader.parentNode.removeChild(loader);
      }, 1300);
    }
    // Let observers measure after the curtain lifts
    window.setTimeout(function () { window.dispatchEvent(new Event("resize")); }, 350);
  }

  function runLoader() {
    if (!loader) { finishLoading(); return; }
    if (reduceMotion) {
      if (loader.parentNode) loader.parentNode.removeChild(loader);
      finishLoading();
      return;
    }

    var start = performance.now();
    var duration = 1050;
    var fontsDone = false;
    var finished = false;

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { fontsDone = true; });
    } else {
      fontsDone = true;
    }
    window.setTimeout(function () { fontsDone = true; }, 780);

    function frame(now) {
      var t = clamp((now - start) / duration, 0, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      // hold near the end until fonts are ready
      var progress = fontsDone ? eased : Math.min(eased * 0.94, 0.94);
      if (loaderBar) loaderBar.style.transform = "scaleX(" + progress + ")";
      if (loaderPct) loaderPct.textContent = String(Math.round(progress * 100)).padStart(2, "0");

      if (t >= 1 && fontsDone && !finished) {
        finished = true;
        finishLoading();
        return;
      }
      if (!finished) window.requestAnimationFrame(frame);
    }
    window.requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------ Word split */
  var statement = $("[data-reveal-words]");
  var statementWords = [];
  if (statement) {
    var walker = document.createTreeWalker(statement, NodeFilter.SHOW_TEXT, null);
    var textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);

    textNodes.forEach(function (node) {
      var parts = node.nodeValue.split(/(\s+)/);
      var frag = document.createDocumentFragment();
      parts.forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        var span = document.createElement("span");
        span.className = "word";
        span.textContent = part;
        span.style.opacity = "0.14";
        frag.appendChild(span);
        statementWords.push(span);
      });
      if (node.parentNode) node.parentNode.replaceChild(frag, node);
    });
  }

  function animateStatement() {
    statementWords.forEach(function (word, i) {
      window.setTimeout(function () {
        word.style.opacity = "1";
        word.style.transitionDelay = i * 6 + "ms";
      }, reduceMotion ? 0 : i * 26);
    });
  }

  /* --------------------------------------------------------- Reveal on view */
  var revealEls = $$("[data-reveal]");
  var wordsRevealed = false;

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
    if (statementWords.length) statementWords.forEach(function (w) { w.style.opacity = "1"; });
    wordsRevealed = true;
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        if (el.hasAttribute("data-delay")) {
          el.style.setProperty("--d", el.getAttribute("data-delay") + "ms");
        }
        el.classList.add("is-in");
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

    revealEls.forEach(function (el) { io.observe(el); });

    if (statement) {
      var ioWords = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !wordsRevealed) {
            wordsRevealed = true;
            animateStatement();
            ioWords.disconnect();
          }
        });
      }, { threshold: 0.2 });
      ioWords.observe(statement);
    }
  }

  /* ------------------------------------------------------------- Counters */
  var counters = $$("[data-count]");

  function animateCounter(el) {
    if (el.dataset.done) return;
    el.dataset.done = "1";
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    if (reduceMotion) {
      el.textContent = target.toFixed(decimals);
      return;
    }
    var start = performance.now();
    var duration = 1500;
    function frame(now) {
      var t = clamp((now - start) / duration, 0, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (t < 1) window.requestAnimationFrame(frame);
      else el.textContent = target.toFixed(decimals);
    }
    window.requestAnimationFrame(frame);
  }

  if ("IntersectionObserver" in window) {
    var ioCount = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target);
        ioCount.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { ioCount.observe(el); });
  } else {
    counters.forEach(animateCounter);
  }

  /* --------------------------------------------------- Scroll-driven chrome */
  var nav = $("#nav");
  var progressBar = $("#progressBar");
  var timeline = $("#timeline");
  var timelineFill = $("#timelineFill");
  var ticking = false;

  function onScrollFrame() {
    var y = window.scrollY || window.pageYOffset;
    var max = document.documentElement.scrollHeight - window.innerHeight;

    if (progressBar) {
      progressBar.style.transform = "scaleX(" + (max > 0 ? clamp(y / max, 0, 1) : 0) + ")";
    }
    if (nav) {
      if (y > 24) nav.classList.add("is-stuck");
      else nav.classList.remove("is-stuck");
    }
    if (timeline && timelineFill) {
      var rect = timeline.getBoundingClientRect();
      var anchor = window.innerHeight * 0.62;
      var progress = clamp((anchor - rect.top) / rect.height, 0, 1);
      timelineFill.style.transform = "scaleY(" + progress + ")";
    }
    ticking = false;
  }

  function requestScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(onScrollFrame);
  }

  window.addEventListener("scroll", requestScroll, { passive: true });
  window.addEventListener("resize", requestScroll);
  onScrollFrame();

  /* --------------------------------------------------------- Active section */
  var navLinks = $$("[data-nav]");
  if (navLinks.length && "IntersectionObserver" in window) {
    var sections = navLinks.map(function (link) {
      return document.getElementById(link.getAttribute("data-nav"));
    }).filter(Boolean);

    var ioNav = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          var active = link.getAttribute("data-nav") === entry.target.id;
          link.classList.toggle("is-active", active);
          if (active) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-42% 0px -52% 0px", threshold: 0 });

    sections.forEach(function (section) { ioNav.observe(section); });
  }

  /* -------------------------------------------------------------- Nav menu */
  var burger = $("#burger");
  var menu = $("#menu");
  var menuOpen = false;

  var menuReturnFocus = null;

  function setMenu(open) {
    if (open === menuOpen) return;
    menuOpen = open;

    if (menu) {
      menu.classList.toggle("is-open", open);
      menu.setAttribute("aria-hidden", open ? "false" : "true");
      if ("inert" in menu) menu.inert = !open;
    }
    if (burger) {
      burger.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }
    body.style.overflow = open ? "hidden" : "";
    if (nav) nav.classList.toggle("is-stuck", open || window.scrollY > 24);

    if (open) {
      menuReturnFocus = document.activeElement;
      window.setTimeout(function () {
        if (menuOpen && menu) menu.focus({ preventScroll: true });
      }, 80);
    } else if (menuReturnFocus && typeof menuReturnFocus.focus === "function") {
      menuReturnFocus.focus({ preventScroll: true });
      menuReturnFocus = null;
    }
  }

  if (burger) {
    burger.addEventListener("click", function () { setMenu(!menuOpen); });
  }
  if (menu) {
    $$("a", menu).forEach(function (link) {
      link.addEventListener("click", function () { setMenu(false); });
    });
    menu.setAttribute("tabindex", "-1");
    if ("inert" in menu) menu.inert = true;
  }

  document.addEventListener("keydown", function (e) {
    if (!menuOpen) return;

    if (e.key === "Escape") {
      setMenu(false);
      return;
    }
    if (e.key !== "Tab" || !menu) return;

    var items = $$('a[href], button', menu).filter(function (el) {
      return el.offsetWidth > 0 || el.offsetHeight > 0;
    });
    if (!items.length) return;
    var first = items[0];
    var last = items[items.length - 1];
    var active = document.activeElement;

    if (!menu.contains(active)) {
      e.preventDefault();
      first.focus();
    } else if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  });

  // Any same-page link (nav CTA, brand, footer) should close the overlay first.
  document.addEventListener("click", function (e) {
    if (!menuOpen) return;
    var link = e.target.closest && e.target.closest('a[href^="#"]');
    if (link) setMenu(false);
  });

  window.addEventListener("resize", function () {
    if (menuOpen && window.innerWidth > 960) setMenu(false);
  });

  /* ------------------------------------------------------------------ Tilt */
  if (finePointer && !reduceMotion) {
    $$("[data-tilt]").forEach(function (el) {
      var strength = parseFloat(el.getAttribute("data-tilt-strength") || "6");
      var raf = null;
      var currentX = 0, currentY = 0, targetX = 0, targetY = 0;

      function loop() {
        currentX += (targetX - currentX) * 0.12;
        currentY += (targetY - currentY) * 0.12;
        el.style.transform = "perspective(1100px) rotateX(" + currentY.toFixed(2) + "deg) rotateY(" + currentX.toFixed(2) + "deg)";
        if (Math.abs(targetX - currentX) > 0.01 || Math.abs(targetY - currentY) > 0.01) {
          raf = window.requestAnimationFrame(loop);
        } else {
          raf = null;
        }
      }

      el.addEventListener("pointermove", function (e) {
        var rect = el.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width - 0.5;
        var py = (e.clientY - rect.top) / rect.height - 0.5;
        targetX = px * strength;
        targetY = -py * strength;
        if (!raf) raf = window.requestAnimationFrame(loop);
      });

      el.addEventListener("pointerleave", function () {
        targetX = 0; targetY = 0;
        if (!raf) raf = window.requestAnimationFrame(loop);
        window.setTimeout(function () {
          if (!raf) el.style.transform = "";
        }, 700);
      });
    });
  }

  /* -------------------------------------------------- Hero pointer parallax */
  var heroVisual = $("#heroVisual");
  var heroSpot = $("#heroSpot");
  if (heroVisual && finePointer && !reduceMotion) {
    var phone = $(".phone", heroVisual);
    heroVisual.addEventListener("pointermove", function (e) {
      var rect = heroVisual.getBoundingClientRect();
      var nx = (e.clientX - rect.left) / rect.width - 0.5;
      var ny = (e.clientY - rect.top) / rect.height - 0.5;
      if (phone) {
        phone.style.transform = "translate(-50%, -50%) translate3d(" + (nx * -16).toFixed(1) + "px," + (ny * -14).toFixed(1) + "px, 0)";
      }
    });
    heroVisual.addEventListener("pointerleave", function () {
      if (phone) phone.style.transform = "";
    });
  }

  var hero = $("#top");
  if (hero && heroSpot && finePointer && !reduceMotion) {
    hero.addEventListener("pointermove", function (e) {
      var rect = hero.getBoundingClientRect();
      heroSpot.style.left = e.clientX - rect.left + "px";
      heroSpot.style.top = e.clientY - rect.top + "px";
      heroSpot.style.opacity = "1";
    });
    hero.addEventListener("pointerleave", function () { heroSpot.style.opacity = "0"; });
  }

  /* --------------------------------------------------------------- Magnetic */
  if (finePointer && !reduceMotion) {
    $$(".btn, .icon-btn, .mail-link, .to-top").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var rect = el.getBoundingClientRect();
        var x = (e.clientX - rect.left - rect.width / 2) * 0.18;
        var y = (e.clientY - rect.top - rect.height / 2) * 0.28;
        el.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
  }

  /* ----------------------------------------------------------- Custom cursor */
  if (finePointer && !reduceMotion) {
    body.classList.add("has-cursor");
    var dot = $(".cursor__dot");
    var ring = $(".cursor__ring");
    var mx = window.innerWidth / 2, my = window.innerHeight / 2;
    var rx = mx, ry = my;

    window.addEventListener("pointermove", function (e) {
      mx = e.clientX; my = e.clientY;
      body.classList.add("cursor-active");
      if (dot) dot.style.transform = "translate3d(" + mx + "px," + my + "px,0)";
    }, { passive: true });

    (function cursorLoop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      if (ring) ring.style.transform = "translate3d(" + rx.toFixed(2) + "px," + ry.toFixed(2) + "px,0)";
      window.requestAnimationFrame(cursorLoop);
    })();

    var hoverSelector = "a, button, [data-tilt], .chips li, .skill-list li, .socials a, .award";
    document.addEventListener("pointerover", function (e) {
      if (e.target.closest(hoverSelector)) body.classList.add("cursor-hover");
    });
    document.addEventListener("pointerout", function (e) {
      if (e.target.closest(hoverSelector)) body.classList.remove("cursor-hover");
    });
    document.addEventListener("mouseleave", function () {
      if (dot) dot.style.opacity = "0";
      if (ring) ring.style.opacity = "0";
    });
    document.addEventListener("mouseenter", function () {
      if (dot) dot.style.opacity = "1";
      if (ring) ring.style.opacity = "1";
    });
  }

  /* ---------------------------------------------------------------- Marquees */
  $$("[data-marquee]").forEach(function (track) {
    track.innerHTML = track.innerHTML + track.innerHTML;
  });

  /* ------------------------------------------------------------------ Copy */
  var toast = $("#toast");
  var toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove("is-visible"); }, 2600);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
        resolve();
      } catch (err) {
        reject(err);
      }
      document.body.removeChild(area);
    });
  }

  $$("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var value = btn.getAttribute("data-copy");
      copyText(value).then(function () {
        showToast("Email copied — " + value);
      }).catch(function () {
        showToast("Couldn't copy. Email is " + value);
      });
    });
  });

  /* -------------------------------------------------------------- Local time */
  var localTimeEls = [$("#localTime"), $("#footTime")];
  function updateTime() {
    var now = new Date();
    var time = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Jakarta"
    }).format(now);
    if ($("#localTime")) $("#localTime").textContent = time + " WIB";
    if ($("#footTime")) $("#footTime").textContent = "Purwokerto · " + time + " WIB";
  }
  updateTime();
  window.setInterval(updateTime, 30000);

  /* ------------------------------------------------------------------- Year */
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ------------------------------------------------------------- Start up */
  window.addEventListener("load", function () {
    if (!reduceMotion) {
      document.querySelectorAll(".hero__title .line__i").forEach(function (el) {
        el.style.willChange = "transform";
      });
    }
  });

  var introSeen = false;
  try { introSeen = window.sessionStorage.getItem("ka-intro") === "1"; } catch (err) { introSeen = false; }

  if (!introSeen && loader) {
    try { window.sessionStorage.setItem("ka-intro", "1"); } catch (err) { /* private mode */ }
    runLoader();
  } else {
    if (loader && loader.parentNode) loader.parentNode.removeChild(loader);
    finishLoading();
  }
})();
