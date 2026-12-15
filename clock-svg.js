(function () {
  function f(n) {
    return Number(n).toFixed(2);
  }

  function buildCharMarkup(ch, offsetX, W, H, S, colonW) {
    var p = S / 2 + 3;
    var x0 = p;
    var x1 = W - p;
    var cx = W / 2;
    var y0 = p;
    var y1 = H - p;
    var cy = H / 2;
    var r = (x1 - x0) / 2;

    if (ch === ":") {
      var dotR = S * 0.54;
      var cX = offsetX + colonW / 2;
      var dy1 = y0 + (y1 - y0) * 0.36;
      var dy2 = y0 + (y1 - y0) * 0.66;
      return {
        fillPrimitives:
          '<circle cx="' + f(cX) + '" cy="' + f(dy1) + '" r="' + f(dotR) + '"/>' +
          '<circle cx="' + f(cX) + '" cy="' + f(dy2) + '" r="' + f(dotR) + '"/>',
        strokePrimitives: ""
      };
    }

    var g = "";
    var ox = offsetX;

    switch (ch) {
      case "0":
        g = '<rect x="' + f(ox + x0) + '" y="' + f(y0) + '" width="' + f(x1 - x0) + '" height="' + f(y1 - y0) + '" rx="' + f(r) + '" ry="' + f(r) + '"/>';
        break;
      case "1": {
        var sx = ox + cx + 6;
        g = '<path d="M ' + f(ox + x0 + 8) + ' ' + f(y0 + r * 0.72) + ' L ' + f(sx) + ' ' + f(y0) + ' L ' + f(sx) + ' ' + f(y1) + '"/>';
        break;
      }
      case "2":
        g = '<path d="M ' + f(ox + x0) + ' ' + f(y0 + r) +
          ' A ' + f(r) + ' ' + f(r) + ' 0 0 1 ' + f(ox + x1) + ' ' + f(y0 + r) +
          ' C ' + f(ox + x1) + ' ' + f(y0 + r * 1.85) + ' ' + f(ox + x0) + ' ' + f(y1 - r * 1.15) + ' ' + f(ox + x0) + ' ' + f(y1) +
          ' L ' + f(ox + x1) + ' ' + f(y1) + '"/>';
        break;
      case "3": {
        var rx3 = (x1 - x0 - 3) / 2;
        var ry3 = r * 0.85;
        var wx = ox + cx - 4;
        g = '<path d="M ' + f(ox + x0 + 3) + ' ' + f(y0 + ry3) +
          ' A ' + f(rx3) + ' ' + f(ry3) + ' 0 0 1 ' + f(ox + x1) + ' ' + f(y0 + ry3) +
          ' L ' + f(ox + x1) + ' ' + f(cy - r * 0.52) +
          ' A ' + f(x1 - (cx - 4)) + ' ' + f(r * 0.52) + ' 0 0 1 ' + f(wx) + ' ' + f(cy) +
          ' A ' + f(x1 - (cx - 4)) + ' ' + f(r * 0.52) + ' 0 0 1 ' + f(ox + x1) + ' ' + f(cy + r * 0.52) +
          ' L ' + f(ox + x1) + ' ' + f(y1 - ry3) +
          ' A ' + f(rx3) + ' ' + f(ry3) + ' 0 0 1 ' + f(ox + x0 + 3) + ' ' + f(y1 - ry3) + '"/>';
        break;
      }
      case "4": {
        var xStem = ox + x1 - r * 0.34;
        var yBar = y0 + (y1 - y0) * 0.71;
        g = '<path d="M ' + f(xStem) + ' ' + f(y1) + ' L ' + f(xStem) + ' ' + f(y0) + ' L ' + f(ox + x0) + ' ' + f(yBar) + ' L ' + f(ox + x1) + ' ' + f(yBar) + '"/>';
        break;
      }
      case "5":
        g = '<path d="M ' + f(ox + x1 - 2) + ' ' + f(y0) +
          ' L ' + f(ox + x0 + 2) + ' ' + f(y0) +
          ' L ' + f(ox + x0 + 2) + ' ' + f(cy - r * 0.32) +
          ' C ' + f(ox + x0 + r * 0.75) + ' ' + f(cy - r * 0.92) + ' ' + f(ox + x1) + ' ' + f(cy - r * 0.62) + ' ' + f(ox + x1) + ' ' + f(cy + r * 0.22) +
          ' L ' + f(ox + x1) + ' ' + f(y1 - r) +
          ' A ' + f(r) + ' ' + f(r) + ' 0 0 1 ' + f(ox + x0) + ' ' + f(y1 - r) + '"/>';
        break;
      case "6":
        g = '<path d="M ' + f(ox + x1 - 3) + ' ' + f(y0 + r * 0.65) +
          ' A ' + f(r - 1.5) + ' ' + f(r * 0.82) + ' 0 0 0 ' + f(ox + x0) + ' ' + f(y0 + r * 0.82) +
          ' L ' + f(ox + x0) + ' ' + f(y1 - r) +
          ' A ' + f(r) + ' ' + f(r) + ' 0 1 0 ' + f(ox + x1) + ' ' + f(y1 - r) +
          ' L ' + f(ox + x1) + ' ' + f(cy + r * 0.24) +
          ' A ' + f(r) + ' ' + f(r * 0.85) + ' 0 0 0 ' + f(ox + x0) + ' ' + f(cy + r * 0.24) + '"/>';
        break;
      case "7":
        g = '<path d="M ' + f(ox + x0) + ' ' + f(y0) +
          ' L ' + f(ox + x1) + ' ' + f(y0) +
          ' Q ' + f(ox + x1 - r * 0.45) + ' ' + f(cy) + ' ' + f(ox + x0 + r * 0.36) + ' ' + f(y1) + '"/>';
        break;
      case "8": {
        var topW = x1 - x0 - 4;
        var topR = topW / 2;
        var midOverlap = Math.max(2, S * 0.12);
        g =
          '<rect x="' + f(ox + x0 + 2) + '" y="' + f(y0) + '" width="' + f(topW) + '" height="' + f(cy - y0 + midOverlap) + '" rx="' + f(topR) + '" ry="' + f(topR * 0.88) + '"/>' +
          '<rect x="' + f(ox + x0) + '" y="' + f(cy - midOverlap) + '" width="' + f(x1 - x0) + '" height="' + f(y1 - cy + midOverlap) + '" rx="' + f(r) + '" ry="' + f(r * 0.88) + '"/>';
        break;
      }
      case "9":
        g = '<path d="M ' + f(ox + x0 + 3) + ' ' + f(y1 - r * 0.65) +
          ' A ' + f(r - 1.5) + ' ' + f(r * 0.82) + ' 0 0 0 ' + f(ox + x1) + ' ' + f(y1 - r * 0.82) +
          ' L ' + f(ox + x1) + ' ' + f(y0 + r) +
          ' A ' + f(r) + ' ' + f(r) + ' 0 1 0 ' + f(ox + x0) + ' ' + f(y0 + r) +
          ' L ' + f(ox + x0) + ' ' + f(cy - r * 0.24) +
          ' A ' + f(r) + ' ' + f(r * 0.85) + ' 0 0 0 ' + f(ox + x1) + ' ' + f(cy - r * 0.24) + '"/>';
        break;
      default:
        break;
    }

    return { fillPrimitives: "", strokePrimitives: g };
  }

  function buildIOS26ClockSVGMarkup(timeStr, options) {
    var opts = options || {};
    var stretch = Math.max(1, Math.min(2.2, Number(opts.stretch) || 1.65));
    var weight = Math.max(300, Math.min(700, Number(opts.weight) || 400));
    var color = opts.color || "#ffffff";
    var glass = opts.glass !== false;

    var H = Math.round(118 + (stretch - 1) * 115);
    var S = 8 + ((weight - 300) / 400) * 9;
    var W = 82;
    var gap = 10;
    var colonW = 24;

    var chars = String(timeStr || "07:20").split("");
    var totalW = 0;
    for (var i = 0; i < chars.length; i++) {
      totalW += chars[i] === ":" ? colonW : W;
      if (i < chars.length - 1) totalW += gap;
    }

    var strokeParts = "";
    var fillParts = "";
    var cursorX = 0;
    for (var j = 0; j < chars.length; j++) {
      var ch = chars[j];
      var res = buildCharMarkup(ch, cursorX, W, H, S, colonW);
      strokeParts += res.strokePrimitives;
      fillParts += res.fillPrimitives;
      cursorX += (ch === ":" ? colonW : W) + gap;
    }

    var digitCount = chars.filter(function (c) { return c !== ":"; }).length;
    var widthPct = digitCount <= 3 ? "84%" : "100%";

    if (!glass) {
      return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + f(totalW) + " " + H + '" style="width:' + widthPct + '">' +
        '<g fill="none" stroke="' + color + '" stroke-width="' + f(S) + '" stroke-linecap="round" stroke-linejoin="round">' + strokeParts + "</g>" +
        '<g fill="' + color + '">' + fillParts + "</g>" +
        "</svg>"
      );
    }

    var defs =
      "<defs>" +
      '  <linearGradient id="ios26GlassBody" x1="0.15" y1="0" x2="0.85" y2="1">' +
      '    <stop offset="0%" stop-color="' + color + '" stop-opacity="0.86"/>' +
      '    <stop offset="40%" stop-color="' + color + '" stop-opacity="0.46"/>' +
      '    <stop offset="68%" stop-color="' + color + '" stop-opacity="0.34"/>' +
      '    <stop offset="100%" stop-color="' + color + '" stop-opacity="0.76"/>' +
      "  </linearGradient>" +
      '  <linearGradient id="ios26GlassRim" x1="0" y1="0" x2="1" y2="1">' +
      '    <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>' +
      '    <stop offset="50%" stop-color="#ffffff" stop-opacity="0.28"/>' +
      '    <stop offset="100%" stop-color="#ffffff" stop-opacity="0.72"/>' +
      "  </linearGradient>" +
      "</defs>";

    var layerOverlay =
      '<g class="svg-clock-overlay" style="mix-blend-mode:overlay;opacity:0.78">' +
      '  <g fill="none" stroke="#ffffff" stroke-width="' + f(S) + '" stroke-linecap="round" stroke-linejoin="round">' + strokeParts + "</g>" +
      '  <g fill="#ffffff">' + fillParts + "</g>" +
      "</g>";

    var layerBody =
      '<g class="svg-clock-body">' +
      '  <g fill="none" stroke="url(#ios26GlassBody)" stroke-width="' + f(S) + '" stroke-linecap="round" stroke-linejoin="round">' + strokeParts + "</g>" +
      '  <g fill="url(#ios26GlassBody)">' + fillParts + "</g>" +
      "</g>";

    var layerRim =
      '<g class="svg-clock-sheen" transform="translate(-0.5, -0.9)" opacity="0.34">' +
      '  <g fill="none" stroke="url(#ios26GlassRim)" stroke-width="' + f(S + 1.5) + '" stroke-linecap="round" stroke-linejoin="round">' + strokeParts + "</g>" +
      '  <g fill="url(#ios26GlassRim)">' + fillParts + "</g>" +
      "</g>";

    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + f(totalW) + " " + H + '" style="width:' + widthPct + '">' +
      defs + layerRim + layerOverlay + layerBody +
      "</svg>"
    );
  }

  window.buildIOS26ClockSVGMarkup = buildIOS26ClockSVGMarkup;

  window.renderIOS26ClockSVG = function (containerEl, timeStr, options) {
    if (!containerEl) return;
    containerEl.innerHTML = buildIOS26ClockSVGMarkup(timeStr, options);
  };
})();
