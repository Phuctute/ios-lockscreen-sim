(function () {
  var STORAGE_KEY = "ios_lockscreen_sim_v1";

  var FONT_MAP = {
    sf: '-apple-system, BlinkMacSystemFont, "Inter", sans-serif',
    serif: '"Playfair Display", Georgia, serif',
    rounded: '"Rubik", -apple-system, sans-serif',
    modern: '"Space Grotesk", -apple-system, sans-serif',
    geometric: '"Outfit", -apple-system, sans-serif'
  };

  var APP_COLORS = {
    Zalo: { bg: "#0068ff", glyph: "Z" },
    "Tin nhắn": { bg: "#22c55e", glyph: "💬" },
    Messenger: { bg: "linear-gradient(135deg,#00b2ff,#006aff,#a033ff)", glyph: "⚡" },
    "Ngân hàng": { bg: "#0f766e", glyph: "₫" },
    "Điện thoại": { bg: "#16a34a", glyph: "📞" },
    Mail: { bg: "#2563eb", glyph: "✉" },
    Instagram: { bg: "linear-gradient(135deg,#f59e0b,#ec4899,#8b5cf6)", glyph: "📷" }
  };

  var PRESET_NOTIFS = {
    zalo: { app: "Zalo", title: "Minh Anh", body: "Tối nay 8h đi cafe nhé, nhớ mang theo iPad!", time: "2 phút trước" },
    imessage: { app: "Tin nhắn", title: "Mẹ", body: "Về ăn cơm chưa con?", time: "bây giờ" },
    bank: { app: "Ngân hàng", title: "Biến động số dư", body: "TK 1903xxxx +15.000.000 VND. ND: Chuyển khoản lương tháng 12.", time: "5 phút trước" },
    missed: { app: "Điện thoại", title: "Cuộc gọi nhỡ", body: "Anh Tuấn (2)", time: "12 phút trước" },
    messenger: { app: "Messenger", title: "Nhóm Thiết Kế UI", body: "Hoàng vừa gửi một ảnh.", time: "18 phút trước" }
  };

  var DEFAULT_STATE = {
    device: "iphone",
    showBezel: true,
    fullscreen: false,
    panelHidden: false,
    liveTime: true,
    customTime: "23:29",
    customDate: "2026-12-15",
    use24h: true,
    language: "vi",
    carrier: "Viettel",
    network: "5G",
    signal: 4,
    battery: 86,
    charging: false,
    passcode: "",
    wallpaperId: "ios18-default",
    customWallpaperUrl: "",
    wallpaperDim: 10,
    wallpaperBlur: 0,
    clockFont: "sf",
    clockWeight: 700,
    clockColor: "#ffffff",
    clockGlass: true,
    showWidgets: true,
    weatherTemp: "26°",
    weatherCity: "TP.HCM",
    calTitle: "Họp dự án UI",
    calSub: "09:30 – 10:15",
    showMusic: true,
    musicTitle: "Nơi Này Có Anh",
    musicArtist: "Sơn Tùng M-TP",
    musicPlaying: false,
    isLocked: true,
    notifications: [
      { id: "n1", app: "Zalo", title: "Minh Anh", body: "Tối nay 8h đi cafe nhé!", time: "2 phút trước" },
      { id: "n2", app: "Tin nhắn", title: "Apple", body: "Mã xác minh Apple ID của bạn là: 482910.", time: "9 phút trước" }
    ]
  };

  var state = loadState();
  var enteredPasscode = "";
  var musicProgress = 38;
  var clockHoldTimer = null;
  var fsHintTimer = null;

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        var initial = JSON.parse(JSON.stringify(DEFAULT_STATE));
        var w = window.innerWidth || 1280;
        var h = window.innerHeight || 800;
        if (w <= 900) {
          initial.panelHidden = true;
          initial.showBezel = false;
        }
        if (w <= 600) {
          initial.device = "iphone";
        } else if (w <= 1024) {
          initial.device = h >= w ? "ipad-portrait" : "ipad-landscape";
        }
        return initial;
      }
      var parsed = JSON.parse(raw);
      return Object.assign({}, JSON.parse(JSON.stringify(DEFAULT_STATE)), parsed);
    } catch (err) {
      return JSON.parse(JSON.stringify(DEFAULT_STATE));
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Ignore quota error when storing large custom uploaded images
      try {
        var slim = Object.assign({}, state, { customWallpaperUrl: "" });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(slim));
      } catch (_) {}
    }
  }

  function $(id) {
    return document.getElementById(id);
  }

  function updateScale() {
    var frame = $("deviceFrame");
    var viewport = $("deviceViewport");
    if (!frame || !viewport) return;

    if (state.fullscreen) {
      document.documentElement.style.setProperty("--ls-scale", "1");
      return;
    }

    var baseW = state.device === "iphone" ? 417 : state.device === "ipad-portrait" ? 772 : 1052;
    var baseH = state.device === "iphone" ? 876 : state.device === "ipad-portrait" ? 1020 : 772;
    if (!state.showBezel) {
      baseW -= state.device === "iphone" ? 24 : 28;
      baseH -= state.device === "iphone" ? 24 : 28;
    }

    var availW = Math.max(240, viewport.clientWidth - 24);
    var availH = Math.max(300, viewport.clientHeight - 16);
    var scale = Math.min(1, availW / baseW, availH / baseH);
    document.documentElement.style.setProperty("--ls-scale", scale.toFixed(4));
  }

  function formatDateAndTime() {
    var d;
    if (state.liveTime) {
      d = new Date();
    } else {
      var dateParts = (state.customDate || "2026-12-15").split("-");
      var timeParts = (state.customTime || "23:29").split(":");
      d = new Date(
        Number(dateParts[0]) || 2026,
        (Number(dateParts[1]) || 12) - 1,
        Number(dateParts[2]) || 15,
        Number(timeParts[0]) || 0,
        Number(timeParts[1]) || 0,
        0
      );
    }

    var hours = d.getHours();
    var mins = String(d.getMinutes()).padStart(2, "0");
    var timeStr;
    if (state.use24h) {
      timeStr = String(hours).padStart(2, "0") + ":" + mins;
    } else {
      var h12 = hours % 12 || 12;
      timeStr = h12 + ":" + mins;
    }

    var dateStr;
    var miniDateStr;
    if (state.language === "vi") {
      var viDays = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
      dateStr = viDays[d.getDay()] + ", " + d.getDate() + " tháng " + (d.getMonth() + 1);
      miniDateStr = viDays[d.getDay()] + ", " + d.getDate() + " thg " + (d.getMonth() + 1);
    } else {
      var enDays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      var enMonths = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
      var enShort = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      dateStr = enDays[d.getDay()] + ", " + enMonths[d.getMonth()] + " " + d.getDate();
      miniDateStr = enDays[d.getDay()].slice(0, 3) + ", " + enShort[d.getMonth()] + " " + d.getDate();
    }

    $("timeDisplay").textContent = timeStr;
    $("dateDisplay").textContent = dateStr;
    $("ipadMiniDate").textContent = miniDateStr;
  }

  function renderSignalBars() {
    var container = $("signalBars");
    var level = Number(state.signal) || 4;
    var showCellular = state.network !== "Wi-Fi";
    container.style.display = showCellular ? "inline-flex" : "none";
    $("networkBadge").style.display = showCellular ? "inline" : "none";
    $("networkBadge").textContent = state.network;

    var heights = [4, 6.5, 9, 11];
    container.innerHTML = "";
    for (var i = 0; i < 4; i++) {
      var bar = document.createElement("i");
      bar.style.height = heights[i] + "px";
      if (i < level) bar.className = "on";
      container.appendChild(bar);
    }
  }

  function renderBattery() {
    var pct = Math.max(1, Math.min(100, Number(state.battery) || 86));
    var fill = $("batteryFill");
    fill.style.width = "calc(" + pct + "% - 3px)";
    fill.classList.toggle("low", pct <= 20 && !state.charging);
    fill.classList.toggle("charging", Boolean(state.charging));

    $("batteryPercentText").textContent = pct + "%";
    $("batteryInnerPct").textContent = String(pct);
    $("batteryIcon").classList.toggle("is-charging", Boolean(state.charging));
    $("lblBatteryVal").textContent = pct + "%";

    // Battery ring widget
    $("widgetBatteryVal").textContent = pct + "%";
    var circumference = 113.1;
    var offset = circumference - (pct / 100) * circumference;
    $("widgetBatteryArc").style.strokeDashoffset = offset.toFixed(1);
    $("widgetBatteryArc").style.stroke = pct <= 20 ? "#ef4444" : "#4ade80";
  }

  function renderClockStyle() {
    var root = document.documentElement;
    root.style.setProperty("--clock-font", FONT_MAP[state.clockFont] || FONT_MAP.sf);
    root.style.setProperty("--clock-weight", String(state.clockWeight || 700));
    root.style.setProperty("--clock-color", state.clockColor || "#ffffff");
    $("timeDisplay").classList.toggle("clock-glass", Boolean(state.clockGlass));
    $("lblWeightVal").textContent = String(state.clockWeight || 700);
  }

  function renderLockIcon() {
    var svg = $("lockIconSvg");
    if (state.isLocked) {
      svg.innerHTML =
        '<path d="M18 10h-1V7a5 5 0 0 0-10 0v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2zM9 7a3 3 0 0 1 6 0v3H9V7z"/>';
    } else {
      svg.innerHTML =
        '<path d="M18 10h-7V7a3 3 0 0 1 5.66-1.36l1.79-.89A5 5 0 0 0 9 7v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2z"/>';
    }
  }

  function renderNotifications() {
    var list = $("notificationsList");
    var manage = $("notifManageList");
    list.innerHTML = "";
    manage.innerHTML = "";
    $("notifCountLabel").textContent = String(state.notifications.length);

    state.notifications.forEach(function (item) {
      var style = APP_COLORS[item.app] || { bg: "#475569", glyph: item.app.slice(0, 1).toUpperCase() };

      var card = document.createElement("div");
      card.className = "notif-card ios-glass";
      card.innerHTML =
        '<div class="notif-app-icon" style="background:' + style.bg + '">' + escapeHtml(style.glyph) + "</div>" +
        '<div class="notif-content">' +
        '  <div class="notif-top">' +
        '    <span class="notif-title">' + escapeHtml(item.title || item.app) + "</span>" +
        '    <span class="notif-time">' + escapeHtml(item.time || "bây giờ") + "</span>" +
        "  </div>" +
        '  <div class="notif-body">' + escapeHtml(item.body || "") + "</div>" +
        "</div>" +
        '<button type="button" class="notif-dismiss-x" title="Xóa thông báo">&times;</button>';

      card.addEventListener("click", function (e) {
        if (e.target.classList.contains("notif-dismiss-x")) {
          removeNotif(item.id);
          return;
        }
        card.classList.toggle("expanded");
      });
      list.appendChild(card);

      var row = document.createElement("div");
      row.className = "notif-manage-item";
      row.innerHTML =
        "<span><strong>" + escapeHtml(item.app) + "</strong>: " + escapeHtml(item.title) + "</span>" +
        '<button type="button">Xóa</button>';
      row.querySelector("button").addEventListener("click", function () {
        removeNotif(item.id);
      });
      manage.appendChild(row);
    });
  }

  function removeNotif(id) {
    state.notifications = state.notifications.filter(function (n) {
      return n.id !== id;
    });
    saveState();
    renderNotifications();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderWallpapersGrid() {
    var grid = $("wallpaperGrid");
    grid.innerHTML = "";
    window.IOS_WALLPAPERS.forEach(function (wp) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "wp-thumb" + (!state.customWallpaperUrl && state.wallpaperId === wp.id ? " active" : "");
      btn.style.backgroundImage = wp.background;
      btn.innerHTML = "<span>" + escapeHtml(wp.name) + "</span>";
      btn.addEventListener("click", function () {
        state.wallpaperId = wp.id;
        state.customWallpaperUrl = "";
        saveState();
        renderWallpaper();
        renderWallpapersGrid();
      });
      grid.appendChild(btn);
    });
  }

  function renderWallpaper() {
    window.applyWallpaperToElement($("wallpaperLayer"), state);
    $("wallpaperDimLayer").style.background = "rgba(0,0,0," + ((Number(state.wallpaperDim) || 0) / 100) + ")";
    $("lblDimVal").textContent = (Number(state.wallpaperDim) || 0) + "%";
    $("lblBlurVal").textContent = (Number(state.wallpaperBlur) || 0) + "px";
  }

  function renderAll() {
    document.body.classList.remove("device-iphone", "device-ipad-portrait", "device-ipad-landscape");
    document.body.classList.add("device-" + state.device);
    document.body.classList.toggle("no-bezel", !state.showBezel);
    document.body.classList.toggle("fullscreen-mode", Boolean(state.fullscreen));
    document.body.classList.toggle("panel-hidden", Boolean(state.panelHidden));
    $("panelBackdrop").classList.toggle("hidden", Boolean(state.panelHidden || state.fullscreen));
    $("togglePanelLabel").textContent = state.panelHidden ? "Tùy chỉnh" : "Ẩn bảng";

    document.querySelectorAll("[data-device]").forEach(function (el) {
      el.classList.toggle("active", el.getAttribute("data-device") === state.device);
    });

    $("carrierText").textContent = state.carrier || "Viettel";
    $("widgetsRow").classList.toggle("hidden", !state.showWidgets);
    $("widgetWeatherTemp").textContent = state.weatherTemp || "26°";
    $("widgetWeatherCity").textContent = state.weatherCity || "TP.HCM";
    $("widgetCalTitle").textContent = state.calTitle || "Lịch";
    $("widgetCalSub").textContent = state.calSub || "";
    $("widgetCalSub").previousElementSibling; // no-op
    var calBadge = document.querySelector(".w-cal-badge");
    if (calBadge) {
      var d = state.liveTime ? new Date() : new Date((state.customDate || "2026-12-15") + "T12:00:00");
      calBadge.textContent = isNaN(d.getDate()) ? "15" : String(d.getDate());
    }

    $("musicWidget").classList.toggle("hidden", !state.showMusic);
    $("musicTitle").textContent = state.musicTitle || "";
    $("musicArtist").textContent = state.musicArtist || "";
    $("musicWave").classList.toggle("playing", Boolean(state.musicPlaying));
    $("iconPlay").classList.toggle("hidden", Boolean(state.musicPlaying));
    $("iconPause").classList.toggle("hidden", !state.musicPlaying);

    $("swipeHint").textContent =
      state.language === "en" ? "Swipe up or tap bar to unlock" : "Vuốt lên hoặc bấm thanh dưới để mở khóa";
    $("passcodePrompt").textContent = state.language === "en" ? "Enter Passcode" : "Nhập mật mã";
    $("btnPasscodeEmergency").textContent = state.language === "en" ? "Emergency" : "Khẩn cấp";
    $("btnPasscodeCancel").textContent = state.language === "en" ? "Cancel" : "Hủy";

    syncInputsFromState();
    formatDateAndTime();
    renderSignalBars();
    renderBattery();
    renderClockStyle();
    renderLockIcon();
    renderWallpaper();
    renderWallpapersGrid();
    renderNotifications();
    updateScale();
  }

  function syncInputsFromState() {
    $("chkShowBezel").checked = Boolean(state.showBezel);
    $("chkLiveTime").checked = Boolean(state.liveTime);
    $("inpCustomTime").value = state.customTime;
    $("inpCustomDate").value = state.customDate;
    $("inpCustomTime").disabled = Boolean(state.liveTime);
    $("inpCustomDate").disabled = Boolean(state.liveTime);
    $("chk24h").checked = Boolean(state.use24h);
    $("selLanguage").value = state.language;
    $("inpCarrier").value = state.carrier;
    $("selNetwork").value = state.network;
    $("rngSignal").value = String(state.signal);
    $("rngBattery").value = String(state.battery);
    $("chkCharging").checked = Boolean(state.charging);
    $("inpPasscode").value = state.passcode || "";
    $("rngWallpaperDim").value = String(state.wallpaperDim);
    $("rngWallpaperBlur").value = String(state.wallpaperBlur);
    $("rngFontWeight").value = String(state.clockWeight);
    $("chkClockGlass").checked = Boolean(state.clockGlass);
    $("inpClockColor").value = state.clockColor || "#ffffff";
    $("chkShowWidgets").checked = Boolean(state.showWidgets);
    $("inpWeatherTemp").value = state.weatherTemp;
    $("inpWeatherCity").value = state.weatherCity;
    $("inpCalTitle").value = state.calTitle;
    $("inpCalSub").value = state.calSub;
    $("chkShowMusic").checked = Boolean(state.showMusic);
    $("inpMusicTitle").value = state.musicTitle;
    $("inpMusicArtist").value = state.musicArtist;

    document.querySelectorAll(".font-chip").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-font") === state.clockFont);
    });
    document.querySelectorAll(".swatch").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-color").toLowerCase() === (state.clockColor || "").toLowerCase());
    });
  }

  // Passcode Handling
  function openPasscode() {
    enteredPasscode = "";
    updatePasscodeDots();
    $("passcodeOverlay").classList.remove("hidden");
  }

  function closePasscode() {
    enteredPasscode = "";
    updatePasscodeDots();
    $("passcodeOverlay").classList.add("hidden");
  }

  function updatePasscodeDots() {
    var dots = $("passcodeDots").querySelectorAll("span");
    for (var i = 0; i < dots.length; i++) {
      dots[i].classList.toggle("filled", i < enteredPasscode.length);
    }
  }

  function pushPasscodeDigit(digit) {
    if ($("passcodeOverlay").classList.contains("hidden")) return;
    if (enteredPasscode.length >= 6) return;
    enteredPasscode += digit;
    updatePasscodeDots();

    if (enteredPasscode.length === 6) {
      var expected = (state.passcode || "").trim();
      var valid = expected.length < 6 || enteredPasscode === expected;
      setTimeout(function () {
        if (valid) {
          state.isLocked = false;
          renderLockIcon();
          closePasscode();
          showUnlockToast();
        } else {
          var dotsWrap = $("passcodeDots");
          dotsWrap.classList.remove("shake");
          void dotsWrap.offsetWidth;
          dotsWrap.classList.add("shake");
          enteredPasscode = "";
          updatePasscodeDots();
        }
      }, 140);
    }
  }

  function showUnlockToast() {
    var toast = $("unlockToast");
    toast.textContent = state.language === "en" ? "Unlocked" : "Đã mở khóa";
    toast.classList.remove("hidden");
    setTimeout(function () {
      toast.classList.add("hidden");
    }, 1500);
  }

  function showFullscreenHint() {
    var hint = $("fullscreenHintToast");
    if (!hint) return;
    hint.textContent =
      state.language === "en"
        ? "Hold the clock to shrink • Press Esc to exit"
        : "Giữ vào đồng hồ để thu nhỏ • Nhấn Esc để thoát";
    hint.classList.add("visible");
    clearTimeout(fsHintTimer);
    fsHintTimer = setTimeout(function () {
      hint.classList.remove("visible");
    }, 2200);
  }

  function enterFullscreenMode() {
    state.fullscreen = true;
    var rootEl = document.documentElement;
    try {
      if (rootEl.requestFullscreen) {
        var p = rootEl.requestFullscreen();
        if (p && p.catch) p.catch(function () {});
      } else if (rootEl.webkitRequestFullscreen) {
        rootEl.webkitRequestFullscreen();
      }
    } catch (_) {}
    renderAll();
    showFullscreenHint();
  }

  function exitFullscreenMode() {
    state.fullscreen = false;
    clearClockHold();
    var hint = $("fullscreenHintToast");
    if (hint) hint.classList.remove("visible");
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        var p = document.exitFullscreen();
        if (p && p.catch) p.catch(function () {});
      } else if (document.webkitFullscreenElement && document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
    } catch (_) {}
    renderAll();
  }

  function clearClockHold() {
    clearTimeout(clockHoldTimer);
    clockHoldTimer = null;
    var timeEl = $("timeDisplay");
    if (timeEl) timeEl.classList.remove("holding");
  }

  function triggerFaceId() {
    var di = $("dynamicIsland");
    di.classList.add("scanning");
    state.isLocked = !state.isLocked;
    renderLockIcon();
    setTimeout(function () {
      di.classList.remove("scanning");
    }, 1100);
  }

  function bindEvents() {
    window.addEventListener("resize", updateScale);
    window.addEventListener("orientationchange", function () {
      setTimeout(updateScale, 120);
    });

    function closePanelDrawer() {
      state.panelHidden = true;
      saveState();
      renderAll();
    }
    $("panelBackdrop").addEventListener("click", closePanelDrawer);
    $("btnClosePanel").addEventListener("click", closePanelDrawer);

    // Touch swipe-up from bottom of lock screen to open Passcode
    var touchStartY = 0;
    var touchInBottomZone = false;
    var lockScreenEl = $("lockScreen");
    lockScreenEl.addEventListener("touchstart", function (e) {
      if (!e.touches || !e.touches.length) return;
      if (!$("passcodeOverlay").classList.contains("hidden")) return;
      var rect = lockScreenEl.getBoundingClientRect();
      var y = e.touches[0].clientY;
      touchStartY = y;
      touchInBottomZone = y >= rect.bottom - 180;
    }, { passive: true });

    lockScreenEl.addEventListener("touchend", function (e) {
      if (!touchInBottomZone || !e.changedTouches || !e.changedTouches.length) return;
      touchInBottomZone = false;
      var dy = touchStartY - e.changedTouches[0].clientY;
      if (dy >= 55) openPasscode();
    }, { passive: true });

    // Tabs
    document.querySelectorAll(".tab-btn").forEach(function (tab) {
      tab.addEventListener("click", function () {
        var target = tab.getAttribute("data-tab");
        document.querySelectorAll(".tab-btn").forEach(function (t) {
          t.classList.toggle("active", t === tab);
        });
        document.querySelectorAll(".tab-pane").forEach(function (p) {
          p.classList.toggle("active", p.getAttribute("data-pane") === target);
        });
      });
    });

    // Device switching
    document.querySelectorAll("[data-device]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.device = btn.getAttribute("data-device");
        saveState();
        renderAll();
      });
    });

    $("btnTogglePanel").addEventListener("click", function () {
      state.panelHidden = !state.panelHidden;
      saveState();
      renderAll();
    });

    $("btnFullscreen").addEventListener("click", enterFullscreenMode);

    function onNativeFullscreenChange() {
      var isNativeFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
      if (!isNativeFs && state.fullscreen) {
        state.fullscreen = false;
        clearClockHold();
        renderAll();
      }
    }
    document.addEventListener("fullscreenchange", onNativeFullscreenChange);
    document.addEventListener("webkitfullscreenchange", onNativeFullscreenChange);

    // Hold clock in fullscreen to shrink back
    var timeDisplayEl = $("timeDisplay");
    timeDisplayEl.addEventListener("pointerdown", function (e) {
      if (!state.fullscreen || e.button > 0) return;
      clearClockHold();
      timeDisplayEl.classList.add("holding");
      clockHoldTimer = setTimeout(function () {
        clearClockHold();
        exitFullscreenMode();
      }, 650);
    });
    ["pointerup", "pointerleave", "pointercancel"].forEach(function (evt) {
      timeDisplayEl.addEventListener(evt, clearClockHold);
    });
    timeDisplayEl.addEventListener("contextmenu", function (e) {
      if (state.fullscreen) e.preventDefault();
    });

    $("btnTestPasscode").addEventListener("click", openPasscode);
    $("homeIndicatorBtn").addEventListener("click", openPasscode);
    $("btnPasscodeCancel").addEventListener("click", closePasscode);
    $("btnPasscodeEmergency").addEventListener("click", closePasscode);

    document.querySelectorAll(".kp-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        pushPasscodeDigit(btn.getAttribute("data-key"));
      });
    });

    window.addEventListener("keydown", function (e) {
      if (!$("passcodeOverlay").classList.contains("hidden")) {
        if (/^[0-9]$/.test(e.key)) pushPasscodeDigit(e.key);
        if (e.key === "Backspace") {
          enteredPasscode = enteredPasscode.slice(0, -1);
          updatePasscodeDots();
        }
        if (e.key === "Escape") closePasscode();
        return;
      }
      if (e.key === "Escape" && state.fullscreen) {
        exitFullscreenMode();
      }
      if ((e.key === "h" || e.key === "H") && document.activeElement.tagName !== "INPUT") {
        if (state.fullscreen) exitFullscreenMode();
        else enterFullscreenMode();
      }
    });

    // Interactive hardware/lock screen actions
    $("lockIconBtn").addEventListener("click", triggerFaceId);
    $("dynamicIsland").addEventListener("click", triggerFaceId);

    $("btnFlashlight").addEventListener("click", function () {
      this.classList.toggle("active");
      $("flashlightGlow").classList.toggle("active", this.classList.contains("active"));
    });

    $("btnCamera").addEventListener("click", function () {
      var flash = $("cameraFlash");
      flash.classList.remove("flash");
      void flash.offsetWidth;
      flash.classList.add("flash");
    });

    $("btnMusicPlay").addEventListener("click", function () {
      state.musicPlaying = !state.musicPlaying;
      saveState();
      renderAll();
    });

    // Inputs bindings
    $("chkShowBezel").addEventListener("change", function () {
      state.showBezel = this.checked;
      saveState();
      renderAll();
    });

    $("chkLiveTime").addEventListener("change", function () {
      state.liveTime = this.checked;
      saveState();
      renderAll();
    });

    $("inpCustomTime").addEventListener("input", function () {
      state.customTime = this.value;
      state.liveTime = false;
      saveState();
      renderAll();
    });

    $("inpCustomDate").addEventListener("input", function () {
      state.customDate = this.value;
      state.liveTime = false;
      saveState();
      renderAll();
    });

    $("chk24h").addEventListener("change", function () {
      state.use24h = this.checked;
      saveState();
      renderAll();
    });

    $("selLanguage").addEventListener("change", function () {
      state.language = this.value;
      saveState();
      renderAll();
    });

    $("inpCarrier").addEventListener("input", function () {
      state.carrier = this.value;
      saveState();
      $("carrierText").textContent = state.carrier || " ";
    });

    $("selNetwork").addEventListener("change", function () {
      state.network = this.value;
      saveState();
      renderSignalBars();
    });

    $("rngSignal").addEventListener("input", function () {
      state.signal = Number(this.value);
      saveState();
      renderSignalBars();
    });

    $("rngBattery").addEventListener("input", function () {
      state.battery = Number(this.value);
      saveState();
      renderBattery();
    });

    $("chkCharging").addEventListener("change", function () {
      state.charging = this.checked;
      saveState();
      renderBattery();
    });

    $("inpPasscode").addEventListener("input", function () {
      this.value = this.value.replace(/\D/g, "").slice(0, 6);
      state.passcode = this.value;
      saveState();
    });

    // Wallpaper file upload & URL
    $("inpWallpaperFile").addEventListener("change", function () {
      var file = this.files && this.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        state.customWallpaperUrl = ev.target.result;
        saveState();
        renderWallpaper();
        renderWallpapersGrid();
      };
      reader.readAsDataURL(file);
    });

    $("btnApplyWallpaperUrl").addEventListener("click", function () {
      var url = $("inpWallpaperUrl").value.trim();
      if (!url) return;
      state.customWallpaperUrl = url;
      saveState();
      renderWallpaper();
      renderWallpapersGrid();
    });

    $("rngWallpaperDim").addEventListener("input", function () {
      state.wallpaperDim = Number(this.value);
      saveState();
      renderWallpaper();
    });

    $("rngWallpaperBlur").addEventListener("input", function () {
      state.wallpaperBlur = Number(this.value);
      saveState();
      renderWallpaper();
    });

    // Clock styles
    document.querySelectorAll(".font-chip").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.clockFont = btn.getAttribute("data-font");
        saveState();
        renderAll();
      });
    });

    $("rngFontWeight").addEventListener("input", function () {
      state.clockWeight = Number(this.value);
      saveState();
      renderClockStyle();
    });

    $("chkClockGlass").addEventListener("change", function () {
      state.clockGlass = this.checked;
      saveState();
      renderClockStyle();
    });

    document.querySelectorAll(".swatch").forEach(function (sw) {
      sw.addEventListener("click", function () {
        state.clockColor = sw.getAttribute("data-color");
        saveState();
        renderAll();
      });
    });

    $("inpClockColor").addEventListener("input", function () {
      state.clockColor = this.value;
      saveState();
      renderClockStyle();
    });

    // Widgets & Music
    $("chkShowWidgets").addEventListener("change", function () {
      state.showWidgets = this.checked;
      saveState();
      renderAll();
    });

    ["inpWeatherTemp", "inpWeatherCity", "inpCalTitle", "inpCalSub", "inpMusicTitle", "inpMusicArtist"].forEach(function (id) {
      $(id).addEventListener("input", function () {
        var key = id.replace("inp", "");
        key = key.charAt(0).toLowerCase() + key.slice(1);
        state[key] = this.value;
        saveState();
        renderAll();
      });
    });

    $("chkShowMusic").addEventListener("change", function () {
      state.showMusic = this.checked;
      saveState();
      renderAll();
    });

    // Notifications
    document.querySelectorAll("[data-preset]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var preset = PRESET_NOTIFS[btn.getAttribute("data-preset")];
        if (!preset) return;
        state.notifications.unshift(Object.assign({ id: "n_" + Date.now() }, preset));
        saveState();
        renderNotifications();
      });
    });

    $("btnAddNotif").addEventListener("click", function () {
      var app = $("inpNotifApp").value;
      var title = $("inpNotifTitle").value.trim() || app;
      var body = $("inpNotifBody").value.trim() || "Tin nhắn mới";
      var time = $("inpNotifTime").value.trim() || "bây giờ";
      state.notifications.unshift({
        id: "n_" + Date.now(),
        app: app,
        title: title,
        body: body,
        time: time
      });
      $("inpNotifTitle").value = "";
      $("inpNotifBody").value = "";
      saveState();
      renderNotifications();
    });

    $("btnClearNotifs").addEventListener("click", function () {
      state.notifications = [];
      saveState();
      renderNotifications();
    });

    $("btnResetAll").addEventListener("click", function () {
      state = JSON.parse(JSON.stringify(DEFAULT_STATE));
      saveState();
      renderAll();
    });
  }

  // Live clock tick & simulated music progress
  setInterval(function () {
    if (state.liveTime) formatDateAndTime();
    if (state.musicPlaying) {
      musicProgress = (musicProgress + 0.5) % 100;
      $("musicBarFill").style.width = musicProgress.toFixed(1) + "%";
    }
  }, 1000);

  bindEvents();
  renderAll();

  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    navigator.serviceWorker.register("./sw.js").catch(function () {});
  }
})();
