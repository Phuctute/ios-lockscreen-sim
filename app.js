(function () {
  var STORAGE_KEY = "ios_lockscreen_sim_v22";

  var FONT_MAP = {
    tall: '-apple-system, BlinkMacSystemFont, "Inter", sans-serif',
    sf: '-apple-system, BlinkMacSystemFont, "Inter", sans-serif',
    serif: '"Playfair Display", Georgia, serif',
    rounded: '"Rubik", -apple-system, sans-serif',
    modern: '"Space Grotesk", -apple-system, sans-serif'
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
    wallpaperId: "ios26-titan-glass",
    customWallpaperUrl: "",
    wallpaperDim: 0,
    wallpaperBlur: 0,
    clockFont: "tall",
    clockStretch: 1.9,
    clockOffsetY: 0,
    clockWeight: 450,
    clockColor: "#ffffff",
    clockGlass: true,
    showStatusBar: true,
    showLockIcon: true,
    showBottomActions: true,
    showWidgets: false,
    weatherTemp: "26°",
    weatherCity: "TP.HCM",
    isLocked: true,
    notifications: []
  };

  var state = loadState();
  var enteredPasscode = "";
  var clockHoldTimer = null;
  var fsHintTimer = null;
  var curHStr = "07";
  var curMStr = "20";
  var lastVectorKey = "";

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

  function getCurrentDateParts() {
    var d;
    if (state.liveTime) {
      d = new Date();
    } else {
      var dateParts = (state.customDate || "2026-12-16").split("-");
      var timeParts = (state.customTime || "07:20").split(":");
      d = new Date(
        Number(dateParts[0]) || 2026,
        (Number(dateParts[1]) || 12) - 1,
        Number(dateParts[2]) || 16,
        Number(timeParts[0]) || 0,
        Number(timeParts[1]) || 0,
        0
      );
    }

    var hours = d.getHours();
    var mins = String(d.getMinutes()).padStart(2, "0");
    var hStr = state.use24h ? String(hours).padStart(2, "0") : String(hours % 12 || 12);
    return { dateObj: d, hStr: hStr, mStr: mins };
  }

  function formatDateAndTime() {
    var info = getCurrentDateParts();
    var d = info.dateObj;

    var dateStr;
    if (state.language === "vi") {
      var viDays = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
      dateStr = viDays[d.getDay()] + ", " + d.getDate() + " tháng " + (d.getMonth() + 1);
    } else {
      var enDays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      var enMonths = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
      dateStr = enDays[d.getDay()] + ", " + enMonths[d.getMonth()] + " " + d.getDate();
    }

    curHStr = info.hStr;
    curMStr = info.mStr;
    $("dateDisplay").textContent = dateStr;
    renderClockStyle(info.hStr.length === 1);

    if (state.liveTime) {
      var liveTimeVal = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
      var liveDateVal = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      if (document.activeElement !== $("inpCustomTime")) $("inpCustomTime").value = liveTimeVal;
      if (document.activeElement !== $("inpCustomDate")) $("inpCustomDate").value = liveDateVal;
    }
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

    $("widgetBatteryVal").textContent = pct + "%";
    var circumference = 113.1;
    var offset = circumference - (pct / 100) * circumference;
    $("widgetBatteryArc").style.strokeDashoffset = offset.toFixed(1);
    $("widgetBatteryArc").style.stroke = pct <= 20 ? "#ef4444" : "#4ade80";
  }

  function mapStretchY(y, H0, extraH, bands) {
    var add = 0;
    for (var i = 0; i < bands.length; i++) {
      var y0 = bands[i][0] * H0;
      var y1 = bands[i][1] * H0;
      var w = bands[i][2];
      if (y <= y0) continue;
      if (y >= y1) add += extraH * w;
      else add += extraH * w * ((y - y0) / (y1 - y0));
    }
    return y + add;
  }

  function getGlyphBoxWidth(ch, wf, stretchFactor, targetH, widthScale) {
    var glyphs = window.IOS26_CLOCK_GLYPHS;
    var g = glyphs && glyphs[ch];
    if (!g) return targetH * 0.5;
    var H0 = 742;
    var vh = H0 * stretchFactor;
    var xMin = g.x[0] + (g.x[2] - g.x[0]) * wf - 6;
    var xMax = g.x[1] + (g.x[3] - g.x[1]) * wf + 6;
    return ((xMax - xMin) / vh) * targetH * widthScale;
  }

  function makeIosDigitSvg(ch, wf, stretchFactor, targetH, widthScale) {
    var glyphs = window.IOS26_CLOCK_GLYPHS;
    var g = glyphs && glyphs[ch];
    if (!g) return "";
    var H0 = 742;
    var extraH = H0 * (stretchFactor - 1);
    var vh = H0 + extraH;
    var xMin = g.x[0] + (g.x[2] - g.x[0]) * wf - 6;
    var xMax = g.x[1] + (g.x[3] - g.x[1]) * wf + 6;
    var vw = xMax - xMin;
    var f = function (n) { return n.toFixed(1); };
    var cmds = g.c;
    var a = g.a;
    var b = g.b;
    var bands = g.y;
    var dOut = "";
    var idx = 0;
    for (var i = 0; i < cmds.length; i++) {
      var cmd = cmds.charAt(i);
      if (cmd === "Z") {
        dOut += "Z";
        continue;
      }
      var pairCount = cmd === "Q" ? 2 : cmd === "C" ? 3 : 1;
      dOut += cmd;
      for (var p = 0; p < pairCount; p++) {
        var rx = a[idx] + (b[idx] - a[idx]) * wf - xMin;
        var ry = mapStretchY(a[idx + 1] + (b[idx + 1] - a[idx + 1]) * wf, H0, extraH, bands);
        idx += 2;
        dOut += (p > 0 ? " " : "") + f(rx) + " " + f(ry);
      }
    }
    var pxW = (vw / vh) * targetH * widthScale;
    return '<svg width="' + f(pxW) + '" height="' + f(targetH) + '" viewBox="0 0 ' + f(vw) + ' ' + f(vh) + '" preserveAspectRatio="none" fill="currentColor" style="display:block"><path d="' + dOut + '"/></svg>';
  }

  function renderClockStyle(isThreeDigit) {
    var root = document.documentElement;
    var stretch = Math.max(1, Math.min(2.3, Number(state.clockStretch) || 1.9));
    var threeDig = typeof isThreeDigit === "boolean" ? isThreeDigit : (curHStr.length === 1);
    var userW = Number(state.clockWeight) || 450;
    var fontFamily = FONT_MAP[state.clockFont] || FONT_MAP.tall;
    var offsetY = Math.max(-20, Math.min(120, Number(state.clockOffsetY) || 0));
    var color = state.clockColor || "#ffffff";
    var timeEl = $("timeDisplay");
    var isVector = state.clockFont === "tall" && Boolean(window.IOS26_CLOCK_GLYPHS);

    root.style.setProperty("--clock-font", fontFamily);
    root.style.setProperty("--clock-weight", String(userW));
    root.style.setProperty("--clock-vf", "normal");
    root.style.setProperty("--clock-tracking", "-0.02em");
    root.style.setProperty("--clock-color", color);
    root.style.setProperty("--clock-y", offsetY + "px");

    timeEl.classList.toggle("clock-vector", isVector);
    timeEl.classList.toggle("clock-glass", Boolean(state.clockGlass));
    timeEl.classList.toggle("clock-wide", !isVector);
    timeEl.classList.toggle("clock-tinted", color.toLowerCase() !== "#ffffff");

    if (isVector) {
      var lockW, lockH;
      if (state.fullscreen) {
        lockW = window.innerWidth || 393;
        lockH = window.innerHeight || 852;
      } else if (state.device === "ipad-portrait") {
        lockW = 744;
        lockH = 992;
      } else if (state.device === "ipad-landscape") {
        lockW = 1024;
        lockH = 744;
      } else {
        lockW = 393;
        lockH = 852;
      }
      var isLand = lockW > lockH;
      var t = (stretch - 1) / 1.3;
      var H_min = isLand ? Math.min(lockH * 0.145, lockW * 0.16) : Math.min(lockH * 0.115, lockW * 0.255);
      var H_max = isLand ? Math.min(lockH * (threeDig ? 0.50 : 0.48), lockW * 0.62) : Math.min(lockH * (threeDig ? 0.46 : 0.43), lockW * (threeDig ? 0.99 : 0.92));
      var H = H_min + t * (H_max - H_min);

      var stretchFactor = 1 + t * (isLand ? 1.45 : (threeDig ? 1.75 : 1.70));
      var userWf = Math.max(0, Math.min(1, (userW - 200) / 500));
      var wfShort = Math.max(0.15, Math.min(1, 0.34 + userWf * 0.72));
      var wfTall = Math.max(0.05, Math.min(1, (isLand ? 0.30 : 0.14) + userWf * 0.80));
      var wf = wfShort + t * (wfTall - wfShort);

      var condExp = isLand ? 0.18 : 0.30;
      var widthScale = 1 / Math.pow(stretchFactor, condExp);

      var headerW = lockW - (state.device === "ipad-landscape" && !state.fullscreen ? 80 : 36);
      var maxBoxW = isLand ? Math.min(headerW * 0.72, 680) : Math.min(headerW * 0.88, 620);
      var maxInnerW = Math.max(120, maxBoxW - 42);

      var allDigits = curHStr + curMStr;
      var sumW = 0;
      for (var i = 0; i < allDigits.length; i++) {
        sumW += getGlyphBoxWidth(allDigits.charAt(i), wf, stretchFactor, H, widthScale);
      }
      var baseUnit = H / stretchFactor;
      var digitGap = Math.max(3, baseUnit * (0.048 + t * 0.014));
      var colonMx = Math.max(6, digitGap * 1.65);
      var dotSize = Math.max(7, baseUnit * (0.11 + wf * 0.045));
      var dotGap = H * (0.18 + t * 0.06);

      var nGaps = Math.max(0, curHStr.length - 1) + Math.max(0, curMStr.length - 1);
      var estTotalW = sumW + nGaps * digitGap + dotSize + 2 * colonMx;
      if (estTotalW > maxInnerW) {
        var fitK = maxInnerW / estTotalW;
        widthScale *= fitK;
        digitGap *= fitK;
        colonMx *= fitK;
        dotSize = Math.max(6, dotSize * fitK);
      }

      root.style.setProperty("--clock-fit", "1");
      root.style.setProperty("--clock-digit-gap", digitGap.toFixed(1) + "px");
      root.style.setProperty("--clock-colon-mx", colonMx.toFixed(1) + "px");
      root.style.setProperty("--clock-colon-dot", dotSize.toFixed(1) + "px");
      root.style.setProperty("--clock-colon-gap", dotGap.toFixed(1) + "px");

      var vKey = curHStr + ":" + curMStr + "|" + wf.toFixed(3) + "|" + stretchFactor.toFixed(3) + "|" + H.toFixed(1) + "|" + widthScale.toFixed(3);
      if (vKey !== lastVectorKey) {
        lastVectorKey = vKey;
        var buildGroup = function (str) {
          var html = "";
          for (var k = 0; k < str.length; k++) html += makeIosDigitSvg(str.charAt(k), wf, stretchFactor, H, widthScale);
          return html;
        };
        var hSvg = buildGroup(curHStr);
        var mSvg = buildGroup(curMStr);
        $("glowH").innerHTML = hSvg;
        $("topH").innerHTML = hSvg;
        $("glowM").innerHTML = mSvg;
        $("topM").innerHTML = mSvg;
      }
    } else {
      lastVectorKey = "";
      root.style.setProperty("--clock-size-mult", "1");
      root.style.setProperty("--clock-colon-dot", "0.085em");
      root.style.setProperty("--clock-colon-gap", "0.14em");
      $("glowH").textContent = curHStr;
      $("topH").textContent = curHStr;
      $("glowM").textContent = curMStr;
      $("topM").textContent = curMStr;
      fitClockToContainer();
    }

    $("lblWeightVal").textContent = String(userW);
    $("lblStretchVal").textContent = stretch.toFixed(2) + "x";
    $("lblOffsetYVal").textContent = offsetY + "px";

    document.querySelectorAll("[data-stretch]").forEach(function (btn) {
      var val = parseFloat(btn.getAttribute("data-stretch"));
      btn.classList.toggle("active", Math.abs(val - stretch) < 0.04);
    });
  }

  function fitClockToContainer() {
    var root = document.documentElement;
    var lockEl = $("lockScreen");
    var timeEl = $("timeDisplay");
    var topLayer = document.querySelector("#timeDisplay .clock-top");
    if (!lockEl || !topLayer) return;

    root.style.setProperty("--clock-fit", "1");
    var lockW = lockEl.clientWidth;
    var contentW = topLayer.scrollWidth;
    if (lockW > 0 && contentW > 0) {
      var maxW = timeEl && timeEl.clientWidth > 40 ? Math.min(lockW * 0.82, timeEl.clientWidth - 24) : lockW * 0.80;
      if (contentW > maxW) {
        root.style.setProperty("--clock-fit", (maxW / contentW).toFixed(3));
      }
    }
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

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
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

    $("statusBar").classList.toggle("hidden", !state.showStatusBar);
    $("lockIconBtn").classList.toggle("hidden", !state.showLockIcon);
    $("bottomQuickActions").classList.toggle("hidden", !state.showBottomActions);
    $("widgetsRow").classList.toggle("hidden", !state.showWidgets);

    $("carrierText").textContent = state.carrier || "Viettel";
    $("widgetWeatherTemp").textContent = state.weatherTemp || "26°";
    $("widgetWeatherCity").textContent = state.weatherCity || "TP.HCM";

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
    $("btnUseLiveTime").classList.toggle("active", Boolean(state.liveTime));
    if (!state.liveTime) {
      $("inpCustomTime").value = state.customTime;
      $("inpCustomDate").value = state.customDate;
    }
    $("chk24h").checked = Boolean(state.use24h);
    $("selLanguage").value = state.language;
    $("rngClockStretch").value = String(state.clockStretch || 1.9);
    $("rngClockOffsetY").value = String(state.clockOffsetY || 0);
    $("rngFontWeight").value = String(state.clockWeight || 450);
    $("chkClockGlass").checked = Boolean(state.clockGlass);
    $("inpClockColor").value = state.clockColor || "#ffffff";
    $("rngWallpaperDim").value = String(state.wallpaperDim);
    $("rngWallpaperBlur").value = String(state.wallpaperBlur);
    $("chkShowStatusBar").checked = Boolean(state.showStatusBar);
    $("chkShowLockIcon").checked = Boolean(state.showLockIcon);
    $("chkShowBottomActions").checked = Boolean(state.showBottomActions);
    $("chkShowWidgets").checked = Boolean(state.showWidgets);
    $("inpWeatherTemp").value = state.weatherTemp;
    $("inpWeatherCity").value = state.weatherCity;
    $("inpCarrier").value = state.carrier;
    $("selNetwork").value = state.network;
    $("rngSignal").value = String(state.signal);
    $("rngBattery").value = String(state.battery);
    $("chkCharging").checked = Boolean(state.charging);
    $("inpPasscode").value = state.passcode || "";

    document.querySelectorAll(".font-chip").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-font") === state.clockFont);
    });
    document.querySelectorAll(".swatch").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-color").toLowerCase() === (state.clockColor || "").toLowerCase());
    });
  }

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
    $("timeDisplay").classList.remove("is-editing", "is-dragging");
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

  function bindEvents() {
    window.addEventListener("resize", function () {
      updateScale();
      renderClockStyle();
    });
    window.addEventListener("orientationchange", function () {
      setTimeout(function () {
        updateScale();
        renderClockStyle();
      }, 120);
    });

    function closePanelDrawer() {
      state.panelHidden = true;
      saveState();
      renderAll();
    }
    $("panelBackdrop").addEventListener("click", closePanelDrawer);
    $("btnClosePanel").addEventListener("click", closePanelDrawer);

    // Touch swipe-up from bottom to open Passcode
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

    // Hold clock in fullscreen to shrink back; in normal mode tap to edit, drag handle to stretch, drag body to move
    var timeDisplayEl = $("timeDisplay");
    var resizeHandleEl = $("clockResizeHandle");
    var dragBadgeEl = $("clockDragBadge");
    var dragMode = null;
    var dragStartY = 0;
    var dragOriginVal = 0;
    var dragMoved = false;

    resizeHandleEl.addEventListener("pointerdown", function (e) {
      if (state.fullscreen || e.button > 0) return;
      e.stopPropagation();
      dragMode = "stretch";
      dragStartY = e.clientY;
      dragOriginVal = Number(state.clockStretch) || 1.9;
      dragMoved = true;
      timeDisplayEl.classList.add("is-editing", "is-dragging");
      if (resizeHandleEl.setPointerCapture) {
        try { resizeHandleEl.setPointerCapture(e.pointerId); } catch (_) {}
      }
    });

    function onStretchMove(e) {
      if (dragMode !== "stretch") return;
      var dy = e.clientY - dragStartY;
      var next = Math.max(1, Math.min(2.3, dragOriginVal + dy / 120));
      state.clockStretch = Number(next.toFixed(2));
      $("rngClockStretch").value = String(state.clockStretch);
      dragBadgeEl.textContent = state.clockStretch.toFixed(2) + "x";
      renderClockStyle();
    }

    function endClockDrag(e) {
      if (e && e.stopPropagation) e.stopPropagation();
      if (!dragMode) return;
      dragMode = null;
      timeDisplayEl.classList.remove("is-dragging");
      saveState();
    }
    window.addEventListener("pointermove", onStretchMove);
    window.addEventListener("pointerup", endClockDrag);
    window.addEventListener("pointercancel", endClockDrag);

    timeDisplayEl.addEventListener("pointerdown", function (e) {
      if (e.button > 0) return;
      if (state.fullscreen) {
        clearClockHold();
        timeDisplayEl.classList.add("holding");
        clockHoldTimer = setTimeout(function () {
          clearClockHold();
          exitFullscreenMode();
        }, 650);
        return;
      }
      if (resizeHandleEl.contains(e.target)) return;
      dragStartY = e.clientY;
      dragOriginVal = Number(state.clockOffsetY) || 0;
      dragMoved = false;
      if (timeDisplayEl.classList.contains("is-editing")) {
        dragMode = "move";
        if (timeDisplayEl.setPointerCapture) {
          try { timeDisplayEl.setPointerCapture(e.pointerId); } catch (_) {}
        }
      }
    });

    timeDisplayEl.addEventListener("pointermove", function (e) {
      if (dragMode !== "move") return;
      var dy = e.clientY - dragStartY;
      if (Math.abs(dy) > 5) {
        dragMoved = true;
        timeDisplayEl.classList.add("is-dragging");
      }
      if (!dragMoved) return;
      var nextY = Math.round(Math.max(-20, Math.min(120, dragOriginVal + dy)));
      state.clockOffsetY = nextY;
      $("rngClockOffsetY").value = String(nextY);
      dragBadgeEl.textContent = (nextY >= 0 ? "+" : "") + nextY + "px";
      renderClockStyle();
    });

    timeDisplayEl.addEventListener("pointerup", function (e) {
      clearClockHold();
      if (state.fullscreen || resizeHandleEl.contains(e.target)) return;
      if (dragMode === "stretch" || (dragMode === "move" && dragMoved)) {
        endClockDrag(e);
        return;
      }
      dragMode = null;
      timeDisplayEl.classList.toggle("is-editing");
    });

    ["pointerleave", "pointercancel"].forEach(function (evt) {
      timeDisplayEl.addEventListener(evt, function () {
        clearClockHold();
        if (dragMode === "move") endClockDrag();
      });
    });

    lockScreenEl.addEventListener("pointerdown", function (e) {
      if (!timeDisplayEl.contains(e.target)) {
        timeDisplayEl.classList.remove("is-editing");
      }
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
      if (e.key === "Escape" && state.fullscreen) exitFullscreenMode();
      if ((e.key === "h" || e.key === "H") && document.activeElement.tagName !== "INPUT") {
        if (state.fullscreen) exitFullscreenMode();
        else enterFullscreenMode();
      }
    });

    // Lock icon & Bottom actions
    $("lockIconBtn").addEventListener("click", function () {
      state.isLocked = !state.isLocked;
      renderLockIcon();
    });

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

    // Time, Date & Visibility Toggles
    $("chkShowBezel").addEventListener("change", function () {
      state.showBezel = this.checked;
      saveState();
      renderAll();
    });

    $("btnUseLiveTime").addEventListener("click", function () {
      state.liveTime = true;
      saveState();
      renderAll();
    });

    $("dateDisplay").addEventListener("click", function () {
      if (state.fullscreen) return;
      state.panelHidden = false;
      saveState();
      renderAll();
      document.querySelectorAll(".tab-btn").forEach(function (t) {
        t.classList.toggle("active", t.getAttribute("data-tab") === "clock");
      });
      document.querySelectorAll(".tab-pane").forEach(function (p) {
        p.classList.toggle("active", p.getAttribute("data-pane") === "clock");
      });
      $("inpCustomDate").focus();
    });

    $("inpCustomTime").addEventListener("input", function () {
      if (!this.value) return;
      state.customTime = this.value;
      if (state.liveTime) {
        state.customDate = $("inpCustomDate").value || state.customDate;
      }
      state.liveTime = false;
      saveState();
      renderAll();
    });

    $("inpCustomDate").addEventListener("input", function () {
      if (!this.value) return;
      state.customDate = this.value;
      if (state.liveTime) {
        state.customTime = $("inpCustomTime").value || state.customTime;
      }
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

    $("chkShowStatusBar").addEventListener("change", function () {
      state.showStatusBar = this.checked;
      saveState();
      renderAll();
    });

    $("chkShowLockIcon").addEventListener("change", function () {
      state.showLockIcon = this.checked;
      saveState();
      renderAll();
    });

    $("chkShowBottomActions").addEventListener("change", function () {
      state.showBottomActions = this.checked;
      saveState();
      renderAll();
    });

    $("chkShowWidgets").addEventListener("change", function () {
      state.showWidgets = this.checked;
      saveState();
      renderAll();
    });

    ["inpWeatherTemp", "inpWeatherCity"].forEach(function (id) {
      $(id).addEventListener("input", function () {
        var key = id.replace("inp", "");
        key = key.charAt(0).toLowerCase() + key.slice(1);
        state[key] = this.value;
        saveState();
        renderAll();
      });
    });

    // Status bar details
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

    // Wallpaper & Quick Daily Shuffle
    $("btnRandomLook").addEventListener("click", function () {
      var list = window.IOS_WALLPAPERS || [];
      if (list.length > 1) {
        var candidates = list.filter(function (w) { return w.id !== state.wallpaperId; });
        var pick = candidates[Math.floor(Math.random() * candidates.length)];
        state.wallpaperId = pick.id;
        state.customWallpaperUrl = "";
      }
      var tints = ["#ffffff", "#e0f2fe", "#fde68a", "#fbcfe8", "#c4b5fd"];
      var stretches = [1.45, 1.65, 1.8, 2.15];
      state.clockColor = tints[Math.floor(Math.random() * tints.length)];
      state.clockStretch = stretches[Math.floor(Math.random() * stretches.length)];
      saveState();
      renderAll();
    });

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

    // Clock style & stretch
    document.querySelectorAll("[data-stretch]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.clockStretch = parseFloat(btn.getAttribute("data-stretch")) || 1.9;
        $("rngClockStretch").value = String(state.clockStretch);
        saveState();
        renderClockStyle();
      });
    });

    $("rngClockStretch").addEventListener("input", function () {
      state.clockStretch = parseFloat(this.value) || 1;
      saveState();
      renderClockStyle();
    });

    $("rngClockOffsetY").addEventListener("input", function () {
      state.clockOffsetY = Number(this.value) || 0;
      saveState();
      renderClockStyle();
    });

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

    // Optional notifications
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

  setInterval(function () {
    if (state.liveTime) formatDateAndTime();
  }, 1000);

  bindEvents();
  renderAll();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      if (state.clockFont !== "tall") fitClockToContainer();
    });
  }

  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    navigator.serviceWorker.register("./sw.js").catch(function () {});
  }
})();
