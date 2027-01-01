/* 🃏 엘레멘트 포켓 — tab-deck.js
 * 20장 덱 편집 (Deck Builder)
 * Exposes: window.GameTabs.deck = { render(container) }
 *
 * Features:
 *  - Header: XX / 20장 counter, basic monster check, energy type selector, 자동 완성 / 저장 / 비우기
 *  - Current deck preview strip (tap a card to remove 1 copy)
 *  - Owned card picker grid with kind filter (전체/몬스터/트레이너스) + element filter (전체 + emojis)
 *  - In-deck / max copy counter per card (1 / 2), owned badge
 *  - Save button + auto-save whenever the deck becomes a valid 20-card deck, with toast feedback
 */
(function () {
  'use strict';

  var GameTabs = (window.GameTabs = window.GameTabs || {});
  var STYLE_ID = 'dck-style';

  /* ======================================================================
   *  Helpers
   * ====================================================================== */
  function cfg() { return window.GAME_CONFIG || {}; }
  function elements() { return cfg().ELEMENTS || {}; }
  function rarities() { return cfg().RARITIES || {}; }
  function deckSize() { return Number(cfg().DECK_SIZE) || 20; }
  function maxCopies() { return Number(cfg().MAX_COPIES) || 2; }
  function allCards() { return Array.isArray(window.CARDS) ? window.CARDS : []; }
  function num(v, d) { var n = Number(v); return isFinite(n) ? n : (d || 0); }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      if (c === '&') return '&amp;';
      if (c === '<') return '&lt;';
      if (c === '>') return '&gt;';
      if (c === '"') return '&quot;';
      return '&#39;';
    });
  }
  function audio(name) {
    try { if (window.GameAudio && typeof window.GameAudio.play === 'function') window.GameAudio.play(name); } catch (e) {}
  }
  function toast(msg) {
    try { if (window.GameUI && typeof window.GameUI.toast === 'function') { window.GameUI.toast(msg); return; } } catch (e) {}
  }
  function switchTab(name) {
    try { if (window.GameUI && typeof window.GameUI.switchTab === 'function') window.GameUI.switchTab(name); } catch (e) {}
  }
  function refreshHeader() {
    try { if (window.GameUI && typeof window.GameUI.refreshHeader === 'function') window.GameUI.refreshHeader(); } catch (e) {}
  }

  /* ======================================================================
   *  즐겨찾기 (공용 헬퍼 · tab-dex.js와 동일 키/구조, 중복 초기화 방지)
   *  localStorage 'ep_favorites_v1' (JSON 카드 id 배열) · window.GameFavorites
   * ====================================================================== */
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
    for (var i = 0; i < fl.length; i++) { if (cardById(fl[i])) n++; }
    return n;
  }
  var HEART_PATH = 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';
  function heartSVG(filled) {
    return filled
      ? '<svg viewBox="0 0 24 24" fill="#ff5b7f" stroke="#ff5b7f" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><path d="' + HEART_PATH + '"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="' + HEART_PATH + '"/></svg>';
  }
  favorites();

  var EL_FALLBACK = {
    fire: { name: '불', emoji: '불', color: '#f97316' },
    water: { name: '물', emoji: '물', color: '#38bdf8' },
    grass: { name: '풀', emoji: '풀', color: '#4ade80' },
    lightning: { name: '번개', emoji: 'E', color: '#facc15' },
    colorless: { name: '무색', emoji: '', color: '#cbd5e1' }
  };
  function elIconHTML(id, size) {
    if (window.CardArt && typeof window.CardArt.elementIcon === 'function') {
      return window.CardArt.elementIcon(id, size || 18);
    }
    return esc(elInfo(id).name || id);
  }

  function elInfo(id) {
    var e = elements()[id] || {};
    var fb = EL_FALLBACK[id] || { name: id || '무색', emoji: '', color: '#cbd5e1' };
    return { id: id, name: e.name || fb.name, emoji: e.emoji || fb.emoji, color: e.color || fb.color };
  }
  function elEmoji(id) { return elInfo(id).emoji; }
  function elColor(id) { return elInfo(id).color; }

  var ENERGY_ELEMENTS = ['fire', 'water', 'grass', 'lightning', 'dark', 'psychic', 'fighting', 'metal', 'dragon', 'fairy'];

  function artHTML(card) {
    if (window.CardArt && typeof window.CardArt.renderArtwork === 'function') {
      try {
        var html = window.CardArt.renderArtwork(card);
        if (html && typeof html === 'string') return html;
      } catch (e) {}
    }
    return '<span class="dck-art-fb">' + elEmoji(card && card.element) + '</span>';
  }

  function cardById(id) {
    if (id == null) return null;
    var GS = window.GameState;
    if (GS && typeof GS.getCardById === 'function') {
      try { var c = GS.getCardById(id); if (c) return c; } catch (e) {}
    }
    var list = allCards();
    for (var i = 0; i < list.length; i++) if (list[i] && list[i].id === id) return list[i];
    return null;
  }
  function ownedCount(id) {
    try {
      if (window.GameState && typeof window.GameState.getCount === 'function') return num(window.GameState.getCount(id), 0);
    } catch (e) {}
    return 0;
  }
  function cardLevel(id) {
    try {
      if (window.GameState && typeof window.GameState.getLevel === 'function') return num(window.GameState.getLevel(id), 1);
    } catch (e) {}
    return 1;
  }

  function kindOf(card) {
    if (!card) return 'unknown';
    var k = String(card.kind || '').toLowerCase();
    if (k === 'item') return 'item';
    if (k === 'supporter') return 'supporter';
    if (k === 'trainer') return 'item';
    if (k === 'monster') return 'monster';
    if (Array.isArray(card.attacks) && card.attacks.length) return 'monster';
    if (card.hp && !card.effectText) return 'monster';
    return 'item';
  }
  function isMonsterCard(card) { return !!card && kindOf(card) === 'monster'; }
  function stageOf(card) {
    if (!card) return 0;
    if (card.stageDisplay) {
      var sd = String(card.stageDisplay);
      var m = sd.match(/(\d+)\s*진화/);
      if (m) return parseInt(m[1], 10) || 1;
    }
    var s = card.stage;
    if (typeof s === 'number' && s > 0) return s;
    var str = String(s == null ? '' : s).toLowerCase();
    var sm = str.match(/^stage\s*(\d+)$/) || str.match(/^(\d+)\s*(?:진화|단계)$/) || str.match(/^(\d+)$/);
    if (sm) {
      var n = parseInt(sm[1], 10);
      if (n > 0) return n;
    }
    if (str === 'basic' || str === '기본' || str === '0') return 0;
    if (card.evolvesFrom) return 1;
    return 0;
  }
  function isBasicCard(card) { return isMonsterCard(card) && stageOf(card) === 0; }

  function stageLabel(card) {
    if (!isMonsterCard(card)) return kindOf(card) === 'supporter' ? '서포터' : '아이템';
    var st = stageOf(card);
    if (st >= 2) return st + '진화';
    if (st === 1) return '1진화';
    return '기본';
  }
  function rarityColor(card) {
    var r = rarities()[card && card.rarity];
    return (r && r.color) || '#94a3b8';
  }
  function rarityLabel(card) {
    return String((card && card.rarity) || 'C');
  }

  var RARITY_RANK = { C: 1, R: 2, SR: 3, UR: 4, CROWN: 5 };
  var EL_ORDER = { fire: 0, water: 1, grass: 2, lightning: 3, dark: 4, psychic: 5, fighting: 6, steel: 7, dragon: 8, fairy: 9, colorless: 10 };

  function sortCards(list) {
    return list.slice().sort(function (a, b) {
      var ka = isMonsterCard(a) ? 0 : 1, kb = isMonsterCard(b) ? 0 : 1;
      if (ka !== kb) return ka - kb;
      if (ka === 0) {
        var sa = stageOf(a), sb = stageOf(b);
        if (sa !== sb) return sa - sb;
      }
      var ra = RARITY_RANK[a.rarity] || 0, rb = RARITY_RANK[b.rarity] || 0;
      if (ra !== rb) return rb - ra;
      var ea = EL_ORDER[a.element] != null ? EL_ORDER[a.element] : 9;
      var eb = EL_ORDER[b.element] != null ? EL_ORDER[b.element] : 9;
      if (ea !== eb) return ea - eb;
      return String(a.name || '').localeCompare(String(b.name || ''), 'ko');
    });
  }

  function dominantEnergy(cards) {
    var counts = {}, best = null, n = 0;
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      if (!c || !isMonsterCard(c) || !c.element || c.element === 'colorless') continue;
      counts[c.element] = (counts[c.element] || 0) + 1;
    }
    for (var k in counts) if (counts[k] > n) { n = counts[k]; best = k; }
    return best;
  }

  function getStoredEnergy() {
    try {
      if (window.GameState && typeof window.GameState.getEnergyType === 'function') {
        var e = window.GameState.getEnergyType();
        if (ENERGY_ELEMENTS.indexOf(e) >= 0) return e;
      }
    } catch (err) {}
    return null;
  }
  function persistEnergy(el) {
    try {
      if (window.GameState && typeof window.GameState.setEnergyType === 'function') window.GameState.setEnergyType(el);
    } catch (e) {}
  }

  /* ======================================================================
   *  Module state
   * ====================================================================== */
  var D = {
    root: null,
    container: null,
    deckIds: [],
    savedIds: [],
    filterKind: 'all',   // all | monster | trainer
    filterEl: 'all',     // all | fire | water | grass | lightning | colorless
    filterFav: false,    // true = 즐겨찾기 카드만
    energy: 'fire',
    autoScope: 'all',        // v1.7 #7: 자동 완성 속성 (all | 11속성)
    renamingSlot: null,      // v1.7 #8: 이름 편집 중인 슬롯 번호
    renameDraft: null,       // 이름 입력 중인 값 (리렌더에도 유지)
    confirmDeleteSlot: null  // v1.7 #8: 삭제 2단계 확인 중인 슬롯 번호
  };

  /* ======================================================================
   *  Deck validation / composition
   * ====================================================================== */
  function validate(ids) {
    var size = deckSize();
    var maxC = maxCopies();
    var counts = {};
    var basics = 0;
    var overCopyName = null, unownedName = null;
    for (var i = 0; i < ids.length; i++) {
      var id = ids[i];
      counts[id] = (counts[id] || 0) + 1;
      var c = cardById(id);
      if (c && isBasicCard(c)) basics++;
    }
    for (var k in counts) {
      var card = cardById(k);
      var nm = card ? card.name : k;
      if (counts[k] > maxC && overCopyName == null) overCopyName = nm;
      var owned = ownedCount(k);
      if (owned > 0 && counts[k] > owned && unownedName == null) unownedName = nm;
      if (owned === 0 && unownedName == null) unownedName = nm;
    }
    var issues = [];
    if (overCopyName != null) issues.push('같은 카드는 최대 ' + maxC + '장까지 넣을 수 있어요 (' + overCopyName + ')');
    if (unownedName != null && overCopyName == null) issues.push('보유 수량보다 많이 넣은 카드가 있어요 (' + unownedName + ')');
    if (basics < 1) issues.push('기본 몬스터가 최소 1장 필요해요');
    if (ids.length < size) issues.push((size - ids.length) + '장 더 넣으면 ' + size + '장 완성이에요');
    if (ids.length > size) issues.push((ids.length - size) + '장 빼야 해요 (' + size + '장까지)');
    return {
      ok: issues.length === 0,
      issues: issues,
      basics: basics,
      total: ids.length,
      counts: counts,
      overCopyName: overCopyName,
      unownedName: unownedName
    };
  }

  function countInDeck(id) {
    var n = 0;
    for (var i = 0; i < D.deckIds.length; i++) if (D.deckIds[i] === id) n++;
    return n;
  }

  function isDirty() {
    if (D.deckIds.length !== D.savedIds.length) return true;
    for (var i = 0; i < D.deckIds.length; i++) if (D.deckIds[i] !== D.savedIds[i]) return true;
    return false;
  }

  /* ======================================================================
   *  v1.7 #7: 속성 1-클릭 자동 완성 엔진
   *    · 보유 카드만 · 같은 카드 최대 maxCopies()장 · 기본 몬스터 최소 1장
   *    · 고른 속성 카드 우선 → 진화 체인(기본→1진화→2진화)이 살아있는 구성
   *    · 기본/1진화/2진화/EX 밸런스 쿼터로 채우고, 부족하면 무색(트레이너 포함)
   *      → 다른 속성의 강한 카드 순으로 20장을 맞춥니다.
   *    · '전체'는 10개 에너지 속성을 각각 구성해 보고 가장 강한 덱의 속성을 자동 선택.
   * ====================================================================== */
  var ELEMENT_SCOPE_IDS = ['fire', 'water', 'grass', 'lightning', 'dark', 'psychic', 'fighting', 'metal', 'dragon', 'fairy', 'colorless'];
  var AUTO_SCOPES = ['all'].concat(ELEMENT_SCOPE_IDS);
  var AUTO_QUOTA = { basic: 11, stage1: 4, stage2: 2, ex: 4 };

  /* 실제 진화 단계 (card.stage 문자열 기준: basic=0, stage1=1, stage2=2) */
  function autoStageOf(card) {
    var s = card && card.stage;
    if (typeof s === 'number') return s >= 2 ? 2 : (s >= 1 ? 1 : 0);
    var str = String(s == null ? '' : s).toLowerCase();
    if (str.indexOf('2') >= 0) return 2;
    if (str.indexOf('1') >= 0) return 1;
    return (card && card.evolvesFrom) ? 1 : 0;
  }
  function atkInfo(card) {
    var maxDmg = 0, bestEff = 0;
    var atks = (card && Array.isArray(card.attacks)) ? card.attacks : [];
    for (var i = 0; i < atks.length; i++) {
      var a = atks[i] || {};
      var dmg = num(a.damage, 0);
      var cost = Array.isArray(a.cost) ? a.cost.length : (typeof a.cost === 'number' ? a.cost : (typeof a.cost === 'string' && a.cost ? 1 : 0));
      if (dmg > maxDmg) maxDmg = dmg;
      if (cost > 0 && dmg / cost > bestEff) bestEff = dmg / cost;
    }
    return { maxDmg: maxDmg, eff: bestEff };
  }
  function rarityRankOf(card) {
    var r = String((card && card.rarity) || 'C').toUpperCase();
    return RARITY_RANK[r] || (r === 'CROWN' ? 5 : 0);
  }
  function cardPower(card) {
    if (!card) return 0;
    if (!isMonsterCard(card)) return 30;
    var a = atkInfo(card);
    return num(card.hp, 0) * 0.45 + a.maxDmg * 0.9 + a.eff * 4 + (card.isEx ? 18 : 0) + rarityRankOf(card) * 3;
  }
  /* 카드 → 진화 전 카드 id 목록 (기본 → 1진화 순) */
  function preChainIds(card, byId) {
    var out = [];
    var cur = card, guard = 0;
    while (cur && cur.evolvesFrom && guard < 6) {
      var pre = byId[cur.evolvesFrom];
      if (!pre) break;
      out.unshift(pre.id);
      cur = pre; guard++;
    }
    return out;
  }
  function ownedCaps() {
    var caps = {};
    var list = allCards();
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (!c || !c.id) continue;
      var own = ownedCount(c.id);
      if (own > 0) caps[c.id] = Math.min(own, maxCopies());
    }
    return caps;
  }

  function buildElementDeck(scopeEl, caps) {
    var size = deckSize();
    var all = allCards();
    var byId = {}, info = {}, cands = [];
    for (var i = 0; i < all.length; i++) {
      var c0 = all[i];
      if (c0 && c0.id) byId[c0.id] = c0;
    }
    // 진화 보너스: 보유 중인 진화 카드가 있는 기본/1진화 카드에 가산점
    var hasOwnedChild = {}, hasOwnedGrand = {};
    for (var p = 0; p < all.length; p++) {
      var ch = all[p];
      if (!ch || !ch.id || !ch.evolvesFrom) continue;
      if (!(caps[ch.id] > 0)) continue;
      hasOwnedChild[ch.evolvesFrom] = true;
      var gp = byId[ch.evolvesFrom];
      if (gp && gp.evolvesFrom) hasOwnedGrand[gp.evolvesFrom] = true;
    }
    for (var k = 0; k < all.length; k++) {
      var card = all[k];
      if (!card || !card.id) continue;
      var lim = caps[card.id] || 0;
      if (lim <= 0) continue;
      var mon = isMonsterCard(card);
      var st = mon ? autoStageOf(card) : -1;
      var same = card.element === scopeEl;
      var col = card.element === 'colorless';
      var tier;
      if (same) {
        if (mon && st === 0) tier = 1000;
        else if (mon && st === 1) tier = 930;
        else if (mon && st >= 2) tier = 900;
        else tier = 780;
      } else if (col) {
        if (mon && st === 0) tier = 640;
        else if (mon && st === 1) tier = 580;
        else if (mon && st >= 2) tier = 540;
        else tier = 500;
      } else {
        if (mon && st === 0) tier = 280;
        else if (mon && st === 1) tier = 250;
        else if (mon && st >= 2) tier = 230;
        else tier = 170;
      }
      var pw = cardPower(card);
      var bonus = 0;
      if (mon && st === 0) {
        if (hasOwnedGrand[card.id]) bonus = 46;
        else if (hasOwnedChild[card.id]) bonus = 30;
      } else if (mon && st === 1 && hasOwnedChild[card.id]) {
        bonus = 26;
      }
      var cand = {
        card: card, id: card.id, limit: lim, mon: mon, stage: st, ex: !!card.isEx,
        power: pw, chain: (mon && st > 0) ? preChainIds(card, byId) : [],
        score: tier + bonus + pw * 0.1
      };
      info[card.id] = cand;
      cands.push(cand);
    }
    cands.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return String(a.id) < String(b.id) ? -1 : (String(a.id) > String(b.id) ? 1 : 0);
    });

    var picked = [], count = {};
    var cat = { basic: 0, stage1: 0, stage2: 0, tr: 0, ex: 0 };
    function room() { return picked.length < size; }
    function addOne(cand) {
      if (!room()) return false;
      var cur = count[cand.id] || 0;
      if (cur >= cand.limit) return false;
      count[cand.id] = cur + 1;
      picked.push(cand.id);
      if (cand.mon) {
        if (cand.stage === 0) cat.basic++;
        else if (cand.stage >= 2) cat.stage2++;
        else cat.stage1++;
      } else cat.tr++;
      if (cand.ex) cat.ex++;
      return true;
    }
    function removeLast() {
      var oid = picked.pop();
      var oi = info[oid];
      if (!oi) return;
      count[oid] = Math.max(0, (count[oid] || 1) - 1);
      if (oi.mon) {
        if (oi.stage === 0) cat.basic = Math.max(0, cat.basic - 1);
        else if (oi.stage >= 2) cat.stage2 = Math.max(0, cat.stage2 - 1);
        else cat.stage1 = Math.max(0, cat.stage1 - 1);
      } else cat.tr = Math.max(0, cat.tr - 1);
      if (oi.ex) cat.ex = Math.max(0, cat.ex - 1);
    }
    function chainAvailable(cand) {
      for (var i2 = 0; i2 < cand.chain.length; i2++) if (!(caps[cand.chain[i2]] > 0)) return false;
      return true;
    }
    function quotaOK(cand) {
      if (cand.ex && cat.ex >= AUTO_QUOTA.ex) return false;
      if (cand.mon) {
        if (cand.stage === 0 && cat.basic >= AUTO_QUOTA.basic) return false;
        if (cand.stage === 1 && cat.stage1 >= AUTO_QUOTA.stage1) return false;
        if (cand.stage >= 2 && cat.stage2 >= AUTO_QUOTA.stage2) return false;
      }
      return true;
    }
    /* 진화 전 카드가 덱에 없으면 먼저 넣어 체인을 살립니다 */
    function ensureChain(cand, strict) {
      for (var i3 = 0; i3 < cand.chain.length; i3++) {
        var pid = cand.chain[i3];
        if ((count[pid] || 0) > 0) continue;
        var pc = info[pid];
        if (!pc) return false;
        if (strict && !quotaOK(pc)) return false;
        if (!addOne(pc)) return false;
      }
      return true;
    }

    // 1차: 밸런스 쿼터 + 살아있는 진화 체인만
    for (var a1 = 0; a1 < cands.length && room(); a1++) {
      var c1 = cands[a1];
      if (c1.mon && c1.stage > 0 && !chainAvailable(c1)) continue;
      while (room() && (count[c1.id] || 0) < c1.limit && quotaOK(c1)) {
        if (c1.mon && c1.stage > 0 && !ensureChain(c1, true)) break;
        if (!addOne(c1)) break;
      }
    }
    // 2차: 쿼터 해제 (진화 체인이 살아있는 카드만)
    for (var a2 = 0; a2 < cands.length && room(); a2++) {
      var c2 = cands[a2];
      if (c2.mon && c2.stage > 0 && !chainAvailable(c2)) continue;
      while (room() && (count[c2.id] || 0) < c2.limit) {
        if (c2.mon && c2.stage > 0 && !ensureChain(c2, false)) break;
        if (!addOne(c2)) break;
      }
    }
    // 3차: 남은 보유 카드로 자리 채우기 (체인 불가 카드도 마지막엔 허용)
    for (var a3 = 0; a3 < cands.length && room(); a3++) {
      var c3 = cands[a3];
      while (room() && (count[c3.id] || 0) < c3.limit) { if (!addOne(c3)) break; }
    }
    // 기본 몬스터 최소 1장 보장
    var hasBasic = false;
    for (var q = 0; q < picked.length; q++) {
      var qc = info[picked[q]];
      if (qc && qc.mon && qc.stage === 0) { hasBasic = true; break; }
    }
    if (!hasBasic) {
      var repl = null;
      for (var r = 0; r < cands.length; r++) if (cands[r].mon && cands[r].stage === 0) { repl = cands[r]; break; }
      if (repl) {
        if (picked.length >= size && picked.length) removeLast();
        if (!addOne(repl)) { picked.push(repl.id); count[repl.id] = 1; }
      }
    }

    var stats = { basic: 0, stage1: 0, stage2: 0, ex: 0, trainer: 0, same: 0, color: 0, other: 0, power: 0 };
    for (var s = 0; s < picked.length; s++) {
      var ic = info[picked[s]];
      if (!ic) continue;
      stats.power += ic.power;
      if (ic.card.element === scopeEl) stats.same++;
      else if (ic.card.element === 'colorless') stats.color++;
      else stats.other++;
      if (ic.mon) {
        if (ic.stage === 0) stats.basic++;
        else if (ic.stage === 1) stats.stage1++;
        else stats.stage2++;
      } else stats.trainer++;
      if (ic.ex) stats.ex++;
    }
    return { ids: picked, scope: scopeEl, stats: stats };
  }

  function buildAutoDeck(scope) {
    var caps = ownedCaps();
    var totalOwned = 0;
    for (var id in caps) if (Object.prototype.hasOwnProperty.call(caps, id)) totalOwned += caps[id];
    if (totalOwned <= 0) return null;
    if (scope !== 'all' && ELEMENT_SCOPE_IDS.indexOf(scope) >= 0) {
      var one = buildElementDeck(scope, caps);
      if (one) one.requested = scope;
      return one;
    }
    // 전체: 10개 에너지 속성을 각각 구성해 보고 가장 강한 덱의 속성을 자동 선택
    //  (장수 → 고른 속성 카드 수(에너지 응집도) → 전투력 순)
    var best = null, bestKey = -1;
    for (var i = 0; i < ENERGY_ELEMENTS.length; i++) {
      var res = buildElementDeck(ENERGY_ELEMENTS[i], caps);
      if (!res || !res.ids.length) continue;
      var key = res.ids.length * 100000 + res.stats.same * 100 + res.stats.power;
      if (key > bestKey) { bestKey = key; best = res; }
    }
    if (best) best.requested = 'all';
    return best;
  }

  /* ======================================================================
   *  Mutations
   * ====================================================================== */
  function afterMutation() {
    var v = validate(D.deckIds);
    if (v.ok) {
      // auto-save as soon as the deck becomes a valid 20-card deck
      saveDeck(true);
      return;
    }
    audio('tap');
    paint();
  }

  function addCard(id) {
    var card = cardById(id);
    if (!card) return;
    var owned = ownedCount(id);
    var cap = Math.min(owned, maxCopies());
    var inDeck = countInDeck(id);
    if (inDeck >= cap) {
      toast(owned < maxCopies() ? '보유 수량(' + owned + '장)을 모두 넣었어요' : '같은 카드는 최대 ' + maxCopies() + '장까지 넣을 수 있어요');
      audio('tap');
      return;
    }
    if (D.deckIds.length >= deckSize()) {
      toast('덱은 ' + deckSize() + '장까지예요! 먼저 한 장을 빼 주세요');
      audio('tap');
      return;
    }
    D.deckIds.push(id);
    afterMutation();
  }

  function removeCard(id) {
    var i = D.deckIds.lastIndexOf(id);
    if (i < 0) return;
    D.deckIds.splice(i, 1);
    afterMutation();
  }

  function clearDeck() {
    if (!D.deckIds.length) { toast('덱이 이미 비어 있어요'); return; }
    D.deckIds = [];
    audio('tap');
    toast('덱을 비웠어요. 카드를 탭해 다시 채워보세요!');
    paint();
  }

  function saveDeck(auto, quiet) {
    var v = validate(D.deckIds);
    if (!v.ok) {
      toast(v.issues[0] || '덱을 20장으로 완성해 주세요');
      audio('tap');
      paint();
      return false;
    }
    var res = null;
    try {
      if (window.GameState && typeof window.GameState.setDeck === 'function') res = window.GameState.setDeck(D.deckIds.slice());
    } catch (e) { res = null; }
    if (res && res.ok === false) {
      toast(res.reason || '덱 저장에 실패했어요. 다시 확인해 주세요');
      audio('tap');
      paint();
      return false;
    }
    D.savedIds = D.deckIds.slice();
    audio('coin');
    if (!quiet) toast(auto ? '20장 완성! 덱이 자동 저장됐어요 ' : '20장 완성! 덱이 저장됐어요 ');
    refreshHeader();
    paint();
    return true;
  }

  function autoSummaryText(reqScope, res, v) {
    var size = deckSize();
    var st = res.stats || {};
    var n = res.ids.length;
    var elName = elInfo(res.scope).name;
    if (n < size) {
      return '자동 완성 ' + n + '/' + size + '장 · ' + (st.same > 0 ? (elName + ' 카드가 부족해요') : '보유 카드가 부족해요') + '!';
    }
    if (v && !v.ok) {
      return '자동 완성 실패 · ' + (v.issues[0] || '덱을 확인해 주세요');
    }
    var parts = [];
    if (st.basic) parts.push('기본 ' + st.basic);
    if (st.stage1) parts.push('1진화 ' + st.stage1);
    if (st.stage2) parts.push('2진화 ' + st.stage2);
    if (st.trainer) parts.push('트레이너 ' + st.trainer);
    var body = parts.join(' · ');
    if (st.ex) body += ' (EX ' + st.ex + ')';
    var head;
    if (reqScope === 'all') head = st.same > 0 ? ('전체 자동 완성 → ' + elName + ' 덱!') : '전체 자동 완성!';
    else if (st.same > 0) head = elName + ' 자동 완성!';
    else head = elName + ' 카드가 없어 보유 카드로 완성!';
    return head + ' ' + body;
  }

  function autoBuildScope(scope) {
    if (AUTO_SCOPES.indexOf(scope) < 0) scope = D.autoScope || 'all';
    if (AUTO_SCOPES.indexOf(scope) < 0) scope = 'all';
    var res = null;
    try { res = buildAutoDeck(scope); } catch (e) { res = null; }
    if (!res || !res.ids || !res.ids.length) {
      toast('자동 완성할 보유 카드가 없어요. 가챠에서 카드를 모아보세요!');
      audio('tap');
      return;
    }
    var ids = res.ids.slice();
    var cards = [];
    for (var i = 0; i < ids.length; i++) { var c = cardById(ids[i]); if (c) cards.push(c); }
    // 에너지 타입: 고른 속성이 덱 중심이면 그 속성, 아니면 덱 다수 속성
    var pickEl = res.scope;
    var energyEl = null;
    if (ENERGY_ELEMENTS.indexOf(pickEl) >= 0 && res.stats && res.stats.same > 0) energyEl = pickEl;
    else {
      var dom = dominantEnergy(cards);
      if (dom && ENERGY_ELEMENTS.indexOf(dom) >= 0) energyEl = dom;
    }
    if (!energyEl && ENERGY_ELEMENTS.indexOf(pickEl) >= 0) energyEl = pickEl;
    if (energyEl && getStoredEnergy() !== energyEl) { D.energy = energyEl; persistEnergy(energyEl); }
    else if (energyEl) D.energy = energyEl;

    D.deckIds = ids;
    D.renamingSlot = null; D.renameDraft = null; D.confirmDeleteSlot = null;
    var v = validate(D.deckIds);
    var summary = autoSummaryText(scope, res, v);
    if (v.ok) {
      saveDeck(true, true);  // 자동 저장(토스트는 아래 요약 한 번만)
      toast(summary);
    } else {
      audio('tap');
      toast(summary);
      paint();
    }
  }

  function setEnergy(el) {
    if (ENERGY_ELEMENTS.indexOf(el) < 0) return;
    D.energy = el;
    persistEnergy(el);
    audio('tap');
    toast('에너지 타입: ' + elEmoji(el) + ' ' + elInfo(el).name + ' 덱');
    paint();
  }

  /* ======================================================================
   *  v1.6.25: 원클릭 추천 덱 (속성별 6종 + 화폐둥)
   *    · 보유 카드만 사용 (보유 수량·최대 2장 엄수)
   *    · 기본 몬스터(얼굴 합성 카드) 최소 1장 100% 보장
   * ====================================================================== */
  var RECO_ELEMENTS = [
    { id: 'fire', label: '불', emoji: '🔥' },
    { id: 'water', label: '물', emoji: '💧' },
    { id: 'grass', label: '풀', emoji: '🌿' },
    { id: 'lightning', label: '번개', emoji: '⚡' },
    { id: 'dark', label: '어둠', emoji: '🌙' },
    { id: 'psychic', label: '초능력', emoji: '🔮' },
    { id: 'currency', label: '화폐둥', emoji: '💰' }
  ];

  function isCurrencyDuck(card) {
    return !!card && /^custom_\d+$/.test(String(card.id || ''));
  }

  function rarityScore(card) {
    var r = String(card && card.rarity || 'C').toUpperCase();
    if (r === 'CROWN') return 40;
    if (r === 'UR') return 30;
    if (r === 'SR') return 20;
    if (r === 'R') return 10;
    return 0;
  }

  function buildRecommendedIds(kind) {
    var size = deckSize();
    var maxC = maxCopies();
    var list = allCards();
    var pool = [];
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (!c || !c.id) continue;
      var own = ownedCount(c.id);
      if (own <= 0) continue;
      var limit = Math.min(own, maxC);
      var score = 0;
      var mon = isMonsterCard(c);
      var basic = isBasicCard(c);
      if (kind === 'currency') {
        if (isCurrencyDuck(c)) score = basic ? 1200 : 1000;
        else if (basic) score = 400;
        else if (mon) score = 120 + rarityScore(c);
        else score = 80;
      } else {
        var sameEl = mon && c.element === kind;
        if (sameEl && basic) score = 1000;
        else if (sameEl) score = 850;
        else if (basic) score = 400;
        else if (!mon) score = 300;
        else score = 150 + rarityScore(c);
      }
      pool.push({ card: c, score: score, limit: limit, idx: i });
    }
    pool.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return a.idx - b.idx;
    });
    var picked = [];
    var counts = {};
    function take(item) {
      if (picked.length >= size) return false;
      var cur = counts[item.card.id] || 0;
      if (cur >= item.limit) return false;
      counts[item.card.id] = cur + 1;
      picked.push(item.card.id);
      return true;
    }
    // 1) 먼저 기본 몬스터를 1장 확보 (얼굴 합성/기본 카드 보장)
    for (var b = 0; b < pool.length; b++) {
      if (isBasicCard(pool[b].card)) { take(pool[b]); break; }
    }
    // 2) 점수순으로 20장 채우기
    for (var p = 0; p < pool.length && picked.length < size; p++) {
      var it = pool[p];
      while (picked.length < size && take(it)) { /* 반복 */ }
    }
    // 3) 혹시 기본 몬스터가 빠졌으면 마지막 1장을 기본 몬스터로 교체
    var hasBasic = false;
    for (var q = 0; q < picked.length; q++) {
      if (isBasicCard(cardById(picked[q]))) { hasBasic = true; break; }
    }
    if (!hasBasic) {
      for (var r = 0; r < pool.length; r++) {
        if (isBasicCard(pool[r].card)) {
          if (picked.length) picked[picked.length - 1] = pool[r].card.id;
          else picked.push(pool[r].card.id);
          break;
        }
      }
    }
    return picked.length === size ? picked : null;
  }

  function applyRecommendedDeck(kind) {
    var reco = null;
    for (var i = 0; i < RECO_ELEMENTS.length; i++) if (RECO_ELEMENTS[i].id === kind) reco = RECO_ELEMENTS[i];
    if (!reco) return;
    var ids = buildRecommendedIds(kind);
    if (!ids) {
      toast('추천 덱을 만들 카드가 부족해요. 가챠에서 카드를 더 모아 보세요!');
      audio('tap');
      return;
    }
    if (kind !== 'currency' && ENERGY_ELEMENTS.indexOf(kind) >= 0) {
      D.energy = kind;
      persistEnergy(kind);
    }
    D.deckIds = ids.slice();
    if (!validate(D.deckIds).ok) {
      toast('추천 덱 검증에 실패했어요. 잠시 후 다시 시도해 주세요.');
      audio('tap');
      paint();
      return;
    }
    saveDeck(true, true);
    toast(reco.emoji + ' ' + reco.label + ' 추천 덱 적용 완료! (보유 카드 우선 · 기본 몬스터 보장)');
  }

  /* ======================================================================
   *  v1.7 #8: 저장된 덱 슬롯 미리보기 · 이름 변경 · 삭제
   *    localStorage 'ep_local_deck_slots_v1' — features.js / tab-battle.js 와 동일 스키마
   *    [{ slot: 1~20, name: '슬롯 이름', deck: [cardId...], updatedAt: unixSec }]
   * ====================================================================== */
  var SLOTS_KEY = 'ep_local_deck_slots_v1';
  var SLOT_NAME_MAX = 20;

  function readSlotRecords() {
    try {
      var raw = window.localStorage ? window.localStorage.getItem(SLOTS_KEY) : null;
      if (!raw) return [];
      var arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function writeSlotRecords(list) {
    try {
      if (window.localStorage) { window.localStorage.setItem(SLOTS_KEY, JSON.stringify(list)); return true; }
    } catch (e) {}
    return false;
  }
  function slotDeckOf(rec) {
    if (!rec || typeof rec !== 'object') return [];
    if (Array.isArray(rec.deck)) return rec.deck;
    if (Array.isArray(rec.cards)) return rec.cards;
    return [];
  }
  function slotNoOf(rec, idx) {
    var n = Number(rec && rec.slot);
    return (isFinite(n) && n > 0) ? Math.floor(n) : (idx + 1);
  }
  function slotNameOf(rec, slot) {
    var n = rec && rec.name != null ? String(rec.name).replace(/\s+/g, ' ').trim() : '';
    return n ? n.slice(0, SLOT_NAME_MAX) : ((slot || 1) + '번 덱');
  }
  function findSlotIndex(list, slot) {
    for (var i = 0; i < list.length; i++) if (slotNoOf(list[i], i) === Number(slot)) return i;
    return -1;
  }
  function slotListForDisplay() {
    var raw = readSlotRecords(), out = [];
    for (var i = 0; i < raw.length; i++) {
      var rec = raw[i];
      if (!rec || typeof rec !== 'object') continue;
      var deck = slotDeckOf(rec);
      if (!deck.length) continue;
      var slot = slotNoOf(rec, i);
      out.push({ slot: slot, name: slotNameOf(rec, slot), deck: deck, updatedAt: Number(rec.updatedAt) || 0 });
    }
    out.sort(function (a, b) { return a.slot - b.slot; });
    return out;
  }
  function currentRenameValue() {
    var v = D.renameDraft;
    try {
      var inp = (D.root && D.root.querySelector) ? D.root.querySelector('[data-role="slot-name-input"]') : null;
      if (inp && inp.value != null) v = inp.value;
    } catch (e) {}
    return v == null ? '' : String(v);
  }

  function renameSlot(slot, value) {
    slot = Number(slot);
    var list = readSlotRecords();
    var idx = findSlotIndex(list, slot);
    D.renamingSlot = null; D.renameDraft = null;
    if (idx < 0) { toast('슬롯을 찾을 수 없어요'); paint(); return false; }
    var rec = list[idx];
    var name = String(value == null ? '' : value).replace(/\s+/g, ' ').trim().slice(0, SLOT_NAME_MAX);
    if (!name) name = (slotNoOf(rec, idx) + '번 덱');
    if (name === slotNameOf(rec, slot) && rec.name != null) { audio('tap'); paint(); return true; }
    rec.name = name;
    rec.updatedAt = Math.floor(Date.now() / 1000);
    var ok = writeSlotRecords(list);
    audio('tap');
    toast(ok ? ('덱 이름을 "' + name + '"(으)로 바꿨어요') : '이름을 저장하지 못했어요');
    paint();
    return ok;
  }

  function deleteSlot(slot) {
    slot = Number(slot);
    var list = readSlotRecords();
    var idx = findSlotIndex(list, slot);
    D.confirmDeleteSlot = null;
    if (idx < 0) { toast('이미 없는 슬롯이에요'); paint(); return false; }
    var nm = slotNameOf(list[idx], slot);
    list.splice(idx, 1);
    var ok = writeSlotRecords(list);
    if (D.renamingSlot === slot) { D.renamingSlot = null; D.renameDraft = null; }
    audio('tap');
    toast(ok ? (slot + '번 슬롯 "' + nm + '" 삭제했어요') : '삭제하지 못했어요');
    paint();
    return ok;
  }

  function loadSlot(slot) {
    slot = Number(slot);
    var list = readSlotRecords();
    var idx = findSlotIndex(list, slot);
    if (idx < 0) { toast('슬롯을 찾을 수 없어요'); return; }
    var deck = slotDeckOf(list[idx]).slice();
    if (!deck.length) { toast('빈 슬롯이에요'); return; }
    var nm = slotNameOf(list[idx], slot);
    D.renamingSlot = null; D.renameDraft = null; D.confirmDeleteSlot = null;
    D.deckIds = deck;
    var v = validate(D.deckIds);
    if (v.ok) {
      var cards = [];
      for (var i = 0; i < deck.length; i++) { var c = cardById(deck[i]); if (c) cards.push(c); }
      var de = dominantEnergy(cards);
      if (de && ENERGY_ELEMENTS.indexOf(de) >= 0) { D.energy = de; persistEnergy(de); }
      saveDeck(true, true);
      toast(slot + '번 덱 "' + nm + '" 불러왔어요! 20장 완성!');
      paint();
    } else {
      audio('tap');
      toast('"' + nm + '" 불러옴 · ' + (v.issues[0] || '덱을 확인해 주세요'));
      paint();
    }
  }

  function slotMetaText(item) {
    var deck = item.deck, basics = 0;
    var els = {}, bestEl = null, bn = 0;
    for (var i = 0; i < deck.length; i++) {
      var c = cardById(deck[i]);
      if (!c) continue;
      if (isBasicCard(c)) basics++;
      if (isMonsterCard(c) && c.element && c.element !== 'colorless') els[c.element] = (els[c.element] || 0) + 1;
    }
    for (var k in els) if (els[k] > bn) { bn = els[k]; bestEl = k; }
    var parts = [deck.length + '장'];
    if (basics) parts.push('기본 ' + basics);
    if (bestEl) parts.push(elInfo(bestEl).name + ' 중심');
    return parts.join(' · ');
  }

  /* 대표 카드: 덱에서 가장 강한 몬스터(EX·레어 가산) → 몬스터가 없으면 첫 카드 */
  function slotLeadCard(deck) {
    var best = null, bestScore = -1, first = null;
    for (var i = 0; i < deck.length; i++) {
      var c = cardById(deck[i]);
      if (!c) continue;
      if (!first) first = c;
      if (!isMonsterCard(c)) continue;
      var sc = cardPower(c) + (c.isEx ? 30 : 0) + rarityRankOf(c) * 10;
      if (sc > bestScore) { bestScore = sc; best = c; }
    }
    return best || first;
  }

  function slotCardHTML(item) {
    var slot = item.slot;
    var renaming = D.renamingSlot === slot;
    var confirming = D.confirmDeleteSlot === slot;
    var lead = slotLeadCard(item.deck);
    var rc = lead ? rarityColor(lead) : '#94a3b8';
    var noTxt = slot < 10 ? '0' + slot : String(slot);
    var nameVal = (renaming && D.renameDraft != null) ? D.renameDraft : item.name;
    var h = '<div class="dck-slot' + (confirming ? ' is-confirm' : '') + '" data-slot="' + slot + '">' +
      '<button type="button" class="dck-slot-lead" data-act="load-slot" data-slot="' + slot + '" style="border-color:' + rc + '" aria-label="' + esc(item.name) + ' 덱 불러오기" title="' + esc(item.name) + ' 불러오기">' +
        '<span class="dck-slot-art">' + (lead ? artHTML(lead) : '<span class="dck-art-fb">?</span>') + '</span>' +
        '<span class="dck-slot-no">' + noTxt + '</span>' +
      '</button>' +
      '<div class="dck-slot-body">';
    if (renaming) {
      h += '<div class="dck-slot-rename">' +
        '<input class="dck-slot-input" type="text" maxlength="' + SLOT_NAME_MAX + '" data-role="slot-name-input" data-slot="' + slot + '" value="' + esc(nameVal) + '" placeholder="' + slot + '번 덱" aria-label="' + slot + '번 덱 새 이름" autocomplete="off" enterkeyhint="done">' +
        '<button type="button" class="dck-slot-btn dck-slot-btn--ok" data-act="confirm-rename" data-slot="' + slot + '">확인</button>' +
        '<button type="button" class="dck-slot-btn" data-act="cancel-rename" data-slot="' + slot + '">취소</button>' +
        '</div>';
    } else {
      h += '<div class="dck-slot-name">' + esc(item.name) + '</div>';
    }
    h += '<div class="dck-slot-meta">' + esc(slotMetaText(item)) + '</div>';
    if (!renaming) {
      if (confirming) {
        h += '<div class="dck-slot-acts">' +
          '<button type="button" class="dck-slot-btn dck-slot-btn--danger" data-act="confirm-delete-slot" data-slot="' + slot + '">진짜 삭제</button>' +
          '<button type="button" class="dck-slot-btn" data-act="cancel-delete-slot" data-slot="' + slot + '">취소</button>' +
          '</div>';
      } else {
        h += '<div class="dck-slot-acts">' +
          '<button type="button" class="dck-slot-btn dck-slot-btn--load" data-act="load-slot" data-slot="' + slot + '">불러오기</button>' +
          '<button type="button" class="dck-slot-btn" data-act="start-rename-slot" data-slot="' + slot + '">이름</button>' +
          '<button type="button" class="dck-slot-btn dck-slot-btn--danger-ghost" data-act="ask-delete-slot" data-slot="' + slot + '">삭제</button>' +
          '</div>';
      }
    }
    h += '</div></div>';
    return h;
  }

  function slotsSecHTML() {
    var items = slotListForDisplay();
    var h = '<div class="dck-slots-sec">' +
      '<div class="dck-sec-title">내 덱 슬롯 <span class="dck-sec-sub">' + (items.length ? (items.length + '개 저장됨 · 대표 카드 · 이름 · 삭제') : '아직 저장된 슬롯이 없어요') + '</span></div>';
    if (!items.length) {
      h += '<div class="dck-slots-empty">저장된 덱 슬롯이 없어요.<br>위쪽 <b>덱 슬롯</b> 메뉴에서 현재 덱을 슬롯에 저장하면, 여기에 대표 카드와 함께 나타나요!</div>';
      h += '</div>';
      return h;
    }
    h += '<div class="dck-slots">';
    for (var i = 0; i < items.length; i++) h += slotCardHTML(items[i]);
    h += '</div></div>';
    return h;
  }

  /* ======================================================================
   *  Rendering
   * ====================================================================== */
  function filterOwnedCards() {
    var out = [];
    var list = allCards();
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (!c) continue;
      if (ownedCount(c.id) <= 0) continue;
      var k = kindOf(c);
      if (D.filterKind === 'monster' && k !== 'monster') continue;
      if (D.filterKind === 'trainer' && k === 'monster') continue;
      if (D.filterEl !== 'all' && c.element !== D.filterEl) continue;
      if (D.filterFav && !favHas(c.id)) continue;
      out.push(c);
    }
    return sortCards(out);
  }

  function headerHTML(v) {
    var size = deckSize();
    var pct = Math.min(100, Math.round(D.deckIds.length / size * 100));
    var full = D.deckIds.length === size;
    var dirty = isDirty();

    var elBtns = '';
    for (var i = 0; i < ENERGY_ELEMENTS.length; i++) {
      var el = ENERGY_ELEMENTS[i];
      var info = elInfo(el);
      var on = D.energy === el;
      elBtns += '<button type="button" class="dck-elbtn' + (on ? ' is-on' : '') + '" data-act="set-energy" data-el="' + el + '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="' + esc(info.name) + ' 에너지" title="' + esc(info.name) + '">' + elIconHTML(el, 20) + '</button>';
    }

    var statusCls, statusTxt;
    if (v.ok) {
      statusCls = 'is-ok';
      statusTxt = dirty ? '20장 준비 완료! 저장 버튼을 눌러 적용하세요.' : '20장 완성! 저장된 덱으로 바로 배틀할 수 있어요 ';
    } else {
      statusCls = 'is-warn';
      statusTxt = '!️ ' + (v.issues[0] || '덱을 완성해 주세요');
      if (v.issues.length > 1) statusTxt += ' · ' + v.issues[1];
    }

    var saveCls = 'dck-btn dck-btn--save';
    var saveLabel = ' 저장';
    if (v.ok && dirty) { saveCls += ' is-ready'; saveLabel = ' 저장'; }
    else if (v.ok && !dirty) { saveCls += ' is-saved'; saveLabel = ' 저장됨'; }

    return '<div class="dck-head">' +
      '<div class="dck-head-top">' +
        '<div class="dck-countbox">' +
          '<div class="dck-count"><b class="dck-count-num' + (full ? ' is-full' : '') + '">' + D.deckIds.length + '</b><span>/ ' + size + '장</span></div>' +
          '<div class="dck-progress"><i class="' + (full ? 'is-full' : '') + '" style="width:' + pct + '%"></i></div>' +
        '</div>' +
        '<div class="dck-badges">' +
          '<span class="dck-badge ' + (v.basics > 0 ? 'ok' : 'bad') + '">기본 몬스터 ' + v.basics + '장 ' + (v.basics > 0 ? '' : '필요') + '</span>' +
          '<span class="dck-badge ' + (v.ok ? 'ok' : 'bad') + '">' + D.deckIds.length + '/' + size + (v.ok ? ' 완성 ' : '') + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="dck-energy-row">' +
        '<span class="dck-energy-label">E 에너지 타입</span>' +
        '<div class="dck-energy-opts">' + elBtns + '</div>' +
      '</div>' +
      '<div class="dck-statusline ' + statusCls + '">' + esc(statusTxt) + '</div>' +
      autoBarHTML() +
      '<div class="dck-btnrow">' +
        '<button type="button" class="' + saveCls + '" data-act="save-deck">' + saveLabel + '</button>' +
        '<button type="button" class="dck-btn dck-btn--clear" data-act="clear-deck" aria-label="덱 비우기">비우기</button>' +
      '</div>' +
      '</div>';
  }

  /* v1.7 #7: 속성 선택 1-클릭 자동 완성 바 (전체 + 11속성 + 화폐둥 퀵칩) */
  function autoBarHTML() {
    var opts = '';
    for (var i = 0; i < AUTO_SCOPES.length; i++) {
      var id = AUTO_SCOPES[i];
      var label = id === 'all' ? '전체 (최적 속성 자동)' : elInfo(id).name;
      opts += '<option value="' + id + '"' + (D.autoScope === id ? ' selected' : '') + '>' + esc(label) + '</option>';
    }
    var cur = null;
    for (var j = 0; j < RECO_ELEMENTS.length; j++) if (RECO_ELEMENTS[j].id === 'currency') cur = RECO_ELEMENTS[j];
    var curLabel = cur ? (cur.emoji + ' ' + cur.label) : '화폐둥';
    return '<div class="dck-auto-bar" role="group" aria-label="속성별 덱 자동 완성">' +
      '<div class="dck-auto-head">' +
        '<span class="dck-auto-label">자동 완성 <em>속성 고르고 20장 뚝딱!</em></span>' +
        '<button type="button" class="dck-auto-cur" data-act="reco-deck" data-kind="currency" aria-label="화폐둥 추천 덱 자동 완성" title="화폐둥 추천 덱">' + esc(curLabel) + '</button>' +
      '</div>' +
      '<div class="dck-auto-row">' +
        '<select class="dck-auto-select" data-role="auto-el" aria-label="자동 완성할 덱 속성">' + opts + '</select>' +
        '<button type="button" class="dck-auto-go" data-act="auto-build-scope">자동 완성</button>' +
      '</div>' +
      '</div>';
  }

  function stripHTML() {
    if (!D.deckIds.length) {
      return '<div class="dck-empty-strip">아직 덱이 비어 있어요.<br>아래 <b>보유 카드</b>에서 카드를 탭해 덱에 추가하세요!</div>';
    }
    // group by id preserving first appearance order
    var order = [], counts = {};
    for (var i = 0; i < D.deckIds.length; i++) {
      var id = D.deckIds[i];
      if (!counts[id]) { counts[id] = 0; order.push(id); }
      counts[id]++;
    }
    var html = '';
    for (var k = 0; k < order.length; k++) {
      var cid = order[k];
      var card = cardById(cid);
      if (!card) continue;
      html += '<button type="button" class="dck-chip" data-act="remove-card" data-id="' + esc(cid) + '" aria-label="' + esc(card.name) + ' 1장 빼기">' +
        '<span class="dck-chip-art">' + artHTML(card) + '</span>' +
        '<span class="dck-chip-name">' + esc(card.name) + '</span>' +
        '<span class="dck-chip-count">×' + counts[cid] + '</span>' +
        '<span class="dck-chip-x" aria-hidden="true">−</span>' +
        '</button>';
    }
    return html;
  }

  function filtersHTML() {
    var kinds = [
      { id: 'all', label: '전체' },
      { id: 'monster', label: '몬스터' },
      { id: 'trainer', label: '트레이너스' }
    ];
    var seg = '';
    for (var i = 0; i < kinds.length; i++) {
      var on = D.filterKind === kinds[i].id;
      seg += '<button type="button" class="dck-segbtn' + (on ? ' is-on' : '') + '" data-act="filter-kind" data-kind="' + kinds[i].id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + kinds[i].label + '</button>';
    }
    var els = [
      { id: 'all', label: '전체' },
      { id: 'fire', label: '불' },
      { id: 'water', label: '물' },
      { id: 'grass', label: '풀' },
      { id: 'lightning', label: '번개' },
      { id: 'dark', label: '어둠' },
      { id: 'psychic', label: '초능력' },
      { id: 'fighting', label: '격투' },
      { id: 'metal', label: '강철' },
      { id: 'dragon', label: '드래곤' },
      { id: 'fairy', label: '페어리' },
      { id: 'colorless', label: '무색' }
    ];
    var favOn = !!D.filterFav;
    var chips = '<button type="button" class="dck-elchip dck-favchip' + (favOn ? ' is-on' : '') + '" data-act="filter-fav" aria-pressed="' + (favOn ? 'true' : 'false') + '" aria-label="즐겨찾기한 카드만 보기" title="즐겨찾기">' +
      heartSVG(favOn) + '<span>즐겨찾기</span><small>' + favValidCount() + '</small>' +
      '</button>';
    for (var j = 0; j < els.length; j++) {
      var onEl = D.filterEl === els[j].id;
      var aria = els[j].id === 'all' ? '전체 속성' : elInfo(els[j].id).name + ' 속성';
      var chipInner = els[j].id === 'all' ? '전체' : (elIconHTML(els[j].id, 13) + '<span>' + els[j].label + '</span>');
      chips += '<button type="button" class="dck-elchip' + (onEl ? ' is-on' : '') + '" data-act="filter-el" data-el="' + els[j].id + '" aria-pressed="' + (onEl ? 'true' : 'false') + '" aria-label="' + esc(aria) + '">' + chipInner + '</button>';
    }
    return '<div class="dck-filters">' +
      '<div class="dck-seg" role="group" aria-label="카드 종류 필터">' + seg + '</div>' +
      '<div class="dck-elrow" role="group" aria-label="속성 · 즐겨찾기 필터">' + chips + '</div>' +
      '</div>';
  }

  function cardTileHTML(card) {
    var id = card.id;
    var owned = ownedCount(id);
    var cap = Math.min(owned, maxCopies());
    var inDeck = countInDeck(id);
    var maxed = inDeck >= cap;
    var isMonster = isMonsterCard(card);
    var el = elInfo(card.element);
    var rc = rarityColor(card);
    var lvl = isMonster ? cardLevel(id) : 0;

    var hpTxt = isMonster
      ? ('️ ' + num(card.hp, 0) + (lvl > 1 ? ' <i class="dck-lv">Lv.' + lvl + '</i>' : ''))
      : (esc(card.effectText || (stageLabel(card) + ' 카드')));
    var cntCls = 'dck-cnt' + (maxed ? ' is-max' : (inDeck > 0 ? ' is-on' : ''));
    var cntTxt = maxed ? (' ' + inDeck + '/' + cap) : (inDeck + '/' + cap);
    var fav = favHas(id);

    // 하트 버튼(중첩 버튼 불가)을 위해 타일은 div role="button" 으로 두고,
    // 타일 탭은 덱 추가, 하트 탭은 즐겨찾기 토글로 동작한다.
    return '<div class="dck-card' + (inDeck > 0 ? ' is-added' : '') + (maxed ? ' is-maxed' : '') + (fav ? ' is-fav' : '') + '" role="button" tabindex="0" data-act="add-card" data-id="' + esc(id) + '" aria-label="' + esc(card.name) + ' 덱에 추가 (' + inDeck + '/' + cap + ')">' +
      '<span class="dck-card-art" style="border-color:' + rc + ';background:linear-gradient(160deg,' + el.color + '26,rgba(11,16,32,.6) 70%)">' +
        artHTML(card) +
        '<span class="dck-card-rar" style="color:' + rc + '">' + esc(rarityLabel(card)) + '</span>' +
        (card.isEx ? '<span class="dck-card-ex">EX</span>' : '') +
        '<span class="dck-card-stage">' + esc(stageLabel(card)) + '</span>' +
        '<span class="dck-card-owned">보유 ' + owned + '</span>' +
      '</span>' +
      '<button type="button" class="dck-fav' + (fav ? ' is-on' : '') + '" data-act="toggle-fav" data-id="' + esc(id) + '" aria-pressed="' + (fav ? 'true' : 'false') + '" aria-label="' + esc(card.name + (fav ? ' 즐겨찾기 해제' : ' 즐겨찾기 추가')) + '" title="' + (fav ? '즐겨찾기 해제' : '즐겨찾기') + '">' + heartSVG(fav) + '</button>' +
      '<span class="dck-card-name">' + esc(card.name) + '</span>' +
      '<span class="dck-card-meta">' +
        '<span class="dck-hp">' + hpTxt + '</span>' +
        '<span class="' + cntCls + '">' + cntTxt + '</span>' +
      '</span>' +
      '</div>';
  }

  function gridHTML() {
    var totalOwned = 0;
    var list = allCards();
    for (var t = 0; t < list.length; t++) if (list[t] && ownedCount(list[t].id) > 0) totalOwned++;
    if (totalOwned === 0) {
      return '<div class="dck-grid-empty">아직 보유한 카드가 없어요.<br>가챠에서 팩을 열어 카드를 모아보세요!' +
        '<br><button type="button" class="dck-gotobtn" data-act="goto-gacha"> 가챠로 가기</button></div>';
    }
    var filtered = filterOwnedCards();
    if (!filtered.length) {
      return '<div class="dck-grid-empty">조건에 맞는 보유 카드가 없어요.<br>필터를 바꿔보세요!</div>';
    }
    var html = '';
    for (var i = 0; i < filtered.length; i++) html += cardTileHTML(filtered[i]);
    return html;
  }

  function paint() {
    if (!D.root) return;
    var oldStrip = D.root.querySelector ? D.root.querySelector('.dck-strip') : null;
    var sl = oldStrip ? oldStrip.scrollLeft : 0;

    var v = validate(D.deckIds);
    var filteredCount = 0;
    var all = allCards();
    for (var i = 0; i < all.length; i++) {
      if (!all[i] || ownedCount(all[i].id) <= 0) continue;
      var k = kindOf(all[i]);
      if (D.filterKind === 'monster' && k !== 'monster') continue;
      if (D.filterKind === 'trainer' && k === 'monster') continue;
      if (D.filterEl !== 'all' && all[i].element !== D.filterEl) continue;
      if (D.filterFav && !favHas(all[i].id)) continue;
      filteredCount++;
    }

    D.root.innerHTML =
      '<div class="dck-wrap">' +
        headerHTML(v) +
        '<div class="dck-strip-sec">' +
          '<div class="dck-sec-title">현재 덱 <span class="dck-sec-sub">카드를 탭하면 1장씩 빠져요</span></div>' +
          '<div class="dck-strip">' + stripHTML() + '</div>' +
        '</div>' +
        slotsSecHTML() +
        '<div class="dck-strip-sec">' +
          '<div class="dck-sec-title">보유 카드 <span class="dck-sec-sub">' + filteredCount + '종 · 탭해서 덱에 추가</span></div>' +
          filtersHTML() +
          '<div class="dck-grid">' + gridHTML() + '</div>' +
        '</div>' +
        '<p class="dck-footnote"> 덱은 정확히 ' + deckSize() + '장 · 같은 카드는 최대 ' + maxCopies() + '장 · 기본 몬스터 최소 1장이 필요해요. 배틀에서는 선택한 속성의 에너지가 매 턴 생성돼요.</p>' +
      '</div>';

    if (sl) {
      var ns = D.root.querySelector ? D.root.querySelector('.dck-strip') : null;
      if (ns) ns.scrollLeft = sl;
    }
    // 이름 편집 중이면 입력칸으로 포커스 + 전체 선택
    if (D.renamingSlot != null && D.root.querySelector) {
      try {
        var inp = D.root.querySelector('[data-role="slot-name-input"]');
        if (inp && typeof inp.focus === 'function') {
          inp.focus();
          if (typeof inp.select === 'function') inp.select();
        }
      } catch (e) {}
    }
  }

  /* ======================================================================
   *  Events
   * ====================================================================== */
  function toggleFavorite(id) {
    if (id == null) return;
    var card = cardById(id);
    var now = favToggle(id);
    audio('tap');
    toast(((card ? card.name : '카드')) + (now ? ' 즐겨찾기 추가!' : ' 즐겨찾기 해제'));
    // 즐겨찾기 필터가 켜져 있으면 해제한 카드가 즉시 목록에서 빠지도록 전체 갱신
    paint();
  }

  function onRootKeyDown(ev) {
    var tgt = ev && ev.target;
    // v1.7 #8: 슬롯 이름 입력칸 — Enter 저장 / Esc 취소
    if (tgt && tgt.getAttribute && tgt.getAttribute('data-role') === 'slot-name-input') {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        renameSlot(Number(tgt.getAttribute('data-slot')), tgt.value);
        return;
      }
      if (ev.key === 'Escape' || ev.key === 'Esc') {
        ev.preventDefault();
        D.renamingSlot = null; D.renameDraft = null;
        paint();
        return;
      }
    }
    if (!ev || (ev.key !== 'Enter' && ev.key !== ' ' && ev.key !== 'Spacebar')) return;
    var t = tgt && typeof tgt.closest === 'function' ? tgt.closest('[data-act]') : null;
    if (!t) return;
    // 실제 <button>은 브라우저 기본 동작(click)에 맡긴다
    if (String(t.tagName || '').toUpperCase() === 'BUTTON') return;
    var act = t.getAttribute('data-act');
    if (act === 'add-card') {
      ev.preventDefault();
      addCard(t.getAttribute('data-id'));
    }
  }

  /* v1.7 #7: 자동 완성 속성 <select> 변경 */
  function onRootChange(ev) {
    var t = ev && ev.target;
    if (!t || !t.getAttribute) return;
    if (t.getAttribute('data-role') === 'auto-el') {
      var val = String(t.value || 'all');
      D.autoScope = AUTO_SCOPES.indexOf(val) >= 0 ? val : 'all';
      audio('tap');
    }
  }

  /* v1.7 #8: 슬롯 이름 입력 중인 값 저장 (리렌더에도 유지) */
  function onRootInput(ev) {
    var t = ev && ev.target;
    if (t && t.getAttribute && t.getAttribute('data-role') === 'slot-name-input') {
      D.renameDraft = String(t.value == null ? '' : t.value);
    }
  }

  function onRootClick(ev) {
    var t = ev && ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-act]') : null;
    if (!t) return;
    var act = t.getAttribute('data-act');
    switch (act) {
      case 'filter-kind':
        D.filterKind = t.getAttribute('data-kind') || 'all';
        audio('tap');
        paint();
        return;
      case 'filter-el':
        D.filterEl = t.getAttribute('data-el') || 'all';
        audio('tap');
        paint();
        return;
      case 'filter-fav':
        D.filterFav = !D.filterFav;
        audio('tap');
        paint();
        return;
      case 'toggle-fav':
        toggleFavorite(t.getAttribute('data-id'));
        return;
      case 'set-energy':
        setEnergy(t.getAttribute('data-el'));
        return;
      case 'auto-build':
      case 'auto-build-scope':
        autoBuildScope(D.autoScope || 'all');
        return;
      case 'reco-deck':
        applyRecommendedDeck(t.getAttribute('data-kind'));
        return;
      case 'load-slot':
        loadSlot(Number(t.getAttribute('data-slot')));
        return;
      case 'start-rename-slot':
        D.renamingSlot = Number(t.getAttribute('data-slot'));
        D.renameDraft = null;
        D.confirmDeleteSlot = null;
        audio('tap');
        paint();
        return;
      case 'confirm-rename':
        renameSlot(Number(t.getAttribute('data-slot')), currentRenameValue());
        return;
      case 'cancel-rename':
        D.renamingSlot = null; D.renameDraft = null;
        audio('tap');
        paint();
        return;
      case 'ask-delete-slot':
        D.confirmDeleteSlot = Number(t.getAttribute('data-slot'));
        D.renamingSlot = null; D.renameDraft = null;
        audio('tap');
        paint();
        return;
      case 'confirm-delete-slot':
        deleteSlot(Number(t.getAttribute('data-slot')));
        return;
      case 'cancel-delete-slot':
        D.confirmDeleteSlot = null;
        audio('tap');
        paint();
        return;
      case 'save-deck':
        saveDeck(false);
        return;
      case 'clear-deck':
        clearDeck();
        return;
      case 'add-card':
        addCard(t.getAttribute('data-id'));
        return;
      case 'remove-card':
        removeCard(t.getAttribute('data-id'));
        return;
      case 'goto-gacha':
        switchTab('gacha');
        return;
      default:
        return;
    }
  }

  /* ======================================================================
   *  Styles (injected once, scoped to .dck-*)
   * ====================================================================== */
  var CSS = `
.dck-root { --dck-surface: var(--surface, #141c33); --dck-surface2: var(--surface-2, #1c2745); --dck-border: var(--border, rgba(255,255,255,.10)); --dck-text: var(--text, #f8fafc); --dck-muted: var(--muted, #94a3b8); --dck-gold: var(--gold, #fbbf24); --dck-accent: var(--accent, #38bdf8);
  width: 100%; max-width: 100%; min-width: 0; box-sizing: border-box; color: var(--dck-text); overflow-x: hidden; padding-bottom: 16px; -webkit-tap-highlight-color: transparent; }
.dck-root *, .dck-root *::before, .dck-root *::after { box-sizing: border-box; }
.dck-root button { font-family: inherit; }
.dck-root button:focus-visible, .dck-root [role="button"]:focus-visible { outline: 2px solid var(--dck-gold); outline-offset: 2px; }
.dck-wrap { width: 100%; max-width: 620px; margin: 0 auto; display: flex; flex-direction: column; gap: 12px; }

.dck-head { border-radius: 18px; border: 1px solid var(--dck-border); background: radial-gradient(120% 120% at 0% 0%, rgba(56,189,248,.16), transparent 55%), var(--dck-surface); padding: 12px; display: flex; flex-direction: column; gap: 10px; }
.dck-head-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.dck-countbox { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 5px; }
.dck-count { display: flex; align-items: baseline; gap: 5px; font-family: 'Jua', 'Pretendard', sans-serif; line-height: 1; }
.dck-count-num { font-size: 32px; line-height: 1; color: var(--dck-text); }
.dck-count-num.is-full { color: var(--dck-gold); }
.dck-count span { font-size: 14px; color: var(--dck-muted); font-weight: 700; }
.dck-progress { height: 7px; border-radius: 99px; background: rgba(255,255,255,.1); overflow: hidden; }
.dck-progress i { display: block; height: 100%; border-radius: 99px; background: linear-gradient(90deg, #38bdf8, #fbbf24); transition: width .25s ease; }
.dck-progress i.is-full { background: linear-gradient(90deg, #4ade80, #fbbf24); }
.dck-badges { display: flex; flex-direction: column; gap: 4px; align-items: flex-end; flex-shrink: 0; }
.dck-badge { font-size: 11px; font-weight: 800; padding: 3px 8px; border-radius: 999px; white-space: nowrap; border: 1px solid; }
.dck-badge.ok { color: #86efac; border-color: rgba(74,222,128,.4); background: rgba(74,222,128,.12); }
.dck-badge.bad { color: #fca5a5; border-color: rgba(248,113,113,.4); background: rgba(248,113,113,.12); }

.dck-energy-row { display: flex; align-items: center; gap: 8px; }
.dck-energy-label { font-size: 12px; font-weight: 800; color: var(--dck-muted); white-space: nowrap; flex-shrink: 0; }
.dck-energy-opts { display: flex; gap: 6px; flex: 1; min-width: 0; }
.dck-elbtn { flex: 1; min-width: 44px; height: 44px; border-radius: 12px; border: 1.5px solid var(--dck-border); background: var(--dck-surface2); color: #f8fafc; font-size: 18px; cursor: pointer; display: grid; place-items: center; padding: 0; }
.dck-elbtn.is-on { border-color: var(--dck-gold); background: linear-gradient(135deg, rgba(251,191,36,.22), var(--dck-surface2)); box-shadow: 0 0 0 1px rgba(251,191,36,.35); }
.dck-elbtn:active { transform: scale(.95); }

.dck-statusline { font-size: 12.5px; font-weight: 700; border-radius: 10px; padding: 7px 10px; line-height: 1.4; }
.dck-statusline.is-ok { color: #86efac; background: rgba(74,222,128,.1); border: 1px solid rgba(74,222,128,.3); }
.dck-statusline.is-warn { color: #fcd34d; background: rgba(251,191,36,.08); border: 1px solid rgba(251,191,36,.25); }

.dck-auto-bar { padding: 9px 10px; border-radius: 14px; border: 1px solid rgba(251,191,36,.34); background: linear-gradient(180deg, rgba(40,52,86,.55), rgba(13,20,36,.68)); display: flex; flex-direction: column; gap: 7px; }
.dck-auto-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.dck-auto-label { font-family: 'Jua','Pretendard',sans-serif; font-size: 13.5px; color: #ffe699; white-space: nowrap; }
.dck-auto-label em { font-style: normal; font-family: 'Pretendard',sans-serif; font-size: 10.5px; font-weight: 700; color: var(--dck-muted); margin-left: 5px; }
.dck-auto-cur { flex-shrink: 0; min-height: 30px; padding: 0 9px; border-radius: 999px; border: 1px solid rgba(94,234,212,.5); color: #99f6e4; background: rgba(13,44,48,.75); font-family: 'Pretendard',sans-serif; font-size: 11px; font-weight: 800; cursor: pointer; white-space: nowrap; }
.dck-auto-cur:active { transform: scale(.95); }
.dck-auto-row { display: flex; gap: 6px; align-items: stretch; }
.dck-auto-select { flex: 1; min-width: 0; height: 44px; border-radius: 12px; border: 1.5px solid rgba(148,163,184,.4); background: #0f172a; color: #f8fafc; font-family: 'Pretendard',sans-serif; font-weight: 800; font-size: 14px; padding: 0 10px; }
.dck-auto-select:focus-visible { outline: 2px solid var(--dck-gold); outline-offset: 2px; }
.dck-auto-go { flex: 0 0 auto; min-height: 44px; padding: 0 16px; border-radius: 12px; border: none; color: #0b1020; background: linear-gradient(135deg, #7dd3fc, #38bdf8 60%, #0ea5e9); box-shadow: 0 6px 16px rgba(56,189,248,.28); font-family: 'Jua', 'Pretendard', sans-serif; font-size: 15.5px; cursor: pointer; white-space: nowrap; }
.dck-auto-go:active { transform: scale(.96); }
.dck-btnrow { display: grid; grid-template-columns: 1.9fr auto; gap: 8px; }
.dck-btn { min-height: 48px; border-radius: 14px; border: 1px solid var(--dck-border); font-family: 'Jua', 'Pretendard', sans-serif; font-size: 16px; cursor: pointer; padding: 0 10px; white-space: nowrap; display: flex; align-items: center; justify-content: center; gap: 5px; }
.dck-btn:active { transform: scale(.97); }
.dck-btn--save { background: var(--dck-surface2); color: #f8fafc; }
.dck-btn--save.is-ready { border: none; color: #1a1306; background: linear-gradient(135deg, #fde68a, #fbbf24 45%, #f59e0b); box-shadow: 0 6px 16px rgba(251,191,36,.3); }
.dck-btn--save.is-saved { color: #86efac; border-color: rgba(74,222,128,.4); background: rgba(74,222,128,.1); }
.dck-btn--clear { background: rgba(255,255,255,.05); color: #cbd5e1; min-width: 48px; padding: 0 12px; font-size: 15px; }

.dck-strip-sec { min-width: 0; }
.dck-sec-title { font-size: 13px; font-weight: 800; color: var(--dck-muted); display: flex; align-items: baseline; gap: 8px; margin: 0 2px 6px; flex-wrap: wrap; }
.dck-sec-sub { font-size: 11px; font-weight: 600; color: #64748b; }

.dck-slots-sec { min-width: 0; }
.dck-slots { display: flex; flex-direction: column; gap: 7px; }
.dck-slots-empty { font-size: 12px; color: var(--dck-muted); border: 1px dashed var(--dck-border); border-radius: 14px; padding: 14px 12px; text-align: center; line-height: 1.55; }
.dck-slots-empty b { color: #fde68a; }
.dck-slot { display: flex; align-items: center; gap: 9px; padding: 8px 9px; border-radius: 14px; border: 1px solid var(--dck-border); background: linear-gradient(180deg, var(--dck-surface2), var(--dck-surface)); min-width: 0; }
.dck-slot.is-confirm { border-color: rgba(248,113,113,.6); background: linear-gradient(180deg, rgba(60,20,28,.6), var(--dck-surface)); }
.dck-slot-lead { position: relative; flex: 0 0 auto; width: 54px; height: 54px; padding: 0; border-radius: 11px; border: 1.5px solid rgba(251,191,36,.45); background: rgba(11,16,32,.6); overflow: hidden; cursor: pointer; display: block; }
.dck-slot-lead:active { transform: scale(.95); }
.dck-slot-art { display: block; width: 100%; height: 100%; }
.dck-slot-art svg, .dck-slot-art img { width: 100%; height: 100%; object-fit: cover; display: block; }
.dck-slot-art .dck-art-fb { display: grid; place-items: center; width: 100%; height: 100%; }
.dck-slot-no { position: absolute; top: 2px; left: 2px; font-size: 9px; font-weight: 900; padding: 1px 4px; border-radius: 5px; background: rgba(11,16,32,.84); color: #fde68a; line-height: 1.3; }
.dck-slot-body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.dck-slot-name { font-size: 13.5px; font-weight: 800; color: #f8fafc; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dck-slot-meta { font-size: 10.5px; font-weight: 700; color: var(--dck-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dck-slot-acts { display: flex; gap: 5px; flex-wrap: wrap; }
.dck-slot-btn { min-height: 34px; padding: 0 10px; border-radius: 9px; border: 1px solid var(--dck-border); background: rgba(15,23,42,.82); color: #cbd5e1; font-family: 'Pretendard',sans-serif; font-size: 11.5px; font-weight: 800; cursor: pointer; white-space: nowrap; }
.dck-slot-btn:active { transform: scale(.95); }
.dck-slot-btn--load { border: none; background: linear-gradient(135deg, #fde68a, #fbbf24 50%, #f59e0b); color: #1a1306; }
.dck-slot-btn--danger-ghost { color: #fca5a5; border-color: rgba(248,113,113,.34); }
.dck-slot-btn--danger { border: none; background: linear-gradient(135deg, #f87171, #dc2626); color: #fff; }
.dck-slot-btn--ok { border: none; background: linear-gradient(135deg, #4ade80, #22c55e); color: #052e16; }
.dck-slot-rename { display: flex; gap: 5px; align-items: center; }
.dck-slot-input { flex: 1; min-width: 0; height: 36px; border-radius: 9px; border: 1.5px solid var(--dck-gold); background: #0f172a; color: #f8fafc; font-family: 'Pretendard',sans-serif; font-size: 13px; font-weight: 800; padding: 0 9px; }
.dck-slot-input:focus { outline: none; box-shadow: 0 0 0 2px rgba(251,191,36,.35); }
.dck-strip { display: flex; gap: 7px; overflow-x: auto; padding: 2px 2px 6px; min-width: 0; width: 100%; scrollbar-width: none; -webkit-overflow-scrolling: touch; }
.dck-strip::-webkit-scrollbar { display: none; }
.dck-empty-strip { font-size: 12.5px; color: var(--dck-muted); border: 1px dashed var(--dck-border); border-radius: 14px; padding: 16px 12px; text-align: center; line-height: 1.5; width: 100%; }
.dck-chip { position: relative; flex: 0 0 auto; width: 78px; height: 90px; border-radius: 12px; border: 1px solid var(--dck-border); background: linear-gradient(180deg, var(--dck-surface2), var(--dck-surface)); color: inherit; padding: 5px 4px 4px; display: flex; flex-direction: column; align-items: center; gap: 2px; cursor: pointer; overflow: hidden; }
.dck-chip:active { transform: scale(.95); }
.dck-chip-art { width: 100%; flex: 1; min-height: 0; border-radius: 7px; overflow: hidden; display: grid; place-items: center; background: rgba(11,16,32,.5); }
.dck-chip-art svg, .dck-chip-art img { width: 100%; height: 100%; object-fit: contain; display: block; }
.dck-chip-name { font-size: 10px; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
.dck-chip-count { position: absolute; top: 2px; right: 2px; font-size: 10px; font-weight: 900; color: #1a1306; background: var(--dck-gold); border-radius: 7px; padding: 1px 5px; line-height: 1.25; }
.dck-chip-x { position: absolute; bottom: 2px; right: 2px; width: 18px; height: 18px; border-radius: 50%; background: rgba(248,113,113,.92); color: #fff; font-size: 13px; font-weight: 900; display: grid; place-items: center; line-height: 1; }

.dck-filters { display: flex; flex-direction: column; gap: 8px; margin-bottom: 10px; }
.dck-seg { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px; background: rgba(255,255,255,.05); border-radius: 14px; padding: 4px; }
.dck-segbtn { min-height: 44px; border-radius: 10px; border: none; background: transparent; color: var(--dck-muted); font-weight: 800; font-size: 13.5px; cursor: pointer; padding: 0 4px; white-space: nowrap; }
.dck-segbtn.is-on { background: var(--dck-surface2); color: #f8fafc; box-shadow: 0 2px 8px rgba(0,0,0,.3), inset 0 0 0 1px rgba(251,191,36,.4); }
.dck-elrow { display: flex; flex-wrap: wrap; gap: 6px; min-width: 0; }
.dck-elchip { flex: 0 0 auto; min-width: 58px; min-height: 36px; border-radius: 12px; border: 1.5px solid var(--dck-border); background: var(--dck-surface); color: #cbd5e1; font-weight: 800; font-size: 12.5px; cursor: pointer; padding: 0 10px; white-space: nowrap; display: inline-flex; align-items: center; justify-content: center; gap: 4px; }
.dck-elchip.is-on { border-color: var(--dck-gold); background: linear-gradient(135deg, rgba(251,191,36,.2), var(--dck-surface)); color: #fff; }

.dck-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(98px, 1fr)); gap: 8px; min-width: 0; }
.dck-card { position: relative; display: flex; flex-direction: column; gap: 3px; padding: 5px 5px 6px; border-radius: 13px; border: 1.5px solid var(--dck-border); background: var(--dck-surface); color: inherit; font-family: inherit; text-align: left; cursor: pointer; min-width: 0; transition: transform .1s, border-color .15s; }
.dck-card.is-fav { box-shadow: inset 0 0 0 1px rgba(255,91,127,.28); }
.dck-fav { position: absolute; top: 3px; right: 3px; z-index: 4; width: 26px; height: 26px; padding: 0; border-radius: 50%; border: 1px solid rgba(255,255,255,.2); background: rgba(11,16,32,.82); color: #cbd5e1; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
.dck-fav svg { width: 14px; height: 14px; display: block; }
.dck-fav:active { transform: scale(.88); }
.dck-fav.is-on { color: #ff5b7f; border-color: rgba(255,91,127,.6); background: rgba(46,14,24,.92); }
.dck-favchip { color: #ff8ca5; border-color: rgba(255,91,127,.34); background: rgba(255,91,127,.06); }
.dck-favchip svg { width: 14px; height: 14px; display: block; }
.dck-favchip small { font-size: 10.5px; font-weight: 800; opacity: .85; font-variant-numeric: tabular-nums; }
.dck-favchip.is-on { border-color: #ff5b7f; background: linear-gradient(135deg, rgba(255,91,127,.26), var(--dck-surface)); color: #fff; }
.dck-card:active { transform: scale(.97); }
.dck-card.is-added { border-color: var(--dck-gold); box-shadow: 0 0 0 1px rgba(251,191,36,.3); }
.dck-card.is-maxed { opacity: .8; }
.dck-card-art { position: relative; width: 100%; aspect-ratio: 1 / 1; border-radius: 9px; border: 1px solid rgba(255,255,255,.14); overflow: hidden; display: grid; place-items: center; background: rgba(11,16,32,.55); }
.dck-card-art svg, .dck-card-art img { width: 100%; height: 100%; object-fit: contain; display: block; }
.dck-art-fb { font-size: 30px; line-height: 1; }
.dck-card-rar { position: absolute; top: 3px; left: 3px; font-size: 9px; font-weight: 900; padding: 1px 4px; border-radius: 5px; background: rgba(11,16,32,.75); line-height: 1.3; }
.dck-card-stage { position: absolute; bottom: 3px; left: 3px; font-size: 9px; font-weight: 800; padding: 1px 4px; border-radius: 5px; background: rgba(11,16,32,.75); color: #cbd5e1; line-height: 1.3; }
.dck-card-ex { position: absolute; top: 3px; right: 31px; font-size: 9px; font-weight: 900; padding: 1px 4px; border-radius: 5px; background: linear-gradient(135deg, #fde68a, #f59e0b); color: #1c1917; line-height: 1.3; }
.dck-card-owned { position: absolute; bottom: 3px; right: 3px; font-size: 9px; font-weight: 800; padding: 1px 4px; border-radius: 5px; background: rgba(11,16,32,.75); color: #94a3b8; line-height: 1.3; }
.dck-card-name { font-size: 11.5px; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dck-card-meta { display: flex; align-items: center; justify-content: space-between; gap: 4px; min-width: 0; font-size: 10px; color: var(--dck-muted); font-weight: 700; }
.dck-hp { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
.dck-lv { font-style: normal; color: var(--dck-gold); font-weight: 800; }
.dck-cnt { flex-shrink: 0; font-size: 10px; font-weight: 900; padding: 2px 6px; border-radius: 999px; background: rgba(255,255,255,.08); color: var(--dck-muted); }
.dck-cnt.is-on { background: rgba(251,191,36,.2); color: #fde68a; }
.dck-cnt.is-max { background: linear-gradient(135deg, #4ade80, #22c55e); color: #052e16; }

.dck-grid-empty { grid-column: 1 / -1; text-align: center; padding: 26px 12px; font-size: 13px; color: var(--dck-muted); line-height: 1.6; border: 1px dashed var(--dck-border); border-radius: 16px; }
.dck-gotobtn { display: inline-flex; align-items: center; justify-content: center; margin-top: 10px; min-height: 44px; padding: 0 16px; border-radius: 12px; border: none; background: linear-gradient(135deg, #fde68a, #fbbf24 50%, #f59e0b); color: #1a1306; font-weight: 800; font-size: 13.5px; cursor: pointer; }
.dck-footnote { margin: 2px 2px 0; font-size: 11.5px; line-height: 1.55; color: var(--dck-muted); }

@media (max-width: 340px) {
  .dck-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .dck-btn { font-size: 14.5px; }
}
@media (prefers-reduced-motion: reduce) {
  .dck-root *, .dck-root *::before, .dck-root *::after { transition-duration: .01ms !important; animation-duration: .01ms !important; }
}
`;

  function injectStyle() {
    try {
      if (document.getElementById(STYLE_ID)) return;
      var st = document.createElement('style');
      st.id = STYLE_ID;
      st.textContent = CSS;
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
  }

  /* ======================================================================
   *  Public render
   * ====================================================================== */
  function loadFromState() {
    var ids = [];
    try {
      if (window.GameState && typeof window.GameState.getDeck === 'function') ids = window.GameState.getDeck() || [];
    } catch (e) { ids = []; }
    if (!Array.isArray(ids)) ids = [];
    D.deckIds = ids.slice();
    D.savedIds = ids.slice();
    var cards = [];
    for (var i = 0; i < ids.length; i++) { var c = cardById(ids[i]); if (c) cards.push(c); }
    D.energy = getStoredEnergy() || dominantEnergy(cards) || (D.energy && ENERGY_ELEMENTS.indexOf(D.energy) >= 0 ? D.energy : 'fire');
  }

  function render(container) {
    if (!container) return;
    injectStyle();
    D.container = container;
    D.renamingSlot = null; D.renameDraft = null; D.confirmDeleteSlot = null;
    loadFromState();
    try { container.innerHTML = ''; } catch (e) {}
    var root = document.createElement('div');
    root.className = 'dck-root';
    try { root.addEventListener('click', onRootClick); } catch (e) {}
    try { root.addEventListener('keydown', onRootKeyDown); } catch (e) {}
    try { root.addEventListener('change', onRootChange); } catch (e) {}
    try { root.addEventListener('input', onRootInput); } catch (e) {}
    container.appendChild(root);
    D.root = root;
    paint();
  }

  GameTabs.deck = { render: render };

  window.EPDeckDebug = {
    state: function () { return D; },
    validate: function () { return validate(D.deckIds); },
    autoBuild: function (scope) { return buildAutoDeck(scope || 'all'); },
    autoSummary: function (scope, res) { return autoSummaryText(scope, res); },
    slots: function () { return slotListForDisplay(); }
  };
})();
