/* ==========================================================================
 *  둥켓몬 카드게임 v1.6 — 오늘의 숙제(일일 미션) & 명예의 전당 (v16-extras.js)
 *   1) 오늘의 숙제: 로컬 날짜(YYYY-MM-DD) 기준 매일 자정에 리셋되는 미션 3개
 *        · 팩 1회 개봉 · 배틀 1판 플레이 · 고문기구 3회 찰싹
 *        · 보상은 코인 + 티켓만 지급 (카둥 지급 없음)
 *   2) 명예의 전당: 보유 고유 카드 · CROWN 보유 수 · 전적/승률 ·
 *        고문기구 누적 타격/최고 콤보 · 최고 강화 레벨 카드
 *   - 로비 하단 버튼과 설정 창에서 바로 열 수 있습니다.
 * ========================================================================== */
(function () {
  'use strict';

  var TODO_KEY = 'dk_daily_todo_v1';
  var SLAP_STATS_KEY = 'dk_slap_stats_v1';
  var STYLE_ID = 'dk-v16-extras-style';
  var TODO_MODAL_ID = 'dk-todo-modal';
  var HOF_MODAL_ID = 'dk-hof-modal';

  var MISSIONS = [
    {
      id: 'pack', emoji: '🎁', title: '카드팩 1개 열기',
      desc: '뽑기에서 카드팩을 1번 열면 완료!',
      target: 1, reward: { coins: 300, tickets: 1 }
    },
    {
      id: 'battle', emoji: '⚔️', title: '배틀 1판 플레이',
      desc: 'AI 배틀을 1판 끝까지 진행하면 완료!',
      target: 1, reward: { coins: 500, tickets: 1 }
    },
    {
      id: 'slap', emoji: '👋', title: '고문기구 3회 찰싹!',
      desc: '로비 고문기구에서 얼굴을 3번 때리면 완료!',
      target: 3, reward: { coins: 200, tickets: 0 }
    }
  ];

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function todayStr() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function fmt(n) { return Number(n || 0).toLocaleString('ko-KR'); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function play(name) {
    try { if (window.GameAudio && typeof window.GameAudio.play === 'function') window.GameAudio.play(name); } catch (e) {}
  }
  function toast(msg) {
    try { if (window.GameUI && typeof window.GameUI.toast === 'function') { window.GameUI.toast(msg); return; } } catch (e) {}
    try {
      var root = document.getElementById('toast-root');
      if (!root) return;
      var el = document.createElement('div');
      el.className = 'toast is-on';
      el.textContent = msg;
      root.appendChild(el);
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 2200);
    } catch (e2) {}
  }
  function refreshHeader() {
    try { if (window.GameUI && typeof window.GameUI.refreshHeader === 'function') window.GameUI.refreshHeader(); } catch (e) {}
  }

  /* ======================================================================
   *  오늘의 숙제 저장소 (로컬 날짜 기준 매일 리셋)
   * ====================================================================== */
  function freshTodo() {
    var progress = {}, claimed = {};
    for (var i = 0; i < MISSIONS.length; i++) { progress[MISSIONS[i].id] = 0; claimed[MISSIONS[i].id] = false; }
    return { date: todayStr(), progress: progress, claimed: claimed };
  }

  function loadTodo() {
    var raw = null;
    try { raw = localStorage.getItem(TODO_KEY); } catch (e) { raw = null; }
    var obj = null;
    if (raw) { try { obj = JSON.parse(raw); } catch (e) { obj = null; } }
    if (!obj || typeof obj !== 'object' || obj.date !== todayStr()) {
      obj = freshTodo();
      saveTodo(obj);
      return obj;
    }
    if (!obj.progress || typeof obj.progress !== 'object') obj.progress = {};
    if (!obj.claimed || typeof obj.claimed !== 'object') obj.claimed = {};
    for (var i = 0; i < MISSIONS.length; i++) {
      var m = MISSIONS[i];
      var p = Math.floor(Number(obj.progress[m.id]) || 0);
      obj.progress[m.id] = Math.max(0, Math.min(m.target, p));
      obj.claimed[m.id] = !!obj.claimed[m.id];
    }
    return obj;
  }

  function saveTodo(obj) {
    try { localStorage.setItem(TODO_KEY, JSON.stringify(obj)); } catch (e) {}
  }

  function missionById(id) {
    for (var i = 0; i < MISSIONS.length; i++) if (MISSIONS[i].id === id) return MISSIONS[i];
    return null;
  }

  function getTodoState() {
    var t = loadTodo();
    var out = [];
    var claimable = 0;
    for (var i = 0; i < MISSIONS.length; i++) {
      var m = MISSIONS[i];
      var progress = Math.min(m.target, Math.max(0, Math.floor(Number(t.progress[m.id]) || 0)));
      var completed = progress >= m.target;
      var claimed = !!t.claimed[m.id];
      if (completed && !claimed) claimable++;
      out.push({
        id: m.id, emoji: m.emoji, title: m.title, desc: m.desc,
        target: m.target, progress: progress, completed: completed, claimed: claimed,
        claimable: completed && !claimed, reward: { coins: m.reward.coins || 0, tickets: m.reward.tickets || 0 }
      });
    }
    return { date: t.date, missions: out, claimable: claimable };
  }

  function updateLobbyBadge() {
    var st = getTodoState();
    var btn = document.getElementById('dk-todo-lobby-btn');
    if (btn) {
      btn.classList.toggle('is-ready', st.claimable > 0);
      btn.setAttribute('aria-label', '오늘의 숙제' + (st.claimable > 0 ? ' · 받을 보상 ' + st.claimable + '개' : ''));
    }
    var dot = document.getElementById('dk-todo-dot');
    if (dot) dot.hidden = !(st.claimable > 0);
  }

  function bump(id, amount) {
    var def = missionById(id);
    if (!def) return 0;
    var t = loadTodo();
    var cur = Math.floor(Number(t.progress[id]) || 0);
    var add = Math.max(1, Math.floor(Number(amount) || 1));
    var next = Math.min(def.target, cur + add);
    if (next === cur) { updateLobbyBadge(); return next; }
    t.progress[id] = next;
    saveTodo(t);
    if (next >= def.target && !t.claimed[id]) {
      toast(def.emoji + ' 오늘의 숙제 완료! 상점 옆 ‘오늘의 숙제’에서 보상을 받으세요.');
    }
    updateLobbyBadge();
    if (isTodoOpen()) renderTodoBody();
    return next;
  }

  function claim(id) {
    var def = missionById(id);
    if (!def) return { ok: false, reason: '없는 숙제입니다.' };
    var t = loadTodo();
    var progress = Math.floor(Number(t.progress[id]) || 0);
    if (progress < def.target) return { ok: false, reason: '아직 숙제를 완료하지 못했어요.' };
    if (t.claimed[id]) return { ok: false, reason: '이미 보상을 받았어요.' };
    t.claimed[id] = true;
    saveTodo(t);
    var rw = { coins: def.reward.coins || 0, tickets: def.reward.tickets || 0 };
    try {
      if (window.GameState && typeof window.GameState.addCurrency === 'function') {
        window.GameState.addCurrency(rw);
      }
    } catch (e) {}
    refreshHeader();
    play('reward');
    var parts = [];
    if (rw.coins > 0) parts.push('코인 +' + fmt(rw.coins));
    if (rw.tickets > 0) parts.push('티켓 +' + fmt(rw.tickets));
    toast('✅ 숙제 보상 획득! ' + parts.join(' · '));
    updateLobbyBadge();
    if (isTodoOpen()) renderTodoBody();
    return { ok: true, reward: rw };
  }

  /* ======================================================================
   *  스타일
   * ====================================================================== */
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var css = [
      /* 로비 하단 3버튼(고문기구 · 오늘의 숙제 · 명예의 전당) */
      '#ep-lobby .ep-lobby-bottom-row{grid-template-columns:repeat(2,minmax(0,1fr)) !important;}',
      '.dke-lobby-btn{width:100%;min-width:0;height:38px;padding:0 6px;border-radius:999px;border:1.5px solid rgba(255,226,133,.52);background:linear-gradient(180deg,rgba(28,41,70,.92),rgba(13,20,38,.94));color:#ffeab0;font-family:"Do Hyeon","Pretendard",sans-serif;font-size:12.5px;letter-spacing:.01em;white-space:nowrap;cursor:pointer;box-shadow:0 6px 16px rgba(0,0,0,.38);position:relative;}',
      '.dke-lobby-btn:active{transform:scale(.95);}',
      '.dke-lobby-btn.is-hof{border-color:rgba(147,197,253,.52);color:#dbeafe;}',
      '.dke-lobby-btn.is-ready{border-color:#fde047;color:#fff7cc;box-shadow:0 0 0 2px rgba(253,224,71,.28),0 6px 16px rgba(0,0,0,.4);}',
      '.dke-lobby-dot{position:absolute;top:3px;right:7px;width:9px;height:9px;border-radius:50%;background:#f87171;box-shadow:0 0 0 2px rgba(20,24,40,.9);}',
      '.dke-lobby-dot[hidden]{display:none;}',
      /* 모달 공통 */
      '.dke-backdrop{position:fixed;inset:0;z-index:9700;background:rgba(4,8,18,.8);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:14px;}',
      '.dke-backdrop[hidden]{display:none !important;}',
      '.dke-dialog{width:min(460px,100%);max-height:min(88vh,760px);display:flex;flex-direction:column;border-radius:20px;border:1.6px solid rgba(255,214,102,.55);background:linear-gradient(180deg,#17223c 0%,#0b1122 100%);color:#f8fafc;box-shadow:0 24px 60px rgba(0,0,0,.65);overflow:hidden;font-family:"Pretendard",-apple-system,sans-serif;}',
      '.dke-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px 10px;border-bottom:1px solid rgba(255,214,102,.2);}',
      '.dke-title{margin:0;font-family:"Noto Serif KR","Do Hyeon",serif;font-size:18px;font-weight:900;color:#ffe699;letter-spacing:.02em;}',
      '.dke-sub{margin-top:3px;font-size:11.5px;color:#cbd5e1;}',
      '.dke-close{flex:0 0 auto;width:34px;height:34px;border-radius:999px;border:1px solid rgba(255,214,102,.4);background:rgba(30,41,59,.85);color:#fef08a;font-size:16px;cursor:pointer;}',
      '.dke-body{flex:1 1 auto;overflow-y:auto;padding:12px 14px 16px;display:flex;flex-direction:column;gap:9px;}',
      '.dke-date{display:flex;align-items:center;justify-content:space-between;font-size:11.5px;color:#93a3c2;padding:0 2px 2px;}',
      '.dke-date b{color:#fde68a;font-variant-numeric:tabular-nums;}',
      /* 숙제 카드 */
      '.dke-mission{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:10px;align-items:center;padding:11px 12px;border-radius:15px;border:1px solid rgba(148,163,184,.24);background:rgba(20,30,52,.72);}',
      '.dke-mission.is-done{border-color:rgba(74,222,128,.42);background:linear-gradient(135deg,rgba(20,68,45,.5),rgba(20,30,52,.78));}',
      '.dke-mission.is-claimed{opacity:.62;}',
      '.dke-m-emoji{width:44px;height:44px;border-radius:13px;display:grid;place-items:center;font-size:22px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);}',
      '.dke-m-main{min-width:0;}',
      '.dke-m-title{font-size:14px;font-weight:900;color:#fff8e1;display:flex;align-items:center;gap:6px;flex-wrap:wrap;}',
      '.dke-m-desc{font-size:11px;color:#a9b6d0;margin-top:2px;line-height:1.35;}',
      '.dke-m-prog{display:flex;align-items:center;gap:7px;margin-top:6px;}',
      '.dke-m-bar{flex:1;height:7px;border-radius:999px;background:rgba(255,255,255,.09);overflow:hidden;}',
      '.dke-m-bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#38bdf8,#fbbf24);transition:width .3s ease;}',
      '.dke-mission.is-done .dke-m-bar i{background:linear-gradient(90deg,#34d399,#a3e635);}',
      '.dke-m-pct{font-size:10.5px;font-weight:800;color:#cbd5e1;font-variant-numeric:tabular-nums;white-space:nowrap;}',
      '.dke-m-rw{display:flex;gap:4px;margin-top:6px;flex-wrap:wrap;}',
      '.dke-rw{font-size:10.5px;font-weight:800;padding:2px 7px;border-radius:999px;border:1px solid rgba(148,163,184,.3);background:rgba(15,23,42,.6);color:#e2e8f0;white-space:nowrap;}',
      '.dke-rw.is-coin{color:#fde68a;border-color:rgba(253,230,138,.35);}',
      '.dke-rw.is-ticket{color:#93c5fd;border-color:rgba(147,197,253,.35);}',
      '.dke-m-side{display:flex;flex-direction:column;align-items:flex-end;gap:4px;}',
      '.dke-claim{height:34px;padding:0 12px;border-radius:999px;border:none;background:linear-gradient(180deg,#fde68a,#f59e0b);color:#1a1306;font-size:12px;font-weight:900;cursor:pointer;white-space:nowrap;box-shadow:0 4px 12px rgba(245,158,11,.32);}',
      '.dke-claim:disabled{opacity:.4;cursor:not-allowed;box-shadow:none;}',
      '.dke-chip-status{font-size:10.5px;font-weight:800;padding:3px 8px;border-radius:999px;white-space:nowrap;}',
      '.dke-chip-status.is-wait{background:rgba(148,163,184,.16);color:#cbd5e1;}',
      '.dke-chip-status.is-ready{background:linear-gradient(180deg,#fde68a,#f59e0b);color:#1a1306;}',
      '.dke-chip-status.is-claimed{background:rgba(74,222,128,.18);color:#86efac;}',
      /* 명예의 전당 */
      '.dke-hof-hero{display:flex;align-items:center;gap:12px;padding:13px 14px;border-radius:16px;border:1.5px solid rgba(255,214,102,.5);background:linear-gradient(135deg,rgba(72,52,16,.66),rgba(20,30,52,.86));}',
      '.dke-hof-hero-ico{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;font-size:24px;background:linear-gradient(180deg,#ffe07d,#c28014);color:#1b1304;box-shadow:0 6px 16px rgba(0,0,0,.35);}',
      '.dke-hof-hero b{display:block;font-family:"Do Hyeon","Noto Serif KR",serif;font-size:18px;color:#ffe699;}',
      '.dke-hof-hero small{display:block;font-size:11.5px;color:#cbd5e1;margin-top:2px;}',
      '.dke-hof-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;}',
      '.dke-hof-tile{padding:11px 12px;border-radius:14px;border:1px solid rgba(148,163,184,.24);background:rgba(20,30,52,.72);min-width:0;}',
      '.dke-hof-tile.is-wide{grid-column:1 / -1;}',
      '.dke-hof-k{font-size:11px;font-weight:800;color:#93a3c2;display:flex;align-items:center;gap:5px;}',
      '.dke-hof-v{font-family:"Do Hyeon","Pretendard",sans-serif;font-size:19px;color:#fff8e1;margin-top:3px;line-height:1.15;word-break:keep-all;}',
      '.dke-hof-v small{font-family:"Pretendard",sans-serif;font-size:11.5px;color:#a9b6d0;font-weight:700;margin-left:4px;}',
      '.dke-hof-meter{height:8px;border-radius:999px;background:rgba(255,255,255,.09);overflow:hidden;margin-top:8px;}',
      '.dke-hof-meter i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#38bdf8,#fbbf24);}',
      '.dke-hof-foot{font-size:10.5px;color:#7f8fb0;text-align:center;padding-top:2px;line-height:1.5;}'
    ].join('\n');
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ======================================================================
   *  오늘의 숙제 모달
   * ====================================================================== */
  function isTodoOpen() {
    var m = document.getElementById(TODO_MODAL_ID);
    return !!(m && !m.hidden);
  }

  function ensureTodoModal() {
    injectStyles();
    var m = document.getElementById(TODO_MODAL_ID);
    if (m) return m;
    m = document.createElement('div');
    m.id = TODO_MODAL_ID;
    m.className = 'dke-backdrop';
    m.hidden = true;
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.setAttribute('aria-label', '오늘의 숙제');
    m.innerHTML =
      '<div class="dke-dialog">' +
        '<div class="dke-head">' +
          '<div>' +
            '<h2 class="dke-title">📋 오늘의 숙제</h2>' +
            '<div class="dke-sub">매일 자정에 새 숙제 3개가 열려요 · 보상은 코인 · 티켓만!</div>' +
          '</div>' +
          '<button type="button" class="dke-close" data-dke-close aria-label="오늘의 숙제 닫기">✕</button>' +
        '</div>' +
        '<div class="dke-body" id="dke-todo-body"></div>' +
      '</div>';
    m.addEventListener('click', function (ev) {
      if (ev.target === m || (ev.target && ev.target.closest && ev.target.closest('[data-dke-close]'))) {
        closeTodo();
        return;
      }
      var cb = ev.target && ev.target.closest ? ev.target.closest('[data-dke-claim]') : null;
      if (cb && !cb.disabled) {
        claim(cb.getAttribute('data-dke-claim'));
      }
    });
    document.body.appendChild(m);
    return m;
  }

  function renderTodoBody() {
    var body = document.getElementById('dke-todo-body');
    if (!body) return;
    var st = getTodoState();
    var h = '<div class="dke-date"><span>오늘 날짜</span><b>' + esc(st.date) + '</b></div>';
    for (var i = 0; i < st.missions.length; i++) {
      var m = st.missions[i];
      var pct = Math.round((m.progress / m.target) * 100);
      var cls = 'dke-mission' + (m.completed ? ' is-done' : '') + (m.claimed ? ' is-claimed' : '');
      var statusHtml;
      if (m.claimed) statusHtml = '<span class="dke-chip-status is-claimed">✅ 받음</span>';
      else if (m.completed) statusHtml = '<button type="button" class="dke-claim" data-dke-claim="' + esc(m.id) + '">보상 받기</button>';
      else statusHtml = '<span class="dke-chip-status is-wait">' + m.progress + ' / ' + m.target + '</span>';
      var rwHtml = '';
      if (m.reward.coins > 0) rwHtml += '<span class="dke-rw is-coin">코인 +' + fmt(m.reward.coins) + '</span>';
      if (m.reward.tickets > 0) rwHtml += '<span class="dke-rw is-ticket">티켓 +' + fmt(m.reward.tickets) + '</span>';
      h +=
        '<div class="' + cls + '">' +
          '<span class="dke-m-emoji" aria-hidden="true">' + esc(m.emoji) + '</span>' +
          '<div class="dke-m-main">' +
            '<div class="dke-m-title">' + esc(m.title) + '</div>' +
            '<div class="dke-m-desc">' + esc(m.desc) + '</div>' +
            '<div class="dke-m-prog"><span class="dke-m-bar"><i style="width:' + pct + '%"></i></span><span class="dke-m-pct">' + m.progress + ' / ' + m.target + '</span></div>' +
            '<div class="dke-m-rw">' + rwHtml + '</div>' +
          '</div>' +
          '<div class="dke-m-side">' + statusHtml + '</div>' +
        '</div>';
    }
    h += '<div class="dke-hof-foot">숙제는 기기 로컬 날짜 기준으로 매일 자정에 새로 시작돼요.<br>보상은 코인과 티켓으로만 지급됩니다.</div>';
    body.innerHTML = h;
  }

  function openTodo() {
    var m = ensureTodoModal();
    renderTodoBody();
    m.hidden = false;
    play('tap');
    updateLobbyBadge();
  }
  function closeTodo() {
    var m = document.getElementById(TODO_MODAL_ID);
    if (m) m.hidden = true;
  }

  /* ======================================================================
   *  명예의 전당
   * ====================================================================== */
  function readSlapStats() {
    var out = { hits: 0, coins: 0, bestCombo: 0 };
    try {
      var raw = localStorage.getItem(SLAP_STATS_KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o) {
          out.hits = Math.max(0, Math.floor(Number(o.hits) || 0));
          out.coins = Math.max(0, Math.floor(Number(o.coins) || 0));
          out.bestCombo = Math.max(0, Math.floor(Number(o.bestCombo) || 0));
        }
      }
    } catch (e) {}
    return out;
  }

  function computeHall() {
    var snap = null;
    try { if (window.GameState && typeof window.GameState.getSnapshot === 'function') snap = window.GameState.getSnapshot(); } catch (e) { snap = null; }
    snap = snap || {};
    var collection = snap.collection || {};
    var levels = snap.levels || {};
    var stats = snap.stats || {};
    var allCards = Array.isArray(window.CARDS) ? window.CARDS : [];
    var uniqueOwned = Number(snap.uniqueOwned) || 0;
    var totalCards = Number(snap.cardCount) || allCards.length || 0;

    var crownOwned = 0, crownUnique = 0;
    var keys = Object.keys(collection);
    var bestLevel = 1, bestCards = [];
    for (var i = 0; i < keys.length; i++) {
      var id = keys[i];
      var cnt = Number(collection[id]) || 0;
      if (cnt <= 0) continue;
      var card = null;
      try { if (window.GameState && typeof window.GameState.getCardById === 'function') card = window.GameState.getCardById(id); } catch (e) {}
      if (!card) { for (var k = 0; k < allCards.length; k++) if (allCards[k] && allCards[k].id === id) { card = allCards[k]; break; } }
      if (card && String(card.rarity || '').toUpperCase() === 'CROWN') { crownOwned += cnt; crownUnique++; }
      var lv = Math.max(1, Math.floor(Number(levels[id]) || 1));
      if (lv > bestLevel) { bestLevel = lv; bestCards = [card ? card.name : id]; }
      else if (lv === bestLevel && lv > 1) { bestCards.push(card ? card.name : id); }
    }

    var battles = Math.floor(Number(stats.battles) || 0);
    var wins = Math.floor(Number(stats.wins) || 0);
    var losses = Math.floor(Number(stats.losses) || 0);
    var winRate = (wins + losses) > 0 ? Math.round((wins / (wins + losses)) * 100) : 0;
    var slap = readSlapStats();

    var score = uniqueOwned * 1 + crownOwned * 50 + wins * 3 + slap.bestCombo * 2 + bestLevel * 5;
    var tier = '루키 트레이너';
    if (score >= 700) tier = '전설의 트레이너';
    else if (score >= 300) tier = '마스터 트레이너';
    else if (score >= 100) tier = '베테랑 트레이너';

    return {
      uniqueOwned: uniqueOwned, totalCards: totalCards,
      crownOwned: crownOwned, crownUnique: crownUnique,
      battles: battles, wins: wins, losses: losses, winRate: winRate,
      streak: Math.floor(Number(stats.streak) || 0),
      bestStreak: Math.floor(Number(stats.bestStreak) || 0),
      slapHits: slap.hits, slapCoins: slap.coins, slapBestCombo: slap.bestCombo,
      bestLevel: bestLevel, bestCards: bestCards,
      score: score, tier: tier
    };
  }

  function isHallOpen() {
    var m = document.getElementById(HOF_MODAL_ID);
    return !!(m && !m.hidden);
  }

  function ensureHallModal() {
    injectStyles();
    var m = document.getElementById(HOF_MODAL_ID);
    if (m) return m;
    m = document.createElement('div');
    m.id = HOF_MODAL_ID;
    m.className = 'dke-backdrop';
    m.hidden = true;
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.setAttribute('aria-label', '명예의 전당');
    m.innerHTML =
      '<div class="dke-dialog">' +
        '<div class="dke-head">' +
          '<div>' +
            '<h2 class="dke-title">🏆 명예의 전당</h2>' +
            '<div class="dke-sub">지금까지 쌓아 온 둥켓몬 트레이너 기록</div>' +
          '</div>' +
          '<button type="button" class="dke-close" data-dke-close aria-label="명예의 전당 닫기">✕</button>' +
        '</div>' +
        '<div class="dke-body" id="dke-hof-body"></div>' +
      '</div>';
    m.addEventListener('click', function (ev) {
      if (ev.target === m || (ev.target && ev.target.closest && ev.target.closest('[data-dke-close]'))) closeHall();
    });
    document.body.appendChild(m);
    return m;
  }

  function renderHallBody() {
    var body = document.getElementById('dke-hof-body');
    if (!body) return;
    var h = computeHall();
    var pct = h.totalCards > 0 ? Math.min(100, Math.round((h.uniqueOwned / h.totalCards) * 100)) : 0;
    var bestTxt;
    if (h.bestLevel <= 1 || !h.bestCards.length) {
      bestTxt = '아직 강화 기록 없음<small>강화 탭에서 합성해 보세요</small>';
    } else {
      var names = h.bestCards.slice(0, 2).join(' · ') + (h.bestCards.length > 2 ? ' 외 ' + (h.bestCards.length - 2) + '종' : '');
      bestTxt = 'Lv.' + h.bestLevel + '<small>' + esc(names) + '</small>';
    }
    var battleTxt = h.battles > 0
      ? (h.wins + '승 ' + h.losses + '패<small>승률 ' + h.winRate + '%</small>')
      : '0판<small>첫 배틀을 시작해 보세요</small>';
    body.innerHTML =
      '<div class="dke-hof-hero">' +
        '<span class="dke-hof-hero-ico" aria-hidden="true">👑</span>' +
        '<div>' +
          '<b>현재 칭호 · ' + esc(h.tier) + '</b>' +
          '<small>명예 점수 ' + fmt(h.score) + '점 · 도감 ' + h.uniqueOwned + '/' + h.totalCards + '종 수집</small>' +
        '</div>' +
      '</div>' +
      '<div class="dke-hof-grid">' +
        '<div class="dke-hof-tile is-wide">' +
          '<div class="dke-hof-k">📚 보유 고유 카드</div>' +
          '<div class="dke-hof-v">' + fmt(h.uniqueOwned) + ' / ' + fmt(h.totalCards) + '종<small>' + pct + '% 수집</small></div>' +
          '<div class="dke-hof-meter"><i style="width:' + pct + '%"></i></div>' +
        '</div>' +
        '<div class="dke-hof-tile">' +
          '<div class="dke-hof-k">👑 CROWN 보유</div>' +
          '<div class="dke-hof-v">' + fmt(h.crownOwned) + '장<small>' + h.crownUnique + '종</small></div>' +
        '</div>' +
        '<div class="dke-hof-tile">' +
          '<div class="dke-hof-k">⚔️ 총 배틀</div>' +
          '<div class="dke-hof-v">' + battleTxt + '</div>' +
        '</div>' +
        '<div class="dke-hof-tile">' +
          '<div class="dke-hof-k">🔥 최고 연승</div>' +
          '<div class="dke-hof-v">' + fmt(h.bestStreak) + '연승<small>현재 ' + h.streak + '연승</small></div>' +
        '</div>' +
        '<div class="dke-hof-tile">' +
          '<div class="dke-hof-k">👋 고문기구 누적 타격</div>' +
          '<div class="dke-hof-v">' + fmt(h.slapHits) + '회<small>최고 콤보 ' + fmt(h.slapBestCombo) + '</small></div>' +
        '</div>' +
        '<div class="dke-hof-tile is-wide">' +
          '<div class="dke-hof-k">⭐ 최고 강화 레벨 카드</div>' +
          '<div class="dke-hof-v">' + bestTxt + '</div>' +
        '</div>' +
        '<div class="dke-hof-tile is-wide">' +
          '<div class="dke-hof-k">🪙 고문기구로 모은 코인</div>' +
          '<div class="dke-hof-v">+' + fmt(h.slapCoins) + ' 코인</div>' +
        '</div>' +
      '</div>' +
      '<div class="dke-hof-foot">기록은 이 기기에 자동으로 저장되고, 카드를 모으거나 배틀할수록 실시간으로 올라가요.</div>';
  }

  function openHall() {
    var m = ensureHallModal();
    renderHallBody();
    m.hidden = false;
    play('tap');
  }
  function closeHall() {
    var m = document.getElementById(HOF_MODAL_ID);
    if (m) m.hidden = true;
  }

  /* ======================================================================
   *  로비 버튼 & 이벤트 연결
   * ====================================================================== */
  function mountLobbyButtons() {
    injectStyles();
    var controls = document.querySelector('#ep-lobby .ep-lobby-controls');
    if (!controls) return;
    var row = controls.querySelector('.ep-lobby-bottom-row');
    if (!row) {
      row = document.createElement('div');
      row.className = 'ep-lobby-bottom-row';
      controls.appendChild(row);
    }
    if (!document.getElementById('dk-todo-lobby-btn')) {
      var todoBtn = document.createElement('button');
      todoBtn.id = 'dk-todo-lobby-btn';
      todoBtn.type = 'button';
      todoBtn.className = 'dke-lobby-btn';
      todoBtn.style.order = '3';
      todoBtn.innerHTML = '오늘의 숙제<span class="dke-lobby-dot" id="dk-todo-dot" hidden></span>';
      todoBtn.title = '오늘의 숙제 · 매일 자정 리셋 · 코인·티켓 보상';
      todoBtn.addEventListener('click', function () { openTodo(); });
      row.appendChild(todoBtn);
    }
    if (!document.getElementById('dk-hof-lobby-btn')) {
      var hofBtn = document.createElement('button');
      hofBtn.id = 'dk-hof-lobby-btn';
      hofBtn.type = 'button';
      hofBtn.className = 'dke-lobby-btn is-hof';
      hofBtn.style.order = '4';
      hofBtn.textContent = '명예의 전당';
      hofBtn.title = '명예의 전당 · 나의 트레이너 기록';
      hofBtn.addEventListener('click', function () { openHall(); });
      row.appendChild(hofBtn);
    }
    updateLobbyBadge();
  }

  function bindEsc() {
    document.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Escape') return;
      if (isTodoOpen()) closeTodo();
      if (isHallOpen()) closeHall();
    });
  }

  function hookGameState() {
    try {
      if (window.GameState && typeof window.GameState.onChange === 'function') {
        window.GameState.onChange(function (snap, reason) {
          if (reason === 'pack') bump('pack', 1);
          else if (reason === 'battle') bump('battle', 1);
          if (isHallOpen() && (reason === 'battle' || reason === 'collection' || reason === 'upgrade' || reason === 'pack' || reason === 'currency')) {
            renderHallBody();
          }
        });
        return true;
      }
    } catch (e) {}
    return false;
  }

  function init() {
    injectStyles();
    mountLobbyButtons();
    bindEsc();
    if (!hookGameState()) {
      var tries = 0;
      var t = setInterval(function () {
        tries++;
        if (hookGameState() || tries > 20) clearInterval(t);
      }, 250);
    }
    // 로비 DOM이 다시 그려질 때를 대비해 버튼 재장착 감시
    if (typeof MutationObserver === 'function') {
      var lobby = document.getElementById('ep-lobby');
      if (lobby) {
        var mo = new MutationObserver(function () {
          if (!document.getElementById('dk-todo-lobby-btn')) mountLobbyButtons();
        });
        mo.observe(lobby, { childList: true, subtree: true });
      }
    }
    // 날짜가 바뀌면(자정) 숙제 자동 리셋 반영
    setInterval(function () { updateLobbyBadge(); if (isTodoOpen()) renderTodoBody(); }, 60000);
  }

  window.DungketExtras = {
    openTodo: openTodo,
    openHall: openHall,
    bump: bump,
    claim: claim,
    getTodoState: getTodoState,
    getHall: computeHall,
    MISSIONS: MISSIONS
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
