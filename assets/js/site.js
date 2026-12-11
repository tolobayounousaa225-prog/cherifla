(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Menu mobile ---------- */
  var nav = document.querySelector(".nav");
  var navToggle = document.querySelector(".nav-toggle");
  if (nav && navToggle) {
    navToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll(".nav-list a").forEach(function (a) {
      a.addEventListener("click", function () { nav.classList.remove("open"); });
    });
  }

  /* ---------- Barre de progression de lecture ---------- */
  var progressBar = document.querySelector(".reading-progress-bar");
  if (progressBar) {
    var updateProgress = function () {
      var scrollTop = window.scrollY;
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      progressBar.style.width = Math.min(Math.max(pct, 0), 100) + "%";
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
  }

  /* ---------- Ombre de l'en-tête au scroll ---------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var heroFull = document.querySelector(".hero-full");
    var threshold = heroFull ? Math.max(heroFull.offsetHeight - 140, 80) : 8;
    var onScroll = function () {
      header.classList.toggle("scrolled", window.scrollY > threshold);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Révélation au scroll ---------- */
  var revealSelectors = [
    ".struct-card", ".info-card", ".org-level", ".tl-item",
    ".doc-card", ".fund-chip", ".pillars li", ".stat", ".mission-visual.emblem-visual"
  ];
  var revealEls = document.querySelectorAll(revealSelectors.join(","));

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("js-reveal", "is-visible"); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("js-reveal"); });
    var parentIndex = new Map();
    revealEls.forEach(function (el) {
      var parent = el.parentElement;
      var i = parentIndex.get(parent) || 0;
      el.style.transitionDelay = Math.min(i * 70, 420) + "ms";
      parentIndex.set(parent, i + 1);
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Compteurs animés (fiche d'identité du héros) ---------- */
  var counters = document.querySelectorAll(".info-panel .row span:last-child");
  if (counters.length && !reduceMotion) {
    var animateCounter = function (el) {
      var raw = el.textContent.trim();
      var match = raw.match(/^(\d+)(.*)$/);
      if (!match) return;
      var target = parseInt(match[1], 10);
      var suffix = match[2] || "";
      var duration = 900;
      var start = null;
      var step = function (ts) {
        if (start === null) start = ts;
        var progress = Math.min((ts - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target) + suffix;
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = target + suffix;
      };
      requestAnimationFrame(step);
    };
    if ("IntersectionObserver" in window) {
      var statIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            statIo.unobserve(entry.target);
          }
        });
      }, { threshold: 0.4 });
      counters.forEach(function (c) { statIo.observe(c); });
    } else {
      counters.forEach(animateCounter);
    }
  }

  /* ---------- Compte à rebours (prochain Congrès, estimation) ---------- */
  var countdown = document.getElementById("congres-countdown");
  if (countdown && countdown.dataset.target) {
    var target = new Date(countdown.dataset.target).getTime();
    var nums = countdown.querySelectorAll(".cd-num");
    var tick = function () {
      var diff = target - Date.now();
      if (diff <= 0) {
        nums.forEach(function (n) { n.textContent = "00"; });
        return;
      }
      var pad = function (n) { return String(n).padStart(2, "0"); };
      var days = Math.floor(diff / 86400000);
      var hours = Math.floor((diff % 86400000) / 3600000);
      var mins = Math.floor((diff % 3600000) / 60000);
      var secs = Math.floor((diff % 60000) / 1000);
      nums[0].textContent = days;
      nums[1].textContent = pad(hours);
      nums[2].textContent = pad(mins);
      nums[3].textContent = pad(secs);
    };
    tick();
    setInterval(tick, 1000);
  }
})();
