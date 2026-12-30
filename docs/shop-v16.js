/* ── v1.6 상점 시스템 & 카둥(Kadoong) 재화 모듈 ─────────────────────────
 * - 카드팩 1팩 개봉 시 카둥 +1 자동 적립 (10연속 뽑기 = +10 카둥)
 * - 특정 카드 확정 구매 가격표:
 *     C     : 5,000 코인  또는  100 카둥
 *     R     : 20,000 코인 또는  400 카둥
 *     SR    : 100,000 코인 또는 2,000 카둥
 *     UR    : 500,000 코인 또는 10,000 카둥
 *     CROWN : 구매 불가
 */
(function () {
  'use strict';

  var KADOONG_KEY = 'dk_kadoong_v1';
  var STYLE_ID = 'dk-shop-v16-style';
  var MODAL_ID = 'dk-shop-modal';
  var PAGE_SIZE = 40;

  var PRICES = {
    C:     { coins: 5000,   kadoong: 100,   buyable: true },
    R:     { coins: 20000,  kadoong: 400,   buyable: true },
    SR:    { coins: 100000, kadoong: 2000,  buyable: true },
    UR:    { coins: 500000, kadoong: 10000, buyable: true },
    CROWN: { coins: 0,      kadoong: 0,     buyable: false }
  };

  var RARITY_LABEL = {
    ALL: '전체', C: 'C', R: 'R', SR: 'SR', UR: 'UR', CROWN: 'CROWN'
  };

  var ELEMENT_NAME = {
    fire: '불', water: '물', grass: '풀', lightning: '번개',
    dark: '어둠', psychic: '초능력', fight: '격투', metal: '강철',
    dragon: '드래곤', fairy: '페어리', colorless: '무색',
    item: '아이템', supporter: '서포터', trainer: '트레이너'
  };

  var ui = {
    rarity: 'ALL',
    onlyMissing: false,
    query: '',
    shown: PAGE_SIZE
  };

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
    if (coinEl && window.GameState && window.GameState.getCurrency) {
      var cur = window.GameState.getCurrency();
      coinEl.textContent = fmt(cur.coins);
    }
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
      '.dks-rates{display:flex;flex-wrap:wrap;gap:5px;padding:8px 16px 6px;font-size:10.5px;color:#cbd5e1;border-bottom:1px solid rgba(148,163,184,.14);}',
      '.dks-rate{padding:3px 7px;border-radius:999px;background:rgba(30,41,59,.82);border:1px solid rgba(148,163,184,.24);white-space:nowrap;}',
      '.dks-rate.is-crown{border-color:rgba(250,204,21,.5);color:#fde047;}',
      '.dks-controls{display:flex;flex-direction:column;gap:8px;padding:10px 16px 8px;}',
      '.dks-search-row{display:flex;gap:8px;align-items:center;}',
      '.dks-search{flex:1;min-width:0;height:36px;padding:0 12px;border-radius:10px;border:1px solid rgba(148,163,184,.35);background:rgba(15,23,42,.92);color:#f8fafc;font-size:13px;outline:none;}',
      '.dks-search:focus{border-color:#fbbf24;}',
      '.dks-miss-btn{height:36px;padding:0 11px;border-radius:10px;border:1px solid rgba(148,163,184,.35);background:rgba(30,41,59,.85);color:#e2e8f0;font-size:12px;white-space:nowrap;cursor:pointer;}',
      '.dks-miss-btn.is-on{border-color:#5eead4;background:rgba(15,118,110,.35);color:#99f6e4;font-weight:700;}',
      '.dks-tabs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px;}',
      '.dks-tab{height:30px;border-radius:9px;border:1px solid rgba(148,163,184,.3);background:rgba(15,23,42,.75);color:#cbd5e1;font-size:11.5px;font-weight:700;cursor:pointer;white-space:nowrap;padding:0 2px;}',
      '.dks-tab.is-on{border-color:#fbbf24;background:linear-gradient(180deg,#3d2f12,#221a09);color:#fde68a;}',
      '.dks-list{flex:1 1 auto;overflow-y:auto;padding:8px 16px 16px;display:flex;flex-direction:column;gap:8px;content-visibility:auto;}',
      '.dks-row{display:grid;grid-template-columns:56px minmax(0,1fr) auto;gap:10px;align-items:center;padding:8px 10px;border-radius:14px;border:1px solid rgba(148,163,184,.2);background:rgba(20,30,52,.72);}',
      '.dks-row.is-crown{border-color:rgba(250,204,21,.48);background:linear-gradient(135deg,rgba(66,47,12,.68),rgba(20,30,52,.82));}',
      '.dks-thumb{width:56px;height:74px;border-radius:8px;overflow:hidden;border:1px solid rgba(255,255,255,.16);background:#0f172a;position:relative;flex:0 0 auto;}',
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
      '.dks-actions{display:flex;flex-direction:column;gap:5px;min-width:96px;}',
      '.dks-buy{height:30px;padding:0 8px;border-radius:8px;border:1px solid rgba(255,255,255,.16);font-size:11px;font-weight:800;cursor:pointer;white-space:nowrap;font-variant-numeric:tabular-nums;}',
      '.dks-buy.is-coin{background:linear-gradient(180deg,#f59e0b,#b45309);color:#1c1100;border-color:#fde68a;}',
      '.dks-buy.is-kad{background:linear-gradient(180deg,#14b8a6,#0f766e);color:#ecfeff;border-color:#5eead4;}',
      '.dks-buy:disabled{opacity:.42;cursor:not-allowed;}',
      '.dks-locked{padding:8px 10px;border-radius:10px;border:1px solid rgba(250,204,21,.45);background:rgba(15,23,42,.82);color:#fde047;font-size:11.5px;font-weight:800;text-align:center;white-space:nowrap;}',
      '.dks-more{margin:4px auto 0;height:36px;padding:0 20px;border-radius:999px;border:1px solid rgba(255,214,102,.45);background:rgba(30,41,59,.88);color:#fde68a;font-size:12.5px;font-weight:700;cursor:pointer;}',
      '.dks-empty{text-align:center;padding:30px 12px;color:#94a3b8;font-size:13px;}',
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

  function filteredCards() {
    var all = getCards();
    var q = ui.query.trim().toLowerCase();
    var st = window.GameState;
    var out = [];
    for (var i = 0; i < all.length; i++) {
      var c = all[i];
      if (!c || !c.id) continue;
      if (ui.rarity !== 'ALL' && c.rarity !== ui.rarity) continue;
      var cnt = st && st.getCount ? st.getCount(c.id) : 0;
      if (ui.onlyMissing && cnt > 0) continue;
      if (q) {
        var hay = (String(c.name || '') + ' ' + String(c.id || '') + ' ' + String(c.dexNo || '') + ' ' + String(ELEMENT_NAME[c.element] || '')).toLowerCase();
        if (hay.indexOf(q) === -1) continue;
      }
      out.push(c);
    }
    var order = { C: 0, R: 1, SR: 2, UR: 3, CROWN: 4 };
    out.sort(function (a, b) {
      var ra = order[a.rarity] != null ? order[a.rarity] : 9;
      var rb = order[b.rarity] != null ? order[b.rarity] : 9;
      if (ra !== rb) return ra - rb;
      return (a.dexNo || 9999) - (b.dexNo || 9999);
    });
    return out;
  }

  function renderList() {
    var modal = document.getElementById(MODAL_ID);
    if (!modal) return;
    var listEl = modal.querySelector('#dks-shop-list');
    if (!listEl) return;
    var st = window.GameState;
    var coins = st && st.getCurrency ? (st.getCurrency().coins || 0) : 0;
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
      var cnt = st && st.getCount ? st.getCount(c.id) : 0;
      var numTxt = c.dexNo ? ('No.' + String(c.dexNo).padStart(3, '0')) : '';
      var elTxt = ELEMENT_NAME[c.element] || c.element || '';
      var isCrown = rar === 'CROWN' || !price.buyable;

      html += '<div class="dks-row' + (isCrown ? ' is-crown' : '') + '">';
      html += thumbHTML(c);
      html += '<div class="dks-info">';
      html += '<div class="dks-name-line"><span class="dks-name">' + esc(c.name) + '</span><span class="dks-rar is-' + esc(rar) + '">' + esc(rar === 'CROWN' ? '👑 CROWN' : rar) + '</span></div>';
      html += '<div class="dks-meta">' + esc([numTxt, elTxt, c.hp ? ('HP ' + c.hp) : ''].filter(Boolean).join(' · ')) + '</div>';
      html += '<div class="dks-owned' + (cnt > 0 ? '' : ' is-zero') + '">' + (cnt > 0 ? ('보유 ' + cnt + '장') : '미보유') + '</div>';
      html += '</div>';

      if (isCrown) {
        html += '<div class="dks-actions"><div class="dks-locked">🔒 구매 불가</div></div>';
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

    safePlay('reward');
    toast('✅ ' + card.name + ' (' + card.rarity + ') 구매 완료! (보유 ' + addRes.count + '장)');
    syncModalCurrency();
    renderList();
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
      '  <div class="dks-rates">',
      '    <span class="dks-rate">C: 5,000코인 / 100카둥</span>',
      '    <span class="dks-rate">R: 20,000코인 / 400카둥</span>',
      '    <span class="dks-rate">SR: 100,000코인 / 2,000카둥</span>',
      '    <span class="dks-rate">UR: 500,000코인 / 10,000카둥</span>',
      '    <span class="dks-rate is-crown">CROWN: 구매 불가</span>',
      '  </div>',
      '  <div class="dks-controls">',
      '    <div class="dks-search-row">',
      '      <input type="search" class="dks-search" id="dks-shop-search" placeholder="카드 이름 또는 번호 검색...">',
      '      <button type="button" class="dks-miss-btn" id="dks-shop-miss">미보유만</button>',
      '    </div>',
      '    <div class="dks-tabs" id="dks-shop-tabs">',
      '      <button type="button" class="dks-tab is-on" data-dks-rar="ALL">전체</button>',
      '      <button type="button" class="dks-tab" data-dks-rar="C">C</button>',
      '      <button type="button" class="dks-tab" data-dks-rar="R">R</button>',
      '      <button type="button" class="dks-tab" data-dks-rar="SR">SR</button>',
      '      <button type="button" class="dks-tab" data-dks-rar="UR">UR</button>',
      '      <button type="button" class="dks-tab" data-dks-rar="CROWN">CROWN</button>',
      '    </div>',
      '  </div>',
      '  <div class="dks-list" id="dks-shop-list"></div>',
      '</div>'
    ].join('\n');

    wrap.addEventListener('click', function (e) {
      if (e.target === wrap || e.target.closest('[data-dks-close]')) {
        close();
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

    document.body.appendChild(wrap);
    return wrap;
  }

  function open() {
    var modal = ensureModal();
    ui.shown = PAGE_SIZE;
    modal.hidden = false;
    syncModalCurrency();
    renderList();
  }

  function close() {
    var modal = document.getElementById(MODAL_ID);
    if (modal) modal.hidden = true;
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
        if (modal && !modal.hidden) close();
      }
    });

    if (window.GameState && typeof window.GameState.onChange === 'function') {
      window.GameState.onChange(function (_snap, reason) {
        if (reason === 'pack') {
          addKadoong(1);
        } else if (reason === 'currency') {
          syncModalCurrency();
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
    getKadoong: getKadoong,
    setKadoong: setKadoong,
    addKadoong: addKadoong,
    open: open,
    close: close
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
