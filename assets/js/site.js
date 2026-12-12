/* SANSEI PAULOWNIA TOMENTOSA ── 型（2026-12-02）。ほかの読み込みは無し
   ①メニューの開け閉め（スマホ・項目ごとに中を開く） ②ヘッダーの影と、スクロールで細くなる
   ③項目に乗ると開くパネル（広い画面だけ・2026-12-02 W4） ④出る時の動き ⑤施設の写真の切り替え */
(function () {
  var root = document.querySelector(".spt");
  if (!root) return;
  var wide = window.matchMedia("(min-width: 1241px)");

  // ── ① スマホのメニュー ──
  var btn = root.querySelector(".menu-btn");
  var panel = root.querySelector(".menu-panel");
  var headEl = root.querySelector(".site-head");
  function setMenu(open) {
    // ヘッダーの下端を測って、メニューの1行目が隠れないようにする（上に型の帯や告知帯・WP の管理バーがあっても）
    if (open && panel && headEl) panel.style.paddingTop = Math.round(headEl.getBoundingClientRect().bottom + 24) + "px";
    root.classList.toggle("menu-open", open);
    if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
    if (panel) panel.setAttribute("aria-hidden", open ? "false" : "true");
    document.documentElement.style.overflow = open ? "hidden" : "";
  }
  if (btn) btn.addEventListener("click", function () { setMenu(!root.classList.contains("menu-open")); });
  if (panel) panel.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  root.querySelectorAll(".dr-item").forEach(function (item) {
    var tog = item.querySelector(".dr-tog");
    var sub = item.querySelector(".dr-sub");
    if (!tog || !sub) return;
    function flip() {
      var open = tog.getAttribute("aria-expanded") !== "true";
      tog.setAttribute("aria-expanded", open ? "true" : "false");
      sub.hidden = !open;
      item.classList.toggle("is-open", open);
    }
    tog.addEventListener("click", flip);
    var main = item.querySelector("button.dr-main");  // 頁の無い項目（苗・山林）は、名前を押しても開く
    if (main) main.addEventListener("click", flip);
  });

  // ── ② ヘッダーの影と、スクロールで細くなる ──
  var head = root.querySelector(".site-head");
  function onScroll() { if (head) head.classList.toggle("is-scrolled", window.scrollY > 40); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ── ③ 項目に乗ると開くパネル（広い画面だけ） ──
  var gns = root.querySelectorAll(".gn");
  var timer = null;
  function closeAll(except) {
    gns.forEach(function (g) {
      if (g === except) return;
      g.classList.remove("is-open");
      var b = g.querySelector("button.gn-top");
      if (b) b.setAttribute("aria-expanded", "false");
    });
    if (!except) root.classList.remove("mega-on");
  }
  function open(g) {
    if (!wide.matches || !g.querySelector(".mega")) return;
    closeAll(g);
    g.classList.add("is-open");
    var b = g.querySelector("button.gn-top");
    if (b) b.setAttribute("aria-expanded", "true");
    root.classList.add("mega-on");
  }
  gns.forEach(function (g) {
    g.addEventListener("mouseenter", function () { clearTimeout(timer); timer = setTimeout(function () { open(g); }, 70); });
    g.addEventListener("mouseleave", function () { clearTimeout(timer); timer = setTimeout(function () { closeAll(null); }, 180); });
    g.addEventListener("focusin", function () { clearTimeout(timer); open(g); });
    g.addEventListener("focusout", function (e) { if (!g.contains(e.relatedTarget)) { timer = setTimeout(function () { closeAll(null); }, 60); } });
    var b = g.querySelector("button.gn-top");  // 頁の無い項目（苗・山林）は押しても開け閉め
    if (b) b.addEventListener("click", function () { g.classList.contains("is-open") ? closeAll(null) : open(g); });
  });
  var veil = root.querySelector(".mega-veil");
  if (veil) veil.addEventListener("click", function () { closeAll(null); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    setMenu(false);
    var o = root.querySelector(".gn.is-open .gn-top");
    closeAll(null);
    if (o) o.focus();
  });
  (wide.addEventListener ? wide.addEventListener.bind(wide, "change") : wide.addListener.bind(wide))(function () { closeAll(null); setMenu(false); });

  // ── ④ 出る時の動き ──
  var items = document.querySelectorAll(".spt .rv");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("is-in"); });
  }

  // ── ⑤ 施設の写真の切り替え（押した写真を大きい所に出す） ──
  document.querySelectorAll(".spt [data-gallery]").forEach(function (g) {
    var stage = g.querySelector(".stage img");
    var cap = g.querySelector(".stage .ph-cap");
    g.querySelectorAll(".thumbs button").forEach(function (b) {
      b.addEventListener("click", function () {
        stage.src = b.dataset.m;
        stage.srcset = b.dataset.m + " 820w, " + b.dataset.l + " 1600w";
        stage.alt = b.dataset.alt;
        if (cap) cap.textContent = b.dataset.alt;
        g.querySelectorAll(".thumbs button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      });
    });
  });
})();
