/* ── v1.6 상점 시스템 & 카둥(Kadoong) 재화 모듈 ─────────────────────────
 * - 카드팩 1팩 개봉 시 카둥 +1 자동 적립 (10연속 뽑기 = +10 카둥)
 * - 특정 카드 확정 구매 가격표:
 *     C     : 5,000 코인  또는  100 카둥
 *     R     : 20,000 코인 또는  400 카둥
 *     SR    : 100,000 코인 또는 2,000 카둥
 *     UR    : 500,000 코인 또는 10,000 카둥
 *     CROWN : 구매 불가 (크게 보기/뽐내기 미리보기만)
 * - v1.6.25 추가:
 *     · 상점 / 중복 환전 / 광고 안 보기 3개 탭
 *     · 정렬 드롭다운(희귀도순 · 번호순 · 미보유 우선 · 가격순)
 *     · 최근 구매 내역 로그 (dk_shop_history_v1, 최대 20건)
 *     · CROWN 카드 크게 보기/뽐내기 미리보기 모달
 *     · 중복 카드 코인 환전 (C:100 / R:400 / SR:1,500 / UR:5,000, CROWN 잠금 · 최소 1장 유지)
 *     · 광고 하루 안 보기 권 (10,000 코인 · 오늘 자정까지 1분 기습 얼굴 광고 차단)
 */
