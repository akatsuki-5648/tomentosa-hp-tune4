/* SANSEI PAULOWNIA TOMENTOSA ── チューン版の動き（2026-12-04・ライブラリなし）
   ① 止めて横に送る段（[data-pin]）：広い画面だけ。節の高さ＝横に進む長さ＋画面の高さ。流した分だけ横へ
      狭い画面と、動きを止める設定（prefers-reduced-motion）では止めない（指で横に送る1列のまま） */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var pins = Array.prototype.slice.call(document.querySelectorAll(".spt [data-pin]"));
  if (!pins.length) return;
  var items = pins.map(function (sec) {
    return { sec: sec, pin: sec.querySelector(".t-flow-pin"), track: sec.querySelector(".t-flow-track"), dist: 0, on: false };
  }).filter(function (it) { return it.pin && it.track; });

  function measure() {
    items.forEach(function (it) {
      var wide = window.innerWidth >= 900 && !reduce;
      it.sec.classList.toggle("is-pinned", wide);
      if (!wide) {
        it.on = false;
        it.pin.style.height = "";
        it.track.style.transform = "";
        return;
      }
      it.track.style.transform = "";
      it.dist = Math.max(0, it.track.scrollWidth - window.innerWidth);
      it.pin.style.height = (it.dist + window.innerHeight) + "px";
      it.on = true;
    });
    update();
  }

  function update() {
    items.forEach(function (it) {
      if (!it.on) return;
      var r = it.pin.getBoundingClientRect();
      var span = it.pin.offsetHeight - window.innerHeight;
      var p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      it.track.style.transform = "translate3d(" + (-p * it.dist).toFixed(1) + "px,0,0)";
    });
  }

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () { ticking = false; update(); });
  }, { passive: true });
  var rt;
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(measure, 120); });
  window.addEventListener("load", measure);
  measure();
})();

/* ════════ W2（2026-12-04 19:16:10）：頁の全体・動き・細工 ════════
   ② 慣性で滑るスクロール（ホイールだけ・マウスの時だけ・動きを止める設定では使わない）
   ③ ヘッダーの出し入れ ④ 上へ戻るボタンと右端の札を出す ⑤ 読んでいる章の印
   ⑥ 数字が数え上がる（頁の字は最後の数のまま・動きだけ） ⑦ 読み込みの幕（トップ・1回だけ） ⑧ カーソル */
