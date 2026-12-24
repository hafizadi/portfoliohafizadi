(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canHover = matchMedia("(hover: hover) and (pointer: fine)").matches;

  var groups = window.VIDEO_GROUPS, videos = window.VIDEOS;
  var byId = {};
  videos.forEach(function (v) { byId[v.id] = v; });
  var groupLabel = {};
  groups.forEach(function (g) { groupLabel[g.key] = g.label; });

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function time(s) {
    s = Math.floor(s || 0);
    return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  }
  function poster(id) { return "assets/poster/" + id + ".webp"; }
  function image(src, cls, alt) {
    var i = el("img", cls);
    i.src = src; i.alt = alt || ""; i.loading = "lazy";
    return i;
  }

  /* ---------- video galleries ---------- */
  var active = {}; /* current filter per section */
  var groupByKey = {};
  groups.forEach(function (g) { groupByKey[g.key] = g; });

  function videoCard(v) {
    var b = el("button", "vc" + (v.fit ? " fit" : ""));
    b.type = "button";
    b.dataset.id = v.id;
    b.setAttribute("aria-label", "Tonton " + v.t + ", durasi " + time(v.dur));
    var media = el("span", "vc-media");
    if (v.fit) media.appendChild(image(poster(v.id), "back"));
    media.appendChild(image(poster(v.id), "front"));
    media.appendChild(el("span", "play"));
    media.appendChild(el("span", "dur", time(v.dur)));
    b.appendChild(media);
    if (v.ai) {
      b.appendChild(el("span", "vc-ai", "Diedit dengan AI"));
      b.setAttribute("aria-label", "Tonton " + v.t + ", durasi " + time(v.dur) + ", diedit dengan AI");
    }
    b.appendChild(el("span", "vc-title", v.t));
    b.appendChild(el("span", "vc-desc", v.d));
    b.addEventListener("click", function () { openVideo(v.id); });

    if (canHover && !reduced) {
      var preview = null;
      var stop = function () { if (preview) { preview.remove(); preview = null; } };
      b.addEventListener("mouseenter", function () {
        stop();
        preview = el("video");
        preview.muted = true; preview.loop = true; preview.playsInline = true;
        preview.setAttribute("aria-hidden", "true");
        preview.addEventListener("playing", function () { this.classList.add("ready"); });
        preview.src = "assets/preview/" + v.id + ".mp4";
        media.insertBefore(preview, $(".play", media));
        var p = preview.play();
        if (p) p.catch(function () {});
      });
      b.addEventListener("mouseleave", stop);
      b.addEventListener("click", stop);
    }
    return b;
  }

  function countIn(key) { return videos.filter(function (v) { return v.g === key; }).length; }

  $$("[data-gallery]").forEach(function (root) {
    var name = root.dataset.gallery;
    var filters = $(".filters", root), list = $(".v-list", root);
    var mine = groups.filter(function (g) { return g.sec === name && countIn(g.key); });
    var total = mine.reduce(function (n, g) { return n + countIn(g.key); }, 0);
    active[name] = "all";

    mine.forEach(function (g) {
      var items = videos.filter(function (v) { return v.g === g.key; });
      var sec = el("div", "v-group" + (g.vertical ? " vertical" : ""));
      sec.dataset.key = g.key;
      sec.appendChild(el("h3", null, g.label));
      var grid = el("div", "v-grid");
      grid.dataset.count = items.length;
      items.forEach(function (v) { grid.appendChild(videoCard(v)); });
      sec.appendChild(grid);
      list.appendChild(sec);
    });

    [{ key: "all", label: "Semua" }].concat(mine).forEach(function (g) {
      var b = el("button", null, g.label);
      b.type = "button";
      b.appendChild(el("span", null, String(g.key === "all" ? total : countIn(g.key))));
      b.setAttribute("aria-pressed", String(g.key === "all"));
      b.addEventListener("click", function () {
        active[name] = g.key;
        $$("button", filters).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        $$(".v-group", list).forEach(function (x) { x.hidden = g.key !== "all" && x.dataset.key !== g.key; });
      });
      filters.appendChild(b);
    });
  });

  /* ---------- showreel ---------- */
  var reel = $("#reel"), toggle = $("#reel-toggle"), timeline = $("#timeline"), reelNow = $("#reel-now");
  var cuts = window.REEL.filter(function (id) { return byId[id]; });
  var current = -1, userPaused = reduced, reelVisible = true;

  cuts.forEach(function (id) {
    var b = el("button");
    b.type = "button";
    b.title = byId[id].t;
    b.setAttribute("aria-label", "Buka video " + byId[id].t);
    b.appendChild(image(poster(id)));
    b.appendChild(el("i"));
    b.addEventListener("click", function () { openVideo(id); });
    timeline.appendChild(b);
  });
  var segments = $$("button", timeline);

  function drawReel() {
    var dur = reel.duration || cuts.length * 1.8;
    var pos = reel.currentTime / dur * cuts.length;
    var idx = Math.min(cuts.length - 1, Math.floor(pos));
    if (idx !== current) {
      current = idx;
      reelNow.textContent = byId[cuts[idx]].t;
    }
    segments.forEach(function (s, i) {
      s.classList.toggle("on", i === idx);
      $("i", s).style.transform = "scaleX(" + (i < idx ? 1 : i === idx ? pos - idx : 0) + ")";
    });
    $("#timecode").textContent = time(reel.currentTime) + " / " + time(Math.round(dur));
    if (!reel.paused) requestAnimationFrame(drawReel);
  }
  function syncToggle() {
    var label = reel.paused ? "Putar" : "Jeda";
    toggle.textContent = label;
    toggle.setAttribute("aria-label", label + " showreel");
  }
  function playReel() {
    if (userPaused || !reelVisible || viewer.open) return;
    var p = reel.play();
    if (p) p.catch(syncToggle);
  }
  reel.addEventListener("play", function () { syncToggle(); requestAnimationFrame(drawReel); });
  reel.addEventListener("pause", function () { syncToggle(); drawReel(); });
  reel.addEventListener("seeked", drawReel);
  reel.addEventListener("error", function () { $("#reel-error").hidden = false; toggle.hidden = true; });
  toggle.addEventListener("click", function () {
    userPaused = !reel.paused;
    if (userPaused) reel.pause(); else playReel();
  });
  $("#reel-full").addEventListener("click", function () { openVideo(cuts[Math.max(current, 0)]); });

  /* ---------- viewer (video + image) ---------- */
  var viewer = $("#viewer"), vVideo = $("#v-video"), vImg = $("#v-img");
  var vLoading = $("#v-loading"), vError = $("#v-error");
  var items = [], index = 0, opener = null;

  function releaseVideo() {
    vVideo.pause();
    vVideo.removeAttribute("src");
    vVideo.removeAttribute("poster");
    vVideo.load();
  }
  function show(n) {
    index = (n + items.length) % items.length;
    var it = items[index];
    releaseVideo();
    vImg.removeAttribute("src");
    vError.hidden = true;
    vLoading.hidden = false;
    vVideo.hidden = it.type !== "video";
    vImg.hidden = it.type !== "image";
    $("#v-count").textContent = (index + 1) + " / " + items.length;
    $("#v-kind").textContent = it.kind;
    $("#v-title").textContent = it.title;
    $("#v-desc").textContent = it.desc;
    var tags = $("#v-tags");
    tags.textContent = "";
    it.tags.forEach(function (t) { tags.appendChild(el("span", null, t)); });
    if (it.type === "video") {
      vVideo.poster = it.poster;
      vVideo.src = it.src;
      var p = vVideo.play();
      if (p) p.catch(function () { vLoading.hidden = true; });
    } else {
      vImg.alt = it.alt;
      vImg.src = it.src;
    }
  }
  function open(newItems, n) {
    items = newItems;
    if (!viewer.open) {
      opener = document.activeElement;
      viewer.showModal();
      reel.pause();
    }
    show(n);
  }
  function openVideo(id) {
    /* prev/next stay inside the same section, and inside the active filter if it holds this video */
    var key = byId[id].g, sec = groupByKey[key].sec;
    var only = active[sec] === key ? key : null;
    var pool = [];
    groups.forEach(function (g) {
      if (g.sec !== sec || (only && g.key !== only)) return;
      videos.forEach(function (v) { if (v.g === g.key) pool.push(v); });
    });
    open(pool.map(function (v) {
      return { type: "video", src: "assets/video/" + v.id + ".mp4", poster: poster(v.id), kind: groupLabel[v.g], title: v.t, desc: v.d, tags: v.ai ? ["Diedit dengan AI"] : [] };
    }), pool.indexOf(byId[id]));
  }

  $$(".work").forEach(function (w) {
    w.addEventListener("click", function () {
      var pool = $$('.work[data-group="' + w.dataset.group + '"]');
      open(pool.map(function (x) {
        var img = $("img", x);
        return { type: "image", src: img.getAttribute("src"), alt: img.alt, kind: x.dataset.k, title: x.dataset.t, desc: x.dataset.d, tags: x.dataset.tags.split("|") };
      }), pool.indexOf(w));
    });
  });

  ["loadeddata", "canplay", "playing"].forEach(function (e) {
    vVideo.addEventListener(e, function () { vLoading.hidden = true; });
  });
  vVideo.addEventListener("waiting", function () { vLoading.hidden = false; });
  vVideo.addEventListener("error", function () {
    if (!vVideo.getAttribute("src")) return;
    vLoading.hidden = true;
    $("#v-error-text").textContent = "Video tidak bisa diputar. Periksa koneksi lalu coba lagi.";
    vError.hidden = false;
  });
  vImg.addEventListener("load", function () { vLoading.hidden = true; });
  vImg.addEventListener("error", function () {
    if (!vImg.getAttribute("src")) return;
    vLoading.hidden = true;
    $("#v-error-text").textContent = "Gambar tidak bisa dimuat.";
    vError.hidden = false;
  });
  $("#v-retry").addEventListener("click", function () { show(index); });
  $("#v-close").addEventListener("click", function () { viewer.close(); });
  $("#v-prev").addEventListener("click", function () { show(index - 1); });
  $("#v-next").addEventListener("click", function () { show(index + 1); });
  viewer.addEventListener("click", function (e) { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener("keydown", function (e) {
    if (e.target === vVideo) return; /* arrows seek while the player is focused */
    if (e.key === "ArrowLeft") show(index - 1);
    if (e.key === "ArrowRight") show(index + 1);
  });
  viewer.addEventListener("close", function () {
    releaseVideo();
    if (opener && opener.focus) opener.focus({ preventScroll: true });
    playReel();
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (e) {
      reelVisible = e[0].isIntersecting;
      if (reelVisible) playReel(); else reel.pause();
    }, { threshold: .25 }).observe($(".reel-screen"));
  } else {
    playReel();
  }
  syncToggle();

  /* ---------- header ---------- */
  var top = $("#top"), nav = $("#nav"), burger = $(".burger"), head = $(".playhead");
  var links = $$("a", nav), sections = links.map(function (a) { return $(a.getAttribute("href")); });

  function onScroll() {
    var y = window.scrollY;
    top.classList.toggle("solid", y > 8);
    var max = document.documentElement.scrollHeight - innerHeight;
    head.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")";
    var active = -1;
    sections.forEach(function (s, i) { if (s.getBoundingClientRect().top < innerHeight * .4) active = i; });
    links.forEach(function (a, i) {
      if (i === active) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  function setMenu(on) {
    nav.classList.toggle("open", on);
    burger.setAttribute("aria-expanded", String(on));
    burger.setAttribute("aria-label", on ? "Tutup menu" : "Buka menu");
  }
  burger.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  links.forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); burger.focus(); } });

  /* ---------- copy email ---------- */
  var copy = $("#copy-mail");
  copy.addEventListener("click", function () {
    function done(ok) {
      copy.textContent = ok ? "Email tersalin ✓" : "Gagal menyalin, salin manual di bawah";
      $("#copy-status").textContent = copy.textContent;
      setTimeout(function () { copy.textContent = "Salin alamat email"; }, 2600);
    }
    if (!navigator.clipboard) return done(false);
    navigator.clipboard.writeText(copy.dataset.mail).then(function () { done(true); }, function () { done(false); });
  });
})();

/* Gambar yang gagal termuat (koneksi putus sesaat) dicoba lagi otomatis,
   maksimal 3 kali dengan jeda bertambah. */
(function () {
  document.addEventListener("error", function (e) {
    var im = e.target;
    if (!im || im.tagName !== "IMG" || !im.src) return;
    var n = +(im.dataset.retry || 0);
    if (n >= 3) return;
    im.dataset.retry = n + 1;
    var base = im.src.replace(/([?&])retry=\d+&?/, "$1").replace(/[?&]$/, "");
    setTimeout(function () {
      im.src = base + (base.indexOf("?") < 0 ? "?" : "&") + "retry=" + (n + 1);
    }, 700 * (n + 1));
  }, true);
})();
