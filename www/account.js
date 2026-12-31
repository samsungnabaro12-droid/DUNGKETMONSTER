/* ============================================================================
 * 둥켓몬 카드게임 — v1.3 계정 · 프로필 · 칭호 시스템 (account.js)
 *   · Google Identity Services(OAuth) 로그인 연동 슬롯 내장
 *   · 첫 로그인 시 이름(닉네임) 입력 & 아바타 선택으로 프로필 생성
 *   · 로비 프로필 카드 배지 (아바타 + 장착 칭호 + 이름)
 *   · 12종 칭호 자동 해금 & 원터치 장착 (프로필 · 로비 실시간 반영)
 * ========================================================================== */
(function () {
  'use strict';

  /* ── Google OAuth 설정 ─────────────────────────────────────────────────
   * Google Cloud Console → API 및 서비스 → 사용자 인증 정보 → OAuth 2.0 클라이언트 ID
   * 승인된 JavaScript 원본: https://samsungnabaro12-droid.github.io
   * 발급받은 Client ID 를 아래 문자열에 넣으면 진짜 Google 로그인이 바로 켜져요.
   * -------------------------------------------------------------------- */
  var GOOGLE_CLIENT_ID = '328702146180-bp8nrklnvuhcd7nenj8fggdd31vtjssl.apps.googleusercontent.com';

  var STORAGE_KEY = 'dungket_v13_account';
  var STYLE_ID = 'dk-account-style';

  var AVATARS = [
    { id: 'oman',   label: '오만둥',   src: 'assets/custom/doong_10_50000.jpg?v=1.6.10', ring: '#fde047' },
    { id: 'flex',   label: '둥플렉스', src: 'assets/cards/doong_flex.jpg',       ring: '#facc15' },
    { id: 'ignir',  label: '불꽃EX',   src: 'assets/cards/fire_ignir.jpg',       ring: '#fb923c' },
    { id: 'levia',  label: '파도EX',   src: 'assets/cards/water_leviathra.jpg',  ring: '#38bdf8' },
    { id: 'gaia',   label: '숲EX',     src: 'assets/cards/grass_gaiafang.jpg',   ring: '#4ade80' },
    { id: 'coin',   label: '황금코인', src: 'assets/coin.jpg',                   ring: '#ffe285' }
  ];

  var TITLE_DEFS = [
    { id: 'rookie',        name: '신입 트레이너',   desc: '프로필 생성 완료',                rarity: 'C',  check: function () { return true; } },
    { id: 'collector_10',  name: '둥켓몬 입문자',   desc: '도감 10종 이상 수집',             rarity: 'C',  check: function (ctx) { return ctx.unique >= 10; } },
    { id: 'collector_50',  name: '카드 사냥꾼',     desc: '도감 50종 이상 수집',             rarity: 'R',  check: function (ctx) { return ctx.unique >= 50; } },
    { id: 'collector_100', name: '도감 박사',       desc: '도감 100종 이상 수집',            rarity: 'SR', check: function (ctx) { return ctx.unique >= 100; } },
    { id: 'collector_all', name: '전설의 컬렉터',   desc: '도감 200종 이상 수집',            rarity: 'UR', check: function (ctx) { return ctx.unique >= 200; } },
    { id: 'currency_king', name: '화폐의 제왕',     desc: '일둥~오만둥 EX 중 1종 이상 보유', rarity: 'R',  check: function (ctx) { return ctx.hasCurrencyCard; } },
    { id: 'oman_owner',    name: '오만둥 마스터',   desc: '오만둥 EX 보유',                  rarity: 'UR', check: function (ctx) { return (ctx.col['custom_50000'] || 0) > 0; } },
    { id: 'flex_owner',    name: '둥플렉스 오너',   desc: '둥플렉스 보유',                   rarity: 'SR', check: function (ctx) { return (ctx.col['doong_flex'] || 0) > 0; } },
    { id: 'fuse_1',        name: '합성 견습생',     desc: 'Lv.2 이상 강화 카드 1장 이상',    rarity: 'C',  check: function (ctx) { return ctx.upgradedCount >= 1; } },
    { id: 'fuse_max',      name: '합성 장인',       desc: 'Lv.5 MAX 카드 1장 이상',          rarity: 'UR', check: function (ctx) { return ctx.maxLevelCount >= 1; } },
    { id: 'battle_1',      name: '첫 승의 영웅',    desc: '배틀 1승 이상 달성',              rarity: 'R',  check: function (ctx) { return ctx.wins >= 1; } },
    { id: 'battle_10',     name: '아레나 챔피언',   desc: '배틀 10승 이상 달성',             rarity: 'UR', check: function (ctx) { return ctx.wins >= 10; } }
  ];

  var RARITY_BADGE = {
    C:  { color: '#cbd5e1', bg: 'rgba(148,163,184,.16)', border: 'rgba(148,163,184,.38)' },
    R:  { color: '#93c5fd', bg: 'rgba(59,130,246,.16)',  border: 'rgba(96,165,250,.45)' },
    SR: { color: '#d8b4fe', bg: 'rgba(168,85,247,.18)',  border: 'rgba(192,132,252,.52)' },
    UR: { color: '#fde047', bg: 'rgba(234,179,8,.18)',   border: 'rgba(250,204,21,.6)' }
  };

  var CURRENCY_IDS = [
    'custom_1', 'custom_5', 'custom_10', 'custom_50', 'custom_100',
    'custom_500', 'custom_1000', 'custom_5000', 'custom_10000', 'custom_50000'
  ];

  var profile = loadProfile();
  var pendingGoogleUser = null; // 구글 로그인 직후 이름 입력 대기 상태
  var gisLoaded = false;

  function loadProfile() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !parsed.name) return null;
      return parsed;
    } catch (e) {
      return null;
    }
  }

  function saveProfile(p) {
    profile = p;
    try {
      if (p) localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
      else localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
    renderLobbyChip();
    renderTopbarBtn();
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function safePlay(name) {
    try { if (window.GameAudio && typeof window.GameAudio.play === 'function') window.GameAudio.play(name); } catch (e) {}
  }

  function showToast(msg) {
    try {
      if (window.GameUI && typeof window.GameUI.toast === 'function') {
        window.GameUI.toast(msg);
        return;
      }
    } catch (e) {}
    var el = document.createElement('div');
    el.className = 'dka-toast';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(function () { el.classList.add('is-on'); }, 15);
    setTimeout(function () {
      el.classList.remove('is-on');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 250);
    }, 2300);
  }

  function getStatsContext() {
    var snap = null;
    try {
      if (window.GameState && typeof window.GameState.getSnapshot === 'function') {
        snap = window.GameState.getSnapshot();
      }
    } catch (e) {}
    snap = snap || {};
    var col = snap.collection || {};
    var levels = snap.levels || {};
    var stats = snap.stats || {};
    var unique = 0;
    var totalCopies = 0;
    Object.keys(col).forEach(function (id) {
      var n = Number(col[id]) || 0;
      if (n > 0) {
        unique++;
        totalCopies += n;
      }
    });
    var upgradedCount = 0;
    var maxLevelCount = 0;
    Object.keys(levels).forEach(function (id) {
      var lv = Number(levels[id]) || 1;
      if (lv >= 2) upgradedCount++;
      if (lv >= 5) maxLevelCount++;
    });
    var hasCurrencyCard = CURRENCY_IDS.some(function (id) { return (Number(col[id]) || 0) > 0; });
    return {
      col: col,
      unique: unique,
      totalCopies: totalCopies,
      totalCards: Array.isArray(window.CARDS) ? window.CARDS.length : 544,
      upgradedCount: upgradedCount,
      maxLevelCount: maxLevelCount,
      hasCurrencyCard: hasCurrencyCard,
      wins: Number(stats.wins) || 0,
      losses: Number(stats.losses) || 0,
      battles: Number(stats.battles) || 0
    };
  }

  function getTitleDef(id) {
    for (var i = 0; i < TITLE_DEFS.length; i++) {
      if (TITLE_DEFS[i].id === id) return TITLE_DEFS[i];
    }
    return TITLE_DEFS[0];
  }

  function getAvatarDef(id) {
    for (var i = 0; i < AVATARS.length; i++) {
      if (AVATARS[i].id === id) return AVATARS[i];
    }
    return AVATARS[0];
  }

  function avatarMarkup(p, size) {
    size = size || 40;
    if (p && p.picture) {
      return '<img class="dka-avatar-img" src="' + esc(p.picture) + '" alt="' + esc(p.name || '프로필') + '" style="width:' + size + 'px;height:' + size + 'px">';
    }
    var av = getAvatarDef(p ? p.avatar : 'oman');
    return '<img class="dka-avatar-img" src="' + esc(av.src) + '" alt="' + esc(av.label) + '" style="width:' + size + 'px;height:' + size + 'px;border-color:' + av.ring + ';object-position:center 22%">';
  }

  function decodeJwtPayload(token) {
    try {
      var parts = String(token || '').split('.');
      if (parts.length < 2) return null;
      var b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      var bin = atob(b64);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      var json = new TextDecoder('utf-8').decode(bytes);
      return JSON.parse(json);
    } catch (e) {
      return null;
    }
  }

  function formatDate(iso) {
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return '';
      return d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
    } catch (e) {
      return '';
    }
  }

  /* ── 스타일 주입 ─────────────────────────────────────────────────────── */
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var css = [
      '.dka-lobby-chip{display:inline-flex;align-items:center;gap:8px;width:fit-content;max-width:74%;align-self:flex-start;margin-top:8px;padding:5px 11px 5px 6px;border-radius:999px;border:1.5px solid rgba(255,233,168,.55);background:linear-gradient(135deg,rgba(19,29,52,.92),rgba(10,16,32,.92));color:#f8fafc;cursor:pointer;text-align:left;box-shadow:0 4px 12px rgba(0,0,0,.42),inset 0 1px 0 rgba(255,255,255,.14);}',
      '.dka-lobby-chip:active{transform:scale(.98);}',
      '.dka-lobby-chip-body{flex:0 1 auto;min-width:0;display:flex;flex-direction:column;gap:1px;}',
      '.dka-lobby-chip-row{display:flex;align-items:center;gap:5px;min-width:0;}',
      '.dka-lobby-chip-name{font-family:"Do Hyeon","Pretendard",sans-serif;font-size:13.5px;color:#fff7d6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.dka-lobby-chip-title{display:inline-flex;align-items:center;padding:1.5px 6px;border-radius:999px;font-size:9.5px;font-weight:700;border:1px solid;white-space:nowrap;}',
      '.dka-lobby-chip-sub{font-size:10px;color:#b6c6e3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.dka-lobby-chip-cta{flex:none;padding:4px 9px;border-radius:999px;background:linear-gradient(180deg,#ffe285,#d49a22);color:#1b1304;font-family:"Do Hyeon","Pretendard",sans-serif;font-size:11px;border:1px solid #fff3c4;}',
      '.dka-avatar-img{border-radius:50%;object-fit:cover;border:2px solid #ffe285;display:block;flex:none;}',
      '.dka-avatar-badge{border-radius:50%;border:2px solid #ffe285;display:inline-flex;align-items:center;justify-content:center;color:#fff;font-family:"Noto Serif KR",serif;font-weight:900;box-shadow:0 3px 10px rgba(0,0,0,.35);flex:none;text-shadow:0 1px 3px rgba(0,0,0,.45);}',
      '.dka-topbar-btn{display:inline-flex;align-items:center;gap:5px;height:36px;padding:0 11px;border-radius:999px;border:1.5px solid rgba(255,226,133,.5);background:linear-gradient(180deg,#1e2c4a,#10192d);color:#ffeab0;font-family:"Do Hyeon","Pretendard",sans-serif;font-size:12.5px;cursor:pointer;white-space:nowrap;}',
      '.dka-backdrop{position:fixed;inset:0;z-index:2600;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(4,8,18,.78);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);}',
      '.dka-backdrop[hidden]{display:none !important;}',
      '.dka-card{position:relative;width:100%;max-width:410px;max-height:88vh;overflow-y:auto;border-radius:20px;border:1.5px solid rgba(229,193,108,.6);background:linear-gradient(180deg,#18243f 0%,#0d1426 100%);color:#f8fafc;padding:20px 18px 18px;box-shadow:0 22px 54px rgba(0,0,0,.62),inset 0 1px 0 rgba(255,255,255,.14);}',
      '.dka-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px;}',
      '.dka-head h2{margin:0;font-family:"Do Hyeon","Pretendard",sans-serif;font-size:20px;color:#ffeab0;letter-spacing:.02em;}',
      '.dka-close{width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:#e2e8f0;font-size:18px;line-height:1;cursor:pointer;}',
      '.dka-sub{margin:0 0 14px;font-size:13px;line-height:1.5;color:#cbd5e1;}',
      '.dka-google-btn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:48px;padding:0 16px;border-radius:12px;border:1px solid #dadce0;background:#ffffff;color:#1f1f1f;font-family:"Pretendard",sans-serif;font-size:14.5px;font-weight:700;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.28);}',
      '.dka-google-btn:active{transform:scale(.99);}',
      '.dka-divider{display:flex;align-items:center;gap:10px;margin:14px 0;font-size:11.5px;color:#94a3b8;}',
      '.dka-divider::before,.dka-divider::after{content:"";flex:1;height:1px;background:rgba(255,255,255,.14);}',
      '.dka-guest-btn{width:100%;min-height:46px;border-radius:12px;border:1.5px solid rgba(255,226,133,.55);background:linear-gradient(180deg,#ffe285,#d49a22);color:#1b1304;font-family:"Do Hyeon","Pretendard",sans-serif;font-size:15px;cursor:pointer;box-shadow:0 3px 0 #8a5e08;}',
      '.dka-note{margin:12px 0 0;padding:10px 12px;border-radius:12px;background:rgba(255,226,133,.08);border:1px solid rgba(255,226,133,.28);font-size:11.5px;line-height:1.55;color:#fde68a;}',
      '.dka-gis-slot{display:flex;justify-content:center;min-height:44px;margin-bottom:6px;}',
      '.dka-field{display:flex;flex-direction:column;gap:6px;margin-bottom:14px;}',
      '.dka-field label{font-size:12px;font-weight:700;color:#ffeab0;}',
      '.dka-input{width:100%;box-sizing:border-box;min-height:46px;padding:0 14px;border-radius:12px;border:1.5px solid rgba(255,255,255,.22);background:rgba(7,12,24,.75);color:#fff;font-size:15px;font-family:"Pretendard",sans-serif;}',
      '.dka-input:focus{outline:none;border-color:#ffe285;box-shadow:0 0 0 3px rgba(255,226,133,.22);}',
      '.dka-av-grid{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;}',
      '.dka-av-opt{display:flex;flex-direction:column;align-items:center;gap:4px;padding:6px 2px;border-radius:12px;border:1.5px solid transparent;background:rgba(255,255,255,.04);color:#cbd5e1;font-size:10.5px;cursor:pointer;}',
      '.dka-av-opt.is-sel{border-color:#ffe285;background:rgba(255,226,133,.14);color:#fff7d6;}',
      '.dka-profile-hero{display:flex;align-items:center;gap:14px;padding:14px;border-radius:16px;background:rgba(7,12,24,.62);border:1px solid rgba(229,193,108,.35);margin-bottom:14px;}',
      '.dka-profile-meta{flex:1;min-width:0;}',
      '.dka-profile-name{font-family:"Do Hyeon","Pretendard",sans-serif;font-size:21px;color:#fff7d6;line-height:1.15;}',
      '.dka-profile-email{font-size:11.5px;color:#94a3b8;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.dka-profile-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-bottom:16px;}',
      '.dka-stat-box{padding:9px 6px;border-radius:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);text-align:center;}',
      '.dka-stat-box small{display:block;font-size:10.5px;color:#94a3b8;}',
      '.dka-stat-box b{display:block;font-family:"Barlow Condensed","Pretendard",sans-serif;font-size:18px;color:#ffeab0;margin-top:2px;}',
      '.dka-sec-title{margin:0 0 8px;font-family:"Do Hyeon","Pretendard",sans-serif;font-size:15px;color:#ffeab0;display:flex;align-items:center;justify-content:space-between;}',
      '.dka-sec-title span{font-family:"Pretendard",sans-serif;font-size:11.5px;color:#94a3b8;font-weight:600;}',
      '.dka-title-list{display:flex;flex-direction:column;gap:7px;margin-bottom:14px;}',
      '.dka-title-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.04);}',
      '.dka-title-row.is-locked{opacity:.52;}',
      '.dka-title-row.is-equipped{border-color:rgba(250,204,21,.7);background:rgba(250,204,21,.11);}',
      '.dka-title-info{min-width:0;}',
      '.dka-title-name{font-size:13.5px;font-weight:800;display:flex;align-items:center;gap:6px;}',
      '.dka-title-desc{font-size:11px;color:#94a3b8;margin-top:2px;}',
      '.dka-title-btn{flex:none;padding:6px 11px;border-radius:999px;border:1px solid rgba(255,226,133,.5);background:rgba(255,226,133,.14);color:#ffeab0;font-size:11.5px;font-weight:700;cursor:pointer;white-space:nowrap;}',
      '.dka-title-btn.is-eq{background:linear-gradient(180deg,#ffe285,#d49a22);color:#1b1304;border-color:#fff3c4;}',
      '.dka-actions{display:flex;gap:8px;margin-top:8px;}',
      '.dka-btn-sub{flex:1;min-height:42px;border-radius:11px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.07);color:#e2e8f0;font-size:13px;font-weight:700;cursor:pointer;}',
      '.dka-btn-danger{flex:1;min-height:42px;border-radius:11px;border:1px solid rgba(248,113,113,.45);background:rgba(239,68,68,.14);color:#fecaca;font-size:13px;font-weight:700;cursor:pointer;}',
      '.dka-toast{position:fixed;left:50%;bottom:88px;transform:translate(-50%,12px);z-index:3200;padding:10px 16px;border-radius:999px;background:rgba(15,23,42,.95);border:1px solid rgba(255,226,133,.55);color:#fff7d6;font-size:13px;font-weight:700;opacity:0;pointer-events:none;transition:all .2s ease;}',
      '.dka-toast.is-on{opacity:1;transform:translate(-50%,0);}',
      '.dka-backup{margin-top:16px;padding:14px 12px 12px;border-radius:14px;border:1px solid rgba(229,193,108,.32);background:rgba(7,12,24,.58);}',
      '.dka-backup-desc{margin:0 0 10px;font-size:11.5px;line-height:1.55;color:#94a3b8;}',
      '.dka-backup-wide{display:block;width:100%;}',
      '.dka-backup-out{display:block;width:100%;box-sizing:border-box;margin-top:9px;padding:10px 12px;border-radius:10px;border:1.5px solid rgba(255,226,133,.42);background:rgba(7,12,24,.86);color:#ffeab0;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:11px;line-height:1.45;word-break:break-all;resize:vertical;min-height:74px;}',
      '.dka-backup-out[hidden]{display:none !important;}',
      '.dka-backup-row{display:flex;gap:8px;margin-top:10px;align-items:stretch;}',
      '.dka-backup-row .dka-input{flex:1;min-width:0;min-height:42px;font-size:12.5px;padding:0 11px;}',
      '.dka-backup-load{flex:none;min-height:42px;padding:0 14px;white-space:nowrap;}',
      '.dka-backup-msg{margin-top:10px;padding:9px 11px;border-radius:10px;font-size:12px;line-height:1.5;background:rgba(148,163,184,.12);border:1px solid rgba(148,163,184,.32);color:#cbd5e1;}',
      '.dka-backup-msg.is-ok{background:rgba(34,197,94,.14);border-color:rgba(74,222,128,.45);color:#bbf7d0;}',
      '.dka-backup-msg.is-err{background:rgba(239,68,68,.14);border-color:rgba(248,113,113,.45);color:#fecaca;}',
      '.dka-backup-msg[hidden]{display:none !important;}',
      '.dka-backup-reload{width:100%;margin-top:10px;}',
      '.dka-backup-reload[hidden]{display:none !important;}'
    ].join('\n');
    var s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent = css;
    document.head.appendChild(s);
  }

  /* ── 모달 DOM ────────────────────────────────────────────────────────── */
  function ensureModal() {
    var m = document.getElementById('dka-modal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'dka-modal';
    m.className = 'dka-backdrop';
    m.hidden = true;
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="dka-card" id="dka-card"></div>';
    m.addEventListener('click', function (e) {
      if (e.target === m) closeModal();
    });
    document.body.appendChild(m);
    return m;
  }

  function closeModal() {
    var m = document.getElementById('dka-modal');
    if (m) m.hidden = true;
  }

  /* ── #15 저장 백업 코드 (복사 / 불러오기) ─────────────────────────────── */
  var BACKUP_PREFIX = 'DUNGKET_V1:';
  var BACKUP_KEY_PREFIXES = ['ep_', 'epf_', 'dka_', 'dungket_', 'dk_'];

  function isBackupKey(k) {
    if (!k) return false;
    var key = String(k);
    for (var i = 0; i < BACKUP_KEY_PREFIXES.length; i++) {
      if (key.indexOf(BACKUP_KEY_PREFIXES[i]) === 0) return true;
    }
    return false;
  }

  function listManagedKeys() {
    var out = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && isBackupKey(k)) out.push(k);
      }
    } catch (e) {}
    return out;
  }

  function buildBackupCode() {
    var list = listManagedKeys();
    var keys = {};
    var count = 0;
    for (var i = 0; i < list.length; i++) {
      try {
        var v = localStorage.getItem(list[i]);
        if (typeof v === 'string') { keys[list[i]] = v; count++; }
      } catch (e) {}
    }
    if (!count) return { ok: false, error: '백업할 게임 저장 데이터가 아직 없어요. 게임을 조금 진행한 뒤 다시 시도해 주세요.' };
    var payload = {
      format: 'DUNGKET_BACKUP',
      version: 1,
      app: 'dungket',
      createdAt: new Date().toISOString(),
      keys: keys
    };
    var json = '';
    try { json = JSON.stringify(payload); } catch (e) { return { ok: false, error: '백업 데이터를 만들지 못했어요.' }; }
    var code = '';
    try { code = BACKUP_PREFIX + btoa(unescape(encodeURIComponent(json))); }
    catch (e2) { return { ok: false, error: '백업 코드를 인코딩하지 못했어요. (브라우저 저장 공간을 확인해 주세요)' }; }
    return { ok: true, code: code, count: count };
  }

  function parseBackupCode(raw) {
    var code = String(raw == null ? '' : raw).replace(/\s+/g, '');
    if (!code) return { ok: false, error: '불러올 백업 코드를 붙여넣어 주세요.' };
    if (code.indexOf(BACKUP_PREFIX) !== 0) {
      return { ok: false, error: '백업 코드는 ' + BACKUP_PREFIX + ' 로 시작해야 해요. 코드를 빠짐없이 붙여넣었는지 확인해 주세요.' };
    }
    var b64 = code.slice(BACKUP_PREFIX.length);
    if (!b64) return { ok: false, error: '백업 코드가 비어 있어요. 코드를 빠짐없이 붙여넣어 주세요.' };
    var json = '';
    try { json = decodeURIComponent(escape(atob(b64))); }
    catch (e) { return { ok: false, error: '백업 코드를 해독하지 못했어요. 코드가 중간에 잘렸거나 다른 문자가 섞이지 않았는지 확인해 주세요.' }; }
    var obj = null;
    try { obj = JSON.parse(json); }
    catch (e2) { return { ok: false, error: '백업 코드 안의 데이터가 손상됐어요. 코드를 다시 복사해 주세요.' }; }
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
      return { ok: false, error: '백업 코드 형식이 올바르지 않아요.' };
    }
    var src = (obj.keys && typeof obj.keys === 'object' && !Array.isArray(obj.keys)) ? obj.keys : obj;
    var keys = {};
    var count = 0;
    var hasSave = false;
    var names = Object.keys(src);
    for (var i = 0; i < names.length; i++) {
      var k = names[i];
      if (!isBackupKey(k)) continue;
      var v = src[k];
      if (typeof v !== 'string') {
        if (v != null && typeof v === 'object') { try { v = JSON.stringify(v); } catch (e3) { v = null; } }
        else if (v != null) v = String(v);
      }
      if (typeof v !== 'string') continue;
      keys[k] = v;
      count++;
      if (k.indexOf('ep_') === 0) hasSave = true;
    }
    if (!count) return { ok: false, error: '게임 저장 데이터가 들어 있지 않은 코드예요.' };
    if (!hasSave) return { ok: false, error: '둥켓몬 카드게임 저장 데이터(ep_ 항목)가 없는 코드예요.' };
    return { ok: true, keys: keys, count: count, createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : '' };
  }

  function applyBackupKeys(keys) {
    try {
      // 현재 기기의 게임 관련 키를 모두 지우고 백업 내용으로 정확히 되돌린다.
      var existing = listManagedKeys();
      for (var i = 0; i < existing.length; i++) {
        if (!Object.prototype.hasOwnProperty.call(keys, existing[i])) localStorage.removeItem(existing[i]);
      }
      var names = Object.keys(keys);
      var written = 0;
      for (var j = 0; j < names.length; j++) {
        localStorage.setItem(names[j], keys[names[j]]);
        written++;
      }
      return { ok: true, written: written };
    } catch (e) {
      return { ok: false, error: '브라우저 저장 공간에 쓰지 못했어요. (저장 권한·용량을 확인해 주세요)' };
    }
  }

  function tryCopyText(text, textareaEl) {
    return new Promise(function (resolve) {
      var settled = false;
      function finish(ok) { if (!settled) { settled = true; resolve(!!ok); } }
      function legacy() {
        if (!textareaEl) { finish(false); return; }
        try {
          textareaEl.focus();
          textareaEl.select();
          textareaEl.setSelectionRange(0, textareaEl.value.length);
          var ok = false;
          try { ok = document.execCommand ? document.execCommand('copy') : false; } catch (e2) { ok = false; }
          finish(ok);
        } catch (e) { finish(false); }
      }
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(text).then(function () { finish(true); }).catch(function () { legacy(); });
          setTimeout(function () { if (!settled) legacy(); }, 700);
          return;
        }
      } catch (e) {}
      legacy();
    });
  }

  function backupSectionHTML() {
    return '<div class="dka-backup" id="dka-backup">' +
      '<div class="dka-sec-title">저장 백업 코드 <span>기기 이전 · 복구용</span></div>' +
      '<p class="dka-backup-desc">카드·재화·칭호·출석 같은 진행 상황을 코드 하나로 복사해 둘 수 있어요. 다른 기기나 브라우저에서 이 코드를 불러오면 그대로 이어서 할 수 있어요.</p>' +
      '<button type="button" class="dka-btn-sub dka-backup-wide" id="dka-backup-make">백업 코드 만들기 &amp; 복사</button>' +
      '<textarea id="dka-backup-out" class="dka-backup-out" rows="3" readonly hidden placeholder="백업 코드가 여기에 표시돼요" aria-label="백업 코드"></textarea>' +
      '<div class="dka-backup-row">' +
        '<input id="dka-backup-in" class="dka-input" type="text" placeholder="DUNGKET_V1:... 코드 붙여넣기" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="불러올 백업 코드">' +
        '<button type="button" class="dka-btn-sub dka-backup-load" id="dka-backup-load">불러오기</button>' +
      '</div>' +
      '<div class="dka-backup-msg" id="dka-backup-msg" hidden></div>' +
      '<button type="button" class="dka-guest-btn dka-backup-reload" id="dka-backup-reload" hidden>새로고침해서 적용하기</button>' +
    '</div>';
  }

  function wireBackupSection(card) {
    var root = card.querySelector('#dka-backup');
    if (!root) return;
    var makeBtn = root.querySelector('#dka-backup-make');
    var outEl = root.querySelector('#dka-backup-out');
    var inEl = root.querySelector('#dka-backup-in');
    var loadBtn = root.querySelector('#dka-backup-load');
    var msgEl = root.querySelector('#dka-backup-msg');
    var reloadBtn = root.querySelector('#dka-backup-reload');

    function setMsg(type, text) {
      if (!msgEl) return;
      if (!text) { msgEl.hidden = true; msgEl.textContent = ''; msgEl.className = 'dka-backup-msg'; return; }
      msgEl.hidden = false;
      msgEl.className = 'dka-backup-msg' + (type === 'err' ? ' is-err' : (type === 'ok' ? ' is-ok' : ''));
      msgEl.textContent = text;
    }

    if (makeBtn) {
      makeBtn.addEventListener('click', function () {
        safePlay('tap');
        var built = buildBackupCode();
        if (!built.ok) { setMsg('err', built.error); return; }
        if (outEl) { outEl.hidden = false; outEl.value = built.code; }
        if (reloadBtn) reloadBtn.hidden = true;
        tryCopyText(built.code, outEl).then(function (copied) {
          if (copied) setMsg('ok', '백업 코드를 만들었어요. ' + built.count + '개 항목 · ' + built.code.length + '자 — 클립보드에 복사됐어요!');
          else setMsg('ok', '백업 코드를 만들었어요 (' + built.count + '개 항목). 아래 코드 상자를 눌러 전체 선택한 뒤 직접 복사해 주세요.');
        });
      });
    }
    if (outEl) {
      outEl.addEventListener('click', function () {
        try { outEl.focus(); outEl.select(); outEl.setSelectionRange(0, outEl.value.length); } catch (e) {}
      });
    }
    if (loadBtn) {
      loadBtn.addEventListener('click', function () {
        safePlay('tap');
        var parsed = parseBackupCode(inEl ? inEl.value : '');
        if (!parsed.ok) { setMsg('err', parsed.error); return; }
        var when = parsed.createdAt ? formatDate(parsed.createdAt) : '';
        var question = '지금 저장된 게임 데이터를 백업 코드 내용(' + parsed.count + '개 항목' + (when ? ', ' + when + ' 백업' : '') + ')으로 덮어쓸까요?\n\n지금 진행 상황은 사라지고 백업 시점으로 돌아가요.';
        var yes = true;
        try { yes = window.confirm(question); } catch (e) { yes = true; }
        if (!yes) { setMsg('', '불러오기를 취소했어요.'); return; }
        var applied = applyBackupKeys(parsed.keys);
        if (!applied.ok) { setMsg('err', applied.error); return; }
        setMsg('ok', '백업 코드를 불러왔어요. ' + applied.written + '개 항목을 복원했어요. 아래 새로고침 버튼을 누르면 바로 적용돼요.');
        if (reloadBtn) reloadBtn.hidden = false;
      });
    }
    if (reloadBtn) {
      reloadBtn.addEventListener('click', function () {
        safePlay('tap');
        try { location.reload(); } catch (e) {}
      });
    }
  }

  function openLoginModal() {
    injectStyles();
    var m = ensureModal();
    var card = document.getElementById('dka-card');
    var hasClientId = !!GOOGLE_CLIENT_ID;
    card.innerHTML =
      '<div class="dka-head">' +
        '<h2>구글 계정 로그인</h2>' +
        '<button type="button" class="dka-close" data-dka-close aria-label="닫기">&times;</button>' +
      '</div>' +
      '<p class="dka-sub">로그인하면 내 <b>트레이너 이름</b>, <b>프로필</b>, <b>칭호</b>가 저장되고 로비에 멋지게 표시돼요!</p>' +
      (hasClientId
        ? '<div class="dka-gis-slot" id="dka-gis-btn"></div>'
        : '<button type="button" class="dka-google-btn" id="dka-fake-google">' +
            '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.6 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.5l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>' +
            '<span>Google 계정으로 로그인</span>' +
          '</button>' +
          '<div class="dka-note">진짜 Google OAuth 창을 띄우려면 <b>account.js</b> 상단의 <code>GOOGLE_CLIENT_ID</code>에 Client ID 1개만 넣으면 바로 켜져요!</div>'
      ) +
      '<div class="dka-divider">또는 지금 바로 체험하기</div>' +
      '<button type="button" class="dka-guest-btn" id="dka-start-guest">이름 정하고 프로필 만들기</button>' +
      backupSectionHTML();

    card.querySelector('[data-dka-close]').addEventListener('click', closeModal);
    var fakeBtn = document.getElementById('dka-fake-google');
    if (fakeBtn) {
      fakeBtn.addEventListener('click', function () {
        safePlay('tap');
        showToast('Google Client ID 연동 전이라 프로필 생성으로 이어갈게요!');
        pendingGoogleUser = { provider: 'google', email: '연동 대기중 (Client ID 입력 필요)', name: '', picture: '' };
        openSetupModal(pendingGoogleUser, false);
      });
    }
    document.getElementById('dka-start-guest').addEventListener('click', function () {
      safePlay('tap');
      pendingGoogleUser = { provider: 'guest', email: '로컬 프로필', name: '', picture: '' };
      openSetupModal(pendingGoogleUser, false);
    });
    if (hasClientId) mountGoogleButton();
    wireBackupSection(card);
    m.hidden = false;
  }

  function mountGoogleButton() {
    var slot = document.getElementById('dka-gis-btn');
    if (!slot || !GOOGLE_CLIENT_ID) return;
    function initGis() {
      try {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: function (resp) {
            var info = decodeJwtPayload(resp && resp.credential);
            if (!info) {
              showToast('구글 계정 정보를 읽지 못했어요.');
              return;
            }
            pendingGoogleUser = {
              provider: 'google',
              sub: info.sub || '',
              email: info.email || '',
              name: info.name || '',
              picture: info.picture || ''
            };
            if (profile && profile.sub && profile.sub === pendingGoogleUser.sub) {
              profile.email = pendingGoogleUser.email;
              profile.picture = pendingGoogleUser.picture;
              saveProfile(profile);
              showToast(profile.name + '님, 다시 오셨군요!');
              openProfileModal();
            } else {
              openSetupModal(pendingGoogleUser, false);
            }
          }
        });
        window.google.accounts.id.renderButton(slot, {
          theme: 'outline', size: 'large', text: 'signin_with', shape: 'pill', width: 320, locale: 'ko'
        });
      } catch (e) {}
    }
    if (window.google && window.google.accounts && window.google.accounts.id) {
      initGis();
      return;
    }
    if (!gisLoaded) {
      gisLoaded = true;
      var sc = document.createElement('script');
      sc.src = 'https://accounts.google.com/gsi/client';
      sc.async = true;
      sc.defer = true;
      sc.onload = initGis;
      document.head.appendChild(sc);
    }
  }

  function openSetupModal(baseUser, isEdit) {
    injectStyles();
    var m = ensureModal();
    var card = document.getElementById('dka-card');
    var selectedAv = (baseUser && baseUser.avatar) || (profile && isEdit ? profile.avatar : 'oman');
    var initName = isEdit && profile ? profile.name : ((baseUser && baseUser.name) || '');
    var avHtml = AVATARS.map(function (a) {
      return '<button type="button" class="dka-av-opt' + (a.id === selectedAv ? ' is-sel' : '') + '" data-dka-av="' + a.id + '">' +
        '<img class="dka-avatar-img" src="' + esc(a.src) + '" alt="' + esc(a.label) + '" style="width:42px;height:42px;border-color:' + a.ring + ';object-position:center 22%">' +
        '<span>' + esc(a.label) + '</span>' +
      '</button>';
    }).join('');

    card.innerHTML =
      '<div class="dka-head">' +
        '<h2>' + (isEdit ? '프로필 수정' : '트레이너 프로필 만들기') + '</h2>' +
        '<button type="button" class="dka-close" data-dka-close aria-label="닫기">&times;</button>' +
      '</div>' +
      '<p class="dka-sub">' + (isEdit ? '이름과 대표 아바타를 바꿀 수 있어요.' : '환영해요! 게임에서 불릴 <b>이름</b>을 알려 주세요. 첫 칭호 <b>신입 트레이너</b>도 바로 드려요!') + '</p>' +
      '<div class="dka-field">' +
        '<label for="dka-name-input">트레이너 이름 (1~12자)</label>' +
        '<input id="dka-name-input" class="dka-input" type="text" maxlength="12" placeholder="예: 둥이마스터" value="' + esc(initName) + '" autocomplete="nickname">' +
      '</div>' +
      '<div class="dka-field">' +
        '<label>대표 아바타 선택</label>' +
        '<div class="dka-av-grid">' + avHtml + '</div>' +
      '</div>' +
      '<button type="button" class="dka-guest-btn" id="dka-save-profile">' + (isEdit ? '저장하기' : '이 프로필로 시작하기') + '</button>';

    card.querySelector('[data-dka-close]').addEventListener('click', closeModal);
    card.querySelectorAll('[data-dka-av]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        safePlay('tap');
        selectedAv = btn.getAttribute('data-dka-av');
        card.querySelectorAll('[data-dka-av]').forEach(function (x) {
          x.classList.toggle('is-sel', x === btn);
        });
      });
    });
    var input = document.getElementById('dka-name-input');
    setTimeout(function () { try { input.focus(); } catch (e) {} }, 60);
    document.getElementById('dka-save-profile').addEventListener('click', function () {
      var name = String(input.value || '').trim();
      if (!name) {
        showToast('이름을 입력해 주세요!');
        try { input.focus(); } catch (e) {}
        return;
      }
      safePlay('upgrade');
      var next = {
        provider: (isEdit && profile ? profile.provider : (baseUser && baseUser.provider)) || 'guest',
        sub: (isEdit && profile ? profile.sub : (baseUser && baseUser.sub)) || '',
        email: (isEdit && profile ? profile.email : (baseUser && baseUser.email)) || '',
        picture: (isEdit && profile ? profile.picture : (baseUser && baseUser.picture)) || '',
        name: name.slice(0, 12),
        avatar: selectedAv,
        equippedTitle: (isEdit && profile && profile.equippedTitle) ? profile.equippedTitle : 'rookie',
        createdAt: (isEdit && profile && profile.createdAt) ? profile.createdAt : new Date().toISOString()
      };
      saveProfile(next);
      showToast(isEdit ? '프로필을 저장했어요!' : (next.name + '님, 프로필 완성! 칭호 [신입 트레이너] 획득!'));
      openProfileModal();
    });
    m.hidden = false;
  }

  function openProfileModal() {
    if (!profile) { openLoginModal(); return; }
    injectStyles();
    var m = ensureModal();
    var card = document.getElementById('dka-card');
    var ctx = getStatsContext();
    var eqDef = getTitleDef(profile.equippedTitle);
    var eqCol = RARITY_BADGE[eqDef.rarity] || RARITY_BADGE.C;
    var unlockedCount = 0;

    var titlesHtml = TITLE_DEFS.map(function (t) {
      var ok = !!t.check(ctx);
      if (ok) unlockedCount++;
      var eq = ok && profile.equippedTitle === t.id;
      var rb = RARITY_BADGE[t.rarity] || RARITY_BADGE.C;
      return '<div class="dka-title-row' + (ok ? '' : ' is-locked') + (eq ? ' is-equipped' : '') + '">' +
        '<div class="dka-title-info">' +
          '<div class="dka-title-name" style="color:' + rb.color + '">' + esc(t.name) + ' <span style="font-size:10px;opacity:.75">[' + t.rarity + ']</span></div>' +
          '<div class="dka-title-desc">' + esc(t.desc) + '</div>' +
        '</div>' +
        (ok
          ? '<button type="button" class="dka-title-btn' + (eq ? ' is-eq' : '') + '" data-dka-equip="' + t.id + '">' + (eq ? '장착 중' : '장착') + '</button>'
          : '<span class="dka-title-desc" style="flex:none">잠김</span>') +
      '</div>';
    }).join('');

    card.innerHTML =
      '<div class="dka-head">' +
        '<h2>내 프로필 &amp; 칭호</h2>' +
        '<button type="button" class="dka-close" data-dka-close aria-label="닫기">&times;</button>' +
      '</div>' +
      '<div class="dka-profile-hero">' +
        avatarMarkup(profile, 58) +
        '<div class="dka-profile-meta">' +
          '<div class="dka-profile-name">' + esc(profile.name) + '</div>' +
          '<div style="margin-top:5px"><span class="dka-lobby-chip-title" style="color:' + eqCol.color + ';background:' + eqCol.bg + ';border-color:' + eqCol.border + '">' + esc(eqDef.name) + '</span></div>' +
          '<div class="dka-profile-email">' + esc(profile.provider === 'google' ? ('Google · ' + (profile.email || '연동됨')) : '로컬 프로필') + (profile.createdAt ? (' · 가입 ' + formatDate(profile.createdAt)) : '') + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="dka-profile-stats">' +
        '<div class="dka-stat-box"><small>도감 수집</small><b>' + ctx.unique + '/' + ctx.totalCards + '</b></div>' +
        '<div class="dka-stat-box"><small>배틀 승리</small><b>' + ctx.wins + '승 ' + ctx.losses + '패</b></div>' +
        '<div class="dka-stat-box"><small>강화 카드</small><b>' + ctx.upgradedCount + '장</b></div>' +
      '</div>' +
      '<div class="dka-sec-title">칭호 목록 <span>' + unlockedCount + ' / ' + TITLE_DEFS.length + ' 해금</span></div>' +
      '<div class="dka-title-list">' + titlesHtml + '</div>' +
      '<div class="dka-actions">' +
        '<button type="button" class="dka-btn-sub" id="dka-edit-btn">이름 · 아바타 변경</button>' +
        '<button type="button" class="dka-btn-danger" id="dka-logout-btn">로그아웃</button>' +
      '</div>' +
      backupSectionHTML();

    card.querySelector('[data-dka-close]').addEventListener('click', closeModal);
    card.querySelectorAll('[data-dka-equip]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tid = btn.getAttribute('data-dka-equip');
        safePlay('tap');
        profile.equippedTitle = tid;
        saveProfile(profile);
        var td = getTitleDef(tid);
        showToast('칭호 [' + td.name + '] 장착 완료!');
        openProfileModal();
      });
    });
    document.getElementById('dka-edit-btn').addEventListener('click', function () {
      safePlay('tap');
      openSetupModal(profile, true);
    });
    document.getElementById('dka-logout-btn').addEventListener('click', function () {
      safePlay('tap');
      saveProfile(null);
      showToast('로그아웃했어요.');
      openLoginModal();
    });
    wireBackupSection(card);
    m.hidden = false;
  }

  /* ── 로비 프로필 배지 & 상단 버튼 ────────────────────────────────────── */
  function renderLobbyChip() {
    var top = document.querySelector('#ep-lobby .ep-lobby-top');
    if (!top) return;
    var existing = document.getElementById('dka-lobby-chip');
    if (!existing) {
      existing = document.createElement('button');
      existing.id = 'dka-lobby-chip';
      existing.type = 'button';
      existing.className = 'dka-lobby-chip';
      existing.addEventListener('click', function () {
        safePlay('tap');
        if (profile) openProfileModal();
        else openLoginModal();
      });
      top.appendChild(existing);
    }
    if (profile) {
      var td = getTitleDef(profile.equippedTitle);
      var rb = RARITY_BADGE[td.rarity] || RARITY_BADGE.C;
      existing.innerHTML =
        avatarMarkup(profile, 32) +
        '<div class="dka-lobby-chip-body">' +
          '<div class="dka-lobby-chip-row">' +
            '<span class="dka-lobby-chip-name">' + esc(profile.name) + '</span>' +
            '<span class="dka-lobby-chip-title" style="color:' + rb.color + ';background:' + rb.bg + ';border-color:' + rb.border + '">' + esc(td.name) + '</span>' +
          '</div>' +
        '</div>';
    } else {
      existing.innerHTML =
        '<span class="dka-avatar-badge" style="width:30px;height:30px;background:linear-gradient(135deg,#334155,#0f172a);border-color:rgba(255,226,133,.55);font-size:13px">?</span>' +
        '<div class="dka-lobby-chip-body">' +
          '<div class="dka-lobby-chip-row"><span class="dka-lobby-chip-name">계정 로그인</span></div>' +
        '</div>' +
        '<span class="dka-lobby-chip-cta">로그인</span>';
    }
  }

  function renderTopbarBtn() {
    var actions = document.querySelector('#topbar .topbar-actions');
    if (!actions) return;
    var btn = document.getElementById('dka-topbar-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'dka-topbar-btn';
      btn.type = 'button';
      btn.className = 'dka-topbar-btn';
      btn.addEventListener('click', function () {
        safePlay('tap');
        if (profile) openProfileModal();
        else openLoginModal();
      });
      actions.appendChild(btn);
    }
    btn.textContent = profile ? ('프로필 · ' + profile.name) : '로그인';
  }

  function boot() {
    injectStyles();
    renderLobbyChip();
    renderTopbarBtn();
    window.GameAccount = {
      getProfile: function () { return profile ? Object.assign({}, profile) : null; },
      openLogin: openLoginModal,
      openProfile: openProfileModal,
      getTitles: function () { return TITLE_DEFS.slice(); }
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
