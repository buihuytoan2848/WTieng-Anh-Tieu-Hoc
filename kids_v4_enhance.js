/* ==========================================================================
   TIENGANHTIEUHOC365.COM - KIDS V5: COMPACT NAV, DAILY QUESTS, BADGES & PWA
   ========================================================================== */
(function () {
  if (window.KidsV4) return;

  const PRAISE_LINES = [
    "Tuyệt vời quá bé ơi! 🌟",
    "Siêu sao tiếng Anh đây rồi! 🚀",
    "Thông minh quá đi thôi! 🎉",
    "Cú Bông tặng bé 10 điểm nhé! 🏆",
    "Quá đỉnh luôn! Tiếp tục nào! 🔥",
    "Bé giỏi xuất sắc luôn á! 🌈",
    "Hoan hô! Đúng chuẩn 100%! ✨"
  ];

  const ENCOURAGE_LINES = [
    "Không sao đâu bé ơi, thử lại chút xíu là đúng ngay! 💪",
    "Gần đúng rồi đó! Bé đọc kỹ lại một lần nữa nhé! 🦉",
    "Cố lên nào siêu nhân nhí, Cú Bông luôn cổ vũ bé! 🌟"
  ];

  const TIP_LINES = [
    "Chào bé! Mình là Cú Bông 🦉. Hoàn thành 3 Nhiệm Vụ Hôm Nay để mở Rương Quà +50⭐ nhé!",
    "Mẹo hay: Bấm nút 🔊 Nghe mẫu hoặc Luyện Nói AI 5 lần sẽ mở khóa huy hiệu Quán Quân Nghe Hiểu!",
    "Trả lời đúng 3 câu liên tiếp sẽ kích hoạt chuỗi 🔥 Combo cực ngầu luôn!",
    "Bố mẹ có thể bấm nút 📲 Cài App ở thanh trên để đưa ứng dụng ra màn hình chính iPad / điện thoại!"
  ];

  const CUTE_BADGES = [
    {
      id: "busy_bee",
      emo: "🐝",
      name: "Ong Chăm Chỉ",
      pillCls: "",
      desc: "Tích lũy ≥ 30 điểm hoặc hoàn thành 1 đề thi / trò chơi",
      check: (sc, st) => sc >= 30 || st.games >= 1 || st.exams >= 1
    },
    {
      id: "vocab_explorer",
      emo: "🧭",
      name: "Nhà Thám Hiểm Từ Vựng",
      pillCls: "purple",
      desc: "Chơi ≥ 3 câu Xếp Câu/Ghép Chữ hoặc đạt ≥ 100 điểm",
      check: (sc, st) => sc >= 100 || st.vocab >= 3 || st.games >= 3
    },
    {
      id: "listening_champ",
      emo: "🎧",
      name: "Quán Quân Nghe Hiểu",
      pillCls: "blue",
      desc: "Luyện nghe / đọc AI ≥ 5 lần hoặc đạt ≥ 200 điểm",
      check: (sc, st) => sc >= 200 || st.listens >= 5
    },
    {
      id: "english_knight",
      emo: "🏅",
      name: "Hiệp Sĩ Tiếng Anh",
      pillCls: "green",
      desc: "Tích lũy từ 1.000 điểm trở lên",
      check: (sc) => sc >= 1000
    },
    {
      id: "super_star",
      emo: "🥇",
      name: "Siêu Sao Tiểu Học",
      pillCls: "",
      desc: "Tích lũy từ 3.000 điểm trở lên",
      check: (sc) => sc >= 3000
    },
    {
      id: "national_champ",
      emo: "👑",
      name: "Quán Quân Toàn Quốc",
      pillCls: "purple",
      desc: "Tích lũy từ 6.000 điểm trở lên",
      check: (sc) => sc >= 6000
    }
  ];

  function getCurUserKey() {
    try {
      return (localStorage.getItem("tath365_cur_user") || "guest").trim() || "guest";
    } catch (e) {
      return "guest";
    }
  }

  function getTodayStr() {
    const d = new Date();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + mm + "-" + dd;
  }

  function getQuestKey() {
    return "tath365_dq_" + getTodayStr() + "_" + getCurUserKey();
  }

  function getStatsKey() {
    return "tath365_kstats_" + getCurUserKey();
  }

  function loadQuests() {
    const def = { examsOrOrd: 0, games: 0, listens: 0, points: 0, claimed: false };
    try {
      const raw = JSON.parse(localStorage.getItem(getQuestKey()) || "null");
      return raw ? Object.assign({}, def, raw) : def;
    } catch (e) {
      return def;
    }
  }

  function saveQuests(q) {
    try {
      localStorage.setItem(getQuestKey(), JSON.stringify(q));
    } catch (e) {}
  }

  function loadStats() {
    const def = { games: 0, listens: 0, vocab: 0, exams: 0, bestCombo: 0 };
    try {
      const raw = JSON.parse(localStorage.getItem(getStatsKey()) || "null");
      return raw ? Object.assign({}, def, raw) : def;
    } catch (e) {
      return def;
    }
  }

  function saveStats(st) {
    try {
      localStorage.setItem(getStatsKey(), JSON.stringify(st));
    } catch (e) {}
  }

  function getCurrentScore() {
    try {
      if (typeof window.totalScore === "number" && !isNaN(window.totalScore)) {
        return window.totalScore;
      }
      return parseInt(localStorage.getItem("tath365_score") || "0", 10) || 0;
    } catch (e) {
      return 0;
    }
  }

  function getEarnedBadges(scoreOverride, isOtherPlayer) {
    const sc = typeof scoreOverride === "number" ? scoreOverride : getCurrentScore();
    const st = isOtherPlayer ? { games: 0, listens: 0, vocab: 0, exams: 0 } : loadStats();
    return CUTE_BADGES.filter((b) => b.check(sc, st));
  }

  function renderBadgePillsHtml(scoreOverride, isOtherPlayer, maxCount) {
    const earned = getEarnedBadges(scoreOverride, isOtherPlayer);
    if (!earned.length) return "";
    const show = maxCount ? earned.slice(0, maxCount) : earned;
    return (
      '<span class="kv4-mini-badges">' +
      show
        .map(
          (b) =>
            '<span class="kv4-b-pill ' +
            b.pillCls +
            '" title="' +
            b.name +
            '">' +
            b.emo +
            " " +
            b.name +
            "</span>"
        )
        .join("") +
      "</span>"
    );
  }

  // ---- Cute Owl Mascot SVG ("Cú Bông") ----
  const OWL_SVG =
    '<svg viewBox="0 0 80 80" width="56" height="56" aria-hidden="true">' +
    '<ellipse cx="40" cy="46" rx="26" ry="25" fill="#7c3aed"/>' +
    '<ellipse cx="40" cy="52" rx="18" ry="16" fill="#fef3c7"/>' +
    '<path d="M18 30 L26 16 L33 27 Z" fill="#6d28d9"/>' +
    '<path d="M62 30 L54 16 L47 27 Z" fill="#6d28d9"/>' +
    '<path d="M12 44 C10 54 16 62 24 60 C21 53 20 46 21 41 Z" fill="#5b21b6"/>' +
    '<path d="M68 44 C70 54 64 62 56 60 C59 53 60 46 59 41 Z" fill="#5b21b6"/>' +
    '<circle cx="30" cy="36" r="10.5" fill="#ffffff" stroke="#fde047" stroke-width="2"/>' +
    '<circle cx="50" cy="36" r="10.5" fill="#ffffff" stroke="#fde047" stroke-width="2"/>' +
    '<circle cx="31" cy="36" r="5" fill="#0f172a"/>' +
    '<circle cx="49" cy="36" r="5" fill="#0f172a"/>' +
    '<circle cx="33" cy="34" r="2" fill="#ffffff"/>' +
    '<circle cx="51" cy="34" r="2" fill="#ffffff"/>' +
    '<polygon points="40,40 35,47 45,47" fill="#ff9600"/>' +
    '<path d="M24 22 L40 14 L56 22 L40 28 Z" fill="#1cb0f6" stroke="#0369a1" stroke-width="1.5"/>' +
    '<circle cx="56" cy="24" r="2.5" fill="#ffc800"/>' +
    '<ellipse cx="32" cy="69" rx="5" ry="3" fill="#ff9600"/>' +
    '<ellipse cx="48" cy="69" rx="5" ry="3" fill="#ff9600"/>' +
    "</svg>";

  const CHEST_SVG =
    '<svg viewBox="0 0 48 44" width="34" height="32" aria-hidden="true">' +
    '<rect x="4" y="16" width="40" height="24" rx="5" fill="#d97706" stroke="#78350f" stroke-width="2.5"/>' +
    '<path d="M4 18 C4 9 12 6 24 6 C36 6 44 9 44 18 Z" fill="#f59e0b" stroke="#78350f" stroke-width="2.5"/>' +
    '<rect x="4" y="16" width="40" height="5" fill="#fde047" stroke="#78350f" stroke-width="1.5"/>' +
    '<rect x="19" y="14" width="10" height="11" rx="2.5" fill="#fef08a" stroke="#78350f" stroke-width="2"/>' +
    '<circle cx="24" cy="19.5" r="2" fill="#78350f"/>' +
    "</svg>";

  const IOS_SHARE_SVG =
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#0284c7" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;">' +
    '<path d="M12 3v12"/><path d="M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';

  const IOS_ADD_SVG =
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#16a34a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;">' +
    '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';

  let bubbleTimer = null;
  let comboCount = 0;
  let comboTimer = null;
  let deferredInstallPrompt = null;

  // =========================================================================
  // 1. STREAMLINED SINGLE-ROW TOP NAVBAR + 3D CARD HUB DRAWER
  // =========================================================================
  function mountCompactNavbar() {
    if (document.getElementById("kv4-compact-nav")) return;
    const oldNav = document.querySelector(".top-nav");
    if (!oldNav) return;

    const isHome = document.body.classList.contains("page-index");
    const homeHref = isHome ? "#exam" : "index.html#exam";
    const bdgHref = isHome ? "#bdg" : "index.html#bdg";

    const nav = document.createElement("nav");
    nav.id = "kv4-compact-nav";
    nav.setAttribute("aria-label", "Điều hướng chính");
    nav.innerHTML =
      '<a class="kv5-nav-btn" id="kv5-btn-exam" href="' + homeHref + '" style="--nb-bg:#0284c7;--nb-bd:#38bdf8;--nb-dark:#0369a1;">📝 Đề Thi</a>' +
      '<button type="button" class="kv5-nav-btn" id="kv5-btn-hub" style="--nb-bg:#58cc02;--nb-bd:#86efac;--nb-dark:#46a302;">🎮 Trò Chơi &amp; Kho Học ▾</button>' +
      '<a class="kv5-nav-btn" id="kv5-btn-speak" href="luyen-noi-ai.html" style="--nb-bg:#0f766e;--nb-bd:#2dd4bf;--nb-dark:#115e59;">🎙️ Luyện Nói AI</a>' +
      '<a class="kv5-nav-btn" id="kv5-btn-bdg" href="' + bdgHref + '" style="--nb-bg:#d97706;--nb-bd:#fde047;--nb-dark:#b45309;">🏆 Bảng Vàng</a>' +
      '<button type="button" class="kv5-nav-btn" id="kv5-btn-pwa" style="--nb-bg:#9333ea;--nb-bd:#e879f9;--nb-dark:#7e22ce;">📲 Cài App</button>';

    const hubLinks = [
      { emo: "🧩", name: "Xếp Câu", href: "mau-cau-tieu-hoc.html#ord", bg: "#f0fdf4", bd: "#58cc02", dark: "#46a302" },
      { emo: "💬", name: "Ghép Hỏi Đáp", href: "mau-cau-tieu-hoc.html#game", bg: "#faf5ff", bd: "#ce82ff", dark: "#a855f7" },
      { emo: "🎧", name: "Nghe Bắt Hình", href: isHome ? "#sq" : "index.html#sq", bg: "#fff7ed", bd: "#ff9600", dark: "#d97706" },
      { emo: "🃏", name: "Nối Hình Từ", href: isHome ? "#mm" : "index.html#mm", bg: "#ecfeff", bd: "#06b6d4", dark: "#0891b2" },
      { emo: "🔤", name: "Ghép Chữ", href: isHome ? "#puz" : "index.html#puz", bg: "#fefce8", bd: "#facc15", dark: "#ca8a04" },
      { emo: "🎴", name: "Thẻ Từ Vựng", href: isHome ? "#fc" : "index.html#fc", bg: "#fdf2f8", bd: "#ec4899", dark: "#be185d" },
      { emo: "📚", name: "Kho Từ Vựng", href: "tu-vung-tieu-hoc.html", bg: "#eff6ff", bd: "#1cb0f6", dark: "#1899d6" },
      { emo: "🚀", name: "Từ Nâng Cao", href: "tu-vung-nang-cao.html", bg: "#f0fdf4", bd: "#22c55e", dark: "#15803d" },
      { emo: "🎵", name: "Bài Hát", href: "bai-hat-tieng-anh.html", bg: "#fff1f2", bd: "#fb7185", dark: "#e11d48" },
      { emo: "💡", name: "Bảng Mẫu Câu", href: "mau-cau-tieu-hoc.html#list", bg: "#eef2ff", bd: "#818cf8", dark: "#4f46e5" },
      { emo: "🎙️", name: "Luyện Nói AI", href: "luyen-noi-ai.html", bg: "#f0fdfa", bd: "#14b8a6", dark: "#0f766e" },
      { emo: "🏆", name: "Bảng Vàng", href: bdgHref, bg: "#fefce8", bd: "#f59e0b", dark: "#b45309" }
    ];

    const drawer = document.createElement("div");
    drawer.id = "kv4-hub-drawer";
    drawer.innerHTML =
      '<div class="kv5-hub-inner">' +
      '<div class="kv5-hub-head">' +
      '<strong style="font-size:15px;color:#1e3a8a;">🌟 Chọn Nhanh Trò Chơi &amp; Kho Học Liệu</strong>' +
      '<button type="button" id="kv5-hub-close" style="background:#f1f5f9;border:2px solid #cbd5e1;border-radius:10px;padding:4px 10px;font-weight:800;cursor:pointer;">✕ Đóng</button>' +
      "</div>" +
      '<div class="kv5-hub-grid">' +
      hubLinks
        .map(
          (l) =>
            '<a class="kv5-hub-card" href="' +
            l.href +
            '" style="--hc-bg:' +
            l.bg +
            ";--hc-bd:" +
            l.bd +
            ";--hc-dark:" +
            l.dark +
            ';"><span class="kv5-hub-emo">' +
            l.emo +
            "</span><span>" +
            l.name +
            "</span></a>"
        )
        .join("") +
      "</div></div>";

    oldNav.parentNode.insertBefore(nav, oldNav);
    oldNav.parentNode.insertBefore(drawer, oldNav);
    document.body.classList.add("kv5-nav-ready");

    const hubBtn = document.getElementById("kv5-btn-hub");
    const closeBtn = document.getElementById("kv5-hub-close");
    if (hubBtn) {
      hubBtn.addEventListener("click", function () {
        const isOpen = drawer.classList.toggle("open");
        hubBtn.innerHTML = isOpen ? "🎮 Trò Chơi &amp; Kho Học ▴" : "🎮 Trò Chơi &amp; Kho Học ▾";
      });
    }
    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        drawer.classList.remove("open");
        if (hubBtn) hubBtn.innerHTML = "🎮 Trò Chơi &amp; Kho Học ▾";
      });
    }
    drawer.addEventListener("click", function (ev) {
      const a = ev.target.closest("a.kv5-hub-card");
      if (!a) return;
      drawer.classList.remove("open");
      if (hubBtn) hubBtn.innerHTML = "🎮 Trò Chơi &amp; Kho Học ▾";
      const h = a.getAttribute("href") || "";
      if (h.startsWith("#") && typeof window.applyRoute === "function") {
        ev.preventDefault();
        window.location.hash = h;
        window.applyRoute();
        const sec = document.getElementById("sec-" + h.slice(1));
        if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    nav.addEventListener("click", function (ev) {
      const a = ev.target.closest("a.kv5-nav-btn");
      if (!a) return;
      const h = a.getAttribute("href") || "";
      if (h.startsWith("#") && typeof window.applyRoute === "function") {
        ev.preventDefault();
        window.location.hash = h;
        window.applyRoute();
        const sec = document.getElementById("sec-" + h.slice(1));
        if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    const pwaNavBtn = document.getElementById("kv5-btn-pwa");
    if (pwaNavBtn) {
      if (isStandaloneMode()) {
        pwaNavBtn.style.display = "none";
      } else {
        pwaNavBtn.addEventListener("click", function () {
          handlePwaButtonClick();
        });
      }
    }
  }

  // =========================================================================
  // 2. PWA SERVICE WORKER & ON-DEMAND 1-TAP / SMART IOS-ZALO INSTALL
  // =========================================================================
  function isStandaloneMode() {
    try {
      return (
        window.matchMedia("(display-mode: standalone)").matches ||
        window.navigator.standalone === true
      );
    } catch (e) {
      return false;
    }
  }

  function isIOSDevice() {
    const ua = navigator.userAgent || "";
    const iOSUA = /iPad|iPhone|iPod/i.test(ua);
    const iPadOS = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
    return iOSUA || iPadOS;
  }

  function isInAppBrowser() {
    const ua = navigator.userAgent || "";
    return /Zalo|FBAN|FBAV|FB_IAB|Messenger|Instagram|Line/i.test(ua);
  }

  function getIconPath(name) {
    const isBetaPath = window.location.pathname.indexOf("/beta/") !== -1;
    return (isBetaPath ? "/beta/" : "/") + name;
  }

  function copyLinkFallback(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.cssText = "position:fixed;opacity:0;";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch (e) {}
        ta.remove();
      });
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.cssText = "position:fixed;opacity:0;";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    ta.remove();
    return Promise.resolve();
  }

  function closePwaSheet() {
    const bd = document.getElementById("kv4-pwa-backdrop");
    if (bd) bd.classList.remove("show");
  }

  function showPwaSheet(mode) {
    let bd = document.getElementById("kv4-pwa-backdrop");
    if (!bd) {
      bd = document.createElement("div");
      bd.id = "kv4-pwa-backdrop";
      bd.setAttribute("role", "dialog");
      bd.setAttribute("aria-modal", "true");
      bd.addEventListener("click", function (ev) {
        if (ev.target === bd) closePwaSheet();
      });
      document.body.appendChild(bd);
    }

    const iconUrl = getIconPath(mode === "ios-safari" || mode === "ios-inapp" ? "apple-touch-icon.png" : "icon-192.png");
    const isCenter = mode !== "ios-safari";
    bd.classList.toggle("center-mode", isCenter);

    if (mode === "ios-inapp") {
      bd.innerHTML =
        '<div class="kv5-pwa-sheet" data-pwa-sheet="ios-inapp">' +
        '<div class="kv5-pwa-top">' +
        '<img class="kv5-pwa-icon" src="' + iconUrl + '" alt="TA Tiểu Học">' +
        '<div class="kv5-pwa-title">📲 Mở Bằng Safari Để Cài App</div>' +
        '<button type="button" class="kv5-pwa-close" id="kv5-pwa-x" aria-label="Đóng">✕</button>' +
        "</div>" +
        '<div class="kv5-pwa-desc">Bạn đang mở trong trình duyệt mini của <b>Zalo / Facebook</b> nên chưa tạo được App. Hãy thao tác nhanh:</div>' +
        '<div class="kv5-pwa-steps">' +
        '<div class="kv5-pwa-step">1️⃣ Bấm dấu <b>•••</b> ở góc trên phải ➔ chọn <b>Mở bằng trình duyệt Safari</b></div>' +
        '<div class="kv5-pwa-step">2️⃣ Hoặc bấm nút bên dưới để sao chép link rồi dán vào Safari:</div>' +
        "</div>" +
        '<button type="button" class="kv5-pwa-copy-btn" id="kv5-pwa-copy">📋 Copy Link Mở Safari</button>' +
        "</div>";
    } else if (mode === "ios-safari") {
      const ARROW_SVG =
        '<svg viewBox="0 0 36 36" width="34" height="34" fill="none">' +
        '<path d="M18 4v22M9 19l9 10 9-10" stroke="#0284c7" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      bd.innerHTML =
        '<div class="kv5-pwa-sheet" data-pwa-sheet="ios-safari">' +
        '<div class="kv5-pwa-top">' +
        '<img class="kv5-pwa-icon" src="' + iconUrl + '" alt="TA Tiểu Học">' +
        '<div class="kv5-pwa-title">📲 Cài App Trong 2 Giây (Safari)</div>' +
        '<button type="button" class="kv5-pwa-close" id="kv5-pwa-x" aria-label="Đóng">✕</button>' +
        "</div>" +
        '<div class="kv5-pwa-steps">' +
        '<div class="kv5-pwa-step">1️⃣ Bấm biểu tượng <b>Chia sẻ</b> ' + IOS_SHARE_SVG + " ở thanh dưới màn hình</div>" +
        '<div class="kv5-pwa-step">2️⃣ Chọn <b>Thêm vào Màn hình chính</b> ' + IOS_ADD_SVG + " ➔ bấm <b>Thêm</b></div>" +
        "</div>" +
        '<div class="kv5-ios-arrow-wrap"><span>Bấm biểu tượng Chia sẻ ' + IOS_SHARE_SVG + ' ngay bên dưới</span><span class="kv5-ios-arrow" id="kv5-ios-bounce-arrow">' + ARROW_SVG + "</span></div>" +
        "</div>";
    } else if (mode === "android-inapp") {
      bd.innerHTML =
        '<div class="kv5-pwa-sheet" data-pwa-sheet="android-inapp">' +
        '<div class="kv5-pwa-top">' +
        '<img class="kv5-pwa-icon" src="' + iconUrl + '" alt="TA Tiểu Học">' +
        '<div class="kv5-pwa-title">📲 Mở Bằng Chrome Để Cài App</div>' +
        '<button type="button" class="kv5-pwa-close" id="kv5-pwa-x" aria-label="Đóng">✕</button>' +
        "</div>" +
        '<div class="kv5-pwa-desc">Bạn đang mở trong <b>Zalo / Facebook</b>. Hãy bấm dấu <b>⋮ / •••</b> góc trên ➔ chọn <b>Mở bằng Chrome</b> để cài App 1 chạm!</div>' +
        '<button type="button" class="kv5-pwa-copy-btn" id="kv5-pwa-copy">📋 Copy Link Mở Chrome</button>' +
        "</div>";
    } else {
      bd.innerHTML =
        '<div class="kv5-pwa-sheet" data-pwa-sheet="fallback">' +
        '<div class="kv5-pwa-top">' +
        '<img class="kv5-pwa-icon" src="' + iconUrl + '" alt="TA Tiểu Học">' +
        '<div class="kv5-pwa-title">📲 Cài App Tiếng Anh Tiểu Học 365</div>' +
        '<button type="button" class="kv5-pwa-close" id="kv5-pwa-x" aria-label="Đóng">✕</button>' +
        "</div>" +
        '<div class="kv5-pwa-desc">Bấm biểu tượng <b>Cài đặt (⊕)</b> trên thanh địa chỉ hoặc menu <b>⋮</b> góc trên phải ➔ chọn <b>Cài đặt ứng dụng / Thêm vào Màn hình chính</b>!</div>' +
        "</div>";
    }

    bd.classList.add("show");
    const xBtn = document.getElementById("kv5-pwa-x");
    if (xBtn) xBtn.addEventListener("click", closePwaSheet);

    const cpBtn = document.getElementById("kv5-pwa-copy");
    if (cpBtn) {
      cpBtn.addEventListener("click", function () {
        copyLinkFallback(window.location.href).then(function () {
          cpBtn.textContent = "✅ Đã Copy Link! Hãy dán vào trình duyệt";
          cpBtn.style.background = "linear-gradient(180deg,#58cc02,#46a302)";
          cpBtn.style.borderBottomColor = "#3c9400";
        });
      });
    }
  }

  async function handlePwaButtonClick() {
    if (isStandaloneMode()) {
      showMascotMessage("✅ App Tiếng Anh Tiểu Học 365 đã được cài trên màn hình chính rồi bé ơi!", false);
      return;
    }
    // 1. Android Chrome/Edge & Desktop Chrome/Edge: TRUE 1-TAP NATIVE INSTALL DIALOG!
    if (deferredInstallPrompt) {
      try {
        deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        if (choice && choice.outcome === "accepted") {
          showMascotMessage("🎉 Tuyệt vời! App Tiếng Anh Tiểu Học 365 đã được đưa ra màn hình chính!", false);
          const navBtn = document.getElementById("kv5-btn-pwa");
          if (navBtn) navBtn.style.display = "none";
        }
        deferredInstallPrompt = null;
        return;
      } catch (e) {}
    }
    // 2. iOS (iPhone / iPad): Zalo/Facebook in-app vs Safari 2-second arrow guide
    if (isIOSDevice()) {
      showPwaSheet(isInAppBrowser() ? "ios-inapp" : "ios-safari");
      return;
    }
    // 3. Android in-app (Zalo/FB) vs fallback Chrome/Edge guide
    if (isInAppBrowser()) {
      showPwaSheet("android-inapp");
      return;
    }
    showPwaSheet("fallback");
  }

  function initPWA() {
    if ("serviceWorker" in navigator && /^https?:$/i.test(window.location.protocol)) {
      window.addEventListener("load", function () {
        navigator.serviceWorker.register("/sw.js").catch(function () {});
      });
    }

    // Store native install prompt silently (DO NOT pop any banner automatically on load!)
    window.addEventListener("beforeinstallprompt", function (e) {
      e.preventDefault();
      deferredInstallPrompt = e;
    });

    window.addEventListener("appinstalled", function () {
      deferredInstallPrompt = null;
      closePwaSheet();
      const navBtn = document.getElementById("kv5-btn-pwa");
      if (navBtn) navBtn.style.display = "none";
    });
  }

  // =========================================================================
  // 3. MASCOT & COMBO ENGINE
  // =========================================================================
  function ensureMascot() {
    if (document.getElementById("kv4-mascot-wrap")) return;
    const wrap = document.createElement("div");
    wrap.id = "kv4-mascot-wrap";
    wrap.innerHTML =
      '<div id="kv4-mascot-bubble" role="status" aria-live="polite"></div>' +
      '<button type="button" id="kv4-mascot-btn" title="Bấm vào Cú Bông để nhận lời động viên!" aria-label="Linh vật Cú Bông">' +
      OWL_SVG +
      "</button>";
    document.body.appendChild(wrap);

    const btn = document.getElementById("kv4-mascot-btn");
    btn.addEventListener("click", function () {
      const tip = TIP_LINES[Math.floor(Math.random() * TIP_LINES.length)];
      showMascotMessage(tip, false);
    });
  }

  function showMascotMessage(msg, isEncourage) {
    ensureMascot();
    const bubble = document.getElementById("kv4-mascot-bubble");
    const btn = document.getElementById("kv4-mascot-btn");
    if (!bubble || !btn) return;
    bubble.textContent = msg;
    bubble.classList.toggle("encourage", !!isEncourage);
    bubble.classList.add("show");
    btn.classList.remove("cheer");
    void btn.offsetWidth;
    btn.classList.add("cheer");
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(function () {
      bubble.classList.remove("show");
    }, 4500);
  }

  function ensureComboPill() {
    if (document.getElementById("kv4-combo-pill")) return;
    const pill = document.createElement("div");
    pill.id = "kv4-combo-pill";
    document.body.appendChild(pill);
  }

  function showComboBadge(streak) {
    ensureComboPill();
    const pill = document.getElementById("kv4-combo-pill");
    if (!pill) return;
    if (streak < 2) {
      pill.classList.remove("pop", "mega");
      pill.style.display = "none";
      return;
    }
    let label = "✨ Combo x" + streak + "!";
    let isMega = false;
    if (streak >= 5) {
      label = "⚡ Combo x" + streak + "! SIÊU ĐỈNH!";
      isMega = true;
    } else if (streak >= 3) {
      label = "🔥 Combo x" + streak + "!";
    }
    pill.textContent = label;
    pill.classList.toggle("mega", isMega);
    pill.style.display = "inline-flex";
    pill.classList.remove("pop");
    void pill.offsetWidth;
    pill.classList.add("pop");
    clearTimeout(comboTimer);
    comboTimer = setTimeout(function () {
      pill.style.display = "none";
    }, 3800);
  }

  function burstSparkles(count) {
    const cols = ["#58cc02", "#1cb0f6", "#ff9600", "#ce82ff", "#ffc800", "#ff4b4b"];
    const n = count || 26;
    for (let i = 0; i < n; i++) {
      const d = document.createElement("div");
      d.style.cssText =
        "position:fixed;width:11px;height:11px;border-radius:50%;pointer-events:none;z-index:99999;left:50%;top:42%;background:" +
        cols[i % cols.length];
      document.body.appendChild(d);
      const a = Math.random() * Math.PI * 2;
      const r = 80 + Math.random() * 210;
      if (d.animate) {
        d.animate(
          [
            { transform: "translate(0,0) scale(1.1)", opacity: 1 },
            {
              transform: "translate(" + Math.cos(a) * r + "px," + (Math.sin(a) * r + 50) + "px) scale(0.2)",
              opacity: 0
            }
          ],
          { duration: 1150, easing: "ease-out" }
        ).onfinish = function () {
          d.remove();
        };
      } else {
        setTimeout(function () {
          d.remove();
        }, 900);
      }
    }
  }

  // =========================================================================
  // 4. 3 DAILY QUESTS + TREASURE CHEST (+50⭐)
  // =========================================================================
  function renderDailyQuests() {
    const box = document.getElementById("kv4-daily-quests");
    if (!box) return;
    const q = loadQuests();
    const isHome = document.body.classList.contains("page-index");
    const items = [
      {
        ico: "📝",
        title: "Làm 1 đề thi / 3 câu Xếp Câu",
        reward: "+20⭐",
        href: isHome ? "#exam" : "mau-cau-tieu-hoc.html#ord",
        cur: Math.min(q.examsOrOrd || 0, 3),
        max: 3,
        color: "#58cc02"
      },
      {
        ico: "🎧",
        title: "Thắng 2 ván Nghe Bắt Hình / Trò chơi",
        reward: "+15⭐",
        href: isHome ? "#sq" : "index.html#sq",
        cur: Math.min(q.games || 0, 2),
        max: 2,
        color: "#1cb0f6"
      },
      {
        ico: "🎙️",
        title: "Luyện nghe / đọc 5 từ AI",
        reward: "+15⭐",
        href: "luyen-noi-ai.html",
        cur: Math.min(q.listens || 0, 5),
        max: 5,
        color: "#ff9600"
      }
    ];
    const doneCnt = items.filter((it) => it.cur >= it.max).length;
    const allDone = doneCnt === 3;

    let chestCls = "kv4-chest-btn";
    let chestTxt = "Rương Quà +50⭐<br><span style='font-size:11px;font-weight:700;'>Đạt " + doneCnt + "/3 nhiệm vụ</span>";
    if (q.claimed) {
      chestCls += " claimed";
      chestTxt = "✅ Đã Mở Rương!<br><span style='font-size:11px;font-weight:700;'>+50⭐ hôm nay</span>";
    } else if (allDone) {
      chestCls += " ready";
      chestTxt = "🎁 MỞ RƯƠNG!<br><span style='font-size:11px;font-weight:800;'>Nhận ngay +50⭐</span>";
    }

    box.innerHTML =
      '<div class="kv4-dq-head">' +
      '<div class="kv4-dq-title">🎯 3 Nhiệm Vụ Hàng Ngày <span class="kv4-dq-count">' +
      doneCnt +
      "/3 hoàn thành</span></div>" +
      '<div style="font-size:12px;font-weight:800;color:#b45309;">Hoàn thành cả 3 để mở Rương Quà +50⭐!</div>' +
      "</div>" +
      '<div class="kv4-dq-body">' +
      '<div class="kv4-dq-list">' +
      items
        .map((it) => {
          const pct = Math.round((it.cur / it.max) * 100);
          const isD = it.cur >= it.max;
          return (
            '<a class="kv4-q-item ' +
            (isD ? "done" : "") +
            '" href="' +
            it.href +
            '">' +
            '<div class="kv4-q-top"><span>' +
            it.ico +
            " " +
            it.title +
            '</span><span class="kv4-q-reward">' +
            (isD ? "✅ Xong" : it.reward) +
            "</span></div>" +
            '<div style="display:flex;align-items:center;gap:6px;">' +
            '<div class="kv4-q-bar-bg" style="flex:1;"><div class="kv4-q-bar-fill" style="width:' +
            pct +
            "%;background:" +
            it.color +
            ';"></div></div>' +
            '<span style="font-size:11px;font-weight:900;color:' +
            (isD ? "#16a34a" : "#64748b") +
            ';">' +
            it.cur +
            "/" +
            it.max +
            "</span></div></a>"
          );
        })
        .join("") +
      "</div>" +
      '<button type="button" class="' +
      chestCls +
      '" id="kv4-open-chest-btn">' +
      CHEST_SVG +
      "<span>" +
      chestTxt +
      "</span></button>" +
      "</div>";

    box.querySelectorAll("a.kv4-q-item").forEach((a) => {
      a.addEventListener("click", function (ev) {
        const h = a.getAttribute("href") || "";
        if (h.startsWith("#") && typeof window.applyRoute === "function") {
          ev.preventDefault();
          window.location.hash = h;
          window.applyRoute();
          const sec = document.getElementById("sec-" + h.slice(1));
          if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });

    const chestBtn = document.getElementById("kv4-open-chest-btn");
    if (chestBtn) {
      chestBtn.addEventListener("click", function () {
        const curQ = loadQuests();
        const cDone =
          ((curQ.examsOrOrd || 0) >= 3 ? 1 : 0) +
          ((curQ.games || 0) >= 2 ? 1 : 0) +
          ((curQ.listens || 0) >= 5 ? 1 : 0);
        if (curQ.claimed) {
          showMascotMessage("Bé đã mở Rương Quà hôm nay rồi! Ngày mai quay lại nhận rương mới nhé! 🎁", false);
          return;
        }
        if (cDone < 3) {
          showMascotMessage("Cố lên bé ơi! Chỉ cần hoàn thành đủ 3/3 nhiệm vụ là mở được Rương Quà +50⭐ ngay! 🗝️", true);
          return;
        }
        curQ.claimed = true;
        saveQuests(curQ);
        awardBonusPoints(50);
        burstSparkles(42);
        if (typeof window.playFx === "function") {
          try { window.playFx(true); } catch (e) {}
        } else if (typeof window.celebrate === "function") {
          try { window.celebrate(); } catch (e) {}
        }
        showMascotMessage("🎉 WOOHOO! Bé đã mở Rương Quà Thưởng nhận +50⭐ siêu to khổng lồ! 🎁🏆", false);
        renderDailyQuests();
        refreshProfileBadges();
      });
    }
  }

  function awardBonusPoints(pts) {
    try {
      if (typeof window.addScore === "function") {
        window.addScore(pts);
      } else {
        const next = getCurrentScore() + pts;
        if (typeof window.totalScore === "number") window.totalScore = next;
        localStorage.setItem("tath365_score", String(next));
        document.querySelectorAll(".tot-sc, #tot-sc, #tot-sc-ord").forEach((el) => (el.textContent = next));
        if (typeof window.syncCloudScore === "function") window.syncCloudScore(pts);
      }
    } catch (e) {}
  }

  function mountDailyQuests() {
    if (document.getElementById("kv4-daily-quests")) {
      renderDailyQuests();
      return;
    }
    const wrap = document.querySelector(".wrap");
    if (!wrap) return;
    const isHome = document.body.classList.contains("page-index");
    const isPatterns = document.body.classList.contains("page-mau-cau-tieu-hoc");
    const isSpeak = document.body.classList.contains("page-luyen-noi-ai");
    if (!isHome && !isPatterns && !isSpeak) return;

    const el = document.createElement("section");
    el.id = "kv4-daily-quests";
    el.setAttribute("aria-label", "3 Nhiệm Vụ Hàng Ngày");
    wrap.insertBefore(el, wrap.firstChild);
    renderDailyQuests();
  }

  // =========================================================================
  // 5. ILLUSTRATED 3D GAME MODE SHOWCASE CARDS (HOME PAGE)
  // =========================================================================
  function mountModeCards() {
    if (!document.body.classList.contains("page-index")) return;
    if (document.getElementById("kv4-mode-cards")) return;
    const wrap = document.querySelector(".wrap");
    if (!wrap) return;

    const modes = [
      {
        id: "exam",
        href: "#exam",
        name: "Đề Thi 5 Kỹ Năng",
        sub: "Lớp 1–5 chuẩn SGK",
        bg: "#eff6ff",
        bd: "#1cb0f6",
        dark: "#1899d6",
        svg: '<svg viewBox="0 0 48 48"><rect x="7" y="5" width="30" height="38" rx="6" fill="#1cb0f6"/><path d="M14 15h16M14 23h16M14 31h10" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><circle cx="36" cy="34" r="9" fill="#58cc02"/><path d="M32 34l3 3 5-6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>'
      },
      {
        id: "ord",
        href: "mau-cau-tieu-hoc.html#ord",
        name: "Xếp Câu Siêu Tốc",
        sub: "Ghép thẻ thành câu",
        hot: "HOT",
        bg: "#f0fdf4",
        bd: "#58cc02",
        dark: "#46a302",
        svg: '<svg viewBox="0 0 48 48"><rect x="4" y="14" width="17" height="14" rx="5" fill="#58cc02"/><rect x="25" y="14" width="19" height="14" rx="5" fill="#1cb0f6"/><rect x="11" y="31" width="26" height="11" rx="5" fill="#ff9600"/><path d="M9 21h7M30 21h9M17 36.5h14" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/></svg>'
      },
      {
        id: "game",
        href: "mau-cau-tieu-hoc.html#game",
        name: "Ghép Hỏi & Đáp",
        sub: "Phản xạ giao tiếp",
        bg: "#faf5ff",
        bd: "#ce82ff",
        dark: "#a855f7",
        svg: '<svg viewBox="0 0 48 48"><rect x="5" y="7" width="26" height="17" rx="8" fill="#ce82ff"/><rect x="17" y="25" width="26" height="17" rx="8" fill="#1cb0f6"/><circle cx="13" cy="15.5" r="2.2" fill="#fff"/><circle cx="19" cy="15.5" r="2.2" fill="#fff"/><circle cx="25" cy="15.5" r="2.2" fill="#fff"/><path d="M24 33.5h12" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>'
      },
      {
        id: "sq",
        href: "#sq",
        name: "Nghe Bắt Hình",
        sub: "Luyện tai nhạy bén",
        bg: "#fff7ed",
        bd: "#ff9600",
        dark: "#d97706",
        svg: '<svg viewBox="0 0 48 48"><path d="M10 26a14 14 0 0 1 28 0" stroke="#ff9600" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="6" y="24" width="9" height="15" rx="4.5" fill="#1cb0f6"/><rect x="33" y="24" width="9" height="15" rx="4.5" fill="#1cb0f6"/><circle cx="24" cy="31" r="6" fill="#ffc800"/></svg>'
      },
      {
        id: "mm",
        href: "#mm",
        name: "Lật Thẻ Nối Từ",
        sub: "Luyện trí nhớ siêu đỉnh",
        bg: "#ecfeff",
        bd: "#06b6d4",
        dark: "#0891b2",
        svg: '<svg viewBox="0 0 48 48"><rect x="5" y="10" width="18" height="28" rx="5" fill="#1cb0f6"/><rect x="25" y="10" width="18" height="28" rx="5" fill="#ff9600"/><circle cx="14" cy="24" r="5" fill="#fef08a"/><path d="M31 21h6M31 27h6" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>'
      },
      {
        id: "puz",
        href: "#puz",
        name: "Ghép Chữ Thông Minh",
        sub: "Đánh vần nhớ từ lâu",
        bg: "#fefce8",
        bd: "#facc15",
        dark: "#ca8a04",
        svg: '<svg viewBox="0 0 48 48"><rect x="6" y="8" width="16" height="16" rx="4" fill="#ffc800"/><rect x="26" y="8" width="16" height="16" rx="4" fill="#58cc02"/><rect x="16" y="26" width="16" height="16" rx="4" fill="#ce82ff"/><text x="14" y="20" font-size="11" font-weight="900" fill="#78350f" text-anchor="middle">A</text><text x="34" y="20" font-size="11" font-weight="900" fill="#fff" text-anchor="middle">B</text><text x="24" y="38" font-size="11" font-weight="900" fill="#fff" text-anchor="middle">C</text></svg>'
      },
      {
        id: "fc",
        href: "#fc",
        name: "Thẻ Từ Vựng 3D",
        sub: "Lật thẻ học nhanh",
        bg: "#fdf2f8",
        bd: "#ec4899",
        dark: "#be185d",
        svg: '<svg viewBox="0 0 48 48"><rect x="7" y="11" width="24" height="30" rx="5" fill="#ce82ff"/><rect x="18" y="7" width="24" height="30" rx="5" fill="#f472b6"/><circle cx="30" cy="20" r="6" fill="#fef08a"/><path d="M23 30h14" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>'
      },
      {
        id: "speak",
        href: "luyen-noi-ai.html",
        name: "Luyện Nói AI",
        sub: "Chấm điểm phát âm",
        hot: "AI",
        bg: "#f0fdfa",
        bd: "#14b8a6",
        dark: "#0f766e",
        svg: '<svg viewBox="0 0 48 48"><rect x="17" y="6" width="14" height="22" rx="7" fill="#58cc02"/><path d="M11 22a13 13 0 0 0 26 0M24 35v7M16 42h16" stroke="#14b8a6" stroke-width="3.8" stroke-linecap="round" fill="none"/></svg>'
      }
    ];

    const sec = document.createElement("section");
    sec.id = "kv4-mode-cards";
    sec.setAttribute("aria-label", "Thế Giới Trò Chơi & Luyện Tập");
    sec.innerHTML =
      '<div class="kv4-mc-head">' +
      '<div class="kv4-mc-title">🎮 Thế Giới Trò Chơi &amp; Luyện Tập</div>' +
      '<button type="button" class="kv4-mc-toggle" id="kv4-mc-toggle-btn">Thu gọn ▴</button>' +
      "</div>" +
      '<div class="kv4-mc-grid" id="kv4-mc-grid">' +
      modes
        .map(
          (m) =>
            '<a class="kv4-mc-card" data-mode-id="' +
            m.id +
            '" href="' +
            m.href +
            '" style="--mc-bg:' +
            m.bg +
            ";--mc-bd:" +
            m.bd +
            ";--mc-dark:" +
            m.dark +
            ';">' +
            (m.hot ? '<span class="kv4-mc-hot">' + m.hot + "</span>" : "") +
            '<div class="kv4-mc-ico">' +
            m.svg +
            "</div>" +
            '<div class="kv4-mc-name">' +
            m.name +
            "</div>" +
            '<div class="kv4-mc-sub">' +
            m.sub +
            "</div>" +
            "</a>"
        )
        .join("") +
      "</div>";

    const dq = document.getElementById("kv4-daily-quests");
    if (dq && dq.nextSibling) {
      wrap.insertBefore(sec, dq.nextSibling);
    } else {
      wrap.insertBefore(sec, wrap.firstChild);
    }

    const tBtn = document.getElementById("kv4-mc-toggle-btn");
    const grid = document.getElementById("kv4-mc-grid");
    if (tBtn && grid) {
      tBtn.addEventListener("click", function () {
        const hidden = grid.style.display === "none";
        grid.style.display = hidden ? "" : "none";
        tBtn.textContent = hidden ? "Thu gọn ▴" : "Mở rộng ▾";
      });
    }

    sec.addEventListener("click", function (ev) {
      const a = ev.target.closest("a.kv4-mc-card");
      if (!a) return;
      const href = a.getAttribute("href") || "";
      if (href.startsWith("#")) {
        const key = href.slice(1);
        if (document.getElementById("sec-" + key)) {
          ev.preventDefault();
          window.location.hash = href;
          if (typeof window.applyRoute === "function") window.applyRoute();
          highlightActiveModeCard(key);
          const target = document.getElementById("sec-" + key);
          if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    });

    highlightActiveModeCard((window.location.hash || "#exam").replace("#", "").split("&")[0].split("?")[0] || "exam");
    window.addEventListener("hashchange", function () {
      const k = (window.location.hash || "#exam").replace("#", "").split("&")[0].split("?")[0] || "exam";
      highlightActiveModeCard(k);
    });
  }

  function highlightActiveModeCard(key) {
    document.querySelectorAll("#kv4-mode-cards .kv4-mc-card").forEach((c) => {
      c.classList.toggle("active-mode", c.dataset.modeId === key);
    });
  }

  // ---- Profile Bar Badge Attachment ----
  function refreshProfileBadges() {
    const activeChip = document.querySelector("#prof-bar .prof-chip.active");
    if (!activeChip) return;
    const old = activeChip.querySelector(".kv4-prof-emo");
    if (old) old.remove();
    const earned = getEarnedBadges();
    if (earned.length) {
      const sp = document.createElement("span");
      sp.className = "kv4-prof-emo";
      sp.style.marginLeft = "4px";
      sp.title = earned.map((b) => b.name).join(" • ");
      sp.textContent = earned
        .slice(0, 3)
        .map((b) => b.emo)
        .join("");
      activeChip.appendChild(sp);
    }
  }

  // ---- Public API ----
  window.KidsV4 = {
    BADGES: CUTE_BADGES,
    getEarnedBadges: getEarnedBadges,
    renderBadgePillsHtml: renderBadgePillsHtml,
    refreshDailyQuests: renderDailyQuests,
    refreshProfileBadges: refreshProfileBadges,
    triggerInstall: handlePwaButtonClick,
    closePwaSheet: closePwaSheet,
    praise: function (customMsg) {
      const line = customMsg || PRAISE_LINES[Math.floor(Math.random() * PRAISE_LINES.length)];
      showMascotMessage(line, false);
    },
    encourage: function (customMsg) {
      const line = customMsg || ENCOURAGE_LINES[Math.floor(Math.random() * ENCOURAGE_LINES.length)];
      showMascotMessage(line, true);
    },
    recordQuest: function (kind, amount) {
      const inc = typeof amount === "number" ? amount : 1;
      const q = loadQuests();
      const st = loadStats();
      if (kind === "exam") {
        q.examsOrOrd = Math.max(q.examsOrOrd || 0, 3);
        q.games = (q.games || 0) + 1;
        st.exams += inc;
      } else if (kind === "ord" || kind === "vocab") {
        q.examsOrOrd = (q.examsOrOrd || 0) + inc;
        q.games = (q.games || 0) + inc;
        st.games += inc;
        st.vocab += inc;
      } else if (kind === "game") {
        q.games = (q.games || 0) + inc;
        st.games += inc;
      } else if (kind === "listen" || kind === "speak") {
        q.listens = (q.listens || 0) + inc;
        st.listens += inc;
      } else if (kind === "points") {
        q.points = (q.points || 0) + inc;
      }
      saveQuests(q);
      saveStats(st);
      renderDailyQuests();
      refreshProfileBadges();
    },
    onCorrect: function (opts) {
      const o = opts || {};
      comboCount += 1;
      const st = loadStats();
      if (comboCount > st.bestCombo) {
        st.bestCombo = comboCount;
        saveStats(st);
      }
      showComboBadge(comboCount);

      if (o.type === "exam") {
        this.recordQuest("exam", 1);
      } else if (o.type === "ord" || o.type === "vocab" || o.type === "puz") {
        this.recordQuest("ord", 1);
      } else if (o.type === "speak") {
        this.recordQuest("speak", 1);
      } else {
        this.recordQuest("game", 1);
      }
      if (o.pts && o.pts > 0) {
        this.recordQuest("points", o.pts);
      }

      if (comboCount >= 5) {
        burstSparkles(34);
        this.praise("⚡ SIÊU ĐỈNH! Chuỗi Combo x" + comboCount + "! Bé là thiên tài tiếng Anh! 🏆");
      } else if (comboCount >= 3) {
        burstSparkles(20);
        this.praise("🔥 Tuyệt vời! Chuỗi Combo x" + comboCount + " liên tiếp rồi bé ơi! 🌟");
      } else {
        this.praise(o.msg);
      }
      return comboCount;
    },
    onWrong: function (msg) {
      comboCount = 0;
      showComboBadge(0);
      this.encourage(msg);
    },
    getCombo: function () {
      return comboCount;
    }
  };

  function hookSpeechForQuests() {
    if (typeof window.spk === "function" && !window.spk._kv4Wrapped) {
      const origSpk = window.spk;
      const wrapped = function (t) {
        try {
          if (t && !/^try again/i.test(String(t).trim())) {
            window.KidsV4.recordQuest("listen", 1);
          }
        } catch (e) {}
        return origSpk.apply(this, arguments);
      };
      wrapped._kv4Wrapped = true;
      window.spk = wrapped;
    }
  }

  function initAll() {
    mountCompactNavbar();
    initPWA();
    mountDailyQuests();
    mountModeCards();
    ensureMascot();
    ensureComboPill();
    hookSpeechForQuests();
    setTimeout(hookSpeechForQuests, 500);
    setTimeout(refreshProfileBadges, 250);

    try {
      if (!sessionStorage.getItem("kv4_greeted")) {
        sessionStorage.setItem("kv4_greeted", "1");
        setTimeout(function () {
          showMascotMessage("Chào bé! Cú Bông 🦉 chúc bé học thật vui và đạt thật nhiều điểm 10 nhé! 🌟", false);
        }, 900);
      }
    } catch (e) {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
})();
