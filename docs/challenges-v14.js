/* =====================================================================
 * 둥켓몬 카드게임 v1.4 — 대규모 도전과제 시스템 (220+ 영구 도전과제)
 *   - 기존 일일 도전과제 5종 + 영구 도전과제 220종 = 총 225종
 *   - 실시간 GameState + localStorage 기반 진행도 자동 계산
 *   - 카테고리 탭 · 상태 필터 · 검색 · 전체 일괄 수령 지원
 *   - 공개 API: window.ChallengesV14
 * ===================================================================== */
(function () {
  'use strict';

  var CLAIMED_KEY = 'ep_v14_challenges_claimed_v1';

  var CATEGORIES = [
    { id: 'daily', label: '일일' },
    { id: 'collect', label: '수집' },
    { id: 'growth', label: '성장' },
    { id: 'battle', label: '배틀' }
  ];

  function groupOf(cat) {
    if (cat === 'daily') return 'daily';
    if (cat === 'dex' || cat === 'element' || cat === 'special') return 'collect';
    if (cat === 'upgrade' || cat === 'gacha' || cat === 'economy') return 'growth';
    if (cat === 'battle' || cat === 'deck') return 'battle';
    return 'collect';
  }

  var ELEMENT_INFO = [
    { id: 'fire', name: '불', icon: '🔥' },
    { id: 'water', name: '물', icon: '💧' },
    { id: 'grass', name: '풀', icon: '🌿' },
    { id: 'lightning', name: '번개', icon: '⚡' },
    { id: 'dark', name: '어둠', icon: '🌑' },
    { id: 'psychic', name: '초능력', icon: '🔮' },
    { id: 'fighting', name: '격투', icon: '🥊' },
    { id: 'metal', name: '강철', icon: '⚙️' },
    { id: 'dragon', name: '드래곤', icon: '🐉' },
    { id: 'fairy', name: '페어리', icon: '✨' },
    { id: 'colorless', name: '무색', icon: '⭐' }
  ];

  function safeParse(str, fallback) {
    try { return str ? JSON.parse(str) : fallback; } catch (e) { return fallback; }
  }

  function loadClaimed() {
    try {
      var v = safeParse(localStorage.getItem(CLAIMED_KEY), {});
      return (v && typeof v === 'object') ? v : {};
    } catch (e) {
      return {};
    }
  }

  function saveClaimed(obj) {
    try { localStorage.setItem(CLAIMED_KEY, JSON.stringify(obj || {})); } catch (e) {}
  }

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

  function fmtNum(n) {
    return String(Math.floor(num(n, 0))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  /* ── 실시간 게임 데이터 스냅샷 ── */
  function collectMetrics() {
    var gs = window.GameState;
    var cards = Array.isArray(window.CARDS) ? window.CARDS : [];
    var snap = {};
    try { if (gs && typeof gs.getSnapshot === 'function') snap = gs.getSnapshot() || {}; } catch (e) {}
    var cur = {};
    try { if (gs && typeof gs.getCurrency === 'function') cur = gs.getCurrency() || {}; } catch (e) {}
    var stats = {};
    try { if (gs && typeof gs.getStats === 'function') stats = gs.getStats() || {}; } catch (e) {}
    var deck = [];
    try { if (gs && typeof gs.getDeck === 'function') deck = gs.getDeck() || []; } catch (e) {}
    var col = (snap && snap.collection) || {};
    var levels = (snap && snap.levels) || {};

    var cardById = {};
    var totalCardDefs = cards.length || 319;
    for (var i = 0; i < cards.length; i++) {
      if (cards[i] && cards[i].id) cardById[cards[i].id] = cards[i];
    }

    var uniqueOwned = 0;
    var totalOwnedCopies = 0;
    var exOwned = 0;
    var urOwned = 0;
    var srOwned = 0;
    var rOwned = 0;
    var cOwned = 0;
    var v12Owned = 0;
    var v14Owned = 0;
    var v14GimmickOwned = 0;
    var supporterOwned = 0;
    var itemOwned = 0;
    var maxDupes = 0;
    var dupeKinds = 0;
    var byEl = {};
    var coinEvoCount = 0;
    var hasOman = 0;
    var hasFlex = 0;
    var hasV14Ex = 0;

    var coinEvoNames = {
      '일둥': 1, '오둥': 1, '십둥': 1, '오십둥': 1, '백둥': 1,
      '오백둥': 1, '천둥': 1, '오천둥': 1, '만둥': 1, '오만둥 EX': 1
    };

    var keys = Object.keys(col);
    for (var k = 0; k < keys.length; k++) {
      var id = keys[k];
      var cnt = Math.floor(num(col[id], 0));
      if (cnt <= 0) continue;
      uniqueOwned++;
      totalOwnedCopies += cnt;
      if (cnt > maxDupes) maxDupes = cnt;
      if (cnt >= 2) dupeKinds++;

      var cd = cardById[id];
      if (!cd) continue;
      if (cd.isEx) exOwned++;
      var rar = String(cd.rarity || '').toUpperCase();
      if (rar === 'UR') urOwned++;
      else if (rar === 'SR') srOwned++;
      else if (rar === 'R') rOwned++;
      else if (rar === 'C') cOwned++;

      if (String(id).indexOf('v12_') === 0) v12Owned++;
      if (String(id).indexOf('v14_') === 0) {
        v14Owned++;
        if (Array.isArray(cd.pocketGimmicks) && cd.pocketGimmicks.length === 4) v14GimmickOwned++;
        if (cd.isEx) hasV14Ex++;
      }

      if (cd.kind === 'supporter') supporterOwned++;
      else if (cd.kind === 'item') itemOwned++;
      else if (cd.element) {
        byEl[cd.element] = (byEl[cd.element] || 0) + 1;
      }

      if (coinEvoNames[cd.name]) coinEvoCount++;
      if (cd.name === '오만둥 EX') hasOman = 1;
      if (cd.name === '둥플렉스') hasFlex = 1;
    }

    var lv2Plus = 0;
    var lv3Plus = 0;
    var lv5Plus = 0;
    var lv8Plus = 0;
    var maxLevel = 1;
    var totalUpgrades = 0;
    var lKeys = Object.keys(levels);
    for (var j = 0; j < lKeys.length; j++) {
      var lv = Math.floor(num(levels[lKeys[j]], 1));
      if (lv > maxLevel) maxLevel = lv;
      if (lv >= 2) { lv2Plus++; totalUpgrades += (lv - 1); }
      if (lv >= 3) lv3Plus++;
      if (lv >= 5) lv5Plus++;
      if (lv >= 8) lv8Plus++;
    }

    var deckCount = Array.isArray(deck) ? deck.length : 0;
    var deckEx = 0;
    var deckEls = {};
    var deckV14 = 0;
    for (var d = 0; d < deckCount; d++) {
      var dc = cardById[deck[d]];
      if (!dc) continue;
      if (dc.isEx) deckEx++;
      if (dc.kind === 'monster' && dc.element) deckEls[dc.element] = (deckEls[dc.element] || 0) + 1;
      if (String(dc.id).indexOf('v14_') === 0) deckV14++;
    }
    var deckElKinds = Object.keys(deckEls).length;
    var deckMonoMax = 0;
    Object.keys(deckEls).forEach(function (ek) {
      if (deckEls[ek] > deckMonoMax) deckMonoMax = deckEls[ek];
    });

    var favs = safeParse(localStorage.getItem('ep_favorites_v1'), []);
    var favCount = Array.isArray(favs) ? favs.length : 0;

    var deckSlotsRaw = safeParse(localStorage.getItem('ep_local_deck_slots_v1'), []);
    var savedDeckSlots = 0;
    if (Array.isArray(deckSlotsRaw)) {
      for (var s = 0; s < deckSlotsRaw.length; s++) {
        if (deckSlotsRaw[s] && Array.isArray(deckSlotsRaw[s].cards) && deckSlotsRaw[s].cards.length > 0) savedDeckSlots++;
      }
    }

    var historyRaw = safeParse(localStorage.getItem('ep_local_history_v1'), []);
    var historyCount = Array.isArray(historyRaw) ? historyRaw.length : 0;

    var checkinRaw = safeParse(localStorage.getItem('ep_local_checkin_v1'), {});
    var checkinDays = num(checkinRaw && checkinRaw.totalDays, 0);
    if (!checkinDays && checkinRaw && Array.isArray(checkinRaw.claimedDays)) checkinDays = checkinRaw.claimedDays.length;

    var profileRaw = safeParse(localStorage.getItem('dka_account_v1'), null);
    var hasProfile = (profileRaw && profileRaw.profile && profileRaw.profile.name) ? 1 : 0;

    var battles = Math.floor(num(stats.battles, 0));
    var wins = Math.floor(num(stats.wins, 0));
    var streak = Math.floor(num(stats.streak, 0));
    var bestStreak = Math.max(streak, Math.floor(num(stats.bestStreak, 0)));
    var packsOpened = Math.floor(num(stats.packsOpened, 0));
    var coins = Math.floor(num(cur.coins, 0));
    var tickets = Math.floor(num(cur.tickets, 0));
    var dust = Math.floor(num(cur.dust, 0));

    return {
      totalCardDefs: totalCardDefs,
      uniqueOwned: uniqueOwned,
      totalOwnedCopies: totalOwnedCopies,
      exOwned: exOwned,
      urOwned: urOwned,
      srOwned: srOwned,
      rOwned: rOwned,
      cOwned: cOwned,
      v12Owned: v12Owned,
      v14Owned: v14Owned,
      v14GimmickOwned: v14GimmickOwned,
      hasV14Ex: hasV14Ex,
      supporterOwned: supporterOwned,
      itemOwned: itemOwned,
      maxDupes: maxDupes,
      dupeKinds: dupeKinds,
      byEl: byEl,
      coinEvoCount: coinEvoCount,
      hasOman: hasOman,
      hasFlex: hasFlex,
      lv2Plus: lv2Plus,
      lv3Plus: lv3Plus,
      lv5Plus: lv5Plus,
      lv8Plus: lv8Plus,
      maxLevel: maxLevel,
      totalUpgrades: totalUpgrades,
      deckCount: deckCount,
      deckEx: deckEx,
      deckV14: deckV14,
      deckElKinds: deckElKinds,
      deckMonoMax: deckMonoMax,
      favCount: favCount,
      savedDeckSlots: savedDeckSlots,
      historyCount: historyCount,
      checkinDays: checkinDays,
      hasProfile: hasProfile,
      battles: battles,
      wins: wins,
      bestStreak: bestStreak,
      packsOpened: packsOpened,
      coins: coins,
      tickets: tickets,
      dust: dust
    };
  }

  /* ── 220개 영구 도전과제 정의 생성 ── */
  function buildDefs() {
    var list = [];
    function add(id, cat, emoji, title, desc, target, rwCoins, rwTickets, rwDust, getVal) {
      list.push({
        id: id,
        category: cat,
        emoji: emoji,
        title: title,
        desc: desc,
        target: target,
        reward: {
          coins: rwCoins || 0,
          tickets: rwTickets || 0,
          dust: rwDust || 0
        },
        getVal: getVal
      });
    }

    // 1. 도감 수집 (35개)
    var dexTargets = [1, 5, 10, 20, 30, 40, 50, 65, 80, 100, 120, 150, 180, 200, 219, 250, 280, 300, 319];
    dexTargets.forEach(function (t) {
      add('dex_u_' + t, 'dex', '📘', '도감 수집가 · ' + t + '종',
        '서로 다른 카드 ' + t + '종을 수집하세요.', t,
        t * 5, t >= 100 ? 2 : 1, Math.min(200, Math.round(t * 0.8)),
        function (m) { return m.uniqueOwned; });
    });
    var copyTargets = [10, 30, 50, 100, 200, 400];
    copyTargets.forEach(function (t) {
      add('dex_c_' + t, 'dex', '🗂️', '대량 컬렉터 · ' + t + '장',
        '보유 카드 총 수량 ' + t + '장을 달성하세요.', t,
        t * 2, t >= 100 ? 2 : 1, Math.round(t * 0.3),
        function (m) { return m.totalOwnedCopies; });
    });
    [1, 3, 5, 10, 15].forEach(function (t) {
      add('dex_ex_' + t, 'dex', '👑', 'EX 수집가 · ' + t + '종',
        'EX 카드를 ' + t + '종 이상 수집하세요.', t,
        t * 80, Math.min(5, Math.ceil(t / 3)), t * 15,
        function (m) { return m.exOwned; });
    });
    [5, 15, 30, 50, 70].forEach(function (t) {
      add('dex_sr_' + t, 'dex', '💎', '홀로 헌터 · SR ' + t + '종',
        'SR 등급 카드를 ' + t + '종 수집하세요.', t,
        t * 15, 1, t * 4,
        function (m) { return m.srOwned; });
    });

    // 2. 속성 마스터 — 11속성 × 5단계 (55개)
    ELEMENT_INFO.forEach(function (el) {
      [3, 6, 10, 15, 20].forEach(function (t, idx) {
        var tier = ['입문', '숙련', '전문가', '장인', '마스터'][idx];
        add('el_' + el.id + '_' + t, 'element', el.icon,
          el.name + ' 속성 ' + tier + ' (' + t + '종)',
          el.name + ' 속성 둥켓몬 ' + t + '종을 수집하세요.', t,
          80 + idx * 90, idx >= 2 ? 1 : 0, 15 + idx * 15,
          (function (elId) { return function (m) { return m.byEl[elId] || 0; }; })(el.id));
      });
    });

    // 3. 강화 & 합성 (25개)
    [1, 3, 5, 10, 15, 20, 30, 40, 50].forEach(function (t) {
      add('upg_cnt_' + t, 'upgrade', '⚗️', '합성 강화 ' + t + '종',
        'Lv.2 이상으로 강화한 카드 ' + t + '종을 보유하세요.', t,
        t * 30, t >= 10 ? 2 : 1, t * 5,
        function (m) { return m.lv2Plus; });
    });
    [2, 3, 4, 5, 6, 7, 8, 9, 10].forEach(function (lv) {
      add('upg_maxlv_' + lv, 'upgrade', '⬆️', '한계 돌파 Lv.' + lv,
        '아무 카드나 Lv.' + lv + '까지 강화하세요.', lv,
        lv * 80, lv >= 5 ? 2 : 1, lv * 12,
        function (m) { return m.maxLevel; });
    });
    [3, 5, 10, 20, 35, 50, 80].forEach(function (t) {
      add('upg_tot_' + t, 'upgrade', '✨', '누적 합성 ' + t + '회',
        '총 ' + t + '회 만큼 강화 레벨을 올리세요.', t,
        t * 20, t >= 20 ? 2 : 1, t * 4,
        function (m) { return m.totalUpgrades; });
    });

    // 4. 팩 뽑기 & 중복 (20개)
    [1, 5, 10, 20, 35, 50, 80, 100, 150, 200, 300, 500].forEach(function (t) {
      add('gacha_p_' + t, 'gacha', '🎁', '카드팩 개봉 ' + t + '팩',
        '카드팩을 누적 ' + t + '팩 열어 보세요.', t,
        t * 6, t >= 50 ? 2 : 1, Math.min(200, t * 2),
        function (m) { return m.packsOpened; });
    });
    [2, 3, 4, 5, 7, 10].forEach(function (t) {
      add('gacha_md_' + t, 'gacha', '🃏', '동일 카드 ' + t + '장 보유',
        '합성 재료로 같은 카드를 ' + t + '장 모으세요.', t,
        t * 60, 1, t * 10,
        function (m) { return m.maxDupes; });
    });
    [5, 15].forEach(function (t) {
      add('gacha_dk_' + t, 'gacha', '📦', '중복 보유 카드 ' + t + '종',
        '2장 이상 보유한 카드 종류가 ' + t + '종 이상이에요.', t,
        t * 35, 1, t * 6,
        function (m) { return m.dupeKinds; });
    });

    // 5. 배틀 & 연승 (25개)
    [1, 3, 5, 10, 20, 35, 50, 75, 100, 150].forEach(function (t) {
      add('btl_play_' + t, 'battle', '⚔️', '배틀 도전 ' + t + '회',
        '배틀을 누적 ' + t + '회 플레이하세요.', t,
        t * 15, t >= 20 ? 2 : 1, t * 4,
        function (m) { return m.battles; });
    });
    [1, 3, 5, 10, 20, 35, 50, 100].forEach(function (t) {
      add('btl_win_' + t, 'battle', '🏆', '배틀 승리 ' + t + '승',
        '배틀에서 누적 ' + t + '승을 달성하세요.', t,
        t * 25, t >= 10 ? 2 : 1, t * 6,
        function (m) { return m.wins; });
    });
    [2, 3, 5, 7, 10, 15, 20].forEach(function (t) {
      add('btl_str_' + t, 'battle', '🔥', '최고 연승 ' + t + '연승',
        '연속 ' + t + '회 배틀 승리를 달성하세요.', t,
        t * 60, t >= 5 ? 2 : 1, t * 10,
        function (m) { return m.bestStreak; });
    });

    // 6. 덱 & 즐겨찾기 (20개)
    [10, 15, 20].forEach(function (t) {
      add('deck_sz_' + t, 'deck', '🧩', '덱 편성 ' + t + '장',
        '현재 덱에 카드 ' + t + '장을 편성하세요.', t,
        t * 10, 1, 15,
        function (m) { return m.deckCount; });
    });
    [1, 2, 3, 5, 10, 15, 20].forEach(function (t) {
      add('deck_slot_' + t, 'deck', '💾', '덱 슬롯 저장 ' + t + '개',
        '덱 슬롯에 나만의 덱 ' + t + '개를 저장하세요.', t,
        t * 35, 1, t * 8,
        function (m) { return m.savedDeckSlots; });
    });
    [1, 3, 5, 10, 20, 30].forEach(function (t) {
      add('deck_fav_' + t, 'deck', '❤️', '즐겨찾기 ' + t + '종',
        '도감·덱에서 카드 ' + t + '종을 하트 즐겨찾기하세요.', t,
        t * 15, 0, t * 4,
        function (m) { return m.favCount; });
    });
    [1, 2, 4, 8].forEach(function (t) {
      add('deck_v14_' + t, 'deck', '🌟', '신규 기믹 덱 · ' + t + '장',
        '현재 덱에 v1.4 기믹 카드를 ' + t + '장 이상 넣으세요.', t,
        t * 50, 1, t * 10,
        function (m) { return m.deckV14; });
    });

    // 7. 재화 & 경제 (20개)
    [1000, 5000, 10000, 50000, 100000, 500000, 1000000, 5000000].forEach(function (t) {
      add('eco_c_' + t, 'economy', '🪙', '코인 부자 · ' + fmtNum(t),
        '코인을 ' + fmtNum(t) + ' 이상 보유하세요.', t,
        150, 1, 25,
        function (m) { return m.coins; });
    });
    [1, 5, 10, 20, 50, 100].forEach(function (t) {
      add('eco_t_' + t, 'economy', '🎟️', '티켓 수집가 · ' + t + '장',
        '팩 티켓을 ' + t + '장 이상 보유하세요.', t,
        t * 10, 0, t * 3,
        function (m) { return m.tickets; });
    });
    [100, 300, 500, 1000, 2000, 5000].forEach(function (t) {
      add('eco_d_' + t, 'economy', '💠', '강화 가루 · ' + fmtNum(t),
        '강화 가루를 ' + fmtNum(t) + ' 이상 보유하세요.', t,
        100, 1, 30,
        function (m) { return m.dust; });
    });

    // 8. v1.4 & 스페셜 (20개)
    [1, 5, 10, 25, 50, 75, 100].forEach(function (t) {
      add('sp_v14_' + t, 'special', '🚀', 'v1.4 신입 둥켓몬 · ' + t + '종',
        'v1.4 Pocket 4종 기믹 신규 카드를 ' + t + '종 수집하세요.', t,
        t * 18, t >= 25 ? 2 : 1, t * 4,
        function (m) { return m.v14Owned; });
    });
    [1, 3, 5, 8, 11].forEach(function (t) {
      add('sp_v14ex_' + t, 'special', '⚡', 'v1.4 EX 마스터 · ' + t + '종',
        'v1.4 신규 EX 둥켓몬을 ' + t + '종 수집하세요.', t,
        t * 120, 2, t * 20,
        function (m) { return m.hasV14Ex; });
    });
    [3, 5, 8, 10].forEach(function (t) {
      add('sp_coin_' + t, 'special', '💴', '화폐 진화 수집 · ' + t + '종',
        '일둥~오만둥 EX 화폐 카드 ' + t + '종을 모으세요.', t,
        t * 80, 1, t * 15,
        function (m) { return m.coinEvoCount; });
    });
    add('sp_oman', 'special', '👑', '오만둥 EX 오너', '전설의 오만둥 EX 카드를 손에 넣으세요.', 1, 500, 3, 100, function (m) { return m.hasOman; });
    add('sp_flex', 'special', '💸', '둥플렉스 오너', '둥플렉스 카드를 수집하세요.', 1, 500, 3, 100, function (m) { return m.hasFlex; });
    add('sp_prof', 'special', '🪪', '트레이너 등록 완료', '내 프로필 이름을 설정하세요.', 1, 200, 1, 30, function (m) { return m.hasProfile; });
    add('sp_chk_1', 'special', '📅', '첫 출석 완료', '7일 출석 보드에서 첫 출석 보상을 받으세요.', 1, 150, 1, 25, function (m) { return m.checkinDays; });

    return list;
  }

  var DEFS = buildDefs();

  /* ── 상태 & UI 필터 ── */
  var uiState = {
    category: 'collect',
    status: 'all', // all | claimable | active | done
    query: '',
    limit: 50
  };

  function buildRows(includeDaily) {
    var claimedMap = loadClaimed();
    var m = collectMetrics();
    var rows = [];

    if (includeDaily !== false && window.GameState && typeof window.GameState.getMissions === 'function') {
      try {
        var dm = window.GameState.getMissions() || [];
        for (var i = 0; i < dm.length; i++) {
          var d = dm[i];
          rows.push({
            id: d.id,
            source: 'daily',
            category: 'daily',
            emoji: d.emoji || '📋',
            title: d.title,
            desc: d.desc || '',
            target: Math.max(1, num(d.target, 1)),
            progress: Math.min(Math.max(1, num(d.target, 1)), Math.max(0, num(d.progress, 0))),
            completed: !!d.completed,
            claimed: !!d.claimed,
            claimable: !!d.claimable,
            reward: d.reward || { coins: 0, tickets: 0, dust: 0 }
          });
        }
      } catch (e) {}
    }

    for (var j = 0; j < DEFS.length; j++) {
      var def = DEFS[j];
      var val = 0;
      try { val = Math.floor(num(def.getVal(m), 0)); } catch (e) { val = 0; }
      var target = Math.max(1, def.target);
      var progress = Math.min(target, Math.max(0, val));
      var completed = progress >= target;
      var claimed = !!claimedMap[def.id];
      rows.push({
        id: def.id,
        source: 'perm',
        category: def.category,
        emoji: def.emoji,
        title: def.title,
        desc: def.desc,
        target: target,
        progress: progress,
        completed: completed,
        claimed: claimed,
        claimable: completed && !claimed,
        reward: def.reward
      });
    }
    return rows;
  }

  function rewardChipsHTML(rw) {
    if (!rw) return '';
    var parts = [];
    if (rw.coins > 0) parts.push('<span class="reward-chip">🪙 ' + fmtNum(rw.coins) + '</span>');
    if (rw.tickets > 0) parts.push('<span class="reward-chip">🎟️ ' + fmtNum(rw.tickets) + '</span>');
    if (rw.dust > 0) parts.push('<span class="reward-chip">💠 ' + fmtNum(rw.dust) + '</span>');
    return parts.join('');
  }

  function grantReward(rw) {
    var gs = window.GameState;
    if (gs && typeof gs.addCurrency === 'function') {
      gs.addCurrency({
        coins: num(rw.coins, 0),
        tickets: num(rw.tickets, 0),
        dust: num(rw.dust, 0)
      });
    }
  }

  function claimOne(id) {
    var rows = buildRows(true);
    var target = null;
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].id === id) { target = rows[i]; break; }
    }
    if (!target) return { ok: false, reason: '도전과제를 찾지 못했어요.' };
    if (target.source === 'daily') {
      if (window.GameState && typeof window.GameState.claimMission === 'function') {
        return window.GameState.claimMission(id);
      }
      return { ok: false, reason: '수령할 수 없어요.' };
    }
    if (target.claimed) return { ok: false, reason: '이미 받은 보상이에요.' };
    if (!target.completed) return { ok: false, reason: '아직 달성하지 못했어요.' };

    var map = loadClaimed();
    map[id] = true;
    saveClaimed(map);
    grantReward(target.reward);
    return { ok: true, reward: target.reward };
  }

  function claimAll() {
    var rows = buildRows(true);
    var map = loadClaimed();
    var count = 0;
    var tot = { coins: 0, tickets: 0, dust: 0 };

    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (!r.claimable) continue;
      if (r.source === 'daily') {
        if (window.GameState && typeof window.GameState.claimMission === 'function') {
          var res = window.GameState.claimMission(r.id);
          if (res && res.ok) {
            count++;
            tot.coins += num(res.reward && res.reward.coins, 0);
            tot.tickets += num(res.reward && res.reward.tickets, 0);
            tot.dust += num(res.reward && res.reward.dust, 0);
          }
        }
      } else if (!map[r.id]) {
        map[r.id] = true;
        grantReward(r.reward);
        count++;
        tot.coins += num(r.reward.coins, 0);
        tot.tickets += num(r.reward.tickets, 0);
        tot.dust += num(r.reward.dust, 0);
      }
    }
    saveClaimed(map);
    return { ok: count > 0, count: count, reward: tot };
  }

  function getClaimableCount() {
    var rows = buildRows(true);
    var n = 0;
    for (var i = 0; i < rows.length; i++) if (rows[i].claimable) n++;
    return n;
  }

  function injectStyles() {
    if (document.getElementById('chv14-styles')) return;
    var st = document.createElement('style');
    st.id = 'chv14-styles';
    st.textContent = [
      '.chv14-head{background:linear-gradient(135deg,rgba(245,201,94,.16),rgba(23,32,58,.92));border:1px solid rgba(245,201,94,.36);border-radius:14px;padding:12px 14px;margin-bottom:10px;}',
      '.chv14-head-top{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;}',
      '.chv14-sum{font-size:13px;font-weight:800;color:#fff6dc;}',
      '.chv14-sum b{color:#f6c85f;}',
      '.chv14-claimall{border:1px solid rgba(255,228,142,.8);background:linear-gradient(180deg,#ffe07d,#d69a1f);color:#1d1404;font-weight:900;font-size:12px;padding:6px 12px;border-radius:999px;cursor:pointer;box-shadow:0 3px 10px rgba(214,154,31,.35);}',
      '.chv14-claimall:disabled{opacity:.42;cursor:not-allowed;box-shadow:none;}',
      '.chv14-tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:8px;}',
      '.chv14-tab{border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#d7dff3;font-size:12px;font-weight:800;padding:8px 6px;border-radius:10px;cursor:pointer;text-align:center;}',
      '.chv14-tab.is-active{background:linear-gradient(135deg,#f6c85f,#d99a26);color:#1c1304;border-color:#ffe494;}',
      '.chv14-filters{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:10px;}',
      '.chv14-chip{border:1px solid rgba(255,255,255,.14);background:rgba(0,0,0,.22);color:#c3cde8;font-size:11px;font-weight:700;padding:4px 8px;border-radius:8px;cursor:pointer;}',
      '.chv14-chip.is-active{border-color:#7fb4ff;color:#ffffff;background:rgba(66,133,244,.28);}',
      '.chv14-search{flex:1;min-width:120px;border:1px solid rgba(255,255,255,.18);background:rgba(10,14,26,.7);color:#f4f7ff;border-radius:8px;padding:5px 9px;font-size:12px;outline:none;}',
      '.chv14-more{display:block;width:100%;margin-top:10px;padding:9px;border-radius:10px;border:1px dashed rgba(246,200,95,.5);background:rgba(246,200,95,.1);color:#ffe49b;font-weight:800;font-size:12px;cursor:pointer;}',
      '.chv14-tag{display:inline-block;font-size:9px;font-weight:800;padding:1px 5px;border-radius:5px;background:rgba(255,255,255,.12);color:#d7e0f7;margin-left:5px;vertical-align:middle;}',
      '.chv14-tag.is-daily{background:rgba(76,175,80,.26);color:#a5f3ab;}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function renderInto(body) {
    if (!body) return;
    injectStyles();
    var allRows = buildRows(true);
    var totalCount = allRows.length;
    var doneCount = 0;
    var readyCount = 0;
    for (var i = 0; i < allRows.length; i++) {
      if (allRows[i].completed) doneCount++;
      if (allRows[i].claimable) readyCount++;
    }
    var overallPct = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;

    var q = (uiState.query || '').trim().toLowerCase();
    var filtered = allRows.filter(function (r) {
      if (groupOf(r.category) !== uiState.category) return false;
      if (uiState.status === 'claimable' && !r.claimable) return false;
      if (uiState.status === 'active' && r.completed) return false;
      if (uiState.status === 'done' && !r.completed) return false;
      if (q) {
        var hay = (r.title + ' ' + r.desc + ' ' + r.category).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    // Sort: claimable first, then uncompleted, then claimed
    filtered.sort(function (a, b) {
      var rank = function (x) { return x.claimable ? 0 : (x.claimed ? 2 : 1); };
      var d = rank(a) - rank(b);
      if (d !== 0) return d;
      var pa = a.progress / a.target;
      var pb = b.progress / b.target;
      return pb - pa;
    });

    var shown = filtered.slice(0, uiState.limit);

    var catHTML = CATEGORIES.map(function (c) {
      var cnt = 0;
      for (var ci = 0; ci < allRows.length; ci++) if (groupOf(allRows[ci].category) === c.id) cnt++;
      return '<button type="button" class="chv14-tab' + (uiState.category === c.id ? ' is-active' : '') + '" data-ch-cat="' + c.id + '">' + esc(c.label) + ' ' + cnt + '</button>';
    }).join('');

    var statusDefs = [
      { id: 'all', label: '전체 ' + filtered.length },
      { id: 'claimable', label: '받을 수 있음 ' + readyCount },
      { id: 'active', label: '진행 중' },
      { id: 'done', label: '완료 ' + doneCount }
    ];
    var statusHTML = statusDefs.map(function (s) {
      return '<button type="button" class="chv14-chip' + (uiState.status === s.id ? ' is-active' : '') + '" data-ch-status="' + s.id + '">' + esc(s.label) + '</button>';
    }).join('');

    var listHTML = '';
    for (var k = 0; k < shown.length; k++) {
      var row = shown[k];
      var pct = Math.max(0, Math.min(100, Math.round((row.progress / row.target) * 100)));
      var stateClass = row.claimed ? ' is-claimed' : (row.claimable ? ' is-ready' : '');
      var btnLabel = row.claimed ? '받음' : (row.claimable ? '받기' : (fmtNum(row.progress) + '/' + fmtNum(row.target)));
      var btnClass = 'mission-claim' + (row.claimable ? ' is-ready' : '') + (row.claimed ? ' is-claimed' : '');
      var tag = row.source === 'daily'
        ? '<span class="chv14-tag is-daily">일일</span>'
        : '<span class="chv14-tag">' + esc(catLabel(row.category)) + '</span>';

      listHTML +=
        '<div class="mission-item' + stateClass + '">' +
          '<div class="mission-icon" aria-hidden="true">' + esc(row.emoji) + '</div>' +
          '<div class="mission-info">' +
            '<div class="mission-top">' +
              '<div class="mission-titles">' +
                '<span class="mission-title">' + esc(row.title) + tag + '</span>' +
                (row.desc ? '<span class="mission-desc">' + esc(row.desc) + '</span>' : '') +
              '</div>' +
              '<span class="mission-rewards">' + rewardChipsHTML(row.reward) + '</span>' +
            '</div>' +
            '<div class="mission-bottom">' +
              '<div class="mission-progress-wrap">' +
                '<div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="' + row.target + '" aria-valuenow="' + row.progress + '">' +
                  '<div class="progress-fill" style="width:' + pct + '%"></div>' +
                '</div>' +
                '<span class="mission-count">' + fmtNum(row.progress) + ' / ' + fmtNum(row.target) + '</span>' +
              '</div>' +
              '<button type="button" class="' + btnClass + '" data-ch-claim="' + esc(row.id) + '"' + (row.claimable ? '' : ' disabled') + '>' +
                btnLabel +
              '</button>' +
            '</div>' +
          '</div>' +
        '</div>';
    }

    if (!shown.length) {
      listHTML = '<div class="missions-empty"><p>조건에 맞는 도전과제가 없어요.</p></div>';
    }

    var moreHTML = filtered.length > shown.length
      ? '<button type="button" class="chv14-more" data-ch-more="1">더 보기 (' + shown.length + ' / ' + filtered.length + '개 표시 중)</button>'
      : '';

    body.innerHTML =
      '<div class="chv14-head">' +
        '<div class="chv14-head-top">' +
          '<div class="chv14-sum">전체 달성 <b>' + doneCount + ' / ' + totalCount + '</b> (' + overallPct + '%) · 받을 보상 <b>' + readyCount + '개</b></div>' +
          '<button type="button" class="chv14-claimall" data-ch-claimall="1"' + (readyCount > 0 ? '' : ' disabled') + '>모두 받기 (' + readyCount + ')</button>' +
        '</div>' +
        '<div class="progress-track"><div class="progress-fill" style="width:' + overallPct + '%"></div></div>' +
      '</div>' +
      '<div class="chv14-tabs">' + catHTML + '</div>' +
      '<div class="chv14-filters">' + statusHTML +
        '<input type="search" class="chv14-search" id="chv14-search" placeholder="도전과제 검색…" value="' + esc(uiState.query) + '">' +
      '</div>' +
      '<div class="missions-list">' + listHTML + '</div>' +
      moreHTML +
      '<div class="missions-foot">총 <b>' + totalCount + '개</b>의 도전과제 (일일 ' + (totalCount - DEFS.length) + ' + 영구 ' + DEFS.length + ')가 등록되어 있어요!</div>';

    bindOnce(body);
  }

  function catLabel(catId) {
    var m = { daily: '일일', dex: '도감', element: '속성', upgrade: '강화', gacha: '뽑기', battle: '배틀', deck: '덱', economy: '재화', special: '스페셜' };
    return m[catId] || catId;
  }

  function toast(msg, kind) {
    try {
      if (window.GameUI && typeof window.GameUI.toast === 'function') window.GameUI.toast(msg, kind);
    } catch (e) {}
  }

  function refreshBadgeOnly() {
    try {
      var btn = document.getElementById('btn-missions');
      var badge = document.getElementById('mission-badge');
      var n = getClaimableCount();
      if (badge) {
        badge.textContent = n > 0 ? (n > 99 ? '99+' : String(n)) : '';
        badge.hidden = n <= 0;
      }
      if (btn) btn.setAttribute('aria-label', n > 0 ? ('도전과제 — 받을 보상 ' + n + '개') : '도전과제');
    } catch (e) {}
  }

  function refreshHeader() {
    try {
      if (window.GameUI && typeof window.GameUI.refreshHeader === 'function') window.GameUI.refreshHeader();
    } catch (e) {}
    refreshBadgeOnly();
  }

  function bindOnce(body) {
    if (body._chv14Bound) {
      var inp = document.getElementById('chv14-search');
      if (inp) {
        inp.addEventListener('input', function () {
          uiState.query = inp.value;
          uiState.limit = 50;
          renderInto(body);
          var ni = document.getElementById('chv14-search');
          if (ni) { ni.focus(); ni.setSelectionRange(ni.value.length, ni.value.length); }
        });
      }
      return;
    }
    body._chv14Bound = true;
    body.addEventListener('click', function (ev) {
      var catBtn = ev.target.closest('[data-ch-cat]');
      if (catBtn) {
        uiState.category = catBtn.getAttribute('data-ch-cat') || 'all';
        uiState.limit = 50;
        renderInto(body);
        return;
      }
      var stBtn = ev.target.closest('[data-ch-status]');
      if (stBtn) {
        uiState.status = stBtn.getAttribute('data-ch-status') || 'all';
        uiState.limit = 50;
        renderInto(body);
        return;
      }
      var moreBtn = ev.target.closest('[data-ch-more]');
      if (moreBtn) {
        uiState.limit += 60;
        renderInto(body);
        return;
      }
      var allBtn = ev.target.closest('[data-ch-claimall]');
      if (allBtn) {
        var rAll = claimAll();
        if (rAll.ok) {
          toast('보상 ' + rAll.count + '개를 한꺼번에 받았어요!', 'success');
          try { if (window.GameAudio && window.GameAudio.play) window.GameAudio.play('coin'); } catch (e) {}
          refreshHeader();
          renderInto(body);
        }
        return;
      }
      var cBtn = ev.target.closest('[data-ch-claim]');
      if (cBtn) {
        var cid = cBtn.getAttribute('data-ch-claim');
        var res = claimOne(cid);
        if (res && res.ok) {
          toast('도전과제 보상을 받았어요!', 'success');
          try { if (window.GameAudio && window.GameAudio.play) window.GameAudio.play('coin'); } catch (e) {}
          refreshHeader();
          renderInto(body);
        } else {
          toast((res && res.reason) || '아직 받을 수 없어요.', 'error');
        }
      }
    });
    var inp0 = document.getElementById('chv14-search');
    if (inp0) {
      inp0.addEventListener('input', function () {
        uiState.query = inp0.value;
        uiState.limit = 50;
        renderInto(body);
        var ni = document.getElementById('chv14-search');
        if (ni) { ni.focus(); ni.setSelectionRange(ni.value.length, ni.value.length); }
      });
    }
  }

  window.ChallengesV14 = {
    DEFS: DEFS,
    CATEGORIES: CATEGORIES,
    count: function () { return buildRows(true).length; },
    permCount: function () { return DEFS.length; },
    getClaimableCount: getClaimableCount,
    getRows: buildRows,
    claimOne: claimOne,
    claimAll: claimAll,
    renderInto: renderInto,
    refreshBadge: refreshBadgeOnly
  };
})();
