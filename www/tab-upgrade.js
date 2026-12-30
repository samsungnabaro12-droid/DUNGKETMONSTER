/* =====================================================================
 * 엘레멘트 포켓 — tab-upgrade.js
 * Part 2 / 강화 탭 모듈
 *   - 안전한 공개 계약: window.GameTabs.upgrade = { render(container), focusCard(cardId) }
 *   - 사용 글로벌: GAME_CONFIG, CARDS, CardArt, GameState, GameAudio, GameUI
 *   - 포함 기능:
 *       · 상단 보유 재화( 강화 가루 /  코인)
 *       · 보유 몬스터 선택 리스트(가로 스트립 → 와이드에선 그리드), 등급순/레벨순 정렬
 *       · 선택 카드 강화 패널: 레벨별로 강해지는 플레어 글로우 프리뷰, Lv.X → Lv.X+1(MAX),
 *         HP/기술 데미지 비교(+10/+5), 가루·코인 비용(부족 시 빨간 강조),
 *         큰 "강화하기" 버튼 + 반짝이 버스트/셰이크 연출 + upgrade 사운드 + 토스트
 *       · app.js의 "강화하러 가기"(focusCard) 훅 지원
 * ===================================================================== */
(function () {
  'use strict';

  window.GameTabs = window.GameTabs || {};

  /* ============================ 작은 유틸 ============================ */
  function num(v, d) {
    var n = Number(v);
    return isFinite(n) ? n : (d === undefined ? 0 : d);
  }
  function fmt(n) {
    var v = Number(n);
    if (!isFinite(v)) return '0';
    if (Math.abs(v - Math.round(v)) < 0.05) {
      return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
    return v.toFixed(1);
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
    var el = document.getElementById('upg-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'upg-toast';
      el.className = 'upg-toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = String(msg == null ? '' : msg);
    el.classList.add('is-on');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      var t = document.getElementById('upg-toast');
      if (t) t.classList.remove('is-on');
    }, 2200);
  }
  function getCurrency() {
    var st = state();
    var cur = null;
    try { if (st && typeof st.getCurrency === 'function') cur = st.getCurrency(); } catch (e) {}
    cur = cur || {};
    return {
      coins: num(cur.coins, 0),
      tickets: num(cur.tickets, 0),
      dust: num(cur.dust, 0)
    };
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
      if (st && typeof st.getLevel === 'function') {
        var l = num(st.getLevel(id), 1);
        return Math.max(1, l);
      }
    } catch (e) {}
    return 1;
  }
  function rarityRank(r) {
    return ({ C: 1, R: 2, SR: 3, UR: 4 })[String(r || '').toUpperCase()] || 0;
  }
  function rarityColor(r) {
    var key = String(r || '').toUpperCase();
    var tone = ({ C: '#9aa1ad', R: '#6f9fd0', SR: '#a79bd0', UR: '#d4a84b' })[key];
    if (tone) return tone;
    var rar = cfg().RARITIES || {};
    if (rar[key] && rar[key].color) return rar[key].color;
    return '#9aa1ad';
  }
  function isMonster(card) {
    if (!card) return false;
    var k = String(card.kind || '').toLowerCase();
    if (k === 'monster' || k === 'creature') return true;
    if (k === 'item' || k === 'supporter' || k === 'trainer') return false;
    return card.hp != null && isFinite(Number(card.hp));
  }
  function findCard(idOrKey) {
    if (idOrKey == null) return null;
    var key = String(idOrKey);
    var list = cardsList();
    for (var i = 0; i < list.length; i++) {
      if (list[i] && String(list[i].id) === key) return list[i];
    }
    var st = state();
    try {
      if (st && typeof st.getCardById === 'function') {
        var c = st.getCardById(idOrKey);
        if (c) return c;
      }
    } catch (e) {}
    return null;
  }
  function reasonToKorean(r) {
    if (r == null || r === '') return '';
    var s = String(r);
    if (/[가-힣]/.test(s)) return s;
    var map = {
      max_level: '이미 최대 레벨이에요.',
      max: '이미 최대 레벨이에요.',
      maxlevel: '이미 최대 레벨이에요.',
      insufficient_dust: '강화 가루가 부족해요.',
      not_enough_dust: '강화 가루가 부족해요.',
      no_dust: '강화 가루가 부족해요.',
      lack_dust: '강화 가루가 부족해요.',
      insufficient_coins: '코인이 부족해요.',
      insufficient_coin: '코인이 부족해요.',
      not_enough_coins: '코인이 부족해요.',
      not_enough_coin: '코인이 부족해요.',
      no_coin: '코인이 부족해요.',
      no_coins: '코인이 부족해요.',
      insufficient_dupe: '중복 카드가 부족해요.',
      not_owned: '보유하지 않은 카드예요.',
      no_card: '보유하지 않은 카드예요.',
      not_monster: '몬스터 카드만 강화할 수 있어요.',
      error: '강화 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요.'
    };
    var key = s.toLowerCase();
    if (map[key]) return map[key];
    return '강화할 수 없어요. (' + s + ')';
  }

  /* ----- 카드 아트/HTML (CardArt가 없거나 실패해도 동작하도록) ----- */
  function artworkHTML(card) {
    try {
      if (window.CardArt && typeof window.CardArt.renderArtwork === 'function') {
        var a = window.CardArt.renderArtwork(card);
        if (a) return a;
      }
    } catch (e) {}
    var els = cfg().ELEMENTS || {};
    var el = els[(card || {}).element] || {};
    return '<div class="upg-fb-art" aria-hidden="true">' + esc(el.emoji || '') + '</div>';
  }
  function fallbackCardHTML(card, opts) {
    opts = opts || {};
    var rar = String((card && card.rarity) || 'C').toUpperCase();
    var el = String((card && card.element) || 'colorless');
    var col = rarityColor(rar);
    return (
      '<div class="tcg-card rarity-' + esc(rar) + ' el-' + esc(el) + (rar === 'UR' || (card && card.isEx) ? ' is-ex' : '') + '" style="--rar:' + esc(col) + '">' +
        '<div class="upg-fb-artwrap">' + artworkHTML(card) + '</div>' +
        '<div class="upg-fb-meta"><span class="upg-fb-rar" style="color:' + esc(col) + '">' + esc(rar) + '</span>' +
        '<span class="upg-fb-name">' + esc((card && card.name) || '???') + '</span></div>' +
      '</div>'
    );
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

  /* ----- 강화 비주얼 티어 (#14): Lv.1~Lv.5 프레임 단계 ----- */
  var UPGRADE_TIERS = [
    { level: 1, cls: 'lv-tier-1', name: '기본 매트 프레임' },
    { level: 2, cls: 'lv-tier-2', name: '실버 메탈릭 테두리' },
    { level: 3, cls: 'lv-tier-3', name: '에메랄드 글로우 테두리' },
    { level: 4, cls: 'lv-tier-4', name: '프리즘 홀로그램 포일' },
    { level: 5, cls: 'lv-tier-5', name: '풀아트 황금 프레임' }
  ];
  var TIER_COLORS = {
    1: ['#d4a84b', '#e2bd6a', '#efe0b8', '#c2a057', '#f3ede0'],
    2: ['#f4f7fb', '#c3cdd9', '#ffffff', '#8d98a8', '#dfe7ef'],
    3: ['#34d399', '#6ee7b7', '#a7f3d0', '#10b981', '#d1fae5'],
    4: ['#f472b6', '#60a5fa', '#a78bfa', '#34d399', '#fbbf24'],
    5: ['#fde68a', '#fbbf24', '#f59e0b', '#fff7cc', '#e2bd6a']
  };
  function tierInfo(level) {
    var lv = Math.floor(num(level, 1));
    if (!isFinite(lv) || lv < 1) lv = 1;
    if (lv > UPGRADE_TIERS.length) lv = UPGRADE_TIERS.length;
    return UPGRADE_TIERS[lv - 1];
  }

  /* ============================ 스타일 ============================ */
  var CSS = `
.upg-wrap, .upg-wrap *, .upg-wrap *::before, .upg-wrap *::after { box-sizing: border-box; }
.upg-wrap {
  --u-bg: var(--bg, #101216);
  --u-surface: var(--surface, #181b21);
  --u-surface2: var(--surface-2, #20242c);
  --u-border: var(--border, rgba(255,255,255,.09));
  --u-border-strong: var(--border-strong, rgba(255,255,255,.16));
  --u-text: var(--text, #f3f4f6);
  --u-muted: var(--muted, #8b92a0);
  --u-gold: var(--gold, #d4a84b);
  --u-gold-bright: var(--gold-bright, #e2bd6a);
  --u-gold-ink: var(--gold-ink, #1c1507);
  --u-accent: var(--accent, #6aa7e8);
  --u-danger: var(--danger, #e0716d);
  --u-success: var(--success, #74b98b);
  --u-display: 'Pretendard', -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif;
  width: 100%;
  max-width: 820px;
  min-width: 0;
  margin: 0 auto;
  padding: 12px 14px 28px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: var(--u-text);
  font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif;
  -webkit-tap-highlight-color: transparent;
}
.upg-wrap [hidden] { display: none !important; }
.upg-wrap button { font-family: inherit; color: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.upg-wrap button:focus-visible {
  outline: 2px solid var(--u-accent);
  outline-offset: 3px;
}

/* ---------- 보유 재화 ---------- */
.upg-resources { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.upg-res {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 62px;
  padding: 10px 12px;
  border-radius: 14px;
  border: 1px solid var(--u-border);
  background: var(--u-surface);
}
.upg-res-ico {
  width: 38px;
  height: 38px;
  flex: 0 0 auto;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--u-muted);
  background: rgba(255, 255, 255, .04);
  border: 1px solid var(--u-border);
}
.upg-res-ico svg { width: 20px; height: 20px; display: block; }
.upg-res.is-dust .upg-res-ico { color: #b4a2dc; }
.upg-res.is-coin .upg-res-ico { color: var(--u-gold); }
.upg-res-txt { display: flex; flex-direction: column; min-width: 0; }
.upg-res-txt small { font-size: .72rem; font-weight: 700; color: var(--u-muted); white-space: nowrap; }
.upg-res-txt b {
  font-family: var(--u-display);
  font-weight: 800;
  font-size: 1.32rem;
  letter-spacing: -.01em;
  line-height: 1.15;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.upg-res.is-dust .upg-res-txt b { color: #cfc2ec; }
.upg-res.is-coin .upg-res-txt b { color: var(--u-gold-bright); }

/* ---------- 보유 몬스터 선택 ---------- */
.upg-select { display: flex; flex-direction: column; gap: 8px; }
.upg-select-head { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 6px 8px; padding: 0 2px; }
.upg-select-title {
  margin: 0;
  flex: 1 1 auto;
  min-width: 0;
  font-family: var(--u-display);
  font-weight: 800;
  font-size: .96rem;
  letter-spacing: -.01em;
  display: flex;
  align-items: baseline;
  gap: 6px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.upg-select-title small { font-family: 'Pretendard', sans-serif; font-size: .72rem; font-weight: 600; color: var(--u-muted); }
.upg-sort {
  flex: 0 0 auto;
  display: flex;
  border-radius: 10px;
  border: 1px solid var(--u-border);
  background: var(--u-surface);
  overflow: hidden;
}
.upg-sort-btn {
  min-height: 44px;
  padding: 0 12px;
  border: 0;
  background: transparent;
  color: var(--u-muted);
  font-size: .76rem;
  font-weight: 700;
  white-space: nowrap;
  transition: background .15s ease, color .15s ease;
}
.upg-sort-btn + .upg-sort-btn { border-left: 1px solid var(--u-border); }
.upg-sort-btn.is-active { background: var(--u-surface2); color: var(--u-gold-bright); box-shadow: inset 0 0 0 1px rgba(212,168,75,.4); }
.upg-sort-btn:active { transform: scale(.97); }

.upg-strip {
  display: flex;
  gap: 7px;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  -webkit-overflow-scrolling: touch;
  padding: 4px 2px 8px;
  scroll-snap-type: x proximity;
  scrollbar-width: none;
  min-width: 0;
}
.upg-strip::-webkit-scrollbar { display: none; }
.upg-item {
  position: relative;
  flex: 0 0 auto;
  width: 86px;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, .06);
  border-radius: 12px;
  background: rgba(255, 255, 255, .025);
  scroll-snap-align: start;
  transition: transform .12s ease, border-color .15s ease, background .15s ease;
}
.upg-item:active { transform: scale(.97); }
.upg-item.is-selected {
  border-color: var(--u-gold);
  background: rgba(212, 168, 75, .08);
  box-shadow: 0 0 0 1px rgba(212, 168, 75, .28);
}
.upg-item-card { display: block; padding: 3px; pointer-events: none; }
.upg-item-card > * { width: 100%; }
.upg-item-lv {
  position: absolute;
  left: 5px;
  bottom: 5px;
  z-index: 2;
  padding: 3px 5px;
  border-radius: 4px;
  font-size: .58rem;
  font-weight: 800;
  line-height: 1;
  background: rgba(10, 11, 14, .86);
  color: #c3c8d1;
  border: 1px solid rgba(255, 255, 255, .16);
  pointer-events: none;
  font-variant-numeric: tabular-nums;
}
.upg-item-lv.is-high { background: linear-gradient(180deg, #e0bd6d, #c0913c); color: var(--u-gold-ink); border-color: rgba(0,0,0,.24); }
.upg-item-lv.is-max { background: #23262d; color: var(--u-gold-bright); border-color: rgba(212,168,75,.55); }
.upg-item-count {
  position: absolute;
  top: 5px;
  right: 5px;
  z-index: 2;
  padding: 3px 5px;
  border-radius: 4px;
  font-size: .58rem;
  font-weight: 800;
  line-height: 1;
  background: rgba(10, 11, 14, .86);
  color: #f3f4f6;
  border: 1px solid rgba(255, 255, 255, .16);
  pointer-events: none;
  font-variant-numeric: tabular-nums;
}
.upg-item-star {
  position: absolute;
  top: 5px;
  left: 5px;
  z-index: 2;
  font-size: .6rem;
  line-height: 1;
  pointer-events: none;
}
@media (max-width: 359px) {
  .upg-select-title small { display: none; }
  .upg-cost-bad { display: none; }
  .upg-res { padding: 10px 9px; gap: 7px; }
  .upg-res-ico { width: 34px; height: 34px; }
  .upg-res-ico svg { width: 18px; height: 18px; }
  .upg-res-txt b { font-size: 1.16rem; }
}
@media (min-width: 660px) {
  .upg-strip { flex-wrap: wrap; overflow-x: visible; }
  .upg-item { width: 100px; }
}

/* ---------- 강화 패널 ---------- */
.upg-panel {
  position: relative;
  border-radius: 16px;
  border: 1px solid var(--u-border);
  background: var(--u-surface);
  padding: 15px 14px 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.upg-panel.is-swap { animation: upg-swap .24s ease; }
.upg-panel.is-upgraded { animation: upg-upgraded .46s ease; }
.upg-feature { display: flex; align-items: flex-start; gap: 12px; min-width: 0; }

.upg-preview {
  position: relative;
  flex: 0 0 auto;
  width: clamp(88px, 27vw, 126px);
  padding: 3px;
}
.upg-preview .upg-card {
  position: relative;
  z-index: 1;
  border-radius: 11px;
  transition: box-shadow .35s ease, filter .35s ease;
  box-shadow: 0 8px 16px -8px rgba(0, 0, 0, .65);
}
.upg-preview .upg-card > * { width: 100%; }
.upg-preview.lv-2 .upg-card { box-shadow: 0 8px 16px -8px rgba(0,0,0,.65), 0 0 0 1px rgba(255,255,255,.15); }
.upg-preview.lv-3 .upg-card { box-shadow: 0 8px 16px -8px rgba(0,0,0,.65), 0 0 0 1px rgba(106,167,232,.4); }
.upg-preview.lv-4 .upg-card { box-shadow: 0 8px 16px -8px rgba(0,0,0,.65), 0 0 0 1px rgba(167,155,208,.55), 0 0 16px rgba(167,155,208,.16); }
.upg-preview.lv-5 .upg-card { box-shadow: 0 8px 16px -8px rgba(0,0,0,.65), 0 0 0 1px rgba(212,168,75,.62), 0 0 18px rgba(212,168,75,.2); }

.upg-info { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 7px; }
.upg-name-row { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.upg-name { margin: 0; font-family: var(--u-display); font-weight: 800; font-size: 1.1rem; letter-spacing: -.015em; line-height: 1.25; overflow-wrap: anywhere; }
.upg-rar { flex: 0 0 auto; font-size: .64rem; font-weight: 800; letter-spacing: .04em; padding: 2px 6px; border-radius: 4px; border: 1px solid currentColor; }
.upg-lv-row { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.upg-lv-chip {
  font-family: var(--u-display);
  font-weight: 700;
  font-size: .82rem;
  padding: 3px 9px;
  border-radius: 6px;
  background: rgba(255, 255, 255, .045);
  border: 1px solid var(--u-border);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.upg-lv-chip.is-next {
  color: var(--u-gold-ink);
  background: linear-gradient(180deg, #ddb55f, #c8973d);
  border-color: rgba(255, 255, 255, .14);
}
.upg-lv-arrow { color: var(--u-gold); font-size: .78rem; line-height: 1; }
.upg-max-badge {
  font-family: var(--u-display);
  font-weight: 800;
  font-size: .82rem;
  padding: 3px 10px;
  border-radius: 6px;
  color: var(--u-gold-ink);
  background: linear-gradient(180deg, #ddb55f, #c8973d);
  letter-spacing: .04em;
  white-space: nowrap;
}
.upg-pips { display: flex; gap: 4px; max-width: 150px; }
.upg-pip { flex: 1 1 0; height: 4px; border-radius: 999px; background: rgba(255, 255, 255, .09); }
.upg-pip.is-on { background: linear-gradient(90deg, #b08a45, #d4a84b); }
.upg-pip.is-next { background: rgba(212, 168, 75, .18); box-shadow: inset 0 0 0 1px rgba(212, 168, 75, .6); }

.upg-stats { display: flex; flex-direction: column; gap: 5px; margin-top: 2px; }
.upg-stat {
  position: relative;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px 6px;
  padding: 7px 8px 8px;
  border-radius: 8px;
  background: rgba(255, 255, 255, .028);
  border: 1px solid rgba(255, 255, 255, .065);
  overflow: hidden;
  font-size: .78rem;
  min-width: 0;
}
.upg-stat-ico {
  flex: 0 0 auto;
  display: inline-flex;
  width: 14px;
  height: 14px;
  align-items: center;
  justify-content: center;
  color: var(--u-muted);
}
.upg-stat-ico svg { width: 14px; height: 14px; display: block; }
.upg-stat-ico--hp { color: #d98f8c; }
.upg-stat-ico--atk { color: var(--u-gold); }
.upg-stat-label { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--u-muted); font-weight: 600; }
.upg-stat-vals { flex: 0 0 auto; display: flex; align-items: baseline; gap: 4px; font-variant-numeric: tabular-nums; }
.upg-now { color: #e6e8ec; font-weight: 700; }
.upg-to { font-style: normal; color: var(--u-muted); font-size: .68rem; }
.upg-next { color: var(--u-gold-bright); font-weight: 800; }
.upg-delta {
  font-style: normal;
  font-size: .62rem;
  font-weight: 800;
  color: #7fc397;
  background: rgba(116, 185, 139, .12);
  border: 1px solid rgba(116, 185, 139, .3);
  border-radius: 4px;
  padding: 1px 4px;
  font-variant-numeric: tabular-nums;
}
.upg-max-inline { font-size: .6rem; font-weight: 800; color: var(--u-gold); border: 1px solid rgba(212, 168, 75, .5); border-radius: 4px; padding: 1px 4px; }

/* 스탯 비교 바 — 매트한 4px 트랙, 현재 수치(스틸 블루) + 강화 상승분(브라스) */
.upg-stat-bar {
  flex: 1 0 100%;
  position: relative;
  display: flex;
  width: 100%;
  height: 4px;
  border-radius: 999px;
  background: rgba(255, 255, 255, .07);
  overflow: hidden;
}
.upg-stat-bar-now {
  display: block;
  height: 100%;
  border-radius: 999px 0 0 999px;
  background: linear-gradient(90deg, #5a8fc8, #6aa7e8);
  transition: width .45s var(--ease-out, cubic-bezier(.22,.8,.24,1));
}
.upg-stat-bar-gain {
  display: block;
  height: 100%;
  border-radius: 0 999px 999px 0;
  background: linear-gradient(90deg, #b08a45, #d4a84b);
}

.upg-costs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.upg-cost {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  padding: 8px 9px;
  border-radius: 10px;
  background: rgba(255, 255, 255, .025);
  border: 1px solid var(--u-border);
  transition: border-color .15s ease, background .15s ease;
}
.upg-cost-ico {
  flex: 0 0 auto;
  display: inline-flex;
  width: 18px;
  height: 18px;
  align-items: center;
  justify-content: center;
  color: var(--u-muted);
}
.upg-cost-ico svg { width: 18px; height: 18px; display: block; }
.upg-cost.is-dust .upg-cost-ico { color: #b4a2dc; }
.upg-cost.is-coin .upg-cost-ico { color: var(--u-gold); }
.upg-cost-main { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.upg-cost-label { font-size: .66rem; font-weight: 700; color: var(--u-muted); white-space: nowrap; }
.upg-cost-nums { display: flex; align-items: baseline; gap: 4px; min-width: 0; font-variant-numeric: tabular-nums; }
.upg-cost-nums b { font-family: var(--u-display); font-weight: 800; font-size: .96rem; line-height: 1.15; }
.upg-cost-nums small { font-size: .62rem; font-weight: 600; color: var(--u-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.upg-cost-bad {
  flex: 0 0 auto;
  font-style: normal;
  font-size: .6rem;
  font-weight: 800;
  color: #f3c1be;
  background: rgba(224, 113, 109, .18);
  border-radius: 4px;
  padding: 2px 5px;
  white-space: nowrap;
}
.upg-cost.is-poor { border-color: rgba(224, 113, 109, .6); background: rgba(224, 113, 109, .07); }
.upg-cost.is-poor .upg-cost-nums b { color: #e88a86; }
.upg-cost.is-poor .upg-cost-nums small { color: #d97a76; }

.upg-submit {
  position: relative;
  width: 100%;
  min-height: 58px;
  border: 0;
  border-radius: 14px;
  padding: 8px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  background: linear-gradient(180deg, #ddb55f 0%, #c8973d 100%);
  color: var(--u-gold-ink);
  font-family: var(--u-display);
  font-weight: 800;
  font-size: 1.14rem;
  letter-spacing: .01em;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .34), 0 2px 0 rgba(0, 0, 0, .42), 0 6px 14px rgba(0, 0, 0, .32);
  overflow: hidden;
  transition: transform .1s ease, filter .15s ease;
}
.upg-submit:active { transform: translateY(1px) scale(.99); }
.upg-submit-main { position: relative; z-index: 1; }
.upg-submit-sub { position: relative; z-index: 1; font-family: 'Pretendard', sans-serif; font-size: .72rem; font-weight: 700; opacity: .82; letter-spacing: 0; }
.upg-submit.is-max {
  background: linear-gradient(180deg, #2c2f37 0%, #23262d 100%);
  color: var(--u-gold-bright);
  border: 1px solid rgba(212, 168, 75, .45);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .06), 0 2px 0 rgba(0, 0, 0, .35);
}
.upg-submit.is-max .upg-submit-sub { opacity: .9; color: #b8ab8c; }
.upg-submit.is-locked {
  background: linear-gradient(180deg, #2c3038 0%, #24272e 100%);
  color: #a9b0bc;
  border: 1px solid var(--u-border);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .05), 0 2px 0 rgba(0, 0, 0, .35);
}
.upg-submit.is-locked .upg-submit-sub { color: #d99b98; opacity: .95; }
.upg-foot { margin: 0; font-size: .72rem; color: var(--u-muted); text-align: center; line-height: 1.55; }
.upg-foot b { color: var(--u-gold); font-weight: 700; }

/* ---------- 빈 상태 ---------- */
.upg-empty {
  padding: 32px 18px;
  text-align: center;
  border: 1px dashed var(--u-border);
  border-radius: 16px;
  background: var(--u-surface);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: var(--u-muted);
  font-size: .86rem;
  line-height: 1.65;
}
.upg-empty-ico { display: inline-flex; width: 40px; height: 40px; align-items: center; justify-content: center; color: var(--u-muted); opacity: .8; }
.upg-empty-ico svg { width: 34px; height: 34px; display: block; }
.upg-btn {
  min-height: 46px;
  padding: 0 18px;
  border-radius: 12px;
  border: 1px solid var(--u-border);
  background: var(--u-surface2);
  color: var(--u-text);
  font-family: var(--u-display);
  font-weight: 700;
  font-size: .9rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
.upg-btn.is-gold {
  background: linear-gradient(180deg, #ddb55f 0%, #c8973d 100%);
  color: var(--u-gold-ink);
  border-color: rgba(255, 255, 255, .14);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .32);
}
.upg-btn:active { transform: scale(.97); }

/* ---------- 공용 토스트(폴백) ---------- */
.upg-toast {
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
.upg-toast.is-on { opacity: 1; transform: translate(-50%, 0); }

/* ---------- 폴백 카드 ---------- */
.upg-fb-art { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-size: 2rem; background: linear-gradient(160deg, #232730, #14161b); }
.upg-fb-artwrap { flex: 1; min-height: 0; overflow: hidden; }
.upg-fb-meta { padding: 4px 6px; display: flex; flex-direction: column; gap: 1px; background: rgba(0, 0, 0, .4); }
.upg-fb-rar { font-size: .58rem; font-weight: 800; letter-spacing: .08em; }
.upg-fb-name { font-family: var(--u-display); font-weight: 700; font-size: clamp(.5rem, 2.6vw, .8rem); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

/* ---------- 강화 성공 FX — 헤어라인 링 + 은은한 골드 더스트 ---------- */
.upg-sparks { position: fixed; inset: 0; z-index: 4000; pointer-events: none; overflow: hidden; }
.upg-sparks i {
  position: absolute;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  opacity: 0;
  animation: upg-spark-fly .82s cubic-bezier(.15, .7, .3, 1) forwards;
}
.upg-spark-ring {
  position: absolute;
  border-radius: 50%;
  border: 1.5px solid rgba(226, 189, 106, .8);
  transform: translate(-50%, -50%) scale(.2);
  opacity: .85;
  animation: upg-ring .68s cubic-bezier(.1, .72, .25, 1) forwards;
}
.upg-spark-ring.is-2 {
  border-color: rgba(255, 255, 255, .4);
  animation-delay: .06s;
}
.upg-spark-star {
  position: absolute;
  font-style: normal;
  line-height: 1;
  transform: translate(-50%, -50%);
  opacity: 0;
  animation: upg-star-fly .86s cubic-bezier(.15, .7, .3, 1) forwards;
}
.upg-lvup {
  position: absolute;
  transform: translate(-50%, -50%);
  font-family: var(--u-display);
  font-weight: 800;
  font-size: 1.08rem;
  letter-spacing: .02em;
  color: var(--u-gold-bright);
  text-shadow: 0 2px 6px rgba(0, 0, 0, .7);
  white-space: nowrap;
  animation: upg-lvup .95s ease-out forwards;
  opacity: 0;
  font-variant-numeric: tabular-nums;
}

/* ---------- 중복 합성 추천 & 일괄 합성 (#8) ---------- */
.upg-reco {
  border-radius: 16px;
  border: 1px solid rgba(255, 91, 127, .3);
  background:
    radial-gradient(120% 140% at 100% 0%, rgba(255, 91, 127, .16), transparent 58%),
    var(--u-surface);
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.upg-reco-head { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; }
.upg-reco-title {
  margin: 0;
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  font-family: var(--u-display);
  font-weight: 800;
  font-size: .96rem;
  letter-spacing: -.01em;
  min-width: 0;
}
.upg-reco-title b { color: #ff8ca5; font-weight: 800; }
.upg-reco-title small { font-family: 'Pretendard', sans-serif; font-size: .7rem; font-weight: 600; color: var(--u-muted); }
.upg-reco-ico { width: 16px; height: 16px; display: inline-flex; color: #ff5b7f; }
.upg-reco-ico svg { width: 16px; height: 16px; display: block; }
.upg-bulk-btn {
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
  min-height: 48px;
  padding: 6px 14px;
  border-radius: 12px;
  border: 0;
  background: linear-gradient(180deg, #ff7d99 0%, #ff4d73 100%);
  color: #2a0811;
  font-family: var(--u-display);
  font-weight: 800;
  font-size: .86rem;
  box-shadow: 0 6px 16px rgba(255, 77, 115, .3), inset 0 1px 0 rgba(255, 255, 255, .35);
  white-space: nowrap;
}
.upg-bulk-btn:active { transform: scale(.97); }
.upg-bulk-main { display: inline-flex; align-items: center; gap: 4px; }
.upg-bulk-main svg { width: 13px; height: 13px; display: block; }
.upg-bulk-sub { font-family: 'Pretendard', sans-serif; font-size: .64rem; font-weight: 700; opacity: .78; font-variant-numeric: tabular-nums; }

.upg-reco-row {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 2px 2px 4px;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  min-width: 0;
}
.upg-reco-row::-webkit-scrollbar { display: none; }
@media (min-width: 660px) { .upg-reco-row { flex-wrap: wrap; overflow-x: visible; } }
.upg-reco-item {
  flex: 0 0 auto;
  width: 108px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 6px;
  border-radius: 12px;
  border: 1px solid var(--u-border);
  background: rgba(255, 255, 255, .03);
}
.upg-reco-cardart { width: 100%; border-radius: 8px; overflow: hidden; pointer-events: none; }
.upg-reco-cardart > * { width: 100%; }
.upg-reco-meta { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.upg-reco-name { font-size: .68rem; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.upg-reco-lv { font-size: .62rem; font-weight: 700; color: var(--u-gold-bright); font-variant-numeric: tabular-nums; white-space: nowrap; }
.upg-reco-lv em { font-style: normal; color: var(--u-muted); font-weight: 600; margin-left: 3px; }
.upg-reco-go {
  min-height: 34px;
  border-radius: 9px;
  border: 1px solid rgba(255, 91, 127, .5);
  background: rgba(255, 91, 127, .14);
  color: #ffd0da;
  font-weight: 800;
  font-size: .76rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  white-space: nowrap;
}
.upg-reco-go small { font-size: .58rem; font-weight: 700; opacity: .75; }
.upg-reco-go:active { transform: scale(.95); background: rgba(255, 91, 127, .28); }

.upg-bulk-result {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid rgba(116, 185, 139, .38);
  background: rgba(116, 185, 139, .1);
}
.upg-bulk-result-ico {
  flex: 0 0 auto;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(116, 185, 139, .28);
  color: #9fe0b4;
  font-size: .72rem;
  font-weight: 900;
}
.upg-bulk-result-txt { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.upg-bulk-result-txt b { font-size: .82rem; font-weight: 800; color: #b9ecd0; }
.upg-bulk-result-txt small { font-size: .7rem; line-height: 1.5; color: var(--u-muted); overflow-wrap: anywhere; }

/* ---------- 키프레임 ---------- */
@keyframes upg-swap {
  0% { opacity: .6; transform: translateY(4px); }
  100% { opacity: 1; transform: none; }
}
@keyframes upg-upgraded {
  0% { transform: scale(1); }
  18% { transform: translateX(-3px) scale(1.008); }
  42% { transform: translateX(3px) scale(1.008); }
  64% { transform: translateX(-2px) scale(1.004); }
  84% { transform: translateX(1.5px); }
  100% { transform: none; }
}
@keyframes upg-card-flash {
  0% { filter: brightness(1); }
  30% { filter: brightness(1.16); }
  100% { filter: brightness(1); }
}
@keyframes upg-spark-fly {
  0% { opacity: 0.9; transform: translate(-50%, -50%) scale(.4); }
  20% { opacity: 1; }
  100% { opacity: 0; transform: translate(calc(-50% + var(--dx, 0px)), calc(-50% + var(--dy, -40px))) scale(1) rotate(60deg); }
}
@keyframes upg-ring {
  0% { opacity: .8; transform: translate(-50%, -50%) scale(.2); }
  65% { opacity: .45; }
  100% { opacity: 0; transform: translate(-50%, -50%) scale(2); }
}
@keyframes upg-star-fly {
  0% { opacity: 0; transform: translate(-50%, -50%) scale(.5) rotate(0deg); }
  20% { opacity: 1; }
  100% { opacity: 0; transform: translate(calc(-50% + var(--dx, 0px)), calc(-50% + var(--dy, -50px))) scale(1) rotate(var(--rot, 120deg)); }
}
@keyframes upg-lvup {
  0% { opacity: 0; transform: translate(-50%, -30%) scale(.86); }
  24% { opacity: 1; transform: translate(-50%, -62%) scale(1); }
  70% { opacity: 1; transform: translate(-50%, -96%) scale(1); }
  100% { opacity: 0; transform: translate(-50%, -132%) scale(.98); }
}
@media (prefers-reduced-motion: reduce) {
  .upg-wrap *, .upg-wrap *::before, .upg-wrap *::after,
  .upg-sparks, .upg-sparks * { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
}
`;

  function ensureStyles() {
    if (document.getElementById('upg-styles')) return;
    var s = document.createElement('style');
    s.id = 'upg-styles';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  /* ============================ 모듈 상태 ============================ */
  var rootEl = null;
  var token = 0;
  var unsub = null;
  var timers = [];
  var selectedKey = null;
  var sortMode = 'rarity';
  var suppressChange = false;
  var upgrading = false;
  var panelPulse = false;
  var pendingFx = null;
  var bulkSummary = null;   // 마지막 전체 일괄 합성 결과 요약 (#8)

  function later(fn, ms) {
    var id = setTimeout(function () {
      for (var i = 0; i < timers.length; i++) {
        if (timers[i] === id) { timers.splice(i, 1); break; }
      }
      try { fn(); } catch (e) { if (window.console) console.error('[upgrade]', e); }
    }, ms);
    timers.push(id);
    return id;
  }
  function clearTimers() {
    for (var i = 0; i < timers.length; i++) {
      try { clearTimeout(timers[i]); } catch (e) {}
    }
    timers = [];
  }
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
  function removeSparkLayers() {
    try {
      var layers = document.querySelectorAll('.upg-sparks');
      for (var i = 0; i < layers.length; i++) {
        if (layers[i].parentNode) layers[i].parentNode.removeChild(layers[i]);
      }
    } catch (e) {}
  }

  /* ============================ 데이터 ============================ */
  function ownedMonsters() {
    var list = [];
    var src = cardsList();
    for (var i = 0; i < src.length; i++) {
      var card = src[i];
      if (!card || !isMonster(card)) continue;
      if (getCount(card.id) > 0) list.push(card);
    }
    var mode = sortMode;
    list.sort(function (a, b) {
      var ra = rarityRank(a.rarity), rb = rarityRank(b.rarity);
      var la = getLevel(a.id), lb = getLevel(b.id);
      if (mode === 'level') {
        if (lb !== la) return lb - la;
        if (rb !== ra) return rb - ra;
      } else {
        if (rb !== ra) return rb - ra;
        if (lb !== la) return lb - la;
      }
      return String(a.id).localeCompare(String(b.id));
    });
    return list;
  }

  function currentCurrency() {
    return getCurrency();
  }

  function upgradeInfo(card) {
    var st = state();
    var c = cfg();
    var level = getLevel(card.id);
    var maxLevel = Math.max(1, num(c.MAX_LEVEL, 5));
    var cost = null;
    try {
      if (st && typeof st.getUpgradeCost === 'function') cost = st.getUpgradeCost(card.id);
    } catch (e) { cost = null; }
    cost = cost || {};
    if (cost.level != null) level = Math.max(1, num(cost.level, level));
    if (cost.maxLevel != null) maxLevel = Math.max(1, num(cost.maxLevel, maxLevel));
    var dustCost = Math.max(0, num(cost.dust, 0));
    var coinCost = Math.max(0, num(cost.coins, 0));
    var dupeNeeded = Math.max(0, num(cost.dupeNeeded, 0));
    var cur = currentCurrency();
    var ownedCount = Math.max(0, num(cost.owned, 0));
    var dupeOwned = Math.max(0, cost.dupeOwned != null ? num(cost.dupeOwned, 0) : Math.max(0, ownedCount - 1));
    if (dupeNeeded <= 0) dupeNeeded = 1;
    var dupeOk = dupeOwned >= dupeNeeded;
    var coinOk = cur.coins >= coinCost;
    var maxReason = /max/i.test(String(cost.reason || ''));
    var isMax = level >= maxLevel || maxReason || cost.isMax === true;
    var affordable = dupeOk && coinOk;
    var canAct = false;
    if (!isMax) {
      canAct = (cost.canUpgrade != null ? !!cost.canUpgrade : affordable) && affordable;
    }
    var reasonText = '';
    if (!isMax && !canAct) {
      reasonText = reasonToKorean(cost.reason);
      if (!reasonText) {
        if (!dupeOk) reasonText = '같은 중복 카드가 1장 더 필요해요.';
        else if (!coinOk) reasonText = '코인이 부족해요. (100코인 필요)';
        else reasonText = '지금은 강화할 수 없어요.';
      }
    }
    return {
      level: level,
      maxLevel: maxLevel,
      nextLevel: level + 1,
      dustCost: 0,
      coinCost: coinCost,
      dupeNeeded: dupeNeeded,
      dupeOwned: dupeOwned,
      owned: ownedCount,
      dupeOk: dupeOk,
      dustOk: dupeOk,
      coinOk: coinOk,
      isMax: isMax,
      canAct: canAct,
      reasonText: reasonText,
      dust: cur.dust,
      coins: cur.coins
    };
  }

  function statsInfo(card, level) {
    var st = state();
    var now = null;
    try {
      if (st && typeof st.getCardStats === 'function') now = st.getCardStats(card);
    } catch (e) { now = null; }
    if (!now || typeof now !== 'object') now = { hp: card.hp, attacks: card.attacks || [] };

    var nowHp = num(now.hp != null ? now.hp : card.hp, 0);
    var baseHp = num(card.hp, 0);
    var hpGain = 10;
    if (level > 1 && baseHp > 0) {
      var g = (nowHp - baseHp) / (level - 1);
      if (g > 0.01) hpGain = Math.round(g * 10) / 10;
    }

    var nowAttacks = Array.isArray(now.attacks) ? now.attacks : (Array.isArray(card.attacks) ? card.attacks : []);
    var baseAttacks = Array.isArray(card.attacks) ? card.attacks : [];
    var attacks = [];
    var maxGain = 5;
    for (var i = 0; i < nowAttacks.length; i++) {
      var a = nowAttacks[i] || {};
      var rawNow = a.damage != null ? a.damage : a.dmg;
      var dmgNow = num(rawNow, NaN);
      if (!isFinite(dmgNow)) continue;
      var b = baseAttacks[i] || {};
      var rawBase = b.damage != null ? b.damage : b.dmg;
      var dmgBase = num(rawBase, NaN);
      var dmgGain = 5;
      if (level > 1 && isFinite(dmgBase)) {
        var dg = (dmgNow - dmgBase) / (level - 1);
        if (dg > 0.01) dmgGain = Math.round(dg * 10) / 10;
      }
      attacks.push({
        name: a.name || b.name || '기술',
        now: dmgNow,
        next: Math.round((dmgNow + dmgGain) * 10) / 10,
        gain: dmgGain
      });
      maxGain = Math.max(maxGain, dmgGain);
    }
    return {
      hpNow: nowHp,
      hpNext: Math.round((nowHp + hpGain) * 10) / 10,
      hpGain: hpGain,
      attacks: attacks,
      atkGain: maxGain
    };
  }

  /* ----- 인라인 라인 아이콘 (이모지 대신 통일된 글리프) ----- */
  var ICON = {
    dust: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.4l2.1 6.5 6.5 2.1-6.5 2.1L12 20.6l-2.1-6.5L3.4 12l6.5-2.1z"/></svg>',
    coin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="3.2" fill="currentColor" stroke="none"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21s-7.5-4.7-9.3-9.2C1.4 8.3 3.4 5 6.9 5c2 0 3.7 1 4.4 2.4.4.8.8.8 1.4 0C13.4 6 15.1 5 17.1 5c3.5 0 5.5 3.3 4.2 6.8C19.5 16.3 12 21 12 21z"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.2 2.8L5.4 13.6h5.1l-1 7.6 8.1-11.2h-5.2z"/></svg>'
  };

  /* ----- 중복 합성 자동 추천 (#8) ----- */
  // 보유 2장 이상 + 최대 레벨 미만 + 지금 당장 합성 가능(canUpgrade)한 몬스터 카드
  function combineCandidates() {
    var st = state();
    var maxLevel = Math.max(1, num(cfg().MAX_LEVEL, 5));
    var list = ownedMonsters();
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var card = list[i];
      if (!card) continue;
      var count = getCount(card.id);
      if (count < 2) continue;
      var level = getLevel(card.id);
      if (level >= maxLevel) continue;
      var cost = null;
      try { if (st && typeof st.getUpgradeCost === 'function') cost = st.getUpgradeCost(card.id); } catch (e) { cost = null; }
      if (!cost || !cost.canUpgrade) continue;
      var ops = Math.min(count - 1, maxLevel - level);
      if (ops <= 0) continue;
      out.push({
        card: card, id: String(card.id), cardId: card.id, count: count,
        level: level, maxLevel: maxLevel, nextLevel: level + 1,
        ops: ops, coin: Math.max(0, num(cost.coins, 100))
      });
    }
    out.sort(function (a, b) {
      var ra = rarityRank(a.card.rarity), rb = rarityRank(b.card.rarity);
      if (rb !== ra) return rb - ra;
      if (b.ops !== a.ops) return b.ops - a.ops;
      if (a.level !== b.level) return a.level - b.level;
      return String(a.id).localeCompare(String(b.id));
    });
    return out;
  }

  function recoSectionHTML(cands) {
    if (!cands || !cands.length) return '';
    var totalOps = 0, totalCoins = 0;
    var items = '';
    for (var i = 0; i < cands.length; i++) {
      var c = cands[i];
      totalOps += c.ops;
      totalCoins += c.ops * c.coin;
      var toLv = Math.min(c.maxLevel, c.level + c.ops);
      var name = (c.card && c.card.name) || '몬스터';
      items +=
        '<div class="upg-reco-item" data-card-id="' + esc(c.id) + '">' +
          '<div class="upg-reco-cardart" aria-hidden="true">' + cardHTML(c.card, { owned: true, level: c.level, count: c.count, compact: true }) + '</div>' +
          '<div class="upg-reco-meta">' +
            '<span class="upg-reco-name">' + esc(name) + '</span>' +
            '<span class="upg-reco-lv">Lv.' + c.level + ' → Lv.' + toLv + '<em>' + (c.ops > 1 ? '최대 ' + c.ops + '회' : '중복 1장') + '</em></span>' +
          '</div>' +
          '<button type="button" class="upg-reco-go" data-upg-action="quick-upgrade" data-card-id="' + esc(c.id) + '" aria-label="' + esc(name + ' 중복 합성으로 Lv.' + c.nextLevel + ' 강화') + '">합성 <small>' + fmt(c.coin) + '코인</small></button>' +
        '</div>';
    }
    return (
      '<section class="upg-reco" aria-label="중복 합성 추천">' +
        '<div class="upg-reco-head">' +
          '<h2 class="upg-reco-title">' +
            '<span class="upg-reco-ico" aria-hidden="true">' + ICON.heart + '</span>' +
            '<span>합성 가능 <b>' + cands.length + '종</b></span>' +
            '<small>중복 합성 가능 카드를 모았어요</small>' +
          '</h2>' +
          '<button type="button" class="upg-bulk-btn" data-upg-action="bulk-upgrade" aria-label="합성 가능한 카드 전체 일괄 합성">' +
            '<span class="upg-bulk-main">' + ICON.bolt + ' 전체 일괄 합성</span>' +
            '<span class="upg-bulk-sub">' + cands.length + '종 · ' + totalOps + '회 · ' + fmt(totalCoins) + '코인</span>' +
          '</button>' +
        '</div>' +
        '<div class="upg-reco-row">' + items + '</div>' +
      '</section>'
    );
  }

  function bulkResultHTML() {
    if (!bulkSummary) return '';
    var s = bulkSummary;
    var detail = [];
    if (s.maxed) detail.push('MAX 달성 ' + s.maxed + '종');
    if (s.coins) detail.push('코인 ' + fmt(s.coins) + ' 사용');
    if (s.trimmed) detail.push('덱 초과분 ' + s.trimmed + '장 자동 정리');
    var listTxt = '';
    if (s.items && s.items.length) {
      var shown = s.items.slice(0, 4);
      listTxt = shown.join(', ') + (s.items.length > shown.length ? ' 외 ' + (s.items.length - shown.length) + '종' : '');
    }
    return (
      '<div class="upg-bulk-result" role="status">' +
        '<span class="upg-bulk-result-ico" aria-hidden="true">✓</span>' +
        '<span class="upg-bulk-result-txt">' +
          '<b>' + s.kinds + '종 · ' + s.ops + '회 합성 완료</b>' +
          (detail.length ? '<small>' + esc(detail.join(' · ')) + '</small>' : '') +
          (listTxt ? '<small>' + esc(listTxt) + '</small>' : '') +
        '</span>' +
      '</div>'
    );
  }

  /* ============================ HTML 조각 ============================ */
  function resourcesHTML(dust, coins) {
    return (
      '<section class="upg-resources" aria-label="보유 재화">' +
        '<div class="upg-res is-dust">' +
          '<span class="upg-res-ico" aria-hidden="true">' + ICON.dust + '</span>' +
          '<span class="upg-res-txt"><small>강화 가루</small><b>' + fmt(dust) + '</b></span>' +
        '</div>' +
        '<div class="upg-res is-coin">' +
          '<span class="upg-res-ico" aria-hidden="true">' + ICON.coin + '</span>' +
          '<span class="upg-res-txt"><small>코인</small><b>' + fmt(coins) + '</b></span>' +
        '</div>' +
      '</section>'
    );
  }

  function itemHTML(card, selected) {
    var id = String(card.id);
    var level = getLevel(card.id);
    var count = getCount(card.id);
    var maxLevel = Math.max(1, num(cfg().MAX_LEVEL, 5));
    var isMax = level >= maxLevel;
    var rar = String(card.rarity || 'C').toUpperCase();
    var levelCls = isMax ? ' is-max' : (level >= 3 ? ' is-high' : '');
    var tier = tierInfo(level);
    var lvText = isMax ? 'MAX' : ('Lv.' + level);
    var aria = (card.name || '몬스터') + ' ' + rar + ', ' + lvText + ', ' + count + '장' + (selected ? ', 선택됨' : '');
    var hasArt = !!(window.CardArt && typeof window.CardArt.renderCardHTML === 'function');
    // CardArt 카드에는 수량(xN)·레벨(Lv.N) 배지가 내장되어 있다. 폴백 카드일 때만 직접 뱃지를 붙인다.
    var ownBadges = hasArt ? '' : (
      '<span class="upg-item-star" aria-hidden="true" style="color:' + esc(rarityColor(rar)) + '">' + (rar === 'UR' ? '★' : rar === 'SR' ? '' : rar === 'R' ? '◆' : '•') + '</span>' +
      '<span class="upg-item-count" aria-hidden="true">x' + count + '</span>' +
      '<span class="upg-item-lv' + levelCls + '" aria-hidden="true">' + lvText + '</span>'
    );
    return (
      '<button type="button" class="upg-item ' + tier.cls + (selected ? ' is-selected' : '') + '" role="option" aria-selected="' + (selected ? 'true' : 'false') + '" data-upg-action="select" data-card-id="' + esc(id) + '" aria-label="' + esc(aria) + '">' +
        '<span class="upg-item-card">' + cardHTML(card, { owned: true, level: level, count: count, compact: true }) + '</span>' +
        ownBadges +
      '</button>'
    );
  }

  function picksHTML(list, selKey) {
    var html = '';
    for (var i = 0; i < list.length; i++) {
      html += itemHTML(list[i], String(list[i].id) === selKey);
    }
    return html;
  }

  function statBarHTML(now, next, isMax) {
    var n = num(now, 0);
    var nx = isMax ? n : num(next, n);
    var total = Math.max(nx, n, 0.0001);
    var nowPct = Math.max(0, Math.min(100, (n / total) * 100));
    var gainPct = (!isMax && nx > n) ? Math.max(0, Math.min(100 - nowPct, ((nx - n) / total) * 100)) : 0;
    return (
      '<span class="upg-stat-bar" aria-hidden="true">' +
        '<i class="upg-stat-bar-now" style="width:' + nowPct.toFixed(1) + '%"></i>' +
        (gainPct > 0 ? '<i class="upg-stat-bar-gain" style="width:' + gainPct.toFixed(1) + '%"></i>' : '') +
      '</span>'
    );
  }

  function panelHTML(card, info, stats) {
    var level = info.level;
    var maxLevel = info.maxLevel;
    var isMax = info.isMax;
    var rar = String(card.rarity || 'C').toUpperCase();
    var rarCol = rarityColor(rar);
    var clampedLv = Math.max(1, Math.min(maxLevel, level));
    var tier = tierInfo(level);
    var nextTier = tierInfo(Math.min(maxLevel, level + 1));

    var pips = '';
    for (var i = 1; i <= maxLevel; i++) {
      pips += '<i class="upg-pip' + (i <= level ? ' is-on' : (i === level + 1 && !isMax ? ' is-next' : '')) + '"></i>';
    }

    var statRows =
      '<div class="upg-stat">' +
        '<span class="upg-stat-ico upg-stat-ico--hp" aria-hidden="true">' + ICON.heart + '</span>' +
        '<span class="upg-stat-label">HP</span>' +
        '<span class="upg-stat-vals">' +
          '<b class="upg-now">' + fmt(stats.hpNow) + '</b>' +
          (isMax
            ? '<span class="upg-max-inline">MAX</span>'
            : '<i class="upg-to" aria-hidden="true">→</i><b class="upg-next">' + fmt(stats.hpNext) + '</b><em class="upg-delta">+' + fmt(stats.hpGain) + '</em>') +
        '</span>' +
        statBarHTML(stats.hpNow, stats.hpNext, isMax) +
      '</div>';

    for (var k = 0; k < stats.attacks.length; k++) {
      var a = stats.attacks[k];
      statRows +=
        '<div class="upg-stat">' +
          '<span class="upg-stat-ico upg-stat-ico--atk" aria-hidden="true">' + ICON.bolt + '</span>' +
          '<span class="upg-stat-label">' + esc(a.name) + '</span>' +
          '<span class="upg-stat-vals">' +
            '<b class="upg-now">' + fmt(a.now) + '</b>' +
            (isMax
              ? '<span class="upg-max-inline">MAX</span>'
              : '<i class="upg-to" aria-hidden="true">→</i><b class="upg-next">' + fmt(a.next) + '</b><em class="upg-delta">+' + fmt(a.gain) + '</em>') +
          '</span>' +
          statBarHTML(a.now, a.next, isMax) +
        '</div>';
    }

    var costRows =
      '<div class="upg-cost is-dust' + (info.dupeOk ? '' : ' is-poor') + '">' +
        '<span class="upg-cost-ico" aria-hidden="true">' + ICON.dust + '</span>' +
        '<span class="upg-cost-main">' +
          '<span class="upg-cost-label">중복 카드</span>' +
          '<span class="upg-cost-nums"><b>' + fmt(info.dupeNeeded) + '장</b><small>보유 ' + fmt(info.owned) + '장 · 합성 가능 ' + fmt(info.dupeOwned) + '장</small></span>' +
        '</span>' +
        (info.dupeOk ? '' : '<em class="upg-cost-bad">부족</em>') +
      '</div>' +
      '<div class="upg-cost is-coin' + (info.coinOk ? '' : ' is-poor') + '">' +
        '<span class="upg-cost-ico" aria-hidden="true">' + ICON.coin + '</span>' +
        '<span class="upg-cost-main">' +
          '<span class="upg-cost-label">코인</span>' +
          '<span class="upg-cost-nums"><b>' + fmt(info.coinCost) + '</b><small>보유 ' + fmt(info.coins) + '</small></span>' +
        '</span>' +
        (info.coinOk ? '' : '<em class="upg-cost-bad">부족</em>') +
      '</div>';

    var submitCls = isMax ? ' is-max' : (info.canAct ? '' : ' is-locked');
    var submitMain = isMax ? 'MAX 강화 완료' : '합성 강화하기';
    var submitSub = isMax
      ? '최대 레벨에 도달했어요!'
      : (info.canAct ? ('Lv.' + level + ' → Lv.' + (level + 1) + ' · 중복 1장 합성') : esc(info.reasonText || '지금은 강화할 수 없어요'));

    var dupeHint = !isMax
      ? '<p class="upg-foot">같은 카드 <b>2장</b>(원본 1 + 중복 1) + <b>100코인</b>을 합성해 <b>Lv.' + (level + 1) + ' 1장</b>으로 만들어요. (덱 편성은 최대 2장)</p>'
      : '';

    var footText = isMax
      ? '이 카드는 최대 레벨이에요. 다른 카드도 강화해 보세요!'
      : '강화하면 HP <b>+' + fmt(stats.hpGain) + '</b> · 기술 데미지 <b>+' + fmt(stats.atkGain) + '</b> 만큼 강해지고, 레벨이 오를수록 카드 프레임이 <b>실버 → 에메랄드 → 프리즘 → 골드 풀아트</b>로 진화해요.';

    return (
      '<section class="upg-panel" aria-label="선택한 카드 강화">' +
        '<div class="upg-feature">' +
          '<div class="upg-preview lv-' + clampedLv + ' ' + tier.cls + '" data-tier="' + clampedLv + '">' +
            '<div class="upg-card" aria-hidden="true">' + cardHTML(card, { owned: true, level: level }) + '</div>' +
            (clampedLv >= 5 ? '<span class="upg-max-seal" aria-hidden="true">MAX</span>' : '') +
          '</div>' +
          '<div class="upg-info">' +
            '<div class="upg-name-row">' +
              '<h2 class="upg-name">' + esc(card.name || '몬스터') + '</h2>' +
              '<span class="upg-rar" style="color:' + esc(rarCol) + '">' + esc(rar) + '</span>' +
            '</div>' +
            '<div class="upg-lv-row" aria-label="레벨 ' + level + (isMax ? ' 최대' : ' 에서 ' + (level + 1) + ' 로 강화') + '">' +
              '<span class="upg-lv-chip is-now">Lv.' + level + '</span>' +
              '<span class="upg-lv-arrow" aria-hidden="true">➜</span>' +
              (isMax ? '<span class="upg-max-badge">MAX</span>' : '<span class="upg-lv-chip is-next">Lv.' + (level + 1) + '</span>') +
            '</div>' +
            '<div class="upg-tier-row" aria-label="프레임 티어">' +
              '<span class="upg-tier-badge ' + tier.cls + '"><i class="upg-tier-gem" aria-hidden="true"></i>Lv.' + clampedLv + ' · ' + esc(tier.name) + '</span>' +
              (isMax
                ? '<span class="upg-tier-next is-max">최고 등급 프레임 도달</span>'
                : '<span class="upg-tier-next">다음 → Lv.' + (level + 1) + ' ' + esc(nextTier.name) + '</span>') +
            '</div>' +
            '<div class="upg-pips" aria-hidden="true">' + pips + '</div>' +
            '<div class="upg-stats">' + statRows + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="upg-costs">' + costRows + '</div>' +
        '<button type="button" class="upg-submit' + submitCls + '" data-upg-action="upgrade" aria-disabled="' + (info.canAct ? 'false' : 'true') + '">' +
          '<span class="upg-submit-main">' + submitMain + '</span>' +
          '<span class="upg-submit-sub">' + submitSub + '</span>' +
        '</button>' +
        '<p class="upg-foot">' + footText + '</p>' +
        dupeHint +
      '</section>'
    );
  }

  /* ============================ 렌더링 ============================ */
  function draw() {
    if (!rootEl) return;
    var scroll = captureScroll();
    // 가로 스트립 스크롤 위치 보존
    var oldStrip = rootEl.querySelector('.upg-strip');
    var oldStripLeft = oldStrip ? oldStrip.scrollLeft : 0;
    var cur = currentCurrency();
    var list = ownedMonsters();

    var sel = null;
    if (selectedKey) {
      for (var i = 0; i < list.length; i++) {
        if (String(list[i].id) === selectedKey) { sel = list[i]; break; }
      }
    }
    if (!sel) sel = list.length ? list[0] : null;
    selectedKey = sel ? String(sel.id) : null;

    var html = '<div class="upg-wrap">' + resourcesHTML(cur.dust, cur.coins) + recoSectionHTML(combineCandidates()) + bulkResultHTML();

    if (!sel) {
      html +=
        '<div class="upg-empty">' +
          '<div class="upg-empty-ico" aria-hidden="true">' + ICON.dust + '</div>' +
          '<div>아직 강화할 몬스터 카드가 없어요.<br>가챠에서 팩을 열어 몬스터를 모아 보세요!</div>' +
          '<button type="button" class="upg-btn is-gold" data-upg-action="go-gacha">가챠로 가기</button>' +
        '</div>';
    } else {
      html +=
        '<section class="upg-select" aria-label="강화할 몬스터 선택">' +
          '<div class="upg-select-head">' +
            '<h2 class="upg-select-title">강화할 몬스터 <small>' + list.length + '종 보유</small></h2>' +
            '<div class="upg-sort" role="group" aria-label="카드 정렬">' +
              '<button type="button" class="upg-sort-btn' + (sortMode === 'rarity' ? ' is-active' : '') + '" data-upg-action="sort" data-sort="rarity" aria-pressed="' + (sortMode === 'rarity' ? 'true' : 'false') + '">등급순</button>' +
              '<button type="button" class="upg-sort-btn' + (sortMode === 'level' ? ' is-active' : '') + '" data-upg-action="sort" data-sort="level" aria-pressed="' + (sortMode === 'level' ? 'true' : 'false') + '">레벨순</button>' +
            '</div>' +
          '</div>' +
          '<div class="upg-strip" role="listbox" aria-label="보유 몬스터 목록">' + picksHTML(list, selectedKey) + '</div>' +
        '</section>';
      var info = upgradeInfo(sel);
      var stats = statsInfo(sel, info.level);
      html += panelHTML(sel, info, stats);
    }

    html += '</div>';
    rootEl.innerHTML = html;
    restoreScroll(scroll);
    // 스트립 스크롤 복원 및 선택 카드가 보이도록 보정
    try {
      var strip = rootEl.querySelector('.upg-strip');
      if (strip) {
        strip.scrollLeft = oldStripLeft;
        var selItem = strip.querySelector('.upg-item.is-selected');
        if (selItem && strip.scrollWidth > strip.clientWidth + 1) {
          var ir = selItem.getBoundingClientRect();
          var sr = strip.getBoundingClientRect();
          if (ir.left < sr.left + 6 || ir.right > sr.right - 6) {
            strip.scrollLeft += (ir.left - sr.left) - (sr.width - ir.width) / 2;
          }
        }
      }
    } catch (eStrip) {}
    afterDraw();
  }

  function afterDraw() {
    if (!rootEl) return;
    if (panelPulse) {
      panelPulse = false;
      var panel0 = rootEl.querySelector('.upg-panel');
      if (panel0) panel0.classList.add('is-swap');
    }
    if (pendingFx) {
      var fx = pendingFx;
      pendingFx = null;
      runUpgradeFx(fx);
    }
  }

  /* ============================ 강화 동작 ============================ */
  function doUpgrade() {
    if (upgrading) return;
    if (!selectedKey) return;
    var card = findCard(selectedKey);
    var st = state();
    if (!card) return;
    if (!st || typeof st.upgradeCard !== 'function') {
      play('tap');
      uiToast('지금은 강화 기능을 사용할 수 없어요.');
      return;
    }
    var info = upgradeInfo(card);
    if (info.isMax) {
      play('tap');
      uiToast('이미 최대 레벨이에요!');
      return;
    }
    if (!info.canAct) {
      play('tap');
      uiToast(info.reasonText || '지금은 강화할 수 없어요.');
      return;
    }

    upgrading = true;
    suppressChange = true;
    var res;
    try {
      res = st.upgradeCard(card.id);
    } catch (e) {
      if (window.console) console.error('[upgrade]', e);
      res = { ok: false, reason: 'error' };
    }
    if (res && typeof res.then === 'function') {
      res.then(function (r) { handleUpgradeResult(r, card); })
        .catch(function (e) {
          if (window.console) console.error('[upgrade]', e);
          upgrading = false; suppressChange = false;
          uiToast('강화 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요.');
          if (isActiveRoot()) draw();
        });
    } else {
      handleUpgradeResult(res, card);
    }
  }

  function handleUpgradeResult(res, card) {
    upgrading = false;
    suppressChange = false;
    var st = state();
    if (res && res.ok) {
      var nl = res.newLevel != null
        ? num(res.newLevel, 1)
        : num(st && typeof st.getLevel === 'function' ? st.getLevel(card.id) : 1, 1);
      if (nl < 1) nl = getLevel(card.id);
      pendingFx = { newLevel: nl };
      play('upgrade');
      var maxL = Math.max(1, num(cfg().MAX_LEVEL, 5));
      var deckNote = res.trimmedFromDeck ? ' (덱 초과분 1장 자동 정리)' : '';
      if (nl >= maxL) {
        uiToast((card.name || '카드') + ' MAX 레벨 달성!' + deckNote);
        later(function () { play('rare'); }, 380);
      } else {
        uiToast((card.name || '카드') + ' 중복 합성 → Lv.' + nl + ' 강화 성공!' + deckNote);
      }
      if (isActiveRoot()) draw();
      try {
        var againBtn = rootEl.querySelector('.upg-submit');
        if (againBtn) againBtn.focus({ preventScroll: true });
      } catch (eF) {}
      return;
    }
    play('tap');
    uiToast(reasonToKorean(res && res.reason) || '지금은 강화할 수 없어요.');
    if (isActiveRoot()) draw();
  }

  /* ----- 자동 추천 원터치 합성 / 전체 일괄 합성 (#8) ----- */
  function doQuickUpgrade(cardId) {
    if (upgrading) return;
    if (cardId == null) return;
    var st = state();
    var card = findCard(cardId);
    if (!card) return;
    if (!st || typeof st.upgradeCard !== 'function') {
      play('tap');
      uiToast('지금은 강화 기능을 사용할 수 없어요.');
      return;
    }
    var info = upgradeInfo(card);
    if (info.isMax) { play('tap'); uiToast('이미 최대 레벨이에요!'); return; }
    if (!info.canAct) { play('tap'); uiToast(info.reasonText || '지금은 강화할 수 없어요.'); return; }

    upgrading = true;
    suppressChange = true;
    var res;
    try {
      res = st.upgradeCard(card.id);
    } catch (e) {
      if (window.console) console.error('[upgrade]', e);
      res = { ok: false, reason: 'error' };
    }
    if (res && typeof res.then === 'function') {
      res.then(function (r) { selectedKey = String(card.id); panelPulse = true; handleUpgradeResult(r, card); })
        .catch(function (e) {
          if (window.console) console.error('[upgrade]', e);
          upgrading = false; suppressChange = false;
          uiToast('강화 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요.');
          if (isActiveRoot()) draw();
        });
      return;
    }
    selectedKey = String(card.id);
    panelPulse = true;
    handleUpgradeResult(res, card);
  }

  function runBulkUpgrade() {
    if (upgrading) return;
    var st = state();
    if (!st || typeof st.upgradeCard !== 'function' || typeof st.getUpgradeCost !== 'function') {
      play('tap');
      uiToast('지금은 강화 기능을 사용할 수 없어요.');
      return;
    }
    var cands = combineCandidates();
    if (!cands.length) {
      play('tap');
      uiToast('지금 일괄 합성할 수 있는 중복 카드가 없어요.');
      return;
    }
    var maxLevel = Math.max(1, num(cfg().MAX_LEVEL, 5));
    upgrading = true;
    suppressChange = true;
    var totalOps = 0, kinds = 0, trimmed = 0, coins = 0, maxed = 0, failed = 0;
    var reached = [];
    // state.js의 upgradeCard를 그대로 반복 호출 → 100코인 + 중복 1장 규칙, trimmedFromDeck 자동 정리 규칙도 그대로 따름
    for (var i = 0; i < cands.length; i++) {
      var c = cands[i];
      var ops = 0, lastLevel = c.level, guard = 0, wasTrim = false;
      while (guard++ < 50) {
        var cost = null;
        try { cost = st.getUpgradeCost(c.cardId); } catch (e) { cost = null; }
        if (!cost || !cost.canUpgrade) break;
        var res = null;
        try { res = st.upgradeCard(c.cardId); } catch (e) { res = null; }
        if (!res || !res.ok) { failed++; break; }
        ops++;
        totalOps++;
        coins += Math.max(0, num(res.cost && res.cost.coins, 0));
        lastLevel = Math.max(lastLevel, num(res.newLevel, lastLevel + 1));
        if (res.trimmedFromDeck) { trimmed++; wasTrim = true; }
      }
      if (ops > 0) {
        kinds++;
        if (lastLevel >= maxLevel) maxed++;
        reached.push({
          id: String(c.cardId),
          name: (c.card && c.card.name) || '몬스터',
          from: c.level, to: lastLevel, ops: ops, trimmed: wasTrim
        });
      }
    }
    upgrading = false;
    suppressChange = false;

    if (!totalOps) {
      play('tap');
      uiToast('지금 일괄 합성할 수 있는 중복 카드가 없어요.');
      if (isActiveRoot()) draw();
      return;
    }

    reached.sort(function (a, b) {
      if (b.to !== a.to) return b.to - a.to;
      if (b.ops !== a.ops) return b.ops - a.ops;
      return String(a.name).localeCompare(String(b.name), 'ko');
    });
    var items = [];
    for (var r = 0; r < reached.length; r++) {
      items.push(reached[r].name + ' Lv.' + reached[r].from + '→Lv.' + reached[r].to + (reached[r].ops > 1 ? ' ×' + reached[r].ops : ''));
    }
    bulkSummary = {
      kinds: kinds, ops: totalOps, maxed: maxed, coins: coins, trimmed: trimmed, failed: failed,
      items: items, at: Date.now()
    };

    selectedKey = reached[0].id;
    panelPulse = true;
    pendingFx = { newLevel: reached[0].to };
    play('upgrade');
    if (maxed > 0) later(function () { play('rare'); }, 400);

    var toastMsg = '전체 일괄 합성 완료! ' + kinds + '종 · ' + totalOps + '회 합성';
    if (trimmed > 0) toastMsg += ' · 덱 초과분 ' + trimmed + '장 자동 정리';
    uiToast(toastMsg);
    if (isActiveRoot()) draw();
  }

  function runUpgradeFx(fx) {
    if (!rootEl) return;
    var panel = rootEl.querySelector('.upg-panel');
    if (panel) panel.classList.add('is-upgraded');
    var preview = rootEl.querySelector('.upg-preview');
    if (preview) {
      preview.classList.remove('is-tier-up');
      try { void preview.offsetWidth; } catch (eReflow) {}
      preview.classList.add('is-tier-up');
      setTimeout(function () {
        try { if (preview) preview.classList.remove('is-tier-up'); } catch (eCls) {}
      }, 950);
    }
    var cardEl = rootEl.querySelector('.upg-preview .upg-card') || preview || panel;
    if (cardEl) cardEl.style.animation = 'upg-card-flash .6s ease';
    spawnSparks(rootEl.querySelector('.upg-panel') || rootEl, fx && fx.newLevel);
  }

  function spawnSparks(anchor, newLevel) {
    try {
      var rect = anchor && anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : null;
      if (!rect || !rect.width) return;
      var layer = document.createElement('div');
      layer.className = 'upg-sparks';
      layer.setAttribute('aria-hidden', 'true');
      var cx = rect.left + rect.width / 2;
      var cy = rect.top + Math.min(rect.height * 0.38, 190);
      var lvKey = Math.max(1, Math.min(5, Math.floor(num(newLevel, 1))));
      var colors = TIER_COLORS[lvKey] || TIER_COLORS[1];
      var ringCol = colors[0];
      var html = '';
      var base = Math.min(Math.max(rect.width, 240), 360);
      /* 헤어라인 링 하나 + 위로 흩어지는 티어 컬러 더스트 */
      html += '<b class="upg-spark-ring" style="left:' + cx.toFixed(1) + 'px;top:' + cy.toFixed(1) + 'px;width:' + (base * 0.5).toFixed(0) + 'px;height:' + (base * 0.5).toFixed(0) + 'px;border-color:' + ringCol + '"></b>';
      html += '<b class="upg-spark-ring is-2" style="left:' + cx.toFixed(1) + 'px;top:' + cy.toFixed(1) + 'px;width:' + (base * 0.36).toFixed(0) + 'px;height:' + (base * 0.36).toFixed(0) + 'px;border-color:' + ringCol + '"></b>';
      for (var i = 0; i < 10; i++) {
        var ang = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.5;
        var dist = 54 + Math.random() * 96;
        var dx = Math.cos(ang) * dist;
        var dy = Math.sin(ang) * dist;
        var size = 3 + Math.round(Math.random() * 4);
        var col = colors[i % colors.length];
        html += '<i style="left:' + cx.toFixed(1) + 'px;top:' + cy.toFixed(1) + 'px;width:' + size + 'px;height:' + size + 'px;background:' + col + ';--dx:' + dx.toFixed(1) + 'px;--dy:' + dy.toFixed(1) + 'px;animation-delay:' + (Math.random() * 0.08).toFixed(2) + 's"></i>';
      }
      for (var s = 0; s < 4; s++) {
        var sang = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.4;
        var sdist = 64 + Math.random() * 84;
        var sdx = Math.cos(sang) * sdist;
        var sdy = Math.sin(sang) * sdist;
        var scol = colors[(s + 1) % colors.length];
        var ssize = 8 + Math.round(Math.random() * 4);
        html += '<em class="upg-spark-star" style="left:' + cx.toFixed(1) + 'px;top:' + cy.toFixed(1) + 'px;font-size:' + ssize + 'px;color:' + scol + ';--dx:' + sdx.toFixed(1) + 'px;--dy:' + sdy.toFixed(1) + 'px;--rot:' + Math.round(Math.random() * 160 - 80) + 'deg;animation-delay:' + (0.04 + Math.random() * 0.12).toFixed(2) + 's"></em>';
      }
      if (newLevel != null) {
        html += '<b class="upg-lvup" style="left:' + cx.toFixed(1) + 'px;top:' + (cy - 22).toFixed(1) + 'px">Lv.' + esc(String(newLevel)) + '</b>';
      }
      layer.innerHTML = html;
      document.body.appendChild(layer);
      setTimeout(function () {
        if (layer.parentNode) layer.parentNode.removeChild(layer);
      }, 1400);
    } catch (e) {}
  }

  /* ============================ 선택 / 정렬 ============================ */
  function onSelect(id) {
    if (id == null) return;
    var sid = String(id);
    if (sid === selectedKey) { play('tap'); return; }
    selectedKey = sid;
    panelPulse = true;
    play('tap');
    if (isActiveRoot()) draw();
    // 같은 아이템으로 포커스 유지
    try {
      var items = rootEl ? rootEl.querySelectorAll('.upg-item') : [];
      for (var i = 0; i < items.length; i++) {
        if (String(items[i].getAttribute('data-card-id')) === sid) {
          items[i].focus({ preventScroll: true });
          break;
        }
      }
    } catch (e) {}
  }

  function onSort(mode) {
    if (mode !== 'rarity' && mode !== 'level') return;
    sortMode = mode;
    play('tap');
    if (isActiveRoot()) draw();
    try {
      var btn = rootEl ? rootEl.querySelector('[data-upg-action="sort"][data-sort="' + mode + '"]') : null;
      if (btn) btn.focus({ preventScroll: true });
    } catch (e) {}
  }

  function goTab(name) {
    if (window.GameUI && typeof window.GameUI.switchTab === 'function') {
      try { window.GameUI.switchTab(name); return; } catch (e) {}
    }
    uiToast('탭을 이동할 수 없어요.');
  }

  /* ============================ 이벤트 ============================ */
  function isActiveRoot() {
    if (!rootEl) return false;
    var first = rootEl.firstElementChild;
    return !!(first && first.classList && first.classList.contains('upg-wrap'));
  }

  function onClick(e) {
    if (!isActiveRoot()) return;
    var t = e.target && e.target.closest ? e.target.closest('[data-upg-action]') : null;
    if (!t || !rootEl.contains(t)) return;
    var act = t.getAttribute('data-upg-action');
    if (act === 'select') onSelect(t.getAttribute('data-card-id'));
    else if (act === 'sort') onSort(t.getAttribute('data-sort'));
    else if (act === 'upgrade') doUpgrade();
    else if (act === 'quick-upgrade') doQuickUpgrade(t.getAttribute('data-card-id'));
    else if (act === 'bulk-upgrade') runBulkUpgrade();
    else if (act === 'go-gacha') { play('tap'); goTab('gacha'); }
  }

  function bindRoot() {
    if (!rootEl || rootEl.__epUpgBound) return;
    rootEl.__epUpgBound = true;
    rootEl.addEventListener('click', onClick);
  }

  /* ============================ 공개 API ============================ */
  function render(container) {
    if (!container) return;
    token++;
    clearTimers();
    removeSparkLayers();
    if (typeof unsub === 'function') { try { unsub(); } catch (e) {} }
    unsub = null;
    upgrading = false;
    suppressChange = false;
    pendingFx = null;
    panelPulse = false;
    bulkSummary = null;

    ensureStyles();

    rootEl = container;
    bindRoot();

    draw();

    var st = state();
    if (st && typeof st.onChange === 'function') {
      var myToken = token;
      try {
        var off = st.onChange(function () {
          if (myToken !== token) return;
          if (suppressChange) return;
          if (!isActiveRoot()) return;
          draw();
        });
        if (typeof off === 'function') unsub = off;
      } catch (e) {}
    }
  }

  // 카드 확대 모달의 "강화하러 가기"에서 호출됨 (app.js: goUpgradeFromCard)
  function focusCard(cardId) {
    if (cardId == null) return false;
    var card = findCard(cardId);
    if (!card || !isMonster(card) || getCount(card.id) <= 0) return false;
    selectedKey = String(card.id);
    panelPulse = true;
    if (!isActiveRoot()) return true;
    draw();
    // 가로 스트립에서 선택 카드가 보이도록만 가로 스크롤
    try {
      var strip = rootEl.querySelector('.upg-strip');
      var selEl = rootEl.querySelector('.upg-item.is-selected');
      if (strip && selEl && strip.scrollWidth > strip.clientWidth + 1) {
        var ir = selEl.getBoundingClientRect();
        var sr = strip.getBoundingClientRect();
        var target = strip.scrollLeft + (ir.left - sr.left) - (sr.width - ir.width) / 2;
        if (strip.scrollTo) strip.scrollTo({ left: Math.max(0, target), behavior: 'smooth' });
        else strip.scrollLeft = Math.max(0, target);
      }
      var panel = rootEl.querySelector('.upg-panel');
      if (panel) {
        var rect = panel.getBoundingClientRect();
        var topOff = 88;
        try {
          var tb = document.querySelector('.topbar');
          if (tb) { var h = tb.getBoundingClientRect().height; if (h > 0) topOff = h + 12; }
        } catch (eTb) {}
        if (rect.top < topOff || rect.bottom > window.innerHeight - 70) {
          var y = Math.max(0, (window.scrollY || 0) + rect.top - topOff);
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      }
    } catch (e) {}
    return true;
  }

  window.GameTabs.upgrade = {
    render: render,
    focusCard: focusCard,
    selectCard: focusCard,
    setSelected: focusCard
  };
})();
