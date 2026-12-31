/* =========================================================
   smug-ad-v14.js — v1.4 1분 기습 거만 얼굴 팝업 광고
   - 게임 시작 후 60초마다 광고창 스타일로 얼굴 사진(24종) + 거만한 멘트(30종) 기습 등장
   - 닫기(✕ / 배경 / ESC / 하단 버튼) 즉시 깔끔하게 닫힘 (가짜 X 없음)
   ========================================================= */
(function () {
  'use strict';

  var INTERVAL_MS = 60000; // 1분마다
  var FIRST_DELAY_MS = 60000; // 게임 시작 1분 뒤 첫 기습 등장
  var VOICE_DELAY_MS = 30000; // 광고 등장 30초 후 거만한 고2 남학생 목소리 훈수

  var VOICES = [
    { src: 'assets/voice/smug_01.mp3', text: '야, 아직도 그 덱으로 돌리냐? 내가 좀 봐 줘도 되겠는데.' },
    { src: 'assets/voice/smug_02.mp3', text: '아니, 진심으로 지금 그 카드 내는 거야? 나였으면 바로 이겼을 텐데.' },
    { src: 'assets/voice/smug_03.mp3', text: '오~ 나름 열심히 하긴 하네. 근데 내 수준 따라오려면 아직 한참 멀었다?' },
    { src: 'assets/voice/smug_04.mp3', text: '팩 뜯기 전에 물이라도 한 잔 마시고 와. 어차피 나만큼 잘 뽑긴 힘들 테니까.' },
    { src: 'assets/voice/smug_05.mp3', text: '야 잠깐, 그거 강화 왜 안 해? 답답해서 내가 직접 해 주고 싶네.' },
    { src: 'assets/voice/smug_06.mp3', text: '에이~ 설마 방금 거 실수야? 고2인 내가 봐도 그건 좀 아쉽다.' },
    { src: 'assets/voice/smug_07.mp3', text: '솔직히 말해 봐, 내 훈수 듣고 싶어서 계속 게임하는 거지? 인정해라.' },
    { src: 'assets/voice/smug_08.mp3', text: '아까 광고 봤지? 괜찮아, 내 목소리 들으면 멘탈 좀 잡힐 거야. 자, 집중해!' },
    { src: 'assets/voice/smug_09.mp3', text: '야, 천장도 없는데 계속 뜯는 거 좀 대단하다? 근데 난 원래 한 방에 UR 띄우거든.' },
    { src: 'assets/voice/smug_10.mp3', text: '지금 손가락 떨리는 거 다 보여. 진정하고 내 훈수나 잘 들어.' },
    { src: 'assets/voice/smug_11.mp3', text: '에휴, 덱 구성이 이게 최선이야? 내가 야자 시간에 짜도 이거보단 잘 짜겠다.' },
    { src: 'assets/voice/smug_12.mp3', text: '오만둥 들고 있으면 뭐 해, 쓸 줄을 알아야지. 농담이야, 화내지 마.' },
    { src: 'assets/voice/smug_13.mp3', text: '야, 방금 그 턴에 에너지 붙였어야지! 아, 답답해 진짜.' },
    { src: 'assets/voice/smug_14.mp3', text: '나? 원래 이런 카드게임은 눈 감고도 이겨. 믿거나 말거나~' },
    { src: 'assets/voice/smug_15.mp3?v=1.7.6', text: '도감 544종 언제 다 채울래? 나한테 과외라도 받을래?' },
    { src: 'assets/voice/smug_16.mp3', text: '배틀 졌다고 울지 마. 나도 가끔… 아니 난 안 져 봤는데?' },
    { src: 'assets/voice/smug_17.mp3', text: '어휴, 그 카드 아끼다가 게임 끝나겠다. 과감하게 좀 내 봐!' },
    { src: 'assets/voice/smug_18.mp3', text: '이 게임 진짜 얼굴이 다 한 거 알지? 인정하면 추천이나 한 번 눌러.' },
    { src: 'assets/voice/smug_19.mp3', text: '야, 코인 아껴서 집 사게? 합성할 거 있으면 빨리 눌러라.' },
    { src: 'assets/voice/smug_20.mp3', text: '방금 네 표정 좀 웃겼을 것 같은데. 나한테 다 들켰어.' },
    { src: 'assets/voice/smug_21.mp3', text: '10연차 돌리기 전에 나한테 절 한 번 해야지. 농담인데, 할 거면 지금 해.' },
    { src: 'assets/voice/smug_22.mp3', text: '다음 30초 뒤에도 내가 지켜보고 있다. 긴장 풀지 마라!' },
    { src: 'assets/voice/smug_23.mp3', text: '잠깐, 너 지금 카드 뽑을 때 숨 참았지? 나한테는 다 들린다니까.' },
    { src: 'assets/voice/smug_24.mp3', text: '솔직히 이 정도 퀄리티 게임에 내 목소리까지 들어간 건 복 받은 거야. 감사해라.' },
    { src: 'assets/voice/smug_25.mp3', text: '어이, 아직도 일반 카드만 모으냐? 난 벌써 EX만 한 박스야.' },
    { src: 'assets/voice/smug_26.mp3', text: '지금 잠깐 딴짓했지? 집중 안 하면 또 내 훈수 들어야 된다.' },
    { src: 'assets/voice/smug_27.mp3', text: '에이, 그렇게 천천히 고민할 거 없어. 어차피 정답은 나도 알고 있거든.' },
    { src: 'assets/voice/smug_28.mp3', text: '야, 친구들한테 자랑할 거면 내 사진 캡처해서 보여 줘. 바로 인정받을걸?' },
    { src: 'assets/voice/smug_29.mp3', text: '중복 카드 쌓아만 두지 말고 합성 좀 해. 내가 일일이 챙겨 줘야 돼?' },
    { src: 'assets/voice/smug_30.mp3', text: '오늘 운세 봐 줄까? 음… 내 말만 잘 들으면 대박 난다.' },
    { src: 'assets/voice/smug_31.mp3', text: '배틀 BGM 신나지? 근데 내 목소리 비트가 더 찰지지 않아?' },
    { src: 'assets/voice/smug_32.mp3', text: '와, 아직도 안 끄고 버티네? 그래, 이 정도 끈기면 내 수제자 해라.' },
    // v1.7.7: 544장 확장·v1.7 신카드·새 얼굴 4종·EX·새해 드립 훈수 10종 (Puck)
    { src: 'assets/voice/smug_41.mp3?v=1.7.7', text: '해피 뉴 이어! 새해 첫 카드 뽑기부터 내가 직접 지켜봐 줄게. 운은 내 기분에 달렸다?' },
    { src: 'assets/voice/smug_42.mp3?v=1.7.7', text: '544장 시대가 열렸다! 전부 내 얼굴이라니, 부담 좀 되는데? 농담이야, 영광이지.' },
    { src: 'assets/voice/smug_43.mp3?v=1.7.7', text: '1.7 업데이트로 신카드 220종이 추가됐다며? 다 좋은데, 제일 센 건 역시 내 얼굴 카드지.' },
    { src: 'assets/voice/smug_44.mp3?v=1.7.7', text: '새 얼굴 사진 네 장도 추가됐다던데, 다 나잖아? 이 정도면 사진관 차려도 되겠어.' },
    { src: 'assets/voice/smug_45.mp3?v=1.7.7', text: 'EX 뽑고 싶으면 나한테 먼저 빌어. 대신 떴으면 내 얼굴한테 고맙다고 말해.' },
    { src: 'assets/voice/smug_46.mp3?v=1.7.7', text: '새해라고 들떠 있지? 나는 벌써 544장 도감 다 외웠다. 너는 숙제 다 했냐?' },
    { src: 'assets/voice/smug_47.mp3?v=1.7.7', text: '덱 자동 완성 쓴다고? 편한 건 좋은데, 그 덱도 내 얼굴 없으면 반쪽이야.' },
    { src: 'assets/voice/smug_48.mp3?v=1.7.7', text: '고문기구에 새 얼굴도 들어갔다며? 새해부터 찰싹찰싹, 복은 얼굴에서 오는 거야.' },
    { src: 'assets/voice/smug_49.mp3?v=1.7.7', text: '신규 카드가 나보다 멋있다고? 에이, 그건 아직 544장을 다 못 봤거나 눈이 삐었거나.' },
    { src: 'assets/voice/smug_50.mp3?v=1.7.7', text: '새해 첫 EX는 나한테 인사하고 뽑아야 대박 난다? 어차피 544장 전부 내 얼굴인데.' }
  ];

  var IMAGES = [
    // 풀 일러스트 히어로 7종
    { src: 'assets/custom/doong_10_50000.jpg?v=1.6.10', tag: '오만둥 5만원권 스페셜' },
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
    { sheet: 'assets/sheets/v14_colorless_a.jpg', col: 1, row: 1, tag: '무색 레전드 모델' },

    // v1.7.7 신규 얼굴 4종 (사용자 제공 누끼 · 정사각 원본이라 정사각 박스로 표시)
    { src: 'assets/custom/face_v17_1.jpg?v=1.7.7', tag: 'v1.7 신상 각도', square: true },
    { src: 'assets/custom/face_v17_2.jpg?v=1.7.7', tag: 'v1.7 근엄 정면', square: true },
    { src: 'assets/custom/face_v17_3.jpg?v=1.7.7', tag: 'v1.7 레전드 포효', square: true },
    { src: 'assets/custom/face_v17_4.jpg?v=1.7.7', tag: 'v1.7 상큼 미소', square: true }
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
    '544종 다 모으려면 아직 멀었네~ 난 기획 단계부터 다 가졌는데.',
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
    '스폰서 말씀: 다음 1분도 나만 믿고 따라와!',
    '이 정도 미모면 UR 위에 신등급 따로 만들어야 하는 거 아니야?',
    '너 지금 닫기 버튼 찾았지? 괜찮아, 곧 다시 만날 거니까.',
    '친구들이 물어보면 말해. 이 게임 공식 마스코트는 바로 나라고.',
    '오늘도 내 얼굴 덕분에 눈 정화 제대로 하고 가네~',
    '카드 슬롯이 모자라? 내 사진 들어갈 자리는 남겨 둬야지.',
    '강화 버튼 누르기 전에 내 얼굴 한 번 더 보고 기운 받아 가.',
    '야자 시간보다 길게 고민하네? 그냥 멋있는 거 내면 이겨.',
    '랭킹 1위가 누구냐고? 묻지 마, 뻔하잖아.',
    '방금 1분 사이에 내가 더 멋있어진 것 같지 않아?',
    '아직도 게임 안 끄네? 내 팬인증 완료!'
  ];

  /* v1.6.25: 상황별 거만/감탄 훈수 대사 (배틀 패배 · CROWN 뽑기 성공) */
  var DEFEAT_VOICES = [
    { src: 'assets/voice/smug_37.mp3', text: '야, 졌다고 기죽지 마라. 어차피 나 같은 상대는 아직 무리였어.' },
    { src: 'assets/voice/smug_38.mp3', text: '패배? 괜찮아. 다음 판엔 내 말 좀 더 들어. 그럼 이길 수도 있지.' },
    { src: 'assets/voice/smug_39.mp3', text: '에이, 이 정도로 지면 어떡해. 그래도 포기하지 않는 모습은 보기 좋다?' },
    { src: 'assets/voice/smug_40.mp3', text: '졌네. 흠, 뭐… 나도 처음엔 가끔 졌었지. 아마. 아마도.' }
  ];
  var CROWN_VOICES = [
    { src: 'assets/voice/smug_33.mp3', text: '와! 크라운?! 인정. 이건 좀 뽑아 줄 만하네. 내가 봐 줬으니까 된 거다?' },
    { src: 'assets/voice/smug_34.mp3', text: '헐, 진짜 황금 크라운이 나왔다고? 축하해 준다. 고맙다고 해.' },
    { src: 'assets/voice/smug_35.mp3', text: '크라운 뽑았네? 역시 내 훈수 들은 보람이 있다. 다음 것도 나한테 빌어.' },
    { src: 'assets/voice/smug_36.mp3', text: '이런 걸 뽑다니, 오늘 운 다 썼겠다. 그래도 내가 축하해 줄게, 특별히.' }
  ];
  var SKIP_KEY = 'dk_smug_ad_skip_until_v1';

  var lastImgIdx = -1;
  var lastLineIdx = -1;
  var lastVoiceIdx = -1;
  var lastDefeatIdx = -1;
  var lastCrownIdx = -1;
  var situationEl = null;
  var situationAudio = null;
  var situationTimer = null;
  var overlayEl = null;
  var voiceToastEl = null;
  var voiceAudio = null;
  var voiceTimerId = null;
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
      '.smug-ad-media.is-square{aspect-ratio:1/1;}',
      '.smug-ad-media.is-square img{object-position:center 50%;}',
      '.smug-ad-sheet-tile{width:100%;height:100%;background-repeat:no-repeat;background-size:204% 204%;display:block;}',
      '.smug-ad-media-shine{position:absolute;inset:0;pointer-events:none;background:linear-gradient(125deg,rgba(255,255,255,.18) 0%,transparent 32%,transparent 68%,rgba(255,216,102,.18) 100%);}',
      '.smug-ad-tag{position:absolute;left:9px;bottom:9px;padding:4px 9px;border-radius:999px;background:rgba(7,10,22,.82);border:1px solid rgba(255,216,102,.55);color:#ffe694;font-size:11px;font-weight:800;}',
      '.smug-ad-body{padding:14px 16px 16px;text-align:center;}',
      '.smug-ad-quote{margin:0;font-size:16.5px;line-height:1.45;font-weight:900;color:#fff8dc;word-break:keep-all;text-shadow:0 2px 10px rgba(0,0,0,.45);}',
      '.smug-ad-sub{margin:7px 0 14px;font-size:11.5px;color:#aeb8d6;font-weight:600;}',
      '.smug-ad-cta{width:100%;padding:12px 14px;border:none;border-radius:12px;background:linear-gradient(180deg,#ffe488 0%,#d79b22 100%);color:#1b1203;font-size:14.5px;font-weight:900;cursor:pointer;box-shadow:0 4px 0 #8a5e08,0 10px 22px rgba(215,155,34,.32);transition:transform .1s;}',
      '.smug-ad-cta:active{transform:translateY(2px);box-shadow:0 2px 0 #8a5e08;}',
      '.smug-ad-foot{margin-top:9px;font-size:10.5px;color:#7f8aad;font-weight:700;letter-spacing:.02em;}',
      '.smug-voice-toast{position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:9995;width:min(360px,calc(100% - 24px));display:flex;align-items:center;gap:10px;padding:11px 12px;border-radius:16px;border:1.5px solid #ffd866;background:linear-gradient(135deg,rgba(19,28,62,.96) 0%,rgba(11,16,36,.97) 100%);color:#fff7d6;box-shadow:0 16px 40px rgba(0,0,0,.62),0 0 24px rgba(255,216,102,.25);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);animation:smugVoiceIn .25s cubic-bezier(.18,1.25,.35,1);}',
      '.smug-voice-icon{flex:none;width:36px;height:36px;border-radius:999px;background:linear-gradient(180deg,#ffe488,#d4981e);color:#1b1203;display:grid;place-items:center;font-size:17px;font-weight:900;box-shadow:0 0 0 0 rgba(255,216,102,.6);animation:smugVoicePulse 1.2s infinite;}',
      '.smug-voice-copy{flex:1;min-width:0;}',
      '.smug-voice-label{font-size:10.5px;font-weight:900;color:#ffd866;letter-spacing:.04em;margin-bottom:2px;}',
      '.smug-voice-text{font-size:12.5px;font-weight:800;line-height:1.35;color:#fff8dc;word-break:keep-all;}',
      '.smug-voice-actions{flex:none;display:flex;align-items:center;gap:4px;}',
      '.smug-voice-btn{border:none;border-radius:999px;padding:5px 9px;font-size:11px;font-weight:900;cursor:pointer;background:rgba(255,216,102,.22);color:#ffe694;}',
      '.smug-voice-btn:hover{background:rgba(255,216,102,.34);}',
      '.smug-voice-x{width:26px;height:26px;border:none;border-radius:999px;background:rgba(255,255,255,.1);color:#dbe2f8;font-size:13px;font-weight:900;cursor:pointer;display:grid;place-items:center;}',
      '@keyframes smugVoiceIn{from{opacity:0;transform:translate(-50%,-18px) scale(.94)}to{opacity:1;transform:translate(-50%,0) scale(1)}}',
      '@keyframes smugVoicePulse{0%{box-shadow:0 0 0 0 rgba(255,216,102,.55)}70%{box-shadow:0 0 0 10px rgba(255,216,102,0)}100%{box-shadow:0 0 0 0 rgba(255,216,102,0)}}',
      '@keyframes smugAdFade{from{opacity:0}to{opacity:1}}',
      '@keyframes smugAdPop{from{opacity:0;transform:scale(.82) rotate(-1.5deg)}to{opacity:1;transform:scale(1) rotate(0deg)}}',
      /* v1.6.25: 상황별 훈수 토스트 (배틀 패배 · CROWN 성공) */
      '.smug-situation-toast{position:fixed;left:50%;bottom:calc(88px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:9996;width:min(400px,calc(100% - 24px));display:flex;align-items:center;gap:11px;padding:12px 13px;border-radius:18px;background:linear-gradient(135deg,rgba(19,28,62,.97) 0%,rgba(11,16,36,.98) 100%);color:#fff7d6;box-shadow:0 18px 44px rgba(0,0,0,.66),0 0 26px rgba(255,216,102,.28);border:1.8px solid #ffd866;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);animation:smugSitIn .28s cubic-bezier(.18,1.25,.35,1);}',
      '.smug-situation-toast.is-defeat{border-color:#93c5fd;box-shadow:0 18px 44px rgba(0,0,0,.66),0 0 26px rgba(147,197,253,.3);}',
      '.smug-situation-toast.is-crown{border-color:#fde047;background:linear-gradient(135deg,rgba(66,47,12,.97) 0%,rgba(24,16,4,.98) 100%);box-shadow:0 18px 48px rgba(0,0,0,.7),0 0 34px rgba(253,224,71,.5);}',
      '.smug-situation-ico{flex:none;width:42px;height:42px;border-radius:999px;background:linear-gradient(180deg,#ffe488,#d4981e);color:#1b1203;display:grid;place-items:center;font-size:19px;font-weight:900;animation:smugVoicePulse 1.2s infinite;}',
      '.smug-situation-toast.is-defeat .smug-situation-ico{background:linear-gradient(180deg,#dbeafe,#60a5fa);}',
      '.smug-situation-copy{flex:1;min-width:0;}',
      '.smug-situation-label{font-size:10.5px;font-weight:900;color:#ffd866;letter-spacing:.05em;margin-bottom:2px;}',
      '.smug-situation-toast.is-defeat .smug-situation-label{color:#bfdbfe;}',
      '.smug-situation-text{font-size:13.5px;font-weight:800;line-height:1.4;color:#fff8dc;word-break:keep-all;}',
      '.smug-situation-actions{flex:none;display:flex;align-items:center;gap:4px;}',
      '.smug-situation-x{width:28px;height:28px;border:none;border-radius:999px;background:rgba(255,255,255,.12);color:#dbe2f8;font-size:13px;font-weight:900;cursor:pointer;display:grid;place-items:center;}',
      '@keyframes smugSitIn{from{opacity:0;transform:translate(-50%,22px) scale(.92)}to{opacity:1;transform:translate(-50%,0) scale(1)}}'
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

  function closeVoiceToast() {
    if (voiceAudio) {
      try { voiceAudio.pause(); } catch (_) {}
      voiceAudio = null;
    }
    if (voiceToastEl && voiceToastEl.parentNode) {
      voiceToastEl.parentNode.removeChild(voiceToastEl);
    }
    voiceToastEl = null;
  }

  function scheduleVoiceFollowup() {
    if (voiceTimerId) {
      clearTimeout(voiceTimerId);
      voiceTimerId = null;
    }
    voiceTimerId = setTimeout(function () {
      voiceTimerId = null;
      playVoiceCoach(false);
    }, VOICE_DELAY_MS);
  }

  function playVoiceCoach(force) {
    if (!force && isTitleVisible()) return false;
    injectStyles();
    closeVoiceToast();

    var pick = pickNext(VOICES, lastVoiceIdx);
    lastVoiceIdx = pick.idx;
    var item = pick.item;
    if (!item) return false;

    var toast = document.createElement('div');
    toast.id = 'smug-voice-toast';
    toast.className = 'smug-voice-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.innerHTML =
      '<div class="smug-voice-icon" aria-hidden="true">🔊</div>' +
      '<div class="smug-voice-copy">' +
        '<div class="smug-voice-label">거만 고2 AI 음성 훈수</div>' +
        '<div class="smug-voice-text">“' + item.text + '”</div>' +
      '</div>' +
      '<div class="smug-voice-actions">' +
        '<button type="button" class="smug-voice-btn" data-voice-play style="display:none">듣기</button>' +
        '<button type="button" class="smug-voice-x" data-voice-close aria-label="음성 훈수 닫기">✕</button>' +
      '</div>';

    var playBtn = toast.querySelector('[data-voice-play]');
    var audio = new Audio(item.src);
    audio.volume = 0.95;
    voiceAudio = audio;

    var autoHideTimer = null;
    audio.addEventListener('ended', function () {
      autoHideTimer = setTimeout(function () {
        if (voiceToastEl === toast) closeVoiceToast();
      }, 1200);
    });

    function startAudio() {
      var p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(function () {
          if (playBtn) playBtn.style.display = 'none';
        }).catch(function () {
          if (playBtn) playBtn.style.display = 'inline-flex';
        });
      }
    }

    toast.addEventListener('click', function (ev) {
      if (ev.target && ev.target.closest && ev.target.closest('[data-voice-close]')) {
        if (autoHideTimer) clearTimeout(autoHideTimer);
        closeVoiceToast();
      } else if (ev.target && ev.target.closest && ev.target.closest('[data-voice-play]')) {
        startAudio();
      }
    });

    document.body.appendChild(toast);
    voiceToastEl = toast;
    startAudio();
    return true;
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

  /* v1.6.25: '광고 하루 안 보기 권' (상점에서 10,000코인 구매) — 오늘 자정까지 1분 기습 광고 차단 */
  function getSkipUntil() {
    try {
      var raw = localStorage.getItem(SKIP_KEY);
      var n = parseInt(raw, 10);
      return Number.isFinite(n) && n > 0 ? n : 0;
    } catch (e) { return 0; }
  }
  function setSkipUntil(ts) {
    var n = Math.max(0, Math.floor(Number(ts) || 0));
    try { if (n > 0) localStorage.setItem(SKIP_KEY, String(n)); else localStorage.removeItem(SKIP_KEY); } catch (e) {}
    return n;
  }
  function clearSkip() {
    try { localStorage.removeItem(SKIP_KEY); } catch (e) {}
    return 0;
  }
  function isSkipped() {
    return getSkipUntil() > Date.now();
  }

  function closeSituation() {
    if (situationTimer) { try { clearTimeout(situationTimer); } catch (e) {} situationTimer = null; }
    if (situationAudio) { try { situationAudio.pause(); } catch (e) {} situationAudio = null; }
    if (situationEl && situationEl.parentNode) { try { situationEl.parentNode.removeChild(situationEl); } catch (e) {} }
    situationEl = null;
  }

  /* 상황별 대사 풀: kind = 'defeat' (배틀 패배) | 'crown' (CROWN 뽑기 성공) */
  function playSituation(kind) {
    injectStyles();
    closeSituation();
    var isCrown = kind === 'crown';
    var pick = isCrown ? pickNext(CROWN_VOICES, lastCrownIdx) : pickNext(DEFEAT_VOICES, lastDefeatIdx);
    if (isCrown) lastCrownIdx = pick.idx; else lastDefeatIdx = pick.idx;
    var item = pick.item;
    if (!item) return false;

    var el = document.createElement('div');
    el.id = 'smug-situation-toast';
    el.className = 'smug-situation-toast ' + (isCrown ? 'is-crown' : 'is-defeat');
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.innerHTML =
      '<div class="smug-situation-ico" aria-hidden="true">' + (isCrown ? '👑' : '💬') + '</div>' +
      '<div class="smug-situation-copy">' +
        '<div class="smug-situation-label">' + (isCrown ? '정태겸 AI 감탄 · CROWN 성공!' : '정태겸 AI 훈수 · 배틀 패배') + '</div>' +
        '<div class="smug-situation-text">“' + item.text + '”</div>' +
      '</div>' +
      '<div class="smug-situation-actions">' +
        '<button type="button" class="smug-voice-btn" data-sit-play style="display:none">듣기</button>' +
        '<button type="button" class="smug-situation-x" data-sit-close aria-label="닫기">✕</button>' +
      '</div>';

    var playBtn = el.querySelector('[data-sit-play]');
    var audio = new Audio(item.src);
    audio.volume = 0.95;
    situationAudio = audio;
    function startAudio() {
      var p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(function () { if (playBtn) playBtn.style.display = 'none'; })
          .catch(function () { if (playBtn) playBtn.style.display = 'inline-flex'; });
      }
    }
    audio.addEventListener('ended', function () {
      situationTimer = setTimeout(function () { if (situationEl === el) closeSituation(); }, 1500);
    });
    el.addEventListener('click', function (ev) {
      if (ev.target && ev.target.closest && ev.target.closest('[data-sit-close]')) { closeSituation(); }
      else if (ev.target && ev.target.closest && ev.target.closest('[data-sit-play]')) { startAudio(); }
    });
    document.body.appendChild(el);
    situationEl = el;
    startAudio();
    situationTimer = setTimeout(function () { if (situationEl === el) closeSituation(); }, 14000);
    return true;
  }

  function showAd(force) {
    if (!force && isTitleVisible()) return false;
    if (!force && isSkipped()) return false;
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
        '<div class="smug-ad-media' + (imgPick.item.square ? ' is-square' : '') + '">' +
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
    scheduleVoiceFollowup();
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
    playVoiceNow: function () { return playVoiceCoach(true); },
    playSituation: function (kind) { return playSituation(kind); },
    close: closeAd,
    closeVoice: closeVoiceToast,
    closeSituation: closeSituation,
    next: function () { closeAd(); return showAd(true); },
    lines: LINES.slice(),
    images: IMAGES.slice(),
    voices: VOICES.slice(),
    defeatVoices: DEFEAT_VOICES.slice(),
    crownVoices: CROWN_VOICES.slice(),
    skipKey: SKIP_KEY,
    getSkipUntil: getSkipUntil,
    setSkipUntil: setSkipUntil,
    clearSkip: clearSkip,
    isSkipped: isSkipped,
    intervalMs: INTERVAL_MS,
    voiceDelayMs: VOICE_DELAY_MS
  };
})();
