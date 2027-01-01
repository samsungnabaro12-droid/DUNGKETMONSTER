/* ============================================================================
 * 엘레멘트 포켓 — features.js
 * 추가 기능 허브:
 *   #1  친구 1:1 카드 교환        (교환 탭)
 *   #2  원더 픽 (팩 5장 공개/선택)  (원더 픽 탭)
 *   #3  20개 덱 슬롯              (덱 슬롯 탭)
 *   #13 배틀 전적 (최근 20경기)     (전적 탭)
 *   #20 업적 & 장착 칭호           (업적/칭호 탭)
 *   #24 도감 완성 마일스톤 보상     (도감 보상 탭)
 *   #25 7일 일일 출석 보드         (출석 탭)
 *
 * 노출: window.GameFeatures = { open, close, publishWonderPick, recordMatch, getTitle, getNick, refreshDots }
 *
 * 원칙
 *  - 유니코드 이모지 미사용 (인라인 SVG 아이콘 + 한글 텍스트만)
 *  - 다른 파일(pvp.js, tab-*.js, styles.css, state.js, cards.js)은 수정하지 않는다.
 *  - 서버 저장(user_saves)이 교환/원더 픽으로 바뀌면 state.js 를 다시 실행해
 *    프레임워크 수정 없이 GameState 를 서버 최신값으로 재부팅한다.
 * ========================================================================== */
