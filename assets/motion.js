/* Motion layer. Aktif hanya bila html.mo (diset di <head>, tidak aktif
   untuk prefers-reduced-motion). Semua efek bersifat tambahan: jika file
   ini gagal, halaman tetap utuh. */
(function () {
  "use strict";
  var root = document.documentElement;
  if (!root.classList.contains("mo")) return;

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var canHover = matchMedia("(hover: hover) and (pointer: fine)").matches;
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- pemecah teks ---------- */
  function charsInto(parent, text, cls, counter) {
    text.split(/(\s+)/).forEach(function (part) {
      if (!part) return;
      if (/^\s+$/.test(part)) { parent.appendChild(document.createTextNode(" ")); return; }
      var wd = el("span", "wd");
      wd.style.cssText = "display:inline-block;white-space:nowrap";
      part.split("").forEach(function (ch) {
        var c = el("span", cls, ch);
        if (/[.,?!:;]/.test(ch)) c.classList.add("pn");
        c.style.setProperty("--i", counter.n++);
        wd.appendChild(c);
      });
      parent.appendChild(wd);
    });
  }
  function splitWords(node, counter) {
    Array.prototype.slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (p) {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(" ")); return; }
          var w = el("span", "w", p);
          w.style.setProperty("--i", counter.n++);
          frag.appendChild(w);
        });
        n.parentNode.replaceChild(frag, n);
      } else if (n.nodeType === 1 && n.nodeName !== "BR") {
        splitWords(n, counter);
      }
    });
  }

  /* ---------- intro: hitung mundur ---------- */
  function ready() { root.classList.add("ready"); }
  function runIntro(done) {
    var box = $("body > .intro");
    if (!box || !root.classList.contains("has-intro")) { if (box && box.parentNode) box.parentNode.removeChild(box); done(); return; }
    var num = $(".intro-num b", box), bar = $(".intro-bar", box), tc = $(".intro-tc", box);
    var t0 = performance.now(), dur = 1250;
    function finish() {
      box.classList.add("open");
      try { sessionStorage.setItem("intro", "1"); } catch (e) {}
      setTimeout(done, 380);
      setTimeout(function () { root.classList.remove("has-intro"); if (box.parentNode) box.parentNode.removeChild(box); }, 1300);
    }
    function tick(now) {
      var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      num.textContent = String(Math.round(e * 100)).padStart(2, "0");
      bar.style.transform = "scaleX(" + e + ")";
      tc.textContent = "00:00:" + String(Math.floor((now - t0) / 1000)).padStart(2, "0") + ":" + String(Math.floor(((now - t0) % 1000) / 40)).padStart(2, "0");
      if (p < 1) requestAnimationFrame(tick); else setTimeout(finish, 180);
    }
    requestAnimationFrame(tick);
  }

  /* ---------- hero ---------- */
  var heroLines = [];
  function splitHero() {
    var h = $(".hero h1");
    if (!h) return;
    var lines = [[]];
    Array.prototype.slice.call(h.childNodes).forEach(function (n) {
      if (n.nodeName === "BR") lines.push([]); else lines[lines.length - 1].push(n);
    });
    h.setAttribute("aria-label", h.textContent);
    h.textContent = "";
    var counter = { n: 0 };
    lines.forEach(function (ln) {
      var d = el("span", "ln");
      d.setAttribute("aria-hidden", "true");
      ln.forEach(function (n) {
        if (n.nodeType === 3) charsInto(d, n.textContent, "c", counter);
        else { var e = n.cloneNode(false); charsInto(e, n.textContent, "c", counter); d.appendChild(e); }
      });
      h.appendChild(d);
      heroLines.push(d);
    });
    h.classList.add("sp");
  }

  var rec = null;
  function buildRec() { rec = $(".hero-rec .tc"); }
  function pad(n, l) { return String(n).padStart(l || 2, "0"); }

  var hero = $(".hero"), photo = $(".hero-photo");
  if (hero && photo && canHover) {
    hero.addEventListener("mousemove", function (e) {
      var r = hero.getBoundingClientRect();
      photo.style.setProperty("--px", ((e.clientX - r.left) / r.width - .5) * 30 + "px");
      photo.style.setProperty("--py", ((e.clientY - r.top) / r.height - .5) * 18 + "px");
    });
    hero.addEventListener("mouseleave", function () { photo.style.setProperty("--px", "0px"); photo.style.setProperty("--py", "0px"); });
  }

  /* ---------- jejak gambar mengikuti kursor di hero ---------- */
  function buildTrail() {
    var stage = $(".hero-stage"), box = $(".trail");
    if (!stage || !box || !canHover) return;
    var srcs = $$(".grid-graphic .work-img img, .grid-uiux .work-img img").map(function (i) { return i.getAttribute("src").split("?")[0]; });
    srcs = srcs.filter(function (v, i) { return srcs.indexOf(v) === i; }).slice(0, 16);
    if (!srcs.length) return;
    /* pra-muat jejak satu per satu setelah halaman selesai, agar tidak membebani jaringan */
    function warm() {
      var q = srcs.slice();
      (function next() { if (!q.length) return; var i = new Image(); i.onload = i.onerror = function () { setTimeout(next, 250); }; i.src = q.shift(); })();
    }
    if (document.readyState === "complete") setTimeout(warm, 2500); else addEventListener("load", function () { setTimeout(warm, 2500); });
    var n = 0, lx = -999, ly = -999;
    stage.addEventListener("mousemove", function (e) {
      var r = stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (Math.hypot(x - lx, y - ly) < 120) return;
      lx = x; ly = y;
      var im = new Image();
      im.src = srcs[n++ % srcs.length]; im.alt = "";
      box.appendChild(im);
      while (box.children.length > 9) box.firstChild.remove();
      var w = im.offsetWidth || 220, hgt = w * .625, rot = (Math.random() - .5) * 10;
      im.style.left = (x - w / 2) + "px"; im.style.top = (y - hgt / 2) + "px";
      var a = im.animate([
        { opacity: 0, transform: "translateY(18px) scale(.7) rotate(" + (rot - 5) + "deg)" },
        { opacity: 1, transform: "translateY(0) scale(1) rotate(" + rot + "deg)", offset: .22 },
        { opacity: 1, transform: "translateY(-6px) scale(1) rotate(" + rot + "deg)", offset: .7 },
        { opacity: 0, transform: "translateY(-14px) scale(.94) rotate(" + rot + "deg)" }
      ], { duration: 1500, easing: "cubic-bezier(.2,.8,.1,1)" });
      a.onfinish = function () { im.remove(); };
    });
  }

  /* ---------- pengamat kemunculan ---------- */
  var seen = new IntersectionObserver(function (entries) {
    var vis = entries.filter(function (e) { return e.isIntersecting; })
      .sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left; });
    vis.forEach(function (e, i) {
      var t = e.target;
      seen.unobserve(t);
      t.style.setProperty("--d", Math.min(i, 6) * 90 + "ms");
      t.classList.add("in");
      if (t.classList.contains("pop") || t.classList.contains("rvw")) {
        var cls = t.classList.contains("pop") ? "pop" : "rvw";
        setTimeout(function () { t.classList.toggle(cls, false); t.classList.toggle("in", false); t.style.removeProperty("--d"); t.classList.add("mo-done"); }, 2600 + i * 90);
      }
      if (t._count) t._count();
    });
  }, { threshold: .12, rootMargin: "0px 0px -6% 0px" });

  /* ---------- eyebrow + judul section ---------- */
  var SECS = [["grafis", "Desain Grafis"], ["motion", "Motion & Video"], ["editing", "Video Editing"], ["uiux", "UI/UX Design"]];
  function prepHeads() {
    SECS.forEach(function (s, i) {
      var sec = document.getElementById(s[0]), head = sec && $(".sec-head", sec);
      if (!head) return;
      var eb = el("p", "eyebrow");
      eb.appendChild(el("b", null, pad(i + 1))); eb.appendChild(el("span", null, "/ " + pad(SECS.length)));
      eb.appendChild(el("i")); eb.appendChild(el("span", null, s[1]));
      head.parentNode.insertBefore(eb, head);
    });
    $$(".sec-head h2").forEach(function (h) {
      splitWords(h, { n: 0 });
      h.classList.add("rv-h");
      seen.observe(h);
    });
  }

  /* ---------- tirai krem pada kartu video ---------- */
  function wipe(scope) {
    $$(".work-img:not(.pop):not(.mo-done), .vc-media:not(.pop):not(.mo-done), .timeline button:not(.pop):not(.mo-done)", scope).forEach(function (n) {
      n.classList.add("pop");
      seen.observe(n);
    });
  }

  /* ---------- sapuan kiri-kanan ---------- */
  function prepSweeps() {
    var groups = [".ex", ".steps li", ".awards li", ".edu>div"];
    groups.forEach(function (sel) {
      $$(sel).forEach(function (n) { n.classList.add("rvw"); seen.observe(n); });
    });
    $$(".eyebrow").forEach(function (n) { seen.observe(n); });
  }

  /* ---------- efek yang terikat posisi scroll ---------- */
  var scrubImgs = [], scrubHeads = [], aboutWords = [], aboutH = null, reelEl = null, contactEl = null, lastE = -1, heroH1 = null, lastHeroQ = -1;
  function ease(t) { return 1 - Math.pow(1 - t, 3); }
  function prepScrub() {
    $$(".sec-head h2").forEach(function (h) {
      if (h.closest(".stack")) return;
      scrubHeads.push({ n: h, ws: $$(".w", h) });
    });
    aboutH = $(".about h2");
    if (aboutH) {
      splitWords(aboutH, { n: 0 });
      aboutWords = $$(".w", aboutH);
      aboutWords.forEach(function (w) { w.style.opacity = ".16"; });
    }
    reelEl = $(".reel");
    contactEl = $(".contact");
    heroH1 = $(".hero h1");
  }
  function scrub(y, vh) {
    var i, r, e, s;
    /* hero: dua baris judul terbelah ke kiri dan kanan, lalu memudar */
    if (heroLines.length === 2) {
      var q = clamp(y / (vh * .9), 0, 1);
      if (Math.abs(q - lastHeroQ) > .0005) {
        lastHeroQ = q;
        var o = q * q * innerWidth * .42;
        heroLines[0].style.transform = "translateX(" + (-o).toFixed(1) + "px)";
        heroLines[1].style.transform = "translateX(" + o.toFixed(1) + "px)";
        if (heroH1) heroH1.style.opacity = String(clamp(1.15 - q * 1.2, 0, 1));
      }
    }
    /* showreel: tumbuh dari kecil menjadi penuh */
    if (reelEl) {
      r = reelEl.getBoundingClientRect();
      if (r.bottom > -100 && r.top < vh + 100) {
        e = ease(clamp((vh * 1.02 - r.top) / (vh * .75), 0, 1));
        reelEl.style.transform = "scale(" + (.82 + .18 * e).toFixed(4) + ")";
      }
    }
    /* gambar karya: bingkai membuka dari dalam + paralaks */
    for (i = 0; i < scrubImgs.length; i++) {
      s = scrubImgs[i];
      r = s.n.getBoundingClientRect();
      if (r.bottom < -60 || r.top > vh + 60) continue;
      e = ease(clamp((vh * .99 - r.top) / (vh * .55), 0, 1));
      var ins = ((1 - e) * 17).toFixed(2);
      s.n.style.clipPath = e > .999 ? "" : "inset(" + ins + "% " + ins + "% " + ins + "% " + ins + "%)";
      s.im.style.setProperty("--py", (((r.top + r.height / 2) - vh / 2) / (vh / 2 + r.height / 2) * -5.5).toFixed(2) + "%");
    }
    /* judul section: tiap kata bergeser berlawanan arah */
    var A = Math.min(innerWidth * .025, 32);
    for (i = 0; i < scrubHeads.length; i++) {
      s = scrubHeads[i];
      r = s.n.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) continue;
      var k = clamp(((r.top + r.height / 2) / vh - .45) * 1.8, 0, 1.2), n = s.ws.length;
      for (var j = 0; j < n; j++) s.ws[j].style.translate = (k * A * (j < n / 2 ? -1 : 1)).toFixed(1) + "px 0";
    }
    /* paragraf Tentang: kata menyala satu per satu */
    if (aboutH) {
      r = aboutH.getBoundingClientRect();
      if (r.bottom > -50 && r.top < vh + 50) {
        var p = clamp((vh * .9 - r.top) / (vh * .5), 0, 1) * (aboutWords.length + 4);
        for (i = 0; i < aboutWords.length; i++) {
          var v = (.16 + .84 * clamp(p - i, 0, 1)).toFixed(2);
          if (aboutWords[i]._v !== v) { aboutWords[i]._v = v; aboutWords[i].style.opacity = v; }
        }
      }
    }
    /* kontak: halaman berbalik jadi krem saat masuk */
    if (contactEl) {
      r = contactEl.getBoundingClientRect();
      e = clamp((vh * .85 - r.top) / (vh * .6), 0, 1);
      if (Math.abs(e - lastE) > .003) { lastE = e; contactEl.style.setProperty("--e", e.toFixed(3)); }
    }
  }

  /* ---------- hitung naik pada angka ---------- */
  function prepCounts() {
    $$(".facts dd").forEach(function (dd) {
      var m = /^(\d+)(.*)$/.exec(dd.textContent.trim());
      if (!m) return;
      var end = +m[1], suffix = m[2];
      dd.setAttribute("aria-label", dd.textContent.trim());
      dd.textContent = "0" + suffix;
      dd._count = function () {
        var t0 = performance.now(), dur = 1200 + end * 8;
        (function step(now) {
          var p = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(1 - p, 4);
          dd.textContent = Math.round(end * e) + suffix;
          if (p < 1) requestAnimationFrame(step);
        })(performance.now());
      };
      seen.observe(dd);
    });
  }

  /* ---------- rel penanda section ---------- */
  var rail = null, railLinks = [];
  function buildRail() {
    rail = el("nav", "rail");
    rail.setAttribute("aria-label", "Penanda section");
    SECS.forEach(function (s, i) {
      var a = el("a"); a.href = "#" + s[0];
      a.appendChild(el("span", null, s[1])); a.appendChild(el("b", null, pad(i + 1))); a.appendChild(el("i"));
      rail.appendChild(a); railLinks.push(a);
    });
    document.body.appendChild(rail);
  }
  function updateRail() {
    var mid = innerHeight * .45, any = false;
    SECS.forEach(function (s, i) {
      var sec = document.getElementById(s[0]); if (!sec) return;
      var r = sec.getBoundingClientRect(), on = r.top <= mid && r.bottom > mid;
      railLinks[i].classList.toggle("on", on);
      if (on) any = true;
    });
    rail.classList.toggle("show", any);
  }

  /* ---------- kursor ---------- */
  var cur = null, cx = -100, cy = -100, tx = -100, ty = -100, curLabel = "";
  function buildCursor() {
    cur = el("div", "cur"); cur.setAttribute("aria-hidden", "true"); cur.appendChild(el("span"));
    document.body.appendChild(cur);
    root.classList.add("cur-on");
    addEventListener("mousemove", function (e) {
      tx = e.clientX; ty = e.clientY;
      cur.classList.add("on");
      var open = $("dialog[open]");
      cur.classList.toggle("hide", !!open);
      var t = e.target.closest && e.target.closest(".work,.vc,.timeline button");
      var label = t ? (t.matches(".work") ? "Lihat" : "Putar") : "";
      if (label !== curLabel) {
        curLabel = label;
        $("span", cur).textContent = label;
        cur.classList.toggle("big", !!label);
      }
    }, { passive: true });
    document.addEventListener("mouseleave", function () { cur.classList.remove("on"); });
    document.addEventListener("mouseenter", function () { cur.classList.add("on"); });
  }

  /* ---------- pita tools mengikuti kecepatan scroll ---------- */
  var band = $(".band-run"), bandHalf = 0, bx = 0, vel = 0, lastY = scrollY, bandVisible = true;
  function measureBand() { if (band && band.firstElementChild) bandHalf = band.firstElementChild.getBoundingClientRect().width; }
  if (band) {
    new IntersectionObserver(function (es) { bandVisible = es[0].isIntersecting; }).observe(band.parentNode);
    addEventListener("resize", measureBand);
  }

  /* ---------- tombol magnetis ---------- */
  function magnets() {
    if (!canHover) return;
    $$(".hero .btn,.contact .btn,.top-cta").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + (e.clientX - r.left - r.width / 2) * .28 + "px," + (e.clientY - r.top - r.height / 2) * .4 + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* ---------- kontak: huruf bereaksi pada kursor ---------- */
  var tChars = [], mx = -999, my = -999, inContact = false;
  function prepContact() {
    var h = $(".contact h2"), card = $(".contact-card");
    if (!h || !card || !canHover) return;
    var lines = [[]];
    Array.prototype.slice.call(h.childNodes).forEach(function (n) {
      if (n.nodeName === "BR") lines.push([]); else lines[lines.length - 1].push(n);
    });
    h.setAttribute("aria-label", h.textContent.replace(/\s+/g, " ").trim());
    h.textContent = "";
    var counter = { n: 0 };
    lines.forEach(function (ln, i) {
      if (i) h.appendChild(document.createElement("br"));
      var holder = el("span"); holder.setAttribute("aria-hidden", "true");
      ln.forEach(function (n) {
        if (n.nodeType === 3) charsInto(holder, n.textContent, "t", counter);
        else if (n.nodeType === 1) { var e = n.cloneNode(false); charsInto(e, n.textContent, "t", counter); holder.appendChild(e); }
      });
      h.appendChild(holder);
    });
    tChars = $$(".t", h).map(function (n) { return { n: n, p: 0 }; });
    card.addEventListener("mousemove", function (e) { mx = e.clientX; my = e.clientY; inContact = true; });
    card.addEventListener("mouseleave", function () { inContact = false; });
  }

  /* ---------- loop utama ---------- */
  var t0 = performance.now(), prev = t0, heroTick = 0;
  function frame(now) {
    var dt = Math.min(.05, (now - prev) / 1000); prev = now;
    var y = scrollY;
    var dy = y - lastY; lastY = y;
    vel += (dy - vel) * .14;

    if (rec && now - heroTick > 38 && y < innerHeight) {
      heroTick = now;
      var s = (now - t0) / 1000;
      rec.textContent = pad(Math.floor(s / 3600)) + ":" + pad(Math.floor(s / 60) % 60) + ":" + pad(Math.floor(s) % 60) + ":" + pad(Math.floor((s % 1) * 25));
    }
    scrub(y, innerHeight);
    if (band && bandVisible && bandHalf) {
      bx += -64 * dt - vel * .9;
      if (bx <= -bandHalf) bx += bandHalf;
      if (bx > 0) bx -= bandHalf;
      band.style.transform = "translate3d(" + bx + "px,0,0) skewX(" + clamp(-vel * .4, -14, 14) + "deg)";
    }
    if (cur) {
      cx += (tx - cx) * .22; cy += (ty - cy) * .22;
      cur.style.transform = "translate3d(" + cx + "px," + cy + "px,0)";
    }
    if (tChars.length) {
      for (var i = 0; i < tChars.length; i++) {
        var c = tChars[i], target = 0;
        if (inContact) {
          var r = c.n.getBoundingClientRect();
          var d = Math.hypot(mx - (r.left + r.width / 2), my - (r.top + r.height / 2));
          target = Math.pow(clamp(1 - d / 150, 0, 1), 1.4);
        }
        if (Math.abs(target - c.p) > .004) { c.p += (target - c.p) * .2; c.n.style.setProperty("--p", c.p.toFixed(3)); }
      }
    }
    if (rail) updateRail();
    requestAnimationFrame(frame);
  }

  /* ---------- mulai ---------- */
  try {
    splitHero();
    buildRec();
    buildTrail();
    prepHeads();
    prepSweeps();
    prepCounts();
    prepScrub();
    wipe(document);
    buildRail();
    if (canHover) buildCursor();
    magnets();
    prepContact();
    measureBand();

    $$("[data-gallery] .v-list").forEach(function (list) {
      new MutationObserver(function () { wipe(list); }).observe(list, { childList: true, subtree: true });
    });
  } catch (err) {
    root.classList.remove("mo");
    root.classList.add("ready");
    if (window.console) console.error("motion.js:", err);
    return;
  }
  runIntro(ready);
  requestAnimationFrame(frame);
})();
