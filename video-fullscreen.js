(function () {
  var cachedSig = "";
  var cachedBlobUrl = "";
  var activeBuildToken = 0;

  var FONT_CSS = {
    sf: '-apple-system, BlinkMacSystemFont, "Inter", sans-serif',
    serif: '"Playfair Display", Georgia, serif',
    rounded: '"Rubik", -apple-system, sans-serif',
    modern: '"Space Grotesk", -apple-system, sans-serif'
  };

  function $(id) {
    return document.getElementById(id);
  }

  function hexToRgb(hex) {
    var m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec((hex || "").trim());
    if (!m) return { r: 255, g: 255, b: 255 };
    return {
      r: parseInt(m[1], 16),
      g: parseInt(m[2], 16),
      b: parseInt(m[3], 16)
    };
  }

  function rgbaStr(rgb, alpha) {
    return "rgba(" + rgb.r + "," + rgb.g + "," + rgb.b + "," + alpha + ")";
  }

  function getTargetMetrics(overrideSize) {
    var cssW, cssH;
    if (overrideSize && overrideSize.w > 0 && overrideSize.h > 0) {
      cssW = overrideSize.w;
      cssH = overrideSize.h;
    } else {
      var vw = window.innerWidth || 1024;
      var vh = window.innerHeight || 744;
      var isLand = vw >= vh;
      var sw = Math.max(1, (window.screen && window.screen.width) || vw);
      var sh = Math.max(1, (window.screen && window.screen.height) || vh);
      cssW = isLand ? Math.max(sw, sh) : Math.min(sw, sh);
      cssH = isLand ? Math.min(sw, sh) : Math.max(sw, sh);
      if (cssW < 320 || cssH < 320) {
        cssW = vw;
        cssH = vh;
      }
    }
    var dpr = Math.min(window.devicePixelRatio || 2, 3);
    var scale = dpr;
    var maxSide = Math.max(cssW * scale, cssH * scale);
    if (maxSide > 2880) {
      scale = (2880 / Math.max(cssW, cssH));
    }
    var W = Math.max(2, Math.round(cssW * scale) & ~1);
    var H = Math.max(2, Math.round(cssH * scale) & ~1);
    return {
      cssW: cssW,
      cssH: cssH,
      W: W,
      H: H,
      isLand: cssW > cssH
    };
  }

  function buildSignature(state, viewData, metrics) {
    return JSON.stringify({
      W: metrics.W,
      H: metrics.H,
      d: viewData.dateStr,
      h: viewData.hStr,
      m: viewData.mStr,
      c: state.carrier,
      n: state.network,
      sg: state.signal,
      b: state.battery,
      ch: state.charging,
      wp: state.wallpaperId,
      cw: state.customWallpaperUrl ? state.customWallpaperUrl.slice(0, 80) + ":" + state.customWallpaperUrl.length : "",
      wd: state.wallpaperDim,
      wb: state.wallpaperBlur,
      cf: state.clockFont,
      cs: state.clockStretch,
      cy: state.clockOffsetY,
      cwgt: state.clockWeight,
      cc: state.clockColor,
      cg: state.clockGlass,
      ssb: state.showStatusBar,
      sli: state.showLockIcon,
      sba: state.showBottomActions,
      sw: state.showWidgets,
      wt: state.weatherTemp,
      wc: state.weatherCity,
      lk: state.isLocked,
      nt: (state.notifications || []).slice(0, 3)
    });
  }

  function loadImageUrl(src) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      if (/^https?:/i.test(src) && src.indexOf(location.origin) !== 0) {
        img.crossOrigin = "anonymous";
      }
      img.onload = function () { resolve(img); };
      img.onerror = function () {
        if (img.crossOrigin) {
          var plain = new Image();
          plain.onload = function () { resolve(plain); };
          plain.onerror = reject;
          plain.src = src;
        } else {
          reject(new Error("Image load failed"));
        }
      };
      img.src = src;
    });
  }

  function drawCoverImage(ctx, img, cssW, cssH, blurPx) {
    var iw = img.naturalWidth || img.width || cssW;
    var ih = img.naturalHeight || img.height || cssH;
    var pad = blurPx > 0 ? blurPx * 2 : 0;
    var targetW = cssW + pad * 2;
    var targetH = cssH + pad * 2;
    var scale = Math.max(targetW / iw, targetH / ih);
    var dw = iw * scale;
    var dh = ih * scale;
    var dx = (cssW - dw) * 0.5;
    var dy = (cssH - dh) * 0.5;
    ctx.save();
    if (blurPx > 0 && "filter" in ctx) {
      ctx.filter = "blur(" + blurPx + "px)";
    }
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();
  }

  function drawRadialSpot(ctx, cx, cy, r, c0, c1) {
    var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, c0);
    g.addColorStop(1, c1);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cx * 4, cy * 4);
  }

  function drawPresetGradient(ctx, id, cssW, cssH) {
    var base = ctx.createLinearGradient(0, 0, 0, cssH);
    if (id === "northern-aurora") {
      base.addColorStop(0, "#020617");
      base.addColorStop(0.48, "#042f2e");
      base.addColorStop(1, "#020617");
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, cssW, cssH);
      var maxR = Math.max(cssW, cssH) * 0.54;
      drawRadialSpot(ctx, cssW * 0.30, cssH * 0.28, maxR, "rgba(52, 211, 153, 0.78)", "rgba(52, 211, 153, 0)");
      drawRadialSpot(ctx, cssW * 0.74, cssH * 0.38, maxR, "rgba(34, 211, 238, 0.65)", "rgba(34, 211, 238, 0)");
      drawRadialSpot(ctx, cssW * 0.46, cssH * 0.64, maxR, "rgba(168, 85, 247, 0.50)", "rgba(168, 85, 247, 0)");
    } else {
      base.addColorStop(0, "#431407");
      base.addColorStop(0.45, "#881337");
      base.addColorStop(1, "#1e1b4b");
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, cssW, cssH);
      var rMax = Math.max(cssW, cssH) * 0.56;
      drawRadialSpot(ctx, cssW * 0.75, cssH * 0.22, rMax, "rgba(253, 186, 116, 0.90)", "rgba(253, 186, 116, 0)");
      drawRadialSpot(ctx, cssW * 0.25, cssH * 0.42, rMax, "rgba(244, 63, 94, 0.78)", "rgba(244, 63, 94, 0)");
      drawRadialSpot(ctx, cssW * 0.70, cssH * 0.78, rMax, "rgba(124, 58, 237, 0.85)", "rgba(124, 58, 237, 0)");
    }
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function drawWifiIcon(ctx, cx, baseY) {
    ctx.save();
    ctx.strokeStyle = "#ffffff";
    ctx.fillStyle = "#ffffff";
    ctx.lineCap = "round";
    ctx.lineWidth = 1.65;
    var radii = [9.5, 6.2, 3.2];
    for (var i = 0; i < radii.length; i++) {
      ctx.beginPath();
      ctx.arc(cx, baseY, radii[i], Math.PI * 1.24, Math.PI * 1.76);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, baseY, 1.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawStatusBar(ctx, state, cssW, isPhone, hasNotch) {
    if (!state.showStatusBar) return;
    ctx.save();
    var padX = isPhone ? (hasNotch ? 28 : 22) : 20;
    var topY = isPhone ? (hasNotch ? 26 : 18) : 13;
    ctx.shadowColor = "rgba(0,0,0,0.28)";
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 1;

    if (isPhone) {
      ctx.fillStyle = "#ffffff";
      ctx.font = '600 13.5px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(state.carrier || "Viettel", padX, topY);
    }

    var cursorX = cssW - padX;
    var pct = Math.max(1, Math.min(100, Number(state.battery) || 86));

    // Battery cap
    var capW = 2;
    var capH = 5;
    cursorX -= capW;
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    roundRectPath(ctx, cursorX, topY - capH * 0.5, capW, capH, 1);
    ctx.fill();
    cursorX -= 1.5;

    // Battery body
    var batW = 26;
    var batH = 13;
    cursorX -= batW;
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    roundRectPath(ctx, cursorX, topY - batH * 0.5, batW, batH, 4);
    ctx.fill();

    var innerMaxW = batW - 3;
    var fillW = Math.max(2, (innerMaxW * pct) / 100);
    ctx.fillStyle = state.charging ? "#4ade80" : (pct <= 20 ? "#ef4444" : "#ffffff");
    roundRectPath(ctx, cursorX + 1.5, topY - batH * 0.5 + 1.5, fillW, batH - 3, 2.5);
    ctx.fill();

    if (state.charging) {
      ctx.fillStyle = "#0b0d12";
      ctx.beginPath();
      ctx.moveTo(cursorX + 14.5, topY - 4.2);
      ctx.lineTo(cursorX + 10.5, topY + 0.4);
      ctx.lineTo(cursorX + 13.2, topY + 0.4);
      ctx.lineTo(cursorX + 12.2, topY + 4.4);
      ctx.lineTo(cursorX + 16.2, topY - 0.3);
      ctx.lineTo(cursorX + 13.5, topY - 0.3);
      ctx.closePath();
      ctx.fill();
    } else if (isPhone) {
      ctx.shadowColor = "transparent";
      ctx.fillStyle = "#0b0d12";
      ctx.font = '800 9px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(pct), cursorX + batW * 0.5, topY + 0.4);
      ctx.shadowColor = "rgba(0,0,0,0.28)";
    }

    cursorX -= 6;
    if (!isPhone) {
      ctx.fillStyle = "#ffffff";
      ctx.font = '600 12px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      var pctStr = pct + "%";
      ctx.fillText(pctStr, cursorX, topY + 0.3);
      cursorX -= ctx.measureText(pctStr).width + 7;
    }

    // Wi-Fi icon (15px wide)
    drawWifiIcon(ctx, cursorX - 7.5, topY + 4.5);
    cursorX -= 20;

    // Network & signal bars
    if (state.network !== "Wi-Fi") {
      ctx.fillStyle = "#ffffff";
      ctx.font = '700 11.5px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      var netStr = state.network || "5G";
      ctx.fillText(netStr, cursorX, topY + 0.3);
      cursorX -= ctx.measureText(netStr).width + 6;

      var level = Number(state.signal) || 4;
      var heights = [4, 6.5, 9, 11];
      var barsW = 4 * 3 + 3 * 1.5;
      var barStartX = cursorX - barsW;
      var barBottomY = topY + 5.2;
      for (var i = 0; i < 4; i++) {
        ctx.fillStyle = i < level ? "#ffffff" : "rgba(255,255,255,0.32)";
        roundRectPath(ctx, barStartX + i * 4.5, barBottomY - heights[i], 3, heights[i], 1);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawLockIcon(ctx, cx, topY, locked) {
    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.shadowColor = "rgba(0,0,0,0.3)";
    ctx.shadowBlur = 6;
    var s = 18 / 24;
    ctx.translate(cx - 9, topY);
    ctx.scale(s, s);
    if (locked) {
      ctx.beginPath();
      roundRectPath(ctx, 4, 10, 16, 11, 2.2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.92)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(12, 7.5, 3.6, Math.PI, 0, false);
      ctx.moveTo(8.4, 7.5);
      ctx.lineTo(8.4, 10.5);
      ctx.moveTo(15.6, 7.5);
      ctx.lineTo(15.6, 10.5);
      ctx.stroke();
    } else {
      ctx.beginPath();
      roundRectPath(ctx, 4, 10, 16, 11, 2.2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.92)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(12, 7.5, 3.6, Math.PI, Math.PI * 1.82, false);
      ctx.moveTo(8.4, 7.5);
      ctx.lineTo(8.4, 10.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawClockAndHeader(ctx, state, viewData, metrics, isPhone, hasNotch) {
    var cssW = metrics.cssW;
    var cssH = metrics.cssH;
    var offsetY = Math.max(-20, Math.min(120, Number(state.clockOffsetY) || 0));
    var curY = (isPhone ? (hasNotch ? 58 : 38) : 28) + offsetY;

    if (state.showLockIcon) {
      drawLockIcon(ctx, cssW * 0.5, curY, state.isLocked);
      curY += 26;
    }

    // Date line
    var datePx = isPhone ? 16.5 : Math.max(16, Math.min(22, Math.min(cssW, cssH) * 0.025));
    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,0.94)";
    ctx.font = '500 ' + datePx.toFixed(1) + 'px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.shadowColor = "rgba(0,0,0,0.3)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 1;
    ctx.fillText(viewData.dateStr || "", cssW * 0.5, curY);
    ctx.restore();
    curY += datePx * 1.35 + 10;

    // Clock metrics matching app.js renderClockStyle
    var hStr = viewData.hStr || "07";
    var mStr = viewData.mStr || "20";
    var threeDig = hStr.length === 1;
    var stretch = Math.max(1, Math.min(2.3, Number(state.clockStretch) || 1.9));
    var userW = Math.max(200, Math.min(700, Number(state.clockWeight) || 450));
    var isTall = state.clockFont === "tall" && typeof window.drawIOS26Digit === "function";

    var effW = userW;
    var wdth = 100;
    var clockPx, dotEm, gapEm, mxEm;

    if (isTall) {
      var t = (stretch - 1) / 1.3;
      var wdthMin = metrics.isLand ? 48 : 32;
      wdth = 100 - Math.pow(t, 0.58) * (100 - wdthMin);
      var wBoostShort = 160;
      var wBoostTall = metrics.isLand ? 140 : 55;
      effW = Math.max(200, Math.min(700, Math.round(userW + wBoostShort + t * (wBoostTall - wBoostShort))));

      var capRatio = 0.74;
      var hMin = metrics.isLand
        ? Math.min(cssH * 0.148, cssW * 0.16)
        : Math.min(cssH * 0.112, cssW * 0.25);
      var hMax = metrics.isLand
        ? Math.min(cssH * (threeDig ? 0.49 : 0.46), cssW * 0.58)
        : Math.min(cssH * (threeDig ? 0.46 : 0.41), cssW * (threeDig ? 0.98 : 0.92));
      var targetCapH = hMin + t * (hMax - hMin);
      clockPx = targetCapH / capRatio;

      var wt = (effW - 200) / 500;
      var wd = (wdth - 32) / 68;
      var sxU = (30 + wt * 34) + wd * ((54 + wt * 80) - (30 + wt * 34));
      dotEm = (sxU * 1.28) / 1000;
      gapEm = Math.max(0.08, (0.455 * capRatio) - dotEm);
      mxEm = 0.020 + 0.016 * wd;
    } else {
      clockPx = metrics.isLand ? Math.min(cssH * 0.175, 132) : Math.min(cssW * 0.27, 134);
      dotEm = 0.085;
      gapEm = 0.14;
      mxEm = 0.025;
    }

    // Measure & fit to container like fitClockToContainer
    var headerW = cssW - 36;
    var maxBoxW = metrics.isLand ? Math.min(headerW * 0.74, 680) : Math.min(headerW * 0.94, 620);
    var maxInnerW = Math.max(120, maxBoxW - 32);
    var maxInnerH = metrics.isLand ? cssH * 0.47 : cssH * 0.44;

    var dotPx0 = dotEm * clockPx;
    var gapPx0 = gapEm * clockPx;
    var mxPx0 = mxEm * clockPx;
    var colonW0 = dotPx0 + mxPx0 * 2;
    var hW0 = 0, mW0 = 0;
    var i;

    if (isTall) {
      for (i = 0; i < hStr.length; i++) hW0 += window.measureIOS26Digit(hStr.charAt(i), clockPx, effW, wdth) + clockPx * 0.01;
      for (i = 0; i < mStr.length; i++) mW0 += window.measureIOS26Digit(mStr.charAt(i), clockPx, effW, wdth) + clockPx * 0.01;
    } else {
      ctx.save();
      ctx.font = effW + " " + clockPx.toFixed(1) + "px " + (FONT_CSS[state.clockFont] || FONT_CSS.sf);
      hW0 = ctx.measureText(hStr).width;
      mW0 = ctx.measureText(mStr).width;
      ctx.restore();
    }

    var contentW0 = hW0 + colonW0 + mW0;
    var contentH0 = clockPx * 0.78;
    var fit = 1;
    if (contentW0 > maxInnerW) fit = Math.min(fit, maxInnerW / contentW0);
    if (contentH0 > maxInnerH) fit = Math.min(fit, maxInnerH / contentH0);

    var finalPx = clockPx * fit;
    var dotPx = dotPx0 * fit;
    var gapPx = gapPx0 * fit;
    var mxPx = mxPx0 * fit;
    var colonW = dotPx + mxPx * 2;
    var hW = hW0 * fit;
    var mW = mW0 * fit;
    var totalW = hW + colonW + mW;
    var capH = finalPx * (isTall ? 0.74 : 0.72);
    var startX = (cssW - totalW) * 0.5;
    var baselineY = curY + capH;

    var rgb = hexToRgb(state.clockColor || "#ffffff");
    var isGlass = Boolean(state.clockGlass);

    ctx.save();
    if (isGlass) {
      var grad = ctx.createLinearGradient(0, baselineY - capH, 0, baselineY);
      grad.addColorStop(0, rgbaStr(rgb, 0.78));
      grad.addColorStop(0.48, rgbaStr(rgb, 0.54));
      grad.addColorStop(1, rgbaStr(rgb, 0.68));
      ctx.fillStyle = grad;
      ctx.shadowColor = "rgba(0,0,0,0.22)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 4;
    } else {
      ctx.fillStyle = rgbaStr(rgb, 1);
      ctx.shadowColor = "rgba(0,0,0,0.28)";
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 6;
    }

    if (isTall) {
      ctx.beginPath();
      var cx = startX;
      for (i = 0; i < hStr.length; i++) {
        cx += window.drawIOS26Digit(ctx, hStr.charAt(i), cx, baselineY, finalPx, effW, wdth) + finalPx * 0.01;
      }
      var colonX = cx + mxPx + dotPx * 0.5;
      cx += colonW;
      for (i = 0; i < mStr.length; i++) {
        cx += window.drawIOS26Digit(ctx, mStr.charAt(i), cx, baselineY, finalPx, effW, wdth) + finalPx * 0.01;
      }
      ctx.fill("nonzero");

      // Colon dots centered along cap height
      var dotR = dotPx * 0.5;
      var midY = baselineY - capH * 0.52;
      var dy = (gapPx + dotPx) * 0.5;
      ctx.fillStyle = isGlass ? rgbaStr(rgb, 0.66) : rgbaStr(rgb, 1);
      ctx.beginPath();
      ctx.arc(colonX, midY - dy, dotR, 0, Math.PI * 2);
      ctx.arc(colonX, midY + dy, dotR, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.font = effW + " " + finalPx.toFixed(1) + "px " + (FONT_CSS[state.clockFont] || FONT_CSS.sf);
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.fillText(hStr, startX, baselineY);
      var colX = startX + hW + mxPx + dotPx * 0.5;
      var mMidY = baselineY - capH * 0.5;
      var mDy = (gapPx + dotPx) * 0.5;
      ctx.beginPath();
      ctx.arc(colX, mMidY - mDy, dotPx * 0.5, 0, Math.PI * 2);
      ctx.arc(colX, mMidY + mDy, dotPx * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillText(mStr, startX + hW + colonW, baselineY);
    }
    ctx.restore();

    return baselineY + 18;
  }

  function drawWidgetsAndNotifs(ctx, state, cssW, cssH, topBoundY) {
    var bottomReserve = 96;
    var cursorBottom = cssH - bottomReserve;

    if (state.showWidgets) {
      var wy = Math.max(topBoundY + 12, cursorBottom - 68);
      var totalW = 140 + 14 + 58;
      var sx = (cssW - totalW) * 0.5;
      ctx.save();
      ctx.fillStyle = "rgba(24,28,38,0.44)";
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 1;
      roundRectPath(ctx, sx, wy, 140, 56, 28);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(sx + 26, wy + 28, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.font = '700 16px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
      ctx.fillText(state.weatherTemp || "26°", sx + 44, wy + 20);
      ctx.fillStyle = "rgba(255,255,255,0.82)";
      ctx.font = '500 11.5px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
      ctx.fillText(state.weatherCity || "TP.HCM", sx + 44, wy + 38);

      // Battery ring
      var rx = sx + 140 + 14 + 28;
      var ry = wy + 28;
      ctx.fillStyle = "rgba(24,28,38,0.44)";
      ctx.beginPath();
      ctx.arc(rx, ry, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      var pct = Math.max(1, Math.min(100, Number(state.battery) || 86));
      ctx.strokeStyle = "rgba(255,255,255,0.2)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(rx, ry, 18, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = pct <= 20 ? "#ef4444" : "#4ade80";
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(rx, ry, 18, -Math.PI * 0.5, -Math.PI * 0.5 + (Math.PI * 2 * pct) / 100);
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = '700 11px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText(pct + "%", rx, ry + 0.5);
      ctx.restore();
      cursorBottom = wy - 12;
    }

    var notifs = state.notifications || [];
    if (notifs.length) {
      var showList = notifs.slice(0, 3);
      var cardW = Math.min(440, cssW - 36);
      var cardX = (cssW - cardW) * 0.5;
      var cardH = 60;
      for (var i = showList.length - 1; i >= 0; i--) {
        var cy = cursorBottom - cardH;
        if (cy < topBoundY + 8) break;
        var item = showList[i];
        ctx.save();
        ctx.fillStyle = "rgba(24,28,38,0.52)";
        ctx.strokeStyle = "rgba(255,255,255,0.22)";
        ctx.lineWidth = 1;
        roundRectPath(ctx, cardX, cy, cardW, cardH, 20);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#2563eb";
        roundRectPath(ctx, cardX + 12, cy + 13, 34, 34, 9);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = '700 14px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText((item.app || "A").charAt(0).toUpperCase(), cardX + 29, cy + 30);

        ctx.textAlign = "left";
        ctx.fillStyle = "#ffffff";
        ctx.font = '600 13px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
        ctx.fillText(item.title || item.app || "Thông báo", cardX + 56, cy + 21);
        ctx.fillStyle = "rgba(255,255,255,0.82)";
        ctx.font = '400 12px -apple-system, BlinkMacSystemFont, "Inter", sans-serif';
        ctx.fillText((item.body || "").slice(0, 44), cardX + 56, cy + 40);
        ctx.restore();
        cursorBottom = cy - 8;
      }
    }
  }

  function drawQuickCircleButton(ctx, cx, cy, kind) {
    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    ctx.strokeStyle = "rgba(255,255,255,0.36)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#ffffff";
    if (kind === "flash") {
      roundRectPath(ctx, cx - 4.5, cy - 9, 9, 3.5, 1.2);
      ctx.fill();
      roundRectPath(ctx, cx - 3, cy - 4.5, 6, 13.5, 2.2);
      ctx.fill();
    } else {
      roundRectPath(ctx, cx - 9.5, cy - 5.5, 19, 13, 3);
      ctx.fill();
      roundRectPath(ctx, cx - 4, cy - 8, 8, 3, 1.2);
      ctx.fill();
      ctx.fillStyle = "rgba(25,28,38,0.85)";
      ctx.beginPath();
      ctx.arc(cx, cy + 1, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBottomBar(ctx, state, cssW, cssH, isPhone, hasNotch) {
    if (isPhone && state.showBottomActions) {
      var btnY = cssH - (hasNotch ? 62 : 46);
      drawQuickCircleButton(ctx, 56, btnY, "flash");
      drawQuickCircleButton(ctx, cssW - 56, btnY, "camera");
    }

    var barW = isPhone ? 136 : 220;
    var barH = 5;
    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,0.88)";
    roundRectPath(ctx, (cssW - barW) * 0.5, cssH - (hasNotch ? 14 : 15), barW, barH, 2.5);
    ctx.fill();
    ctx.restore();
  }

  function renderLockScreenToCanvas(canvas, state, viewData, overrideSize) {
    var metrics = getTargetMetrics(overrideSize);
    canvas.width = metrics.W;
    canvas.height = metrics.H;
    var ctx = canvas.getContext("2d");
    var cssW = metrics.cssW;
    var cssH = metrics.cssH;
    var isPhone = cssW < 600 && !metrics.isLand;
    var hasNotch = isPhone && (cssH / Math.max(1, cssW) >= 1.92);

    ctx.save();
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, metrics.W, metrics.H);
    ctx.scale(metrics.W / cssW, metrics.H / cssH);

    var blurPx = Number(state.wallpaperBlur) || 0;
    var bgPromise = Promise.resolve();
    var preset = null;
    if (!state.customWallpaperUrl && window.IOS_WALLPAPERS) {
      preset = window.IOS_WALLPAPERS.find(function (w) {
        return w.id === state.wallpaperId;
      }) || window.IOS_WALLPAPERS[0];
    }

    var imgUrl = state.customWallpaperUrl || "";
    if (!imgUrl && preset && preset.background) {
      var m = /url\("([^"]+)"\)/.exec(preset.background);
      if (m) imgUrl = m[1];
    }

    if (imgUrl) {
      bgPromise = loadImageUrl(imgUrl).then(function (img) {
        drawCoverImage(ctx, img, cssW, cssH, blurPx);
      }).catch(function () {
        drawPresetGradient(ctx, "ios17-sunset", cssW, cssH);
      });
    } else {
      drawPresetGradient(ctx, preset ? preset.id : "ios17-sunset", cssW, cssH);
    }

    return bgPromise.then(function () {
      var dimAlpha = (Number(state.wallpaperDim) || 0) / 100;
      if (dimAlpha > 0) {
        ctx.fillStyle = "rgba(0,0,0," + dimAlpha + ")";
        ctx.fillRect(0, 0, cssW, cssH);
      }

      drawStatusBar(ctx, state, cssW, isPhone, hasNotch);
      var afterClockY = drawClockAndHeader(ctx, state, viewData, metrics, isPhone, hasNotch);
      drawWidgetsAndNotifs(ctx, state, cssW, cssH, afterClockY);
      drawBottomBar(ctx, state, cssW, cssH, isPhone, hasNotch);
      ctx.restore();
      return metrics;
    });
  }

  function pickRecorderMime() {
    if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") {
      return "";
    }
    var candidates = [
      "video/mp4;codecs=avc1",
      "video/mp4",
      "video/mp4;codecs=avc1.42E01E",
      "video/webm;codecs=vp9",
      "video/webm"
    ];
    for (var i = 0; i < candidates.length; i++) {
      if (MediaRecorder.isTypeSupported(candidates[i])) return candidates[i];
    }
    return "";
  }

  function recordWithOptions(snapshotCanvas, mime, bps) {
    return new Promise(function (resolve, reject) {
      if (typeof MediaRecorder === "undefined") {
        reject(new Error("Trình duyệt không hỗ trợ MediaRecorder"));
        return;
      }
      var recCanvas = document.createElement("canvas");
      recCanvas.width = snapshotCanvas.width;
      recCanvas.height = snapshotCanvas.height;
      if (typeof recCanvas.captureStream !== "function") {
        reject(new Error("Trình duyệt không hỗ trợ canvas.captureStream"));
        return;
      }
      var rctx = recCanvas.getContext("2d");
      rctx.imageSmoothingEnabled = false;
      var stream = recCanvas.captureStream(10);
      var recorder;
      var recOpts = {};
      if (bps > 0) recOpts.videoBitsPerSecond = bps;
      if (mime) recOpts.mimeType = mime;
      try {
        recorder = Object.keys(recOpts).length ? new MediaRecorder(stream, recOpts) : new MediaRecorder(stream);
      } catch (_) {
        try {
          recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
        } catch (__) {
          recorder = new MediaRecorder(stream);
        }
      }

      var chunks = [];
      recorder.ondataavailable = function (e) {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      recorder.onerror = function (e) {
        stopLoop();
        reject(e && e.error ? e.error : new Error("Lỗi tạo video"));
      };
      recorder.onstop = function () {
        stream.getTracks().forEach(function (t) { t.stop(); });
        var outType = mime || (chunks[0] && chunks[0].type) || "video/mp4";
        var blob = new Blob(chunks, { type: outType });
        if (!blob.size) {
          reject(new Error("Video tạo ra rỗng"));
          return;
        }
        resolve(URL.createObjectURL(blob));
      };

      var running = true;
      var tick = 0;
      var timerId = 0;
      function drawFrame() {
        if (!running) return;
        rctx.drawImage(snapshotCanvas, 0, 0);
        // 2x2 subtle pulse survives YUV 4:2:0 subsampling so Retina H.264/VP9 keeps emitting frames
        rctx.fillStyle = (tick % 2 === 0) ? "rgba(0,0,0,0.01)" : "rgba(0,0,0,0.03)";
        rctx.fillRect(0, 0, 2, 2);
        tick += 1;
      }
      function stopLoop() {
        running = false;
        if (timerId) clearInterval(timerId);
      }

      drawFrame();
      recorder.start(200);
      timerId = setInterval(drawFrame, 95);
      setTimeout(function () {
        stopLoop();
        if (recorder.state !== "inactive") recorder.stop();
      }, 900);
    });
  }

  function recordSnapshotToBlob(snapshotCanvas) {
    var mime = pickRecorderMime();
    return recordWithOptions(snapshotCanvas, mime, 16000000).catch(function () {
      return recordWithOptions(snapshotCanvas, "", 0);
    });
  }

  function triggerNativeFullscreen(video) {
    if (!video) return false;
    try {
      video.currentTime = 0;
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
      if (typeof video.webkitEnterFullscreen === "function") {
        video.webkitEnterFullscreen();
        return true;
      }
      if (video.requestFullscreen) {
        var fp = video.requestFullscreen();
        if (fp && fp.catch) fp.catch(function () {});
        return true;
      }
      if (video.webkitRequestFullscreen) {
        video.webkitRequestFullscreen();
        return true;
      }
    } catch (_) {}
    return false;
  }

  function closeModal() {
    var modal = $("ytFsModal");
    var video = $("ytFsVideo");
    if (video) {
      try { video.pause(); } catch (_) {}
    }
    if (modal) modal.classList.add("hidden");
  }

  function attachVideoReady(video, blobUrl) {
    return new Promise(function (resolve) {
      var done = false;
      function finish() {
        if (done) return;
        done = true;
        video.removeEventListener("loadeddata", finish);
        video.removeEventListener("canplay", finish);
        resolve();
      }
      video.addEventListener("loadeddata", finish);
      video.addEventListener("canplay", finish);
      video.src = blobUrl;
      video.load();
      setTimeout(finish, 1500);
    });
  }

  function ensureBindings() {
    var modal = $("ytFsModal");
    var video = $("ytFsVideo");
    var btnLaunch = $("btnYtFsLaunch");
    var btnClose = $("btnYtFsClose");
    if (!modal || modal.dataset.bound === "1") return;
    modal.dataset.bound = "1";

    btnClose.addEventListener("click", closeModal);
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeModal();
    });
    btnLaunch.addEventListener("click", function () {
      if (btnLaunch.disabled) return;
      triggerNativeFullscreen(video);
    });

    if (video) {
      video.addEventListener("webkitendfullscreen", closeModal);
    }
    document.addEventListener("fullscreenchange", function () {
      if (!document.fullscreenElement && !document.webkitFullscreenElement && !modal.classList.contains("hidden")) {
        if (video) try { video.pause(); } catch (_) {}
      }
    });
  }

  function openVideoFullscreen(state, viewData) {
    ensureBindings();
    var modal = $("ytFsModal");
    var preview = $("ytFsPreview");
    var video = $("ytFsVideo");
    var statusEl = $("ytFsStatus");
    var btnLaunch = $("btnYtFsLaunch");
    if (!modal || !preview || !video) return;

    var metrics = getTargetMetrics();
    var sig = buildSignature(state, viewData, metrics);

    if (cachedSig === sig && cachedBlobUrl && video.src === cachedBlobUrl && video.readyState >= 2) {
      if (triggerNativeFullscreen(video)) return;
    }

    var token = ++activeBuildToken;
    modal.classList.remove("hidden");
    btnLaunch.disabled = true;
    statusEl.textContent = "Đang tạo video khóa màn hình đồng bộ (giữ nguyên thanh trạng thái 5G/pin giả)...";

    renderLockScreenToCanvas(preview, state, viewData)
      .then(function () {
        if (token !== activeBuildToken) return;
        return recordSnapshotToBlob(preview);
      })
      .then(function (blobUrl) {
        if (!blobUrl || token !== activeBuildToken) {
          if (blobUrl) URL.revokeObjectURL(blobUrl);
          return;
        }
        if (cachedBlobUrl && cachedBlobUrl !== blobUrl) {
          try { URL.revokeObjectURL(cachedBlobUrl); } catch (_) {}
        }
        cachedBlobUrl = blobUrl;
        cachedSig = sig;
        return attachVideoReady(video, blobUrl).then(function () {
          if (token !== activeBuildToken) return;
          btnLaunch.disabled = false;
          statusEl.textContent = "Đã sẵn sàng! Chạm nút bên dưới để mở toàn màn hình kiểu YouTube — đợi ~2 giây (hoặc chạm 1 lần) thanh điều khiển sẽ tự ẩn.";
        });
      })
      .catch(function (err) {
        if (token !== activeBuildToken) return;
        btnLaunch.disabled = true;
        statusEl.textContent = "Không tạo được video toàn màn hình: " + (err && err.message ? err.message : "Thiết bị chưa hỗ trợ");
      });
  }

  window.LockScreenVideoFS = {
    open: openVideoFullscreen,
    renderCanvas: renderLockScreenToCanvas,
    close: closeModal
  };
})();
