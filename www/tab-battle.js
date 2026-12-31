/* ️ 엘레멘트 포켓 — tab-battle.js
 * 3분 컷 AI 배틀 (Pocket-style turn-based card battle)
 * Exposes: window.GameTabs.battle = { render(container) }
 *
 * Rules implemented (Pocket-style):
 *  - 20-card deck, 5-card opening hand with mulligan (>=1 basic monster guaranteed)
 *  - Field: 1 Active + up to 3 Bench. Active is auto-placed from the opening hand.
 *  - Each turn: draw 1, Energy Zone generates 1 energy orb -> tap orb, then tap a monster to attach (1 per turn)
 *  - Basic monster -> bench/active. Stage 1 -> evolve a matching basic that wasn't played this turn.
 *  - Trainer cards (item = free, supporter = 1 per turn). effectId / name / effectText smart fallback.
 *  - Tap your Active -> attack (ends turn) or retreat (pay energy cost, swap with bench).
 *  - Weakness +20 damage. KO = +1 point (EX = +2 points). First to 3 points wins.
 *  - No monsters left on a side = immediate loss. Result recorded via GameState.recordBattle.
 */
(function () {
  'use strict';

  var GameTabs = (window.GameTabs = window.GameTabs || {});
  var STYLE_ID = 'btl-style';
  var MAX_BENCH = 3;
  var WIN_POINTS = 3;

  /* ======================================================================
   *  Small utilities
   * ====================================================================== */
  function cfg() { return window.GAME_CONFIG || {}; }
  function elements() { return cfg().ELEMENTS || {}; }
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
  function refreshHeader() {
    try { if (window.GameUI && typeof window.GameUI.refreshHeader === 'function') window.GameUI.refreshHeader(); } catch (e) {}
  }
  function switchTab(name) {
    try { if (window.GameUI && typeof window.GameUI.switchTab === 'function') window.GameUI.switchTab(name); } catch (e) {}
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* ======================================================================
   *  Element / card normalisation (tolerant to slightly different data shapes)
   * ====================================================================== */
  var EL_FALLBACK = {
    fire: { name: '불', emoji: '불', color: '#f97316' },
    water: { name: '물', emoji: '물', color: '#38bdf8' },
    grass: { name: '풀', emoji: '풀', color: '#4ade80' },
    lightning: { name: '번개', emoji: 'E', color: '#facc15' },
    colorless: { name: '무색', emoji: '', color: '#cbd5e1' }
  };

  function elInfo(id) {
    var e = elements()[id] || {};
    var fb = EL_FALLBACK[id] || { name: id || '무색', emoji: '', color: '#cbd5e1' };
    return { id: id, name: e.name || fb.name, emoji: e.emoji || fb.emoji, color: e.color || fb.color };
  }
  function elEmoji(id) {
    if (window.CardArt && typeof window.CardArt.elementIcon === 'function') {
      var col = elColor(id);
      return '<span class="btl-el-svg" style="color:' + col + '">' + window.CardArt.elementIcon(id || 'colorless', 13) + '</span>';
    }
    return elInfo(id).emoji;
  }
  function elIconSvg(id, size) {
    if (window.CardArt && typeof window.CardArt.elementIcon === 'function') {
      return '<span class="btl-el-svg" style="color:' + elColor(id) + ';width:' + (size || 16) + 'px;height:' + (size || 16) + 'px">' + window.CardArt.elementIcon(id || 'colorless', size || 16) + '</span>';
    }
    return esc(elInfo(id).name || '');
  }
  function elColor(id) { return elInfo(id).color; }
  function isEnergyElement(id) { return !!id && id !== 'colorless' && (!!elements()[id] || !!EL_FALLBACK[id]); }

  /* '#rrggbb' -> 'r,g,b' so CSS can build rgba(var(--x), alpha) tints safely */
  function hexToRgb3(hex, fallback) {
    var s = String(hex == null ? '' : hex).replace(/^#/, '');
    if (s.length === 3) s = s.charAt(0) + s.charAt(0) + s.charAt(1) + s.charAt(1) + s.charAt(2) + s.charAt(2);
    if (!/^[0-9a-fA-F]{6}$/.test(s)) return fallback || '148,163,184';
    return parseInt(s.substr(0, 2), 16) + ',' + parseInt(s.substr(2, 2), 16) + ',' + parseInt(s.substr(4, 2), 16);
  }
  function elRgb(id, fallback) { return hexToRgb3(elColor(id), fallback); }

  function artHTML(card) {
    if (window.CardArt && typeof window.CardArt.renderArtwork === 'function') {
      try {
        var html = window.CardArt.renderArtwork(card);
        if (html && typeof html === 'string') return html;
      } catch (e) {}
    }
    return '<span class="btl-art-fb">' + elIconSvg(card && card.element, 26) + '</span>';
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
  function isTrainerCard(card) { var k = kindOf(card); return k === 'item' || k === 'supporter'; }
  function trainerKind(card) { return kindOf(card) === 'supporter' ? 'supporter' : 'item'; }

  function stageOf(card) {
    if (!card) return 0;
    if (card.stageDisplay) {
      var sd = String(card.stageDisplay);
      var m = sd.match(/(\d+)\s*진화/);
      if (m) return parseInt(m[1], 10) || 1;
    }
    if (card.evolvesFrom) return 1;
    var s = card.stage;
    if (typeof s === 'number') return s;
    var str = String(s == null ? '' : s).toLowerCase();
    if (!str) return 0;
    if (str === '1' || str === '2') return str === '1' ? 1 : 2;
    if (str.indexOf('stage1') >= 0 || str.indexOf('stage 1') >= 0 || str.indexOf('1진화') >= 0 || str.indexOf('1단계') >= 0) return 1;
    if (str.indexOf('stage2') >= 0 || str.indexOf('stage 2') >= 0 || str.indexOf('2진화') >= 0) return 2;
    if (str === 'basic' || str === '기본' || str === '0') return 0;
    return 0;
  }
  function isBasicCard(card) { return isMonsterCard(card) && stageOf(card) === 0; }

  function mergeAttacks(base, boosted) {
    var baseArr = Array.isArray(base) ? base : [];
    if (!Array.isArray(boosted) || !boosted.length) return baseArr;
    var out = [];
    for (var i = 0; i < boosted.length; i++) {
      var bA = boosted[i] || {};
      var baseA = baseArr[i] || {};
      out.push({
        name: bA.name != null ? bA.name : baseA.name,
        cost: bA.cost != null ? bA.cost : baseA.cost,
        damage: bA.damage != null ? bA.damage : baseA.damage,
        effect: bA.effect != null ? bA.effect : baseA.effect
      });
    }
    return out;
  }

  /* Card stats: level-boosted for the player (via GameState.getCardStats), base for AI */
  function statsFor(card, useLevel) {
    var baseHp = num(card && card.hp, 10);
    var baseAtk = Array.isArray(card && card.attacks) ? card.attacks : [];
    if (useLevel && window.GameState && typeof window.GameState.getCardStats === 'function') {
      try {
        var s = window.GameState.getCardStats(card);
        if (s && typeof s === 'object') {
          var hp = num(s.hp, baseHp);
          return { hp: hp > 0 ? hp : baseHp, attacks: mergeAttacks(baseAtk, s.attacks) };
        }
      } catch (e) {}
    }
    return { hp: baseHp, attacks: baseAtk };
  }

  /* Attack cost -> number of energies needed */
  function attackCost(attack) {
    var c = attack && attack.cost;
    if (typeof c === 'number') return Math.max(0, Math.round(c));
    if (Array.isArray(c)) {
      var total = 0;
      for (var i = 0; i < c.length; i++) {
        var it = c[i];
        if (typeof it === 'number') total += it;
        else if (it && typeof it === 'object') total += num(it.count != null ? it.count : it.n, 1);
        else total += 1;
      }
      return total;
    }
    if (typeof c === 'string' && c) return 1;
    return 0;
  }
  function costTokens(attack) {
    var c = attack && attack.cost;
    var out = [];
    var i, k;
    if (typeof c === 'number') { for (i = 0; i < c; i++) out.push('colorless'); return out; }
    if (Array.isArray(c)) {
      for (i = 0; i < c.length; i++) {
        var it = c[i];
        if (typeof it === 'number') { for (k = 0; k < it; k++) out.push('colorless'); }
        else if (it && typeof it === 'object') {
          var n = num(it.count != null ? it.count : it.n, 1);
          var tp = it.type || it.element || 'colorless';
          for (k = 0; k < n; k++) out.push(tp);
        } else if (typeof it === 'string') out.push(it);
        else out.push('colorless');
      }
      return out;
    }
    if (typeof c === 'string' && c) return [c];
    return out;
  }
  function costEmoji(tok) {
    var e = elements()[tok];
    if (e && e.emoji) return e.emoji;
    if (EL_FALLBACK[tok]) return EL_FALLBACK[tok].emoji;
    return tok === 'colorless' ? '' : 'E';
  }
  function costColor(tok) {
    var e = elements()[tok];
    if (e && e.color) return e.color;
    if (EL_FALLBACK[tok]) return EL_FALLBACK[tok].color;
    return '#cbd5e1';
  }
  function attackDamage(atk) {
    if (!atk) return 0;
    var v = atk.damage;
    if (typeof v === 'number') return Math.max(0, Math.round(v));
    var m = String(v == null ? '' : v).match(/-?\d+/);
    return m ? Math.max(0, parseInt(m[0], 10)) : 0;
  }
  function weaknessOf(card) {
    if (!card) return null;
    var w = card.weakness;
    if (Array.isArray(w)) w = w[0];
    if (w && typeof w === 'object') w = w.type || w.element;
    if (w) return w;
    var e = elements()[card.element];
    return (e && e.weakTo) || null;
  }
  function isWeakTo(defCard, attackEl) {
    var w = weaknessOf(defCard);
    if (!w || !attackEl) return false;
    if (Array.isArray(w)) return w.indexOf(attackEl) >= 0;
    return w === attackEl;
  }

  /* ======================================================================
   *  Module view-state
   * ====================================================================== */
  var S = {
    screen: 'lobby',          // lobby | battle | result
    container: null,
    root: null,
    selectedAI: null,
    B: null,                  // active battle
    sheet: null,              // { uid } action sheet for a player monster
    armedEnergy: false,       // energy orb picked up, waiting for a monster tap
    pending: null,            // { type:'retreatPick' } | { type:'switchPick', handUid }
    surrenderAsk: false,
    result: null,             // { won, reason, ai, rewards }
    fx: null,                 // { lunge, shake, ko, popups:[{uid,text,kind}] }
    suppressClick: 0,
    drag: null,
    trashSide: null,          // 'player' | 'ai' | null — open trash(discard) viewer
    slotRenameSlot: null,     // v1.7: deck slot number being renamed inline in the deck-pick modal
    slotDelSlot: null,        // v1.7: deck slot number awaiting delete confirmation
    lastDeckIds: null         // v1.7: player deck IDs snapshot for 'same deck rematch'
  };
  var uidCounter = 1;

  /* ======================================================================
   *  Stats / opponents / deck helpers (lobby)
   * ====================================================================== */
  function firstDefinedNum(list) {
    for (var i = 0; i < list.length; i++) {
      var v = list[i];
      if (typeof v === 'number' && isFinite(v)) return v;
    }
    return null;
  }

  function readStats() {
    var s = {};
    try { if (window.GameState && typeof window.GameState.getStats === 'function') s = window.GameState.getStats() || {}; } catch (e) { s = {}; }
    if (!s || typeof s !== 'object') s = {};
    var wins = firstDefinedNum([s.wins, s.totalWins, s.battleWins, s.victories, s.winCount, s.winsTotal,
      s.battles && s.battles.wins, s.record && s.record.wins, s.totals && s.totals.wins]);
    var losses = firstDefinedNum([s.losses, s.totalLosses, s.battleLosses, s.defeats, s.loseCount, s.lossCount, s.lossesTotal,
      s.battles && s.battles.losses, s.record && s.record.losses, s.totals && s.totals.losses]);
    var streak = firstDefinedNum([s.streak, s.winStreak, s.currentStreak, s.streakWin, s.currentWinStreak, s.winStreakNow, s.streakCurrent]);
    var best = firstDefinedNum([s.bestStreak, s.maxStreak, s.bestWinStreak, s.highestStreak, s.maxWinStreak, s.streakBest]);
    return { raw: s, wins: wins || 0, losses: losses || 0, streak: streak || 0, best: best || 0 };
  }

  function opponentRecord(aiId) {
    var s = readStats().raw || {};
    var wins = 0, losses = 0, cleared = false, foundMap = false;
    var maps = [s.byAI, s.perAI, s.ai, s.opponents, s.byOpponent, s.versus, s.records, s.aiStats, s.aiRecords];
    for (var i = 0; i < maps.length; i++) {
      var m = maps[i];
      if (m && typeof m === 'object' && !Array.isArray(m) && m[aiId] != null) {
        var e = m[aiId];
        foundMap = true;
        if (typeof e === 'number') wins = e;
        else if (typeof e === 'object') {
          wins = firstDefinedNum([e.wins, e.won, e.win, e.victories]) || 0;
          losses = firstDefinedNum([e.losses, e.lost, e.lose, e.defeats]) || 0;
        }
        if (wins > 0) cleared = true;
      }
    }
    var lists = [s.defeated, s.cleared, s.clearedAI, s.beaten, s.defeatedAI];
    for (var j = 0; j < lists.length; j++) {
      var arr = lists[j];
      if (Array.isArray(arr) && arr.indexOf(aiId) >= 0) cleared = true;
      else if (arr && typeof arr === 'object' && !Array.isArray(arr) && arr[aiId]) cleared = true;
    }
    if (!foundMap) {
      var hist = s.history || s.battlesHistory || s.matches;
      if (Array.isArray(hist)) {
        for (var k = 0; k < hist.length; k++) {
          var h = hist[k];
          if (!h || typeof h !== 'object') continue;
          var hid = h.aiId || h.opponentId || h.ai || h.opponent || h.id;
          var hw = h.won === true || h.win === true || h.result === 'win' || h.result === 'won' || h.result === true || h.result === 'victory';
          if (hid === aiId) { if (hw) { wins++; cleared = true; } else losses++; }
        }
      }
      if (!wins && typeof s['wins_' + aiId] === 'number') { wins = s['wins_' + aiId]; cleared = wins > 0; }
      if (!losses && typeof s['losses_' + aiId] === 'number') losses = s['losses_' + aiId];
    }
    return { wins: wins, losses: losses, cleared: cleared };
  }

  var FALLBACK_OPPS = [
    { id: 'rookie', name: '신입 트레이너', emoji: '', title: '입문', element: 'grass', difficulty: 1, rewards: { coins: 60, tickets: 0 }, deckIds: [] },
    { id: 'tactician', name: '전술가', emoji: '', title: '중급', element: 'water', difficulty: 2, rewards: { coins: 100, tickets: 1 }, deckIds: [] },
    { id: 'ace', name: '에이스', emoji: '', title: '고급', element: 'fire', difficulty: 3, rewards: { coins: 160, tickets: 1 }, deckIds: [] },
    { id: 'champion', name: '챔피언', emoji: '', title: '챔피언', element: 'lightning', difficulty: 4, rewards: { coins: 250, tickets: 2 }, deckIds: [] }
  ];

  function getOpponents() {
    var list = cfg().AI_OPPONENTS;
    var arr = [];
    if (Array.isArray(list) && list.length) arr = list.slice();
    else if (list && typeof list === 'object') {
      arr = Object.keys(list).map(function (k) {
        var o = list[k] || {};
        var copy = {};
        for (var pk in o) copy[pk] = o[pk];
        if (!copy.id) copy.id = k;
        return copy;
      });
    }
    if (!arr.length) arr = FALLBACK_OPPS.slice();
    return arr.map(function (o, i) {
      var copy = {};
      for (var pk in o) copy[pk] = o[pk];
      if (!copy.id) copy.id = 'ai' + i;
      if (!copy.name) copy.name = '상대 ' + (i + 1);
      if (!copy.emoji) copy.emoji = '';
      return copy;
    });
  }

  /* ── v1.7: per-AI win/loss records (dk_btl_ai_records_v1) ───────────── */
  var AI_REC_KEY = 'dk_btl_ai_records_v1';
  var DECK_SLOTS_KEY = 'ep_local_deck_slots_v1';

  function readAIRecords() {
    try {
      var raw = JSON.parse(localStorage.getItem(AI_REC_KEY) || '{}');
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
      return raw;
    } catch (e) { return {}; }
  }
  function aiRecordFor(aiId) {
    var all = readAIRecords();
    var r = aiId != null ? all[aiId] : null;
    var w = Math.max(0, Math.floor(num(r && r.wins, 0)));
    var l = Math.max(0, Math.floor(num(r && r.losses, 0)));
    return { wins: w, losses: l };
  }
  function bumpAIRecord(aiId, won) {
    if (aiId == null) return;
    try {
      var all = readAIRecords();
      var cur = all[aiId] && typeof all[aiId] === 'object' ? all[aiId] : {};
      var w = Math.max(0, Math.floor(num(cur.wins, 0)));
      var l = Math.max(0, Math.floor(num(cur.losses, 0)));
      if (won) w++; else l++;
      all[aiId] = { wins: w, losses: l, updatedAt: Date.now() };
      localStorage.setItem(AI_REC_KEY, JSON.stringify(all));
    } catch (e) {}
  }

  /* ── v1.7: saved deck slots (ep_local_deck_slots_v1) helpers ────────── */
  function readRawDeckSlots() {
    try {
      var raw = JSON.parse(localStorage.getItem(DECK_SLOTS_KEY) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch (e) { return []; }
  }
  function writeRawDeckSlots(list) {
    try {
      localStorage.setItem(DECK_SLOTS_KEY, JSON.stringify(Array.isArray(list) ? list : []));
      return true;
    } catch (e) { return false; }
  }
  function readDeckSlots() {
    var raw = readRawDeckSlots();
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var it = raw[i];
      if (!it || typeof it !== 'object') continue;
      var arr = Array.isArray(it.deck) ? it.deck : (Array.isArray(it.cards) ? it.cards : null);
      if (!arr || !arr.length) continue;
      var slotNo = Number(it.slot) || (i + 1);
      out.push({
        slot: slotNo,
        name: String(it.name || (slotNo + '번 덱')),
        deck: arr,
        updatedAt: it.updatedAt || 0
      });
    }
    out.sort(function (a, b) { return a.slot - b.slot; });
    return out;
  }
  function slotLeadCard(deckIds) {
    var list = Array.isArray(deckIds) ? deckIds : [];
    var firstAny = null;
    for (var i = 0; i < list.length; i++) {
      var c = cardById(list[i]);
      if (!c) continue;
      if (!firstAny) firstAny = c;
      if (isMonsterCard(c)) return c;
    }
    return firstAny;
  }
  function renameDeckSlot(slotNo, newName) {
    var slots = readDeckSlots();
    var target = null;
    for (var i = 0; i < slots.length; i++) if (Number(slots[i].slot) === Number(slotNo)) target = slots[i];
    if (!target) return null;
    var clean = String(newName == null ? '' : newName).replace(/\s+/g, ' ').trim().slice(0, 20);
    if (!clean) clean = Number(slotNo) + '번 덱';
    var raw = readRawDeckSlots();
    var changed = false;
    for (var j = 0; j < raw.length; j++) {
      if (raw[j] && Number(raw[j].slot || (j + 1)) === Number(slotNo)) {
        raw[j].name = clean;
        raw[j].updatedAt = Math.floor(Date.now() / 1000);
        changed = true;
        break;
      }
    }
    if (!changed) return null;
    if (!writeRawDeckSlots(raw)) return null;
    return clean;
  }
  function deleteDeckSlot(slotNo) {
    var raw = readRawDeckSlots();
    var next = [];
    var removed = false;
    for (var i = 0; i < raw.length; i++) {
      var it = raw[i];
      if (!it || typeof it !== 'object') continue;
      var no = Number(it.slot) || (i + 1);
      if (no === Number(slotNo)) { removed = true; continue; }
      next.push(it);
    }
    if (!removed) return false;
    return writeRawDeckSlots(next);
  }

  function difficultyStars(d) {
    var n = 2;
    if (typeof d === 'number') n = Math.round(d);
    else {
      var s = String(d == null ? '' : d).toLowerCase();
      if (/easy|rookie|입문|초급|쉬움|^1$/.test(s)) n = 1;
      else if (/normal|중급|보통|^2$/.test(s)) n = 2;
      else if (/hard|ace|고급|어려움|^3$/.test(s)) n = 3;
      else if (/champ|챔피언|최고|expert|master|^4$|^5$/.test(s)) n = 4;
    }
    n = Math.max(1, Math.min(4, n));
    var out = '';
    for (var i = 0; i < 4; i++) out += i < n ? '★' : '☆';
    return out;
  }

  function normalizeRewards(r) {
    r = r || {};
    return { coins: num(r.coins, 0), tickets: num(r.tickets, 0), dust: num(r.dust, 0) };
  }

  function readStoredEnergyType() {
    try {
      if (window.GameState && typeof window.GameState.getEnergyType === 'function') {
        var e = window.GameState.getEnergyType();
        if (isEnergyElement(e)) return e;
      }
    } catch (err) {}
    return null;
  }
  function dominantEnergy(cards) {
    var counts = {}, best = null, n = 0;
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      if (!c || !isMonsterCard(c)) continue;
      if (!c.element || c.element === 'colorless') continue;
      counts[c.element] = (counts[c.element] || 0) + 1;
    }
    for (var k in counts) if (counts[k] > n) { n = counts[k]; best = k; }
    return best;
  }

  function readDeckInfo() {
    var GS = window.GameState;
    var ids = [];
    try { if (GS && typeof GS.getDeck === 'function') ids = GS.getDeck() || []; } catch (e) { ids = []; }
    if (!Array.isArray(ids)) ids = [];
    var cards = [], basics = 0;
    for (var i = 0; i < ids.length; i++) {
      var c = cardById(ids[i]);
      if (c) { cards.push(c); if (isBasicCard(c)) basics++; }
    }
    var size = deckSize();
    var ok = cards.length === size && basics >= 1;
    var stored = readStoredEnergyType();
    var dom = dominantEnergy(cards);
    var energy = stored || dom || 'fire';
    return { ids: ids, cards: cards, size: cards.length, basics: basics, ok: ok, energy: energy, dominant: dom, stored: stored };
  }

  function ownedPool() {
    var out = [];
    var list = allCards();
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (!c) continue;
      var owned = 0;
      try { if (window.GameState && typeof window.GameState.getCount === 'function') owned = num(window.GameState.getCount(c.id), 0); } catch (e) {}
      if (owned > 0) out.push({ card: c, limit: Math.min(owned, maxCopies()) });
    }
    return out;
  }

  /* Pick a balanced deck (prefers one element) from a pool of {card, limit}. */
  function chooseDeckCards(pool, el, size) {
    size = size || deckSize();
    var picked = [], count = {};
    function add(card, limit) {
      if (!card || picked.length >= size) return false;
      var c = count[card.id] || 0;
      if (c >= limit) return false;
      count[card.id] = c + 1;
      picked.push(card);
      return true;
    }
    var monsters = [], trainers = [];
    for (var i = 0; i < pool.length; i++) {
      var p = pool[i];
      if (!p || !p.card) continue;
      if (isMonsterCard(p.card)) monsters.push(p);
      else trainers.push(p);
    }
    var sameEl = [], otherEl = [];
    for (var m = 0; m < monsters.length; m++) {
      if (monsters[m].card.element === el) sameEl.push(monsters[m]);
      else otherEl.push(monsters[m]);
    }
    function feed(list) {
      for (var a = 0; a < list.length; a++) {
        var it = list[a], lim = Math.max(1, num(it.limit, 1));
        for (var b = 0; b < lim; b++) { if (!add(it.card, lim)) break; }
      }
    }
    // 1) monsters of chosen element: basics first, then evolutions
    feed(sameEl.filter(function (p) { return isBasicCard(p.card); }));
    feed(sameEl.filter(function (p) { return !isBasicCard(p.card); }));
    // 2) trainers
    feed(trainers);
    // 3) other-element basics then evolutions
    feed(otherEl.filter(function (p) { return isBasicCard(p.card); }));
    feed(otherEl.filter(function (p) { return !isBasicCard(p.card); }));
    // 4) top up with anything remaining (unused copies)
    feed(pool);
    // ensure at least one basic
    var hasBasic = false;
    for (var q = 0; q < picked.length; q++) if (isBasicCard(picked[q])) { hasBasic = true; break; }
    if (!hasBasic) {
      for (var r = 0; r < pool.length; r++) {
        if (isBasicCard(pool[r].card)) { if (picked.length) picked[picked.length - 1] = pool[r].card; else picked.push(pool[r].card); break; }
      }
    }
    return picked.slice(0, size);
  }

  function tryAutoFixDeck(info) {
    var GS = window.GameState;
    var el = info.energy || readStoredEnergyType() || dominantEnergy(info.cards) || 'fire';
    if (GS && typeof GS.autoBuildDeck === 'function') {
      try { GS.autoBuildDeck(el); } catch (e) {}
      if (readDeckInfo().ok) return true;
    }
    if (GS && typeof GS.setDeck === 'function') {
      var picked = chooseDeckCards(ownedPool(), el, deckSize());
      if (picked.length === deckSize()) {
        try { GS.setDeck(picked.map(function (c) { return c.id; })); } catch (e) {}
        if (readDeckInfo().ok) return true;
      }
    }
    return false;
  }

  function ensureFaceMonsters(cards, fallbackEl) {
    var list = allCards();
    var faceAll = list.filter(function (c) { return isMonsterCard(c) && hasFaceArt(c); });
    if (!faceAll.length) return cards;
    var used = {};
    var out = [];
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      if (!isMonsterCard(c) || hasFaceArt(c)) {
        out.push(c);
        used[c.id] = (used[c.id] || 0) + 1;
        continue;
      }
      var el = c.element || fallbackEl || 'fire';
      var st = stageOf(c);
      var candidates = faceAll.filter(function (fc) { return fc.element === el && stageOf(fc) === st && (used[fc.id] || 0) < maxCopies(); });
      if (!candidates.length) candidates = faceAll.filter(function (fc) { return fc.element === el && (used[fc.id] || 0) < maxCopies(); });
      if (!candidates.length) candidates = faceAll.filter(function (fc) { return stageOf(fc) === st && (used[fc.id] || 0) < maxCopies(); });
      if (!candidates.length) candidates = faceAll;
      var pick = candidates[i % candidates.length];
      out.push(pick);
      used[pick.id] = (used[pick.id] || 0) + 1;
    }
    // 기본 몬스터가 1장 이상 남도록 보장
    if (!out.some(isBasicCard)) {
      var basicFace = faceAll.filter(function (fc) { return isBasicCard(fc) && fc.element === (fallbackEl || 'fire'); });
      if (!basicFace.length) basicFace = faceAll.filter(isBasicCard);
      if (basicFace.length && out.length) out[0] = basicFace[0];
    }
    return out;
  }

  function buildPlayerDeck(forcedIds) {
    // v1.7: '같은 덱으로 재도전' — 직전 배틀에 쓴 덱 스냅샷이 있으면 그대로 다시 쓴다.
    if (Array.isArray(forcedIds) && forcedIds.length) {
      var forcedCards = [];
      for (var fi = 0; fi < forcedIds.length; fi++) {
        var fc = cardById(forcedIds[fi]);
        if (fc) forcedCards.push(fc);
      }
      if (forcedCards.length === deckSize() && forcedCards.some(isBasicCard)) return forcedCards;
    }
    var info = readDeckInfo();
    var el = info.energy || 'fire';
    if (info.ok) return ensureFaceMonsters(info.cards, el);
    // 자동 덱 구성 시 얼굴 합성 일러스트(v1.2/v1.4) 몬스터 우선 선택
    var owned = ownedPool();
    var ownedFace = owned.filter(function (p) { return !isMonsterCard(p.card) || hasFaceArt(p.card); });
    if (ownedFace.length) {
      var pf = chooseDeckCards(ownedFace, el, deckSize());
      if (pf.length === deckSize() && pf.some(isBasicCard)) return ensureFaceMonsters(pf, el);
    }
    var picked = chooseDeckCards(owned, el, deckSize());
    if (picked.length === deckSize()) {
      var cards = picked;
      if (cards.length === deckSize() && cards.some(isBasicCard)) return ensureFaceMonsters(cards, el);
    }
    // last resort: loaner deck from full card pool (face art preferred)
    var full = allCards();
    var fullFace = full.filter(function (c) { return !isMonsterCard(c) || hasFaceArt(c); }).map(function (c) { return { card: c, limit: maxCopies() }; });
    var loaner = chooseDeckCards(fullFace.length ? fullFace : full.map(function (c) { return { card: c, limit: maxCopies() }; }), el, deckSize());
    return ensureFaceMonsters(loaner, el);
  }

  function hasFaceArt(card) {
    if (!card) return false;
    if (card.atlas) return true;
    var img = String(card.image || '');
    return img.indexOf('custom/') >= 0 || img.indexOf('doong_flex') >= 0 || img.indexOf('dark_06') >= 0;
  }

  /* ── v1.7: AI 상대 덱 리뉴얼 — 상대 속성·난이도에 맞춰 신규 v17 카드들을 진화 체인째 섞는다 ── */
  function rarityRankOf(card) {
    var r = String(card && card.rarity || 'C').toUpperCase();
    if (r === 'CROWN') return 5;
    if (r === 'UR') return 4;
    if (r === 'SR') return 3;
    if (r === 'R') return 2;
    return 1;
  }
  function aiTierLimits(ai) {
    var d = num(ai && ai.difficulty, 3);
    if (d <= 2) return { maxRarity: 2, exBudget: 0 };   // 입문·초급: C·R 위주
    if (d <= 3) return { maxRarity: 3, exBudget: 0 };   // 중급: SR 쇼케이스
    if (d === 4) return { maxRarity: 4, exBudget: 1 };  // 고급: SR + EX 1장
    return { maxRarity: 4, exBudget: 2 };               // 챔피언급: EX 2장(EX는 1장씩만)
  }
  var AI_TRAINER_ORDER = [
    'trainer_monsterball', 'trainer_potion', 'trainer_super_potion', 'trainer_researcher_note',
    'trainer_switch', 'trainer_energy_booster', 'trainer_lucky_charm', 'trainer_tactical_order',
    'trainer_evolution_incense', 'trainer_sage_scroll', 'trainer_energy_recycle'
  ];

  function buildAIDeck(ai) {
    var el = isEnergyElement(ai.element) ? ai.element : 'fire';
    var size = deckSize();
    var list = allCards();
    var lim = aiTierLimits(ai);
    var MONSTER_CAP = Math.max(10, size - 6);   // 20장 중 트레이너 6장, 몬스터 14장
    var v17El = [], legacyEl = [], trainers = [];
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (!c) continue;
      if (!isMonsterCard(c)) { trainers.push(c); continue; }
      if (!hasFaceArt(c)) continue;
      if (String(c.id || '').indexOf('v17_') === 0) {
        if (c.element === el) v17El.push(c);
      } else if (c.element === el) {
        legacyEl.push(c);
      }
    }

    var picked = [], count = {}, exUsed = 0;
    function canPut(card, n) {
      if (!card) return 0;
      var room = maxCopies() - (count[card.id] || 0);
      var want = Math.min(n, room, size - picked.length);
      if (card.isEx) want = Math.min(want, 1, lim.exBudget - exUsed);
      return Math.max(0, want);
    }
    function put(card, n) {
      var k = canPut(card, n);
      for (var j = 0; j < k; j++) {
        if (picked.length >= size) break;
        count[card.id] = (count[card.id] || 0) + 1;
        if (card.isEx) exUsed++;
        picked.push(card);
      }
      return k;
    }
    function monsterCount() {
      var n = 0;
      for (var m = 0; m < picked.length; m++) if (isMonsterCard(picked[m])) n++;
      return n;
    }

    /* v17 카드로 진화 라인 구성: [기본] / [기본,1진화] / [기본,1진화,2진화] */
    var lines = [], inLine = {};
    for (var b = 0; b < v17El.length; b++) {
      var basic = v17El[b];
      if (!isBasicCard(basic)) continue;
      var line = [basic];
      inLine[basic.id] = true;
      var s1 = null, s2 = null;
      for (var j = 0; j < v17El.length; j++) {
        if (v17El[j].evolvesFrom === basic.id) { s1 = v17El[j]; break; }
      }
      if (s1) {
        line.push(s1);
        inLine[s1.id] = true;
        for (var j2 = 0; j2 < v17El.length; j2++) {
          if (v17El[j2].evolvesFrom === s1.id) { s2 = v17El[j2]; break; }
        }
        if (s2) { line.push(s2); inLine[s2.id] = true; }
      }
      var maxR = 0;
      for (var k = 0; k < line.length; k++) maxR = Math.max(maxR, rarityRankOf(line[k]));
      if (maxR > lim.maxRarity) continue;
      lines.push({ cards: line, maxR: maxR, rnd: Math.random() });
    }
    /* 등급 취향: 저난도는 C·R 위주, 중난도는 SR·EX 1장, 고난도는 EX·SR 쇼케이스 */
    var targetR = lim.maxRarity;
    lines.sort(function (a, b) {
      var da = Math.abs(a.maxR - targetR), db = Math.abs(b.maxR - targetR);
      if (da !== db) return da - db;
      return a.rnd - b.rnd;
    });
    function lineCopies(line) {
      var out = [];
      for (var ix = 0; ix < line.length; ix++) {
        var cc = line[ix];
        var want = ix === 0 ? 2 : (ix === 1 ? 2 : 1);
        if (cc.isEx) want = 1;
        out.push({ card: cc, n: want });
      }
      return out;
    }
    function lineFits(has) {
      if (!has) return false;
      var room = size - picked.length;
      var need = 0, exNeed = 0;
      for (var q = 0; q < has.length; q++) {
        var h = has[q];
        var canAdd = Math.min(h.n, maxCopies() - (count[h.card.id] || 0));
        need += canAdd;
        if (h.card.isEx) exNeed += canAdd;
      }
      return need > 0 && need <= room && exUsed + exNeed <= lim.exBudget;
    }
    for (var li = 0; li < lines.length && monsterCount() < MONSTER_CAP; li++) {
      var copies = lineCopies(lines[li].cards);
      var total = 0;
      for (var ci = 0; ci < copies.length; ci++) total += copies[ci].n;
      if (monsterCount() + total > MONSTER_CAP) continue;
      if (!lineFits(copies)) continue;
      for (var cj = 0; cj < copies.length; cj++) put(copies[cj].card, copies[cj].n);
    }
    /* 단독 기본 몬스터(진화 없는 v17)로 채우기 */
    var solos = v17El.filter(function (cc) { return isBasicCard(cc) && !inLine[cc.id] && rarityRankOf(cc) <= lim.maxRarity; });
    for (var si = 0; si < solos.length && monsterCount() < MONSTER_CAP; si++) {
      if (picked.length >= size) break;
      put(solos[si], 2);
    }
    /* 그래도 부족하면 기존 얼굴 몬스터로 보충 */
    for (var le = 0; le < legacyEl.length && monsterCount() < MONSTER_CAP; le++) {
      if (picked.length >= size) break;
      put(legacyEl[le], 2);
    }
    /* 트레이너 6장: 익숙한 순서로 2장씩 채운다 */
    var trainerById = {};
    for (var ti = 0; ti < trainers.length; ti++) trainerById[trainers[ti].id] = trainers[ti];
    for (var to = 0; to < AI_TRAINER_ORDER.length && picked.length < size; to++) {
      var tr = trainerById[AI_TRAINER_ORDER[to]];
      if (tr) put(tr, 2);
    }
    for (var tx = 0; tx < trainers.length && picked.length < size; tx++) put(trainers[tx], 2);

    /* 최종 검증: 20장·기본 몬스터 1장 이상. 실패 시 기존 방식으로 폴백 */
    var hasBasic = false;
    for (var q2 = 0; q2 < picked.length; q2++) if (isBasicCard(picked[q2])) { hasBasic = true; break; }
    if (picked.length >= size && hasBasic) return picked.slice(0, size);

    var faceMons = list.filter(function (cc) { return isMonsterCard(cc) && hasFaceArt(cc); });
    var pool = [];
    for (var p1 = 0; p1 < faceMons.length; p1++) pool.push({ card: faceMons[p1], limit: maxCopies() });
    for (var p2 = 0; p2 < trainers.length; p2++) pool.push({ card: trainers[p2], limit: maxCopies() });
    var built = chooseDeckCards(pool, el, size);
    if (built.length < size) {
      built = chooseDeckCards(list.map(function (cc) { return { card: cc, limit: maxCopies() }; }), el, size);
    }
    return built.slice(0, size);
  }

  /* ======================================================================
   *  Battle model
   * ====================================================================== */
  function newInst(card, owner) {
    var st = statsFor(card, owner === 'player');
    return {
      uid: ++uidCounter,
      card: card,
      owner: owner,
      maxHp: Math.max(1, num(st.hp, 10)),
      damage: 0,
      energy: [],
      attacks: st.attacks || [],
      enteredTurn: 0,
      evolved: false,
      nextAttackBonus: 0
    };
  }
  function hpLeft(inst) { return Math.max(0, inst.maxHp - inst.damage); }
  function instAttacks(inst) {
    if (inst && Array.isArray(inst.attacks) && inst.attacks.length) return inst.attacks;
    return inst && inst.card && Array.isArray(inst.card.attacks) ? inst.card.attacks : [];
  }

  function later(ms, fn) {
    var b = S.B;
    if (!b) return null;
    var tk = b.token;
    return setTimeout(function () {
      if (!S.B || S.B.token !== tk || S.B.over) return;
      fn();
    }, ms);
  }

  function addLog(b, text) {
    if (!b) return;
    if (!Array.isArray(b.log)) b.log = [];
    b.log.unshift({ t: b.turnNo, text: String(text) });
    if (b.log.length > 40) b.log.pop();
  }

  /* ======================================================================
   *  Pocket-style gimmicks: trash / energy boost / bench shield / KO points
   *  + live damage log helpers
   * ====================================================================== */
  var BENCH_PROTECTED = true; // bench monsters are shielded from basic-attack splash damage
  var SHIELD_SVG = '<svg viewBox="0 0 24 24" width="9" height="9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.6-3 8-7 10-4-2-7-5.4-7-10V6l7-3z"/></svg>';
  var TRASH_SVG = '<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6.5 7l1 13h9l1-13"/><path d="M10 11v6M14 11v6"/></svg>';

  function getBattleStats(b) {
    if (!b) return null;
    if (!b.stats || typeof b.stats !== 'object') b.stats = { dmgByCard: {}, totalDmg: 0, hits: 0, bestHit: 0, bestHitName: '' };
    if (!b.stats.dmgByCard || typeof b.stats.dmgByCard !== 'object') b.stats.dmgByCard = {};
    return b.stats;
  }

  /* 내 카드별 누적 데미지 / 공격 횟수 / 최고 한 방 기록 */
  function recordDamageDealt(card, hit, dealt, kos) {
    var b = S.B;
    var st = getBattleStats(b);
    if (!st || !card) return;
    var id = card.id || card.name || 'unknown';
    var e = st.dmgByCard[id];
    if (!e) {
      e = st.dmgByCard[id] = {
        id: id,
        name: card.name || '둥켓몬',
        element: card.element || 'colorless',
        total: 0,
        hits: 0,
        best: 0,
        kos: 0
      };
    }
    var d = Math.max(0, num(dealt, 0));
    var h = Math.max(0, num(hit, 0));
    e.total += d;
    e.hits += 1;
    if (h > e.best) e.best = h;
    if (kos) e.kos += 1;
    st.totalDmg += d;
    st.hits += 1;
    if (h > st.bestHit) { st.bestHit = h; st.bestHitName = e.name; }
  }

  function summarizeDamage(b) {
    var st = getBattleStats(b) || { dmgByCard: {}, totalDmg: 0, hits: 0, bestHit: 0, bestHitName: '' };
    var list = [];
    for (var k in st.dmgByCard) {
      if (Object.prototype.hasOwnProperty.call(st.dmgByCard, k)) list.push(st.dmgByCard[k]);
    }
    list.sort(function (a, c) { return (c.total - a.total) || (c.best - a.best) || (c.hits - a.hits); });
    var pTurns = b ? Math.max(1, num(b.playerTurnCount, 1)) : 1;
    return {
      cards: list,
      mvp: list.length ? list[0] : null,
      totalDmg: num(st.totalDmg, 0),
      hits: num(st.hits, 0),
      bestHit: num(st.bestHit, 0),
      bestHitName: st.bestHitName || '',
      perTurn: st.hits ? Math.round(num(st.totalDmg, 0) / pTurns) : 0,
      turns: b ? num(b.turnNo, 0) : 0,
      points: b ? { player: num(b.player.points, 0), ai: num(b.aiSide.points, 0) } : { player: 0, ai: 0 },
      koCount: b ? { player: num(b.koCount && b.koCount.player, 0), ai: num(b.koCount && b.koCount.ai, 0) } : { player: 0, ai: 0 }
    };
  }

  /* 에너지 부스트: 추가 에너지 1개 부착 + 시각 연출 + 로그 */
  function attachBonusEnergy(actor, inst, source) {
    var b = S.B;
    if (!b || b.over || !inst) return false;
    var side = actor === 'player' ? b.player : b.aiSide;
    inst.energy.push(side.energyType);
    b.energyBoosts = num(b.energyBoosts, 0) + 1;
    addLog(b, '⚡ ' + (actor === 'ai' ? '상대 ' : '') + '에너지 부스트! ' + inst.card.name + '에 ' + elInfo(side.energyType).name + ' 에너지 +1 (' + inst.energy.length + ')' + (source ? ' · ' + source : ''));
    audio('coin');
    S.fx = {
      popups: [{ uid: inst.uid, text: '+E 부스트!', kind: 'boost' }],
      energyRing: { uid: inst.uid, color: elColor(side.energyType), boost: true }
    };
    return true;
  }

  function drawOpeningHand(side) {
    var hand = [];
    for (var tries = 0; tries < 40; tries++) {
      hand = [];
      for (var i = 0; i < 5 && side.deck.length; i++) hand.push(side.deck.pop());
      var hasBasic = false;
      for (var h = 0; h < hand.length; h++) if (isBasicCard(hand[h].card)) { hasBasic = true; break; }
      if (hasBasic) return hand;
      var deckHasBasic = false;
      for (var d = 0; d < side.deck.length; d++) if (isBasicCard(side.deck[d].card)) { deckHasBasic = true; break; }
      if (!deckHasBasic) return hand;
      // mulligan: put hand back and reshuffle
      side.deck = shuffle(side.deck.concat(hand));
      hand = [];
    }
    // 40회 재셔플 후에도 기본 카드가 없으면 덱에서 직접 1장 교환해 최소 1장을 100% 보장
    var finalHasBasic = false;
    for (var fh = 0; fh < hand.length; fh++) if (isBasicCard(hand[fh].card)) { finalHasBasic = true; break; }
    if (!finalHasBasic && side.deck.length && hand.length) {
      for (var fd = 0; fd < side.deck.length; fd++) {
        if (isBasicCard(side.deck[fd].card)) {
          var basicInst = side.deck.splice(fd, 1)[0];
          var swapped = hand.pop();
          side.deck.push(swapped);
          side.deck = shuffle(side.deck);
          hand.push(basicInst);
          break;
        }
      }
    }
    return hand;
  }

  function initialActive(side) {
    var hi = -1, best = -Infinity;
    for (var i = 0; i < side.hand.length; i++) {
      var inst = side.hand[i];
      if (!isBasicCard(inst.card)) continue;
      var sc = num(inst.maxHp, 0) - (inst.card.isEx ? 12 : 0);
      if (sc > best) { best = sc; hi = i; }
    }
    if (hi >= 0) {
      var picked = side.hand.splice(hi, 1)[0];
      picked.enteredTurn = 0;
      side.active = picked;
      return picked;
    }
    return null;
  }

  function drawCards(actor, n, logIt) {
    var b = S.B;
    if (!b) return 0;
    var side = actor === 'player' ? b.player : b.aiSide;
    var got = 0;
    for (var i = 0; i < n; i++) {
      if (!side.deck.length) break;
      side.hand.push(side.deck.pop());
      got++;
    }
    if (logIt) addLog(b, (actor === 'player' ? '내가' : '상대가') + ' 카드 ' + got + '장 드로우' + (got < n ? ' (덱 소진)' : ''));
    return got;
  }

  function findPlayerMonsterByUid(uid) {
    var b = S.B;
    if (!b) return null;
    var p = b.player;
    if (p.active && p.active.uid === uid) return p.active;
    for (var i = 0; i < p.bench.length; i++) if (p.bench[i].uid === uid) return p.bench[i];
    return null;
  }

  function findInHandByUid(side, uid) {
    for (var i = 0; i < side.hand.length; i++) if (side.hand[i].uid === uid) return i;
    return -1;
  }

  /* ======================================================================
   *  Setup / turn flow
   * ====================================================================== */
  function setupBattle(ai, forcedPlayerIds) {
    var pCards = buildPlayerDeck(forcedPlayerIds);
    var aCards = buildAIDeck(ai);
    S.lastDeckIds = pCards.map(function (c) { return c.id; });

    var pStored = readStoredEnergyType();
    var pEnergy = pStored || dominantEnergy(pCards) || 'fire';
    var aEnergy = isEnergyElement(ai.element) ? ai.element : (dominantEnergy(aCards) || 'fire');

    var b = {
      token: ++uidCounter,
      ai: ai,
      turn: 'player',
      turnNo: 0,
      playerTurnCount: 0,
      aiTurnCount: 0,
      busy: false,
      over: false,
      setupPhase: true,       // 시작 전 선봉 기본 둥켓몬 직접 선택 (Pocket 룰)
      tossPhase: false,       // 선공/후공 코인 토스 연출 중
      aiTried: {},
      goingFirst: (Math.random() < 0.5 ? 'player' : 'ai'),   // Pocket 코인 토스: 선공/후공 랜덤 결정
      lastGain: null,         // { side, from, to } — 방금 켜진 포인트 구슬 연출(1회성)
      player: { deck: [], hand: [], active: null, bench: [], points: 0, discard: [], energyType: pEnergy, nextEnergy: pEnergy, energyOrb: 0 },
      aiSide: { deck: [], hand: [], active: null, bench: [], points: 0, discard: [], energyType: aEnergy, nextEnergy: aEnergy, energyOrb: 0 },
      log: [],
      flags: { energyUsed: false, supporterUsed: false, evolvedThisTurn: false, attacked: false, energyLocked: false, attackLocked: false },
      koCount: { player: 0, ai: 0 },          // 기절 카운터 (player = 내가 기절시킨 수)
      energyBoosts: 0,                          // 에너지 부스트 발동 횟수
      stats: { dmgByCard: {}, totalDmg: 0, hits: 0, bestHit: 0, bestHitName: '' }
    };

    b.player.deck = shuffle(pCards.map(function (c) { return newInst(c, 'player'); }));
    b.aiSide.deck = shuffle(aCards.map(function (c) { return newInst(c, 'ai'); }));
    b.player.hand = drawOpeningHand(b.player);
    b.aiSide.hand = drawOpeningHand(b.aiSide);
    var aa = initialActive(b.aiSide);

    S.B = b;
    S.screen = 'battle';
    S.sheet = null;
    S.armedEnergy = false;
    S.pending = null;
    S.surrenderAsk = false;
    S.fx = null;
    S.result = null;
    S.drag = null;
    S.trashSide = null;

    addLog(b, ai.name + '와(과)의 배틀 준비! (상대 에너지 ' + elInfo(aEnergy).name + ')');
    if (aa) addLog(b, '상대의 ' + aa.card.name + '이(가) 준비됐어요. 선봉 둥켓몬을 고르세요!');

    // 만약 손패에 기본 몬스터가 전혀 없는 극단적 예외라면 즉시 자동 진행
    var basics = b.player.hand.filter(function (it) { return isBasicCard(it.card); });
    if (!basics.length) {
      b.setupPhase = false;
      var paFallback = initialActive(b.player);
      if (paFallback) addLog(b, paFallback.card.name + '을(를) 필드에 내보냈다!');
      startTurn('player');
    }
  }

  function startTurn(side) {
    var b = S.B;
    if (!b || b.over) return;
    b.turn = side;
    b.turnNo++;
    if (side === 'player') b.playerTurnCount++; else b.aiTurnCount++;
    // 포켓몬 TCG Pocket 선공 규칙: 선공의 첫 턴에는 에너지 존 부착과 공격이 불가능하다.
    // 후공(상대)의 첫 턴은 제한 없이 에너지 부착·공격이 가능하므로 AI 흐름은 그대로 동작한다.
    var firstTurnLocked = (side === b.goingFirst && b.turnNo === 1);
    b.flags = { energyUsed: false, supporterUsed: false, evolvedThisTurn: false, attacked: false, energyLocked: firstTurnLocked, attackLocked: firstTurnLocked };
    b.aiTried = {};
    b.lastGain = null;
    b.busy = false;
    S.sheet = null;
    S.armedEnergy = false;
    S.pending = null;
    S.fx = null;

    if (side === 'player' && !b.player.active) {
      if (!b.player.bench.length) { endBattle(false, '내 필드 전멸...'); return; }
      b.promotePhase = true;
      b.promoteDone = function () { startTurn('player'); };
      paint();
      return;
    }
    if (side === 'ai' && !b.aiSide.active && !b.aiSide.bench.length) {
      endBattle(true, '상대 필드 전멸!');
      return;
    }

    var sd = side === 'player' ? b.player : b.aiSide;
    // any leftover "next attack" buffs expire as the turn changes
    clearNextBonuses(b.player);
    clearNextBonuses(b.aiSide);
    var drawn = drawCards(side, 1, false);
    // Energy Zone: the NEXT preview orb is wired to side.nextEnergy (this deck's energy type)
    sd.nextEnergy = sd.energyType;
    sd.energyOrb = firstTurnLocked ? 0 : 1;

    if (side === 'player') {
      addLog(b, ' 내 턴 시작! (턴 ' + b.turnNo + ')');
      if (drawn) addLog(b, '카드 1장 드로우');
      if (firstTurnLocked) addLog(b, ' 선공 1턴 규칙: 에너지 부착·공격 제한');
      paint();
    } else {
      addLog(b, ' 상대 턴 시작!');
      paint();
      scheduleAI();
    }
  }

  function endPlayerTurn() {
    var b = S.B;
    if (!b || b.over) return;
    b.busy = true;
    S.sheet = null; S.armedEnergy = false; S.pending = null; S.fx = null;
    addLog(b, ' 내 턴 종료');
    paint();
    later(420, function () { startTurn('ai'); });
  }

  function endAITurn() {
    var b = S.B;
    if (!b || b.over) return;
    b.busy = true;
    S.sheet = null; S.armedEnergy = false; S.pending = null; S.fx = null;
    addLog(b, ' 상대 턴 종료');
    paint();
    later(420, function () { startTurn('player'); });
  }

  /* ======================================================================
   *  Player actions
   * ====================================================================== */
  function attachEnergyTo(inst) {
    var b = S.B;
    if (!b || b.over || !inst) return;
    var p = b.player;
    if (b.turn !== 'player' || b.busy) return;
    if (b.flags.energyLocked) {
      toast('선공 1턴에는 에너지를 부착할 수 없어요!');
      S.armedEnergy = false;
      paint();
      return;
    }
    if (p.energyOrb <= 0 || b.flags.energyUsed) {
      toast('이번 턴에는 이미 에너지를 부착했어요');
      S.armedEnergy = false;
      paint();
      return;
    }
    inst.energy.push(p.energyType);
    p.energyOrb = 0;
    b.flags.energyUsed = true;
    S.armedEnergy = false;
    addLog(b, inst.card.name + '에 ' + elInfo(p.energyType).name + ' 에너지 부착 (' + inst.energy.length + ')');
    audio('coin');
    S.fx = { popups: [{ uid: inst.uid, text: '+E', kind: 'energy' }], energyRing: { uid: inst.uid, color: elColor(p.energyType) } };
    paint();
  }

  function isFirstTurnFor(b, side) {
    if (!b) return false;
    if (b.turnNo <= 1) return true;
    if (side === b.player) return num(b.playerTurnCount, 0) <= 1;
    if (side === b.aiSide) return num(b.aiTurnCount, 0) <= 1;
    return false;
  }

  function findEvolveTarget(side, stageCard) {
    var ef = stageCard && stageCard.evolvesFrom;
    if (!ef) return null;
    var b = S.B;
    if (!b || b.setupPhase) return null;
    if (isFirstTurnFor(b, side)) return null; // 각 플레이어의 첫 턴에는 진화 불가
    if (b.flags && b.flags.evolvedThisTurn) return null; // 한 턴에 한 번만 진화 가능
    var cands = [];
    if (side.active) cands.push(side.active);
    for (var i = 0; i < side.bench.length; i++) cands.push(side.bench[i]);
    for (var j = 0; j < cands.length; j++) {
      var m = cands[j];
      if (!(m.card.id === ef || m.card.name === ef)) continue;
      if (m.enteredTurn >= b.turnNo) continue; // 이번 턴에 냈거나 진화한 몬스터는 진화 불가
      return m;
    }
    return null;
  }
  function hasMatchingBasicJustPlayed(side, stageCard) {
    var ef = stageCard && stageCard.evolvesFrom;
    if (!ef) return false;
    var b = S.B;
    var cands = [];
    if (side.active) cands.push(side.active);
    for (var i = 0; i < side.bench.length; i++) cands.push(side.bench[i]);
    for (var j = 0; j < cands.length; j++) {
      var m = cands[j];
      if (!(m.card.id === ef || m.card.name === ef)) continue;
      if (m.enteredTurn >= b.turnNo) return true;
    }
    return false;
  }

  function doEvolve(actor, targetInst, stageInst, handIdx) {
    var b = S.B;
    if (!b) return;
    var side = actor === 'player' ? b.player : b.aiSide;
    var oldCard = targetInst.card;
    var newCard = stageInst.card;
    var st = statsFor(newCard, actor === 'player');
    side.hand.splice(handIdx, 1);
    side.discard.push({ uid: stageInst.uid, card: oldCard, owner: actor });
    targetInst.card = newCard;
    targetInst.maxHp = Math.max(1, num(st.hp, 10));
    targetInst.attacks = st.attacks || [];
    targetInst.evolved = true;
    targetInst.enteredTurn = b.turnNo;
    if (b.flags) b.flags.evolvedThisTurn = true;
    if (targetInst.maxHp - targetInst.damage < 1) targetInst.damage = targetInst.maxHp - 1;
    addLog(b, ' 진화! ' + (actor === 'ai' ? '상대 ' : '') + oldCard.name + ' → ' + newCard.name);
    audio('evolve');
    S.sheet = null;
    S.fx = { popups: [{ uid: targetInst.uid, text: ' 진화!', kind: 'evolve' }] };
  }

  function canRetreatFor(side) {
    if (!side.active) return { ok: false, reason: '필드에 몬스터가 없어요' };
    if (!side.bench.length) return { ok: false, reason: '벤치에 몬스터가 없어요' };
    var cost = Math.max(0, num(side.active.card.retreat, 0));
    if (side.active.energy.length < cost) return { ok: false, reason: '후퇴 에너지 부족 (' + side.active.energy.length + '/' + cost + ')' };
    return { ok: true, cost: cost };
  }

  function doRetreat(actor, benchIdx) {
    var b = S.B;
    if (!b) return false;
    var side = actor === 'player' ? b.player : b.aiSide;
    var target = side.bench[benchIdx];
    if (!target || !side.active) return false;
    var old = side.active;
    var cost = Math.max(0, num(old.card.retreat, 0));
    if (old.energy.length < cost) return false;
    old.energy.splice(0, cost);
    side.bench[benchIdx] = old;
    side.active = target;
    addLog(b, ' ' + (actor === 'ai' ? '상대 ' : '') + old.card.name + ' 후퇴 → ' + target.card.name + ' 투입!');
    audio('tap');
    S.fx = { popups: [{ uid: target.uid, text: '투입!', kind: 'evolve' }] };
    return true;
  }

  function onOrbTap() {
    var b = S.B;
    if (!b || b.over || b.busy || b.turn !== 'player' || S.pending) return;
    var p = b.player;
    if (b.flags.energyLocked) { toast('선공 1턴에는 에너지를 부착할 수 없어요!'); return; }
    if (p.energyOrb <= 0 || b.flags.energyUsed) { toast('이번 턴 에너지는 이미 사용했어요'); return; }
    S.armedEnergy = !S.armedEnergy;
    S.sheet = null;
    audio('tap');
    paint();
  }

  function onTileTap(sideKey, zone, idx) {
    var b = S.B;
    if (!b || b.over || b.busy || b.turn !== 'player') return;
    var p = b.player;
    var inst = null;
    if (sideKey === 'player') {
      inst = zone === 'active' ? p.active : (p.bench[num(idx, 0)] || null);
    }
    if (S.pending && (S.pending.type === 'retreatPick' || S.pending.type === 'switchPick')) {
      if (sideKey === 'player' && zone === 'bench' && inst) resolveBenchPick(num(idx, 0));
      else if (sideKey === 'player') toast('벤치 몬스터를 탭하세요');
      return;
    }
    if (sideKey !== 'player' || !inst) return;
    if (S.armedEnergy) { attachEnergyTo(inst); return; }
    S.sheet = { uid: inst.uid };
    audio('tap');
    paint();
  }

  function resolveBenchPick(idx) {
    var b = S.B;
    if (!b || !S.pending) return;
    var p = b.player;
    var target = p.bench[idx];
    if (!target) return;

    if (S.pending.type === 'retreatPick') {
      var rr = canRetreatFor(p);
      if (!rr.ok) { toast(rr.reason); S.pending = null; paint(); return; }
      var old = p.active;
      var cost = Math.max(0, num(old.card.retreat, 0));
      old.energy.splice(0, cost);
      p.bench[idx] = old;
      p.active = target;
      addLog(b, ' ' + old.card.name + ' 후퇴 → ' + target.card.name + ' 투입!');
      audio('tap');
      S.pending = null;
      S.fx = { popups: [{ uid: target.uid, text: '투입!', kind: 'evolve' }] };
      paint();
      return;
    }

    if (S.pending.type === 'switchPick') {
      var hi = findInHandByUid(p, S.pending.handUid);
      if (hi < 0) { S.pending = null; paint(); return; }
      var cardInst = p.hand[hi];
      if (!p.active) { S.pending = null; paint(); return; }
      var oldA = p.active;
      p.hand.splice(hi, 1);
      p.discard.push(cardInst);
      if (trainerKind(cardInst.card) === 'supporter') b.flags.supporterUsed = true;
      p.bench[idx] = oldA;
      p.active = target;
      addLog(b, ' 교체 스위치! ' + oldA.card.name + ' ↔ ' + target.card.name);
      audio('tap');
      S.pending = null;
      S.fx = { popups: [{ uid: target.uid, text: '교체!', kind: 'evolve' }] };
      paint();
    }
  }

  function cancelPending() {
    S.pending = null;
    S.armedEnergy = false;
    S.sheet = null;
    audio('tap');
    paint();
  }

  function onHandTap(uid) {
    var b = S.B;
    if (!b || b.over || b.busy || b.turn !== 'player') return;
    if (S.pending) { toast('먼저 선택을 완료해 주세요'); return; }
    var p = b.player;
    var idx = findInHandByUid(p, uid);
    if (idx < 0) return;
    var inst = p.hand[idx];
    var card = inst.card;

    if (isMonsterCard(card)) {
      if (isBasicCard(card)) {
        if (!p.active) {
          p.active = inst;
          p.hand.splice(idx, 1);
          inst.enteredTurn = b.turnNo;
          addLog(b, card.name + '을(를) 필드에 내보냈다!');
        } else if (p.bench.length < MAX_BENCH) {
          p.bench.push(inst);
          p.hand.splice(idx, 1);
          inst.enteredTurn = b.turnNo;
          addLog(b, card.name + '을(를) 벤치에 배치!');
        } else {
          toast('벤치가 가득 찼어요! (최대 3마리)');
          audio('tap');
          return;
        }
        audio('tap');
        S.sheet = null;
        S.armedEnergy = false;
        S.fx = { popups: [{ uid: inst.uid, text: '배치!', kind: 'evolve' }] };
        paint();
        return;
      }
      // stage 1+ -> evolve (화폐둥 다단 진화 포함 · 첫 턴 불가 · 1턴 1회 제한)
      if (isFirstTurnFor(b, p)) {
        toast('첫 턴에는 진화할 수 없어요!');
        audio('tap');
        return;
      }
      if (b.flags && b.flags.evolvedThisTurn) {
        toast('한 턴에 한 번만 진화할 수 있어요!');
        audio('tap');
        return;
      }
      var tgt = findEvolveTarget(p, card);
      if (!tgt) {
        toast(hasMatchingBasicJustPlayed(p, card) ? '방금 낸 몬스터는 이번 턴에 진화할 수 없어요!' : '진화할 이전 단계 몬스터가 필드에 없어요');
        audio('tap');
        return;
      }
      S.armedEnergy = false;
      doEvolve('player', tgt, inst, idx);
      paint();
      return;
    }

    // Trainer card
    S.armedEnergy = false;
    var res = executeTrainer('player', inst, { interactive: true });
    if (res && res.pending) { audio('tap'); paint(); return; }
    if (res && res.ok) { paint(); return; }
    audio('tap');
    paint();
  }

  function onEndTurnTap() {
    var b = S.B;
    if (!b || b.over || b.busy || b.turn !== 'player') return;
    if (S.pending) { toast('먼저 선택을 완료해 주세요'); return; }
    audio('tap');
    endPlayerTurn();
  }

  function onAttackTap(idx) {
    var b = S.B;
    if (!b || b.over || b.busy || b.turn !== 'player') return;
    var p = b.player;
    if (!p.active) return;
    if (b.flags.attackLocked) { toast('선공 1턴에는 공격할 수 없어요!'); return; }
    var atk = instAttacks(p.active)[idx];
    if (!atk) return;
    var cost = attackCost(atk);
    if (p.active.energy.length < cost) { toast('에너지가 부족해요 (' + p.active.energy.length + '/' + cost + ')'); return; }
    if (!b.aiSide.active) { toast('상대 필드에 몬스터가 없어요'); return; }
    S.sheet = null;
    doAttack('player', idx);
  }

  function onRetreatTap() {
    var b = S.B;
    if (!b || b.over || b.busy || b.turn !== 'player') return;
    var p = b.player;
    var rr = canRetreatFor(p);
    if (!rr.ok) { toast(rr.reason); return; }
    S.sheet = null;
    S.pending = { type: 'retreatPick' };
    S.armedEnergy = false;
    audio('tap');
    paint();
  }

  function onAttachFromSheet(uid) {
    var b = S.B;
    if (!b || b.over || b.busy || b.turn !== 'player') return;
    var inst = findPlayerMonsterByUid(uid);
    if (!inst) return;
    S.sheet = null;
    attachEnergyTo(inst);
  }

  /* ======================================================================
   *  Trainer / item effect resolver (effectId OR name/effectText fallback)
   * ====================================================================== */
  function numNear(text, words) {
    var s = String(text || '');
    for (var i = 0; i < words.length; i++) {
      var w = String(words[i]).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      var m = s.match(new RegExp(w + '[^0-9]{0,3}(\\d+)', 'i'));
      if (m) return parseInt(m[1], 10);
      var m2 = s.match(new RegExp('(\\d+)[^0-9]{0,4}' + w, 'i'));
      if (m2) return parseInt(m2[1], 10);
    }
    return null;
  }
  function extractDraw(text) {
    var s = String(text || '');
    var m = s.match(/(\d+)\s*장/) || s.match(/(?:뽑|드로우|draw)[^0-9]{0,4}(\d+)/i) || s.match(/(\d+)\s*cards?/i);
    return m ? parseInt(m[1], 10) : null;
  }

  function resolveEffect(card) {
    var id = String((card && card.effectId) || '').toLowerCase();
    var name = String((card && card.name) || '');
    var text = String((card && (card.effectText || card.desc)) || '');
    var blob = (id + ' ' + name + ' ' + text).toLowerCase().replace(/\s+/g, ' ');

    // explicit numeric fields from cards.js (healAmount / drawCount / buffAmount), then text fallbacks
    var healAmt = (card && typeof card.healAmount === 'number') ? Math.max(0, card.healAmount) : null;
    if (healAmt == null) healAmt = numNear(text, ['HP', '회복', 'HEAL']);
    if (healAmt == null) healAmt = numNear(id, ['heal', 'hp']);
    var drawAmt = (card && typeof card.drawCount === 'number') ? Math.max(0, card.drawCount) : null;
    if (drawAmt == null) drawAmt = extractDraw(text);
    if (drawAmt == null) drawAmt = numNear(id, ['draw']);
    var buffAmt = (card && typeof card.buffAmount === 'number') ? Math.max(0, card.buffAmount) : null;
    if (buffAmt == null) buffAmt = numNear(text, ['증가']);
    if (buffAmt == null) buffAmt = 20;

    // ---- 1) explicit effectId (cards.js standard) ----
    if (id === 'heal_draw' || id === 'heal_and_draw' || id === 'heal+draw') return { type: 'heal_draw', amount: healAmt != null ? healAmt : 20, draw: drawAmt != null ? drawAmt : 1 };
    if (id === 'heal' || id === 'potion' || /^heal[_\-]?\d*$/.test(id)) return { type: 'heal', amount: healAmt != null ? healAmt : 30 };
    if (id === 'draw' || id === 'draw_cards' || /^draw[_\-]?\d*$/.test(id)) return { type: 'draw', amount: drawAmt != null ? drawAmt : 2 };
    if (id === 'pokeball' || id === 'search_basic' || id === 'search' || id === 'ball') return { type: 'search_basic' };
    if (id === 'switch' || id === 'switch_out') return { type: 'switch' };
    if (id === 'energy' || id === 'energy_boost' || id === 'energy_attach' || id === 'attach_energy') return { type: 'energy' };
    if (id === 'attack_buff' || id === 'buff' || id === 'attack_boost' || id === 'power_boost') return { type: 'attack_buff', amount: buffAmt };
    if (id === 'tactics' || id === 'enemy_energy') return { type: 'tactics', amount: 20 };

    // ---- 2) name / effectText heuristics (for custom cards) ----
    var isHealWord = /회복|heal|상처약|potion/.test(blob);
    var isDrawWord = /뽑|드로우|draw|노트|연구원/.test(blob);
    if (/부적|lucky|charm/.test(blob) || (isHealWord && isDrawWord)) {
      return { type: 'heal_draw', amount: healAmt != null ? healAmt : 20, draw: drawAmt != null ? drawAmt : 1 };
    }
    if (/스위치|교체|switch/.test(blob)) return { type: 'switch' };
    if (/몬스터볼|몬스터 볼|포획|pokeball|search_basic|search basic|basic.*search/.test(blob)) return { type: 'search_basic' };
    if (/(다음|이번)[^.]{0,14}(데미지|공격)[^.]{0,10}(\+\s*\d+|증가|강화)|attack[_ ]?buff/.test(blob)) return { type: 'attack_buff', amount: buffAmt };
    if (/전술|명령|tactic|command|상대.*에너지.*(떼|제거|빼앗|버리)|에너지.*(떼|제거|빼앗)/.test(blob)) return { type: 'tactics', amount: 20 };
    if (/부스터|booster|에너지\s*(부착|충전|가속|boost)|energy\s*boost|에너지\s*1개|에너지\s*\+1|에너지를\s*부착/.test(blob)) return { type: 'energy' };
    if (isHealWord && !isDrawWord) return { type: 'heal', amount: healAmt != null ? healAmt : 30 };
    if (isDrawWord) return { type: 'draw', amount: drawAmt != null ? drawAmt : 2 };
    if (healAmt != null) return { type: 'heal', amount: healAmt };
    if (/회복|heal/.test(id)) return { type: 'heal', amount: healAmt != null ? healAmt : 30 };
    if (/draw/.test(id)) return { type: 'draw', amount: drawAmt != null ? drawAmt : 2 };
    if (/에너지|energy/.test(blob)) return { type: 'energy' };
    return { type: 'unknown' };
  }

  /* most-damaged monster among active + bench (active preferred on ties); null if nobody is hurt */
  function healTargetFor(side) {
    var cands = [];
    if (side.active) cands.push(side.active);
    for (var i = 0; i < side.bench.length; i++) cands.push(side.bench[i]);
    var best = null, bestDmg = 0;
    for (var j = 0; j < cands.length; j++) {
      if (cands[j].damage > bestDmg) { bestDmg = cands[j].damage; best = cands[j]; }
    }
    return best;
  }
  function anyDamaged(side) {
    if (side.active && side.active.damage > 0) return true;
    for (var i = 0; i < side.bench.length; i++) if (side.bench[i].damage > 0) return true;
    return false;
  }
  function clearNextBonuses(side) {
    if (side.active) side.active.nextAttackBonus = 0;
    for (var i = 0; i < side.bench.length; i++) side.bench[i].nextAttackBonus = 0;
  }

  function executeTrainer(actor, handInst, opts) {
    opts = opts || {};
    var b = S.B;
    if (!b || b.over) return { ok: false };
    var isPlayer = actor === 'player';
    var side = isPlayer ? b.player : b.aiSide;
    var foe = isPlayer ? b.aiSide : b.player;
    var card = handInst.card;
    var tkind = trainerKind(card);
    var interactive = !!opts.interactive;
    var who = isPlayer ? '' : '상대 ';

    if (tkind === 'supporter' && b.flags.supporterUsed) {
      if (interactive) toast('서포터는 한 턴에 1장만 사용할 수 있어요');
      return { ok: false, reason: 'supporter_used' };
    }
    var hi = findInHandByUid(side, handInst.uid);
    if (hi < 0) return { ok: false };
    var spec = resolveEffect(card);

    function fail(msg) { if (interactive) toast(msg); return { ok: false, reason: msg }; }
    function consume() {
      side.hand.splice(hi, 1);
      side.discard.push(handInst);
      if (tkind === 'supporter') b.flags.supporterUsed = true;
    }

    if (spec.type === 'heal') {
      var amt = spec.amount || 30;
      var healTarget = healTargetFor(side);
      if (!healTarget) return fail('회복할 데미지가 없어요');
      var healed = Math.min(amt, healTarget.damage);
      healTarget.damage -= healed;
      consume();
      addLog(b, ' ' + who + card.name + ' → ' + healTarget.card.name + ' HP +' + healed);
      if (isPlayer) { audio('coin'); S.fx = { popups: [{ uid: healTarget.uid, text: '+' + healed, kind: 'heal' }] }; }
      return { ok: true, used: true };
    }

    if (spec.type === 'heal_draw') {
      var amt2 = spec.amount || 20;
      var drawN = spec.draw == null ? 1 : spec.draw;
      var healTarget2 = healTargetFor(side);
      var healed2 = 0;
      if (healTarget2) { healed2 = Math.min(amt2, healTarget2.damage); healTarget2.damage -= healed2; }
      var gotD = drawCards(actor, drawN, false);
      consume();
      addLog(b, ' ' + who + card.name + ' → HP +' + healed2 + ' · 카드 ' + gotD + '장 드로우');
      if (isPlayer) {
        audio('coin');
        if (healTarget2 && healed2 > 0) S.fx = { popups: [{ uid: healTarget2.uid, text: '+' + healed2, kind: 'heal' }] };
      }
      return { ok: true, used: true };
    }

    if (spec.type === 'attack_buff') {
      if (!side.active) return fail('강화할 몬스터가 없어요');
      var buff = spec.amount || 20;
      side.active.nextAttackBonus = num(side.active.nextAttackBonus, 0) + buff;
      consume();
      addLog(b, ' ' + who + card.name + ' → ' + side.active.card.name + '의 다음 공격 +' + buff + ' 데미지!');
      if (isPlayer) { audio('coin'); S.fx = { popups: [{ uid: side.active.uid, text: '+' + buff + ' 공격', kind: 'evolve' }] }; }
      return { ok: true, used: true };
    }

    if (spec.type === 'draw') {
      var n = spec.amount || 2;
      if (!side.deck.length) return fail('덱에 카드가 없어요');
      var got = drawCards(actor, n, false);
      consume();
      addLog(b, ' ' + who + card.name + ' → 카드 ' + got + '장 드로우!');
      if (isPlayer) audio('tap');
      return { ok: true, used: true };
    }

    if (spec.type === 'search_basic') {
      var idxs = [];
      for (var d = 0; d < side.deck.length; d++) if (isBasicCard(side.deck[d].card)) idxs.push(d);
      if (!idxs.length) return fail('덱에 기본 몬스터가 없어요');
      var pick = idxs[Math.floor(Math.random() * idxs.length)];
      var pulled = side.deck.splice(pick, 1)[0];
      side.hand.push(pulled);
      side.deck = shuffle(side.deck);
      consume();
      addLog(b, ' ' + who + card.name + ' → ' + pulled.card.name + ' 꺼냈다!');
      if (isPlayer) audio('coin');
      return { ok: true, used: true };
    }

    if (spec.type === 'switch') {
      if (!side.active) return fail('필드에 몬스터가 없어요');
      if (!side.bench.length) return fail('교체할 벤치 몬스터가 없어요');
      if (isPlayer && interactive) {
        S.pending = { type: 'switchPick', handUid: handInst.uid };
        S.sheet = null;
        return { ok: true, pending: true };
      }
      var bi = pickPromoteIndex(side);
      var oldA = side.active;
      side.active = side.bench[bi];
      side.bench[bi] = oldA;
      consume();
      addLog(b, ' ' + who + card.name + ' → ' + side.active.card.name + ' 교체!');
      return { ok: true, used: true };
    }

    if (spec.type === 'energy') {
      if (!side.active) return fail('에너지를 부착할 몬스터가 없어요');
      consume();
      attachBonusEnergy(actor, side.active, card.name);
      return { ok: true, used: true };
    }

    if (spec.type === 'tactics') {
      if (!side.active && !(foe.active && foe.active.energy.length)) return fail('사용할 수 있는 상황이 아니에요');
      if (foe.active && foe.active.energy.length > 0) {
        foe.active.energy.pop();
        consume();
        addLog(b, ' ' + who + card.name + ' → 상대 ' + foe.active.card.name + '의 에너지 1개 제거!');
      } else if (side.active) {
        side.active.nextAttackBonus = num(side.active.nextAttackBonus, 0) + 20;
        consume();
        addLog(b, ' ' + who + card.name + ' → ' + side.active.card.name + ' 다음 공격 +20 데미지!');
      } else {
        return fail('사용할 수 있는 상황이 아니에요');
      }
      if (isPlayer) audio('coin');
      return { ok: true, used: true };
    }

    // Unknown effect -> graceful fallback: draw 1
    var got2 = drawCards(actor, 1, false);
    consume();
    addLog(b, ' ' + who + card.name + ' 사용' + (got2 ? ' → 카드 1장 드로우' : ''));
    if (isPlayer) audio('tap');
    return { ok: true, used: true };
  }

  /* ======================================================================
   *  Combat resolution
   * ====================================================================== */
  function calcAttackDamage(att, def, atk) {
    var base = attackDamage(atk);
    var weak = def ? isWeakTo(def.card, att.card.element) : false;
    var weakBonus = weak ? 20 : 0;
    var extra = num(att.nextAttackBonus, 0);
    return { base: base, weakBonus: weakBonus, extra: extra, total: base + weakBonus + extra, weak: weak };
  }

  function applyAttackSideEffect(att, def, atk, actor) {
    var res = { benchBlocked: false, benchIds: [], boostFx: null };
    var txt = String((atk && (atk.effect || atk.effectText)) || '');
    if (!txt) return res;
    var b = S.B;
    if (!b) return res;
    if (/회복|heal/i.test(txt)) {
      var hm = txt.match(/(\d+)/);
      var amt = hm ? parseInt(hm[1], 10) : 0;
      if (amt > 0 && att.damage > 0) {
        var healed = Math.min(amt, att.damage);
        att.damage -= healed;
        addLog(b, ' ' + att.card.name + ' HP +' + healed);
      }
    }
    if (/(에너지)[^.]*(떼|제거|버|폐기)|discard[^.]*energy/i.test(txt) && def.energy.length) {
      def.energy.pop();
      addLog(b, 'E ' + def.card.name + '의 에너지 1개 제거!');
    }
    if (/뽑|드로우|draw/i.test(txt)) {
      var dm = txt.match(/(\d+)/);
      var dn = dm ? Math.min(3, parseInt(dm[1], 10)) : 1;
      if (dn > 0) drawCards(actor, dn, true);
    }
    // 에너지 부스트: 공격 효과로 에너지를 추가 부착 (예: "에너지 부착")
    if (/에너지\s*(부착|충전|회복|boost)|에너지\s*\+1|energy\s*(boost|attach)/i.test(txt) && !/(상대|떼|제거|버리|폐기)/.test(txt)) {
      attachBonusEnergy(actor, att, (atk && atk.name) || '기술 효과');
      res.boostFx = S.fx;
    }
    // 벤치 스플래시(예: "벤치 10") → 벤치 보호 필드가 기본 공격 스플래시 피해를 막아준다
    var bm = txt.match(/벤치\s*(\d+)/);
    if (bm) {
      var splash = parseInt(bm[1], 10) || 0;
      var foeSide = actor === 'player' ? b.aiSide : b.player;
      if (splash > 0 && foeSide && foeSide.bench && foeSide.bench.length) {
        res.benchBlocked = true;
        for (var bi = 0; bi < foeSide.bench.length; bi++) res.benchIds.push(foeSide.bench[bi].uid);
        if (BENCH_PROTECTED) {
          addLog(b, '🛡 벤치 보호 필드 발동! 벤치 스플래시 ' + splash + ' 피해 무효');
        } else {
          for (var bj = 0; bj < foeSide.bench.length; bj++) foeSide.bench[bj].damage += splash;
          addLog(b, '벤치 스플래시! 벤치에 ' + splash + ' 데미지');
        }
      }
    }
    return res;
  }

  function pickPromoteIndex(side) {
    var best = 0, bestScore = -Infinity;
    for (var i = 0; i < side.bench.length; i++) {
      var m = side.bench[i];
      var atks = instAttacks(m);
      var maxD = 0;
      for (var k = 0; k < atks.length; k++) maxD = Math.max(maxD, attackDamage(atks[k]));
      var score = maxD + hpLeft(m) * 0.5 + m.energy.length * 10 + (m.card.isEx ? 4 : 0);
      if (score > bestScore) { bestScore = score; best = i; }
    }
    return best;
  }

  function aiBestAttack(inst) {
    if (!inst) return -1;
    var atks = instAttacks(inst);
    var best = -1, bestDmg = -1;
    for (var i = 0; i < atks.length; i++) {
      if (inst.energy.length < attackCost(atks[i])) continue;
      var d = attackDamage(atks[i]);
      if (d > bestDmg) { bestDmg = d; best = i; }
    }
    return best;
  }

  function doAttack(actor, atkIdx) {
    var b = S.B;
    if (!b || b.over) return;
    var isPlayer = actor === 'player';
    var side = isPlayer ? b.player : b.aiSide;
    var foe = isPlayer ? b.aiSide : b.player;
    var att = side.active, def = foe.active;
    if (!att || !def) { finishAfterAttack(actor); return; }
    var atk = instAttacks(att)[atkIdx];
    if (!atk) { finishAfterAttack(actor); return; }
    if (att.energy.length < attackCost(atk)) { finishAfterAttack(actor); return; }

    b.busy = true;
    S.armedEnergy = false;
    S.sheet = null;
    b.flags.attacked = true;

    var dmg = calcAttackDamage(att, def, atk);
    var victimKey = isPlayer ? 'ai' : 'player';
    att.nextAttackBonus = 0;
    var atkEl = attackElementOf(att, atk);
    var isCrit = !!(dmg.weak || dmg.extra);
    var isBig = dmg.total >= BIG_HIT_THRESHOLD;

    addLog(b, (isPlayer ? '️ ' : ' 상대 ') + att.card.name + '의 ' + (atk.name || '공격') + '! → ' + def.card.name + '에 ' + dmg.total + ' 데미지' + (dmg.weak ? ' (약점 +20!)' : '') + (dmg.extra ? ' (+' + dmg.extra + ')' : ''));
    var willKO = (hpLeft(def) - dmg.total) <= 0;
    var heavyHit = !!(dmg.weak || dmg.extra || isBig || willKO || (att.card && att.card.isEx) || (def.card && def.card.isEx));
    S.fx = { lunge: att.uid, atkAura: { uid: att.uid, element: atkEl } };
    audio('hit');
    paint();

    later(400, function () {
      var dealt = Math.min(dmg.total, hpLeft(def));
      def.damage += dmg.total;
      var sideRes = applyAttackSideEffect(att, def, atk, actor) || {};
      if (isPlayer) recordDamageDealt(att.card, dmg.total, dealt, willKO);
      var popups = [{ uid: def.uid, text: '-' + dmg.total, kind: dmg.weak ? 'weak' : (isBig ? 'big' : 'dmg') }];
      if (dmg.weak) popups.push({ uid: def.uid, text: '약점! +20', kind: 'crit', sub: 'CRITICAL!' });
      if (dmg.extra) popups.push({ uid: def.uid, text: '강화 +' + dmg.extra, kind: 'buff' });
      if (sideRes.benchBlocked && sideRes.benchIds && sideRes.benchIds.length) {
        for (var sb = 0; sb < sideRes.benchIds.length; sb++) popups.push({ uid: sideRes.benchIds[sb], text: '보호!', kind: 'shield' });
      }
      if (sideRes.boostFx && sideRes.boostFx.popups) popups = popups.concat(sideRes.boostFx.popups);
      S.fx = {
        shake: def.uid,
        heavy: heavyHit,
        big: isBig,
        critFlash: isCrit || isBig,
        screenFlash: dmg.weak ? 'weak' : (isBig ? 'big' : null),
        atkFx: { uid: def.uid, element: atkEl },
        boardShake: (isBig || isCrit || willKO) ? 'heavy' : null,
        shieldBlockSide: sideRes.benchBlocked ? victimKey : null,
        energyRing: sideRes.boostFx ? sideRes.boostFx.energyRing : null,
        popups: popups
      };
      if (isCrit || isBig) audio('crit');
      paint();
      var holdMs = (dmg.weak || dmg.extra || isBig) ? 640 : 430;
      later(holdMs, function () {
        if (hpLeft(def) <= 0) {
          resolveKO(actor, victimKey, function () { finishAfterAttack(actor); });
        } else {
          finishAfterAttack(actor);
        }
      });
    });
  }

  function finishAfterAttack(actor) {
    var b = S.B;
    if (!b) return;
    if (b.over) { b.busy = false; return; }
    b.busy = false;
    if (actor === 'player') endPlayerTurn(); else endAITurn();
  }

  function resolveKO(attackerActor, victimSideKey, done) {
    var b = S.B;
    if (!b || b.over) return;
    var victimSide = victimSideKey === 'player' ? b.player : b.aiSide;
    var attackerIsPlayer = attackerActor === 'player';
    var victim = victimSide.active;
    if (!victim) { done(); return; }
    var isEx = !!victim.card.isEx;
    var pts = isEx ? 2 : 1;
    var curPts = attackerIsPlayer ? num(b.player.points, 0) : num(b.aiSide.points, 0);
    var projPts = Math.min(WIN_POINTS, curPts + pts);
    var whoLabel = attackerIsPlayer ? '내' : '상대';

    S.fx = {
      ko: victim.uid,
      boardShake: 'heavy',
      critFlash: true,
      screenFlash: 'ko',
      koBanner: { text: isEx ? 'EX KO!' : 'KO!', pts: pts, isEx: isEx, who: attackerIsPlayer ? 'player' : 'ai', score: projPts },
      popups: [{ uid: victim.uid, text: isEx ? 'EX KO!' : 'KO!', kind: 'ko' }]
    };
    audio('ko');
    addLog(b, ' ' + (victimSideKey === 'ai' ? '상대 ' : '내 ') + victim.card.name + ' 기절!' + (isEx ? ' (EX +2포인트)' : ' (+1포인트)') + ' · ' + whoLabel + ' ' + projPts + '/' + WIN_POINTS + '점');
    paint();

    later(540, function () {
      victimSide.active = null;
      victimSide.discard.push(victim);
      if (!b.koCount) b.koCount = { player: 0, ai: 0 };
      if (attackerIsPlayer) { b.player.points += pts; b.koCount.player = num(b.koCount.player, 0) + 1; b.lastGain = { side: 'player', from: curPts, to: Math.min(WIN_POINTS, curPts + pts) }; }
      else { b.aiSide.points += pts; b.koCount.ai = num(b.koCount.ai, 0) + 1; b.lastGain = { side: 'ai', from: curPts, to: Math.min(WIN_POINTS, curPts + pts) }; }

      if (b.player.points >= WIN_POINTS) { endBattle(true, isEx ? 'EX 기절 +2포인트 · 3포인트 달성!' : '3포인트 달성!'); return; }
      if (b.aiSide.points >= WIN_POINTS) { endBattle(false, '상대 3포인트 달성...'); return; }

      if (!victimSide.bench.length) {
        endBattle(attackerIsPlayer, attackerIsPlayer ? '상대 필드 전멸!' : '내 필드 전멸...');
        return;
      }

      // 플레이어 액티브 기절 시: 벤치가 1마리라도 있으면 직접 다음 둥켓몬을 선택하게 함 (Pocket 룰)
      if (victimSideKey === 'player') {
        b.promotePhase = true;
        b.promoteDone = done;
        addLog(b, '액티브 기절! 벤치에서 다음 둥켓몬을 선택하세요.');
        paint();
        return;
      }

      var pi = pickPromoteIndex(victimSide);
      var promoted = victimSide.bench.splice(pi, 1)[0];
      victimSide.active = promoted;
      addLog(b, '상대 ' + promoted.card.name + '이(가) 필드로 복귀!');
      S.fx = { popups: [{ uid: promoted.uid, text: '투입!', kind: 'evolve' }], enter: promoted.uid };
      paint();
      later(380, function () { done(); });
    });
  }

  /* ======================================================================
   *  AI turn (step-by-step, animated with short delays)
   * ====================================================================== */
  function scheduleAI() {
    later(620, aiTakeStep);
  }

  function aiContinue(delay) {
    if (!S.B || S.B.over) return;
    paint();
    later(delay || 560, aiTakeStep);
  }

  function aiPickTrainer() {
    var b = S.B;
    var A = b.aiSide, P = b.player;
    for (var i = 0; i < A.hand.length; i++) {
      var inst = A.hand[i];
      if (!isTrainerCard(inst.card)) continue;
      if (b.aiTried[inst.uid]) continue;
      if (trainerKind(inst.card) === 'supporter' && b.flags.supporterUsed) { b.aiTried[inst.uid] = true; continue; }
      var spec = resolveEffect(inst.card);
      var useful = false;
      switch (spec.type) {
        case 'heal':
          useful = anyDamaged(A);
          break;
        case 'heal_draw':
          useful = anyDamaged(A) || A.deck.length > 0;
          break;
        case 'attack_buff':
          useful = !!A.active && A.active.energy.length > 0;
          break;
        case 'draw':
          useful = A.deck.length > 0;
          break;
        case 'search_basic':
          useful = A.deck.some(function (m) { return isBasicCard(m.card); });
          break;
        case 'switch':
          useful = A.bench.length > 0 && !!A.active && hpLeft(A.active) < A.active.maxHp * 0.55;
          break;
        case 'energy':
          useful = !!A.active;
          break;
        case 'tactics':
          useful = (!!P.active && P.active.energy.length > 0) || !!A.active;
          break;
        default:
          useful = A.deck.length > 0;
          break;
      }
      if (useful) return i;
      b.aiTried[inst.uid] = true;
    }
    return -1;
  }

  function aiTakeStep() {
    var b = S.B;
    if (!b || b.over || b.turn !== 'ai') return;
    var A = b.aiSide;
    S.fx = null;

    // 0) ensure the AI has an active monster
    if (!A.active) {
      if (A.bench.length) {
        var pi = pickPromoteIndex(A);
        A.active = A.bench.splice(pi, 1)[0];
        addLog(b, ' 상대 ' + A.active.card.name + ' 필드 투입!');
        return aiContinue(480);
      }
      var hi = -1;
      for (var h = 0; h < A.hand.length; h++) if (isBasicCard(A.hand[h].card)) { hi = h; break; }
      if (hi >= 0) {
        A.active = A.hand.splice(hi, 1)[0];
        A.active.enteredTurn = b.turnNo;
        addLog(b, '상대 ' + A.active.card.name + ' 필드 투입!');
        return aiContinue(480);
      }
      endBattle(true, '상대 필드 전멸!');
      return;
    }

    // 1) put basic monsters on the bench (up to 3)
    if (A.bench.length < MAX_BENCH) {
      var bi = -1, bHp = -1;
      for (var i = 0; i < A.hand.length; i++) {
        if (isBasicCard(A.hand[i].card) && num(A.hand[i].maxHp, 0) > bHp) { bHp = num(A.hand[i].maxHp, 0); bi = i; }
      }
      if (bi >= 0) {
        var placed = A.hand.splice(bi, 1)[0];
        placed.enteredTurn = b.turnNo;
        A.bench.push(placed);
        addLog(b, '상대 ' + placed.card.name + ' 벤치 배치');
        return aiContinue(480);
      }
    }

    // 2) evolve (다단 진화 포함 · 1턴 1회)
    if (!(b.flags && b.flags.evolvedThisTurn)) {
      for (var e = 0; e < A.hand.length; e++) {
        var hInst = A.hand[e];
        if (isMonsterCard(hInst.card) && stageOf(hInst.card) >= 1) {
          var tgt = findEvolveTarget(A, hInst.card);
          if (tgt) { doEvolve('ai', tgt, hInst, e); return aiContinue(560); }
        }
      }
    }

    // 3) attach the energy orb
    if (A.energyOrb > 0 && !b.flags.energyUsed) {
      A.active.energy.push(A.energyType);
      A.energyOrb = 0;
      b.flags.energyUsed = true;
      addLog(b, '상대 ' + A.active.card.name + '에 ' + elInfo(A.energyType).name + ' 에너지 부착');
      S.fx = { popups: [{ uid: A.active.uid, text: '+E', kind: 'energy' }], energyRing: { uid: A.active.uid, color: elColor(A.energyType) } };
      return aiContinue(520);
    }

    // 4) trainers
    var ti = aiPickTrainer();
    if (ti >= 0) {
      var tInst = A.hand[ti];
      b.aiTried[tInst.uid] = true;
      var res = executeTrainer('ai', tInst, { interactive: false });
      if (res && res.ok) return aiContinue(620);
      return aiContinue(160);
    }

    // 5) attack
    var bestAtk = aiBestAttack(A.active);
    if (bestAtk >= 0) { doAttack('ai', bestAtk); return; }

    // 6) retreat to a bench monster that can attack
    var rr = canRetreatFor(A);
    if (rr.ok) {
      var rIdx = -1, rAtk = -1;
      for (var q = 0; q < A.bench.length; q++) {
        var cand = A.bench[q];
        var cAtk = aiBestAttack(cand);
        if (cAtk >= 0 && attackDamage(instAttacks(cand)[cAtk]) >= 20) { rIdx = q; rAtk = cAtk; break; }
      }
      if (rIdx >= 0 && doRetreat('ai', rIdx)) {
        paint();
        later(520, function () {
          var bb = S.B;
          if (!bb || bb.over || bb.turn !== 'ai') return;
          doAttack('ai', rAtk);
        });
        return;
      }
    }

    endAITurn();
  }

  /* ======================================================================
   *  End of battle
   * ====================================================================== */
  function currencySnap() {
    try {
      if (window.GameState && typeof window.GameState.getCurrency === 'function') {
        var c = window.GameState.getCurrency() || {};
        return { coins: num(c.coins, 0), tickets: num(c.tickets, 0), dust: num(c.dust, 0) };
      }
    } catch (e) {}
    return null;
  }

  function endBattle(won, reason) {
    var b = S.B;
    if (!b || b.over) return;
    b.over = true;
    b.token++;
    b.busy = false;
    S.sheet = null; S.armedEnergy = false; S.pending = null; S.fx = null; S.surrenderAsk = false; S.trashSide = null;

    var ai = b.ai || {};
    var rewards = won ? normalizeRewards(ai.rewards) : { coins: 0, tickets: 0, dust: 0 };
    var summary = summarizeDamage(b);

    var before = currencySnap();
    var recorded = false;
    try {
      if (window.GameState && typeof window.GameState.recordBattle === 'function') {
        window.GameState.recordBattle(ai.id, !!won, rewards);
        recorded = true;
      }
    } catch (e) {}
    // v1.7: AI 상대별 승/패 전적 (로비 상대 카드에 W승 L패 배지로 표시)
    bumpAIRecord(ai.id, !!won);
    // Safety: if recordBattle did not apply currency itself, apply it here (never double-grant).
    if (won && recorded) {
      var after = currencySnap();
      if (before && after && before.coins === after.coins && before.tickets === after.tickets && before.dust === after.dust) {
        try {
          if (window.GameState && typeof window.GameState.addCurrency === 'function') window.GameState.addCurrency(rewards);
        } catch (e) {}
      }
    }
    refreshHeader();

    S.result = { won: !!won, reason: reason || '', ai: ai, rewards: rewards, summary: summary };
    S.screen = 'result';
    audio(won ? 'win' : 'lose');
    paint();
    // v1.6.25: 패배 시 정태겸 AI 전용 훈수 대사 + 음성 팝업
    if (!won) {
      setTimeout(function () {
        if (S.screen !== 'result' || !S.result || S.result.won) return;
        try {
          if (window.SmugAdV14 && typeof window.SmugAdV14.playSituation === 'function') {
            window.SmugAdV14.playSituation('defeat');
          }
        } catch (e) {}
      }, 700);
    }
  }

  function doSurrender() {
    var b = S.B;
    if (!b || b.over) return;
    S.surrenderAsk = false;
    endBattle(false, '기권');
  }

  function goLobby() {
    S.screen = 'lobby';
    S.B = null;
    S.result = null;
    S.sheet = null;
    S.armedEnergy = false;
    S.pending = null;
    S.surrenderAsk = false;
    S.fx = null;
    S.trashSide = null;
    paint();
  }

  function startBattleFlow() {
    var opps = getOpponents();
    var ai = null;
    for (var i = 0; i < opps.length; i++) if (opps[i].id === S.selectedAI) ai = opps[i];
    if (!ai) ai = opps[0];
    if (!ai) { toast('도전할 상대가 없어요'); return; }

    var info = readDeckInfo();
    if (!info.ok) {
      var fixed = tryAutoFixDeck(info);
      if (fixed) toast('덱을 자동으로 완성했어요! (20장)');
    }
    audio('tap');
    setupBattle(ai);
    paint();
  }

  function restartBattle() {
    var prev = S.result && S.result.ai;
    if (prev && prev.id) S.selectedAI = prev.id;
    S.result = null;
    startBattleFlow();
  }

  /* v1.7: 같은 덱으로 재도전 — 직전 상대·직전 덱 스냅샷으로 즉시 재시작 */
  function rematchSameDeck() {
    var prev = S.result && S.result.ai;
    var aiId = (prev && prev.id) || S.selectedAI;
    var opps = getOpponents();
    var ai = null;
    for (var i = 0; i < opps.length; i++) if (opps[i].id === aiId) ai = opps[i];
    if (!ai) { restartBattle(); return; }
    S.selectedAI = ai.id;
    S.deckPickOpen = false;
    S.result = null;
    S.slotRenameSlot = null;
    S.slotDelSlot = null;
    audio('tap');
    setupBattle(ai, S.lastDeckIds);
    paint();
  }

  /* ======================================================================
   *  Rendering — lobby
   * ====================================================================== */
  function lobbyHTML() {
    var stats = readStats();
    var opps = getOpponents();
    if (!S.selectedAI || !opps.some(function (o) { return o.id === S.selectedAI; })) {
      var pick = null;
      for (var i = 0; i < opps.length; i++) { if (!opponentRecord(opps[i].id).cleared) { pick = opps[i]; break; } }
      S.selectedAI = (pick || opps[0] || {}).id || null;
    }
    var info = readDeckInfo();
    var el = elInfo(info.energy);

    var oppHTML = '';
    for (var k = 0; k < opps.length; k++) {
      var o = opps[k];
      var rec = opponentRecord(o.id);
      var wl = aiRecordFor(o.id);
      var cleared = rec.cleared || wl.wins > 0;
      var rw = normalizeRewards(o.rewards);
      var selected = o.id === S.selectedAI;
      var oel = elInfo(o.element);
      var oelIcon = (window.CardArt && typeof window.CardArt.elementIcon === 'function')
        ? window.CardArt.elementIcon(o.element, 24)
        : esc(oel.name);
      oppHTML += '<button type="button" class="btl-opp' + (selected ? ' is-selected' : '') + '" data-act="select-ai" data-ai="' + esc(o.id) + '" aria-pressed="' + (selected ? 'true' : 'false') + '">' +
        '<span class="btl-opp-emoji" style="background:' + (oel.color ? oel.color + '22' : 'var(--btl-surface2)') + ';border-color:' + (oel.color ? oel.color + '66' : 'var(--btl-border)') + '">' + oelIcon + '</span>' +
        '<span class="btl-opp-main">' +
          '<span class="btl-opp-name">' + esc(o.name) +
            (o.title ? '<span class="btl-opp-title">' + esc(o.title) + '</span>' : '') +
            (cleared ? '<span class="btl-opp-clear">격파</span>' : '') +
            '<span class="btl-opp-wl' + (wl.wins > 0 ? ' is-win' : '') + '">' + wl.wins + '승 ' + wl.losses + '패</span>' +
          '</span>' +
          '<span class="btl-opp-sub">' + esc(oel.name) + ' 덱 <span class="btl-opp-stars">' + difficultyStars(o.difficulty) + '</span></span>' +
          '<span class="btl-opp-rewards">' +
            '<span>코인 ' + rw.coins + '</span>' +
            '<span>티켓 ' + rw.tickets + '</span>' +
          '</span>' +
        '</span>' +
        '<span class="btl-opp-check">' + (selected ? '✓' : '') + '</span>' +
        '</button>';
    }

    var myElIcon = (window.CardArt && typeof window.CardArt.elementIcon === 'function')
      ? window.CardArt.elementIcon(el.id, 14)
      : '';
    var deckCard = '<div class="btl-deckcard' + (info.ok ? '' : ' is-warn') + '">' +
      '<span class="btl-deckcard-main">' +
        '<span class="btl-deck-em">' + (info.ok ? (window.CardArt && window.CardArt.elementIcon ? window.CardArt.elementIcon(el.id, 22) : '') : '!') + '</span>' +
        '<span class="btl-deck-maintext">' +
          '<span class="btl-deck-title">내 덱 <b>' + info.size + '/' + deckSize() + '장</b>' +
            '<span class="btl-deck-el" style="display:inline-flex;align-items:center;gap:4px">' + myElIcon + esc(el.name) + ' 에너지</span></span>' +
          '<span class="btl-deck-sub">' + (info.ok
            ? '기본 몬스터 ' + info.basics + '장 · 배틀 준비 완료!'
            : '기본 몬스터 ' + info.basics + '장 · 덱을 20장으로 채워야 해요') + '</span>' +
        '</span>' +
      '</span>' +
      '<button type="button" class="btl-mini-btn" data-act="goto-deck">' + (info.ok ? '덱 편집' : '덱 편성하러 가기') + '</button>' +
      '</div>';

    var startLabel = info.ok ? '배틀 시작!' : '자동 완성 후 배틀 시작!';
    var startNote = info.ok ? '' : '<p class="btl-start-note">덱이 완성되지 않아 자동으로 20장 기본 덱을 채워서 시작해요.</p>';

    var selectedOpp = null;
    for (var si = 0; si < opps.length; si++) if (opps[si].id === S.selectedAI) selectedOpp = opps[si];
    if (!selectedOpp && opps.length) selectedOpp = opps[0];

    var deckPickModal = '';
    if (S.deckPickOpen && selectedOpp) {
      var selEl = elInfo(selectedOpp.element);
      var selRw = normalizeRewards(selectedOpp.rewards);
      var selIcon = (window.CardArt && typeof window.CardArt.elementIcon === 'function')
        ? window.CardArt.elementIcon(selectedOpp.element, 24)
        : esc(selEl.name);
      var savedSlots = readDeckSlots();
      var slotsHTML = '';
      if (savedSlots.length) {
        slotsHTML = '<div class="btl-dp-slots-title">저장된 덱 슬롯 선택</div><div class="btl-dp-slots">';
        for (var slIdx = 0; slIdx < savedSlots.length; slIdx++) {
          var sl = savedSlots[slIdx];
          var slNoTxt = Number(sl.slot) < 10 ? '0' + sl.slot : String(sl.slot);
          var lead = slotLeadCard(sl.deck);
          var leadArt = lead ? artHTML(lead) : elIconSvg((lead && lead.element) || selectedOpp.element, 20);
          var leadName = lead ? String(lead.name || '') : '';
          if (Number(S.slotDelSlot) === Number(sl.slot)) {
            slotsHTML += '<div class="btl-dp-slot is-confirm" data-slot="' + esc(sl.slot) + '">' +
              '<span class="btl-dp-slot-art">' + leadArt + '</span>' +
              '<span class="btl-dp-slot-body">' +
                '<span class="btl-dp-slot-name">' + esc(sl.name) + '</span>' +
                '<span class="btl-dp-slot-sub">' + slNoTxt + '번 슬롯 · ' + sl.deck.length + '장 · 정말 삭제할까요?</span>' +
              '</span>' +
              '<span class="btl-dp-slot-acts">' +
                '<button type="button" class="btl-dp-mini is-danger" data-act="confirm-delete-deck-slot" data-slot="' + esc(sl.slot) + '">확인</button>' +
                '<button type="button" class="btl-dp-mini" data-act="cancel-delete-deck-slot" data-slot="' + esc(sl.slot) + '">취소</button>' +
              '</span>' +
            '</div>';
          } else if (Number(S.slotRenameSlot) === Number(sl.slot)) {
            slotsHTML += '<div class="btl-dp-slot is-editing" data-slot="' + esc(sl.slot) + '">' +
              '<span class="btl-dp-slot-art">' + leadArt + '</span>' +
              '<span class="btl-dp-slot-body">' +
                '<input type="text" class="btl-dp-rename-input" data-slot-rename-input="' + esc(sl.slot) + '" value="' + esc(sl.name) + '" maxlength="20" placeholder="새 덱 이름 (최대 20자)" aria-label="덱 이름 변경" autocomplete="off">' +
                '<span class="btl-dp-slot-sub">' + slNoTxt + '번 슬롯 · ' + sl.deck.length + '장' + (leadName ? ' · 대표 ' + esc(leadName) : '') + '</span>' +
              '</span>' +
              '<span class="btl-dp-slot-acts">' +
                '<button type="button" class="btl-dp-mini is-save" data-act="save-deck-slot-rename" data-slot="' + esc(sl.slot) + '">저장</button>' +
                '<button type="button" class="btl-dp-mini" data-act="cancel-deck-slot-rename" data-slot="' + esc(sl.slot) + '">취소</button>' +
              '</span>' +
            '</div>';
          } else {
            slotsHTML += '<div class="btl-dp-slot" data-slot="' + esc(sl.slot) + '">' +
              '<button type="button" class="btl-dp-slot-main" data-act="apply-deck-slot" data-slot="' + esc(sl.slot) + '"' + (leadName ? ' title="' + esc(leadName) + '"' : '') + '>' +
                '<span class="btl-dp-slot-art">' + leadArt + '</span>' +
                '<span class="btl-dp-slot-body">' +
                  '<span class="btl-dp-slot-name">' + esc(sl.name) + '</span>' +
                  '<span class="btl-dp-slot-sub">' + slNoTxt + '번 슬롯 · ' + sl.deck.length + '장' + (leadName ? ' · 대표 ' + esc(leadName) : '') + '</span>' +
                '</span>' +
              '</button>' +
              '<span class="btl-dp-slot-acts">' +
                '<button type="button" class="btl-dp-mini" data-act="rename-deck-slot" data-slot="' + esc(sl.slot) + '">이름</button>' +
                '<button type="button" class="btl-dp-mini is-danger" data-act="delete-deck-slot" data-slot="' + esc(sl.slot) + '">삭제</button>' +
              '</span>' +
            '</div>';
          }
        }
        slotsHTML += '</div>';
      } else {
        slotsHTML = '<p class="btl-dp-empty">저장된 덱 슬롯이 없어요. 현재 덱으로 바로 시작하거나 덱 편집으로 꾸며 보세요.</p>';
      }
      deckPickModal = '<div class="btl-overlay btl-dp-overlay" data-act="close-deck-pick">' +
        '<div class="btl-dp-modal" data-act="noop">' +
          '<div class="btl-dp-head">' +
            '<span class="btl-opp-emoji" style="width:42px;height:42px;background:' + (selEl.color ? selEl.color + '22' : 'var(--btl-surface2)') + ';border-color:' + (selEl.color ? selEl.color + '66' : 'var(--btl-border)') + '">' + selIcon + '</span>' +
            '<div class="btl-dp-oppinfo">' +
              '<div class="btl-dp-oppname">' + esc(selectedOpp.name) +
                (selectedOpp.title ? '<span class="btl-opp-title">' + esc(selectedOpp.title) + '</span>' : '') + '</div>' +
              '<div class="btl-dp-oppsub">' + esc(selEl.name) + ' 덱 <span class="btl-opp-stars">' + difficultyStars(selectedOpp.difficulty) + '</span> · 코인 ' + selRw.coins + ' · 티켓 ' + selRw.tickets + '</div>' +
            '</div>' +
            '<button type="button" class="btl-dp-close" data-act="close-deck-pick" aria-label="닫기">×</button>' +
          '</div>' +
          '<div class="btl-dp-body">' +
            '<div class="btl-dp-step">사용할 덱을 선택하세요</div>' +
            deckCard +
            slotsHTML +
          '</div>' +
          '<button type="button" class="btl-start btl-dp-start" data-act="start-battle">' + startLabel + '</button>' +
          startNote +
        '</div>' +
      '</div>';
    }

    var heroSwordSvg = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f5d988" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/><path d="M14.5 6.5 18 3h3v3l-3.5 3.5"/><path d="M5 14l4 4"/><path d="M7 17l-3 3"/><path d="M3 19l2 2"/></svg>';
    return '<div class="btl-lobby">' +
      '<div class="btl-title-row">' +
        '<div class="btl-compact-left">' +
          '<span class="btl-compact-ico">' + heroSwordSvg + '</span>' +
          '<h2 class="btl-compact-title">AI 배틀</h2>' +
        '</div>' +
        '<button type="button" class="btl-multi-mid" id="btl-mode-multi" data-act="open-multi">' +
          '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="M9.5 17.5 21 6V3h-3L6.5 14.5"/></svg>' +
          '멀티</button>' +
      '</div>' +
      '<div class="btl-opps-title">도전할 상대를 선택하세요 <span class="btl-opps-hint">· 누르면 덱 선택</span></div>' +
      '<div class="btl-opps">' + oppHTML + '</div>' +
      deckPickModal +
      '<details class="btl-rules">' +
        '<summary> 룰 요약 보기</summary>' +
        '<ul>' +
          '<li>E 매 턴 에너지가 1개 생성돼요. 에너지 구슬을 탭한 뒤 몬스터를 탭해 부착하세요 (끌어다 놓아도 돼요!). 오른쪽 <b>NEXT</b> 구슬은 다음 턴 에너지 미리보기예요.</li>' +
          '<li>⚔ 선공 플레이어의 첫 턴(T1)에는 에너지 부착·공격이 제한돼요. (실전 Pocket 룰 · 2턴부터 부착·공격 가능)</li>' +
          '<li>🃏 손패의 기본 몬스터를 탭해 벤치(최대 3마리)에 배치하세요.</li>' +
          '<li> 같은 기본 몬스터가 필드에 있으면 1진화 몬스터로 진화! (방금 낸 몬스터는 불가)</li>' +
          '<li> 아이템은 자유롭게, 서포터는 한 턴에 1장까지만 사용할 수 있어요.</li>' +
          '<li> 약점 속성 공격은 +20 데미지! 내 몬스터를 탭하면 공격/후퇴를 선택할 수 있어요.</li>' +
          '<li> 상대를 기절시키면 1포인트 (EX는 2포인트). 먼저 3포인트 또는 상대 필드 전멸 시 승리!</li>' +
          '<li> 벤치의 둥켓몬은 <b>보호 필드</b> 덕분에 기본 공격 스플래시 피해를 받지 않아요. (벤치 카드의 보호 배지)</li>' +
          '<li> 에너지 부스트 효과(서포터/기술)로 에너지를 추가로 부착하면 전용 연출과 로그가 표시돼요.</li>' +
          '<li> 기절·사용·진화로 묻힌 카드는 <b>트래시</b>에 쌓여요. 배틀 화면의 <b>트래시 N</b> 배지를 탭하면 최근 목록을 볼 수 있어요.</li>' +
          '<li> 내 카드별 누적 데미지·최고 한 방·공격 횟수는 배틀 중 실시간으로, 결과 화면엔 MVP와 함께 정리돼요.</li>' +
        '</ul>' +
      '</details>' +
      '</div>';
  }

  /* ======================================================================
   *  Rendering — battle
   * ====================================================================== */
  /* 3-point jewel gems: vertical sockets on the left rail. EX KO adds 2 points → 2 gems light up. */
  function pipsHTML(points, who) {
    var b = S.B;
    var lg = b && b.lastGain && b.lastGain.side === who ? b.lastGain : null;
    var out = '<span class="btl-gems btl-gems--' + (who === 'ai' ? 'ai' : 'player') + '" aria-hidden="true">';
    for (var i = 0; i < WIN_POINTS; i++) {
      var on = i < points;
      var nw = on && lg && i >= lg.from && i < lg.to;
      out += '<i class="btl-gem' + (on ? ' is-on' : '') + (nw ? ' is-new' : '') + '"></i>';
    }
    out += '</span><span class="btl-pts' + (points > 0 ? ' is-scored' : '') + '">' + Math.min(points, WIN_POINTS) + '/' + WIN_POINTS + '</span>';
    return out;
  }

  /* ---- 공격 속성별 타격 이펙트 ---- */
  var BIG_HIT_THRESHOLD = 80;
  var ATK_FX = {
    fire:      { core: 1, ring: 0, wave: 0, slash: 0, bolt: 0, pcls: 'ember', n: 9,  colors: ['#f97316', '#fbbf24', '#ef4444', '#fde68a'], spread: 42, up: 16 },
    water:     { core: 1, ring: 0, wave: 2, slash: 0, bolt: 0, pcls: 'dot',   n: 9,  colors: ['#38bdf8', '#7dd3fc', '#0ea5e9', '#e0f2fe'], spread: 44, up: 0 },
    grass:     { core: 1, ring: 0, wave: 0, slash: 2, bolt: 0, pcls: 'leaf',  n: 7,  colors: ['#4ade80', '#22c55e', '#a3e635', '#bbf7d0'], spread: 42, up: 0 },
    lightning: { core: 1, ring: 1, wave: 0, slash: 0, bolt: 1, pcls: 'spark', n: 8,  colors: ['#facc15', '#fde047', '#fef9c3', '#f59e0b'], spread: 50, up: 0 },
    dark:      { core: 1, ring: 0, wave: 2, slash: 0, bolt: 0, pcls: 'dot',   n: 8,  colors: ['#a855f7', '#7c3aed', '#4c1d95', '#c084fc'], spread: 46, up: 0 },
    psychic:   { core: 1, ring: 3, wave: 0, slash: 0, bolt: 0, pcls: 'dot',   n: 5,  colors: ['#e879f9', '#f472b6', '#c084fc', '#fbcfe8'], spread: 36, up: 0 },
    fighting:  { core: 1, ring: 2, wave: 0, slash: 1, bolt: 0, pcls: 'spark', n: 8,  colors: ['#fb923c', '#f87171', '#fde68a', '#fff7ed'], spread: 48, up: 0 },
    metal:     { core: 1, ring: 1, wave: 0, slash: 0, bolt: 0, pcls: 'spark', n: 10, colors: ['#e2e8f0', '#94a3b8', '#f8fafc', '#cbd5e1'], spread: 50, up: 0 },
    dragon:    { core: 1, ring: 0, wave: 2, slash: 1, bolt: 0, pcls: 'ember', n: 8,  colors: ['#f59e0b', '#fbbf24', '#7c3aed', '#fde68a'], spread: 48, up: 12 },
    fairy:     { core: 1, ring: 1, wave: 0, slash: 0, bolt: 0, pcls: 'star',  n: 9,  colors: ['#f9a8d4', '#fbcfe8', '#ffffff', '#f0abfc'], spread: 46, up: 0 },
    colorless: { core: 1, ring: 1, wave: 0, slash: 0, bolt: 0, pcls: 'spark', n: 6,  colors: ['#ffffff', '#e2e8f0', '#cbd5e1', '#f8fafc'], spread: 44, up: 0 }
  };
  var BOLT_SVG = '<svg viewBox="0 0 44 92" aria-hidden="true"><path d="M26 2 L8 50 H21 L15 90 L37 38 H24 Z" fill="#fef9c3" stroke="#facc15" stroke-width="3" stroke-linejoin="round"/></svg>';

  function attackElementOf(att, atk) {
    var el = (att && att.card && att.card.element) || (atk && atk.element) || 'colorless';
    return ATK_FX[el] ? el : 'colorless';
  }

  function attackFxHTML(el) {
    el = ATK_FX[el] ? el : 'colorless';
    var cfgE = ATK_FX[el];
    var color = elColor(el);
    var rgb = elRgb(el);
    var out = '<span class="btl-atkfx btl-atkfx--' + el + '" aria-hidden="true" style="--fx:' + color + ';--fx-rgb:' + rgb + '">';
    var s, w, r;
    if (cfgE.bolt) out += '<span class="btl-atkfx-bolt">' + BOLT_SVG + '</span>';
    if (cfgE.slash) {
      for (s = 0; s < cfgE.slash; s++) {
        var angS = (s % 2 === 0) ? -38 : 34;
        out += '<i class="btl-atkfx-slash" style="--c:' + color + ';--ang:' + angS + 'deg;--dl:' + (s * 70) + 'ms"></i>';
      }
    }
    if (cfgE.wave) {
      for (w = 0; w < cfgE.wave; w++) {
        out += '<i class="btl-atkfx-wave" style="--c:' + (w === 0 ? color : '#ffffff') + ';--dl:' + (w * 90) + 'ms;--wf:' + (w % 2 ? 10 : -12) + 'deg"></i>';
      }
    }
    out += '<i class="btl-atkfx-core"></i>';
    if (cfgE.ring) {
      for (r = 0; r < cfgE.ring; r++) {
        out += '<i class="btl-atkfx-ring" style="--c:' + (r === 0 ? color : '#ffffff') + ';--r:' + (22 + r * 9) + 'px;--s:' + (2.6 - r * 0.35).toFixed(2) + ';--dl:' + (r * 80) + 'ms"></i>';
      }
    }
    var n = cfgE.n || 7;
    var cols = cfgE.colors || [color, '#ffffff'];
    var spread = cfgE.spread || 44;
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2 + (i % 3) * 0.28 - 0.4;
      var dist = spread + ((i * 17) % 22);
      var dx = Math.round(Math.cos(a) * dist);
      var dy = Math.round(Math.sin(a) * dist);
      if (cfgE.up) dy = -Math.abs(dy) - cfgE.up;
      var sz = (cfgE.pcls === 'spark' ? 5 : 6) + ((i * 5) % 5);
      var dl = (i % 4) * 26;
      var c = cols[i % cols.length];
      var rot = (i * 53) % 360;
      var angDeg = Math.round(a * 180 / Math.PI);
      var dur = (0.44 + (i % 3) * 0.08).toFixed(2) + 's';
      out += '<i class="btl-fxp btl-fxp--' + cfgE.pcls + '" style="--c:' + c + ';--dx:' + dx + 'px;--dy:' + dy + 'px;--sz:' + sz + 'px;--dl:' + dl + 'ms;--rot:' + rot + 'deg;--ang:' + angDeg + 'deg;--dur:' + dur + '"></i>';
    }
    out += '</span>';
    return out;
  }

  /* ---- 트래시(묘지) 더미 / 목록 ---- */
  function trashBadgeHTML(sideKey) {
    var b = S.B;
    if (!b) return '';
    var side = sideKey === 'player' ? b.player : b.aiSide;
    var n = side && Array.isArray(side.discard) ? side.discard.length : 0;
    return '<button type="button" class="btl-trashpile' + (S.trashSide === sideKey ? ' is-open' : '') + (n ? '' : ' is-empty') + '" data-act="trash-open" data-side="' + sideKey + '" aria-label="' + (sideKey === 'player' ? '내' : '상대') + ' 트래시 ' + n + '장 보기" title="트래시 ' + n + '장 · 탭해서 보기">' +
      '<span class="btl-trashpile-ico" aria-hidden="true">' + TRASH_SVG + '</span>' +
      '<b class="btl-trashpile-num">' + n + '</b>' +
      '</button>';
  }

  /* 3D layered card-back deck stack with remaining count badge */
  function deckStackHTML(sideKey) {
    var b = S.B;
    if (!b) return '';
    var side = sideKey === 'player' ? b.player : b.aiSide;
    var n = side && Array.isArray(side.deck) ? side.deck.length : 0;
    return '<div class="btl-deckstack' + (n ? '' : ' is-empty') + '" role="img" aria-label="' + (sideKey === 'player' ? '내 덱 ' : '상대 덱 ') + n + '장 남음" title="' + (sideKey === 'player' ? '내 덱 ' : '상대 덱 ') + n + '장">' +
      '<span class="btl-deckstack-cards" aria-hidden="true"><i class="btl-dc btl-dc--3"></i><i class="btl-dc btl-dc--2"></i><i class="btl-dc btl-dc--1"></i></span>' +
      '<b class="btl-deckstack-num">' + n + '</b>' +
      '</div>';
  }

  function trashHTML() {
    var b = S.B;
    if (!b || !S.trashSide) return '';
    var sideKey = S.trashSide;
    var side = sideKey === 'player' ? b.player : b.aiSide;
    var raw = side && Array.isArray(side.discard) ? side.discard : [];
    var list = raw.slice().reverse();
    var rows = '';
    var shown = 0;
    for (var i = 0; i < list.length && shown < 40; i++) {
      var d = list[i];
      var card = d && d.card ? d.card : null;
      if (!card) continue;
      var tag;
      if (isMonsterCard(card)) tag = isBasicCard(card) ? '기본 몬스터' : (stageOf(card) >= 2 ? '2진화' : '1진화');
      else tag = trainerKind(card) === 'supporter' ? '서포터' : '아이템';
      rows += '<div class="btl-trash-row' + (shown === 0 ? ' is-latest' : '') + '">' +
        '<span class="btl-trash-thumb">' + artHTML(card) + '</span>' +
        '<span class="btl-trash-main">' +
          '<span class="btl-trash-name">' + esc(card.name || '카드') + '</span>' +
          '<span class="btl-trash-sub">' + elEmoji(card.element) + ' ' + tag + (card.isEx ? ' · EX' : '') + '</span>' +
        '</span>' +
        (shown === 0 ? '<span class="btl-trash-latest">최근</span>' : '') +
        '</div>';
      shown++;
    }
    return '<div class="btl-modalback" data-act="trash-close">' +
      '<div class="btl-sheet btl-trash" data-act="noop" role="dialog" aria-label="' + (sideKey === 'player' ? '내' : '상대') + ' 트래시 목록">' +
        '<div class="btl-sheet-grab"></div>' +
        '<div class="btl-sheet-head">' +
          '<span class="btl-sheet-title"><b>' + TRASH_SVG + ' ' + (sideKey === 'player' ? '내 ' : '상대 ') + '트래시 <i class="btl-trash-count">' + raw.length + '</i></b><small>기절·사용·진화로 묻힌 카드 · 최근 순</small></span>' +
          '<button type="button" class="btl-sheet-x" data-act="trash-close" aria-label="닫기">✕</button>' +
        '</div>' +
        (shown ? '<div class="btl-trash-list">' + rows + '</div>' : '<div class="btl-trash-empty">아직 트래시에 쌓인 카드가 없어요.</div>') +
      '</div>' +
      '</div>';
  }

  /* ---- 실시간 데미지 HUD / KO 배너 ---- */
  function liveHudHTML() {
    var b = S.B;
    if (!b) return '';
    var st = getBattleStats(b);
    var kos = b.koCount ? num(b.koCount.player, 0) : 0;
    return '<div class="btl-hudrow" aria-label="실시간 데미지 요약">' +
      '<span class="btl-hudchip btl-hudchip--goal">🏆 3점 선승</span>' +
      '<span class="btl-hudchip">⚔ 딜량 <b>' + num(st.totalDmg, 0) + '</b></span>' +
      '<span class="btl-hudchip"> 최고 <b>' + num(st.bestHit, 0) + '</b></span>' +
      '<span class="btl-hudchip"> 공격 <b>' + num(st.hits, 0) + '</b>회</span>' +
      '<span class="btl-hudchip btl-hudchip--ko">💥 KO <b>' + kos + '</b></span>' +
      '</div>';
  }

  function koBannerHTML(kb) {
    if (!kb) return '';
    return '<div class="btl-kobanner' + (kb.isEx ? ' btl-kobanner--ex' : '') + (kb.who === 'ai' ? ' btl-kobanner--enemy' : '') + '" aria-hidden="true">' +
      '<b>' + esc(kb.text || 'KO!') + '</b>' +
      '<span>+' + num(kb.pts, 1) + '점</span>' +
      '<em>' + (kb.who === 'player' ? '내 점수 ' : '상대 점수 ') + num(kb.score, 0) + '/' + WIN_POINTS + '점</em>' +
      '</div>';
  }

  function energyBadgesHTML(inst, small) {
    var html = '';
    for (var i = 0; i < inst.energy.length; i++) {
      var e = inst.energy[i];
      var c = elColor(e);
      html += '<span class="btl-eb' + (small ? ' btl-eb--sm' : '') + '" style="border-color:' + c + ';color:' + c + ';background:' + c + '22">' + elEmoji(e) + '</span>';
    }
    if (!html) html = '<span class="btl-eb btl-eb--none' + (small ? ' btl-eb--sm' : '') + '">－</span>';
    return html;
  }

  /* Radial burst markup for a fainted tile: flash core + expanding rings + glowing particles */
  function koBurstHTML(card) {
    var rgb = elRgb(card && card.element, '251,191,36');
    var hex = elColor(card && card.element);
    var out = '<span class="btl-ko-fx" aria-hidden="true" style="--ko-rgb:' + rgb + ';--ko-color:' + hex + '">' +
      '<i class="btl-ko-flash"></i><i class="btl-ko-ring"></i><i class="btl-ko-ring btl-ko-ring--late"></i>';
    for (var i = 0; i < 16; i++) {
      var ang = (i * 22.5 + (i % 3) * 7) * Math.PI / 180;
      var dist = 46 + ((i * 13) % 38);
      var dx = Math.round(Math.cos(ang) * dist);
      var dy = Math.round(Math.sin(ang) * dist * 0.82);
      var size = 5 + ((i * 3) % 6);
      var delay = (i % 4) * 22;
      var col = (i % 4 === 0) ? '#ffffff' : ((i % 3 === 0) ? '#fde68a' : hex);
      out += '<i class="btl-ko-p" style="--dx:' + dx + 'px;--dy:' + dy + 'px;--sz:' + size + 'px;--dl:' + delay + 'ms;--pc:' + col + '"></i>';
    }
    out += '</span>';
    return out;
  }

  /* 내 필드 몬스터가 지금 바로 공격할 수 있는 상태인지 (골드 펄스 halo 표시용) */
  function canPlayerActiveAttack(inst) {
    var b = S.B;
    if (!b || b.over || b.busy || b.turn !== 'player' || !inst) return false;
    if (b.flags && b.flags.attackLocked) return false;
    if (!b.aiSide.active) return false;
    var atks = instAttacks(inst);
    for (var i = 0; i < atks.length; i++) {
      if (inst.energy.length >= attackCost(atks[i])) return true;
    }
    return false;
  }

  function tileInner(zone, sideKey, inst, idx) {
    var card = inst.card;
    var hp = hpLeft(inst), max = inst.maxHp;
    var pct = Math.max(0, Math.min(100, Math.round(hp / max * 100)));
    var hpCls = pct > 50 ? 'is-high' : pct > 25 ? 'is-mid' : 'is-low';

    var cls = ['btl-mon', 'btl-mon--' + zone, 'btl-mon--' + sideKey];
    var fx = S.fx;
    if (fx) {
      if (fx.lunge === inst.uid) cls.push('btl-lunge');
      if (fx.shake === inst.uid) {
        cls.push('btl-shake');
        if (fx.heavy) cls.push('btl-shake-heavy');
      }
      if (fx.ko === inst.uid) cls.push('btl-ko');
      if (fx.enter === inst.uid) cls.push('btl-enter');
      if (fx.energyRing && fx.energyRing.uid === inst.uid) cls.push(fx.energyRing.boost ? 'btl-energy-boost' : 'btl-energy-flash');
      if (fx.shieldBlockSide && fx.shieldBlockSide === sideKey && zone === 'bench') cls.push('btl-shieldflash');
    }
    var targetable = false;
    if (sideKey === 'player' && S.B) {
      if (S.armedEnergy && S.B.player.energyOrb > 0 && !S.B.flags.energyUsed) targetable = true;
      if (S.pending && (S.pending.type === 'retreatPick' || S.pending.type === 'switchPick') && zone === 'bench') targetable = true;
    }
    if (targetable) cls.push('btl-targetable');
    if (zone === 'active' && sideKey === 'player' && canPlayerActiveAttack(inst)) cls.push('btl-canattack');

    var weak = weaknessOf(card);
    var exTag = card.isEx ? '<span class="btl-ex">EX</span>' : '';
    var badges = energyBadgesHTML(inst, zone === 'bench');

    var tileStyle = ' style="--el-rgb:' + elRgb(card.element) + '"';
    var fxHtml = '';
    if (fx) {
      if (fx.atkAura && fx.atkAura.uid === inst.uid) {
        fxHtml += '<span class="btl-atkaura" aria-hidden="true" style="--fx:' + elColor(fx.atkAura.element) + ';--fx-rgb:' + elRgb(fx.atkAura.element) + '"></span>';
      }
      if (fx.shake === inst.uid) fxHtml += '<span class="btl-hitflash' + (fx.heavy ? ' btl-hitflash--heavy' : '') + '" aria-hidden="true"></span>';
      if (fx.energyRing && fx.energyRing.uid === inst.uid) {
        var ringColor = fx.energyRing.color || elColor(card.element);
        fxHtml += '<span class="btl-energy-ring' + (fx.energyRing.boost ? ' btl-energy-ring--boost' : '') + '" aria-hidden="true" style="--ring:' + ringColor + ';--ring-rgb:' + hexToRgb3(ringColor, elRgb(card.element)) + '"><i></i><i></i><i></i>' + (fx.energyRing.boost ? '<i></i><i></i>' : '') + '</span>';
      }
      if (fx.atkFx && fx.atkFx.uid === inst.uid) fxHtml += attackFxHTML(fx.atkFx.element);
      if (fx.ko === inst.uid) fxHtml += koBurstHTML(card);
    }

    if (zone === 'active') {
      return '<button type="button" class="' + cls.join(' ') + '"' + tileStyle + ' data-act="tile" data-side="' + sideKey + '" data-zone="active" data-idx="-1" data-uid="' + inst.uid + '"' +
        (sideKey === 'player' ? ' aria-label="내 몬스터 ' + esc(card.name) + ' HP ' + hp + '/' + max + '"' : ' aria-label="상대 몬스터 ' + esc(card.name) + ' HP ' + hp + '/' + max + '"') + '>' +
        '<span class="btl-mon-art">' + artHTML(card) + '</span>' +
        '<span class="btl-mon-shade" aria-hidden="true"></span>' +
        '<span class="btl-mon-top">' +
          '<span class="btl-mon-name">' + esc(card.name) + exTag + '</span>' +
          '<span class="btl-hpnum" aria-hidden="true"><i>HP</i><b>' + hp + '</b></span>' +
        '</span>' +
        (weak ? '<span class="btl-weak">약점 ' + elEmoji(weak) + '</span>' : '') +
        '<span class="btl-energy">' + badges + '</span>' +
        '<span class="btl-hpbar"><i class="btl-hpfill ' + hpCls + '" style="width:' + pct + '%"></i><em class="btl-hptxt">' + hp + '/' + max + '</em></span>' +
        fxHtml +
        '</button>';
    }
    return '<button type="button" class="' + cls.join(' ') + '"' + tileStyle + ' data-act="tile" data-side="' + sideKey + '" data-zone="bench" data-idx="' + idx + '" data-uid="' + inst.uid + '" aria-label="벤치 ' + esc(card.name) + ' HP ' + hp + '/' + max + ' · 보호 필드">' +
      '<span class="btl-mon-art">' + artHTML(card) + '</span>' +
      '<span class="btl-mon-shade" aria-hidden="true"></span>' +
      '<span class="btl-shieldbadge" title="벤치 보호 필드 — 기본 공격 스플래시 피해 면역" aria-label="벤치 보호 필드">' + SHIELD_SVG + '</span>' +
      '<span class="btl-hpnum btl-hpnum--mini" aria-hidden="true"><b>' + hp + '</b></span>' +
      '<span class="btl-mon-name">' + esc(card.name) + exTag + '</span>' +
      '<span class="btl-energy">' + badges + '</span>' +
      '<span class="btl-hpbar"><i class="btl-hpfill ' + hpCls + '" style="width:' + pct + '%"></i></span>' +
      fxHtml +
      '</button>';
  }

  function activeTileHTML(sideKey) {
    var side = sideKey === 'player' ? S.B.player : S.B.aiSide;
    var inst = side.active;
    if (!inst) {
      return '<div class="btl-mon btl-mon--active btl-mon--' + sideKey + ' btl-mon--empty" data-side="' + sideKey + '" data-zone="active">' +
        '<span class="btl-empty-txt">' + (sideKey === 'player' ? '필드에 몬스터를 내보내세요' : '상대 필드가 비었어요') + '</span></div>';
    }
    return tileInner('active', sideKey, inst, -1);
  }

  function benchSlotsHTML(sideKey) {
    var side = sideKey === 'player' ? S.B.player : S.B.aiSide;
    var out = '';
    for (var i = 0; i < MAX_BENCH; i++) {
      if (side.bench[i]) out += tileInner('bench', sideKey, side.bench[i], i);
      else out += '<div class="btl-mon btl-mon--bench btl-mon--' + sideKey + ' btl-mon--empty" aria-hidden="true"><span class="btl-empty-txt">＋</span></div>';
    }
    return out;
  }

  function handHTML() {
    var p = S.B.player;
    if (!p.hand.length) return '<div class="btl-hand-empty">손패가 없어요</div>';
    var out = '';
    var n = p.hand.length;
    var mid = (n - 1) / 2;
    // fanned arc: outer cards rotate outward and dip slightly, center cards stand tall
    var rotStep = mid > 0 ? Math.min(3.4, 12 / mid) : 0;
    for (var i = 0; i < n; i++) {
      var inst = p.hand[i];
      var card = inst.card;
      var playable = canPlayFromHand(inst);
      var isMon = isMonsterCard(card);
      var tag;
      if (isMon) tag = isBasicCard(card) ? '기본' : '1진화';
      else tag = trainerKind(card) === 'supporter' ? '서포터' : '아이템';
      var off = i - mid;
      var rot = off * rotStep;
      var dy = Math.min(9, off * off * 0.9);
      var hpNum = isMon ? num(statsFor(card, true).hp, 0) : 0;
      out += '<button type="button" class="btl-hcard' + (playable ? ' is-playable' : ' is-dim') + '" data-act="hand" data-uid="' + inst.uid + '" aria-label="' + esc(card.name) + ' ' + tag + (playable ? ' · 지금 낼 수 있음' : '') + '" style="--rot:' + rot.toFixed(1) + 'deg;--dy:' + dy.toFixed(1) + 'px;--z:' + (10 + i) + ';">' +
        '<span class="btl-hcard-art">' + artHTML(card) + '</span>' +
        '<span class="btl-hcard-shade" aria-hidden="true"></span>' +
        '<span class="btl-hcard-badge">' + (isMon ? '<b>' + hpNum + '</b>' : '') + elIconSvg(card.element, 9) + '</span>' +
        '<span class="btl-hcard-name">' + esc(card.name) + '</span>' +
        '<span class="btl-hcard-tag">' + tag + '</span>' +
        (playable ? '<span class="btl-hcard-dot" aria-hidden="true"></span>' : '') +
        '</button>';
    }
    return out;
  }

  function canPlayFromHand(inst) {
    var b = S.B;
    if (!b || b.over || b.turn !== 'player' || b.busy) return false;
    var p = b.player;
    var card = inst.card;
    if (isMonsterCard(card)) {
      if (isBasicCard(card)) return !p.active || p.bench.length < MAX_BENCH;
      return !!findEvolveTarget(p, card);
    }
    if (trainerKind(card) === 'supporter' && b.flags.supporterUsed) return false;
    return true;
  }

  /* 다음 턴에 Energy Zone이 생성할 에너지 속성 (side.nextEnergy에 연결) */
  function nextEnergyOf(side) {
    if (!side) return 'fire';
    return side.nextEnergy || side.energyType || 'fire';
  }

  /* Pocket Energy Zone: glowing current-turn orb (tap/drag to attach) + smaller NEXT preview orb */
  function orbHTML() {
    var b = S.B, p = b.player;
    var isPlayerTurn = b.turn === 'player' && !b.busy && !b.over;
    var locked = !!(b.flags && b.flags.energyLocked);
    var avail = isPlayerTurn && !locked && p.energyOrb > 0 && !b.flags.energyUsed;
    var cls = 'btl-orb';
    if (locked) cls += ' is-locked';
    else if (S.armedEnergy && avail) cls += ' is-armed';
    else if (avail) cls += ' is-ready';
    else cls += ' is-used';
    var label = locked ? '1턴 제한' : (S.armedEnergy ? '대상 선택' : (avail ? '탭/드래그' : '사용됨'));
    var nextEl = nextEnergyOf(p);
    return '<div class="btl-energyzone" data-next-energy="' + esc(nextEl) + '">' +
      '<button type="button" class="' + cls + '" data-act="orb" aria-label="에너지 구슬 — ' + label + '">' +
        '<span class="btl-orb-core" style="--orb-rgb:' + elRgb(p.energyType, '56,189,248') + '"><span class="btl-orb-emoji">' + elIconSvg(p.energyType, 18) + '</span></span>' +
        '<span class="btl-orb-label">' + label + '</span>' +
      '</button>' +
      '<span class="btl-orb-next" title="다음 턴: ' + esc(elInfo(nextEl).name) + ' 에너지" aria-label="다음 턴 ' + esc(elInfo(nextEl).name) + ' 에너지 미리보기">' +
        '<i class="btl-orb-next-core" style="--orb-rgb:' + elRgb(nextEl, '148,163,184') + '">' + elIconSvg(nextEl, 11) + '</i>' +
        '<em>NEXT</em>' +
      '</span>' +
      '</div>';
  }

  function bannerHTML() {
    var b = S.B;
    if (b.turn === 'player') {
      var sub = '';
      if (b.flags && b.flags.attackLocked) sub = '<span class="btl-rulebadge">선공 1턴: 에너지·공격 제한</span>';
      var txt = b.busy ? '⏳ 처리 중...' : ('T' + b.turnNo + ' · 내 턴');
      return '<div class="btl-banner is-player"><b>' + txt + '</b>' + sub + '</div>';
    }
    return '<div class="btl-banner is-ai"><b>T' + b.turnNo + ' · 상대 턴</b><span class="btl-dots"><i>.</i><i>.</i><i>.</i></span></div>';
  }

  function pendingBarHTML() {
    var b = S.B, p = b.player;
    if (S.pending) {
      var txt = S.pending.type === 'retreatPick' ? ' 후퇴할 벤치 몬스터를 탭하세요' : ' 교체할 벤치 몬스터를 탭하세요';
      return '<div class="btl-pendingbar"><span>' + txt + '</span><button type="button" data-act="cancel-pending">취소</button></div>';
    }
    if (S.armedEnergy && p.energyOrb > 0 && !b.flags.energyUsed && b.turn === 'player') {
      return '<div class="btl-pendingbar"><span>에너지를 부착할 몬스터를 탭하세요</span><button type="button" data-act="cancel-pending">취소</button></div>';
    }
    return '';
  }

  function hintText() {
    var b = S.B, p = b.player;
    if (b.setupPhase) return '선봉(액티브)에 내보낼 기본 둥켓몬을 고르세요!';
    if (b.turn !== 'player') return '상대가 행동 중이에요...';
    if (b.busy) return '잠시만요...';
    if (S.pending) return '황금빛으로 빛나는 벤치 몬스터를 탭하세요.';
    if (S.armedEnergy) return '부착할 몬스터(필드 또는 벤치)를 탭하세요.';
    if (b.flags && b.flags.attackLocked) return '선공 1턴은 에너지 부착·공격이 제한돼요. 몬스터 배치 후 턴을 넘기세요!';
    if (p.active && aiBestAttack(p.active) >= 0 && b.aiSide.active) return '필드 몬스터를 탭해 공격하거나, 손패로 추가 행동을 하세요!';
    if (p.active && aiBestAttack(p.active) < 0 && p.energyOrb > 0 && !b.flags.energyUsed) return '에너지 구슬을 탭해 몬스터에게 부착하세요!';
    return '손패를 탭해 몬스터를 내거나 공격하세요. 준비되면 턴 종료!';
  }

  function logHTML() {
    var b = S.B;
    var lines = (b.log || []).slice(0, 1);
    if (!lines.length) return '<span class="btl-logline btl-logline--muted">배틀 시작! 행동을 선택하세요.</span>';
    var out = '';
    for (var i = 0; i < lines.length; i++) out += '<span class="btl-logline">' + esc(lines[i].text) + '</span>';
    return out;
  }

  function battleHTML() {
    var b = S.B;
    var ai = b.ai || {};
    var p = b.player, a = b.aiSide;
    var canEnd = !b.setupPhase && b.turn === 'player' && !b.busy && !b.over && !S.pending;
    var screenCls = 'btl-screen btl-pocket';
    var fxNow = S.fx;
    if (fxNow && (fxNow.shake || fxNow.boardShake)) {
      var heavyShake = fxNow.boardShake === 'heavy' || !!fxNow.heavy;
      screenCls += heavyShake ? ' btl-shake-heavy' : ' btl-shake';
    }
    var foeRgb = elRgb(a.energyType || ai.element, '248,113,113');
    var myRgb = elRgb(p.energyType, '56,189,248');
    var pendingOrHint = pendingBarHTML() || ('<div class="btl-hint">' + hintText() + '</div>');

    return '<div class="' + screenCls + '" style="--foe-rgb:' + foeRgb + ';--my-rgb:' + myRgb + ';">' +
      '<div class="btl-topbar">' +
        '<div class="btl-vs"><span class="btl-vs-tag">VS</span><span class="btl-vs-name">' + elIconSvg(ai.element, 14) + ' ' + esc(ai.name || '상대') + '</span><span class="btl-foe-hand" aria-label="상대 손패 ' + a.hand.length + '장">🃏 ' + a.hand.length + '장</span></div>' +
        '<button type="button" class="btl-quit" data-act="surrender-open">기권</button>' +
      '</div>' +

      '<section class="btl-side btl-side--ai" aria-label="상대 진영">' +
        '<div class="btl-rail btl-rail--left">' +
          '<div class="btl-pips" aria-label="상대 포인트 ' + a.points + '/3">' + pipsHTML(a.points, 'ai') + '</div>' +
        '</div>' +
        '<div class="btl-field btl-field--ai">' +
          '<div class="btl-bench btl-bench--ai">' + benchSlotsHTML('ai') + '</div>' +
          '<div class="btl-activewrap">' + activeTileHTML('ai') + '</div>' +
        '</div>' +
        '<div class="btl-rail btl-rail--right">' +
          deckStackHTML('ai') +
          trashBadgeHTML('ai') +
        '</div>' +
      '</section>' +

      '<section class="btl-center" aria-label="턴 정보">' +
        '<span class="btl-fieldline" aria-hidden="true"></span>' +
        '<div class="btl-center-head">' + bannerHTML() + '</div>' +
        '<div class="btl-center-row">' + liveHudHTML() + '</div>' +
        '<div class="btl-log" aria-live="polite">' + logHTML() + '</div>' +
      '</section>' +

      '<section class="btl-side btl-side--player" aria-label="내 진영">' +
        '<div class="btl-rail btl-rail--left">' +
          '<div class="btl-pips" aria-label="내 포인트 ' + p.points + '/3">' + pipsHTML(p.points, 'player') + '</div>' +
        '</div>' +
        '<div class="btl-field btl-field--player">' +
          '<div class="btl-activewrap">' + activeTileHTML('player') + '</div>' +
          '<div class="btl-bench btl-bench--player">' + benchSlotsHTML('player') + '</div>' +
        '</div>' +
        '<div class="btl-rail btl-rail--right">' +
          orbHTML() +
          deckStackHTML('player') +
          trashBadgeHTML('player') +
        '</div>' +
      '</section>' +

      '<section class="btl-handwrap" aria-label="내 손패"><div class="btl-hand">' + handHTML() + '</div></section>' +

      '<div class="btl-actionbar">' + pendingOrHint +
        '<button type="button" class="btl-endturn" data-act="end-turn"' + (canEnd ? '' : ' disabled') + '>턴 종료 ▶</button>' +
      '</div>' +

      (fxNow && fxNow.koBanner ? koBannerHTML(fxNow.koBanner) : '') +
      (fxNow && fxNow.critFlash ? '<span class="btl-critflash" aria-hidden="true"></span>' : '') +
      (fxNow && fxNow.screenFlash ? '<span class="btl-screenflash btl-screenflash--' + fxNow.screenFlash + '" aria-hidden="true"></span>' : '') +
      '</div>';
  }

  function setupPickerHTML() {
    var b = S.B;
    if (!b || !b.setupPhase) return '';
    var basics = (b.player.hand || []).filter(function (it) { return isBasicCard(it.card); });
    var cardsHtml = '';
    for (var i = 0; i < basics.length; i++) {
      var inst = basics[i];
      var card = inst.card;
      var hp = hpLeft(inst);
      var col = elColor(card.element);
      cardsHtml += '<button type="button" class="btl-setup-card" data-act="pick-setup-active" data-uid="' + inst.uid + '" style="--sc-c:' + col + '">' +
        '<span class="btl-setup-art">' + artHTML(card) + '</span>' +
        '<span class="btl-setup-hp">HP ' + hp + '</span>' +
        '<span class="btl-setup-name">' + esc(card.name) + '</span>' +
        '<span class="btl-setup-el">' + elIconSvg(card.element, 12) + ' ' + esc(elInfo(card.element).name) + (card.isEx ? ' · EX' : '') + '</span>' +
      '</button>';
    }
    return '<div class="btl-overlay btl-setup-overlay" role="dialog" aria-modal="true" aria-label="선봉 둥켓몬 선택">' +
      '<div class="btl-setup-panel">' +
        '<div class="btl-setup-title">배틀 준비 · 선봉 선택</div>' +
        '<p class="btl-setup-sub">액티브 필드에 내보낼 기본 둥켓몬을 고르세요!<br>(남은 기본 카드는 배틀 시작 후 벤치에 둘 수 있어요)</p>' +
        '<div class="btl-setup-grid">' + cardsHtml + '</div>' +
      '</div>' +
    '</div>';
  }

  function tossHTML() {
    var b = S.B;
    if (!b || !b.tossPhase) return '';
    var playerFirst = (b.goingFirst === 'player');
    return '<div class="btl-overlay btl-toss-overlay" role="status" aria-live="polite">' +
      '<div class="btl-toss-panel">' +
        '<div class="btl-toss-coin" aria-hidden="true"></div>' +
        '<div class="btl-toss-result ' + (playerFirst ? 'is-first' : 'is-second') + '">' + (playerFirst ? '선공!' : '후공!') + '</div>' +
        '<div class="btl-toss-sub">' + (playerFirst ? '내가 먼저 시작해요 (1턴 에너지·공격 제한)' : '상대가 먼저 시작해요 (내 첫 턴부터 에너지·공격 가능!)') + '</div>' +
      '</div>' +
    '</div>';
  }

  function promotePickerHTML() {
    var b = S.B;
    if (!b || !b.promotePhase) return '';
    var bench = b.player.bench || [];
    var cardsHtml = '';
    for (var i = 0; i < bench.length; i++) {
      var inst = bench[i];
      var card = inst.card;
      var hp = hpLeft(inst);
      var col = elColor(card.element);
      cardsHtml += '<button type="button" class="btl-setup-card" data-act="pick-promote-active" data-uid="' + inst.uid + '" style="--sc-c:' + col + '">' +
        '<span class="btl-setup-art">' + artHTML(card) + '</span>' +
        '<span class="btl-setup-hp">HP ' + hp + '/' + inst.maxHp + '</span>' +
        '<span class="btl-setup-name">' + esc(card.name) + '</span>' +
        '<span class="btl-setup-el">' + elIconSvg(card.element, 12) + ' ' + esc(elInfo(card.element).name) + (card.isEx ? ' · EX' : '') + '</span>' +
      '</button>';
    }
    return '<div class="btl-overlay btl-setup-overlay" role="dialog" aria-modal="true" aria-label="다음 둥켓몬 선택">' +
      '<div class="btl-setup-panel">' +
        '<div class="btl-setup-title">다음 둥켓몬 선택</div>' +
        '<p class="btl-setup-sub">액티브가 기절했어요! 벤치에서 필드로 올릴 둥켓몬을 고르세요.</p>' +
        '<div class="btl-setup-grid">' + cardsHtml + '</div>' +
      '</div>' +
    '</div>';
  }

  function overlayHTML() {
    if (S.surrenderAsk) return surrenderHTML();
    if (S.B && S.B.setupPhase) return setupPickerHTML();
    if (S.B && S.B.promotePhase) return promotePickerHTML();
    if (S.B && S.B.tossPhase) return tossHTML();
    if (S.trashSide) return trashHTML();
    return sheetHTML();
  }

  function surrenderHTML() {
    var ai = (S.B && S.B.ai) || {};
    return '<div class="btl-dialogback" data-act="surrender-cancel">' +
      '<div class="btl-dialog" data-act="noop" role="dialog" aria-label="기권 확인">' +
        '<h3>정말 기권할까요?</h3>' +
        '<p>이번 배틀은 <b>패배</b>로 기록되고, 승리 보상을 받을 수 없어요.<br>상대: ' + esc(ai.emoji || '') + ' ' + esc(ai.name || '') + '</p>' +
        '<div class="btl-dialog-btns">' +
          '<button type="button" class="btl-btn btl-btn--ghost" data-act="surrender-cancel">계속하기</button>' +
          '<button type="button" class="btl-btn btl-btn--danger" data-act="surrender-confirm">기권하기</button>' +
        '</div>' +
      '</div>' +
      '</div>';
  }

  function sheetHTML() {
    var b = S.B;
    if (!b || !S.sheet) return '';
    var p = b.player;
    var inst = findPlayerMonsterByUid(S.sheet.uid);
    if (!inst) return '';
    var card = inst.card;
    var zone = (p.active && p.active.uid === inst.uid) ? 'active' : 'bench';
    var isPlayerTurn = b.turn === 'player' && !b.busy && !b.over;
    var orbAvail = isPlayerTurn && !(b.flags && b.flags.energyLocked) && p.energyOrb > 0 && !b.flags.energyUsed;
    var weak = weaknessOf(card);
    var meta = 'HP ' + hpLeft(inst) + '/' + inst.maxHp + ' · E에너지 ' + inst.energy.length + (weak ? ' · 약점 ' + elEmoji(weak) : '');

    var body = '';
    if (zone === 'active') {
      var atks = instAttacks(inst);
      var blocked = !!(b.flags && b.flags.attackLocked);
      var def = b.aiSide.active;
      for (var i = 0; i < atks.length; i++) {
        var atk = atks[i];
        var cost = attackCost(atk);
        var toks = costTokens(atk);
        var tokens = '';
        for (var k = 0; k < toks.length; k++) tokens += '<span class="btl-cost" style="border-color:' + costColor(toks[k]) + ';color:' + costColor(toks[k]) + '">' + costEmoji(toks[k]) + '</span>';
        if (!toks.length) tokens = '<span class="btl-cost btl-cost--free">0</span>';
        var weakHit = def ? isWeakTo(def.card, card.element) : false;
        var total = attackDamage(atk) + (weakHit ? 20 : 0) + num(inst.nextAttackBonus, 0);
        var enough = inst.energy.length >= cost;
        var playable = isPlayerTurn && enough && !blocked && !!def;
        var stateTxt;
        if (blocked) stateTxt = '선공 1턴에는 공격할 수 없어요';
        else if (!enough) stateTxt = 'E 에너지 부족 (' + inst.energy.length + '/' + cost + ')';
        else if (!def) stateTxt = '상대 몬스터가 없어요';
        else stateTxt = '탭하면 공격! (턴 종료)';
        body += '<button type="button" class="btl-atk' + (playable ? ' is-playable' : ' is-locked') + '" data-act="attack" data-idx="' + i + '"' + (playable ? '' : ' disabled') + '>' +
          '<span class="btl-atk-top">' +
            '<span class="btl-atk-name">' + esc(atk.name || ('공격 ' + (i + 1))) + '</span>' +
            '<span class="btl-atk-right"><span class="btl-atk-cost">' + tokens + '</span><span class="btl-atk-dmg">' + total + '</span>' +
              (weakHit ? '<span class="btl-weak-tag">약점+20</span>' : '') + (num(inst.nextAttackBonus, 0) ? '<span class="btl-buff-tag">+20</span>' : '') + '</span>' +
          '</span>' +
          '<span class="btl-atk-sub">' + (atk.effect ? esc(atk.effect) + ' · ' : '') + stateTxt + '</span>' +
          '</button>';
      }
      if (!atks.length) body += '<p class="btl-sheet-note">이 몬스터는 공격 기술이 없어요.</p>';
    } else {
      body += '<p class="btl-sheet-note">벤치 몬스터는 바로 공격할 수 없어요. 후퇴를 사용해 앞으로 보내세요!</p>';
    }

    var btns = '';
    if (orbAvail) btns += '<button type="button" class="btl-sheet-btn btl-sheet-btn--energy" data-act="attach-energy" data-uid="' + inst.uid + '">E ' + elEmoji(p.energyType) + ' 에너지 부착하기</button>';
    if (zone === 'active') {
      var rr = canRetreatFor(p);
      var retreatOk = isPlayerTurn && rr.ok;
      var rCost = num(card.retreat, 0);
      var rSub = rr.ok ? (rCost > 0 ? '에너지 ' + rCost + '개 지불' : '코스트 없음') : rr.reason;
      btns += '<button type="button" class="btl-sheet-btn" data-act="retreat"' + (retreatOk ? '' : ' disabled') + '> 후퇴 <span class="btl-sheet-btn-sub">' + esc(rSub) + '</span></button>';
    }

    return '<div class="btl-modalback" data-act="close-sheet">' +
      '<div class="btl-sheet" data-act="noop" role="dialog" aria-label="몬스터 행동 선택">' +
        '<div class="btl-sheet-grab"></div>' +
        '<div class="btl-sheet-head">' +
          '<span class="btl-sheet-art">' + artHTML(card) + '</span>' +
          '<span class="btl-sheet-title"><b>' + esc(card.name) + (card.isEx ? '<i class="btl-ex">EX</i>' : '') + '</b><small>' + meta + '</small></span>' +
          '<button type="button" class="btl-sheet-x" data-act="close-sheet" aria-label="닫기">✕</button>' +
        '</div>' +
        body +
        (btns ? '<div class="btl-sheet-actions">' + btns + '</div>' : '') +
      '</div>' +
      '</div>';
  }

  /* ======================================================================
   *  Rendering — result
   * ====================================================================== */
  function resultHTML() {
    var r = S.result;
    if (!r) return '';
    var won = !!r.won;
    var ai = r.ai || {};
    var stats = readStats();
    var rewardsHtml;
    if (won) {
      rewardsHtml = '<div class="btl-rewards">' +
        '<div class="btl-reward"><span class="btl-reward-em"></span><b>+' + num(r.rewards.coins, 0) + '</b><span>코인</span></div>' +
        '<div class="btl-reward"><span class="btl-reward-em"></span><b>+' + num(r.rewards.tickets, 0) + '</b><span>티켓</span></div>' +
        '</div>';
    } else {
      rewardsHtml = '<div class="btl-rewards"><div class="btl-noreward">이번 배틀은 보상이 없어요. 덱을 다듬어 다시 도전해 보세요!</div></div>';
    }
    return '<div class="btl-result ' + (won ? 'is-win' : 'is-lose') + '">' +
      (won ? '<div class="btl-result-winflash" aria-hidden="true"></div>' : '<div class="btl-result-vignette" aria-hidden="true"></div>') +
      '<div class="btl-result-burst">' + (won ? '' : '') + '</div>' +
      '<h2 class="btl-result-title">' + (won ? '승리!' : '패배...') + '</h2>' +
      '<p class="btl-result-reason">' + esc(r.reason || '') + '</p>' +
      (r.summary ? '<p class="btl-result-score">최종 스코어 <b>' + num(r.summary.points.player, 0) + ' : ' + num(r.summary.points.ai, 0) + '</b> · 내 KO <b>' + num(r.summary.koCount.player, 0) + '</b></p>' : '') +
      '<div class="btl-result-vs">vs ' + esc(ai.emoji || '') + ' ' + esc(ai.name || '상대') + '</div>' +
      (ai.id ? '<div class="btl-result-wl">' + esc(ai.name || '상대') + ' 전적 <b>' + aiRecordFor(ai.id).wins + '승 ' + aiRecordFor(ai.id).losses + '패</b></div>' : '') +
      '<div class="btl-rewardbox"><div class="btl-rewardbox-title">배틀 보상</div>' + rewardsHtml + '</div>' +
      damageSummaryHTML(r.summary) +
      '<div class="btl-result-stats">현재 전적 <b>' + stats.wins + '승 ' + stats.losses + '패</b> · 연승 <b>' + stats.streak + '</b></div>' +
      '<div class="btl-result-btns">' +
        '<button type="button" class="btl-btn btl-btn--gold btl-rematch-main" data-act="result-rematch">같은 덱으로 재도전</button>' +
        '<div class="btl-result-sub">' +
          '<button type="button" class="btl-btn btl-btn--ghost" data-act="result-lobby">로비로</button>' +
          '<button type="button" class="btl-btn btl-btn--ghost" data-act="result-again">다시하기</button>' +
        '</div>' +
      '</div>' +
      '</div>';
  }

  /* ---- 결과 화면용 MVP & 카드별 데미지 요약 카드 ---- */
  function damageSummaryHTML(sum) {
    if (!sum) return '';
    var cards = Array.isArray(sum.cards) ? sum.cards : [];
    var head = '<div class="btl-dmgbox-head"><span class="btl-dmgbox-title"> 데미지 요약</span>' +
      '<span class="btl-dmgbox-sub">총 <b>' + num(sum.totalDmg, 0) + '</b> · 최고 <b>' + num(sum.bestHit, 0) + '</b> · 공격 <b>' + num(sum.hits, 0) + '회</b> · 턴당 <b>' + num(sum.perTurn, 0) + '</b></span></div>';
    if (!cards.length) {
      return '<div class="btl-dmgbox">' + head + '<div class="btl-dmgempty">이번 배틀에는 공격 기록이 없어요.</div></div>';
    }
    var mvp = sum.mvp || cards[0];
    var maxTotal = Math.max(1, num(mvp.total, 1));
    var mvpCard = cardById(mvp.id) || { element: mvp.element };
    var mvpHtml = '<div class="btl-mvpcard">' +
      '<span class="btl-mvp-art">' + artHTML(mvpCard) + '</span>' +
      '<span class="btl-mvp-main">' +
        '<span class="btl-mvp-tag"> MVP</span>' +
        '<span class="btl-mvp-name">' + esc(mvp.name || mvpCard.name || '둥켓몬') + '</span>' +
        '<span class="btl-mvp-stats">누적 <b>' + num(mvp.total, 0) + '</b> · 최고 <b>' + num(mvp.best, 0) + '</b> · <b>' + num(mvp.hits, 0) + '</b>회 공격' + (mvp.kos ? ' · 기절 <b>' + num(mvp.kos, 0) + '</b>' : '') + '</span>' +
      '</span>' +
      '</div>';
    var rows = '';
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      var cCard = cardById(c.id) || { element: c.element };
      var pct = Math.max(4, Math.min(100, Math.round(num(c.total, 0) / maxTotal * 100)));
      rows += '<div class="btl-dmgrow">' +
        '<span class="btl-dmgrow-thumb">' + artHTML(cCard) + '</span>' +
        '<span class="btl-dmgrow-main">' +
          '<span class="btl-dmgrow-top"><span class="btl-dmgrow-name">' + esc(c.name || cCard.name || '둥켓몬') + '</span><span class="btl-dmgrow-num">' + num(c.total, 0) + '</span></span>' +
          '<span class="btl-dmgbar"><i style="width:' + pct + '%;animation-delay:' + (i * 60) + 'ms"></i></span>' +
          '<span class="btl-dmgrow-sub">최고 ' + num(c.best, 0) + ' · ' + num(c.hits, 0) + '회 공격' + (c.kos ? ' · 기절 ' + num(c.kos, 0) : '') + '</span>' +
        '</span>' +
        '</div>';
    }
    return '<div class="btl-dmgbox">' + head + mvpHtml + '<div class="btl-dmglist">' + rows + '</div></div>';
  }

  function htmlForScreen() {
    if (S.screen === 'result' && S.result) return resultHTML();
    if (S.screen === 'battle' && S.B && !S.B.over) return battleHTML() + overlayHTML();
    return lobbyHTML();
  }

  /* ======================================================================
   *  Painting
   * ====================================================================== */
  function syncTopbarBadge(show, stats) {
    try {
      var topInner = document.querySelector('#topbar .topbar-inner');
      if (!topInner) return;
      var el = document.getElementById('btl-topbar-badge');
      if (!show) {
        if (el) el.style.display = 'none';
        return;
      }
      if (!el) {
        el = document.createElement('div');
        el.id = 'btl-topbar-badge';
        el.className = 'btl-topbar-badge';
        topInner.appendChild(el);
      }
      var st = stats || { wins: 0, losses: 0, streak: 0, best: 0 };
      var best = Math.max(st.best || 0, st.streak || 0);
      el.style.display = 'flex';
      el.innerHTML =
        '<span class="btl-tb-ai">AI</span>' +
        '<span class="btl-tb-stats">' +
          '<b>' + (st.wins || 0) + '승 ' + (st.losses || 0) + '패</b>' +
          ' · 연승 <b class="' + ((st.streak || 0) > 0 ? 'is-hot' : '') + '">' + (st.streak || 0) + '</b>' +
          ' · 최고 <b>' + best + '</b>' +
        '</span>';
    } catch (e) {}
  }

  function focusSlotRenameInput() {
    try {
      if (!S.root || !S.root.querySelector) return;
      var inp = S.root.querySelector('[data-slot-rename-input]');
      if (inp) { inp.focus(); try { inp.select(); } catch (e) {} }
    } catch (e) {}
  }

  function onRootKeyDown(ev) {
    if (!ev || !ev.target) return;
    var t = ev.target;
    var isRenameInput = !!(t.getAttribute && t.getAttribute('data-slot-rename-input') != null);
    if (!isRenameInput) return;
    if (ev.key === 'Enter') {
      ev.preventDefault();
      var row = t.closest ? t.closest('.btl-dp-slot') : null;
      var btn = row ? row.querySelector('[data-act="save-deck-slot-rename"]') : null;
      if (btn) btn.click();
    } else if (ev.key === 'Escape') {
      ev.preventDefault();
      S.slotRenameSlot = null;
      paint();
    }
  }

  function paint() {
    if (!S.root) return;
    var oldHand = S.root.querySelector ? S.root.querySelector('.btl-hand') : null;
    var sl = oldHand ? oldHand.scrollLeft : 0;
    S.root.innerHTML = htmlForScreen();
    syncTopbarBadge(S.screen === 'lobby', readStats());
    if (sl) {
      var nh = S.root.querySelector ? S.root.querySelector('.btl-hand') : null;
      if (nh) nh.scrollLeft = sl;
    }
    applyFx();
    if (S.screen === 'result' && S.result && S.result.won) spawnConfetti();
    if (S.screen === 'lobby' && S.deckPickOpen && S.slotRenameSlot != null) focusSlotRenameInput();
  }

  function applyFx() {
    var root = S.root;
    var fx = S.fx;
    // one-shot: newly lit point gems are rendered on this paint only
    if (S.B && S.B.lastGain) S.B.lastGain = null;
    if (!root || !fx) return;
    if (fx.popups && fx.popups.length) {
      for (var i = 0; i < fx.popups.length; i++) {
        var pp = fx.popups[i];
        if (!pp) continue;
        var tile = root.querySelector ? root.querySelector('[data-uid="' + pp.uid + '"]') : null;
        if (tile) {
          var span = document.createElement('span');
          span.className = 'btl-pop btl-pop--' + (pp.kind || 'dmg');
          if (pp.kind === 'crit') {
            var critTop = document.createElement('em');
            critTop.className = 'btl-crit-top';
            critTop.textContent = pp.sub || 'CRITICAL!';
            var critMain = document.createElement('b');
            critMain.className = 'btl-crit-main';
            critMain.textContent = pp.text;
            span.appendChild(critTop);
            span.appendChild(critMain);
          } else {
            span.textContent = pp.text;
          }
          tile.appendChild(span);
          if (tile.classList) tile.classList.add('btl-has-pop');
        }
      }
    }
    // One-shot FX: the animation classes/markup are already in the DOM from this paint,
    // so clear the markers to avoid replaying them on an unrelated later repaint.
    fx.popups = [];
    fx.lunge = 0;
    fx.shake = 0;
    fx.ko = 0;
    fx.enter = 0;
    fx.energyRing = null;
    fx.boardShake = null;
    fx.heavy = false;
    fx.big = false;
    fx.critFlash = false;
    fx.screenFlash = null;
    fx.atkFx = null;
    fx.atkAura = null;
    fx.shieldBlockSide = null;
    fx.koBanner = null;
  }

  /* Victory celebration: falling gold/elemental confetti + radial burst behind the trophy */
  function spawnConfetti() {
    var root = S.root;
    if (!root || !root.querySelector) return;
    var box = root.querySelector('.btl-result');
    if (!box || box.querySelector('.btl-confetti')) return;
    try {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    } catch (e) {}
    var layer = document.createElement('div');
    layer.className = 'btl-confetti';
    layer.setAttribute('aria-hidden', 'true');
    var palette = ['#fde68a', '#fbbf24', '#f59e0b', '#f97316', '#38bdf8', '#4ade80', '#facc15', '#fb7185', '#ffffff'];
    var i;
    for (i = 0; i < 34; i++) {
      var c = palette[i % palette.length];
      var left = Math.round(Math.random() * 94) + 3;
      var dx = Math.round((Math.random() - 0.5) * 90);
      var dur = (2.1 + Math.random() * 1.7).toFixed(2);
      var dl = (Math.random() * 0.9).toFixed(2);
      var rot = Math.round(360 + Math.random() * 720);
      var w = 5 + Math.round(Math.random() * 4);
      var h = 9 + Math.round(Math.random() * 8);
      var s = document.createElement('i');
      s.className = 'btl-conf-fall' + (i % 3 === 0 ? ' is-round' : '');
      s.style.cssText = 'left:' + left + '%;--c:' + c + ';--dx:' + dx + 'px;--dur:' + dur + 's;--dl:' + dl + 's;--rot:' + rot + 'deg;width:' + w + 'px;height:' + h + 'px;';
      layer.appendChild(s);
    }
    for (var j = 0; j < 18; j++) {
      var ang = (j * 20 + 10) * Math.PI / 180;
      var dist = 70 + (j % 4) * 22;
      var bx = Math.round(Math.cos(ang) * dist);
      var by = Math.round(Math.sin(ang) * dist * 0.75) - 18;
      var bc = palette[(j + 3) % palette.length];
      var p = document.createElement('i');
      p.className = 'btl-conf-burst' + (j % 2 === 0 ? ' is-round' : '');
      p.style.cssText = '--bx:' + bx + 'px;--by:' + by + 'px;--c:' + bc + ';--dl:' + ((j % 3) * 0.04).toFixed(2) + 's;';
      layer.appendChild(p);
    }
    box.appendChild(layer);
  }

  /* ======================================================================
   *  Events
   * ====================================================================== */
  function closestAct(target) {
    if (!target) return null;
    if (typeof target.closest === 'function') return target.closest('[data-act]');
    return null;
  }

  function onRootClick(ev) {
    if (S.suppressClick && Date.now() - S.suppressClick < 320) { S.suppressClick = 0; return; }
    var t = closestAct(ev && ev.target);
    if (!t) return;
    var act = t.getAttribute('data-act');
    if (!act || act === 'noop') return;

    switch (act) {
      case 'select-ai':
        S.selectedAI = t.getAttribute('data-ai');
        S.deckPickOpen = true;
        S.slotRenameSlot = null;
        S.slotDelSlot = null;
        audio('tap');
        paint();
        return;
      case 'close-deck-pick':
        S.deckPickOpen = false;
        S.slotRenameSlot = null;
        S.slotDelSlot = null;
        audio('tap');
        paint();
        return;
      case 'open-multi':
        audio('tap');
        if (window.GamePvP && typeof window.GamePvP.open === 'function') window.GamePvP.open();
        return;
      case 'apply-deck-slot': {
        var slotNum = Number(t.getAttribute('data-slot'));
        try {
          var rawArr = readRawDeckSlots();
          var found = null;
          for (var fi = 0; fi < rawArr.length; fi++) {
            if (rawArr[fi] && Number(rawArr[fi].slot || (fi + 1)) === slotNum) { found = rawArr[fi]; break; }
          }
          var dCards = found && (Array.isArray(found.deck) ? found.deck : (Array.isArray(found.cards) ? found.cards : null));
          if (dCards && window.GameState && typeof window.GameState.setDeck === 'function') {
            var res = window.GameState.setDeck(dCards);
            if (res && res.ok === false) toast(res.reason || '덱을 불러오지 못했어요');
            else toast((found.name || (slotNum + '번 덱')) + ' 선택 완료!');
          }
        } catch (e) {}
        S.slotRenameSlot = null;
        S.slotDelSlot = null;
        audio('tap');
        paint();
        return;
      }
      case 'rename-deck-slot': {
        var rnSlot = Number(t.getAttribute('data-slot'));
        S.slotRenameSlot = rnSlot;
        S.slotDelSlot = null;
        audio('tap');
        paint();
        focusSlotRenameInput();
        return;
      }
      case 'cancel-deck-slot-rename': {
        S.slotRenameSlot = null;
        audio('tap');
        paint();
        return;
      }
      case 'save-deck-slot-rename': {
        var svSlot = Number(t.getAttribute('data-slot'));
        var rowEl = t.closest ? t.closest('.btl-dp-slot') : null;
        var inpEl = rowEl ? rowEl.querySelector('[data-slot-rename-input]') : (S.root ? S.root.querySelector('[data-slot-rename-input="' + svSlot + '"]') : null);
        var nextName = inpEl ? inpEl.value : '';
        var savedName = renameDeckSlot(svSlot, nextName);
        if (savedName) toast('덱 이름을 "' + savedName + '"(으)로 바꿨어요');
        else toast('덱 이름을 저장하지 못했어요');
        S.slotRenameSlot = null;
        audio('tap');
        paint();
        return;
      }
      case 'delete-deck-slot': {
        var dlSlot = Number(t.getAttribute('data-slot'));
        S.slotDelSlot = dlSlot;
        S.slotRenameSlot = null;
        audio('tap');
        paint();
        return;
      }
      case 'cancel-delete-deck-slot': {
        S.slotDelSlot = null;
        audio('tap');
        paint();
        return;
      }
      case 'confirm-delete-deck-slot': {
        var cdSlot = Number(t.getAttribute('data-slot'));
        var okDel = deleteDeckSlot(cdSlot);
        if (okDel) toast('덱 슬롯을 삭제했어요');
        else toast('삭제할 덱 슬롯을 찾지 못했어요');
        S.slotDelSlot = null;
        S.slotRenameSlot = null;
        audio('tap');
        paint();
        return;
      }
      case 'pick-promote-active': {
        var bPro = S.B;
        if (!bPro || !bPro.promotePhase) return;
        var uidPro = num(t.getAttribute('data-uid'), 0);
        var idxPro = -1;
        for (var bi = 0; bi < bPro.player.bench.length; bi++) {
          if (bPro.player.bench[bi].uid === uidPro) { idxPro = bi; break; }
        }
        if (idxPro < 0) return;
        var nextMon = bPro.player.bench.splice(idxPro, 1)[0];
        bPro.player.active = nextMon;
        bPro.promotePhase = false;
        var cbPro = bPro.promoteDone;
        bPro.promoteDone = null;
        audio('tap');
        addLog(bPro, nextMon.card.name + '을(를) 필드로 내보냈다!');
        S.fx = { popups: [{ uid: nextMon.uid, text: '투입!', kind: 'evolve' }], enter: nextMon.uid };
        paint();
        if (typeof cbPro === 'function') later(320, function () { cbPro(); });
        return;
      }
      case 'pick-setup-active': {
        var bPick = S.B;
        if (!bPick || !bPick.setupPhase) return;
        var uidPick = num(t.getAttribute('data-uid'), 0);
        var idxPick = -1;
        for (var pi = 0; pi < bPick.player.hand.length; pi++) {
          if (bPick.player.hand[pi].uid === uidPick) { idxPick = pi; break; }
        }
        if (idxPick < 0) return;
        var chosenCand = bPick.player.hand[idxPick];
        if (!chosenCand || !isBasicCard(chosenCand.card)) {
          toast('진화 카드는 처음에 낼 수 없어요! 기본 둥켓몬을 고르세요.');
          audio('tap');
          return;
        }
        var chosen = bPick.player.hand.splice(idxPick, 1)[0];
        chosen.enteredTurn = 0;
        bPick.player.active = chosen;
        bPick.setupPhase = false;
        bPick.tossPhase = true;
        audio('coin');
        addLog(bPick, chosen.card.name + '을(를) 선봉 필드에 내보냈다! 코인 토스: ' + (bPick.goingFirst === 'player' ? '선공!' : '후공!'));
        paint();
        later(1250, function () {
          if (!S.B || S.B.token !== bPick.token || S.B.over) return;
          bPick.tossPhase = false;
          startTurn(bPick.goingFirst);
        });
        return;
      }
      case 'start-battle':
        S.deckPickOpen = false;
        S.slotRenameSlot = null;
        S.slotDelSlot = null;
        startBattleFlow();
        return;
      case 'goto-deck':
        switchTab('deck');
        return;
      case 'surrender-open':
        if (S.B && !S.B.over) { S.surrenderAsk = true; S.sheet = null; audio('tap'); paint(); }
        return;
      case 'surrender-cancel':
        S.surrenderAsk = false;
        audio('tap');
        paint();
        return;
      case 'surrender-confirm':
        doSurrender();
        return;
      case 'orb':
        onOrbTap();
        return;
      case 'trash-open': {
        var ts = t.getAttribute('data-side') === 'ai' ? 'ai' : 'player';
        if (S.B && !S.B.over) {
          S.trashSide = (S.trashSide === ts) ? null : ts;
          S.sheet = null;
          audio('tap');
          paint();
        }
        return;
      }
      case 'trash-close':
        S.trashSide = null;
        audio('tap');
        paint();
        return;
      case 'tile':
        onTileTap(t.getAttribute('data-side'), t.getAttribute('data-zone'), num(t.getAttribute('data-idx'), -1));
        return;
      case 'hand':
        onHandTap(num(t.getAttribute('data-uid'), 0));
        return;
      case 'end-turn':
        onEndTurnTap();
        return;
      case 'attack':
        onAttackTap(num(t.getAttribute('data-idx'), 0));
        return;
      case 'retreat':
        onRetreatTap();
        return;
      case 'attach-energy':
        onAttachFromSheet(num(t.getAttribute('data-uid'), 0));
        return;
      case 'close-sheet':
        S.sheet = null;
        audio('tap');
        paint();
        return;
      case 'cancel-pending':
        cancelPending();
        return;
      case 'result-rematch':
        rematchSameDeck();
        return;
      case 'result-again':
        restartBattle();
        return;
      case 'result-lobby':
        goLobby();
        return;
      default:
        return;
    }
  }

  /* --- long-press card inspector (hand + player/AI active & bench) --- */
  var LP_MS = 450;
  function findBattleCardByUid(uid) {
    var b = S.B;
    if (!b || uid == null) return null;
    var i, s, sides = [b.player, b.ai];
    for (i = 0; i < b.player.hand.length; i++) {
      if (String(b.player.hand[i].uid) === String(uid)) return b.player.hand[i].card;
    }
    for (s = 0; s < sides.length; s++) {
      var side = sides[s];
      if (!side) continue;
      if (side.active && String(side.active.uid) === String(uid)) return side.active.card;
      if (side.bench) {
        for (i = 0; i < side.bench.length; i++) {
          if (side.bench[i] && String(side.bench[i].uid) === String(uid)) return side.bench[i].card;
        }
      }
    }
    return null;
  }

  function startLongPress(ev, el) {
    cancelLongPress();
    var uid = el.getAttribute('data-uid');
    if (!uid) return;
    var card = findBattleCardByUid(uid);
    if (!card || !card.id) return;
    var lp = {
      id: ev.pointerId,
      cardId: card.id,
      startX: ev.clientX,
      startY: ev.clientY,
      timer: setTimeout(function () {
        if (!S.lp || S.lp !== lp) return;
        S.lp = null;
        cleanupLongPressListeners();
        S.suppressClick = Date.now();
        try { if (navigator && typeof navigator.vibrate === 'function') navigator.vibrate(18); } catch (e) {}
        if (window.GameAudio && typeof window.GameAudio.play === 'function') window.GameAudio.play('tap');
        if (window.GameUI && typeof window.GameUI.openCardModal === 'function') {
          window.GameUI.openCardModal(lp.cardId);
        } else {
          toast(card.name + (card.effectText ? ' — ' + card.effectText : ''));
        }
      }, LP_MS)
    };
    S.lp = lp;
    try {
      window.addEventListener('pointermove', onLpMove);
      window.addEventListener('pointerup', cancelLongPress);
      window.addEventListener('pointercancel', cancelLongPress);
    } catch (e) {}
  }

  function onLpMove(ev) {
    var lp = S.lp;
    if (!lp) return;
    if (ev.pointerId != null && lp.id != null && ev.pointerId !== lp.id) return;
    var dx = ev.clientX - lp.startX, dy = ev.clientY - lp.startY;
    if (Math.sqrt(dx * dx + dy * dy) > 10) cancelLongPress();
  }

  function cleanupLongPressListeners() {
    try {
      window.removeEventListener('pointermove', onLpMove);
      window.removeEventListener('pointerup', cancelLongPress);
      window.removeEventListener('pointercancel', cancelLongPress);
    } catch (e) {}
  }

  function cancelLongPress() {
    var lp = S.lp;
    if (lp && lp.timer) clearTimeout(lp.timer);
    S.lp = null;
    cleanupLongPressListeners();
  }

  /* --- drag & drop for the energy orb (tap works via click) --- */
  function onPointerDown(ev) {
    var t = closestAct(ev && ev.target);
    if (!t) return;
    var act = t.getAttribute('data-act');
    if (act === 'hand' || act === 'tile') {
      startLongPress(ev, t);
      return;
    }
    if (act !== 'orb') return;
    var b = S.B;
    if (!b || b.over || b.turn !== 'player' || b.busy || S.pending) return;
    if (b.player.energyOrb <= 0 || b.flags.energyUsed) return;
    if (S.drag) cleanupDrag();
    S.drag = { id: ev.pointerId, orb: t, startX: ev.clientX, startY: ev.clientY, moved: false, ghost: null };
    try {
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerCancel);
    } catch (e) {}
  }

  function onPointerMove(ev) {
    var d = S.drag;
    if (!d) return;
    if (ev.pointerId != null && d.id != null && ev.pointerId !== d.id) return;
    var dx = ev.clientX - d.startX, dy = ev.clientY - d.startY;
    if (!d.moved) {
      if (Math.sqrt(dx * dx + dy * dy) < 10) return;
      d.moved = true;
      try {
        var g = document.createElement('div');
        g.className = 'btl-orb-ghost';
        g.innerHTML = elEmoji(S.B && S.B.player ? S.B.player.energyType : 'colorless');
        document.body.appendChild(g);
        d.ghost = g;
      } catch (e) {}
      if (d.orb && d.orb.classList) d.orb.classList.add('is-dragging');
    }
    if (d.ghost) { d.ghost.style.left = ev.clientX + 'px'; d.ghost.style.top = ev.clientY + 'px'; }
    if (ev.preventDefault) ev.preventDefault();
  }

  function onPointerUp(ev) {
    var d = S.drag;
    if (!d) return;
    if (ev.pointerId != null && d.id != null && ev.pointerId !== d.id) return;
    cleanupDrag();
    if (!d.moved) return; // a plain tap -> click handler will toggle
    S.suppressClick = Date.now();
    var under = null;
    try { under = document.elementFromPoint(ev.clientX, ev.clientY); } catch (e) {}
    var tile = under && typeof under.closest === 'function' ? under.closest('[data-act="tile"]') : null;
    if (tile && tile.getAttribute('data-side') === 'player' && S.B) {
      var zone = tile.getAttribute('data-zone');
      var p = S.B.player;
      var inst = zone === 'active' ? p.active : p.bench[num(tile.getAttribute('data-idx'), 0)];
      if (inst) { S.armedEnergy = true; attachEnergyTo(inst); return; }
    }
    S.armedEnergy = false;
    paint();
  }

  function onPointerCancel() {
    cleanupDrag();
    S.armedEnergy = false;
    paint();
  }

  function cleanupDrag() {
    var d = S.drag;
    S.drag = null;
    try {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
    } catch (e) {}
    if (d) {
      if (d.ghost && d.ghost.parentNode) d.ghost.parentNode.removeChild(d.ghost);
      if (d.orb && d.orb.classList) d.orb.classList.remove('is-dragging');
    }
  }

  /* ======================================================================
   *  Styles (injected once, scoped to .btl-*)
   * ====================================================================== */
  var CSS = `
.btl-root { --btl-surface: var(--surface, #141c33); --btl-surface2: var(--surface-2, #1c2745); --btl-border: var(--border, rgba(255,255,255,.10)); --btl-text: var(--text, #f8fafc); --btl-muted: var(--muted, #94a3b8); --btl-gold: var(--gold, #fbbf24); --btl-accent: var(--accent, #38bdf8); --btl-danger: var(--danger, #f87171); --btl-success: var(--success, #4ade80);
  width: 100%; max-width: 100%; min-width: 0; box-sizing: border-box; color: var(--btl-text); overflow-x: hidden; padding-bottom: 10px; -webkit-tap-highlight-color: transparent; }
.btl-root *, .btl-root *::before, .btl-root *::after { box-sizing: border-box; }
.btl-hcard, .btl-mon { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
.btl-root button { font-family: inherit; }
.btl-root button:focus-visible { outline: 2px solid var(--btl-gold); outline-offset: 2px; }

/* ---------- lobby ---------- */
.btl-lobby, .btl-screen, .btl-result { width: 100%; max-width: 560px; margin-left: auto; margin-right: auto; }
.btl-lobby { display: flex; flex-direction: column; gap: 12px; }
.btl-hero { display: flex; align-items: center; gap: 12px; padding: 14px; border-radius: 18px; background: radial-gradient(120% 140% at 0% 0%, rgba(251,191,36,.22), transparent 60%), linear-gradient(135deg, var(--btl-surface2), var(--btl-surface)); border: 1px solid var(--btl-border); }
.btl-hero-badge { flex: 0 0 56px; width: 56px; height: 56px; display: grid; place-items: center; font-size: 32px; border-radius: 16px; background: rgba(251,191,36,.15); border: 1px solid rgba(251,191,36,.35); }
.btl-hero-text { min-width: 0; }
.btl-hero-title { font-family: 'Jua', 'Pretendard', sans-serif; font-size: 25px; margin: 0; letter-spacing: .5px; line-height: 1.15; }
.btl-hero-sub { margin: 4px 0 0; color: var(--btl-muted); font-size: 12.5px; line-height: 1.4; }
.btl-statrow { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.btl-stat { background: var(--btl-surface); border: 1px solid var(--btl-border); border-radius: 14px; padding: 9px 6px; text-align: center; display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.btl-stat-k { font-size: 11.5px; color: var(--btl-muted); }
.btl-stat b { font-family: 'Jua', 'Pretendard', sans-serif; font-size: 17px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.btl-stat b.is-hot { color: var(--btl-gold); }
.btl-deckcard { display: flex; align-items: center; gap: 10px; padding: 11px 12px; border-radius: 16px; background: var(--btl-surface); border: 1px solid var(--btl-border); }
.btl-deckcard.is-warn { border-color: rgba(251,146,60,.6); background: linear-gradient(135deg, rgba(251,146,60,.16), var(--btl-surface) 70%); }
.btl-deckcard-main { display: flex; align-items: center; gap: 10px; flex: 1; min-width: 0; }
.btl-deck-em { font-size: 22px; flex-shrink: 0; }
.btl-deck-maintext { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.btl-deck-title { font-size: 14px; font-weight: 800; display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.btl-deck-el { font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 999px; background: rgba(56,189,248,.14); color: #7dd3fc; border: 1px solid rgba(56,189,248,.3); white-space: nowrap; }
.btl-deck-sub { font-size: 12px; color: var(--btl-muted); }
.btl-mini-btn { min-height: 44px; padding: 0 12px; border-radius: 12px; border: 1px solid var(--btl-border); background: var(--btl-surface2); color: var(--btl-text); font-weight: 800; font-size: 12.5px; white-space: nowrap; cursor: pointer; flex-shrink: 0; }
.btl-mini-btn:active { transform: scale(.96); }
.btl-opps-title { font-size: 13px; color: var(--btl-muted); font-weight: 700; margin: 2px 2px -4px; }
.btl-opps { display: flex; flex-direction: column; gap: 8px; }
.btl-opp { display: flex; align-items: center; gap: 10px; width: 100%; text-align: left; padding: 10px 12px; min-height: 76px; border-radius: 16px; background: var(--btl-surface); border: 1.5px solid var(--btl-border); color: inherit; cursor: pointer; transition: border-color .15s, background .15s, transform .1s; }
.btl-opp:active { transform: scale(.985); }
.btl-opp.is-selected { border-color: var(--btl-gold); background: linear-gradient(135deg, rgba(251,191,36,.17), var(--btl-surface) 70%); box-shadow: 0 0 0 1px rgba(251,191,36,.35), 0 6px 18px rgba(0,0,0,.3); }
.btl-opp-emoji { width: 48px; height: 48px; flex: 0 0 48px; display: grid; place-items: center; font-size: 26px; border-radius: 14px; background: var(--btl-surface2); border: 1px solid var(--btl-border); }
.btl-opp-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.btl-opp-name { font-weight: 800; font-size: 15px; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; line-height: 1.2; }
.btl-opp-title { font-size: 11px; font-weight: 700; color: var(--btl-muted); background: rgba(255,255,255,.07); padding: 1px 6px; border-radius: 6px; }
.btl-opp-clear { font-size: 11px; font-weight: 800; color: #052e16; background: linear-gradient(135deg, #86efac, #4ade80); padding: 1px 7px; border-radius: 999px; }
.btl-opp-wl { font-size: 10.5px; font-weight: 800; color: #cbd5e1; background: rgba(148,163,184,.16); border: 1px solid rgba(148,163,184,.3); padding: 1px 7px; border-radius: 999px; white-space: nowrap; letter-spacing: .1px; }
.btl-opp-wl.is-win { color: #fde68a; background: rgba(251,191,36,.16); border-color: rgba(251,191,36,.4); }
.btl-opp-sub { font-size: 12px; color: var(--btl-muted); display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
.btl-opp-stars { color: var(--btl-gold); letter-spacing: 1px; }
.btl-opp-rewards { display: flex; gap: 5px; flex-wrap: wrap; font-size: 12px; font-weight: 700; }
.btl-opp-rewards span { background: rgba(255,255,255,.06); padding: 2px 7px; border-radius: 8px; white-space: nowrap; }
.btl-opp-check { flex: 0 0 auto; width: 24px; height: 24px; border-radius: 50%; border: 2px solid rgba(255,255,255,.2); display: grid; place-items: center; font-size: 13px; font-weight: 900; color: #1c1917; }
.btl-opp.is-selected .btl-opp-check { background: var(--btl-gold); border-color: var(--btl-gold); }
.btl-start { width: 100%; min-height: 58px; border: 1.5px solid #fff3c4; border-radius: 18px; font-family: 'Noto Serif KR', 'Cinzel', serif; font-weight: 900; font-size: 20px; letter-spacing: 0.06em; color: #1b1304; text-shadow: 0 1px 0 rgba(255,255,255,.45); background: linear-gradient(180deg, #fff0b8 0%, #f5c344 48%, #c98a12 100%); box-shadow: 0 8px 24px rgba(251,191,36,.35), inset 0 -3px 0 rgba(0,0,0,.18), inset 0 1px 0 rgba(255,255,255,.65); cursor: pointer; }
.btl-start:active { transform: translateY(2px) scale(.99); box-shadow: 0 4px 12px rgba(251,191,36,.3); }
.btl-start-note { font-size: 12px; color: var(--btl-muted); text-align: center; margin: -4px 0 0; line-height: 1.4; }
.btl-rules { border-radius: 14px; background: rgba(255,255,255,.03); border: 1px solid var(--btl-border); padding: 0 12px; }
.btl-rules summary { min-height: 44px; display: flex; align-items: center; cursor: pointer; font-weight: 700; font-size: 13px; color: var(--btl-muted); list-style: none; }
.btl-rules summary::-webkit-details-marker { display: none; }
.btl-rules ul { margin: 0 0 10px; padding-left: 18px; font-size: 12.5px; line-height: 1.65; color: #cbd5e1; }
.btl-rules li { margin-bottom: 3px; }

/* ---------- battle screen ---------- */
.btl-screen { display: flex; flex-direction: column; gap: 7px; border-radius: 20px; background: radial-gradient(90% 42% at 50% 50%, rgba(56,189,248,.07), transparent 72%); }
.btl-topbar { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.btl-vs { display: flex; align-items: center; gap: 6px; min-width: 0; font-weight: 800; font-size: 14px; }
.btl-vs-tag { font-family: 'Jua', 'Pretendard', sans-serif; font-size: 11px; color: #1a1306; background: var(--btl-gold); border-radius: 6px; padding: 1px 6px; letter-spacing: .5px; flex-shrink: 0; }
.btl-vs-name { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
.btl-vs-turn { font-size: 11px; color: var(--btl-muted); font-weight: 700; background: rgba(255,255,255,.06); border-radius: 999px; padding: 2px 8px; white-space: nowrap; flex-shrink: 0; }
.btl-quit { min-height: 44px; padding: 0 12px; border-radius: 12px; border: 1px solid rgba(248,113,113,.4); background: rgba(248,113,113,.12); color: #fca5a5; font-weight: 800; font-size: 13px; cursor: pointer; flex-shrink: 0; }
.btl-quit:active { transform: scale(.96); }

.btl-board { position: relative; border-radius: 18px; padding: 7px 9px 9px; border: 1px solid var(--btl-border); display: flex; flex-direction: column; gap: 6px; min-width: 0; box-shadow: inset 0 1px 0 rgba(255,255,255,.07), inset 0 16px 30px rgba(0,0,0,.28), inset 0 -10px 22px rgba(0,0,0,.22), 0 10px 22px rgba(0,0,0,.38); }
.btl-board--ai { background: radial-gradient(120% 100% at 100% 0%, rgba(var(--foe-rgb, 248,113,113), .30), transparent 56%), radial-gradient(110% 90% at 0% 100%, rgba(var(--foe-rgb, 248,113,113), .12), transparent 62%), linear-gradient(165deg, rgba(22,30,56,.96), rgba(9,14,30,.97)); }
.btl-board--player { background: radial-gradient(120% 100% at 0% 0%, rgba(var(--my-rgb, 56,189,248), .28), transparent 56%), radial-gradient(110% 90% at 100% 100%, rgba(var(--my-rgb, 56,189,248), .12), transparent 62%), linear-gradient(165deg, rgba(22,30,56,.96), rgba(9,14,30,.97)); }
.btl-board-head { display: flex; align-items: center; gap: 8px; min-width: 0; }
.btl-board-head--player { justify-content: space-between; }
.btl-who { display: flex; align-items: center; gap: 6px; min-width: 0; flex: 1; }
.btl-who-emoji { font-size: 16px; flex-shrink: 0; }
.btl-who-name { font-weight: 800; font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.btl-deckcount { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; color: var(--btl-muted); background: rgba(255,255,255,.06); border-radius: 999px; padding: 2px 8px 2px 4px; white-space: nowrap; font-weight: 700; flex-shrink: 0; }
.btl-mini-back { width: 14px; height: 20px; border-radius: 3px; object-fit: cover; border: 1px solid rgba(212,168,75,.55); display: inline-block; flex-shrink: 0; }
.btl-pips { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
.btl-piprow { display: inline-flex; gap: 3px; }
.btl-pip { width: 12px; height: 12px; border-radius: 50%; background: rgba(255,255,255,.12); border: 1px solid rgba(255,255,255,.22); display: inline-block; }
.btl-pip.is-on { background: radial-gradient(circle at 35% 30%, #fef08a, #fbbf24 60%, #d97706); border-color: #fde68a; box-shadow: 0 0 8px rgba(251,191,36,.7); }
.btl-pts { font-size: 12px; font-weight: 800; color: var(--btl-gold); }

.btl-field { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.btl-bench { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 5px; min-width: 0; }

.btl-mon { position: relative; display: flex; align-items: center; gap: 8px; min-width: 0; width: 100%; border-radius: 14px; border: 1.5px solid var(--btl-border); background: linear-gradient(180deg, rgba(23,32,60,.92), rgba(9,14,28,.9)); color: inherit; padding: 6px 8px; cursor: pointer; text-align: left; overflow: visible; box-shadow: inset 0 1px 0 rgba(255,255,255,.09), inset 0 -3px 8px rgba(0,0,0,.42), 0 6px 14px rgba(0,0,0,.42), 0 2px 4px rgba(0,0,0,.35); }
.btl-mon.btl-has-pop { z-index: 6; }
.btl-mon--ai { cursor: default; }
.btl-mon--active { min-height: 68px; }
.btl-mon--bench { min-height: 46px; padding: 4px 6px; gap: 6px; border-radius: 12px; }
.btl-mon--empty { justify-content: center; color: var(--btl-muted); font-size: 11px; border-style: dashed; background: rgba(11,16,32,.3); cursor: default; min-height: 46px; }
.btl-mon--active.btl-mon--empty { min-height: 68px; }
.btl-mon--empty { box-shadow: none; }
.btl-empty-txt { font-size: 11px; text-align: center; }
.btl-mon--player:not(.btl-mon--empty) { border-color: rgba(var(--el-rgb, 56,189,248), .5); background: linear-gradient(180deg, rgba(var(--el-rgb, 56,189,248), .14), rgba(9,14,28,.92) 64%); }
.btl-mon--ai:not(.btl-mon--empty) { border-color: rgba(var(--el-rgb, 248,113,113), .46); background: linear-gradient(180deg, rgba(var(--el-rgb, 248,113,113), .14), rgba(9,14,28,.92) 64%); }
.btl-mon--bench:not(.btl-mon--empty) { box-shadow: inset 0 1px 0 rgba(255,255,255,.07), inset 0 -2px 5px rgba(0,0,0,.4), 0 3px 8px rgba(0,0,0,.42); }
.btl-mon:not(.btl-mon--empty) > .btl-mon-art, .btl-mon:not(.btl-mon--empty) > .btl-mon-info { position: relative; z-index: 1; }
.btl-mon--active:not(.btl-mon--empty) { z-index: 2; }
.btl-mon--active:not(.btl-mon--empty)::before { content: ''; position: absolute; left: 7%; right: 7%; bottom: -8px; height: 12px; border-radius: 50%; background: radial-gradient(ellipse at center, rgba(var(--el-rgb, 56,189,248), .9) 0%, rgba(var(--el-rgb, 56,189,248), .38) 46%, rgba(var(--el-rgb, 56,189,248), 0) 74%); border: 1px solid rgba(var(--el-rgb, 56,189,248), .6); box-shadow: 0 0 14px 2px rgba(var(--el-rgb, 56,189,248), .55), 0 0 28px 4px rgba(var(--el-rgb, 56,189,248), .28); pointer-events: none; z-index: 0; animation: btlSpot 2.4s ease-in-out infinite; }
@keyframes btlSpot { 0%, 100% { opacity: .72; transform: scaleX(.96); } 50% { opacity: 1; transform: scaleX(1.04); } }
.btl-mon-art { flex: 0 0 46px; width: 46px; height: 46px; border-radius: 12px; background: radial-gradient(circle at 30% 25%, rgba(255,255,255,.16), rgba(11,16,32,.6)); border: 1px solid rgba(255,255,255,.12); overflow: hidden; display: grid; place-items: center; }
.btl-mon--bench .btl-mon-art { flex-basis: 32px; width: 32px; height: 32px; border-radius: 9px; }
.btl-mon-art svg, .btl-mon-art img { width: 100%; height: 100%; display: block; object-fit: contain; }
.btl-art-fb { font-size: 22px; line-height: 1; }
.btl-mon-info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.btl-mon-name { font-size: 13px; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: flex; align-items: center; gap: 4px; min-width: 0; }
.btl-mon--bench .btl-mon-name { font-size: 11px; }
.btl-ex { font-style: normal; font-size: 9px; font-weight: 900; color: #1c1917; background: linear-gradient(135deg, #fde68a, #f59e0b); padding: 0 4px; border-radius: 5px; line-height: 14px; flex-shrink: 0; }
.btl-hpbar { position: relative; display: block; height: 12px; border-radius: 999px; background: rgba(255,255,255,.1); overflow: hidden; }
.btl-mon--bench .btl-hpbar { height: 6px; }
.btl-hpfill { display: block; height: 100%; border-radius: 999px; transition: width .35s ease; }
.btl-hpfill.is-high { background: linear-gradient(90deg, #22c55e, #4ade80); }
.btl-hpfill.is-mid { background: linear-gradient(90deg, #eab308, #facc15); }
.btl-hpfill.is-low { background: linear-gradient(90deg, #dc2626, #f87171); }
.btl-hptxt { position: absolute; left: 0; right: 0; top: 0; bottom: 0; display: flex; align-items: center; justify-content: center; font-size: 9.5px; font-weight: 800; font-style: normal; color: #fff; text-shadow: 0 1px 2px rgba(0,0,0,.8); letter-spacing: .2px; }
.btl-hptxt--sm { position: static; display: inline; text-shadow: none; color: #cbd5e1; font-size: 10px; flex-shrink: 0; }
.btl-mon-meta { display: flex; align-items: center; gap: 5px; min-width: 0; flex-wrap: nowrap; overflow: hidden; }
.btl-energy { display: inline-flex; gap: 2px; flex-wrap: nowrap; overflow: hidden; min-width: 0; }
.btl-eb { display: inline-flex; align-items: center; justify-content: center; width: 17px; height: 17px; border-radius: 50%; font-size: 10px; border: 1px solid rgba(255,255,255,.2); line-height: 1; flex-shrink: 0; }
.btl-eb--sm { width: 14px; height: 14px; font-size: 8px; }
.btl-eb--none { border-color: rgba(255,255,255,.15); color: var(--btl-muted); background: rgba(255,255,255,.04); }
.btl-weak { font-size: 10px; color: #fca5a5; background: rgba(248,113,113,.12); border-radius: 6px; padding: 1px 5px; white-space: nowrap; font-weight: 700; flex-shrink: 0; }
.btl-targetable { border-color: var(--btl-gold) !important; animation: btl-pulse 1.1s ease-in-out infinite; cursor: pointer; }
@keyframes btl-pulse { 0%, 100% { box-shadow: 0 0 0 2px rgba(251,191,36,.25), 0 0 10px rgba(251,191,36,.15); } 50% { box-shadow: 0 0 0 3px rgba(251,191,36,.55), 0 0 20px rgba(251,191,36,.45); } }

/* ---------- center ---------- */
.btl-center { position: relative; display: flex; flex-direction: column; gap: 6px; }
.btl-center::before { content: ''; position: absolute; left: -4px; right: -4px; top: 50%; height: 112px; transform: translateY(-50%); border-radius: 50%; border: 1.5px solid rgba(255,255,255,.16); background: radial-gradient(ellipse at center, rgba(255,255,255,.05) 0%, rgba(var(--my-rgb, 56,189,248), .12) 42%, rgba(var(--foe-rgb, 248,113,113), .12) 62%, transparent 78%); box-shadow: 0 0 16px rgba(var(--my-rgb, 56,189,248), .25), inset 0 0 24px rgba(255,255,255,.06), 0 0 34px rgba(251,191,36,.12); pointer-events: none; z-index: 0; animation: btlArenaGlow 4.2s ease-in-out infinite; }
.btl-center::after { content: ''; position: absolute; left: 10%; right: 10%; top: 50%; height: 1px; transform: translateY(-50%); background: linear-gradient(90deg, transparent, rgba(var(--my-rgb, 56,189,248), .55), rgba(251,191,36,.7), rgba(var(--foe-rgb, 248,113,113), .55), transparent); box-shadow: 0 0 10px rgba(251,191,36,.55); pointer-events: none; z-index: 0; }
.btl-center > * { position: relative; z-index: 1; }
@keyframes btlArenaGlow { 0%, 100% { opacity: .78; } 50% { opacity: 1; } }
.btl-banner { text-align: center; font-family: 'Jua', 'Pretendard', sans-serif; font-size: 16px; padding: 5px 10px; border-radius: 12px; border: 1px solid var(--btl-border); background: var(--btl-surface); letter-spacing: .3px; display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 34px; }
.btl-banner.is-player { color: #7dd3fc; border-color: rgba(56,189,248,.4); background: linear-gradient(135deg, rgba(56,189,248,.16), rgba(20,28,51,.9)); }
.btl-banner.is-ai { color: #fca5a5; border-color: rgba(248,113,113,.4); background: linear-gradient(135deg, rgba(248,113,113,.16), rgba(20,28,51,.9)); }
.btl-banner-sub { font-family: 'Pretendard', sans-serif; font-size: 11px; color: var(--btl-muted); font-weight: 700; background: rgba(255,255,255,.07); padding: 1px 7px; border-radius: 999px; }
.btl-dots { display: inline-flex; gap: 2px; font-size: 18px; line-height: 1; }
.btl-dots i { font-style: normal; animation: btl-dot 1.2s infinite; }
.btl-dots i:nth-child(2) { animation-delay: .2s; }
.btl-dots i:nth-child(3) { animation-delay: .4s; }
@keyframes btl-dot { 0%, 60%, 100% { opacity: .2; } 30% { opacity: 1; } }
.btl-center-row { display: flex; gap: 8px; align-items: stretch; min-width: 0; }
.btl-orb { flex: 0 0 auto; width: 66px; min-height: 56px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; border-radius: 16px; border: 1px solid var(--btl-border); background: var(--btl-surface); color: inherit; cursor: pointer; padding: 4px; touch-action: none; user-select: none; -webkit-user-select: none; }
.btl-orb-core { width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; font-size: 16px; background: radial-gradient(circle at 35% 30%, rgba(255,255,255,.35), rgba(56,189,248,.25)); border: 1px solid rgba(255,255,255,.25); }
.btl-orb-emoji { line-height: 1; }
.btl-orb-label { font-size: 10px; font-weight: 700; color: var(--btl-muted); white-space: nowrap; }
.btl-orb.is-ready { border-color: rgba(56,189,248,.55); animation: btl-orbpulse 1.4s ease-out infinite; }
.btl-orb.is-ready .btl-orb-core { background: radial-gradient(circle at 35% 30%, #fff, var(--btl-accent) 70%); box-shadow: 0 0 14px rgba(56,189,248,.7); }
.btl-orb.is-ready .btl-orb-label { color: #7dd3fc; }
.btl-orb.is-armed { border-color: var(--btl-gold); background: linear-gradient(135deg, rgba(251,191,36,.22), var(--btl-surface)); }
.btl-orb.is-armed .btl-orb-core { background: radial-gradient(circle at 35% 30%, #fff, var(--btl-gold) 70%); box-shadow: 0 0 16px rgba(251,191,36,.8); }
.btl-orb.is-armed .btl-orb-label { color: var(--btl-gold); }
.btl-orb.is-used { opacity: .45; cursor: default; }
.btl-orb.is-dragging { opacity: .55; }
@keyframes btl-orbpulse { 0% { box-shadow: 0 0 0 0 rgba(56,189,248,.5); } 100% { box-shadow: 0 0 0 12px rgba(56,189,248,0); } }
.btl-log { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: center; gap: 2px; padding: 6px 10px; border-radius: 12px; background: rgba(11,16,32,.55); border: 1px solid var(--btl-border); overflow: hidden; }
.btl-logline { font-size: 11.5px; line-height: 1.35; color: #cbd5e1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block; }
.btl-logline:first-child { color: #f8fafc; font-weight: 700; }
.btl-logline--muted { color: var(--btl-muted); font-weight: 500; }
.btl-pendingbar { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 4px 6px 4px 12px; border-radius: 12px; background: linear-gradient(135deg, rgba(251,191,36,.2), rgba(20,28,51,.9)); border: 1px solid rgba(251,191,36,.5); font-size: 12.5px; font-weight: 800; color: #fde68a; }
.btl-pendingbar span { min-width: 0; line-height: 1.3; }
.btl-pendingbar button { min-height: 44px; min-width: 58px; padding: 0 12px; border-radius: 10px; border: 1px solid rgba(251,191,36,.5); background: rgba(11,16,32,.5); color: #fde68a; font-weight: 800; font-size: 12.5px; cursor: pointer; flex-shrink: 0; }

/* ---------- hand ---------- */
.btl-handwrap { min-width: 0; width: 100%; }
.btl-hand { display: flex; gap: 7px; overflow-x: auto; overflow-y: hidden; padding: 4px 2px 6px; min-width: 0; width: 100%; -webkit-overflow-scrolling: touch; scrollbar-width: none; }
.btl-hand::-webkit-scrollbar { display: none; }
.btl-hand-empty { font-size: 12px; color: var(--btl-muted); padding: 18px 8px; }
.btl-hcard { position: relative; flex: 0 0 auto; width: 82px; height: 104px; display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 5px 4px 4px; border-radius: 12px; border: 1.5px solid rgba(255,255,255,.16); background: linear-gradient(180deg, var(--btl-surface2), var(--btl-surface)); color: inherit; cursor: pointer; overflow: hidden; transition: transform .12s; }
.btl-hcard:active { transform: translateY(-6px) scale(1.03); }
.btl-hcard.is-playable { border-color: var(--btl-gold); box-shadow: 0 0 0 1px rgba(251,191,36,.35), 0 4px 14px rgba(251,191,36,.25); }
.btl-hcard.is-dim { opacity: .62; filter: saturate(.7); }
.btl-hcard-art { width: 100%; flex: 1; min-height: 0; border-radius: 8px; overflow: hidden; background: rgba(11,16,32,.5); display: grid; place-items: center; }
.btl-hcard-art svg, .btl-hcard-art img { width: 100%; height: 100%; object-fit: contain; display: block; }
.btl-hcard-name { font-size: 10.5px; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
.btl-hcard-tags { display: flex; gap: 3px; align-items: center; font-size: 9px; color: var(--btl-muted); font-weight: 700; }
.btl-hcard-tags i { font-style: normal; background: rgba(255,255,255,.07); padding: 0 4px; border-radius: 4px; line-height: 13px; }
.btl-hcard-dot { position: absolute; top: 4px; right: 4px; width: 8px; height: 8px; border-radius: 50%; background: var(--btl-gold); box-shadow: 0 0 8px rgba(251,191,36,.9); }

/* ---------- action bar ---------- */
.btl-actionbar { display: flex; align-items: center; gap: 10px; }
.btl-hint { flex: 1; min-width: 0; font-size: 11.5px; line-height: 1.35; color: var(--btl-muted); }
.btl-endturn { flex: 0 0 auto; min-height: 48px; min-width: 110px; padding: 0 16px; border: none; border-radius: 14px; font-family: 'Jua', 'Pretendard', sans-serif; font-size: 16px; color: #0b1020; background: linear-gradient(135deg, #7dd3fc, #38bdf8 60%, #0ea5e9); box-shadow: 0 6px 16px rgba(56,189,248,.3); cursor: pointer; }
.btl-endturn:disabled { opacity: .4; cursor: default; box-shadow: none; }
.btl-endturn:active:not(:disabled) { transform: scale(.97); }

/* ---------- overlays ---------- */
.btl-modalback { position: fixed; left: 0; right: 0; top: 0; bottom: 0; background: rgba(4,8,20,.72); z-index: 1200; display: flex; align-items: flex-end; justify-content: center; padding: 12px 12px calc(12px + env(safe-area-inset-bottom)); }
.btl-sheet { width: 100%; max-width: 520px; max-height: 82vh; overflow-y: auto; border-radius: 22px 22px 18px 18px; background: var(--btl-surface, #141c33); border: 1px solid var(--btl-border, rgba(255,255,255,.12)); box-shadow: 0 -10px 40px rgba(0,0,0,.5); padding: 8px 14px 16px; display: flex; flex-direction: column; gap: 10px; animation: btl-sheetup .22s ease-out; }
@keyframes btl-sheetup { from { transform: translateY(30px); opacity: .4; } to { transform: none; opacity: 1; } }
.btl-sheet-grab { width: 40px; height: 4px; border-radius: 99px; background: rgba(255,255,255,.2); margin: 0 auto 2px; }
.btl-sheet-head { display: flex; align-items: center; gap: 10px; }
.btl-sheet-art { flex: 0 0 52px; width: 52px; height: 52px; border-radius: 12px; overflow: hidden; background: rgba(11,16,32,.5); border: 1px solid var(--btl-border, rgba(255,255,255,.12)); display: grid; place-items: center; }
.btl-sheet-art svg, .btl-sheet-art img { width: 100%; height: 100%; object-fit: contain; }
.btl-sheet-title { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.btl-sheet-title b { font-size: 16px; display: flex; align-items: center; gap: 5px; }
.btl-sheet-title small { font-size: 12px; color: var(--btl-muted, #94a3b8); }
.btl-sheet-x { width: 44px; height: 44px; border-radius: 12px; border: 1px solid var(--btl-border, rgba(255,255,255,.1)); background: rgba(255,255,255,.05); color: #f8fafc; font-size: 16px; cursor: pointer; flex-shrink: 0; }
.btl-atk { display: flex; flex-direction: column; gap: 4px; width: 100%; text-align: left; padding: 10px 12px; min-height: 58px; border-radius: 14px; border: 1.5px solid var(--btl-border, rgba(255,255,255,.1)); background: var(--btl-surface2, #1c2745); color: inherit; cursor: pointer; }
.btl-atk.is-playable { border-color: var(--btl-gold, #fbbf24); background: linear-gradient(135deg, rgba(251,191,36,.16), var(--btl-surface2, #1c2745)); }
.btl-atk.is-locked { opacity: .58; cursor: not-allowed; }
.btl-atk-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-width: 0; }
.btl-atk-name { font-size: 14.5px; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
.btl-atk-right { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
.btl-atk-cost { display: inline-flex; gap: 2px; }
.btl-cost { display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; border-radius: 50%; font-size: 11px; border: 1px solid; background: rgba(255,255,255,.05); }
.btl-cost--free { font-size: 9px; color: var(--btl-muted, #94a3b8); border-color: rgba(255,255,255,.2); }
.btl-atk-dmg { font-family: 'Jua', 'Pretendard', sans-serif; font-size: 21px; color: var(--btl-gold, #fbbf24); line-height: 1; }
.btl-weak-tag { font-size: 9.5px; font-weight: 800; color: #052e16; background: linear-gradient(135deg, #86efac, #4ade80); border-radius: 6px; padding: 1px 5px; white-space: nowrap; }
.btl-buff-tag { font-size: 9.5px; font-weight: 800; color: #082f49; background: linear-gradient(135deg, #7dd3fc, #38bdf8); border-radius: 6px; padding: 1px 5px; white-space: nowrap; }
.btl-atk-sub { font-size: 11.5px; color: var(--btl-muted, #94a3b8); line-height: 1.3; }
.btl-sheet-note { margin: 0; font-size: 12px; color: var(--btl-muted, #94a3b8); line-height: 1.4; }
.btl-sheet-actions { display: flex; flex-direction: column; gap: 8px; }
.btl-sheet-btn { width: 100%; min-height: 48px; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 0 12px; border-radius: 14px; border: 1px solid var(--btl-border, rgba(255,255,255,.1)); background: var(--btl-surface2, #1c2745); color: #f8fafc; font-weight: 800; font-size: 14px; cursor: pointer; }
.btl-sheet-btn:disabled { opacity: .45; cursor: not-allowed; }
.btl-sheet-btn--energy { border-color: rgba(56,189,248,.5); background: linear-gradient(135deg, rgba(56,189,248,.2), var(--btl-surface2, #1c2745)); }
.btl-sheet-btn-sub { font-size: 11px; font-weight: 600; color: var(--btl-muted, #94a3b8); }
.btl-dialogback { position: fixed; left: 0; right: 0; top: 0; bottom: 0; z-index: 1300; background: rgba(4,8,20,.72); display: flex; align-items: center; justify-content: center; padding: 20px; }
.btl-dialog { width: 100%; max-width: 340px; border-radius: 20px; background: var(--btl-surface, #141c33); border: 1px solid var(--btl-border, rgba(255,255,255,.1)); padding: 20px 18px 16px; text-align: center; display: flex; flex-direction: column; gap: 10px; box-shadow: 0 20px 50px rgba(0,0,0,.5); }
.btl-dialog h3 { margin: 0; font-family: 'Jua', 'Pretendard', sans-serif; font-size: 20px; }
.btl-dialog p { margin: 0; font-size: 13px; color: var(--btl-muted, #94a3b8); line-height: 1.55; }
.btl-dialog-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 4px; }
.btl-btn { min-height: 48px; border-radius: 14px; border: 1px solid var(--btl-border, rgba(255,255,255,.1)); font-weight: 800; font-size: 14px; cursor: pointer; padding: 0 10px; }
.btl-btn--ghost { background: var(--btl-surface2, #1c2745); color: #f8fafc; }
.btl-btn--danger { background: linear-gradient(135deg, #f87171, #dc2626); color: #fff; border-color: transparent; }
.btl-btn--gold { background: linear-gradient(135deg, #fde68a, #fbbf24 50%, #f59e0b); color: #1a1306; border-color: transparent; }
.btl-btn:active { transform: scale(.97); }

/* ---------- fx ---------- */
.btl-screen.btl-shake { animation: btl-shake .36s cubic-bezier(.36,.07,.19,.97); }
.btl-screen.btl-shake-heavy { animation: btl-shake-heavy .56s cubic-bezier(.36,.07,.19,.97); }
@keyframes btl-shake { 0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); } 12% { transform: translate3d(-6px, 3px, 0) rotate(-.3deg); } 26% { transform: translate3d(6px, -3px, 0) rotate(.3deg); } 42% { transform: translate3d(-5px, 2px, 0) rotate(-.2deg); } 58% { transform: translate3d(4px, -2px, 0); } 76% { transform: translate3d(-3px, 1px, 0); } 90% { transform: translate3d(2px, 0, 0); } }
@keyframes btl-shake-heavy { 0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); } 8% { transform: translate3d(-14px, 6px, 0) rotate(-.8deg); } 20% { transform: translate3d(14px, -6px, 0) rotate(.8deg); } 34% { transform: translate3d(-11px, 5px, 0) rotate(-.55deg); } 48% { transform: translate3d(10px, -4px, 0) rotate(.5deg); } 62% { transform: translate3d(-7px, 3px, 0) rotate(-.3deg); } 76% { transform: translate3d(5px, -2px, 0); } 90% { transform: translate3d(-3px, 1px, 0); } }

/* attacker spring-slam lunge */
.btl-mon--player.btl-lunge { animation: btl-lungeUp .4s cubic-bezier(.24,1.18,.32,1) both; z-index: 7; }
.btl-mon--ai.btl-lunge { animation: btl-lungeDown .4s cubic-bezier(.24,1.18,.32,1) both; z-index: 7; }
@keyframes btl-lungeUp { 0% { transform: translateY(0) scale(1); filter: brightness(1); } 12% { transform: translateY(5px) scale(.985); filter: brightness(1.04); } 42% { transform: translateY(-24px) scale(1.09); filter: brightness(1.34) drop-shadow(0 14px 18px rgba(var(--el-rgb, 56,189,248), .65)); } 62% { transform: translateY(-12px) scale(1.05); filter: brightness(1.16) drop-shadow(0 8px 12px rgba(var(--el-rgb, 56,189,248), .45)); } 82% { transform: translateY(2px) scale(1.01); filter: brightness(1); } 100% { transform: translateY(0) scale(1); filter: brightness(1); } }
@keyframes btl-lungeDown { 0% { transform: translateY(0) scale(1); filter: brightness(1); } 12% { transform: translateY(-5px) scale(.985); filter: brightness(1.04); } 42% { transform: translateY(24px) scale(1.09); filter: brightness(1.34) drop-shadow(0 -14px 18px rgba(var(--el-rgb, 248,113,113), .65)); } 62% { transform: translateY(12px) scale(1.05); filter: brightness(1.16) drop-shadow(0 -8px 12px rgba(var(--el-rgb, 248,113,113), .45)); } 82% { transform: translateY(-2px) scale(1.01); filter: brightness(1); } 100% { transform: translateY(0) scale(1); filter: brightness(1); } }

/* defender tile shake (heavy variant is the board shake) */
.btl-mon.btl-shake { animation: btl-tile-shake .4s linear; z-index: 8; }
@keyframes btl-tile-shake { 0%, 100% { transform: translateX(0); } 15% { transform: translateX(-7px); } 32% { transform: translateX(7px); } 48% { transform: translateX(-5px); } 64% { transform: translateX(5px); } 82% { transform: translateX(-3px); } }

/* red/white impact flash on the defender */
.btl-hitflash { position: absolute; left: 0; top: 0; right: 0; bottom: 0; border-radius: inherit; pointer-events: none; z-index: 9; background: radial-gradient(circle at 50% 45%, rgba(255,255,255,.98) 0%, rgba(255,255,255,.86) 22%, rgba(255,76,76,.86) 48%, rgba(255,0,0,0) 76%); mix-blend-mode: screen; animation: btlHitFlash .34s ease-out forwards; }
.btl-hitflash--heavy { background: radial-gradient(circle at 50% 45%, #fff 0%, rgba(255,255,255,.96) 26%, rgba(255,204,72,.92) 48%, rgba(255,64,64,.8) 68%, rgba(255,0,0,0) 88%); animation-duration: .48s; }
@keyframes btlHitFlash { 0% { opacity: 0; transform: scale(.86); } 12% { opacity: 1; transform: scale(1.05); } 100% { opacity: 0; transform: scale(1.2); } }

/* expanding elemental energy ripple ring */
.btl-energy-ring { position: absolute; left: 0; top: 0; right: 0; bottom: 0; border-radius: inherit; pointer-events: none; z-index: 11; }
.btl-energy-ring i { position: absolute; left: -2px; top: -2px; right: -2px; bottom: -2px; border-radius: inherit; border: 2.5px solid var(--ring, #38bdf8); box-shadow: 0 0 14px var(--ring, #38bdf8), inset 0 0 12px rgba(var(--ring-rgb, 56,189,248), .6); opacity: 0; animation: btlEnergyRing .66s cubic-bezier(.16,.8,.32,1) forwards; }
.btl-energy-ring i:nth-child(2) { animation-delay: .09s; }
.btl-energy-ring i:nth-child(3) { animation-delay: .18s; }
@keyframes btlEnergyRing { 0% { opacity: 0; transform: scale(.9); } 16% { opacity: 1; } 100% { opacity: 0; transform: scale(1.26); } }
.btl-mon.btl-energy-flash { animation: btlEnergyGlow .62s ease-out; }
@keyframes btlEnergyGlow { 0% { filter: brightness(1.4); box-shadow: 0 0 0 1px rgba(var(--el-rgb, 56,189,248), .95), 0 0 26px 6px rgba(var(--el-rgb, 56,189,248), .7); } 100% { filter: brightness(1); } }

/* KO fade-out: box collapses while inner content dissolves; the burst lives in .btl-ko-fx */
.btl-mon.btl-ko { animation: btl-koBox .54s ease-in forwards; z-index: 12; }
.btl-ko > .btl-mon-art, .btl-ko > .btl-mon-info { animation: btl-koInner .46s ease-in forwards; }
@keyframes btl-koBox { 0% { transform: none; } 22% { transform: scale(1.1) rotate(-2.5deg); border-color: #fff; box-shadow: 0 0 0 3px rgba(255,255,255,.92), 0 0 34px 8px rgba(var(--el-rgb, 251,191,36), .85); } 56% { transform: scale(1.02) rotate(1.5deg); } 100% { transform: scale(.86) rotate(4deg); border-color: transparent; background: transparent; box-shadow: 0 0 0 0 rgba(255,255,255,0); } }
@keyframes btl-koInner { 0% { filter: brightness(2.6) saturate(.3); } 30% { filter: brightness(1.7) saturate(.8); } 100% { opacity: 0; transform: scale(.72); filter: grayscale(1) brightness(.5); } }
.btl-ko-fx { position: absolute; left: 50%; top: 50%; width: 0; height: 0; pointer-events: none; z-index: 13; }
.btl-ko-fx > i { position: absolute; display: block; }
.btl-ko-flash { left: -48px; top: -48px; width: 96px; height: 96px; border-radius: 50%; background: radial-gradient(circle, rgba(255,255,255,.98) 0%, rgba(var(--ko-rgb, 251,191,36), .9) 34%, rgba(var(--ko-rgb, 251,191,36), 0) 70%); animation: btlKoFlash .42s ease-out forwards; }
.btl-ko-ring { left: -22px; top: -22px; width: 44px; height: 44px; border-radius: 50%; border: 3px solid rgba(255,255,255,.95); box-shadow: 0 0 16px rgba(var(--ko-rgb, 251,191,36), .95), 0 0 34px rgba(var(--ko-rgb, 251,191,36), .7), inset 0 0 12px rgba(255,255,255,.8); animation: btlKoRing .46s cubic-bezier(.16,.84,.44,1) forwards; }
.btl-ko-ring--late { border-color: rgba(var(--ko-rgb, 251,191,36), .95); animation-delay: .07s; }
.btl-ko-p { left: 0; top: 0; width: var(--sz, 7px); height: var(--sz, 7px); margin-top: calc(var(--sz, 7px) * -0.5); margin-left: calc(var(--sz, 7px) * -0.5); border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff, var(--pc, #fde68a) 65%); box-shadow: 0 0 8px var(--pc, #fde68a), 0 0 14px rgba(var(--ko-rgb, 251,191,36), .8); opacity: 0; animation: btlKoP .52s cubic-bezier(.12,.7,.3,1) forwards; animation-delay: var(--dl, 0ms); }
@keyframes btlKoFlash { 0% { opacity: 1; transform: scale(.2); } 45% { opacity: .95; transform: scale(1.15); } 100% { opacity: 0; transform: scale(1.7); } }
@keyframes btlKoRing { 0% { opacity: 0; transform: scale(.4); } 15% { opacity: 1; } 100% { opacity: 0; transform: scale(4.2); } }
@keyframes btlKoP { 0% { opacity: 0; transform: translate(0, 0) scale(.3); } 15% { opacity: 1; } 70% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--dx, 0px), var(--dy, 0px)) scale(.2); } }

/* bench promotion slide-in */
.btl-mon--player.btl-enter { animation: btlEnterUp .36s cubic-bezier(.2,.9,.28,1.25) both; }
.btl-mon--ai.btl-enter { animation: btlEnterDown .36s cubic-bezier(.2,.9,.28,1.25) both; }
@keyframes btlEnterUp { 0% { opacity: 0; transform: translateY(26px) scale(.92); } 60% { opacity: 1; transform: translateY(-3px) scale(1.02); } 100% { opacity: 1; transform: none; } }
@keyframes btlEnterDown { 0% { opacity: 0; transform: translateY(-26px) scale(.92); } 60% { opacity: 1; transform: translateY(3px) scale(1.02); } 100% { opacity: 1; transform: none; } }

.btl-pop { position: absolute; left: 50%; top: 26%; transform: translate(-50%, 0); font-family: 'Jua', 'Pretendard', sans-serif; font-size: 22px; font-weight: 900; pointer-events: none; text-shadow: 0 2px 6px rgba(0,0,0,.75); animation: btl-popup .95s ease-out forwards; z-index: 3; white-space: nowrap; }
.btl-pop--dmg { color: #fca5a5; }
.btl-pop--weak { color: #fef08a; }
.btl-pop--heal { color: #86efac; }
.btl-pop--energy { color: #7dd3fc; font-size: 16px; }
.btl-pop--evolve { color: #fde68a; font-size: 15px; }
.btl-pop--buff { color: #7dd3fc; font-size: 15px; text-shadow: 0 0 10px rgba(56,189,248,.8), 0 2px 6px rgba(0,0,0,.75); }
@keyframes btl-popup { 0% { opacity: 0; transform: translate(-50%, 6px) scale(.7); } 25% { opacity: 1; transform: translate(-50%, -8px) scale(1.15); } 100% { opacity: 0; transform: translate(-50%, -34px) scale(1); } }
/* weakness callout badge */
.btl-pop--crit { top: -26px; display: flex; flex-direction: column; align-items: center; gap: 0; padding: 3px 8px 4px; border-radius: 12px; color: #7c2d12; font-size: 15px; line-height: 1.05; letter-spacing: .1px; text-shadow: none; background: linear-gradient(160deg, #fff7cc 0%, #fde047 28%, #fbbf24 56%, #f97316 100%); border: 2px solid #fffbe6; box-shadow: 0 0 0 1px rgba(180,83,9,.55), 0 0 16px rgba(251,191,36,.95), 0 0 32px rgba(249,115,22,.7), inset 0 -2px 0 rgba(154,52,18,.25); z-index: 16; animation: btl-critPop .98s cubic-bezier(.2,1.45,.35,1) forwards; }
.btl-crit-top { display: block; font-style: normal; font-family: 'Pretendard', sans-serif; font-size: 8.5px; font-weight: 900; letter-spacing: 1.4px; color: #9a3412; line-height: 1.25; }
.btl-crit-main { display: block; font-family: 'Jua', 'Pretendard', sans-serif; font-weight: 900; color: #7c2d12; text-shadow: 0 1px 0 rgba(255,255,255,.65); white-space: nowrap; }
@keyframes btl-critPop { 0% { opacity: 0; transform: translate(-50%, 8px) scale(.25) rotate(-10deg); } 16% { opacity: 1; transform: translate(-50%, -6px) scale(1.32) rotate(4deg); } 30% { transform: translate(-50%, -8px) scale(1.02) rotate(-2deg); } 44% { transform: translate(-50%, -10px) scale(1.1) rotate(1deg); } 72% { opacity: 1; transform: translate(-50%, -22px) scale(1.04) rotate(0deg); } 100% { opacity: 0; transform: translate(-50%, -46px) scale(1.12); } }
/* KO callout */
.btl-pop--ko { top: 8%; font-size: 26px; color: #fff; letter-spacing: 1px; text-shadow: 0 0 12px rgba(248,113,113,.95), 0 0 24px rgba(251,191,36,.7), 0 2px 6px rgba(0,0,0,.85); z-index: 15; animation: btl-koPop .62s cubic-bezier(.2,1.6,.4,1) forwards; }
@keyframes btl-koPop { 0% { opacity: 0; transform: translate(-50%, 4px) scale(.3) rotate(-8deg); } 22% { opacity: 1; transform: translate(-50%, -6px) scale(1.3) rotate(3deg); } 45% { transform: translate(-50%, -8px) scale(1.04) rotate(-1deg); } 100% { opacity: 0; transform: translate(-50%, -30px) scale(1.12); } }
.btl-orb-ghost { position: fixed; z-index: 1400; width: 44px; height: 44px; margin-left: -22px; margin-top: -30px; border-radius: 50%; display: grid; place-items: center; font-size: 20px; background: radial-gradient(circle at 35% 30%, #fff, #38bdf8 70%); box-shadow: 0 0 20px rgba(56,189,248,.8); pointer-events: none; opacity: .92; }

/* ---------- result ---------- */
.btl-result { position: relative; overflow: hidden; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 8px; padding: 26px 16px 16px; border-radius: 22px; border: 1px solid var(--btl-border); background: radial-gradient(120% 80% at 50% 0%, rgba(251,191,36,.25), transparent 60%), var(--btl-surface); animation: btl-rise .35s ease-out; min-height: 400px; }
.btl-result > *:not(.btl-confetti) { position: relative; z-index: 2; }
.btl-confetti { position: absolute; left: 0; top: 0; right: 0; bottom: 0; pointer-events: none; z-index: 1; overflow: hidden; }
.btl-confetti i { position: absolute; display: block; pointer-events: none; }
.btl-conf-fall { top: -20px; border-radius: 2px; background: var(--c, #fbbf24); box-shadow: 0 0 6px var(--c, #fbbf24); opacity: 0; animation: btlConfFall var(--dur, 2.6s) cubic-bezier(.22,.5,.45,1) var(--dl, 0s) forwards; }
.btl-conf-fall.is-round { border-radius: 50%; }
.btl-conf-burst { left: 50%; top: 54px; width: 8px; height: 8px; margin: -4px 0 0 -4px; border-radius: 2px; background: var(--c, #fbbf24); box-shadow: 0 0 8px var(--c, #fbbf24); opacity: 0; animation: btlConfBurst .95s cubic-bezier(.15,.7,.3,1) var(--dl, 0s) forwards; }
.btl-conf-burst.is-round { border-radius: 50%; }
@keyframes btlConfFall { 0% { opacity: 0; transform: translate3d(0, -20px, 0) rotate(0deg) scale(.6); } 8% { opacity: 1; } 85% { opacity: 1; } 100% { opacity: 0; transform: translate3d(var(--dx, 0px), 470px, 0) rotate(var(--rot, 540deg)) scale(1); } }
@keyframes btlConfBurst { 0% { opacity: 0; transform: translate(0, 0) scale(.4) rotate(0deg); } 15% { opacity: 1; } 70% { opacity: 1; transform: translate(var(--bx, 60px), var(--by, -40px)) scale(1.15) rotate(140deg); } 100% { opacity: 0; transform: translate(var(--bx, 60px), 70px) scale(.7) rotate(260deg); } }
.btl-result.is-lose { background: radial-gradient(120% 80% at 50% 0%, rgba(148,163,184,.18), transparent 60%), var(--btl-surface); animation: btl-rise .35s ease-out, btlLoseShake .7s .1s cubic-bezier(.36,.07,.19,.97); }
/* v1.6.25: 승리 황금 플래시 · 패배 비네트 흔들림 */
.btl-result-winflash { position: absolute; inset: 0; pointer-events: none; z-index: 1; background: radial-gradient(circle at 50% 16%, rgba(255,238,160,.9) 0%, rgba(255,200,80,.38) 32%, rgba(255,200,80,0) 72%); animation: btlWinFlash 1.15s ease-out forwards; }
@keyframes btlWinFlash { 0% { opacity: 0; } 16% { opacity: 1; } 100% { opacity: 0; } }
.btl-result-vignette { position: absolute; inset: 0; pointer-events: none; z-index: 1; background: radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 36%, rgba(12,12,24,.55) 72%, rgba(70,12,24,.85) 100%); animation: btlLoseVig 1.7s ease-out forwards; }
@keyframes btlLoseVig { 0% { opacity: 0; } 28% { opacity: 1; } 100% { opacity: .9; } }
@keyframes btlLoseShake { 0%, 100% { transform: translate3d(0, 0, 0); } 15% { transform: translate3d(-8px, 3px, 0) rotate(-.5deg); } 32% { transform: translate3d(7px, -3px, 0) rotate(.5deg); } 50% { transform: translate3d(-5px, 2px, 0); } 68% { transform: translate3d(4px, -2px, 0); } 85% { transform: translate3d(-2px, 1px, 0); } }
@keyframes btl-rise { from { transform: translateY(14px) scale(.97); opacity: 0; } to { transform: none; opacity: 1; } }
.btl-result-burst { font-size: 64px; line-height: 1; filter: drop-shadow(0 6px 16px rgba(251,191,36,.45)); animation: btl-pop .5s cubic-bezier(.2,1.6,.4,1); }
@keyframes btl-pop { from { transform: scale(.4); opacity: 0; } to { transform: scale(1); opacity: 1; } }
.btl-result-title { font-family: 'Jua', 'Pretendard', sans-serif; font-size: 34px; margin: 0; letter-spacing: 1px; }
.btl-result.is-win .btl-result-title { color: var(--btl-gold); text-shadow: 0 0 24px rgba(251,191,36,.4); }
.btl-result.is-lose .btl-result-title { color: #cbd5e1; }
.btl-result-reason { margin: 0; font-size: 13px; color: #cbd5e1; font-weight: 700; }
.btl-result-vs { font-size: 12px; color: var(--btl-muted); }
.btl-rewardbox { width: 100%; border-radius: 16px; background: rgba(11,16,32,.55); border: 1px solid var(--btl-border); padding: 10px 10px 12px; margin-top: 4px; display: flex; flex-direction: column; gap: 8px; }
.btl-rewardbox-title { font-size: 12px; color: var(--btl-muted); font-weight: 700; }
.btl-rewards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
.btl-reward { display: flex; flex-direction: column; align-items: center; gap: 1px; padding: 8px 4px; border-radius: 12px; background: rgba(255,255,255,.05); animation: btl-pop .45s cubic-bezier(.2,1.6,.4,1) both; }
.btl-reward:nth-child(2) { animation-delay: .12s; }
.btl-reward:nth-child(3) { animation-delay: .24s; }
.btl-reward-em { font-size: 18px; }
.btl-reward b { font-family: 'Jua', 'Pretendard', sans-serif; font-size: 18px; color: var(--btl-gold); }
.btl-reward span:last-child { font-size: 11px; color: var(--btl-muted); }
.btl-noreward { font-size: 12px; color: var(--btl-muted); grid-column: 1 / -1; padding: 6px; line-height: 1.45; }
.btl-result-stats { font-size: 12.5px; color: #cbd5e1; }
.btl-result-stats b { color: #f8fafc; }
.btl-result-wl { font-size: 12px; color: #cbd5e1; }
.btl-result-wl b { color: #fde68a; }
.btl-result-btns { display: flex; flex-direction: column; gap: 8px; width: 100%; margin-top: 6px; }
.btl-rematch-main { width: 100%; min-height: 56px; font-family: 'Jua', 'Pretendard', sans-serif; font-size: 19px; letter-spacing: .3px; box-shadow: 0 8px 22px rgba(251,191,36,.3), inset 0 -3px 0 rgba(0,0,0,.16), inset 0 1px 0 rgba(255,255,255,.6); }
.btl-result-sub { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; width: 100%; }

@media (prefers-reduced-motion: reduce) {
  .btl-root *, .btl-root *::before, .btl-root *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
}

/* ======================================================================
 * v1.3.6 1000x POCKET STADIUM ARENA OVERHAUL
 * ====================================================================== */
.btl-el-svg {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 13px;
  height: 13px;
  vertical-align: middle;
  flex-shrink: 0;
}
.btl-el-svg svg { width: 100%; height: 100%; display: block; }

/* Full Stadium Playmat Background */
.btl-screen {
  position: relative;
  padding: 10px 10px 12px;
  border-radius: 22px;
  border: 1.5px solid rgba(255, 226, 133, 0.42);
  background:
    linear-gradient(180deg, rgba(6, 12, 26, 0.72) 0%, rgba(10, 18, 36, 0.48) 46%, rgba(6, 12, 26, 0.78) 100%),
    url('assets/battle-mat.jpg') center / cover no-repeat,
    #0b1428;
  box-shadow: 0 18px 42px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.14);
  overflow: hidden;
  gap: 8px;
}

/* Top VS Bar */
.btl-topbar {
  background: rgba(8, 14, 28, 0.72);
  border: 1px solid rgba(255, 226, 133, 0.28);
  border-radius: 14px;
  padding: 6px 10px;
  backdrop-filter: blur(8px);
}
.btl-vs-tag {
  background: linear-gradient(180deg, #ffe285, #d49a22);
  color: #1b1304;
  font-family: 'Barlow Condensed', 'Do Hyeon', sans-serif;
  font-size: 13px;
  font-weight: 900;
  padding: 2px 8px;
  border-radius: 8px;
  letter-spacing: 0.06em;
  box-shadow: 0 2px 6px rgba(212, 154, 34, 0.45);
}
.btl-vs-name {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-family: 'Do Hyeon', 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 400;
  color: #fff7d6;
}
.btl-vs-turn {
  font-family: 'Barlow Condensed', 'Pretendard', sans-serif;
  font-weight: 800;
  font-size: 12px;
  color: #93c5fd;
  background: rgba(56, 189, 248, 0.16);
  border: 1px solid rgba(56, 189, 248, 0.35);
  padding: 2px 8px;
  border-radius: 999px;
}
.btl-quit {
  background: rgba(127, 29, 29, 0.72);
  border: 1px solid rgba(248, 113, 113, 0.55);
  color: #fecaca;
  font-family: 'Do Hyeon', 'Pretendard', sans-serif;
  font-size: 13px;
  padding: 5px 12px;
  border-radius: 10px;
}

/* Semi-transparent Stadium Boards */
.btl-board {
  background: rgba(9, 15, 30, 0.52) !important;
  border: 1px solid rgba(255, 255, 255, 0.14) !important;
  border-radius: 18px !important;
  padding: 8px !important;
  backdrop-filter: blur(4px);
}
.btl-who { display: inline-flex; align-items: center; gap: 6px; }
.btl-who-emoji { display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: rgba(15, 23, 42, 0.85); border: 1px solid rgba(255, 226, 133, 0.35); }
.btl-who-name { font-family: 'Do Hyeon', 'Pretendard', sans-serif; font-size: 14px; font-weight: 400; color: #fff7d6; }

/* Field Grid: HUGE Hero Active Card + 3 Bench Cards */
.btl-mon--active:not(.btl-mon--empty) {
  padding: 8px 10px !important;
  gap: 10px !important;
  border-width: 1.5px !important;
  border-color: rgba(var(--el-rgb, 255, 226, 133), 0.72) !important;
  background: linear-gradient(135deg, rgba(var(--el-rgb, 56, 189, 248), 0.24), rgba(10, 16, 32, 0.88) 65%) !important;
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.52), 0 0 18px rgba(var(--el-rgb, 56, 189, 248), 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.18) !important;
  border-radius: 16px !important;
}

/* FIX: Absolute-filled crisp artwork containers so atlas SVGs NEVER collapse to 0x0 */
.btl-mon-art {
  position: relative !important;
  display: block !important;
  flex: 0 0 72px !important;
  width: 72px !important;
  height: 72px !important;
  border-radius: 12px !important;
  border: 1.5px solid rgba(255, 226, 133, 0.45) !important;
  background: #0d1629 !important;
  overflow: hidden !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5) !important;
}
.btl-mon--bench .btl-mon-art {
  flex: 0 0 44px !important;
  width: 44px !important;
  height: 44px !important;
  border-radius: 9px !important;
}
.btl-mon-art > svg:not(.tcg-art-fallback),
.btl-mon-art > img,
.btl-mon-art svg.tcg-art-svg:not(.tcg-art-fallback),
.btl-mon-art img.tcg-art-img {
  position: absolute !important;
  inset: 0 !important;
  width: 100% !important;
  height: 100% !important;
  max-width: none !important;
  max-height: none !important;
  display: block !important;
  object-fit: cover !important;
}
.btl-mon-name {
  font-family: 'Do Hyeon', 'Pretendard', sans-serif !important;
  font-size: 16px !important;
  font-weight: 400 !important;
  color: #fffdf5 !important;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.7);
}
.btl-mon--bench .btl-mon-name { font-size: 12px !important; }
.btl-hpbar {
  height: 16px !important;
  border-radius: 999px !important;
  background: rgba(2, 6, 23, 0.78) !important;
  border: 1px solid rgba(255, 255, 255, 0.16) !important;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.5);
}
.btl-hptxt { font-family: 'Barlow Condensed', 'Pretendard', sans-serif !important; font-size: 12px !important; font-weight: 800 !important; letter-spacing: 0.03em; text-shadow: 0 1px 3px rgba(0,0,0,0.85); }
.btl-weak {
  display: inline-flex !important;
  align-items: center !important;
  gap: 3px !important;
  padding: 2px 6px !important;
  border-radius: 999px !important;
  background: rgba(239, 68, 68, 0.22) !important;
  border: 1px solid rgba(248, 113, 113, 0.45) !important;
  font-size: 10px !important;
  color: #fecaca !important;
}

/* Bench Empty Slots */
.btl-mon--bench.btl-mon--empty {
  background: rgba(8, 14, 28, 0.36) !important;
  border: 1.5px dashed rgba(255, 226, 133, 0.28) !important;
  border-radius: 12px !important;
  min-height: 54px !important;
}

/* Center Scoreboard & 3D Glowing Energy Orb */
.btl-center {
  background: rgba(7, 13, 27, 0.68) !important;
  border: 1px solid rgba(255, 226, 133, 0.26) !important;
  border-radius: 16px !important;
  padding: 7px 10px !important;
  backdrop-filter: blur(6px);
}
.btl-banner {
  font-family: 'Do Hyeon', 'Pretendard', sans-serif !important;
  font-size: 15px !important;
  letter-spacing: 0.04em;
  border-radius: 999px !important;
  padding: 4px 12px !important;
}
.btl-banner.is-player {
  background: linear-gradient(90deg, rgba(14, 165, 233, 0.32), rgba(251, 191, 36, 0.28)) !important;
  border: 1px solid rgba(125, 211, 252, 0.55) !important;
  color: #fef9c3 !important;
}
.btl-orb-core {
  width: 48px !important;
  height: 48px !important;
  border-radius: 50% !important;
  border: 2px solid rgba(255, 255, 255, 0.65) !important;
  background: radial-gradient(circle at 32% 28%, rgba(255, 255, 255, 0.92), rgba(var(--orb-rgb, 56, 189, 248), 0.92) 48%, rgba(15, 23, 42, 0.95) 95%) !important;
  box-shadow: 0 0 18px rgba(var(--orb-rgb, 56, 189, 248), 0.72), inset 0 -4px 8px rgba(0, 0, 0, 0.38) !important;
}
.btl-orb.is-ready .btl-orb-core { animation: btlOrbPulse 1.7s ease-in-out infinite; }
@keyframes btlOrbPulse {
  0%, 100% { transform: scale(1); box-shadow: 0 0 14px rgba(var(--orb-rgb, 56, 189, 248), 0.62), inset 0 -4px 8px rgba(0, 0, 0, 0.38); }
  50% { transform: scale(1.09); box-shadow: 0 0 26px rgba(var(--orb-rgb, 56, 189, 248), 0.95), inset 0 -4px 8px rgba(0, 0, 0, 0.3); }
}
.btl-orb-emoji { display: inline-flex; align-items: center; justify-content: center; }

/* Lush Vertical TCG Pocket Hand Cards */
.btl-hand {
  gap: 8px !important;
  padding: 10px 4px 8px !important;
  justify-content: safe center;
}
.btl-hcard {
  width: 92px !important;
  height: 128px !important;
  padding: 5px !important;
  border-radius: 13px !important;
  border: 1.5px solid rgba(255, 226, 133, 0.38) !important;
  background: linear-gradient(170deg, rgba(28, 39, 69, 0.96), rgba(11, 17, 34, 0.98)) !important;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.55) !important;
  transition: transform 0.16s cubic-bezier(.2, 1.3, .4, 1), box-shadow 0.16s !important;
}
.btl-hcard:hover {
  transform: translateY(-8px) scale(1.05) !important;
  z-index: 8;
  box-shadow: 0 14px 26px rgba(0, 0, 0, 0.65), 0 0 18px rgba(255, 226, 133, 0.4) !important;
}
.btl-hcard.is-playable {
  border-color: #fde047 !important;
  box-shadow: 0 0 0 1.5px rgba(253, 224, 71, 0.45), 0 8px 18px rgba(251, 191, 36, 0.32) !important;
}
.btl-hcard-art {
  position: relative !important;
  display: block !important;
  width: 100% !important;
  height: 76px !important;
  flex: 0 0 76px !important;
  border-radius: 9px !important;
  border: 1px solid rgba(255, 255, 255, 0.16) !important;
  background: #0b1324 !important;
  overflow: hidden !important;
}
.btl-hcard-art > svg:not(.tcg-art-fallback),
.btl-hcard-art > img,
.btl-hcard-art svg.tcg-art-svg:not(.tcg-art-fallback),
.btl-hcard-art img.tcg-art-img {
  position: absolute !important;
  inset: 0 !important;
  width: 100% !important;
  height: 100% !important;
  max-width: none !important;
  max-height: none !important;
  display: block !important;
  object-fit: cover !important;
}
.btl-hcard-name {
  font-family: 'Do Hyeon', 'Pretendard', sans-serif !important;
  font-size: 11.5px !important;
  font-weight: 400 !important;
  color: #fffdf5 !important;
  margin-top: 2px;
}
.btl-hcard-tags {
  gap: 3px !important;
  margin-top: auto;
}
.btl-hcard-tags i {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1) !important;
  padding: 2px 5px !important;
  border-radius: 5px !important;
  font-size: 9.5px !important;
  color: #e2e8f0 !important;
}

/* Gleaming 3D End-Turn Button */
.btl-endturn {
  font-family: 'Do Hyeon', 'Pretendard', sans-serif !important;
  font-size: 16px !important;
  font-weight: 400 !important;
  letter-spacing: 0.04em;
  padding: 12px 22px !important;
  border-radius: 14px !important;
  border: 1.5px solid #e0f2fe !important;
  background: linear-gradient(180deg, #38bdf8 0%, #0284c7 62%, #0369a1 100%) !important;
  color: #fff !important;
  box-shadow: 0 5px 0 #0c4a6e, 0 8px 22px rgba(14, 165, 233, 0.45) !important;
}
.btl-endturn:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: 0 3px 0 #0c4a6e, 0 4px 12px rgba(14, 165, 233, 0.35) !important;
}

/* ======================================================================
 * v1.3.7 BATTLE FX · POCKET GIMMICKS · DAMAGE SUMMARY
 * ====================================================================== */
/* heavy tile shake variant (arena shake keyframes are defined with the fx block above) */
.btl-mon.btl-shake-heavy { animation: btl-tile-shake .52s linear; z-index: 8; }

/* critical / big-hit arena flash */
.btl-critflash { position: absolute; left: 0; top: 0; right: 0; bottom: 0; border-radius: inherit; pointer-events: none; z-index: 14; background: radial-gradient(circle at 50% 45%, rgba(255,255,255,.95) 0%, rgba(255,241,160,.72) 32%, rgba(251,146,60,.38) 56%, rgba(251,146,60,0) 80%); mix-blend-mode: screen; animation: btlCritFlash .52s ease-out forwards; }
/* v1.6.25: 큰 데미지 / 약점 / 기절 순간 짧은 화면 플래시 */
.btl-screenflash { position: absolute; left: 0; top: 0; right: 0; bottom: 0; border-radius: inherit; pointer-events: none; z-index: 15; mix-blend-mode: screen; animation: btlScreenFlash .5s ease-out forwards; }
.btl-screenflash--weak { background: radial-gradient(circle at 50% 50%, rgba(255,224,130,.95) 0%, rgba(255,120,60,.55) 38%, rgba(255,60,40,0) 78%); }
.btl-screenflash--big { background: radial-gradient(circle at 50% 48%, rgba(255,255,255,.9) 0%, rgba(160,220,255,.45) 34%, rgba(120,180,255,0) 76%); }
.btl-screenflash--ko { background: radial-gradient(circle at 50% 45%, rgba(255,255,255,.95) 0%, rgba(255,224,120,.6) 30%, rgba(251,146,60,.35) 56%, rgba(251,146,60,0) 82%); }
@keyframes btlScreenFlash { 0% { opacity: 0; } 10% { opacity: 1; } 100% { opacity: 0; } }
@keyframes btlCritFlash { 0% { opacity: 0; } 10% { opacity: .95; } 100% { opacity: 0; } }

/* attacker elemental aura */
.btl-atkaura { position: absolute; left: -4px; top: -4px; right: -4px; bottom: -4px; border-radius: 18px; pointer-events: none; z-index: 6; border: 2px solid var(--fx, #fff); box-shadow: 0 0 18px 4px rgba(var(--fx-rgb, 255,255,255), .75), inset 0 0 14px rgba(var(--fx-rgb, 255,255,255), .55); opacity: 0; animation: btlAtkAura .44s ease-out forwards; }
@keyframes btlAtkAura { 0% { opacity: 0; transform: scale(.94); } 30% { opacity: 1; transform: scale(1.03); } 100% { opacity: 0; transform: scale(1.08); } }

/* per-element impact effect layer (inside the defender tile) */
.btl-atkfx { position: absolute; left: 50%; top: 50%; width: 0; height: 0; pointer-events: none; z-index: 10; }
.btl-atkfx > i, .btl-atkfx > span { position: absolute; display: block; }
.btl-atkfx-core { left: -36px; top: -36px; width: 72px; height: 72px; border-radius: 50%; background: radial-gradient(circle, #fff 0%, rgba(var(--fx-rgb, 255,255,255), .95) 34%, rgba(var(--fx-rgb, 255,255,255), 0) 72%); animation: btlAtkCore .42s ease-out forwards; }
@keyframes btlAtkCore { 0% { opacity: 0; transform: scale(.25); } 18% { opacity: 1; transform: scale(1.15); } 100% { opacity: 0; transform: scale(1.8); } }
.btl-atkfx-ring { left: calc(var(--r, 30px) * -1); top: calc(var(--r, 30px) * -1); width: calc(var(--r, 30px) * 2); height: calc(var(--r, 30px) * 2); border-radius: 50%; border: 2.5px solid var(--c, #fff); box-shadow: 0 0 12px var(--c, #fff), inset 0 0 10px rgba(var(--fx-rgb, 255,255,255), .55); opacity: 0; animation: btlAtkRing .52s cubic-bezier(.16,.82,.32,1) var(--dl, 0ms) forwards; }
@keyframes btlAtkRing { 0% { opacity: 0; transform: scale(.3); } 20% { opacity: 1; } 100% { opacity: 0; transform: scale(var(--s, 2.3)); } }
.btl-atkfx-wave { left: -54px; top: -24px; width: 108px; height: 48px; border-radius: 50%; border: 3px solid var(--c, #38bdf8); box-shadow: 0 0 14px var(--c, #38bdf8), inset 0 0 12px rgba(var(--fx-rgb, 56,189,248), .6); opacity: 0; animation: btlAtkWave .55s ease-out var(--dl, 0ms) forwards; }
@keyframes btlAtkWave { 0% { opacity: 0; transform: scale(.25) rotate(var(--wf, -12deg)); } 22% { opacity: 1; } 100% { opacity: 0; transform: scale(1.95) rotate(var(--wf, -12deg)); } }
.btl-atkfx-slash { left: -48px; top: -4px; width: 96px; height: 8px; border-radius: 99px; background: linear-gradient(90deg, rgba(255,255,255,0), #fff 30%, var(--c, #4ade80) 70%, rgba(255,255,255,0)); box-shadow: 0 0 14px var(--c, #4ade80), 0 0 26px rgba(var(--fx-rgb, 74,222,128), .8); transform-origin: center; opacity: 0; animation: btlAtkSlash .42s cubic-bezier(.2,.8,.25,1) var(--dl, 0ms) forwards; }
@keyframes btlAtkSlash { 0% { opacity: 0; transform: rotate(var(--ang, -38deg)) scaleX(.15); } 24% { opacity: 1; transform: rotate(var(--ang, -38deg)) scaleX(1.1); } 100% { opacity: 0; transform: rotate(var(--ang, -38deg)) scaleX(1.25) translateX(10px); } }
.btl-atkfx-bolt { left: -22px; top: -46px; width: 44px; height: 92px; filter: drop-shadow(0 0 10px #facc15) drop-shadow(0 0 20px rgba(250,204,21,.8)); animation: btlAtkBolt .36s steps(2, end) forwards; }
.btl-atkfx-bolt svg { width: 100%; height: 100%; display: block; }
@keyframes btlAtkBolt { 0% { opacity: 0; transform: scale(.6) rotate(-6deg); } 12% { opacity: 1; transform: scale(1.15) rotate(2deg); } 36% { opacity: .35; } 52% { opacity: 1; } 78% { opacity: .55; } 100% { opacity: 0; transform: scale(1.05); } }

/* elemental particles */
.btl-fxp { left: 0; top: 0; width: var(--sz, 8px); height: var(--sz, 8px); margin-left: calc(var(--sz, 8px) * -0.5); margin-top: calc(var(--sz, 8px) * -0.5); border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff, var(--c, #fde68a) 70%); box-shadow: 0 0 8px var(--c, #fde68a), 0 0 16px var(--c, #fde68a); opacity: 0; animation: btlFxp var(--dur, .5s) cubic-bezier(.14,.72,.3,1) var(--dl, 0ms) forwards; }
@keyframes btlFxp { 0% { opacity: 0; transform: translate(0, 0) scale(.3) rotate(0deg); } 16% { opacity: 1; } 70% { opacity: .95; } 100% { opacity: 0; transform: translate(var(--dx, 40px), var(--dy, 0px)) scale(.55) rotate(var(--rot, 0deg)); } }
.btl-fxp--spark { width: calc(var(--sz, 6px) * 2.4); height: calc(var(--sz, 6px) * .42); margin-left: calc(var(--sz, 6px) * -1.2); margin-top: calc(var(--sz, 6px) * -.21); border-radius: 2px; background: linear-gradient(90deg, var(--c, #fff), #fff); box-shadow: 0 0 8px var(--c, #fff); animation-name: btlFxpSpark; }
@keyframes btlFxpSpark { 0% { opacity: 0; transform: translate(0, 0) rotate(var(--ang, 0deg)) scaleX(.2); } 18% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--dx, 40px), var(--dy, 0px)) rotate(var(--ang, 0deg)) scaleX(1); } }
.btl-fxp--leaf { border-radius: 0 100% 0 100%; background: linear-gradient(135deg, #fff, var(--c, #4ade80)); box-shadow: 0 0 8px var(--c, #4ade80); }
.btl-fxp--ember { border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%; background: radial-gradient(circle at 50% 65%, #fff 0%, var(--c, #f97316) 55%, rgba(0,0,0,0) 80%); box-shadow: 0 0 10px var(--c, #f97316), 0 0 18px rgba(249,115,22,.8); }
.btl-fxp--star { border-radius: 0; background: var(--c, #f9a8d4); clip-path: polygon(50% 0%, 61% 39%, 100% 50%, 61% 61%, 50% 100%, 39% 61%, 0% 50%, 39% 39%); box-shadow: none; filter: drop-shadow(0 0 6px var(--c, #f9a8d4)); }

/* big damage / boost / shield popups */
.btl-pop--big { top: 18%; font-size: 34px; color: #fff; letter-spacing: .5px; text-shadow: 0 0 12px rgba(251,146,60,.95), 0 0 24px rgba(251,191,36,.8), 0 3px 8px rgba(0,0,0,.85); animation: btl-bigPop 1s cubic-bezier(.2,1.5,.35,1) forwards; }
@keyframes btl-bigPop { 0% { opacity: 0; transform: translate(-50%, 10px) scale(.3) rotate(-6deg); } 18% { opacity: 1; transform: translate(-50%, -8px) scale(1.35) rotate(3deg); } 34% { transform: translate(-50%, -10px) scale(1.02) rotate(-1deg); } 48% { transform: translate(-50%, -12px) scale(1.12) rotate(1deg); } 74% { opacity: 1; transform: translate(-50%, -24px) scale(1.04); } 100% { opacity: 0; transform: translate(-50%, -48px) scale(1.15); } }
.btl-pop--boost { color: #fde68a; font-size: 17px; text-shadow: 0 0 12px rgba(251,191,36,.95), 0 2px 6px rgba(0,0,0,.8); }
.btl-pop--shield { color: #a5f3fc; font-size: 13px; text-shadow: 0 0 10px rgba(103,232,249,.9), 0 2px 6px rgba(0,0,0,.8); }

/* energy boost ring */
.btl-energy-ring--boost i { border-width: 3px; box-shadow: 0 0 18px var(--ring, #38bdf8), 0 0 34px var(--ring, #38bdf8), inset 0 0 14px rgba(var(--ring-rgb, 56,189,248), .75); }
.btl-energy-ring--boost i:nth-child(4) { animation-delay: .27s; }
.btl-energy-ring--boost i:nth-child(5) { animation-delay: .36s; }
.btl-mon.btl-energy-boost { animation: btlEnergyBoostGlow .72s ease-out; }
@keyframes btlEnergyBoostGlow { 0% { filter: brightness(1.55); box-shadow: 0 0 0 2px rgba(var(--el-rgb, 251,191,36), .95), 0 0 28px 8px rgba(var(--el-rgb, 251,191,36), .75); } 100% { filter: brightness(1); } }

/* KO banner (center of the arena) */
.btl-kobanner { position: absolute; left: 50%; top: 44%; transform: translate(-50%, -50%); z-index: 18; pointer-events: none; display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 10px 24px 12px; border-radius: 18px; background: radial-gradient(120% 140% at 50% 0%, rgba(251,191,36,.45), rgba(15,23,42,.92) 70%); border: 2px solid rgba(253,230,138,.85); box-shadow: 0 0 28px rgba(251,191,36,.7), 0 12px 30px rgba(0,0,0,.55); animation: btlKobanner .56s cubic-bezier(.2,1.4,.35,1) forwards; }
.btl-kobanner b { font-family: 'Do Hyeon', 'Pretendard', sans-serif; font-size: 32px; line-height: 1; color: #fff7cc; letter-spacing: 1px; text-shadow: 0 0 14px rgba(251,146,60,.95), 0 2px 6px rgba(0,0,0,.8); }
.btl-kobanner span { font-family: 'Jua', 'Pretendard', sans-serif; font-size: 16px; color: #fde68a; }
.btl-kobanner em { font-style: normal; font-size: 11.5px; font-weight: 800; color: #cbd5e1; }
.btl-kobanner--ex b { color: #fff; text-shadow: 0 0 16px rgba(251,191,36,1), 0 0 30px rgba(249,115,22,.9); }
.btl-kobanner--enemy { background: radial-gradient(120% 140% at 50% 0%, rgba(248,113,113,.4), rgba(15,23,42,.92) 70%); border-color: rgba(252,165,165,.8); box-shadow: 0 0 26px rgba(248,113,113,.65), 0 12px 30px rgba(0,0,0,.55); }
@keyframes btlKobanner { 0% { opacity: 0; transform: translate(-50%, -50%) scale(.35) rotate(-5deg); } 22% { opacity: 1; transform: translate(-50%, -50%) scale(1.14) rotate(2deg); } 40% { transform: translate(-50%, -50%) scale(1) rotate(0); } 78% { opacity: 1; } 100% { opacity: 0; transform: translate(-50%, -62%) scale(1.08); } }

/* trash badge + board head right group */
.btl-headright { display: flex; align-items: center; gap: 5px; flex-shrink: 0; }
.btl-trashbadge { display: inline-flex; align-items: center; gap: 3px; min-height: 26px; padding: 2px 8px; border-radius: 999px; border: 1px solid rgba(148,163,184,.45); background: rgba(30,41,59,.78); color: #cbd5e1; font-family: 'Pretendard', sans-serif; font-size: 10.5px; font-weight: 800; white-space: nowrap; cursor: pointer; flex-shrink: 0; line-height: 1; }
.btl-trashbadge b { color: #fde68a; font-family: 'Barlow Condensed', 'Pretendard', sans-serif; font-size: 13px; font-weight: 800; }
.btl-trashbadge svg { width: 11px; height: 11px; flex-shrink: 0; }
.btl-trashbadge:active { transform: scale(.96); }
.btl-trashbadge.is-open { border-color: #fde68a; background: rgba(120,83,15,.55); color: #fde68a; }

/* bench protection shield badge */
.btl-shieldbadge { position: absolute; top: -7px; right: -4px; z-index: 4; display: inline-flex; align-items: center; gap: 2px; padding: 1px 5px; border-radius: 999px; font-family: 'Pretendard', sans-serif; font-size: 9px; font-weight: 900; letter-spacing: .2px; line-height: 1.35; color: #a5f3fc; background: rgba(8,51,68,.95); border: 1px solid rgba(103,232,249,.7); box-shadow: 0 0 8px rgba(56,189,248,.45), 0 2px 4px rgba(0,0,0,.5); white-space: nowrap; pointer-events: none; }
.btl-shieldbadge svg { width: 9px; height: 9px; display: block; }
.btl-mon.btl-shieldflash { animation: btlShieldGlow .55s ease-out; }
@keyframes btlShieldGlow { 0% { box-shadow: 0 0 0 2px rgba(103,232,249,.95), 0 0 22px 6px rgba(103,232,249,.75); } 100% { box-shadow: 0 0 0 0 rgba(103,232,249,0); } }

/* realtime damage HUD */
.btl-hudrow { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; justify-content: center; }
.btl-hudchip { display: inline-flex; align-items: center; gap: 3px; padding: 1px 7px; border-radius: 999px; background: rgba(15,23,42,.72); border: 1px solid rgba(255,255,255,.12); font-family: 'Pretendard', sans-serif; font-size: 10px; font-weight: 700; color: #cbd5e1; white-space: nowrap; line-height: 1.6; }
.btl-hudchip b { color: #fde68a; font-weight: 800; font-family: 'Barlow Condensed', 'Pretendard', sans-serif; font-size: 12px; }
.btl-hudchip--goal { border-color: rgba(253,230,138,.5); color: #fde68a; background: rgba(120,83,15,.4); }
.btl-hudchip--ko { border-color: rgba(248,113,113,.45); color: #fecaca; background: rgba(127,29,29,.5); }
.btl-hudchip--ko b { color: #fff; }
.btl-pts.is-scored { color: #fde68a; text-shadow: 0 0 8px rgba(251,191,36,.7); }

/* trash viewer sheet */
.btl-trash .btl-sheet-title b { display: flex; align-items: center; gap: 5px; }
.btl-trash-count { font-style: normal; font-family: 'Barlow Condensed', 'Pretendard', sans-serif; font-size: 13px; color: #1a1306; background: linear-gradient(135deg, #fde68a, #f59e0b); border-radius: 999px; padding: 0 7px; line-height: 17px; }
.btl-trash-list { display: flex; flex-direction: column; gap: 5px; overflow-y: auto; max-height: 46vh; padding-right: 2px; }
.btl-trash-row { display: flex; align-items: center; gap: 8px; padding: 5px 8px; border-radius: 11px; background: rgba(255,255,255,.05); border: 1px solid rgba(255,255,255,.08); }
.btl-trash-row.is-latest { border-color: rgba(253,230,138,.55); background: rgba(251,191,36,.1); }
.btl-trash-thumb { flex: 0 0 30px; width: 30px; height: 30px; border-radius: 8px; overflow: hidden; background: #0d1629; border: 1px solid rgba(255,255,255,.14); position: relative; }
.btl-trash-thumb svg, .btl-trash-thumb img { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; }
.btl-trash-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.btl-trash-name { font-size: 12px; font-weight: 800; color: #f8fafc; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.btl-trash-sub { font-size: 10px; color: #94a3b8; font-weight: 700; display: inline-flex; align-items: center; gap: 3px; }
.btl-trash-latest { font-size: 9px; font-weight: 900; color: #1a1306; background: linear-gradient(135deg, #fde68a, #f59e0b); border-radius: 999px; padding: 1px 6px; flex-shrink: 0; }
.btl-trash-empty { padding: 22px 8px; text-align: center; color: #94a3b8; font-size: 12px; border: 1px dashed rgba(255,255,255,.14); border-radius: 12px; }

/* result: MVP + damage summary */
.btl-result-score { margin: -2px 0 0; font-size: 12px; color: #cbd5e1; font-weight: 700; }
.btl-result-score b { color: #fde68a; }
.btl-dmgbox { width: 100%; border-radius: 16px; background: rgba(11,16,32,.55); border: 1px solid var(--btl-border); padding: 10px 10px 12px; display: flex; flex-direction: column; gap: 8px; text-align: left; }
.btl-dmgbox-head { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; flex-wrap: wrap; }
.btl-dmgbox-title { font-family: 'Do Hyeon', 'Pretendard', sans-serif; font-size: 14px; color: #fde68a; }
.btl-dmgbox-sub { font-size: 10.5px; color: #94a3b8; font-weight: 700; }
.btl-dmgbox-sub b { color: #f8fafc; font-family: 'Barlow Condensed', 'Pretendard', sans-serif; font-size: 12.5px; }
.btl-mvpcard { display: flex; align-items: center; gap: 9px; padding: 8px 9px; border-radius: 14px; background: linear-gradient(135deg, rgba(251,191,36,.22), rgba(15,23,42,.7) 70%); border: 1.5px solid rgba(253,230,138,.65); box-shadow: 0 0 16px rgba(251,191,36,.22); animation: btl-pop .45s cubic-bezier(.2,1.6,.4,1) both; }
.btl-mvp-art { flex: 0 0 46px; width: 46px; height: 46px; border-radius: 11px; overflow: hidden; background: #0d1629; border: 1px solid rgba(255,226,133,.5); position: relative; }
.btl-mvp-art svg, .btl-mvp-art img { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; }
.btl-mvp-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.btl-mvp-tag { display: inline-flex; align-items: center; gap: 3px; font-family: 'Pretendard', sans-serif; font-size: 9.5px; font-weight: 900; color: #1a1306; background: linear-gradient(135deg, #fde68a, #f59e0b); border-radius: 999px; padding: 1px 6px; align-self: flex-start; letter-spacing: .4px; }
.btl-mvp-name { font-family: 'Do Hyeon', 'Pretendard', sans-serif; font-size: 14.5px; color: #fffdf5; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.btl-mvp-stats { font-size: 10.5px; color: #cbd5e1; font-weight: 700; }
.btl-mvp-stats b { color: #fde68a; font-family: 'Barlow Condensed', 'Pretendard', sans-serif; font-size: 12px; }
.btl-dmglist { display: flex; flex-direction: column; gap: 5px; }
.btl-dmgrow { display: grid; grid-template-columns: 28px minmax(0, 1fr); align-items: center; gap: 7px; padding: 4px 6px; border-radius: 10px; background: rgba(255,255,255,.04); }
.btl-dmgrow-thumb { width: 28px; height: 28px; border-radius: 7px; overflow: hidden; background: #0d1629; border: 1px solid rgba(255,255,255,.12); position: relative; }
.btl-dmgrow-thumb svg, .btl-dmgrow-thumb img { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; }
.btl-dmgrow-main { min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.btl-dmgrow-top { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; }
.btl-dmgrow-name { font-size: 11px; font-weight: 800; color: #f8fafc; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.btl-dmgrow-num { font-family: 'Barlow Condensed', 'Pretendard', sans-serif; font-size: 13px; font-weight: 800; color: #fde68a; flex-shrink: 0; }
.btl-dmgbar { display: block; height: 6px; border-radius: 999px; background: rgba(255,255,255,.09); overflow: hidden; }
.btl-dmgbar i { display: block; height: 100%; border-radius: 999px; background: linear-gradient(90deg, #38bdf8, #fbbf24); box-shadow: 0 0 8px rgba(251,191,36,.5); animation: btlDmgBar .5s cubic-bezier(.2,.9,.3,1) both; transform-origin: left center; }
@keyframes btlDmgBar { from { transform: scaleX(0); } to { transform: scaleX(1); } }
.btl-dmgrow-sub { font-size: 9.5px; color: #94a3b8; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.btl-dmgempty { font-size: 11.5px; color: #94a3b8; padding: 8px 4px; text-align: center; }

/* ======================================================================
 * v1.4.8 REAL POKÉMON TCG POCKET BATTLE BOARD (face playmat kept underneath)
 * ====================================================================== */
/* Battle focus mode: slim the app chrome while a battle is on so the whole
   Pocket board fits a 390×844 phone with no scroll, overlap or clipping. */
html:has(.btl-screen) .topbar .res-pills,
html:has(.btl-screen) .topbar #ep-save-btn,
html:has(.btl-screen) .topbar #ep-pvp-btn,
html:has(.btl-screen) .topbar #btn-updates,
html:has(.btl-screen) .topbar #btn-missions,
html:has(.btl-screen) .topbar #dka-topbar-btn,
html:has(.btl-screen) #ep-feat-bar { display: none !important; }
html:has(.btl-screen) .topbar-inner { flex-wrap: nowrap !important; padding: 6px 10px !important; gap: 6px !important; }
html:has(.btl-screen) .main[data-tab="battle"] { padding: 6px 10px 8px !important; }
html:has(.btl-screen) .btl-root { padding-bottom: 0 !important; }

.btl-screen.btl-pocket {
  --active-h: 148px;
  --bench-h: 58px;
  --hand-h: 80px;
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 5px 6px 6px;
  gap: 3px;
  border-radius: 20px;
  border: 1.5px solid rgba(255, 226, 133, 0.5);
  background:
    radial-gradient(120% 85% at 50% 50%, rgba(4, 9, 20, 0.24) 0%, rgba(4, 9, 20, 0.46) 70%, rgba(4, 9, 20, 0.68) 100%),
    linear-gradient(180deg, rgba(4, 9, 20, 0.46) 0%, rgba(4, 9, 20, 0.26) 46%, rgba(4, 9, 20, 0.52) 100%),
    url('assets/battle-mat.jpg') center / cover no-repeat,
    #0b1428;
  box-shadow: 0 18px 42px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.16);
  overflow: hidden;
  max-width: 560px;
  margin-left: auto;
  margin-right: auto;
}
@media (min-width: 480px) and (min-height: 761px) {
  .btl-screen.btl-pocket { --active-h: 180px; --bench-h: 68px; --hand-h: 88px; }
}
@media (max-height: 760px) {
  .btl-screen.btl-pocket { --active-h: 126px; --bench-h: 50px; --hand-h: 68px; }
}

/* slim top VS bar */
.btl-screen .btl-topbar {
  display: flex; align-items: center; justify-content: space-between; gap: 6px;
  min-height: 28px; padding: 2px 4px 2px 8px; border-radius: 11px;
  background: rgba(6, 11, 24, 0.66); border: 1px solid rgba(255, 226, 133, 0.24);
  backdrop-filter: blur(3px);
}
.btl-screen .btl-vs { gap: 5px; font-size: 12.5px; }
.btl-screen .btl-vs-tag { font-size: 10.5px; padding: 1px 6px; border-radius: 6px; }
.btl-screen .btl-vs-name { font-size: 12.5px; gap: 4px; }
.btl-screen .btl-quit { min-height: 24px; padding: 0 9px; font-size: 11px; border-radius: 8px; line-height: 1; }

/* side half: [score gems] [bench + active] [deck / trash / energy zone] */
.btl-side {
  position: relative; display: grid;
  grid-template-columns: 26px minmax(0, 1fr) 50px;
  align-items: center; gap: 3px; padding: 3px 2px; min-width: 0;
  border-radius: 15px;
  background: linear-gradient(180deg, rgba(4, 9, 20, 0.34), rgba(4, 9, 20, 0.16));
  border: 1px solid rgba(255, 226, 133, 0.18);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), inset 0 -6px 14px rgba(0, 0, 0, 0.16);
}
.btl-side--player { background: linear-gradient(180deg, rgba(4, 9, 20, 0.16), rgba(4, 9, 20, 0.34)); }
.btl-rail { align-self: stretch; display: flex; flex-direction: column; align-items: center; min-width: 0; gap: 3px; }
.btl-rail--left { justify-content: center; }
.btl-rail--right { justify-content: space-between; padding: 2px 0; }

/* vertical 3-point jewel gems */
.btl-pips { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; }
.btl-gems { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.btl-gem {
  width: 16px; height: 16px; border-radius: 50%; display: block;
  background: radial-gradient(circle at 38% 32%, rgba(255, 255, 255, 0.14), rgba(6, 11, 24, 0.92) 72%);
  border: 1.5px solid rgba(255, 226, 133, 0.36);
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.75), 0 1px 0 rgba(255, 255, 255, 0.1);
}
.btl-gems--ai .btl-gem.is-on {
  border-color: #ffe9a8;
  background: radial-gradient(circle at 35% 28%, #fffbe6 0%, #fca5a5 36%, #dc2626 76%, #7f1d1d 100%);
  box-shadow: 0 0 8px rgba(248, 113, 113, 0.95), 0 0 16px rgba(248, 113, 113, 0.55), inset 0 -2px 4px rgba(0, 0, 0, 0.35);
}
.btl-gems--player .btl-gem.is-on {
  border-color: #ffe9a8;
  background: radial-gradient(circle at 35% 28%, #fffbe6 0%, #7dd3fc 36%, #2563eb 76%, #0c4a6e 100%);
  box-shadow: 0 0 8px rgba(56, 189, 248, 0.95), 0 0 16px rgba(56, 189, 248, 0.55), inset 0 -2px 4px rgba(0, 0, 0, 0.35);
}
.btl-gem.is-new { animation: btlGemPop 0.85s cubic-bezier(0.2, 1.5, 0.4, 1); }
@keyframes btlGemPop { 0% { transform: scale(0.3); filter: brightness(2.4); } 45% { transform: scale(1.55); } 100% { transform: scale(1); filter: brightness(1); } }
.btl-pips .btl-pts { font-family: 'Barlow Condensed', 'Pretendard', sans-serif; font-size: 9.5px; font-weight: 800; color: #fde68a; line-height: 1; white-space: nowrap; text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8); }

/* field stack: bench behind active, active next to the center line */
.btl-field { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; min-width: 0; }
.btl-bench { display: flex; align-items: center; justify-content: center; gap: 5px; min-width: 0; }
.btl-activewrap { display: flex; align-items: center; justify-content: center; min-width: 0; }

/* ---------- vertical TCG Pocket card frames (63/88) ---------- */
.btl-mon {
  position: relative !important; display: block !important;
  padding: 0 !important; width: auto; flex: 0 0 auto;
  aspect-ratio: 63 / 88;
  border-radius: 8px;
  border: 1.5px solid rgba(var(--el-rgb, 255, 226, 133), 0.85) !important;
  background: #0b1324 !important;
  overflow: visible !important;
  cursor: pointer; text-align: left; color: inherit;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(0, 0, 0, 0.45);
}
.btl-mon--active { height: var(--active-h); width: calc(var(--active-h) * 63 / 88); min-height: 0 !important; z-index: 2; }
.btl-mon--active:not(.btl-mon--empty) {
  padding: 0 !important; gap: 0 !important;
  border-width: 1.5px !important;
  border-color: rgba(var(--el-rgb, 255, 226, 133), 0.9) !important;
  background: #0b1324 !important;
  border-radius: 8px !important;
  box-shadow: 0 5px 12px rgba(0, 0, 0, 0.55), 0 0 12px rgba(var(--el-rgb, 56, 189, 248), 0.32), 0 0 0 1px rgba(0, 0, 0, 0.5) !important;
}
.btl-mon--active:not(.btl-mon--empty)::before { display: none !important; }
.btl-mon--bench { height: var(--bench-h); width: calc(var(--bench-h) * 63 / 88); min-height: 0 !important; border-radius: 6px; }
.btl-mon--ai { cursor: default; }
.btl-mon--empty {
  border-style: dashed !important;
  border-color: rgba(255, 226, 133, 0.36) !important;
  border-width: 1.5px !important;
  border-radius: 8px !important;
  background: radial-gradient(ellipse at center, rgba(255, 226, 133, 0.1), rgba(5, 10, 22, 0.42)) !important;
  box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.6) !important;
  display: flex !important; align-items: center; justify-content: center;
  cursor: default; min-height: 0 !important;
}
.btl-mon--bench.btl-mon--empty {
  border-radius: 6px !important; min-height: 0 !important;
  border-color: rgba(255, 226, 133, 0.4) !important;
  background: radial-gradient(ellipse at center, rgba(255, 226, 133, 0.12), rgba(5, 10, 22, 0.4)) !important;
}
.btl-mon--empty .btl-empty-txt { font-size: 12px; color: rgba(255, 226, 133, 0.68); font-weight: 800; line-height: 1; }
.btl-mon--active.btl-mon--empty .btl-empty-txt { font-size: 9.5px; padding: 6px; text-align: center; line-height: 1.35; color: #cbd5e1; }
.btl-mon--bench.btl-mon--empty .btl-empty-txt { font-size: 13px; }

/* art fills the entire card */
.btl-mon-art {
  position: absolute !important; inset: 0 !important;
  display: block !important; flex: none !important;
  width: 100% !important; height: 100% !important;
  border: 0 !important; border-radius: 6.5px !important;
  background: #0d1629 !important; overflow: hidden !important; box-shadow: none !important;
}
.btl-mon--bench .btl-mon-art { flex: none !important; width: 100% !important; height: 100% !important; border-radius: 4.5px !important; }
.btl-mon-art > svg:not(.tcg-art-fallback), .btl-mon-art > img,
.btl-mon-art svg.tcg-art-svg:not(.tcg-art-fallback), .btl-mon-art img.tcg-art-img,
.btl-mon-art .tcg-art-atlas-div {
  position: absolute !important; inset: 0 !important;
  width: 100% !important; height: 100% !important;
  max-width: none !important; max-height: none !important;
  display: block !important; object-fit: cover !important; border-radius: inherit;
}
.btl-mon-shade {
  position: absolute; inset: 0; z-index: 1; pointer-events: none; border-radius: inherit;
  background: linear-gradient(180deg, rgba(3, 8, 18, 0.84) 0%, rgba(3, 8, 18, 0.18) 27%, rgba(3, 8, 18, 0) 46%, rgba(3, 8, 18, 0.14) 62%, rgba(3, 8, 18, 0.88) 100%);
}
.btl-mon-top { position: absolute; left: 0; right: 0; top: 0; z-index: 2; display: flex; align-items: flex-start; justify-content: space-between; gap: 2px; padding: 3px 3px 0 4px; }
.btl-mon-name {
  font-family: 'Do Hyeon', 'Pretendard', sans-serif !important;
  font-size: 10.5px !important; font-weight: 400 !important; line-height: 1.15 !important;
  color: #fffdf5 !important; text-shadow: 0 1px 3px rgba(0, 0, 0, 0.92) !important;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  display: inline-flex; align-items: center; gap: 2px; min-width: 0;
}
.btl-mon--bench .btl-mon-name {
  position: absolute; left: 0; right: 0; bottom: 6px; z-index: 2;
  display: block; padding: 1px 2px 0; font-size: 8px !important; text-align: center;
  background: linear-gradient(180deg, rgba(3, 8, 18, 0) 0%, rgba(3, 8, 18, 0.9) 70%);
}
.btl-ex { font-style: normal; font-size: 7.5px; font-weight: 900; color: #1c1917; background: linear-gradient(135deg, #fde68a, #f59e0b); padding: 0 3px; border-radius: 4px; line-height: 11px; flex-shrink: 0; }

/* HP number badge (top-right red pill) + HP bar */
.btl-hpnum {
  flex: 0 0 auto; display: inline-flex; align-items: baseline; gap: 1px;
  padding: 0 4px; border-radius: 999px; line-height: 1.3;
  background: linear-gradient(180deg, rgba(204, 36, 36, 0.96), rgba(124, 16, 16, 0.96));
  border: 1px solid rgba(255, 224, 204, 0.78);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.6);
  color: #fff; font-family: 'Barlow Condensed', 'Pretendard', sans-serif; font-weight: 800;
}
.btl-hpnum i { font-style: normal; font-size: 6px; opacity: 0.88; letter-spacing: 0.02em; }
.btl-hpnum b { font-size: 11px; }
.btl-hpnum--mini { position: absolute; top: 2px; right: 2px; z-index: 2; padding: 0 3px; }
.btl-hpnum--mini b { font-size: 8px; }
.btl-mon .btl-weak {
  position: absolute; left: 4px; top: 20px; z-index: 2;
  display: inline-flex !important; align-items: center !important; gap: 2px !important;
  padding: 0 4px !important; border-radius: 999px !important;
  background: rgba(127, 29, 29, 0.86) !important;
  border: 1px solid rgba(248, 113, 113, 0.6) !important;
  font-size: 7.5px !important; font-weight: 800; line-height: 1.5 !important; color: #fecaca !important;
  white-space: nowrap;
}
.btl-weak .btl-el-svg { width: 8px; height: 8px; }

/* attached energy orbs along the bottom-left corner */
.btl-mon .btl-energy {
  position: absolute; left: 4px; bottom: 16px; z-index: 3;
  display: inline-flex; gap: 2px; flex-wrap: nowrap; overflow: hidden; max-width: 82%; min-width: 0;
}
.btl-mon--bench .btl-energy { left: 2px; bottom: 18px; gap: 1px; max-width: 90%; }
.btl-eb {
  display: inline-flex !important; align-items: center; justify-content: center;
  width: 13px !important; height: 13px !important; border-radius: 50% !important;
  font-size: 8px !important; border: 1px solid rgba(255, 255, 255, 0.45); line-height: 1; flex: 0 0 auto;
  box-shadow: 0 0 5px rgba(0, 0, 0, 0.5), inset 0 0 3px rgba(255, 255, 255, 0.25);
}
.btl-eb .btl-el-svg { width: 8px; height: 8px; }
.btl-mon--bench .btl-eb { width: 10px !important; height: 10px !important; font-size: 6px !important; }
.btl-mon--bench .btl-eb .btl-el-svg { width: 6px; height: 6px; }
.btl-eb--none { border-style: dashed; border-color: rgba(255, 255, 255, 0.3); color: #94a3b8; background: rgba(8, 14, 28, 0.55); font-size: 7px !important; box-shadow: none; }
.btl-mon .btl-hpbar {
  position: absolute; left: 3px; right: 3px; bottom: 3px; z-index: 3;
  display: block; height: 11px !important; border-radius: 999px !important;
  background: rgba(2, 6, 23, 0.88) !important;
  border: 1px solid rgba(255, 255, 255, 0.24) !important;
  overflow: hidden; box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.7) !important;
}
.btl-mon--bench .btl-hpbar { left: 2px; right: 2px; bottom: 2px; height: 5px !important; border-width: 0.5px !important; }
.btl-mon .btl-hpfill { display: block; height: 100%; border-radius: 999px; transition: width 0.35s ease; }
.btl-mon .btl-hptxt {
  position: absolute; left: 0; right: 0; top: 0; bottom: 0;
  display: flex; align-items: center; justify-content: center;
  font-family: 'Barlow Condensed', 'Pretendard', sans-serif !important;
  font-size: 7.5px !important; font-weight: 800 !important; font-style: normal;
  color: #fff; text-shadow: 0 1px 2px rgba(0, 0, 0, 0.92); letter-spacing: 0.02em; line-height: 1;
}

/* bench protection shield badge (compact icon) */
.btl-mon .btl-shieldbadge {
  position: absolute; top: 2px; left: 2px; right: auto; z-index: 3;
  width: 14px; height: 14px; padding: 0; border-radius: 50%;
  display: inline-flex; align-items: center; justify-content: center; gap: 0;
  font-size: 0; line-height: 1;
  color: #a5f3fc; background: rgba(8, 51, 68, 0.94);
  border: 1px solid rgba(103, 232, 249, 0.75);
  box-shadow: 0 0 6px rgba(56, 189, 248, 0.5), 0 1px 3px rgba(0, 0, 0, 0.5);
  white-space: nowrap; pointer-events: none;
}
.btl-shieldbadge svg { width: 8px; height: 8px; display: block; }

.btl-targetable { border-color: #fde047 !important; outline: 2px solid rgba(251, 191, 36, 0.85); outline-offset: 1px; animation: btl-pulse 1.1s ease-in-out infinite; cursor: pointer; }
.btl-mon--player.btl-canattack { border-color: #fde047 !important; }
.btl-mon--player.btl-canattack::after {
  content: ''; position: absolute; left: -3px; right: -3px; top: -3px; bottom: -3px;
  border-radius: 10px; border: 2px solid rgba(253, 224, 71, 0.9); pointer-events: none; z-index: 4;
  box-shadow: 0 0 12px 3px rgba(251, 191, 36, 0.75), inset 0 0 8px rgba(253, 224, 71, 0.35);
  animation: btlCanHalo 1.3s ease-in-out infinite;
}
@keyframes btlCanHalo {
  0%, 100% { opacity: 0.55; transform: scale(0.985); }
  50% { opacity: 1; transform: scale(1.015); }
}
.btl-mon.btl-ko > .btl-mon-art, .btl-mon.btl-ko > .btl-mon-shade, .btl-mon.btl-ko > .btl-mon-top, .btl-mon.btl-ko > .btl-mon-name, .btl-mon.btl-ko > .btl-weak, .btl-mon.btl-ko > .btl-energy, .btl-mon.btl-ko > .btl-hpbar, .btl-mon.btl-ko > .btl-hpnum, .btl-mon.btl-ko > .btl-shieldbadge { animation: btl-koInner 0.46s ease-in forwards; }

/* right rail: deck stack, trash pile, energy zone */
.btl-deckstack { position: relative; width: 30px; height: 42px; flex: 0 0 auto; }
.btl-deckstack-cards { position: absolute; inset: 0; display: block; }
.btl-dc {
  position: absolute; inset: 0; display: block; border-radius: 4px;
  background: #0d1629 url('assets/card-back.jpg') center / cover no-repeat;
  border: 1px solid rgba(212, 168, 75, 0.8);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.6);
}
.btl-dc--3 { transform: translate(3px, -3px); opacity: 0.55; }
.btl-dc--2 { transform: translate(1.5px, -1.5px); opacity: 0.82; }
.btl-deckstack-num {
  position: absolute; right: -4px; bottom: -4px; min-width: 16px; height: 16px; padding: 0 3px;
  border-radius: 999px; display: flex; align-items: center; justify-content: center;
  font-family: 'Barlow Condensed', 'Pretendard', sans-serif; font-size: 10.5px; font-weight: 800;
  color: #1a1306; background: linear-gradient(135deg, #fde68a, #f59e0b);
  border: 1px solid #fff3c4; box-shadow: 0 2px 5px rgba(0, 0, 0, 0.55); line-height: 1; z-index: 2;
}
.btl-deckstack.is-empty .btl-deckstack-cards { opacity: 0.22; }
.btl-deckstack.is-empty .btl-deckstack-num { background: rgba(30, 41, 59, 0.9); color: #fca5a5; border-color: rgba(248, 113, 113, 0.5); }

.btl-trashpile {
  position: relative; width: 28px; height: 32px; padding: 0; flex: 0 0 auto;
  border-radius: 5px; border: 1px solid rgba(148, 163, 184, 0.55);
  background: linear-gradient(160deg, rgba(30, 41, 59, 0.92), rgba(10, 16, 30, 0.94));
  color: #cbd5e1; display: flex; align-items: center; justify-content: center;
  cursor: pointer; box-shadow: 0 3px 7px rgba(0, 0, 0, 0.5);
}
.btl-trashpile-ico { display: inline-flex; }
.btl-trashpile-ico svg { width: 13px; height: 13px; display: block; }
.btl-trashpile-num {
  position: absolute; right: -4px; bottom: -4px; min-width: 14px; height: 14px; padding: 0 3px;
  border-radius: 999px; display: flex; align-items: center; justify-content: center;
  font-family: 'Barlow Condensed', 'Pretendard', sans-serif; font-size: 9.5px; font-weight: 800;
  color: #0b1020; background: linear-gradient(135deg, #e2e8f0, #94a3b8);
  border: 1px solid #fff; line-height: 1; z-index: 2;
}
.btl-trashpile.is-open { border-color: #fde68a; color: #fde68a; }
.btl-trashpile.is-empty { opacity: 0.6; }
.btl-trashpile:active { transform: scale(0.95); }

.btl-energyzone { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.btl-energyzone .btl-orb {
  width: 44px; min-height: 0; padding: 2px 2px 3px; gap: 1px; border-radius: 12px;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  border: 1px solid var(--btl-border); background: rgba(8, 14, 28, 0.68); color: inherit;
  cursor: pointer; touch-action: none; user-select: none; -webkit-user-select: none;
}
.btl-energyzone .btl-orb-core { width: 32px !important; height: 32px !important; border: 1.5px solid rgba(255, 255, 255, 0.65) !important; }
.btl-energyzone .btl-orb-emoji { display: inline-flex; align-items: center; justify-content: center; }
.btl-energyzone .btl-orb-emoji .btl-el-svg { width: 17px; height: 17px; }
.btl-energyzone .btl-orb-label { font-size: 8px; font-weight: 800; color: var(--btl-muted); white-space: nowrap; line-height: 1.2; }
.btl-energyzone .btl-orb.is-ready .btl-orb-label { color: #7dd3fc; }
.btl-energyzone .btl-orb.is-armed .btl-orb-label { color: var(--btl-gold); }
.btl-energyzone .btl-orb.is-locked { opacity: 0.66; }
.btl-energyzone .btl-orb.is-locked .btl-orb-core { filter: grayscale(0.75); }
.btl-energyzone .btl-orb.is-locked .btl-orb-label { color: #fca5a5; }
.btl-orb-next { display: flex; flex-direction: column; align-items: center; gap: 1px; }
.btl-orb-next-core {
  width: 20px; height: 20px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
  background: radial-gradient(circle at 35% 30%, rgba(255, 255, 255, 0.55), rgba(var(--orb-rgb), 0.55) 55%, rgba(15, 23, 42, 0.95) 95%);
  border: 1px solid rgba(255, 255, 255, 0.4); box-shadow: 0 0 8px rgba(var(--orb-rgb), 0.45);
}
.btl-orb-next-core .btl-el-svg { width: 10px; height: 10px; }
.btl-orb-next em { font-style: normal; font-family: 'Barlow Condensed', 'Pretendard', sans-serif; font-size: 7px; font-weight: 800; letter-spacing: 0.06em; color: #94a3b8; line-height: 1; }

/* center field line + compact turn badge + live damage HUD pill + single-line log */
.btl-screen .btl-center {
  position: relative; display: flex; flex-direction: column; align-items: center; gap: 3px;
  padding: 3px 0 0 !important; background: none !important; border: none !important; border-radius: 0 !important;
  backdrop-filter: none; min-width: 0;
}
.btl-screen .btl-center::before, .btl-screen .btl-center::after { display: none !important; }
.btl-fieldline {
  display: block; width: 100%; height: 2px; border-radius: 99px;
  background: linear-gradient(90deg, transparent, rgba(125, 211, 252, 0.75) 20%, rgba(255, 226, 133, 0.95) 50%, rgba(248, 113, 113, 0.75) 80%, transparent);
  box-shadow: 0 0 10px rgba(255, 226, 133, 0.7), 0 0 22px rgba(125, 211, 252, 0.35);
}
.btl-center-head { display: flex; align-items: center; justify-content: center; gap: 5px; flex-wrap: wrap; min-width: 0; max-width: 100%; }
.btl-screen .btl-banner {
  min-height: 0; padding: 1px 10px !important; border-radius: 999px !important;
  font-family: 'Do Hyeon', 'Pretendard', sans-serif !important; font-size: 12.5px !important;
  letter-spacing: 0.02em !important; line-height: 1.45; display: inline-flex; align-items: center; gap: 5px;
  border: 1px solid rgba(255, 255, 255, 0.16);
}
.btl-screen .btl-banner b { font-weight: 400; }
.btl-screen .btl-banner.is-player { background: linear-gradient(90deg, rgba(14, 165, 233, 0.34), rgba(251, 191, 36, 0.26)) !important; border-color: rgba(125, 211, 252, 0.6) !important; color: #fef9c3 !important; }
.btl-screen .btl-banner.is-ai { background: linear-gradient(90deg, rgba(248, 113, 113, 0.34), rgba(120, 20, 30, 0.4)) !important; border-color: rgba(248, 113, 113, 0.6) !important; color: #fee2e2 !important; }
.btl-rulebadge {
  display: inline-flex; align-items: center; font-family: 'Pretendard', sans-serif;
  font-size: 9px; font-weight: 800; color: #1a1306; white-space: nowrap; line-height: 1.65;
  background: linear-gradient(135deg, #fde68a, #f59e0b); border-radius: 999px; padding: 0 7px;
  box-shadow: 0 0 10px rgba(251, 191, 36, 0.55);
}
.btl-screen .btl-center-row { display: flex; justify-content: center; width: 100%; min-width: 0; gap: 0; }
.btl-hudrow { display: flex; flex-wrap: nowrap; gap: 3px; align-items: center; justify-content: center; max-width: 100%; overflow: hidden; padding: 0 2px; }
.btl-hudchip { padding: 0 6px; font-size: 9px; line-height: 1.75; gap: 2px; }
.btl-hudchip b { font-size: 10.5px; }
.btl-screen .btl-log {
  display: block; flex: none; width: 100%; max-width: 100%; padding: 1px 8px; border-radius: 8px;
  background: rgba(4, 9, 20, 0.6); border: 1px solid rgba(255, 255, 255, 0.1); overflow: hidden; min-height: 15px;
}
.btl-screen .btl-logline { display: block; font-size: 9.5px; line-height: 1.5; color: #cbd5e1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.btl-screen .btl-logline:first-child { color: #f1f5f9; font-weight: 700; }

/* fanned hand tray (bottom) */
.btl-screen .btl-handwrap { min-width: 0; width: 100%; }
.btl-screen .btl-hand {
  display: flex; align-items: flex-start; gap: 4px !important; overflow-x: auto; overflow-y: hidden;
  padding: 8px 4px 10px !important; min-width: 0; width: 100%;
  justify-content: safe center !important; -webkit-overflow-scrolling: touch; scrollbar-width: none;
}
.btl-screen .btl-hand::-webkit-scrollbar { display: none; }
.btl-screen .btl-hand-empty { font-size: 11px; color: var(--btl-muted); padding: 16px 8px; text-align: center; width: 100%; }
.btl-screen .btl-hcard {
  position: relative; flex: 0 0 auto;
  height: var(--hand-h) !important; width: calc(var(--hand-h) * 63 / 88) !important;
  display: block; padding: 0 !important;
  border-radius: 10px !important;
  border: 1.5px solid rgba(255, 226, 133, 0.55) !important;
  background: #0b1324 !important;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.55) !important;
  overflow: hidden; cursor: pointer; color: inherit;
  transform: rotate(var(--rot, 0deg)) translateY(var(--dy, 0px));
  transform-origin: 50% 118%;
  transition: transform 0.16s cubic-bezier(0.2, 1.3, 0.4, 1), box-shadow 0.16s, border-color 0.16s;
  z-index: var(--z, 1);
}
.btl-screen .btl-hcard:hover, .btl-screen .btl-hcard:active {
  transform: translateY(-8px) rotate(0deg) scale(1.08) !important;
  z-index: 30;
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.65), 0 0 16px rgba(253, 224, 71, 0.55) !important;
}
.btl-screen .btl-hcard.is-playable {
  border-color: #ffe066 !important;
  box-shadow: 0 0 0 1px rgba(253, 224, 71, 0.55), 0 0 12px 2px rgba(251, 191, 36, 0.6), 0 4px 10px rgba(0, 0, 0, 0.5) !important;
}
.btl-screen .btl-hcard.is-dim { opacity: 0.56; filter: saturate(0.55) brightness(0.82); }
.btl-hcard-art {
  position: absolute !important; inset: 0 !important; display: block !important;
  width: 100% !important; height: 100% !important; flex: none !important;
  border: 0 !important; border-radius: 0 !important; background: #0d1629 !important; overflow: hidden !important;
}
.btl-hcard-art > svg:not(.tcg-art-fallback), .btl-hcard-art > img,
.btl-hcard-art svg.tcg-art-svg:not(.tcg-art-fallback), .btl-hcard-art img.tcg-art-img,
.btl-hcard-art .tcg-art-atlas-div {
  position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important;
  max-width: none !important; max-height: none !important; display: block !important; object-fit: cover !important;
}
.btl-hcard-shade { position: absolute; inset: 0; z-index: 1; pointer-events: none; background: linear-gradient(180deg, rgba(3, 8, 18, 0.58) 0%, rgba(3, 8, 18, 0) 30%, rgba(3, 8, 18, 0) 52%, rgba(3, 8, 18, 0.93) 100%); }
.btl-hcard-badge {
  position: absolute; top: 2px; right: 2px; z-index: 2; display: inline-flex; align-items: center; gap: 2px;
  height: 13px; padding: 0 3px; border-radius: 999px; background: rgba(6, 11, 24, 0.86);
  border: 1px solid rgba(255, 255, 255, 0.28);
  font-family: 'Barlow Condensed', 'Pretendard', sans-serif; font-size: 9px; font-weight: 800; color: #fff; line-height: 1;
}
.btl-hcard-badge b { font-size: 10px; color: #fecaca; }
.btl-hcard-badge .btl-el-svg { width: 9px; height: 9px; }
.btl-screen .btl-hcard-name {
  position: absolute; left: 0; right: 0; bottom: 11px; z-index: 2; margin: 0;
  padding: 0 3px; font-family: 'Do Hyeon', 'Pretendard', sans-serif !important;
  font-size: 9px !important; font-weight: 400 !important; line-height: 1.3;
  color: #fffdf5 !important; text-shadow: 0 1px 3px rgba(0, 0, 0, 0.92); text-align: center;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.btl-hcard-tag {
  position: absolute; left: 0; right: 0; bottom: 1px; z-index: 2; text-align: center;
  font-family: 'Pretendard', sans-serif; font-size: 7px; font-weight: 800; color: #fde68a;
  letter-spacing: 0.02em; line-height: 1.25;
}
.btl-hcard-dot {
  position: absolute; top: 3px; left: 3px; z-index: 3; width: 8px; height: 8px; border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #fff, #34d399 60%, #059669);
  box-shadow: 0 0 8px rgba(52, 211, 153, 0.95);
}

/* action bar (hint / pending prompt + end turn) */
.btl-screen .btl-actionbar { display: flex; align-items: center; gap: 6px; min-height: 36px; min-width: 0; }
.btl-screen .btl-hint { flex: 1; min-width: 0; font-size: 9.5px; line-height: 1.3; color: #e2e8f0; text-shadow: 0 1px 2px rgba(0, 0, 0, 0.85); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.btl-screen .btl-endturn {
  flex: 0 0 auto; min-height: 36px !important; min-width: 0; padding: 0 12px !important;
  font-size: 13px !important; border-radius: 11px !important;
  box-shadow: 0 3px 0 #0c4a6e, 0 5px 14px rgba(14, 165, 233, 0.4) !important;
}
.btl-screen .btl-endturn:active:not(:disabled) { transform: translateY(2px); box-shadow: 0 1px 0 #0c4a6e, 0 2px 8px rgba(14, 165, 233, 0.35) !important; }
.btl-screen .btl-pendingbar { flex: 1; min-width: 0; padding: 2px 2px 2px 8px; border-radius: 10px; font-size: 10px; }
.btl-screen .btl-pendingbar button { min-height: 30px; min-width: 44px; padding: 0 8px; font-size: 10.5px; border-radius: 8px; }

/* opponent hand count pill */
.btl-foe-hand {
  display: inline-flex; align-items: center; gap: 3px; flex: none;
  margin-left: 6px; padding: 2px 7px; border-radius: 999px;
  background: rgba(15, 23, 42, 0.85); border: 1px solid rgba(251, 191, 36, 0.55);
  font-family: 'Pretendard', sans-serif; font-size: 10.5px; font-weight: 800; color: #fde68a; line-height: 1.2;
}

/* opening setup basic monster picker & modal overlay */
.btl-overlay, .btl-setup-overlay, .btl-toss-overlay {
  position: fixed !important; inset: 0 !important; z-index: 9999 !important;
  display: flex; align-items: center; justify-content: center; padding: 16px;
  background: rgba(5, 8, 20, 0.82); backdrop-filter: blur(5px); -webkit-backdrop-filter: blur(5px);
}
.btl-setup-panel {
  width: min(350px, 100%); max-height: 82vh; overflow-y: auto;
  border-radius: 18px; padding: 16px 14px;
  background: linear-gradient(160deg, #162246 0%, #0b1024 100%);
  border: 2px solid #f7cf5f; box-shadow: 0 20px 54px rgba(0, 0, 0, 0.7);
  text-align: center; color: #fff8dc;
}
.btl-setup-title { font-family: 'Do Hyeon', 'Pretendard', sans-serif; font-size: 20px; color: #ffe285; margin-bottom: 4px; }
.btl-setup-sub { margin: 0 0 12px; font-size: 12px; line-height: 1.4; color: #cbd5e1; }
.btl-setup-grid { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
.btl-setup-card {
  width: 96px; padding: 6px; border-radius: 12px; cursor: pointer;
  border: 2px solid var(--sc-c, #f7cf5f);
  background: linear-gradient(180deg, #1b2852, #0d142c);
  color: #fff; display: flex; flex-direction: column; align-items: center; gap: 3px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45);
  transition: transform .12s;
}
.btl-setup-card:active { transform: scale(0.95); }
.btl-setup-art { position: relative; width: 100%; aspect-ratio: 4/3; border-radius: 8px; overflow: hidden; background: #070a15; display: block; }
.btl-setup-art > * { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.btl-setup-hp { font-size: 10px; font-weight: 900; color: #fecaca; }
.btl-setup-name { font-size: 11.5px; font-weight: 900; color: #fff8dc; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
.btl-setup-el { display: inline-flex; align-items: center; gap: 3px; font-size: 10px; color: #cbd5e1; font-weight: 700; }

/* coin toss first/second banner */
.btl-toss-panel {
  width: min(300px, 100%); border-radius: 20px; padding: 22px 16px; text-align: center;
  background: linear-gradient(160deg, #18234a 0%, #0b1024 100%);
  border: 2px solid #f7cf5f; box-shadow: 0 22px 60px rgba(0, 0, 0, 0.72);
}
.btl-toss-coin {
  width: 86px; height: 86px; margin: 0 auto 12px; border-radius: 50%;
  background: url('assets/coin.jpg') center/cover no-repeat;
  border: 3px solid #ffe488; box-shadow: 0 0 24px rgba(255, 216, 102, 0.55);
  animation: btlTossSpin 0.9s cubic-bezier(.22,1,.36,1) 1;
}
@keyframes btlTossSpin { 0% { transform: scale(.55) rotateY(0deg); } 50% { transform: scale(1.12) rotateY(540deg); } 100% { transform: scale(1) rotateY(720deg); } }
.btl-toss-result { font-family: 'Do Hyeon', 'Pretendard', sans-serif; font-size: 32px; letter-spacing: .04em; margin-bottom: 4px; }
.btl-toss-result.is-first { color: #fde047; }
.btl-toss-result.is-second { color: #7dd3fc; }
.btl-toss-sub { font-size: 12px; font-weight: 700; color: #dbeafe; line-height: 1.4; }
/* fallback svg는 이미지 로드 실패 시에만 보이도록 보호 (화폐둥·크라운·개별 이미지 가림 방지) */
.btl-screen svg.tcg-art-fallback[style*="display:none"],
.btl-screen svg.tcg-art-fallback[style*="display: none"],
.btl-overlay svg.tcg-art-fallback[style*="display:none"],
.btl-overlay svg.tcg-art-fallback[style*="display: none"] { display: none !important; }
/* v1.7.2: #topbar 우측 상단 빈 공간에 AI · 전적 · 연승 · 최고 배치 + AI 배틀 줄 우측 중간 크기 멀티 버튼 */
#topbar .topbar-inner { position: relative !important; }
.btl-topbar-badge {
  position: absolute; right: 12px; top: 8px; z-index: 4;
  display: flex; flex-direction: column; align-items: flex-end; gap: 5px;
  pointer-events: none; text-align: right; max-width: 60%;
}
.btl-tb-ai {
  display: inline-flex; align-items: center; justify-content: center;
  height: 36px; padding: 0 18px; border-radius: 999px;
  font-family: 'Do Hyeon','Pretendard',sans-serif; font-size: 19px; line-height: 1; letter-spacing: .05em;
  border: 2px solid #93c5fd; background: linear-gradient(180deg,#2563eb,#1d4ed8); color: #fff;
  box-shadow: 0 4px 14px rgba(37,99,235,.48);
}
.btl-tb-stats {
  font-size: 12.5px; line-height: 1.2; color: #e2e8f0; white-space: nowrap;
  padding: 4px 10px; border-radius: 999px;
  background: rgba(15,23,42,.86); border: 1px solid rgba(148,163,184,.34);
}
.btl-tb-stats b { color: #fff; font-weight: 800; }
.btl-tb-stats b.is-hot { color: #fbbf24; }
.btl-title-row {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  padding: 2px 2px 6px; margin-bottom: 2px;
}
.btl-compact-left { display: flex; align-items: center; gap: 7px; min-width: 0; }
.btl-compact-ico {
  width: 28px; height: 28px; border-radius: 9px; display: inline-flex; align-items: center; justify-content: center;
  background: rgba(245,217,136,.14); border: 1px solid rgba(245,217,136,.38); flex-shrink: 0;
}
.btl-compact-title { margin: 0; font-family: 'Do Hyeon','Pretendard',sans-serif; font-size: 20px; color: #f8fafc; letter-spacing: .01em; white-space: nowrap; }
.btl-multi-mid {
  margin-left: auto; flex-shrink: 0;
  display: inline-flex; align-items: center; justify-content: center; gap: 5px;
  height: 36px; padding: 0 16px; border-radius: 12px;
  border: 1.5px solid #fde68a; background: linear-gradient(180deg,#f59e0b,#d97706);
  color: #1f1302; font-family: 'Do Hyeon','Pretendard',sans-serif; font-size: 14px;
  box-shadow: 0 3px 0 #78350f; cursor: pointer; white-space: nowrap;
}
.btl-multi-mid:active { transform: translateY(1px); box-shadow: 0 2px 0 #78350f; }
.btl-opps-hint { font-size: 11px; font-weight: 600; color: #94a3b8; }
.btl-dp-overlay { background: rgba(5,10,22,.78) !important; backdrop-filter: blur(4px); }
.btl-dp-modal {
  width: min(94vw, 420px); max-height: 86vh; overflow-y: auto;
  border-radius: 20px; padding: 14px;
  background: linear-gradient(180deg,#111d36,#0b1326);
  border: 1.5px solid rgba(255,226,133,.5);
  box-shadow: 0 22px 60px rgba(0,0,0,.65);
  display: flex; flex-direction: column; gap: 10px;
}
.btl-dp-head { display: flex; align-items: center; gap: 10px; }
.btl-dp-oppinfo { flex: 1; min-width: 0; }
.btl-dp-oppname { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-family: 'Do Hyeon','Pretendard',sans-serif; font-size: 18px; color: #fff; }
.btl-dp-oppsub { font-size: 12px; color: #cbd5e1; margin-top: 2px; }
.btl-dp-close {
  width: 32px; height: 32px; border-radius: 999px; flex-shrink: 0;
  border: 1px solid rgba(255,255,255,.22); background: rgba(255,255,255,.08);
  color: #e2e8f0; font-size: 20px; line-height: 1; cursor: pointer;
}
.btl-dp-body { display: flex; flex-direction: column; gap: 8px; }
.btl-dp-step { font-size: 12.5px; font-weight: 800; color: #fde68a; }
.btl-dp-slots-title { font-size: 11.5px; font-weight: 700; color: #94a3b8; margin-top: 2px; }
.btl-dp-slots { display: flex; flex-direction: column; gap: 6px; max-height: 228px; overflow-y: auto; padding-right: 2px; }
.btl-dp-slot {
  display: flex; align-items: center; gap: 7px; padding: 6px 7px; border-radius: 12px; text-align: left;
  border: 1px solid rgba(148,163,184,.3); background: rgba(30,41,59,.78); color: #f1f5f9;
}
.btl-dp-slot.is-editing { border-color: #fde68a; background: rgba(30,41,59,.95); }
.btl-dp-slot.is-confirm { border-color: rgba(248,113,113,.7); background: rgba(69,26,32,.8); }
.btl-dp-slot-main {
  flex: 1; min-width: 0; display: flex; align-items: center; gap: 7px; padding: 2px;
  border: 0; background: transparent; color: inherit; text-align: left; cursor: pointer; font: inherit;
}
.btl-dp-slot-main:active { transform: scale(.98); }
.btl-dp-slot-art {
  flex: 0 0 34px; width: 34px; height: 34px; border-radius: 9px; overflow: hidden; display: grid; place-items: center;
  background: radial-gradient(circle at 30% 25%, rgba(255,255,255,.16), rgba(11,16,32,.7)); border: 1px solid rgba(255,255,255,.16);
}
.btl-dp-slot-art svg, .btl-dp-slot-art img, .btl-dp-slot-art span { width: 100%; height: 100%; display: block; object-fit: cover; }
.btl-dp-slot-body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.btl-dp-slot-name { font-size: 12.5px; font-weight: 800; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.btl-dp-slot-sub { font-size: 10.5px; color: #94a3b8; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.btl-dp-slot-acts { display: flex; gap: 4px; flex-shrink: 0; }
.btl-dp-mini {
  min-height: 34px; padding: 0 8px; border-radius: 9px; font-size: 11px; font-weight: 800; cursor: pointer;
  border: 1px solid rgba(148,163,184,.4); background: rgba(15,23,42,.75); color: #e2e8f0; white-space: nowrap;
}
.btl-dp-mini:active { transform: scale(.95); }
.btl-dp-mini.is-danger { border-color: rgba(248,113,113,.55); color: #fca5a5; background: rgba(127,29,29,.35); }
.btl-dp-mini.is-save { border-color: rgba(253,224,71,.7); color: #1b1304; background: linear-gradient(180deg,#fde68a,#fbbf24); }
.btl-dp-rename-input {
  width: 100%; min-width: 0; height: 32px; padding: 0 8px; border-radius: 8px; font: inherit; font-size: 12.5px; font-weight: 800;
  color: #f8fafc; background: rgba(8,13,28,.9); border: 1px solid rgba(253,224,71,.6); outline: none;
}
.btl-dp-rename-input:focus { border-color: #fde68a; box-shadow: 0 0 0 2px rgba(253,224,71,.25); }
.btl-dp-empty { margin: 2px 0; font-size: 11.5px; color: #94a3b8; line-height: 1.4; }
.btl-dp-start { margin-top: 2px; }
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
  function render(container) {
    if (!container) return;
    injectStyle();
    S.container = container;
    try { container.innerHTML = ''; } catch (e) {}
    var root = document.createElement('div');
    root.className = 'btl-root';
    try {
      root.addEventListener('click', onRootClick);
      root.addEventListener('keydown', onRootKeyDown);
      root.addEventListener('pointerdown', onPointerDown);
      root.addEventListener('contextmenu', function (ev) {
        var t = closestAct(ev && ev.target);
        if (t && (t.getAttribute('data-act') === 'hand' || t.getAttribute('data-act') === 'tile')) {
          ev.preventDefault();
        }
      });
    } catch (e) {}
    container.appendChild(root);
    S.root = root;

    if (!window._btlTopbarObs) {
      window._btlTopbarObs = new MutationObserver(function () {
        var inside = !!(S.root && document.body.contains(S.root));
        syncTopbarBadge(inside && S.screen === 'lobby', readStats());
      });
      var m = document.getElementById('main');
      if (m) window._btlTopbarObs.observe(m, { childList: true });
    }

    // A finished battle stays on its result screen only until the player leaves the tab.
    if (S.screen === 'result') { S.screen = 'lobby'; S.result = null; S.B = null; }
    if (S.screen === 'battle' && S.B && S.B.over) { S.screen = 'lobby'; S.B = null; }
    paint();
  }

  GameTabs.battle = { render: render };

  /* Optional debug hooks (harmless in production, handy for QA) */
  window.EPBattleDebug = {
    state: function () { return S; },
    startWith: function (aiId) { S.selectedAI = aiId || S.selectedAI; startBattleFlow(); },
    finish: function (won, reason) { endBattle(!!won, reason || '디버그'); },
    aiDeck: function (aiId) {
      var opps = getOpponents();
      for (var i = 0; i < opps.length; i++) if (opps[i].id === aiId) return buildAIDeck(opps[i]);
      return [];
    },
    slots: function () { return readDeckSlots(); },
    renameSlot: function (slot, name) { return renameDeckSlot(slot, name); },
    deleteSlot: function (slot) { return deleteDeckSlot(slot); },
    aiRecord: function (aiId) { return aiRecordFor(aiId); },
    bumpRecord: bumpAIRecord,
    rematch: rematchSameDeck,
    lobbyHTML: lobbyHTML,
    resultHTML: resultHTML
  };
})();
