(function () {
  function svgBg(svgMarkup) {
    return 'url("data:image/svg+xml;utf8,' + encodeURIComponent(svgMarkup.trim()) + '")';
  }

  window.IOS_WALLPAPERS = [
    {
      id: "ios18-default",
      name: "iOS 18 Sắc Màu",
      background: [
        "radial-gradient(circle at 22% 20%, rgba(255, 196, 107, 0.88), transparent 46%)",
        "radial-gradient(circle at 78% 24%, rgba(236, 72, 153, 0.82), transparent 48%)",
        "radial-gradient(circle at 65% 68%, rgba(56, 189, 248, 0.85), transparent 52%)",
        "radial-gradient(circle at 20% 80%, rgba(79, 70, 229, 0.9), transparent 55%)",
        "linear-gradient(155deg, #1e1b4b 0%, #312e81 45%, #0f172a 100%)"
      ].join(", ")
    },
    {
      id: "ios18-dark",
      name: "iOS 18 Tối",
      background: [
        "radial-gradient(circle at 72% 26%, rgba(59, 130, 246, 0.45), transparent 45%)",
        "radial-gradient(circle at 28% 58%, rgba(168, 85, 247, 0.42), transparent 50%)",
        "radial-gradient(circle at 60% 82%, rgba(244, 63, 94, 0.36), transparent 46%)",
        "linear-gradient(160deg, #05070e 0%, #0b1120 55%, #02040a 100%)"
      ].join(", ")
    },
    {
      id: "ios26-liquid",
      name: "iOS 26 Liquid Glass",
      background: [
        svgBg(`
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1200" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#0ea5e9"/>
                <stop offset="50%" stop-color="#6366f1"/>
                <stop offset="100%" stop-color="#ec4899"/>
              </linearGradient>
              <radialGradient id="orb1" cx="30%" cy="30%" r="55%">
                <stop offset="0%" stop-color="#a5f3fc" stop-opacity="0.95"/>
                <stop offset="60%" stop-color="#38bdf8" stop-opacity="0.45"/>
                <stop offset="100%" stop-color="#1e1b4b" stop-opacity="0"/>
              </radialGradient>
              <radialGradient id="orb2" cx="72%" cy="62%" r="50%">
                <stop offset="0%" stop-color="#fbcfe8" stop-opacity="0.9"/>
                <stop offset="55%" stop-color="#c084fc" stop-opacity="0.45"/>
                <stop offset="100%" stop-color="#312e81" stop-opacity="0"/>
              </radialGradient>
            </defs>
            <rect width="800" height="1200" fill="url(#g1)"/>
            <circle cx="240" cy="360" r="340" fill="url(#orb1)"/>
            <circle cx="580" cy="760" r="360" fill="url(#orb2)"/>
            <path d="M-80 650 Q260 440 520 690 T900 560 L900 1260 L-80 1260 Z" fill="rgba(255,255,255,0.14)"/>
            <path d="M-60 420 Q300 620 560 360 T900 450" fill="none" stroke="rgba(255,255,255,0.34)" stroke-width="18"/>
          </svg>
        `)
      ].join(", ")
    },
    {
      id: "ipad-m4-waves",
      name: "iPad Pro M4",
      background: [
        svgBg(`
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#050816"/>
                <stop offset="100%" stop-color="#0c1938"/>
              </linearGradient>
              <linearGradient id="ribbon" x1="0" y1="0" x2="1" y2="0.6">
                <stop offset="0%" stop-color="#22d3ee"/>
                <stop offset="48%" stop-color="#3b82f6"/>
                <stop offset="100%" stop-color="#a855f7"/>
              </linearGradient>
            </defs>
            <rect width="1000" height="1000" fill="url(#bg)"/>
            <path d="M-100 640 C200 300 420 820 740 420 C880 250 1020 340 1120 260 L1120 540 C860 660 660 980 340 760 C160 640 20 880 -100 840 Z" fill="url(#ribbon)" opacity="0.88"/>
            <path d="M-80 420 C180 180 460 580 760 220 C900 70 1020 180 1120 140" fill="none" stroke="#67e8f9" stroke-width="26" opacity="0.48"/>
          </svg>
        `)
      ].join(", ")
    },
    {
      id: "iphone16-desert",
      name: "iPhone 16 Titan Sa Mạc",
      background: [
        "radial-gradient(circle at 52% 46%, rgba(251, 191, 146, 0.92), rgba(194, 120, 74, 0.65) 36%, transparent 66%)",
        "radial-gradient(circle at 22% 24%, rgba(120, 74, 48, 0.72), transparent 52%)",
        "radial-gradient(circle at 80% 78%, rgba(245, 158, 11, 0.4), transparent 50%)",
        "linear-gradient(170deg, #1b120d 0%, #382217 48%, #120b08 100%)"
      ].join(", ")
    },
    {
      id: "astronomy-earth",
      name: "Thiên Văn Trái Đất",
      background: [
        svgBg(`
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1200" preserveAspectRatio="xMidYMid slice">
            <defs>
              <radialGradient id="planet" cx="38%" cy="32%" r="62%">
                <stop offset="0%" stop-color="#60a5fa"/>
                <stop offset="38%" stop-color="#1d4ed8"/>
                <stop offset="76%" stop-color="#0f172a"/>
                <stop offset="100%" stop-color="#020617"/>
              </radialGradient>
              <radialGradient id="atmo" cx="50%" cy="50%" r="52%">
                <stop offset="82%" stop-color="#38bdf8" stop-opacity="0"/>
                <stop offset="96%" stop-color="#7dd3fc" stop-opacity="0.65"/>
                <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
              </radialGradient>
            </defs>
            <rect width="800" height="1200" fill="#02040a"/>
            <circle cx="120" cy="140" r="1.5" fill="#fff" opacity="0.7"/>
            <circle cx="660" cy="210" r="2" fill="#fff" opacity="0.8"/>
            <circle cx="520" cy="110" r="1.2" fill="#fff" opacity="0.6"/>
            <circle cx="240" cy="260" r="1.4" fill="#fff" opacity="0.7"/>
            <circle cx="400" cy="860" r="410" fill="url(#atmo)"/>
            <circle cx="400" cy="860" r="375" fill="url(#planet)"/>
            <path d="M180 760 Q320 690 460 760 T690 730" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="28" stroke-linecap="round"/>
            <path d="M140 890 Q350 820 560 910" fill="none" stroke="rgba(167,243,208,0.26)" stroke-width="34" stroke-linecap="round"/>
          </svg>
        `)
      ].join(", ")
    },
    {
      id: "ios17-sunset",
      name: "iOS 17 Hoàng Hôn",
      background: [
        "radial-gradient(circle at 75% 22%, rgba(253, 186, 116, 0.9), transparent 46%)",
        "radial-gradient(circle at 25% 42%, rgba(244, 63, 94, 0.78), transparent 52%)",
        "radial-gradient(circle at 70% 78%, rgba(124, 58, 237, 0.85), transparent 54%)",
        "linear-gradient(175deg, #431407 0%, #881337 45%, #1e1b4b 100%)"
      ].join(", ")
    },
    {
      id: "northern-aurora",
      name: "Cực Quang Bắc Cực",
      background: [
        "radial-gradient(circle at 30% 28%, rgba(52, 211, 153, 0.78), transparent 48%)",
        "radial-gradient(circle at 74% 38%, rgba(34, 211, 238, 0.65), transparent 46%)",
        "radial-gradient(circle at 46% 64%, rgba(168, 85, 247, 0.5), transparent 52%)",
        "linear-gradient(180deg, #020617 0%, #042f2e 48%, #020617 100%)"
      ].join(", ")
    }
  ];

  window.applyWallpaperToElement = function (el, state) {
    if (!el) return;
    if (state.customWallpaperUrl) {
      el.style.backgroundImage = 'url("' + state.customWallpaperUrl.replace(/"/g, '\\"') + '")';
    } else {
      var preset = window.IOS_WALLPAPERS.find(function (w) {
        return w.id === state.wallpaperId;
      }) || window.IOS_WALLPAPERS[0];
      el.style.backgroundImage = preset.background;
    }
    el.style.filter = "blur(" + (Number(state.wallpaperBlur) || 0) + "px)";
  };
})();
