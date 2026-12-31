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
  var SETTINGS_BTN_ID = 'dk-lobby-settings-btn';
  var SETTINGS_MODAL_ID = 'dk-settings-modal';
  var ACC_ROW_CLASS = 'dk-lobby-acc-row';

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
      'html.dk-lite .ep-lobby-chip.is-lite-on { border-color: #4ade80; color: #bbf7d0; background: rgba(20, 83, 45, 0.55); }',
      /* ── 로비 로그인 + 설정 버튼 같은 줄 배치 & 설정 모달 ── */
      '.dk-lobby-acc-row { display: flex; align-items: stretch; justify-content: space-between; gap: 8px; width: 100%; margin-top: 8px; }',
      '.dk-lobby-acc-row > #dka-lobby-chip { flex: 0 1 auto !important; min-width: 0 !important; max-width: 74% !important; width: fit-content !important; margin: 0 !important; align-self: center !important; }',
      '#dk-lobby-settings-btn {',
      '  margin-left: auto; flex: 0 0 auto; display: inline-flex; align-items: center; justify-content: center; gap: 5px;',
      '  padding: 5px 14px; min-height: 44px; border-radius: 999px; cursor: pointer; white-space: nowrap;',
      '  border: 1.5px solid rgba(255, 233, 168, 0.55);',
      '  background: linear-gradient(135deg, rgba(19, 29, 52, 0.92), rgba(10, 16, 32, 0.92)); color: #fff7d6;',
      '  font-family: "Do Hyeon", "Pretendard", sans-serif; font-size: 13.5px; font-weight: 400; letter-spacing: 0.02em;',
      '  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.14); transition: transform .12s, filter .15s;',
      '}',
      '#dk-lobby-settings-btn:active { transform: scale(0.96); }',
      '#dk-settings-modal[hidden] { display: none !important; }',
      '#dk-settings-modal {',
      '  position: fixed; inset: 0; z-index: 9500; display: flex; align-items: center; justify-content: center;',
      '  padding: 18px; background: rgba(4, 7, 16, 0.78); backdrop-filter: blur(5px); -webkit-backdrop-filter: blur(5px);',
      '}',
      '.dks-set-panel {',
      '  width: min(340px, 100%); border-radius: 18px; padding: 18px 16px 14px;',
      '  background: linear-gradient(160deg, #162246 0%, #0b1024 100%);',
      '  border: 1.8px solid rgba(247, 207, 95, 0.78); box-shadow: 0 22px 54px rgba(0, 0, 0, 0.72);',
      '  color: #f8fafc; font-family: "Pretendard", sans-serif;',
      '}',
      '.dks-set-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }',
      '.dks-set-title { font-family: "Do Hyeon", "Pretendard", sans-serif; font-size: 21px; color: #ffe285; letter-spacing: .02em; }',
      '.dks-set-close {',
      '  width: 30px; height: 30px; border-radius: 999px; border: 1px solid rgba(148,163,184,.45);',
      '  background: rgba(15,23,42,.85); color: #e2e8f0; font-size: 16px; line-height: 1; cursor: pointer;',
      '}',
      '.dks-set-row {',
      '  display: flex; align-items: center; justify-content: space-between; gap: 12px;',
      '  padding: 12px; border-radius: 13px; margin-bottom: 9px;',
      '  background: rgba(15, 23, 42, 0.72); border: 1px solid rgba(148, 163, 184, 0.25);',
      '}',
      '.dks-set-label { font-size: 14px; font-weight: 800; color: #f8fafc; margin-bottom: 2px; }',
      '.dks-set-desc { font-size: 11px; color: #94a3b8; line-height: 1.35; }',
      '.dks-set-toggle {',
      '  flex: 0 0 auto; min-width: 72px; height: 34px; padding: 0 12px; border-radius: 999px;',
      '  border: 1.5px solid rgba(148, 163, 184, 0.45); background: rgba(30, 41, 59, 0.9); color: #cbd5e1;',
      '  font-size: 12px; font-weight: 900; cursor: pointer; transition: all .15s;',
      '}',
      '.dks-set-toggle.is-on {',
      '  border-color: #4ade80; background: linear-gradient(135deg, #16a34a, #15803d); color: #fff;',
      '  box-shadow: 0 0 12px rgba(74, 222, 128, 0.35);',
      '}',
      '.dks-set-links { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 9px; }',
      '.dks-set-link { height: 44px; border-radius: 12px; border: 1.5px solid rgba(255, 226, 133, 0.5); background: linear-gradient(180deg, rgba(28, 41, 70, 0.92), rgba(13, 20, 38, 0.94)); color: #ffeab0; font-size: 13px; font-weight: 800; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 5px; }',
      '.dks-set-link:active { transform: scale(0.96); }',
      '.dks-set-done {',
      '  width: 100%; height: 38px; margin-top: 4px; border-radius: 11px;',
      '  border: 1.5px solid rgba(247, 207, 95, 0.72);',
      '  background: linear-gradient(135deg, #eab308, #ca8a04); color: #1e1b0e;',
      '  font-size: 13.5px; font-weight: 900; cursor: pointer;',
      '}'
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
    syncSettingsUI();
  }

  function isBgmOn() {
    try {
      if (window.GameAudio && typeof window.GameAudio.isBgmMuted === 'function') {
        return !window.GameAudio.isBgmMuted();
      }
    } catch (e) {}
    return true;
  }

  function syncSettingsUI() {
    var liteBtn = document.getElementById('dks-toggle-lite');
    if (liteBtn) {
      liteBtn.textContent = isLite ? 'ON' : 'OFF';
      liteBtn.classList.toggle('is-on', isLite);
      liteBtn.setAttribute('aria-pressed', isLite ? 'true' : 'false');
    }
    var bgmBtn = document.getElementById('dks-toggle-bgm');
    if (bgmBtn) {
      var bgmOn = isBgmOn();
      bgmBtn.textContent = bgmOn ? 'ON' : 'OFF';
      bgmBtn.classList.toggle('is-on', bgmOn);
      bgmBtn.setAttribute('aria-pressed', bgmOn ? 'true' : 'false');
    }
  }

  function ensureSettingsModal() {
    var m = document.getElementById(SETTINGS_MODAL_ID);
    if (m) return m;
    m = document.createElement('div');
    m.id = SETTINGS_MODAL_ID;
    m.hidden = true;
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.setAttribute('aria-label', '게임 설정');
    m.innerHTML =
      '<div class="dks-set-panel">' +
        '<div class="dks-set-head">' +
          '<span class="dks-set-title">⚙️ 설정</span>' +
          '<button type="button" class="dks-set-close" id="dks-set-close" aria-label="닫기">✕</button>' +
        '</div>' +
        '<div class="dks-set-row">' +
          '<div>' +
            '<div class="dks-set-label">경량 모드</div>' +
            '<div class="dks-set-desc">블러·그림자·장식 애니메이션을 줄여 렉을 완화해요</div>' +
          '</div>' +
          '<button type="button" class="dks-set-toggle" id="dks-toggle-lite" aria-pressed="false">OFF</button>' +
        '</div>' +
        '<div class="dks-set-row">' +
          '<div>' +
            '<div class="dks-set-label">배경음악 (브금)</div>' +
            '<div class="dks-set-desc">로비·뽑기·배틀·덱·도감 브금을 켜거나 꺼요</div>' +
          '</div>' +
          '<button type="button" class="dks-set-toggle" id="dks-toggle-bgm" aria-pressed="true">ON</button>' +
        '</div>' +
        '<div class="dks-set-links">' +
          '<button type="button" class="dks-set-link" id="dks-set-todo">📋 오늘의 숙제</button>' +
          '<button type="button" class="dks-set-link" id="dks-set-hof">🏆 명예의 전당</button>' +
        '</div>' +
        '<button type="button" class="dks-set-done" id="dks-set-done">닫기</button>' +
      '</div>';
    document.body.appendChild(m);

    function close() { m.hidden = true; }
    m.addEventListener('click', function (ev) { if (ev.target === m) close(); });
    m.querySelector('#dks-set-close').addEventListener('click', close);
    m.querySelector('#dks-set-done').addEventListener('click', close);
    m.querySelector('#dks-set-todo').addEventListener('click', function () {
      try { if (window.GameAudio && window.GameAudio.play) window.GameAudio.play('tap'); } catch (e) {}
      close();
      try { if (window.DungketExtras && window.DungketExtras.openTodo) window.DungketExtras.openTodo(); } catch (e) {}
    });
    m.querySelector('#dks-set-hof').addEventListener('click', function () {
      try { if (window.GameAudio && window.GameAudio.play) window.GameAudio.play('tap'); } catch (e) {}
      close();
      try { if (window.DungketExtras && window.DungketExtras.openHall) window.DungketExtras.openHall(); } catch (e) {}
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && !m.hidden) close();
    });
    m.querySelector('#dks-toggle-lite').addEventListener('click', function () {
      try { if (window.GameAudio && window.GameAudio.play) window.GameAudio.play('tap'); } catch (e) {}
      isLite = !isLite;
      saveMode(isLite);
      applyMode();
    });
    m.querySelector('#dks-toggle-bgm').addEventListener('click', function () {
      try {
        if (window.GameAudio && typeof window.GameAudio.toggleBgmMute === 'function') {
          window.GameAudio.toggleBgmMute();
        }
        if (window.GameAudio && window.GameAudio.play) window.GameAudio.play('tap');
      } catch (e) {}
      syncSettingsUI();
    });
    syncSettingsUI();
    return m;
  }

  function openSettingsModal() {
    var m = ensureSettingsModal();
    syncSettingsUI();
    m.hidden = false;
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

  function mountLobbySettings() {
    var top = document.querySelector('#ep-lobby .ep-lobby-top');
    if (!top) return;
    // 예전 상단 바 버튼이 혹시 남아 있으면 제거
    var oldLite = document.getElementById('dkp-lobby-btn');
    if (oldLite && oldLite.parentNode) oldLite.parentNode.removeChild(oldLite);
    var oldBgm = document.getElementById('lobby-btn-bgm');
    if (oldBgm && oldBgm.parentNode) oldBgm.parentNode.removeChild(oldBgm);

    var chip = document.getElementById('dka-lobby-chip');
    var row = top.querySelector('.' + ACC_ROW_CLASS);
    if (!row) {
      row = document.createElement('div');
      row.className = ACC_ROW_CLASS;
      top.appendChild(row);
    }
    if (chip && chip.parentNode !== row) {
      row.insertBefore(chip, row.firstChild);
    }
    var btn = document.getElementById(SETTINGS_BTN_ID);
    if (!btn) {
      btn = document.createElement('button');
      btn.id = SETTINGS_BTN_ID;
      btn.type = 'button';
      btn.textContent = '⚙️ 설정';
      btn.title = '경량 모드 · 배경음악 설정';
      btn.addEventListener('click', function () {
        try { if (window.GameAudio && window.GameAudio.play) window.GameAudio.play('tap'); } catch (e) {}
        openSettingsModal();
      });
    }
    if (btn.parentNode !== row) row.appendChild(btn);
  }

  function watchLobbyAccountRow() {
    var top = document.querySelector('#ep-lobby .ep-lobby-top');
    if (!top || typeof MutationObserver !== 'function') return;
    var mo = new MutationObserver(function () {
      var chip = document.getElementById('dka-lobby-chip');
      var row = top.querySelector('.' + ACC_ROW_CLASS);
      if (chip && (!row || chip.parentNode !== row)) mountLobbySettings();
    });
    mo.observe(top, { childList: true });
  }

  injectStyles();
  applyMode();

  function boot() {
    mountLobbySettings();
    watchLobbyAccountRow();
    startImgObserver();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.DungketPerf = {
    isLite: function () { return isLite; },
    setLite: function (on) { isLite = !!on; saveMode(isLite); applyMode(); },
    openSettings: openSettingsModal
  };
})();
