/* ==========================================================================
 *  둥켓몬 카드게임 v1.5 — 로비 하단 개그 클리커 ('고문기구')
 *   - 순수 개그/슬랩스틱 미니게임: 얼굴을 탭하면 만화 손이 휙 나와 찰싹!
 *   - 한 번 탭할 때마다 실제 GameState.addCurrency({ coins: 5 }) 지급
 * ========================================================================== */
(function () {
  'use strict';

  var STYLE_ID = 'dks-style';
  var MODAL_ID = 'dks-modal';
  var TOTAL_KEY = 'dk_slap_stats_v1';

  var QUOTES = [
    '어이쿠, 안경 비뚤어졌다!',
    '이 정도로는 끄떡없는데?',
    '오~ 5코인 기부 감사합니다.',
    '아! 오른쪽도 대칭 맞춰줘!',
    '손맛 좋네, 한 번 더?',
    '볼만 살짝 발그레해졌어.',
    '내 얼굴은 5코인보다 비싸다고!',
    '찰싹! 오늘 스트레스 다 풀리네~',
    '코인 벌기 참 쉽죠?',
    '잠깐만, 방금 안경 반짝였어!'
  ];

  var SFX_WORDS = ['짝!', '찰싹!', '딱!', '촥!', '뻥!'];

  /* v1.6.27: 무기 선택기 + 콤보 (항상 +5 코인 · 크리티컬 없음) */
  var WEAPONS = [
    { id: 'hand',    name: '맨손',    emoji: '👋', words: ['짝!', '찰싹!', '딱!', '촥!'],            hitLine: '손바닥이 시원하게 날아든다!' },
    { id: 'slipper', name: '슬리퍼',  emoji: '🩴', words: ['휙-찰싹!', '따귀!', '탁!', '슬리퍼 강타!'],  hitLine: '슬리퍼 밑창이 묵직하게 꽂힌다!' },
    { id: 'fan',     name: '부채',    emoji: '🪭', words: ['휙-촥!', '부채질 찰싹!', '파닥!'],          hitLine: '부채 바람이 얼굴을 때린다!' },
    { id: 'hammer',  name: '뿅망치',  emoji: '🔨', words: ['뿅!', '뽁!', '뿅망치 강타!'],              hitLine: '뿅망치가 머리에 뽁 하고 올라간다!' }
  ];
  var WEAPON_KEY = 'dk_slap_weapon_v1';
  var BASE_COINS = 5;

  /* v1.7.7: 고문기구 얼굴 5종 — 기존 라운지 얼굴 + v1.7 신규 얼굴 4종 (열 때마다 랜덤, 버튼으로 교체) */
  var FACES = [
    { id: 'lobby', name: '라운지 셀카',   src: 'assets/lobby-bg.jpg', size: '210% auto', pos: '50% 21%' },
    { id: 'v17_1', name: 'v1.7 신상 각도', src: 'assets/custom/face_v17_1.jpg?v=1.7.7', size: 'cover', pos: '50% 50%' },
    { id: 'v17_2', name: 'v1.7 근엄 정면', src: 'assets/custom/face_v17_2.jpg?v=1.7.7', size: 'cover', pos: '50% 50%' },
    { id: 'v17_3', name: 'v1.7 레전드 포효', src: 'assets/custom/face_v17_3.jpg?v=1.7.7', size: 'cover', pos: '50% 50%' },
    { id: 'v17_4', name: 'v1.7 상큼 미소', src: 'assets/custom/face_v17_4.jpg?v=1.7.7', size: 'cover', pos: '50% 50%' }
  ];
  var lastFaceIdx = -1;

  var ST = {
    combo: 0,
    bestCombo: 0,
    totalHits: 0,
    totalCoins: 0,
    crits: 0,
    weapon: 'hand',
    face: 0,
    side: 1, // 1=오른쪽에서, -1=왼쪽에서
    lastTap: 0,
    cooldownUntil: 0,
    cooldownTimer: null,
    quote: '얼굴을 탭하면 찰싹! 한 번에 +5 코인! (쿨타임 5초)'
  };
  var COOLDOWN_MS = 5000;

  function weaponOf(id) {
    for (var i = 0; i < WEAPONS.length; i++) if (WEAPONS[i].id === id) return WEAPONS[i];
    return WEAPONS[0];
  }
  function curWeapon() { return weaponOf(ST.weapon); }

  function loadStats() {
    try {
      var raw = localStorage.getItem(TOTAL_KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o) {
          ST.totalHits = Number(o.hits) || 0;
          ST.totalCoins = Number(o.coins) || 0;
          ST.bestCombo = Number(o.bestCombo) || 0;
          ST.crits = Number(o.crits) || 0;
        }
      }
    } catch (e) {}
    try {
      var w = localStorage.getItem(WEAPON_KEY);
      if (w && weaponOf(w).id === w) ST.weapon = w;
    } catch (e2) {}
  }

  function saveStats() {
    try {
      localStorage.setItem(TOTAL_KEY, JSON.stringify({ hits: ST.totalHits, coins: ST.totalCoins, bestCombo: ST.bestCombo, crits: ST.crits }));
    } catch (e) {}
  }
  function saveWeapon() {
    try { localStorage.setItem(WEAPON_KEY, ST.weapon); } catch (e) {}
  }

  function triggerSlapAudio(ctx) {
    var now = ctx.currentTime;
    // 1) 날카로운 손바닥 스냅 (찰-!)
    var snapLen = Math.floor(ctx.sampleRate * 0.055);
    var snapBuf = ctx.createBuffer(1, snapLen, ctx.sampleRate);
    var sData = snapBuf.getChannelData(0);
    for (var i = 0; i < snapLen; i++) {
      sData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / snapLen, 3.0);
    }
    var snapSrc = ctx.createBufferSource();
    snapSrc.buffer = snapBuf;
    var snapHp = ctx.createBiquadFilter();
    snapHp.type = 'highpass';
    snapHp.frequency.setValueAtTime(2200, now);
    var snapGain = ctx.createGain();
    snapGain.gain.setValueAtTime(0.78, now);
    snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    snapSrc.connect(snapHp);
    snapHp.connect(snapGain);
    snapGain.connect(ctx.destination);
    snapSrc.start(now);

    // 2) 찰진 볼 크랙 (-싹!)
    var crackLen = Math.floor(ctx.sampleRate * 0.14);
    var crackBuf = ctx.createBuffer(1, crackLen, ctx.sampleRate);
    var cData = crackBuf.getChannelData(0);
    for (var j = 0; j < crackLen; j++) {
      cData[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / crackLen, 1.8);
    }
    var crackSrc = ctx.createBufferSource();
    crackSrc.buffer = crackBuf;
    var crackBp = ctx.createBiquadFilter();
    crackBp.type = 'bandpass';
    crackBp.frequency.setValueAtTime(1950, now);
    crackBp.frequency.exponentialRampToValueAtTime(920, now + 0.13);
    crackBp.Q.setValueAtTime(0.9, now);
    var crackGain = ctx.createGain();
    crackGain.gain.setValueAtTime(0.68, now);
    crackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    crackSrc.connect(crackBp);
    crackBp.connect(crackGain);
    crackGain.connect(ctx.destination);
    crackSrc.start(now);

    // 3) 통통한 저음 임팩트
    var osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.085);
    var oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.42, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  function playSlapSound() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ctx = playSlapSound._ctx || (playSlapSound._ctx = new AC());
      if (ctx.state === 'suspended') {
        ctx.resume().then(function () {
          try { triggerSlapAudio(ctx); } catch (e) {}
        }).catch(function () {});
      } else {
        triggerSlapAudio(ctx);
      }
    } catch (e) {}
  }

  function grantCoins(amount) {
    try {
      if (window.GameState && typeof window.GameState.addCurrency === 'function') {
        var cur = window.GameState.addCurrency({ coins: amount });
        var lc = document.getElementById('lobby-res-coin');
        if (lc && cur && cur.coins != null) lc.textContent = Number(cur.coins).toLocaleString();
        var hc = document.getElementById('res-coin');
        if (hc && cur && cur.coins != null) hc.textContent = Number(cur.coins).toLocaleString();
      }
    } catch (e) {}
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var css = [
      '.ep-lobby-bottom-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%;margin-top:2px;}',
      '.dks-lobby-btn{width:100%;min-width:0;height:38px;padding:0 10px;border-radius:999px;border:1.5px solid rgba(255,226,133,.52);background:linear-gradient(180deg,rgba(28,41,70,.92),rgba(13,20,38,.94));color:#ffeab0;font-family:"Do Hyeon","Pretendard",sans-serif;font-size:13px;letter-spacing:.02em;white-space:nowrap;cursor:pointer;box-shadow:0 6px 16px rgba(0,0,0,.38);order:2;}',
      '.dks-lobby-btn:active{transform:scale(.95);}',
      '.dks-backdrop{position:fixed;inset:0;z-index:2680;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(4,8,18,.82);}',
      '.dks-backdrop[hidden]{display:none !important;}',
      '.dks-card{width:100%;max-width:360px;border-radius:22px;border:2px solid rgba(255,226,133,.58);background:linear-gradient(180deg,#1c2844 0%,#0f1628 100%);box-shadow:0 18px 44px rgba(0,0,0,.62);padding:16px;color:#f8fafc;text-align:center;font-family:"Pretendard",-apple-system,sans-serif;}',
      '.dks-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;}',
      '.dks-head h2{margin:0;font-family:"Do Hyeon","Pretendard",sans-serif;font-size:19px;color:#ffeab0;}',
      '.dks-close{width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,226,133,.4);background:rgba(255,255,255,.08);color:#ffeab0;font-size:19px;cursor:pointer;}',
      '.dks-sub{margin:0 0 10px;font-size:11.5px;color:#94a3b8;}',
      '.dks-stage{position:relative;width:236px;height:236px;margin:6px auto 12px;display:flex;align-items:center;justify-content:center;user-select:none;-webkit-user-select:none;touch-action:manipulation;}',
      '.dks-face-btn{position:relative;width:186px;height:186px;border-radius:50%;border:4px solid #ffe285;padding:0;overflow:hidden;cursor:pointer;background:#0f172a;box-shadow:0 10px 26px rgba(0,0,0,.5);-webkit-tap-highlight-color:transparent;}',
      '.dks-face-img{width:100%;height:100%;background-image:url("assets/lobby-bg.jpg");background-size:210% auto;background-position:50% 21%;background-repeat:no-repeat;pointer-events:none;}',
      '.dks-blush{position:absolute;top:56%;width:38px;height:22px;border-radius:50%;background:rgba(251,113,133,.58);opacity:0;pointer-events:none;transition:opacity .28s ease;}',
      '.dks-blush.is-l{left:22px;}',
      '.dks-blush.is-r{right:22px;}',
      '.dks-face-btn.is-hit-r{animation:dksWobbleR .26s ease;}',
      '.dks-face-btn.is-hit-l{animation:dksWobbleL .26s ease;}',
      '.dks-face-btn.is-hit-r .dks-blush.is-r,.dks-face-btn.is-hit-l .dks-blush.is-l{opacity:1;}',
      '@keyframes dksWobbleR{0%{transform:translateX(0) rotate(0)}25%{transform:translateX(-14px) rotate(-10deg) scale(.96)}60%{transform:translateX(6px) rotate(4deg)}100%{transform:translateX(0) rotate(0)}}',
      '@keyframes dksWobbleL{0%{transform:translateX(0) rotate(0)}25%{transform:translateX(14px) rotate(10deg) scale(.96)}60%{transform:translateX(-6px) rotate(-4deg)}100%{transform:translateX(0) rotate(0)}}',
      '.dks-hand{position:absolute;top:44%;font-size:66px;line-height:1;pointer-events:none;opacity:0;z-index:5;filter:drop-shadow(0 6px 10px rgba(0,0,0,.45));}',
      '.dks-hand.is-go-r{right:-16px;animation:dksHandR .28s ease-out;}',
      '.dks-hand.is-go-l{left:-16px;animation:dksHandL .28s ease-out;}',
      '@keyframes dksHandR{0%{opacity:0;transform:translate(64px,-18px) rotate(28deg) scale(.85)}35%{opacity:1;transform:translate(-52px,-10px) rotate(-22deg) scale(1.12)}100%{opacity:0;transform:translate(20px,8px) rotate(10deg) scale(.9)}}',
      '@keyframes dksHandL{0%{opacity:0;transform:translate(-64px,-18px) rotate(-28deg) scaleX(-1) scale(.85)}35%{opacity:1;transform:translate(52px,-10px) rotate(22deg) scaleX(-1) scale(1.12)}100%{opacity:0;transform:translate(-20px,8px) rotate(-10deg) scaleX(-1) scale(.9)}}',
      '.dks-pop{position:absolute;left:50%;top:18%;font-family:"Do Hyeon","Pretendard",sans-serif;font-size:28px;color:#fde047;text-shadow:0 3px 0 #7c2d12,0 0 12px rgba(251,191,36,.8);pointer-events:none;z-index:6;animation:dksPop .52s ease-out forwards;}',
      '.dks-coin-pop{position:absolute;left:50%;top:6%;font-family:"Do Hyeon","Pretendard",sans-serif;font-size:18px;color:#86efac;text-shadow:0 2px 0 #14532d;pointer-events:none;z-index:6;animation:dksCoin .68s ease-out forwards;}',
      '@keyframes dksPop{0%{opacity:0;transform:translate(-50%,10px) scale(.6)}25%{opacity:1;transform:translate(-50%,-8px) scale(1.25)}100%{opacity:0;transform:translate(-50%,-28px) scale(1)}}',
      '@keyframes dksCoin{0%{opacity:0;transform:translate(-50%,8px)}25%{opacity:1;transform:translate(-50%,-6px)}100%{opacity:0;transform:translate(-50%,-36px)}}',
      '.dks-face-btn.is-cooling{opacity:.58;filter:grayscale(.35);cursor:not-allowed;}',
      '.dks-cool{margin:-4px 0 8px;min-height:18px;font-size:12px;font-weight:800;color:#7dd3fc;}',
      '.dks-quote{min-height:22px;margin:0 0 10px;font-size:13px;font-weight:700;color:#fde68a;}',
      '.dks-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px;}',
      '.dks-stat{padding:7px 4px;border-radius:11px;border:1px solid rgba(148,163,184,.25);background:rgba(10,16,32,.72);}',
      '.dks-stat small{display:block;font-size:10.5px;color:#94a3b8;}',
      '.dks-stat b{font-family:"Do Hyeon","Pretendard",sans-serif;font-size:16px;color:#fff4c9;}',
      /* v1.6.25: 무기 선택기 · 콤보 배지 · 크리티컬 */
      '.dks-weapons{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:0 0 10px;}',
      '.dks-wbtn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;height:52px;border-radius:12px;border:1.5px solid rgba(148,163,184,.3);background:rgba(15,23,42,.78);color:#cbd5e1;font-family:"Pretendard",sans-serif;font-size:11px;font-weight:800;cursor:pointer;padding:0;line-height:1.1;}',
      '.dks-wbtn em{font-style:normal;font-size:19px;line-height:1;}',
      '.dks-wbtn.is-on{border-color:#fde047;background:linear-gradient(180deg,rgba(80,62,20,.75),rgba(20,16,10,.82));color:#fff3c4;box-shadow:0 0 0 2px rgba(253,224,71,.22),0 0 14px rgba(253,224,71,.22);}',
      '.dks-wbtn:active{transform:scale(.95);}',
      '.dks-combo-badge{position:absolute;top:-2px;left:50%;transform:translateX(-50%);padding:4px 12px;border-radius:999px;font-family:"Do Hyeon","Pretendard",sans-serif;font-size:15px;font-weight:900;color:#fff7d6;background:linear-gradient(90deg,#f97316,#facc15);box-shadow:0 4px 14px rgba(249,115,22,.45);white-space:nowrap;z-index:7;opacity:0;pointer-events:none;transition:opacity .2s ease;}',
      '.dks-combo-badge.is-on{opacity:1;animation:dksComboPop .34s cubic-bezier(.2,1.5,.4,1);}',
      '@keyframes dksComboPop{0%{transform:translateX(-50%) scale(.6)}60%{transform:translateX(-50%) scale(1.18)}100%{transform:translateX(-50%) scale(1)}}',
      '.dks-pop.is-crit{font-size:34px;color:#fff3c4;text-shadow:0 3px 0 #b91c1c,0 0 16px rgba(253,224,71,.95);animation:dksCritPop .72s ease-out forwards;}',
      '.dks-coin-pop.is-crit{font-size:23px;color:#fde047;text-shadow:0 2px 0 #7c2d12,0 0 12px rgba(253,224,71,.85);}',
      '@keyframes dksCritPop{0%{opacity:0;transform:translate(-50%,10px) scale(.4) rotate(-8deg)}22%{opacity:1;transform:translate(-50%,-10px) scale(1.4) rotate(4deg)}40%{transform:translate(-50%,-10px) scale(1.02) rotate(-2deg)}100%{opacity:0;transform:translate(-50%,-36px) scale(1.12)}}',
      '.dks-hand.is-w-hammer{font-size:74px;filter:drop-shadow(0 6px 12px rgba(0,0,0,.55));}',
      '.dks-hand.is-w-fan{font-size:72px;}',
      '.dks-hand.is-w-slipper{font-size:70px;}',
      /* v1.7.7: 얼굴 교체 바 (새 얼굴 4종 + 기존 얼굴) */
      '.dks-face-bar{display:flex;align-items:center;justify-content:center;gap:8px;margin:-6px 0 8px;}',
      '.dks-face-name{font-size:11px;font-weight:800;color:#fcd34d;letter-spacing:.01em;}',
      '.dks-face-next{height:28px;padding:0 11px;border-radius:999px;border:1px solid rgba(255,226,133,.45);background:rgba(255,226,133,.12);color:#ffeab0;font-family:"Pretendard",sans-serif;font-size:11.5px;font-weight:800;cursor:pointer;white-space:nowrap;}',
      '.dks-face-next:active{transform:scale(.95);}'
    ].join('\n');
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = css;
    document.head.appendChild(st);
  }

  function ensureModal() {
    var m = document.getElementById(MODAL_ID);
    if (m) return m;
    m = document.createElement('div');
    m.id = MODAL_ID;
    m.className = 'dks-backdrop';
    m.hidden = true;
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.setAttribute('aria-label', '고문기구 개그 클리커');
    m.innerHTML =
      '<div class="dks-card">' +
        '<div class="dks-head">' +
          '<h2>고문기구 · 찰싹 클리커</h2>' +
          '<button type="button" class="dks-close" id="dks-close" aria-label="닫기">&times;</button>' +
        '</div>' +
        '<p class="dks-sub">※ 순수 개그용 뿅짝 미니게임! 한 번에 <b>+5 코인</b> (쿨타임 5초)</p>' +
        '<div class="dks-weapons" id="dks-weapons" role="group" aria-label="무기 선택"></div>' +
        '<div class="dks-stage" id="dks-stage">' +
          '<span class="dks-combo-badge" id="dks-combo-badge" aria-hidden="true"></span>' +
          '<button type="button" class="dks-face-btn" id="dks-face-btn" aria-label="얼굴 눌러서 찰싹하고 코인 얻기">' +
            '<div class="dks-face-img" id="dks-face-img"></div>' +
            '<span class="dks-blush is-l"></span>' +
            '<span class="dks-blush is-r"></span>' +
          '</button>' +
          '<span class="dks-hand" id="dks-hand" aria-hidden="true">👋</span>' +
        '</div>' +
        '<div class="dks-face-bar">' +
          '<span class="dks-face-name" id="dks-face-name"></span>' +
          '<button type="button" class="dks-face-next" id="dks-face-next" aria-label="다음 얼굴로 바꾸기">🔄 얼굴 바꾸기</button>' +
        '</div>' +
        '<p class="dks-quote" id="dks-quote">' + ST.quote + '</p>' +
        '<p class="dks-cool" id="dks-cool"></p>' +
        '<div class="dks-stats">' +
          '<div class="dks-stat"><small>연속 콤보</small><b id="dks-combo">0</b></div>' +
          '<div class="dks-stat"><small>누적 탭</small><b id="dks-hits">0</b></div>' +
          '<div class="dks-stat"><small>얻은 코인</small><b id="dks-coins">0</b></div>' +
        '</div>' +
      '</div>';
    m.addEventListener('click', function (e) {
      if (e.target === m) { closeModal(); return; }
      var wb = e.target && e.target.closest ? e.target.closest('[data-dks-weapon]') : null;
      if (wb) {
        var wid = wb.getAttribute('data-dks-weapon');
        if (weaponOf(wid).id === wid && ST.weapon !== wid) {
          ST.weapon = wid;
          saveWeapon();
          try { if (window.GameAudio && window.GameAudio.play) window.GameAudio.play('tap'); } catch (err) {}
          renderWeapons();
          var w = curWeapon();
          ST.quote = w.emoji + ' ' + w.name + ' 장착! ' + w.hitLine;
          updateStatsDom();
        }
      }
    });
    document.body.appendChild(m);
    m.querySelector('#dks-close').addEventListener('click', closeModal);
    m.querySelector('#dks-face-btn').addEventListener('click', handleSlap);
    m.querySelector('#dks-face-next').addEventListener('click', nextFace);
    renderWeapons();
    return m;
  }

  function faceOf(idx) {
    var n = FACES.length;
    var i = ((Math.floor(Number(idx) || 0) % n) + n) % n;
    return { idx: i, face: FACES[i] };
  }

  function applyFace() {
    var f = faceOf(ST.face);
    var el = document.getElementById('dks-face-img');
    if (el) {
      el.style.backgroundImage = 'url("' + f.face.src + '")';
      el.style.backgroundSize = f.face.size;
      el.style.backgroundPosition = f.face.pos;
    }
    var nm = document.getElementById('dks-face-name');
    if (nm) nm.textContent = f.face.name;
  }

  function pickRandomFace() {
    var n = FACES.length;
    var i = Math.floor(Math.random() * n);
    if (n > 1 && i === lastFaceIdx) i = (i + 1) % n;
    lastFaceIdx = i;
    ST.face = i;
  }

  function nextFace() {
    var cur = faceOf(ST.face).idx;
    ST.face = (cur + 1) % FACES.length;
    lastFaceIdx = ST.face;
    applyFace();
    try { if (window.GameAudio && window.GameAudio.play) window.GameAudio.play('tap'); } catch (e) {}
  }

  function renderWeapons() {
    var wrap = document.getElementById('dks-weapons');
    if (!wrap) return;
    var html = '';
    for (var i = 0; i < WEAPONS.length; i++) {
      var w = WEAPONS[i];
      var on = ST.weapon === w.id;
      html += '<button type="button" class="dks-wbtn' + (on ? ' is-on' : '') + '" data-dks-weapon="' + w.id + '" aria-pressed="' + (on ? 'true' : 'false') + '" title="' + w.name + '">' +
        '<em aria-hidden="true">' + w.emoji + '</em><span>' + w.name + '</span></button>';
    }
    wrap.innerHTML = html;
  }

  function updateStatsDom() {
    var c = document.getElementById('dks-combo');
    var h = document.getElementById('dks-hits');
    var co = document.getElementById('dks-coins');
    var q = document.getElementById('dks-quote');
    if (c) c.textContent = ST.combo + '연타';
    if (h) h.textContent = ST.totalHits.toLocaleString() + '회';
    if (co) co.textContent = '+' + ST.totalCoins.toLocaleString();
    if (q) q.textContent = ST.quote;
  }

  function syncCooldownUI() {
    var face = document.getElementById('dks-face-btn');
    var cool = document.getElementById('dks-cool');
    var rem = Math.max(0, ST.cooldownUntil - Date.now());
    if (rem > 0) {
      if (face) face.classList.add('is-cooling');
      if (cool) cool.textContent = '쿨타임 ' + (rem / 1000).toFixed(1) + '초 남음';
    } else {
      if (face) face.classList.remove('is-cooling');
      if (cool) cool.textContent = '지금 탭 가능! (+5 코인)';
      if (ST.cooldownTimer) {
        clearInterval(ST.cooldownTimer);
        ST.cooldownTimer = null;
      }
    }
  }

  function startCooldown() {
    ST.cooldownUntil = Date.now() + COOLDOWN_MS;
    if (ST.cooldownTimer) clearInterval(ST.cooldownTimer);
    syncCooldownUI();
    ST.cooldownTimer = setInterval(syncCooldownUI, 100);
  }

  function handleSlap() {
    var now = Date.now();
    if (now < ST.cooldownUntil) {
      syncCooldownUI();
      return;
    }
    startCooldown();
    var w = curWeapon();
    if (now - ST.lastTap < 8000) ST.combo++;
    else ST.combo = 1;
    if (ST.combo > ST.bestCombo) ST.bestCombo = ST.combo;
    ST.lastTap = now;
    ST.totalHits++;
    var gained = BASE_COINS;
    ST.totalCoins += gained;
    ST.side = -ST.side;
    ST.quote = w.emoji + ' ' + w.hitLine + ' ' + QUOTES[Math.floor(Math.random() * QUOTES.length)];
    saveStats();
    grantCoins(gained);
    playSlapSound();
    try { if (window.DungketExtras && typeof window.DungketExtras.bump === 'function') window.DungketExtras.bump('slap', 1); } catch (e) {}

    var face = document.getElementById('dks-face-btn');
    var hand = document.getElementById('dks-hand');
    var stage = document.getElementById('dks-stage');
    if (face) {
      face.classList.remove('is-hit-r', 'is-hit-l');
      void face.offsetWidth;
      face.classList.add(ST.side > 0 ? 'is-hit-r' : 'is-hit-l');
    }
    if (hand) {
      hand.textContent = w.emoji;
      hand.className = 'dks-hand is-w-' + w.id;
      void hand.offsetWidth;
      hand.classList.add(ST.side > 0 ? 'is-go-r' : 'is-go-l');
      hand.style.fontSize = '';
    }
    if (stage) {
      var pop = document.createElement('span');
      pop.className = 'dks-pop';
      pop.textContent = w.words[Math.floor(Math.random() * w.words.length)];
      stage.appendChild(pop);
      var cp = document.createElement('span');
      cp.className = 'dks-coin-pop';
      cp.textContent = '+' + gained + ' 코인';
      stage.appendChild(cp);
      setTimeout(function () { if (pop.parentNode) pop.parentNode.removeChild(pop); }, 550);
      setTimeout(function () { if (cp.parentNode) cp.parentNode.removeChild(cp); }, 700);
    }
    var badge = document.getElementById('dks-combo-badge');
    if (badge) {
      if (ST.combo >= 2) {
        badge.textContent = '🔥 ' + ST.combo + ' COMBO!';
        badge.classList.remove('is-on');
        void badge.offsetWidth;
        badge.classList.add('is-on');
      } else {
        badge.classList.remove('is-on');
      }
    }
    updateStatsDom();
  }

  function openModal() {
    injectStyles();
    loadStats();
    var m = ensureModal();
    pickRandomFace();
    applyFace();
    updateStatsDom();
    syncCooldownUI();
    m.hidden = false;
  }

  function closeModal() {
    var m = document.getElementById(MODAL_ID);
    if (m) m.hidden = true;
  }

  function mountLobbyButton() {
    injectStyles();
    var controls = document.querySelector('#ep-lobby .ep-lobby-controls');
    if (!controls || document.getElementById('dks-lobby-btn')) return;
    var row = controls.querySelector('.ep-lobby-bottom-row');
    if (!row) {
      row = document.createElement('div');
      row.className = 'ep-lobby-bottom-row';
      controls.appendChild(row);
    }
    var btn = document.createElement('button');
    btn.id = 'dks-lobby-btn';
    btn.type = 'button';
    btn.className = 'dks-lobby-btn';
    btn.textContent = '고문기구';
    btn.title = '개그용 찰싹 클리커 (+5 코인 · 쿨타임 5초)';
    btn.addEventListener('click', function () {
      try { if (window.GameAudio && window.GameAudio.play) window.GameAudio.play('tap'); } catch (e) {}
      openModal();
    });
    row.appendChild(btn);
  }

  loadStats();
  window.DungketSlap = { open: openModal, WEAPONS: WEAPONS, FACES: FACES, nextFace: nextFace };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountLobbyButton);
  else mountLobbyButton();
})();