(function () {
  'use strict';

  var KADOONG_KEY = 'dk_kadoong_v1';
  var HISTORY_KEY = 'dk_shop_history_v1';
  var AD_SKIP_KEY = 'dk_smug_ad_skip_until_v1';
  var STYLE_ID = 'dk-shop-v16-style';
  var MODAL_ID = 'dk-shop-modal';
  var PAGE_SIZE = 40;
  var HISTORY_MAX = 20;
  var AD_SKIP_PRICE = 10000;

  var PRICES = {
    C:     { coins: 5000,   kadoong: 100,   buyable: true },
    R:     { coins: 20000,  kadoong: 400,   buyable: true },
    SR:    { coins: 100000, kadoong: 2000,  buyable: true },
    UR:    { coins: 500000, kadoong: 10000, buyable: true },
    CROWN: { coins: 0,      kadoong: 0,     buyable: false }
  };

  var EXCHANGE_RATES = { C: 100, R: 400, SR: 1500, UR: 5000, CROWN: 0 };
  var RARITY_ORDER = { C: 0, R: 1, SR: 2, UR: 3, CROWN: 4 };

  var RARITY_LABEL = {
    ALL: '전체', C: 'C', R: 'R', SR: 'SR', UR: 'UR', CROWN: 'CROWN'
  };

  var ELEMENT_NAME = {
    fire: '불', water: '물', grass: '풀', lightning: '번개',
    dark: '어둠', psychic: '초능력', fighting: '격투', fight: '격투', metal: '강철',
    dragon: '드래곤', fairy: '페어리', colorless: '무색',
    item: '아이템', supporter: '서포터', trainer: '트레이너'
  };

  var ui = {
    view: 'shop', // shop | exchange | adskip
    rarity: 'ALL',
    onlyMissing: false,
    query: '',
    shown: PAGE_SIZE,
    sort: 'rarity' // rarity | dex | missing | price
  };
  var skipTickTimer = null;

  function getKadoong() {
    try {
      var raw = localStorage.getItem(KADOONG_KEY);
      var n = parseInt(raw, 10);
      return Number.isFinite(n) && n > 0 ? n : 0;
    } catch (e) {
      return 0;
    }
  }

  function setKadoong(v) {
    var safe = Math.max(0, Math.floor(Number(v) || 0));
    try { localStorage.setItem(KADOONG_KEY, String(safe)); } catch (e) {}
    syncLobbyKadoong();
    syncModalCurrency();
    return safe;
  }

  function addKadoong(delta) {
    return setKadoong(getKadoong() + Math.floor(Number(delta) || 0));
  }

  function fmt(n) {
    return Number(n || 0).toLocaleString('ko-KR');
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function safePlay(name) {
    try { if (window.GameAudio && window.GameAudio.play) window.GameAudio.play(name); } catch (e) {}
  }

  function toast(msg) {
    var root = document.getElementById('toast-root');
    if (!root) return;
    var el = document.createElement('div');
    el.className = 'toast is-on';
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(function () {
      el.classList.remove('is-on');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 280);
    }, 2200);
  }

  function getCards() {
    var arr = (window.CARD_DATA && Array.isArray(window.CARD_DATA.CARDS))
      ? window.CARD_DATA.CARDS
      : (Array.isArray(window.CARDS) ? window.CARDS : []);
    return arr;
  }

  function getCount(cardId) {
    var st = window.GameState;
    try { if (st && st.getCount) return Number(st.getCount(cardId)) || 0; } catch (e) {}
    return 0;
  }

  function getCoins() {
    var st = window.GameState;
    try { if (st && st.getCurrency) return Number((st.getCurrency() || {}).coins) || 0; } catch (e) {}
    return 0;
  }

  /* ── 최근 구매 내역 로그 (dk_shop_history_v1 · 최대 20건) ── */
  function loadHistory() {
    try {
      var raw = localStorage.getItem(HISTORY_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (x) { return x && typeof x.text === 'string'; }).slice(0, HISTORY_MAX);
    } catch (e) { return []; }
  }
  function pushHistory(text) {
    var arr = loadHistory();
    arr.unshift({ at: Date.now(), text: String(text) });
    if (arr.length > HISTORY_MAX) arr = arr.slice(0, HISTORY_MAX);
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(arr)); } catch (e) {}
  }
  function fmtTime(ts) {
    var d = new Date(Number(ts) || 0);
    if (!isFinite(d.getTime())) return '';
    function p(n) { return n < 10 ? '0' + n : '' + n; }
    return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  /* ── 광고 하루 안 보기 권 (오늘 자정까지) ── */
  function endOfTodayTs() {
    var d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 0, 0, 0, 0).getTime();
  }
  function getAdSkipUntil() {
    try {
      if (window.SmugAdV14 && typeof window.SmugAdV14.getSkipUntil === 'function') return Number(window.SmugAdV14.getSkipUntil()) || 0;
      var n = parseInt(localStorage.getItem(AD_SKIP_KEY), 10);
      return Number.isFinite(n) && n > 0 ? n : 0;
    } catch (e) { return 0; }
  }
  function setAdSkipUntil(ts) {
    try {
      if (window.SmugAdV14 && typeof window.SmugAdV14.setSkipUntil === 'function') return window.SmugAdV14.setSkipUntil(ts);
      localStorage.setItem(AD_SKIP_KEY, String(ts));
    } catch (e) {}
    return ts;
  }
  function adSkipRemainMs() {
    return Math.max(0, getAdSkipUntil() - Date.now());
  }
  function fmtRemain(ms) {
    var total = Math.ceil(ms / 1000);
    var h = Math.floor(total / 3600);
    var m = Math.floor((total % 3600) / 60);
    var s = total % 60;
    function p(n) { return n < 10 ? '0' + n : '' + n; }
    return (h > 0 ? (h + '시간 ' + m + '분 ' + p(s) + '초') : (m + '분 ' + p(s) + '초'));
  }

  function syncLobbyKadoong() {
    var val = fmt(getKadoong());
    var el = document.getElementById('lobby-res-kadoong');
    if (el) el.textContent = val;
    var gEl = document.getElementById('dks-gacha-kadoong-val');
    if (gEl) gEl.textContent = val;
  }

  function mountGachaBanner() {
    var main = document.getElementById('main') || document.querySelector('[role="tabpanel"]');
    if (!main) return;
    var gachaWrap = main.querySelector('.gacha-wrap');
    var existing = document.getElementById('dks-gacha-kadoong-bar');
    if (!gachaWrap) {
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      return;
    }
    if (existing && existing.parentNode === gachaWrap) {
      syncLobbyKadoong();
      return;
    }
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }
    var bar = document.createElement('div');
    bar.id = 'dks-gacha-kadoong-bar';
    bar.className = 'dks-gacha-bar';
    bar.innerHTML = [
      '<div class="dks-gacha-left">',
      '  <div class="dks-gacha-line">',
      '    <span class="dks-gacha-badge">카둥</span>',
      '    <strong class="dks-gacha-val" id="dks-gacha-kadoong-val">' + fmt(getKadoong()) + '</strong>',
      '    <span class="dks-gacha-unit">개 보유</span>',
      '  </div>',
      '  <div class="dks-gacha-desc">카드팩 1팩 = 카둥 +1 (10연속 +10) · 상점에서 원하는 카드 확정 구매</div>',
      '</div>',
      '<button type="button" class="dks-gacha-shop-btn" data-lobby-open-shop>상점</button>'
    ].join('\n');
    gachaWrap.insertBefore(bar, gachaWrap.firstChild);
  }

  function syncModalCurrency() {
    var modal = document.getElementById(MODAL_ID);
    if (!modal || modal.hidden) return;
    var coinEl = modal.querySelector('#dks-shop-coins');
    var kadEl = modal.querySelector('#dks-shop-kadoong');
    if (coinEl) coinEl.textContent = fmt(getCoins());
    if (kadEl) kadEl.textContent = fmt(getKadoong());
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var css = [
      '.dks-backdrop{position:fixed;inset:0;z-index:9600;background:rgba(4,8,18,.78);display:flex;align-items:center;justify-content:center;padding:12px;}',
      '.dks-backdrop[hidden]{display:none !important;}',
      '.dks-dialog{width:min(520px,100%);max-height:min(88vh,780px);display:flex;flex-direction:column;border-radius:20px;border:1.5px solid rgba(255,214,102,.52);background:linear-gradient(180deg,#162038 0%,#0c1222 100%);color:#f8fafc;box-shadow:0 24px 60px rgba(0,0,0,.62);overflow:hidden;}',
      '.dks-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px 10px;border-bottom:1px solid rgba(255,214,102,.2);}',
      '.dks-title{font-family:"Noto Serif KR","Cinzel",serif;font-size:18px;font-weight:900;color:#ffe699;margin:0;letter-spacing:.02em;}',
      '.dks-sub{font-size:11.5px;color:#cbd5e1;margin-top:2px;}',
      '.dks-close{width:34px;height:34px;border-radius:999px;border:1px solid rgba(255,214,102,.4);background:rgba(30,41,59,.85);color:#fef08a;font-size:16px;cursor:pointer;flex:0 0 auto;}',
      '.dks-wallet{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:10px 16px;background:rgba(8,14,28,.55);border-bottom:1px solid rgba(148,163,184,.18);}',
      '.dks-wpill{display:flex;align-items:center;justify-content:space-between;padding:8px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.1);background:rgba(20,30,52,.78);font-size:12.5px;}',
      '.dks-wpill strong{font-size:14px;font-variant-numeric:tabular-nums;}',
      '.dks-wpill.is-coin strong{color:#fde68a;}',
      '.dks-wpill.is-kad{border-color:rgba(94,234,212,.38);}',
      '.dks-wpill.is-kad strong{color:#5eead4;}',
      /* v1.6.25: 메인 탭 (상점 · 중복 환전 · 광고 안 보기) */
      '.dks-maintabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:9px 16px 0;}',
      '.dks-maintab{height:36px;border-radius:11px;border:1px solid rgba(148,163,184,.28);background:rgba(15,23,42,.72);color:#cbd5e1;font-size:12px;font-weight:800;cursor:pointer;white-space:nowrap;padding:0 4px;}',
      '.dks-maintab.is-on{border-color:#fbbf24;background:linear-gradient(180deg,#3d2f12,#221a09);color:#fde68a;box-shadow:0 0 0 1px rgba(251,191,36,.25);}',
      '.dks-view{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;}',
      '.dks-view[hidden]{display:none !important;}',
      '.dks-rates{display:flex;flex-wrap:wrap;gap:5px;padding:8px 16px 6px;font-size:10.5px;color:#cbd5e1;border-bottom:1px solid rgba(148,163,184,.14);}',
      '.dks-rate{padding:3px 7px;border-radius:999px;background:rgba(30,41,59,.82);border:1px solid rgba(148,163,184,.24);white-space:nowrap;}',
      '.dks-rate.is-crown{border-color:rgba(250,204,21,.5);color:#fde047;}',
      '.dks-controls{display:flex;flex-direction:column;gap:8px;padding:10px 16px 8px;}',
      '.dks-search-row{display:flex;gap:8px;align-items:center;}',
      '.dks-search{flex:1;min-width:0;height:36px;padding:0 12px;border-radius:10px;border:1px solid rgba(148,163,184,.35);background:rgba(15,23,42,.92);color:#f8fafc;font-size:13px;outline:none;}',
      '.dks-search:focus{border-color:#fbbf24;}',
      '.dks-miss-btn{height:36px;padding:0 11px;border-radius:10px;border:1px solid rgba(148,163,184,.35);background:rgba(30,41,59,.85);color:#e2e8f0;font-size:12px;white-space:nowrap;cursor:pointer;}',
      '.dks-miss-btn.is-on{border-color:#5eead4;background:rgba(15,110,110,.35);color:#99f6e4;font-weight:700;}',
      '.dks-sortsel{height:36px;padding:0 8px;border-radius:10px;border:1px solid rgba(148,163,184,.35);background:rgba(15,23,42,.92);color:#e2e8f0;font-size:12px;font-weight:700;outline:none;cursor:pointer;}',
      '.dks-tabs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px;}',
      '.dks-tab{height:30px;border-radius:9px;border:1px solid rgba(148,163,184,.3);background:rgba(15,23,42,.75);color:#cbd5e1;font-size:11.5px;font-weight:700;cursor:pointer;white-space:nowrap;padding:0 2px;}',
      '.dks-tab.is-on{border-color:#fbbf24;background:linear-gradient(180deg,#3d2f12,#221a09);color:#fde68a;}',
      /* v1.6.25: 최근 구매 내역 */
      '.dks-hist{margin:0 16px 6px;border-radius:11px;border:1px solid rgba(148,163,184,.22);background:rgba(12,20,38,.7);font-size:11.5px;}',
      '.dks-hist summary{padding:8px 11px;cursor:pointer;color:#cbd5e1;font-weight:800;list-style:none;display:flex;align-items:center;justify-content:space-between;}',
      '.dks-hist summary::-webkit-details-marker{display:none;}',
      '.dks-hist summary b{color:#fde68a;font-variant-numeric:tabular-nums;}',
      '.dks-hist-list{display:flex;flex-direction:column;gap:4px;padding:0 11px 9px;max-height:130px;overflow-y:auto;}',
      '.dks-hist-row{display:flex;justify-content:space-between;gap:8px;padding:5px 8px;border-radius:8px;background:rgba(20,30,52,.7);color:#dbe5f7;}',
      '.dks-hist-row span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.dks-hist-row time{flex:0 0 auto;color:#7f8fb0;font-size:10.5px;font-variant-numeric:tabular-nums;}',
      '.dks-hist-empty{padding:2px 2px 9px;color:#7f8fb0;text-align:center;}',
      '.dks-list{flex:1 1 auto;overflow-y:auto;padding:8px 16px 16px;display:flex;flex-direction:column;gap:8px;content-visibility:auto;}',
      '.dks-row{display:grid;grid-template-columns:56px minmax(0,1fr) auto;gap:10px;align-items:center;padding:8px 10px;border-radius:14px;border:1px solid rgba(148,163,184,.2);background:rgba(20,30,52,.72);}',
      '.dks-row.is-crown{border-color:rgba(250,204,21,.48);background:linear-gradient(135deg,rgba(66,47,12,.68),rgba(20,30,52,.82));}',
      '.dks-thumb{width:56px;height:74px;border-radius:8px;overflow:hidden;border:1px solid rgba(255,255,255,.16);background:#0f172a;position:relative;flex:0 0 auto;padding:0;}',
      '.dks-thumb-btn{border:0;background:none;padding:0;cursor:pointer;border-radius:8px;line-height:0;}',
      '.dks-thumb-btn:active{transform:scale(.96);}',
      '.dks-thumb img{width:100%;height:100%;object-fit:cover;display:block;}',
      '.dks-atlas{width:100%;height:100%;background-repeat:no-repeat;}',
      '.dks-info{min-width:0;}',
      '.dks-name-line{display:flex;align-items:center;gap:6px;min-width:0;}',
      '.dks-name{font-size:13.5px;font-weight:800;color:#f8fafc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.dks-rar{font-size:10px;font-weight:800;padding:2px 6px;border-radius:999px;flex:0 0 auto;}',
      '.dks-rar.is-C{background:#334155;color:#e2e8f0;}',
      '.dks-rar.is-R{background:#1d4ed8;color:#dbeafe;}',
      '.dks-rar.is-SR{background:#7e22ce;color:#f3e8ff;}',
      '.dks-rar.is-UR{background:#b45309;color:#fef3c7;}',
      '.dks-rar.is-CROWN{background:linear-gradient(90deg,#f59e0b,#fde047,#f59e0b);color:#1f1600;}',
      '.dks-meta{font-size:11px;color:#94a3b8;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.dks-owned{font-size:11px;margin-top:3px;font-weight:700;color:#93c5fd;}',
      '.dks-owned.is-zero{color:#fca5a5;}',
      '.dks-owned.is-ok{color:#86efac;}',
      '.dks-actions{display:flex;flex-direction:column;gap:5px;min-width:96px;}',
      '.dks-buy{height:30px;padding:0 8px;border-radius:8px;border:1px solid rgba(255,255,255,.16);font-size:11px;font-weight:800;cursor:pointer;white-space:nowrap;font-variant-numeric:tabular-nums;}',
      '.dks-buy.is-coin{background:linear-gradient(180deg,#f59e0b,#b45309);color:#1c1100;border-color:#fde68a;}',
      '.dks-buy.is-kad{background:linear-gradient(180deg,#14b8a6,#0f766e);color:#ecfeff;border-color:#5eead4;}',
      '.dks-buy.is-crown-prev{background:linear-gradient(180deg,#fde047,#d97706);color:#1f1302;border-color:#fff3b0;}',
      '.dks-buy.is-ex{background:linear-gradient(180deg,#38bdf8,#0369a1);color:#f0f9ff;border-color:#7dd3fc;}',
      '.dks-buy:disabled{opacity:.42;cursor:not-allowed;}',
      '.dks-locked{padding:6px 10px;border-radius:10px;border:1px solid rgba(250,204,21,.45);background:rgba(15,23,42,.82);color:#fde047;font-size:11px;font-weight:800;text-align:center;white-space:nowrap;}',
      '.dks-locked.is-lock{color:#fca5a5;border-color:rgba(248,113,113,.4);}',
      '.dks-more{margin:4px auto 0;height:36px;padding:0 20px;border-radius:999px;border:1px solid rgba(255,214,102,.45);background:rgba(30,41,59,.88);color:#fde68a;font-size:12.5px;font-weight:700;cursor:pointer;}',
      '.dks-empty{text-align:center;padding:30px 12px;color:#94a3b8;font-size:13px;}',
      /* 중복 환전 */
      '.dks-ex-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 16px 8px;}',
      '.dks-ex-sum{font-size:11.5px;color:#cbd5e1;line-height:1.4;}',
      '.dks-ex-sum b{color:#fde68a;}',
      '.dks-ex-all-btn{flex:0 0 auto;height:38px;padding:0 13px;border-radius:12px;border:1px solid #fde68a;background:linear-gradient(180deg,#f59e0b,#b45309);color:#1c1100;font-size:12px;font-weight:900;cursor:pointer;white-space:nowrap;box-shadow:0 5px 14px rgba(245,158,11,.28);}',
      '.dks-ex-all-btn:disabled{opacity:.42;cursor:not-allowed;box-shadow:none;}',
      '.dks-ex-all-btn:active{transform:scale(.97);}',
      /* 광고 안 보기 권 */
      '.dks-adcard{margin:12px 16px 16px;padding:16px 14px;border-radius:16px;border:1.6px solid rgba(255,214,102,.55);background:linear-gradient(160deg,rgba(66,47,12,.62),rgba(16,24,44,.9));display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;}',
      '.dks-adico{width:56px;height:56px;border-radius:16px;display:grid;place-items:center;font-size:28px;background:linear-gradient(180deg,#ffe07d,#c28014);color:#1b1304;box-shadow:0 8px 20px rgba(0,0,0,.38);}',
      '.dks-adtitle{font-family:"Jua","Pretendard",sans-serif;font-size:19px;color:#ffe699;}',
      '.dks-addesc{font-size:12px;color:#cbd5e1;line-height:1.55;word-break:keep-all;}',
      '.dks-adprice{font-family:"Do Hyeon","Pretendard",sans-serif;font-size:22px;color:#fde68a;margin-top:2px;}',
      '.dks-adstatus{font-size:12px;font-weight:800;padding:6px 12px;border-radius:999px;background:rgba(15,23,42,.75);border:1px solid rgba(148,163,184,.3);color:#cbd5e1;font-variant-numeric:tabular-nums;}',
      '.dks-adstatus.is-on{border-color:#4ade80;color:#86efac;background:rgba(20,83,45,.45);}',
      '.dks-adbuy{width:100%;max-width:300px;height:46px;border-radius:13px;border:1.5px solid #fde68a;background:linear-gradient(180deg,#f59e0b,#b45309);color:#1c1100;font-size:14.5px;font-weight:900;cursor:pointer;box-shadow:0 5px 16px rgba(245,158,11,.32);}',
      '.dks-adbuy:disabled{opacity:.45;cursor:not-allowed;box-shadow:none;}',
      '.dks-adbuy:active{transform:scale(.98);}',
      '.dks-adnote{font-size:10.5px;color:#7f8fb0;line-height:1.5;}',
      /* CROWN 미리보기(뽐내기) 모달 */
      '.dks-prev{position:fixed;inset:0;z-index:9705;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(3,6,14,.86);backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);}',
      '.dks-prev[hidden]{display:none !important;}',
      '.dks-prev-panel{position:relative;width:min(360px,100%);max-height:90vh;overflow-y:auto;border-radius:20px;padding:16px 14px 14px;text-align:center;border:2px solid #fde047;background:linear-gradient(165deg,#2a2109 0%,#0d1226 70%);box-shadow:0 26px 70px rgba(0,0,0,.72),0 0 40px rgba(253,224,71,.32);animation:dksPrevIn .24s cubic-bezier(.18,1.25,.35,1);}',
      '.dks-prev-close{position:absolute;top:10px;right:10px;width:34px;height:34px;border-radius:999px;border:1px solid rgba(253,224,71,.55);background:rgba(20,26,44,.85);color:#fde047;font-size:15px;cursor:pointer;}',
      '.dks-prev-art{width:min(64vw,230px);margin:6px auto 10px;border-radius:14px;overflow:hidden;box-shadow:0 14px 34px rgba(0,0,0,.6),0 0 26px rgba(253,224,71,.35);}',
      '.dks-prev-art .tcg-card{width:100%;}',
      '.dks-prev-art img{width:100%;display:block;}',
      '.dks-prev-name{font-family:"Noto Serif KR","Do Hyeon",serif;font-size:20px;font-weight:900;color:#fff3c4;}',
      '.dks-prev-meta{font-size:11.5px;color:#cbd5e1;margin-top:3px;}',
      '.dks-prev-desc{font-size:12px;color:#d6dcf0;line-height:1.55;margin:8px 2px 0;word-break:keep-all;}',
      '.dks-prev-brag{display:inline-block;margin-top:10px;padding:6px 12px;border-radius:999px;background:linear-gradient(90deg,#f59e0b,#fde047);color:#1f1600;font-size:12px;font-weight:900;}',
      '@keyframes dksPrevIn{from{opacity:0;transform:scale(.86) rotate(-1.5deg)}to{opacity:1;transform:none}}',
      '.dks-gacha-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:6px 0 10px;padding:9px 12px;border-radius:14px;border:1px solid rgba(94,234,212,.42);background:linear-gradient(135deg,rgba(13,44,48,.88),rgba(15,23,42,.9));box-shadow:0 6px 16px rgba(0,0,0,.28);}',
      '.dks-gacha-left{min-width:0;flex:1 1 auto;}',
      '.dks-gacha-line{display:flex;align-items:baseline;gap:5px;flex-wrap:wrap;}',
      '.dks-gacha-badge{font-size:11px;font-weight:800;color:#0f2928;background:linear-gradient(180deg,#5eead4,#14b8a6);padding:2px 7px;border-radius:999px;}',
      '.dks-gacha-val{font-size:16px;font-weight:900;color:#5eead4;font-variant-numeric:tabular-nums;}',
      '.dks-gacha-unit{font-size:11.5px;color:#cbd5e1;font-weight:700;}',
      '.dks-gacha-desc{font-size:10.5px;color:#cbd5e1;margin-top:3px;line-height:1.35;}',
      '.dks-gacha-shop-btn{flex:0 0 auto;height:32px;padding:0 12px;border-radius:999px;border:1.5px solid rgba(255,214,102,.65);background:linear-gradient(180deg,#f59e0b,#b45309);color:#1c1100;font-size:12px;font-weight:900;cursor:pointer;white-space:nowrap;}'
    ].join('\n');
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = css;
    document.head.appendChild(st);
  }

  function thumbHTML(c) {
    if (window.CardArt && typeof window.CardArt.renderArtwork === 'function') {
      return '<div class="dks-thumb">' + window.CardArt.renderArtwork(c) + '</div>';
    }
    if (c.image) {
      return '<div class="dks-thumb"><img src="' + esc(c.image) + '" alt="' + esc(c.name) + '" loading="lazy" decoding="async"></div>';
    }
    if (Array.isArray(c.atlas) && c.atlas.length >= 3) {
      var bx = c.atlas[1] ? '99%' : '1%';
      var by = c.atlas[2] ? '99%' : '1%';
      var href = 'assets/sheets/' + esc(c.atlas[0]);
      return '<div class="dks-thumb"><div class="dks-atlas" style="background-image:url(\'' + href + '\');background-size:204% 204%;background-position:' + bx + ' ' + by + ';"></div></div>';
    }
    return '<div class="dks-thumb" style="display:flex;align-items:center;justify-content:center;font-size:10px;color:#94a3b8;">' + esc(c.rarity || 'CARD') + '</div>';
  }

  /* ── v1.7 #5: 통합 검색 (이름·ID·번호·속성·진화단계·EX·등급·v1.7 태그) ── */
  function normSearch(v) {
    return String(v == null ? '' : v).toLowerCase().replace(/\s+/g, '');
  }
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
  var shopSearchTokensCache = { raw: null, tokens: [] };
  function shopSearchTokens() {
    var raw = ui.query;
    if (shopSearchTokensCache.raw === raw) return shopSearchTokensCache.tokens;
    shopSearchTokensCache.raw = raw;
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
    shopSearchTokensCache.tokens = out;
    return out;
  }
  function parseNumberToken(token) {
    var m = /^(?:no\.?|#|제)?(\d{1,3})(?:번)?(?:\/\d{1,3})?$/.exec(token);
    return m ? parseInt(m[1], 10) : -1;
  }
  function cardMatchesShopQuery(card) {
    var tokens = shopSearchTokens();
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

  /* ── 상점 목록 ── */
  function filteredCards() {
    var all = getCards();
    var out = [];
    for (var i = 0; i < all.length; i++) {
      var c = all[i];
      if (!c || !c.id) continue;
      if (ui.rarity !== 'ALL' && c.rarity !== ui.rarity) continue;
      var cnt = getCount(c.id);
      if (ui.onlyMissing && cnt > 0) continue;
      if (!cardMatchesShopQuery(c)) continue;
      out.push(c);
    }
    var sortMode = ui.sort || 'rarity';
    function rarRank(c) { return RARITY_ORDER[c.rarity] != null ? RARITY_ORDER[c.rarity] : 9; }
    function dexNo(c) { return c.dexNo != null ? Number(c.dexNo) : 9999; }
    function coinPrice(c) { var p = PRICES[c.rarity] || PRICES.C; return p.buyable ? p.coins : Number.MAX_SAFE_INTEGER; }
    out.sort(function (a, b) {
      if (sortMode === 'dex') {
        if (dexNo(a) !== dexNo(b)) return dexNo(a) - dexNo(b);
        return rarRank(a) - rarRank(b);
      }
      if (sortMode === 'missing') {
        var oa = getCount(a.id) > 0 ? 1 : 0;
        var ob = getCount(b.id) > 0 ? 1 : 0;
        if (oa !== ob) return oa - ob;
        if (rarRank(a) !== rarRank(b)) return rarRank(a) - rarRank(b);
        return dexNo(a) - dexNo(b);
      }
      if (sortMode === 'price') {
        var pa = coinPrice(a), pb = coinPrice(b);
        if (pa !== pb) return pa - pb;
        return dexNo(a) - dexNo(b);
      }
      // rarity (기본) · 희귀도순
      if (rarRank(a) !== rarRank(b)) return rarRank(a) - rarRank(b);
      return dexNo(a) - dexNo(b);
    });
    return out;
  }

  function historyHTML() {
    var hist = loadHistory();
    var rows = '';
    for (var i = 0; i < hist.length; i++) {
      rows += '<div class="dks-hist-row"><span>' + esc(hist[i].text) + '</span><time>' + esc(fmtTime(hist[i].at)) + '</time></div>';
    }
    var body = hist.length ? ('<div class="dks-hist-list">' + rows + '</div>') : '<div class="dks-hist-empty">아직 구매 내역이 없어요.</div>';
    return '<details class="dks-hist" id="dks-hist-box"><summary><span>🧾 최근 구매 내역 <b>' + hist.length + '</b>건</span><span aria-hidden="true">▾</span></summary>' + body + '</details>';
  }

  function renderHistory() {
    var modal = document.getElementById(MODAL_ID);
    if (!modal) return;
    var box = modal.querySelector('#dks-hist-wrap');
    if (!box) return;
    var open = false;
    var prev = modal.querySelector('#dks-hist-box');
    if (prev) open = !!prev.open;
    box.innerHTML = historyHTML();
    var next = modal.querySelector('#dks-hist-box');
    if (next && open) next.open = true;
  }

  function renderList() {
    var modal = document.getElementById(MODAL_ID);
    if (!modal) return;
    var listEl = modal.querySelector('#dks-shop-list');
    if (!listEl) return;
    var coins = getCoins();
    var kadoong = getKadoong();
    var cards = filteredCards();

    if (!cards.length) {
      listEl.innerHTML = '<div class="dks-empty">조건에 맞는 카드가 없어요.</div>';
      return;
    }

    var limit = Math.min(cards.length, ui.shown);
    var html = '';
    for (var i = 0; i < limit; i++) {
      var c = cards[i];
      var rar = c.rarity || 'C';
      var price = PRICES[rar] || PRICES.C;
      var cnt = getCount(c.id);
      var numTxt = c.dexNo ? ('No.' + String(c.dexNo).padStart(3, '0')) : '';
      var elTxt = ELEMENT_NAME[c.element] || c.element || '';
      var isCrown = rar === 'CROWN' || !price.buyable;

      html += '<div class="dks-row' + (isCrown ? ' is-crown' : '') + '">';
      html += '<button type="button" class="dks-thumb-btn" data-preview-id="' + esc(c.id) + '" aria-label="' + esc(c.name) + ' 크게 보기">' + thumbHTML(c) + '</button>';
      html += '<div class="dks-info">';
      html += '<div class="dks-name-line"><span class="dks-name">' + esc(c.name) + '</span><span class="dks-rar is-' + esc(rar) + '">' + esc(rar === 'CROWN' ? '👑 CROWN' : rar) + '</span></div>';
      html += '<div class="dks-meta">' + esc([numTxt, elTxt, c.hp ? ('HP ' + c.hp) : ''].filter(Boolean).join(' · ')) + '</div>';
      html += '<div class="dks-owned' + (cnt > 0 ? '' : ' is-zero') + '">' + (cnt > 0 ? ('보유 ' + cnt + '장') : '미보유') + '</div>';
      html += '</div>';

      if (isCrown) {
        html += '<div class="dks-actions"><button type="button" class="dks-buy is-crown-prev" data-preview-id="' + esc(c.id) + '">👑 크게 보기</button><div class="dks-locked">🔒 구매 불가</div></div>';
      } else {
        var canCoin = coins >= price.coins;
        var canKad = kadoong >= price.kadoong;
        html += '<div class="dks-actions">';
        html += '<button type="button" class="dks-buy is-coin" data-buy-id="' + esc(c.id) + '" data-buy-pay="coin"' + (canCoin ? '' : ' disabled') + '>' + fmt(price.coins) + ' 코인</button>';
        html += '<button type="button" class="dks-buy is-kad" data-buy-id="' + esc(c.id) + '" data-buy-pay="kadoong"' + (canKad ? '' : ' disabled') + '>' + fmt(price.kadoong) + ' 카둥</button>';
        html += '</div>';
      }
      html += '</div>';
    }

    if (cards.length > limit) {
      html += '<button type="button" class="dks-more" id="dks-shop-more">더 보기 (' + limit + ' / ' + cards.length + '장)</button>';
    }
    listEl.innerHTML = html;
  }

  function buyCard(cardId, payType) {
    var st = window.GameState;
    if (!st || !st.getCardById || !st.addCard) {
      toast('게임 상태를 불러오는 중이에요. 잠시 후 다시 시도해 주세요.');
      return;
    }
    var card = st.getCardById(cardId);
    if (!card) return;
    var price = PRICES[card.rarity];
    if (!price || !price.buyable) {
      toast('CROWN 등급 카드는 상점에서 구매할 수 없어요.');
      return;
    }

    if (payType === 'coin') {
      var res = st.spendCurrency({ coins: price.coins });
      if (!res || !res.ok) {
        toast('코인이 부족해요! (' + fmt(price.coins) + ' 코인 필요)');
        return;
      }
    } else if (payType === 'kadoong') {
      var curKad = getKadoong();
      if (curKad < price.kadoong) {
        toast('카둥이 부족해요! (' + fmt(price.kadoong) + ' 카둥 필요 · 팩 1개 = +1 카둥)');
        return;
      }
      setKadoong(curKad - price.kadoong);
    } else {
      return;
    }

    var addRes = st.addCard(cardId, 1);
    if (!addRes || !addRes.ok) {
      if (payType === 'kadoong') addKadoong(price.kadoong);
      else st.addCurrency({ coins: price.coins });
      toast('카드 지급에 실패해 재화를 돌려드렸어요.');
      return;
    }

    pushHistory('카드 구매 · ' + card.name + ' (' + card.rarity + ') · ' + (payType === 'coin' ? (fmt(price.coins) + ' 코인') : (fmt(price.kadoong) + ' 카둥')));
    safePlay('reward');
    toast('✅ ' + card.name + ' (' + card.rarity + ') 구매 완료! (보유 ' + addRes.count + '장)');
    syncModalCurrency();
    renderHistory();
    renderList();
  }

  /* ── 중복 환전 ── */
  function exchangeableList() {
    var all = getCards();
    var out = [];
    for (var i = 0; i < all.length; i++) {
      var c = all[i];
      if (!c || !c.id) continue;
      var cnt = getCount(c.id);
      if (cnt < 2) continue;
      out.push(c);
    }
    out.sort(function (a, b) {
      var ra = RARITY_ORDER[a.rarity] != null ? RARITY_ORDER[a.rarity] : 9;
      var rb = RARITY_ORDER[b.rarity] != null ? RARITY_ORDER[b.rarity] : 9;
      if (ra !== rb) return ra - rb;
      return (a.dexNo || 9999) - (b.dexNo || 9999);
    });
    return out;
  }

  function exchangeTotals() {
    var list = exchangeableList();
    var cards = 0, coins = 0;
    for (var i = 0; i < list.length; i++) {
      var rar = list[i].rarity || 'C';
      if (rar === 'CROWN') continue;
      var extra = getCount(list[i].id) - 1;
      if (extra <= 0) continue;
      cards += extra;
      coins += extra * (EXCHANGE_RATES[rar] || 0);
    }
    return { cards: cards, coins: coins };
  }

  function renderExchange() {
    var modal = document.getElementById(MODAL_ID);
    if (!modal) return;
    var listEl = modal.querySelector('#dks-ex-list');
    var sumEl = modal.querySelector('#dks-ex-sum');
    var allBtn = modal.querySelector('#dks-ex-all');
    if (!listEl) return;
    var list = exchangeableList();
    var tot = exchangeTotals();
    if (sumEl) sumEl.innerHTML = '환전 가능 <b>' + tot.cards + '장</b> · 최소 1장은 남겨요<br>모두 환전하면 <b>+' + fmt(tot.coins) + ' 코인</b>';
    if (allBtn) allBtn.disabled = tot.cards <= 0;

    if (!list.length) {
      listEl.innerHTML = '<div class="dks-empty">중복으로 가진 카드가 없어요.<br>같은 카드를 2장 이상 모으면 환전할 수 있어요.</div>';
      return;
    }
    var html = '';
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      var rar = c.rarity || 'C';
      var cnt = getCount(c.id);
      var extra = Math.max(0, cnt - 1);
      var rate = EXCHANGE_RATES[rar] || 0;
      var isCrown = rar === 'CROWN';
      var numTxt = c.dexNo ? ('No.' + String(c.dexNo).padStart(3, '0')) : '';
      html += '<div class="dks-row' + (isCrown ? ' is-crown' : '') + '">';
      html += '<button type="button" class="dks-thumb-btn" data-preview-id="' + esc(c.id) + '" aria-label="' + esc(c.name) + ' 크게 보기">' + thumbHTML(c) + '</button>';
      html += '<div class="dks-info">';
      html += '<div class="dks-name-line"><span class="dks-name">' + esc(c.name) + '</span><span class="dks-rar is-' + esc(rar) + '">' + esc(rar) + '</span></div>';
      html += '<div class="dks-meta">' + esc([numTxt, '보유 ' + cnt + '장 · 1장 남기고 ' + extra + '장 환전 가능'].filter(Boolean).join(' · ')) + '</div>';
      html += '<div class="dks-owned is-ok">' + (isCrown ? '👑 CROWN은 환전 잠금' : ('1장당 +' + fmt(rate) + ' 코인')) + '</div>';
      html += '</div>';
      if (isCrown) {
        html += '<div class="dks-actions"><div class="dks-locked is-lock">🔒 환전 불가</div></div>';
      } else {
        html += '<div class="dks-actions"><button type="button" class="dks-buy is-ex" data-exchange-id="' + esc(c.id) + '"' + (extra > 0 ? '' : ' disabled') + '>1장 환전 +' + fmt(rate) + '</button></div>';
      }
      html += '</div>';
    }
    listEl.innerHTML = html;
  }

  function exchangeOne(cardId) {
    var st = window.GameState;
    if (!st || typeof st.reduceCard !== 'function' || typeof st.addCurrency !== 'function') {
      toast('환전 기능을 불러오는 중이에요. 잠시 후 다시 시도해 주세요.');
      return;
    }
    var card = st.getCardById ? st.getCardById(cardId) : null;
    if (!card) return;
    var rar = card.rarity || 'C';
    if (rar === 'CROWN') { toast('CROWN 카드는 실수 방지를 위해 환전이 잠겨 있어요.'); return; }
    var rate = EXCHANGE_RATES[rar] || 0;
    if (rate <= 0) return;
    var res = st.reduceCard(cardId, 1);
    if (!res || !res.ok) {
      toast((res && res.reason) || '환전할 수 없어요. (최소 1장은 남겨야 해요)');
      return;
    }
    st.addCurrency({ coins: rate });
    pushHistory('중복 환전 · ' + card.name + ' (' + rar + ') 1장 · +' + fmt(rate) + ' 코인');
    safePlay('coin');
    toast('💱 ' + card.name + ' 1장 환전! +' + fmt(rate) + ' 코인 (남은 ' + res.count + '장)');
    syncModalCurrency();
    renderExchange();
    renderHistory();
  }

  function exchangeAll() {
    var st = window.GameState;
    if (!st || typeof st.reduceCard !== 'function' || typeof st.addCurrency !== 'function') {
      toast('환전 기능을 불러오는 중이에요. 잠시 후 다시 시도해 주세요.');
      return;
    }
    var list = exchangeableList();
    var doneCount = 0, totalCoins = 0;
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      var rar = c.rarity || 'C';
      if (rar === 'CROWN') continue;
      var rate = EXCHANGE_RATES[rar] || 0;
      if (rate <= 0) continue;
      var cnt = st.getCount ? Number(st.getCount(c.id)) || 0 : 0;
      var extra = cnt - 1;
      if (extra <= 0) continue;
      var res = st.reduceCard(c.id, extra);
      if (!res || !res.ok) continue;
      doneCount += extra;
      totalCoins += extra * rate;
    }
    if (doneCount <= 0) {
      toast('환전할 중복 카드가 없어요.');
      return;
    }
    st.addCurrency({ coins: totalCoins });
    pushHistory('일괄 환전 · 중복 ' + doneCount + '장 · +' + fmt(totalCoins) + ' 코인');
    safePlay('coin');
    toast('💱 중복 ' + doneCount + '장 일괄 환전! +' + fmt(totalCoins) + ' 코인');
    syncModalCurrency();
    renderExchange();
    renderHistory();
  }

  /* ── 광고 하루 안 보기 권 ── */
  function renderAdSkip() {
    var modal = document.getElementById(MODAL_ID);
    if (!modal) return;
    var statusEl = modal.querySelector('#dks-adskip-status');
    var buyBtn = modal.querySelector('#dks-adskip-buy');
    var coins = getCoins();
    var remain = adSkipRemainMs();
    var active = remain > 0;
    if (statusEl) {
      if (active) {
        statusEl.classList.add('is-on');
        statusEl.textContent = '✅ 적용 중 · 오늘 자정까지 (남은 ' + fmtRemain(remain) + ')';
      } else {
        statusEl.classList.remove('is-on');
        statusEl.textContent = '미적용 · 지금은 1분마다 기습 광고가 떠요';
      }
    }
    if (buyBtn) {
      buyBtn.disabled = active || coins < AD_SKIP_PRICE;
      buyBtn.textContent = active ? '오늘은 이미 적용 중! 🛑' : ('🛑 ' + fmt(AD_SKIP_PRICE) + ' 코인으로 오늘 하루 차단');
    }
  }

  function buyAdSkip() {
    var st = window.GameState;
    if (!st || typeof st.spendCurrency !== 'function') {
      toast('게임 상태를 불러오는 중이에요. 잠시 후 다시 시도해 주세요.');
      return;
    }
    if (adSkipRemainMs() > 0) {
      toast('오늘은 이미 광고 안 보기 권이 적용 중이에요!');
      return;
    }
    var res = st.spendCurrency({ coins: AD_SKIP_PRICE });
    if (!res || !res.ok) {
      toast('코인이 부족해요! (' + fmt(AD_SKIP_PRICE) + ' 코인 필요)');
      return;
    }
    var until = endOfTodayTs();
    setAdSkipUntil(until);
    pushHistory('광고 하루 안 보기 권 구매 · ' + fmt(AD_SKIP_PRICE) + ' 코인 · 오늘 자정까지');
    safePlay('reward');
    toast('🛑 광고 하루 안 보기 권 적용! 오늘 자정까지 기습 얼굴 광고가 뜨지 않아요.');
    syncModalCurrency();
    renderAdSkip();
    renderHistory();
  }

  /* ── v1.7 #13: UR·EX·CROWN 카드 3D 홀로그램 틸트 ── */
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
  function resetPreviewHolo(prev) {
    if (!prev || !prev.querySelector) return;
    var sc = prev.querySelector('.dk-holo-scene');
    if (sc) resetHoloTilt(sc);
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
    scene.addEventListener('touchmove', function (e) {
      var t = e.touches && e.touches[0];
      if (!t) return;
      onMove({ clientX: t.clientX, clientY: t.clientY });
    }, { passive: true });
    scene.addEventListener('touchend', onEnd, { passive: true });
    scene.addEventListener('touchcancel', onEnd, { passive: true });
  }

  /* ── CROWN 크게 보기 / 뽐내기 미리보기 ── */
  function openPreview(cardId) {
    var st = window.GameState;
    var card = st && st.getCardById ? st.getCardById(cardId) : null;
    if (!card) return;
    var modal = document.getElementById(MODAL_ID);
    if (!modal) return;
    var prev = modal.querySelector('#dks-preview');
    if (!prev) {
      prev = document.createElement('div');
      prev.id = 'dks-preview';
      prev.className = 'dks-prev';
      prev.hidden = true;
      prev.innerHTML = '<div class="dks-prev-panel" role="dialog" aria-modal="true" aria-label="카드 크게 보기"></div>';
      prev.addEventListener('click', function (ev) {
        if (ev.target === prev || (ev.target && ev.target.closest && ev.target.closest('[data-dks-prev-close]'))) {
          resetPreviewHolo(prev);
          prev.hidden = true;
        }
      });
      modal.appendChild(prev);
    }
    var rar = card.rarity || 'C';
    var cnt = getCount(card.id);
    var isCrown = rar === 'CROWN';
    var artHtml;
    if (isCrown && card.image) {
      artHtml = '<img src="' + esc(card.image) + '" alt="' + esc(card.name) + '">';
    } else if (window.CardArt && typeof window.CardArt.renderCardHTML === 'function') {
      try {
        artHtml = window.CardArt.renderCardHTML(card, { owned: cnt > 0, level: (st.getLevel ? st.getLevel(card.id) : 1) || 1, count: cnt, compact: false }) || '';
      } catch (e) { artHtml = ''; }
    }
    if (!artHtml) {
      if (card.image) artHtml = '<img src="' + esc(card.image) + '" alt="' + esc(card.name) + '">';
      else artHtml = thumbHTML(card);
    }
    var elTxt = ELEMENT_NAME[card.element] || card.element || '';
    var holo = isHoloCard(card);
    var artBlock = '<div class="dks-prev-art' + (holo ? ' dk-holo-card' : '') + '">' + artHtml + (holo ? '<div class="dk-holo-sheen" aria-hidden="true"></div>' : '') + '</div>';
    var stageBlock = holo ? ('<div class="dks-prev-stage dk-holo-scene' + (isCrown ? ' is-holo-crown' : '') + '">' + artBlock + '</div>') : artBlock;
    var panel = prev.querySelector('.dks-prev-panel');
    panel.innerHTML =
      '<button type="button" class="dks-prev-close" data-dks-prev-close aria-label="크게 보기 닫기">✕</button>' +
      stageBlock +
      (holo ? '<div class="dks-prev-tilt-hint">카드를 움직여 홀로그램을 비춰 보세요 ✨</div>' : '') +
      '<div class="dks-prev-name">' + esc(card.name || '') + '</div>' +
      '<div class="dks-prev-meta">' + esc(rar) + (elTxt ? ' · ' + esc(elTxt) : '') + (card.hp ? ' · HP ' + card.hp : '') + ' · 보유 ' + cnt + '장</div>' +
      (card.desc ? '<div class="dks-prev-desc">' + esc(card.desc) + '</div>' : '') +
      (isCrown
        ? '<div class="dks-prev-brag">👑 전 ' + (Array.isArray(window.CARDS) ? window.CARDS.length : 544) + '종 중 단 5장! 황금 크라운 자랑하기</div>'
        : '<div class="dks-prev-brag" style="background:linear-gradient(90deg,#38bdf8,#fbbf24)">✨ ' + esc(card.name || '카드') + ' 크게 보기</div>');
    prev.hidden = false;
    if (holo) {
      var stage = prev.querySelector('.dks-prev-stage');
      if (stage) bindHoloTilt(stage, rar === 'CROWN' ? 17 : 15);
    }
    safePlay('tap');
  }

  /* ── 뷰 전환 ── */
  function setView(view) {
    if (view !== 'shop' && view !== 'exchange' && view !== 'adskip') view = 'shop';
    ui.view = view;
    var modal = document.getElementById(MODAL_ID);
    if (!modal) return;
    var tabs = modal.querySelectorAll('[data-dks-view]');
    for (var i = 0; i < tabs.length; i++) {
      var on = tabs[i].getAttribute('data-dks-view') === view;
      tabs[i].classList.toggle('is-on', on);
      tabs[i].setAttribute('aria-selected', on ? 'true' : 'false');
    }
    var views = modal.querySelectorAll('[data-dks-panel]');
    for (var j = 0; j < views.length; j++) {
      views[j].hidden = views[j].getAttribute('data-dks-panel') !== view;
    }
    if (view === 'shop') { renderHistory(); renderList(); }
    else if (view === 'exchange') renderExchange();
    else if (view === 'adskip') renderAdSkip();
  }

  function ensureModal() {
    injectStyles();
    var existing = document.getElementById(MODAL_ID);
    if (existing) return existing;

    var wrap = document.createElement('div');
    wrap.id = MODAL_ID;
    wrap.className = 'dks-backdrop';
    wrap.hidden = true;
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', '둥켓몬 상점');

    wrap.innerHTML = [
      '<div class="dks-dialog">',
      '  <div class="dks-head">',
      '    <div>',
      '      <h2 class="dks-title">둥켓몬 상점</h2>',
      '      <div class="dks-sub">카드팩 1팩 개봉 = 카둥 +1 적립 · 원하는 카드를 확정 구매하세요</div>',
      '    </div>',
      '    <button type="button" class="dks-close" data-dks-close aria-label="상점 닫기">✕</button>',
      '  </div>',
      '  <div class="dks-wallet">',
      '    <div class="dks-wpill is-coin"><span>보유 코인</span><strong id="dks-shop-coins">0</strong></div>',
      '    <div class="dks-wpill is-kad"><span>보유 카둥</span><strong id="dks-shop-kadoong">0</strong></div>',
      '  </div>',
      '  <div class="dks-maintabs" role="tablist" aria-label="상점 메뉴">',
      '    <button type="button" class="dks-maintab is-on" data-dks-view="shop" role="tab" aria-selected="true">🛒 상점</button>',
      '    <button type="button" class="dks-maintab" data-dks-view="exchange" role="tab" aria-selected="false">💱 중복 환전</button>',
      '    <button type="button" class="dks-maintab" data-dks-view="adskip" role="tab" aria-selected="false">🛑 광고 안 보기</button>',
      '  </div>',
      '  <!-- 상점 -->',
      '  <div class="dks-view" data-dks-panel="shop">',
      '    <div class="dks-rates">',
      '      <span class="dks-rate">C: 5,000코인 / 100카둥</span>',
      '      <span class="dks-rate">R: 20,000코인 / 400카둥</span>',
      '      <span class="dks-rate">SR: 100,000코인 / 2,000카둥</span>',
      '      <span class="dks-rate">UR: 500,000코인 / 10,000카둥</span>',
      '      <span class="dks-rate is-crown">CROWN: 구매 불가</span>',
      '    </div>',
      '    <div class="dks-controls">',
      '      <div class="dks-search-row">',
      '        <input type="search" class="dks-search" id="dks-shop-search" placeholder="이름·속성·EX·v1.7·번호 검색..." aria-label="카드 이름·속성·EX·v1.7·번호 검색" title="이름·번호(예: 325, 325/544) · 속성(불/물/풀/fire…) · 진화단계(기본/1진/2진/진화) · EX/CROWN/C/R/SR/UR · v1.7/신규/확장">',
      '        <button type="button" class="dks-miss-btn" id="dks-shop-miss">미보유만</button>',
      '      </div>',
      '      <div class="dks-search-row">',
      '        <select class="dks-sortsel" id="dks-shop-sort" aria-label="정렬 방식">',
      '          <option value="rarity">희귀도순</option>',
      '          <option value="dex">번호순</option>',
      '          <option value="missing">미보유 우선</option>',
      '          <option value="price">가격순</option>',
      '        </select>',
      '        <div class="dks-tabs" id="dks-shop-tabs" style="flex:1;">',
      '          <button type="button" class="dks-tab is-on" data-dks-rar="ALL">전체</button>',
      '          <button type="button" class="dks-tab" data-dks-rar="C">C</button>',
      '          <button type="button" class="dks-tab" data-dks-rar="R">R</button>',
      '          <button type="button" class="dks-tab" data-dks-rar="SR">SR</button>',
      '          <button type="button" class="dks-tab" data-dks-rar="UR">UR</button>',
      '          <button type="button" class="dks-tab" data-dks-rar="CROWN">CROWN</button>',
      '        </div>',
      '      </div>',
      '    </div>',
      '    <div id="dks-hist-wrap"></div>',
      '    <div class="dks-list" id="dks-shop-list"></div>',
      '  </div>',
      '  <!-- 중복 환전 -->',
      '  <div class="dks-view" data-dks-panel="exchange" hidden>',
      '    <div class="dks-rates">',
      '      <span class="dks-rate">C: +100 코인</span>',
      '      <span class="dks-rate">R: +400 코인</span>',
      '      <span class="dks-rate">SR: +1,500 코인</span>',
      '      <span class="dks-rate">UR: +5,000 코인</span>',
      '      <span class="dks-rate is-crown">CROWN: 환전 잠금 🔒</span>',
      '    </div>',
      '    <div class="dks-ex-bar">',
      '      <div class="dks-ex-sum" id="dks-ex-sum"></div>',
      '      <button type="button" class="dks-ex-all-btn" id="dks-ex-all">1장 남기고 일괄 환전</button>',
      '    </div>',
      '    <div class="dks-list" id="dks-ex-list"></div>',
      '  </div>',
      '  <!-- 광고 하루 안 보기 권 -->',
      '  <div class="dks-view" data-dks-panel="adskip" hidden>',
      '    <div class="dks-adcard">',
      '      <div class="dks-adico" aria-hidden="true">🛑</div>',
      '      <div class="dks-adtitle">광고 하루 안 보기 권</div>',
      '      <div class="dks-addesc">구매하면 <b>오늘 자정까지</b> 1분마다 기습적으로 등장하는<br>둥켓몬 공식 거만 스폰서 얼굴 광고 팝업이 뜨지 않아요.</div>',
      '      <div class="dks-adprice">10,000 코인</div>',
      '      <div class="dks-adstatus" id="dks-adskip-status">미적용</div>',
      '      <button type="button" class="dks-adbuy" id="dks-adskip-buy">🛑 10,000 코인으로 오늘 하루 차단</button>',
      '      <div class="dks-adnote">※ 적용 시간은 구매한 날의 자정(00:00)까지이며, 다음 날 다시 구매할 수 있어요.<br>광고가 뜨지 않아도 정태겸 AI 훈수(배틀 패배 · CROWN 등)는 계속 등장해요.</div>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join('\n');

    wrap.addEventListener('click', function (e) {
      if (e.target === wrap || e.target.closest('[data-dks-close]')) {
        close();
        return;
      }
      var vt = e.target.closest('[data-dks-view]');
      if (vt) {
        safePlay('tap');
        setView(vt.getAttribute('data-dks-view'));
        return;
      }
      var prevBtn = e.target.closest('[data-preview-id]');
      if (prevBtn) {
        openPreview(prevBtn.getAttribute('data-preview-id'));
        return;
      }
      var exBtn = e.target.closest('[data-exchange-id]');
      if (exBtn && !exBtn.disabled) {
        exchangeOne(exBtn.getAttribute('data-exchange-id'));
        return;
      }
      if (e.target.closest('#dks-ex-all')) {
        if (!e.target.closest('#dks-ex-all').disabled) exchangeAll();
        return;
      }
      if (e.target.closest('#dks-adskip-buy')) {
        if (!e.target.closest('#dks-adskip-buy').disabled) buyAdSkip();
        return;
      }
      var tab = e.target.closest('[data-dks-rar]');
      if (tab) {
        ui.rarity = tab.getAttribute('data-dks-rar') || 'ALL';
        ui.shown = PAGE_SIZE;
        var allTabs = wrap.querySelectorAll('[data-dks-rar]');
        for (var i = 0; i < allTabs.length; i++) {
          allTabs[i].classList.toggle('is-on', allTabs[i] === tab);
        }
        renderList();
        return;
      }
      if (e.target.closest('#dks-shop-miss')) {
        ui.onlyMissing = !ui.onlyMissing;
        ui.shown = PAGE_SIZE;
        e.target.closest('#dks-shop-miss').classList.toggle('is-on', ui.onlyMissing);
        renderList();
        return;
      }
      if (e.target.closest('#dks-shop-more')) {
        ui.shown += PAGE_SIZE;
        renderList();
        return;
      }
      var buyBtn = e.target.closest('[data-buy-id]');
      if (buyBtn && !buyBtn.disabled) {
        buyCard(buyBtn.getAttribute('data-buy-id'), buyBtn.getAttribute('data-buy-pay'));
      }
    });

    wrap.querySelector('#dks-shop-search').addEventListener('input', function (e) {
      ui.query = e.target.value || '';
      ui.shown = PAGE_SIZE;
      renderList();
    });
    wrap.querySelector('#dks-shop-sort').addEventListener('change', function (e) {
      ui.sort = e.target.value || 'rarity';
      ui.shown = PAGE_SIZE;
      renderList();
    });

    document.body.appendChild(wrap);
    return wrap;
  }

  function startSkipTicker() {
    if (skipTickTimer) return;
    skipTickTimer = setInterval(function () {
      var modal = document.getElementById(MODAL_ID);
      if (!modal || modal.hidden) return;
      if (ui.view === 'adskip') renderAdSkip();
    }, 1000);
  }

  function open() {
    var modal = ensureModal();
    ui.shown = PAGE_SIZE;
    modal.hidden = false;
    syncModalCurrency();
    setView(ui.view || 'shop');
    startSkipTicker();
  }

  function close() {
    var modal = document.getElementById(MODAL_ID);
    if (modal) modal.hidden = true;
    var prev = modal && modal.querySelector('#dks-preview');
    if (prev) {
      resetPreviewHolo(prev);
      prev.hidden = true;
    }
  }

  function bindEvents() {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest && e.target.closest('#lobby-btn-shop, [data-lobby-open-shop]');
      if (btn) {
        safePlay('tap');
        open();
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        var modal = document.getElementById(MODAL_ID);
        if (modal && !modal.hidden) {
          var prev = modal.querySelector('#dks-preview');
          if (prev && !prev.hidden) {
            resetPreviewHolo(prev);
            prev.hidden = true;
          }
          else close();
        }
      }
    });

    if (window.GameState && typeof window.GameState.onChange === 'function') {
      window.GameState.onChange(function (_snap, reason) {
        if (reason === 'pack') {
          addKadoong(1);
        } else if (reason === 'currency') {
          syncModalCurrency();
          var modal = document.getElementById(MODAL_ID);
          if (modal && !modal.hidden && ui.view === 'exchange') renderExchange();
          if (modal && !modal.hidden && ui.view === 'adskip') renderAdSkip();
        } else if (reason === 'reset') {
          setKadoong(0);
        }
        syncLobbyKadoong();
      });
    }
  }

  function watchMainForGacha() {
    var main = document.getElementById('main') || document.querySelector('[role="tabpanel"]');
    if (!main || typeof MutationObserver !== 'function') return;
    var timer = null;
    var obs = new MutationObserver(function () {
      if (timer) return;
      timer = setTimeout(function () {
        timer = null;
        mountGachaBanner();
      }, 60);
    });
    obs.observe(main, { childList: true });
  }

  function setupTopbarToggle() {
    var topbar = document.getElementById('topbar');
    var actions = topbar && topbar.querySelector('.topbar-actions');
    var lobbyBtn = document.getElementById('btn-lobby');
    if (!topbar || !actions) return;

    var TOGGLE_KEY = 'dk_topbar_collapsed_v1';
    function isCollapsed() {
      try {
        var v = localStorage.getItem(TOGGLE_KEY);
        return v === null ? true : v === '1';
      } catch (e) {
        return true;
      }
    }
    function apply(collapsed) {
      topbar.classList.toggle('is-actions-collapsed', collapsed);
      var btn = document.getElementById('dk-topbar-toggle');
      if (btn) {
        btn.textContent = collapsed ? '메뉴 ▾' : '접기 ▴';
        btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
        btn.setAttribute('title', collapsed ? '업데이트·도전과제 등 메뉴 펼치기' : '메뉴 접기 (로비 버튼 유지)');
      }
    }

    if (!document.getElementById('dk-topbar-toggle')) {
      var btn = document.createElement('button');
      btn.id = 'dk-topbar-toggle';
      btn.type = 'button';
      btn.className = 'top-btn';
      btn.addEventListener('click', function () {
        safePlay('tap');
        var next = !topbar.classList.contains('is-actions-collapsed');
        try { localStorage.setItem(TOGGLE_KEY, next ? '1' : '0'); } catch (e) {}
        apply(next);
      });
      if (lobbyBtn && lobbyBtn.nextSibling) actions.insertBefore(btn, lobbyBtn.nextSibling);
      else actions.appendChild(btn);
    }
    apply(isCollapsed());
  }

  function init() {
    injectStyles();
    setupTopbarToggle();
    syncLobbyKadoong();
    mountGachaBanner();
    watchMainForGacha();
    setTimeout(mountGachaBanner, 500);
    bindEvents();
  }

  window.KadoongShop = {
    PRICES: PRICES,
    EXCHANGE_RATES: EXCHANGE_RATES,
    AD_SKIP_PRICE: AD_SKIP_PRICE,
    HISTORY_KEY: HISTORY_KEY,
    AD_SKIP_KEY: AD_SKIP_KEY,
    getKadoong: getKadoong,
    setKadoong: setKadoong,
    addKadoong: addKadoong,
    getHistory: loadHistory,
    exchangeOne: exchangeOne,
    exchangeAll: exchangeAll,
    buyAdSkip: buyAdSkip,
    adSkipRemainMs: adSkipRemainMs,
    openPreview: openPreview,
    setView: setView,
    open: open,
    close: close
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
