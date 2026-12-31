/* ============================================================================
 * 엘레멘트 포켓 (Element Pocket) — state.js
 * Part 1: 게임 상태 · localStorage 저장 · 가챠/강화/덱/미션/배틀 기록 코어
 * ----------------------------------------------------------------------------
 * 순수 오프라인 스크립트 (cards.js 다음에 로드)
 *   <script src="cards.js"></script>
 *   <script src="state.js"></script>   →  window.GameState
 *
 * 저장소: localStorage 를 항목별로 분리한 8개 키 (ep_ 접두사)
 *   ep_collection : { [cardId]: 보유수량 }        (중복 보유 가능 · 강화에 같은 카드 1장 소모)
 *   ep_levels     : { [cardId]: 레벨(1~5) }
 *   ep_deck       : [cardId, ...] (정확히 20장, 같은 카드 최대 2장)
 *   ep_currency   : { coins, tickets }
 *   ep_pity       : { count }  (팩 뽑기 횟수. 10번째 팩마다 SR/UR 확정 후 0으로 초기화)
 *   ep_stats      : { battles, wins, losses, streak, bestStreak, totalRewards,
 *                     byOpponent: { rookie|tactician|ace|champion: {wins,losses} },
 *                     defeated: [aiId...], lastBattle: {aiId,won,at,rewards}|null }
 *   ep_missions   : { date:'YYYY-MM-DD', progress:{...}, claimed:{...} } (매일 자동 초기화)
 *   ep_energy     : 'fire' | 'water' | 'grass' | 'lightning'
 *
 * 원칙: 로드 시 이미 저장된 값은 절대 덮어쓰지 않고, 키가 없을 때만 기본값을 저장합니다.
 *
 * 주요 API (window.GameState)
 *   init(), getSnapshot(), onChange(fn) -> unsubscribe
 *   getCount(id), getLevel(id), getUniqueOwnedCount(), getTotalCardCount(), getCardById(id)
 *   getCardStats(cardOrId) -> { hp, attacks }   (레벨 1 초과마다 HP +10, 기술 데미지 +5)
 *   getUpgradeCost(id) -> { level, maxLevel, coins, dupeNeeded, canUpgrade, reason, ... }
 *   upgradeCard(id) -> { ok, reason, newLevel, ... }
 *   getCurrency() -> {coins,tickets}, addCurrency(delta) -> currency, spendCurrency(delta) -> {ok,reason,currency}
 *   getPity() -> { count, limit, remaining }
 *   openPack(useTicket) -> { ok, reason, cards:[{card,isNew}], pityCount, guaranteedHit, ... }
 *   reduceCard(cardId, qty) -> { ok, reason, count, removed }  (중복 카드 환전용 · 최소 1장 유지)
 *   getDeck(), setDeck(cardIds) -> {ok,reason,...}, autoBuildDeck(preferredElement) -> {ok,deck,...},
 *   validateDeck(cardIds) -> {valid, errors, reason, total, basicCount}
 *   getEnergyType(), setEnergyType(el) -> {ok,energyType,...}
 *   getStats(), recordBattle(aiId, won, rewards) -> {ok, ...}  (승리 시 rewards 재화 지급 + win_battle 미션)
 *   getMissions() -> [{id,title,desc,emoji,target,progress,completed,claimed,claimable,reward}]
 *   claimMission(id) -> {ok,reason,reward,...}, incrementMission(id, amount)
 *   resetAll() -> 초기 상태로 되돌림
 * ========================================================================== */

