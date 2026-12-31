/* =====================================================================
 * 엘레멘트 포켓 — tab-dex.js
 * Part 2 / 도감 탭 모듈
 *   - 안전한 공개 계약: window.GameTabs.dex = { render(container) }
 *   - 사용 글로벌: GAME_CONFIG, CARDS, CardArt, GameState, GameAudio, GameUI
 *   - 포함 기능:
 *       · 수집률 헤더 (수집률 XX% (보유/전체), 진행 바, 총 보유 수량)
 *       · 속성 필터(전체/불/물/풀/E/) + 등급 필터(ALL/C/R/SR/UR)
 *       · 반응형 카드 그리드 (폰 3열 → 와이드 4~6열)
 *       · 보유 카드: 아트 + 수량 뱃지(x2) + 레벨 뱃지(Lv.2) / 미보유: 실루엣 + ???
 *       · 보유 카드 탭 → GameUI.openCardModal(card.id) (없으면 자체 폴백 모달)
 * ===================================================================== */
(function () {
  'use strict';

  window.GameTabs = window.GameTabs || {};

  /* ============================ 작은 유틸 ============================ */
  function num(v, d) {
    var n = Number(v);
    return isFinite(n) ? n : (d === undefined ? 0 : d);
  }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function cfg() {
    return (typeof window.GAME_CONFIG === 'object' && window.GAME_CONFIG) || {};
  }
  function state() {
    return (typeof window.GameState === 'object' && window.GameState) || null;
  }
  function cardsList() {
    return Array.isArray(window.CARDS) ? window.CARDS : [];
  }

  /* ============================ 즐겨찾기 (공용 헬퍼) ============================ */
  // localStorage 'ep_favorites_v1' (JSON 카드 id 배열) · window.GameFavorites 로 노출/공유
  function favorites() {
    if (window.GameFavorites && typeof window.GameFavorites.toggle === 'function') return window.GameFavorites;
    var FAV_KEY = 'ep_favorites_v1';
    var memFallback = null;
    function load() {
      var arr = null;
      try {
        if (window.localStorage) {
          var raw = window.localStorage.getItem(FAV_KEY);
          if (raw) arr = JSON.parse(raw);
        }
      } catch (e) { arr = null; }
      if (!Array.isArray(arr)) arr = Array.isArray(memFallback) ? memFallback.slice() : [];
      var out = [];
      for (var i = 0; i < arr.length; i++) {
        if (arr[i] == null) continue;
        var s = String(arr[i]);
        if (s && out.indexOf(s) === -1) out.push(s);
      }
      return out;
    }
    function save(list) {
      memFallback = list.slice();
      try { if (window.localStorage) window.localStorage.setItem(FAV_KEY, JSON.stringify(memFallback)); } catch (e) {}
    }
    window.GameFavorites = {
      key: FAV_KEY,
      list: load,
      has: function (id) { return id != null && load().indexOf(String(id)) !== -1; },
      toggle: function (id) {
        if (id == null) return false;
        var sid = String(id);
        var arr = load();
        var idx = arr.indexOf(sid);
        var on = false;
        if (idx === -1) { arr.push(sid); on = true; } else { arr.splice(idx, 1); on = false; }
        save(arr);
        return on;
      },
      count: function () { return load().length; }
    };
    return window.GameFavorites;
  }
  function favHas(id) { try { return !!favorites().has(id); } catch (e) { return false; } }
  function favList() { try { var l = favorites().list(); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
  function favToggle(id) { try { return !!favorites().toggle(id); } catch (e) { return false; } }
  function favValidCount() {
    var fl = favList(), n = 0;
    for (var i = 0; i < fl.length; i++) { if (getCardById(fl[i])) n++; }
    return n;
  }
  var HEART_PATH = 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';
  function heartSVG(filled) {
    return filled
      ? '<svg viewBox="0 0 24 24" fill="#ff5b7f" stroke="#ff5b7f" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><path d="' + HEART_PATH + '"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="' + HEART_PATH + '"/></svg>';
  }
  // 스크립트 로드 시점에 공용 헬퍼를 바로 노출 (다른 탭에서 먼저 불러도 중복 초기화 없음)
  favorites();

  function play(name) {
    try {
      if (window.GameAudio && typeof window.GameAudio.play === 'function') {
        window.GameAudio.play(name);
      }
    } catch (e) {}
  }
  function uiToast(msg) {
    if (window.GameUI && typeof window.GameUI.toast === 'function') {
      try { window.GameUI.toast(msg); return; } catch (e) {}
    }
    localToast(msg);
  }
  var toastTimer = null;
  function localToast(msg) {
    var el = document.getElementById('dex-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'dex-toast';
      el.className = 'dex-toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = String(msg == null ? '' : msg);
    el.classList.add('is-on');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      var t = document.getElementById('dex-toast');
      if (t) t.classList.remove('is-on');
    }, 2200);
  }
  function getCount(id) {
    var st = state();
    try {
      if (st && typeof st.getCount === 'function') return num(st.getCount(id), 0);
    } catch (e) {}
    return 0;
  }
  function getLevel(id) {
    var st = state();
    try {
      if (st && typeof st.getLevel === 'function') return num(st.getLevel(id), 1);
    } catch (e) {}
    return 1;
  }
  function getCardById(id) {
    var st = state();
    try {
      if (st && typeof st.getCardById === 'function') {
        var c = st.getCardById(id);
        if (c) return c;
      }
    } catch (e) {}
    var list = cardsList();
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === id) return list[i];
    }
    return null;
  }
  function rarityColor(r) {
    var key = String(r || '').toUpperCase();
    var tone = ({ C: '#9aa1ad', R: '#6f9fd0', SR: '#a79bd0', UR: '#d4a84b' })[key];
    if (tone) return tone;
    var rar = cfg().RARITIES || {};
    if (rar[key] && rar[key].color) return rar[key].color;
    return '#9aa1ad';
  }
  function rarityLabel(r) {
    var map = { C: '일반', R: '레어', SR: '홀로', UR: 'EX' };
    return map[String(r || '').toUpperCase()] || String(r || '');
  }
  function elementInfo(elId) {
    var els = cfg().ELEMENTS || {};
    return els[elId] || {};
  }

  /* ----- 카드 아트/HTML (CardArt가 없거나 실패해도 동작하도록) ----- */
  function artworkHTML(card) {
    try {
      if (window.CardArt && typeof window.CardArt.renderArtwork === 'function') {
        var a = window.CardArt.renderArtwork(card);
        if (a) return a;
      }
    } catch (e) {}
    var el = elementInfo(card && card.element);
    return '<div class="dex-fb-art" aria-hidden="true">' + esc(el.emoji || '') + '</div>';
  }
  function fallbackCardHTML(card, opts) {
    opts = opts || {};
    var rar = String((card && card.rarity) || 'C').toUpperCase();
    var el = String((card && card.element) || 'colorless');
    var col = rarityColor(rar);
    var locked = !!opts.locked || opts.owned === false;
    return (
      '<div class="tcg-card rarity-' + esc(rar) + ' el-' + esc(el) + (rar === 'UR' || (card && card.isEx) ? ' is-ex' : '') + (locked ? ' is-locked' : '') + '" style="--rar:' + esc(col) + '">' +
        '<div class="dex-fb-artwrap"' + (locked ? ' style="filter:grayscale(1) brightness(.28)"' : '') + '>' + artworkHTML(card) + '</div>' +
        '<div class="dex-fb-meta"><span class="dex-fb-rar" style="color:' + esc(col) + '">' + esc(rar) + '</span>' +
        '<span class="dex-fb-name">' + esc(locked ? '???' : ((card && card.name) || '???')) + '</span></div>' +
      '</div>'
    );
  }
  function hasCardArt() {
    return !!(window.CardArt && typeof window.CardArt.renderCardHTML === 'function');
  }
  function cardHTML(card, opts) {
    opts = opts || {};
    try {
      if (window.CardArt && typeof window.CardArt.renderCardHTML === 'function') {
        var html = window.CardArt.renderCardHTML(card, opts);
        if (html) return html;
      }
    } catch (e) {}
    return fallbackCardHTML(card, opts);
  }

  /* ============================ 스타일 ============================ */
  var CSS = `
.dex-wrap, .dex-wrap *, .dex-wrap *::before, .dex-wrap *::after { box-sizing: border-box; }
.dex-wrap {
  --d-bg: var(--bg, #101216);
  --d-surface: var(--surface, #181b21);
  --d-surface2: var(--surface-2, #20242c);
  --d-border: var(--border, rgba(255,255,255,.09));
  --d-border-strong: var(--border-strong, rgba(255,255,255,.16));
  --d-text: var(--text, #f3f4f6);
  --d-muted: var(--muted, #8b92a0);
  --d-gold: var(--gold, #d4a84b);
  --d-gold-bright: var(--gold-bright, #e2bd6a);
  --d-gold-ink: var(--gold-ink, #1c1507);
  --d-accent: var(--accent, #6aa7e8);
  --d-danger: var(--danger, #e0716d);
  --d-success: var(--success, #74b98b);
  --d-display: 'Pretendard', -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif;
  width: 100%;
  max-width: 820px;
  min-width: 0;
  margin: 0 auto;
  padding: 12px 14px 28px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  color: var(--d-text);
  font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif;
  -webkit-tap-highlight-color: transparent;
}
.dex-wrap [hidden] { display: none !important; }
.dex-wrap button { font-family: inherit; color: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.dex-wrap button:focus-visible, .dex-wrap [role="button"]:focus-visible {
  outline: 2px solid var(--d-accent);
  outline-offset: 3px;
}

/* ---------- 수집 현황 헤더 ---------- */
.dex-summary {
  position: relative;
  border-radius: 14px;
  padding: 14px 14px 13px;
  background: var(--d-surface);
  border: 1px solid var(--d-border);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.dex-summary.is-complete {
  border-color: rgba(212, 168, 75, .45);
  background: linear-gradient(180deg, rgba(212, 168, 75, .08), rgba(212, 168, 75, .015) 70%), var(--d-surface);
}
.dex-complete-banner {
  position: relative;
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 9px 11px;
  border-radius: 10px;
  border: 1px solid rgba(212, 168, 75, .34);
  background: rgba(212, 168, 75, .08);
}
.dex-complete-badge {
  flex: 0 0 auto;
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  background: rgba(212, 168, 75, .16);
  border: 1px solid rgba(212, 168, 75, .4);
  color: var(--d-gold-bright);
}
.dex-complete-badge i { font-style: normal; font-size: 1.05rem; line-height: 1; }
.dex-complete-text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.dex-complete-text b {
  font-family: var(--d-display);
  font-weight: 800;
  font-size: .95rem;
  letter-spacing: -.01em;
  line-height: 1.2;
  color: var(--d-gold-bright);
}
.dex-complete-text small { font-size: .72rem; font-weight: 600; color: #c4b388; line-height: 1.35; word-break: keep-all; }
.dex-sum-top { display: flex; align-items: flex-end; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.dex-sum-label {
  font-size: .72rem;
  font-weight: 700;
  letter-spacing: .04em;
  color: var(--d-muted);
  margin-bottom: 4px;
}
.dex-sum-main { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.dex-sum-pct {
  font-family: var(--d-display);
  font-size: 2.1rem;
  line-height: 1;
  font-weight: 800;
  letter-spacing: -.03em;
  color: var(--d-text);
  font-variant-numeric: tabular-nums;
}
.dex-sum-pct small { font-size: 1.05rem; font-weight: 700; color: var(--d-muted); margin-left: 1px; }
.dex-sum-frac { font-size: .8rem; font-weight: 600; color: var(--d-muted); font-variant-numeric: tabular-nums; white-space: nowrap; }
.dex-sum-frac b { color: var(--d-text); font-weight: 800; }
.dex-sum-right { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
.dex-sum-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: .76rem;
  color: var(--d-muted);
  white-space: nowrap;
}
.dex-sum-chip strong { color: var(--d-text); font-weight: 700; font-variant-numeric: tabular-nums; }
.dex-sum-chip.is-gold strong { color: var(--d-gold); }
.dex-bar {
  position: relative;
  height: 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, .07);
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, .45);
  overflow: hidden;
}
.dex-bar-fill {
  position: relative;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #5a8fc8 0%, #6aa7e8 100%);
  transition: width .55s cubic-bezier(.22, .8, .24, 1);
  min-width: 0;
}
.dex-summary.is-complete .dex-bar-fill {
  background: linear-gradient(90deg, #a9833d 0%, #d4a84b 100%);
}
.dex-sum-foot { font-size: .74rem; color: var(--d-muted); text-align: center; line-height: 1.45; }
.dex-sum-foot.is-complete { color: var(--d-gold); font-weight: 700; }

/* ---------- 이름 검색 ---------- */
.dex-search {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 46px;
  padding: 0 4px 0 12px;
  border-radius: 12px;
  background: var(--d-surface);
  border: 1px solid var(--d-border);
  transition: border-color .15s ease, box-shadow .15s ease;
}
.dex-search:focus-within {
  border-color: rgba(106, 167, 232, .55);
  box-shadow: 0 0 0 1px rgba(106, 167, 232, .2);
}
.dex-search-ico {
  flex: none;
  display: inline-flex;
  width: 18px;
  height: 18px;
  align-items: center;
  justify-content: center;
  color: var(--d-muted);
}
.dex-search-ico svg { width: 18px; height: 18px; display: block; }
.dex-search-input {
  flex: 1 1 auto;
  min-width: 0;
  height: 44px;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--d-text);
  font-family: inherit;
  font-size: .9rem;
  font-weight: 600;
  -webkit-appearance: none;
  appearance: none;
}
.dex-search-input::placeholder { color: #6f7684; font-weight: 500; }
.dex-search-input::-webkit-search-cancel-button,
.dex-search-input::-webkit-search-decoration { -webkit-appearance: none; display: none; }
.dex-search-clear {
  flex: none;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--d-muted);
  font-size: .95rem;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.dex-search-clear:active { background: rgba(255, 255, 255, .06); }

/* ---------- 필터 칩 (가로 스크롤 안전) ---------- */
.dex-filters {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px;
  border-radius: 14px;
  background: var(--d-surface);
  border: 1px solid var(--d-border);
  min-width: 0;
}
.dex-filters.is-collapsed { gap: 0; padding: 8px 10px; }
.dex-filters.is-collapsed .dex-filter-body { display: none; }
.dex-filter-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.dex-filter-head-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 800;
  color: rgba(226, 232, 240, .86);
}
.dex-filter-active-badge {
  display: inline-flex;
  align-items: center;
  height: 18px;
  padding: 0 6px;
  border-radius: 999px;
  background: rgba(250, 204, 21, .2);
  border: 1px solid rgba(250, 204, 21, .5);
  color: #fde68a;
  font-size: 10px;
  font-weight: 800;
}
.dex-filter-toggle-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 30px;
  padding: 0 11px;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, .42);
  background: rgba(30, 41, 59, .85);
  color: #f1f5f9;
  font-size: 11.5px;
  font-weight: 800;
  cursor: pointer;
}
.dex-filter-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.dex-filter-row {
  display: flex;
  flex-wrap: nowrap;
  gap: 6px;
  overflow-x: auto;
  overflow-y: hidden;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  min-width: 0;
  padding: 1px;
  margin: -1px;
}
.dex-filter-row::-webkit-scrollbar { display: none; }
.dex-filter-row + .dex-filter-row {
  border-top: 1px solid rgba(255, 255, 255, .055);
  padding-top: 9px;
  margin-top: 0;
}
.dex-chip {
  flex: 0 0 auto;
  min-width: 44px;
  min-height: 44px;
  padding: 0 12px;
  border-radius: 10px;
  border: 1px solid var(--d-border);
  background: rgba(255, 255, 255, .025);
  color: var(--d-muted);
  font-size: .82rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  white-space: nowrap;
  transition: transform .1s ease, border-color .15s ease, background .15s ease, color .15s ease;
}
.dex-chip:active { transform: scale(.96); }
.dex-chip-el { padding: 0 11px; font-size: 1rem; }
.dex-chip-el .dex-chip-el-name { font-size: .74rem; font-weight: 700; }
.dex-chip.is-active {
  color: var(--d-text);
  border-color: var(--chip, var(--d-gold));
  background: rgba(255, 255, 255, .07);
}
.dex-chip-rar { font-family: var(--d-display); font-weight: 800; font-size: .8rem; letter-spacing: .02em; }
.dex-rar-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--chip, #9aa1ad); }

/* ---------- 결과 바 ---------- */
.dex-result-bar { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 6px 8px; min-height: 30px; padding: 0 2px; }
.dex-result-count { font-size: .78rem; color: var(--d-muted); font-variant-numeric: tabular-nums; }
.dex-result-count b { color: var(--d-text); font-weight: 800; }
.dex-result-hint { font-size: .72rem; color: #6f7684; }
.dex-reset-btn {
  min-height: 44px;
  padding: 0 12px;
  border-radius: 10px;
  border: 1px solid var(--d-border);
  background: var(--d-surface2);
  color: var(--d-text);
  font-size: .76rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.dex-reset-btn:active { transform: scale(.96); }

/* ---------- 카드 그리드 (컴팩트) ---------- */
.dex-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 9px 7px;
  align-items: start;
}
@media (min-width: 560px) { .dex-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 11px 9px; } }
@media (min-width: 760px) { .dex-grid { grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 12px 10px; } }
@media (min-width: 1040px) { .dex-grid { grid-template-columns: repeat(6, minmax(0, 1fr)); } }
@media (max-width: 359px) {
  .dex-grid { gap: 8px 6px; }
  .dex-chip { padding: 0 9px; min-width: 42px; }
  .dex-chip-el { padding: 0 9px; gap: 3px; }
  .dex-chip-el-name { font-size: .68rem; }
}

.dex-cell {
  position: relative;
  min-width: 0;
  border-radius: 11px;
  cursor: pointer;
  outline: none;
  -webkit-tap-highlight-color: transparent;
  transition: transform .16s cubic-bezier(.22, .8, .24, 1);
}
.dex-cell:active { transform: scale(.955); transition-duration: .08s; }
.dex-cell:focus-visible { outline: 2px solid var(--d-accent); outline-offset: 2px; }
@media (hover: hover) and (pointer: fine) {
  .dex-cell:hover { transform: translateY(-2px); z-index: 2; }
  .dex-cell:hover .dex-card-face { filter: drop-shadow(0 8px 12px rgba(0, 0, 0, .45)); }
  .dex-cell.is-locked:hover { transform: translateY(-1px); }
}
.dex-cell[data-owned="1"] .tcg-card { width: 100%; }
.dex-card-face {
  position: relative;
  width: 100%;
  border-radius: 11px;
  pointer-events: none;
  transition: filter .18s ease;
}
.dex-card-face > * { width: 100%; }
.dex-wrap .tcg-card { border-radius: 11px; }
.dex-wrap .tcg-card.is-compact .tcg-card-top { padding: 4px 5px 0; }
.dex-wrap .tcg-card.is-compact .tcg-card-art { margin: 3px 4px 0; }
.dex-wrap .tcg-card.is-compact .tcg-card-foot { padding: 2px 5px 3px; }

.dex-badge {
  position: absolute;
  z-index: 3;
  font-size: .62rem;
  font-weight: 700;
  line-height: 1;
  padding: 4px 6px;
  border-radius: 5px;
  white-space: nowrap;
  pointer-events: none;
  font-variant-numeric: tabular-nums;
}
.dex-count {
  top: 4px;
  right: 4px;
  background: rgba(10, 11, 14, .84);
  color: #f3f4f6;
  border: 1px solid rgba(255, 255, 255, .2);
}
.dex-level {
  left: 4px;
  bottom: 4px;
  background: rgba(10, 11, 14, .84);
  color: #c3c8d1;
  border: 1px solid rgba(255, 255, 255, .16);
}
.dex-level.is-high {
  color: var(--d-gold-ink);
  background: linear-gradient(180deg, #e0bd6d, #c0913c);
  border-color: rgba(0, 0, 0, .24);
}

/* ---------- 즐겨찾기 하트 (#6) ---------- */
/* 보유 카드 상단 바 오른쪽에 하트 자리를 비워둔다 (속성 아이콘과 겹치지 않게) */
.dex-wrap .dex-cell[data-owned="1"] .tcg-card.is-compact .tcg-card-top { padding-right: 28px; }
.dex-fav-btn {
  position: absolute;
  top: -5px;
  right: -5px;
  z-index: 6;
  width: 30px;
  height: 30px;
  padding: 0;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, .2);
  background: rgba(12, 14, 19, .86);
  color: #c7ccd6;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 3px 8px rgba(0, 0, 0, .45);
  transition: transform .12s ease, background .15s ease, color .15s ease, border-color .15s ease;
}
.dex-fav-btn svg { width: 16px; height: 16px; display: block; }
.dex-fav-btn:active { transform: scale(.88); }
.dex-fav-btn.is-on {
  color: #ff5b7f;
  border-color: rgba(255, 91, 127, .6);
  background: rgba(44, 13, 22, .92);
}
.dex-chip-fav {
  color: #ff8ca5;
  border-color: rgba(255, 91, 127, .34);
  background: rgba(255, 91, 127, .06);
}
.dex-chip-fav svg { width: 15px; height: 15px; display: block; }
.dex-chip-fav small { font-size: .7rem; font-weight: 800; opacity: .9; font-variant-numeric: tabular-nums; }
.dex-chip-miss { --chip: #f87171; }
.dex-chip-miss.is-active {
  color: #fecaca;
  border-color: var(--chip, #f87171);
  background: rgba(248, 113, 113, .16);
}
.dex-chip-miss small { font-size: .7rem; font-weight: 800; opacity: .9; font-variant-numeric: tabular-nums; }
.dex-chip-fav.is-active {
  color: #fff;
  border-color: #ff5b7f;
  background: linear-gradient(180deg, rgba(255, 91, 127, .3), rgba(255, 91, 127, .12));
}

/* ---------- 미보유(실루엣) 카드 ---------- */
.dex-cell.is-locked .tcg-card { box-shadow: none; }
.dex-cell.is-locked:active { transform: scale(.96); }
.dex-cell.is-shake { animation: dex-shake .32s ease; }

/* ---------- 빈 상태 ---------- */
.dex-empty {
  grid-column: 1 / -1;
  padding: 30px 16px;
  text-align: center;
  border: 1px dashed var(--d-border);
  border-radius: 14px;
  color: var(--d-muted);
  font-size: .86rem;
  line-height: 1.7;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}
.dex-empty-ico { font-size: 1.7rem; line-height: 1; opacity: .8; }
.dex-btn {
  min-height: 46px;
  padding: 0 16px;
  border-radius: 12px;
  border: 1px solid var(--d-border);
  background: var(--d-surface2);
  color: var(--d-text);
  font-family: var(--d-display);
  font-weight: 700;
  font-size: .86rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
.dex-btn.is-gold {
  background: linear-gradient(180deg, #ddb55f 0%, #c8973d 100%);
  color: var(--d-gold-ink);
  border-color: rgba(255, 255, 255, .14);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .32);
}
.dex-btn:active { transform: scale(.97); }

/* ---------- 폴백 상세 모달 (GameUI.openCardModal이 없을 때만) ---------- */
.dex-modal {
  position: fixed;
  inset: 0;
  z-index: 3000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  font-family: 'Pretendard', -apple-system, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif;
}
.dex-modal-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(5, 6, 8, .78);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
}
.dex-modal-panel {
  position: relative;
  width: 100%;
  max-width: 360px;
  max-height: 90vh;
  overflow-y: auto;
  border-radius: 18px;
  padding: 20px 18px 18px;
  background: linear-gradient(180deg, var(--surface-2, #20242c) 0%, var(--surface, #181b21) 62%, #131519 100%);
  border: 1px solid var(--border-strong, rgba(255,255,255,.16));
  box-shadow: 0 24px 56px rgba(0, 0, 0, .58);
  color: var(--text, #f3f4f6);
  animation: dex-modal-in .22s cubic-bezier(.22, .8, .24, 1) both;
}
.dex-modal-close {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, .14);
  background: rgba(16, 18, 22, .66);
  color: #f3f4f6;
  font-size: 1rem;
  cursor: pointer;
  z-index: 2;
}
.dex-modal-card { width: min(66vw, 220px); margin: 4px auto 14px; }
.dex-modal-card > * { width: 100%; }
.dex-modal-name {
  font-family: var(--d-display);
  font-weight: 800;
  font-size: 1.25rem;
  letter-spacing: -.015em;
  text-align: center;
  margin-bottom: 6px;
}
.dex-modal-tags { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; margin-bottom: 10px; }
.dex-modal-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 9px;
  border-radius: 6px;
  font-size: .72rem;
  font-weight: 700;
  border: 1px solid currentColor;
  color: var(--tag, #8b92a0);
  background: rgba(255, 255, 255, .03);
}
.dex-modal-stats {
  border-radius: 12px;
  background: rgba(255, 255, 255, .03);
  border: 1px solid rgba(255, 255, 255, .07);
  padding: 9px 12px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: .82rem;
  margin-bottom: 10px;
  font-variant-numeric: tabular-nums;
}
.dex-modal-stat-row { display: flex; justify-content: space-between; gap: 8px; }
.dex-modal-stat-row b { font-weight: 800; }
.dex-modal-stat-row .dex-modal-atk { color: var(--muted, #8b92a0); font-size: .8rem; text-align: right; }
.dex-modal-desc { margin: 0 0 12px; font-size: .82rem; line-height: 1.6; color: var(--muted, #8b92a0); text-align: center; }
.dex-modal-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }

/* ---------- 공용 토스트(폴백) ---------- */
.dex-toast {
  position: fixed;
  left: 50%;
  bottom: calc(84px + env(safe-area-inset-bottom, 0px));
  transform: translate(-50%, 12px);
  z-index: 9999;
  max-width: min(86vw, 420px);
  padding: 11px 16px;
  border-radius: 12px;
  background: rgba(27, 30, 36, .96);
  border: 1px solid rgba(255, 255, 255, .16);
  color: #f3f4f6;
  font-family: 'Pretendard', -apple-system, 'Apple SD Gothic Neo', sans-serif;
  font-size: .84rem;
  font-weight: 600;
  text-align: center;
  box-shadow: 0 10px 26px rgba(0, 0, 0, .45);
  opacity: 0;
  pointer-events: none;
  transition: opacity .2s ease, transform .2s ease;
}
.dex-toast.is-on { opacity: 1; transform: translate(-50%, 0); }

/* ---------- 폴백 카드 ---------- */
.dex-fb-art { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-size: 2rem; background: linear-gradient(160deg, #232730, #14161b); }
.dex-fb-artwrap { flex: 1; min-height: 0; overflow: hidden; }
.dex-fb-meta { padding: 4px 6px; display: flex; flex-direction: column; gap: 1px; background: rgba(0, 0, 0, .4); }
.dex-fb-rar { font-size: .58rem; font-weight: 800; letter-spacing: .08em; }
.dex-fb-name { font-family: var(--d-display); font-weight: 700; font-size: clamp(.5rem, 2.6vw, .8rem); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dex-wrap .tcg-card:not(.tcg-card--art) { min-width: 0; }

/* ---------- 키프레임 ---------- */
@keyframes dex-shake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-3px); }
  45% { transform: translateX(3px); }
  70% { transform: translateX(-2px); }
  85% { transform: translateX(1.5px); }
}
@keyframes dex-modal-in {
  from { opacity: 0; transform: translateY(12px) scale(.98); }
  to { opacity: 1; transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  .dex-wrap *, .dex-wrap *::before, .dex-wrap *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
}
`;

  function ensureStyles() {
    if (document.getElementById('dex-styles')) return;
    var s = document.createElement('style');
    s.id = 'dex-styles';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  /* ============================ 모듈 상태 ============================ */
  var rootEl = null;
  var token = 0;
  var unsub = null;
  var filterEl = 'all';
  var filterRar = 'all';
  var filterEx = 'all'; // 'all' | 'normal' | 'ex'
  var filterFav = false;
  var filterMissing = false; // v1.6.25: 미보유 카드만 보기
  var filtersCollapsed = (function () {
    try { return localStorage.getItem('dk_dex_filters_collapsed_v1') === '1'; } catch (e) { return false; }
  })();
  var searchQuery = '';
  var modalEl = null;
  var modalKeyHandler = null;

  function captureScroll() {
    var doc = document.scrollingElement || document.documentElement;
    var arr = [];
    try { arr.push([window, window.scrollY || (doc ? doc.scrollTop : 0) || 0]); } catch (e) {}
    try { if (doc) arr.push([doc, doc.scrollTop || 0]); } catch (e) {}
    if (rootEl) {
      var n = rootEl;
      var guard = 0;
      while (n && n !== document.body && guard < 20) {
        if (n.scrollTop) arr.push([n, n.scrollTop]);
        n = n.parentElement; guard++;
      }
    }
    return arr;
  }
  function restoreScroll(arr) {
    if (!arr) return;
    for (var i = 0; i < arr.length; i++) {
      try {
        if (arr[i][0] === window) window.scrollTo(0, arr[i][1]);
        else arr[i][0].scrollTop = arr[i][1];
      } catch (e) {}
    }
  }

  /* ============================ 데이터 ============================ */
  function collectionStats(cards) {
    var st = state();
    var unique = null, copies = null;
    try { if (st && typeof st.getUniqueOwnedCount === 'function') unique = num(st.getUniqueOwnedCount(), 0); } catch (e) {}
    try { if (st && typeof st.getTotalCardCount === 'function') copies = num(st.getTotalCardCount(), 0); } catch (e) {}
    if (unique === null || copies === null) {
      var u = 0, c = 0;
      for (var i = 0; i < cards.length; i++) {
        var n = getCount(cards[i].id);
        if (n > 0) u++;
        c += n;
      }
      if (unique === null) unique = u;
      if (copies === null) copies = c;
    }
    return { unique: unique, copies: copies, total: cards.length };
  }

  function elementFilterDefs() {
    var els = cfg().ELEMENTS || {};
    var defs = [{ id: 'all', label: '전체', aria: '전체 속성', color: '#d4a84b', isEmoji: false }];
    var order = ['fire', 'water', 'grass', 'lightning', 'colorless'];
    var keys = Object.keys(els);
    var all = order.filter(function (k) { return els[k]; });
    keys.forEach(function (k) { if (all.indexOf(k) === -1) all.push(k); });
    all.forEach(function (k) {
      var info = els[k] || {};
      defs.push({
        id: k,
        label: info.emoji || '',
        name: info.name || k,
        aria: (info.name || k) + ' 속성',
        color: info.color || '#94a3b8',
        isEmoji: true
      });
    });
    // v1.2: 서포터 / 아이템 전용 필터 슬롯 추가 (무색에서 분리)
    defs.push({
      id: 'supporter',
      label: '서포터',
      name: '서포터',
      aria: '서포터 카드',
      color: '#f59e0b',
      isEmoji: false
    });
    defs.push({
      id: 'item',
      label: '아이템',
      name: '아이템',
      aria: '아이템 카드',
      color: '#38bdf8',
      isEmoji: false
    });
    return defs;
  }

  function rarityFilterDefs() {
    var rar = cfg().RARITIES || {};
    var order = ['C', 'R', 'SR', 'UR'];
    Object.keys(rar).forEach(function (k) { if (order.indexOf(k) === -1) order.push(k); });
    var defs = [{ id: 'ALL', label: 'ALL', aria: '전체 등급', color: '#d4a84b' }];
    order.forEach(function (k) {
      if (!rar[k]) return;
      var col = rarityColor(k) || rar[k].color;
      defs.push({ id: k, label: k, aria: (rar[k].name || rarityLabel(k)) + ' 등급', color: col, isRar: true });
    });
    return defs;
  }

  /* ============================ HTML 조각 ============================ */
  function summaryHTML(stats) {
    var total = stats.total || 0;
    var unique = Math.min(stats.unique || 0, total);
    var pct = total > 0 ? Math.round((unique / total) * 100) : 0;
    if (pct > 100) pct = 100;
    var unowned = Math.max(0, total - unique);
    var complete = total > 0 && unique >= total;
    var completeBanner = complete
      ? '<div class="dex-complete-banner" role="status">' +
          '<span class="dex-complete-badge" aria-hidden="true"><i>\u25C6</i></span>' +
          '<span class="dex-complete-text"><b>도감 완성</b><small>모든 카드를 모았어요. 최고의 트레이너예요.</small></span>' +
        '</div>'
      : '';
    return (
      '<section class="dex-summary' + (complete ? ' is-complete' : '') + '" aria-label="도감 수집 현황">' +
        '<div class="dex-sum-top">' +
          '<div class="dex-sum-left">' +
            '<div class="dex-sum-label">도감 수집률</div>' +
            '<div class="dex-sum-main">' +
              '<span class="dex-sum-pct">' + pct + '<small>%</small></span>' +
              '<span class="dex-sum-frac">보유 <b>' + unique + '</b> / 전체 <b>' + total + '</b></span>' +
            '</div>' +
          '</div>' +
          '<div class="dex-sum-right">' +
            '<div class="dex-sum-chip">총 보유 <strong>' + stats.copies + '장</strong></div>' +
            '<div class="dex-sum-chip is-gold">미수집 <strong>' + unowned + '종</strong></div>' +
          '</div>' +
        '</div>' +
        completeBanner +
        '<div class="dex-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '" aria-label="도감 수집률 ' + pct + '퍼센트">' +
          '<div class="dex-bar-fill" style="width:' + pct + '%"></div>' +
        '</div>' +
        (complete
          ? ''
          : '<div class="dex-sum-foot">카드 ' + unowned + '종을 더 모으면 도감 완성! 가챠에서 팩을 열어 보세요.</div>') +
      '</section>'
    );
  }

  function filtersHTML() {
    var elDefs = elementFilterDefs();
    var elChips = '';
    for (var i = 0; i < elDefs.length; i++) {
      var d = elDefs[i];
      var active = filterEl === d.id;
      elChips += (
        '<button type="button" class="dex-chip dex-chip-el' + (active ? ' is-active' : '') + '" data-dex-filter="el" data-val="' + esc(d.id) + '" aria-pressed="' + (active ? 'true' : 'false') + '" aria-label="' + esc(d.aria) + '" style="--chip:' + esc(d.color) + '">' +
          (d.isEmoji ? '<span aria-hidden="true">' + esc(d.label) + '</span><span class="dex-chip-el-name" aria-hidden="true">' + esc(d.name) + '</span>' : esc(d.label)) +
        '</button>'
      );
    }
    var rarDefs = rarityFilterDefs();
    var rarChips = '';
    for (var j = 0; j < rarDefs.length; j++) {
      var r = rarDefs[j];
      var act = filterRar === r.id;
      rarChips += (
        '<button type="button" class="dex-chip dex-chip-rar' + (act ? ' is-active' : '') + '" data-dex-filter="rar" data-val="' + esc(r.id) + '" aria-pressed="' + (act ? 'true' : 'false') + '" aria-label="' + esc(r.aria) + '" style="--chip:' + esc(r.color) + '">' +
          (r.isRar ? '<i class="dex-rar-dot" aria-hidden="true"></i>' : '') + esc(r.label) +
        '</button>'
      );
    }
    var exDefs = [
      { id: 'all', label: '전체', color: '#94a3b8' },
      { id: 'normal', label: '일반', color: '#60a5fa' },
      { id: 'ex', label: 'EX', color: '#facc15' }
    ];
    var exChips = '';
    for (var x = 0; x < exDefs.length; x++) {
      var xd = exDefs[x];
      var xAct = filterEx === xd.id;
      exChips += (
        '<button type="button" class="dex-chip dex-chip-ex' + (xAct ? ' is-active' : '') + '" data-dex-filter="ex" data-val="' + xd.id + '" aria-pressed="' + (xAct ? 'true' : 'false') + '" aria-label="' + xd.label + ' 카드만 보기" style="--chip:' + xd.color + '">' +
          (xd.id === 'ex' ? '<i class="dex-rar-dot" aria-hidden="true"></i>' : '') + xd.label +
        '</button>'
      );
    }
    var missCount = 0;
    var allCardsForMiss = cardsList();
    for (var mc = 0; mc < allCardsForMiss.length; mc++) {
      if (allCardsForMiss[mc] && getCount(allCardsForMiss[mc].id) <= 0) missCount++;
    }
    var favChip = (
      '<div class="dex-filter-row" role="group" aria-label="즐겨찾기 · EX · 미보유 필터">' +
        '<button type="button" class="dex-chip dex-chip-fav' + (filterFav ? ' is-active' : '') + '" data-dex-action="toggle-fav" aria-pressed="' + (filterFav ? 'true' : 'false') + '" aria-label="즐겨찾기한 카드만 보기">' +
          heartSVG(filterFav) + '<span>즐겨찾기</span><small>' + favValidCount() + '</small>' +
        '</button>' +
        exChips +
        '<button type="button" class="dex-chip dex-chip-miss' + (filterMissing ? ' is-active' : '') + '" data-dex-action="toggle-missing" aria-pressed="' + (filterMissing ? 'true' : 'false') + '" aria-label="아직 보유하지 않은 카드만 보기">' +
          '<span>미보유만</span><small>' + missCount + '</small>' +
        '</button>' +
      '</div>'
    );
    var activeCount = (filterEl !== 'all' ? 1 : 0) + (filterRar !== 'all' ? 1 : 0) + (filterEx !== 'all' ? 1 : 0) + (filterFav ? 1 : 0) + (filterMissing ? 1 : 0);
    return (
      '<div class="dex-filters' + (filtersCollapsed ? ' is-collapsed' : '') + '" role="group" aria-label="도감 필터">' +
        '<div class="dex-filter-head">' +
          '<span class="dex-filter-head-label">필터' + (activeCount ? '<span class="dex-filter-active-badge">' + activeCount + '개 적용중</span>' : '') + '</span>' +
          '<button type="button" class="dex-filter-toggle-btn" data-dex-action="toggle-filters" aria-expanded="' + (filtersCollapsed ? 'false' : 'true') + '">' +
            (filtersCollapsed ? '필터 펼치기 ▾' : '필터 접기 ▴') +
          '</button>' +
        '</div>' +
        '<div class="dex-filter-body">' +
          favChip +
          '<div class="dex-filter-row" role="group" aria-label="속성 필터">' + elChips + '</div>' +
          '<div class="dex-filter-row" role="group" aria-label="등급 필터">' + rarChips + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  /* ----- 통합 검색 (v1.7 #5): 이름·ID·번호·속성·진화단계·EX·등급·v1.7 태그 + 결과 영역 부분 갱신 ----- */
  function normSearch(v) {
    return String(v == null ? '' : v).toLowerCase().replace(/\s+/g, '');
  }
  // 속성 한글/영문 별칭 (예: 불 ↔ fire, 격투 ↔ fighting/fight)
  var SEARCH_ELEMENT_ALIAS = {
    fire: ['불', 'fire'],
    water: ['물', 'water'],
    grass: ['풀', 'grass'],
    lightning: ['번개', 'lightning', 'electric'],
    dark: ['어둠', 'dark'],
    psychic: ['초능력', 'psychic'],
    fighting: ['격투', 'fighting', 'fight'],
    metal: ['강철', 'metal', 'steel'],
    dragon: ['드래곤', 'dragon'],
    fairy: ['페어리', 'fairy'],
    colorless: ['무색', 'colorless']
  };
  // 이름·설명 부분일치로는 너무 흔한 토큰 — 카드 태그와 정확히 일치할 때만 매칭
  var SEARCH_EXACT_ONLY = {
    c: 1, r: 1, sr: 1, ur: 1, crown: 1, ex: 1,
    '기본': 1, '1진': 1, '2진': 1, '진화': 1,
    '신규': 1, '확장': 1, '확장팩': 1, 'v1.7': 1, '1.7': 1, 'v17': 1, new: 1
  };
  // 속성명은 카드 태그와 정확히 일치할 때만 매칭 (예: '물' → 물 속성 카드만)
  (function () {
    var keys = Object.keys(SEARCH_ELEMENT_ALIAS);
    for (var k = 0; k < keys.length; k++) {
      var list = SEARCH_ELEMENT_ALIAS[keys[k]];
      for (var i = 0; i < list.length; i++) SEARCH_EXACT_ONLY[list[i]] = 1;
    }
  })();
  function cardNumberOf(card) {
    if (!card) return -1;
    if (card.dexNo != null && card.dexNo !== '' && isFinite(Number(card.dexNo)) && Number(card.dexNo) > 0) return Number(card.dexNo);
    var m = /^(\d+)/.exec(String(card.setNo || ''));
    return m ? parseInt(m[1], 10) : -1;
  }
  function cardSearchTags(card) {
    var tags = [];
    if (!card) return tags;
    var el = String(card.element || '').toLowerCase();
    var alias = SEARCH_ELEMENT_ALIAS[el];
    if (alias) { for (var a = 0; a < alias.length; a++) tags.push(alias[a]); }
    else if (el) tags.push(el);
    var kind = String(card.kind || 'monster').toLowerCase();
    if (kind === 'supporter') { tags.push('서포터', 'supporter'); }
    else if (kind === 'item') { tags.push('아이템', 'item'); }
    else if (kind === 'trainer') { tags.push('트레이너', 'trainer'); }
    else {
      var st = String(card.stage || '').toLowerCase();
      if (st === 'basic') { tags.push('기본', 'basic'); }
      else if (st === 'stage1') { tags.push('1진', '1진화', 'stage1', '진화'); }
      else if (st === 'stage2') { tags.push('2진', '2진화', 'stage2', '진화'); }
      else if (card.evolvesFrom) { tags.push('진화'); }
    }
    var rar = String(card.rarity || 'C').toUpperCase();
    tags.push(rar.toLowerCase());
    if (rar === 'C') tags.push('일반');
    else if (rar === 'R') tags.push('레어');
    else if (rar === 'SR') tags.push('홀로');
    else if (rar === 'CROWN') tags.push('크라운');
    if (rar === 'UR' || card.isEx || /\bEX\b/i.test(String(card.name || ''))) tags.push('ex');
    var id = String(card.id || '');
    if (id.indexOf('v17_') === 0 || cardNumberOf(card) >= 325) {
      tags.push('v1.7', '1.7', 'v17', '신규', '확장', '확장팩', 'new');
    }
    return tags;
  }
  var dexSearchTokensCache = { raw: null, tokens: [] };
  function searchTokens() {
    var raw = searchQuery;
    if (dexSearchTokensCache.raw === raw) return dexSearchTokensCache.tokens;
    dexSearchTokensCache.raw = raw;
    var s = String(raw == null ? '' : raw).toLowerCase().replace(/(\d)\s*\/\s*(\d)/g, '$1/$2').replace(/^\s+|\s+$/g, '');
    var out = [];
    if (s) {
      var parts = s.split(/\s+/);
      for (var i = 0; i < parts.length; i++) {
        var tk = parts[i];
        if (!tk || !/[0-9a-z\uac00-\ud7a3]/.test(tk)) continue;
        if (out.indexOf(tk) === -1) out.push(tk);
      }
    }
    dexSearchTokensCache.tokens = out;
    return out;
  }
  function parseNumberToken(token) {
    var m = /^(?:no\.?|#|제)?(\d{1,3})(?:번)?(?:\/\d{1,3})?$/.exec(token);
    return m ? parseInt(m[1], 10) : -1;
  }
  function matchesSearch(card) {
    var tokens = searchTokens();
    if (!tokens.length) return true;
    if (!card) return false;
    var tags = null;
    var hay = null;
    for (var i = 0; i < tokens.length; i++) {
      var tk = tokens[i];
      if (SEARCH_EXACT_ONLY[tk]) {
        if (!tags) tags = cardSearchTags(card);
        if (tags.indexOf(tk) === -1) return false;
        continue;
      }
      var num = parseNumberToken(tk);
      if (num >= 0) {
        if (cardNumberOf(card) !== num) return false;
        continue;
      }
      if (!tags) tags = cardSearchTags(card);
      if (tags.indexOf(tk) !== -1) continue;
      if (hay === null) {
        hay = normSearch([card.name, card.id, card.desc, card.effectText, card.setNo].join(' '));
        var atks = Array.isArray(card.attacks) ? card.attacks : [];
        for (var k = 0; k < atks.length; k++) {
          var a = atks[k] || {};
          hay += ' ' + normSearch(String(a.name || '') + ' ' + String(a.effect || ''));
        }
      }
      if (hay.indexOf(tk) !== -1) continue;
      return false;
    }
    return true;
  }
  function isFilteredAny() {
    return filterEl !== 'all' || filterRar !== 'all' || filterEx !== 'all' || filterFav || filterMissing || normSearch(searchQuery).length > 0;
  }
  function searchHTML() {
    var q = searchQuery || '';
    return (
      '<div class="dex-search" role="search">' +
        '<span class="dex-search-ico" aria-hidden="true">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="10.8" cy="10.8" r="6.2"/><path d="M15.4 15.4l4.4 4.4"/></svg>' +
        '</span>' +
        '<input type="search" class="dex-search-input" id="dex-search-input" data-dex-search placeholder="이름·속성·EX·v1.7·번호 검색" aria-label="카드 이름·속성·EX·v1.7·번호 검색" title="이름·번호(예: 325, 325/544) · 속성(불/물/풀/fire…) · 진화단계(기본/1진/2진/진화) · EX/CROWN/C/R/SR/UR · v1.7/신규/확장" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" value="' + esc(q) + '">' +
        '<button type="button" class="dex-search-clear" data-dex-action="clear-search" aria-label="검색어 지우기"' + (q ? '' : ' hidden') + '>\u2715</button>' +
      '</div>'
    );
  }
  function resultBarHTML(listCount, totalCount) {
    var filtered = isFilteredAny();
    var searching = normSearch(searchQuery).length > 0;
    return (
      '<span class="dex-result-count"><b>' + listCount + '</b> / ' + totalCount + '종 표시 중' +
        (searching ? ' · 검색어 포함' : '') + '</span>' +
      (filtered
        ? '<button type="button" class="dex-reset-btn" data-dex-action="reset">\u21BA 필터 초기화</button>'
        : (favValidCount() > 0
            ? '<span class="dex-result-hint">♥ 즐겨찾기 ' + favValidCount() + '종 먼저 표시</span>'
            : '<span class="dex-result-hint">카드를 탭하면 크게 볼 수 있어요</span>'))
    );
  }
  function refreshResultArea() {
    if (!rootEl) return;
    var cards = cardsList();
    var list = filteredCards();
    var grid = rootEl.querySelector('.dex-grid');
    if (grid) grid.innerHTML = gridHTML(list);
    var bar = rootEl.querySelector('.dex-result-bar');
    if (bar) bar.innerHTML = resultBarHTML(list.length, cards.length);
    var clearBtn = rootEl.querySelector('.dex-search-clear');
    if (clearBtn) {
      if (searchQuery) clearBtn.removeAttribute('hidden');
      else clearBtn.setAttribute('hidden', '');
    }
  }
  function clearSearch() {
    searchQuery = '';
    play('tap');
    var input = rootEl ? rootEl.querySelector('[data-dex-search]') : null;
    if (input) {
      input.value = '';
      try { input.focus({ preventScroll: true }); } catch (e) { try { input.focus(); } catch (e2) {} }
    }
    refreshResultArea();
  }

  function ownedCellHTML(card) {
    var id = card.id;
    var count = getCount(id);
    var level = getLevel(id);
    var rar = String(card.rarity || 'C').toUpperCase();
    var fav = favHas(id);
    var aria = (card.name || '카드') + ', ' + rarityLabel(rar) + ', ' + count + '장 보유, Lv.' + level + (fav ? ', 즐겨찾기' : '');
    // CardArt 카드에는 수량(xN)·레벨(Lv.N) 배지가 내장되어 있다. 폴백 카드일 때만 직접 뱃지를 붙인다.
    var ownBadges = hasCardArt() ? '' : (
      '<span class="dex-badge dex-count" aria-hidden="true">x' + count + '</span>' +
      '<span class="dex-badge dex-level' + (level >= 3 ? ' is-high' : '') + '" aria-hidden="true">Lv.' + level + '</span>'
    );
    return (
      '<div class="dex-cell' + (fav ? ' is-fav' : '') + '" role="button" tabindex="0" data-dex-cell data-card-id="' + esc(id) + '" data-owned="1" aria-label="' + esc(aria) + '">' +
        '<div class="dex-card-face">' +
          cardHTML(card, { owned: true, level: level, count: count, compact: true }) +
        '</div>' +
        ownBadges +
        '<button type="button" class="dex-fav-btn' + (fav ? ' is-on' : '') + '" data-dex-fav data-card-id="' + esc(id) + '" aria-pressed="' + (fav ? 'true' : 'false') + '" aria-label="' + esc((card.name || '카드') + (fav ? ' 즐겨찾기 해제' : ' 즐겨찾기 추가')) + '" title="' + (fav ? '즐겨찾기 해제' : '즐겨찾기') + '">' + heartSVG(fav) + '</button>' +
      '</div>'
    );
  }

  function lockedCellHTML(card) {
    return (
      '<div class="dex-cell is-locked" role="button" tabindex="0" data-dex-cell data-card-id="' + esc(card.id) + '" data-owned="0" aria-label="아직 수집하지 못한 카드">' +
        '<div class="dex-card-face">' +
          cardHTML(card, { locked: true, compact: true }) +
        '</div>' +
      '</div>'
    );
  }

  function filteredCards() {
    var cards = cardsList();
    var out = [];
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      if (!card) continue;
      var cardKind = String(card.kind || 'monster');
      if (filterEl === 'supporter') {
        if (cardKind !== 'supporter') continue;
      } else if (filterEl === 'item') {
        if (cardKind !== 'item') continue;
      } else if (filterEl !== 'all') {
        if (cardKind !== 'monster' || card.element !== filterEl) continue;
      }
      if (filterRar !== 'all' && String(card.rarity || '').toUpperCase() !== filterRar) continue;
      if (filterEx !== 'all') {
        var cardIsEx = !!(card.isEx || /\bEX\b/i.test(String(card.name || '')));
        if (filterEx === 'ex' && !cardIsEx) continue;
        if (filterEx === 'normal' && cardIsEx) continue;
      }
      if (filterFav && !favHas(card.id)) continue;
      if (filterMissing && getCount(card.id) > 0) continue;
      if (!matchesSearch(card)) continue;
      out.push(card);
    }
    // 즐겨찾기 카드를 목록 앞쪽으로 모아 보여준다 (순서는 그대로 유지)
    if (out.length > 1) {
      var fl = favList();
      if (fl.length) {
        var favSet = {};
        for (var f = 0; f < fl.length; f++) favSet[fl[f]] = true;
        var favs = [], rest = [];
        for (var o = 0; o < out.length; o++) {
          if (favSet[String(out[o].id)]) favs.push(out[o]); else rest.push(out[o]);
        }
        if (favs.length && rest.length) out = favs.concat(rest);
      }
    }
    return out;
  }

  function gridHTML(list) {
    if (!list.length) {
      var filtered = isFilteredAny();
      var searching = normSearch(searchQuery).length > 0;
      return (
        '<div class="dex-empty">' +
          '<div class="dex-empty-ico" aria-hidden="true">' +
            '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="10.8" cy="10.8" r="6.2"/><path d="M15.4 15.4l4.4 4.4"/></svg>' +
          '</div>' +
          '<div>' + (filterFav && !favValidCount() ? '아직 즐겨찾기한 카드가 없어요.<br>보유 카드 오른쪽 위 하트를 눌러 추가해 보세요.' : (filtered ? (searching ? '검색어에 맞는 카드가 없어요.' : (filterMissing ? '아직 못 모은 카드가 없어요! 이 조건의 도감을 모두 채웠어요.' : '조건에 맞는 카드가 없어요.')) : '아직 도감에 표시할 카드가 없어요.')) + '</div>' +
          (filtered ? '<button type="button" class="dex-btn" data-dex-action="reset">\u21BA 필터 초기화</button>' : '') +
        '</div>'
      );
    }
    var html = '';
    for (var i = 0; i < list.length; i++) {
      var card = list[i];
      if (getCount(card.id) > 0) html += ownedCellHTML(card);
      else html += lockedCellHTML(card);
    }
    return html;
  }

  /* ============================ 렌더링 ============================ */
  function draw() {
    if (!rootEl) return;
    var scroll = captureScroll();
    var cards = cardsList();
    var list = filteredCards();
    var stats = collectionStats(cards);

    var html = (
      '<div class="dex-wrap">' +
        summaryHTML(stats) +
        filtersHTML() +
        searchHTML() +
        '<div class="dex-result-bar">' + resultBarHTML(list.length, cards.length) + '</div>' +
        '<div class="dex-grid">' + gridHTML(list) + '</div>' +
      '</div>'
    );

    rootEl.innerHTML = html;
    restoreScroll(scroll);
  }

  /* ============================ 필터 ============================ */
  function setFilter(kind, val) {
    if (kind === 'el') {
      filterEl = (val === 'all') ? 'all' : String(val || 'all');
    } else if (kind === 'rar') {
      var v = String(val || 'ALL').toUpperCase();
      filterRar = (v === 'ALL') ? 'all' : v;
    } else if (kind === 'ex') {
      filterEx = (val === 'normal' || val === 'ex') ? val : 'all';
    }
    play('tap');
    draw();
    // 필터가 바뀌면 결과가 바로 보이도록 그리드 상단으로 부드럽게
    try {
      var grid = rootEl ? rootEl.querySelector('.dex-grid') : null;
      if (grid) {
        var topOff = 88;
        try {
          var tb = document.querySelector('.topbar');
          if (tb) { var h = tb.getBoundingClientRect().height; if (h > 0) topOff = h + 12; }
        } catch (eTb) {}
        var rect = grid.getBoundingClientRect();
        if (rect.top < topOff || rect.top > window.innerHeight * 0.7) {
          var y = Math.max(0, (window.scrollY || 0) + rect.top - topOff);
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      }
    } catch (e) {}
  }
  function resetFilters() {
    filterEl = 'all';
    filterRar = 'all';
    filterEx = 'all';
    filterFav = false;
    filterMissing = false;
    searchQuery = '';
    play('tap');
    draw();
  }
  function toggleFavFilter() {
    filterFav = !filterFav;
    play('tap');
    draw();
  }
  function toggleMissingFilter() {
    filterMissing = !filterMissing;
    play('tap');
    draw();
  }
  function toggleFavorite(cardId) {
    if (cardId == null) return;
    var id = String(cardId);
    var card = getCardById(id);
    var now = favToggle(id);
    play('tap');
    uiToast(((card && card.name) || '카드') + (now ? ' 즐겨찾기 추가!' : ' 즐겨찾기 해제'));
    // 즐겨찾기 필터가 켜져 있을 때 해제하면 목록에서 즉시 빠지므로 전체 갱신
    if (filterFav && !now) { draw(); return; }
    if (!rootEl) return;
    // 스크롤·포커스를 유지하기 위해 하트/칩 상태만 그 자리에서 갱신
    try {
      var btns = rootEl.querySelectorAll('[data-dex-fav]');
      for (var i = 0; i < btns.length; i++) {
        var b = btns[i];
        if (String(b.getAttribute('data-card-id')) !== id) continue;
        b.classList.toggle('is-on', now);
        b.setAttribute('aria-pressed', now ? 'true' : 'false');
        b.innerHTML = heartSVG(now);
        var cname = (card && card.name) || '카드';
        b.setAttribute('aria-label', cname + (now ? ' 즐겨찾기 해제' : ' 즐겨찾기 추가'));
        b.setAttribute('title', now ? '즐겨찾기 해제' : '즐겨찾기');
        var cell = b.closest ? b.closest('.dex-cell') : null;
        if (cell) cell.classList.toggle('is-fav', now);
        break;
      }
      var chip = rootEl.querySelector('.dex-chip-fav small');
      if (chip) chip.textContent = String(favValidCount());
      // 정렬 힌트도 함께 갱신
      var bar = rootEl.querySelector('.dex-result-bar');
      if (bar && !isFilteredAny()) bar.innerHTML = resultBarHTML(filteredCards().length, cardsList().length);
    } catch (e) {}
  }

  /* ============================ v1.7 #13: 3D 홀로그램 틸트 ============================ */
  // UR · EX · CROWN 카드만 틸트/홀로그램 대상
  function isHoloCard(card) {
    if (!card) return false;
    var rar = String(card.rarity || '').toUpperCase();
    if (rar === 'UR' || rar === 'CROWN') return true;
    return !!(card.isEx || /\bEX\b/i.test(String(card.name || '')));
  }
  // prefers-reduced-motion 또는 경량 모드(dk_perf_lite_v1 === '1' / html.dk-lite)에서는 자동 비활성화
  function tiltDisabled() {
    try {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
      if (window.localStorage && window.localStorage.getItem('dk_perf_lite_v1') === '1') return true;
      var de = document.documentElement;
      if (de && de.classList && de.classList.contains('dk-lite')) return true;
    } catch (e) {}
    return false;
  }
  function resetHoloTilt(scene) {
    if (!scene) return;
    scene.classList.remove('is-tilting');
    var card = scene.querySelector ? scene.querySelector('.dk-holo-card') : null;
    if (card && card.style) {
      card.style.setProperty('--dk-rx', '0deg');
      card.style.setProperty('--dk-ry', '0deg');
      card.style.setProperty('--dk-mx', '50%');
      card.style.setProperty('--dk-my', '50%');
      card.style.setProperty('--dk-ha', '120deg');
    }
  }
  function bindHoloTilt(scene, maxTilt) {
    if (!scene || scene.__dkHoloBound) return;
    var card = scene.querySelector ? scene.querySelector('.dk-holo-card') : null;
    if (!card) return;
    scene.__dkHoloBound = true;
    var limit = Number(maxTilt) > 0 ? Number(maxTilt) : 15;
    function onMove(e) {
      if (tiltDisabled()) { if (scene.classList.contains('is-tilting')) resetHoloTilt(scene); return; }
      var rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var cx = e.clientX, cy = e.clientY;
      if (cx == null || cy == null) return;
      var pad = 26;
      if (cx < rect.left - pad || cx > rect.right + pad || cy < rect.top - pad || cy > rect.bottom + pad) {
        if (scene.classList.contains('is-tilting')) resetHoloTilt(scene);
        return;
      }
      var nx = Math.max(-1, Math.min(1, ((cx - rect.left) / rect.width) * 2 - 1));
      var ny = Math.max(-1, Math.min(1, ((cy - rect.top) / rect.height) * 2 - 1));
      card.style.setProperty('--dk-rx', (-ny * limit).toFixed(2) + 'deg');
      card.style.setProperty('--dk-ry', (nx * limit).toFixed(2) + 'deg');
      card.style.setProperty('--dk-mx', ((nx + 1) * 50).toFixed(1) + '%');
      card.style.setProperty('--dk-my', ((ny + 1) * 50).toFixed(1) + '%');
      card.style.setProperty('--dk-ha', (120 + nx * 70).toFixed(0) + 'deg');
      scene.classList.add('is-tilting');
    }
    function onEnd() { resetHoloTilt(scene); }
    scene.addEventListener('pointermove', onMove, { passive: true });
    scene.addEventListener('pointerdown', onMove, { passive: true });
    scene.addEventListener('pointerleave', onEnd, { passive: true });
    scene.addEventListener('pointercancel', onEnd, { passive: true });
    scene.addEventListener('pointerup', function (e) {
      if (!e.pointerType || e.pointerType !== 'mouse') onEnd();
    }, { passive: true });
    // 포인터 이벤트가 없는 환경: 터치 드래그로도 동작
    scene.addEventListener('touchmove', function (e) {
      var t = e.touches && e.touches[0];
      if (!t) return;
      onMove({ clientX: t.clientX, clientY: t.clientY });
    }, { passive: true });
    scene.addEventListener('touchend', onEnd, { passive: true });
    scene.addEventListener('touchcancel', onEnd, { passive: true });
  }

  // 메인 카드 상세 모달(#card-modal, app.js) — UR·EX·CROWN 카드에 홀로그램 강화 레이어를 부착
  function decorateZoomModal() {
    var content = document.getElementById('card-modal-content');
    if (!content) return;
    var layout = content.querySelector('.zoom-layout');
    if (!layout) return;
    var shell = layout.querySelector('.zoom-card-shell');
    if (!shell) return;
    var cls = ' ' + String(layout.className || '') + ' ';
    var m = /\brarity-([A-Z]+)\b/.exec(cls);
    var rar = m ? m[1].toUpperCase() : 'C';
    var holo = rar === 'UR' || rar === 'CROWN' || /\bis-ex\b/.test(cls);
    layout.classList.toggle('dk-holo-on', holo);
    layout.classList.toggle('dk-holo-crown', rar === 'CROWN');
    if (!holo) return;
    if (!shell.querySelector('.dk-holo-fx')) {
      var fx = document.createElement('div');
      fx.className = 'dk-holo-fx';
      fx.setAttribute('aria-hidden', 'true');
      fx.innerHTML = '<i class="dk-holo-grain"></i><i class="dk-holo-band"></i><i class="dk-holo-spot"></i>';
      shell.appendChild(fx);
    }
  }
  function watchZoomModal() {
    var content = document.getElementById('card-modal-content');
    if (!content) return false;
    if (content.__dkHoloWatched) return true;
    content.__dkHoloWatched = true;
    decorateZoomModal();
    if (typeof MutationObserver === 'function') {
      try {
        var obs = new MutationObserver(function () { decorateZoomModal(); });
        obs.observe(content, { childList: true });
      } catch (e) {}
    }
    return true;
  }

  /* ============================ 카드 열기 / 폴백 모달 ============================ */
  function openCard(card) {
    if (window.GameUI && typeof window.GameUI.openCardModal === 'function') {
      try { window.GameUI.openCardModal(card.id); return; } catch (e) {}
    }
    openFallbackModal(card);
  }

  function closeFallbackModal() {
    if (modalEl) {
      var sc = modalEl.querySelector ? modalEl.querySelector('.dk-holo-scene') : null;
      if (sc) resetHoloTilt(sc);
    }
    if (modalKeyHandler) {
      document.removeEventListener('keydown', modalKeyHandler);
      modalKeyHandler = null;
    }
    if (modalEl && modalEl.parentNode) {
      try { modalEl.parentNode.removeChild(modalEl); } catch (e) {}
    }
    modalEl = null;
  }

  function statRowsHTML(card) {
    var st = state();
    var stats = null;
    try { if (st && typeof st.getCardStats === 'function') stats = st.getCardStats(card); } catch (e) {}
    if (!stats) stats = { hp: card.hp, attacks: card.attacks || [] };
    var rows = '';
    if (stats.hp != null) {
      rows += '<div class="dex-modal-stat-row"><span>HP</span><b>' + num(stats.hp, 0) + '</b></div>';
    }
    var atks = Array.isArray(stats.attacks) ? stats.attacks : (Array.isArray(card.attacks) ? card.attacks : []);
    for (var i = 0; i < atks.length; i++) {
      var a = atks[i] || {};
      var dmg = a.damage != null ? a.damage : a.dmg;
      rows += (
        '<div class="dex-modal-stat-row">' +
          '<span class="dex-modal-atk">' + esc(a.name || '기술') + (dmg != null ? ' <b style="color:var(--text,#f3f4f6)">' + num(dmg, 0) + '</b>' : '') + '</span>' +
        '</div>'
      );
    }
    if (card.effectText) {
      rows += '<div class="dex-modal-stat-row"><span class="dex-modal-atk">' + esc(card.effectText) + '</span></div>';
    }
    return rows;
  }

  function openFallbackModal(card) {
    closeFallbackModal();
    var level = getLevel(card.id);
    var count = getCount(card.id);
    var el = elementInfo(card.element);
    var rar = String(card.rarity || 'C').toUpperCase();
    var rarCol = rarityColor(rar);
    var holo = isHoloCard(card);
    var ov = document.createElement('div');
    ov.className = 'dex-modal';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', (card.name || '카드') + ' 상세');
    ov.innerHTML = (
      '<div class="dex-modal-backdrop" data-dex-modal-close></div>' +
      '<div class="dex-modal-panel" role="document">' +
        '<button type="button" class="dex-modal-close" data-dex-modal-close aria-label="닫기">✕</button>' +
        '<div class="dex-modal-card' + (holo ? ' dk-holo-scene' + (rar === 'CROWN' ? ' is-holo-crown' : '') : '') + '">' +
          (holo ? '<div class="dk-holo-card">' : '') +
            cardHTML(card, { owned: true, level: level, count: count }) +
            (holo ? '<div class="dk-holo-sheen" aria-hidden="true"></div>' : '') +
          (holo ? '</div>' : '') +
        '</div>' +
        '<div class="dex-modal-name">' + esc(card.name || '') + '</div>' +
        '<div class="dex-modal-tags">' +
          '<span class="dex-modal-tag" style="--tag:' + esc(rarCol) + '">' + esc(rar) + ' · ' + esc(rarityLabel(rar)) + '</span>' +
          '<span class="dex-modal-tag" style="--tag:' + esc(el.color || '#94a3b8') + '">' + esc(el.emoji || '') + ' ' + esc(el.name || '') + '</span>' +
          '<span class="dex-modal-tag" style="--tag:#d4a84b">Lv.' + level + '</span>' +
          '<span class="dex-modal-tag" style="--tag:#6aa7e8">x' + count + ' 보유</span>' +
        '</div>' +
        '<div class="dex-modal-stats">' + statRowsHTML(card) + '</div>' +
        (card.desc ? '<p class="dex-modal-desc">' + esc(card.desc) + '</p>' : '') +
        '<div class="dex-modal-actions">' +
          '<button type="button" class="dex-btn" data-dex-modal-close>닫기</button>' +
          '<button type="button" class="dex-btn is-gold" data-dex-go-upgrade>강화하러 가기</button>' +
        '</div>' +
      '</div>'
    );
    document.body.appendChild(ov);
    modalEl = ov;
    if (holo) {
      var scene = ov.querySelector('.dex-modal-card.dk-holo-scene');
      if (scene) bindHoloTilt(scene, 14);
    }
    modalKeyHandler = function (e) { if (e.key === 'Escape') closeFallbackModal(); };
    document.addEventListener('keydown', modalKeyHandler);
    ov.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-dex-modal-close], [data-dex-go-upgrade]') : null;
      if (!t) return;
      if (t.hasAttribute('data-dex-go-upgrade')) {
        closeFallbackModal();
        if (window.GameUI && typeof window.GameUI.switchTab === 'function') {
          try { window.GameUI.switchTab('upgrade'); } catch (err) {}
        } else {
          uiToast('강화 탭에서 카드를 강화할 수 있어요.');
        }
        return;
      }
      closeFallbackModal();
    });
  }

  /* ============================ 이벤트 ============================ */
  function shakeCell(cell) {
    if (!cell) return;
    cell.classList.remove('is-shake');
    // 리플로우 강제 후 다시 애니메이션
    void cell.offsetWidth;
    cell.classList.add('is-shake');
    setTimeout(function () { if (cell) cell.classList.remove('is-shake'); }, 420);
  }

  function onCellTap(cell) {
    if (!cell) return;
    var id = cell.getAttribute('data-card-id');
    var owned = cell.getAttribute('data-owned') === '1';
    if (!owned) {
      play('tap');
      uiToast('아직 수집하지 못한 카드예요! 가챠에서 만나보세요.');
      shakeCell(cell);
      return;
    }
    var card = getCardById(id);
    if (!card) return;
    play('tap');
    openCard(card);
  }

  function onClick(e) {
    if (!isActiveRoot()) return;
    var t = e.target && e.target.closest ? e.target.closest('[data-dex-fav], [data-dex-filter], [data-dex-cell], [data-dex-action]') : null;
    if (!t || !rootEl.contains(t)) return;
    if (t.hasAttribute('data-dex-fav')) {
      // 하트 토글 시 카드 상세 모달이 열리지 않도록 차단
      if (e.stopPropagation) e.stopPropagation();
      toggleFavorite(t.getAttribute('data-card-id'));
      return;
    }
    if (t.hasAttribute('data-dex-filter')) {
      setFilter(t.getAttribute('data-dex-filter'), t.getAttribute('data-val'));
      return;
    }
    if (t.hasAttribute('data-dex-cell')) {
      onCellTap(t);
      return;
    }
    var act = t.getAttribute('data-dex-action');
    if (act === 'reset') { resetFilters(); return; }
    if (act === 'clear-search') { clearSearch(); return; }
    if (act === 'toggle-fav') { toggleFavFilter(); return; }
    if (act === 'toggle-missing') { toggleMissingFilter(); return; }
    if (act === 'toggle-filters') {
      filtersCollapsed = !filtersCollapsed;
      try { localStorage.setItem('dk_dex_filters_collapsed_v1', filtersCollapsed ? '1' : '0'); } catch (err) {}
      play('tap');
      draw();
      return;
    }
  }

  function onInput(e) {
    if (!isActiveRoot()) return;
    var t = e && e.target;
    if (!t || !t.hasAttribute || !t.hasAttribute('data-dex-search')) return;
    var next = String(t.value == null ? '' : t.value);
    if (next === searchQuery) return;
    searchQuery = next;
    refreshResultArea();
  }

  function onKeyDown(e) {
    if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
    if (!isActiveRoot()) return;
    // 하트 버튼의 키보드 조작은 버튼 자체 클릭 이벤트에 맡긴다
    if (e.target && e.target.closest && e.target.closest('[data-dex-fav]')) return;
    var t = e.target && e.target.closest ? e.target.closest('[data-dex-cell]') : null;
    if (!t || !rootEl.contains(t)) return;
    e.preventDefault();
    onCellTap(t);
  }

  function isActiveRoot() {
    if (!rootEl) return false;
    var first = rootEl.firstElementChild;
    return !!(first && first.classList && first.classList.contains('dex-wrap'));
  }

  function bindRoot() {
    if (!rootEl || rootEl.__epDexBound) return;
    rootEl.__epDexBound = true;
    rootEl.addEventListener('click', onClick);
    rootEl.addEventListener('keydown', onKeyDown);
    rootEl.addEventListener('input', onInput);
  }

  /* ============================ 공개 render ============================ */
  function render(container) {
    if (!container) return;
    token++;
    if (typeof unsub === 'function') { try { unsub(); } catch (e) {} }
    unsub = null;

    ensureStyles();
    closeFallbackModal();

    rootEl = container;
    bindRoot();

    filterEl = 'all';
    filterRar = 'all';
    filterEx = 'all';
    filterFav = false;
    filterMissing = false;
    searchQuery = '';

    draw();

    var st = state();
    if (st && typeof st.onChange === 'function') {
      var myToken = token;
      try {
        var off = st.onChange(function () {
          if (myToken !== token) return;
          if (!isActiveRoot()) return;
          draw();
        });
        if (typeof off === 'function') unsub = off;
      } catch (e) {}
    }
  }

  window.GameTabs.dex = { render: render };

  // 메인 카드 상세 모달 홀로그램 강화 레이어 감시 시작 (DOM 준비 전이면 DOMContentLoaded 후)
  if (!watchZoomModal()) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', watchZoomModal);
    }
  }
})();
