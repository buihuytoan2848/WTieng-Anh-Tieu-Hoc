/* ==========================================================================
   TIENGANHTIEUHOC365.COM - KIDS V4 GAMIFICATION, MASCOT, DAILY QUESTS & BADGES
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
    "Chào bé! Mình là Cú Bông 🦉. Hoàn thành 3 Nhiệm Vụ Hôm Nay để mở Rương Quà +50 điểm nhé!",
    "Mẹo hay: Bấm nút 🔊 Nghe mẫu nhiều lần sẽ giúp bé mở khóa huy hiệu Quán Quân Nghe Hiểu đó!",
    "Trả lời đúng 3 câu liên tiếp sẽ kích hoạt chuỗi 🔥 Combo cực ngầu luôn!",
    "Bé nhớ thử trò chơi 🧩 Xếp Câu và 🎧 Nghe Bắt Hình để thu thập thật nhiều điểm nhé!"
  ];

  const CUTE_BADGES = [
    {
      id: "busy_bee",
      emo: "🐝",
      name: "Ong Chăm Chỉ",
      pillCls: "",
      desc: "Tích lũy ≥ 30 điểm hoặc hoàn thành 1 ván học/trò chơi",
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
      desc: "Bấm luyện nghe ≥ 5 lần hoặc đạt ≥ 200 điểm",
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
    const def = { games: 0, listens: 0, points: 0, claimed: false };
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

  let bubbleTimer = null;
  let comboCount = 0;
  let comboTimer = null;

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

  // ---- Daily Quests UI ----
  function renderDailyQuests() {
    const box = document.getElementById("kv4-daily-quests");
    if (!box) return;
    const q = loadQuests();
    const items = [
      { ico: "🧩", title: "Hoàn thành 3 câu trò chơi", cur: Math.min(q.games, 3), max: 3, color: "#58cc02" },
      { ico: "🎧", title: "Luyện nghe mẫu 5 lần", cur: Math.min(q.listens, 5), max: 5, color: "#1cb0f6" },
      { ico: "⭐", title: "Tích lũy 30 điểm hôm nay", cur: Math.min(q.points, 30), max: 30, color: "#ff9600" }
    ];
    const doneCnt = items.filter((it) => it.cur >= it.max).length;
    const allDone = doneCnt === 3;

    let chestCls = "kv4-chest-btn";
    let chestTxt = "Rương Quà +50đ<br><span style='font-size:11px;font-weight:700;'>Đạt " + doneCnt + "/3 nhiệm vụ</span>";
    if (q.claimed) {
      chestCls += " claimed";
      chestTxt = "✅ Đã Mở Rương!<br><span style='font-size:11px;font-weight:700;'>+50đ hôm nay</span>";
    } else if (allDone) {
      chestCls += " ready";
      chestTxt = "🎁 MỞ RƯƠNG!<br><span style='font-size:11px;font-weight:800;'>Nhận ngay +50đ</span>";
    }

    box.innerHTML =
      '<div class="kv4-dq-head">' +
      '<div class="kv4-dq-title">🎯 3 Nhiệm Vụ Hôm Nay <span class="kv4-dq-count">' +
      doneCnt +
      "/3 hoàn thành</span></div>" +
      '<div style="font-size:12px;font-weight:800;color:#b45309;">Hoàn thành cả 3 để mở Rương Quà!</div>' +
      "</div>" +
      '<div class="kv4-dq-body">' +
      '<div class="kv4-dq-list">' +
      items
        .map((it) => {
          const pct = Math.round((it.cur / it.max) * 100);
          const isD = it.cur >= it.max;
          return (
            '<div class="kv4-q-item ' +
            (isD ? "done" : "") +
            '">' +
            '<div class="kv4-q-top"><span>' +
            it.ico +
            " " +
            it.title +
            '</span><span style="color:' +
            (isD ? "#16a34a" : "#475569") +
            ';">' +
            (isD ? "✅" : it.cur + "/" + it.max) +
            "</span></div>" +
            '<div class="kv4-q-bar-bg"><div class="kv4-q-bar-fill" style="width:' +
            pct +
            "%;background:" +
            it.color +
            ';"></div></div>' +
            "</div>"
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

    const chestBtn = document.getElementById("kv4-open-chest-btn");
    if (chestBtn) {
      chestBtn.addEventListener("click", function () {
        const curQ = loadQuests();
        const cDone =
          (curQ.games >= 3 ? 1 : 0) + (curQ.listens >= 5 ? 1 : 0) + (curQ.points >= 30 ? 1 : 0);
        if (curQ.claimed) {
          showMascotMessage("Bé đã mở Rương Quà hôm nay rồi! Ngày mai quay lại nhận rương mới nhé! 🎁", false);
          return;
        }
        if (cDone < 3) {
          showMascotMessage("Cố lên bé ơi! Chỉ cần hoàn thành đủ 3/3 nhiệm vụ là mở được Rương Quà +50 điểm ngay! 🗝️", true);
          return;
        }
        curQ.claimed = true;
        saveQuests(curQ);
        awardBonusPoints(50);
        burstSparkles(42);
        if (typeof window.playFx === "function") {
          try {
            window.playFx(true);
          } catch (e) {}
        } else if (typeof window.celebrate === "function") {
          try {
            window.celebrate();
          } catch (e) {}
        }
        showMascotMessage("🎉 WOOHOO! Bé đã mở Rương Quà Thưởng nhận +50 ĐIỂM siêu to khổng lồ! 🎁🏆", false);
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
    if (!isHome && !isPatterns) return;

    const el = document.createElement("section");
    el.id = "kv4-daily-quests";
    el.setAttribute("aria-label", "3 Nhiệm Vụ Hàng Ngày");
    wrap.insertBefore(el, wrap.firstChild);
    renderDailyQuests();
  }

  // ---- Illustrated Game Mode Showcase Cards (on Home page) ----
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
      if (kind === "game") {
        q.games += inc;
        st.games += inc;
      } else if (kind === "vocab") {
        q.games += inc;
        st.games += inc;
        st.vocab += inc;
      } else if (kind === "listen") {
        q.listens += inc;
        st.listens += inc;
      } else if (kind === "points") {
        q.points += inc;
      } else if (kind === "exam") {
        q.games += inc;
        st.exams += inc;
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

      if (o.type === "vocab" || o.type === "ord" || o.type === "puz") {
        this.recordQuest("vocab", 1);
      } else if (o.type === "exam") {
        this.recordQuest("exam", 1);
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

  // ---- Hook speech synthesis for Listen Daily Quest ----
  function hookSpeechForQuests() {
    if (typeof window.spk === "function" && !window.spk._kv4Wrapped) {
      const origSpk = window.spk;
      const wrapped = function (t, r, p) {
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
    mountDailyQuests();
    mountModeCards();
    ensureMascot();
    ensureComboPill();
    hookSpeechForQuests();
    setTimeout(hookSpeechForQuests, 500);
    setTimeout(refreshProfileBadges, 250);

    // Friendly greeting on first visit of session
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
