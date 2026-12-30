/* =========================================================
   smug-ad-v14.js — v1.4 1분 기습 거만 얼굴 팝업 광고
   - 게임 시작 후 60초마다 광고창 스타일로 얼굴 사진(24종) + 거만한 멘트(30종) 기습 등장
   - 닫기(✕ / 배경 / ESC / 하단 버튼) 즉시 깔끔하게 닫힘 (가짜 X 없음)
   ========================================================= */
(function () {
  'use strict';

  var INTERVAL_MS = 60000; // 1분마다
  var FIRST_DELAY_MS = 60000; // 게임 시작 1분 뒤 첫 기습 등장

  var IMAGES = [
    // 풀 일러스트 히어로 7종
    { src: 'assets/custom/doong_10_50000.jpg', tag: '오만둥 5만원권 스페셜' },
    { src: 'assets/cards/doong_flex.jpg', tag: '둥플렉스 VIP 에디션' },
    { src: 'assets/lobby-bg.jpg', tag: '라운지 공식 모델' },
    { src: 'assets/cards/fire_ignir.jpg', tag: '불꽃 EX 광고주' },
    { src: 'assets/cards/water_leviathra.jpg', tag: '파도 EX 광고주' },
    { src: 'assets/cards/dark_06_ex_sovereign.jpg', tag: '어둠 EX 광고주' },
    { src: 'assets/coin.jpg', tag: '황금코인 대표 얼굴' },

    // v1.4 신규 2×2 얼굴 합성 시트 크롭 17종
    { sheet: 'assets/sheets/v14_fire_b.jpg', col: 1, row: 1, tag: '불꽃 v1.4 스폰서' },
    { sheet: 'assets/sheets/v14_fire_a.jpg', col: 0, row: 0, tag: '화염 신상 얼굴' },
    { sheet: 'assets/sheets/v14_dragon_c.jpg', col: 1, row: 1, tag: '성룡제 UR 스폰서' },
    { sheet: 'assets/sheets/v14_dragon_a.jpg', col: 0, row: 1, tag: '드래곤 VIP 얼굴' },
    { sheet: 'assets/sheets/v14_dragon_b.jpg', col: 1, row: 0, tag: '용의 제국 모델' },
    { sheet: 'assets/sheets/v14_dark_a.jpg', col: 1, row: 0, tag: '어둠의 지배자 광고' },
    { sheet: 'assets/sheets/v14_dark_b.jpg', col: 0, row: 1, tag: '다크 포스 모델' },
    { sheet: 'assets/sheets/v14_dark_c.jpg', col: 1, row: 1, tag: '심연 UR 스폰서' },
    { sheet: 'assets/sheets/v14_grass_a.jpg', col: 0, row: 0, tag: '숲의 제왕 광고' },
    { sheet: 'assets/sheets/v14_grass_b.jpg', col: 1, row: 1, tag: '에메랄드 모델' },
    { sheet: 'assets/sheets/v14_lightning_a.jpg', col: 1, row: 0, tag: '번개 스피드 모델' },
    { sheet: 'assets/sheets/v14_lightning_b.jpg', col: 0, row: 1, tag: '썬더 VIP 광고' },
    { sheet: 'assets/sheets/v14_fight_a.jpg', col: 0, row: 0, tag: '격투 챔피언 광고' },
    { sheet: 'assets/sheets/v14_fight_b.jpg', col: 1, row: 1, tag: '투기장 공식 모델' },
    { sheet: 'assets/sheets/v14_metal_a.jpg', col: 1, row: 0, tag: '강철 포스 광고' },
    { sheet: 'assets/sheets/v14_fairy_a.jpg', col: 0, row: 0, tag: '페어리 센터 얼굴' },
    { sheet: 'assets/sheets/v14_colorless_a.jpg', col: 1, row: 1, tag: '무색 레전드 모델' }
  ];

  var LINES = [
    '내가 이 게임의 얼굴인데, 뽑기 운도 내 기분 따라 간다?',
    '아직도 오만둥 EX 없는 거야? 난 이미 열 장쯤 들고 있는데~',
    '그 덱으로 배틀 누르는 용기 하나는 인정해 줄게. 진짜로.',
    '잠깐 멈춰 봐. 이 완벽한 안경 핏 좀 감상하고 가.',
    '1분 지났으니까 나 한 번 더 봐야지? 안 보면 손해야.',
    '네 덱 보니까... 음, 그래. 열심히는 했네.',
    '팩 뜯기 전에 나한테 인사부터 하는 게 국룰 아니야?',
    '나보다 잘생긴 카드 있으면 말해 봐. 아, 없지. 전부 나니까.',
    '지금 코인 좀 모았다고 우쭐하지 마. 나한텐 푼돈이야.',
    '승률 올리고 싶지? 그럼 일단 내 얼굴을 경건하게 바라봐.',
    '도전과제 깨는 속도가 좀 느린데? 내가 하면 10분 컷임.',
    '방금 UR 기대했지? 흠, 내 기분 풀리면 생각해 볼게.',
    '광고가 좀 자주 뜬다고? 미안, 내가 너무 인기 많아서 그래.',
    '합성 실패할 일은 없겠지만, 실력 부족은 내가 못 고쳐 줘.',
    '이 게임에서 제일 빛나는 게 뭔지 알아? 카드? 아니, 내 미소.',
    '잠깐 쉬어 가는 타임~ 어차피 다음 판도 나 보면서 할 거잖아?',
    'AI한테도 고전하는 건 아니지? 응? 괜찮아, 비밀로 해 줄게.',
    '319종 다 모으려면 아직 멀었네~ 난 기획 단계부터 다 가졌는데.',
    '지금 화면 캡처하고 싶지? 허락해 줄게, 평생 간직해.',
    '천장 없애서 아쉽지? 근데 난 원래 실력으로 뽑는 스타일이라~',
    '네가 10연차 누를 때마다 내 초상권 가치도 같이 오른다?',
    '내 얼굴 보고 웃었으면 이미 1패야. 인정해.',
    '잠깐, 버튼 누르기 전에 나랑 눈 맞춤 3초. 시작!',
    '오만둥보다 빛나는 건 오직 나뿐. 반박 안 받는다.',
    '솔직히 이 게임 BGM보다 내 존재감이 더 크지 않아?',
    '이 팝업 닫아 봤자 60초 뒤에 또 올 건데? 그리워질걸?',
    '오늘의 행운 아이템: 내 사진. 효과: 그냥 기분 좋아짐.',
    '카드 강화해서 뭐 해, 어차피 최고 스펙은 내 얼굴인데.',
    '배틀에서 져도 내 얼굴 보면서 힐링해. 아, 물론 승리는 내 몫.',
    '스폰서 말씀: 다음 1분도 나만 믿고 따라와!'
  ];

  var lastImgIdx = -1;
  var lastLineIdx = -1;
  var overlayEl = null;
  var timerId = null;
  var started = false;
  var shownCount = 0;

  function pickNext(arr, prevIdx) {
    if (!arr.length) return { idx: 0, item: null };
    if (arr.length === 1) return { idx: 0, item: arr[0] };
    var idx = prevIdx;
    var tries = 0;
    while (idx === prevIdx && tries < 10) {
      idx = Math.floor(Math.random() * arr.length);
      tries++;
    }
    return { idx: idx, item: arr[idx] };
  }

  function injectStyles() {
    if (document.getElementById('smug-ad-v14-style')) return;
    var style = document.createElement('style');
    style.id = 'smug-ad-v14-style';
    style.textContent = [
      '.smug-ad-backdrop{position:fixed;inset:0;z-index:9990;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(4,7,18,.78);backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);animation:smugAdFade .18s ease-out;}',
      '.smug-ad-card{position:relative;width:min(360px,100%);border-radius:20px;overflow:hidden;border:2px solid #f7cf5f;background:linear-gradient(160deg,#162044 0%,#0b1024 62%,#1e1730 100%);box-shadow:0 24px 70px rgba(0,0,0,.68),0 0 0 1px rgba(255,232,140,.28) inset,0 0 38px rgba(247,207,95,.28);color:#f7f4e8;animation:smugAdPop .26s cubic-bezier(.18,1.25,.35,1);}',
      '.smug-ad-topbar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;background:linear-gradient(90deg,#ffd866 0%,#d79c1f 55%,#f4c84d 100%);color:#1b1203;}',
      '.smug-ad-badges{display:flex;align-items:center;gap:6px;min-width:0;}',
      '.smug-ad-pill{flex:none;display:inline-flex;align-items:center;padding:2px 7px;border-radius:999px;background:#1b1203;color:#ffe285;font-size:10px;font-weight:900;letter-spacing:.08em;}',
      '.smug-ad-sponsor{font-size:12px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.smug-ad-close{flex:none;width:30px;height:30px;border:none;border-radius:999px;background:rgba(27,18,3,.18);color:#1b1203;font-size:16px;font-weight:900;line-height:1;cursor:pointer;display:grid;place-items:center;transition:transform .12s,background .12s;}',
      '.smug-ad-close:hover,.smug-ad-close:active{background:rgba(27,18,3,.34);transform:scale(.94);}',
      '.smug-ad-media{position:relative;margin:12px 12px 0;border-radius:14px;overflow:hidden;border:1.5px solid rgba(255,216,102,.55);background:#070a15;aspect-ratio:4/3;box-shadow:0 10px 26px rgba(0,0,0,.45);}',
      '.smug-ad-media img{width:100%;height:100%;object-fit:cover;object-position:center 28%;display:block;}',
      '.smug-ad-sheet-tile{width:100%;height:100%;background-repeat:no-repeat;background-size:204% 204%;display:block;}',
      '.smug-ad-media-shine{position:absolute;inset:0;pointer-events:none;background:linear-gradient(125deg,rgba(255,255,255,.18) 0%,transparent 32%,transparent 68%,rgba(255,216,102,.18) 100%);}',
      '.smug-ad-tag{position:absolute;left:9px;bottom:9px;padding:4px 9px;border-radius:999px;background:rgba(7,10,22,.82);border:1px solid rgba(255,216,102,.55);color:#ffe694;font-size:11px;font-weight:800;}',
      '.smug-ad-body{padding:14px 16px 16px;text-align:center;}',
      '.smug-ad-quote{margin:0;font-size:16.5px;line-height:1.45;font-weight:900;color:#fff8dc;word-break:keep-all;text-shadow:0 2px 10px rgba(0,0,0,.45);}',
      '.smug-ad-sub{margin:7px 0 14px;font-size:11.5px;color:#aeb8d6;font-weight:600;}',
      '.smug-ad-cta{width:100%;padding:12px 14px;border:none;border-radius:12px;background:linear-gradient(180deg,#ffe488 0%,#d79b22 100%);color:#1b1203;font-size:14.5px;font-weight:900;cursor:pointer;box-shadow:0 4px 0 #8a5e08,0 10px 22px rgba(215,155,34,.32);transition:transform .1s;}',
      '.smug-ad-cta:active{transform:translateY(2px);box-shadow:0 2px 0 #8a5e08;}',
      '.smug-ad-foot{margin-top:9px;font-size:10.5px;color:#7f8aad;font-weight:700;letter-spacing:.02em;}',
      '@keyframes smugAdFade{from{opacity:0}to{opacity:1}}',
      '@keyframes smugAdPop{from{opacity:0;transform:scale(.82) rotate(-1.5deg)}to{opacity:1;transform:scale(1) rotate(0deg)}}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function isTitleVisible() {
    var title = document.getElementById('ep-title-screen');
    if (!title) return false;
    if (title.classList.contains('is-hidden') || title.hidden) return false;
    var cs = window.getComputedStyle(title);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0.05;
  }

  function playCue() {
    try {
      if (window.GameAudio && typeof window.GameAudio.play === 'function') {
        window.GameAudio.play('tip');
      }
    } catch (_) {}
  }

  function closeAd() {
    if (overlayEl && overlayEl.parentNode) {
      overlayEl.parentNode.removeChild(overlayEl);
    }
    overlayEl = null;
  }

  function renderMedia(item) {
    if (item.sheet) {
      var bx = item.col ? '99%' : '1%';
      var by = item.row ? '99%' : '1%';
      return '<div class="smug-ad-sheet-tile" style="background-image:url(\'' + item.sheet + '\');background-position:' + bx + ' ' + by + ';" role="img" aria-label="' + item.tag + '"></div>';
    }
    return '<img src="' + item.src + '" alt="' + item.tag + '">';
  }

  function showAd(force) {
    if (!force && isTitleVisible()) return false;
    if (overlayEl) return false;
    injectStyles();

    var imgPick = pickNext(IMAGES, lastImgIdx);
    var linePick = pickNext(LINES, lastLineIdx);
    lastImgIdx = imgPick.idx;
    lastLineIdx = linePick.idx;
    shownCount++;

    var backdrop = document.createElement('div');
    backdrop.id = 'smug-ad-v14-overlay';
    backdrop.className = 'smug-ad-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', '둥켓몬 기습 스폰서 광고');

    backdrop.innerHTML =
      '<div class="smug-ad-card">' +
        '<div class="smug-ad-topbar">' +
          '<div class="smug-ad-badges">' +
            '<span class="smug-ad-pill">AD</span>' +
            '<span class="smug-ad-sponsor">둥켓몬 공식 거만 스폰서</span>' +
          '</div>' +
          '<button type="button" class="smug-ad-close" data-smug-close aria-label="광고 닫기">✕</button>' +
        '</div>' +
        '<div class="smug-ad-media">' +
          renderMedia(imgPick.item) +
          '<div class="smug-ad-media-shine" aria-hidden="true"></div>' +
          '<span class="smug-ad-tag">' + imgPick.item.tag + '</span>' +
        '</div>' +
        '<div class="smug-ad-body">' +
          '<p class="smug-ad-quote">“' + linePick.item + '”</p>' +
          '<p class="smug-ad-sub">※ 이 광고는 1분마다 예고 없이 등장합니다.</p>' +
          '<button type="button" class="smug-ad-cta" data-smug-close>알겠어, 닫을게</button>' +
          '<div class="smug-ad-foot">기습 등장 ' + shownCount + '회째 · 사진 ' + IMAGES.length + '종 · 멘트 ' + LINES.length + '종</div>' +
        '</div>' +
      '</div>';

    backdrop.addEventListener('click', function (ev) {
      if (ev.target === backdrop || (ev.target && ev.target.closest && ev.target.closest('[data-smug-close]'))) {
        closeAd();
      }
    });

    document.body.appendChild(backdrop);
    overlayEl = backdrop;
    playCue();
    return true;
  }

  function startSchedule() {
    if (started) return;
    started = true;
    setTimeout(function () {
      showAd(false);
      timerId = setInterval(function () {
        showAd(false);
      }, INTERVAL_MS);
    }, FIRST_DELAY_MS);
  }

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && overlayEl) closeAd();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startSchedule);
  } else {
    startSchedule();
  }

  window.SmugAdV14 = {
    showNow: function () { return showAd(true); },
    close: closeAd,
    next: function () { closeAd(); return showAd(true); },
    lines: LINES.slice(),
    images: IMAGES.slice(),
    intervalMs: INTERVAL_MS
  };
})();
