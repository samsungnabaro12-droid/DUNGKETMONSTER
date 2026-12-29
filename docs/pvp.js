/* ============================================================================
 * 엘레멘트 포켓 — pvp.js (v4 · Pokémon TCG Pocket 싱크로율 99% 전용 배틀 공간)
 *   - 전용 풀스크린 스타디움 공간 + 커스텀 얼굴 플레이매트(assets/battle-mat.jpg)
 *   - 상단 상대 손패 뒷면 부채꼴 / 좌측 3포인트·덱 더미 / 우측 에너지 존·턴 종료 캡슐
 *   - 중앙 1 배틀필드 + 양쪽 3 벤치 (3D 원근 플레이매트)
 *   - 전용 최상단(z-index: 10000) 고해상도 카드 상세 뷰어 (기존 모달 가려짐 완전 해결)
 *   - 기본 배치 / 진화 / 엄격한 후퇴(에너지 소비+턴당 1회) / 약점 +20 / EX 2P / 트레이너스
 *   - v7: 다시 한 판 리매치 · 3D 골든 코인 토스 · 확장 서포트/아이템 · 상태이상(화상/독/마비/수면)
 *         공격 스킬 프로필(코인/반동/흡혈/벤치타격/에너지파괴) · 포켓몬 툴(돌격 조끼/생명의 구슬/거울 갑옷)
 *         턴 타이머 45초 · 바로 도전/재도전 · 진행 중 방 이어하기/자동 재접속
 * ============================================================================ */
