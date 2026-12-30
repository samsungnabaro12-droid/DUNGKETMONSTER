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

  var ST = {
    combo: 0,
    totalHits: 0,
    totalCoins: 0,
    side: 1, // 1=오른쪽에서, -1=왼쪽에서
    lastTap: 0,
    cooldownUntil: 0,
    cooldownTimer: null,
    quote: '얼굴을 탭하면 찰싹! 할 때마다 +5 코인! (쿨타임 5초)'
  };
  var COOLDOWN_MS = 5000;

  function loadStats() {
    try {
      var raw = localStorage.getItem(TOTAL_KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o) {
          ST.totalHits = Number(o.hits) || 0;
          ST.totalCoins = Number(o.coins) || 0;
        }
      }
    } catch (e) {}
  }

  function saveStats() {
    try {
      localStorage.setItem(TOTAL_KEY, JSON.stringify({ hits: ST.totalHits, coins: ST.totalCoins }));
    } catch (e) {}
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

  function grantFiveCoins() {
    try {
      if (window.GameState && typeof window.GameState.addCurrency === 'function') {
        var cur = window.GameState.addCurrency({ coins: 5 });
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
      '.dks-stat b{font-family:"Do Hyeon","Pretendard",sans-serif;font-size:16px;color:#fff4c9;}'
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
        '<p class="dks-sub">※ 순수 개그용 뿅짝 미니게임! 한 번 누를 때마다 <b>+5 코인</b></p>' +
        '<div class="dks-stage" id="dks-stage">' +
          '<button type="button" class="dks-face-btn" id="dks-face-btn" aria-label="얼굴 눌러서 찰싹하고 5코인 얻기">' +
            '<div class="dks-face-img"></div>' +
            '<span class="dks-blush is-l"></span>' +
            '<span class="dks-blush is-r"></span>' +
          '</button>' +
          '<span class="dks-hand" id="dks-hand" aria-hidden="true">👋</span>' +
        '</div>' +
        '<p class="dks-quote" id="dks-quote">' + ST.quote + '</p>' +
        '<p class="dks-cool" id="dks-cool"></p>' +
        '<div class="dks-stats">' +
          '<div class="dks-stat"><small>연속 콤보</small><b id="dks-combo">0</b></div>' +
          '<div class="dks-stat"><small>누적 탭</small><b id="dks-hits">0</b></div>' +
          '<div class="dks-stat"><small>얻은 코인</small><b id="dks-coins">0</b></div>' +
        '</div>' +
      '</div>';
    m.addEventListener('click', function (e) { if (e.target === m) closeModal(); });
    document.body.appendChild(m);
    m.querySelector('#dks-close').addEventListener('click', closeModal);
    m.querySelector('#dks-face-btn').addEventListener('click', handleSlap);
    return m;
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
    if (now - ST.lastTap < 8000) ST.combo++;
    else ST.combo = 1;
    ST.lastTap = now;
    ST.totalHits++;
    ST.totalCoins += 5;
    ST.side = -ST.side;
    ST.quote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
    saveStats();
    grantFiveCoins();
    playSlapSound();

    var face = document.getElementById('dks-face-btn');
    var hand = document.getElementById('dks-hand');
    var stage = document.getElementById('dks-stage');
    if (face) {
      face.classList.remove('is-hit-r', 'is-hit-l');
      void face.offsetWidth;
      face.classList.add(ST.side > 0 ? 'is-hit-r' : 'is-hit-l');
    }
    if (hand) {
      hand.classList.remove('is-go-r', 'is-go-l');
      void hand.offsetWidth;
      hand.classList.add(ST.side > 0 ? 'is-go-r' : 'is-go-l');
    }
    if (stage) {
      var pop = document.createElement('span');
      pop.className = 'dks-pop';
      pop.textContent = SFX_WORDS[Math.floor(Math.random() * SFX_WORDS.length)];
      stage.appendChild(pop);
      var cp = document.createElement('span');
      cp.className = 'dks-coin-pop';
      cp.textContent = '+5 코인';
      stage.appendChild(cp);
      setTimeout(function () { if (pop.parentNode) pop.parentNode.removeChild(pop); }, 550);
      setTimeout(function () { if (cp.parentNode) cp.parentNode.removeChild(cp); }, 700);
    }
    updateStatsDom();
  }

  function openModal() {
    injectStyles();
    loadStats();
    var m = ensureModal();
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
  window.DungketSlap = { open: openModal };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountLobbyButton);
  else mountLobbyButton();
})();