(function () {
  'use strict';

  /* --------------------------------------------------------------------------
   * 설정 (cards.js 의 GAME_CONFIG 를 우선 사용, 없으면 폴백)
   * ------------------------------------------------------------------------ */
  var CFG = (typeof window !== 'undefined' && window.GAME_CONFIG) || {};

  function num(v, fb) {
    var n = Number(v);
    return (typeof n === 'number' && isFinite(n)) ? n : fb;
  }

  function fail(reason) {
    return { ok: false, reason: reason || '요청을 처리하지 못했습니다.', error: reason || '요청을 처리하지 못했습니다.' };
  }

  var PITY_LIMIT = num(CFG.PITY_LIMIT, 10);
  var MAX_LEVEL = num(CFG.MAX_LEVEL, 5);
  var PACK_COST_COINS = num(CFG.PACK_COST_COINS, 100);
  var PACK_SIZE = num(CFG.PACK_SIZE, 5);
  var DECK_SIZE = num(CFG.DECK_SIZE, 20);
  var MAX_COPIES = num(CFG.MAX_COPIES, 2);

  var FALLBACK_ELEMENTS = {
    fire: { id: 'fire' }, water: { id: 'water' }, grass: { id: 'grass' },
    lightning: { id: 'lightning' }, colorless: { id: 'colorless' }
  };
  var FALLBACK_RARITIES = {
    C: { id: 'C', packWeight: 62 },
    R: { id: 'R', packWeight: 24 },
    SR: { id: 'SR', packWeight: 10 },
    UR: { id: 'UR', packWeight: 4 },
    CROWN: { id: 'CROWN', packWeight: 0.05 }
  };
  var FALLBACK_MISSIONS = [
    { id: 'open_pack', title: '팩 1회 열기', target: 1, reward: { coins: 60, tickets: 0 } },
    { id: 'win_battle', title: '배틀 1승 달성', target: 1, reward: { coins: 120, tickets: 1 } },
    { id: 'upgrade_card', title: '카드 1회 강화', target: 1, reward: { coins: 80, tickets: 0 } }
  ];
  var FALLBACK_OPPONENTS = [
    { id: 'rookie' }, { id: 'tactician' }, { id: 'ace' }, { id: 'champion' }
  ];

  function elements() { return CFG.ELEMENTS || FALLBACK_ELEMENTS; }
  function rarities() { return CFG.RARITIES || FALLBACK_RARITIES; }
  function missionDefs() { return (CFG.DAILY_MISSIONS && CFG.DAILY_MISSIONS.length ? CFG.DAILY_MISSIONS : FALLBACK_MISSIONS); }
  function opponentDefs() { return (CFG.AI_OPPONENTS && CFG.AI_OPPONENTS.length ? CFG.AI_OPPONENTS : FALLBACK_OPPONENTS); }
  function cardList() {
    if (typeof window !== 'undefined' && Array.isArray(window.CARDS)) return window.CARDS;
    return [];
  }
  function energyTypes() {
    var els = elements();
    var out = [];
    for (var k in els) {
      if (Object.prototype.hasOwnProperty.call(els, k) && k !== 'colorless' && els[k] && els[k].weakTo !== null) out.push(k);
    }
    if (!out.length) out = ['fire', 'water', 'grass', 'lightning'];
    return out;
  }

  /* --------------------------------------------------------------------------
   * 저장소 래퍼 (localStorage 불가 시 메모리 폴백)
   * ------------------------------------------------------------------------ */
  var KEYS = {
    collection: 'ep_collection',
    levels: 'ep_levels',
    deck: 'ep_deck',
    currency: 'ep_currency',
    pity: 'ep_pity',
    stats: 'ep_stats',
    missions: 'ep_missions',
    energy: 'ep_energy'
  };
  var ALL_KEYS = [KEYS.collection, KEYS.levels, KEYS.deck, KEYS.currency, KEYS.pity, KEYS.stats, KEYS.missions, KEYS.energy];

  var mem = {};
  var syncReady = false;
  var syncTimer = null;
  var SYNC_ENABLED = (typeof fetch === 'function');
  // 오프라인/단독 실행(APK) 지원: 서버(api/save)가 없거나 실패하면 localStorage 를 영구 저장소로 사용
  var localRead = true;

  function localGet(key) {
    try { return (typeof localStorage !== 'undefined' && localStorage) ? localStorage.getItem(key) : null; } catch (e) { return null; }
  }
  function localSet(key, raw) {
    try { if (typeof localStorage !== 'undefined' && localStorage) localStorage.setItem(key, raw); } catch (e) {}
  }
  function localRemove(key) {
    try { if (typeof localStorage !== 'undefined' && localStorage) localStorage.removeItem(key); } catch (e) {}
  }

  function pushUserSave() {
    if (!SYNC_ENABLED || !syncReady) return;
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(function () {
      syncTimer = null;
      try {
        var payload = {};
        for (var i = 0; i < ALL_KEYS.length; i++) {
          var k = ALL_KEYS[i];
          if (Object.prototype.hasOwnProperty.call(mem, k)) payload[k] = mem[k];
        }
        fetch('api/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: payload })
        }).catch(function () {});
      } catch (e) {}
    }, 220);
  }

  function storageAvailable() {
    try {
      return (typeof localStorage !== 'undefined' && localStorage && typeof localStorage.getItem === 'function');
    } catch (e) { return false; }
  }

  function storageGet(key) {
    // 사용자별 서버 저장소(mem)를 우선 읽고,
    // 서버 미연결(APK·오프라인)이면 localStorage 백업에서 읽는다.
    if (Object.prototype.hasOwnProperty.call(mem, key)) return mem[key];
    if (localRead) return localGet(key);
    return null;
  }

  function storageSet(key, rawString) {
    mem[key] = rawString;
    localSet(key, rawString); // 오프라인/APK 에서도 남도록 항상 로컬 백업
    pushUserSave();
  }

  function storageRemove(key) {
    delete mem[key];
    localRemove(key);
    pushUserSave();
  }

  // 부팅 시 X-User 별 개인 저장 데이터 로드 (최초 1회 기존 localStorage 마이그레이션)
  // · 서버(api/save)가 응답하면 서버 저장본을 우선 사용
  // · 서버가 없거나 실패하면(APK 단독 실행) localStorage 영구 저장 모드로 계속 동작
  function bootUserSave() {
    if (!SYNC_ENABLED) { syncReady = true; return; }
    fetch('api/save', { method: 'GET' }).then(function (r) {
      if (!r || !r.ok) throw new Error('HTTP ' + (r && r.status));
      return r.json();
    }).then(function (res) {
      if (!res || !res.ok) { syncReady = true; return; }
      localRead = false; // 서버 연결 확인 → 서버 데이터만 신뢰
      var data = res.data || {};
      if (res.hasSave && Object.keys(data).length > 0) {
        mem = {};
        for (var k in data) {
          if (Object.prototype.hasOwnProperty.call(data, k)) mem[k] = String(data[k]);
        }
        // 서버 저장본을 로컬 백업에도 반영
        for (var m = 0; m < ALL_KEYS.length; m++) {
          var ak0 = ALL_KEYS[m];
          if (Object.prototype.hasOwnProperty.call(mem, ak0)) localSet(ak0, mem[ak0]);
          else localRemove(ak0);
        }
        syncReady = true;
        // 서버 DB에서 불러온 실제 계정 데이터로 메모리 상태·화면 즉시 갱신!
        state = null;
        initialized = false;
        if (typeof init === 'function') { try { init(); } catch (e) {} }
        try { notify('user_sync'); } catch (e) {}
        if (window.GameApp && typeof window.GameApp.refreshAll === 'function') { try { window.GameApp.refreshAll(); } catch (e) {} }
        return;
      }
      if (res.isFirstEver && storageAvailable()) {
        // 기존 owner 의 진행 데이터를 단 1회 개인 DB로 이관
        var migrated = {};
        var found = 0;
        for (var i = 0; i < ALL_KEYS.length; i++) {
          var ak = ALL_KEYS[i];
          try {
            var lv = localStorage.getItem(ak);
            if (lv !== null) { migrated[ak] = lv; found++; }
          } catch (e) {}
        }
        if (found > 0) {
          mem = migrated;
          syncReady = true;
          pushUserSave();
          try { notify('user_sync'); } catch (e) {}
          return;
        }
      }
      // 신규 친구 유저: 완전 독립 스타터 데이터 생성 후 개인 DB에 저장
      mem = {};
      for (var c = 0; c < ALL_KEYS.length; c++) localRemove(ALL_KEYS[c]);
      syncReady = true;
      state = null;
      initialized = false;
      if (typeof init === 'function') { try { init(); } catch (e) {} }
      pushUserSave();
      try { notify('user_sync'); } catch (e) {}
    }).catch(function () {
      // 서버 저장소 없음/오프라인 → 네트워크 동기화 끄고 localStorage 저장만 사용
      SYNC_ENABLED = false;
      syncReady = true;
    });
  }
  setTimeout(bootUserSave, 0);

  function clone(v) {
    if (v === undefined) return undefined;
    return JSON.parse(JSON.stringify(v));
  }

  /* --------------------------------------------------------------------------
   * 기본값 (첫 실행 시 부족하지 않게 넉넉한 스타터)
   * ------------------------------------------------------------------------ */
  var UNLIMITED_COINS = true;
  var INFINITE_COINS_VALUE = 9999999;

  function defaultCurrency() {
    return { coins: UNLIMITED_COINS ? INFINITE_COINS_VALUE : 500, tickets: 3 };
  }

  // 스타터 보유 카드 13종 20장 (기본 몬스터 8장 + 1진화 2장 + 트레이너 10장)
  function defaultCollection() {
    return {
      fire_ember: 2,
      water_droppie: 2,
      grass_sproutle: 2,
      lightning_sparkle: 2,
      fire_blazecat: 1,
      water_aquapaw: 1,
      trainer_monsterball: 2,
      trainer_potion: 2,
      trainer_researcher_note: 2,
      trainer_energy_booster: 1,
      trainer_super_potion: 1,
      trainer_switch: 1,
      trainer_lucky_charm: 1
    };
  }

  // 첫 실행부터 바로 배틀이 가능한 유효한 20장 스타터 덱 (보유 목록과 동일 구성)
  function defaultDeck() {
    return [
      'fire_ember', 'fire_ember',
      'water_droppie', 'water_droppie',
      'grass_sproutle', 'grass_sproutle',
      'lightning_sparkle', 'lightning_sparkle',
      'fire_blazecat',
      'water_aquapaw',
      'trainer_monsterball', 'trainer_monsterball',
      'trainer_potion', 'trainer_potion',
      'trainer_researcher_note', 'trainer_researcher_note',
      'trainer_energy_booster',
      'trainer_super_potion',
      'trainer_switch',
      'trainer_lucky_charm'
    ];
  }

  function defaultStats() {
    var by = {};
    var ops = opponentDefs();
    for (var i = 0; i < ops.length; i++) by[ops[i].id] = { wins: 0, losses: 0 };
    return {
      battles: 0,
      wins: 0,
      losses: 0,
      streak: 0,
      bestStreak: 0,
      totalRewards: { coins: 0, tickets: 0 },
      byOpponent: by,
      defeated: [],
      lastBattle: null
    };
  }

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }

  function todayStr() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function defaultMissions() {
    var defs = missionDefs();
    var progress = {};
    var claimed = {};
    for (var i = 0; i < defs.length; i++) {
      progress[defs[i].id] = 0;
      claimed[defs[i].id] = false;
    }
    return { date: todayStr(), progress: progress, claimed: claimed };
  }

  /* --------------------------------------------------------------------------
   * 정규화 (저장값을 읽어 안전하게 보정 — 로드 시 저장소에 다시 쓰지 않음)
   * ------------------------------------------------------------------------ */
  function normalizeCollection(o) {
    var out = {};
    if (o && typeof o === 'object' && !Array.isArray(o)) {
      Object.keys(o).forEach(function (k) {
        var n = Math.floor(num(o[k], 0));
        if (n > 0) out[k] = n;
      });
    }
    return out;
  }

  function normalizeLevels(o) {
    var out = {};
    if (o && typeof o === 'object' && !Array.isArray(o)) {
      Object.keys(o).forEach(function (k) {
        var n = Math.floor(num(o[k], 1));
        if (n >= 1) out[k] = Math.max(1, Math.min(MAX_LEVEL, n));
      });
    }
    return out;
  }

  function normalizeDeck(arr) {
    if (!Array.isArray(arr)) return defaultDeck();
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      if (typeof arr[i] === 'string') out.push(arr[i]);
    }
    return out;
  }

  function normalizeCurrency(o) {
    var d = defaultCurrency();
    if (!o || typeof o !== 'object') return d;
    return {
      coins: UNLIMITED_COINS ? INFINITE_COINS_VALUE : Math.max(0, Math.floor(num(o.coins, d.coins))),
      tickets: Math.max(0, Math.floor(num(o.tickets, d.tickets)))
    };
  }

  function normalizePity(o) {
    var count = 0;
    if (typeof o === 'number') count = o;
    else if (o && typeof o === 'object') count = num(o.count, 0);
    count = Math.max(0, Math.min(PITY_LIMIT - 1, Math.floor(count)));
    return { count: count };
  }

  function normalizeStats(o) {
    var d = defaultStats();
    if (!o || typeof o !== 'object') return d;
    d.battles = Math.max(0, Math.floor(num(o.battles, 0)));
    d.wins = Math.max(0, Math.floor(num(o.wins, 0)));
    d.losses = Math.max(0, Math.floor(num(o.losses, 0)));
    d.streak = Math.max(0, Math.floor(num(o.streak, 0)));
    d.bestStreak = Math.max(d.streak, Math.floor(num(o.bestStreak, 0)));
    var tr = (o.totalRewards && typeof o.totalRewards === 'object') ? o.totalRewards : {};
    d.totalRewards = {
      coins: Math.max(0, Math.floor(num(tr.coins, 0))),
      tickets: Math.max(0, Math.floor(num(tr.tickets, 0)))
    };
    if (o.byOpponent && typeof o.byOpponent === 'object') {
      Object.keys(o.byOpponent).forEach(function (k) {
        var rec = o.byOpponent[k] || {};
        d.byOpponent[k] = {
          wins: Math.max(0, Math.floor(num(rec.wins, 0))),
          losses: Math.max(0, Math.floor(num(rec.losses, 0)))
        };
      });
    }
    if (Array.isArray(o.defeated)) {
      var seen = {};
      for (var i = 0; i < o.defeated.length; i++) {
        var id = o.defeated[i];
        if (typeof id === 'string' && !seen[id]) { seen[id] = true; d.defeated.push(id); }
      }
    }
    if (o.lastBattle && typeof o.lastBattle === 'object') {
      d.lastBattle = {
        aiId: o.lastBattle.aiId || null,
        won: !!o.lastBattle.won,
        at: num(o.lastBattle.at, 0),
        rewards: o.lastBattle.rewards && typeof o.lastBattle.rewards === 'object' ? {
          coins: Math.max(0, Math.floor(num(o.lastBattle.rewards.coins, 0))),
          tickets: Math.max(0, Math.floor(num(o.lastBattle.rewards.tickets, 0)))
        } : { coins: 0, tickets: 0 }
      };
    }
    return d;
  }

  function normalizeMissions(o) {
    var today = todayStr();
    var defs = missionDefs();
    // 저장값이 없거나 날짜가 지났으면 오늘자 기본값
    if (!o || typeof o !== 'object' || o.date !== today) {
      return { data: defaultMissions(), rolled: true };
    }
    var progress = (o.progress && typeof o.progress === 'object') ? o.progress : {};
    var claimed = (o.claimed && typeof o.claimed === 'object') ? o.claimed : {};
    var out = { date: today, progress: {}, claimed: {} };
    for (var i = 0; i < defs.length; i++) {
      var m = defs[i];
      out.progress[m.id] = Math.max(0, Math.min(m.target, Math.floor(num(progress[m.id], 0))));
      out.claimed[m.id] = !!claimed[m.id];
    }
    return { data: out, rolled: false };
  }

  function normalizeEnergy(o) {
    var types = energyTypes();
    var v = (typeof o === 'string') ? o : (o && typeof o === 'object' && typeof o.type === 'string' ? o.type : null);
    if (v && types.indexOf(v) !== -1) return v;
    return types.indexOf('fire') !== -1 ? 'fire' : types[0];
  }

  /* --------------------------------------------------------------------------
   * 내부 상태 & 초기화
   * ------------------------------------------------------------------------ */
  var state = null;
  var initialized = false;
  var listeners = [];

  function loadOrInit(key, makeDefault, normalize) {
    var raw = storageGet(key);
    if (raw === null) {
      // 키가 없을 때만 기본값을 써 넣는다.
      var dv = makeDefault();
      storageSet(key, JSON.stringify(dv));
      return normalize(dv);
    }
    var parsed;
    try { parsed = JSON.parse(raw); } catch (e) { parsed = undefined; }
    if (parsed === undefined || parsed === null) {
      // 기존 저장값은 건드리지 않고, 이번 세션은 기본값으로 동작
      return normalize(makeDefault());
    }
    return normalize(parsed);
  }

  function init() {
    if (initialized) return getSnapshot();

    state = {
      collection: loadOrInit(KEYS.collection, defaultCollection, normalizeCollection),
      levels: loadOrInit(KEYS.levels, function () { return {}; }, normalizeLevels),
      deck: loadOrInit(KEYS.deck, defaultDeck, normalizeDeck),
      currency: loadOrInit(KEYS.currency, defaultCurrency, normalizeCurrency),
      pity: loadOrInit(KEYS.pity, function () { return { count: 0 }; }, normalizePity),
      stats: loadOrInit(KEYS.stats, defaultStats, normalizeStats),
      missions: null,
      energy: loadOrInit(KEYS.energy, function () { return 'fire'; }, normalizeEnergy)
    };

    // 미션: 키가 없으면 기본값 기록, 날짜가 지난 값이면 오늘자로 초기화
    var rawMissions = storageGet(KEYS.missions);
    if (rawMissions === null) {
      state.missions = defaultMissions();
      storageSet(KEYS.missions, JSON.stringify(state.missions));
    } else {
      var parsedM = null;
      try { parsedM = JSON.parse(rawMissions); } catch (e) { parsedM = null; }
      var nm = normalizeMissions(parsedM);
      state.missions = nm.data;
      if (nm.rolled) storageSet(KEYS.missions, JSON.stringify(state.missions));
    }

    // 대상 상대 목록 보정 (새 상대 추가 대비)
    var ops = opponentDefs();
    for (var i = 0; i < ops.length; i++) {
      if (!state.stats.byOpponent[ops[i].id]) state.stats.byOpponent[ops[i].id] = { wins: 0, losses: 0 };
    }

    initialized = true;
    return getSnapshot();
  }

  function ensureInit() {
    if (!initialized) init();
  }

  function save(parts) {
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (p === 'collection') storageSet(KEYS.collection, JSON.stringify(state.collection));
      else if (p === 'levels') storageSet(KEYS.levels, JSON.stringify(state.levels));
      else if (p === 'deck') storageSet(KEYS.deck, JSON.stringify(state.deck));
      else if (p === 'currency') storageSet(KEYS.currency, JSON.stringify(state.currency));
      else if (p === 'pity') storageSet(KEYS.pity, JSON.stringify(state.pity));
      else if (p === 'stats') storageSet(KEYS.stats, JSON.stringify(state.stats));
      else if (p === 'missions') storageSet(KEYS.missions, JSON.stringify(state.missions));
      else if (p === 'energy') storageSet(KEYS.energy, JSON.stringify(state.energy));
      else if (ALL_KEYS.indexOf(p) !== -1) { /* raw key */ storageSet(p, JSON.stringify(undefined)); }
    }
  }

  function notify(reason) {
    if (!listeners.length) return;
    var snap;
    try { snap = getSnapshot(); } catch (e) { snap = null; }
    var copy = listeners.slice();
    for (var i = 0; i < copy.length; i++) {
      try { copy[i](snap, reason || 'change'); } catch (e) {
        if (typeof console !== 'undefined' && console.error) console.error('[GameState] onChange listener error:', e);
      }
    }
  }

  /* --------------------------------------------------------------------------
   * 조회 helper
   * ------------------------------------------------------------------------ */
  function getCardById(cardId) {
    var list = cardList();
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === cardId) return list[i];
    }
    return null;
  }

  function getCount(cardId) {
    ensureInit();
    return state.collection[cardId] || 0;
  }

  function getLevel(cardId) {
    ensureInit();
    return state.levels[cardId] || 1;
  }

  function getUniqueOwnedCount() {
    ensureInit();
    var list = cardList();
    if (!list.length) {
      var n = 0;
      Object.keys(state.collection).forEach(function (k) { if (state.collection[k] > 0) n++; });
      return n;
    }
    var known = {};
    for (var i = 0; i < list.length; i++) known[list[i].id] = true;
    var c = 0;
    Object.keys(state.collection).forEach(function (k) {
      if (state.collection[k] > 0 && known[k]) c++;
    });
    return c;
  }

  function getTotalCardCount() {
    ensureInit();
    var list = cardList();
    var known = null;
    if (list.length) {
      known = {};
      for (var i = 0; i < list.length; i++) known[list[i].id] = true;
    }
    var total = 0;
    Object.keys(state.collection).forEach(function (k) {
      if (!known || known[k]) total += state.collection[k];
    });
    return total;
  }

  function getCardStats(cardOrId) {
    ensureInit();
    var card = (typeof cardOrId === 'string') ? getCardById(cardOrId) : cardOrId;
    if (!card || card.kind !== 'monster') return { hp: null, attacks: [] };
    var lv = getLevel(card.id);
    var bonus = Math.max(0, lv - 1);
    var attacks = [];
    if (Array.isArray(card.attacks)) {
      for (var i = 0; i < card.attacks.length; i++) {
        var a = card.attacks[i];
        attacks.push({
          name: a.name,
          cost: Array.isArray(a.cost) ? a.cost.slice() : [],
          damage: typeof a.damage === 'number' ? a.damage + bonus * 5 : a.damage,
          effect: a.effect || null
        });
      }
    }
    var hp = (typeof card.hp === 'number') ? card.hp + bonus * 10 : null;
    return { hp: hp, attacks: attacks };
  }

  /* --------------------------------------------------------------------------
   * 재화
   * ------------------------------------------------------------------------ */
  function getCurrency() {
    ensureInit();
    if (UNLIMITED_COINS && state.currency.coins !== INFINITE_COINS_VALUE) {
      state.currency.coins = INFINITE_COINS_VALUE;
    }
    return clone(state.currency);
  }

  function addCurrency(delta) {
    ensureInit();
    if (delta && typeof delta === 'object') {
      var keys = ['coins', 'tickets'];
      for (var i = 0; i < keys.length; i++) {
        var v = Math.floor(num(delta[keys[i]], 0));
        if (keys[i] === 'coins' && UNLIMITED_COINS) {
          state.currency.coins = INFINITE_COINS_VALUE;
        } else if (v !== 0) {
          state.currency[keys[i]] = Math.max(0, state.currency[keys[i]] + v);
        }
      }
      save(['currency']);
      notify('currency');
    }
    return getCurrency();
  }

  function spendCurrency(delta) {
    ensureInit();
    if (UNLIMITED_COINS) state.currency.coins = INFINITE_COINS_VALUE;
    var labels = { coins: '코인', tickets: '티켓' };
    var keys = ['coins', 'tickets'];
    var need = {};
    var any = false;
    if (delta && typeof delta === 'object') {
      for (var i = 0; i < keys.length; i++) {
        var v = Math.floor(num(delta[keys[i]], 0));
        if (v > 0) { need[keys[i]] = v; any = true; }
      }
    }
    if (!any) return { ok: false, reason: '차감할 금액이 없습니다.', currency: getCurrency() };
    for (var j = 0; j < keys.length; j++) {
      var k = keys[j];
      if (k === 'coins' && UNLIMITED_COINS) continue;
      if (need[k] && state.currency[k] < need[k]) {
        return { ok: false, reason: labels[k] + '이(가) 부족합니다.', currency: getCurrency() };
      }
    }
    for (var j2 = 0; j2 < keys.length; j2++) {
      var k2 = keys[j2];
      if (k2 === 'coins' && UNLIMITED_COINS) continue;
      if (need[k2]) state.currency[k2] -= need[k2];
    }
    if (UNLIMITED_COINS) state.currency.coins = INFINITE_COINS_VALUE;
    save(['currency']);
    notify('currency');
    return { ok: true, reason: null, currency: getCurrency() };
  }

  function addCard(cardId, qty) {
    ensureInit();
    var card = getCardById(cardId);
    if (!card) return fail('존재하지 않는 카드입니다.');
    var n = Math.max(1, Math.floor(num(qty, 1)));
    var prev = state.collection[cardId] || 0;
    state.collection[cardId] = prev + n;
    save(['collection']);
    notify('collection');
    return { ok: true, reason: null, cardId: cardId, count: state.collection[cardId] };
  }

  /* --------------------------------------------------------------------------
   * 카드 강화 (v1.2 전면 개편: 중복 카드 합성)
   *   · 모든 레벨업: 100코인 + 같은 중복 카드 1장 소모 (예: 오만둥 2장 → 오만둥 Lv.2 1장)
   * ------------------------------------------------------------------------ */
  var UPGRADE_COIN_COST = 100;
  var UPGRADE_COSTS = {
    1: { coins: 100 },
    2: { coins: 100 },
    3: { coins: 100 },
    4: { coins: 100 }
  };

  function getUpgradeCost(cardId) {
    ensureInit();
    var card = getCardById(cardId);
    var level = getLevel(cardId);
    var maxLevel = MAX_LEVEL;

    if (!card) {
      return {
        level: level, maxLevel: maxLevel, coins: 0, dupeNeeded: 0, dupeOwned: 0, owned: 0,
        canUpgrade: false, reason: '존재하지 않는 카드입니다.', isMax: false, nextLevel: level
      };
    }

    var owned = getCount(cardId);
    var dupeOwned = Math.max(0, owned - 1);
    if (level >= maxLevel) {
      return {
        level: level, maxLevel: maxLevel, coins: 0, dupeNeeded: 0,
        dupeOwned: dupeOwned, owned: owned,
        canUpgrade: false, reason: '이미 최대 레벨입니다.', isMax: true, nextLevel: maxLevel
      };
    }

    var dupeNeeded = 1;
    var coinsCost = UPGRADE_COIN_COST;

    var canUpgrade = true;
    var reason = null;
    if (owned <= 0) {
      canUpgrade = false; reason = '보유하지 않은 카드입니다.';
    } else if (dupeOwned < dupeNeeded) {
      canUpgrade = false; reason = '같은 중복 카드가 1장 더 필요합니다. (현재 ' + owned + '장 보유)';
    } else if (!UNLIMITED_COINS && state.currency.coins < coinsCost) {
      canUpgrade = false; reason = '코인이 부족합니다. (100코인 필요)';
    }

    return {
      level: level,
      maxLevel: maxLevel,
      coins: coinsCost,
      dupeNeeded: dupeNeeded,
      dupeOwned: dupeOwned,
      owned: owned,
      canUpgrade: canUpgrade,
      reason: reason,
      isMax: false,
      nextLevel: level + 1
    };
  }

  function upgradeCard(cardId) {
    ensureInit();
    var info = getUpgradeCost(cardId);
    if (!info.canUpgrade) {
      return { ok: false, reason: info.reason || '강화할 수 없습니다.', newLevel: info.level, level: info.level };
    }
    var curOwned = getCount(cardId);
    var nextOwned = Math.max(1, curOwned - 1);
    state.collection[cardId] = nextOwned;
    if (!UNLIMITED_COINS) state.currency.coins -= info.coins;
    else state.currency.coins = INFINITE_COINS_VALUE;

    // 덱에 들어 있는 수량이 합성 후 보유 수량을 넘으면 초과분을 자동 정리
    var trimmedFromDeck = false;
    if (Array.isArray(state.deck)) {
      var seenInDeck = 0;
      var newDeck = [];
      for (var d = 0; d < state.deck.length; d++) {
        if (state.deck[d] === cardId) {
          if (seenInDeck < nextOwned) {
            newDeck.push(state.deck[d]);
            seenInDeck++;
          } else {
            trimmedFromDeck = true;
          }
        } else {
          newDeck.push(state.deck[d]);
        }
      }
      if (trimmedFromDeck) state.deck = newDeck;
    }

    var newLevel = Math.min(MAX_LEVEL, info.level + 1);
    state.levels[cardId] = newLevel;
    bumpMissionInternal('upgrade_card', 1);
    save(['collection', 'deck', 'levels', 'currency', 'missions']);
    notify('upgrade');
    return {
      ok: true,
      reason: null,
      newLevel: newLevel,
      level: newLevel,
      owned: nextOwned,
      trimmedFromDeck: trimmedFromDeck,
      cardId: cardId,
      cost: { coins: info.coins, dupes: 1 }
    };
  }

  /* --------------------------------------------------------------------------
   * 가챠 (팩 뽑기)
   *   · 팩 1개 = 5장, 등급 가중치 C 62 / R 24 / SR 10 / UR 4 / CROWN 0.05
   *   · 중복 카드도 수량 상한 없이 그대로 보유 목록에 쌓인다 (v1.2 합성 강화용)
   * ------------------------------------------------------------------------ */
  function getPity() {
    ensureInit();
    return {
      count: state.pity.count,
      limit: PITY_LIMIT,
      remaining: Math.max(0, PITY_LIMIT - state.pity.count)
    };
  }

  function rollRarity() {
    var rar = rarities();
    var order = ['C', 'R', 'SR', 'UR', 'CROWN'];
    var total = 0;
    var i;
    for (i = 0; i < order.length; i++) {
      total += (rar[order[i]] && typeof rar[order[i]].packWeight === 'number' ? rar[order[i]].packWeight : 0);
    }
    if (total <= 0) return 'C';
    var r = Math.random() * total;
    var acc = 0;
    for (i = 0; i < order.length; i++) {
      var w = (rar[order[i]] && typeof rar[order[i]].packWeight === 'number') ? rar[order[i]].packWeight : 0;
      acc += w;
      if (r < acc) return order[i];
    }
    return 'C';
  }

  function rollGuaranteedRarity() {
    var rar = rarities();
    var wSR = (rar.SR && rar.SR.packWeight) || 10;
    var wUR = (rar.UR && rar.UR.packWeight) || 4;
    return (Math.random() * (wSR + wUR) < wUR) ? 'UR' : 'SR';
  }

  function pickCardByRarity(rarity) {
    var list = cardList();
    var pool = [];
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].rarity === rarity) pool.push(list[i]);
    }
    if (!pool.length) {
      // 해당 등급 카드가 없으면 가까운 등급에서 대체
      var fallbackOrder = rarity === 'UR' ? ['SR', 'R', 'C'] : (rarity === 'SR' ? ['UR', 'R', 'C'] : ['C', 'R', 'SR', 'UR']);
      for (var f = 0; f < fallbackOrder.length && !pool.length; f++) {
        for (var j = 0; j < list.length; j++) {
          if (list[j] && list[j].rarity === fallbackOrder[f]) pool.push(list[j]);
        }
      }
    }
    if (!pool.length) return null;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function openPack(useTicket) {
    ensureInit();
    var list = cardList();
    var curPity = state.pity.count;
    var fail = function (reason) {
      return {
        ok: false, reason: reason, cards: [],
        pityCount: curPity, guaranteedHit: false
      };
    };
    if (!list.length) return fail('카드 데이터가 없습니다.');
    useTicket = !!useTicket;

    if (useTicket) {
      if (state.currency.tickets < 1) return fail('팩 티켓이 부족합니다.');
    } else if (!UNLIMITED_COINS) {
      if (state.currency.coins < PACK_COST_COINS) return fail('코인이 부족합니다. (1팩 ' + PACK_COST_COINS + ' 코인)');
    }

    // 결제
    if (useTicket) state.currency.tickets -= 1;
    else if (!UNLIMITED_COINS) state.currency.coins -= PACK_COST_COINS;
    else state.currency.coins = INFINITE_COINS_VALUE;

    // v1.2: 천장 시스템 삭제 (순수 확률로만 추첨)
    var willGuarantee = false;
    var rar = rarities();
    var rolled = [];
    var hasHigh = false;
    for (var i = 0; i < PACK_SIZE; i++) {
      var rr = rollRarity();
      if (rr === 'SR' || rr === 'UR') hasHigh = true;
      rolled.push(rr);
    }
    if (willGuarantee && !hasHigh) {
      rolled[PACK_SIZE - 1] = rollGuaranteedRarity();
      hasHigh = true;
    }

    var out = [];
    for (var k = 0; k < rolled.length; k++) {
      var card = pickCardByRarity(rolled[k]);
      if (!card) continue;
      var have = state.collection[card.id] || 0;
      var isNew = have === 0;
      // v1.2: 중복 카드 합성 강화를 위해 보유 수량 상한 해제 (덱 편성만 최대 2장)
      state.collection[card.id] = have + 1;
      out.push({
        card: card,
        isNew: isNew,
        rarity: card.rarity
      });
    }

    // v1.2: 천장 시스템 삭제 (카운트 증가 없음)
    state.pity.count = 0;

    bumpMissionInternal('open_pack', 1);
    save(['collection', 'currency', 'pity', 'missions']);
    notify('pack');

    return {
      ok: true,
      reason: null,
      cards: out,
      pityCount: state.pity.count,
      guaranteedHit: willGuarantee,
      usedTicket: useTicket,
      spentCoins: useTicket ? 0 : PACK_COST_COINS
    };
  }

  /* 중복 카드 환전(판매)용 안전 차감: 최소 1장은 항상 남기고, 덱 초과분이 있으면 함께 정리 */
  function reduceCard(cardId, qty) {
    ensureInit();
    var card = getCardById(cardId);
    if (!card) return fail('존재하지 않는 카드입니다.');
    var cur = state.collection[cardId] || 0;
    var n = Math.max(1, Math.floor(num(qty, 1)));
    if (cur - n < 1) {
      return { ok: false, reason: '카드는 최소 1장 남겨야 합니다.', count: cur, removed: 0 };
    }
    state.collection[cardId] = cur - n;
    var nextOwned = state.collection[cardId];
    var trimmedFromDeck = false;
    if (Array.isArray(state.deck)) {
      var keepCap = Math.min(MAX_COPIES, nextOwned);
      var seenInDeck = 0;
      var newDeck = [];
      for (var d = 0; d < state.deck.length; d++) {
        if (state.deck[d] === cardId) {
          if (seenInDeck < keepCap) { newDeck.push(state.deck[d]); seenInDeck++; }
          else trimmedFromDeck = true;
        } else {
          newDeck.push(state.deck[d]);
        }
      }
      if (trimmedFromDeck) state.deck = newDeck;
    }
    save(['collection', 'deck']);
    notify(trimmedFromDeck ? 'deck' : 'collection');
    return { ok: true, reason: null, cardId: cardId, count: nextOwned, removed: n, trimmedFromDeck: trimmedFromDeck };
  }

  /* --------------------------------------------------------------------------
   * 덱
   * ------------------------------------------------------------------------ */
  function getDeck() {
    ensureInit();
    return state.deck.slice();
  }

  function validateDeck(cardIds) {
    ensureInit();
    var errors = [];
    if (!Array.isArray(cardIds)) {
      return { valid: false, errors: ['덱 데이터가 올바르지 않습니다.'], reason: '덱 데이터가 올바르지 않습니다.', total: 0, basicCount: 0, monsterCount: 0, trainerCount: 0 };
    }
    var total = cardIds.length;
    if (total !== DECK_SIZE) {
      errors.push('덱은 정확히 ' + DECK_SIZE + '장이어야 합니다. (현재 ' + total + '장)');
    }
    var counts = {};
    var basicCount = 0;
    var monsterCount = 0;
    for (var i = 0; i < cardIds.length; i++) {
      var id = cardIds[i];
      var c = getCardById(id);
      if (!c) { errors.push('알 수 없는 카드가 포함되어 있습니다: ' + id); continue; }
      counts[id] = (counts[id] || 0) + 1;
      if (c.kind === 'monster') {
        monsterCount++;
        if (c.stage === 'basic') basicCount++;
      }
    }
    var cntKeys = Object.keys(counts);
    for (var j = 0; j < cntKeys.length; j++) {
      var cid = cntKeys[j];
      var cc = getCardById(cid);
      if (!cc) continue;
      if (counts[cid] > MAX_COPIES) {
        errors.push(cc.name + ' 카드는 최대 ' + MAX_COPIES + '장까지 넣을 수 있습니다.');
      }
      var owned = state.collection[cid] || 0;
      if (counts[cid] > owned) {
        errors.push(cc.name + ' 카드는 보유 수량(' + owned + '장)보다 많이 넣을 수 없습니다.');
      }
    }
    if (basicCount < 1) errors.push('기본 몬스터를 최소 1장 이상 넣어야 합니다.');
    return {
      valid: errors.length === 0,
      errors: errors,
      reason: errors.length ? errors[0] : null,
      total: total,
      basicCount: basicCount,
      monsterCount: monsterCount,
      trainerCount: total - monsterCount
    };
  }

  function setDeck(cardIds) {
    ensureInit();
    var res = validateDeck(cardIds);
    if (!res.valid) {
      return { ok: false, reason: res.reason, errors: res.errors, deck: state.deck.slice() };
    }
    state.deck = cardIds.slice();
    save(['deck']);
    notify('deck');
    return {
      ok: true,
      reason: null,
      errors: [],
      deck: state.deck.slice(),
      basicCount: res.basicCount
    };
  }

  function autoBuildDeck(preferredElement) {
    ensureInit();
    var types = energyTypes();
    var el = (typeof preferredElement === 'string' && types.indexOf(preferredElement) !== -1)
      ? preferredElement
      : getEnergyType();
    var list = cardList();
    var owned = [];
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (!c) continue;
      var cnt = state.collection[c.id] || 0;
      if (cnt <= 0) continue;
      var score = 0;
      var isMon = c.kind === 'monster';
      if (isMon && c.stage === 'basic' && c.element === el) score = 100;
      else if (isMon && c.stage === 'stage1' && c.element === el) score = 85;
      else if (isMon && c.element === el) score = 75;
      else if (!isMon) score = 60;
      else if (isMon && c.stage === 'basic') score = 45;
      else if (isMon && c.stage === 'stage1') score = 25;
      else score = 35;
      // 같은 점수면 카드 순서 유지
      owned.push({ card: c, score: score, idx: i, copies: Math.min(MAX_COPIES, cnt) });
    }
    owned.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return a.idx - b.idx;
    });

    var deck = [];
    for (var p = 0; p < owned.length && deck.length < DECK_SIZE; p++) {
      var item = owned[p];
      for (var n = 0; n < item.copies && deck.length < DECK_SIZE; n++) {
        deck.push(item.card.id);
      }
    }

    if (deck.length < DECK_SIZE) {
      return {
        ok: false,
        reason: '덱을 구성할 카드가 부족합니다. (' + deck.length + '/' + DECK_SIZE + '장)',
        deck: state.deck.slice(),
        built: deck.length,
        energyType: state.energy
      };
    }
    var res = validateDeck(deck);
    if (!res.valid) {
      return { ok: false, reason: res.reason, errors: res.errors, deck: state.deck.slice(), built: deck.length, energyType: state.energy };
    }
    state.deck = deck;
    var energyChanged = false;
    if (state.energy !== el) { state.energy = el; energyChanged = true; }
    save(energyChanged ? ['deck', 'energy'] : ['deck']);
    notify('deck');
    return {
      ok: true,
      reason: null,
      deck: state.deck.slice(),
      energyType: state.energy,
      basicCount: res.basicCount
    };
  }

  /* --------------------------------------------------------------------------
   * 에너지 속성
   * ------------------------------------------------------------------------ */
  function getEnergyType() {
    ensureInit();
    return state.energy;
  }

  function setEnergyType(el) {
    ensureInit();
    var types = energyTypes();
    if (typeof el !== 'string' || types.indexOf(el) === -1) {
      return { ok: false, reason: '지원하지 않는 에너지 속성입니다.', energyType: state.energy };
    }
    if (state.energy !== el) {
      state.energy = el;
      save(['energy']);
      notify('energy');
    }
    return { ok: true, reason: null, energyType: state.energy };
  }

  /* --------------------------------------------------------------------------
   * 배틀 전적
   * recordBattle(aiId, won, rewards):
   *   - 전적/연승/상대별 기록 갱신, 이긴 경우 rewards {coins,tickets} 를 재화에 지급
   *   - 이기면 win_battle 일일 미션 진행도 +1
   * ------------------------------------------------------------------------ */
  function getStats() {
    ensureInit();
    return clone(state.stats);
  }

  function recordBattle(aiId, won, rewards) {
    ensureInit();
    aiId = (typeof aiId === 'string' && aiId) ? aiId : 'unknown';
    won = !!won;
    var st = state.stats;
    st.battles += 1;
    if (!st.byOpponent[aiId]) st.byOpponent[aiId] = { wins: 0, losses: 0 };

    var granted = { coins: 0, tickets: 0 };
    if (won) {
      st.wins += 1;
      st.streak += 1;
      if (st.streak > st.bestStreak) st.bestStreak = st.streak;
      st.byOpponent[aiId].wins += 1;
      if (st.defeated.indexOf(aiId) === -1) st.defeated.push(aiId);
      if (rewards && typeof rewards === 'object') {
        granted.coins = Math.max(0, Math.floor(num(rewards.coins, 0)));
        granted.tickets = Math.max(0, Math.floor(num(rewards.tickets, 0)));
        state.currency.coins += granted.coins;
        state.currency.tickets += granted.tickets;
        st.totalRewards.coins += granted.coins;
        st.totalRewards.tickets += granted.tickets;
      }
      bumpMissionInternal('win_battle', 1);
    } else {
      st.losses += 1;
      st.streak = 0;
      st.byOpponent[aiId].losses += 1;
    }
    st.lastBattle = { aiId: aiId, won: won, at: Date.now(), rewards: granted };
    save(['stats', 'currency', 'missions']);
    notify('battle');
    return {
      ok: true,
      won: won,
      aiId: aiId,
      rewards: granted,
      stats: clone(state.stats),
      currency: getCurrency(),
      missions: getMissions()
    };
  }

  /* --------------------------------------------------------------------------
   * 일일 미션
   * ------------------------------------------------------------------------ */
  function missionDef(id) {
    var defs = missionDefs();
    for (var i = 0; i < defs.length; i++) if (defs[i].id === id) return defs[i];
    return null;
  }

  // 날짜가 지났으면 오늘자로 초기화 (getMissions 등 조회 중에도 안전)
  function ensureMissionsToday(persist) {
    if (!state.missions || state.missions.date !== todayStr()) {
      state.missions = defaultMissions();
      if (persist !== false) storageSet(KEYS.missions, JSON.stringify(state.missions));
    }
    // 새 미션 정의가 추가된 경우 보정
    var defs = missionDefs();
    for (var i = 0; i < defs.length; i++) {
      var id = defs[i].id;
      if (typeof state.missions.progress[id] !== 'number') state.missions.progress[id] = 0;
      if (typeof state.missions.claimed[id] !== 'boolean') state.missions.claimed[id] = false;
    }
  }

  // 내부용: 저장/알림 없이 진행도만 올림
  function bumpMissionInternal(missionId, amount) {
    ensureMissionsToday(false);
    var def = missionDef(missionId);
    if (!def) return 0;
    var cur = state.missions.progress[missionId] || 0;
    var add = Math.max(0, Math.floor(num(amount, 1)));
    var next = Math.min(def.target, cur + add);
    state.missions.progress[missionId] = next;
    return next;
  }

  function getMissions() {
    ensureInit();
    ensureMissionsToday(true);
    var defs = missionDefs();
    var out = [];
    for (var i = 0; i < defs.length; i++) {
      var m = defs[i];
      var target = Math.max(1, Math.floor(num(m.target, 1)));
      var progress = Math.min(target, Math.max(0, Math.floor(num(state.missions.progress[m.id], 0))));
      var claimed = !!state.missions.claimed[m.id];
      var completed = progress >= target;
      var rw = m.reward || {};
      out.push({
        id: m.id,
        title: m.title || m.id,
        desc: m.desc || '',
        emoji: m.emoji || '',
        target: target,
        progress: progress,
        completed: completed,
        claimed: claimed,
        claimable: completed && !claimed,
        reward: {
          coins: Math.max(0, Math.floor(num(rw.coins, 0))),
          tickets: Math.max(0, Math.floor(num(rw.tickets, 0)))
        }
      });
    }
    return out;
  }

  function claimMission(missionId) {
    ensureInit();
    ensureMissionsToday(true);
    var def = missionDef(missionId);
    if (!def) return { ok: false, reason: '존재하지 않는 미션입니다.', reward: null };
    if (state.missions.claimed[missionId]) return { ok: false, reason: '이미 보상을 받은 미션입니다.', reward: null };
    var target = Math.max(1, Math.floor(num(def.target, 1)));
    var progress = state.missions.progress[missionId] || 0;
    if (progress < target) return { ok: false, reason: '아직 미션을 달성하지 못했습니다.', reward: null };

    state.missions.claimed[missionId] = true;
    var rw = def.reward || {};
    var granted = {
      coins: Math.max(0, Math.floor(num(rw.coins, 0))),
      tickets: Math.max(0, Math.floor(num(rw.tickets, 0)))
    };
    state.currency.coins += granted.coins;
    state.currency.tickets += granted.tickets;
    save(['missions', 'currency']);
    notify('mission');
    return {
      ok: true,
      reason: null,
      missionId: missionId,
      reward: granted,
      currency: getCurrency()
    };
  }

  function incrementMission(missionId, amount) {
    ensureInit();
    ensureMissionsToday(false);
    var def = missionDef(missionId);
    if (!def) return { ok: false, reason: '존재하지 않는 미션입니다.', progress: 0 };
    var add = Math.max(1, Math.floor(num(amount, 1)));
    var cur = state.missions.progress[missionId] || 0;
    var next = Math.min(Math.max(1, Math.floor(num(def.target, 1))), cur + add);
    state.missions.progress[missionId] = next;
    save(['missions']);
    notify('mission');
    return {
      ok: true,
      missionId: missionId,
      progress: next,
      target: Math.max(1, Math.floor(num(def.target, 1))),
      completed: next >= Math.max(1, Math.floor(num(def.target, 1)))
    };
  }

  /* --------------------------------------------------------------------------
   * 스냅샷 & 변경 구독 & 전체 초기화
   * ------------------------------------------------------------------------ */
  function getSnapshot() {
    ensureInit();
    return {
      collection: clone(state.collection),
      levels: clone(state.levels),
      deck: state.deck.slice(),
      currency: clone(state.currency),
      pity: getPity(),
      stats: clone(state.stats),
      missions: getMissions(),
      energy: state.energy,
      uniqueOwned: getUniqueOwnedCount(),
      totalCards: getTotalCardCount(),
      cardCount: cardList().length
    };
  }

  function onChange(fn) {
    if (typeof fn !== 'function') return function () {};
    listeners.push(fn);
    return function unsubscribe() {
      var idx = listeners.indexOf(fn);
      if (idx !== -1) listeners.splice(idx, 1);
    };
  }

  function resetAll() {
    for (var i = 0; i < ALL_KEYS.length; i++) storageRemove(ALL_KEYS[i]);
    mem = {};
    state = null;
    initialized = false;
    init();
    notify('reset');
    return getSnapshot();
  }

  /* --------------------------------------------------------------------------
   * 전역 노출
   * ------------------------------------------------------------------------ */
  window.GameState = {
    KEYS: KEYS,
    VERSION: 1,
    init: init,
    getSnapshot: getSnapshot,
    onChange: onChange,

    getCount: getCount,
    getLevel: getLevel,
    getUniqueOwnedCount: getUniqueOwnedCount,
    getTotalCardCount: getTotalCardCount,
    getCardById: getCardById,
    getCardStats: getCardStats,

    getUpgradeCost: getUpgradeCost,
    upgradeCard: upgradeCard,

    getCurrency: getCurrency,
    addCurrency: addCurrency,
    spendCurrency: spendCurrency,
    addCard: addCard,
    reduceCard: reduceCard,

    getPity: getPity,
    openPack: openPack,

    getDeck: getDeck,
    setDeck: setDeck,
    validateDeck: validateDeck,
    autoBuildDeck: autoBuildDeck,

    getEnergyType: getEnergyType,
    setEnergyType: setEnergyType,

    getStats: getStats,
    recordBattle: recordBattle,

    getMissions: getMissions,
    claimMission: claimMission,
    incrementMission: incrementMission,

    resetAll: resetAll
  };

})();
