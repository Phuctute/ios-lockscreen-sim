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

  function makeIosDigitSvg(d, unitW, H, sw) {
    var ratio = H / unitW;
    var W = d === "1" ? unitW * 0.64 : unitW;
    var xL = sw / 2;
    var xR = W - sw / 2;
    var yT = sw / 2;
    var yB = H - sw / 2;
    var iw = Math.max(4, xR - xL);
    var ih = Math.max(8, yB - yT);
    var rx = iw / 2;
    var ry = Math.min(ih * 0.46, Math.max(rx * 1.02, Math.min(rx * 1.42, rx * (0.98 + Math.max(0, ratio - 1.35) * 0.13))));
    var f = function (n) { return n.toFixed(2); };
    var paths = "";

    if (d === "0") {
      paths = '<rect x="' + f(xL) + '" y="' + f(yT) + '" width="' + f(iw) + '" height="' + f(ih) + '" rx="' + f(rx) + '" ry="' + f(ry) + '" />';
    } else if (d === "1") {
      var sx1 = xR - iw * 0.16;
      var flagDrop = Math.min(ih * 0.19, Math.max(sw * 1.35, ry * 0.85));
      var y1L = yT + flagDrop;
      var dx1 = Math.max(2, sx1 - xL);
      var yTop1 = sw * 0.2;
      for (var i1 = 0; i1 < 3; i1++) {
        var dy1 = Math.max(2, y1L - yTop1);
        yTop1 = (sw / 2) * (Math.hypot(dx1, dy1) - dy1) / dx1;
      }
      paths =
        '<path d="M ' + f(sx1) + ' 0 L ' + f(sx1) + ' ' + f(H) + '" />' +
        '<path d="M ' + f(xL) + ' ' + f(y1L) + ' L ' + f(sx1) + ' ' + f(yTop1) + '" />';
    } else if (d === "2") {
      var ry2 = Math.min(ry, ih * 0.28);
      var cx2 = xL + rx;
      var cy2 = yT + ry2;
      var xStart2 = ratio < 1.65 ? cx2 - rx * 0.968 : xL;
      var yStart2 = ratio < 1.65 ? cy2 - ry2 * 0.251 : cy2;
      var yTurn = yT + Math.min(ih * 0.34, ry2 * 1.22);
      var c1y = yTurn + (yB - yTurn) * 0.30;
      var c2y = yB - (yB - yTurn) * 0.30;
      var dy2 = Math.max(2, yB - c2y);
      var footX = xL;
      var c2x = xL + iw * 0.20;
      for (var i2 = 0; i2 < 4; i2++) {
        c2x = footX + Math.max(2, (xR - footX) * 0.22);
        var dx2 = c2x - footX;
        footX = (sw / 2) * (Math.hypot(dx2, dy2) + dx2) / dy2;
      }
      c2x = footX + Math.max(2, (xR - footX) * 0.22);
      paths =
        '<path d="M ' + f(xStart2) + ' ' + f(yStart2) + ' A ' + f(rx) + ' ' + f(ry2) + ' 0 0 1 ' + f(xR) + ' ' + f(cy2) + ' L ' + f(xR) + ' ' + f(yTurn) + ' C ' + f(xR) + ' ' + f(c1y) + ', ' + f(c2x) + ' ' + f(c2y) + ', ' + f(footX) + ' ' + f(yB) + ' L ' + f(W) + ' ' + f(yB) + '" stroke-linejoin="miter" stroke-miterlimit="6" />';
    } else if (d === "3") {
      var yMid3 = yT + ih * 0.465;
      var ry3T = Math.min(ry, (yMid3 - yT) * 0.48);
      var ry3B = Math.min(ry, (yB - yMid3) * 0.48);
      var cx3 = xL + rx;
      var sin3 = ratio < 1.65 ? 0.964 : 1.0;
      var cos3 = ratio < 1.65 ? 0.266 : 0.0;
      var xTip3 = cx3 - rx * sin3;
      var yTopTip3 = (yT + ry3T) - ry3T * cos3;
      var yBotTip3 = (yB - ry3B) + ry3B * cos3;
      var xWaist = xL + iw * 0.34;
      var xProng = xL + iw * 0.48;
      paths =
        '<path d="M ' + f(xTip3) + ' ' + f(yTopTip3) + ' A ' + f(rx) + ' ' + f(ry3T) + ' 0 0 1 ' + f(xR) + ' ' + f(yT + ry3T) + ' L ' + f(xR) + ' ' + f(yMid3 - ry3T) + ' A ' + f(xR - xProng) + ' ' + f(ry3T) + ' 0 0 1 ' + f(xProng) + ' ' + f(yMid3) + ' L ' + f(xWaist) + ' ' + f(yMid3) + '" />' +
        '<path d="M ' + f(xWaist) + ' ' + f(yMid3) + ' L ' + f(xProng) + ' ' + f(yMid3) + ' A ' + f(xR - xProng) + ' ' + f(ry3B) + ' 0 0 1 ' + f(xR) + ' ' + f(yMid3 + ry3B) + ' L ' + f(xR) + ' ' + f(yB - ry3B) + ' A ' + f(rx) + ' ' + f(ry3B) + ' 0 0 1 ' + f(xTip3) + ' ' + f(yBotTip3) + '" />';
    } else if (d === "4") {
      var sx4 = xR - iw * 0.20;
      var yBar = yT + ih * (ratio > 2.2 ? 0.77 : 0.72);
      var xTop4 = sx4;
      var dx04 = xL;
      for (var i4 = 0; i4 < 4; i4++) {
        var dx4 = Math.max(2, xTop4 - dx04);
        var L4 = Math.hypot(dx4, yBar);
        dx04 = (sw / 2) * (L4 + dx4) / yBar;
        xTop4 = sx4 + (sw / 2) * (1 - L4 / yBar);
      }
      var slope4 = Math.max(2, xTop4 - dx04) / yBar;
      var xExt4 = xTop4 + sw * slope4;
      paths =
        '<path d="M ' + f(sx4) + ' 0 L ' + f(sx4) + ' ' + f(H) + '" />' +
        '<path d="M ' + f(xExt4) + ' ' + f(-sw) + ' L ' + f(dx04) + ' ' + f(yBar) + ' L ' + f(W) + ' ' + f(yBar) + '" stroke-linejoin="miter" stroke-miterlimit="6" />';
    } else if (d === "5") {
      var yMid5 = Math.max(yT + sw * 1.48, yT + ih * 0.42);
      var yArch5 = yMid5 - Math.min(sw * 0.14, (yMid5 - yT) * 0.08);
      var ry5B = Math.min(ry, (yB - yArch5) * 0.47);
      var xTop5 = xL + iw * 0.05;
      var xApex = xL + iw * 0.52;
      var cx5 = xL + rx;
      var sin5 = ratio < 1.65 ? 0.964 : 1.0;
      var cos5 = ratio < 1.65 ? 0.266 : 0.0;
      var xEnd5 = cx5 - rx * sin5;
      var yEnd5 = (yB - ry5B) + ry5B * cos5;
      paths =
        '<path d="M ' + f(xR - iw * 0.04) + ' ' + f(yT) + ' L ' + f(xTop5) + ' ' + f(yT) + ' L ' + f(xTop5) + ' ' + f(yMid5) + ' C ' + f(xTop5 + iw * 0.16) + ' ' + f(yMid5) + ', ' + f(xApex - iw * 0.18) + ' ' + f(yArch5) + ', ' + f(xApex) + ' ' + f(yArch5) + ' A ' + f(xR - xApex) + ' ' + f(ry5B) + ' 0 0 1 ' + f(xR) + ' ' + f(yArch5 + ry5B) + ' L ' + f(xR) + ' ' + f(yB - ry5B) + ' A ' + f(rx) + ' ' + f(ry5B) + ' 0 0 1 ' + f(xEnd5) + ' ' + f(yEnd5) + '" stroke-linejoin="miter" stroke-miterlimit="6" />';
    } else if (d === "6" || d === "9") {
      var yBowlBot = yT + ih * (ratio < 1.85 ? 0.50 : 0.53);
      var ryLoop = Math.min(ry, (yBowlBot - yT) * 0.49);
      var ryTail = Math.min(ry, (yB - yBowlBot) * 0.68);
      var freeDrop = (yB - ryTail) - yBowlBot;
      var tailPath;
      if (freeDrop < sw * 1.45) {
        var endX = (xL + rx) - rx * 0.90;
        var endY = (yB - ryTail) + ryTail * 0.436;
        tailPath = '<path d="M ' + f(xR) + ' ' + f(yT + ryLoop) + ' L ' + f(xR) + ' ' + f(yB - ryTail) + ' A ' + f(rx) + ' ' + f(ryTail) + ' 0 0 1 ' + f(endX) + ' ' + f(endY) + '" />';
      } else {
        var stubRise = Math.min(ih * 0.11, ryTail * 0.72, Math.max(0, freeDrop - sw * 1.45));
        tailPath = '<path d="M ' + f(xR) + ' ' + f(yT + ryLoop) + ' L ' + f(xR) + ' ' + f(yB - ryTail) + ' A ' + f(rx) + ' ' + f(ryTail) + ' 0 0 1 ' + f(xL) + ' ' + f(yB - ryTail) + ' L ' + f(xL) + ' ' + f(yB - ryTail - stubRise) + '" />';
      }
      var inner69 =
        '<path d="M ' + f(xR) + ' ' + f(yT + ryLoop) + ' L ' + f(xR) + ' ' + f(yBowlBot - ryLoop) + ' A ' + f(rx) + ' ' + f(ryLoop) + ' 0 0 1 ' + f(xL) + ' ' + f(yBowlBot - ryLoop) + ' L ' + f(xL) + ' ' + f(yT + ryLoop) + ' A ' + f(rx) + ' ' + f(ryLoop) + ' 0 0 1 ' + f(xR) + ' ' + f(yT + ryLoop) + '" />' +
        tailPath;
      paths = d === "6"
        ? '<g transform="rotate(180 ' + f(W / 2) + ' ' + f(H / 2) + ')">' + inner69 + '</g>'
        : inner69;
    } else if (d === "7") {
      var xFoot7 = xL + iw * 0.24;
      var dy7 = Math.max(2, H - yT);
      var xCorner7 = xR;
      for (var i7 = 0; i7 < 4; i7++) {
        var dx7 = Math.max(2, xCorner7 - xFoot7);
        xCorner7 = W - (sw / 2) * (Math.hypot(dx7, dy7) + dx7) / dy7;
      }
      var slope7 = Math.max(2, xCorner7 - xFoot7) / dy7;
      var xExt7 = xFoot7 - sw * slope7;
      paths =
        '<path d="M 0 ' + f(yT) + ' L ' + f(xCorner7) + ' ' + f(yT) + ' L ' + f(xExt7) + ' ' + f(H + sw) + '" stroke-linejoin="miter" stroke-miterlimit="6" />';
    } else if (d === "8") {
      var yMid8 = yT + ih * 0.47;
      var inset = iw * 0.035;
      var ry8T = Math.min(ry, (yMid8 - yT) * 0.49);
      var ry8B = Math.min(ry, (yB - yMid8) * 0.49);
      paths =
        '<rect x="' + f(xL + inset) + '" y="' + f(yT) + '" width="' + f(iw - inset * 2) + '" height="' + f(yMid8 - yT) + '" rx="' + f(rx - inset) + '" ry="' + f(ry8T) + '" />' +
        '<rect x="' + f(xL) + '" y="' + f(yMid8) + '" width="' + f(iw) + '" height="' + f(yB - yMid8) + '" rx="' + f(rx) + '" ry="' + f(ry8B) + '" />';
    }

    return '<svg width="' + f(W) + '" height="' + f(H) + '" viewBox="0 0 ' + f(W) + ' ' + f(H) + '" fill="none" stroke="currentColor" stroke-width="' + f(sw) + '" stroke-linecap="butt" style="overflow:hidden;display:block">' + paths + '</svg>';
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
    var isVector = state.clockFont === "tall";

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

      var allDigits = curHStr + curMStr;
      var totalUnits = 0;
      for (var i = 0; i < allDigits.length; i++) {
        totalUnits += allDigits.charAt(i) === "1" ? 0.64 : 1.00;
      }
      var headerW = lockW - (state.device === "ipad-landscape" && !state.fullscreen ? 80 : 36);
      var maxBoxW = isLand ? Math.min(headerW * 0.72, 680) : Math.min(headerW * 0.88, 620);
      var maxInnerW = Math.max(120, maxBoxW - 42);
      var unitW_short = Math.min(H_min * 0.68, maxInnerW / (totalUnits + 0.85));
      var unitW_tall = Math.min(maxInnerW / (totalUnits + 0.85), H_max * (isLand ? 0.36 : 0.30));
      var unitW = unitW_short + t * (unitW_tall - unitW_short);

      var digitGap = Math.max(4, unitW * (0.11 + t * 0.03));
      var colonMx = Math.max(4, digitGap * 0.85);
      var wf = Math.max(0, Math.min(1, (userW - 200) / 500));
      var swRatio = (0.16 - t * 0.02) + wf * (0.16 - t * 0.02);
      var sw = Math.max(3, Math.min(unitW * 0.29, H * 0.155, unitW * swRatio));
      var dotSize = Math.max(8, sw * 1.22);
      var dotGap = H * (0.19 + t * 0.05);

      var nGaps = Math.max(0, curHStr.length - 1) + Math.max(0, curMStr.length - 1);
      var estTotalW = totalUnits * unitW + nGaps * digitGap + dotSize + 2 * colonMx;
      if (estTotalW > maxInnerW) {
        var fitK = maxInnerW / estTotalW;
        unitW *= fitK;
        digitGap *= fitK;
        colonMx *= fitK;
        sw = Math.max(3, sw * fitK);
        dotSize = Math.max(6, dotSize * fitK);
      }

      root.style.setProperty("--clock-fit", "1");
      root.style.setProperty("--clock-digit-gap", digitGap.toFixed(1) + "px");
      root.style.setProperty("--clock-colon-mx", colonMx.toFixed(1) + "px");
      root.style.setProperty("--clock-colon-dot", dotSize.toFixed(1) + "px");
      root.style.setProperty("--clock-colon-gap", dotGap.toFixed(1) + "px");

      var vKey = curHStr + ":" + curMStr + "|" + unitW.toFixed(1) + "|" + H.toFixed(1) + "|" + sw.toFixed(2);
      if (vKey !== lastVectorKey) {
        lastVectorKey = vKey;
        var buildGroup = function (str) {
          var html = "";
          for (var k = 0; k < str.length; k++) html += makeIosDigitSvg(str.charAt(k), unitW, H, sw);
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
