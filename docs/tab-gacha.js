/* =====================================================================
 * 엘레멘트 포켓 — tab-gacha.js
 * Part 2 / 가챠(팩 뽑기) 탭 모듈
 *   - 안전한 공개 계약: window.GameTabs.gacha = { render(container) }
 *   - 사용 글로벌: GAME_CONFIG, CARDS, CardArt, GameState, GameAudio, GameUI
 *   - 포함 기능:
 *       · 프리미엄 포일 팩 히어로 + 좌우 스와이프 뜯기(포인터 이벤트) + "팩 뜯기" 버튼
 *       · 티켓 / 코인(100) 결제 선택, 보유량·부족 표시
 *       · 천장(피티) 게이지 ("천장까지 X팩 남음")
 *       · 접이식 확률표 (C/R/SR/UR)
 *       · 5장 카드 뒤집기 연출 (NEW! / +가루 뱃지, "모두 열기")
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
  function play(name) {
    try {
      if (window.GameAudio && typeof window.GameAudio.play === 'function') {
        window.GameAudio.play(name);
      }
    } catch (e) { /* 오디오는 조용히 무시 */ }
  }
  function uiToast(msg) {
    if (window.GameUI && typeof window.GameUI.toast === 'function') {
      try { window.GameUI.toast(msg); return; } catch (e) { /* fallback */ }
    }
    localToast(msg);
  }
  var toastTimer = null;
  function localToast(msg) {
    var el = document.getElementById('gacha-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'gacha-toast';
      el.className = 'gacha-toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = String(msg == null ? '' : msg);
    el.classList.add('is-on');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      var t = document.getElementById('gacha-toast');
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
  function getPity() {
    var st = state();
    var c = cfg();
    var limit = num(c.PITY_LIMIT, 10);
    var p = null;
    try { if (st && typeof st.getPity === 'function') p = st.getPity(); } catch (e) {}
    p = p || {};
    var l = num(p.limit, limit);
    if (l <= 0) l = limit || 10;
    var cnt = Math.max(0, Math.min(l, num(p.count, 0)));
    return { count: cnt, limit: l };
  }
  function getLevel(id) {
    var st = state();
    try {
      if (st && typeof st.getLevel === 'function') return num(st.getLevel(id), 1);
    } catch (e) {}
    return 1;
  }
  function getCount(id) {
    var st = state();
    try {
      if (st && typeof st.getCount === 'function') return num(st.getCount(id), 0);
    } catch (e) {}
    return 0;
  }
  function rarityLabel(r) {
    var map = { C: '일반', R: '레어', SR: '홀로', UR: 'EX' };
    return map[String(r || '').toUpperCase()] || String(r || '');
  }
  function rarityColor(r) {
    var key = String(r || '').toUpperCase();
    var tone = ({ C: '#9aa1ad', R: '#6f9fd0', SR: '#a79bd0', UR: '#d4a84b' })[key];
    if (tone) return tone;
    var rar = cfg().RARITIES || {};
    if (rar[key] && rar[key].color) return rar[key].color;
    return '#9aa1ad';
  }
  function reasonToText(reason, fallback) {
    if (!reason) return fallback || '팩을 열지 못했어요.';
    var r = String(reason);
    if (/[가-힣]/.test(r)) return r;
    var map = {
      no_ticket: '팩 티켓이 부족해요! 코인으로 뽑거나 배틀에서 승리해 보세요.',
      insufficient_ticket: '팩 티켓이 부족해요! 코인으로 뽑거나 배틀에서 승리해 보세요.',
      insufficient_tickets: '팩 티켓이 부족해요! 코인으로 뽑거나 배틀에서 승리해 보세요.',
      no_coin: '코인이 부족해요!',
      no_coins: '코인이 부족해요!',
      insufficient_coin: '코인이 부족해요!',
      insufficient_coins: '코인이 부족해요!',
      not_enough_coin: '코인이 부족해요!',
      not_enough_coins: '코인이 부족해요!',
      error: '알 수 없는 오류가 발생했어요. 잠시 후 다시 시도해 주세요.'
    };
    return map[r.toLowerCase()] || fallback || '팩을 열지 못했어요.';
  }

  /* ----- 인라인 라인 아이콘 (이모지 대신 통일된 모노크롬 글리프) ----- */
  var ICON = {
    ticket: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3.6 8.4A1.4 1.4 0 0 1 5 7h14a1.4 1.4 0 0 1 1.4 1.4v2a1.7 1.7 0 0 0 0 3.2v2A1.4 1.4 0 0 1 19 17H5a1.4 1.4 0 0 1-1.4-1.4v-2a1.7 1.7 0 0 0 0-3.2z"/><path d="M14.6 7.4v9.2" stroke-dasharray="1.6 2.1"/></svg>',
    coin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="3.2" fill="currentColor" stroke="none"/></svg>',
    dust: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.4l2.1 6.5 6.5 2.1-6.5 2.1L12 20.6l-2.1-6.5L3.4 12l6.5-2.1z"/></svg>',
    skip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.6 6.4L10.4 12l-5.8 5.6"/><path d="M12.8 6.4L18.6 12l-5.8 5.6"/></svg>'
  };

  /* ----- 속성 미니팩 정의 (#12) — v1.1 공식 팩 명칭 & 실물 포일 패키지 ----- */
  var PACK_TYPES = [
    {
      id: 'allstar', name: '환상의 조화', eng: 'HARMONY OF FANTASY', elements: [],
      tone: '#d4a84b', tone2: '#94a3b8',
      desc: '모든 속성 카드가 균등하게 등장해요'
    },
    {
      id: 'firewater', name: '물과 불의 만남', eng: 'CLASH OF TIDE & FLAME', elements: ['fire', 'water'],
      tone: '#f97316', tone2: '#38bdf8',
      desc: '불·물 속성 몬스터 + 서포터·아이템만 등장해요'
    },
    {
      id: 'grasslightning', name: '숲과 번개의 공명', eng: 'RESONANCE OF WILD & STORM', elements: ['grass', 'lightning'],
      tone: '#22c55e', tone2: '#facc15',
      desc: '풀·번개 속성 몬스터 + 서포터·아이템만 등장해요'
    },
    {
      id: 'darkpsychic', name: '어둠과 환상의 교차', eng: 'ECLIPSE & ILLUSION', elements: ['dark', 'psychic'],
      tone: '#a855f7', tone2: '#e879f9',
      desc: '어둠·초능력 속성 몬스터 + 서포터·아이템만 등장해요'
    },
    {
      id: 'fightmetal', name: '강철과 투지의 격돌', eng: 'IRON & SPIRIT CLASH', elements: ['fighting', 'metal'],
      tone: '#ea580c', tone2: '#94a3b8',
      desc: '격투·강철 속성 몬스터 + 서포터·아이템만 등장해요'
    },
    {
      id: 'dragonfairy', name: '용과 요정의 서약', eng: 'DRAGON & FAE OATH', elements: ['dragon', 'fairy', 'colorless'],
      tone: '#8b5cf6', tone2: '#f472b6',
      desc: '드래곤·페어리·무색 몬스터 + 서포터·아이템만 등장해요'
    }
  ];
  var PACK_BIAS_CHANCE = 1.0; // 속성 팩은 100% 해당 속성 몬스터 + 트레이너(서포터/아이템)만 등장

  function packDef(id) {
    var key = String(id || 'allstar');
    for (var i = 0; i < PACK_TYPES.length; i++) {
      if (PACK_TYPES[i].id === key) return PACK_TYPES[i];
    }
    return PACK_TYPES[0];
  }

  /* ----- 등급 확률/카드 픽 거울 (state.js openPack 내부 Math.random 호출 순서와 동일) ----- */
  function rarityOrderList(rar) {
    var order = ['C', 'R', 'SR', 'UR'];
    Object.keys(rar || {}).forEach(function (k) {
      if (order.indexOf(k) === -1) order.push(k);
    });
    return order.filter(function (k) { return rar && rar[k]; });
  }
  function rollRarityMirror(rand, rar) {
    var order = rarityOrderList(rar);
    var total = 0, i;
    for (i = 0; i < order.length; i++) total += num(rar[order[i]].packWeight, 0);
    if (total <= 0) return 'C';
    var r = rand * total;
    var acc = 0;
    for (i = 0; i < order.length; i++) {
      acc += num(rar[order[i]].packWeight, 0);
      if (r < acc) return order[i];
    }
    return 'C';
  }
  function rollGuaranteedMirror(rand, rar) {
    var wSR = num(rar && rar.SR && rar.SR.packWeight, 10) || 10;
    var wUR = num(rar && rar.UR && rar.UR.packWeight, 4) || 4;
    return (rand * (wSR + wUR) < wUR) ? 'UR' : 'SR';
  }
  function pickPoolFor(rarity) {
    var list = cardsList();
    var pool = [];
    var i;
    for (i = 0; i < list.length; i++) {
      if (list[i] && list[i].rarity === rarity) pool.push(list[i]);
    }
    if (!pool.length) {
      var fallbackOrder = rarity === 'UR' ? ['SR', 'R', 'C'] : (rarity === 'SR' ? ['UR', 'R', 'C'] : ['C', 'R', 'SR', 'UR']);
      for (var f = 0; f < fallbackOrder.length && !pool.length; f++) {
        for (i = 0; i < list.length; i++) {
          if (list[i] && list[i].rarity === fallbackOrder[f]) pool.push(list[i]);
        }
      }
    }
    return pool;
  }

  /* state.js 를 건드리지 않고, openPack 이 카드를 고를 때 같은 등급의 속성 일치 카드로
     자연스럽게 편향시킨다. 소유권/가루 처리는 전부 GameState.openPack 이 원래대로 수행. */
  function openPackBiased(st, useTicket) {
    var pd = packDef(packType);
    var els = pd && pd.elements ? pd.elements : [];
    if (!els.length || !st || typeof st.openPack !== 'function') {
      return st && typeof st.openPack === 'function' ? st.openPack(useTicket) : null;
    }
    var c = cfg();
    var rar = c.RARITIES || {};
    var packSize = Math.max(1, Math.floor(num(c.PACK_SIZE, 5)));
    var pityLimit = Math.max(1, Math.floor(num(c.PITY_LIMIT, 10)));
    var pity = null;
    try { if (typeof st.getPity === 'function') pity = st.getPity(); } catch (e) { pity = null; }
    var curCount = num(pity && pity.count, 0);
    var willGuarantee = (curCount + 1) >= pityLimit;

    var origRandom = Math.random;
    var callIdx = 0;
    var pickIdx = 0;
    var rolled = [];
    var hasHigh = false;

    function matchesPack(card) {
      if (!card) return false;
      var kind = String(card.kind || 'monster');
      if (kind === 'item' || kind === 'supporter') return true;
      return els.indexOf(String(card.element || '')) !== -1;
    }

    Math.random = function () {
      var r = origRandom();
      var i = callIdx++;
      if (i < packSize) {
        var rr = rollRarityMirror(r, rar);
        if (rr === 'SR' || rr === 'UR') hasHigh = true;
        rolled.push(rr);
        return r;
      }
      if (i === packSize && willGuarantee && !hasHigh) {
        rolled[packSize - 1] = rollGuaranteedMirror(r, rar);
        hasHigh = true;
        return r;
      }
      if (pickIdx < packSize) {
        var target = rolled[pickIdx++];
        var pool = pickPoolFor(target);
        if (pool.length) {
          var matchList = [];
          for (var k = 0; k < pool.length; k++) {
            if (matchesPack(pool[k])) matchList.push(k);
          }
          if (matchList.length) {
            var chosenIdx = matchList[Math.floor(origRandom() * matchList.length)];
            return (chosenIdx + 0.5) / pool.length;
          }
        }
      }
      return r;
    };

    try {
      return st.openPack(useTicket);
    } finally {
      Math.random = origRandom;
    }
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
    return '<div class="gacha-fb-art" aria-hidden="true">' + esc(el.emoji || '') + '</div>';
  }
  function fallbackCardHTML(card, opts) {
    opts = opts || {};
    var rar = String(card && card.rarity || 'C').toUpperCase();
    var el = String(card && card.element || 'colorless');
    var col = rarityColor(rar);
    return (
      '<div class="tcg-card rarity-' + esc(rar) + ' el-' + esc(el) +
      (rar === 'UR' || card && card.isEx ? ' is-ex' : '') + '" style="--rar:' + esc(col) + '">' +
        '<div class="gacha-fb-artwrap">' + artworkHTML(card) + '</div>' +
        '<div class="gacha-fb-meta">' +
          '<span class="gacha-fb-rar" style="color:' + esc(col) + '">' + esc(rar) + '</span>' +
          '<span class="gacha-fb-name">' + esc((card && card.name) || '???') + '</span>' +
        '</div>' +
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
    } catch (e) { /* fallback */ }
    return fallbackCardHTML(card, opts);
  }

  /* ============================ 스타일 ============================ */
  var CSS = `
.gacha-wrap, .gacha-wrap *, .gacha-wrap *::before, .gacha-wrap *::after { box-sizing: border-box; }
.gacha-wrap {
  --g-bg: var(--bg, #101216);
  --g-surface: var(--surface, #181b21);
  --g-surface2: var(--surface-2, #20242c);
  --g-border: var(--border, rgba(255,255,255,.09));
  --g-border-strong: var(--border-strong, rgba(255,255,255,.16));
  --g-text: var(--text, #f3f4f6);
  --g-muted: var(--muted, #8b92a0);
  --g-gold: var(--gold, #d4a84b);
  --g-gold-bright: var(--gold-bright, #e2bd6a);
  --g-gold-ink: var(--gold-ink, #1c1507);
  --g-accent: var(--accent, #6aa7e8);
  --g-danger: var(--danger, #e0716d);
  --g-success: var(--success, #74b98b);
  --g-display: 'Pretendard', -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif;
  --g-serif: 'Noto Serif KR', 'Nanum Myeongjo', Georgia, 'Times New Roman', serif;
  width: 100%;
  max-width: 720px;
  min-width: 0;
  margin: 0 auto;
  padding: 12px 14px 28px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: var(--g-text);
  font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif;
  -webkit-tap-highlight-color: transparent;
}
.gacha-wrap [hidden] { display: none !important; }
.gacha-wrap button { font-family: inherit; color: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.gacha-wrap button:focus-visible, .gacha-wrap [role="button"]:focus-visible {
  outline: 2px solid var(--g-accent);
  outline-offset: 3px;
}

/* ---------- 천장(피티) 패널 ---------- */
.gacha-pity {
  position: relative;
  background: var(--g-surface);
  border: 1px solid var(--g-border);
  border-radius: 14px;
  padding: 13px 14px 12px;
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.gacha-pity-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.gacha-pity-title {
  font-family: var(--g-display);
  font-size: .82rem;
  font-weight: 700;
  letter-spacing: .02em;
  color: var(--g-text);
  display: flex;
  align-items: center;
  gap: 6px;
}
.gacha-pity-rem { font-size: .8rem; font-weight: 700; color: var(--g-gold); white-space: nowrap; font-variant-numeric: tabular-nums; }
.gacha-pity-rem.is-near { color: var(--g-gold-bright); }
.gacha-pity-track {
  position: relative;
  height: 8px;
  border-radius: 999px;
  background: rgba(255,255,255,.07);
  box-shadow: inset 0 1px 2px rgba(0,0,0,.45);
  overflow: hidden;
}
.gacha-pity-fill {
  position: relative;
  height: 100%;
  min-width: 0;
  border-radius: 999px;
  background: linear-gradient(90deg, #8a7442 0%, #c69a45 60%, #d4a84b 100%);
  transition: width .55s var(--ease-out, cubic-bezier(.22,.8,.24,1));
  overflow: hidden;
}
.gacha-pity-ticks { position: absolute; inset: 0; pointer-events: none; }
.gacha-pity-ticks i { position: absolute; top: 0; bottom: 0; width: 1px; background: rgba(16,18,22,.85); }
.gacha-pity-foot { display: flex; justify-content: space-between; gap: 8px; font-size: .74rem; color: var(--g-muted); line-height: 1.4; font-variant-numeric: tabular-nums; }
.gacha-pity-foot b { color: var(--g-text); font-weight: 700; }
.gacha-pity-foot span:last-child b { color: var(--g-gold); }

/* ---------- 팩 히어로 스테이지 ---------- */
.gacha-stage {
  --p: 0;
  --dxn: 1;
  position: relative;
  border-radius: 18px;
  min-height: 336px;
  padding: 22px 12px 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  overflow: hidden;
  background:
    radial-gradient(120% 90% at 50% 0%, rgba(255,255,255,.05), transparent 55%),
    linear-gradient(180deg, #1b1e25 0%, #131519 100%);
  border: 1px solid var(--g-border);
  touch-action: pan-y;
  user-select: none;
  -webkit-user-select: none;
  cursor: grab;
}
.gacha-stage::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255,255,255,.022) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,.022) 1px, transparent 1px);
  background-size: 28px 28px;
  -webkit-mask-image: radial-gradient(82% 72% at 50% 46%, #000 0%, transparent 80%);
  mask-image: radial-gradient(82% 72% at 50% 46%, #000 0%, transparent 80%);
  pointer-events: none;
}
.gacha-stage-glow {
  position: absolute;
  width: 280px;
  height: 280px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(212,168,75,.14) 0%, rgba(212,168,75,0) 68%);
  opacity: calc(.35 + var(--p) * .65);
  transform: scale(calc(1 + var(--p) * .14));
  pointer-events: none;
  transition: opacity .2s ease;
}
.gacha-pack {
  position: relative;
  z-index: 1;
  width: min(56vw, 196px);
  aspect-ratio: 0.715;
  filter: drop-shadow(0 14px 22px rgba(0,0,0,.5));
  will-change: transform;
}
.gacha-pack.is-dragging { cursor: grabbing; }
.gacha-pack-body {
  position: absolute;
  inset: 0;
  z-index: 1;
  border-radius: 14px;
  overflow: hidden;
  background: linear-gradient(150deg, #3a3e48 0%, #262a33 32%, #7d6738 62%, #c69a45 82%, #5e4e2c 100%);
  background-size: 200% 200%;
  animation: gacha-foil 16s ease-in-out infinite alternate;
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.16), inset 0 0 24px rgba(0,0,0,.28);
  transform: translateX(calc(var(--p) * var(--dxn) * 6px)) rotate(calc(var(--p) * var(--dxn) * -1.2deg));
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  padding: 0 12px 16px;
  gap: 7px;
}
.gacha-pack.is-dragging .gacha-pack-body { transition: none; }
.gacha-pack:not(.is-dragging) .gacha-pack-body { transition: transform .3s cubic-bezier(.2,.9,.3,1); }
.gacha-pack-body::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(115deg, transparent 36%, rgba(255,255,255,.16) 50%, transparent 64%);
  background-size: 220% 100%;
  animation: gacha-sheen 8s ease-in-out infinite;
  mix-blend-mode: screen;
  pointer-events: none;
}
.gacha-pack-body::after {
  content: '';
  position: absolute;
  inset: 6px;
  border-radius: 10px;
  border: 1px solid rgba(255,246,228,.24);
  pointer-events: none;
}
.gacha-pack-emblem {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  margin-top: 6px;
}
.gacha-pack-emblem span {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.15rem;
  background: radial-gradient(circle at 35% 30%, rgba(255,255,255,.4), rgba(255,255,255,.08) 60%, rgba(0,0,0,.2));
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.4);
}
.gacha-pack-ribbon {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 4px;
  background: rgba(10,11,14,.62);
  border: 1px solid rgba(255,246,228,.22);
}
.gacha-pack-ribbon b {
  font-family: var(--g-serif);
  font-weight: 600;
  font-size: .76rem;
  letter-spacing: .2em;
  line-height: 1.1;
  color: #f2ebd9;
}
.gacha-pack-ribbon b + b { color: #d9ba74; }
.gacha-pack-sub {
  font-size: .56rem;
  font-weight: 700;
  letter-spacing: .22em;
  color: rgba(243,236,220,.72);
}
.gacha-pack-sparkles { display: none; }

/* ---------- 팩 커버 아트(assets/pack-cover.jpg) — 클린 다크 스크림 ---------- */
.gacha-pack-cover {
  position: absolute;
  inset: 0;
  z-index: 0;
  display: block;
  width: 100%;
  height: 100%;
  max-width: none;
  object-fit: cover;
  object-position: center;
  pointer-events: none;
  user-select: none;
  -webkit-user-select: none;
}
.gacha-pack-body > .gacha-pack-emblem,
.gacha-pack-body > .gacha-pack-ribbon,
.gacha-pack-body > .gacha-pack-sub,
.gacha-pack-flap-inner > .gacha-pack-brand,
.gacha-pack-flap-inner > .gacha-pack-flap-line { position: relative; z-index: 3; }
.gacha-pack-body > .gacha-pack-cover { z-index: 0; }
.gacha-pack-body::before { z-index: 2; }
.gacha-pack-scrim {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 52%;
  z-index: 1;
  pointer-events: none;
  opacity: 0;
  background: linear-gradient(180deg, rgba(8,9,12,0) 0%, rgba(8,9,12,.46) 48%, rgba(8,9,12,.9) 100%);
  transition: opacity .3s ease;
}
.gacha-pack-flap-inner > .gacha-pack-cover {
  z-index: 0;
  height: calc(100% / 0.27);
  object-position: center top;
  border-radius: 14px 14px 4px 4px;
}
.gacha-pack.has-cover .gacha-pack-scrim { opacity: 1; }
.gacha-pack.has-cover .gacha-pack-emblem,
.gacha-pack.has-cover .gacha-pack-brand { display: none; }
.gacha-pack.has-cover .gacha-pack-body {
  box-shadow:
    inset 0 0 0 1.5px rgba(212, 168, 75, 0.36),
    inset 0 0 26px rgba(0, 0, 0, 0.25),
    0 14px 22px rgba(0, 0, 0, 0.5);
}
.gacha-pack.has-cover .gacha-pack-flap-inner {
  box-shadow: inset 0 0 0 1.5px rgba(212, 168, 75, 0.36), inset 0 6px 14px rgba(0, 0, 0, 0.22);
}

.gacha-pack-gap {
  position: absolute;
  left: 4%;
  right: 4%;
  top: 24.5%;
  height: 6%;
  z-index: 2;
  border-radius: 999px;
  background: radial-gradient(ellipse at center, rgba(255,246,226,.95) 0%, rgba(212,168,75,.65) 42%, rgba(212,168,75,0) 78%);
  filter: blur(2px);
  opacity: calc(var(--p) * 1.1);
  pointer-events: none;
}

.gacha-pack-flap {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 27%;
  z-index: 3;
  transform-origin: 0% 0%;
  transform: translate(calc(var(--p) * var(--dxn) * 30px), calc(var(--p) * -14px)) rotate(calc(var(--p) * var(--dxn) * 9deg));
  filter: drop-shadow(0 4px 6px rgba(0,0,0,.35));
  pointer-events: none;
}
.gacha-pack.is-dragging .gacha-pack-flap { transition: none; }
.gacha-pack:not(.is-dragging) .gacha-pack-flap { transition: transform .32s cubic-bezier(.2,.9,.3,1); }
.gacha-pack-flap-inner {
  position: absolute;
  inset: 0;
  border-radius: 14px 14px 4px 4px;
  background: linear-gradient(150deg, #3a3e48 0%, #262a33 32%, #7d6738 62%, #c69a45 82%, #5e4e2c 100%);
  background-size: 200% 200%;
  animation: gacha-foil 16s ease-in-out infinite alternate;
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.16), inset 0 6px 14px rgba(0,0,0,.2);
  clip-path: polygon(0 0, 100% 0, 100% 86%, 93% 100%, 86% 86%, 79% 100%, 72% 86%, 65% 100%, 58% 86%, 51% 100%, 44% 86%, 37% 100%, 30% 86%, 23% 100%, 16% 86%, 9% 100%, 0 86%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding-bottom: 10px;
}
.gacha-pack-flap-inner::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(115deg, transparent 36%, rgba(255,255,255,.18) 50%, transparent 64%);
  background-size: 220% 100%;
  animation: gacha-sheen 8s ease-in-out infinite;
  mix-blend-mode: screen;
}
.gacha-pack-brand {
  position: relative;
  z-index: 1;
  font-family: var(--g-serif);
  font-weight: 600;
  font-size: .72rem;
  letter-spacing: .2em;
  color: #f2ebd9;
  white-space: nowrap;
}
.gacha-pack-flap-line {
  position: relative;
  z-index: 1;
  width: 58%;
  height: 0;
  border-top: 1px dashed rgba(255,246,228,.6);
  opacity: calc(.35 + var(--p) * .65);
}

.gacha-pack.is-ripping .gacha-pack-flap { animation: gacha-flap-fly .5s cubic-bezier(.25,.12,.5,1) forwards; }
.gacha-pack.is-ripping .gacha-pack-body { animation: gacha-body-tremble .46s ease; }
.gacha-pack.is-ripping .gacha-pack-gap { opacity: 1; animation: gacha-gap-burst .5s ease forwards; }
.gacha-pack.is-ready { filter: drop-shadow(0 0 12px rgba(212,168,75,.32)) drop-shadow(0 14px 22px rgba(0,0,0,.5)); }

.gacha-swipe-hint {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: .78rem;
  font-weight: 600;
  color: var(--g-muted);
  pointer-events: none;
}
.gacha-swipe-hint i {
  font-style: normal;
  display: inline-block;
  animation: gacha-nudge-l 1.8s ease-in-out infinite;
}
.gacha-swipe-hint i:last-child { animation-name: gacha-nudge-r; }

/* ---------- 결제 선택 & 뜯기 버튼 ---------- */
.gacha-pay { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.gacha-pay-opt {
  position: relative;
  display: flex;
  align-items: center;
  gap: 9px;
  min-height: 56px;
  padding: 8px 11px;
  border-radius: 12px;
  border: 1px solid var(--g-border);
  background: var(--g-surface);
  color: var(--g-text);
  text-align: left;
  transition: border-color .15s ease, background .15s ease, transform .1s ease;
}
.gacha-pay-opt:active { transform: scale(.98); }
.gacha-pay-opt.is-active {
  border-color: rgba(212,168,75,.72);
  background: linear-gradient(180deg, rgba(212,168,75,.13), rgba(212,168,75,.03) 70%), var(--g-surface);
  box-shadow: inset 0 0 0 1px rgba(212,168,75,.22);
}
.gacha-pay-ico {
  font-size: 1.4rem;
  line-height: 1;
  flex: 0 0 auto;
  display: inline-flex;
  width: 22px;
  height: 22px;
  align-items: center;
  justify-content: center;
  color: var(--g-muted);
}
.gacha-pay-ico svg { width: 22px; height: 22px; display: block; }
.gacha-pay-opt[data-pay="ticket"] .gacha-pay-ico { color: var(--g-accent); }
.gacha-pay-opt[data-pay="coin"] .gacha-pay-ico { color: var(--g-gold); }
.gacha-pay-txt { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
.gacha-pay-txt b { font-family: var(--g-display); font-size: .92rem; font-weight: 800; letter-spacing: -.01em; }
.gacha-pay-txt small { font-size: .74rem; color: var(--g-muted); font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-variant-numeric: tabular-nums; }
.gacha-pay-opt.is-poor .gacha-pay-txt small { color: var(--g-danger); }
.gacha-pay-check {
  position: absolute;
  top: 7px;
  right: 8px;
  width: 17px;
  height: 17px;
  border-radius: 50%;
  background: var(--g-gold);
  color: var(--g-gold-ink);
  font-size: .66rem;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transform: scale(.5);
  transition: opacity .15s ease, transform .18s cubic-bezier(.2,1.3,.4,1);
}
.gacha-pay-opt.is-active .gacha-pay-check { opacity: 1; transform: scale(1); }

.gacha-rip-btn {
  position: relative;
  width: 100%;
  min-height: 58px;
  border: 0;
  border-radius: 14px;
  padding: 8px 16px;
  background: linear-gradient(180deg, #ddb55f 0%, #c8973d 100%);
  color: var(--g-gold-ink);
  font-family: var(--g-display);
  font-weight: 800;
  font-size: 1.16rem;
  letter-spacing: .01em;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.34), 0 2px 0 rgba(0,0,0,.42), 0 6px 14px rgba(0,0,0,.32);
  overflow: hidden;
  transition: transform .1s ease, filter .15s ease;
}
.gacha-rip-btn:active { transform: translateY(1px) scale(.99); }
.gacha-rip-btn small { font-family: 'Pretendard', sans-serif; font-size: .72rem; font-weight: 700; opacity: .82; letter-spacing: 0; font-variant-numeric: tabular-nums; }
.gacha-rip-btn.is-poor { filter: grayscale(.35) brightness(.82); }
.gacha-rip-btn.is-ripping { pointer-events: none; filter: brightness(1.05); }

/* ---------- 확률표 ---------- */
.gacha-rates {
  border: 1px solid var(--g-border);
  border-radius: 14px;
  background: var(--g-surface);
  overflow: hidden;
}
.gacha-rates-toggle {
  width: 100%;
  min-height: 50px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 0 14px;
  background: transparent;
  border: 0;
  color: var(--g-text);
  font-size: .88rem;
  font-weight: 700;
}
.gacha-rates-toggle .gacha-chev {
  display: inline-block;
  margin-left: 6px;
  color: var(--g-muted);
  transition: transform .2s ease;
}
.gacha-rates.is-open .gacha-chev { transform: rotate(180deg); }
.gacha-rates-body { display: none; padding: 2px 14px 14px; }
.gacha-rates.is-open .gacha-rates-body { display: block; animation: gacha-fade .2s ease; }
.gacha-rate-row {
  display: grid;
  grid-template-columns: 46px 1fr 48px;
  align-items: center;
  gap: 9px;
  padding: 5px 0;
  font-size: .8rem;
}
.gacha-rate-tag {
  font-family: var(--g-display);
  font-weight: 700;
  font-size: .76rem;
  text-align: center;
  border-radius: 4px;
  padding: 3px 0;
  border: 1px solid currentColor;
}
.gacha-rate-bar { height: 5px; border-radius: 999px; background: rgba(255,255,255,.06); overflow: hidden; }
.gacha-rate-bar i { display: block; height: 100%; border-radius: 999px; }
.gacha-rate-pct { text-align: right; font-weight: 700; font-variant-numeric: tabular-nums; }
.gacha-rates-note { margin: 10px 0 0; font-size: .72rem; color: var(--g-muted); line-height: 1.6; }
.gacha-rates-note b { color: var(--g-gold); }

/* ---------- 개봉(리빌) 화면 ---------- */
.gacha-reveal { display: flex; flex-direction: column; gap: 14px; }
.gacha-reveal-head { display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; padding-top: 4px; }
.gacha-reveal-title {
  font-family: var(--g-display);
  font-size: 1.38rem;
  font-weight: 800;
  letter-spacing: -.02em;
  color: var(--g-text);
}
.gacha-guarantee {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 6px;
  font-size: .76rem;
  font-weight: 700;
  color: var(--g-gold-bright);
  background: rgba(212,168,75,.1);
  border: 1px solid rgba(212,168,75,.36);
  font-variant-numeric: tabular-nums;
}
.gacha-progress-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 28px;
  padding: 3px 11px;
  border-radius: 8px;
  background: var(--g-surface);
  border: 1px solid var(--g-border);
  font-size: .76rem;
  font-weight: 700;
  color: var(--g-muted);
  font-variant-numeric: tabular-nums;
}
.gacha-reveal-sub { font-size: .78rem; color: var(--g-muted); line-height: 1.45; }

.gacha-reveal-cards { display: flex; flex-wrap: wrap; justify-content: center; gap: 9px; padding: 6px 0 2px; }
.gacha-reveal-card {
  position: relative;
  flex: 0 0 auto;
  width: calc((100% - 18px) / 3);
  max-width: 122px;
  aspect-ratio: 5 / 7;
  perspective: 1000px;
  cursor: pointer;
  outline: none;
  -webkit-tap-highlight-color: transparent;
}
@media (min-width: 560px) {
  .gacha-reveal-card { width: calc((100% - 36px) / 5); max-width: 134px; }
}
.gacha-rarity-halo {
  position: absolute;
  inset: -6px;
  border-radius: 16px;
  background: radial-gradient(circle, var(--halo, transparent) 0%, transparent 68%);
  opacity: 0;
  transition: opacity .45s ease;
  pointer-events: none;
}
.gacha-reveal-card.is-flipped .gacha-rarity-halo { opacity: .7; }
.gacha-reveal-card.r-C { --halo: rgba(142,149,161,.12); }
.gacha-reveal-card.r-R { --halo: rgba(111,159,208,.3); }
.gacha-reveal-card.r-SR { --halo: rgba(167,155,208,.42); }
.gacha-reveal-card.r-UR { --halo: rgba(212,168,75,.52); }
.gacha-reveal-card.is-rare-pop { animation: gacha-rare-pop .42s ease; }

/* SR / UR 리빌: 은은한 메탈 글로우만 (회전 프리즘·별 반짝이 제거) */
.gacha-prism-aura {
  position: absolute;
  inset: -8px;
  z-index: 0;
  border-radius: 16px;
  pointer-events: none;
  opacity: 0;
  background: linear-gradient(180deg, rgba(212,168,75,.28), rgba(167,155,208,.18));
  filter: blur(11px);
  transform: scale(.94);
  transition: opacity .5s ease, transform .5s cubic-bezier(.2,.9,.3,1);
}
.gacha-reveal-card.r-SR.is-flipped .gacha-prism-aura { opacity: .42; transform: scale(1); }
.gacha-reveal-card.r-UR.is-flipped .gacha-prism-aura { opacity: .7; transform: scale(1); }

.gacha-flip {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  -webkit-transform-style: preserve-3d;
  transition: transform .66s cubic-bezier(.22,.75,.24,1);
}
.gacha-reveal-card.is-flipped .gacha-flip { transform: rotateY(180deg); -webkit-transform: rotateY(180deg); }
.gacha-face {
  position: absolute;
  inset: 0;
  border-radius: 10px;
  overflow: hidden;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}
.gacha-face-back {
  flex-direction: column;
  gap: 7px;
  background: linear-gradient(170deg, #232730 0%, #171a20 62%, #121419 100%);
  border: 1.5px solid #333947;
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.04), 0 6px 14px rgba(0,0,0,.4);
}
.gacha-face-back::before {
  content: '';
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(45deg, rgba(255,255,255,.028) 0 5px, transparent 5px 10px);
}
.gacha-back-logo {
  position: relative;
  font-size: 1.4rem;
  line-height: 1;
  color: var(--g-gold);
  opacity: .85;
}
.gacha-back-text {
  position: relative;
  font-family: var(--g-serif);
  font-size: .54rem;
  font-weight: 600;
  letter-spacing: .22em;
  line-height: 1.5;
  text-align: center;
  color: #7f8696;
}
.gacha-face-front {
  transform: rotateY(180deg);
  -webkit-transform: rotateY(180deg);
  background: #101216;
  box-shadow: 0 6px 14px rgba(0,0,0,.42);
}
.gacha-face-card { display: block; width: 100%; height: 100%; }
.gacha-face-card > * { width: 100%; height: 100%; box-sizing: border-box; }

.gacha-new-badge {
  position: absolute;
  top: 4px;
  right: 4px;
  z-index: 5;
  padding: 2px 6px;
  border-radius: 4px;
  background: linear-gradient(180deg, #ddb55f, #c8973d);
  color: var(--g-gold-ink);
  font-family: var(--g-display);
  font-weight: 800;
  font-size: .6rem;
  letter-spacing: .05em;
  box-shadow: 0 1px 2px rgba(0,0,0,.4);
  transform: scale(0);
  transform-origin: top right;
  pointer-events: none;
}
.gacha-reveal-card.is-flipped .gacha-new-badge { animation: gacha-badge-pop .36s cubic-bezier(.2,1.25,.4,1) .36s both; }
.gacha-dust-badge {
  position: absolute;
  left: 4px;
  right: 4px;
  bottom: 4px;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 3px 6px;
  border-radius: 6px;
  background: rgba(14,16,20,.88);
  border: 1px solid rgba(255,255,255,.14);
  color: #d9c9a0;
  font-size: .64rem;
  font-weight: 700;
  white-space: nowrap;
  opacity: 0;
  transform: translateY(6px);
  pointer-events: none;
  font-variant-numeric: tabular-nums;
}
.gacha-reveal-card.is-flipped .gacha-dust-badge { animation: gacha-badge-in .3s ease .4s both; }
.gacha-dust-badge.is-dup { border-color: rgba(255,255,255,.1); color: #9aa1ad; }
.gacha-dust-badge.is-new { display: none; }

.gacha-reveal-summary {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  opacity: 0;
  transform: translateY(5px);
  transition: opacity .3s ease, transform .3s ease;
  pointer-events: none;
}
.gacha-reveal-summary.is-on { opacity: 1; transform: none; }
.gacha-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 32px;
  padding: 4px 12px;
  border-radius: 8px;
  background: var(--g-surface);
  border: 1px solid var(--g-border);
  font-size: .78rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.gacha-pill b { font-family: var(--g-display); font-weight: 800; font-size: .86rem; }
.gacha-pill.is-new { color: var(--g-gold-bright); border-color: rgba(212,168,75,.36); background: rgba(212,168,75,.07); }
.gacha-pill.is-dust { color: #c3b4e6; border-color: rgba(157,142,199,.36); background: rgba(157,142,199,.07); }
.gacha-pill.is-empty { color: var(--g-muted); }

.gacha-all-done {
  text-align: center;
  font-size: .8rem;
  font-weight: 700;
  color: var(--g-success);
}

.gacha-reveal-actions { display: flex; flex-direction: column; gap: 8px; margin-top: 2px; }
.gacha-btn {
  min-height: 50px;
  border-radius: 12px;
  border: 1px solid var(--g-border);
  background: var(--g-surface2);
  color: var(--g-text);
  font-family: var(--g-display);
  font-size: .92rem;
  font-weight: 700;
  letter-spacing: -.005em;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 8px 14px;
  transition: transform .1s ease, filter .15s ease, background .15s ease;
}
.gacha-btn:active { transform: scale(.985); }
.gacha-btn.is-primary {
  background: linear-gradient(180deg, #79b0e6 0%, #5a93d2 100%);
  color: #08131f;
  border-color: rgba(255,255,255,.14);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.3), 0 1px 0 rgba(0,0,0,.4);
}
.gacha-btn.is-gold {
  background: linear-gradient(180deg, #ddb55f 0%, #c8973d 100%);
  color: var(--g-gold-ink);
  border-color: rgba(255,255,255,.14);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.32), 0 1px 0 rgba(0,0,0,.4);
}
.gacha-btn.is-ghost { background: transparent; }
.gacha-btn:disabled { opacity: .5; }

.gacha-empty {
  padding: 26px 16px;
  text-align: center;
  color: var(--g-muted);
  font-size: .86rem;
  line-height: 1.6;
  border: 1px dashed var(--g-border);
  border-radius: 14px;
}

/* ---------- 공용 토스트(폴백) ---------- */
.gacha-toast {
  position: fixed;
  left: 50%;
  bottom: calc(84px + env(safe-area-inset-bottom, 0px));
  transform: translate(-50%, 12px);
  z-index: 9999;
  max-width: min(86vw, 420px);
  padding: 11px 16px;
  border-radius: 12px;
  background: rgba(27,30,36,.96);
  border: 1px solid var(--g-border-strong, rgba(255,255,255,.16));
  color: #f3f4f6;
  font-family: 'Pretendard', -apple-system, 'Apple SD Gothic Neo', sans-serif;
  font-size: .84rem;
  font-weight: 600;
  text-align: center;
  box-shadow: 0 10px 26px rgba(0,0,0,.45);
  opacity: 0;
  pointer-events: none;
  transition: opacity .2s ease, transform .2s ease;
}
.gacha-toast.is-on { opacity: 1; transform: translate(-50%, 0); }

/* ---------- 폴백 카드(아트 로더 문제 시) ---------- */
.gacha-fb-art { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-size: 2rem; background: linear-gradient(160deg, #232730, #14161b); }
.gacha-fb-artwrap { flex: 1; min-height: 0; overflow: hidden; }
.gacha-fb-meta { padding: 4px 6px; display: flex; flex-direction: column; gap: 1px; background: rgba(0,0,0,.4); }
.gacha-fb-rar { font-size: .58rem; font-weight: 800; letter-spacing: .08em; }
.gacha-fb-name { font-family: var(--g-display); font-weight: 700; font-size: clamp(.5rem, 2.6vw, .8rem); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.gacha-wrap .tcg-card.gacha-fb { position: relative; display: flex; flex-direction: column; border-radius: 10px; border: 2px solid var(--rar, #8e95a1); background: #14161b; overflow: hidden; }

/* ---------- 팩 뜯기 FX — 크리스프한 종이/포일 찢김 + 은은한 골드 더스트 ---------- */
.gacha-rip-fx { position: fixed; inset: 0; z-index: 2600; pointer-events: none; overflow: hidden; }
.gacha-rip-flash {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at var(--fx, 50%) var(--fy, 45%),
    rgba(255, 250, 238, 0.62) 0%, rgba(226, 189, 106, 0.26) 24%, rgba(212, 168, 75, 0) 62%);
  opacity: 0;
  animation: gacha-rip-flash 0.36s ease-out forwards;
}
.gacha-rip-core {
  position: absolute;
  left: var(--fx, 50%);
  top: var(--fy, 45%);
  width: var(--core, 150px);
  height: var(--core, 150px);
  margin-left: calc(var(--core, 150px) / -2);
  margin-top: calc(var(--core, 150px) / -2);
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255,248,232,.9) 0%, rgba(226,189,106,.42) 30%, rgba(212,168,75,0) 70%);
  filter: blur(2px);
  opacity: 0;
  animation: gacha-rip-core 0.5s ease-out forwards;
}
.gacha-rip-core.is-mini { filter: blur(1px); }
.gacha-rip-ring {
  position: absolute;
  left: var(--fx, 50%);
  top: var(--fy, 45%);
  width: 96px;
  height: 96px;
  margin-left: -48px;
  margin-top: -48px;
  border-radius: 50%;
  border: 1.5px solid rgba(226, 189, 106, 0.85);
  opacity: 0;
  animation: gacha-rip-ring 0.62s cubic-bezier(0.1, 0.75, 0.25, 1) forwards;
}
.gacha-rip-ring.is-2 { border-color: rgba(255, 255, 255, 0.45); animation-delay: 0.06s; }
.gacha-rip-bit {
  position: absolute;
  left: var(--fx, 50%);
  top: var(--fy, 45%);
  width: var(--sz, 6px);
  height: var(--sz, 6px);
  border-radius: var(--br, 50%);
  background: var(--c, #d4a84b);
  opacity: 0;
  animation: gacha-rip-bit var(--dur, 0.85s) cubic-bezier(0.12, 0.7, 0.3, 1) var(--dl, 0s) forwards;
}
.gacha-rip-bit.is-star {
  width: auto;
  height: auto;
  border-radius: 0;
  background: transparent;
  color: var(--c, #e2bd6a);
  font-style: normal;
  font-size: var(--sz, 11px);
  line-height: 1;
}

/* ---------- 키프레임 ---------- */
@keyframes gacha-rip-flash {
  0% { opacity: 0; }
  18% { opacity: 1; }
  100% { opacity: 0; }
}
@keyframes gacha-rip-core {
  0% { opacity: 0; transform: scale(0.35); }
  26% { opacity: 1; transform: scale(1); }
  100% { opacity: 0; transform: scale(1.4); }
}
@keyframes gacha-rip-ring {
  0% { opacity: 0.85; transform: scale(0.3); }
  100% { opacity: 0; transform: scale(3.2); }
}
@keyframes gacha-rip-bit {
  0% { opacity: 0; transform: translate(-50%, -50%) scale(0.4) rotate(0deg); }
  16% { opacity: 1; }
  100% { opacity: 0; transform: translate(calc(-50% + var(--dx, 0px)), calc(-50% + var(--dy, -60px))) scale(1) rotate(var(--rot, 120deg)); }
}
@keyframes gacha-foil {
  0% { background-position: 0% 50%; }
  100% { background-position: 100% 50%; }
}
@keyframes gacha-sheen {
  0%, 18% { background-position: 160% 0; }
  58%, 100% { background-position: -60% 0; }
}
@keyframes gacha-nudge-l {
  0%, 100% { transform: translateX(0); }
  50% { transform: translateX(-3px); }
}
@keyframes gacha-nudge-r {
  0%, 100% { transform: translateX(0); }
  50% { transform: translateX(3px); }
}
@keyframes gacha-flap-fly {
  0% { transform: translate(0, 0) rotate(0deg); opacity: 1; }
  22% { transform: translate(calc(var(--dxn) * 26px), -20px) rotate(calc(var(--dxn) * 8deg)); }
  100% { transform: translate(calc(var(--dxn) * 150px), -108px) rotate(calc(var(--dxn) * 38deg)); opacity: 0; }
}
@keyframes gacha-body-tremble {
  0%, 100% { transform: translate(0, 0) rotate(0deg); }
  18% { transform: translate(-2px, 1px) rotate(-.7deg); }
  40% { transform: translate(2px, -1px) rotate(.7deg); }
  62% { transform: translate(-1.5px, 1px) rotate(-.4deg); }
  82% { transform: translate(1px, 0) rotate(.3deg); }
}
@keyframes gacha-gap-burst {
  0% { opacity: 0; transform: scaleX(.4); }
  45% { opacity: 1; transform: scaleX(1.04); }
  100% { opacity: .12; transform: scaleX(1.24); }
}
@keyframes gacha-fade {
  from { opacity: 0; transform: translateY(-3px); }
  to { opacity: 1; transform: none; }
}
@keyframes gacha-badge-pop {
  0% { transform: scale(0); }
  70% { transform: scale(1.1); }
  100% { transform: scale(1); }
}
@keyframes gacha-badge-in {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: none; }
}
@keyframes gacha-rare-pop {
  0% { transform: scale(1); }
  45% { transform: scale(1.035); }
  100% { transform: scale(1); }
}
@media (prefers-reduced-motion: reduce) {
  .gacha-wrap *, .gacha-wrap *::before, .gacha-wrap *::after,
  .gacha-rip-fx, .gacha-rip-fx * { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
}
`;

  function ensureStyles() {
    if (document.getElementById('gacha-styles')) return;
    var s = document.createElement('style');
    s.id = 'gacha-styles';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  /* ============================ 모듈 상태 ============================ */
  var rootEl = null;
  var token = 0;
  var unsub = null;
  var timers = [];
  var view = 'idle';            // 'idle' | 'reveal'
  var payMethod = null;         // 'ticket' | 'coin'
  var ratesOpen = false;
  var ripping = false;
  var reveal = null;            // { items:[{card,isNew,dustAmount,flipped}], guaranteedHit, newCount, dustTotal, completed }
  var suppressChange = false;
  var packType = 'allstar';     // 선택된 팩 종류 (PACK_TYPES.id)
  var cutinEl = null;
  var cutinTimer = null;
  var cutinActive = false;
  var cutinQueue = [];

  function later(fn, ms) {
    var id = setTimeout(function () {
      for (var i = 0; i < timers.length; i++) {
        if (timers[i] === id) { timers.splice(i, 1); break; }
      }
      try { fn(); } catch (e) { if (window.console) console.error('[gacha]', e); }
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

  /* ============================ HTML 조각 ============================ */
  function pityHTML() {
    var pity = getPity();
    var limit = pity.limit;
    var count = pity.count;
    var remaining = Math.max(0, limit - count);
    var pct = limit > 0 ? Math.min(100, (count / limit) * 100) : 0;
    var near = remaining <= 1;
    var ticks = '';
    for (var i = 1; i < limit; i++) {
      ticks += '<i style="left:' + ((i / limit) * 100).toFixed(2) + '%"></i>';
    }
    var remText = remaining > 0 ? ('천장까지 ' + remaining + '팩 남음') : '다음 팩 SR/UR 확정!';
    return (
      '<section class="gacha-pity" aria-label="천장 게이지">' +
        '<div class="gacha-pity-head">' +
          '<div class="gacha-pity-title">천장 게이지</div>' +
          '<div class="gacha-pity-rem' + (near ? ' is-near' : '') + '">' + esc(remText) + '</div>' +
        '</div>' +
        '<div class="gacha-pity-track" role="progressbar" aria-valuemin="0" aria-valuemax="' + limit + '" aria-valuenow="' + count + '" aria-label="천장 게이지 ' + count + ' / ' + limit + '">' +
          '<div class="gacha-pity-fill" style="width:' + pct.toFixed(1) + '%"></div>' +
          '<div class="gacha-pity-ticks" aria-hidden="true">' + ticks + '</div>' +
        '</div>' +
        '<div class="gacha-pity-foot">' +
          '<span>지금 <b>' + count + ' / ' + limit + '</b> 팩</span>' +
          '<span><b>' + limit + '팩</b>째에 <b>SR/UR</b> 1장 확정!</span>' +
        '</div>' +
      '</section>'
    );
  }

  function packCoverHTML(extraClass) {
    return (
      '<img class="gacha-pack-cover' + (extraClass ? ' ' + extraClass : '') + '" src="assets/pack-cover.jpg" alt="" aria-hidden="true" draggable="false" decoding="async"' +
      ' onerror="this.onerror=null;this.style.display=\'none\';var p=this.closest?this.closest(\'.gacha-pack\'):null;if(p)p.classList.remove(\'has-cover\');">'
    );
  }

  function packTypeDots(pd) {
    var els = cfg().ELEMENTS || {};
    var dots = '';
    var list = (pd && pd.elements && pd.elements.length) ? pd.elements : [];
    if (list.length) {
      for (var i = 0; i < list.length; i++) {
        var info = els[list[i]] || {};
        dots += '<i style="background:' + esc(info.color || pd.tone) + '"></i>';
      }
    } else {
      dots = '<i style="background:' + esc(pd ? pd.tone : '#d4a84b') + '"></i><i style="background:' + esc(pd ? pd.tone2 : '#8b92a0') + '"></i>';
    }
    return dots;
  }

  function packSelectorHTML() {
    var active = packDef(packType);
    var row = '<div class="gacha-pack-select" role="tablist" aria-label="팩 종류 선택">';
    for (var i = 0; i < PACK_TYPES.length; i++) {
      var p = PACK_TYPES[i];
      var on = p.id === active.id;
      row +=
        '<button type="button" class="gacha-pack-chip' + (on ? ' is-active' : '') + '" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" aria-label="' + esc(p.name + ' — ' + p.desc) + '" data-gacha-action="pack" data-pack="' + esc(p.id) + '" style="--chip-a:' + esc(p.tone) + ';--chip-b:' + esc(p.tone2) + ';">' +
          '<span class="gacha-pack-chip-dots" aria-hidden="true">' + packTypeDots(p) + '</span>' +
          '<span class="gacha-pack-chip-name">' + esc(p.name) + '</span>' +
        '</button>';
    }
    row += '</div>';
    return (
      '<section class="gacha-pack-select-wrap" aria-label="팩 종류">' +
        row +
        '<p class="gacha-pack-select-note">' + esc(active.name) + ' · ' + esc(active.desc) + '</p>' +
      '</section>'
    );
  }

  function packStageHTML() {
    var pd = packDef(packType);
    var vars = '--pack-a:' + pd.tone + ';--pack-b:' + pd.tone2 + ';';
    return (
      '<div class="gacha-stage pack-' + esc(pd.id) + '" id="gachaStage" data-pack="' + esc(pd.id) + '" style="' + esc(vars) + '" aria-label="' + esc(pd.name) + ' 카드 팩">' +
        '<div class="gacha-stage-glow" aria-hidden="true"></div>' +
        '<div class="gacha-stage-spot" aria-hidden="true"></div>' +
        '<div class="gacha-pack-tag" aria-hidden="true"><span class="gacha-pack-tag-dots">' + packTypeDots(pd) + '</span><b>' + esc(pd.name) + '</b></div>' +
        '<div class="gacha-pack has-cover pack-' + esc(pd.id) + '" id="gachaPack" role="img" aria-label="' + esc(pd.name) + ' 카드 팩. 좌우로 쓸어 뜯거나 아래 팩 뜯기 버튼을 누르세요.">' +
          '<div class="gacha-pack-body">' +
            packCoverHTML('is-body') +
            '<div class="gacha-pack-scrim" aria-hidden="true"></div>' +
            '<div class="gacha-pack-foil-gloss" aria-hidden="true"></div>' +
            '<div class="gacha-pack-crimp-top" aria-hidden="true"></div>' +
            '<div class="gacha-pack-crimp-bot" aria-hidden="true"></div>' +
            '<div class="gacha-pack-seam-l" aria-hidden="true"></div>' +
            '<div class="gacha-pack-seam-r" aria-hidden="true"></div>' +
            '<div class="gacha-pack-notch" aria-hidden="true"></div>' +
            '<div class="gacha-pack-topstamp" aria-hidden="true">DUNGKET · EXPANSION 01</div>' +
            '<div class="gacha-pack-nameplate" aria-hidden="true">' +
              '<span class="gacha-pack-np-eyebrow">' + esc(pd.eng || 'BOOSTER PACK') + '</span>' +
              '<b class="gacha-pack-np-title">' + esc(pd.name) + '</b>' +
            '</div>' +
            '<div class="gacha-pack-botstamp" aria-hidden="true">1 PACK · 5 CARDS</div>' +
          '</div>' +
          '<div class="gacha-pack-gap" aria-hidden="true"></div>' +
          '<div class="gacha-pack-flap" aria-hidden="true">' +
            '<div class="gacha-pack-flap-inner">' +
              packCoverHTML('is-flap') +
              '<div class="gacha-pack-brand">ELEMENT POCKET</div>' +
              '<div class="gacha-pack-flap-line"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="gacha-swipe-hint" aria-hidden="true"><i>◀</i><span>팩을 좌우로 쓸어 뜯어요</span><i>▶</i></div>' +
      '</div>'
    );
  }

  function ratesHTML() {
    var c = cfg();
    var rar = c.RARITIES || {};
    var order = ['C', 'R', 'SR', 'UR'];
    Object.keys(rar).forEach(function (k) {
      if (order.indexOf(k) === -1) order.push(k);
    });
    order = order.filter(function (k) { return rar[k]; });
    var totalW = 0;
    order.forEach(function (k) { totalW += num(rar[k].packWeight, 0); });
    if (totalW <= 0) totalW = 100;
    var rows = '';
    order.forEach(function (k) {
      var info = rar[k] || {};
      var w = num(info.packWeight, 0);
      var pct = (w / totalW) * 100;
      var pctText = (Math.abs(pct - Math.round(pct)) < 0.05 ? String(Math.round(pct)) : pct.toFixed(1)) + '%';
      var col = rarityColor(k) || info.color;
      rows += (
        '<div class="gacha-rate-row">' +
          '<span class="gacha-rate-tag" style="color:' + esc(col) + ';background:' + esc(col) + '1a">' + esc(k) + '</span>' +
          '<div class="gacha-rate-bar" aria-hidden="true"><i style="width:' + pct.toFixed(1) + '%;background:' + esc(col) + '"></i></div>' +
          '<span class="gacha-rate-pct" style="color:' + esc(col) + '">' + pctText + '</span>' +
        '</div>'
      );
    });
    // 이름표(일반/레어/홀로/EX)를 행 아래에 요약
    var legend = order.map(function (k) {
      var col = rarityColor(k) || (rar[k] && rar[k].color);
      var dv = num(rar[k] && rar[k].dustValue, 0);
      return '<span style="color:' + esc(col) + ';font-weight:800">' + esc(k) + '</span> ' + esc(rarityLabel(k)) +
        (dv > 0 ? ' <span style="opacity:.75">(가루 +' + dv + ')</span>' : '');
    }).join(' · ');
    var limit = num(c.PITY_LIMIT, 10);
    var maxCopies = num(c.MAX_COPIES, 2);
    return (
      '<section class="gacha-rates' + (ratesOpen ? ' is-open' : '') + '" aria-label="확률표">' +
        '<button type="button" class="gacha-rates-toggle" data-gacha-action="toggle-rates" aria-expanded="' + (ratesOpen ? 'true' : 'false') + '">' +
          '<span>확률표 <span style="color:var(--g-muted);font-weight:600;font-size:.76rem">(등급별 등장 확률)</span></span>' +
          '<span class="gacha-chev" aria-hidden="true">▾</span>' +
        '</button>' +
        '<div class="gacha-rates-body">' +
          rows +
          '<p class="gacha-rates-note">' + legend + '<br>' +
          '※ <b>' + limit + '팩</b>째마다 <b>SR/UR</b> 1장이 확정 등장해요(천장).<br>' +
          '※ 같은 카드가 최대 보유 수량(<b>' + maxCopies + '장</b>)을 넘으면 <b>강화 가루</b>로 자동 변환돼요.</p>' +
        '</div>' +
      '</section>'
    );
  }

  function idleHTML() {
    var c = cfg();
    var cur = getCurrency();
    var packCost = num(c.PACK_COST_COINS, 100);
    var tickets = cur.tickets;
    var coins = cur.coins;

    // 결제 수단 기본값/자동 보정
    if (payMethod !== 'ticket' && payMethod !== 'coin') {
      payMethod = tickets > 0 ? 'ticket' : 'coin';
    }
    if (payMethod === 'ticket' && tickets <= 0 && coins >= packCost) payMethod = 'coin';
    if (payMethod === 'coin' && coins < packCost && tickets > 0) payMethod = 'ticket';

    var ticketPoor = tickets <= 0;
    var coinPoor = coins < packCost;
    var selPoor = payMethod === 'ticket' ? ticketPoor : coinPoor;
    var selText = payMethod === 'ticket' ? '팩 티켓 1장 사용' : (packCost + ' 코인 사용');

    return (
      '<div class="gacha-idle">' +
        '<div class="gacha-idle-stack">' +
          '<div class="gacha-hero">' +
            packSelectorHTML() +
            packStageHTML() +
          '</div>' +
          pityHTML() +
          '<div class="gacha-pay" role="group" aria-label="결제 수단 선택">' +
            '<button type="button" class="gacha-pay-opt' + (payMethod === 'ticket' ? ' is-active' : '') + (ticketPoor ? ' is-poor' : '') + '" data-gacha-action="pay" data-pay="ticket" aria-pressed="' + (payMethod === 'ticket' ? 'true' : 'false') + '">' +
              '<span class="gacha-pay-ico" aria-hidden="true">' + ICON.ticket + '</span>' +
              '<span class="gacha-pay-txt"><b>팩 티켓</b><small>보유 ' + tickets + '장</small></span>' +
              '<span class="gacha-pay-check" aria-hidden="true"></span>' +
            '</button>' +
            '<button type="button" class="gacha-pay-opt' + (payMethod === 'coin' ? ' is-active' : '') + (coinPoor ? ' is-poor' : '') + '" data-gacha-action="pay" data-pay="coin" aria-pressed="' + (payMethod === 'coin' ? 'true' : 'false') + '">' +
              '<span class="gacha-pay-ico" aria-hidden="true">' + ICON.coin + '</span>' +
              '<span class="gacha-pay-txt"><b>코인</b><small>' + packCost + ' 코인</small></span>' +
              '<span class="gacha-pay-check" aria-hidden="true"></span>' +
            '</button>' +
          '</div>' +
          '<div class="gacha-cta-row gacha-dock">' +
            '<button type="button" class="gacha-rip-btn' + (selPoor ? ' is-poor' : '') + '" data-gacha-action="rip">' +
              '<span class="gacha-dock-main">1팩 열기</span>' +
              '<small>' + esc(selText) + ' · 5장</small>' +
            '</button>' +
            '<button type="button" class="gacha-rip10-btn' + (coins < packCost * 10 ? ' is-poor' : '') + '" data-gacha-action="rip10">' +
              '<span class="gacha-dock-main">10연속 뽑기</span>' +
              '<small>' + (packCost * 10).toLocaleString() + ' 코인 · 50장</small>' +
            '</button>' +
          '</div>' +
          ratesHTML() +
        '</div>' +
      '</div>'
    );
  }

  function revealCardHTML(item, idx) {
    var card = item.card || {};
    var rar = String(card.rarity || 'C').toUpperCase();
    var count = getCount(card.id);
    var dust = num(item.dustAmount, 0);
    var badgeHTML = '';
    if (item.isNew) {
      badgeHTML += '<span class="gacha-new-badge">NEW</span>';
    } else if (dust > 0) {
      badgeHTML += '<span class="gacha-dust-badge">+' + dust + ' 가루</span>';
    } else {
      badgeHTML += '<span class="gacha-dust-badge is-dup">중복 · x' + count + '</span>';
    }
    var rareFx = (rar === 'SR' || rar === 'UR')
      ? '<span class="gacha-prism-aura" aria-hidden="true"></span>'
      : '';
    return (
      '<div class="gacha-reveal-card r-' + esc(rar) + '" role="button" tabindex="0" data-gidx="' + idx + '" aria-pressed="false" aria-label="' + esc(card.name || '카드') + ' 뒤집어서 확인하기">' +
        '<span class="gacha-rarity-halo" aria-hidden="true"></span>' +
        rareFx +
        '<div class="gacha-flip">' +
          '<div class="gacha-face gacha-face-back" aria-hidden="true">' +
            '<img class="gacha-back-img" src="assets/card-back.jpg" alt="" draggable="false">' +
          '</div>' +
          '<div class="gacha-face gacha-face-front">' +
            '<div class="gacha-face-card">' + cardHTML(card, { owned: true }) + '</div>' +
            badgeHTML +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function revealHTML() {
    if (!reveal || !reveal.items || !reveal.items.length) {
      return (
        '<div class="gacha-reveal">' +
          '<div class="gacha-empty">카드 정보를 불러오지 못했어요.<br>다시 한 번 시도해 주세요.</div>' +
          '<div class="gacha-reveal-actions">' +
            '<button type="button" class="gacha-btn is-gold" data-gacha-action="again">가챠로 돌아가기</button>' +
          '</div>' +
        '</div>'
      );
    }
    var items = reveal.items;
    var cardsHTML = '';
    for (var i = 0; i < items.length; i++) {
      cardsHTML += revealCardHTML(items[i], i);
    }
    var summaryPills =
      '<span class="gacha-pill is-new">NEW <b>' + reveal.newCount + '장</b></span>' +
      (reveal.dustTotal > 0
        ? '<span class="gacha-pill is-dust">강화 가루 <b>+' + reveal.dustTotal + '</b></span>'
        : '') +
      (reveal.newCount === 0 && reveal.dustTotal === 0
        ? '<span class="gacha-pill is-empty">모두 이미 보유 중인 카드였어요</span>'
        : '');

    return (
      '<div class="gacha-reveal">' +
        '<div class="gacha-skip-dock">' +
          '<button type="button" class="gacha-skip-btn" data-gacha-action="skip-all" aria-label="남은 카드 전체 공개">' + ICON.skip + '<span>전체 공개</span></button>' +
        '</div>' +
        '<div class="gacha-reveal-head">' +
          (reveal.guaranteedHit ? '<div class="gacha-guarantee">천장 발동 · SR 이상 확정</div>' : '') +
          '<div class="gacha-reveal-title">' + (reveal.isTenPull ? '10연속 팩 개봉 결과' : '팩 개봉 결과') + '</div>' +
          (reveal.isTenPull ? '<div class="gacha-ten-stats">UR <b>' + reveal.urCount + '</b> · SR <b>' + reveal.srCount + '</b> · NEW <b>' + reveal.newCount + '</b></div>' : '') +
          '<div class="gacha-progress-pill">0 / ' + items.length + ' 열림</div>' +
          '<div class="gacha-reveal-sub">카드를 탭하거나 <b>옆으로 쓱 밀어서 3D 뒤집기</b>! 여러 장을 이어서 훑으면 연속 뒤집기!</div>' +
        '</div>' +
        '<div class="gacha-reveal-cards">' + cardsHTML + '</div>' +
        '<div class="gacha-reveal-summary" aria-live="polite">' + summaryPills + '</div>' +
        '<div class="gacha-all-done" hidden>모든 카드를 확인했어요</div>' +
        '<div class="gacha-reveal-actions">' +
          '<button type="button" class="gacha-btn is-primary" data-gacha-action="flip-all">모두 열기</button>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
            '<button type="button" class="gacha-btn" data-gacha-action="again">다시 뽑기</button>' +
            '<button type="button" class="gacha-btn" data-gacha-action="go-dex">도감 보기</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  /* ============================ 렌더링 ============================ */
  function draw() {
    if (!rootEl) return;
    var scroll = captureScroll();
    rootEl.innerHTML = '<div class="gacha-wrap">' + (view === 'reveal' ? revealHTML() : idleHTML()) + '</div>';
    restoreScroll(scroll);
    afterDraw();
  }

  function afterDraw() {
    if (!rootEl) return;
    if (view === 'idle') {
      bindPackGesture();
      bindPackCover();
    } else if (view === 'reveal') {
      updateSkipDockTop();
      updateRevealFooter();
    }
  }

  /* 스킵 버튼이 스티키 상단바 아래에 자연스럽게 붙도록 offset 계산 */
  function updateSkipDockTop() {
    if (!rootEl || !rootEl.style) return;
    try {
      var tb = document.querySelector('.topbar');
      var h = tb && tb.getBoundingClientRect ? tb.getBoundingClientRect().height : 0;
      if (!h || !isFinite(h)) h = 0;
      rootEl.style.setProperty('--gacha-skip-top', Math.round(h + 10) + 'px');
    } catch (e) {}
  }

  /* 팩 커버 이미지 보강 — 인라인 onerror가 막혀도(또는 이미 실패한 뒤 그려져도) 조용히 숨김 처리 */
  function bindPackCover() {
    if (!rootEl) return;
    try {
      var imgs = rootEl.querySelectorAll('.gacha-pack-cover');
      for (var i = 0; i < imgs.length; i++) {
        (function (img) {
          if (!img || img.__epCoverBound) return;
          img.__epCoverBound = true;
          function hide() {
            try {
              img.style.display = 'none';
              var p = img.closest ? img.closest('.gacha-pack') : null;
              if (p && p.classList) p.classList.remove('has-cover');
            } catch (e) {}
          }
          if (img.complete && img.naturalWidth === 0) { hide(); return; }
          if (typeof img.addEventListener === 'function') img.addEventListener('error', hide);
          if (img.complete && img.naturalWidth === 0) hide();
        })(imgs[i]);
      }
    } catch (e) {}
  }

  function scrollToTop() {
    if (!rootEl) return;
    try {
      window.scrollTo(0, 0);
      var n = rootEl;
      var guard = 0;
      while (n && n !== document.body && guard < 20) { if (n.scrollTop) n.scrollTop = 0; n = n.parentElement; guard++; }
    } catch (e) {}
  }

  /* ============================ 팩 뜯기 · 리빌 버스트 FX ============================ */
  function spawnBurst(px, py, opt) {
    try {
      opt = opt || {};
      var layer = document.createElement('div');
      layer.className = 'gacha-rip-fx';
      layer.setAttribute('aria-hidden', 'true');
      layer.style.setProperty('--fx', px.toFixed(2) + '%');
      layer.style.setProperty('--fy', py.toFixed(2) + '%');
      var html = '';
      if (opt.flash) html += '<b class="gacha-rip-flash"></b>';
      if (opt.core) {
        html += '<b class="gacha-rip-core' + (opt.mini ? ' is-mini' : '') + '" style="--core:' + Math.round(opt.core) + 'px"></b>';
      }
      var rings = opt.rings || 0;
      for (var k = 0; k < rings; k++) {
        html += '<b class="gacha-rip-ring' + (k === 1 ? ' is-2' : '') + '"></b>';
      }
      var colors = ['#d4a84b', '#e2bd6a', '#efe0b8', '#c2a057', '#f3ede0'];
      var n = opt.bits || 0;
      var spread = opt.spread || 110;
      for (var i = 0; i < n; i++) {
        /* 위쪽으로 부드럽게 흩어지는 골드 더스트 */
        var ang = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.5;
        var dist = spread * (0.45 + Math.random() * 0.75);
        var dx = Math.cos(ang) * dist;
        var dy = Math.sin(ang) * dist;
        var col = colors[i % colors.length];
        var isStar = !!opt.stars && i % 4 === 0;
        var sz = isStar ? (8 + Math.round(Math.random() * 4)) : (3 + Math.round(Math.random() * 4));
        var dur = (0.68 + Math.random() * 0.46).toFixed(2);
        var dl = (Math.random() * 0.06).toFixed(2);
        var rot = Math.round(Math.random() * 160 - 80) + 'deg';
        var base = '--dx:' + dx.toFixed(1) + 'px;--dy:' + dy.toFixed(1) + 'px;--c:' + col + ';--sz:' + sz + 'px;--rot:' + rot + ';--dur:' + dur + 's;--dl:' + dl + 's';
        if (isStar) {
          html += '<i class="gacha-rip-bit is-star" style="' + base + '"></i>';
        } else {
          html += '<i class="gacha-rip-bit" style="' + base + ';--br:' + (Math.random() < 0.3 ? '2px' : '50%') + '"></i>';
        }
      }
      layer.innerHTML = html;
      document.body.appendChild(layer);
      setTimeout(function () {
        if (layer.parentNode) layer.parentNode.removeChild(layer);
      }, 1400);
    } catch (e) { /* 장식용 — 실패해도 조용히 무시 */ }
  }

  function spawnRipBurst(packEl) {
    try {
      if (!packEl || !packEl.getBoundingClientRect) return;
      var r = packEl.getBoundingClientRect();
      if (!r || !r.width || !r.height) return;
      var vw = window.innerWidth || 360;
      var vh = window.innerHeight || 640;
      var px = ((r.left + r.width / 2) / vw) * 100;
      var py = ((r.top + r.height * 0.42) / vh) * 100;
      spawnBurst(px, py, {
        flash: true,
        rings: 1,
        bits: 12,
        spread: Math.max(80, Math.min(r.width * 0.62, 128)),
        core: Math.round(Math.min(Math.max(r.width * 0.85, 110), 170)),
        mini: true
      });
    } catch (e) {}
  }

  function spawnRevealPop(cardEl, rar) {
    try {
      if (!cardEl || !cardEl.getBoundingClientRect) return;
      var r = cardEl.getBoundingClientRect();
      if (!r || !r.width) return;
      var vw = window.innerWidth || 360;
      var vh = window.innerHeight || 640;
      var px = ((r.left + r.width / 2) / vw) * 100;
      var py = ((r.top + r.height / 2) / vh) * 100;
      var isUR = rar === 'UR';
      /* UR: 은은한 골드 더스트 버스트 / SR: 아주 옅은 링 하나 */
      spawnBurst(px, py, {
        flash: false,
        rings: 1,
        bits: isUR ? 14 : 5,
        spread: isUR ? 92 : 54,
        core: isUR ? 96 : 56,
        stars: isUR,
        mini: true
      });
    } catch (e) {}
  }

  /* ============================ 스와이프 뜯기 ============================ */
  function bindPackGesture() {
    var stage = rootEl.querySelector('.gacha-stage');
    if (!stage) return;
    var THRESH = 86;
    var sx = 0, sy = 0, dx = 0, pid = null;
    var dragging = false, decided = false, vertical = false;

    function setP(p, dir) {
      stage.style.setProperty('--p', String(Math.max(0, Math.min(1, p))));
      stage.style.setProperty('--dxn', dir < 0 ? '-1' : '1');
    }
    function reset() {
      dragging = false; decided = false; vertical = false; pid = null; dx = 0;
      var pack = rootEl && rootEl.querySelector('.gacha-pack');
      if (pack) { pack.classList.remove('is-dragging'); pack.classList.remove('is-ready'); }
      setP(0, 1);
    }
    function onDown(e) {
      if (ripping) return;
      if (e.button !== undefined && e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true; decided = false; vertical = false; dx = 0;
      sx = e.clientX; sy = e.clientY; pid = e.pointerId;
      try { stage.setPointerCapture(pid); } catch (err) {}
    }
    function onMove(e) {
      if (!dragging || (pid !== null && e.pointerId !== pid)) return;
      var mx = e.clientX - sx, my = e.clientY - sy;
      if (!decided) {
        if (Math.abs(mx) < 8 && Math.abs(my) < 8) return;
        if (Math.abs(my) > Math.abs(mx) * 1.15) {
          vertical = true; dragging = false; // 세로 스크롤에 양보
          return;
        }
        decided = true;
        var pack0 = rootEl && rootEl.querySelector('.gacha-pack');
        if (pack0) pack0.classList.add('is-dragging');
      }
      dx = mx;
      var p = Math.min(1, Math.abs(dx) / THRESH);
      setP(p, dx);
      var pack = rootEl && rootEl.querySelector('.gacha-pack');
      if (pack) {
        if (p >= 1) pack.classList.add('is-ready');
        else pack.classList.remove('is-ready');
      }
    }
    function onUp(e) {
      if (!dragging) return;
      if (pid !== null && e.pointerId !== undefined && e.pointerId !== pid) return;
      var wasDecided = decided && !vertical;
      var dist = Math.abs(dx);
      reset();
      if (wasDecided && dist >= THRESH) {
        doRip();
      }
    }
    function onCancel() { if (dragging || decided) reset(); }
    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerup', onUp);
    stage.addEventListener('pointercancel', onCancel);
    stage.addEventListener('lostpointercapture', onCancel);
  }

  /* ============================ 팩 열기 ============================ */
  function doRip() {
    if (ripping || view !== 'idle') return;
    var c = cfg();
    var packCost = num(c.PACK_COST_COINS, 100);
    var cur = getCurrency();
    if (payMethod !== 'ticket' && payMethod !== 'coin') payMethod = cur.tickets > 0 ? 'ticket' : 'coin';
    var useTicket = payMethod === 'ticket';

    if (useTicket && cur.tickets <= 0) {
      play('tap');
      uiToast('팩 티켓이 부족해요! 코인으로 뽑거나 배틀에서 승리해 보세요.');
      return;
    }
    if (!useTicket && cur.coins < packCost) {
      play('tap');
      uiToast('코인이 부족해요! (필요: ' + packCost + ' 코인)');
      return;
    }
    var st = state();
    if (!st || typeof st.openPack !== 'function') {
      uiToast('게임 데이터를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.');
      return;
    }

    ripping = true;
    play('rip');
    var myToken = token;
    var pack = rootEl ? rootEl.querySelector('.gacha-pack') : null;
    var btn = rootEl ? rootEl.querySelector('.gacha-rip-btn') : null;
    if (btn) btn.classList.add('is-ripping');
    if (pack) {
      pack.classList.add('is-ripping');
      var stage = pack.parentElement;
      if (stage && stage.style) {
        stage.style.setProperty('--p', '1');
        stage.style.setProperty('--dxn', '1');
        stage.classList.add('is-slashing');
      }
      if (navigator && typeof navigator.vibrate === 'function') {
        try { navigator.vibrate([12, 22, 16]); } catch (e) {}
      }
      spawnRipBurst(pack);
    }
    later(function () {
      if (myToken !== token || !isActiveRoot()) { ripping = false; return; }
      finishRip(useTicket, myToken);
    }, pack ? 520 : 30);
  }

  function doRip10() {
    if (ripping || view !== 'idle') return;
    var c = cfg();
    var packCost = num(c.PACK_COST_COINS, 100);
    var totalCost = packCost * 10;
    var cur = getCurrency();
    if (cur.coins < totalCost) {
      play('tap');
      uiToast('코인이 부족해요! (10연속 필요: ' + totalCost.toLocaleString() + ' 코인)');
      return;
    }
    var st = state();
    if (!st || typeof st.openPack !== 'function') {
      uiToast('게임 데이터를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.');
      return;
    }
    ripping = true;
    play('rip');
    var myToken = token;
    var pack = rootEl ? rootEl.querySelector('.gacha-pack') : null;
    if (pack) {
      pack.classList.add('is-ripping');
      var stage = pack.parentElement;
      if (stage && stage.style) {
        stage.style.setProperty('--p', '1');
        stage.style.setProperty('--dxn', '1');
        stage.classList.add('is-slashing');
      }
      if (navigator && typeof navigator.vibrate === 'function') {
        try { navigator.vibrate([18, 25, 22, 25, 30]); } catch (e) {}
      }
      spawnRipBurst(pack);
    }
    later(function () {
      if (myToken !== token || !isActiveRoot()) { ripping = false; return; }
      var allCards = [];
      var guaranteed = false;
      suppressChange = true;
      try {
        for (var p = 0; p < 10; p++) {
          var res = openPackBiased(st, false);
          if (res && res.ok && Array.isArray(res.cards)) {
            if (res.guaranteedHit) guaranteed = true;
            for (var k = 0; k < res.cards.length; k++) allCards.push(res.cards[k]);
          }
        }
      } catch (e) {
        if (window.console) console.error('[gacha10]', e);
      }
      suppressChange = false;
      ripping = false;
      if (!allCards.length) {
        uiToast('10연속 뽑기에 실패했어요.');
        draw();
        return;
      }
      // 고희귀(UR/SR) 및 NEW 카드가 앞에 오도록 정렬해서 손맛 극대화
      var rank = { UR: 4, SR: 3, R: 2, C: 1 };
      allCards.sort(function (a, b) {
        var ca = a.card || a, cb = b.card || b;
        var ra = rank[String(ca.rarity || 'C').toUpperCase()] || 0;
        var rb = rank[String(cb.rarity || 'C').toUpperCase()] || 0;
        if (rb !== ra) return rb - ra;
        return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
      });
      startReveal({ ok: true, cards: allCards, guaranteedHit: guaranteed, isTenPull: true });
    }, pack ? 560 : 30);
  }

  function finishRip(useTicket, myToken) {
    var st = state();
    if (!st || typeof st.openPack !== 'function') { ripping = false; draw(); return; }
    var res;
    suppressChange = true;
    try { res = openPackBiased(st, useTicket); }
    catch (e) { if (window.console) console.error('[gacha]', e); res = { ok: false, reason: 'error' }; }
    suppressChange = false;

    if (res && typeof res.then === 'function') {
      res.then(function (r) { handleRipResult(r, myToken); })
        .catch(function (e) { if (window.console) console.error('[gacha]', e); ripping = false; if (myToken === token) draw(); });
    } else {
      handleRipResult(res, myToken);
    }
  }

  function handleRipResult(r, myToken) {
    if (myToken !== token) return;
    ripping = false;
    if (!r || !r.ok) {
      uiToast(reasonToText(r && r.reason, '팩을 열지 못했어요.'));
      play('tap');
      if (isActiveRoot()) draw();
      return;
    }
    if (!isActiveRoot()) return; // 개봉 중 다른 탭으로 이동한 경우: 결과만 반영하고 화면은 건드리지 않음
    startReveal(r);
  }

  function startReveal(r) {
    var list = Array.isArray(r.cards) ? r.cards : [];
    var items = [];
    for (var i = 0; i < list.length; i++) {
      var it = list[i] || {};
      var card = it.card || (it.id && state() && typeof state().getCardById === 'function' ? state().getCardById(it.id) : null) || it;
      var dustRaw = it.dustAmount != null ? it.dustAmount : it.dust;
      items.push({
        card: card || {},
        isNew: !!it.isNew,
        dustAmount: num(dustRaw, 0),
        flipped: false
      });
    }
    var newCount = 0, dustTotal = 0, srCount = 0, urCount = 0;
    for (var j = 0; j < items.length; j++) {
      if (items[j].isNew) newCount++;
      var rUp = String(items[j].card && items[j].card.rarity || '').toUpperCase();
      if (rUp === 'UR') urCount++;
      else if (rUp === 'SR') srCount++;
      dustTotal += items[j].dustAmount || 0;
    }
    reveal = {
      items: items,
      guaranteedHit: !!r.guaranteedHit,
      isTenPull: !!r.isTenPull,
      newCount: newCount,
      srCount: srCount,
      urCount: urCount,
      dustTotal: dustTotal,
      completed: false
    };
    clearCutIns();
    view = 'reveal';
    clearTimers();
    // 5장 단일 팩을 열었으면 원더 픽에 공개 (친구가 1장 뽑아 갈 수 있음)
    if (!reveal.isTenPull && items.length === 5) {
      try {
        var ids = [];
        for (var w = 0; w < items.length; w++) {
          if (items[w].card && items[w].card.id) ids.push(items[w].card.id);
        }
        var gf = window.GameFeatures;
        if (ids.length === 5 && gf && typeof gf.publishWonderPick === 'function') {
          var pub = gf.publishWonderPick(ids);
          if (pub && typeof pub.catch === 'function') pub.catch(function () {});
        }
      } catch (ePub) { /* 원더 픽 게시 실패는 뽑기 흐름을 막지 않음 */ }
    }
    draw();
    scrollToTop();
  }

  function updateRevealFooter() {
    if (!reveal || !rootEl) return;
    var items = reveal.items || [];
    var total = items.length;
    var flipped = 0;
    for (var i = 0; i < total; i++) { if (items[i].flipped) flipped++; }
    var allDone = total > 0 && flipped === total;

    var prog = rootEl.querySelector('.gacha-progress-pill');
    if (prog) prog.textContent = flipped + ' / ' + total + ' 열림';
    var sum = rootEl.querySelector('.gacha-reveal-summary');
    if (sum) sum.classList.toggle('is-on', allDone);
    var flipBtn = rootEl.querySelector('[data-gacha-action="flip-all"]');
    if (flipBtn) { if (allDone) flipBtn.setAttribute('hidden', ''); else flipBtn.removeAttribute('hidden'); }
    var skipBtn = rootEl.querySelector('[data-gacha-action="skip-all"]');
    if (skipBtn) { if (allDone) skipBtn.setAttribute('hidden', ''); else skipBtn.removeAttribute('hidden'); }
    var skipDock = rootEl.querySelector('.gacha-skip-dock');
    if (skipDock) { if (allDone) skipDock.setAttribute('hidden', ''); else skipDock.removeAttribute('hidden'); }
    var again = rootEl.querySelector('[data-gacha-action="again"]');
    if (again) again.classList.toggle('is-gold', allDone);
    var doneNote = rootEl.querySelector('.gacha-all-done');
    if (doneNote) doneNote.hidden = !allDone;

    if (allDone && !reveal.completed) {
      reveal.completed = true;
      if (reveal.dustTotal > 0) later(function () { play('coin'); }, 220);
    }
  }

  function flipOne(idx) {
    if (view !== 'reveal' || !reveal) return false;
    var item = reveal.items[idx];
    if (!item || item.flipped) return false;
    item.flipped = true;
    var el = rootEl ? rootEl.querySelector('[data-gidx="' + idx + '"]') : null;
    if (el) {
      el.classList.add('is-flipped');
      el.setAttribute('aria-pressed', 'true');
      el.setAttribute('aria-label', (item.card && item.card.name ? item.card.name : '카드') + ' — 다시 누르면 크게 보기');
    }
    play('flip');
    if (navigator && typeof navigator.vibrate === 'function') {
      try { navigator.vibrate(10); } catch (e) {}
    }
    var rar = String(item.card && item.card.rarity || '').toUpperCase();
    var urHit = isCutInCard(item.card);
    var myToken = token;
    if (rar === 'SR' || rar === 'UR' || urHit) {
      later(function () {
        if (myToken !== token || !isActiveRoot()) return;
        play('rare');
        var node = rootEl && rootEl.querySelector('[data-gidx="' + idx + '"]');
        if (node) {
          node.classList.add('is-rare-pop');
          spawnRevealPop(node, rar);
        }
        if (urHit) triggerCutIn(item.card);
      }, 300);
    }
    updateRevealFooter();
    return true;
  }

  /* ============================ UR 레인보우 컷인 (#11) ============================ */
  function isCutInCard(card) {
    if (!card) return false;
    var rar = String(card.rarity || '').toUpperCase();
    return rar === 'UR' || rar === 'EX' || !!card.isEx;
  }

  function clearCutIns() {
    cutinQueue = [];
    if (cutinTimer) { try { clearTimeout(cutinTimer); } catch (e) {} cutinTimer = null; }
    if (cutinEl && cutinEl.parentNode) { try { cutinEl.parentNode.removeChild(cutinEl); } catch (e) {} }
    cutinEl = null;
    cutinActive = false;
  }

  function triggerCutIn(card) {
    if (!card) return;
    cutinQueue.push(card);
    if (!cutinActive) showNextCutIn();
  }

  function showNextCutIn() {
    if (cutinActive) return;
    var card = cutinQueue.shift();
    if (!card) return;
    cutinActive = true;
    var overlay = null;
    try {
      overlay = document.createElement('div');
      overlay.className = 'gacha-cutin';
      overlay.setAttribute('role', 'button');
      overlay.setAttribute('tabindex', '0');
      overlay.setAttribute('aria-label', (card.name || 'EX 카드') + ' 획득! 누르면 닫기');
      var els = cfg().ELEMENTS || {};
      var elKey = String(card.element || 'colorless');
      var elName = (els[elKey] && els[elKey].name) || '';
      overlay.innerHTML =
        '<b class="gacha-cutin-beam" aria-hidden="true"></b>' +
        '<b class="gacha-cutin-sweep" aria-hidden="true"></b>' +
        '<div class="gacha-cutin-frame">' +
          '<div class="gacha-cutin-kicker"><i class="gacha-cutin-line"></i><b>UR GET</b><i class="gacha-cutin-line"></i></div>' +
          '<div class="gacha-cutin-name">' + esc(card.name || 'EX 카드') + '</div>' +
          '<div class="gacha-cutin-meta">' + esc((elName ? elName + ' 속성 · ' : '') + 'EX 등급') + '</div>' +
          '<div class="gacha-cutin-hint">탭해서 닫기</div>' +
        '</div>';
      document.body.appendChild(overlay);
      cutinEl = overlay;
      play('rare');
    } catch (e) {
      cutinActive = false;
      cutinEl = null;
      return;
    }
    var closing = false;
    function close() {
      if (closing) return;
      closing = true;
      if (cutinTimer) { try { clearTimeout(cutinTimer); } catch (e) {} cutinTimer = null; }
      try { overlay.classList.add('is-out'); } catch (e) {}
      cutinTimer = setTimeout(function () {
        try { if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay); } catch (e) {}
        if (cutinEl === overlay) cutinEl = null;
        cutinTimer = null;
        cutinActive = false;
        if (cutinQueue.length) showNextCutIn();
      }, 190);
    }
    try {
      overlay.addEventListener('pointerdown', function (ev) { if (ev && ev.stopPropagation) ev.stopPropagation(); close(); });
      overlay.addEventListener('click', function (ev) { if (ev && ev.stopPropagation) ev.stopPropagation(); close(); });
      overlay.addEventListener('keydown', function (ev) {
        if (ev && (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Spacebar')) {
          if (ev.preventDefault) ev.preventDefault();
          close();
        }
      });
    } catch (e) {}
    cutinTimer = setTimeout(close, 1100);
  }

  /* 상단 우측 '전체 공개' — 남은 카드를 한 번에 모두 뒤집기 */
  function flipRemainingInstant() {
    if (view !== 'reveal' || !reveal) return;
    var items = reveal.items || [];
    var pending = [];
    for (var i = 0; i < items.length; i++) {
      if (!items[i].flipped) pending.push(i);
    }
    if (!pending.length) return;
    var wrap = rootEl ? rootEl.querySelector('.gacha-reveal') : null;
    if (wrap) wrap.classList.add('is-skipping');
    var urCards = [];
    for (var k = 0; k < pending.length; k++) {
      var idx = pending[k];
      var item = items[idx];
      item.flipped = true;
      var el = rootEl ? rootEl.querySelector('[data-gidx="' + idx + '"]') : null;
      if (el) {
        el.classList.add('is-flipped');
        el.setAttribute('aria-pressed', 'true');
        el.setAttribute('aria-label', (item.card && item.card.name ? item.card.name : '카드') + ' — 다시 누르면 크게 보기');
        var rr = String(item.card && item.card.rarity || '').toUpperCase();
        if (rr === 'SR' || rr === 'UR' || isCutInCard(item.card)) el.classList.add('is-rare-pop');
      }
      if (isCutInCard(item.card)) urCards.push(item.card);
    }
    play('flip');
    if (navigator && typeof navigator.vibrate === 'function') {
      try { navigator.vibrate(12); } catch (e) {}
    }
    var myToken = token;
    if (urCards.length) {
      later(function () {
        if (myToken !== token || !isActiveRoot()) return;
        play('rare');
        for (var u = 0; u < urCards.length; u++) triggerCutIn(urCards[u]);
      }, 240);
    }
    updateRevealFooter();
  }

  function flipAll() {
    if (view !== 'reveal' || !reveal) return;
    var pending = [];
    var items = reveal.items || [];
    for (var i = 0; i < items.length; i++) { if (!items[i].flipped) pending.push(i); }
    if (!pending.length) return;
    play('tap');
    var myToken = token;
    var stepMs = items.length > 10 ? 55 : 170;
    pending.forEach(function (idx, k) {
      later(function () {
        if (myToken !== token || !isActiveRoot()) return;
        flipOne(idx);
      }, k * stepMs);
    });
  }

  function onRevealTap(idx) {
    if (view !== 'reveal' || !reveal) return;
    var item = reveal.items[idx];
    if (!item) return;
    if (!item.flipped) {
      flipOne(idx);
      return;
    }
    var card = item.card || {};
    play('tap');
    if (window.GameUI && typeof window.GameUI.openCardModal === 'function' && card.id) {
      try { window.GameUI.openCardModal(card.id); return; } catch (e) {}
    }
    uiToast(card.name ? (card.name + (item.isNew ? ' · NEW!' : '')) : '카드');
  }

  function backToIdle() {
    if (ripping) return;
    clearCutIns();
    clearTimers();
    view = 'idle';
    reveal = null;
    play('tap');
    draw();
    scrollToTop();
  }

  function goTab(name) {
    if (window.GameUI && typeof window.GameUI.switchTab === 'function') {
      try { window.GameUI.switchTab(name); return; } catch (e) {}
    }
    uiToast('탭을 이동할 수 없어요.');
  }

  function toggleRates() {
    ratesOpen = !ratesOpen;
    var panel = rootEl ? rootEl.querySelector('.gacha-rates') : null;
    if (panel) {
      panel.classList.toggle('is-open', ratesOpen);
      var btn = panel.querySelector('.gacha-rates-toggle');
      if (btn) btn.setAttribute('aria-expanded', ratesOpen ? 'true' : 'false');
    }
    play('tap');
  }

  function onPayClick(val) {
    var c = cfg();
    var packCost = num(c.PACK_COST_COINS, 100);
    var cur = getCurrency();
    if (val === 'ticket') {
      if (cur.tickets <= 0) {
        play('tap');
        uiToast('팩 티켓이 없어요! 코인으로 뽑거나 배틀에서 승리해 보세요.');
        return;
      }
      payMethod = 'ticket';
    } else {
      if (cur.coins < packCost) {
        play('tap');
        uiToast('코인이 부족해요! (필요: ' + packCost + ' 코인)');
        return;
      }
      payMethod = 'coin';
    }
    play('tap');
    draw();
  }

  function onPackSelect(id) {
    if (ripping || view !== 'idle') return;
    var pd = packDef(id);
    if (!pd) return;
    if (packType === pd.id) { play('tap'); return; }
    packType = pd.id;
    play('tap');
    draw();
  }

  /* ============================ 이벤트 위임 ============================ */
  function isActiveRoot() {
    if (!rootEl) return false;
    var first = rootEl.firstElementChild;
    return !!(first && first.classList && first.classList.contains('gacha-wrap'));
  }

  function onClick(e) {
    if (!isActiveRoot()) return;
    var t = e.target && e.target.closest ? e.target.closest('[data-gidx], [data-gacha-action]') : null;
    if (!t || !rootEl.contains(t)) return;
    if (t.hasAttribute('data-gidx')) {
      onRevealTap(num(t.getAttribute('data-gidx'), -1));
      return;
    }
    var action = t.getAttribute('data-gacha-action');
    switch (action) {
      case 'pay': onPayClick(t.getAttribute('data-pay')); break;
      case 'pack': onPackSelect(t.getAttribute('data-pack')); break;
      case 'rip': doRip(); break;
      case 'rip10': doRip10(); break;
      case 'toggle-rates': toggleRates(); break;
      case 'flip-all': flipAll(); break;
      case 'skip-all': flipRemainingInstant(); break;
      case 'again': backToIdle(); break;
      case 'go-dex': play('tap'); goTab('dex'); break;
      default: break;
    }
  }

  function onKeyDown(e) {
    if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
    if (!isActiveRoot()) return;
    var t = e.target && e.target.closest ? e.target.closest('[data-gidx]') : null;
    if (!t || !rootEl.contains(t)) return;
    e.preventDefault();
    onRevealTap(num(t.getAttribute('data-gidx'), -1));
  }

  // 손가락 3D 드래그 뒤집기 & 연속 스와이프 딜러 뒤집기
  var swipeFlip = { active: false, startX: 0, targetIdx: -1, cardEl: null, moved: false };
  function onRevealPtrDown(e) {
    if (view !== 'reveal' || !isActiveRoot()) return;
    var el = e.target && e.target.closest ? e.target.closest('[data-gidx]') : null;
    if (!el || !rootEl.contains(el)) return;
    var idx = num(el.getAttribute('data-gidx'), -1);
    if (idx < 0 || !reveal || !reveal.items[idx] || reveal.items[idx].flipped) return;
    swipeFlip = { active: true, startX: e.clientX, targetIdx: idx, cardEl: el, moved: false };
  }
  function onRevealPtrMove(e) {
    if (!swipeFlip.active || view !== 'reveal' || !isActiveRoot()) return;
    var dx = e.clientX - swipeFlip.startX;
    if (Math.abs(dx) > 10) swipeFlip.moved = true;
    // 단일 카드 3D 실시간 기울임
    if (swipeFlip.cardEl && reveal && reveal.items[swipeFlip.targetIdx] && !reveal.items[swipeFlip.targetIdx].flipped) {
      var flipInner = swipeFlip.cardEl.querySelector('.gacha-flip');
      if (flipInner) {
        var deg = Math.max(-145, Math.min(145, dx * 1.4));
        flipInner.style.transition = 'none';
        flipInner.style.transform = 'rotateY(' + deg + 'deg)';
      }
      if (Math.abs(dx) > 52) {
        if (flipInner) { flipInner.style.transition = ''; flipInner.style.transform = ''; }
        flipOne(swipeFlip.targetIdx);
      }
    }
    // 연속 스와이프: 손가락이 다른 미개봉 카드 위를 지나가면 즉시 촤라락 뒤집기!
    if (swipeFlip.moved && document.elementFromPoint) {
      var over = document.elementFromPoint(e.clientX, e.clientY);
      var card = over && over.closest ? over.closest('[data-gidx]') : null;
      if (card && rootEl.contains(card)) {
        var oIdx = num(card.getAttribute('data-gidx'), -1);
        if (oIdx >= 0 && oIdx !== swipeFlip.targetIdx && reveal && reveal.items[oIdx] && !reveal.items[oIdx].flipped) {
          flipOne(oIdx);
        }
      }
    }
  }
  function onRevealPtrUp() {
    if (!swipeFlip.active) return;
    if (swipeFlip.cardEl) {
      var flipInner = swipeFlip.cardEl.querySelector('.gacha-flip');
      if (flipInner) { flipInner.style.transition = ''; flipInner.style.transform = ''; }
    }
    swipeFlip = { active: false, startX: 0, targetIdx: -1, cardEl: null, moved: false };
  }

  function bindRoot() {
    if (!rootEl || rootEl.__epGachaBound) return;
    rootEl.__epGachaBound = true;
    rootEl.addEventListener('click', onClick);
    rootEl.addEventListener('keydown', onKeyDown);
    rootEl.addEventListener('pointerdown', onRevealPtrDown);
    rootEl.addEventListener('pointermove', onRevealPtrMove);
    window.addEventListener('pointerup', onRevealPtrUp);
    window.addEventListener('pointercancel', onRevealPtrUp);
  }

  /* ============================ 공개 render ============================ */
  function render(container) {
    if (!container) return;
    token++;
    clearTimers();
    clearCutIns();
    if (typeof unsub === 'function') { try { unsub(); } catch (e) {} }
    unsub = null;

    ensureStyles();

    rootEl = container;
    bindRoot();

    view = 'idle';
    reveal = null;
    ripping = false;
    ratesOpen = false;

    draw();

    var st = state();
    if (st && typeof st.onChange === 'function') {
      var myToken = token;
      try {
        var off = st.onChange(function () {
          if (myToken !== token) return;
          if (suppressChange) return;
          if (ripping) return;
          if (!isActiveRoot()) return;
          draw();
        });
        if (typeof off === 'function') unsub = off;
      } catch (e) {}
    }
  }

  window.GameTabs.gacha = { render: render };
})();
