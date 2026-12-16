(function () {
  function svgBg(svgMarkup) {
    return 'url("data:image/svg+xml;utf8,' + encodeURIComponent(svgMarkup.trim()) + '")';
  }

  window.IOS_WALLPAPERS = [
    {
      id: "ios26-titan-glass",
      name: "iOS 26 Titan Glass",
      background: [
        svgBg(`
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1200" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="tBg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#2c221b"/>
                <stop offset="45%" stop-color="#19161b"/>
                <stop offset="100%" stop-color="#3a2f26"/>
              </linearGradient>
              <linearGradient id="tWave1" x1="0.1" y1="0" x2="0.9" y2="1">
                <stop offset="0%" stop-color="#f6e7d4"/>
                <stop offset="35%" stop-color="#c9a882"/>
                <stop offset="72%" stop-color="#615249"/>
                <stop offset="100%" stop-color="#171419"/>
              </linearGradient>
              <linearGradient id="tWave2" x1="0.8" y1="0.1" x2="0.2" y2="0.9">
                <stop offset="0%" stop-color="#e5d9ce"/>
                <stop offset="40%" stop-color="#8b7d77"/>
                <stop offset="78%" stop-color="#312c36"/>
                <stop offset="100%" stop-color="#121015"/>
              </linearGradient>
              <linearGradient id="tWave3" x1="0" y1="0.2" x2="1" y2="0.8">
                <stop offset="0%" stop-color="#fbf2e6"/>
                <stop offset="45%" stop-color="#b49a7f"/>
                <stop offset="100%" stop-color="#242026"/>
              </linearGradient>
              <radialGradient id="tSpec" cx="62%" cy="28%" r="48%">
                <stop offset="0%" stop-color="#fff4e6" stop-opacity="0.72"/>
                <stop offset="55%" stop-color="#d6b792" stop-opacity="0.24"/>
                <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
              </radialGradient>
            </defs>
            <rect width="800" height="1200" fill="url(#tBg)"/>
            <path d="M-80 -40 C120 120 120 340 280 420 C460 510 720 380 880 280 L880 1280 L-80 1280 Z" fill="url(#tWave2)"/>
            <path d="M-60 280 C160 150 380 390 620 260 C740 195 820 140 880 110 L880 780 C660 880 420 620 160 760 C40 825 -20 900 -60 960 Z" fill="url(#tWave1)" opacity="0.92"/>
            <path d="M-80 680 C140 520 380 610 640 430 C760 345 840 310 880 290 L880 1280 L-80 1280 Z" fill="url(#tWave3)" opacity="0.88"/>
            <path d="M-60 920 C180 780 460 880 720 690 C800 630 850 590 880 570 L880 1280 L-60 1280 Z" fill="url(#tWave2)" opacity="0.94"/>
            <ellipse cx="480" cy="340" rx="420" ry="380" fill="url(#tSpec)"/>
            <path d="M-40 278 C170 150 390 385 630 255 C745 192 820 138 880 108" fill="none" stroke="rgba(255,248,238,0.68)" stroke-width="3"/>
            <path d="M-60 676 C150 518 385 606 645 426 C762 344 840 308 880 288" fill="none" stroke="rgba(255,246,232,0.58)" stroke-width="2.5"/>
            <path d="M-40 916 C188 776 462 874 722 686 C802 628 850 588 880 568" fill="none" stroke="rgba(255,255,255,0.44)" stroke-width="2"/>
          </svg>
        `)
      ].join(", ")
    },
    {
      id: "ios26-sky",
      name: "iOS 26 Sky",
      background: [
        svgBg(`
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1200" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="skyBase" x1="0" y1="0" x2="0.4" y2="1">
                <stop offset="0%" stop-color="#0ea5e9"/>
                <stop offset="45%" stop-color="#2563eb"/>
                <stop offset="100%" stop-color="#1e1b4b"/>
              </linearGradient>
              <linearGradient id="skyGlass1" x1="0.1" y1="0" x2="0.9" y2="1">
                <stop offset="0%" stop-color="#e0f2fe" stop-opacity="0.92"/>
                <stop offset="38%" stop-color="#38bdf8" stop-opacity="0.65"/>
                <stop offset="100%" stop-color="#1d4ed8" stop-opacity="0.72"/>
              </linearGradient>
              <linearGradient id="skyGlass2" x1="0.8" y1="0" x2="0.2" y2="1">
                <stop offset="0%" stop-color="#bae6fd" stop-opacity="0.75"/>
                <stop offset="48%" stop-color="#60a5fa" stop-opacity="0.48"/>
                <stop offset="100%" stop-color="#312e81" stop-opacity="0.85"/>
              </linearGradient>
              <radialGradient id="skyOrb" cx="35%" cy="22%" r="55%">
                <stop offset="0%" stop-color="#f0f9ff" stop-opacity="0.95"/>
                <stop offset="55%" stop-color="#7dd3fc" stop-opacity="0.35"/>
                <stop offset="100%" stop-color="#0284c7" stop-opacity="0"/>
              </radialGradient>
            </defs>
            <rect width="800" height="1200" fill="url(#skyBase)"/>
            <circle cx="260" cy="240" r="420" fill="url(#skyOrb)"/>
            <path d="M-80 460 C120 300 380 480 640 280 C750 195 830 175 880 170 L880 1280 L-80 1280 Z" fill="url(#skyGlass2)"/>
            <path d="M-80 690 C160 540 420 710 680 510 C780 435 845 415 880 405 L880 1280 L-80 1280 Z" fill="url(#skyGlass1)" opacity="0.86"/>
            <path d="M-60 940 C200 810 490 920 760 740 C820 700 855 680 880 670 L880 1280 L-60 1280 Z" fill="url(#skyGlass2)" opacity="0.92"/>
            <path d="M-60 458 C130 302 385 478 645 278 C752 195 830 175 880 170" fill="none" stroke="rgba(255,255,255,0.68)" stroke-width="2.5"/>
            <path d="M-60 688 C170 538 425 708 685 508 C782 434 845 414 880 404" fill="none" stroke="rgba(255,255,255,0.56)" stroke-width="2.2"/>
          </svg>
        `)
      ].join(", ")
    },
    {
      id: "ios26-dusk",
      name: "iOS 26 Dusk",
      background: [
        svgBg(`
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1200" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="duskBase" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#3b2667"/>
                <stop offset="48%" stop-color="#bc3f67"/>
                <stop offset="100%" stop-color="#6b4e90"/>
              </linearGradient>
              <linearGradient id="duskWave1" x1="0.2" y1="0" x2="0.8" y2="1">
                <stop offset="0%" stop-color="#ff9a8b" stop-opacity="0.94"/>
                <stop offset="48%" stop-color="#f45c7a" stop-opacity="0.78"/>
                <stop offset="100%" stop-color="#5d3b7d" stop-opacity="0.88"/>
              </linearGradient>
              <linearGradient id="duskWave2" x1="0.8" y1="0" x2="0.2" y2="1">
                <stop offset="0%" stop-color="#ffe0d8" stop-opacity="0.86"/>
                <stop offset="45%" stop-color="#c39bd3" stop-opacity="0.72"/>
                <stop offset="100%" stop-color="#4a3b7a" stop-opacity="0.92"/>
              </linearGradient>
              <radialGradient id="duskGlow" cx="72%" cy="46%" r="52%">
                <stop offset="0%" stop-color="#ffd1c4" stop-opacity="0.72"/>
                <stop offset="60%" stop-color="#f06d7d" stop-opacity="0.28"/>
                <stop offset="100%" stop-color="#4a2b6e" stop-opacity="0"/>
              </radialGradient>
            </defs>
            <rect width="800" height="1200" fill="url(#duskBase)"/>
            <ellipse cx="520" cy="540" rx="440" ry="420" fill="url(#duskGlow)"/>
            <path d="M-80 560 C140 390 360 560 580 340 C700 220 800 210 880 230 L880 1280 L-80 1280 Z" fill="url(#duskWave1)"/>
            <path d="M-80 790 C150 650 380 820 650 640 C760 565 835 555 880 565 L880 1280 L-80 1280 Z" fill="url(#duskWave2)" opacity="0.92"/>
            <path d="M-60 980 C210 860 480 960 780 820 L880 780 L880 1280 L-60 1280 Z" fill="url(#duskWave2)" opacity="0.86"/>
            <path d="M-60 558 C145 392 365 558 585 340 C702 222 800 212 880 230" fill="none" stroke="rgba(255,236,230,0.58)" stroke-width="2.5"/>
            <path d="M-60 788 C155 650 385 818 652 640 C760 566 835 556 880 565" fill="none" stroke="rgba(255,245,242,0.54)" stroke-width="2"/>
          </svg>
        `)
      ].join(", ")
    },
    {
      id: "ios26-halo",
      name: "iOS 26 Halo",
      background: [
        svgBg(`
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1200" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="haloBase" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#67e8f9"/>
                <stop offset="50%" stop-color="#a78bfa"/>
                <stop offset="100%" stop-color="#f9a8d4"/>
              </linearGradient>
              <linearGradient id="haloWave1" x1="0.1" y1="0" x2="0.9" y2="1">
                <stop offset="0%" stop-color="#ecfeff" stop-opacity="0.85"/>
                <stop offset="50%" stop-color="#93c5fd" stop-opacity="0.62"/>
                <stop offset="100%" stop-color="#c4b5fd" stop-opacity="0.78"/>
              </linearGradient>
              <linearGradient id="haloWave2" x1="0.9" y1="0.1" x2="0.1" y2="0.9">
                <stop offset="0%" stop-color="#fdf2f8" stop-opacity="0.82"/>
                <stop offset="48%" stop-color="#f0abfc" stop-opacity="0.58"/>
                <stop offset="100%" stop-color="#818cf8" stop-opacity="0.78"/>
              </linearGradient>
            </defs>
            <rect width="800" height="1200" fill="url(#haloBase)"/>
            <path d="M-80 420 C160 280 400 470 660 290 C765 215 835 200 880 205 L880 1280 L-80 1280 Z" fill="url(#haloWave1)"/>
            <path d="M-80 730 C170 590 430 780 700 590 C790 525 845 510 880 515 L880 1280 L-80 1280 Z" fill="url(#haloWave2)"/>
            <path d="M-60 418 C165 280 405 468 662 290 C765 216 835 202 880 205" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="2.5"/>
            <path d="M-60 728 C175 590 435 778 702 590 C790 526 845 512 880 515" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="2.2"/>
          </svg>
        `)
      ].join(", ")
    },
    {
      id: "ios26-shadow",
      name: "iOS 26 Shadow",
      background: [
        svgBg(`
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1200" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="shBase" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#090d16"/>
                <stop offset="50%" stop-color="#111827"/>
                <stop offset="100%" stop-color="#05070d"/>
              </linearGradient>
              <linearGradient id="shWave1" x1="0.1" y1="0" x2="0.9" y2="1">
                <stop offset="0%" stop-color="#93c5fd" stop-opacity="0.45"/>
                <stop offset="45%" stop-color="#3b82f6" stop-opacity="0.28"/>
                <stop offset="100%" stop-color="#090d16" stop-opacity="0.92"/>
              </linearGradient>
              <linearGradient id="shWave2" x1="0.8" y1="0" x2="0.2" y2="1">
                <stop offset="0%" stop-color="#cbd5e1" stop-opacity="0.38"/>
                <stop offset="48%" stop-color="#475569" stop-opacity="0.32"/>
                <stop offset="100%" stop-color="#020617" stop-opacity="0.94"/>
              </linearGradient>
            </defs>
            <rect width="800" height="1200" fill="url(#shBase)"/>
            <path d="M-80 430 C160 270 400 470 670 280 C770 210 835 190 880 195 L880 1280 L-80 1280 Z" fill="url(#shWave1)"/>
            <path d="M-80 740 C170 600 440 770 710 580 C795 520 845 505 880 510 L880 1280 L-80 1280 Z" fill="url(#shWave2)"/>
            <path d="M-60 428 C165 270 405 468 672 280 C770 212 835 192 880 195" fill="none" stroke="rgba(186,230,253,0.48)" stroke-width="2.2"/>
            <path d="M-60 738 C175 600 445 768 712 580 C795 522 845 506 880 510" fill="none" stroke="rgba(226,232,240,0.36)" stroke-width="2"/>
          </svg>
        `)
      ].join(", ")
    },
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
      name: "iOS 26 Liquid Blue",
      background: [
        svgBg(`
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1200" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#0284c7"/>
                <stop offset="48%" stop-color="#4f46e5"/>
                <stop offset="100%" stop-color="#a21caf"/>
              </linearGradient>
              <linearGradient id="bWave1" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#67e8f9" stop-opacity="0.72"/>
                <stop offset="50%" stop-color="#3b82f6" stop-opacity="0.45"/>
                <stop offset="100%" stop-color="#1e1b4b" stop-opacity="0.85"/>
              </linearGradient>
              <linearGradient id="bWave2" x1="1" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#f0abfc" stop-opacity="0.65"/>
                <stop offset="55%" stop-color="#6366f1" stop-opacity="0.45"/>
                <stop offset="100%" stop-color="#0f172a" stop-opacity="0.85"/>
              </linearGradient>
              <radialGradient id="orb1" cx="24%" cy="22%" r="54%">
                <stop offset="0%" stop-color="#cffafe" stop-opacity="0.95"/>
                <stop offset="55%" stop-color="#38bdf8" stop-opacity="0.42"/>
                <stop offset="100%" stop-color="#1e1b4b" stop-opacity="0"/>
              </radialGradient>
              <radialGradient id="orb2" cx="76%" cy="74%" r="52%">
                <stop offset="0%" stop-color="#f5d0fe" stop-opacity="0.88"/>
                <stop offset="55%" stop-color="#c084fc" stop-opacity="0.4"/>
                <stop offset="100%" stop-color="#312e81" stop-opacity="0"/>
              </radialGradient>
            </defs>
            <rect width="800" height="1200" fill="url(#g1)"/>
            <circle cx="200" cy="280" r="360" fill="url(#orb1)"/>
            <path d="M-80 420 C160 240 420 460 660 260 C760 175 830 140 880 125 L880 860 C620 940 360 660 80 800 C-10 845 -50 880 -80 920 Z" fill="url(#bWave1)"/>
            <path d="M-80 700 C180 540 460 680 720 480 C800 420 850 385 880 370 L880 1280 L-80 1280 Z" fill="url(#bWave2)"/>
            <circle cx="610" cy="880" r="350" fill="url(#orb2)"/>
            <path d="M-60 416 C170 238 425 456 665 256 C762 174 830 138 880 123" fill="none" stroke="rgba(255,255,255,0.62)" stroke-width="3"/>
            <path d="M-60 696 C190 536 465 674 725 476 C802 418 850 384 880 368" fill="none" stroke="rgba(255,255,255,0.48)" stroke-width="2.5"/>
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
