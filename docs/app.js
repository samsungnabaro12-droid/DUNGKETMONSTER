/* 엘레멘트 포켓 — 앱 셸 (헤더·탭 전환·미션 모달·카드 확대 모달·토스트)
 * 노출: window.GameUI = { toast, openCardModal, closeCardModal, switchTab, refreshHeader, openMissionsModal }
 */
(function () {
  'use strict';

  var TABS = ['gacha', 'battle', 'upgrade', 'deck', 'dex'];
  var TAB_META = {
    gacha: { label: '가챠', icon: '' },
    battle: { label: '배틀', icon: '️' },
    upgrade: { label: '강화', icon: '' },
    deck: { label: '덱', icon: '🃏' },
    dex: { label: '도감', icon: '' }
  };
  var MISSION_ICONS = { open_pack: '', win_battle: '️', upgrade_card: '' };
  var STORAGE_TAB_KEY = 'ep_active_tab';

  var initialized = false;
  var activeTab = 'gacha';
  var missionsOpen = false;
  var missionsReturnFocus = null;
  var updatesOpen = false;
  var updatesReturnFocus = null;
  var cardModalOpen = false;
  var cardReturnFocus = null;
  var currentZoomCardId = null;
  var cardTiltBound = false;

  /* ── 유틸 ─────────────────────────────────────── */

  function safePlay(name) {
    try {
      if (window.GameAudio && typeof window.GameAudio.play === 'function') {
        window.GameAudio.play(name);
      }
    } catch (e) {}
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmtNum(n) {
    var num = Number(n);
    if (!isFinite(num)) return '–';
    try { return num.toLocaleString('ko-KR'); } catch (e) { return String(num); }
  }

  function hasKorean(text) {
    return typeof text === 'string' && /[가-힣]/.test(text);
  }

  function focusEl(el) {
    if (!el || typeof el.focus !== 'function') return;
    try { el.focus({ preventScroll: true }); } catch (e) { try { el.focus(); } catch (e2) {} }
  }

  /* ── 토스트 ───────────────────────────────────── */

  function getToastRoot() {
    var root = document.getElementById('toast-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'toast-root';
      root.className = 'toast-root';
      root.setAttribute('aria-live', 'polite');
      document.body.appendChild(root);
    }
    return root;
  }

  function toast(msg, opts) {
    if (msg == null) return;
    var root = getToastRoot();
    var type = typeof opts === 'string' ? opts : (opts && opts.type) || 'info';
    var duration = (opts && typeof opts === 'object' && opts.duration) || (type === 'error' ? 3000 : 2400);

    while (root.children.length >= 3) {
      root.removeChild(root.firstElementChild);
    }

    var el = document.createElement('div');
    el.className = 'toast toast--' + type;
    el.setAttribute('role', 'status');
    el.textContent = String(msg);
    root.appendChild(el);

    window.setTimeout(function () { el.classList.add('is-leaving'); }, duration);
    window.setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, duration + 340);
  }

  /* ── 헤더 (재화 표시 · 미션 알림 점 · 음소거) ── */

  function readCurrency() {
    try {
      if (window.GameState && typeof window.GameState.getCurrency === 'function') {
        var c = window.GameState.getCurrency();
        if (c && typeof c === 'object') return c;
      }
    } catch (e) {}
    return null;
  }

  function setRes(id, value) {
    var el = document.getElementById(id);
    if (!el) return;
    var text = fmtNum(value == null ? 0 : value);
    if (el.textContent === text) return;
    el.textContent = text;
    var pill = el.closest ? el.closest('.res-pill') : null;
    if (pill) {
      pill.classList.remove('is-bump');
      void pill.offsetWidth; // 애니메이션 재시작용 리플로우
      pill.classList.add('is-bump');
      window.setTimeout(function () { pill.classList.remove('is-bump'); }, 420);
    }
  }

  function refreshHeader() {
    var cur = readCurrency();
    if (cur) {
      setRes('res-coin', cur.coins);
      setRes('res-ticket', cur.tickets);
      var lc = document.getElementById('lobby-res-coin');
      var lt = document.getElementById('lobby-res-ticket');
      if (lc) lc.textContent = fmtNum(cur.coins == null ? 0 : cur.coins);
      if (lt) lt.textContent = fmtNum(cur.tickets == null ? 0 : cur.tickets);
    }
    updateMissionDot();
    if (window.ChallengesV14 && typeof window.ChallengesV14.refreshBadge === 'function') {
      try { window.ChallengesV14.refreshBadge(); } catch (e) {}
    }
    if (missionsOpen) renderMissionsBody();
  }

  function updateMuteButton() {
    var btn = document.getElementById('btn-mute');
    var icon = document.getElementById('mute-icon');
    if (!btn) return;
    var muted = false;
    try {
      if (window.GameAudio && typeof window.GameAudio.isMuted === 'function') {
        muted = !!window.GameAudio.isMuted();
      }
    } catch (e) {}
    btn.setAttribute('aria-pressed', muted ? 'true' : 'false');
    btn.setAttribute('aria-label', muted ? '효과음 켜기' : '효과음 끄기');
    btn.title = muted ? '효과음 켜기' : '효과음 끄기';
    btn.classList.toggle('is-muted', muted);
    if (icon) {
      icon.innerHTML = muted
        ? '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
        : '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
    }
  }

  function handleMuteToggle() {
    var mutedNow = false;
    try {
      if (window.GameAudio && typeof window.GameAudio.toggleMute === 'function') {
        mutedNow = !!window.GameAudio.toggleMute();
      }
    } catch (e) {}
    updateMuteButton();
    toast(mutedNow ? '효과음을 껐어요.' : '효과음을 켰어요.', 'info');
  }

  /* ── 일일 미션 ────────────────────────────────── */

  function getMissionDefs() {
    try {
      if (window.GAME_CONFIG && Array.isArray(window.GAME_CONFIG.DAILY_MISSIONS)) {
        return window.GAME_CONFIG.DAILY_MISSIONS;
      }
    } catch (e) {}
    return [];
  }

  function getRuntimeMissions() {
    try {
      if (window.GameState && typeof window.GameState.getMissions === 'function') {
        return window.GameState.getMissions();
      }
    } catch (e) {}
    return null;
  }

  function findRuntimeMission(raw, id) {
    if (raw == null) return null;
    if (Array.isArray(raw)) {
      for (var i = 0; i < raw.length; i++) {
        var item = raw[i];
        if (item && (item.id === id || item.missionId === id)) return item;
      }
      return null;
    }
    if (typeof raw === 'object') {
      if (raw[id] != null) return raw[id];
      if (Array.isArray(raw.missions)) return findRuntimeMission(raw.missions, id);
      if (raw.progress && typeof raw.progress === 'object' && raw.progress[id] != null) return raw.progress[id];
      if (raw.daily && typeof raw.daily === 'object' && raw.daily[id] != null) return raw.daily[id];
    }
    return null;
  }

  function extractClaimed(rt) {
    if (!rt || typeof rt !== 'object') return false;
    return !!(rt.claimed || rt.isClaimed || rt.claimedAt || rt.rewarded === true);
  }

  function extractProgress(rt) {
    if (rt == null) return 0;
    if (typeof rt === 'number') return isFinite(rt) ? rt : 0;
    if (typeof rt !== 'object') return 0;
    var v = rt.progress;
    if (v == null) v = rt.count;
    if (v == null) v = rt.current;
    if (v == null) v = rt.value;
    var n = Number(v);
    return isFinite(n) ? n : 0;
  }

  function buildMissionRows() {
    var defs = getMissionDefs();
    var raw = getRuntimeMissions();
    var rows = [];
    for (var i = 0; i < defs.length; i++) {
      var def = defs[i] || {};
      var id = def.id || def.missionId || ('mission_' + i);
      var rt = findRuntimeMission(raw, id);
      var target = Math.max(1, Number(def.target || (rt && typeof rt === 'object' && rt.target) || 1));
      var progress = Math.max(0, extractProgress(rt));
      if (progress === 0 && rt && typeof rt === 'object' && (rt.done === true || rt.complete === true)) {
        progress = target;
      }
      progress = Math.min(target, progress);
      var claimed = extractClaimed(rt);
      var rtClaimable = !!(rt && typeof rt === 'object' && rt.claimable === true);
      rows.push({
        id: id,
        title: def.title || (rt && typeof rt === 'object' && rt.title) || '도전과제',
        desc: def.desc || (rt && typeof rt === 'object' && rt.desc) || '',
        emoji: def.emoji || (rt && typeof rt === 'object' && rt.emoji) || MISSION_ICONS[id] || '',
        target: target,
        progress: progress,
        claimed: claimed,
        claimable: !claimed && (progress >= target || rtClaimable),
        reward: def.reward || (rt && typeof rt === 'object' && rt.reward) || {}
      });
    }
    return rows;
  }

  function updateMissionDot() {
    var dot = document.getElementById('mission-dot');
    var btn = document.getElementById('btn-missions');
    var rows = buildMissionRows();
    var claimable = 0;
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].claimable) claimable++;
    }
    if (dot) {
      dot.hidden = claimable === 0;
      dot.classList.toggle('is-on', claimable > 0);
      dot.textContent = claimable > 0 ? String(claimable) : '';
    }
    if (btn) {
      btn.setAttribute('aria-label', claimable > 0 ? ('도전과제 — 받을 보상 ' + claimable + '개') : '도전과제');
      btn.classList.toggle('has-notify', claimable > 0);
    }
  }

  function rewardText(reward) {
    var r = reward || {};
    var parts = [];
    if (Number(r.coins) > 0) parts.push(' ' + fmtNum(r.coins));
    if (Number(r.tickets) > 0) parts.push(' ' + fmtNum(r.tickets));
    return parts.length ? (' ' + parts.join(' · ')) : '';
  }

  function rewardChips(reward) {
    var r = reward || {};
    var parts = [];
    if (Number(r.coins) > 0) parts.push('<span class="reward-chip reward-coin"><span aria-hidden="true"></span> ' + fmtNum(r.coins) + '</span>');
    if (Number(r.tickets) > 0) parts.push('<span class="reward-chip reward-ticket"><span aria-hidden="true"></span> ' + fmtNum(r.tickets) + '</span>');
    if (!parts.length) parts.push('<span class="reward-chip"> 보상</span>');
    return parts.join('');
  }

  function renderMissionsBody() {
    var body = document.getElementById('missions-body');
    if (!body) return;
    if (window.ChallengesV14 && typeof window.ChallengesV14.renderInto === 'function') {
      window.ChallengesV14.renderInto(body);
      return;
    }
    var rows = buildMissionRows();

    if (!rows.length) {
      body.innerHTML =
        '<div class="missions-empty">' +
          '<div class="missions-empty-ico" aria-hidden="true">️</div>' +
          '<p>오늘의 도전과제를 준비하고 있어요.</p>' +
        '</div>';
      return;
    }

    var claimableCount = 0;
    var html = '<div class="missions-list">';
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      if (row.claimable) claimableCount++;
      var pct = Math.max(0, Math.min(100, Math.round((row.progress / row.target) * 100)));
      var icon = row.emoji;
      var stateClass = row.claimed ? ' is-claimed' : (row.claimable ? ' is-ready' : '');
      var btnLabel = row.claimed ? ' 받음' : (row.claimable ? '받기' : (row.progress + '/' + row.target));
      var btnClass = 'mission-claim' + (row.claimable ? ' is-ready' : '') + (row.claimed ? ' is-claimed' : '');
      html +=
        '<div class="mission-item' + stateClass + '">' +
          '<div class="mission-icon" aria-hidden="true">' + icon + '</div>' +
          '<div class="mission-info">' +
            '<div class="mission-top">' +
              '<div class="mission-titles">' +
                '<span class="mission-title">' + escapeHtml(row.title) + '</span>' +
                (row.desc ? '<span class="mission-desc">' + escapeHtml(row.desc) + '</span>' : '') +
              '</div>' +
              '<span class="mission-rewards">' + rewardChips(row.reward) + '</span>' +
            '</div>' +
            '<div class="mission-bottom">' +
              '<div class="mission-progress-wrap">' +
                '<div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="' + row.target + '" aria-valuenow="' + row.progress + '" aria-label="' + escapeHtml(row.title) + ' 진행도">' +
                  '<div class="progress-fill" style="width:' + pct + '%"></div>' +
                '</div>' +
                '<span class="mission-count">' + row.progress + ' / ' + row.target + '</span>' +
              '</div>' +
              '<button type="button" class="' + btnClass + '" data-claim="' + escapeHtml(row.id) + '"' + (row.claimable ? '' : ' disabled') + ' aria-label="' + escapeHtml(row.title) + ' 보상 받기">' +
                btnLabel +
              '</button>' +
            '</div>' +
          '</div>' +
        '</div>';
    }
    html += '</div>';

    html += '<div class="missions-foot">' +
      (claimableCount > 0
        ? '받을 수 있는 보상이 <b>' + claimableCount + '개</b> 있어요! '
        : '도전과제를 달성하면 <b>받기</b> 버튼이 활성화돼요.') +
      '</div>';

    body.innerHTML = html;
  }

  function claimMission(missionId) {
    if (!missionId) return;
    var res = null;
    try {
      if (window.GameState && typeof window.GameState.claimMission === 'function') {
        res = window.GameState.claimMission(missionId);
      }
    } catch (e) { res = null; }

    var ok = res === true || (res && (res.ok === true || res.success === true));
    if (ok) {
      safePlay('coin');
      toast('보상을 받았어요! ' + rewardText(res && res.reward), 'success');
      refreshHeader();
      renderMissionsBody();
    } else {
      var reason = res && typeof res.reason === 'string' && hasKorean(res.reason) ? res.reason : '아직 받을 수 없어요.';
      toast(reason, 'error');
    }
  }

  function openMissionsModal() {
    var modal = document.getElementById('missions-modal');
    if (!modal || missionsOpen) return;
    missionsReturnFocus = document.activeElement;
    missionsOpen = true;
    modal.hidden = false;
    modal.classList.add('is-open');
    renderMissionsBody();
    lockScroll();
    focusEl(modal.querySelector('.modal-close'));
  }

  function closeMissionsModal() {
    var modal = document.getElementById('missions-modal');
    if (!modal || !missionsOpen) return;
    missionsOpen = false;
    modal.classList.remove('is-open');
    modal.hidden = true;
    lockScroll();
    focusEl(missionsReturnFocus);
    missionsReturnFocus = null;
  }

  /* ── 카드 확대 모달 (3D 틸트 홀로 시크) ───────── */

  function lockScroll() {
    var anyOpen = missionsOpen || cardModalOpen;
    document.body.classList.toggle('no-scroll', anyOpen);
  }

  function findCard(cardId) {
    if (cardId == null) return null;
    var card = null;
    try {
      if (window.GameState && typeof window.GameState.getCardById === 'function') {
        card = window.GameState.getCardById(cardId);
      }
    } catch (e) {}
    if (!card && Array.isArray(window.CARDS)) {
      for (var i = 0; i < window.CARDS.length; i++) {
        if (window.CARDS[i] && window.CARDS[i].id === cardId) { card = window.CARDS[i]; break; }
      }
    }
    return card || null;
  }

  function getCardMeta(card) {
    var cfg = window.GAME_CONFIG || {};
    var el = null;
    var rar = null;
    try {
      if (cfg.ELEMENTS) el = cfg.ELEMENTS[card.element] || cfg.ELEMENTS[card.elementId] || null;
      if (cfg.RARITIES) rar = cfg.RARITIES[card.rarity] || cfg.RARITIES[card.rarityId] || null;
    } catch (e) {}
    return { el: el, rar: rar };
  }

  function getCardProgress(cardId) {
    var level = 1;
    var count = 0;
    try {
      if (window.GameState && typeof window.GameState.getLevel === 'function') {
        var l = Number(window.GameState.getLevel(cardId));
        if (isFinite(l) && l > 0) level = l;
      }
      if (window.GameState && typeof window.GameState.getCount === 'function') {
        var c = Number(window.GameState.getCount(cardId));
        if (isFinite(c) && c >= 0) count = c;
      }
    } catch (e) {}
    return { level: level, count: count };
  }

  function getBoostedStats(card) {
    var hp = card.hp != null ? card.hp : null;
    var attacks = Array.isArray(card.attacks) ? card.attacks : [];
    try {
      if (window.GameState && typeof window.GameState.getCardStats === 'function') {
        var s = window.GameState.getCardStats(card);
        if (s && typeof s === 'object') {
          if (s.hp != null) hp = s.hp;
          if (Array.isArray(s.attacks)) attacks = s.attacks;
        }
      }
    } catch (e) {}
    return { hp: hp, attacks: attacks };
  }

  function renderCost(cost) {
    var els = (window.GAME_CONFIG && window.GAME_CONFIG.ELEMENTS) || {};
    var arr;
    if (cost == null) arr = [];
    else if (Array.isArray(cost)) arr = cost;
    else if (typeof cost === 'number') {
      arr = [];
      for (var n = 0; n < cost; n++) arr.push('colorless');
    } else arr = [cost];

    if (!arr.length) return '<span class="cost-free">무료</span>';
    var out = '';
    for (var i = 0; i < arr.length; i++) {
      var t = arr[i];
      var e = els[t];
      var emoji = (e && e.emoji) ? e.emoji : (t === 'any' ? '' : '');
      var name = (e && e.name) ? e.name : String(t);
      out += '<span class="cost-orb" title="' + escapeHtml(name) + ' 에너지">' + emoji + '</span>';
    }
    return out;
  }

  function renderAttacks(attacks) {
    if (!Array.isArray(attacks) || !attacks.length) return '';
    var html = '<div class="zoom-attacks">';
    for (var i = 0; i < attacks.length; i++) {
      var a = attacks[i] || {};
      var rawDmg = a.damage != null ? a.damage : (a.dmg != null ? a.dmg : null);
      var dmgText = rawDmg == null ? '' : (typeof rawDmg === 'number' ? fmtNum(rawDmg) : String(rawDmg));
      html +=
        '<div class="zoom-attack">' +
          '<div class="zoom-attack-head">' +
            '<div class="zoom-attack-cost">' + renderCost(a.cost) + '</div>' +
            '<div class="zoom-attack-name">' + escapeHtml(a.name || '특수 기술') + '</div>' +
            (dmgText !== '' ? '<div class="zoom-attack-dmg">' + escapeHtml(dmgText) + '<span>DMG</span></div>' : '') +
          '</div>' +
          (a.effect ? '<div class="zoom-attack-eff">' + escapeHtml(a.effect) + '</div>' : '') +
        '</div>';
    }
    html += '</div>';
    return html;
  }

  function fallbackCardHTML(card, progress) {
    var meta = getCardMeta(card);
    var el = meta.el || {};
    var elId = card.element || 'colorless';
    var rarId = card.rarity || 'C';
    var cls = 'tcg-card rarity-' + rarId + ' el-' + elId;
    if (card.isEx) cls += ' is-ex';
    if (progress.level >= 3) cls += ' level-flare';
    return (
      '<div class="' + cls + '">' +
        '<div class="tcg-fallback-art" aria-hidden="true">' + ((el && el.emoji) || '') + '</div>' +
        '<div class="tcg-fallback-name">' + escapeHtml(card.name || '???') + '</div>' +
      '</div>'
    );
  }

  function buildCardModalHTML(card, progress, stats) {
    var meta = getCardMeta(card);
    var el = meta.el || {};
    var rar = meta.rar || {};
    var level = progress.level;
    var count = progress.count;
    var maxLevel = (window.GAME_CONFIG && window.GAME_CONFIG.MAX_LEVEL) || 5;
    var isMonster = card.kind === 'monster' || (card.hp != null && card.kind !== 'item' && card.kind !== 'supporter');
    var elColor = el.color || '#94a3b8';
    var rarColor = rar.color || '#94a3b8';
    var elId = card.element || 'colorless';
    var rarId = card.rarity || 'C';

    var cardHTML = '';
    if (window.CardArt && typeof window.CardArt.renderCardHTML === 'function') {
      try {
        cardHTML = window.CardArt.renderCardHTML(card, {
          owned: count > 0,
          level: level,
          count: count,
          compact: false
        }) || '';
      } catch (e) {
        cardHTML = '';
      }
    }
    if (!cardHTML) cardHTML = fallbackCardHTML(card, progress);

    var levelClamped = Math.max(1, Math.min(maxLevel, level));
    var tags =
      '<span class="tag tag-el" style="--tag-color:' + escapeHtml(elColor) + '">' +
        escapeHtml((el.emoji || '') + ' ' + (el.name || elId)) +
      '</span>' +
      '<span class="tag tag-rar" style="--tag-color:' + escapeHtml(rarColor) + '">' +
        escapeHtml(rarId + ' · ' + (rar.name || rarId)) +
      '</span>' +
      (card.isEx ? '<span class="tag tag-ex">EX · 2포인트</span>' : '') +
      (card.kind === 'supporter' ? '<span class="tag tag-kind">서포터</span>' : '') +
      (card.kind === 'item' ? '<span class="tag tag-kind">아이템</span>' : '');

    var badges =
      '<span class="zoom-badge zoom-level">Lv.<b>' + escapeHtml(String(level)) + '</b>' +
        (level >= maxLevel ? ' <em>MAX</em>' : '') +
      '</span>' +
      '<span class="zoom-badge">보유 <b>×' + escapeHtml(String(count)) + '</b></span>' +
      (isMonster && stats.hp != null
        ? '<span class="zoom-badge zoom-hp"><span aria-hidden="true">️</span> HP <b>' + escapeHtml(fmtNum(stats.hp)) + '</b></span>'
        : '');

    var descHtml = card.desc ? '<p class="zoom-desc">' + escapeHtml(card.desc) + '</p>' : '';
    var effectHtml = '';
    if (card.effectText) {
      effectHtml =
        '<div class="zoom-effect">' +
          '<span class="zoom-effect-label">' + (card.kind === 'supporter' ? '서포터 효과' : card.kind === 'item' ? '아이템 효과' : '효과') + '</span>' +
          '<p>' + escapeHtml(card.effectText) + '</p>' +
        '</div>';
    }

    var attacksHtml = isMonster ? renderAttacks(stats.attacks) : '';
    var upgradeBtn = (isMonster && count > 0)
      ? '<button type="button" class="btn btn-primary" data-zoom-action="upgrade"><span aria-hidden="true"></span> 강화하러 가기</button>'
      : '';

    return (
      '<div class="zoom-layout lv-' + levelClamped + ' el-' + escapeHtml(elId) + ' rarity-' + escapeHtml(rarId) + (card.isEx ? ' is-ex' : '') + '">' +
        '<div class="zoom-stage" id="zoom-stage">' +
          '<div class="zoom-tilt" id="zoom-tilt">' +
            '<div class="zoom-card-shell">' +
              '<div class="zoom-card-wrap">' + cardHTML + '</div>' +
              '<div class="zoom-glare" aria-hidden="true"></div>' +
              '<div class="zoom-sparkles" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>' +
            '</div>' +
          '</div>' +
          '<div class="zoom-tilt-hint" aria-hidden="true">카드를 움직여 홀로그램을 비춰 보세요 </div>' +
        '</div>' +
        '<div class="zoom-info">' +
          '<div class="zoom-tags">' + tags + '</div>' +
          '<h2 class="zoom-name" id="card-modal-title">' + escapeHtml(card.name || '알 수 없는 카드') + '</h2>' +
          '<div class="zoom-badges">' + badges + '</div>' +
          descHtml +
          attacksHtml +
          effectHtml +
          '<div class="zoom-actions">' +
            upgradeBtn +
            '<button type="button" class="btn btn-ghost" data-zoom-action="close">닫기</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function resetCardTilt() {
    var stage = document.getElementById('zoom-stage');
    var tilt = document.getElementById('zoom-tilt');
    if (stage) stage.classList.remove('is-tilting');
    if (tilt) {
      tilt.style.setProperty('--rx', '0deg');
      tilt.style.setProperty('--ry', '0deg');
      tilt.style.setProperty('--mx', '50%');
      tilt.style.setProperty('--my', '50%');
      tilt.style.setProperty('--holo-angle', '120deg');
    }
  }

  function onCardPointerMove(e) {
    if (!cardModalOpen) return;
    var stage = document.getElementById('zoom-stage');
    var tilt = document.getElementById('zoom-tilt');
    if (!stage || !tilt) return;
    var rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    // 카드 주변(약간의 여백 포함) 안에서만 기울이고, 벗어나면 부드럽게 가운데로 돌아온다.
    var pad = 28;
    if (e.clientX < rect.left - pad || e.clientX > rect.right + pad ||
        e.clientY < rect.top - pad || e.clientY > rect.bottom + pad) {
      if (stage.classList.contains('is-tilting')) resetCardTilt();
      return;
    }

    var nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    var ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    nx = Math.max(-1, Math.min(1, nx));
    ny = Math.max(-1, Math.min(1, ny));

    var maxTilt = 14;
    var rx = (-ny * maxTilt).toFixed(2) + 'deg';
    var ry = (nx * maxTilt).toFixed(2) + 'deg';

    tilt.style.setProperty('--rx', rx);
    tilt.style.setProperty('--ry', ry);
    tilt.style.setProperty('--mx', ((nx + 1) * 50).toFixed(1) + '%');
    tilt.style.setProperty('--my', ((ny + 1) * 50).toFixed(1) + '%');
    tilt.style.setProperty('--holo-angle', (120 + nx * 70).toFixed(0) + 'deg');
    stage.classList.add('is-tilting');
  }

  function bindCardTilt() {
    var modal = document.getElementById('card-modal');
    if (!modal || cardTiltBound) return;
    cardTiltBound = true;
    modal.addEventListener('pointermove', onCardPointerMove, { passive: true });
    modal.addEventListener('pointerleave', resetCardTilt, { passive: true });
    modal.addEventListener('pointercancel', resetCardTilt, { passive: true });
    modal.addEventListener('pointerup', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') resetCardTilt();
    }, { passive: true });
  }

  function openCardModal(cardId) {
    var modal = document.getElementById('card-modal');
    var content = document.getElementById('card-modal-content');
    if (!modal || !content) return;
    var card = findCard(cardId);
    if (!card) {
      toast('카드 정보를 찾을 수 없어요.', 'error');
      return;
    }

    var id = card.id != null ? card.id : cardId;
    var progress = getCardProgress(id);
    var stats = getBoostedStats(card);
    currentZoomCardId = id;

    content.innerHTML = buildCardModalHTML(card, progress, stats);

    if (!cardModalOpen) {
      cardReturnFocus = document.activeElement;
      cardModalOpen = true;
      modal.hidden = false;
      modal.classList.add('is-open');
      lockScroll();
    }
    resetCardTilt();
    bindCardTilt();
    focusEl(document.getElementById('card-modal-close'));
  }

  function closeCardModal() {
    var modal = document.getElementById('card-modal');
    if (!modal || !cardModalOpen) return;
    cardModalOpen = false;
    currentZoomCardId = null;
    modal.classList.remove('is-open');
    modal.hidden = true;
    resetCardTilt();
    lockScroll();
    focusEl(cardReturnFocus);
    cardReturnFocus = null;
  }

  function goUpgradeFromCard() {
    var cardId = currentZoomCardId;
    safePlay('tap');
    closeCardModal();
    switchTab('upgrade');
    if (cardId == null) return;
    // 강화 탭이 카드 선택 훅을 제공하면 그 카드를 바로 선택해 준다.
    try {
      var upg = window.GameTabs && window.GameTabs.upgrade;
      if (upg) {
        if (typeof upg.focusCard === 'function') upg.focusCard(cardId);
        else if (typeof upg.selectCard === 'function') upg.selectCard(cardId);
        else if (typeof upg.setSelected === 'function') upg.setSelected(cardId);
      }
    } catch (e) {}
  }

  /* ── 탭 전환 & 렌더 ───────────────────────────── */

  function renderTabFallback(main, name, message, isError) {
    var meta = TAB_META[name] || { label: name, icon: '' };
    main.classList.remove('tab-fade');
    main.innerHTML =
      '<section class="tab-fallback' + (isError ? ' is-error' : '') + '" role="status" aria-live="polite">' +
        '<div class="tab-fallback-ico" aria-hidden="true">' + meta.icon + '</div>' +
        '<h2 class="tab-fallback-title">' + escapeHtml(meta.label) + ' 화면</h2>' +
        '<p class="tab-fallback-msg">' + escapeHtml(message) + '</p>' +
        '<button type="button" class="btn btn-primary tab-fallback-retry" data-retry-tab="' + escapeHtml(name) + '">다시 시도</button>' +
      '</section>';
  }

  function renderActiveTab(main, name) {
    var mod = null;
    try {
      mod = window.GameTabs && window.GameTabs[name];
    } catch (e) { mod = null; }

    if (mod && typeof mod.render === 'function') {
      try {
        main.innerHTML = '';
        main.classList.remove('has-fallback');
        mod.render(main);
        main.classList.remove('tab-fade');
        void main.offsetWidth;
        main.classList.add('tab-fade');
        return true;
      } catch (err) {
        if (window.console && console.error) {
          console.error('[엘레멘트 포켓] "' + name + '" 탭을 그리는 중 오류:', err);
        }
        main.classList.add('has-fallback');
        renderTabFallback(main, name, '화면을 그리는 중 문제가 생겼어요. 다시 시도해 주세요.', true);
        return false;
      }
    }

    main.classList.add('has-fallback');
    renderTabFallback(main, name, '화면을 준비하고 있어요… 잠시만 기다려 주세요.', false);

    // 모듈이 조금 늦게 준비되는 경우를 위해 한 번 더 확인한다.
    window.setTimeout(function () {
      if (activeTab !== name) return;
      var late = window.GameTabs && window.GameTabs[name];
      var m = document.getElementById('main');
      if (m && late && typeof late.render === 'function' && !cardModalOpen) {
        renderActiveTab(m, name);
      }
    }, 700);
    return false;
  }

  function bgmForTab(tabName) {
    if (tabName === 'battle') return 'battle';
    if (tabName === 'gacha') return 'gacha';
    if (tabName === 'deck' || tabName === 'upgrade') return 'deck';
    if (tabName === 'dex') return 'dex';
    return 'lobby';
  }

  function switchTab(tabName, opts) {
    opts = opts || {};
    var name = TABS.indexOf(tabName) >= 0 ? tabName : 'gacha';
    activeTab = name;
    try { sessionStorage.setItem(STORAGE_TAB_KEY, name); } catch (e) {}
    try {
      if (window.GameAudio && typeof window.GameAudio.playBgm === 'function') {
        var lobEl = document.getElementById('ep-lobby');
        if (!lobEl || lobEl.hidden || lobEl.classList.contains('is-hide')) {
          window.GameAudio.playBgm(bgmForTab(name));
        }
      }
    } catch (e) {}

    var btns = document.querySelectorAll('#bottom-nav [data-tab]');
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute('data-tab') === name;
      btns[i].classList.toggle('is-active', on);
      btns[i].setAttribute('aria-selected', on ? 'true' : 'false');
      btns[i].tabIndex = on ? 0 : -1;
    }

    var main = document.getElementById('main');
    if (!main) return;
    main.setAttribute('data-tab', name);

    renderActiveTab(main, name);
    refreshHeader();

    if (!opts.keepScroll) {
      try { window.scrollTo(0, 0); } catch (e) {}
    }
  }

  /* ── 이벤트 바인딩 ────────────────────────────── */

  function trapFocus(e, modal) {
    if (!modal) return;
    var nodes = modal.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
    var list = [];
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.offsetParent !== null || el === document.activeElement) list.push(el);
    }
    if (!list.length) { e.preventDefault(); return; }
    var first = list[0];
    var last = list[list.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first || !modal.contains(document.activeElement)) {
        e.preventDefault();
        focusEl(last);
      }
    } else {
      if (document.activeElement === last || !modal.contains(document.activeElement)) {
        e.preventDefault();
        focusEl(first);
      }
    }
  }

  function onDocumentKeydown(e) {
    if (e.key === 'Escape') {
      if (cardModalOpen) { e.preventDefault(); closeCardModal(); return; }
      if (missionsOpen) { e.preventDefault(); closeMissionsModal(); return; }
      if (updatesOpen) { e.preventDefault(); closeUpdatesModal(); return; }
    }
    if (e.key === 'Tab') {
      if (cardModalOpen) trapFocus(e, document.getElementById('card-modal'));
      else if (missionsOpen) trapFocus(e, document.getElementById('missions-modal'));
      else if (updatesOpen) trapFocus(e, document.getElementById('updates-modal'));
    }
  }

  function bindUI() {
    // 하단 내비게이션
    var nav = document.getElementById('bottom-nav');
    if (nav) {
      nav.addEventListener('click', function (e) {
        var btn = e.target.closest ? e.target.closest('[data-tab]') : null;
        if (!btn) return;
        var tab = btn.getAttribute('data-tab');
        if (tab === activeTab) { safePlay('tap'); return; }
        safePlay('tap');
        switchTab(tab);
      });
      nav.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        var idx = TABS.indexOf(activeTab);
        if (idx < 0) return;
        e.preventDefault();
        var nextIdx = (idx + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length;
        var nextTab = TABS[nextIdx];
        safePlay('tap');
        switchTab(nextTab);
        var nextBtn = nav.querySelector('[data-tab="' + nextTab + '"]');
        focusEl(nextBtn);
      });
    }

    // 헤더 버튼
    var lobbyBtn = document.getElementById('btn-lobby');
    if (lobbyBtn) {
      lobbyBtn.addEventListener('click', function () {
        safePlay('tap');
        openLobby();
      });
    }
    var updatesBtn = document.getElementById('btn-updates');
    if (updatesBtn) {
      updatesBtn.addEventListener('click', function () {
        safePlay('tap');
        openUpdatesModal();
      });
    }
    var missionsBtn = document.getElementById('btn-missions');
    if (missionsBtn) {
      missionsBtn.addEventListener('click', function () {
        safePlay('tap');
        openMissionsModal();
      });
    }
    var muteBtn = document.getElementById('btn-mute');
    if (muteBtn) {
      muteBtn.addEventListener('click', handleMuteToggle);
    }

    // 메인 컨텐츠: 재시도 버튼 위임
    var main = document.getElementById('main');
    if (main) {
      main.addEventListener('click', function (e) {
        var retry = e.target.closest ? e.target.closest('[data-retry-tab]') : null;
        if (!retry) return;
        safePlay('tap');
        var t = retry.getAttribute('data-retry-tab');
        if (TABS.indexOf(t) >= 0) renderActiveTab(main, t);
      });
    }

    // 로비 화면 버튼
    var lobbyEl = document.getElementById('ep-lobby');
    if (lobbyEl) {
      updateLobbyBgmBtn();
      startLobbyTips();
      lobbyEl.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('#lobby-btn-bgm')) {
          var bgmOff = false;
          try {
            if (window.GameAudio && typeof window.GameAudio.toggleBgmMute === 'function') {
              bgmOff = !!window.GameAudio.toggleBgmMute();
            }
          } catch (err) {}
          updateLobbyBgmBtn();
          toast(bgmOff ? '배경음악을 껐어요.' : '배경음악을 켰어요.', 'info');
          return;
        }
        if (e.target.closest && e.target.closest('#ep-lobby-tip')) {
          safePlay('tip');
          showLobbyTip(true);
          startLobbyTips();
          return;
        }
        var goBtn = e.target.closest ? e.target.closest('[data-lobby-go]') : null;
        if (goBtn) {
          safePlay('whoosh');
          var targetTab = goBtn.getAttribute('data-lobby-go');
          closeLobby();
          if (TABS.indexOf(targetTab) >= 0) switchTab(targetTab);
          try {
            if (window.GameAudio && typeof window.GameAudio.playBgm === 'function') {
              window.GameAudio.playBgm(bgmForTab(targetTab));
            }
          } catch (err) {}
          return;
        }
        if (e.target.closest && e.target.closest('#lobby-btn-updates')) {
          safePlay('tap');
          openUpdatesModal();
          return;
        }
        if (e.target.closest && e.target.closest('#lobby-btn-missions')) {
          safePlay('tap');
          openMissionsModal();
          return;
        }
        if (e.target.closest && e.target.closest('#lobby-btn-multi')) {
          safePlay('tap');
          closeLobby();
          switchTab('battle');
          window.setTimeout(function () {
            var pvpBtn = document.getElementById('btn-pvp') || document.querySelector('[data-battle-mode="multi"], .pvp-open-btn');
            if (pvpBtn && typeof pvpBtn.click === 'function') pvpBtn.click();
            else if (window.PvP && typeof window.PvP.open === 'function') window.PvP.open();
          }, 80);
        }
      });
    }

    // 업데이트 정보 모달
    var updatesModal = document.getElementById('updates-modal');
    if (updatesModal) {
      updatesModal.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('[data-updates-close]')) {
          safePlay('tap');
          closeUpdatesModal();
        }
      });
    }

    // 일일 미션 모달
    var missionsModal = document.getElementById('missions-modal');
    if (missionsModal) {
      missionsModal.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('[data-missions-close]')) {
          safePlay('tap');
          closeMissionsModal();
          return;
        }
        var claimBtn = e.target.closest ? e.target.closest('[data-claim]') : null;
        if (claimBtn && !claimBtn.disabled) {
          e.preventDefault();
          claimBtn.disabled = true; // 빠른 두 번 탭 중복 수령 방지
          claimMission(claimBtn.getAttribute('data-claim'));
        }
      });
    }

    // 카드 확대 모달
    var cardModal = document.getElementById('card-modal');
    if (cardModal) {
      cardModal.addEventListener('click', function (e) {
        var actionEl = e.target.closest ? e.target.closest('[data-zoom-action]') : null;
        if (actionEl) {
          var act = actionEl.getAttribute('data-zoom-action');
          if (act === 'upgrade') { goUpgradeFromCard(); return; }
          if (act === 'close') { safePlay('tap'); closeCardModal(); return; }
        }
        if (e.target.closest && e.target.closest('[data-card-close], #card-modal-close')) {
          safePlay('tap');
          closeCardModal();
        }
      });
    }

    document.addEventListener('keydown', onDocumentKeydown);
  }

  /* ── 초기화 ───────────────────────────────────── */

  function init() {
    if (initialized) return;
    initialized = true;

    try {
      if (window.GameState && typeof window.GameState.init === 'function') {
        window.GameState.init();
      }
    } catch (e) {
      if (window.console && console.error) console.error('[엘레멘트 포켓] GameState.init 오류:', e);
    }

    try {
      if (window.GameState && typeof window.GameState.onChange === 'function') {
        window.GameState.onChange(function () { refreshHeader(); });
      }
    } catch (e) {}

    bindUI();
    bindCardTilt();
    updateMuteButton();

    var savedTab = null;
    try { savedTab = sessionStorage.getItem(STORAGE_TAB_KEY); } catch (e) {}
    if (TABS.indexOf(savedTab) < 0) savedTab = 'gacha';

    switchTab(savedTab);
    refreshHeader();
    document.documentElement.classList.add('app-ready');
  }

  /* ── 업데이트 정보(패치 노트) ────────────────── */

  var PATCH_NOTES = [
    {
      version: 'v1.7',
      date: '2027.01.01',
      badge: 'v1.7 최신',
      featured: true,
      title: 'v1.7 대형 업데이트 — 544종 확장 · 통합 검색 · AI 덱 리뉴얼 · 덱 자동 완성 · 재도전/전적 · 새 얼굴·음성 · 홀로그램',
      summary: '해피 뉴 이어! v1.7 업데이트 총정리! 신규 둥켓몬 220종으로 544종이 되었고, 상점·도감은 속성·진화·등급·EX·v1.7 태그까지 통합 검색돼요. AI 상대 6명의 덱에는 속성에 맞는 v1.7 신카드가 진화 체인째 들어갔고, 덱 편집에는 속성 1클릭 자동 완성, 저장 슬롯에는 대표 카드 썸네일·이름 변경·삭제가 붙었어요. 결과 화면엔 같은 덱으로 재도전 버튼과 AI별 승/패 배지, 기습 광고·고문기구에는 새 얼굴 사진 4종과 거만 고2 AI 음성 10종, 카드 상세에는 UR·EX·CROWN 3D 홀로그램 틸트, 165/219 빙하용둥은 히드라둥으로 이름을 바꿨어요.',
      items: [
        {
          heading: '1. AI 배틀 로비 상단 압축 · 상대 → 덱 선택 모달 개편',
          desc: 'AI 배지 · 전적 · 연승 · 최고연승을 상단 헤더(#topbar) 우측 빈 공간에 깔끔하게 올려 배치하고(배틀 탭에서만 표시), 멀티 버튼은 AI 배틀 제목 줄 맨 오른쪽에 중간 크기로 배치했어요. 또한 도전할 상대를 먼저 누르면 해당 상대 정보와 함께 현재 덱·저장된 덱 슬롯 선택·덱 편집·배틀 시작 버튼이 한 번에 뜨는 모달로 바뀌었어요.'
        },
        {
          heading: '2. 신규 둥켓몬 220종 대확장 (11속성 × 20종 · 총 544종 · 크라운 제외)',
          desc: '불·물·풀·번개·어둠·초능력·격투·강철·드래곤·페어리·무색 전 11속성에 신규 둥켓몬을 속성별 20종씩 총 220종(325~544/544) 추가했어요. 이번 확장팩에는 크라운(CROWN) 등급 없이 C·R·SR·UR(EX)만 넣었고, 새 얼굴 사진 4종을 55장의 2×2 아틀라스 시트에 고루 합성해 220종 모두 개성 있는 얼굴로 등장해요.'
        },
        {
          heading: '3. 상점 · 도감 통합 태그 검색 강화 (544종 전체)',
          desc: '상점과 도감 검색창에서 카드 이름·번호뿐 아니라 속성(불/물/풀/fire 등 한글·영문), 진화 단계(기본/1진/2진/진화), EX·등급(C/R/SR/UR/CROWN), 신규 v1.7(1.7·신규·확장), 세트 번호(325, 325/544 등)를 공백으로 조합해 검색할 수 있어요. 검색창 안내 문구도 새 방식에 맞게 바꿨고, 상점의 격투 속성 한글 표시 누락도 함께 고쳤어요.'
        },
        {
          heading: '4. AI 배틀 상대 덱 리뉴얼 — 속성별 v1.7 신카드 투입',
          desc: 'AI 상대 6명 모두의 덱을 새로 짰어요. 상대 속성에 맞는 v1.7 신규 카드를 13~14장씩 진화 체인(기본 → 1진화 → 2진화)이 끊기지 않게 넣고 트레이너로 20장을 맞췄어요. 난이도별로 입문·초급은 C·R, 중급은 SR, 고급은 EX 1장, 챔피언급은 EX 2장까지 나와요.'
        },
        {
          heading: '5. 덱 편집 1클릭 자동 완성 (속성 선택)',
          desc: '덱 편집 화면에 속성 선택 바가 생겼어요. 전체 또는 11개 속성 중 하나를 고르고 "자동 완성"을 누르면 보유 카드만으로 기본/1진화/2진화/EX 밸런스를 맞춰 20장 덱을 바로 만들어 주고, 부족한 칸은 무색·트레이너로 채워요. 완성된 덱은 자동 저장되고 토스트로 구성(기본·1진화·2진화·트레이너·EX 장수)을 알려 줘요.'
        },
        {
          heading: '6. 저장 덱 슬롯 미리보기 · 이름 변경 · 삭제',
          desc: '덱 편집 화면과 AI 상대를 고른 뒤 뜨는 덱 선택 창 모두에서 저장된 슬롯마다 대표 카드 썸네일·커스텀 이름·장수를 보여 줘요. 각 슬롯에서 이름을 바로 바꾸거나(최대 20자) 삭제할 수 있고, 삭제는 "정말 삭제할까요?" 확인을 한 번 더 거쳐요. 모든 변경은 기기에 바로 저장돼요.'
        },
        {
          heading: '7. 같은 덱으로 재도전 + AI 상대별 승/패 전적',
          desc: '배틀 결과 화면에 큰 "같은 덱으로 재도전" 버튼을 추가해 직전 상대와 직전에 쓴 그 덱 그대로 바로 한 판 더 붙을 수 있어요. 또 AI 상대별 승/패를 기기에 저장해 로비 상대 카드마다 N승 M패 배지로 보여 주고, 결과 화면에도 그 상대 전적을 표시해요.'
        },
        {
          heading: '8. 기습 광고 · 고문기구에 새 얼굴 사진 4종 추가',
          desc: '새 얼굴 사진 4종(v1.7 신상 각도 · 근엄 정면 · 레전드 포효 · 상큼 미소)을 기습 거만 팝업 광고 사진 목록에 넣었어요. 고문기구(찰싹 클리커)에서도 얼굴 바꾸기 버튼으로 기존 얼굴과 새 얼굴 4종을 무작위로 돌려 쓸 수 있어요. 새 얼굴 4종은 정사각형 크롭(.is-square)으로 표시되고, 찰싹 보상은 그대로 +5코인·5초 쿨타임·크리티컬 없음!'
        },
        {
          heading: '9. 거만 고2 AI 음성 훈수 10종 추가 (smug_41~50 · Puck)',
          desc: '새해 인사, 544종 확장, v1.7 신카드, 새 얼굴 4종, EX 뽑기, 덱 자동 완성, 고문기구까지 다루는 거만한 고2 AI 목소리 10종을 추가했어요. 기습 광고 훈수 멘트도 새 음성과 같은 문구로 함께 늘었어요.'
        },
        {
          heading: '10. 카드 상세 3D 홀로그램 틸트 (UR · EX · CROWN)',
          desc: 'UR·EX·CROWN 카드를 크게 볼 때 포인터나 터치로 움직이면 카드가 부드럽게 3D로 기울고, 그 각도에 맞춰 홀로그램 반사광이 따라 흐르다가 손을 떼면 제자리로 돌아와요. 상점 크게 보기와 도감 카드 상세 모두 적용되며, 기기에서 "동작 줄이기"를 켰거나 경량 모드를 켜면 자동으로 꺼져요.'
        },
        {
          heading: '11. 165/219 "빙하용둥" → "히드라둥" 이름 변경',
          desc: '드래곤 속성 165/219 카드의 이름이 빙하용둥에서 히드라둥으로 바뀌었어요. 카드 ID(v12_dragon_06)는 그대로라 보유 카드·덱·도감 기록은 아무 영향 없이 이어져요.'
        },
        {
          heading: '12. 다단 진화 단계 · CROWN 정렬 · 11속성 라벨 버그 수정',
          desc: '덱 편성과 배틀에서 stage2·화폐둥 다단 진화(2~9진화) 카드가 모두 "1진화"로 잘못 표시되던 stageOf() 버그를 바로잡았어요. 또한 덱 편성 및 덱 슬롯·도감 요약 화면에서 누락됐던 CROWN 등급 정렬·표시와 6속성(어둠·초능력·격투·강철·드래곤·페어리) 라벨·정렬 순서도 빠짐없이 채워 넣었어요.'
        }
      ]
    },
    {
      version: 'v1.6',
      date: '2026.12.30',
      badge: 'v1.6',
      featured: false,
      title: 'v1.6 최종 마무리! 상점 · 카둥 재화 · 상단 바 잘림 수정 및 접기 토글 · 찰싹 사운드 업그레이드 + 13종 대규모 업그레이드',
      summary: 'v1.6 최종 마무리 업데이트! v1.6 시작 이후 모든 변경을 한눈에 정리했어요. 상점·카둥, 상단 바 잘림 수정·접기 토글, 찰싹 효과음, 팩 버그 수정, 화폐둥 10종 동전·지폐 얼굴 합성, 다단 진화·1턴 1회 제한, 중앙 모달, 화폐둥·크라운 가림 버그 수정, 첫 핸드·첫 턴 진화 룰, 로비 설정 창 개편, 크라운 뽑기 버그 수정(0.05%), 도감 EX·일반 필터, 도감 필터 접기 토글, 가루 화폐 제거(19종)에 이어, 이번 최종 업데이트로 배틀 승패 연출·화면 플래시, 카드 3D 틸트·무지빛 홀로그램, 덱 원클릭 추천, 오늘의 숙제, 도감 미보유만 필터, 고문기구 무기·콤보·크리티컬, 정태겸 AI 상황별 훈수, 광고 하루 안 보기 권, 명예의 전당, 상점 정렬·구매 내역·CROWN 미리보기, 중복 카드 환전, 7일 출석 보드 리뉴얼, 가루 잔재 청소(13종)까지 합쳐 총 32종이 담긴 v1.6 최종 버전이에요.',
      items: [
        {
          heading: '1. 로비 상점 시스템 추가 (CROWN 제외 전 319종 확정 구매)',
          desc: '로비 강화 · 덱 · 도감 · 상점 4등분 줄에 상점 버튼을 추가했어요. 등급 탭(전체/C/R/SR/UR/CROWN), 이름·번호 검색, 미보유만 보기를 지원하며 CROWN 5종을 제외한 모든 카드(몬스터·서포터·아이템 포함)를 코인 또는 카둥으로 확정 구매할 수 있어요. (C: 5,000코인/100카둥 · R: 20,000코인/400카둥 · SR: 100,000코인/2,000카둥 · UR: 500,000코인/10,000카둥 · CROWN: 구매 불가)'
        },
        {
          heading: '2. 신규 재화 카둥 도입 (1팩 = +1 카둥 · 10연속 = +10)',
          desc: '카드팩을 1팩 열 때마다 카둥이 +1씩(10연속 뽑기 시 +10) 자동 적립되며, 로비 상단 재화 칸(코인 · 티켓 · 카둥)과 상점 지갑에서 실시간 보유량을 확인할 수 있어요.'
        },
        {
          heading: '3. 타이틀 · 로비 버전 배지 v1.6 전환',
          desc: '첫 화면 포스터 우측 하단과 로비 헤더의 버전 배지를 v1.6으로 갱신했어요.'
        },
        {
          heading: '4. 상점 카드 썸네일 전 324장 정상 표시 수정',
          desc: '아틀라스 시트 기반 카드(둥불티강아지·둥재고양이 등) 이미지가 깨지던 문제를 CardArt.renderArtwork() 연동으로 수정해 전 324종 카드가 선명하게 보이도록 고쳤어요.'
        },
        {
          heading: '5. 가챠 · 배틀 · 덱 등 상단 바(#topbar) 잘림 · 넘침 수정',
          desc: '안드로이드 상태바 안전 영역(env(safe-area-inset-top)) 여유를 확보하고, 우측 버튼 줄을 가로 줄바꿈 허용 + overflow-x: hidden으로 개편해 화면 위쪽이 잘리지 않게 고쳤어요.'
        },
        {
          heading: '6. 가챠 탭 카둥 안내 · 실시간 보유량 배너 추가',
          desc: '가챠(뽑기) 탭 상단에 보유 카둥 개수, 1팩 = +1 카둥(10연속 +10) 안내 문구, 상점 바로가기 버튼을 포함한 전용 배너를 추가했어요.'
        },
        {
          heading: '7. 상단 바 메뉴 접기/펼치기 토글 추가 (로비 버튼 항상 고정)',
          desc: '가챠 · 배틀 · 덱 등에서 로비 버튼은 항상 고정으로 남기고, 옆의 메뉴 ▾ / 접기 ▴ 버튼으로 업데이트 · 도전과제 · 효과음 · 프로필 · 제보 버튼을 접고 펼 수 있어요. (기본 접힘 · 상태 자동 기억)'
        },
        {
          heading: '8. 고문기구 찰싹! 효과음 3중 레이어 업그레이드',
          desc: '날카로운 손바닥 스냅 + 볼 크랙 + 통통한 저음 임팩트 3중 레이어로 효과음을 훨씬 찰지게 키우고, 모바일 첫 터치에서도 소리가 빠지지 않게 AudioContext.resume() 후 재생하도록 보강했어요.'
        },
        {
          heading: '9. 가챠 팩 개봉 안 됨 버그 긴급 수정',
          desc: '카둥 배너가 .gacha-wrap 바깥에 붙어 isActiveRoot() 검사가 실패하던 문제를 배너 내부 이동과 querySelector(.gacha-wrap) 보강으로 해결해, 1팩/10연속 개봉과 카둥 실시간 적립이 정상 동작하도록 고쳤어요.'
        },
        {
          heading: '10. 화폐둥 10종(일둥~오만둥 EX) 전체 일러스트 AI 리뉴얼',
          desc: '화폐둥 시리즈 10장 전부를 실제 동전 6종(1~500원)·지폐 4종(천~오만원권) 패러디 디자인에 정태겸 님 얼굴을 직접 합성한 TCG 일러스트로 교체하고, 프로필·기습 광고·카드·배틀 이미지까지 모두 반영했어요.'
        },
        {
          heading: '11. 배틀 화폐둥 다단 진화 버그 수정 · 1턴 1회 진화 제한',
          desc: '기존에 1진화까지만 허용하던 진화 검사를 다단 진화(일둥→오둥→…→만둥→오만둥 EX)까지 모두 지원하도록 고쳤고, 한 턴에 한 번만 진화할 수 있는 룰(플레이어·AI 공통)을 적용했어요.'
        },
        {
          heading: '12. 배틀 선봉 · 교체 선택 팝업 창 모달화',
          desc: '선봉/다음 둥켓몬 선택 화면이 보드 아래에 밀려 보이던 문제를 fixed 중앙 팝업 창(.btl-overlay)으로 고쳐 화면 한가운데서 깔끔하게 고를 수 있게 했어요.'
        },
        {
          heading: '13. 배틀에서 화폐둥 · 크라운 카드 안 보이던 버그 수정',
          desc: '배틀 손패·필드에서 숨겨진 대체 SVG(tcg-art-fallback)가 실제 카드 이미지를 덮어 가리던 CSS 버그를 고쳐 화폐둥·크라운·개별 이미지 카드가 모두 선명하게 보이도록 수정했어요.'
        },
        {
          heading: '14. 배틀 첫 패 · 선봉 · 진화 룰 4종 완벽 적용',
          desc: '첫 지급 핸드에 기본 카드 최소 1장 100% 보장, 선봉 선택 시 진화 카드 배치 차단, 선공·후공 모두 각자 첫 턴에는 진화 불가, 한 턴에 한 번만 진화 가능하도록(플레이어·AI 공통) 룰을 보강했어요.'
        },
        {
          heading: '15. 로비 상단 바 정리 · 로그인 줄 옆 설정 버튼 & 설정 창 추가',
          desc: '상단 바의 경량·브금 버튼을 빼고 업데이트·도전과제 2개로 깔끔하게 정리했으며, 로그인 버튼 오른쪽 끝에 같은 높이의 설정 버튼을 달아 팝업 창 안에서 경량 모드·배경음악(브금)을 ON/OFF 할 수 있게 했어요.'
        },
        {
          heading: '16. 뽑기에서 CROWN(크라운) 등급 안 뽑히던 버그 수정 · 확률 0.05% 상향',
          desc: '실제 팩 추첨 함수(state.js rollRarity)의 등급 목록에서 CROWN이 빠져 있던 버그를 수정하고, 등장 확률을 0.01%에서 0.05%(평균 400팩에 1장)로 상향했어요.'
        },
        {
          heading: '17. 도감 EX · 일반 구분 필터 추가',
          desc: '도감 상단 즐겨찾기 줄에 전체 / 일반 / EX 필터 칩을 추가해 EX 카드와 일반 카드를 바로 나눠 볼 수 있어요. 속성·등급·즐겨찾기·검색 필터와 함께 조합해 쓸 수 있어요.'
        },
        {
          heading: '18. 도감 필터 창 접기 / 펼치기 버튼 추가',
          desc: 'EX·속성·등급 필터 줄 전체를 한 번에 접거나 펼칠 수 있는 필터 접기 ▴ / 필터 펼치기 ▾ 버튼을 추가했어요. 접어 두어도 적용된 필터 개수가 배지로 표시되며 상태가 자동 기억돼요.'
        },
        {
          heading: '19. 가루(강화 가루) 화폐 완전 삭제',
          desc: '로비·상단 바·강화 탭·팩 개봉 결과·배틀 보상·도감 보상·출석 보상·도전과제·로비 말풍선까지 가루 화폐 표시와 항목을 전부 삭제해 코인·티켓·카둥 3종 재화로 완전히 정리했어요.'
        },
        {
          heading: '20. 배틀 승리 · 패배 연출 업그레이드 (+ 큰 데미지 · 약점 · 기절 화면 플래시)',
          desc: '승리하면 황금 플래시와 폭죽 컨페티가 터지고, 패배하면 붉은 비네트와 함께 결과 화면이 흔들려요. 큰 데미지 · 약점 공격 · 기절 순간에는 전용 색상의 짧은 화면 플래시가 번쩍여 전투 손맛이 살아납니다.'
        },
        {
          heading: '21. 카드 상세 3D 틸트 + SR · UR · CROWN 무지빛 홀로그램 글레어',
          desc: '카드 상세 창에서 포인터를 움직이면 카드가 3D로 기울고 반사광이 따라 움직여요. SR · UR · EX 카드는 무지빛 홀로그램이 흐르고, CROWN 카드는 금빛 광채와 반짝임까지 더 화려하게 연출돼요.'
        },
        {
          heading: '22. 덱 원클릭 추천 덱 자동 완성 (속성 6종 + 화폐둥)',
          desc: '덱 화면에 불 · 물 · 풀 · 번개 · 어둠 · 초능력 + 화폐둥 7종 추천 버튼 바를 추가했어요. 누르면 보유 카드만으로 20장 덱을 자동 완성하고, 기본 몬스터(얼굴 합성 카드) 최소 1장을 100% 보장해요.'
        },
        {
          heading: '23. 오늘의 숙제(일일 미션 3종) 추가 — 매일 자정 리셋 · 보상은 코인 + 티켓만',
          desc: '카드팩 1회 개봉 · 배틀 1판 플레이 · 고문기구 3회 찰싹 3가지 숙제가 로컬 날짜 기준 매일 자정에 새로 열려요. 로비 하단 ‘오늘의 숙제’ 버튼이나 설정 창에서 열 수 있고, 완료하면 코인과 티켓만 보상으로 받아요. (카둥은 지급되지 않아요)'
        },
        {
          heading: '24. 도감 ‘미보유만’ 필터 추가',
          desc: '도감의 즐겨찾기 · EX 필터 줄에 미보유만 칩을 추가했어요. 아직 못 모은 카드만 모아 보고 남은 수를 바로 확인할 수 있으며, 필터 적용 개수 배지와 필터 초기화에도 함께 연동돼요.'
        },
        {
          heading: '25. 고문기구 업그레이드 — 무기 선택 · 콤보 배지',
          desc: '맨손 👋 · 슬리퍼 🩴 · 부채 🪭 · 뿅망치 🔨 4종 무기를 골라 타격 문구와 이펙트가 달라지고, 연속으로 때리면 🔥 콤보 배지가 터져요. 보상은 항상 +5 코인(크리티컬 제거), 5초 쿨타임과 3중 찰싹 효과음은 그대로 유지해요.'
        },
        {
          heading: '26. 정태겸 AI 음성 훈수 — 배틀 패배 · CROWN 성공 전용 대사 추가',
          desc: '배틀에 지면 거만 고2 AI가 패배 전용 훈수 4종을, 황금 CROWN 카드를 뽑으면 감탄 훈수 4종을 텍스트 팝업과 전용 음성(새 녹음 8종 · Puck 목소리)으로 들려줘요.'
        },
        {
          heading: '27. 상점 ‘광고 하루 안 보기 권’ 판매 (10,000 코인)',
          desc: '상점에 🛑 광고 안 보기 탭을 추가했어요. 10,000 코인으로 구매하면 오늘 자정까지 1분마다 뜨던 기습 얼굴 광고 팝업이 차단되고, 적용 중에는 남은 시간이 실시간으로 표시돼요.'
        },
        {
          heading: '28. 명예의 전당(기록 보드) 추가',
          desc: '보유 고유 카드 수 · CROWN 보유 수 · 총 배틀 승패와 승률 · 최고 연승 · 고문기구 누적 타격 수와 최고 콤보 · 최고 강화 레벨 카드 · 획득 코인을 한눈에 보여 주는 명예의 전당을 로비 하단과 설정 창에서 열 수 있어요. 모은 기록에 따라 트레이너 칭호도 바뀌어요.'
        },
        {
          heading: '29. 상점 UI 업그레이드 — 정렬 · 구매 내역 · CROWN 크게 보기/뽐내기',
          desc: '상점에 정렬 드롭다운(희귀도순 · 번호순 · 미보유 우선 · 가격순)을 추가하고, 최근 구매 내역 20건을 로그로 남겨요. CROWN 카드는 썸네일이나 👑 크게 보기 버튼으로 뽐내기 미리보기 모달에서 크게 감상할 수 있어요.'
        },
        {
          heading: '30. 중복 카드 코인 환전(판매) 기능 추가',
          desc: '상점에 💱 중복 환전 탭을 추가했어요. 카드는 최소 1장 남기고 초과 보유분만 코인으로 환전할 수 있어요. (C: 100 · R: 400 · SR: 1,500 · UR: 5,000 코인 · CROWN은 실수 방지로 환전 잠금) 개별 1장 환전과 ‘1장 남기고 일괄 환전’ 버튼을 모두 지원해요.'
        },
        {
          heading: '31. 7일 출석 보드 UI 리뉴얼 — 카드형 캘린더 그리드 + 출석 완료 스탬프',
          desc: '7일 출석 보드를 카드형 캘린더 그리드로 다듬고, 이미 받은 날에는 빨간 ‘출석 완료’ 도장이 쾅 찍히는 스탬프 애니메이션을, 오늘 출석 대상에는 금빛 펄스 강조를 넣었어요. 출석 보상은 티켓 · 코인으로 표시돼요.'
        },
        {
          heading: '32. 코드 속 옛 가루(dust) 잔재 정리',
          desc: '강화 탭 오류 문구 · 팩 개봉 결과 · 도감/출석/배틀 보상 · 상점 재화 표시와 내부 주석까지 남아 있던 ‘강화 가루’ 문구와 불필요한 dust 처리를 정리했어요. 카드/기술 고유명사(별가루 · 꽃가루 · 비단가루 · 꿈가루 · 수정 가루 · 별가루픽시둥)는 그대로 보존했어요.'
        }
      ]
    },
    {
      version: 'v1.5',
      date: '2026.12.30',
      badge: '릴리즈',
      featured: false,
      title: '로비 정리 · 제보함 · 모바일 최적화 · 골드 크라운 5종(0.01%) · 개그 클리커 · 팩 500코인',
      summary: 'v1.5 공식 마감! 로비/상단 정리, 제보함, 모바일 렉 최적화, 상단 바 정렬, 배틀 시작 세리프 폰트, 0.01% 골드 크라운 5종(320~324/324), 개그 클리커, 팩 가격 500코인까지 총 9종이 담겼어요.',
      items: [
        {
          heading: '1. 로비 · 상단 헤더 버튼 정리',
          desc: '로비 하단의 멀티 방 바로가기 버튼과 상단 헤더의 멀티 · 저장 버튼을 제거하고, 배틀 부제를 싱글 AI 배틀로 깔끔하게 정리했어요.'
        },
        {
          heading: '2. 타이틀 · 로비 버전 배지 v1.5 전환',
          desc: '첫 화면 포스터 우측 하단과 로비 헤더의 버전 배지를 v1.5로 갱신했어요.'
        },
        {
          heading: '3. 버그 신고 · 아이디어 추천 제보함 추가',
          desc: '로비와 상단 헤더(제보/제안)에 제보함을 추가했어요. 분류 칩 선택, 버전·해상도 자동 첨부, GitHub 이슈 바로 등록, 기기 저장 & 복사, 내 제보 기록 탭을 지원해요.'
        },
        {
          heading: '4. 모바일 렉 대규모 최적화',
          desc: '카드 시트 70장(13.0MB→6.8MB, -48%)과 타이틀 이미지(360KB→193KB)를 경량화하고, 카드 그리드 content-visibility: auto · 이미지 지연/비동기 디코딩 · 저사양 경량 모드 자동 감지 및 로비 ON/OFF 토글(블러 41곳 · 그림자 완화)을 추가했어요.'
        },
        {
          heading: '5. 로비 상단 바 2줄 4등분 정렬 수정',
          desc: '경량 · 브금 · 업데이트 · 도전과제 버튼 4개가 좁은 폰에서 칸을 벗어나던 문제를 2줄 4등분 그리드 레이아웃으로 고치고 상단 바 블러도 함께 제거했어요.'
        },
        {
          heading: '6. 배틀 시작 버튼 고급 세리프 폰트 적용',
          desc: '배틀 시작 버튼의 둥근 글꼴을 타이틀·로비와 어울리는 명조 세리프(Noto Serif KR · Cinzel) 굵은 체와 금빛 테두리로 업그레이드했어요.'
        },
        {
          heading: '7. 골드 크라운 초희귀 5종 출시 (320~324/324 · 확률 0.01%)',
          desc: '황금 호일 배경의 초호화 풀아트 CROWN 등급 5종(홍련해황둥 · 뇌림성신둥 · 심연몽환둥 · 금강투신둥 · 성룡선약둥)을 추가했어요. 환상의 조화 팩에서는 5종 전부, 각 테마 팩에서는 전용 1종만 0.01% 확률로 등장하며 전원 Pocket 4종 기믹과 황금 홀로그램 테두리가 적용돼요.'
        },
        {
          heading: '8. 로비 하단 개그 클리커(고문기구) 미니게임 추가 (+5코인 · 쿨타임 5초)',
          desc: '로비 맨 아래 작은 고문기구 버튼을 누르면 웃는 얼굴 창이 뜨고, 탭할 때마다 만화 손이 휙 나와 찰싹! 흔들림·효과음·개그 대사와 함께 실제로 +5코인을 지급해요. 5초 쿨타임 카운트다운·연속 콤보·누적 코인도 저장돼요.'
        },
        {
          heading: '9. 카드팩 개봉 가격 500코인으로 조정',
          desc: '1팩 개봉 비용이 100코인에서 500코인으로 조정됐어요. 10연속 뽑기는 5,000코인으로 자동 연동돼요.'
        }
      ]
    },
    {
      version: 'v1.4',
      date: '2026.12.30',
      badge: '릴리즈',
      featured: false,
      title: '전 11속성 신규 둥켓몬 100종 확장 (총 319종) · 전원 Pocket 4종 기믹 & 얼굴 합성',
      summary: '불·물·풀·번개·어둠·초능력·격투·강철·드래곤·페어리·무색 전 11속성에 신규 둥켓몬 100종(220~319/319)을 추가했어요. 모든 신규 100마리에 정태겸 얼굴 합성과 Pocket 4종 기믹이 탑재돼 있어요.',
      items: [
        {
          heading: '1. 신규 둥켓몬 100종 대량 추가 (총 219 → 319종)',
          desc: '불 8 · 물 8 · 풀 8 · 번개 8 · 어둠 12 · 초능력 12 · 격투 8 · 강철 8 · 드래곤 12 · 페어리 8 · 무색 8종이 25장의 새 2×2 시트로 합류했어요. (C 32 · R 35 · SR 22 · UR/EX 11종)'
        },
        {
          heading: '2. 100마리 전원 정태겸 얼굴 합성 완료',
          desc: '새로 만든 25장의 모든 몬스터 칸에 웃는 안경 얼굴이 자연스럽게 들어가 있으며, 기존 카드 이름·ID 중복 없이 도감·덱·팩에서 바로 만나볼 수 있어요.'
        },
        {
          heading: '3. 100마리 전원 Pocket 4종 기믹 실전 탑재',
          desc: '신규 100종 모두 트래시 연계 · 에너지 부착(부스팅) · 벤치 보호/스플래시 · 기절 카운터를 공격 효과에 갖춰 실제 배틀에서 즉시 발동돼요.'
        },
        {
          heading: '4. 대규모 도전과제 223종 추가 (4개 탭 분류)',
          desc: '일일(3) · 수집(110) · 성장(65) · 배틀(45) 딱 4개 탭으로 깔끔하게 나눴어요. 상태 필터, 검색, 원터치 모두 받기를 지원해요.'
        },
        {
          heading: '5. 1분 기습 거만 얼굴 팝업 광고 + 30초 뒤 고2 AI 음성 훈수 32종',
          desc: '게임 시작 후 1분마다 얼굴 사진(24종)과 거만한 멘트(40종)가 광고창처럼 기습 등장하고, 광고가 뜬 뒤 30초 후마다 동일한 거만한 고2 남학생 목소리의 AI 음성 훈수(32종 MP3)가 재생돼요.'
        },
        {
          heading: '6. 포켓몬 TCG Pocket 실전 배틀 보드 & 룰 개편 (얼굴 플레이매트 유지)',
          desc: '세로형 Pocket 실전 보드로 개편했어요. 왼쪽 3포인트 보석 구슬 · 가운데 63:88 세로형 액티브 카드 · 뒤쪽 벤치 3칸 · 오른쪽 덱 더미/트래시/에너지 존(현재 구슬 + NEXT 미리보기) · 부채꼴 손패 트레이까지 얼굴 플레이매트(battle-mat.jpg)를 그대로 깔고 배치했어요. 선공 1턴 에너지·공격 제한 룰과 EX 2점 · 약점 +20 · 서포터 1회 · 후퇴 · 4종 기믹도 그대로 살아 있어요.'
        }
      ]
    },
    {
      version: 'v1.3',
      date: '2026.12.30',
      badge: '릴리즈',
      featured: false,
      title: '구글 계정 · 프로필 · 칭호 & 배틀 · 버그 대규모 개선',
      summary: '구글 로그인·프로필·12종 칭호 시스템부터 AI 배틀 스타디움 아레나 개편, 덱 슬롯 저장 및 상세보기 버그 수정까지 모든 v1.3 변경 사항을 담았어요.',
      items: [
        {
          heading: '1. 구글 계정 로그인 연동 & 프로필 생성',
          desc: '실제 Google OAuth 로그인 연동과 첫 로그인 시 이름·아바타를 설정하는 온보딩 화면을 추가했어요.'
        },
        {
          heading: '2. 미니 프로필 배지 & 실제 카드 아바타 6종',
          desc: '로비 왼쪽 상단에 아담한 프로필 배지를 배치하고, 오만둥·둥플렉스·불꽃EX·파도EX·숲EX·황금코인 6종 실제 게임 일러스트 아바타로 교체했어요.'
        },
        {
          heading: '3. 칭호 시스템 (12종)',
          desc: '신입 트레이너, 도감 박사, 화폐의 제왕, 오만둥 마스터, 둥플렉스 오너, 합성 장인, 아레나 챔피언 등 12종 칭호를 조건 달성 시 자동 해금·장착할 수 있어요.'
        },
        {
          heading: '4. 첫 화면 · 로비 버전 배지 & 도전과제 개편',
          desc: '타이틀 포스터와 로비 헤더에 v1.3 버전 배지를 표시하고, 기존 미션 명칭을 도전과제로 통일했어요.'
        },
        {
          heading: '5. AI 배틀 스타디움 아레나 업그레이드',
          desc: '포켓볼 스타디움 플레이매트 배경, 92×128px 세로형 손패 카드, 3D 에너지 구슬, 컬러 SVG 속성 아이콘, 입체 턴 종료 버튼으로 배틀 화면을 전면 개편했어요.'
        },
        {
          heading: '6. 카드 일러스트 아틀라스 렌더링 수정',
          desc: '배틀·손패·도감·덱 전역에서 아틀라스 시트 카드 이미지가 빈칸으로 뜨던 문제를 CSS 배경 방식으로 교체해 선명하게 표시되도록 고쳤어요.'
        },
        {
          heading: '7. 덱 슬롯 · 전적 기기 저장 지원',
          desc: '서버가 없는 웹·APK 환경에서 발생하던 덱 슬롯 응답 오류를 수정해, 20개 덱 슬롯과 최근 20경기 전적이 기기(localStorage)에 바로 저장·불러오기 되도록 개선했어요.'
        },
        {
          heading: '8. 도감 카드 상세보기 닫기 버튼 수정',
          desc: '도감 카드 상세보기의 오른쪽 상단 ✕ 버튼이 반응하지 않던 버그를 수정했어요.'
        },
        {
          heading: '9. 배틀 속성별 타격 이펙트 & 흔들림 강화',
          desc: '11속성 맞춤 타격 FX(불꽃·파도·번개·암흑·용광·별빛 등), 화면 쉐이크, 큰 데미지 팝업과 크리티컬 플래시를 추가했어요.'
        },
        {
          heading: '10. Pocket 스타일 4종 기믹 추가',
          desc: '트래시(묘지) 배지·목록 보기, 에너지 부스팅 연출, 벤치 보호 필드(스플래시 무효), 기절 카운터(EX 2점·KO 대형 배너)를 추가했어요.'
        },
        {
          heading: '11. 실시간 DPS · 배틀 데미지 요약',
          desc: '배틀 중 누적 딜량·최고 한 방·공격 횟수를 실시간 표시하고, 종료 화면에 MVP 카드와 카드별 데미지 막대 요약을 보여줘요.'
        },
        {
          heading: '12. 카드 즐겨찾기(하트) & 도감·덱 필터 연동',
          desc: '도감과 덱 카드에 하트 즐겨찾기를 추가해 상단에 모아 보고 필터로 바로 추릴 수 있어요.'
        },
        {
          heading: '13. 중복 합성 자동 추천 & 일괄 합성',
          desc: '2장 이상 쌓인 중복 합성 가능 카드를 자동으로 찾아 원터치 개별 합성 및 전체 일괄 합성을 지원해요.'
        },
        {
          heading: '14. 도감 보상 · 7일 출석 · 업적/칭호 기기 저장',
          desc: '서버 없이도 도감 완성도 보상, 7일 출석 보드, 업적/칭호 장착이 기기(localStorage)에서 바로 동작해요.'
        },
        {
          heading: '15. 황혼 히드라 전체 머리 얼굴 합성',
          desc: '드래곤 속성 황혼 히드라의 나머지 3개 머리에도 얼굴을 자연 합성해 4개 머리 전부 완성했어요.'
        },
        {
          heading: '16. 로비 시간대별 분위기 변화',
          desc: '아침·낮·저녁·밤 시간대에 따라 로비 라운지 조명색과 훈수 대사가 자동으로 바뀌어요.'
        },
        {
          heading: '17. 저장 백업 코드 (복사 / 불러오기)',
          desc: '프로필 창에서 컬렉션·덱·프로필·칭호·보상 기록을 한 번에 DUNGKET_V1 백업 코드로 복사하거나 불러올 수 있어요.'
        }
      ]
    },
    {
      version: 'v1.2',
      date: '2026.12.30',
      badge: '릴리즈',
      featured: false,
      title: '네이비·골드 라운지 로비 오픈',
      summary: '타이틀에서 게임을 시작하면 전용 네이비·골드 라운지 로비로 진입하고, 원하는 메뉴로 바로 이동할 수 있어요.',
      items: [
        {
          heading: '1. 전용 로비 배경 & 버튼 배치(A안) 적용',
          desc: '황금 메달리온이 빛나는 네이비·골드 라운지 배경에 큰 뽑기·배틀 2버튼과 강화·덱·도감·멀티 바로가기를 배치했어요.'
        },
        {
          heading: '2. 로비 ↔ 게임 탭 빠른 이동',
          desc: '게임 중에도 상단 집 아이콘(로비) 버튼으로 언제든 로비로 돌아올 수 있고, 코인·티켓·가루가 실시간으로 연동돼요.'
        },
        {
          heading: '3. 로비 상단 업데이트·미션 바로 연결',
          desc: '로비 화면에서도 업데이트 정보 창과 일일 미션을 바로 열 수 있어요.'
        },
        {
          heading: '4. 로비 얼굴 10초 훈수 말풍선 추가',
          desc: '로비 메달리온 아래 말풍선이 10초마다 바뀌며 덱·배틀·뽑기 팁과 훈수를 들려줘요. 탭하면 다음 훈수를 바로 볼 수 있어요.'
        },
        {
          heading: '5. 상황별 오리지널 브금 5종 & 효과음 전면 업그레이드',
          desc: '로비·카드 뽑기(가챠)·배틀·덱/강화·도감마다 다른 오리지널 브금이 자동으로 페이드 전환되고, 게임 시작·말풍선·강타격·화면 전환 등 효과음을 대폭 강화했어요.'
        },
        {
          heading: '6. 천장 시스템 삭제',
          desc: '가챠 천장 게이지, 10팩 SR/UR 확정 보정, 천장 안내 멘트를 모두 제거해 순수 확률로 뽑히도록 변경했어요.'
        },
        {
          heading: '7. 강화 시스템 전면 개편 (중복 카드 합성)',
          desc: '가루 대신 같은 중복 카드 1장 + 100코인을 합성해 레벨을 올리도록 개편했어요! 예: 오만둥 2장 합성 → 오만둥 Lv.2 1장. 팩에서 뽑는 중복 카드도 2장 제한 없이 계속 쌓여요.'
        },
        {
          heading: '8. 트레이드(교환) · 겟 챌린지(원더 픽) 삭제',
          desc: '상단 바 및 허브 메뉴에서 교환(트레이드)과 원더 픽(겟 챌린지) 기능을 모두 제거해 화면을 한층 깔끔하게 정리했어요.'
        },
        {
          heading: '9. 도감 서포터·아이템 전용 필터 분리',
          desc: '무색 탭에는 무색 둥켓몬만 나오도록 수정하고, 서포터와 아이템 카드 전용 필터 탭을 따로 추가했어요.'
        },
        {
          heading: '10. 상단 로비 버튼 디자인 강화',
          desc: '어느 탭에서든 바로 로비로 돌아갈 수 있도록 상단 로비 버튼을 골드 입체 필 버튼(아이콘 + "로비" 라벨)으로 크게 키웠어요.'
        }
      ]
    },
    {
      version: 'v1.1',
      date: '2026.12.30',
      badge: '대규모 확장',
      featured: false,
      title: '전 속성 대규모 확장 & 카드팩 전면 리뉴얼',
      summary: '1.0 출시 이후 추가된 신규 둥켓몬 100종, 확장팩 6종 리뉴얼, 타이틀 고급화, 출현 규칙·UI 버그 수정, 업데이트 정보 창을 모두 v1.1에 담았어요.',
      items: [
        {
          heading: '1. 게임 시작 버튼 & 폰트 고급화',
          desc: '고급 세리프 서체(Cinzel · Noto Serif KR)를 적용해 양각 골드 디자인으로 다듬었어요.'
        },
        {
          heading: '2. 확장팩 6종 공식 이름 명명 & 실물 카드팩 리뉴얼',
          desc: '은박 크림프 씰, 열압착 시임, 절취선 노치, 사선 포일 광택, 1 PACK · 5 CARDS 표기를 적용하고 6종 공식 이름을 정면 하단 명판에 각인했어요.'
        },
        {
          heading: '3. 전 속성 신규 둥켓몬 100종 추가 (총 219종 · 11속성)',
          desc: '격투·강철·드래곤·페어리·무색 5개 타입 각 20종을 얼굴 합성 일러스트로 추가했어요.'
        },
        {
          heading: '4. 테마 팩 출현 규칙 개선',
          desc: '테마 팩에서 확률 강화가 아닌 해당 속성 몬스터 + 서포터·아이템만 100% 등장하도록 변경하고, 6팩 탭을 두 줄 중앙으로 정렬했어요.'
        },
        {
          heading: '5. 실사용 QA 버그 수정 & 안정화',
          desc: '카드팩 하단 잘림 수정, 덱 에너지/속성 SVG 아이콘 및 비우기 텍스트, 배틀 로비 아바타·보상 라벨, 강화 코인 천 단위 콤마를 수정했어요.'
        },
        {
          heading: '6. 게임 내 업데이트 정보 창 추가',
          desc: '상단 HUD에서 언제든 패치 노트를 확인할 수 있도록 업데이트 정보 창을 추가했어요.'
        }
      ],
      packs: [
        { name: '환상의 조화', sub: 'ALL-STAR' },
        { name: '물과 불의 만남', sub: 'FIRE & WATER' },
        { name: '숲과 번개의 공명', sub: 'GRASS & LIGHTNING' },
        { name: '어둠과 환상의 교차', sub: 'DARK & PSYCHIC' },
        { name: '강철과 투지의 격돌', sub: 'FIGHTING & METAL' },
        { name: '용과 요정의 서약', sub: 'DRAGON · FAIRY · COLORLESS' }
      ]
    },
    {
      version: 'v1.0',
      date: '2026.12.30',
      badge: '최초 공개',
      featured: false,
      title: '둥켓몬 카드게임 웹 버전 출시',
      summary: 'GitHub Pages 웹 버전으로 최초 공개했어요.',
      items: [
        {
          heading: '핵심 콘텐츠 탑재',
          desc: '119종 카드, 10연속 뽑기, AI 배틀, 강화, 덱 편집, 도감 시스템을 웹으로 공개했어요.'
        }
      ]
    }
  ];

  function renderUpdatesBody() {
    var body = document.getElementById('updates-body');
    if (!body) return;
    var html = '';
    for (var i = 0; i < PATCH_NOTES.length; i++) {
      var p = PATCH_NOTES[i];
      html += '<section class="updates-card' + (p.featured ? ' is-featured' : '') + '">';
      html += '<div class="updates-card-head">';
      html += '<span class="updates-ver">' + escapeHtml(p.version) + '</span>';
      html += '<span class="updates-badge">' + escapeHtml(p.badge) + '</span>';
      html += '<span class="updates-date">' + escapeHtml(p.date) + '</span>';
      html += '</div>';
      html += '<h3 class="updates-card-title">' + escapeHtml(p.title) + '</h3>';
      html += '<p class="updates-card-summary">' + escapeHtml(p.summary) + '</p>';
      if (p.packs && p.packs.length) {
        html += '<div class="updates-pack-grid">';
        for (var k = 0; k < p.packs.length; k++) {
          html += '<div class="updates-pack-chip"><strong>' + escapeHtml(p.packs[k].name) + '</strong><span>' + escapeHtml(p.packs[k].sub) + '</span></div>';
        }
        html += '</div>';
      }
      html += '<ul class="updates-list">';
      for (var j = 0; j < p.items.length; j++) {
        var it = p.items[j];
        html += '<li class="updates-item"><strong>' + escapeHtml(it.heading) + '</strong><p>' + escapeHtml(it.desc) + '</p></li>';
      }
      html += '</ul>';
      html += '</section>';
    }
    body.innerHTML = html;
  }

  function openUpdatesModal() {
    var modal = document.getElementById('updates-modal');
    if (!modal || updatesOpen) return;
    if (missionsOpen) closeMissionsModal();
    if (cardModalOpen) closeCardModal();
    updatesReturnFocus = document.activeElement;
    updatesOpen = true;
    modal.hidden = false;
    modal.classList.add('is-open');
    renderUpdatesBody();
    lockScroll();
    focusEl(modal.querySelector('.modal-close'));
  }

  function closeUpdatesModal() {
    var modal = document.getElementById('updates-modal');
    if (!modal || !updatesOpen) return;
    updatesOpen = false;
    modal.classList.remove('is-open');
    modal.hidden = true;
    unlockScroll();
    focusEl(updatesReturnFocus);
    updatesReturnFocus = null;
  }

  var LOBBY_TIPS = [
    '약점 속성으로 치면 데미지 +20! 먼저 확인하고 공격해요.',
    '저 당신 좋아해요 우리 사귈래요?',
    '저는 학창시절에 코딱지 파서 책상에 묻힌 적 있답니다',
    '테마 팩은 그 속성 몬스터 + 서포터·아이템만 100% 나와요!',
    '덱에 기본 둥켓몬이 적으면 초반에 손패가 말릴 수 있어요.',
    'EX는 세지만 기절하면 2포인트 내줘요. 타이밍 잘 잡아요!',
    '후퇴할 땐 에너지가 들어요. 무작정 교체하다간 턴 손해!',
    '중복 카드 2장 + 100코인으로 합성 강화! 레벨이 쑥쑥 올라요.',
    '도전과제 보상 안 챙기면 티켓이랑 코인 아깝잖아요!',
    '배틀 중 카드를 꾹 누르면 상세 효과가 바로 떠요.',
    '강철과 투지의 격돌 팩, 격투·강철 덱 맞추기 딱 좋아요.',
    '용과 요정의 서약 팩에서 드래곤 라인업 한번 노려 봐요!',
    '환상의 조화 팩은 11속성 전부 균등하게 등장해요.',
    '친구랑 1:1 멀티 뜨기 전에 덱 20장 꼭 점검해요!',
    '오늘 뽑기 감 좋은데요? 10연속 뽑기 한번 가 볼까요?',
    '이 말풍선을 톡 누르면 다음 훈수도 바로 해 줄게요!'
  ];
  var LOBBY_TOD_TIPS = {
    morning: [
      '좋은 아침이에요! 출석 보상 챙기고 가볍게 한 팩 뜯어 볼까요?',
      '아침부터 둥켓몬 접속하는 건 진짜 고수의 습관이에요.'
    ],
    day: [
      '점심·오후엔 시원하게 배틀 한 판! 즐겨찾기 덱 꺼내 볼까요?',
      '낮엔 테마 팩으로 원하는 속성 집중 공략하기 딱 좋아요.'
    ],
    evening: [
      '노을 지는 라운지 분위기 좋죠? 오늘 전적 한번 확인해 봐요!',
      '저녁 시간엔 중복 카드 일괄 합성으로 덱 파워 올려 둬요.'
    ],
    night: [
      '이 시간엔 별빛 라운지 오픈! 조용히 10연속 뽑기 가 볼까요?',
      '밤늦게 EX 뜨면 기분 최고지만, 눈도 잠깐 쉬어가며 해요!'
    ]
  };
  var lobbyTipIdx = 0;
  var lobbyTipTimer = null;

  function detectLobbyTod() {
    var h = new Date().getHours();
    if (h >= 5 && h < 11) return 'morning';
    if (h >= 11 && h < 17) return 'day';
    if (h >= 17 && h < 21) return 'evening';
    return 'night';
  }

  function applyLobbyMood() {
    var el = document.getElementById('ep-lobby');
    if (!el) return 'day';
    var tod = detectLobbyTod();
    el.setAttribute('data-tod', tod);
    return tod;
  }

  function getActiveLobbyTips() {
    var tod = applyLobbyMood();
    var extra = LOBBY_TOD_TIPS[tod] || [];
    return extra.concat(LOBBY_TIPS);
  }

  function showLobbyTip(next) {
    var bubble = document.getElementById('ep-lobby-tip');
    var txt = document.getElementById('ep-lobby-tip-text');
    var list = getActiveLobbyTips();
    if (!bubble || !txt || !list.length) return;
    if (next) {
      lobbyTipIdx = (lobbyTipIdx + 1) % list.length;
    } else if (lobbyTipIdx >= list.length) {
      lobbyTipIdx = 0;
    }
    txt.textContent = list[lobbyTipIdx];
    bubble.classList.remove('is-pop');
    void bubble.offsetWidth;
    bubble.classList.add('is-pop');
  }

  function startLobbyTips() {
    stopLobbyTips();
    showLobbyTip(false);
    lobbyTipTimer = window.setInterval(function () {
      var el = document.getElementById('ep-lobby');
      if (!el || el.hidden || el.classList.contains('is-hide')) {
        stopLobbyTips();
        return;
      }
      showLobbyTip(true);
    }, 10000);
  }

  function stopLobbyTips() {
    if (lobbyTipTimer != null) {
      window.clearInterval(lobbyTipTimer);
      lobbyTipTimer = null;
    }
  }

  function updateLobbyBgmBtn() {
    var b = document.getElementById('lobby-btn-bgm');
    if (!b) return;
    var off = false;
    try {
      if (window.GameAudio && typeof window.GameAudio.isBgmMuted === 'function') {
        off = !!window.GameAudio.isBgmMuted();
      }
    } catch (e) {}
    b.textContent = off ? '브금 OFF' : '브금 ON';
    b.setAttribute('aria-pressed', off ? 'true' : 'false');
    b.classList.toggle('is-muted', off);
  }

  function openLobby() {
    var el = document.getElementById('ep-lobby');
    if (!el) return;
    refreshHeader();
    updateLobbyBgmBtn();
    el.hidden = false;
    el.classList.remove('is-hide');
    startLobbyTips();
    try {
      if (window.GameAudio && typeof window.GameAudio.playBgm === 'function') {
        window.GameAudio.playBgm('lobby');
      }
    } catch (e) {}
  }

  function closeLobby() {
    var el = document.getElementById('ep-lobby');
    if (!el) return;
    stopLobbyTips();
    el.classList.add('is-hide');
    window.setTimeout(function () {
      if (el.classList.contains('is-hide')) el.hidden = true;
    }, 260);
  }

  /* ── 공개 API ────────────────────────────────── */

  window.GameUI = {
    toast: toast,
    openCardModal: openCardModal,
    closeCardModal: closeCardModal,
    switchTab: switchTab,
    refreshHeader: refreshHeader,
    openMissionsModal: openMissionsModal,
    openUpdatesModal: openUpdatesModal,
    openLobby: openLobby,
    closeLobby: closeLobby
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
