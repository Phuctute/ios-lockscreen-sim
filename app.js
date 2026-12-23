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
    customWallpaperId: "",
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

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        var initial = JSON.parse(JSON.stringify(DEFAULT_STATE));
        var w = window.innerWidth || 1280;
        var h = window.innerHeight || 800;
        if (w <= 900 || (h <= 540 && w > h)) {
          initial.panelHidden = true;
          initial.showBezel = false;
        }
        if (w <= 600 || (h <= 540 && w > h)) {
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

  var savedCustomWallpapers = [];
  var WP_DB_NAME = "ios_lockscreen_wp_db";
  var WP_STORE = "wallpapers";
  var WP_LS_FALLBACK = "ios_lockscreen_custom_wps_v1";

  function openWpDb() {
    return new Promise(function (resolve, reject) {
      if (typeof indexedDB === "undefined") {
        reject(new Error("no idb"));
        return;
      }
      var req = indexedDB.open(WP_DB_NAME, 1);
      req.onupgradeneeded = function (e) {
        var db = e.target.result;
        if (!db.objectStoreNames.contains(WP_STORE)) {
          db.createObjectStore(WP_STORE, { keyPath: "id" });
        }
      };
      req.onsuccess = function (e) { resolve(e.target.result); };
      req.onerror = function () { reject(req.error || new Error("idb open fail")); };
    });
  }

  function loadCustomWallpapersFromDb() {
    return openWpDb().then(function (db) {
      return new Promise(function (resolve) {
        var tx = db.transaction(WP_STORE, "readonly");
        var req = tx.objectStore(WP_STORE).getAll();
        req.onsuccess = function () {
          var list = (req.result || []).slice().sort(function (a, b) {
            return (b.createdAt || 0) - (a.createdAt || 0);
          });
          resolve(list);
        };
        req.onerror = function () { resolve([]); };
      });
    }).catch(function () {
      try {
        return JSON.parse(localStorage.getItem(WP_LS_FALLBACK) || "[]");
      } catch (_) {
        return [];
      }
    });
  }

  function putCustomWallpaperToDb(item) {
    return openWpDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(WP_STORE, "readwrite");
        tx.objectStore(WP_STORE).put(item);
        tx.oncomplete = function () { resolve(); };
        tx.onerror = function () { reject(tx.error); };
      });
    }).catch(function () {
      try {
        localStorage.setItem(WP_LS_FALLBACK, JSON.stringify(savedCustomWallpapers.slice(0, 8)));
      } catch (_) {}
    });
  }

  function deleteCustomWallpaperFromDb(id) {
    return openWpDb().then(function (db) {
      return new Promise(function (resolve) {
        var tx = db.transaction(WP_STORE, "readwrite");
        tx.objectStore(WP_STORE).delete(id);
        tx.oncomplete = function () { resolve(); };
        tx.onerror = function () { resolve(); };
      });
    }).catch(function () {
      try {
        localStorage.setItem(WP_LS_FALLBACK, JSON.stringify(savedCustomWallpapers));
      } catch (_) {}
    });
  }

  function readAndOptimizeWallpaperFile(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error("read fail")); };
      reader.onload = function (ev) {
        var rawUrl = ev.target.result;
        if (!rawUrl || rawUrl.length <= 1500000 || !/^data:image\//i.test(rawUrl)) {
          resolve(rawUrl);
          return;
        }
        var img = new Image();
        img.onload = function () {
          var maxSide = 2880;
          var w = img.naturalWidth || img.width;
          var h = img.naturalHeight || img.height;
          if (Math.max(w, h) <= maxSide) {
            resolve(rawUrl);
            return;
          }
          var s = maxSide / Math.max(w, h);
          var c = document.createElement("canvas");
          c.width = Math.round(w * s);
          c.height = Math.round(h * s);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL("image/jpeg", 0.9));
        };
        img.onerror = function () { resolve(rawUrl); };
        img.src = rawUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  function addCustomWallpaperItem(name, url) {
    var existing = savedCustomWallpapers.find(function (w) { return w.url === url; });
    if (existing) {
      state.customWallpaperId = existing.id;
      state.customWallpaperUrl = existing.url;
      saveState();
      renderWallpaper();
      renderWallpapersGrid();
      return Promise.resolve(existing);
    }
    var item = {
      id: "cw_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      name: (name || "Ảnh của tôi").slice(0, 28),
      url: url,
      createdAt: Date.now()
    };
    savedCustomWallpapers.unshift(item);
    state.customWallpaperId = item.id;
    state.customWallpaperUrl = item.url;
    saveState();
    renderWallpaper();
    renderWallpapersGrid();
    return putCustomWallpaperToDb(item);
  }

  function saveState() {
    var toStore = Object.assign({}, state);
    // Custom images live in IndexedDB so Safari localStorage quota never wipes them
    if (toStore.customWallpaperUrl && toStore.customWallpaperUrl.indexOf("data:") === 0 && toStore.customWallpaperUrl.length > 150000) {
      toStore.customWallpaperUrl = "";
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toStore));
    } catch (err) {
      try {
        toStore.customWallpaperUrl = "";
        localStorage.setItem(STORAGE_KEY, JSON.stringify(toStore));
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

    var availW = Math.max(120, viewport.clientWidth - 16);
    var availH = Math.max(120, viewport.clientHeight - 12);
    var scale = Math.max(0.18, Math.min(1, availW / baseW, availH / baseH));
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
    var showCellular = state.network !== "Wi-Fi" && state.network !== "none";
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

  function getLockDimensions() {
    var w, h;
    if (state.fullscreen) {
      w = window.innerWidth || 393;
      h = window.innerHeight || 852;
    } else if (state.device === "ipad-portrait") {
      w = 744;
      h = 992;
    } else if (state.device === "ipad-landscape") {
      w = 1024;
      h = 744;
    } else {
      w = 393;
      h = 852;
    }
    return { w: w, h: h, isLand: w > h };
  }

  function renderClockStyle(isThreeDigit) {
    var root = document.documentElement;
    var stretch = Math.max(1, Math.min(2.3, Number(state.clockStretch) || 1.9));
    var threeDig = typeof isThreeDigit === "boolean" ? isThreeDigit : (curHStr.length === 1);
    var userW = Math.max(200, Math.min(700, Number(state.clockWeight) || 450));
    var offsetY = Math.max(-20, Math.min(120, Number(state.clockOffsetY) || 0));
    var color = state.clockColor || "#ffffff";
    var timeEl = $("timeDisplay");
    var isTall = state.clockFont === "tall";
    var dim = getLockDimensions();
    var fontFamily = FONT_MAP[state.clockFont] || FONT_MAP.sf;
    var effW = userW;
    var tracking = "-0.025em";
    var clockPx, dotEm, gapEm, mxEm;

    if (isTall) {
      var t = (stretch - 1) / 1.3;
      var wdthMin = dim.isLand ? 48 : 32;
      var wdth = 100 - Math.pow(t, 0.58) * (100 - wdthMin);
      var wBoostShort = 160;
      var wBoostTall = dim.isLand ? 140 : 55;
      effW = Math.max(200, Math.min(700, Math.round(userW + wBoostShort + t * (wBoostTall - wBoostShort))));
      fontFamily = '"iOS26Time", -apple-system, sans-serif';
      tracking = "0em";

      var capRatio = 0.74;
      var hMin = dim.isLand
        ? Math.min(dim.h * 0.148, dim.w * 0.16)
        : Math.min(dim.h * 0.112, dim.w * 0.25);
      var hMax = dim.isLand
        ? Math.min(dim.h * (threeDig ? 0.49 : 0.46), dim.w * 0.58)
        : Math.min(dim.h * (threeDig ? 0.46 : 0.41), dim.w * (threeDig ? 0.98 : 0.92));
      var targetCapH = hMin + t * (hMax - hMin);
      clockPx = targetCapH / capRatio;

      var wt = (effW - 200) / 500;
      var wd = (wdth - 32) / 68;
      var sxU = (30 + wt * 34) + wd * ((54 + wt * 80) - (30 + wt * 34));
      dotEm = (sxU * 1.28) / 1000;
      gapEm = Math.max(0.08, (0.455 * capRatio) - dotEm);
      mxEm = 0.020 + 0.016 * wd;

      root.style.setProperty("--clock-vf", '"wght" ' + effW + ', "wdth" ' + wdth.toFixed(1));
    } else {
      clockPx = dim.isLand
        ? Math.min(dim.h * 0.175, 132)
        : Math.min(dim.w * 0.27, 134);
      dotEm = 0.085;
      gapEm = 0.14;
      mxEm = 0.025;
      root.style.setProperty("--clock-vf", "normal");
    }

    root.style.setProperty("--clock-font", fontFamily);
    root.style.setProperty("--clock-weight", String(effW));
    root.style.setProperty("--clock-px", clockPx.toFixed(1) + "px");
    root.style.setProperty("--clock-tracking", tracking);
    root.style.setProperty("--clock-colon-dot", dotEm.toFixed(4) + "em");
    root.style.setProperty("--clock-colon-gap", gapEm.toFixed(4) + "em");
    root.style.setProperty("--clock-colon-mx", mxEm.toFixed(4) + "em");
    root.style.setProperty("--clock-color", color);
    root.style.setProperty("--clock-y", offsetY + "px");

    timeEl.classList.toggle("clock-glass", Boolean(state.clockGlass));
    timeEl.classList.toggle("clock-wide", !isTall);
    timeEl.classList.toggle("clock-tinted", color.toLowerCase() !== "#ffffff");

    $("glowH").textContent = curHStr;
    $("topH").textContent = curHStr;
    $("glowM").textContent = curMStr;
    $("topM").textContent = curMStr;
    fitClockToContainer();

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
    var topLayer = document.querySelector("#timeDisplay .clock-top");
    if (!topLayer) return;

    root.style.setProperty("--clock-fit", "1");
    var dim = getLockDimensions();
    var headerPad = state.device === "ipad-landscape" && !state.fullscreen ? 80 : 36;
    var headerW = dim.w - headerPad;
    var maxBoxW = dim.isLand ? Math.min(headerW * 0.74, 680) : Math.min(headerW * 0.94, 620);
    var maxInnerW = Math.max(120, maxBoxW - 32);
    var maxInnerH = dim.isLand ? dim.h * 0.47 : dim.h * 0.44;
    var contentW = topLayer.scrollWidth;
    var contentH = topLayer.scrollHeight;
    var fit = 1;
    if (contentW > maxInnerW) fit = Math.min(fit, maxInnerW / contentW);
    if (contentH > maxInnerH) fit = Math.min(fit, maxInnerH / contentH);
    root.style.setProperty("--clock-fit", fit.toFixed(3));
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
        state.customWallpaperId = "";
        state.customWallpaperUrl = "";
        saveState();
        renderWallpaper();
        renderWallpapersGrid();
      });
      grid.appendChild(btn);
    });

    var customWrap = $("customWallpaperWrap");
    var customGrid = $("customWallpaperGrid");
    var countEl = $("customWpCount");
    if (!customWrap || !customGrid) return;
    customGrid.innerHTML = "";
    if (!savedCustomWallpapers.length) {
      customWrap.classList.add("hidden");
      return;
    }
    customWrap.classList.remove("hidden");
    if (countEl) countEl.textContent = String(savedCustomWallpapers.length);

    savedCustomWallpapers.forEach(function (item) {
      var card = document.createElement("div");
      var isActive = (state.customWallpaperId && state.customWallpaperId === item.id) || state.customWallpaperUrl === item.url;
      card.className = "wp-thumb" + (isActive ? " active" : "");
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.style.backgroundImage = 'url("' + item.url.replace(/"/g, '\\"') + '")';

      var label = document.createElement("span");
      label.textContent = item.name || "Ảnh riêng";
      card.appendChild(label);

      var delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "wp-del";
      delBtn.title = "Xóa hình nền đã lưu";
      delBtn.textContent = "×";
      delBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        savedCustomWallpapers = savedCustomWallpapers.filter(function (w) { return w.id !== item.id; });
        if (state.customWallpaperId === item.id || state.customWallpaperUrl === item.url) {
          state.customWallpaperId = "";
          state.customWallpaperUrl = "";
          saveState();
          renderWallpaper();
        }
        deleteCustomWallpaperFromDb(item.id);
        renderWallpapersGrid();
      });
      card.appendChild(delBtn);

      card.addEventListener("click", function () {
        state.customWallpaperId = item.id;
        state.customWallpaperUrl = item.url;
        saveState();
        renderWallpaper();
        renderWallpapersGrid();
      });
      customGrid.appendChild(card);
    });
  }

  function renderWallpaper() {
    window.applyWallpaperToElement($("wallpaperLayer"), state);
    $("wallpaperDimLayer").style.background = "rgba(0,0,0," + ((Number(state.wallpaperDim) || 0) / 100) + ")";
    $("lblDimVal").textContent = (Number(state.wallpaperDim) || 0) + "%";
    $("lblBlurVal").textContent = (Number(state.wallpaperBlur) || 0) + "px";
  }

  function isAppleTouchDevice() {
    var ua = navigator.userAgent || "";
    return Boolean(
      window.navigator.standalone ||
      /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
    );
  }

  function renderAll() {
    document.body.classList.remove("device-iphone", "device-ipad-portrait", "device-ipad-landscape");
    document.body.classList.add("device-" + state.device);
    document.body.classList.toggle("no-bezel", !state.showBezel);
    document.documentElement.classList.toggle("fullscreen-mode", Boolean(state.fullscreen));
    document.body.classList.toggle("fullscreen-mode", Boolean(state.fullscreen));
    document.body.classList.toggle("apple-touch-fs", Boolean(state.fullscreen && isAppleTouchDevice()));
    var themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute("content", state.fullscreen ? "#000000" : "#090b10");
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
    $("selNetwork").value = (state.network === "Wi-Fi" ? "none" : state.network);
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
    var isStandalonePwa = Boolean(
      window.navigator.standalone ||
      (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches)
    );
    if (!isStandalonePwa) {
      var rootEl = document.documentElement;
      try {
        if (rootEl.requestFullscreen) {
          var p = rootEl.requestFullscreen();
          if (p && p.catch) p.catch(function () {});
        } else if (rootEl.webkitRequestFullscreen) {
          rootEl.webkitRequestFullscreen();
        }
      } catch (_) {}
    }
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

    $("btnYoutubeFullscreen").addEventListener("click", function () {
      if (window.LockScreenVideoFS) {
        window.LockScreenVideoFS.open(state, {
          dateStr: $("dateDisplay").textContent,
          hStr: curHStr,
          mStr: curMStr
        });
      }
    });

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
        state.customWallpaperId = "";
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
      var files = this.files ? Array.prototype.slice.call(this.files) : [];
      if (!files.length) return;
      var inputEl = this;
      Promise.all(files.map(function (file) {
        return readAndOptimizeWallpaperFile(file).then(function (dataUrl) {
          var cleanName = file.name.replace(/\.[^.]+$/, "");
          return addCustomWallpaperItem(cleanName, dataUrl);
        });
      })).finally(function () {
        inputEl.value = "";
      });
    });

    $("btnApplyWallpaperUrl").addEventListener("click", function () {
      var url = $("inpWallpaperUrl").value.trim();
      if (!url) return;
      var shortName = url.split("/").pop().split("?")[0] || "Link ảnh";
      addCustomWallpaperItem(shortName, url);
      $("inpWallpaperUrl").value = "";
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
  loadCustomWallpapersFromDb().then(function (list) {
    savedCustomWallpapers = list;
    if (state.customWallpaperId && !state.customWallpaperUrl) {
      var match = list.find(function (w) { return w.id === state.customWallpaperId; });
      if (match) {
        state.customWallpaperUrl = match.url;
        renderWallpaper();
      }
    }
    renderWallpapersGrid();
  });
  if (document.fonts) {
    if (document.fonts.ready) {
      document.fonts.ready.then(fitClockToContainer);
    }
    if (document.fonts.addEventListener) {
      document.fonts.addEventListener("loadingdone", fitClockToContainer);
    }
  }

  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).then(function (reg) {
      if (reg && reg.update) reg.update().catch(function () {});
    }).catch(function () {});
  }
})();
