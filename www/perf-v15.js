/* ==========================================================================
 *  둥켓몬 카드게임 v1.5 — 모바일 렉 최적화 & 저사양(경량) 모드
 *   1) 전 기기 기본 적용: 카드 그리드 content-visibility/contain, 이미지 async/lazy 디코딩
 *   2) 저사양(경량) 모드: GPU 병목인 backdrop-filter 블러 41곳·과도한 그림자·장식 애니메이션 완화
 *   3) 코어 4개 이하 / 메모리 4GB 이하 / reduced-motion 자동 감지 + 로비 버튼으로 수동 ON/OFF
 * ========================================================================== */
(function () {
  'use strict';

  var KEY = 'dk_perf_lite_v1';
  var STYLE_ID = 'dkp-style';
  var BTN_ID = 'dkp-lobby-btn';

  function detectLowEnd() {
    try {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
      var cores = Number(navigator.hardwareConcurrency || 0);
      var mem = Number(navigator.deviceMemory || 0);
      if (mem > 0 && mem <= 4) return true;
      if (cores > 0 && cores <= 4) return true;
    } catch (e) {}
    return false;
  }

  function loadMode() {
    try {
      var v = localStorage.getItem(KEY);
      if (v === '1') return true;
      if (v === '0') return false;
    } catch (e) {}
    return detectLowEnd();
  }

  function saveMode(on) {
    try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {}
  }

  var isLite = loadMode();

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var css = [
      /* ── 전 기기 공통 경량 렌더링 최적화 ── */
      '.dex-grid > *, .deck-grid > *, .up-grid > *, .upgrade-grid > *, .dex-card, .deck-card, .up-card { contain: layout style paint; }',
      '.dex-grid > *, .deck-grid > *, .up-grid > * { content-visibility: auto; contain-intrinsic-size: 110px 156px; }',
      '.ep-lobby-stage img, .btl-card img { image-rendering: auto; }',
      /* ── 저사양(경량) 모드: GPU 블러·과도한 그림자·장식 루프 제거 ── */
      'html.dk-lite *, html.dk-lite *::before, html.dk-lite *::after {',
      '  -webkit-backdrop-filter: none !important;',
      '  backdrop-filter: none !important;',
      '}',
      'html.dk-lite .ep-lobby-vignette { opacity: 0.72; }',
      'html.dk-lite .btl-card-active,',
      'html.dk-lite .ep-lobby-hero,',
      'html.dk-lite .modal-card,',
      'html.dk-lite .dkf-card,',
      'html.dk-lite .dka-card {',
      '  box-shadow: 0 4px 12px rgba(0,0,0,0.42) !important;',
      '}',
      'html.dk-lite .ep-lobby-tip,',
      'html.dk-lite .btl-orb-glow,',
      'html.dk-lite .btl-energy-orb { animation: none !important; }',
      'html.dk-lite .btl-stage, html.dk-lite .ep-lobby { will-change: auto !important; }',
      'html.dk-lite .ep-lobby-chip.is-lite-on { border-color: #4ade80; color: #bbf7d0; background: rgba(20, 83, 45, 0.55); }'
    ].join('\n');
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = css;
    document.head.appendChild(st);
  }

  function applyMode() {
    var root = document.documentElement;
    if (isLite) root.classList.add('dk-lite');
    else root.classList.remove('dk-lite');
    var btn = document.getElementById(BTN_ID);
    if (btn) {
      btn.textContent = isLite ? '경량 ON' : '경량 OFF';
      btn.setAttribute('aria-pressed', isLite ? 'true' : 'false');
      if (isLite) btn.classList.add('is-lite-on');
      else btn.classList.remove('is-lite-on');
    }
  }

  function optimizeImg(img) {
    if (!img || img.nodeType !== 1 || img.tagName !== 'IMG') return;
    if (!img.hasAttribute('decoding')) img.setAttribute('decoding', 'async');
    // 타이틀/로비 핵심 배너는 즉시 로드, 나머지 카드 썸네일은 지연 로드
    if (!img.hasAttribute('loading')) {
      var cls = String(img.className || '');
      if (cls.indexOf('ep-title-poster') < 0 && cls.indexOf('lobby') < 0) {
        img.setAttribute('loading', 'lazy');
      }
    }
  }

  function startImgObserver() {
    try {
      var imgs = document.getElementsByTagName('img');
      for (var i = 0; i < imgs.length; i++) optimizeImg(imgs[i]);
      if (typeof MutationObserver !== 'function') return;
      var mo = new MutationObserver(function (muts) {
        for (var m = 0; m < muts.length; m++) {
          var added = muts[m].addedNodes;
          for (var n = 0; n < added.length; n++) {
            var node = added[n];
            if (!node || node.nodeType !== 1) continue;
            if (node.tagName === 'IMG') optimizeImg(node);
            else if (node.getElementsByTagName) {
              var sub = node.getElementsByTagName('img');
              for (var s = 0; s < sub.length; s++) optimizeImg(sub[s]);
            }
          }
        }
      });
      mo.observe(document.documentElement, { childList: true, subtree: true });
    } catch (e) {}
  }

  function mountLobbyToggle() {
    var actions = document.querySelector('#ep-lobby .ep-lobby-top-actions');
    if (!actions || document.getElementById(BTN_ID)) return;
    var btn = document.createElement('button');
    btn.id = BTN_ID;
    btn.type = 'button';
    btn.className = 'ep-lobby-chip';
    btn.title = '저사양 폰 렉 줄이기 (블러/그림자/애니메이션 완화)';
    btn.addEventListener('click', function () {
      try { if (window.GameAudio && window.GameAudio.play) window.GameAudio.play('tap'); } catch (e) {}
      isLite = !isLite;
      saveMode(isLite);
      applyMode();
    });
    actions.insertBefore(btn, actions.firstChild);
    applyMode();
  }

  injectStyles();
  applyMode();

  function boot() {
    mountLobbyToggle();
    startImgObserver();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.DungketPerf = {
    isLite: function () { return isLite; },
    setLite: function (on) { isLite = !!on; saveMode(isLite); applyMode(); }
  };
})();