(function () {
  'use strict';

  var PVP = {
    open: false,
    room: null,
    pollTimer: null,
    busy: false,
    selectedEnergy: false,
    showActions: false,
    showDeckList: false,
    zoomCardId: null,
    turnBanner: '',
    lastMeHp: null,
    lastOppHp: null,
    fxTarget: '',
    fxText: '',
    nickname: (function () {
      try { return localStorage.getItem('ep_pvp_name') || ''; } catch (e) { return ''; }
    })(),
    rooms: [],
    error: '',
    coin: null,
    coinCode: '',
    coinT1: null,
    coinT2: null,
    rematchTimer: null,
    rematchInvite: null,
    rematchRoomCode: '',
    recordedCode: '',
    turnKey: '',
    turnDeadline: 0,
    timerTick: null,
    timerExpired: false,
    pollError: false,
    reconnect: null
  };

  var ICONS = {
    swords: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="m16 16 4 4"/><path d="m19 21 2-2"/><path d="M9.5 17.5 21 6V3h-3L6.5 14.5"/></svg>',
    save: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    coinStar: '<svg viewBox="0 0 24 24" width="58" height="58" fill="rgba(122,77,5,.55)"><path d="M12 2.2l2.9 6.2 6.8.8-5 4.6 1.3 6.8L12 17.3 6 20.6l1.3-6.8-5-4.6 6.8-.8z"/></svg>'
  };

  var EL_COLOR = {
    fire: '#e85a47', water: '#3b9be8', grass: '#4eb560',
    lightning: '#ebb822', dark: '#8d4ec4', psychic: '#df559c',
    colorless: '#8f9aa8'
  };
  var EL_LIGHT = {
    fire: '#fff0ed', water: '#edf6ff', grass: '#effbf0',
    lightning: '#fffae6', dark: '#f7f0fd', psychic: '#fff0f7',
    colorless: '#f4f6f8'
  };
  var EL_NAME = {
    fire: '불', water: '물', grass: '풀', lightning: '번개',
    dark: '어둠', psychic: '초능력', colorless: '무색'
  };
  var WEAKNESS = {
    fire: 'water', water: 'lightning', grass: 'fire',
    lightning: 'dark', dark: 'psychic', psychic: 'dark'
  };

  var ST_INFO = {
    burn: { label: '화상' },
    poison: { label: '독' },
    paralysis: { label: '마비' },
    sleep: { label: '수면' }
  };
  var TOOL_LIST = [
    { id: 'vest', name: '돌격 조끼', desc: '받는 데미지 -10' },
    { id: 'orb', name: '생명의 구슬', desc: '주는 데미지 +20 · 반동 -10' },
    { id: 'mirror', name: '거울 갑옷', desc: '상태이상 반사' }
  ];
  var TOOL_MAP = {};
  for (var _ti = 0; _ti < TOOL_LIST.length; _ti++) TOOL_MAP[TOOL_LIST[_ti].id] = TOOL_LIST[_ti];

  var TURN_TIME_MS = 45000;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function cardById(id) {
    var list = window.CARDS || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function play(name) {
    try { if (window.GameAudio && window.GameAudio.play) window.GameAudio.play(name); } catch (e) {}
  }
  function toast(msg) {
    try { if (window.GameUI && window.GameUI.toast) window.GameUI.toast(msg); } catch (e) {}
  }
  function vibrate(ms) {
    try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {}
  }
  function isEx(obj) {
    if (!obj) return false;
    return !!obj.isEx || /\bEX\b/i.test(String(obj.name || ''));
  }
  function stLabel(st) { return (st && ST_INFO[st]) ? ST_INFO[st].label : ''; }
  function toolDef(id) { return (id && TOOL_MAP[id]) ? TOOL_MAP[id] : null; }
  function retreatCostOf(c) {
    if (!c) return 1;
    if (c.retreat != null) return Number(c.retreat) || 0;
    if (c.retreatCost != null) return Number(c.retreatCost) || 0;
    return 1;
  }
  function localTitle() {
    try {
      if (window.GameFeatures && typeof window.GameFeatures.getTitle === 'function') {
        return String(window.GameFeatures.getTitle() || '').slice(0, 20);
      }
    } catch (e) {}
    return '';
  }
  function coinAlreadyTossed(code) {
    try { return sessionStorage.getItem('ep_pvp_coin_' + code) === '1'; } catch (e) { return false; }
  }
  function markCoinTossed(code) {
    try { sessionStorage.setItem('ep_pvp_coin_' + code, '1'); } catch (e) {}
  }
  function saveActiveRoomCode(code) {
    try { if (code) sessionStorage.setItem('ep_active_pvp_room', String(code)); else sessionStorage.removeItem('ep_active_pvp_room'); } catch (e) {}
  }
  function readActiveRoomCode() {
    try { return sessionStorage.getItem('ep_active_pvp_room') || ''; } catch (e) { return ''; }
  }
  function saveLastOpp(name) {
    if (!name) return;
    try { sessionStorage.setItem('ep_pvp_last_opp', String(name).slice(0, 16)); } catch (e) {}
  }
  function readLastOpp() {
    try { return sessionStorage.getItem('ep_pvp_last_opp') || ''; } catch (e) { return ''; }
  }
  function monObj(c, keepEnergy) {
    return {
      id: c.id,
      name: c.name,
      element: c.element || 'colorless',
      stage: c.stage || 'basic',
      isEx: isEx(c),
      hp: c.hp || 60,
      maxHp: c.hp || 60,
      energy: keepEnergy != null ? keepEnergy : 0,
      attacks: c.attacks || []
    };
  }
  function normalizePlayer(p) {
    p = p || {};
    if (!Array.isArray(p.bench)) p.bench = [];
    if (!Array.isArray(p.hand)) p.hand = [];
    if (!Array.isArray(p.deck)) p.deck = [];
    if (p.points == null) p.points = 0;
    if (p.status === undefined) p.status = null;
    if (p.status && !ST_INFO[p.status]) p.status = null;
    if (p.atkBuff == null) p.atkBuff = 0;
    if (p.didTool == null) p.didTool = false;
    if (p.title == null) p.title = '';
    if (p.active && !p.active.element) {
      var c = cardById(p.active.id);
      if (c) p.active.element = c.element || 'colorless';
    }
    return p;
  }
  function defaultNick() {
    if (PVP.nickname) return PVP.nickname;
    return '트레이너' + Math.floor(10 + Math.random() * 89);
  }

  function buildInitialPlayer(nick) {
    var deckIds = [];
    try {
      if (window.GameState && window.GameState.getDeck) deckIds = window.GameState.getDeck().slice();
    } catch (e) {}
    if (!deckIds.length) {
      var all = window.CARDS || [];
      for (var i = 0; i < all.length && deckIds.length < 20; i++) deckIds.push(all[i].id);
    }
    for (var s = deckIds.length - 1; s > 0; s--) {
      var j = Math.floor(Math.random() * (s + 1));
      var tmp = deckIds[s]; deckIds[s] = deckIds[j]; deckIds[j] = tmp;
    }
    // 자동 배치 금지! 기본 몬스터 최소 1장을 손패에 보장해서 직접 골라 출전하도록 세팅
    var hand = [], rest = [], hasBasic = false;
    for (var k = 0; k < deckIds.length; k++) {
      var c = cardById(deckIds[k]);
      var isBasic = c && c.kind === 'monster' && (c.stage === 'basic' || !c.stage);
      if (!hasBasic && isBasic) { hand.push(deckIds[k]); hasBasic = true; }
      else if (hand.length < 5) hand.push(deckIds[k]);
      else rest.push(deckIds[k]);
    }
    if (!hasBasic && hand.length && rest.length) {
      for (var m = 0; m < rest.length; m++) {
        var mc = cardById(rest[m]);
        if (mc && mc.kind === 'monster') {
          var swapped = hand.pop();
          hand.push(rest.splice(m, 1)[0]);
          rest.push(swapped);
          break;
        }
      }
    }
    return {
      name: nick,
      title: localTitle(),
      points: 0,
      energy: 1,
      active: null,
      bench: [],
      hand: hand,
      deck: rest,
      ready: false,
      didEnergy: false,
      didRetreat: false,
      didTool: false,
      status: null,
      atkBuff: 0
    };
  }

  function api(method, path, body) {
    var opts = { method: method, headers: { 'Content-Type': 'application/json' } };
    if (body !== undefined) opts.body = JSON.stringify(body);
    return fetch(path, opts).then(function (r) {
      return r.json().catch(function () {
        return { ok: false, error: '응답 오류 (HTTP ' + r.status + ')', offline: true };
      });
    }).catch(function () {
      // APK 단독 실행 등 서버가 없는 환경: 온라인 전용 기능은 조용히 실패 처리
      return { ok: false, error: '오프라인 상태입니다. (온라인 전용 기능)', offline: true };
    });
  }

  function triggerFx(target, text) {
    PVP.fxTarget = target;
    PVP.fxText = text;
    vibrate(target === 'me' ? 35 : 22);
    setTimeout(function () {
      if (PVP.fxText === text) { PVP.fxTarget = ''; PVP.fxText = ''; renderModal(); }
    }, 950);
  }

  /* ======================================================================
   *  v7 확장: 공격 스킬 프로필 (코인/반동/흡혈/벤치타격/에너지파괴/상태이상)
   * ====================================================================== */
  function detectAttackStatus(text, element) {
    if (/화상|작열|불태|용광로|대화재/.test(text)) return { type: 'burn', chance: 1, guaranteed: true };
    if (/맹독|독|포자|오염|부패/.test(text)) return { type: 'poison', chance: 1, guaranteed: true };
    if (/마비|감전|찌릿|전류/.test(text)) return { type: 'paralysis', chance: 1, guaranteed: true };
    if (/수면|잠들|꿈|하품|최면/.test(text)) return { type: 'sleep', chance: 1, guaranteed: true };
    if (element === 'fire') return { type: 'burn', chance: 0.30, guaranteed: false };
    if (element === 'dark') return { type: 'poison', chance: 0.35, guaranteed: false };
    if (element === 'lightning') return { type: 'paralysis', chance: 0.25, guaranteed: false };
    if (element === 'psychic') return { type: 'sleep', chance: 0.25, guaranteed: false };
    return null;
  }
  function getAttackProfile(atk, element) {
    var name = String((atk && atk.name) || '');
    var eff = String((atk && (atk.effect || atk.effectText)) || '');
    var text = name + ' ' + eff;
    var dmg = Number(atk && atk.damage) || 0;
    var el = String(element || '');
    var prof = { coinCount: 0, coinBonus: 0, energyCost: 0, selfRecoil: 0, drain: 0, splash: 0, energyBreak: 0, status: null, tags: [] };
    if (/연속|난타|강타|러시|돌진|플립|연타|연발|질주|대시|스매시|폭격/.test(text)) {
      prof.coinCount = /연속|난타|연타|연발|러시/.test(text) ? 2 : 1;
      prof.coinBonus = 30;
    }
    if (dmg >= 80 || /대폭발|메가|오버|초신성|천벌|대재앙|궁극/.test(text)) prof.energyCost = 1;
    if (/폭주|돌진|자폭|화신/.test(text)) prof.selfRecoil = 10;
    if (/water|grass|dark|psychic/.test(el) && /흡수|드레인|치유|이슬|재생|흡혈|삼키기|생명/.test(text)) prof.drain = 20;
    if (/폭풍|파도|광선|우주|벼락|폭발|태풍|해일|소용돌이|심판|붕괴|폭렬|대화재/.test(text)) prof.splash = dmg >= 100 ? 20 : 10;
    if ((el === 'dark' || el === 'psychic') && /파괴|봉인|저주|혼란|방직|직조|족쇄|환각|공포|속삭임/.test(text)) prof.energyBreak = 1;
    prof.status = detectAttackStatus(text, el);
    if (prof.coinCount > 0) prof.tags.push({ t: (prof.coinCount > 1 ? '코인' + prof.coinCount + '회+' + prof.coinBonus : '코인+' + prof.coinBonus), c: 'coin' });
    if (prof.energyCost > 0) prof.tags.push({ t: '에너지-' + prof.energyCost, c: 'en' });
    if (prof.selfRecoil > 0) prof.tags.push({ t: '반동-' + prof.selfRecoil, c: 'recoil' });
    if (prof.drain > 0) prof.tags.push({ t: '흡혈+' + prof.drain, c: 'drain' });
    if (prof.splash > 0) prof.tags.push({ t: '벤치-' + prof.splash, c: 'splash' });
    if (prof.energyBreak > 0) prof.tags.push({ t: '상대에너지-' + prof.energyBreak, c: 'break' });
    if (prof.status) prof.tags.push({ t: ST_INFO[prof.status.type].label + (prof.status.guaranteed ? '' : ' ' + Math.round(prof.status.chance * 100) + '%'), c: 'st-' + prof.status.type });
    return prof;
  }

  /* ======================================================================
   *  v7 확장: 트레이너스/아이템 카드 효과 해석
   * ====================================================================== */
  function drawFromDeck(me, n) {
    var drawn = 0;
    for (var i = 0; i < n && me.deck.length && me.hand.length < 8; i++) { me.hand.push(me.deck.shift()); drawn++; }
    return drawn;
  }
  function pickBenchSwapIndex(bench) {
    var best = 0, bestD = -1;
    for (var i = 0; i < (bench || []).length; i++) {
      var mm = 0, atks = bench[i].attacks || [];
      for (var k = 0; k < atks.length; k++) mm = Math.max(mm, Number(atks[k].damage) || 0);
      if (mm > bestD) { bestD = mm; best = i; }
    }
    return best;
  }
  function trainerSpec(c) {
    var id = String(c.id || '').toLowerCase();
    var nm = String(c.name || '');
    var eid = String(c.effectId || '').toLowerCase();
    // 1) 카드 ID 정확 매칭
    if (id === 'trainer_monsterball' || id === 'trainer_evolution_incense') return { type: 'search_basic' };
    if (id === 'trainer_tactical_order') return { type: 'force_swap' };
    if (id === 'trainer_escape_rope') return { type: 'swap_both' };
    if (id === 'trainer_energy_recycle') return { type: 'energy', amount: 2 };
    if (id === 'trainer_energy_booster') return { type: 'energy', amount: 1 };
    if (id === 'trainer_sage_scroll') return { type: 'draw', amount: 3 };
    if (id === 'trainer_researcher_note') return { type: 'draw', amount: 2 };
    if (id === 'trainer_mega_potion') return { type: 'heal', amount: 80 };
    if (id === 'trainer_super_potion') return { type: 'heal', amount: 50 };
    if (id === 'trainer_potion') return { type: 'heal', amount: 30 };
    if (id === 'trainer_dark_shield') return { type: 'heal', amount: 40 };
    if (id === 'trainer_lucky_charm') return { type: 'buff', amount: 20 };
    if (id === 'trainer_champion_command') return { type: 'buff', amount: 30 };
    if (id === 'trainer_grail_of_wishes') return { type: 'heal_draw', amount: 40, draw: 2 };
    if (id === 'trainer_switch') return { type: 'switch' };
    // 2) 이름/문구 별칭 매칭 (전술 지시 · 탈출 로프 · 에너지 리사이클 등)
    if (/전술\s*(지시|명령)/.test(nm)) return { type: 'force_swap' };
    if (/탈출\s*(로프|밧줄)/.test(nm)) return { type: 'swap_both' };
    if (/에너지\s*(리사이클|회수)/.test(nm)) return { type: 'energy', amount: 2 };
    if (/에너지\s*부스터/.test(nm) || eid === 'energy') return { type: 'energy', amount: 1 };
    if (/메가\s*상처약/.test(nm)) return { type: 'heal', amount: 80 };
    if (/슈퍼\s*상처약/.test(nm)) return { type: 'heal', amount: 50 };
    if (/상처약/.test(nm)) return { type: 'heal', amount: 30 };
    if (/현자의\s*두루마리/.test(nm)) return { type: 'draw', amount: 3 };
    if (/연구원의\s*노트/.test(nm)) return { type: 'draw', amount: 2 };
    if (/행운의\s*부적/.test(nm)) return { type: 'buff', amount: 20 };
    if (/챔피언의\s*지휘/.test(nm)) return { type: 'buff', amount: 30 };
    if (/소원의\s*성배/.test(nm)) return { type: 'heal_draw', amount: 40, draw: 2 };
    if (/몬스터볼|진화의\s*향로/.test(nm)) return { type: 'search_basic' };
    if (/교체\s*스위치/.test(nm)) return { type: 'switch' };
    // 3) effectId 폴백
    if (eid === 'heal_draw' || eid === 'heal_and_draw') return { type: 'heal_draw', amount: Number(c.healAmount) || 20, draw: Number(c.drawCount) || 1 };
    if (eid === 'heal' || eid === 'potion') return { type: 'heal', amount: Number(c.healAmount) || 30 };
    if (eid === 'draw' || eid === 'draw_cards') return { type: 'draw', amount: Number(c.drawCount) || 2 };
    if (eid === 'pokeball' || eid === 'search_basic') return { type: 'search_basic' };
    if (eid === 'switch') return { type: 'switch' };
    if (eid === 'attack_buff' || eid === 'buff') return { type: 'buff', amount: Number(c.buffAmount) || 20 };
    return { type: 'draw', amount: 2 };
  }

  /* ======================================================================
   *  v7 확장: 턴 종료 상태이상 처리 (화상/독 + 마비 자동 회복)
   * ====================================================================== */
  function resolveEndOfTurn(me, opp, log) {
    var out = { log: log || '', win: false, oppHit: 0 };
    if (me && me.status === 'paralysis') {
      me.status = null;
      out.log += ' · 마비 회복!';
      toast('마비가 회복됐어요!');
    }
    if (opp && opp.active && opp.status === 'burn') {
      var bd = 20;
      opp.active.hp = Math.max(0, (opp.active.hp || 0) - bd);
      out.oppHit += bd;
      out.log += ' · ' + opp.active.name + ' 화상 -' + bd;
      if (Math.random() < 0.5) {
        opp.status = null;
        out.log += ' (동전 앞면! 화상 회복)';
        toast('동전 앞면! ' + opp.active.name + ' 화상 회복!');
      } else {
        out.log += ' (뒷면… 화상 지속)';
        toast('화상! ' + opp.active.name + ' -' + bd + ' (화상 지속)');
      }
    } else if (opp && opp.active && opp.status === 'poison') {
      var pd = 10;
      opp.active.hp = Math.max(0, (opp.active.hp || 0) - pd);
      out.oppHit += pd;
      out.log += ' · ' + opp.active.name + ' 독 -' + pd;
      toast('독! ' + opp.active.name + ' -' + pd);
    }
    if (opp && opp.active && opp.active.hp <= 0) {
      var gain = isEx(opp.active) ? 2 : 1;
      me.points = Math.min(3, (me.points || 0) + gain);
      out.log += ' · ' + opp.active.name + ' 상태이상 기절! (+' + gain + 'P)';
      opp.active = null;
      opp.status = null;
      if ((me.points || 0) >= 3 || opp.bench.length === 0) {
        out.win = true;
        out.log += ' 승리!';
      } else {
        opp.needsPromote = true;
      }
      play('ko');
    } else if (out.oppHit > 0) {
      play('hit');
      vibrate(18);
    }
    return out;
  }

  /* ======================================================================
   *  v7 확장: 전적 기록 (window.GameFeatures.recordMatch)
   * ====================================================================== */
  function pickMvpName(me) {
    var cands = [];
    if (me && me.active) cands.push(me.active);
    for (var i = 0; i < ((me && me.bench) || []).length; i++) cands.push(me.bench[i]);
    var best = null, bestD = -1;
    for (var j = 0; j < cands.length; j++) {
      var mm = 0, atks = cands[j].attacks || [];
      for (var k = 0; k < atks.length; k++) mm = Math.max(mm, Number(atks[k].damage) || 0);
      if (mm > bestD) { bestD = mm; best = cands[j]; }
    }
    return best ? String(best.name || '') : '';
  }
  function recordMatchIfNeeded(room) {
    if (!room || room.status !== 'finished') return;
    if (PVP.recordedCode === room.code) return;
    PVP.recordedCode = room.code;
    try {
      if (window.GameFeatures && typeof window.GameFeatures.recordMatch === 'function') {
        var me = normalizePlayer(room.me || {}), opp = normalizePlayer(room.opp || {});
        window.GameFeatures.recordMatch({
          oppName: (opp && opp.name) || '상대',
          won: !!room.meWon,
          score: (me.points || 0) + ':' + (opp.points || 0),
          mvp: pickMvpName(me) || '-'
        });
      }
    } catch (e) {}
  }

  /* ======================================================================
   *  v7 확장: 포켓몬 툴 장착 · 수면 기상 동전
   * ====================================================================== */
  function doEquipTool(toolId) {
    var r = PVP.room;
    if (!r || !r.isMyTurn || PVP.busy || r.status !== 'playing') return;
    var td = toolDef(toolId);
    if (!td) return;
    var me = JSON.parse(JSON.stringify(normalizePlayer(r.me)));
    if (!me.active) { toast('툴을 장착할 활성 몬스터가 없어요!'); return; }
    if (me.didTool) { toast('이번 턴에는 이미 툴을 장착했어요!'); return; }
    if (me.active.tool === toolId) { toast('이미 [' + td.name + '] 장착 중이에요!'); return; }
    var old = toolDef(me.active.tool);
    me.active.tool = toolId;
    me.didTool = true;
    PVP.showActions = false;
    play('card');
    triggerFx('me', '툴 장착');
    sendAction(me, r.opp, (me.name || '나') + ' ' + me.active.name + (old ? ' [' + old.name + ']→[' + td.name + '] 교체!' : ' [' + td.name + '] 장착!'), false, false);
  }
  function doWakeFlip() {
    var r = PVP.room;
    if (!r || !r.isMyTurn || PVP.busy || r.status !== 'playing') return;
    var me = JSON.parse(JSON.stringify(normalizePlayer(r.me)));
    if (me.status !== 'sleep') { toast('지금은 잠들어 있지 않아요.'); return; }
    play('coin');
    if (Math.random() < 0.5) {
      me.status = null;
      triggerFx('me', '기상!');
      toast('동전 앞면! 잠에서 깼어요!');
      sendAction(me, r.opp, (me.name || '나') + ' 수면 동전 앞면! 잠에서 깼다!', false, false);
    } else {
      toast('동전 뒷면… 아직 잠들어 있어요.');
      sendAction(me, r.opp, (me.name || '나') + ' 수면 동전 뒷면… 아직 자는 중', false, false);
    }
  }

  /* ======================================================================
   *  v7 확장: 자체 반동 패배 처리 (상대를 승자로 종료)
   * ====================================================================== */
  function sendSelfDefeat(me, opp, log) {
    var code = PVP.room && PVP.room.code;
    if (!code) return;
    if (me) { var lt = localTitle(); if (lt) me.title = lt; }
    PVP.busy = true; renderModal();
    api('POST', 'api/room/action', { code: code, me: me, opp: opp, log: log, endTurn: false, win: false })
      .then(function () { return api('POST', 'api/room/leave', { code: code }); })
      .then(function () { return api('GET', 'api/room/' + encodeURIComponent(code)); })
      .then(function (res) {
        PVP.busy = false;
        if (res && res.ok && res.room) { applyRoomUpdate(res.room); }
        renderModal();
      })
      .catch(function () { PVP.busy = false; PVP.error = '네트워크 오류'; renderModal(); });
  }

  /* ======================================================================
   *  v7 확장: 3D 골든 코인 토스 (앞면/선공 · 뒷면/후공)
   * ====================================================================== */
  function dismissCoinToss() {
    if (PVP.coinT1) { clearTimeout(PVP.coinT1); PVP.coinT1 = null; }
    if (PVP.coinT2) { clearTimeout(PVP.coinT2); PVP.coinT2 = null; }
    PVP.coin = null;
    renderModal();
  }
  function startCoinToss(front) {
    if (PVP.coinT1) clearTimeout(PVP.coinT1);
    if (PVP.coinT2) clearTimeout(PVP.coinT2);
    PVP.coin = { stage: 'spin', front: !!front };
    play('flip');
    vibrate(20);
    PVP.coinT1 = setTimeout(function () {
      if (!PVP.coin) return;
      PVP.coin.stage = 'result';
      play('coin');
      vibrate(front ? 40 : 25);
      renderModal();
    }, 1500);
    PVP.coinT2 = setTimeout(function () {
      if (!PVP.coin) return;
      PVP.coin = null;
      renderModal();
    }, 3200);
  }
  function renderCoinTossHTML() {
    if (!PVP.coin) return '';
    var front = !!PVP.coin.front;
    var stage = PVP.coin.stage;
    var coinCls = stage === 'spin' ? (front ? 'ptCoinToFront' : 'ptCoinToBack') : (front ? 'is-front' : 'is-back');
    var resTxt = stage === 'spin' ? '동전을 던지는 중…' : (front ? '앞면 · 선공!' : '뒷면 · 후공!');
    return '<div class="pt-coin-ov" data-pvp-act="close-coin">' +
      '<div class="pt-coin-box">' +
        '<div class="pt-coin3d ' + coinCls + '">' +
          '<div class="pt-coin-face pt-coin-f"><i class="pt-coin-core"></i></div>' +
          '<div class="pt-coin-face pt-coin-b">' + ICONS.coinStar + '</div>' +
        '</div>' +
        '<b class="pt-coin-res' + (stage === 'result' ? ' is-done' : '') + '">' + esc(resTxt) + '</b>' +
        '<span class="pt-coin-sub">앞면 · 선공 / 뒷면 · 후공</span>' +
      '</div>' +
    '</div>';
  }

  /* ======================================================================
   *  v7 확장: 턴 타이머 (45초)
   * ====================================================================== */
  function updateTurnTimerPill() {
    var el = document.getElementById('pt-timer-pill');
    if (!el) return;
    var left = PVP.turnDeadline ? Math.max(0, Math.ceil((PVP.turnDeadline - Date.now()) / 1000)) : 0;
    el.textContent = left + 's';
    el.className = 'pt-timer' + (left <= 5 ? ' is-danger' : (left <= 15 ? ' is-warn' : ''));
  }
  function syncTurnTimer() {
    var r = PVP.room;
    var active = !!(PVP.open && r && r.status === 'playing' && r.isMyTurn);
    if (active) {
      var key = r.code + ':' + r.turnNum;
      if (PVP.turnKey !== key) {
        PVP.turnKey = key;
        PVP.turnDeadline = Date.now() + TURN_TIME_MS;
        PVP.timerExpired = false;
      }
      if (!PVP.timerTick) PVP.timerTick = setInterval(tickTurnTimer, 250);
    } else {
      PVP.turnKey = '';
      PVP.turnDeadline = 0;
      if (PVP.timerTick) { clearInterval(PVP.timerTick); PVP.timerTick = null; }
    }
    updateTurnTimerPill();
  }
  function tickTurnTimer() {
    var r = PVP.room;
    if (!PVP.open || !r || r.status !== 'playing' || !r.isMyTurn) { syncTurnTimer(); return; }
    updateTurnTimerPill();
    if (PVP.turnDeadline && Date.now() >= PVP.turnDeadline && !PVP.timerExpired && !PVP.busy) {
      PVP.timerExpired = true;
      toast('시간 초과! 자동 턴 종료');
      doPassTurn('시간 초과! 자동 턴 종료');
    }
  }

  /* ======================================================================
   *  v7 확장: 다시 한 판 리매치 (action 시도 → 새 방 생성 → 상대 자동 감지/참가)
   * ====================================================================== */
  function stopRematchWatch() {
    if (PVP.rematchTimer) { clearInterval(PVP.rematchTimer); PVP.rematchTimer = null; }
  }
  function startRematchWatch(room) {
    stopRematchWatch();
    if (!room || room.status !== 'finished') return;
    var code = room.code;
    var oppName = (room.opp && room.opp.name) || '';
    if (!oppName) return;
    PVP.rematchTimer = setInterval(function () {
      if (!PVP.open || !PVP.room || PVP.room.code !== code || PVP.room.status !== 'finished') { stopRematchWatch(); return; }
      if (PVP.busy) return;
      api('GET', 'api/rooms').then(function (res) {
        if (!PVP.room || PVP.room.code !== code || PVP.room.status !== 'finished') return;
        if (!res || !res.ok || !Array.isArray(res.rooms)) return;
        var found = null;
        for (var i = 0; i < res.rooms.length; i++) {
          var rm = res.rooms[i];
          if (rm.status === 'waiting' && String(rm.code) !== String(code) && !rm.isMine && rm.hostName === oppName) { found = rm; break; }
        }
        var cur = found ? String(found.code) : '';
        var prev = PVP.rematchInvite ? String(PVP.rematchInvite.code) : '';
        if (cur !== prev) {
          PVP.rematchInvite = found ? { code: cur, hostName: found.hostName || oppName } : null;
          renderModal();
        }
      }).catch(function () {});
    }, 2600);
  }
  function createRematchRoom() {
    var nick = saveNick();
    return api('POST', 'api/room/create', { name: nick, player: buildInitialPlayer(nick) }).then(function (res) {
      PVP.busy = false;
      if (!res || !res.ok || !res.room) { PVP.error = (res && res.error) || '리매치 방 생성 실패'; renderModal(); return; }
      PVP.lastMeHp = null; PVP.lastOppHp = null; PVP.showActions = false; PVP.selectedEnergy = false;
      PVP.turnBanner = ''; PVP.rematchInvite = null;
      PVP.rematchRoomCode = res.room.code;
      applyRoomUpdate(res.room); play('coin'); startPoll(); renderModal();
    }).catch(function () { PVP.busy = false; PVP.error = '네트워크 오류'; renderModal(); });
  }
  function startRematch() {
    if (PVP.busy || !PVP.room) return;
    var old = PVP.room;
    var oppName = (old.opp && old.opp.name) || '';
    var nick = saveNick();
    PVP.busy = true; PVP.error = ''; PVP.rematchInvite = null; renderModal();
    api('GET', 'api/rooms').then(function (res) {
      var found = null;
      if (res && res.ok && Array.isArray(res.rooms)) {
        for (var i = 0; i < res.rooms.length; i++) {
          var rm = res.rooms[i];
          if (rm.status === 'waiting' && String(rm.code) !== String(old.code) && !rm.isMine && oppName && rm.hostName === oppName) { found = rm; break; }
        }
      }
      if (found) {
        return api('POST', 'api/room/join', { code: found.code, name: nick, player: buildInitialPlayer(nick) }).then(function (jr) {
          if (jr && jr.ok && jr.room && jr.room.status === 'playing') {
            PVP.busy = false; PVP.lastMeHp = null; PVP.lastOppHp = null; PVP.showActions = false; PVP.selectedEnergy = false;
            PVP.turnBanner = ''; PVP.rematchInvite = null; PVP.rematchRoomCode = '';
            stopRematchWatch();
            applyRoomUpdate(jr.room); play('rare'); startPoll(); renderModal();
            return;
          }
          return createRematchRoom();
        });
      }
      return api('POST', 'api/room/action', { code: old.code, me: old.me, opp: old.opp, log: '리매치 요청!', endTurn: false, win: false }).then(function (ar) {
        if (ar && ar.ok && ar.room && ar.room.status === 'playing') {
          PVP.busy = false; PVP.lastMeHp = null; PVP.lastOppHp = null; PVP.showActions = false; PVP.selectedEnergy = false;
          stopRematchWatch();
          applyRoomUpdate(ar.room); play('coin'); startPoll(); renderModal();
          return;
        }
        return createRematchRoom();
      });
    }).catch(function () { PVP.busy = false; PVP.error = '네트워크 오류'; renderModal(); });
  }
  function joinRematch(code) {
    if (PVP.busy) return;
    code = String(code || '').trim();
    if (code.length !== 4) return;
    var nick = saveNick();
    PVP.busy = true; PVP.error = ''; renderModal();
    api('POST', 'api/room/join', { code: code, name: nick, player: buildInitialPlayer(nick) }).then(function (res) {
      PVP.busy = false;
      if (!res || !res.ok || !res.room) { PVP.error = (res && res.error) || '리매치 입장 실패'; renderModal(); return; }
      PVP.lastMeHp = null; PVP.lastOppHp = null; PVP.showActions = false; PVP.selectedEnergy = false;
      PVP.turnBanner = ''; PVP.rematchInvite = null; PVP.rematchRoomCode = '';
      stopRematchWatch();
      applyRoomUpdate(res.room); play('rare'); startPoll(); renderModal();
    }).catch(function () { PVP.busy = false; PVP.error = '네트워크 오류'; renderModal(); });
  }

  /* ======================================================================
   *  v7 확장: 재접속 · 진행 중 방 이어하기
   * ====================================================================== */
  function checkReconnect() {
    var code = readActiveRoomCode();
    if (!code || PVP.room) { PVP.reconnect = null; return; }
    api('GET', 'api/room/' + encodeURIComponent(code)).then(function (res) {
      if (PVP.room) { PVP.reconnect = null; renderModal(); return; }
      if (res && res.ok && res.room && (res.room.status === 'waiting' || res.room.status === 'playing')) {
        PVP.reconnect = { code: res.room.code, status: res.room.status };
      } else {
        PVP.reconnect = null; saveActiveRoomCode('');
      }
      renderModal();
    }).catch(function () { PVP.reconnect = { code: code, status: '' }; renderModal(); });
  }
  function doReconnect() {
    var code = (PVP.reconnect && PVP.reconnect.code) || readActiveRoomCode();
    if (!code || PVP.busy) return;
    PVP.busy = true; PVP.error = ''; renderModal();
    api('GET', 'api/room/' + encodeURIComponent(code)).then(function (res) {
      PVP.busy = false;
      if (!res || !res.ok || !res.room) {
        PVP.reconnect = null; saveActiveRoomCode('');
        PVP.error = (res && res.error) || '방을 불러오지 못했어요.';
        refreshRooms(); renderModal(); return;
      }
      if (res.room.status === 'finished') {
        PVP.reconnect = null; saveActiveRoomCode('');
        PVP.error = '이미 종료된 방이에요.';
        refreshRooms(); renderModal(); return;
      }
      PVP.reconnect = null; PVP.lastMeHp = null; PVP.lastOppHp = null; PVP.showActions = false; PVP.selectedEnergy = false;
      applyRoomUpdate(res.room); startPoll(); renderModal();
    }).catch(function () { PVP.busy = false; PVP.error = '네트워크 오류 — 다시 시도해 주세요.'; renderModal(); });
  }
  function refreshRoomNow() {
    if (!PVP.room || PVP.busy) return;
    PVP.busy = true; renderModal();
    api('GET', 'api/room/' + encodeURIComponent(PVP.room.code)).then(function (res) {
      PVP.busy = false;
      if (res && res.ok && res.room) { PVP.pollError = false; applyRoomUpdate(res.room); startPoll(); renderModal(); }
      else { PVP.pollError = true; renderModal(); }
    }).catch(function () { PVP.busy = false; PVP.pollError = true; renderModal(); });
  }

  function applyRoomUpdate(room) {
    var prevRoom = PVP.room;
    var sameRoom = !!(prevRoom && prevRoom.code === room.code);
    var prevTurn = sameRoom ? prevRoom.isMyTurn : null;
    var prevMeHp = sameRoom ? PVP.lastMeHp : null;
    var prevOppHp = sameRoom ? PVP.lastOppHp : null;
    var prevMeStatus = (sameRoom && prevRoom.me) ? (normalizePlayer(prevRoom.me).status || null) : null;
    var prevOppStatus = (sameRoom && prevRoom.opp) ? (normalizePlayer(prevRoom.opp).status || null) : null;
    var prevFinished = sameRoom && prevRoom.status === 'finished';

    room.me = normalizePlayer(room.me);
    room.opp = normalizePlayer(room.opp);
    PVP.room = room;
    var mHp = (room.me && room.me.active) ? Number(room.me.active.hp || 0) : null;
    var oHp = (room.opp && room.opp.active) ? Number(room.opp.active.hp || 0) : null;
    if (prevMeHp !== null && mHp !== null && mHp < prevMeHp) {
      triggerFx('me', '-' + (prevMeHp - mHp));
      play('attack');
    } else if (prevOppHp !== null && oHp !== null && oHp < prevOppHp) {
      triggerFx('opp', '-' + (prevOppHp - oHp));
      play('attack');
    } else if (prevTurn !== null && prevTurn !== room.isMyTurn && room.status === 'playing' && Number(room.turnNum) > 1) {
      PVP.selectedEnergy = false;
      PVP.showActions = false;
      PVP.turnBanner = room.isMyTurn ? '내 차례!' : '상대 차례';
      setTimeout(function () { PVP.turnBanner = ''; renderModal(); }, 1300);
      play(room.isMyTurn ? 'rare' : 'card');
    }
    PVP.lastMeHp = mHp;
    PVP.lastOppHp = oHp;

    // 상태이상 부여/회복 알림
    var mSt = room.me.status || null, oSt = room.opp.status || null;
    if (oSt && oSt !== prevOppStatus) toast((room.opp.name || '상대') + ' ' + (room.opp.active ? room.opp.active.name : '') + ' ' + stLabel(oSt) + ' 상태!');
    if (mSt && mSt !== prevMeStatus) toast((room.me.active ? room.me.active.name : '내 몬스터') + ' ' + stLabel(mSt) + ' 상태!');

    // 진행 중 방 코드 저장 (재접속 복구용) / 최근 상대 저장 (재도전용)
    if (room.status === 'waiting' || room.status === 'playing') saveActiveRoomCode(room.code);
    else saveActiveRoomCode('');
    if (room.opp && room.opp.name && room.status !== 'waiting') saveLastOpp(room.opp.name);

    // 매치 시작 3D 골든 코인 토스 (선공/후공)
    if (room.status === 'playing' && Number(room.turnNum) === 1 && PVP.coinCode !== room.code && !coinAlreadyTossed(room.code)) {
      PVP.coinCode = room.code;
      markCoinTossed(room.code);
      startCoinToss(!!room.isMyTurn);
    }

    // 매치 종료 처리
    if (room.status === 'finished') {
      if (!prevFinished) {
        recordMatchIfNeeded(room);
        play(room.meWon ? 'win' : 'lose');
        vibrate(room.meWon ? 60 : 30);
        PVP.showActions = false; PVP.selectedEnergy = false;
      }
      startRematchWatch(room);
    } else {
      stopRematchWatch();
      PVP.rematchInvite = null;
    }
    syncTurnTimer();
  }

  function startPoll() {
    stopPoll();
    PVP.pollTimer = setInterval(function () {
      if (!PVP.open || !PVP.room || PVP.room.status === 'finished') { stopPoll(); return; }
      if (PVP.busy) return;
      var code = PVP.room.code;
      api('GET', 'api/room/' + encodeURIComponent(code)).then(function (res) {
        if (!PVP.room || PVP.room.code !== code) return;
        if (res && res.ok && res.room) {
          if (PVP.pollError) { PVP.pollError = false; toast('다시 연결됐어요!'); }
          applyRoomUpdate(res.room); renderModal();
        } else if (res && res.error && res.error.indexOf('찾지 못') !== -1) {
          stopPoll();
          PVP.room = null; PVP.lastMeHp = null; PVP.lastOppHp = null;
          saveActiveRoomCode(''); PVP.reconnect = null;
          PVP.error = '방이 닫혔어요. 새 방을 만들거나 입장해 주세요.';
          refreshRooms(); renderModal();
        } else if (!PVP.pollError) {
          PVP.pollError = true; renderModal();
        }
      }).catch(function () {
        if (PVP.room && PVP.room.code === code && !PVP.pollError) { PVP.pollError = true; renderModal(); }
      });
    }, 2000);
  }
  function stopPoll() {
    if (PVP.pollTimer) { clearInterval(PVP.pollTimer); PVP.pollTimer = null; }
  }

  function refreshRooms() {
    api('GET', 'api/rooms').then(function (res) {
      if (res && res.ok && Array.isArray(res.rooms)) { PVP.rooms = res.rooms; renderModal(); }
    }).catch(function () {
      PVP.error = '멀티 서버에 연결할 수 없어요. (함께 쓰기 권한을 확인해 주세요)';
      renderModal();
    });
  }

  function saveNick() {
    var inp = document.getElementById('pvp-nick-input');
    var v = inp && inp.value.trim() ? inp.value.trim().slice(0, 16) : defaultNick();
    PVP.nickname = v;
    try { localStorage.setItem('ep_pvp_name', v); } catch (e) {}
    return v;
  }

  function createRoom() {
    if (PVP.busy) return;
    var nick = saveNick();
    PVP.busy = true; PVP.error = ''; renderModal();
    api('POST', 'api/room/create', { name: nick, player: buildInitialPlayer(nick) }).then(function (res) {
      PVP.busy = false;
      if (!res || !res.ok || !res.room) { PVP.error = (res && res.error) || '방 생성 실패'; renderModal(); return; }
      PVP.lastMeHp = null; PVP.lastOppHp = null; PVP.showActions = false; PVP.selectedEnergy = false;
      PVP.reconnect = null; PVP.rematchRoomCode = ''; PVP.turnBanner = '';
      applyRoomUpdate(res.room); play('coin'); startPoll(); renderModal();
    }).catch(function () { PVP.busy = false; PVP.error = '네트워크 오류 — 함께 쓰기 권한을 확인해 주세요.'; renderModal(); });
  }

  function joinRoom(code) {
    if (PVP.busy) return;
    code = String(code || '').trim();
    if (code.length !== 4) { PVP.error = '4자리 방 코드를 입력해 주세요.'; renderModal(); return; }
    var nick = saveNick();
    PVP.busy = true; PVP.error = ''; renderModal();
    api('POST', 'api/room/join', { code: code, name: nick, player: buildInitialPlayer(nick) }).then(function (res) {
      PVP.busy = false;
      if (!res || !res.ok || !res.room) { PVP.error = (res && res.error) || '입장 실패'; renderModal(); return; }
      PVP.lastMeHp = null; PVP.lastOppHp = null; PVP.showActions = false; PVP.selectedEnergy = false;
      PVP.reconnect = null; PVP.rematchRoomCode = ''; PVP.turnBanner = '';
      applyRoomUpdate(res.room); play('rare'); startPoll(); renderModal();
    }).catch(function () { PVP.busy = false; PVP.error = '네트워크 오류 — 함께 쓰기 권한을 확인해 주세요.'; renderModal(); });
  }

  function leaveRoom() {
    if (!PVP.room) return;
    var code = PVP.room.code;
    stopPoll(); stopRematchWatch();
    api('POST', 'api/room/leave', { code: code }).catch(function () {});
    PVP.room = null; PVP.lastMeHp = null; PVP.lastOppHp = null;
    PVP.showActions = false; PVP.selectedEnergy = false; PVP.zoomCardId = null;
    PVP.coin = null; PVP.rematchInvite = null; PVP.turnBanner = ''; PVP.pollError = false; PVP.error = '';
    if (PVP.coinT1) { clearTimeout(PVP.coinT1); PVP.coinT1 = null; }
    if (PVP.coinT2) { clearTimeout(PVP.coinT2); PVP.coinT2 = null; }
    saveActiveRoomCode('');
    syncTurnTimer();
    refreshRooms(); renderModal();
  }

  function sendAction(me, opp, log, endTurn, win) {
    if (me && typeof me === 'object') {
      var lt = localTitle();
      if (lt) me.title = lt;
    }
    PVP.busy = true; PVP.error = ''; renderModal();
    api('POST', 'api/room/action', {
      code: PVP.room.code, me: me, opp: opp, log: log, endTurn: endTurn, win: win
    }).then(function (res) {
      PVP.busy = false;
      if (!res || !res.ok) { PVP.error = (res && res.error) || '전송 실패'; renderModal(); return; }
      applyRoomUpdate(res.room); renderModal();
    }).catch(function () { PVP.busy = false; PVP.error = '네트워크 오류'; renderModal(); });
  }

  function attachEnergyTo(slot) {
    var r = PVP.room;
    if (!r || !r.isMyTurn || PVP.busy) return;
    var me = JSON.parse(JSON.stringify(normalizePlayer(r.me)));
    if (me.didEnergy) { toast('이번 턴에는 이미 에너지를 붙였어요!'); return; }
    var target = slot === 'active' ? me.active : me.bench[Number(slot)];
    if (!target) return;
    target.energy = (target.energy || 0) + 1;
    me.didEnergy = true;
    PVP.selectedEnergy = false;
    play('energy');
    if (slot === 'active') triggerFx('me', 'E +1');
    sendAction(me, r.opp, (me.name || '나') + ' → ' + target.name + ' 에너지 부착!', false, false);
  }

  function doRetreat(benchIdx) {
    var r = PVP.room;
    if (!r || !r.isMyTurn || PVP.busy) return;
    var me = JSON.parse(JSON.stringify(normalizePlayer(r.me)));
    if (!me.active || !me.bench[benchIdx]) return;
    if (me.status === 'paralysis') { toast('마비 상태라 후퇴할 수 없어요!'); vibrate(20); return; }
    if (me.status === 'sleep') { toast('잠들어 있어서 후퇴할 수 없어요! 수면 동전을 먼저 던져 주세요.'); return; }
    var ac = cardById(me.active.id) || {};
    var cost = retreatCostOf(ac);
    if (me.didRetreat) { toast('이번 턴에는 이미 후퇴했어요!'); return; }
    if ((me.active.energy || 0) < cost) {
      toast('후퇴하려면 에너지가 ' + cost + '개 필요해요!');
      return;
    }
    var prev = me.active;
    prev.energy = Math.max(0, (prev.energy || 0) - cost);
    me.active = me.bench[benchIdx];
    me.bench[benchIdx] = prev;
    me.didRetreat = true;
    var cured = me.status ? stLabel(me.status) : '';
    me.status = null; // 벤치로 이동하면 상태이상 회복
    PVP.showActions = false;
    play('card');
    triggerFx('me', '후퇴! -E' + cost);
    sendAction(me, r.opp, (me.name || '나') + ' 후퇴(E-' + cost + ') → ' + me.active.name + ' 출전!' + (cured ? ' (' + cured + ' 회복)' : ''), false, false);
  }

  function canEvolve(evoCard, targetMon) {
    return !!(evoCard && targetMon && evoCard.evolvesFrom && evoCard.evolvesFrom === targetMon.id);
  }

  function doUseHandCard(cardIdx) {
    var r = PVP.room;
    if (!r || !r.isMyTurn || PVP.busy) return;
    var me = JSON.parse(JSON.stringify(normalizePlayer(r.me)));
    var c = cardById(me.hand[cardIdx]);
    if (!c) return;

    if (c.kind === 'monster') {
      if (c.stage && c.stage !== 'basic') {
        var evoTarget = null;
        if (canEvolve(c, me.active)) evoTarget = 'active';
        else {
          for (var b = 0; b < me.bench.length; b++) {
            if (canEvolve(c, me.bench[b])) { evoTarget = b; break; }
          }
        }
        if (evoTarget !== null) {
          var oldM = evoTarget === 'active' ? me.active : me.bench[evoTarget];
          var bonusHp = Math.max(0, (c.hp || 60) - (oldM.maxHp || 60));
          var evolved = monObj(c, oldM.energy || 0);
          evolved.hp = Math.min(evolved.maxHp, (oldM.hp || 60) + bonusHp);
          evolved.tool = oldM.tool || null;
          if (evoTarget === 'active') { me.active = evolved; me.status = null; }
          else me.bench[evoTarget] = evolved;
          me.hand.splice(cardIdx, 1);
          play('rare'); triggerFx('me', '진화! ');
          sendAction(me, r.opp, (me.name || '나') + ' ' + oldM.name + ' → ' + c.name + ' 진화!', false, false);
          return;
        }
        toast('먼저 ' + (cardById(c.evolvesFrom) ? cardById(c.evolvesFrom).name : '이전 단계') + '를 필드에 내놓아 주세요!');
        return;
      }
      if (!me.active) {
        me.active = monObj(c, 1);
        me.status = null;
        me.hand.splice(cardIdx, 1);
        me.ready = true;
        play('card');
        triggerFx('me', '출전!');
        sendAction(me, r.opp, (me.name || '나') + ' → ' + c.name + ' 배틀필드 출전!', false, false);
        return;
      }
      if (me.bench.length >= 3) { toast('벤치가 가득 찼어요! (최대 3마리)'); return; }
      me.bench.push(monObj(c, 0));
      me.hand.splice(cardIdx, 1);
      play('card');
      sendAction(me, r.opp, (me.name || '나') + ' ' + c.name + ' 벤치 배치!', false, false);
      return;
    }

    var spec = trainerSpec(c);
    var opp = null;
    var nm = c.name || '';
    var log = '';
    var who = (me.name || '나');

    if (spec.type === 'heal' || spec.type === 'heal_draw') {
      if (!me.active) { toast('회복할 몬스터가 없어요!'); return; }
      var before = me.active.hp || 0;
      me.active.hp = Math.min(me.active.maxHp || 60, before + spec.amount);
      var hv = me.active.hp - before;
      triggerFx('me', '+' + (hv || spec.amount));
      log = who + ' [' + nm + '] ' + me.active.name + ' HP +' + hv;
      if (spec.type === 'heal_draw') {
        var dn = drawFromDeck(me, spec.draw);
        log += ' · ' + dn + '장 드로우';
      }
      log += '!';
    } else if (spec.type === 'energy') {
      if (!me.active) { toast('에너지를 붙일 몬스터가 없어요!'); return; }
      me.active.energy = (me.active.energy || 0) + spec.amount;
      triggerFx('me', 'E +' + spec.amount);
      log = who + ' [' + nm + '] ' + me.active.name + ' 에너지 +' + spec.amount + '!';
    } else if (spec.type === 'buff') {
      if (!me.active) { toast('공격할 몬스터가 없어요!'); return; }
      me.atkBuff = (me.atkBuff || 0) + spec.amount;
      triggerFx('me', '+' + spec.amount + ' 공격');
      log = who + ' [' + nm + '] 다음 공격 +' + spec.amount + '!';
    } else if (spec.type === 'draw') {
      var drawn = drawFromDeck(me, spec.amount);
      log = who + ' [' + nm + '] ' + drawn + '장 드로우!';
    } else if (spec.type === 'search_basic') {
      var found = -1;
      for (var d = 0; d < me.deck.length; d++) {
        var dc = cardById(me.deck[d]);
        if (dc && dc.kind === 'monster' && (dc.stage === 'basic' || !dc.stage)) { found = d; break; }
      }
      if (found >= 0) {
        var pulledId = me.deck.splice(found, 1)[0];
        me.hand.push(pulledId);
        var pc = cardById(pulledId) || {};
        log = who + ' [' + nm + '] ' + (pc.name || '기본 몬스터') + ' 서치!';
      } else {
        log = who + ' [' + nm + '] 사용! (기본 몬스터 없음)';
      }
    } else if (spec.type === 'switch') {
      if (!me.active || !me.bench.length) { toast('교체할 벤치 몬스터가 없어요!'); return; }
      var bi = pickBenchSwapIndex(me.bench);
      var oldA = me.active;
      me.active = me.bench[bi];
      me.bench[bi] = oldA;
      me.status = null;
      triggerFx('me', '교체!');
      log = who + ' [' + nm + '] → ' + me.active.name + ' 교체!';
    } else if (spec.type === 'force_swap') {
      opp = JSON.parse(JSON.stringify(normalizePlayer(r.opp)));
      if (!opp.active || !opp.bench.length) { toast('상대 벤치에 몬스터가 없어 교체시킬 수 없어요!'); return; }
      var oi = Math.floor(Math.random() * opp.bench.length);
      var oldO = opp.active;
      opp.active = opp.bench[oi];
      opp.bench[oi] = oldO;
      opp.status = null;
      triggerFx('opp', '교체!');
      log = who + ' [' + nm + '] → 상대 ' + opp.active.name + ' 강제 교체!';
    } else if (spec.type === 'swap_both') {
      opp = JSON.parse(JSON.stringify(normalizePlayer(r.opp)));
      var didMe = false, didOpp = false;
      if (me.active && me.bench.length) {
        var mi = Math.floor(Math.random() * me.bench.length);
        var mA = me.active; me.active = me.bench[mi]; me.bench[mi] = mA;
        me.status = null; didMe = true;
      }
      if (opp.active && opp.bench.length) {
        var oi2 = Math.floor(Math.random() * opp.bench.length);
        var oA = opp.active; opp.active = opp.bench[oi2]; opp.bench[oi2] = oA;
        opp.status = null; didOpp = true;
      }
      if (!didMe && !didOpp) { toast('양쪽 모두 벤치 몬스터가 없어요!'); return; }
      triggerFx('me', '교체!');
      log = who + ' [' + nm + '] 양쪽 앞열 교체! (' + (didMe ? me.active.name : '-') + ' / ' + (didOpp ? opp.active.name : '-') + ')';
    } else {
      var fallbackDrawn = drawFromDeck(me, 2);
      log = who + ' [' + nm + '] ' + fallbackDrawn + '장 드로우!';
    }

    me.hand.splice(cardIdx, 1);
    play('rare');
    sendAction(me, ((spec.type === 'force_swap' || spec.type === 'swap_both') && opp) ? opp : r.opp, log, false, false);
  }

  function doAttack(atkIdx) {
    var r = PVP.room;
    if (!r || !r.isMyTurn || PVP.busy || r.status !== 'playing') return;
    var me = JSON.parse(JSON.stringify(normalizePlayer(r.me)));
    var opp = JSON.parse(JSON.stringify(normalizePlayer(r.opp)));
    if (!me.active || !opp.active) return;

    if (me.status === 'paralysis') { toast('마비되어 공격할 수 없어요! (턴 종료 시 자동 회복)'); vibrate(20); return; }
    if (me.status === 'sleep') { toast('잠들어 있어요! 수면 동전을 던져 앞면이 나와야 공격할 수 있어요.'); return; }

    var atk = (me.active.attacks || [])[atkIdx];
    if (!atk) return;
    var cost = Array.isArray(atk.cost) ? atk.cost.length : 1;
    if ((me.active.energy || 0) < cost) { toast('에너지가 부족해요! (필요 ' + cost + '개)'); return; }

    var prof = getAttackProfile(atk, me.active.element);
    var weak = WEAKNESS[opp.active.element] === me.active.element;
    var buff = Number(me.atkBuff || 0);
    var orbOn = me.active.tool === 'orb';
    var vestOn = opp.active.tool === 'vest';
    var mirrorOn = opp.active.tool === 'mirror';

    // 1) 코인 플립 추가타
    var coinBonus = 0, coinNotes = [];
    for (var ci = 0; ci < prof.coinCount; ci++) {
      if (Math.random() < 0.5) { coinBonus += prof.coinBonus; coinNotes.push('앞면! +' + prof.coinBonus + '!'); }
      else coinNotes.push('뒷면… 실패');
    }
    if (prof.coinCount > 0) play('coin');

    var baseDmg = (Number(atk.damage) || 20);
    var dmg = baseDmg + (weak ? 20 : 0) + buff + coinBonus;
    if (orbOn) dmg += 20;
    var log = (me.name || '나') + ' [' + atk.name + '] ' + baseDmg;
    if (weak) log += ' +약점20';
    if (buff > 0) log += ' +부적' + buff;
    if (orbOn) log += ' +구슬20';
    if (coinNotes.length) log += ' (' + coinNotes.join(', ') + ')';
    if (vestOn) { dmg = Math.max(0, dmg - 10); log += ' -조끼10'; }
    log += ' → ' + dmg;
    me.atkBuff = 0;

    var win = false;
    opp.active.hp = Math.max(0, (opp.active.hp || 60) - dmg);

    // 2) 벤치 스플래시 (폭풍/파도/광선/폭발 등)
    if (prof.splash > 0 && opp.bench.length) {
      var hitNames = [];
      for (var sb = opp.bench.length - 1; sb >= 0; sb--) {
        var bm = opp.bench[sb];
        if (!bm) continue;
        bm.hp = Math.max(0, (bm.hp || 0) - prof.splash);
        hitNames.push(bm.name);
        if (bm.hp <= 0) {
          var bg = isEx(bm) ? 2 : 1;
          me.points = Math.min(3, (me.points || 0) + bg);
          log += ' · 벤치 ' + bm.name + ' 기절 +' + bg + 'P';
          opp.bench.splice(sb, 1);
        }
      }
      if (hitNames.length) log += ' · 벤치 -' + prof.splash + ' (' + hitNames.join(',') + ')';
    }

    // 3) 액티브 기절 · 상태이상 · 에너지 파괴
    if (opp.active.hp <= 0) {
      var gain = isEx(opp.active) ? 2 : 1;
      me.points = Math.min(3, (me.points || 0) + gain);
      log += ' · KO +' + gain + 'P';
      opp.active = null;
      opp.status = null;
      if ((me.points || 0) >= 3) {
        win = true;
        log += ' 승리!';
      } else if (opp.bench.length === 0) {
        // 벤치에 기본 포켓몬 없음 → 즉시 패배 (Pokémon TCG Pocket 정식 룰!)
        win = true;
        log += ' 상대 벤치 없음! 승리!';
      } else {
        // 벤치에서 상대가 직접 다음 포켓몬을 선택하도록 표시
        opp.needsPromote = true;
        log += ' (상대 다음 몬스터 선택 중)';
      }
    } else {
      if (prof.status && !opp.status) {
        var stHit = prof.status.guaranteed || Math.random() < prof.status.chance;
        if (stHit) {
          if (mirrorOn) {
            if (!me.status) {
              me.status = prof.status.type;
              log += ' · 거울 갑옷! ' + stLabel(me.status) + ' 반사!';
            } else {
              log += ' · 거울 갑옷이 ' + stLabel(prof.status.type) + ' 반사 방어!';
            }
          } else {
            opp.status = prof.status.type;
            log += ' · ' + stLabel(opp.status) + ' 상태!';
          }
        }
      }
      if (prof.energyBreak > 0 && (opp.active.energy || 0) > 0) {
        opp.active.energy = Math.max(0, (opp.active.energy || 0) - prof.energyBreak);
        log += ' · 상대 에너지 -' + prof.energyBreak + '!';
      }
    }

    // 3-1) 벤치 스플래시만으로 3포인트 달성 시에도 승리
    if (!win && (me.points || 0) >= 3) {
      win = true;
      log += ' · 승리!';
    }
    // 4) 흡혈/드레인
    if (prof.drain > 0 && me.active) {
      var hb = me.active.hp || 0;
      me.active.hp = Math.min(me.active.maxHp || 60, hb + prof.drain);
      if (me.active.hp > hb) log += ' · 흡혈 +' + (me.active.hp - hb);
    }
    // 5) 에너지 소모 반동
    if (prof.energyCost > 0 && me.active) {
      me.active.energy = Math.max(0, (me.active.energy || 0) - prof.energyCost);
      log += ' · 내 에너지 -' + prof.energyCost;
    }
    // 6) 자체 반동 (공격 스킬 + 생명의 구슬)
    var recoil = prof.selfRecoil + (orbOn ? 10 : 0);
    var selfLost = false;
    if (!win && recoil > 0 && me.active) {
      me.active.hp = Math.max(0, (me.active.hp || 0) - recoil);
      log += ' · 반동 -' + recoil;
      if (me.active.hp <= 0) {
        var mg = isEx(me.active) ? 2 : 1;
        opp.points = Math.min(3, (opp.points || 0) + mg);
        log += ' · 반동으로 ' + me.active.name + ' 기절 (+상대 ' + mg + 'P)';
        me.active = null;
        me.status = null;
        if ((opp.points || 0) >= 3 || me.bench.length === 0) {
          selfLost = true;
        } else {
          me.active = me.bench.splice(0, 1)[0];
          log += ' → ' + me.active.name + ' 출전!';
        }
      }
    }

    me.didEnergy = false; me.didRetreat = false; me.didTool = false;
    PVP.showActions = false; PVP.selectedEnergy = false;
    if (me.deck.length && me.hand.length < 8) me.hand.push(me.deck.shift());

    if (selfLost) {
      sendSelfDefeat(me, opp, log + ' · 패배...');
      return;
    }

    if (!win) {
      var eot = resolveEndOfTurn(me, opp, log);
      log = eot.log;
      win = eot.win;
    }

    triggerFx('opp', '-' + dmg + (weak ? '!' : ''));
    play(win ? 'rare' : 'attack');
    sendAction(me, opp, log, !win, win);
  }

  function doPassTurn(autoNote) {
    var r = PVP.room;
    if (!r || !r.isMyTurn || PVP.busy || r.status !== 'playing') return;
    var me = JSON.parse(JSON.stringify(normalizePlayer(r.me)));
    var opp = JSON.parse(JSON.stringify(normalizePlayer(r.opp)));
    me.didEnergy = false; me.didRetreat = false; me.didTool = false;
    PVP.showActions = false; PVP.selectedEnergy = false;
    if (me.deck.length && me.hand.length < 8) me.hand.push(me.deck.shift());
    var log = (me.name || '나') + (autoNote ? ' · ' + autoNote : ' 턴 종료');
    var eot = resolveEndOfTurn(me, opp, log);
    log = eot.log;
    sendAction(me, opp, log, !eot.win, eot.win);
  }

  function promoteFromBench(benchIdx) {
    var r = PVP.room;
    if (!r || !r.isMyTurn || PVP.busy) return;
    var me = JSON.parse(JSON.stringify(normalizePlayer(r.me)));
    if (!me.bench[benchIdx]) return;
    me.active = me.bench.splice(benchIdx, 1)[0];
    me.needsPromote = false;
    me.status = null;
    play('card');
    triggerFx('me', '출전!');
    sendAction(me, r.opp, (me.name || '나') + ' → ' + me.active.name + ' 배틀필드 출전!', false, false);
  }

  function renderPointRail(pts, isMe) {
    var s = '';
    for (var i = 0; i < 3; i++) s += '<i class="pt-pip' + (i < (pts || 0) ? ' is-on' : '') + (isMe ? ' is-me' : ' is-opp') + '"></i>';
    return '<div class="pt-rail">' + s + '</div>';
  }
  function renderOrbs(n, el) {
    var col = EL_COLOR[el] || '#f5c542';
    var cnt = Math.min(6, Number(n || 0));
    var s = '';
    for (var i = 0; i < cnt; i++) s += '<i class="pt-orb" style="--ec:' + col + '"></i>';
    return s;
  }
  function renderBenchCard(mon, slot, isMe) {
    if (!mon) return '<div class="pt-bslot is-empty"></div>';
    var c = cardById(mon.id) || {};
    var el = mon.element || c.element || 'colorless';
    var art = (window.CardArt && window.CardArt.renderArtwork) ? window.CardArt.renderArtwork(c) : '';
    var pct = Math.max(0, Math.min(100, Math.round(((mon.hp || 0) / (mon.maxHp || 1)) * 100)));
    var canDrop = isMe && PVP.selectedEnergy && PVP.room && PVP.room.isMyTurn;
    var mustPromote = isMe && PVP.room && PVP.room.isMyTurn && PVP.room.me && !PVP.room.me.active;
    var attr = isMe ? ('data-pvp-slot="' + slot + '"') : ('data-pvp-zoom="' + esc(mon.id) + '"');
    return '<button type="button" class="pt-bslot is-filled' + (canDrop || mustPromote ? ' is-etarget' : '') + '" style="--ec:' + (EL_COLOR[el] || '#94a3b8') + '" ' + attr + '>' +
      '<div class="pt-b-art">' + art + '</div>' +
      '<div class="pt-b-hp"><i style="width:' + pct + '%"></i></div>' +
      '<div class="pt-b-bot"><b>' + esc(mon.hp) + '</b><span class="pt-b-orbs">' + renderOrbs(mon.energy, el) + '</span></div>' +
    '</button>';
  }
  function renderActiveCard(mon, isMe, status) {
    if (!mon || !mon.id) return '<div class="pt-active is-empty"></div>';
    var c = cardById(mon.id) || {};
    var el = mon.element || c.element || 'colorless';
    var col = EL_COLOR[el] || '#8f9aa8';
    var bg = EL_LIGHT[el] || '#fff';
    var art = (window.CardArt && window.CardArt.renderArtwork) ? window.CardArt.renderArtwork(c) : '';
    var pct = Math.max(0, Math.min(100, Math.round(((mon.hp || 0) / (mon.maxHp || 1)) * 100)));
    var hpCol = pct > 50 ? '#22c55e' : (pct > 25 ? '#f59e0b' : '#ef4444');
    var canDrop = isMe && PVP.selectedEnergy && PVP.room && PVP.room.isMyTurn;
    var isHit = PVP.fxTarget === (isMe ? 'me' : 'opp');
    var fx = (isHit && PVP.fxText) ? '<div class="pt-fx">' + esc(PVP.fxText) + '</div>' : '';
    var exTag = isEx(mon) ? '<span class="pt-ex">EX</span>' : '';
    var td = toolDef(mon.tool);
    var toolHTML = td ? '<span class="pt-tool-pill is-' + mon.tool + '">[' + esc(td.name) + ']</span>' : '';
    var stHTML = (status && ST_INFO[status]) ? '<span class="pt-stat-pill is-' + status + '">' + ST_INFO[status].label + '</span>' : '';
    var attr = isMe ? 'data-pvp-slot="active"' : ('data-pvp-zoom="' + esc(mon.id) + '"');
    return '<button type="button" class="pt-active' + (isMe ? ' is-me' : ' is-opp') + (canDrop ? ' is-etarget' : '') + (isHit ? ' is-hit' : '') + '" ' +
      'style="--ec:' + col + ';--bg:' + bg + '" ' + attr + '>' +
      '<div class="pt-a-head"><span class="pt-a-name">' + esc(mon.name || c.name) + ' ' + exTag + '</span><span class="pt-a-hp"><small>HP</small>' + esc(mon.hp || 0) + '</span></div>' +
      toolHTML + stHTML +
      '<div class="pt-a-art">' + art + '</div>' +
      '<div class="pt-a-bar"><i style="width:' + pct + '%;background:' + hpCol + '"></i></div>' +
      '<div class="pt-a-orbs">' + renderOrbs(mon.energy, el) + '</div>' +
      fx +
    '</button>';
  }

  function renderZoomViewer() {
    if (!PVP.zoomCardId) return '';
    var c = cardById(PVP.zoomCardId);
    if (!c) return '';
    var el = c.element || 'colorless';
    var col = EL_COLOR[el] || '#64748b';
    var bg = EL_LIGHT[el] || '#fff';
    var art = (window.CardArt && window.CardArt.renderArtwork) ? window.CardArt.renderArtwork(c) : '';
    var stageLabel = c.kind === 'monster' ? (c.stage === 'stage2' ? '2진화' : (c.stage === 'stage1' ? '1진화' : '기본')) : '트레이너스';
    var atkHTML = '';
    if (c.kind === 'monster' && Array.isArray(c.attacks)) {
      for (var i = 0; i < c.attacks.length; i++) {
        var ak = c.attacks[i];
        var cst = Array.isArray(ak.cost) ? ak.cost : ['colorless'];
        var orbs = '';
        for (var j = 0; j < cst.length; j++) orbs += '<i class="pt-orb is-sm" style="--ec:' + (EL_COLOR[cst[j]] || '#8f9aa8') + '"></i>';
        atkHTML += '<div class="pt-z-atk">' +
          '<div class="pt-z-atktop"><span class="pt-z-orbs">' + orbs + '</span><b>' + esc(ak.name) + '</b><strong>' + esc(ak.damage || 0) + '</strong></div>' +
          (ak.effect ? '<p>' + esc(ak.effect) + '</p>' : '') +
        '</div>';
      }
    } else if (c.desc) {
      atkHTML = '<div class="pt-z-atk"><p>' + esc(c.desc) + '</p></div>';
    }
    var wk = WEAKNESS[el] ? EL_NAME[WEAKNESS[el]] + ' +20' : '없음';
    var ret = retreatCostOf(c);
    return '<div class="pt-zoom-ov" data-pvp-act="close-zoom">' +
      '<div class="pt-zoom-card" style="--ec:' + col + ';--bg:' + bg + '">' +
        '<div class="pt-z-head">' +
          '<span class="pt-z-stage">' + esc(stageLabel) + '</span>' +
          '<b class="pt-z-name">' + esc(c.name) + (isEx(c) ? ' <span class="pt-ex">EX</span>' : '') + '</b>' +
          (c.kind === 'monster' ? '<span class="pt-z-hp"><small>HP</small>' + esc(c.hp || 60) + '</span>' : '') +
        '</div>' +
        '<div class="pt-z-art">' + art + '</div>' +
        '<div class="pt-z-body">' + atkHTML + '</div>' +
        (c.kind === 'monster'
          ? '<div class="pt-z-foot"><span>약점 <b>' + esc(wk) + '</b></span><span>후퇴 <b>E' + ret + '</b></span><span>' + esc(c.rarity || 'C') + '</span></div>'
          : '<div class="pt-z-foot"><span>트레이너스 아이템</span><span>' + esc(c.rarity || 'C') + '</span></div>') +
        '<button type="button" class="pt-z-close" data-pvp-act="close-zoom">닫기 ✕</button>' +
      '</div>' +
    '</div>';
  }

  function renderDeckListViewer() {
    if (!PVP.showDeckList || !PVP.room) return '';
    var deck = (PVP.room.me && PVP.room.me.deck) || [];
    var rows = '';
    for (var i = 0; i < deck.length; i++) {
      var c = cardById(deck[i]);
      if (!c) continue;
      rows += '<button type="button" class="pt-dl-row" data-pvp-zoom="' + esc(c.id) + '">' +
        '<span>' + esc(c.name) + (isEx(c) ? ' EX' : '') + '</span>' +
        '<em>' + (c.kind === 'monster' ? ('HP ' + (c.hp || 60)) : '아이템') + ' →</em></button>';
    }
    return '<div class="pt-zoom-ov" data-pvp-act="close-deck">' +
      '<div class="pt-zoom-card pt-deck-modal">' +
        '<div class="pt-z-head"><b class="pt-z-name">내 덱 남은 카드 (' + deck.length + '장)</b></div>' +
        '<div class="pt-dl-list">' + (rows || '<div class="pk-empty">남은 카드가 없어요.</div>') + '</div>' +
        '<button type="button" class="pt-z-close" data-pvp-act="close-deck">닫기 ✕</button>' +
      '</div>' +
    '</div>';
  }

  function renderModal() {
    var ov = document.getElementById('ep-pvp-overlay');
    if (!PVP.open) { if (ov) ov.remove(); return; }
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'ep-pvp-overlay';
      document.body.appendChild(ov);
    }

    if (!PVP.room) {
      var lastOpp = readLastOpp();
      var listHTML = '';
      var rivalCode = '';
      if (PVP.rooms.length) {
        for (var i = 0; i < PVP.rooms.length; i++) {
          var rm = PVP.rooms[i];
          var isWait = rm.status === 'waiting';
          var isRival = !rm.isMine && isWait && lastOpp && rm.hostName === lastOpp;
          if (isRival && !rivalCode) rivalCode = rm.code;
          listHTML += '<button type="button" class="pk-room-item' + (isRival ? ' is-rival' : '') + '" data-pvp-join="' + esc(rm.code) + '">' +
            '<span class="pk-rm-info"><b>#' + esc(rm.code) + '</b> ' + esc(rm.hostName) + (isRival ? '<em class="pk-rival-tag">최근 상대</em>' : '') + '</span>' +
            '<em class="pk-rm-cta ' + (rm.isMine ? 'is-mine' : (isWait ? 'is-go' : 'is-busy')) + '">' +
              (rm.isMine ? (isWait ? '내 방 · 이어하기' : '이어하기') : (isWait ? '바로 도전' : '진행 중')) + '</em></button>';
        }
      } else listHTML = '<div class="pk-empty">열린 대기 방이 없어요. 새 방을 만들면 친구가 바로 도전할 수 있어요!</div>';
      var reconHTML = '';
      if (PVP.reconnect && PVP.reconnect.code) {
        reconHTML = '<button type="button" class="pk-recon" data-pvp-act="reconnect">' +
          '<b>진행 중 방 #' + esc(PVP.reconnect.code) + ' 이어하기</b>' +
          '<span>' + (PVP.reconnect.status === 'waiting' ? '대기 중' : (PVP.reconnect.status === 'playing' ? '대전 중' : '다시 연결')) + ' →</span></button>';
      }
      var rivalHTML = '';
      if (rivalCode) rivalHTML = '<button type="button" class="pk-rival-go" data-pvp-join="' + esc(rivalCode) + '">최근 상대 <b>' + esc(lastOpp) + '</b>에게 재도전! <b>#' + esc(rivalCode) + '</b> 바로 도전</button>';
      else if (lastOpp) rivalHTML = '<div class="pk-rival-hint">최근 상대 <b>' + esc(lastOpp) + '</b> · 상대가 새 방을 열면 여기에 <b>재도전</b> 버튼이 나타나요!</div>';
      ov.className = 'pt-overlay is-lobby';
      ov.innerHTML =
        '<div class="pk-lobby">' +
          '<div class="pk-lhead"><h3>' + ICONS.swords + ' 실시간 친구 대전</h3><button type="button" class="pk-x" data-pvp-act="close">닫기</button></div>' +
          reconHTML +
          '<div class="pk-field"><label>내 대전 닉네임</label><input id="pvp-nick-input" type="text" maxlength="16" placeholder="예: 동건" value="' + esc(PVP.nickname) + '"></div>' +
          '<div class="pk-field"><label>열린 방 · 탭 한 번으로 바로 도전</label><div class="pk-rooms">' + listHTML + '</div></div>' +
          rivalHTML +
          '<button type="button" class="pk-btn is-pri" data-pvp-act="create" ' + (PVP.busy ? 'disabled' : '') + '>새 배틀 방 만들기</button>' +
          '<div class="pk-join-row"><input id="pvp-code-input" type="text" maxlength="4" inputmode="numeric" placeholder="4자리 방 코드"><button type="button" class="pk-btn" data-pvp-act="join-input">코드 입장</button></div>' +
          (PVP.error ? '<div class="pk-err">' + esc(PVP.error) + '</div>' : '') +
        '</div>';
      return;
    }

    if (PVP.room.status === 'waiting') {
      ov.className = 'pt-overlay is-lobby';
      ov.innerHTML =
        '<div class="pk-lobby">' +
          '<div class="pk-lhead"><h3>상대 대기 중 · #' + esc(PVP.room.code) + '</h3><button type="button" class="pk-x" data-pvp-act="close">✕</button></div>' +
          '<div class="pk-wait">' +
            '<img class="pk-wait-back" src="assets/card-back.jpg" alt="">' +
            '<div class="pk-code-big">' + esc(PVP.room.code) + '</div>' +
            '<p>친구에게 <b>' + esc(PVP.room.code) + '</b> 코드를 보내세요!<br><b>함께 쓰기</b>로 열면 바로 매칭됩니다.</p>' +
            (PVP.rematchRoomCode === PVP.room.code ? '<p class="pk-rematch-note">리매치 방이 열렸어요! 상대가 <b>다시 한 판</b>을 누르면 이 방으로 자동 입장합니다.</p>' : '') +
            '<button type="button" class="pk-btn is-dng" data-pvp-act="leave">방 닫기</button>' +
          '</div>' +
        '</div>';
      return;
    }

    var r = PVP.room;
    var me = normalizePlayer(r.me), opp = normalizePlayer(r.opp);
    var mAct = me.active || {}, oAct = opp.active || {};
    var oppName = (opp.name || '상대') + (opp.name === me.name ? ' (상대)' : '');
    var myName = (me.name || '나') + (opp.name === me.name ? ' (나)' : '');
    var myTitle = localTitle() || me.title || '';
    var oppTitle = opp.title || '';
    var lastLog = (r.log && r.log.length) ? r.log[r.log.length - 1] : '';
    var turnBadge = r.status === 'finished' ? (r.meWon ? 'VICTORY' : 'DEFEAT') : (r.isMyTurn ? '내 차례' : '상대 차례');

    // 상대 상단 손패 뒷면 부채꼴
    var oHandHTML = '';
    var oCnt = Math.min(7, opp.hand.length);
    for (var oh = 0; oh < oCnt; oh++) {
      var ang = (oh - (oCnt - 1) / 2) * 5;
      oHandHTML += '<img class="pt-oback" src="assets/card-back.jpg" style="transform:rotate(' + ang + 'deg)" alt="">';
    }

    var oBenchHTML = '', mBenchHTML = '';
    for (var b = 0; b < 3; b++) {
      oBenchHTML += renderBenchCard(opp.bench[b], b, false);
      mBenchHTML += renderBenchCard(me.bench[b], b, true);
    }

    var myEl = mAct.element || 'fire';
    var eReady = r.isMyTurn && !me.didEnergy && r.status === 'playing';
    var eZoneHTML =
      '<button type="button" class="pt-ezone' + (eReady ? ' is-ready' : '') + (PVP.selectedEnergy ? ' is-sel' : '') + '" data-pvp-act="ezone" ' + (eReady ? '' : 'disabled') + '>' +
        '<i class="pt-ez-orb" style="--ec:' + (EL_COLOR[myEl] || '#e85a47') + '"></i>' +
        '<span>' + (PVP.selectedEnergy ? '선택' : (eReady ? '에너지' : '완료')) + '</span>' +
      '</button>';

    var actionSheet = '';
    if (PVP.showActions && r.isMyTurn && r.status === 'playing' && mAct.id) {
      var stBlock = me.status === 'paralysis' || me.status === 'sleep';
      var atksHTML = '', atks = mAct.attacks || [];
      for (var a = 0; a < atks.length; a++) {
        var ak = atks[a], need = Array.isArray(ak.cost) ? ak.cost.length : 1;
        var canAtk = (mAct.energy || 0) >= need && !stBlock;
        var weak = WEAKNESS[oAct.element] === mAct.element;
        var prof = getAttackProfile(ak, mAct.element);
        var dmg = (Number(ak.damage) || 20) + (weak ? 20 : 0) + (Number(me.atkBuff) || 0);
        if (mAct.tool === 'orb') dmg += 20;
        if (oAct.tool === 'vest') dmg = Math.max(0, dmg - 10);
        var cst = Array.isArray(ak.cost) ? ak.cost : ['colorless'], cIcons = '';
        for (var ci = 0; ci < cst.length; ci++) cIcons += '<i class="pt-orb is-sm" style="--ec:' + (EL_COLOR[cst[ci]] || '#8f9aa8') + '"></i>';
        var tagHTML = '';
        for (var ti = 0; ti < prof.tags.length; ti++) tagHTML += '<i class="pk-atk-tag is-' + prof.tags[ti].c + '">' + esc(prof.tags[ti].t) + '</i>';
        atksHTML += '<button type="button" class="pk-atk-row' + (canAtk ? ' is-ok' : '') + '" data-pvp-atk="' + a + '" ' + (canAtk ? '' : 'disabled') + '>' +
          '<span class="pk-ar-c">' + cIcons + '</span>' +
          '<span class="pk-ar-n"><span class="pk-ar-title">' + esc(ak.name) + (weak ? ' <em>약점</em>' : '') + '</span>' + (tagHTML ? '<span class="pk-ar-tags">' + tagHTML + '</span>' : '') + '</span>' +
          '<b>' + dmg + '</b></button>';
      }
      var retHTML = '';
      if (me.bench.length > 0) {
        var retCost = retreatCostOf(cardById(mAct.id) || {});
        var canRet = !me.didRetreat && (mAct.energy || 0) >= retCost && !stBlock;
        for (var rb = 0; rb < me.bench.length; rb++) {
          retHTML += '<button type="button" class="pk-ret-btn" data-pvp-ret="' + rb + '" ' + (canRet ? '' : 'disabled') + '>후퇴(E' + retCost + ') → ' + esc(me.bench[rb].name) + '</button>';
        }
      }
      var stNotice = '';
      if (me.status === 'paralysis') stNotice = '<div class="pk-as-status is-paralysis"><b>마비</b><span>이번 턴 공격·후퇴 불가 · 턴 종료 시 자동 회복</span></div>';
      else if (me.status === 'sleep') stNotice = '<div class="pk-as-status is-sleep"><b>수면</b><span>동전 앞면이 나와야 공격·후퇴 가능</span><button type="button" class="pk-wake-btn" data-pvp-act="wake-flip">동전 던지기</button></div>';
      var toolButtons = '';
      for (var tt = 0; tt < TOOL_LIST.length; tt++) {
        var td = TOOL_LIST[tt];
        var tOn = mAct.tool === td.id;
        var tDis = tOn || me.didTool;
        toolButtons += '<button type="button" class="pk-tool-btn' + (tOn ? ' is-on' : '') + '" data-pvp-tool="' + td.id + '" ' + (tDis ? 'disabled' : '') + '>' +
          '<b>' + esc(td.name) + '</b><small>' + esc(td.desc) + '</small></button>';
      }
      var curTool = toolDef(mAct.tool);
      var toolBar = '<div class="pk-as-tools">' +
        '<div class="pk-tools-head"><b>포켓몬 툴</b><em>' + (curTool ? '[' + esc(curTool.name) + '] 장착 중' : '턴당 1회 · 무료 장착') + (me.didTool ? ' · 이번 턴 완료' : '') + '</em></div>' +
        '<div class="pk-tool-row">' + toolButtons + '</div>' +
      '</div>';
      actionSheet =
        '<div class="pt-sheet-back" data-pvp-act="close-sheet"></div>' +
        '<div class="pt-action-sheet">' +
          '<div class="pk-as-head"><b>' + esc(mAct.name) + (curTool ? ' <i class="pk-as-tool">[' + esc(curTool.name) + ']</i>' : '') + '</b>' +
            ((Number(me.atkBuff) || 0) > 0 ? '<span class="pk-as-buff">다음 공격 +' + (Number(me.atkBuff) || 0) + '</span>' : '') +
            '<button type="button" class="pk-as-zoom" data-pvp-zoom="' + esc(mAct.id) + '">상세 보기</button></div>' +
          stNotice +
          '<div class="pk-as-atks">' + atksHTML + '</div>' +
          (retHTML ? '<div class="pk-as-ret">' + retHTML + '</div>' : '') +
          toolBar +
        '</div>';
    }

    // 하단 부채꼴 손패
    var handHTML = '';
    var hLen = me.hand.length;
    for (var h = 0; h < hLen; h++) {
      var hc = cardById(me.hand[h]);
      if (!hc) continue;
      var isMon = hc.kind === 'monster';
      var isEvo = isMon && hc.stage && hc.stage !== 'basic';
      var canEvoNow = isEvo && (canEvolve(hc, me.active) || me.bench.some(function (bm) { return canEvolve(hc, bm); }));
      var hArt = (window.CardArt && window.CardArt.renderArtwork) ? window.CardArt.renderArtwork(hc) : '';
      var hCol = EL_COLOR[hc.element] || (isMon ? '#8f9aa8' : '#2563eb');
      var hAng = hLen > 1 ? (h - (hLen - 1) / 2) * 2.5 : 0;
      handHTML += '<button type="button" class="pt-hcard' + (canEvoNow ? ' is-glow' : '') + (isMon ? '' : ' is-trn') + '" style="--ec:' + hCol + ';transform:rotate(' + hAng + 'deg)" data-pvp-use="' + h + '" ' + (r.isMyTurn && !PVP.busy && r.status === 'playing' ? '' : 'disabled') + '>' +
        '<span class="pt-hb">' + esc(isMon ? (isEvo ? '진화' : '기본') : '아이템') + '</span>' +
        '<div class="pt-ha">' + hArt + '</div>' +
        '<span class="pt-hn">' + esc(hc.name) + '</span>' +
      '</button>';
    }

    var finishHTML = '';
    if (r.status === 'finished') {
      finishHTML = '<div class="pt-finish-ov">' +
        '<div class="pt-finish-card' + (r.meWon ? ' is-win' : ' is-lose') + '">' +
          '<span class="pt-finish-badge">' + (r.meWon ? 'VICTORY' : 'DEFEAT') + '</span>' +
          '<h2>' + (r.meWon ? '승리!' : '패배') + '</h2>' +
          '<div class="pt-finish-score">' +
            '<b>' + (myTitle ? '<em class="pt-title-chip">' + esc(myTitle) + '</em> ' : '') + esc(myName) + '</b>' +
            '<em>' + esc(me.points || 0) + ' : ' + esc(opp.points || 0) + '</em>' +
            '<b>' + (oppTitle ? '<em class="pt-title-chip">' + esc(oppTitle) + '</em> ' : '') + esc(oppName) + '</b>' +
          '</div>' +
          (PVP.rematchInvite ? '<button type="button" class="pk-btn pk-invite-btn" data-pvp-act="rematch-join" data-code="' + esc(PVP.rematchInvite.code) + '">상대가 리매치 방 #' + esc(PVP.rematchInvite.code) + '을 열었어요 · 리매치 참가</button>' : '') +
          '<button type="button" class="pk-btn is-pri pt-rematch-btn" data-pvp-act="rematch" ' + (PVP.busy ? 'disabled' : '') + '>다시 한 판</button>' +
          '<button type="button" class="pk-btn pt-leave-btn" data-pvp-act="leave">나가기</button>' +
        '</div>' +
      '</div>';
    }

    ov.className = 'pt-overlay is-arena';
    ov.innerHTML =
      '<div class="pt-space">' +
        '<div class="pt-bg-mat"></div>' +
        '<div class="pt-opp-fan">' + oHandHTML + '</div>' +

        '<div class="pt-hud-top">' +
          '<div class="pt-player-pill"><b>' + esc(oppName) + '</b>' + (oppTitle ? '<em class="pt-title-chip">' + esc(oppTitle) + '</em>' : '') + '</div>' +
          '<div class="pt-hud-mid">' +
            '<div class="pt-turn' + (r.isMyTurn && r.status === 'playing' ? ' is-mine' : '') + (r.status === 'finished' ? ' is-done' : '') + '">T' + esc(r.turnNum) + ' · ' + esc(turnBadge) + '</div>' +
            (r.isMyTurn && r.status === 'playing' ? '<span id="pt-timer-pill" class="pt-timer"></span>' : '') +
          '</div>' +
          '<button type="button" class="pt-close-btn" data-pvp-act="close">✕</button>' +
        '</div>' +

        (PVP.pollError ? '<div class="pt-net-banner"><span>연결이 불안정해요 — 자동 재연결 중…</span><button type="button" data-pvp-act="refresh-room">지금 재연결</button></div>' : '') +

        '<div class="pt-board">' +
          '<div class="pt-rail pt-rail-l">' +
            '<div class="pt-deck"><img src="assets/card-back.jpg" alt=""><span>' + esc(opp.deck.length) + '</span></div>' +
            renderPointRail(opp.points, false) +
            '<div class="pt-mid-dot"></div>' +
            renderPointRail(me.points, true) +
            '<button type="button" class="pt-deck pt-deck-btn" data-pvp-act="open-deck"><img src="assets/card-back.jpg" alt=""><span>' + esc(me.deck.length) + '</span></button>' +
          '</div>' +

          '<div class="pt-center">' +
            '<div class="pt-bench-row">' + oBenchHTML + '</div>' +
            renderActiveCard(oAct, false, opp.status) +
            '<div class="pt-log-pill"><span>' + esc(lastLog || ('방 #' + r.code)) + '</span></div>' +
            renderActiveCard(mAct, true, me.status) +
            '<div class="pt-bench-row">' + mBenchHTML + '</div>' +
          '</div>' +

          '<div class="pt-rail pt-rail-r">' +
            '<button type="button" class="pt-quit-mini" data-pvp-act="leave">' + (r.status === 'finished' ? '나가기' : '기권') + '</button>' +
            eZoneHTML +
            '<button type="button" class="pt-pass-pill" data-pvp-act="pass" ' + (r.isMyTurn && r.status === 'playing' ? '' : 'disabled') + '>턴<br>종료</button>' +
          '</div>' +
        '</div>' +

        '<div class="pt-me-tag"><span>' + (myTitle ? '<em class="pt-title-chip">' + esc(myTitle) + '</em> ' : '') + esc(myName) + (r.isMyTurn && !me.active ? (me.bench.length > 0 ? ' · 벤치 몬스터를 선택해 출전하세요' : ' · 손패에서 기본 몬스터를 선택하세요') : (r.isMyTurn ? ' · 내 차례' : ' · 상대 대기 중')) + '</span>' +
          (r.isMyTurn && r.status === 'playing' && me.status === 'sleep' ? '<button type="button" class="pt-wake-chip" data-pvp-act="wake-flip">수면 · 잠 깨기 동전 던지기</button>' : '') +
          (r.isMyTurn && r.status === 'playing' && me.status === 'paralysis' ? '<span class="pt-par-chip">마비 · 이번 턴 공격/후퇴 불가 (턴 종료 시 회복)</span>' : '') +
        '</div>' +
        '<div class="pt-hand-fan">' + handHTML + '</div>' +
        (PVP.turnBanner ? '<div class="pt-turn-banner' + (PVP.turnBanner === '내 차례!' ? ' is-mine' : '') + '"><b>' + esc(PVP.turnBanner) + '</b></div>' : '') +
        actionSheet +
        renderDeckListViewer() +
        renderZoomViewer() +
        finishHTML +
        renderCoinTossHTML() +
        (PVP.error ? '<div class="pt-err">' + esc(PVP.error) + '</div>' : '') +
      '</div>';
    updateTurnTimerPill();
  }

  function injectStyles() {
    var old = document.getElementById('ep-pvp-style');
    if (old) old.remove();
    var st = document.createElement('style');
    st.id = 'ep-pvp-style';
    st.textContent = [
      '.pvp-fab{display:inline-flex;align-items:center;gap:5px;padding:7px 12px;border-radius:999px;border:1px solid rgba(212,168,75,.65);background:linear-gradient(135deg,#2a3346,#171b24);color:#f3e4bd;font-weight:800;font-size:12px;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.35);}',
      '.pt-overlay{position:fixed;inset:0;z-index:2000;display:flex;align-items:center;justify-content:center;font-family:Pretendard,-apple-system,sans-serif;overflow:hidden;}',
      '.pt-overlay.is-lobby{background:rgba(15,23,42,.74);backdrop-filter:blur(8px);padding:16px;}',
      '.pt-overlay.is-arena{background:#e7f0f9;color:#0f172a;}',

      /* Lobby */
      '.pk-lobby{width:100%;max-width:400px;background:#fff;border-radius:24px;padding:18px;display:flex;flex-direction:column;gap:12px;box-shadow:0 20px 50px rgba(15,23,42,.28);color:#0f172a;}',
      '.pk-lhead{display:flex;align-items:center;justify-content:space-between;}.pk-lhead h3{margin:0;font-size:17px;font-weight:900;}',
      '.pk-x{width:34px;height:34px;border-radius:50%;border:1px solid #e2e8f0;background:#f8fafc;color:#334155;font-size:15px;cursor:pointer;}',
      '.pk-field{display:flex;flex-direction:column;gap:5px;}.pk-field label{font-size:12px;font-weight:700;color:#64748b;}',
      '.pk-lobby input{height:44px;border-radius:12px;border:1.5px solid #e2e8f0;background:#f8fafc;padding:0 12px;font-size:14px;color:#0f172a;}',
      '.pk-btn{min-height:44px;border-radius:999px;border:1.5px solid #cbd5e1;background:#fff;color:#0f172a;font-weight:800;font-size:14px;cursor:pointer;padding:0 16px;}',
      '.pk-btn.is-pri{background:linear-gradient(135deg,#3b82f6,#2563eb);color:#fff;border-color:#2563eb;box-shadow:0 6px 16px rgba(37,99,235,.32);}',
      '.pk-btn.is-dng{background:#fef2f2;color:#dc2626;border-color:#fecaca;}',
      '.pk-join-row{display:grid;grid-template-columns:1fr auto;gap:8px;}',
      '.pk-rooms{display:flex;flex-direction:column;gap:6px;}',
      '.pk-room-item{display:flex;align-items:center;justify-content:space-between;padding:11px 14px;border-radius:14px;border:1px solid #e2e8f0;background:#f8fafc;color:#0f172a;font-size:13px;cursor:pointer;}',
      '.pk-room-item em{font-style:normal;color:#2563eb;font-weight:800;font-size:12px;}',
      '.pk-wait{text-align:center;display:flex;flex-direction:column;align-items:center;gap:12px;padding:8px 0;}',
      '.pk-wait-back{width:96px;height:134px;border-radius:10px;box-shadow:0 10px 24px rgba(15,23,42,.25);object-fit:cover;}',
      '.pk-code-big{font-size:40px;font-weight:900;letter-spacing:8px;color:#2563eb;font-variant-numeric:tabular-nums;}',
      '.pk-empty{color:#64748b;font-size:12px;text-align:center;padding:10px;}',
      '.pk-err{color:#dc2626;font-size:12px;text-align:center;font-weight:700;}',

      /* Dedicated Full-Screen Game Space w/ Custom Face Playmat */
      '.pt-space{position:relative;width:100%;max-width:480px;height:100dvh;display:flex;flex-direction:column;overflow:hidden;}',
      '.pt-bg-mat{position:absolute;inset:0;background:url("assets/battle-mat.jpg") center/cover no-repeat;opacity:0.96;z-index:0;}',
      '.pt-opp-fan{position:relative;z-index:2;display:flex;justify-content:center;height:20px;margin-top:-10px;pointer-events:none;}',
      '.pt-oback{width:28px;height:38px;border-radius:4px;margin:0 -6px;object-fit:cover;box-shadow:0 3px 8px rgba(15,23,42,.3);border:1px solid #fff;}',

      '.pt-hud-top{position:relative;z-index:3;display:flex;align-items:center;justify-content:space-between;padding:4px 10px 2px;}',
      '.pt-player-pill{background:rgba(255,255,255,.88);backdrop-filter:blur(6px);border:1px solid rgba(148,163,184,.4);border-radius:999px;padding:4px 11px;font-size:12px;font-weight:900;color:#0f172a;box-shadow:0 2px 8px rgba(15,23,42,.1);}',
      '.pt-turn{font-size:11px;font-weight:900;padding:5px 12px;border-radius:999px;background:rgba(255,255,255,.88);color:#334155;box-shadow:0 2px 8px rgba(15,23,42,.12);}',
      '.pt-turn.is-mine{background:linear-gradient(135deg,#3b82f6,#1d4ed8);color:#fff;box-shadow:0 3px 12px rgba(37,99,235,.45);}',
      '.pt-turn.is-done{background:#16a34a;color:#fff;}',
      '.pt-close-btn{width:30px;height:30px;border-radius:50%;border:1px solid rgba(148,163,184,.5);background:rgba(255,255,255,.9);color:#334155;font-size:13px;cursor:pointer;}',

      /* 3-Column Pocket Board */
      '.pt-board{position:relative;z-index:2;flex:1;min-height:0;display:grid;grid-template-columns:44px 1fr 56px;align-items:stretch;padding:2px 6px;gap:4px;}',
      '.pt-rail{display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:12px 0;}',
      '.pt-rail-r{justify-content:space-between;padding:16px 0 8px;}',
      '.pt-deck{position:relative;display:flex;flex-direction:column;align-items:center;}',
      '.pt-deck img{width:28px;height:40px;border-radius:4px;object-fit:cover;box-shadow:0 4px 10px rgba(15,23,42,.28);border:1px solid #fff;}',
      '.pt-deck span{position:absolute;bottom:-6px;background:#0f172a;color:#fff;font-size:9px;font-weight:900;padding:1px 5px;border-radius:999px;}',
      '.pt-mid-dot{width:8px;height:8px;border-radius:50%;background:rgba(148,163,184,.55);}',
      '.pt-rail .pt-pip{width:13px;height:13px;border-radius:50%;background:rgba(255,255,255,.7);border:1.5px solid #94a3b8;display:block;margin:4px 0;box-shadow:inset 0 1px 2px rgba(0,0,0,.15);}',
      '.pt-rail .pt-pip.is-on.is-opp{background:radial-gradient(circle at 35% 30%,#fca5a5,#dc2626);border-color:#fff;box-shadow:0 0 8px rgba(220,38,38,.75);}',
      '.pt-rail .pt-pip.is-on.is-me{background:radial-gradient(circle at 35% 30%,#fde68a,#f59e0b);border-color:#fff;box-shadow:0 0 8px rgba(245,158,11,.85);}',

      /* Center Stadium Cards */
      '.pt-center{display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;min-height:0;gap:4px;}',
      '.pt-bench-row{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;width:100%;max-width:222px;}',
      '.pt-bslot{height:68px;border-radius:10px;border:1.5px dashed rgba(100,116,139,.45);background:rgba(255,255,255,.48);padding:3px;box-sizing:border-box;display:flex;flex-direction:column;cursor:pointer;}',
      '.pt-bslot.is-filled{border:2px solid var(--ec);background:rgba(255,255,255,.96);box-shadow:0 4px 12px rgba(15,23,42,.18);gap:2px;}',
      '.pt-bslot.is-etarget{box-shadow:0 0 0 3px #f59e0b,0 0 14px rgba(245,158,11,.85);animation:ptPulse .75s infinite alternate;}',
      '.pt-b-art{width:100%;aspect-ratio:4/3;border-radius:5px;overflow:hidden;}.pt-b-art img,.pt-b-art svg{width:100%;height:100%;object-fit:cover;display:block;}',
      '.pt-b-hp{height:3.5px;border-radius:999px;background:#e2e8f0;overflow:hidden;}.pt-b-hp i{display:block;height:100%;background:#22c55e;}',
      '.pt-b-bot{display:flex;align-items:center;justify-content:space-between;font-size:8.5px;color:#0f172a;}.pt-b-orbs{display:flex;gap:1px;}',

      '.pt-active{position:relative;width:130px;aspect-ratio:5/6.8;border-radius:13px;border:2.5px solid var(--ec);background:var(--bg,#fff);padding:5px;box-shadow:0 12px 28px rgba(15,23,42,.24);display:flex;flex-direction:column;justify-content:space-between;gap:3px;cursor:pointer;text-align:left;box-sizing:border-box;}',
      '.pt-active.is-me{box-shadow:0 0 0 2px rgba(59,130,246,.38),0 12px 28px rgba(15,23,42,.26);}',
      '.pt-active.is-etarget{box-shadow:0 0 0 3px #f59e0b,0 0 20px rgba(245,158,11,.85);animation:ptPulse .75s infinite alternate;}',
      '.pt-active.is-hit{animation:ptShake .35s ease;}',
      '@media (max-height: 720px){.pt-active{width:112px;}.pt-bench-row{max-width:196px;}}',
      '@keyframes ptPulse{from{transform:scale(1);}to{transform:scale(1.04);}}',
      '@keyframes ptShake{0%,100%{transform:translateX(0);}25%{transform:translateX(-8px);}55%{transform:translateX(8px);}}',
      '.pt-a-head{display:flex;align-items:center;justify-content:space-between;gap:2px;}',
      '.pt-a-name{font-size:9.5px;font-weight:900;color:#0f172a;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.pt-ex{font-size:7.5px;background:linear-gradient(135deg,#f59e0b,#d97706);color:#fff;border-radius:4px;padding:0 3px;margin-left:2px;}',
      '.pt-a-hp{font-size:10.5px;font-weight:900;color:#dc2626;white-space:nowrap;}.pt-a-hp small{font-size:6.5px;margin-right:1px;}',
      '.pt-a-art{width:100%;aspect-ratio:4/3;border-radius:6px;overflow:hidden;background:#cbd5e1;}',
      '.pt-a-art img,.pt-a-art svg{width:100%;height:100%;object-fit:cover;display:block;}',
      '.pt-a-bar{height:4.5px;border-radius:999px;background:rgba(15,23,42,.12);overflow:hidden;}.pt-a-bar i{display:block;height:100%;transition:width .35s;}',
      '.pt-a-orbs{display:flex;gap:3px;min-height:11px;align-items:center;flex-wrap:wrap;}',
      '.pt-orb{width:10px;height:10px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,var(--ec) 58%,#0f172a 130%);border:1px solid #fff;display:inline-block;box-shadow:0 1px 3px rgba(0,0,0,.25);}',
      '.pt-orb.is-sm{width:9px;height:9px;}',
      '.pt-fx{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:900;color:#fff;text-shadow:0 2px 10px #dc2626,0 0 14px #000;pointer-events:none;animation:ptPop .9s ease forwards;}',
      '@keyframes ptPop{0%{opacity:0;transform:scale(.5);}25%{opacity:1;transform:scale(1.18);}100%{opacity:0;transform:scale(.95) translateY(-24px);}}',

      '.pt-log-pill span{display:inline-block;padding:3px 10px;border-radius:999px;background:rgba(255,255,255,.88);backdrop-filter:blur(6px);border:1px solid rgba(148,163,184,.35);font-size:10px;font-weight:800;color:#1e293b;max-width:210px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;box-shadow:0 2px 6px rgba(15,23,42,.08);}',

      /* Right Rail Controls */
      '.pt-quit-mini{font-size:9.5px;font-weight:800;padding:5px 8px;border-radius:999px;border:1px solid #fecaca;background:rgba(254,242,242,.92);color:#dc2626;cursor:pointer;}',
      '.pt-ezone{width:52px;height:62px;border-radius:16px;border:1.5px solid rgba(255,255,255,.95);background:rgba(255,255,255,.86);backdrop-filter:blur(8px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;cursor:pointer;box-shadow:0 6px 16px rgba(15,23,42,.18);}',
      '.pt-ezone.is-ready{border-color:#f59e0b;box-shadow:0 0 16px rgba(245,158,11,.6);}',
      '.pt-ezone.is-sel{background:#fef3c7;border-color:#d97706;transform:scale(1.06);}',
      '.pt-ezone:disabled{opacity:.48;}',
      '.pt-ez-orb{width:28px;height:28px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,var(--ec) 58%,#0f172a 130%);border:2px solid #fff;box-shadow:0 3px 8px rgba(0,0,0,.25);display:block;}',
      '.pt-ezone span{font-size:8.5px;font-weight:900;color:#334155;}',
      '.pt-pass-pill{width:50px;height:50px;border-radius:50%;border:2px solid #fff;background:linear-gradient(135deg,#3b82f6,#1d4ed8);color:#fff;font-size:10px;font-weight:900;line-height:1.15;cursor:pointer;box-shadow:0 6px 16px rgba(37,99,235,.4);}',
      '.pt-pass-pill:disabled{background:rgba(148,163,184,.6);box-shadow:none;}',

      /* Bottom Hand Fan */
      '.pt-me-tag{position:relative;z-index:2;text-align:center;margin-bottom:-4px;}',
      '.pt-me-tag span{display:inline-block;background:rgba(15,23,42,.72);color:#fff;font-size:10px;font-weight:800;padding:2px 10px;border-radius:999px;}',
      '.pt-hand-fan{position:relative;z-index:3;display:flex;justify-content:center;gap:4px;overflow-x:auto;padding:8px 8px calc(8px + env(safe-area-inset-bottom));-webkit-overflow-scrolling:touch;}',
      '.pt-hcard{flex:none;width:62px;padding:3px;border-radius:9px;border:2px solid var(--ec);background:#fff;box-shadow:0 6px 16px rgba(15,23,42,.22);display:flex;flex-direction:column;gap:2px;align-items:center;cursor:pointer;transform-origin:bottom center;transition:transform .14s;}',
      '.pt-hcard.is-glow{box-shadow:0 0 0 2px #f59e0b,0 0 14px rgba(245,158,11,.8);}',
      '.pt-hcard.is-trn{border-style:dashed;}',
      '.pt-hcard:disabled{opacity:.48;}',
      '.pt-hb{font-size:7.5px;font-weight:900;color:#475569;align-self:flex-start;}',
      '.pt-ha{width:100%;aspect-ratio:4/3;border-radius:5px;overflow:hidden;background:#e2e8f0;}.pt-ha img,.pt-ha svg{width:100%;height:100%;object-fit:cover;display:block;}',
      '.pt-hn{font-size:8.5px;font-weight:800;color:#0f172a;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',

      /* Action Sheet */
      '.pt-sheet-back{position:fixed;inset:0;background:rgba(15,23,42,.25);z-index:3000;}',
      '.pt-action-sheet{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(96px + env(safe-area-inset-bottom));width:calc(100% - 28px);max-width:420px;z-index:3001;background:#fff;border-radius:20px;padding:13px;box-shadow:0 16px 38px rgba(15,23,42,.3);display:flex;flex-direction:column;gap:8px;}',
      '.pk-as-head{display:flex;align-items:center;justify-content:space-between;font-size:14px;color:#0f172a;}',
      '.pk-as-zoom{font-size:11px;font-weight:800;padding:5px 11px;border-radius:999px;border:1px solid #cbd5e1;background:#f8fafc;color:#334155;cursor:pointer;}',
      '.pk-as-atks{display:flex;flex-direction:column;gap:6px;}',
      '.pk-atk-row{display:flex;align-items:center;gap:8px;padding:11px 13px;border-radius:12px;border:1.5px solid #e2e8f0;background:#f8fafc;color:#0f172a;font-size:13px;font-weight:800;cursor:pointer;}',
      '.pk-atk-row.is-ok{border-color:#3b82f6;background:#eff6ff;box-shadow:0 3px 10px rgba(59,130,246,.2);}',
      '.pk-atk-row:disabled{opacity:.42;}',
      '.pk-ar-c{display:flex;gap:3px;}.pk-ar-n{flex:1;text-align:left;}.pk-ar-n em{font-style:normal;font-size:10px;color:#dc2626;margin-left:4px;}',
      '.pk-as-ret{display:flex;gap:6px;flex-wrap:wrap;}',
      '.pk-ret-btn{font-size:11px;font-weight:800;padding:7px 11px;border-radius:999px;border:1px solid #cbd5e1;background:#f1f5f9;color:#334155;cursor:pointer;}',
      '.pk-ret-btn:disabled{opacity:.38;cursor:not-allowed;}',

      /* Dedicated Top-Level High-Res Card Zoom Viewer (z-index: 10000!) */
      '.pt-zoom-ov{position:fixed;inset:0;z-index:10000;background:rgba(15,23,42,.72);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:20px;}',
      '.pt-zoom-card{width:100%;max-width:310px;background:var(--bg,#fff);border:6px solid var(--ec);border-radius:20px;padding:12px;box-shadow:0 24px 60px rgba(0,0,0,.55);display:flex;flex-direction:column;gap:8px;color:#0f172a;}',
      '.pt-z-head{display:flex;align-items:center;gap:6px;}',
      '.pt-z-stage{font-size:9px;font-weight:900;padding:2px 7px;border-radius:999px;background:#0f172a;color:#fff;}',
      '.pt-z-name{flex:1;font-size:16px;font-weight:900;}',
      '.pt-z-hp{font-size:16px;font-weight:900;color:#dc2626;}.pt-z-hp small{font-size:9px;margin-right:2px;}',
      '.pt-z-art{width:100%;aspect-ratio:4/3;border-radius:12px;overflow:hidden;border:2px solid rgba(255,255,255,.9);box-shadow:0 4px 14px rgba(15,23,42,.2);}',
      '.pt-z-art img,.pt-z-art svg{width:100%;height:100%;object-fit:cover;display:block;}',
      '.pt-z-body{display:flex;flex-direction:column;gap:6px;min-height:60px;}',
      '.pt-z-atk{background:rgba(255,255,255,.88);border-radius:10px;padding:8px 10px;border:1px solid rgba(15,23,42,.08);}',
      '.pt-z-atktop{display:flex;align-items:center;gap:6px;font-size:13px;}.pt-z-atktop b{flex:1;}.pt-z-atktop strong{font-size:15px;}',
      '.pt-z-orbs{display:flex;gap:3px;}',
      '.pt-z-atk p{margin:4px 0 0;font-size:11px;color:#475569;line-height:1.4;}',
      '.pt-z-foot{display:flex;justify-content:space-between;font-size:11px;color:#475569;padding:4px 4px 0;border-top:1px solid rgba(15,23,42,.1);}',
      '.pt-deck-btn{background:none;border:none;padding:0;cursor:pointer;}',
      '.pt-deck-modal{background:#fff;--ec:#3b82f6;max-height:74vh;overflow:hidden;}',
      '.pt-dl-list{display:flex;flex-direction:column;gap:6px;overflow-y:auto;max-height:52vh;padding-right:2px;}',
      '.pt-dl-row{display:flex;align-items:center;justify-content:space-between;padding:9px 12px;border-radius:10px;border:1px solid #e2e8f0;background:#f8fafc;color:#0f172a;font-size:12.5px;font-weight:800;cursor:pointer;}',
      '.pt-dl-row em{font-style:normal;font-size:11px;color:#2563eb;}',
      '.pt-z-close{margin-top:4px;height:40px;border-radius:999px;border:none;background:#0f172a;color:#fff;font-size:13px;font-weight:800;cursor:pointer;}',
      '.pt-turn-banner{position:fixed;inset:0;z-index:5000;pointer-events:none;display:flex;align-items:center;justify-content:center;animation:ptBanner 1.25s ease forwards;}',
      '.pt-turn-banner b{padding:14px 36px;border-radius:999px;font-size:28px;font-weight:900;background:rgba(15,23,42,.86);color:#e2e8f0;box-shadow:0 16px 40px rgba(0,0,0,.45);letter-spacing:1px;border:2px solid rgba(255,255,255,.35);}',
      '.pt-turn-banner.is-mine b{background:linear-gradient(135deg,#3b82f6,#1d4ed8);color:#fff;border-color:#fde68a;box-shadow:0 0 34px rgba(59,130,246,.85);}',
      '@keyframes ptBanner{0%{opacity:0;transform:scale(.7);}22%{opacity:1;transform:scale(1.06);}75%{opacity:1;transform:scale(1);}100%{opacity:0;transform:scale(.96);}}',
      '.ep-save-fab{display:inline-flex;align-items:center;gap:4px;padding:7px 11px;border-radius:999px;border:1px solid rgba(255,255,255,.22);background:rgba(30,41,59,.88);color:#e2e8f0;font-weight:800;font-size:11.5px;cursor:pointer;}',
      '.ep-save-fab.is-ok{border-color:#22c55e;color:#86efac;}',
      /* v7: 상태이상/툴 pills */
      '.pt-tool-pill{position:absolute;left:4px;top:21px;max-width:72px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:6.8px;font-weight:900;letter-spacing:-.2px;padding:1px 4px;border-radius:999px;box-shadow:0 1px 3px rgba(15,23,42,.25);pointer-events:none;}',
      '.pt-tool-pill.is-vest{background:#dbeafe;color:#1d4ed8;border:1px solid #93c5fd;}',
      '.pt-tool-pill.is-orb{background:#fef3c7;color:#b45309;border:1px solid #fcd34d;}',
      '.pt-tool-pill.is-mirror{background:#ede9fe;color:#6d28d9;border:1px solid #c4b5fd;}',
      '.pt-stat-pill{position:absolute;right:4px;top:21px;font-size:7px;font-weight:900;padding:1px 5px;border-radius:999px;color:#fff;box-shadow:0 1px 4px rgba(15,23,42,.3);pointer-events:none;animation:ptStatPulse .9s infinite alternate;}',
      '.pt-stat-pill.is-burn{background:linear-gradient(135deg,#fb923c,#dc2626);}',
      '.pt-stat-pill.is-poison{background:linear-gradient(135deg,#a855f7,#5b21b6);}',
      '.pt-stat-pill.is-paralysis{background:linear-gradient(135deg,#facc15,#b45309);}',
      '.pt-stat-pill.is-sleep{background:linear-gradient(135deg,#818cf8,#312e81);}',
      '@keyframes ptStatPulse{from{box-shadow:0 0 0 rgba(255,255,255,0);}to{box-shadow:0 0 6px rgba(255,255,255,.95);}}',
      /* v7: 칭호 칩 · 타이머 */
      '.pt-title-chip{font-style:normal;font-size:8.5px;font-weight:900;padding:1px 5px;border-radius:999px;background:linear-gradient(135deg,#f59e0b,#b45309);color:#fff;margin-left:3px;vertical-align:middle;display:inline-block;}',
      '.pt-me-tag .pt-title-chip{font-size:8px;}',
      '.pt-hud-mid{display:flex;align-items:center;gap:5px;}',
      '.pt-timer{font-size:11px;font-weight:900;padding:5px 9px;border-radius:999px;background:rgba(255,255,255,.9);color:#0f172a;box-shadow:0 2px 8px rgba(15,23,42,.12);min-width:34px;text-align:center;font-variant-numeric:tabular-nums;}',
      '.pt-timer.is-warn{background:#fef3c7;color:#b45309;border:1px solid #fcd34d;}',
      '.pt-timer.is-danger{background:#fee2e2;color:#dc2626;border:1px solid #fca5a5;animation:ptTimerBlink .55s infinite alternate;}',
      '@keyframes ptTimerBlink{from{opacity:1;}to{opacity:.45;}}',
      '.pt-me-tag .pt-wake-chip{margin-left:5px;font-size:9.5px;font-weight:900;padding:3px 9px;border-radius:999px;border:1px solid #818cf8;background:#eef2ff;color:#3730a3;cursor:pointer;}',
      '.pt-me-tag .pt-par-chip{margin-left:5px;font-size:9.5px;font-weight:800;padding:3px 9px;border-radius:999px;background:#fef9c3;color:#a16207;border:1px solid #fde047;}',
      /* v7: 공격 태그 · 상태 안내 · 툴 바 */
      '.pk-ar-n{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1;text-align:left;}',
      '.pk-ar-title{font-size:13px;font-weight:800;}',
      '.pk-ar-tags{display:flex;flex-wrap:wrap;gap:3px;}',
      '.pk-atk-tag{font-style:normal;font-size:8px;font-weight:900;padding:1.5px 5px;border-radius:999px;letter-spacing:-.2px;white-space:nowrap;}',
      '.pk-atk-tag.is-coin{background:#fef3c7;color:#b45309;border:1px solid #fcd34d;}',
      '.pk-atk-tag.is-en{background:#dbeafe;color:#1d4ed8;border:1px solid #93c5fd;}',
      '.pk-atk-tag.is-recoil{background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5;}',
      '.pk-atk-tag.is-drain{background:#dcfce7;color:#15803d;border:1px solid #86efac;}',
      '.pk-atk-tag.is-splash{background:#ede9fe;color:#6d28d9;border:1px solid #c4b5fd;}',
      '.pk-atk-tag.is-break{background:#e0e7ff;color:#3730a3;border:1px solid #a5b4fc;}',
      '.pk-atk-tag.is-st-burn{background:#ffedd5;color:#c2410c;border:1px solid #fdba74;}',
      '.pk-atk-tag.is-st-poison{background:#f3e8ff;color:#7e22ce;border:1px solid #d8b4fe;}',
      '.pk-atk-tag.is-st-paralysis{background:#fef9c3;color:#a16207;border:1px solid #fde047;}',
      '.pk-atk-tag.is-st-sleep{background:#e2e8f0;color:#334155;border:1px solid #94a3b8;}',
      '.pk-as-status{display:flex;align-items:center;gap:6px;font-size:10.5px;font-weight:800;padding:7px 10px;border-radius:10px;}',
      '.pk-as-status b{font-size:10px;padding:2px 7px;border-radius:999px;color:#fff;}',
      '.pk-as-status.is-paralysis{background:#fef9c3;color:#854d0e;}.pk-as-status.is-paralysis b{background:#ca8a04;}',
      '.pk-as-status.is-sleep{background:#eef2ff;color:#3730a3;}.pk-as-status.is-sleep b{background:#4f46e5;}',
      '.pk-as-status span{flex:1;}',
      '.pk-wake-btn{font-size:10px;font-weight:900;padding:5px 10px;border-radius:999px;border:none;background:#4f46e5;color:#fff;cursor:pointer;}',
      '.pk-as-buff{font-size:9px;font-weight:900;padding:2px 7px;border-radius:999px;background:#fef3c7;color:#b45309;border:1px solid #fcd34d;}',
      '.pk-as-tool{font-style:normal;font-size:9px;color:#6d28d9;margin-left:4px;}',
      '.pk-as-tools{display:flex;flex-direction:column;gap:5px;border-top:1px dashed #e2e8f0;padding-top:7px;}',
      '.pk-tools-head{display:flex;justify-content:space-between;align-items:center;font-size:10px;color:#334155;}',
      '.pk-tools-head em{font-style:normal;font-size:9px;font-weight:800;color:#64748b;}',
      '.pk-tool-row{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;}',
      '.pk-tool-btn{display:flex;flex-direction:column;gap:2px;align-items:flex-start;padding:6px 7px;border-radius:10px;border:1.5px solid #e2e8f0;background:#f8fafc;color:#0f172a;cursor:pointer;text-align:left;}',
      '.pk-tool-btn b{font-size:10.5px;font-weight:900;}',
      '.pk-tool-btn small{font-size:8px;font-weight:700;color:#64748b;line-height:1.25;}',
      '.pk-tool-btn.is-on{border-color:#7c3aed;background:#f5f3ff;box-shadow:0 0 0 2px rgba(124,58,237,.25);}',
      '.pk-tool-btn:disabled{opacity:.45;cursor:not-allowed;}',
      /* v7: 3D 골든 코인 토스 */
      '.pt-coin-ov{position:fixed;inset:0;z-index:6000;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 42%,rgba(15,23,42,.45),rgba(15,23,42,.84));backdrop-filter:blur(3px);animation:ptCoinFade .22s ease;}',
      '@keyframes ptCoinFade{from{opacity:0;}to{opacity:1;}}',
      '.pt-coin-box{display:flex;flex-direction:column;align-items:center;gap:12px;perspective:900px;}',
      '.pt-coin3d{position:relative;width:136px;height:136px;transform-style:preserve-3d;}',
      '.pt-coin3d.ptCoinToFront{animation:ptCoinF 1.45s cubic-bezier(.18,.72,.24,1) forwards;}',
      '.pt-coin3d.ptCoinToBack{animation:ptCoinB 1.45s cubic-bezier(.18,.72,.24,1) forwards;}',
      '.pt-coin3d.is-front{transform:rotateY(1440deg);}',
      '.pt-coin3d.is-back{transform:rotateY(1620deg);}',
      '@keyframes ptCoinF{0%{transform:rotateY(0deg) scale(.5);}60%{transform:rotateY(900deg) scale(1.08);}100%{transform:rotateY(1440deg) scale(1);}}',
      '@keyframes ptCoinB{0%{transform:rotateY(0deg) scale(.5);}60%{transform:rotateY(1080deg) scale(1.08);}100%{transform:rotateY(1620deg) scale(1);}}',
      '.pt-coin-face{position:absolute;inset:0;border-radius:50%;backface-visibility:hidden;-webkit-backface-visibility:hidden;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 32% 26%,#fff8d2,#f7cf55 32%,#d99a1c 62%,#9a6408 100%);box-shadow:inset 0 0 0 4px rgba(255,244,196,.9),inset 0 0 0 8px #c98a12,0 14px 30px rgba(0,0,0,.5),0 0 34px rgba(247,207,85,.75);}',
      '.pt-coin-b{transform:rotateY(180deg);background:radial-gradient(circle at 32% 26%,#fff3bf,#e9b62f 36%,#b97a0c 68%,#7d5205 100%);}',
      '.pt-coin-core{width:100%;height:100%;border-radius:50%;background:url("assets/coin.jpg") center/cover no-repeat;border:2px solid rgba(255,244,199,.85);box-shadow:inset 0 2px 10px rgba(0,0,0,.22),0 8px 26px rgba(0,0,0,.45);}',
      '.pt-coin-res{font-size:23px;font-weight:900;color:#fff;letter-spacing:1px;text-shadow:0 2px 12px rgba(0,0,0,.6);}',
      '.pt-coin-res.is-done{color:#fde68a;animation:ptCoinPop .3s ease;}',
      '@keyframes ptCoinPop{0%{transform:scale(.7);opacity:0;}60%{transform:scale(1.12);opacity:1;}100%{transform:scale(1);opacity:1;}}',
      '.pt-coin-sub{font-size:10.5px;font-weight:800;color:rgba(226,232,240,.85);}',
      /* v7: 승리/패배 오버레이 */
      '.pt-finish-ov{position:fixed;inset:0;z-index:3500;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(15,23,42,.72);backdrop-filter:blur(6px);animation:ptCoinFade .22s ease;}',
      '.pt-finish-card{width:100%;max-width:330px;border-radius:24px;padding:20px 18px;display:flex;flex-direction:column;align-items:stretch;gap:10px;text-align:center;background:#fff;box-shadow:0 22px 54px rgba(0,0,0,.45);border:3px solid #e2e8f0;}',
      '.pt-finish-card.is-win{border-color:#f59e0b;background:linear-gradient(180deg,#fffbeb,#fff);}',
      '.pt-finish-card.is-lose{border-color:#94a3b8;background:linear-gradient(180deg,#f1f5f9,#fff);}',
      '.pt-finish-badge{align-self:center;font-size:11px;font-weight:900;letter-spacing:2px;padding:4px 14px;border-radius:999px;color:#fff;background:#16a34a;}',
      '.pt-finish-card.is-lose .pt-finish-badge{background:#64748b;}',
      '.pt-finish-card h2{margin:0;font-size:28px;font-weight:900;color:#0f172a;}',
      '.pt-finish-score{display:flex;align-items:center;justify-content:center;gap:10px;font-size:12px;font-weight:900;color:#334155;}',
      '.pt-finish-score em{font-style:normal;font-size:22px;font-weight:900;color:#0f172a;background:#f1f5f9;border-radius:12px;padding:4px 12px;}',
      '.pk-invite-btn{background:#eef2ff;color:#3730a3;border-color:#a5b4fc;animation:ptPulse .8s infinite alternate;}',
      '.pt-rematch-btn{font-size:16px;min-height:50px;}',
      '.pt-leave-btn{background:#fff;color:#475569;border-color:#cbd5e1;}',
      /* v7: 네트워크 배너 · 로비 */
      '.pt-net-banner{position:fixed;top:46px;left:50%;transform:translateX(-50%);z-index:3900;display:flex;align-items:center;gap:8px;background:#fef3c7;color:#92400e;border:1px solid #fcd34d;border-radius:999px;padding:5px 12px;font-size:10px;font-weight:800;box-shadow:0 4px 14px rgba(15,23,42,.2);white-space:nowrap;}',
      '.pt-net-banner button{border:none;background:#b45309;color:#fff;font-size:9.5px;font-weight:900;border-radius:999px;padding:3px 9px;cursor:pointer;}',
      '.pk-recon{display:flex;align-items:center;justify-content:space-between;padding:13px 14px;border-radius:16px;border:2px solid #f59e0b;background:linear-gradient(135deg,#fffbeb,#fef3c7);color:#78350f;font-size:13px;font-weight:900;cursor:pointer;box-shadow:0 6px 16px rgba(245,158,11,.25);}',
      '.pk-recon span{font-size:11px;color:#b45309;}',
      '.pk-rm-info{display:flex;align-items:center;gap:4px;min-width:0;}',
      '.pk-rm-cta{font-style:normal;font-weight:900;font-size:11.5px;padding:5px 11px;border-radius:999px;white-space:nowrap;}',
      '.pk-rm-cta.is-go{background:linear-gradient(135deg,#22c55e,#15803d);color:#fff;box-shadow:0 3px 10px rgba(34,197,94,.35);}',
      '.pk-rm-cta.is-mine{background:#dbeafe;color:#1d4ed8;}',
      '.pk-rm-cta.is-busy{background:#f1f5f9;color:#94a3b8;}',
      '.pk-room-item.is-rival{border-color:#f59e0b;background:#fffbeb;}',
      '.pk-rival-tag{font-style:normal;font-size:8.5px;font-weight:900;padding:1px 5px;border-radius:999px;background:#f59e0b;color:#fff;margin-left:3px;}',
      '.pk-rival-go{display:block;width:100%;padding:11px 13px;border-radius:14px;border:1.5px solid #f59e0b;background:#fffbeb;color:#92400e;font-size:12.5px;font-weight:800;cursor:pointer;text-align:center;}',
      '.pk-rival-hint{font-size:10.5px;font-weight:700;color:#64748b;text-align:center;line-height:1.4;}',
      '.pk-rematch-note{font-size:11px;color:#1d4ed8;font-weight:800;background:#eff6ff;border-radius:10px;padding:6px 10px;}',
      '.pt-err{position:fixed;bottom:14px;left:50%;transform:translateX(-50%);z-index:4000;background:#dc2626;color:#fff;padding:6px 14px;border-radius:999px;font-size:11px;font-weight:800;}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function openLobby() {
    injectStyles(); PVP.open = true; PVP.error = ''; PVP.zoomCardId = null;
    if (PVP.room) {
      applyRoomUpdate(PVP.room);
      if (PVP.room.status !== 'finished') startPoll();
    }
    renderModal(); refreshRooms(); checkReconnect();
    syncTurnTimer();
  }

  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-pvp-act],[data-pvp-join],[data-pvp-atk],[data-pvp-use],[data-pvp-slot],[data-pvp-ret],[data-pvp-zoom],[data-pvp-tool]') : null;
    if (!t) return;
    if (t.hasAttribute('data-pvp-tool')) { doEquipTool(t.getAttribute('data-pvp-tool')); return; }
    if (t.hasAttribute('data-pvp-zoom')) {
      PVP.zoomCardId = t.getAttribute('data-pvp-zoom');
      PVP.showActions = false;
      renderModal();
      return;
    }
    if (t.hasAttribute('data-pvp-join')) { joinRoom(t.getAttribute('data-pvp-join')); return; }
    if (t.hasAttribute('data-pvp-atk')) { doAttack(Number(t.getAttribute('data-pvp-atk'))); return; }
    if (t.hasAttribute('data-pvp-use')) { doUseHandCard(Number(t.getAttribute('data-pvp-use'))); return; }
    if (t.hasAttribute('data-pvp-ret')) { doRetreat(Number(t.getAttribute('data-pvp-ret'))); return; }
    if (t.hasAttribute('data-pvp-slot')) {
      var slot = t.getAttribute('data-pvp-slot');
      if (PVP.room && PVP.room.isMyTurn && PVP.room.me && !PVP.room.me.active && slot !== 'active') {
        promoteFromBench(Number(slot));
        return;
      }
      if (PVP.selectedEnergy) { attachEnergyTo(slot); return; }
      if (slot === 'active') { PVP.showActions = !PVP.showActions; renderModal(); return; }
      // 내 벤치 카드 탭 시 상세 보기 열기
      var bm = PVP.room && PVP.room.me && PVP.room.me.bench && PVP.room.me.bench[Number(slot)];
      if (bm && bm.id) { PVP.zoomCardId = bm.id; renderModal(); }
      return;
    }
    var act = t.getAttribute('data-pvp-act');
    if (act === 'open') openLobby();
    else if (act === 'close') { stopPoll(); stopRematchWatch(); PVP.open = false; PVP.zoomCardId = null; PVP.showDeckList = false; dismissCoinToss(); syncTurnTimer(); renderModal(); }
    else if (act === 'close-zoom') { PVP.zoomCardId = null; renderModal(); }
    else if (act === 'open-deck') { PVP.showDeckList = true; PVP.showActions = false; renderModal(); }
    else if (act === 'close-deck') { PVP.showDeckList = false; renderModal(); }
    else if (act === 'close-sheet') { PVP.showActions = false; renderModal(); }
    else if (act === 'ezone') { PVP.selectedEnergy = !PVP.selectedEnergy; PVP.showActions = false; renderModal(); }
    else if (act === 'create') createRoom();
    else if (act === 'join-input') { var ci = document.getElementById('pvp-code-input'); joinRoom(ci ? ci.value : ''); }
    else if (act === 'pass') doPassTurn();
    else if (act === 'leave') leaveRoom();
    else if (act === 'rematch') startRematch();
    else if (act === 'rematch-join') joinRematch(t.getAttribute('data-code'));
    else if (act === 'wake-flip') doWakeFlip();
    else if (act === 'close-coin') dismissCoinToss();
    else if (act === 'reconnect') doReconnect();
    else if (act === 'refresh-room') refreshRoomNow();
  });

  try {
    window.addEventListener('online', function () {
      if (PVP.open && PVP.room && PVP.room.status === 'playing') refreshRoomNow();
      else if (PVP.open && !PVP.room) checkReconnect();
    });
  } catch (e) {}

  function forceSaveNow() {
    var btn = document.getElementById('ep-save-btn');
    try {
      var payload = {};
      var keys = ['ep_collection', 'ep_levels', 'ep_deck', 'ep_currency', 'ep_pity', 'ep_stats', 'ep_missions', 'ep_energy'];
      var st = window.GameState && window.GameState.getSnapshot ? window.GameState.getSnapshot() : null;
      if (st) {
        if (st.collection) payload.ep_collection = JSON.stringify(st.collection);
        if (st.levels) payload.ep_levels = JSON.stringify(st.levels);
        if (st.deck) payload.ep_deck = JSON.stringify(st.deck);
        if (st.currency) payload.ep_currency = JSON.stringify(st.currency);
        if (st.pity) payload.ep_pity = JSON.stringify(st.pity);
        if (st.stats) payload.ep_stats = JSON.stringify(st.stats);
        if (st.missions) payload.ep_missions = JSON.stringify(st.missions);
        if (st.energyType) payload.ep_energy = JSON.stringify(st.energyType);
      }
      fetch('api/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: payload })
      }).then(function (r) { return r.json(); }).then(function (res) {
        if (res && res.ok) {
          toast('현재 계정 데이터가 서버에 저장됐습니다.');
          if (btn) { btn.classList.add('is-ok'); btn.innerHTML = ICONS.check + ' 저장됨'; setTimeout(function () { btn.classList.remove('is-ok'); btn.innerHTML = ICONS.save + ' 저장'; }, 1800); }
        } else {
          toast('저장 실패 — 잠시 후 다시 시도해 주세요.');
        }
      }).catch(function () { toast('저장 실패 — 네트워크 확인'); });
    } catch (e) { toast('저장 오류'); }
  }

  function mountHeaderButton() {
    if (document.getElementById('ep-pvp-btn')) return;
    injectStyles();
    var bar = document.querySelector('.topbar-actions') || document.querySelector('.topbar');
    if (!bar) return;
    var sbtn = document.createElement('button');
    sbtn.id = 'ep-save-btn';
    sbtn.type = 'button';
    sbtn.className = 'ep-save-fab';
    sbtn.innerHTML = ICONS.save + ' 저장';
    sbtn.addEventListener('click', forceSaveNow);
    var btn = document.createElement('button');
    btn.id = 'ep-pvp-btn';
    btn.type = 'button';
    btn.className = 'pvp-fab';
    btn.setAttribute('data-pvp-act', 'open');
    btn.innerHTML = ICONS.swords + ' 멀티';
    bar.insertBefore(btn, bar.firstChild);
    bar.insertBefore(sbtn, bar.firstChild);
  }

  window.GamePvP = { open: openLobby };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountHeaderButton);
  else mountHeaderButton();
})();