(function () {
  "use strict";
  var root = document.querySelector(".spt[data-page]");
  if (!root) return;
  var page = root.getAttribute("data-page");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  /* ⑦ 読み込みの幕（トップだけ・このタブで1回だけ） */
  if (page === "top" && !reduce) {
    var seen = false;
    try { seen = sessionStorage.getItem("spt-pre") === "1"; sessionStorage.setItem("spt-pre", "1"); } catch (e) { seen = true; }
    if (!seen) {
      document.documentElement.classList.add("has-pre");
      var pre = document.createElement("div");
      pre.className = "spt-pre";
      pre.setAttribute("aria-hidden", "true");
      var words = ["SANSEI", "PAULOWNIA", "TOMENTOSA"], html = "", n = 0;
      words.forEach(function (w, wi) {
        for (var k = 0; k < w.length; k++) { html += '<span class="' + (wi === 1 ? "s2" : "") + '" style="--i:' + (n++) + '">' + w[k] + "</span>"; }
        if (wi < 2) html += '<span style="--i:' + (n++) + '">&nbsp;</span>';
      });
      pre.innerHTML = "<p>" + html + "</p>";
      document.body.appendChild(pre);
      setTimeout(function () { pre.classList.add("is-out"); }, 1150);
      setTimeout(function () { if (pre.parentNode) pre.parentNode.removeChild(pre); }, 2500);
    }
  }

  /* ② 慣性で滑るスクロール */
  if (!reduce && fine) {
    var target = window.scrollY, cur = window.scrollY, raf = 0;
    var step = function () {
      cur += (target - cur) * 0.115;
      if (Math.abs(target - cur) < 0.6) { cur = target; window.scrollTo(0, cur); raf = 0; return; }
      window.scrollTo(0, cur);
      raf = window.requestAnimationFrame(step);
    };
    window.addEventListener("wheel", function (e) {
      if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (root.classList.contains("menu-open")) return;
      var t = e.target;
      if (t && t.closest && t.closest("textarea, select, .menu-panel, [data-native-scroll]")) return;
      e.preventDefault();
      if (!raf) { target = window.scrollY; cur = window.scrollY; }
      var d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
      target = Math.max(0, Math.min(document.documentElement.scrollHeight - window.innerHeight, target + d));
      if (!raf) raf = window.requestAnimationFrame(step);
    }, { passive: false });
    window.addEventListener("scroll", function () { if (!raf) { target = window.scrollY; cur = window.scrollY; } }, { passive: true });
  }

  /* ③ ヘッダーの出し入れ ／ ④ 上へ戻るボタンと右端の札 */
  var head = document.querySelector(".spt .site-head");
  var toTop = document.querySelector(".spt .to-top");
  var side = document.querySelector(".spt .side-cta");
  var lastY = window.scrollY;
  var onScroll = function () {
    var y = window.scrollY;
    if (head) {
      var busy = root.classList.contains("mega-on") || root.classList.contains("menu-open");
      if (!busy && !reduce && y > 520 && y > lastY + 3) head.classList.add("is-hidden");
      else if (y < lastY - 3 || y < 520 || busy) head.classList.remove("is-hidden");
    }
    if (toTop) toTop.classList.toggle("is-on", y > 700);
    if (side) side.classList.toggle("is-on", y > 480);
    lastY = y;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener("click", function (e) {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  });

  /* ⑤ 読んでいる章の印（番号と題のある節が2つ以上ある頁） */
  var chaps = Array.prototype.slice.call(root.querySelectorAll("main section")).filter(function (s) {
    return s.querySelector(".num") && s.querySelector("h2");
  });
  if (chaps.length >= 2 && "IntersectionObserver" in window) {
    var box = document.createElement("div");
    box.className = "t-chap";
    box.setAttribute("aria-hidden", "true");
    box.innerHTML = "<i></i><b></b>";
    root.appendChild(box);
    var total = ("0" + chaps.length).slice(-2), showing = 0;
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (en.isIntersecting) {
          var s = en.target;
          box.querySelector("i").textContent = s.querySelector(".num").textContent.trim() + " ／ " + total;
          box.querySelector("b").textContent = s.querySelector("h2").textContent.trim();
          showing = 1;
        }
      });
      var any = chaps.some(function (s) { var r = s.getBoundingClientRect(); return r.top < window.innerHeight * .5 && r.bottom > window.innerHeight * .5; });
      box.classList.toggle("is-on", any);
    }, { rootMargin: "-50% 0px -49% 0px" });
    chaps.forEach(function (s) { io.observe(s); });
    window.addEventListener("scroll", function () {
      var any = chaps.some(function (s) { var r = s.getBoundingClientRect(); return r.top < window.innerHeight * .5 && r.bottom > window.innerHeight * .5; });
      box.classList.toggle("is-on", any && showing === 1);
    }, { passive: true });
  }

  /* ⑥ 数字が数え上がる（トップの植林の数字。終わったら頁の元の字に戻す） */
  if (!reduce && "IntersectionObserver" in window) {
    var nums = root.querySelectorAll(".t-figs .fig b");
    var count = function (b) {
      var tn = b.firstChild;
      if (!tn || tn.nodeType !== 3) return;
      var orig = tn.nodeValue, m = /^\s*([\d,]+)\s*$/.exec(orig);
      if (!m) return;
      var to = parseInt(m[1].replace(/,/g, ""), 10), t0 = performance.now(), dur = 1500;
      var tick = function (t) {
        var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
        tn.nodeValue = Math.round(to * e).toLocaleString("ja-JP");
        if (p < 1) window.requestAnimationFrame(tick); else tn.nodeValue = orig;
      };
      window.requestAnimationFrame(tick);
    };
    var io2 = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { count(en.target); io2.unobserve(en.target); } });
    }, { threshold: .6 });
    Array.prototype.forEach.call(nums, function (b) { io2.observe(b); });
  }

  /* ⑧ カーソル（小さな点と輪。押せる所と写真の上で輪が大きくなる） */
  if (fine && !reduce) {
    var ring = document.createElement("div"), dot = document.createElement("div");
    ring.className = "spt-cursor is-off"; dot.className = "spt-cursor-dot";
    ring.setAttribute("aria-hidden", "true"); dot.setAttribute("aria-hidden", "true");
    document.body.appendChild(ring); document.body.appendChild(dot);
    var mx = -100, my = -100, rx = -100, ry = -100;
    window.addEventListener("mousemove", function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = "translate(" + mx + "px," + my + "px)";
      ring.classList.remove("is-off");
      var t = e.target;
      ring.classList.toggle("is-link", !!(t && t.closest && t.closest("a, button, label, .l-prod figcaption, .t-env-col, .door")));
    }, { passive: true });
    document.addEventListener("mouseleave", function () { ring.classList.add("is-off"); });
    var loop = function () {
      rx += (mx - rx) * .18; ry += (my - ry) * .18;
      ring.style.transform = "translate(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px)";
      window.requestAnimationFrame(loop);
    };
    window.requestAnimationFrame(loop);
  }
})();