(function () {
  'use strict';

  /* ======================================================================
   *  상수 · 아이콘
   * ====================================================================== */
  var STYLE_ID = 'ep-feat-style';
  var MODAL_ID = 'epf-modal';
  var BAR_ID = 'ep-feat-bar';

  var ICON_PATHS = {
    swap: '<path d="M4 8.5h13.5M14 5l3.5 3.5L14 12"/><path d="M20 15.5H6.5M10 12l-3.5 3.5L10 19"/>',
    wonder: '<rect x="3" y="7" width="12.5" height="13" rx="2"/><path d="M7.5 7V4.6A1.6 1.6 0 0 1 9.1 3h9.3A1.6 1.6 0 0 1 20 4.6v9.8a1.6 1.6 0 0 1-1.6 1.6H16.5"/><path d="M9.2 10.6l.9 2 2 .9-2 .9-.9 2-.9-2-2-.9 2-.9z"/>',
    layers: '<path d="M12 3.5l8.5 4.5L12 12.5 3.5 8z"/><path d="M3.5 12L12 16.5 20.5 12"/><path d="M3.5 16L12 20.5 20.5 16"/>',
    history: '<path d="M8.5 6h11M8.5 12h11M8.5 18h7"/><path d="M3.4 6l1.3 1.4 2.3-2.6M3.4 12l1.3 1.4 2.3-2.6M3.4 18l1.3 1.4 2.3-2.6"/>',
    medal: '<circle cx="12" cy="9" r="5.2"/><path d="M8.6 13.4L7.2 21l4.8-2.6L16.8 21l-1.4-7.6"/>',
    gift: '<rect x="4" y="8.5" width="16" height="12" rx="2"/><path d="M3.4 8.5V6.8c0-.9.7-1.6 1.6-1.6h14c.9 0 1.6.7 1.6 1.6v1.7z"/><path d="M12 5.2V20.5"/><path d="M12 5.2c-1-4-5-3.2-4 .1M12 5.2c1-4 5-3.2 4 .1"/>',
    calendar: '<rect x="4" y="5" width="16" height="15.2" rx="2.4"/><path d="M8 3.2v3.4M16 3.2v3.4M4 9.6h16"/><path d="M9.2 14.5l2 2 3.7-3.9"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    alert: '<path d="M12 3.6l9 15.8H3z"/><path d="M12 9.6v4.6"/><path d="M12 16.9v.3"/>',
    info: '<circle cx="12" cy="12" r="8.4"/><path d="M12 11v5.2"/><path d="M12 7.7v.3"/>',
    search: '<circle cx="10.6" cy="10.6" r="6.2"/><path d="M15.3 15.3L20.5 20.5"/>',
    cards: '<rect x="4" y="5" width="10.5" height="14" rx="1.8"/><path d="M17.5 8v11a1.8 1.8 0 0 1-1.8 1.8H9"/>',
    star: '<polygon points="12 3.6 14.6 9.1 20.6 9.9 16.2 14.1 17.3 20 12 17.2 6.7 20 7.8 14.1 3.4 9.9 9.4 9.1"/>',
    swords: '<path d="M14.6 16.9l-10-10V4h2.9l10 10"/><path d="M13.2 18.3l5.1-5.1"/><path d="M16 16l3.3 3.3"/><path d="M9.8 13.6l-5.4 5.4"/>',
    spark: '<path d="M12 3.4l2.1 6.5 6.5 2.1-6.5 2.1L12 20.6l-2.1-6.5L3.4 12l6.5-2.1z"/>',
    book: '<path d="M12 6.6C10.6 5.4 8.4 4.9 4.8 5.1v12.7c3.6-.2 5.8.3 7.2 1.5 1.4-1.2 3.6-1.7 7.2-1.5V5.1c-3.6-.2-5.8.3-7.2 1.5z"/><path d="M12 6.6v12.7"/>',
    ticket: '<path d="M3.6 8.4A1.4 1.4 0 0 1 5 7h14a1.4 1.4 0 0 1 1.4 1.4v2a1.7 1.7 0 0 0 0 3.2v2A1.4 1.4 0 0 1 19 17H5a1.4 1.4 0 0 1-1.4-1.4v-2a1.7 1.7 0 0 0 0-3.2z"/>',
    coin: '<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="3.2"/>',
    lock: '<rect x="5.5" y="10.5" width="13" height="10" rx="2"/><path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7"/>',
    clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.6v4.7l3.1 1.9"/>',
    tag: '<path d="M4 4.8h7.2l8.4 8.4-6.4 6.4L4.8 11.2z"/><circle cx="8.2" cy="8.9" r="1.3"/>',
    users: '<circle cx="9" cy="8.4" r="3.2"/><path d="M3.4 19.4c.6-3.2 2.8-4.9 5.6-4.9s5 1.7 5.6 4.9"/><path d="M15.6 5.6a3 3 0 0 1 0 5.8M17.4 14.9c1.8.5 3 1.9 3.4 4.2"/>',
    refresh: '<path d="M19.6 11.2A7.8 7.8 0 1 0 17 17.3"/><path d="M19.8 5.6v5.6h-5.6"/>',
    up: '<path d="M12 19V6M6.5 11L12 5.5 17.5 11"/>',
    down: '<path d="M12 5v13M6.5 13L12 18.5 17.5 13"/>'
  };

  function icon(name, size) {
    var p = ICON_PATHS[name] || ICON_PATHS.star;
    var s = size || 16;
    return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  }

  var BAR_BUTTONS = [
    { id: 'decks', label: '덱 슬롯', icon: 'layers' },
    { id: 'history', label: '전적', icon: 'history' }
  ];

  var PANES = [
    { id: 'decks', label: '덱 슬롯', icon: 'layers', title: '덱 슬롯', sub: '현재 덱을 20개 슬롯에 저장해 두고 언제든 불러오세요.' },
    { id: 'history', label: '전적', icon: 'history', title: '배틀 전적', sub: '최근 20경기의 승패·스코어·MVP를 기록해요.' },
    { id: 'ach', label: '업적/칭호', icon: 'medal', title: '업적 & 칭호', sub: '배틀·수집·강화 기록으로 칭호를 해금하고 하나를 장착하세요.', dot: 'ach' },
    { id: 'dex', label: '도감 보상', icon: 'gift', title: '도감 완성 보상', sub: '도감을 30%·50%·80%·100% 채우면 티켓을 드려요.', dot: 'dex' },
    { id: 'checkin', label: '출석', icon: 'calendar', title: '7일 출석 보드', sub: '하루 한 번 출석하고 Day 7까지 보상을 챙기세요.', dot: 'checkin' }
  ];
  var PANE_IDS = ['decks', 'history', 'ach', 'dex', 'checkin'];

  var RARITY_LABEL = { C: '일반', R: '레어', SR: '홀로', UR: 'EX', CROWN: '크라운' };
  var RARITY_RANK = { CROWN: 4, UR: 3, SR: 2, R: 1, C: 0 };
  var EL_LABEL = { fire: '불', water: '물', grass: '풀', lightning: '번개', dark: '어둠', psychic: '초능력', fighting: '격투', steel: '강철', dragon: '드래곤', fairy: '페어리', colorless: '무색' };

  var DEX_MILESTONES = [30, 50, 80, 100];
  var DEX_REWARD_FALLBACK = {
    30: { tickets: 2 },
    50: { tickets: 3 },
    80: { tickets: 5 },
    100: { tickets: 10 }
  };
  /* v1.6.25: 가루 화폐 삭제에 맞춰 출석 보상을 티켓 · 코인으로 정리 */
  var CHECKIN_REWARD_FALLBACK = {
    1: { tickets: 1, coins: 0 },
    2: { tickets: 0, coins: 2000 },
    3: { tickets: 1, coins: 0 },
    4: { tickets: 0, coins: 5000 },
    5: { tickets: 2, coins: 0 },
    6: { tickets: 0, coins: 8000 },
    7: { tickets: 5, coins: 10000 }
  };

  var TITLES = [
    {
      id: 'rookie', name: '신입 트레이너', desc: '엘레멘트 포켓을 시작한 트레이너', icon: 'star',
      status: function () { return { cur: 1, max: 1, text: '기본 칭호' }; }
    },
    {
      id: 'first_win', name: '첫 승리', desc: 'AI 배틀에서 1승 달성', icon: 'swords',
      status: function (s) {
        var w = Number(s && s.stats && s.stats.wins) || 0;
        return { cur: Math.min(w, 1), max: 1, text: '누적 승리 ' + w + '회' };
      }
    },
    {
      id: 'collector30', name: '수집가', desc: '서로 다른 카드 30종 보유', icon: 'cards',
      status: function (s) {
        var u = Number(s && s.uniqueOwned) || 0;
        return { cur: Math.min(u, 30), max: 30, text: u + ' / 30종' };
      }
    },
    {
      id: 'dexmaster80', name: '도감 마스터', desc: '서로 다른 카드 80종 보유', icon: 'book',
      status: function (s) {
        var u = Number(s && s.uniqueOwned) || 0;
        return { cur: Math.min(u, 80), max: 80, text: u + ' / 80종' };
      }
    },
    {
      id: 'upgrade_master', name: '강화 장인', desc: '카드 1장을 Lv.5 최대 강화 달성', icon: 'spark',
      status: function (s) {
        var lv = (s && s.levels) || {};
        var best = 1;
        for (var k in lv) {
          if (Object.prototype.hasOwnProperty.call(lv, k)) {
            var n = Number(lv[k]) || 1;
            if (n > best) best = n;
          }
        }
        return { cur: Math.min(best, 5), max: 5, text: '최고 Lv.' + best + ' / Lv.5' };
      }
    }
  ];

  /* ======================================================================
   *  상태
   * ====================================================================== */
  var ST = {
    open: false,
    pane: 'decks',
    busy: false,
    nick: ''
  };

  var PANE_STATE = {
    trade: { loaded: false, loading: false, error: '', openTrades: [], history: [], offer: null, want: null, wantQuery: '', offerQuery: '', wantRarity: 'ALL', offerLimit: 24, wantLimit: 36, msg: null },
    wonder: { loaded: false, loading: false, error: '', picks: [], active: null, activeCardId: '', msg: null },
    decks: { loaded: false, loading: false, error: '', list: [], msg: null },
    history: { loaded: false, loading: false, error: '', list: [] },
    ach: { loaded: false, loading: false, error: '', titleId: '' },
    dex: { loaded: false, loading: false, error: '', claimed: [], msg: null },
    checkin: { loaded: false, loading: false, error: '', data: null, msg: null }
  };
  var DOTS = { ach: false, dex: false, checkin: false };

  var lastChangeAt = 0;
  var lastColSig = '';
  var rebooting = false;
  var rebootPromise = null;
  var snapCache = null;
  var saveBootWatchers = [];
  var pub = { lastKey: '', lastAt: 0, timer: null, pendingIds: null };

  /* ======================================================================
   *  기본 유틸
   * ====================================================================== */
  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function fmtDate(ms) {
    var d = new Date(Number(ms) || 0);
    if (!isFinite(d.getTime())) return '-';
    return pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  function timeAgo(sec) {
    var t = Number(sec) || 0;
    var diff = Math.max(0, Math.floor(Date.now() / 1000) - t);
    if (diff < 60) return '방금 전';
    if (diff < 3600) return Math.floor(diff / 60) + '분 전';
    if (diff < 86400) return Math.floor(diff / 3600) + '시간 전';
    if (diff < 86400 * 7) return Math.floor(diff / 86400) + '일 전';
    return fmtDate(t * 1000);
  }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function play(name) {
    try { if (window.GameAudio && typeof window.GameAudio.play === 'function') window.GameAudio.play(name); } catch (e) {}
  }
  function toast(msg, type) {
    if (!msg) return;
    try {
      if (window.GameUI && typeof window.GameUI.toast === 'function') {
        window.GameUI.toast(String(msg), type === 'error' ? { type: 'error' } : undefined);
        return;
      }
    } catch (e) {}
    if (window.console && console.log) console.log('[GameFeatures]', msg);
  }

  var LOCAL_DECKS_KEY = 'ep_local_deck_slots_v1';
  var LOCAL_HISTORY_KEY = 'ep_local_history_v1';

  function readLocalJSON(key, fallback) {
    try {
      var raw = window.localStorage && window.localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (e) {
      return fallback;
    }
  }
  function writeLocalJSON(key, value) {
    try {
      if (window.localStorage) window.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {}
  }

  /* ── 서버 없는 환경(GitHub Pages 정적 호스팅·APK)용 로컬 저장 키 ── */
  var LOCAL_TITLE_KEY = 'ep_local_profile_title_v1';
  var LOCAL_DEX_CLAIMED_KEY = 'ep_local_dex_claimed_v1';
  var LOCAL_CHECKIN_KEY = 'ep_local_checkin_v1';

  // 한국 시간(KST) 기준 YYYY-MM-DD (offsetDays=1 이면 어제)
  function kstDateStr(offsetDays) {
    var t = Date.now() + (9 * 60 * 60 * 1000) - (Number(offsetDays) || 0) * 86400000;
    var d = new Date(t);
    return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate());
  }

  function titleNameOf(id) {
    if (!id) return '';
    for (var i = 0; i < TITLES.length; i++) if (TITLES[i] && TITLES[i].id === id) return TITLES[i].name || '';
    return '';
  }

  function readLocalDexClaimed() {
    var arr = readLocalJSON(LOCAL_DEX_CLAIMED_KEY, []);
    if (!Array.isArray(arr)) arr = [];
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var n = Number(arr[i]);
      if (isFinite(n) && DEX_MILESTONES.indexOf(n) >= 0 && out.indexOf(n) < 0) out.push(n);
    }
    out.sort(function (a, b) { return a - b; });
    return out;
  }

  function localDexMilestones() {
    var out = {};
    for (var k in DEX_REWARD_FALLBACK) {
      if (Object.prototype.hasOwnProperty.call(DEX_REWARD_FALLBACK, k)) {
        var rw = DEX_REWARD_FALLBACK[k] || {};
        out[k] = { tickets: Number(rw.tickets) || 0, coins: Number(rw.coins) || 0 };
      }
    }
    return out;
  }

  // 로컬 출석 보상 지급: GameState.addCurrency 우선, 없으면 ep_currency 를 직접 갱신
  function grantLocalReward(rw) {
    var addTickets = Number(rw && rw.tickets) || 0;
    var addCoins = Number(rw && rw.coins) || 0;
    if (addTickets <= 0 && addCoins <= 0) return false;
    try {
      if (window.GameState && typeof window.GameState.addCurrency === 'function') {
        window.GameState.addCurrency({ tickets: addTickets, coins: addCoins });
        return true;
      }
    } catch (e) {}
    try {
      var cur = readLocalJSON('ep_currency', null);
      if (!cur || typeof cur !== 'object') cur = { coins: 0, tickets: 0 };
      cur.tickets = Math.max(0, (Number(cur.tickets) || 0) + addTickets);
      cur.coins = Math.max(0, (Number(cur.coins) || 0) + addCoins);
      writeLocalJSON('ep_currency', cur);
      try { window.dispatchEvent(new CustomEvent('ep:currency', { detail: cur })); } catch (e2) {}
      return true;
    } catch (e3) {}
    return false;
  }

  function localCheckinBoard(claimedMax) {
    var board = [];
    for (var d = 1; d <= 7; d++) {
      var rw = CHECKIN_REWARD_FALLBACK[d] || { tickets: 0, coins: 0 };
      board.push({ day: d, tickets: Number(rw.tickets) || 0, coins: Number(rw.coins) || 0, claimed: d <= claimedMax });
    }
    return board;
  }

  // 로컬 출석 상태 → checkinPaneHTML 이 기대하는 응답 형태
  //   { ok, checkedToday, claimDay, nextDay, day, streak, cycleDay, board[7] }
  function localCheckinView(st) {
    st = (st && typeof st === 'object') ? st : {};
    var today = kstDateStr(0);
    var yest = kstDateStr(1);
    var lastDate = String(st.lastDate || '');
    var cycleDay = Math.max(0, Math.min(7, Number(st.cycleDay) || 0));
    var totalStreak = Math.max(0, Number(st.streak) || 0);
    var checkedToday = lastDate === today;
    var cycle, claimDay, nextDay, claimedMax, streak;
    if (checkedToday) {
      cycle = cycleDay > 0 ? cycleDay : 1;
      claimDay = cycle;
      nextDay = cycle >= 7 ? 1 : cycle + 1;
      claimedMax = cycle;
      streak = totalStreak > 0 ? totalStreak : 1;
    } else {
      var continued = lastDate === yest && cycleDay > 0;
      if (continued && cycleDay < 7) {
        cycle = cycleDay + 1;
        claimedMax = cycleDay;
      } else {
        cycle = 1;
        claimedMax = 0;
      }
      claimDay = cycle;
      nextDay = cycle >= 7 ? 1 : cycle + 1;
      streak = continued ? totalStreak : 0;
    }
    return {
      ok: true,
      local: true,
      checkedToday: checkedToday,
      claimDay: claimDay,
      nextDay: nextDay,
      day: claimDay,
      cycleDay: cycle,
      streak: streak,
      lastDate: lastDate,
      rewards: CHECKIN_REWARD_FALLBACK,
      board: localCheckinBoard(claimedMax)
    };
  }

  function localApiFallback(method, path, body) {
    var m = String(method || 'GET').toUpperCase();
    var p = String(path || '').split('?')[0];
    if (p === 'api/decks' && m === 'GET') {
      var list = readLocalJSON(LOCAL_DECKS_KEY, []);
      if (!Array.isArray(list)) list = [];
      list.sort(function (a, b) { return (Number(a.slot) || 0) - (Number(b.slot) || 0); });
      return { ok: true, decks: list, local: true };
    }
    if (p === 'api/decks/save' && m === 'POST') {
      var slot = Math.max(1, Math.min(20, Number(body && body.slot) || 0));
      if (!slot) return { ok: false, error: '올바른 슬롯 번호가 아니에요.' };
      var name = String((body && body.name) || (slot + '번 덱')).trim().slice(0, 20) || (slot + '번 덱');
      var deck = (body && Array.isArray(body.deck)) ? body.deck.slice() : [];
      var now = Math.floor(Date.now() / 1000);
      var decks = readLocalJSON(LOCAL_DECKS_KEY, []);
      if (!Array.isArray(decks)) decks = [];
      var rec = { slot: slot, name: name, deck: deck, updatedAt: now };
      var found = false;
      for (var i = 0; i < decks.length; i++) {
        if (Number(decks[i] && decks[i].slot) === slot) {
          decks[i] = rec;
          found = true;
          break;
        }
      }
      if (!found) decks.push(rec);
      decks.sort(function (a, b) { return (Number(a.slot) || 0) - (Number(b.slot) || 0); });
      writeLocalJSON(LOCAL_DECKS_KEY, decks);
      return { ok: true, deck: rec, local: true };
    }
    if (p === 'api/decks/delete' && m === 'POST') {
      var delSlot = Number(body && body.slot) || 0;
      var cur = readLocalJSON(LOCAL_DECKS_KEY, []);
      if (!Array.isArray(cur)) cur = [];
      var next = cur.filter(function (x) { return Number(x && x.slot) !== delSlot; });
      writeLocalJSON(LOCAL_DECKS_KEY, next);
      return { ok: true, local: true };
    }
    if (p === 'api/history' && m === 'GET') {
      var hist = readLocalJSON(LOCAL_HISTORY_KEY, []);
      if (!Array.isArray(hist)) hist = [];
      return { ok: true, history: hist, local: true };
    }
    if (p === 'api/history/add' && m === 'POST') {
      var hlist = readLocalJSON(LOCAL_HISTORY_KEY, []);
      if (!Array.isArray(hlist)) hlist = [];
      var entry = {
        id: 'local_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        mode: (body && body.mode) || 'ai',
        opponent: (body && body.opponent) || 'AI',
        won: !!(body && body.won),
        score: body && body.score != null ? String(body.score) : '',
        mvp: body && body.mvp != null ? String(body.mvp) : '',
        at: Math.floor(Date.now() / 1000)
      };
      hlist.unshift(entry);
      if (hlist.length > 20) hlist.length = 20;
      writeLocalJSON(LOCAL_HISTORY_KEY, hlist);
      return { ok: true, match: entry, local: true };
    }

    /* ── #20 업적/칭호: 프로필(장착 칭호) 로컬 저장 ─────────────────── */
    if (p === 'api/profile' && m === 'GET') {
      var prof = readLocalJSON(LOCAL_TITLE_KEY, null);
      if (!prof || typeof prof !== 'object') prof = {};
      var tid = String(prof.titleId || '');
      var tname = titleNameOf(tid) || String(prof.titleName || '');
      return { ok: true, titleId: tid, titleName: tname, local: true };
    }
    if (p === 'api/profile' && m === 'POST') {
      var newTid = String((body && body.titleId) || '');
      var newTname = titleNameOf(newTid);
      writeLocalJSON(LOCAL_TITLE_KEY, { titleId: newTid, titleName: newTname, updatedAt: Math.floor(Date.now() / 1000) });
      try {
        if (window.localStorage) {
          window.localStorage.setItem('epf_title_id', newTid);
          window.localStorage.setItem('epf_title_name', newTname);
        }
      } catch (e) {}
      return { ok: true, titleId: newTid, titleName: newTname, local: true };
    }

    /* ── #24 도감 완성도 보상 ─────────────────────────────────────────── */
    if (p === 'api/dex/rewards' && m === 'GET') {
      return { ok: true, claimed: readLocalDexClaimed(), milestones: localDexMilestones(), local: true };
    }
    if (p === 'api/dex/claim' && m === 'POST') {
      var milestone = Number(body && body.milestone);
      var dexClaimed = readLocalDexClaimed();
      if (DEX_MILESTONES.indexOf(milestone) < 0) {
        return { ok: false, error: '알 수 없는 도감 보상 단계예요.', claimed: dexClaimed, local: true };
      }
      if (dexClaimed.indexOf(milestone) >= 0) {
        return { ok: false, error: '이미 받은 도감 보상이에요.', claimed: dexClaimed, local: true };
      }
      var dexSnap = snap() || {};
      var dexTotal = totalCardsCount();
      var dexUnique = Number(dexSnap.uniqueOwned);
      if (!isFinite(dexUnique)) dexUnique = Number(body && body.unique) || 0;
      var dexNeed = Math.ceil((dexTotal * milestone) / 100);
      if (dexUnique < dexNeed) {
        return { ok: false, error: '도감 ' + milestone + '%를 아직 달성하지 못했어요. (' + dexUnique + '/' + dexTotal + '종)', claimed: dexClaimed, local: true };
      }
      var dexRwRaw = DEX_REWARD_FALLBACK[milestone] || { tickets: 0, coins: 0 };
      var dexReward = { tickets: Number(dexRwRaw.tickets) || 0, coins: Number(dexRwRaw.coins) || 0 };
      dexClaimed.push(milestone);
      dexClaimed.sort(function (a, b) { return a - b; });
      writeLocalJSON(LOCAL_DEX_CLAIMED_KEY, dexClaimed);
      // 서버 대신 여기서 실제 GameState 에 지급 (호출부는 res.local 이면 중복 지급을 건너뛴다)
      grantLocalReward(dexReward);
      return { ok: true, claimed: dexClaimed, reward: dexReward, milestone: milestone, local: true };
    }

    /* ── #25 7일 출석 ─────────────────────────────────────────────────── */
    if (p === 'api/checkin' && m === 'GET') {
      var ciState = readLocalJSON(LOCAL_CHECKIN_KEY, null);
      return localCheckinView(ciState);
    }
    if (p === 'api/checkin/claim' && m === 'POST') {
      var ciPrev = readLocalJSON(LOCAL_CHECKIN_KEY, null);
      if (!ciPrev || typeof ciPrev !== 'object') ciPrev = {};
      var ciToday = kstDateStr(0);
      var ciYest = kstDateStr(1);
      if (String(ciPrev.lastDate || '') === ciToday) {
        var ciDup = localCheckinView(ciPrev);
        ciDup.ok = false;
        ciDup.error = '오늘은 이미 출석했어요. 내일 다시 만나요!';
        return ciDup;
      }
      var prevCycle = Number(ciPrev.cycleDay) || 0;
      var prevStreak = Number(ciPrev.streak) || 0;
      var ciContinued = String(ciPrev.lastDate || '') === ciYest && prevCycle > 0;
      var claimedDay = ciContinued ? (prevCycle >= 7 ? 1 : prevCycle + 1) : 1;
      var newStreak = (ciContinued ? prevStreak : 0) + 1;
      var ciRwRaw = CHECKIN_REWARD_FALLBACK[claimedDay] || { tickets: 0, coins: 0 };
      var ciReward = { tickets: Number(ciRwRaw.tickets) || 0, coins: Number(ciRwRaw.coins) || 0 };
      var ciNext = {
        lastDate: ciToday,
        cycleDay: claimedDay,
        streak: newStreak,
        claimedAt: Math.floor(Date.now() / 1000)
      };
      writeLocalJSON(LOCAL_CHECKIN_KEY, ciNext);
      // 서버 대신 여기서 실제 GameState 에 지급 (호출부는 res.local 이면 중복 지급을 건너뛴다)
      grantLocalReward(ciReward);
      var ciView = localCheckinView(ciNext);
      ciView.reward = ciReward;
      ciView.claimedDay = claimedDay;
      return ciView;
    }
    return null;
  }

  function api(method, path, body) {
    var opts = { method: method, headers: { 'Content-Type': 'application/json' } };
    if (body !== undefined) opts.body = JSON.stringify(body);
    return fetch(path, opts).then(function (r) {
      return r.json().then(function (data) {
        if (!r.ok && (!data || !data.ok)) {
          var fb = localApiFallback(method, path, body);
          if (fb) return fb;
        }
        return data;
      }).catch(function () {
        var fb = localApiFallback(method, path, body);
        if (fb) return fb;
        return { ok: false, error: '응답 오류 (HTTP ' + r.status + ')', offline: true };
      });
    }).catch(function () {
      var fb = localApiFallback(method, path, body);
      if (fb) return fb;
      // APK 단독 실행 등 서버가 없는 환경: 온라인 전용 기능은 조용히 실패 처리
      return { ok: false, error: '오프라인 상태입니다. (온라인 전용 기능)', offline: true };
    });
  }

  /* ======================================================================
   *  카드 · 닉네임 · 스냅샷 헬퍼
   * ====================================================================== */
  function allCards() { return Array.isArray(window.CARDS) ? window.CARDS : []; }
  function totalCardsCount() { return allCards().length || 119; }
  function cardById(id) {
    if (!id) return null;
    var list = allCards();
    for (var i = 0; i < list.length; i++) if (list[i] && list[i].id === id) return list[i];
    return null;
  }
  function cardName(id) { var c = cardById(id); return c ? (c.name || id) : (id || '?'); }
  function rarityOf(card) { var r = (card && card.rarity) || 'C'; return RARITY_LABEL[r] ? r : 'C'; }
  function rarityName(r) { return RARITY_LABEL[r] || '일반'; }
  function elName(el) { return EL_LABEL[el] || '무색'; }
  function artHTML(card) {
    if (!card) return '';
    if (window.CardArt && typeof window.CardArt.renderArtwork === 'function') {
      try {
        var h = window.CardArt.renderArtwork(card);
        if (h) return h;
      } catch (e) {}
    }
    if (card.image) return '<img src="' + esc(card.image) + '" alt="" loading="lazy" decoding="async" draggable="false">';
    return '';
  }
  function sortCards(list, query) {
    var q = (query || '').trim().toLowerCase();
    list.sort(function (a, b) {
      if (q) {
        var as = (a.name || '').toLowerCase().indexOf(q) === 0 ? 1 : 0;
        var bs = (b.name || '').toLowerCase().indexOf(q) === 0 ? 1 : 0;
        if (as !== bs) return bs - as;
      }
      var ra = RARITY_RANK[a.rarity] != null ? RARITY_RANK[a.rarity] : 0;
      var rb = RARITY_RANK[b.rarity] != null ? RARITY_RANK[b.rarity] : 0;
      if (ra !== rb) return rb - ra;
      return String(a.name || '').localeCompare(String(b.name || ''), 'ko');
    });
    return list;
  }

  function cachedNick() {
    try { return localStorage.getItem('epf_nick') || localStorage.getItem('ep_pvp_name') || ''; } catch (e) { return ''; }
  }
  function getNick() {
    var n = String(ST.nick || cachedNick() || '').trim();
    return (n || '트레이너').slice(0, 16);
  }
  function setNick(v) {
    var n = String(v == null ? '' : v).trim().slice(0, 16) || '트레이너';
    ST.nick = n;
    try { localStorage.setItem('epf_nick', n); } catch (e) {}
  }

  function cachedTitleId() { try { return localStorage.getItem('epf_title_id') || ''; } catch (e) { return ''; } }
  function cacheTitle(id, name) {
    try {
      localStorage.setItem('epf_title_id', id || '');
      localStorage.setItem('epf_title_name', name || '');
    } catch (e) {}
  }

  function snap() {
    if (rebooting) return snapCache;
    try {
      if (window.GameState && typeof window.GameState.getSnapshot === 'function') {
        var s = window.GameState.getSnapshot();
        snapCache = s;
        return s;
      }
    } catch (e) {}
    return snapCache;
  }

  function markChange() { lastChangeAt = Date.now(); }

  function waitQuiet() {
    var remain = 460 - (Date.now() - lastChangeAt);
    if (remain <= 0) return Promise.resolve();
    return sleep(remain);
  }

  /* ======================================================================
   *  서버 저장 동기화 레이어
   *   - state.js 는 내부 mem 만 읽으므로, 서버가 ep_collection 을 바꾼 뒤에는
   *     state.js 를 다시 실행해 새 GameState 를 서버값으로 부팅시킨다.
   * ====================================================================== */
  function collectionsEqual(a, b) {
    a = a || {}; b = b || {};
    var ka = [], kb = [];
    var k;
    for (k in a) if (Object.prototype.hasOwnProperty.call(a, k) && Number(a[k]) > 0) ka.push(k);
    for (k in b) if (Object.prototype.hasOwnProperty.call(b, k) && Number(b[k]) > 0) kb.push(k);
    ka.sort(); kb.sort();
    if (ka.length !== kb.length) return false;
    for (var i = 0; i < ka.length; i++) {
      if (ka[i] !== kb[i]) return false;
      if (Number(a[ka[i]]) !== Number(b[kb[i]])) return false;
    }
    return true;
  }

  function flushSave() {
    var s = snap();
    if (!s) return Promise.resolve(false);
    return api('POST', 'api/save', { data: { ep_collection: JSON.stringify(s.collection || {}) } })
      .then(function (res) { return !!(res && res.ok); })
      .catch(function () { return false; });
  }

  function ensureSynced(serverCollection) {
    var s = snap();
    var local = (s && s.collection) ? s.collection : {};
    if (collectionsEqual(local, serverCollection)) return Promise.resolve(false);
    // 서버에 아직 보유 카드 정보가 없으면(신규 사용자 등) 로컬 값을 올린다.
    if (!serverCollection || Object.keys(serverCollection).length === 0) {
      return flushSave().then(function () { return false; });
    }
    if (Date.now() - lastChangeAt < 500) {
      // 방금 로컬에서 바뀐 값이 저장 디바운스 중이면 그 값을 우선 서버에 반영
      return waitQuiet().then(function () { return flushSave(); }).then(function () { return false; });
    }
    // 최근 로컬 카드 변경이 없는데 서버와 다르면 서버(친구의 교환 수락 등)가 최신
    return rebootState().then(function () { return true; });
  }

  function installFetchWatch() {
    if (!window.fetch || window.fetch.__epfWrapped) return;
    var orig = window.fetch;
    var wrapped = function (input, init) {
      try {
        var url0 = typeof input === 'string' ? input : ((input && input.url) || '');
        var method0 = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
        // 재부팅 중에는 구버전 클로저의 디바운스 저장이 서버의 최신 컬렉션을 덮어쓰지 않도록 차단한다.
        if (rebooting && method0 === 'POST' && /(^|\/)api\/save(\?|$)/.test(url0)) {
          return Promise.resolve({
            status: 200, ok: true,
            json: function () { return Promise.resolve({ ok: true, suppressed: true }); },
            text: function () { return Promise.resolve(''); }
          });
        }
      } catch (e) {}
      var p = orig.apply(this, arguments);
      try {
        var url = typeof input === 'string' ? input : ((input && input.url) || '');
        var method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
        if (method === 'GET' && /(^|\/)api\/save(\?|$)/.test(url) && saveBootWatchers.length) {
          p.then(function () {
            if (!saveBootWatchers.length) return;
            setTimeout(function () {
              if (!saveBootWatchers.length) return;
              var list = saveBootWatchers.slice();
              saveBootWatchers.length = 0;
              for (var i = 0; i < list.length; i++) { try { list[i](); } catch (e) {} }
            }, 220);
          }).catch(function () {});
        }
      } catch (e) {}
      return p;
    };
    wrapped.__epfWrapped = true;
    window.fetch = wrapped;
  }

  function rebootState() {
    if (rebootPromise) return rebootPromise;
    installFetchWatch();
    rebooting = true;
    rebootPromise = new Promise(function (resolve) {
      var finished = false;
      var timer = null;
      var finish = function () {
        if (finished) return;
        finished = true;
        if (timer) { try { clearTimeout(timer); } catch (e) {} }
        setTimeout(function () {
          rebooting = false;
          snapCache = null;
          rebootPromise = null;
          try { afterReboot(); } catch (e) {}
          resolve(true);
        }, 25);
      };
      saveBootWatchers.push(finish);
      try {
        var s = document.createElement('script');
        s.src = 'state.js';
        s.async = false;
        s.onerror = function () { setTimeout(finish, 60); };
        document.body.appendChild(s);
      } catch (e) {
        setTimeout(finish, 30);
      }
      timer = setTimeout(finish, 3500);
    });
    return rebootPromise;
  }

  function rerenderActiveTab() {
    try {
      var el = document.querySelector('#bottom-nav [data-tab].is-active');
      var tab = el ? el.getAttribute('data-tab') : '';
      if (!tab) return;
      if (window.GameUI && typeof window.GameUI.switchTab === 'function') {
        window.GameUI.switchTab(tab, { keepScroll: true });
      }
    } catch (e) {}
  }

  function afterReboot() {
    hookGameState();
    attachListener();
    try { if (window.GameUI && typeof window.GameUI.refreshHeader === 'function') window.GameUI.refreshHeader(); } catch (e) {}
    rerenderActiveTab();
    if (ST.open) renderBody();
  }

  function collectionSig(col) {
    col = col || {};
    var keys = [];
    for (var k in col) if (Object.prototype.hasOwnProperty.call(col, k) && Number(col[k]) > 0) keys.push(k);
    keys.sort();
    var parts = [];
    for (var i = 0; i < keys.length; i++) parts.push(keys[i] + ':' + Number(col[keys[i]]));
    return parts.join('|');
  }

  function attachListener() {
    var gs = window.GameState;
    if (!gs || typeof gs.onChange !== 'function' || gs.__epfListenerAttached) return;
    gs.__epfListenerAttached = true;
    var s0 = snap();
    lastColSig = collectionSig(s0 ? s0.collection : {});
    gs.onChange(function () {
      // 컬렉션(보유 카드)이 실제로 바뀔 때만 "로컬 변경"으로 기록한다.
      // 코인/티켓/전적 변경이 교환·원더 픽 동기화 판단을 방해하지 않도록.
      var s = snap();
      var sig = collectionSig(s ? s.collection : {});
      if (sig !== lastColSig) {
        lastColSig = sig;
        markChange();
      }
      try { if (window.GameUI && typeof window.GameUI.refreshHeader === 'function') window.GameUI.refreshHeader(); } catch (e) {}
    });
  }

  /* ======================================================================
   *  GameState 훅
   *   - openPack: 5장 팩 결과를 원더 픽에 자동 공개
   *   - recordBattle: 전적(/api/history/add)에 자동 기록
   * ====================================================================== */
  function hookGameState() {
    var gs = window.GameState;
    if (!gs || gs.__epfHooked) return;
    gs.__epfHooked = true;

    var origOpen = gs.openPack;
    if (typeof origOpen === 'function') {
      gs.openPack = function () {
        var res = origOpen.apply(this, arguments);
        try {
          if (res && res.ok && Array.isArray(res.cards) && res.cards.length === 5) {
            var ids = normalizeIds(res.cards);
            if (ids.length === 5) queueWonderPublish(ids);
          }
        } catch (e) {}
        return res;
      };
    }

    var origRecord = gs.recordBattle;
    if (typeof origRecord === 'function') {
      gs.recordBattle = function (aiId, won) {
        var res = origRecord.apply(this, arguments);
        try { recordFromBattle(aiId, !!won); } catch (e) {}
        return res;
      };
    }
  }

  function normalizeIds(cardIds) {
    var out = [];
    if (!Array.isArray(cardIds)) return out;
    for (var i = 0; i < cardIds.length; i++) {
      var it = cardIds[i];
      var id = '';
      if (typeof it === 'string') id = it;
      else if (it && typeof it === 'object') id = (it.card && it.card.id) || it.id || '';
      if (id) out.push(String(id));
    }
    return out.slice(0, 5);
  }

  function queueWonderPublish(ids) {
    if (!ids || ids.length !== 5) return;
    pub.pendingIds = ids.slice(0, 5);
    if (pub.timer) clearTimeout(pub.timer);
    pub.timer = setTimeout(function () {
      pub.timer = null;
      var ids2 = pub.pendingIds;
      pub.pendingIds = null;
      if (ids2) publishWonderPick(ids2);
    }, 450);
  }

  function publishWonderPick(cardIds) {
    var ids = normalizeIds(cardIds);
    if (ids.length !== 5) return Promise.resolve({ ok: false, error: '5장의 카드가 필요해요.' });
    var key = ids.join('|');
    var now = Date.now();
    if (key === pub.lastKey && now - pub.lastAt < 8000) return Promise.resolve({ ok: true, skipped: true });
    // v1.2: 원더 픽(겟 챌린지) 삭제 — no-op
    return Promise.resolve({ ok: true, skipped: true });
    if (now - pub.lastAt < 1500) return Promise.resolve({ ok: true, skipped: true });
    pub.lastKey = key;
    pub.lastAt = now;
    return api('POST', 'api/wonder/publish', { name: getNick(), cards: ids })
      .then(function (res) {
        if (res && res.ok) {
          if (PANE_STATE.wonder.loaded) PANE_STATE.wonder.loaded = false;
          if (ST.open && ST.pane === 'wonder') loadWonder();
        }
        return res || { ok: false };
      })
      .catch(function () { return { ok: false }; });
  }

  function recordFromBattle(aiId, won) {
    var oppName = aiId || '상대';
    var opps = (window.GAME_CONFIG && window.GAME_CONFIG.AI_OPPONENTS) || [];
    for (var i = 0; i < opps.length; i++) {
      if (opps[i] && opps[i].id === aiId) { oppName = opps[i].name || oppName; break; }
    }
    var score = '';
    var mvp = '';
    try {
      var dbg = window.EPBattleDebug && typeof window.EPBattleDebug.state === 'function' ? window.EPBattleDebug.state() : null;
      var B = dbg && dbg.B;
      if (B && B.player && B.aiSide) {
        var pp = Number(B.player.points) || 0;
        var ap = Number(B.aiSide.points) || 0;
        score = pp + ' - ' + ap;
        var cands = [];
        if (B.player.active) cands.push(B.player.active);
        if (Array.isArray(B.player.bench)) cands = cands.concat(B.player.bench);
        if (Array.isArray(B.player.discard)) cands = cands.concat(B.player.discard);
        var best = null;
        var bestScore = -1;
        for (var k = 0; k < cands.length; k++) {
          var inst = cands[k];
          var card = inst && (inst.card || cardById(inst.cardId || inst.id));
          if (!card || card.kind !== 'monster') continue;
          var dmg = 0;
          var atks = (inst && inst.attacks) || card.attacks || [];
          for (var a = 0; a < atks.length; a++) {
            var dv = Number(atks[a] && atks[a].damage) || 0;
            if (dv > dmg) dmg = dv;
          }
          var sc = (Number(inst && inst.maxHp) || Number(card.hp) || 0) + dmg;
          if (sc > bestScore) { bestScore = sc; best = card; }
        }
        if (best) mvp = best.id;
      }
    } catch (e) {}
    return recordMatch({ oppName: oppName, won: !!won, score: score, mvp: mvp });
  }

  function recordMatch(rec) {
    rec = rec || {};
    var payload = {
      oppName: rec.oppName || rec.opponent || '상대',
      won: !!rec.won,
      score: rec.score == null ? '' : String(rec.score),
      mvp: rec.mvp == null ? '' : String(rec.mvp)
    };
    return api('POST', 'api/history/add', payload)
      .then(function (res) {
        if (res && res.ok && res.match) {
          var hs = PANE_STATE.history;
          if (hs.loaded) {
            hs.list = [res.match].concat(hs.list || []).slice(0, 20);
            if (ST.open && ST.pane === 'history') renderBody();
          }
        }
        return res || { ok: false };
      })
      .catch(function () { return { ok: false }; });
  }

  /* ======================================================================
   *  스타일 주입
   * ====================================================================== */
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var css = [
      '/* ── features.js scoped styles ── */',
      '#ep-feat-bar{position:sticky;top:var(--epf-topbar-h,0px);z-index:95;background:linear-gradient(180deg,rgba(17,26,46,.97) 0%,rgba(10,16,30,.95) 100%);border-bottom:1.5px solid rgba(229,193,108,.32);box-shadow:0 5px 16px rgba(0,0,0,.36),inset 0 1px 0 rgba(255,255,255,.08);}',
      '#ep-feat-bar .epf-bar-inner{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-width:980px;margin:0 auto;padding:7px 10px;}',
      '.epf-bar-btn{position:relative;display:flex;align-items:center;justify-content:center;gap:5px;min-height:38px;padding:0 4px;border-radius:11px;border:1.5px solid rgba(229,193,108,.42);background:linear-gradient(180deg,#263656 0%,#131d33 100%);color:#f7e7ba;font-family:\'Do Hyeon\',\'Pretendard\',sans-serif;font-size:13px;letter-spacing:.02em;line-height:1;box-shadow:0 3px 0 rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.18);cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;}',
      '.epf-bar-btn svg{width:15px;height:15px;flex:none;}',
      '.epf-bar-btn:active{transform:translateY(2px);box-shadow:0 1px 0 rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.12);}',
      '@media (max-width:340px){.epf-bar-btn{font-size:11.5px;gap:3px;}.epf-bar-btn svg{width:13px;height:13px;}}',

      '#epf-modal{position:fixed;inset:0;z-index:2500;display:flex;align-items:center;justify-content:center;padding:calc(8px + env(safe-area-inset-top,0px)) 8px calc(8px + env(safe-area-inset-bottom,0px));}',
      '#epf-modal[hidden]{display:none !important;}',
      '.epf-backdrop{position:absolute;inset:0;background:rgba(3,6,12,.8);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px);}',
      '.epf-panel{position:relative;z-index:1;display:flex;flex-direction:column;width:min(100%,540px);max-height:calc(100vh - 16px);max-height:calc(100dvh - 16px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));overflow:hidden;border-radius:18px;background:linear-gradient(180deg,#1b2745 0%,#101a30 45%,#0a1122 100%);border:1.5px solid rgba(229,193,108,.55);box-shadow:0 24px 64px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.14);animation:epfPanelIn .22s cubic-bezier(.22,.8,.24,1);}',
      '@keyframes epfPanelIn{from{opacity:0;transform:translateY(10px) scale(.98);}to{opacity:1;transform:none;}}',
      '.epf-head{display:flex;align-items:center;gap:10px;padding:12px 12px 10px 14px;border-bottom:1px solid rgba(255,255,255,.08);background:linear-gradient(180deg,rgba(38,54,88,.9),rgba(20,30,52,.9));}',
      '.epf-head-ico{flex:none;display:grid;place-items:center;width:34px;height:34px;border-radius:10px;background:linear-gradient(180deg,#ffe07d,#e5a933 55%,#c28014);color:#1b1304;border:1px solid #fff2b8;box-shadow:0 2px 0 #7f5106;}',
      '.epf-head-ico svg{width:19px;height:19px;}',
      '.epf-head-text{flex:1;min-width:0;}',
      '.epf-title{margin:0;font-family:\'Do Hyeon\',\'Pretendard\',sans-serif;font-size:18px;line-height:1.15;color:#fbeec9;letter-spacing:.01em;text-shadow:0 2px 6px rgba(0,0,0,.5);}',
      '.epf-sub{margin:3px 0 0;font-size:11.5px;line-height:1.35;color:#93a3c2;}',
      '.epf-x{flex:none;display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;padding:0;border-radius:50%;border:1.5px solid rgba(229,193,108,.45);background:rgba(15,23,42,.8);color:#f3e3b5;cursor:pointer;}',
      '.epf-x svg{width:16px;height:16px;}',
      '.epf-tabs{display:flex;gap:6px;overflow-x:auto;padding:8px 10px;border-bottom:1px solid rgba(255,255,255,.07);background:rgba(9,14,26,.55);scrollbar-width:none;-webkit-overflow-scrolling:touch;}',
      '.epf-tabs::-webkit-scrollbar{display:none;}',
      '.epf-tab{position:relative;flex:none;display:inline-flex;align-items:center;gap:5px;height:32px;padding:0 10px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:#a9b7d4;font-family:\'Do Hyeon\',\'Pretendard\',sans-serif;font-size:12.5px;letter-spacing:.01em;white-space:nowrap;cursor:pointer;touch-action:manipulation;}',
      '.epf-tab svg{width:13px;height:13px;}',
      '.epf-tab.is-on{color:#1b1304;border-color:#fff2b8;background:linear-gradient(180deg,#ffe07d,#e5a933 55%,#c28014);box-shadow:0 2px 0 #7f5106,inset 0 1px 0 rgba(255,255,255,.55);}',
      '.epf-dot{position:absolute;top:2px;right:2px;width:7px;height:7px;border-radius:50%;background:#ff6b5e;box-shadow:0 0 0 2px #0b1222;}',
      '.epf-dot[hidden]{display:none !important;}',
      '.epf-body{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:12px 12px 18px;}',
      '.epf-body::-webkit-scrollbar{width:6px;}',
      '.epf-body::-webkit-scrollbar-thumb{background:rgba(229,193,108,.3);border-radius:999px;}',

      '.epf-sec{margin-bottom:14px;}',
      '.epf-sec-title{display:flex;align-items:center;gap:6px;margin:0 0 8px;font-family:\'Do Hyeon\',\'Pretendard\',sans-serif;font-weight:400;font-size:14px;color:#f4e3b4;letter-spacing:.01em;}',
      '.epf-sec-title svg{color:#e2bd6a;flex:none;}',
      '.epf-count{font-family:\'Barlow Condensed\',\'Pretendard\',sans-serif;font-size:12.5px;color:#8fa3c7;margin-left:2px;}',
      '.epf-card-box{border-radius:14px;border:1px solid rgba(255,255,255,.1);background:linear-gradient(180deg,rgba(36,52,86,.5),rgba(15,23,42,.55));padding:10px;box-shadow:inset 0 1px 0 rgba(255,255,255,.06);}',
      '.epf-hint{font-size:11.5px;line-height:1.5;color:#93a3c2;margin:0 0 8px;}',
      '.epf-hint-box{display:flex;gap:7px;align-items:flex-start;padding:9px 10px;border-radius:12px;border:1px solid rgba(229,193,108,.32);background:rgba(229,169,51,.1);color:#e9d9ae;font-size:11.5px;line-height:1.5;margin-bottom:10px;}',
      '.epf-hint-box svg{flex:none;margin-top:2px;color:#e2bd6a;}',
      '.epf-empty{padding:22px 12px;text-align:center;font-size:12.5px;color:#8fa0c0;border:1px dashed rgba(255,255,255,.14);border-radius:14px;line-height:1.6;}',
      '.epf-empty svg{display:block;margin:0 auto 8px;color:#5f7196;}',
      '.epf-loading{padding:28px 10px;text-align:center;font-size:12.5px;color:#93a3c2;}',
      '.epf-err{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 12px;border-radius:12px;border:1px solid rgba(224,113,109,.45);background:rgba(224,113,109,.12);color:#f4b7b4;font-size:12.5px;line-height:1.5;margin-bottom:10px;}',
      '.epf-err svg{flex:none;}',
      '.epf-msg{display:flex;align-items:flex-start;gap:6px;padding:9px 10px;border-radius:11px;font-size:12px;line-height:1.45;margin-bottom:10px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:#dbe5f7;}',
      '.epf-msg.is-ok{border-color:rgba(116,185,139,.5);background:rgba(116,185,139,.13);color:#bde6c8;}',
      '.epf-msg.is-err{border-color:rgba(224,113,109,.5);background:rgba(224,113,109,.13);color:#f6bdb9;}',
      '.epf-msg svg{flex:none;margin-top:1px;}',
      '.epf-toolbar{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;}',
      '.epf-toolbar-txt{font-size:11.5px;color:#93a3c2;line-height:1.4;}',

      '.epf-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:38px;padding:0 14px;border-radius:11px;font-family:\'Do Hyeon\',\'Pretendard\',sans-serif;font-size:13.5px;letter-spacing:.02em;line-height:1;cursor:pointer;touch-action:manipulation;border:1.5px solid transparent;white-space:nowrap;}',
      '.epf-btn svg{width:14px;height:14px;flex:none;}',
      '.epf-btn:disabled{opacity:.45;cursor:not-allowed;filter:grayscale(.4);}',
      '.epf-btn--gold{color:#1b1304;border-color:#fff2b8;background:linear-gradient(180deg,#ffe07d 0%,#e5a933 55%,#c28014 100%);box-shadow:0 3px 0 #7f5106,inset 0 1px 0 rgba(255,255,255,.55);text-shadow:0 1px 0 rgba(255,255,255,.4);}',
      '.epf-btn--gold:active:not(:disabled){transform:translateY(2px);box-shadow:0 1px 0 #7f5106;}',
      '.epf-btn--steel{color:#f3e3b5;border-color:rgba(229,193,108,.45);background:linear-gradient(180deg,#2a3b60 0%,#16223b 100%);box-shadow:0 3px 0 rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.16);}',
      '.epf-btn--steel:active:not(:disabled){transform:translateY(2px);box-shadow:0 1px 0 rgba(0,0,0,.45);}',
      '.epf-btn--danger{color:#ffe1de;border-color:rgba(224,113,109,.55);background:linear-gradient(180deg,#7e2b2a 0%,#4a1716 100%);box-shadow:0 3px 0 rgba(0,0,0,.45);}',
      '.epf-btn--danger:active:not(:disabled){transform:translateY(2px);box-shadow:0 1px 0 rgba(0,0,0,.45);}',
      '.epf-btn--sm{min-height:32px;padding:0 10px;font-size:12px;border-radius:9px;}',
      '.epf-btn--block{width:100%;}',

      '.epf-form-label{display:flex;align-items:center;gap:5px;margin:9px 0 5px;font-family:\'Do Hyeon\',\'Pretendard\',sans-serif;font-size:12.5px;color:#cbd8f0;}',
      '.epf-form-label:first-child{margin-top:0;}',
      '.epf-form-label svg{color:#e2bd6a;flex:none;}',
      '.epf-form-label span{margin-left:auto;color:#ffe9ab;font-size:12px;max-width:60%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.epf-input{width:100%;height:36px;padding:0 10px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:rgba(8,13,24,.75);color:#eef2fb;font-size:13px;outline:none;}',
      '.epf-input:focus{border-color:rgba(229,193,108,.7);box-shadow:0 0 0 2px rgba(229,193,108,.18);}',
      '.epf-input::placeholder{color:#66789c;}',
      '.epf-chips{display:flex;gap:5px;flex-wrap:wrap;margin-top:6px;}',
      '.epf-chip{height:27px;padding:0 10px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:#a9b7d4;font-size:11.5px;font-weight:700;cursor:pointer;line-height:1;font-family:\'Pretendard\',sans-serif;}',
      '.epf-chip.is-on{border-color:#ffe07d;color:#ffe9ab;background:rgba(229,169,51,.18);}',
      '.epf-tiles{max-height:200px;overflow-y:auto;padding:2px;margin-top:6px;}',
      '.epf-tiles::-webkit-scrollbar{width:5px;}',
      '.epf-tiles::-webkit-scrollbar-thumb{background:rgba(229,193,108,.26);border-radius:999px;}',
      '.epf-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(78px,1fr));gap:6px;}',
      '.epf-tile{position:relative;display:flex;flex-direction:column;padding:4px;border-radius:10px;border:1.5px solid rgba(255,255,255,.12);background:rgba(10,16,30,.7);color:#e9eefb;cursor:pointer;text-align:left;min-width:0;}',
      '.epf-tile:active{transform:scale(.97);}',
      '.epf-tile.is-sel{border-color:#ffe07d;box-shadow:0 0 0 2px rgba(255,224,125,.35),0 0 14px rgba(255,210,90,.35);background:rgba(60,46,12,.55);}',
      '.epf-tile-art{position:relative;display:block;width:100%;aspect-ratio:4/3;border-radius:7px;overflow:hidden;background:#0a1020;border:1px solid rgba(255,255,255,.12);}',
      '.epf-tile-art img,.epf-tile-art svg{display:block;width:100%;height:100%;object-fit:cover;}',
      '.epf-tile.r-UR .epf-tile-art{border-color:rgba(212,168,75,.85);box-shadow:0 0 8px rgba(212,168,75,.45);}',
      '.epf-tile.r-SR .epf-tile-art{border-color:rgba(167,155,208,.8);}',
      '.epf-tile.r-R .epf-tile-art{border-color:rgba(111,159,208,.65);}',
      '.epf-tile-name{display:block;margin-top:3px;font-size:10.5px;font-weight:700;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.epf-tile-meta{display:block;font-family:\'Barlow Condensed\',\'Pretendard\',sans-serif;font-size:10.5px;color:#93a3c2;line-height:1.2;}',
      '.epf-tile-cnt{position:absolute;top:6px;right:6px;min-width:18px;height:17px;padding:0 4px;border-radius:999px;background:rgba(8,12,22,.88);border:1px solid rgba(229,193,108,.6);color:#ffe9ab;font-family:\'Barlow Condensed\',\'Pretendard\',sans-serif;font-size:11px;font-weight:800;line-height:15px;text-align:center;}',
      '.epf-more{margin-top:6px;}',
      '.epf-nick-row{display:flex;align-items:center;gap:7px;margin-top:10px;}',
      '.epf-nick-row label{flex:none;font-size:11.5px;color:#93a3c2;}',
      '.epf-nick-row .epf-input{height:32px;font-size:12.5px;}',
      '.epf-sel-row{display:flex;align-items:center;gap:8px;margin:10px 0;padding:8px;border-radius:12px;border:1px dashed rgba(229,193,108,.4);background:rgba(8,13,24,.55);min-height:54px;}',
      '.epf-sel-txt{font-size:11.5px;color:#93a3c2;line-height:1.45;}',
      '.epf-sel-go{margin-left:auto;color:#e2bd6a;flex:none;}',

      '.epf-mini{width:48px;flex:none;text-align:center;}',
      '.epf-mini-art{width:48px;aspect-ratio:4/3;border-radius:6px;overflow:hidden;border:1px solid rgba(255,255,255,.16);background:#0a1020;}',
      '.epf-mini-art img,.epf-mini-art svg{width:100%;height:100%;object-fit:cover;display:block;}',
      '.epf-mini-name{display:block;margin-top:2px;font-size:9.5px;line-height:1.15;color:#c7d3ea;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.epf-swap{flex:none;color:#e2bd6a;display:inline-flex;align-items:center;}',
      '.epf-trade-row{display:flex;align-items:center;gap:8px;padding:8px;border-radius:12px;border:1px solid rgba(255,255,255,.1);background:rgba(12,19,35,.65);margin-bottom:6px;}',
      '.epf-trade-cards{display:flex;align-items:center;gap:6px;flex:1;min-width:0;}',
      '.epf-trade-info{min-width:0;padding-left:2px;}',
      '.epf-trade-code{display:block;font-family:\'Barlow Condensed\',\'Pretendard\',sans-serif;font-size:11.5px;color:#8fa3c7;letter-spacing:.04em;}',
      '.epf-trade-side{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:4px;}',
      '.epf-trade-by{font-size:10.5px;color:#8fa3c7;white-space:nowrap;}',
      '.epf-badge{display:inline-flex;align-items:center;gap:4px;height:22px;padding:0 8px;border-radius:999px;font-family:\'Do Hyeon\',\'Pretendard\',sans-serif;font-size:11px;line-height:1;white-space:nowrap;}',
      '.epf-badge svg{width:11px;height:11px;}',
      '.epf-badge--win{background:linear-gradient(180deg,#ffe07d,#d49a22);color:#1b1304;border:1px solid #fff2b8;}',
      '.epf-badge--lose{background:linear-gradient(180deg,#7a2b2a,#4a1716);color:#ffd9d5;border:1px solid rgba(224,113,109,.6);}',
      '.epf-badge--muted{background:rgba(255,255,255,.08);color:#9fb0cf;border:1px solid rgba(255,255,255,.14);}',
      '.epf-badge--gold{background:rgba(229,169,51,.2);color:#ffe6a3;border:1px solid rgba(229,193,108,.55);}',

      '.epf-wp{padding:10px;border-radius:14px;border:1px solid rgba(255,255,255,.1);background:linear-gradient(180deg,rgba(36,52,86,.5),rgba(13,20,36,.7));margin-bottom:10px;}',
      '.epf-wp-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;}',
      '.epf-wp-who{display:flex;align-items:center;gap:5px;min-width:0;font-size:12px;color:#dbe5f7;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;}',
      '.epf-wp-who b{font-family:\'Do Hyeon\',\'Pretendard\',sans-serif;font-weight:400;color:#ffe9ab;font-size:13px;}',
      '.epf-wp-who time{font-family:\'Barlow Condensed\',\'Pretendard\',sans-serif;font-size:11.5px;color:#8fa3c7;}',
      '.epf-wp-cards{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;}',
      '.epf-flip{position:relative;padding:0;border:0;background:none;aspect-ratio:5/7;perspective:700px;cursor:pointer;-webkit-tap-highlight-color:transparent;}',
      '.epf-flip-in{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .55s cubic-bezier(.3,.7,.3,1);border-radius:8px;}',
      '.epf-flip.is-flip .epf-flip-in{transform:rotateY(180deg);}',
      '.epf-flip-face{position:absolute;inset:0;border-radius:8px;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;border:1.5px solid rgba(229,193,108,.55);box-shadow:0 3px 10px rgba(0,0,0,.45);background:#0b1324;display:flex;align-items:center;justify-content:center;}',
      '.epf-flip-front img{width:100%;height:100%;object-fit:cover;display:block;}',
      '.epf-flip-back{transform:rotateY(180deg);background:linear-gradient(180deg,#1f2d4d,#0d1528);}',
      '.epf-flip-back img,.epf-flip-back svg{width:100%;height:100%;object-fit:cover;display:block;}',
      '.epf-flip-none{font-family:\'Barlow Condensed\',\'Pretendard\',sans-serif;font-size:24px;font-weight:800;color:#ffe9ab;}',
      '.epf-flip.is-picked .epf-flip-face{border-color:#ffe07d;box-shadow:0 0 14px rgba(255,210,90,.55);}',
      '.epf-flip.is-dim .epf-flip-front{filter:grayscale(.45) brightness(.6);}',
      '.epf-flip:active{transform:none;}',
      '.epf-wp-note{margin-top:7px;font-size:11px;color:#8fa3c7;display:flex;align-items:center;gap:5px;line-height:1.4;}',
      '.epf-wp-note svg{flex:none;}',

      '.epf-deck-now{display:flex;align-items:center;gap:7px;padding:9px 10px;border-radius:12px;border:1px solid rgba(229,193,108,.35);background:rgba(229,169,51,.1);color:#e9d9ae;font-size:11.5px;line-height:1.45;margin-bottom:10px;}',
      '.epf-deck-now svg{flex:none;color:#e2bd6a;}',
      '.epf-deck-now b{color:#ffe9ab;font-family:\'Barlow Condensed\',\'Pretendard\',sans-serif;font-size:13px;}',
      '.epf-slot{display:flex;flex-direction:column;gap:6px;padding:8px;border-radius:12px;border:1px solid rgba(255,255,255,.1);background:rgba(12,19,35,.62);margin-bottom:6px;}',
      '.epf-slot.is-filled{border-color:rgba(229,193,108,.35);background:linear-gradient(180deg,rgba(40,56,92,.55),rgba(13,20,36,.7));}',
      '.epf-slot.is-empty{flex-direction:row;align-items:center;}',
      '.epf-slot-top{display:flex;gap:8px;align-items:flex-start;}',
      '.epf-slot-no{flex:none;display:grid;place-items:center;width:32px;height:32px;border-radius:9px;border:1.5px solid rgba(229,193,108,.5);background:linear-gradient(180deg,#263656,#121b30);color:#ffe9ab;font-family:\'Barlow Condensed\',\'Pretendard\',sans-serif;font-weight:800;font-size:17px;line-height:1;}',
      '.epf-slot-main{flex:1;min-width:0;}',
      '.epf-slot-name{display:block;width:100%;height:28px;padding:0 7px;border-radius:8px;border:1px solid transparent;background:transparent;color:#f2e7c8;font-family:\'Do Hyeon\',\'Pretendard\',sans-serif;font-size:13.5px;outline:none;}',
      '.epf-slot-name:hover,.epf-slot-name:focus{border-color:rgba(229,193,108,.5);background:rgba(8,13,24,.7);}',
      '.epf-slot-meta{display:block;padding:0 7px;font-size:10.5px;color:#8fa3c7;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.epf-slot-arts{display:flex;gap:3px;padding:4px 7px 0;overflow:hidden;align-items:center;}',
      '.epf-slot-art{width:26px;height:20px;border-radius:4px;overflow:hidden;border:1px solid rgba(255,255,255,.14);background:#0a1020;flex:none;}',
      '.epf-slot-art img,.epf-slot-art svg{width:100%;height:100%;object-fit:cover;display:block;}',
      '.epf-slot-more{font-family:\'Barlow Condensed\',\'Pretendard\',sans-serif;font-size:11.5px;color:#8fa3c7;line-height:20px;}',
      '.epf-slot-btns{display:flex;gap:5px;justify-content:flex-end;}',
      '.epf-slot-empty-txt{flex:1;font-size:11.5px;color:#6f82a8;min-width:0;}',

      '.epf-hist-sum{display:flex;gap:6px;margin-bottom:10px;}',
      '.epf-stat{flex:1;padding:8px 4px;border-radius:12px;border:1px solid rgba(255,255,255,.1);background:rgba(12,19,35,.65);text-align:center;}',
      '.epf-stat b{display:block;font-family:\'Barlow Condensed\',\'Pretendard\',sans-serif;font-size:21px;line-height:1;color:#ffe9ab;}',
      '.epf-stat span{display:block;margin-top:3px;font-size:10.5px;color:#8fa3c7;}',
      '.epf-hist-row{display:flex;align-items:center;gap:8px;padding:8px;border-radius:12px;border:1px solid rgba(255,255,255,.1);background:rgba(12,19,35,.62);margin-bottom:6px;}',
      '.epf-hist-row.is-win{border-color:rgba(229,193,108,.4);}',
      '.epf-hist-main{flex:1;min-width:0;}',
      '.epf-hist-opp{display:block;font-family:\'Do Hyeon\',\'Pretendard\',sans-serif;font-weight:400;font-size:13.5px;color:#eef3fd;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.epf-hist-score{font-style:normal;margin-left:6px;font-family:\'Barlow Condensed\',\'Pretendard\',sans-serif;font-size:13px;color:#ffe9ab;}',
      '.epf-hist-sub{display:block;margin-top:2px;font-size:10.5px;color:#8fa3c7;font-family:\'Barlow Condensed\',\'Pretendard\',sans-serif;}',
      '.epf-hist-mvp{flex:none;display:flex;align-items:center;gap:5px;}',
      '.epf-hist-mvp-art{width:38px;height:29px;border-radius:5px;overflow:hidden;border:1px solid rgba(229,193,108,.4);background:#0a1020;flex:none;}',
      '.epf-hist-mvp-art img,.epf-hist-mvp-art svg{width:100%;height:100%;object-fit:cover;display:block;}',
      '.epf-hist-mvp-txt{min-width:0;max-width:64px;}',
      '.epf-hist-mvp-txt small{display:block;font-family:\'Barlow Condensed\',\'Pretendard\',sans-serif;font-size:9.5px;color:#e2bd6a;line-height:1;letter-spacing:.06em;}',
      '.epf-hist-mvp-txt span{display:block;font-size:10px;color:#c7d3ea;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',

      '.epf-equipped{padding:10px;border-radius:14px;border:1.5px solid rgba(229,193,108,.55);background:linear-gradient(180deg,rgba(70,54,16,.5),rgba(20,16,8,.6));margin-bottom:12px;display:flex;align-items:center;gap:9px;}',
      '.epf-equipped small{display:block;font-size:10.5px;color:#c9b78b;}',
      '.epf-equipped b{display:block;font-family:\'Do Hyeon\',\'Pretendard\',sans-serif;font-weight:400;font-size:17px;color:#ffe9ab;}',
      '.epf-equipped-main{flex:1;min-width:0;}',
      '.epf-ach{display:flex;align-items:center;gap:9px;padding:9px;border-radius:12px;border:1px solid rgba(255,255,255,.1);background:rgba(12,19,35,.62);margin-bottom:6px;}',
      '.epf-ach.is-unlocked{border-color:rgba(229,193,108,.42);background:linear-gradient(180deg,rgba(48,64,100,.55),rgba(13,20,36,.72));}',
      '.epf-ach-ico{flex:none;display:grid;place-items:center;width:36px;height:36px;border-radius:10px;border:1.5px solid rgba(255,255,255,.15);background:rgba(255,255,255,.05);color:#7386aa;}',
      '.epf-ach.is-unlocked .epf-ach-ico,.epf-equipped .epf-ach-ico{color:#1b1304;border-color:#fff2b8;background:linear-gradient(180deg,#ffe07d,#e5a933 55%,#c28014);box-shadow:0 2px 0 #7f5106;}',
      '.epf-ach-ico svg{width:18px;height:18px;}',
      '.epf-ach-main{flex:1;min-width:0;}',
      '.epf-ach-name{display:block;font-family:\'Do Hyeon\',\'Pretendard\',sans-serif;font-weight:400;font-size:14px;color:#f2f6ff;}',
      '.epf-ach-desc{display:block;margin-top:2px;font-size:11px;color:#8fa3c7;line-height:1.35;}',
      '.epf-ach-prog{display:block;margin-top:3px;font-family:\'Barlow Condensed\',\'Pretendard\',sans-serif;font-size:12px;color:#8fa3c7;}',
      '.epf-ach-prog.is-ok{color:#e2bd6a;}',
      '.epf-ach-lock{flex:none;color:#5f7196;display:inline-flex;}',
      '.epf-ach-btn{flex:none;}',

      '.epf-dex-top{padding:12px;border-radius:14px;border:1px solid rgba(255,255,255,.1);background:linear-gradient(180deg,rgba(36,52,86,.55),rgba(13,20,36,.72));margin-bottom:12px;}',
      '.epf-dex-num{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:7px;}',
      '.epf-dex-num b{font-family:\'Barlow Condensed\',\'Pretendard\',sans-serif;font-size:26px;line-height:1;color:#ffe9ab;}',
      '.epf-dex-num b small{font-size:14px;color:#93a3c2;}',
      '.epf-dex-num span{font-family:\'Barlow Condensed\',\'Pretendard\',sans-serif;font-size:14px;color:#e2bd6a;}',
      '.epf-bar-track{position:relative;height:12px;border-radius:999px;background:rgba(6,10,20,.85);border:1px solid rgba(255,255,255,.12);overflow:hidden;}',
      '.epf-bar-fill{position:absolute;left:0;top:0;bottom:0;border-radius:999px;background:linear-gradient(90deg,#c28014,#ffe07d);box-shadow:0 0 10px rgba(255,210,90,.4);transition:width .4s ease;}',
      '.epf-bar-marks{position:relative;height:16px;margin-top:4px;}',
      '.epf-bar-mark{position:absolute;top:0;transform:translateX(-50%);font-family:\'Barlow Condensed\',\'Pretendard\',sans-serif;font-size:11px;color:#8fa3c7;}',
      '.epf-bar-mark:last-child{transform:translateX(-100%);}',
      '.epf-bar-mark.is-hit{color:#ffe9ab;}',
      '.epf-ms{display:flex;align-items:center;gap:9px;padding:9px;border-radius:12px;border:1px solid rgba(255,255,255,.1);background:rgba(12,19,35,.62);margin-bottom:6px;}',
      '.epf-ms.is-claimable{border-color:rgba(229,193,108,.55);background:linear-gradient(180deg,rgba(48,64,100,.6),rgba(13,20,36,.75));}',
      '.epf-ms.is-claimed{opacity:.78;}',
      '.epf-ms-pct{flex:none;display:grid;place-items:center;width:48px;height:38px;border-radius:10px;border:1.5px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);font-family:\'Barlow Condensed\',\'Pretendard\',sans-serif;font-weight:800;font-size:18px;color:#9fb0cf;line-height:1;}',
      '.epf-ms.is-claimable .epf-ms-pct{color:#1b1304;border-color:#fff2b8;background:linear-gradient(180deg,#ffe07d,#e5a933 55%,#c28014);}',
      '.epf-ms.is-claimed .epf-ms-pct{color:#1b1304;border-color:rgba(229,193,108,.5);background:linear-gradient(180deg,#cbb27a,#8a6a2a);}',
      '.epf-ms-main{flex:1;min-width:0;}',
      '.epf-ms-reward{display:flex;align-items:center;gap:7px;flex-wrap:wrap;font-size:12px;color:#f2f6ff;font-weight:700;}',
      '.epf-ms-reward i{display:inline-flex;align-items:center;gap:3px;font-style:normal;font-family:\'Barlow Condensed\',\'Pretendard\',sans-serif;font-size:14px;color:#ffe9ab;}',
      '.epf-ms-reward svg{color:#e2bd6a;}',
      '.epf-ms-need{display:block;margin-top:2px;font-size:10.5px;color:#8fa3c7;}',

      '.epf-ci-banner{display:flex;align-items:center;gap:9px;padding:10px;border-radius:14px;border:1.5px solid rgba(229,193,108,.5);background:linear-gradient(180deg,rgba(48,64,100,.6),rgba(13,20,36,.75));margin-bottom:12px;}',
      '.epf-ci-banner-dot{flex:none;display:grid;place-items:center;width:36px;height:36px;border-radius:10px;border:1.5px solid #fff2b8;background:linear-gradient(180deg,#ffe07d,#e5a933 55%,#c28014);color:#1b1304;}',
      '.epf-ci-banner-dot svg{width:18px;height:18px;}',
      '.epf-ci-banner-txt{flex:1;min-width:0;}',
      '.epf-ci-banner b{display:block;font-family:\'Do Hyeon\',\'Pretendard\',sans-serif;font-weight:400;font-size:15px;color:#f8ebc8;line-height:1.25;}',
      '.epf-ci-banner small{display:block;margin-top:2px;font-size:11px;color:#93a3c2;line-height:1.35;}',
      /* v1.6.25: 7일 출석 보드 카드형 캘린더 그리드 + 출석 완료 스탬프 */
      '.epf-ci-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;}',
      '.epf-ci{position:relative;overflow:hidden;border-radius:15px;border:1.5px solid rgba(255,255,255,.12);background:linear-gradient(180deg,rgba(28,39,66,.88),rgba(10,16,30,.88));padding:9px 6px 8px;text-align:center;min-width:0;min-height:106px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:4px;box-shadow:0 4px 12px rgba(0,0,0,.28);}',
      '.epf-ci::before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:linear-gradient(90deg,rgba(229,193,108,.55),rgba(125,211,252,.45));opacity:.6;}',
      '.epf-ci-day{display:inline-block;font-size:10px;font-weight:800;letter-spacing:.06em;color:#9db0d4;font-family:\'Barlow Condensed\',\'Pretendard\',sans-serif;line-height:1.3;padding:1px 7px;border-radius:999px;background:rgba(255,255,255,.07);white-space:nowrap;}',
      '.epf-ci-ico{margin:2px auto 1px;width:36px;height:36px;display:grid;place-items:center;border-radius:11px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);color:#9db0d4;}',
      '.epf-ci-ico svg{width:18px;height:18px;}',
      '.epf-ci-rw{display:block;font-size:10.5px;line-height:1.25;color:#dbe5f7;font-weight:800;word-break:keep-all;}',
      '.epf-ci.is-day7{grid-column:span 2;}',
      '.epf-ci.is-day7 .epf-ci-ico{width:42px;height:42px;}',
      '.epf-ci.is-today{border-color:#ffe07d;background:linear-gradient(180deg,rgba(90,68,20,.78),rgba(24,18,8,.84));box-shadow:0 0 0 2px rgba(255,210,90,.3),0 0 18px rgba(255,210,90,.36);animation:epfTodayPulse 1.6s ease-in-out infinite;}',
      '.epf-ci.is-today .epf-ci-ico{color:#1b1304;border-color:#fff2b8;background:linear-gradient(180deg,#ffe07d,#e5a933 55%,#c28014);}',
      '.epf-ci.is-today .epf-ci-day{background:#ffe07d;color:#1b1304;}',
      '.epf-ci.is-today .epf-ci-rw{color:#fff1c8;}',
      '@keyframes epfTodayPulse{0%,100%{box-shadow:0 0 0 2px rgba(255,210,90,.28),0 0 14px rgba(255,210,90,.3)}50%{box-shadow:0 0 0 3px rgba(255,210,90,.5),0 0 24px rgba(255,210,90,.5)}}',
      '.epf-ci.is-claimed{border-color:rgba(229,193,108,.42);background:linear-gradient(180deg,rgba(38,48,74,.72),rgba(14,20,36,.82));}',
      '.epf-ci.is-claimed .epf-ci-ico{color:#1b1304;border-color:rgba(229,193,108,.65);background:linear-gradient(180deg,#d9c084,#9a7a34);}',
      '.epf-ci.is-claimed .epf-ci-rw{color:#8f9fbd;}',
      '.epf-ci-stamp{position:absolute;left:50%;top:54%;transform:translate(-50%,-50%) rotate(-12deg);display:inline-flex;align-items:center;gap:2px;padding:2px 7px;border:2px solid #f87171;border-radius:8px;color:#f87171;font-family:\'Do Hyeon\',\'Pretendard\',sans-serif;font-size:12.5px;letter-spacing:.03em;background:rgba(34,10,14,.66);white-space:nowrap;pointer-events:none;box-shadow:inset 0 0 0 1px rgba(248,113,113,.22),0 2px 8px rgba(0,0,0,.35);animation:epfStampIn .46s cubic-bezier(.2,1.5,.4,1) both;}',
      '.epf-ci-stamp svg{width:10px;height:10px;}',
      '.epf-ci.is-today.is-claimed .epf-ci-stamp{border-color:#34d399;color:#86efac;background:rgba(8,32,20,.68);box-shadow:inset 0 0 0 1px rgba(52,211,153,.28),0 2px 8px rgba(0,0,0,.35);}',
      '@keyframes epfStampIn{0%{opacity:0;transform:translate(-50%,-50%) rotate(-12deg) scale(2.3)}60%{opacity:1;transform:translate(-50%,-50%) rotate(-12deg) scale(.92)}100%{opacity:1;transform:translate(-50%,-50%) rotate(-12deg) scale(1)}}'
    ].join('\n');
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.type = 'text/css';
    st.appendChild(document.createTextNode(css));
    document.head.appendChild(st);
  }

  /* ======================================================================
   *  상단 기능 바 · 모달 골격
   * ====================================================================== */
  function mountBar() {
    if (document.getElementById(BAR_ID)) return;
    var topbar = document.querySelector('.topbar') || document.getElementById('topbar');
    if (!topbar || !topbar.parentNode) return;
    var bar = document.createElement('div');
    bar.id = BAR_ID;
    bar.setAttribute('role', 'navigation');
    bar.setAttribute('aria-label', '덱 슬롯 · 전적');
    var inner = '<div class="epf-bar-inner">';
    for (var i = 0; i < BAR_BUTTONS.length; i++) {
      var b = BAR_BUTTONS[i];
      inner += '<button type="button" class="epf-bar-btn" data-epf-open="' + b.id + '" aria-haspopup="dialog">' + icon(b.icon, 15) + '<span>' + esc(b.label) + '</span></button>';
    }
    inner += '</div>';
    bar.innerHTML = inner;
    topbar.parentNode.insertBefore(bar, topbar.nextSibling);

    var setTop = function () {
      try {
        document.documentElement.style.setProperty('--epf-topbar-h', Math.max(0, topbar.offsetHeight) + 'px');
      } catch (e) {}
    };
    setTop();
    if (typeof ResizeObserver !== 'undefined') {
      try { new ResizeObserver(setTop).observe(topbar); } catch (e) {}
    }
    window.addEventListener('resize', setTop);
    window.addEventListener('orientationchange', function () { setTimeout(setTop, 120); });
    setTimeout(setTop, 250);
    setTimeout(setTop, 1000);
    bar.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('[data-epf-open]') : null;
      if (!btn) return;
      play('tap');
      openHub(btn.getAttribute('data-epf-open'));
    });
  }

  function mountModal() {
    if (document.getElementById(MODAL_ID)) return;
    var m = document.createElement('div');
    m.id = MODAL_ID;
    m.hidden = true;
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.setAttribute('aria-labelledby', 'epf-title');
    m.innerHTML =
      '<div class="epf-backdrop" data-epf-close></div>' +
      '<div class="epf-panel" role="document">' +
        '<div class="epf-head">' +
          '<div class="epf-head-ico" id="epf-head-ico" aria-hidden="true"></div>' +
          '<div class="epf-head-text">' +
            '<h2 class="epf-title" id="epf-title">기능 허브</h2>' +
            '<p class="epf-sub" id="epf-sub"></p>' +
          '</div>' +
          '<button type="button" class="epf-x" id="epf-close" data-epf-close aria-label="닫기">' + icon('x', 16) + '</button>' +
        '</div>' +
        '<div class="epf-tabs" id="epf-tabs" role="tablist" aria-label="기능 탭"></div>' +
        '<div class="epf-body" id="epf-body"></div>' +
      '</div>';
    document.body.appendChild(m);
    m.addEventListener('click', onModalClick);
    m.addEventListener('change', onModalChange);
    m.addEventListener('input', onModalInput);
    renderTabs();
    renderHead();
  }

  function openHub(pane) {
    mountModal();
    ST.open = true;
    ST.pane = PANE_IDS.indexOf(pane) >= 0 ? pane : 'decks';
    var ps = PANE_STATE[ST.pane];
    if (ps) { ps.msg = null; if ('error' in ps) ps.error = ''; }
    if (ST.pane === 'ach') markAchSeen();
    var m = document.getElementById(MODAL_ID);
    if (m) m.hidden = false;
    try { document.body.classList.add('no-scroll'); } catch (e) {}
    renderTabs();
    renderHead();
    loadPane(ST.pane);
    refreshDots();
  }

  function closeModal() {
    ST.open = false;
    var m = document.getElementById(MODAL_ID);
    if (m) m.hidden = true;
    try { document.body.classList.remove('no-scroll'); } catch (e) {}
    PANE_STATE.wonder.active = null;
    PANE_STATE.wonder.activeCardId = '';
  }

  function switchPane(pane) {
    if (PANE_IDS.indexOf(pane) < 0 || pane === ST.pane) return;
    play('tap');
    ST.pane = pane;
    var ps = PANE_STATE[pane];
    if (ps) { ps.msg = null; if ('error' in ps) ps.error = ''; }
    if (pane === 'ach') markAchSeen();
    if (ps && !ps.loaded) ps.loading = true;
    renderTabs();
    renderHead();
    renderBody();
    loadPane(pane);
  }

  function renderHead() {
    var meta = null;
    for (var i = 0; i < PANES.length; i++) if (PANES[i].id === ST.pane) meta = PANES[i];
    if (!meta) meta = PANES[0];
    var ic = document.getElementById('epf-head-ico');
    var ti = document.getElementById('epf-title');
    var su = document.getElementById('epf-sub');
    if (ic) ic.innerHTML = icon(meta.icon, 19);
    if (ti) ti.textContent = meta.title;
    if (su) su.textContent = meta.sub;
  }

  function renderTabs() {
    var el = document.getElementById('epf-tabs');
    if (!el) return;
    var html = '';
    for (var i = 0; i < PANES.length; i++) {
      var p = PANES[i];
      var on = ST.pane === p.id;
      html += '<button type="button" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" class="epf-tab' + (on ? ' is-on' : '') + '" data-epf-tab="' + p.id + '">' +
        icon(p.icon, 13) + '<span>' + esc(p.label) + '</span>' +
        (p.dot ? '<span class="epf-dot" data-epf-dot="' + p.dot + '"' + (DOTS[p.dot] ? '' : ' hidden') + '></span>' : '') +
        '</button>';
    }
    el.innerHTML = html;
  }

  function updateDots() {
    var els = document.querySelectorAll('#epf-tabs [data-epf-dot]');
    for (var i = 0; i < els.length; i++) {
      var k = els[i].getAttribute('data-epf-dot');
      if (DOTS[k]) els[i].removeAttribute('hidden');
      else els[i].setAttribute('hidden', '');
    }
  }

  function markAchSeen() {
    try {
      var s = snap() || {};
      var titles = computeTitles(s);
      var cnt = 0;
      for (var i = 0; i < titles.length; i++) if (titles[i].unlocked) cnt++;
      localStorage.setItem('epf_ach_seen', String(cnt));
    } catch (e) {}
    DOTS.ach = false;
    updateDots();
  }

  function refreshDots() {
    api('GET', 'api/checkin').then(function (res) {
      if (res && res.ok) {
        PANE_STATE.checkin.data = res;
        PANE_STATE.checkin.loaded = true;
        DOTS.checkin = !res.checkedToday;
      }
    }).catch(function () {}).then(function () {
      return api('GET', 'api/dex/rewards').then(function (res) {
        if (res && res.ok) {
          PANE_STATE.dex.claimed = res.claimed || [];
          if (res.milestones) {
            for (var k in res.milestones) if (Object.prototype.hasOwnProperty.call(res.milestones, k)) DEX_REWARD_FALLBACK[k] = res.milestones[k];
          }
          PANE_STATE.dex.loaded = true;
          var s = snap() || {};
          var unique = Number(s.uniqueOwned) || 0;
          var total = totalCardsCount();
          var claimed = PANE_STATE.dex.claimed;
          var canAny = false;
          for (var i = 0; i < DEX_MILESTONES.length; i++) {
            var m = DEX_MILESTONES[i];
            if (claimed.indexOf(m) < 0 && unique >= Math.ceil(total * m / 100)) canAny = true;
          }
          DOTS.dex = canAny;
        }
      }).catch(function () {});
    }).then(function () {
      return api('GET', 'api/profile').then(function (res) {
        var after = null;
        if (res && res.ok) {
          PANE_STATE.ach.titleId = res.titleId || '';
          cacheTitle(PANE_STATE.ach.titleId, res.titleName || '');
          PANE_STATE.ach.loaded = true;
          var s = snap() || {};
          var titles = computeTitles(s);
          var cnt = 0;
          for (var i = 0; i < titles.length; i++) if (titles[i].unlocked) cnt++;
          var seen = 0;
          try { seen = Number(localStorage.getItem('epf_ach_seen') || 0) || 0; } catch (e) {}
          DOTS.ach = cnt > seen;
          // 허브를 열 때마다 서버 컬렉션과 대조해 친구가 완료한 교환 등을 반영한다.
          if (res.myCollection) after = ensureSynced(res.myCollection);
        }
        return after;
      }).catch(function () {});
    }).then(function () {
      updateDots();
      if (ST.open && ST.pane === 'ach') renderBody();
    });
  }

  /* ======================================================================
   *  데이터 로더
   * ====================================================================== */
  function resetTransient(paneState) {
    paneState.msg = null;
  }

  function loadPane(pane) {
    if (pane === 'trade') return loadTrade();
    if (pane === 'wonder') return loadWonder();
    if (pane === 'decks') return loadDecks();
    if (pane === 'history') return loadHistory();
    if (pane === 'ach') return loadAch();
    if (pane === 'dex') return loadDex();
    if (pane === 'checkin') return loadCheckin();
    return Promise.resolve();
  }

  function isPaneLoaded(pane) {
    var ps = PANE_STATE[pane];
    return !!(ps && ps.loaded);
  }

  function renderLoadingIfNeeded(pane) {
    var ps = PANE_STATE[pane];
    if (!ps) return;
    if (!ps.loaded) { ps.loading = true; renderBody(); }
  }

  function loadTrade() {
    var t = PANE_STATE.trade;
    if (!t.loaded) { t.loading = true; renderBody(); }
    return api('GET', 'api/trades').then(function (res) {
      if (!res || !res.ok) throw new Error((res && res.error) || '교환 정보를 불러오지 못했어요.');
      return ensureSynced(res.myCollection).then(function () {
        t.openTrades = res.openTrades || [];
        t.history = res.history || [];
        t.loaded = true;
        t.loading = false;
        t.error = '';
        if (ST.open && ST.pane === 'trade') renderBody();
      });
    }).catch(function (e) {
      t.loading = false;
      t.error = friendlyError(e);
      if (ST.open && ST.pane === 'trade') renderBody();
    });
  }

  function loadWonder() {
    var w = PANE_STATE.wonder;
    if (!w.loaded) { w.loading = true; renderBody(); }
    return api('GET', 'api/wonder/list').then(function (res) {
      if (!res || !res.ok) throw new Error((res && res.error) || '원더 픽을 불러오지 못했어요.');
      return ensureSynced(res.myCollection).then(function () {
        w.picks = res.picks || [];
        w.loaded = true;
        w.loading = false;
        w.error = '';
        if (ST.open && ST.pane === 'wonder') renderBody();
      });
    }).catch(function (e) {
      w.loading = false;
      w.error = friendlyError(e);
      if (ST.open && ST.pane === 'wonder') renderBody();
    });
  }

  function loadDecks() {
    var d = PANE_STATE.decks;
    if (!d.loaded) { d.loading = true; renderBody(); }
    return api('GET', 'api/decks').then(function (res) {
      if (!res || !res.ok) throw new Error((res && res.error) || '덱 목록을 불러오지 못했어요.');
      d.list = res.decks || [];
      d.loaded = true;
      d.loading = false;
      d.error = '';
      if (ST.open && ST.pane === 'decks') renderBody();
    }).catch(function (e) {
      d.loading = false;
      d.error = friendlyError(e);
      if (ST.open && ST.pane === 'decks') renderBody();
    });
  }

  function loadHistory() {
    var hs = PANE_STATE.history;
    if (!hs.loaded) { hs.loading = true; renderBody(); }
    return api('GET', 'api/history').then(function (res) {
      if (!res || !res.ok) throw new Error((res && res.error) || '전적을 불러오지 못했어요.');
      hs.list = res.history || [];
      hs.loaded = true;
      hs.loading = false;
      hs.error = '';
      if (ST.open && ST.pane === 'history') renderBody();
    }).catch(function (e) {
      hs.loading = false;
      hs.error = friendlyError(e);
      if (ST.open && ST.pane === 'history') renderBody();
    });
  }

  function loadAch() {
    var a = PANE_STATE.ach;
    if (!a.loaded) { a.loading = true; renderBody(); }
    return api('GET', 'api/profile').then(function (res) {
      if (res && res.ok) {
        a.titleId = res.titleId || '';
        cacheTitle(a.titleId, res.titleName || '');
      }
      a.loaded = true;
      a.loading = false;
      a.error = '';
      if (ST.open && ST.pane === 'ach') renderBody();
    }).catch(function (e) {
      a.loading = false;
      a.error = friendlyError(e);
      a.loaded = true;
      if (ST.open && ST.pane === 'ach') renderBody();
    });
  }

  function loadDex() {
    var d = PANE_STATE.dex;
    if (!d.loaded) { d.loading = true; renderBody(); }
    return api('GET', 'api/dex/rewards').then(function (res) {
      if (!res || !res.ok) throw new Error((res && res.error) || '도감 보상 정보를 불러오지 못했어요.');
      d.claimed = res.claimed || [];
      if (res.milestones) {
        for (var k in res.milestones) if (Object.prototype.hasOwnProperty.call(res.milestones, k)) DEX_REWARD_FALLBACK[k] = res.milestones[k];
      }
      d.loaded = true;
      d.loading = false;
      d.error = '';
      if (ST.open && ST.pane === 'dex') renderBody();
    }).catch(function (e) {
      d.loading = false;
      d.error = friendlyError(e);
      if (ST.open && ST.pane === 'dex') renderBody();
    });
  }

  function loadCheckin() {
    var c = PANE_STATE.checkin;
    if (!c.loaded) { c.loading = true; renderBody(); }
    return api('GET', 'api/checkin').then(function (res) {
      if (!res || !res.ok) throw new Error((res && res.error) || '출석 정보를 불러오지 못했어요.');
      c.data = res;
      c.loaded = true;
      c.loading = false;
      c.error = '';
      DOTS.checkin = !res.checkedToday;
      updateDots();
      if (ST.open && ST.pane === 'checkin') renderBody();
    }).catch(function (e) {
      c.loading = false;
      c.error = friendlyError(e);
      if (ST.open && ST.pane === 'checkin') renderBody();
    });
  }

  function friendlyError(e) {
    var msg = e && e.message ? String(e.message) : '';
    if (!msg || /failed to fetch|networkerror|load failed/i.test(msg)) return '서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.';
    return msg;
  }

  /* ======================================================================
   *  모달 본문 렌더
   * ====================================================================== */
  function renderBody() {
    if (!ST.open) return;
    var body = document.getElementById('epf-body');
    if (!body) return;
    var html = '';
    if (ST.pane === 'trade') html = tradePaneHTML();
    else if (ST.pane === 'wonder') html = wonderPaneHTML();
    else if (ST.pane === 'decks') html = decksPaneHTML();
    else if (ST.pane === 'history') html = historyPaneHTML();
    else if (ST.pane === 'ach') html = achPaneHTML();
    else if (ST.pane === 'dex') html = dexPaneHTML();
    else if (ST.pane === 'checkin') html = checkinPaneHTML();
    body.innerHTML = html;
  }

  function errHTML(ps) {
    if (!ps.error) return '';
    return '<div class="epf-err">' + icon('alert', 15) + '<span>' + esc(ps.error) + '</span>' +
      '<button type="button" class="epf-btn epf-btn--steel epf-btn--sm" data-epf-act="retry">다시 시도</button></div>';
  }
  function msgHTML(msg) {
    if (!msg) return '';
    var isErr = msg.type === 'error';
    return '<div class="epf-msg ' + (isErr ? 'is-err' : 'is-ok') + '">' + icon(isErr ? 'alert' : 'check', 14) + '<span>' + esc(msg.text) + '</span></div>';
  }
  function loadingHTML() {
    return '<div class="epf-loading">불러오는 중...</div>';
  }

  /* ── #1 교환 ─────────────────────────────────────────────── */

  function tileHTML(card, count, selected, act) {
    var r = rarityOf(card);
    return '<button type="button" class="epf-tile r-' + esc(r) + (selected ? ' is-sel' : '') + '" data-epf-act="' + act + '" data-id="' + esc(card.id) + '" aria-pressed="' + (selected ? 'true' : 'false') + '">' +
      '<span class="epf-tile-art">' + artHTML(card) + '</span>' +
      (count > 0 ? '<span class="epf-tile-cnt">x' + count + '</span>' : '') +
      '<span class="epf-tile-name">' + esc(card.name || card.id) + '</span>' +
      '<span class="epf-tile-meta">' + esc(rarityName(r)) + ' · ' + esc(elName(card.element)) + '</span>' +
      '</button>';
  }

  function offerWrapHTML() {
    var t = PANE_STATE.trade;
    var s = snap() || {};
    var col = s.collection || {};
    var q = String(t.offerQuery || '').trim().toLowerCase();
    var list = [];
    for (var id in col) {
      if (!Object.prototype.hasOwnProperty.call(col, id)) continue;
      if (!(Number(col[id]) > 0)) continue;
      var c = cardById(id);
      if (!c) continue;
      if (q && String(c.name || '').toLowerCase().indexOf(q) < 0 && String(id).toLowerCase().indexOf(q) < 0) continue;
      list.push(c);
    }
    sortCards(list, t.offerQuery);
    if (!list.length) {
      return '<div class="epf-empty">' + icon('cards', 28) + (q ? '검색 결과가 없어요.' : '보유한 카드가 없어요.') + '</div>';
    }
    var shown = list.slice(0, t.offerLimit);
    var html = '';
    for (var i = 0; i < shown.length; i++) html += tileHTML(shown[i], Number(col[shown[i].id]) || 0, t.offer === shown[i].id, 'trade-offer');
    var out = '<div class="epf-grid">' + html + '</div>';
    if (list.length > shown.length) {
      out += '<button type="button" class="epf-btn epf-btn--steel epf-btn--sm epf-btn--block epf-more" data-epf-act="offer-more">더 보기 (' + shown.length + '/' + list.length + ')</button>';
    }
    return out;
  }

  function wantWrapHTML() {
    var t = PANE_STATE.trade;
    var s = snap() || {};
    var col = s.collection || {};
    var q = String(t.wantQuery || '').trim().toLowerCase();
    var all = allCards();
    var list = [];
    for (var i = 0; i < all.length; i++) {
      var c = all[i];
      if (!c) continue;
      if (t.wantRarity && t.wantRarity !== 'ALL' && c.rarity !== t.wantRarity) continue;
      if (q && String(c.name || '').toLowerCase().indexOf(q) < 0 && String(c.id).toLowerCase().indexOf(q) < 0) continue;
      list.push(c);
    }
    sortCards(list, t.wantQuery);
    if (!list.length) {
      return '<div class="epf-empty">' + icon('search', 28) + '조건에 맞는 카드가 없어요.</div>';
    }
    var shown = list.slice(0, t.wantLimit);
    var html = '';
    for (var j = 0; j < shown.length; j++) html += tileHTML(shown[j], Number(col[shown[j].id]) || 0, t.want === shown[j].id, 'trade-want');
    var out = '<div class="epf-grid">' + html + '</div>';
    if (list.length > shown.length) {
      out += '<button type="button" class="epf-btn epf-btn--steel epf-btn--sm epf-btn--block epf-more" data-epf-act="want-more">더 보기 (' + shown.length + '/' + list.length + ')</button>';
    }
    return out;
  }

  function refreshOfferGrid() {
    var wrap = document.getElementById('epf-offer-wrap');
    if (wrap) wrap.innerHTML = offerWrapHTML();
  }
  function refreshWantGrid() {
    var wrap = document.getElementById('epf-want-wrap');
    if (wrap) wrap.innerHTML = wantWrapHTML();
  }

  function miniHTML(card, id) {
    if (!card) {
      return '<div class="epf-mini"><div class="epf-mini-art"></div><span class="epf-mini-name">' + esc(id || '?') + '</span></div>';
    }
    return '<div class="epf-mini"><div class="epf-mini-art">' + artHTML(card) + '</div><span class="epf-mini-name">' + esc(card.name || id) + '</span></div>';
  }

  function tradeRowHTML(tr, col, mode) {
    var offerC = cardById(tr.offerCardId);
    var wantC = cardById(tr.wantCardId);
    var side = '';
    if (mode === 'accept') {
      var ownWant = Number(col[tr.wantCardId]) || 0;
      var can = ownWant > 0 && !ST.busy;
      side = '<div class="epf-trade-side">' +
        '<span class="epf-trade-by">' + esc(tr.ownerName) + ' · ' + timeAgo(tr.createdAt) + '</span>' +
        '<button type="button" class="epf-btn epf-btn--gold epf-btn--sm" data-epf-act="trade-accept" data-id="' + esc(tr.id) + '"' + (can ? '' : ' disabled') + '>' + (ownWant > 0 ? '수락' : '보유 없음') + '</button>' +
        '</div>';
    } else if (tr.status === 'open') {
      side = '<div class="epf-trade-side">' +
        '<span class="epf-badge epf-badge--gold">등록됨</span>' +
        '<button type="button" class="epf-btn epf-btn--danger epf-btn--sm" data-epf-act="trade-cancel" data-id="' + esc(tr.id) + '"' + (ST.busy ? ' disabled' : '') + '>취소</button>' +
        '</div>';
    } else {
      var badge = tr.status === 'done'
        ? '<span class="epf-badge epf-badge--win">' + icon('check', 11) + '완료</span>'
        : '<span class="epf-badge epf-badge--muted">취소됨</span>';
      var who = '';
      if (tr.status === 'done') who = tr.isMine ? ((tr.acceptorName || '친구') + ' 님이 수락') : '내가 수락';
      side = '<div class="epf-trade-side">' + badge +
        (who ? '<span class="epf-trade-by">' + esc(who) + ' · ' + timeAgo(tr.updatedAt) + '</span>' : '') +
        '</div>';
    }
    return '<div class="epf-trade-row">' +
      '<div class="epf-trade-cards">' +
        miniHTML(offerC, tr.offerCardId) +
        '<span class="epf-swap" aria-label="교환">' + icon('swap', 14) + '</span>' +
        miniHTML(wantC, tr.wantCardId) +
        '<div class="epf-trade-info"><span class="epf-trade-code">' + esc(tr.id) + '</span></div>' +
      '</div>' + side + '</div>';
  }

  function tradePaneHTML() {
    var t = PANE_STATE.trade;
    if (t.loading && !t.loaded) return loadingHTML();
    var s = snap() || {};
    var col = s.collection || {};
    var h = '';

    h += '<div class="epf-toolbar"><span class="epf-toolbar-txt">카드를 주고받을 상대를 찾아보세요.</span>' +
      '<button type="button" class="epf-btn epf-btn--steel epf-btn--sm" data-epf-act="reload">' + icon('refresh', 13) + '새로고침</button></div>';
    h += errHTML(t);
    h += msgHTML(t.msg);

    // 등록 폼
    h += '<div class="epf-sec">';
    h += '<h3 class="epf-sec-title">' + icon('swap', 14) + '새 교환 등록</h3>';
    h += '<div class="epf-card-box">';

    h += '<div class="epf-form-label">' + icon('up', 12) + '내가 주는 카드<span>' + esc(t.offer ? cardName(t.offer) : '선택 안 됨') + '</span></div>';
    h += '<input class="epf-input" type="search" inputmode="search" autocomplete="off" placeholder="보유 카드 검색" value="' + esc(t.offerQuery) + '" data-epf-input="offer-search">';
    h += '<div class="epf-tiles"><div id="epf-offer-wrap">' + offerWrapHTML() + '</div></div>';

    h += '<div class="epf-form-label">' + icon('down', 12) + '내가 받고 싶은 카드<span>' + esc(t.want ? cardName(t.want) : '선택 안 됨') + '</span></div>';
    h += '<input class="epf-input" type="search" inputmode="search" autocomplete="off" placeholder="카드 이름 검색" value="' + esc(t.wantQuery) + '" data-epf-input="want-search">';
    h += '<div class="epf-chips">';
    var rars = [['ALL', '전체'], ['UR', 'EX'], ['SR', '홀로'], ['R', '레어'], ['C', '일반']];
    for (var c = 0; c < rars.length; c++) {
      h += '<button type="button" class="epf-chip' + (t.wantRarity === rars[c][0] ? ' is-on' : '') + '" data-epf-act="want-rarity" data-rarity="' + rars[c][0] + '">' + rars[c][1] + '</button>';
    }
    h += '</div>';
    h += '<div class="epf-tiles"><div id="epf-want-wrap">' + wantWrapHTML() + '</div></div>';

    h += '<div class="epf-nick-row"><label for="epf-nick-input">교환 닉네임</label>' +
      '<input class="epf-input" id="epf-nick-input" type="text" maxlength="16" autocomplete="off" placeholder="트레이너" value="' + esc(getNick()) + '" data-epf-change="nick"></div>';

    var selHtml = '';
    if (t.offer || t.want) {
      selHtml += t.offer ? miniHTML(cardById(t.offer), t.offer) : '<span class="epf-sel-txt">주는 카드</span>';
      selHtml += '<span class="epf-swap">' + icon('swap', 14) + '</span>';
      selHtml += t.want ? miniHTML(cardById(t.want), t.want) : '<span class="epf-sel-txt">받고 싶은 카드</span>';
      selHtml += '<span class="epf-sel-go">' + icon('arrow-right', 16) + '</span>';
    } else {
      selHtml = '<span class="epf-sel-txt">위에서 내가 줄 카드와 받고 싶은 카드를 고르면 여기에 표시돼요.</span>';
    }
    h += '<div class="epf-sel-row">' + selHtml + '</div>';
    var canCreate = !!(t.offer && t.want) && !ST.busy;
    h += '<button type="button" class="epf-btn epf-btn--gold epf-btn--block" data-epf-act="trade-create"' + (canCreate ? '' : ' disabled') + '>' + icon('swap', 14) + '교환 등록</button>';
    h += '</div></div>';

    // 친구들의 열린 교환
    var opens = t.openTrades || [];
    var others = [];
    var mineOpen = [];
    for (var i = 0; i < opens.length; i++) {
      if (opens[i].isMine) mineOpen.push(opens[i]);
      else others.push(opens[i]);
    }
    h += '<div class="epf-sec">';
    h += '<h3 class="epf-sec-title">' + icon('users', 14) + '친구들의 열린 교환<span class="epf-count">' + others.length + '</span></h3>';
    if (!others.length) {
      h += '<div class="epf-empty">' + icon('swap', 28) + '친구들이 등록한 교환이 아직 없어요.<br>위에서 내 교환을 등록해 보세요.</div>';
    } else {
      for (var j = 0; j < others.length; j++) h += tradeRowHTML(others[j], col, 'accept');
    }
    h += '</div>';

    // 내가 등록한 교환
    h += '<div class="epf-sec">';
    h += '<h3 class="epf-sec-title">' + icon('tag', 14) + '내가 등록한 교환<span class="epf-count">' + mineOpen.length + '</span></h3>';
    if (!mineOpen.length) {
      h += '<div class="epf-empty">' + icon('tag', 28) + '열린 내 교환이 없어요.</div>';
    } else {
      for (var k = 0; k < mineOpen.length; k++) h += tradeRowHTML(mineOpen[k], col, 'mine');
    }
    h += '</div>';

    // 교환 기록
    var hist = t.history || [];
    h += '<div class="epf-sec">';
    h += '<h3 class="epf-sec-title">' + icon('clock', 14) + '교환 기록<span class="epf-count">' + hist.length + '</span></h3>';
    if (!hist.length) {
      h += '<div class="epf-empty">' + icon('clock', 28) + '완료된 교환 기록이 아직 없어요.</div>';
    } else {
      for (var q = 0; q < hist.length; q++) h += tradeRowHTML(hist[q], col, 'hist');
    }
    h += '</div>';

    return h;
  }

  function findTrade(id) {
    var t = PANE_STATE.trade;
    var lists = [t.openTrades || [], t.history || []];
    for (var l = 0; l < lists.length; l++) {
      for (var i = 0; i < lists[l].length; i++) if (lists[l][i].id === id) return lists[l][i];
    }
    return null;
  }

  function doTradeCreate() {
    var t = PANE_STATE.trade;
    if (ST.busy) return;
    if (!t.offer || !t.want) { toast('주고 싶은 카드와 받고 싶은 카드를 모두 선택해 주세요.', 'error'); return; }
    ST.busy = true;
    t.msg = null;
    renderBody();
    waitQuiet().then(function () { return flushSave(); }).then(function () {
      return api('POST', 'api/trade/create', { name: getNick(), offerCardId: t.offer, wantCardId: t.want });
    }).then(function (res) {
      ST.busy = false;
      if (!res || !res.ok) {
        t.msg = { type: 'error', text: (res && res.error) || '교환 등록에 실패했어요.' };
        toast(t.msg.text, 'error');
        renderBody();
        return;
      }
      t.offer = null;
      t.want = null;
      t.offerQuery = '';
      t.wantQuery = '';
      t.msg = { type: 'ok', text: '교환을 등록했어요! 코드 ' + res.trade.id + ' · 친구가 수락하면 카드가 자동으로 맞바뀝니다.' };
      toast('교환 등록 완료 (' + res.trade.id + ')');
      loadTrade();
    }).catch(function () {
      ST.busy = false;
      t.msg = { type: 'error', text: '서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.' };
      renderBody();
    });
  }

  function doTradeAccept(tradeId) {
    var t = PANE_STATE.trade;
    if (ST.busy) return;
    var tr = findTrade(tradeId);
    if (!tr) return;
    var s = snap() || {};
    var col = s.collection || {};
    if (!(Number(col[tr.wantCardId]) > 0)) {
      toast(cardName(tr.wantCardId) + ' 카드를 보유하고 있지 않아요.', 'error');
      return;
    }
    ST.busy = true;
    t.msg = null;
    renderBody();
    waitQuiet().then(function () { return flushSave(); }).then(function () {
      return api('POST', 'api/trade/accept', { tradeId: tradeId, name: getNick() });
    }).then(function (res) {
      if (!res || !res.ok) {
        ST.busy = false;
        t.msg = { type: 'error', text: (res && res.error) || '교환 수락에 실패했어요.' };
        toast(t.msg.text, 'error');
        renderBody();
        return;
      }
      t.msg = { type: 'ok', text: '교환 성공! ' + cardName(res.cardGained) + ' +1 · ' + cardName(res.cardGiven) + ' -1' };
      return rebootState().then(function () {
        ST.busy = false;
        toast('교환 성공! ' + cardName(res.cardGained) + ' 카드를 받았어요.');
        loadTrade();
      });
    }).catch(function () {
      ST.busy = false;
      t.msg = { type: 'error', text: '서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.' };
      renderBody();
    });
  }

  function doTradeCancel(tradeId) {
    var t = PANE_STATE.trade;
    if (ST.busy) return;
    ST.busy = true;
    renderBody();
    api('POST', 'api/trade/cancel', { tradeId: tradeId }).then(function (res) {
      ST.busy = false;
      if (res && res.ok) {
        toast('교환을 취소했어요.');
        loadTrade();
      } else {
        t.msg = { type: 'error', text: (res && res.error) || '교환을 취소하지 못했어요.' };
        toast(t.msg.text, 'error');
        renderBody();
      }
    }).catch(function () {
      ST.busy = false;
      t.msg = { type: 'error', text: '서버에 연결하지 못했어요.' };
      renderBody();
    });
  }

  /* ── #2 원더 픽 ───────────────────────────────────────────── */

  function wonderPickHTML(p) {
    var w = PANE_STATE.wonder;
    var badges = '';
    if (p.isMine) badges += '<span class="epf-badge epf-badge--muted">내 팩</span>';
    else if (p.alreadyPicked) badges += '<span class="epf-badge epf-badge--win">' + icon('check', 11) + '선택 완료</span>';
    else if (p.exhausted) badges += '<span class="epf-badge epf-badge--muted">마감</span>';
    else badges += '<span class="epf-badge epf-badge--gold">1장 선택</span>';

    var cardsHtml = '';
    for (var sIdx = 0; sIdx < 5; sIdx++) {
      var isMinePickSlot = !!(p.myPick && Number(p.myPick.slot) === sIdx);
      var isActive = !!(w.active && w.active.pickId === p.id && w.active.slot === sIdx);
      var flipped = isMinePickSlot || isActive;
      var cardId = '';
      if (isMinePickSlot) cardId = p.myPick.cardId || '';
      else if (isActive && w.activeCardId) cardId = w.activeCardId;
      var dim = !flipped && (p.isMine || p.alreadyPicked || p.exhausted);
      var cls = 'epf-flip' + (flipped ? ' is-flip' : '') + (isMinePickSlot ? ' is-picked' : '') + (dim ? ' is-dim' : '');
      var back;
      if (cardId) {
        var c = cardById(cardId);
        back = c ? artHTML(c) : '<span class="epf-flip-none">?</span>';
      } else {
        back = '<span class="epf-flip-none">?</span>';
      }
      cardsHtml += '<button type="button" class="' + cls + '" data-epf-act="wp-slot" data-pick="' + esc(p.id) + '" data-slot="' + sIdx + '" aria-label="' + (sIdx + 1) + '번째 카드 뒤집기">' +
        '<span class="epf-flip-in">' +
          '<span class="epf-flip-face epf-flip-front"><img src="assets/card-back.jpg" alt="" draggable="false"></span>' +
          '<span class="epf-flip-face epf-flip-back">' + back + '</span>' +
        '</span></button>';
    }

    var note = '';
    if (p.isMine) note = '내가 뽑은 팩이에요. 친구가 이 중 1장을 가져갈 수 있어요.';
    else if (p.alreadyPicked && p.myPick) note = '내가 고른 카드: ' + cardName(p.myPick.cardId);
    else if (p.exhausted) note = '5자리가 모두 선택되어 마감됐어요.';
    else note = '카드 뒷면 1장을 탭해서 뒤집어 보세요. (' + (Number(p.picksCount) || 0) + '/5 선택됨)';

    return '<div class="epf-wp">' +
      '<div class="epf-wp-head">' +
        '<span class="epf-wp-who"><b>' + esc(p.ownerName || '트레이너') + '</b> 님의 5장 팩 <time>' + timeAgo(p.createdAt) + '</time></span>' +
        badges +
      '</div>' +
      '<div class="epf-wp-cards">' + cardsHtml + '</div>' +
      '<div class="epf-wp-note">' + icon('info', 12) + '<span>' + esc(note) + '</span></div>' +
      '</div>';
  }

  function wonderPaneHTML() {
    var w = PANE_STATE.wonder;
    if (w.loading && !w.loaded) return loadingHTML();
    var h = '';
    h += '<div class="epf-toolbar"><span class="epf-toolbar-txt">팩을 뽑으면 최근 5장이 자동으로 공개됩니다.</span>' +
      '<button type="button" class="epf-btn epf-btn--steel epf-btn--sm" data-epf-act="reload">' + icon('refresh', 13) + '새로고침</button></div>';
    h += errHTML(w);
    h += msgHTML(w.msg);
    h += '<div class="epf-hint-box">' + icon('spark', 14) + '<span>친구가 뽑은 5장 팩 중 1장을 골라 내 컬렉션에 바로 담을 수 있어요. 한 팩에서 한 번만 선택할 수 있습니다.</span></div>';
    var picks = w.picks || [];
    if (!picks.length) {
      h += '<div class="epf-empty">' + icon('wonder', 30) + '아직 공개된 원더 픽이 없어요.<br>가챠 탭에서 팩을 뽑으면 자동으로 여기에 공개됩니다.</div>';
      return h;
    }
    for (var i = 0; i < picks.length; i++) h += wonderPickHTML(picks[i]);
    return h;
  }

  function findPick(id) {
    var picks = PANE_STATE.wonder.picks || [];
    for (var i = 0; i < picks.length; i++) if (picks[i].id === id) return picks[i];
    return null;
  }

  function onWonderSlotClick(el) {
    if (ST.busy) return;
    var w = PANE_STATE.wonder;
    var pickId = el.getAttribute('data-pick');
    var slot = parseInt(el.getAttribute('data-slot'), 10);
    if (!isFinite(slot) || slot < 0 || slot > 4) return;
    var p = findPick(pickId);
    if (!p) return;
    if (p.isMine) { toast('내가 뽑은 팩은 원더 픽할 수 없어요.'); return; }
    if (p.alreadyPicked) { toast('이미 이 팩에서 카드를 선택했어요.'); return; }
    if (p.exhausted) { toast('이 팩은 모든 자리가 선택되어 마감됐어요.'); return; }
    if (w.active) return;

    w.active = { pickId: pickId, slot: slot };
    w.activeCardId = '';
    ST.busy = true;
    // 다시 그리지 않고 클래스를 직접 붙여야 3D 플립 전환이 살아난다.
    if (el.classList) el.classList.add('is-flip');
    try {
      var flips = document.querySelectorAll('#epf-body .epf-flip');
      for (var i = 0; i < flips.length; i++) {
        if (flips[i] !== el && flips[i].classList && !flips[i].classList.contains('is-picked')) flips[i].classList.add('is-dim');
      }
    } catch (e) {}
    play('card');
    setTimeout(function () { resolveWonderPick(pickId, slot); }, 580);
  }

  function resolveWonderPick(pickId, slot) {
    var w = PANE_STATE.wonder;
    waitQuiet().then(function () { return flushSave(); }).then(function () {
      return api('POST', 'api/wonder/pick', { pickId: pickId, slot: slot });
    }).then(function (res) {
      if (!res || !res.ok) {
        ST.busy = false;
        w.active = null;
        w.activeCardId = '';
        toast((res && res.error) || '원더 픽에 실패했어요.', 'error');
        renderBody();
        return;
      }
      w.activeCardId = res.cardId;
      markLocalPick(pickId, slot, res.cardId);
      renderBody();
      toast('원더 픽 성공! ' + cardName(res.cardId) + ' 카드를 얻었어요!');
      setTimeout(function () {
        rebootState().then(function () {
          ST.busy = false;
          w.active = null;
          w.activeCardId = '';
          loadWonder();
          refreshDots();
        });
      }, 950);
    }).catch(function () {
      ST.busy = false;
      w.active = null;
      w.activeCardId = '';
      toast('서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.', 'error');
      renderBody();
    });
  }

  function markLocalPick(pickId, slot, cardId) {
    var p = findPick(pickId);
    if (!p) return;
    p.alreadyPicked = true;
    p.myPick = { slot: slot, cardId: cardId };
    p.picksCount = (Number(p.picksCount) || 0) + 1;
    p.exhausted = p.picksCount >= (Number(p.cardsCount) || 5);
  }

  /* ── #3 덱 슬롯 ───────────────────────────────────────────── */

  function findDeck(slot) {
    var list = PANE_STATE.decks.list || [];
    for (var i = 0; i < list.length; i++) if (Number(list[i].slot) === Number(slot)) return list[i];
    return null;
  }

  function slotNo(slot) { return slot < 10 ? '0' + slot : '' + slot; }

  function decksPaneHTML() {
    var d = PANE_STATE.decks;
    if (d.loading && !d.loaded) return loadingHTML();
    var s = snap() || {};
    var curDeck = (s && Array.isArray(s.deck)) ? s.deck : [];
    var h = '';
    h += '<div class="epf-toolbar"><span class="epf-toolbar-txt">슬롯 이름을 탭하면 이름을 바꿀 수 있어요.</span>' +
      '<button type="button" class="epf-btn epf-btn--steel epf-btn--sm" data-epf-act="reload">' + icon('refresh', 13) + '새로고침</button></div>';
    h += errHTML(d);
    h += msgHTML(d.msg);
    h += '<div class="epf-deck-now">' + icon('layers', 15) + '<span>현재 사용 중인 덱 <b>' + curDeck.length + '장</b> · 슬롯에 저장해 두고 언제든 불러오세요.</span></div>';
    h += '<div class="epf-slots">';
    for (var slot = 1; slot <= 20; slot++) {
      var rec = findDeck(slot);
      if (rec) {
        var counts = {};
        var order = [];
        var deckArr = Array.isArray(rec.deck) ? rec.deck : [];
        for (var k = 0; k < deckArr.length; k++) {
          var cid = deckArr[k];
          if (!counts[cid]) { counts[cid] = 0; order.push(cid); }
          counts[cid]++;
        }
        var uniq = order.slice(0, 5);
        var arts = '';
        for (var u = 0; u < uniq.length; u++) {
          var cc = cardById(uniq[u]);
          arts += '<span class="epf-slot-art">' + (cc ? artHTML(cc) : '') + '</span>';
        }
        var more = order.length > 5 ? '<span class="epf-slot-more">+' + (order.length - 5) + '종</span>' : '';
        h += '<div class="epf-slot is-filled">' +
          '<div class="epf-slot-top">' +
            '<div class="epf-slot-no">' + slotNo(slot) + '</div>' +
            '<div class="epf-slot-main">' +
              '<input class="epf-slot-name" type="text" maxlength="20" value="' + esc(rec.name || (slot + '번 덱')) + '" data-epf-change="deck-name" data-slot="' + slot + '" aria-label="' + slot + '번 덱 이름">' +
              '<span class="epf-slot-meta">' + deckArr.length + '장 · ' + order.length + '종 · ' + fmtDate((Number(rec.updatedAt) || 0) * 1000) + ' 저장</span>' +
              '<div class="epf-slot-arts">' + arts + more + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="epf-slot-btns">' +
            '<button type="button" class="epf-btn epf-btn--gold epf-btn--sm" data-epf-act="deck-load" data-slot="' + slot + '"' + (ST.busy ? ' disabled' : '') + '>불러오기</button>' +
            '<button type="button" class="epf-btn epf-btn--steel epf-btn--sm" data-epf-act="deck-save" data-slot="' + slot + '"' + (ST.busy ? ' disabled' : '') + '>덮어쓰기</button>' +
            '<button type="button" class="epf-btn epf-btn--danger epf-btn--sm" data-epf-act="deck-del" data-slot="' + slot + '"' + (ST.busy ? ' disabled' : '') + '>삭제</button>' +
          '</div>' +
        '</div>';
      } else {
        h += '<div class="epf-slot is-empty">' +
          '<div class="epf-slot-no">' + slotNo(slot) + '</div>' +
          '<span class="epf-slot-empty-txt">' + slot + '번 덱 · 빈 슬롯</span>' +
          '<div class="epf-slot-btns">' +
            '<button type="button" class="epf-btn epf-btn--steel epf-btn--sm" data-epf-act="deck-save" data-slot="' + slot + '"' + (ST.busy ? ' disabled' : '') + '>현재 덱 저장</button>' +
          '</div>' +
        '</div>';
      }
    }
    h += '</div>';
    return h;
  }

  function doDeckSave(slot) {
    var d = PANE_STATE.decks;
    if (ST.busy) return;
    var s = snap() || {};
    var deck = (s && Array.isArray(s.deck)) ? s.deck.slice() : [];
    if (!deck.length) { toast('저장할 덱이 비어 있어요.', 'error'); return; }
    var existing = findDeck(slot);
    var name = existing ? (existing.name || (slot + '번 덱')) : (slot + '번 덱');
    ST.busy = true;
    d.msg = null;
    api('POST', 'api/decks/save', { slot: slot, name: name, deck: deck }).then(function (res) {
      ST.busy = false;
      if (!res || !res.ok) {
        toast((res && res.error) || '덱을 저장하지 못했어요.', 'error');
        renderBody();
        return;
      }
      d.msg = { type: 'ok', text: slot + '번 슬롯 "' + res.deck.name + '"에 현재 덱(' + deck.length + '장)을 저장했어요.' };
      toast(slot + '번 슬롯에 현재 덱을 저장했어요.');
      loadDecks();
    }).catch(function () {
      ST.busy = false;
      toast('서버에 연결하지 못했어요.', 'error');
      renderBody();
    });
  }

  function doDeckLoad(slot) {
    var d = PANE_STATE.decks;
    var rec = findDeck(slot);
    if (!rec) return;
    var res = null;
    try {
      if (window.GameState && typeof window.GameState.setDeck === 'function') {
        res = window.GameState.setDeck((rec.deck || []).slice());
      } else {
        res = { ok: false, reason: '덱 기능을 사용할 수 없어요.' };
      }
    } catch (e) {
      res = { ok: false, reason: '덱을 불러오지 못했어요.' };
    }
    if (!res || !res.ok) {
      toast((res && res.reason) || '이 덱은 지금 보유 카드로는 사용할 수 없어요.', 'error');
      return;
    }
    play('rare');
    toast(slot + '번 덱 "' + (rec.name || (slot + '번 덱')) + '"을(를) 불러왔어요!');
    closeModal();
    try {
      if (window.GameUI && typeof window.GameUI.switchTab === 'function') window.GameUI.switchTab('deck');
    } catch (e) {}
  }

  function doDeckDelete(slot) {
    var d = PANE_STATE.decks;
    if (ST.busy) return;
    ST.busy = true;
    renderBody();
    api('POST', 'api/decks/delete', { slot: slot }).then(function (res) {
      ST.busy = false;
      if (res && res.ok) {
        d.msg = { type: 'ok', text: slot + '번 슬롯을 비웠어요.' };
        toast(slot + '번 슬롯을 비웠어요.');
        loadDecks();
      } else {
        toast((res && res.error) || '삭제하지 못했어요.', 'error');
        renderBody();
      }
    }).catch(function () {
      ST.busy = false;
      toast('서버에 연결하지 못했어요.', 'error');
      renderBody();
    });
  }

  function renameDeck(slot, value) {
    var d = PANE_STATE.decks;
    var rec = findDeck(slot);
    if (!rec) return;
    var name = String(value == null ? '' : value).trim().slice(0, 20) || (slot + '번 덱');
    if (name === rec.name) return;
    api('POST', 'api/decks/save', { slot: slot, name: name, deck: rec.deck || [] }).then(function (res) {
      if (res && res.ok) {
        rec.name = res.deck.name;
        d.msg = { type: 'ok', text: slot + '번 덱 이름을 "' + res.deck.name + '"(으)로 바꿨어요.' };
        toast('덱 이름을 변경했어요.');
        loadDecks();
      } else {
        toast((res && res.error) || '이름을 바꾸지 못했어요.', 'error');
        loadDecks();
      }
    }).catch(function () { toast('서버에 연결하지 못했어요.', 'error'); });
  }

  /* ── #13 전적 ─────────────────────────────────────────────── */

  function historyRowHTML(m) {
    var mvpCard = m.mvp ? cardById(m.mvp) : null;
    // PvP 쪽은 MVP를 카드 이름 문자열로 보내기도 해서 이름으로도 찾아본다.
    if (!mvpCard && m.mvp) {
      var all = allCards();
      for (var q = 0; q < all.length; q++) {
        if (all[q] && all[q].name === m.mvp) { mvpCard = all[q]; break; }
      }
    }
    var mvpName = mvpCard ? mvpCard.name : (m.mvp || '');
    var mvp = '';
    if (m.mvp) {
      mvp = '<div class="epf-hist-mvp" title="MVP 카드">' +
        (mvpCard ? '<div class="epf-hist-mvp-art">' + artHTML(mvpCard) + '</div>' : '') +
        '<div class="epf-hist-mvp-txt"><small>MVP</small><span>' + esc(mvpName) + '</span></div>' +
        '</div>';
    }
    return '<div class="epf-hist-row' + (m.won ? ' is-win' : '') + '">' +
      '<span class="epf-badge ' + (m.won ? 'epf-badge--win' : 'epf-badge--lose') + '">' + (m.won ? '승리' : '패배') + '</span>' +
      '<div class="epf-hist-main">' +
        '<span class="epf-hist-opp">' + esc(m.oppName || '상대') + (m.score ? '<em class="epf-hist-score">' + esc(m.score) + '</em>' : '') + '</span>' +
        '<span class="epf-hist-sub">' + fmtDate((Number(m.at) || 0) * 1000) + '</span>' +
      '</div>' +
      mvp +
    '</div>';
  }

  function historyPaneHTML() {
    var hs = PANE_STATE.history;
    if (hs.loading && !hs.loaded) return loadingHTML();
    var h = '';
    h += '<div class="epf-toolbar"><span class="epf-toolbar-txt">배틀이 끝나면 자동으로 기록돼요.</span>' +
      '<button type="button" class="epf-btn epf-btn--steel epf-btn--sm" data-epf-act="reload">' + icon('refresh', 13) + '새로고침</button></div>';
    h += errHTML(hs);
    var list = hs.list || [];
    if (!list.length) {
      h += '<div class="epf-empty">' + icon('history', 30) + '아직 기록된 대전이 없어요.<br>배틀 탭에서 AI 대전을 마치면 자동으로 기록됩니다.</div>';
      return h;
    }
    var wins = 0, losses = 0;
    for (var i = 0; i < list.length; i++) { if (list[i].won) wins++; else losses++; }
    var rate = Math.round((wins / list.length) * 100);
    h += '<div class="epf-hist-sum">' +
      '<div class="epf-stat"><b>' + list.length + '</b><span>최근 경기</span></div>' +
      '<div class="epf-stat"><b>' + wins + '</b><span>승리</span></div>' +
      '<div class="epf-stat"><b>' + losses + '</b><span>패배</span></div>' +
      '<div class="epf-stat"><b>' + rate + '%</b><span>승률</span></div>' +
      '</div>';
    h += '<div class="epf-sec"><h3 class="epf-sec-title">' + icon('history', 14) + '최근 20경기</h3>';
    for (var j = 0; j < list.length; j++) h += historyRowHTML(list[j]);
    h += '</div>';
    return h;
  }

  /* ── #20 업적 & 칭호 ──────────────────────────────────────── */

  function computeTitles(s) {
    s = s || {};
    var out = [];
    for (var i = 0; i < TITLES.length; i++) {
      var def = TITLES[i];
      var st = { cur: 0, max: 1, text: '' };
      try { st = def.status(s) || st; } catch (e) {}
      out.push({
        id: def.id,
        name: def.name,
        desc: def.desc,
        icon: def.icon,
        cur: st.cur,
        max: st.max,
        text: st.text,
        unlocked: st.cur >= st.max
      });
    }
    return out;
  }

  function findTitle(id) {
    for (var i = 0; i < TITLES.length; i++) if (TITLES[i].id === id) return TITLES[i];
    return null;
  }

  function getTitle() {
    var id = PANE_STATE.ach.titleId || cachedTitleId();
    if (!id) return '';
    var def = findTitle(id);
    return def ? def.name : '';
  }

  function achRowHTML(t, equippedId) {
    var isEq = equippedId === t.id;
    var btn = '';
    if (isEq) {
      btn = '<button type="button" class="epf-btn epf-btn--gold epf-btn--sm epf-ach-btn" disabled>장착 중</button>';
    } else if (t.unlocked) {
      btn = '<button type="button" class="epf-btn epf-btn--steel epf-btn--sm epf-ach-btn" data-epf-act="ach-equip" data-id="' + t.id + '"' + (ST.busy ? ' disabled' : '') + '>장착</button>';
    } else {
      btn = '<span class="epf-ach-lock" aria-label="잠김">' + icon('lock', 15) + '</span>';
    }
    return '<div class="epf-ach' + (t.unlocked ? ' is-unlocked' : '') + '">' +
      '<div class="epf-ach-ico">' + icon(t.icon, 18) + '</div>' +
      '<div class="epf-ach-main">' +
        '<span class="epf-ach-name">' + esc(t.name) + '</span>' +
        '<span class="epf-ach-desc">' + esc(t.desc) + '</span>' +
        '<span class="epf-ach-prog' + (t.unlocked ? ' is-ok' : '') + '">' + (t.unlocked ? '해금 완료' : '진행 ' + t.cur + '/' + t.max) + ' · ' + esc(t.text) + '</span>' +
      '</div>' +
      btn +
    '</div>';
  }

  function achPaneHTML() {
    var a = PANE_STATE.ach;
    var s = snap() || {};
    var titles = computeTitles(s);
    var equipped = null;
    var unlockedCnt = 0;
    for (var i = 0; i < titles.length; i++) {
      if (titles[i].unlocked) unlockedCnt++;
      if (titles[i].id === a.titleId) equipped = titles[i];
    }
    var h = '';
    h += errHTML(a);
    h += '<div class="epf-equipped">' +
      '<div class="epf-ach-ico">' + icon('medal', 18) + '</div>' +
      '<div class="epf-equipped-main"><small>현재 장착한 칭호</small><b>' + esc(equipped ? equipped.name : '장착한 칭호 없음') + '</b></div>' +
      (equipped ? '<button type="button" class="epf-btn epf-btn--steel epf-btn--sm" data-epf-act="ach-equip" data-id=""' + (ST.busy ? ' disabled' : '') + '>해제</button>' : '') +
    '</div>';
    h += '<div class="epf-sec">';
    h += '<h3 class="epf-sec-title">' + icon('medal', 14) + '업적 & 칭호<span class="epf-count">' + unlockedCnt + ' / ' + titles.length + ' 해금</span></h3>';
    for (var j = 0; j < titles.length; j++) h += achRowHTML(titles[j], a.titleId);
    h += '</div>';
    h += '<p class="epf-hint">칭호는 1개만 장착할 수 있어요. 다른 화면에서 닉네임 옆에 표시하거나 앱에서 불러올 수 있습니다.</p>';
    return h;
  }

  function doEquipTitle(id) {
    if (ST.busy) return;
    var a = PANE_STATE.ach;
    if (id) {
      var s = snap() || {};
      var titles = computeTitles(s);
      var found = null;
      for (var i = 0; i < titles.length; i++) if (titles[i].id === id) found = titles[i];
      if (!found || !found.unlocked) { toast('아직 해금하지 않은 칭호예요.', 'error'); return; }
    }
    ST.busy = true;
    renderBody();
    api('POST', 'api/profile', { titleId: id || '' }).then(function (res) {
      ST.busy = false;
      if (res && res.ok) {
        a.titleId = res.titleId || '';
        cacheTitle(a.titleId, res.titleName || '');
        if (a.titleId) toast('칭호 "' + res.titleName + '"을(를) 장착했어요!');
        else toast('칭호 장착을 해제했어요.');
        DOTS.ach = false;
        updateDots();
        renderBody();
      } else {
        toast((res && res.error) || '칭호를 저장하지 못했어요.', 'error');
        renderBody();
      }
    }).catch(function () {
      ST.busy = false;
      toast('서버에 연결하지 못했어요.', 'error');
      renderBody();
    });
  }

  /* ── #24 도감 완성 보상 ───────────────────────────────────── */

  function rewardChip(kind, val) {
    var v = Number(val) || 0;
    if (v <= 0) return '';
    return kind === 'ticket' ? '<i>' + icon('ticket', 14) + '티켓 ' + v + '</i>' : '';
  }

  function dexRewardText(rw) {
    rw = rw || {};
    var parts = [];
    if (Number(rw.tickets) > 0) parts.push('티켓 ' + Number(rw.tickets));
    if (Number(rw.coins) > 0) parts.push('코인 ' + Number(rw.coins).toLocaleString('ko-KR'));
    return parts.join(' + ') || '보상';
  }

  function dexPaneHTML() {
    var d = PANE_STATE.dex;
    if (d.loading && !d.loaded) return loadingHTML();
    var s = snap() || {};
    var unique = Number(s.uniqueOwned) || 0;
    var total = totalCardsCount();
    var pct = total > 0 ? Math.min(100, Math.floor((unique / total) * 100)) : 0;
    var pct1 = total > 0 ? Math.round((unique / total) * 1000) / 10 : 0;
    var h = '';
    h += '<div class="epf-toolbar"><span class="epf-toolbar-txt">도감 %는 서로 다른 카드 종수 기준이에요.</span>' +
      '<button type="button" class="epf-btn epf-btn--steel epf-btn--sm" data-epf-act="reload">' + icon('refresh', 13) + '새로고침</button></div>';
    h += errHTML(d);
    h += msgHTML(d.msg);
    h += '<div class="epf-dex-top">' +
      '<div class="epf-dex-num"><b>' + unique + '<small> / ' + total + '종</small></b><span>' + pct1 + '% 완성</span></div>' +
      '<div class="epf-bar-track"><div class="epf-bar-fill" style="width:' + Math.max(2, pct) + '%"></div></div>' +
      '<div class="epf-bar-marks">';
    for (var m = 0; m < DEX_MILESTONES.length; m++) {
      var ms = DEX_MILESTONES[m];
      h += '<span class="epf-bar-mark' + (pct >= ms ? ' is-hit' : '') + '" style="left:' + ms + '%">' + ms + '%</span>';
    }
    h += '</div>';
    h += '<p class="epf-hint" style="margin:8px 0 0">도감을 채우면 30% · 50% · 80% · 100% 단계마다 보상을 받을 수 있어요.</p>';
    h += '</div>';

    var claimed = d.claimed || [];
    h += '<div class="epf-sec"><h3 class="epf-sec-title">' + icon('gift', 14) + '도감 완성 보상 트랙</h3>';
    for (var i = 0; i < DEX_MILESTONES.length; i++) {
      var mile = DEX_MILESTONES[i];
      var need = Math.ceil((total * mile) / 100);
      var reward = DEX_REWARD_FALLBACK[mile] || { tickets: 0, coins: 0 };
      var isClaimed = claimed.indexOf(mile) >= 0;
      var eligible = unique >= need;
      var cls = 'epf-ms' + (isClaimed ? ' is-claimed' : (eligible ? ' is-claimable' : ''));
      var btn = '';
      if (isClaimed) {
        btn = '<span class="epf-badge epf-badge--gold">' + icon('check', 11) + '수령 완료</span>';
      } else if (eligible) {
        btn = '<button type="button" class="epf-btn epf-btn--gold epf-btn--sm" data-epf-act="dex-claim" data-m="' + mile + '"' + (ST.busy ? ' disabled' : '') + '>보상 받기</button>';
      } else {
        btn = '<span class="epf-badge epf-badge--muted">' + need + '종 필요</span>';
      }
      h += '<div class="' + cls + '">' +
        '<div class="epf-ms-pct">' + mile + '%</div>' +
        '<div class="epf-ms-main">' +
          '<span class="epf-ms-reward">' + rewardChip('ticket', reward.tickets) + '</span>' +
          '<span class="epf-ms-need">' + need + '종 보유 시 수령 · 현재 ' + unique + ' / ' + total + '종</span>' +
        '</div>' +
        btn +
      '</div>';
    }
    h += '</div>';
    return h;
  }

  function doDexClaim(milestone) {
    var d = PANE_STATE.dex;
    if (ST.busy) return;
    var s = snap() || {};
    var unique = Number(s.uniqueOwned) || 0;
    var total = totalCardsCount();
    var need = Math.ceil((total * milestone) / 100);
    if (unique < need) {
      toast('아직 도감 ' + milestone + '%를 달성하지 못했어요. (' + unique + '/' + total + ')', 'error');
      return;
    }
    ST.busy = true;
    d.msg = null;
    renderBody();
    api('POST', 'api/dex/claim', { milestone: milestone, unique: unique, total: total }).then(function (res) {
      ST.busy = false;
      if (!res || !res.ok) {
        d.msg = { type: 'error', text: (res && res.error) || '보상을 받지 못했어요.' };
        toast(d.msg.text, 'error');
        loadDex();
        return;
      }
      d.claimed = res.claimed || [];
      var rw = res.reward || {};
      // 로컬 폴백(local:true)은 폴백 안에서 이미 GameState 에 지급했으므로 중복 지급하지 않는다.
      if (!res.local) {
        try {
          if (window.GameState && typeof window.GameState.addCurrency === 'function') {
            window.GameState.addCurrency({ tickets: Number(rw.tickets) || 0, coins: Number(rw.coins) || 0 });
          }
        } catch (e) {}
      }
      d.msg = { type: 'ok', text: '도감 ' + milestone + '% 달성 보상 ' + dexRewardText(rw) + '을(를) 받았어요!' };
      toast('도감 ' + milestone + '% 보상: ' + dexRewardText(rw) + ' 획득!');
      DOTS.dex = false;
      updateDots();
      renderBody();
      refreshDots();
    }).catch(function () {
      ST.busy = false;
      toast('서버에 연결하지 못했어요.', 'error');
      renderBody();
    });
  }

  /* ── #25 7일 출석 ─────────────────────────────────────────── */

  function fallbackBoard() {
    var board = [];
    for (var d = 1; d <= 7; d++) {
      board.push({ day: d, tickets: CHECKIN_REWARD_FALLBACK[d].tickets, coins: CHECKIN_REWARD_FALLBACK[d].coins, claimed: false });
    }
    return board;
  }

  function checkinRewardText(b) {
    var t = Number(b.tickets) || 0;
    if (t > 0) return '티켓 ' + t;
    var c = Number(b.coins) || 0;
    if (c > 0) return '코인 +' + c.toLocaleString('ko-KR');
    return '보상';
  }

  function checkinPaneHTML() {
    var c = PANE_STATE.checkin;
    if (c.loading && !c.loaded) return loadingHTML();
    var h = '';
    h += '<div class="epf-toolbar"><span class="epf-toolbar-txt">한국 시간(KST) 자정 기준으로 하루 1회 출석할 수 있어요.</span>' +
      '<button type="button" class="epf-btn epf-btn--steel epf-btn--sm" data-epf-act="reload">' + icon('refresh', 13) + '새로고침</button></div>';
    h += errHTML(c);
    h += msgHTML(c.msg);
    var data = c.data || {};
    var board = (Array.isArray(data.board) && data.board.length === 7) ? data.board : fallbackBoard();
    var checked = !!data.checkedToday;
    var claimDay = Number(data.claimDay) || 1;
    var nextDay = Number(data.nextDay) || 1;

    h += '<div class="epf-ci-banner">' +
      '<div class="epf-ci-banner-dot">' + icon(checked ? 'check' : 'calendar', 18) + '</div>' +
      '<div class="epf-ci-banner-txt">' +
        '<b>' + (checked ? '오늘 출석 완료! (Day ' + claimDay + ')' : '오늘 출석하면 Day ' + claimDay + ' 보상을 받아요') + '</b>' +
        '<small>' + (checked ? ('다음 출석은 Day ' + nextDay + ' 보상으로 이어져요. 내일 다시 만나요!') : '출석하기 버튼을 눌러 오늘의 보상을 받으세요.') + '</small>' +
      '</div>' +
      (checked ? '' : '<button type="button" class="epf-btn epf-btn--gold epf-btn--sm" data-epf-act="checkin-claim"' + (ST.busy ? ' disabled' : '') + '>' + icon('check', 13) + '출석하기</button>') +
    '</div>';

    h += '<div class="epf-ci-grid" role="list" aria-label="7일 출석 카드 보드">';
    for (var i = 0; i < board.length; i++) {
      var b = board[i];
      var day = Number(b.day) || (i + 1);
      var isTodayCell = day === claimDay;
      var cls = 'epf-ci' + (b.claimed ? ' is-claimed' : '') + (isTodayCell ? ' is-today' : '') + (day === 7 ? ' is-day7' : '');
      var ic = b.claimed ? 'check' : (day === 7 ? 'gift' : (Number(b.tickets) > 0 ? 'ticket' : 'coin'));
      var dayLabel = isTodayCell ? ('오늘 · DAY ' + day) : ('DAY ' + day);
      h += '<div class="' + cls + '" role="listitem" aria-label="' + day + '일차 ' + esc(checkinRewardText(b)) + (b.claimed ? ' 출석 완료' : (isTodayCell ? ' 오늘 출석 대상' : '')) + '">' +
        '<span class="epf-ci-day">' + dayLabel + '</span>' +
        '<span class="epf-ci-ico">' + icon(ic, 17) + '</span>' +
        '<span class="epf-ci-rw">' + esc(checkinRewardText(b)) + '</span>' +
        (b.claimed
          ? '<span class="epf-ci-stamp" style="animation-delay:' + (i * 70) + 'ms">' + icon('check', 10) + '출석 완료</span>'
          : '') +
      '</div>';
    }
    h += '</div>';
    h += '<p class="epf-hint" style="margin-top:10px">Day 7 보상은 티켓 5장! 하루를 건너뛰면 Day 1부터 다시 시작돼요.</p>';
    return h;
  }

  function doCheckinClaim() {
    var c = PANE_STATE.checkin;
    if (ST.busy) return;
    ST.busy = true;
    c.msg = null;
    renderBody();
    api('POST', 'api/checkin/claim', {}).then(function (res) {
      ST.busy = false;
      if (!res || !res.ok) {
        if (res && res.board) {
          c.data = res;
          c.loaded = true;
          DOTS.checkin = !res.checkedToday;
          updateDots();
        }
        c.msg = { type: 'error', text: (res && res.error) || '출석하지 못했어요.' };
        toast(c.msg.text, 'error');
        renderBody();
        return;
      }
      c.data = res;
      c.loaded = true;
      var rw = res.reward || {};
      // 로컬 폴백(local:true)은 폴백 안에서 이미 GameState 에 지급했으므로 중복 지급하지 않는다.
      if (!res.local) {
        try {
          if (window.GameState && typeof window.GameState.addCurrency === 'function') {
            window.GameState.addCurrency({ tickets: Number(rw.tickets) || 0, coins: Number(rw.coins) || 0 });
          }
        } catch (e) {}
      }
      c.msg = { type: 'ok', text: 'Day ' + res.claimedDay + ' 출석 완료! ' + dexRewardText(rw) + '을(를) 받았어요.' };
      toast('Day ' + res.claimedDay + ' 출석 완료! ' + dexRewardText(rw) + ' 획득!');
      DOTS.checkin = false;
      updateDots();
      renderBody();
    }).catch(function () {
      ST.busy = false;
      toast('서버에 연결하지 못했어요.', 'error');
      renderBody();
    });
  }

  /* ======================================================================
   *  모달 이벤트 위임
   * ====================================================================== */
  function onModalClick(e) {
    var target = e.target;
    if (!target || !target.closest) return;

    if (target.closest('[data-epf-close]')) {
      play('tap');
      closeModal();
      return;
    }
    var tabBtn = target.closest('[data-epf-tab]');
    if (tabBtn) {
      switchPane(tabBtn.getAttribute('data-epf-tab'));
      return;
    }
    var actEl = target.closest('[data-epf-act]');
    if (!actEl) return;
    var act = actEl.getAttribute('data-epf-act');
    if (act === 'reload') {
      play('tap');
      var ps = PANE_STATE[ST.pane];
      if (ps) { ps.error = ''; ps.msg = null; }
      loadPane(ST.pane);
      return;
    }
    if (act === 'retry') {
      play('tap');
      var ps2 = PANE_STATE[ST.pane];
      if (ps2) ps2.error = '';
      loadPane(ST.pane);
      return;
    }
    if (act === 'trade-offer') {
      var oid = actEl.getAttribute('data-id');
      PANE_STATE.trade.offer = (PANE_STATE.trade.offer === oid) ? null : oid;
      play('tap');
      renderBody();
      return;
    }
    if (act === 'trade-want') {
      var wid = actEl.getAttribute('data-id');
      PANE_STATE.trade.want = (PANE_STATE.trade.want === wid) ? null : wid;
      play('tap');
      renderBody();
      return;
    }
    if (act === 'want-rarity') {
      PANE_STATE.trade.wantRarity = actEl.getAttribute('data-rarity') || 'ALL';
      PANE_STATE.trade.wantLimit = 36;
      play('tap');
      renderBody();
      return;
    }
    if (act === 'offer-more') {
      PANE_STATE.trade.offerLimit += 30;
      refreshOfferGrid();
      return;
    }
    if (act === 'want-more') {
      PANE_STATE.trade.wantLimit += 36;
      refreshWantGrid();
      return;
    }
    if (act === 'trade-create') { doTradeCreate(); return; }
    if (act === 'trade-accept') { play('tap'); doTradeAccept(actEl.getAttribute('data-id')); return; }
    if (act === 'trade-cancel') { play('tap'); doTradeCancel(actEl.getAttribute('data-id')); return; }
    if (act === 'wp-slot') { onWonderSlotClick(actEl); return; }
    if (act === 'deck-save') { play('tap'); doDeckSave(parseInt(actEl.getAttribute('data-slot'), 10)); return; }
    if (act === 'deck-load') { doDeckLoad(parseInt(actEl.getAttribute('data-slot'), 10)); return; }
    if (act === 'deck-del') { play('tap'); doDeckDelete(parseInt(actEl.getAttribute('data-slot'), 10)); return; }
    if (act === 'ach-equip') { play('tap'); doEquipTitle(actEl.getAttribute('data-id') || ''); return; }
    if (act === 'dex-claim') { play('tap'); doDexClaim(parseInt(actEl.getAttribute('data-m'), 10)); return; }
    if (act === 'checkin-claim') { play('tap'); doCheckinClaim(); return; }
  }

  function onModalInput(e) {
    var el = e.target;
    if (!el || !el.getAttribute) return;
    var kind = el.getAttribute('data-epf-input');
    if (!kind) return;
    if (kind === 'want-search') {
      PANE_STATE.trade.wantQuery = el.value || '';
      PANE_STATE.trade.wantLimit = 36;
      refreshWantGrid();
    } else if (kind === 'offer-search') {
      PANE_STATE.trade.offerQuery = el.value || '';
      PANE_STATE.trade.offerLimit = 24;
      refreshOfferGrid();
    }
  }

  function onModalChange(e) {
    var el = e.target;
    if (!el || !el.getAttribute) return;
    var kind = el.getAttribute('data-epf-change');
    if (!kind) return;
    if (kind === 'nick') {
      setNick(el.value);
      el.value = getNick();
      toast('닉네임을 "' + getNick() + '"(으)로 저장했어요.');
    } else if (kind === 'deck-name') {
      renameDeck(parseInt(el.getAttribute('data-slot'), 10), el.value);
    }
  }

  /* ======================================================================
   *  초기화 · 전역 노출
   * ====================================================================== */
  function onDomReady() {
    injectStyles();
    installFetchWatch();
    hookGameState();
    attachListener();
    mountBar();
    mountModal();
    // GameState 가 다른 이유로 교체됐을 때를 대비한 안전 재확인
    setInterval(function () {
      hookGameState();
      attachListener();
    }, 4000);
    setTimeout(refreshDots, 600);
  }

  function onDocumentKeydown(e) {
    if (ST.open && e.key === 'Escape') {
      try { e.preventDefault(); } catch (err) {}
      closeModal();
    }
  }

  // 닉네임 · 칭호 캐시 초기화
  ST.nick = cachedNick();
  PANE_STATE.ach.titleId = cachedTitleId();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onDomReady);
  } else {
    onDomReady();
  }
  document.addEventListener('keydown', onDocumentKeydown);

  window.GameFeatures = {
    open: openHub,
    close: closeModal,
    publishWonderPick: publishWonderPick,
    recordMatch: recordMatch,
    getTitle: getTitle,
    getNick: getNick,
    refreshDots: refreshDots
  };
})();
