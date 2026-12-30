/* ============================================================================
 * 엘레멘트 포켓 (Element Pocket) — cards.js
 * Part 1: 카드 데이터 · 게임 설정 · 카드 아트(SVG) · 카드 페이스 HTML
 * ----------------------------------------------------------------------------
 * 순수 오프라인 스크립트 (외부 CDN/import/export 없음)
 *   <script src="cards.js"></script>  →  window.GAME_CONFIG, window.CARDS, window.CardArt
 *
 * [커스텀 카드(사용자 업로드) 추가하는 방법]
 *   1) 이미지 파일을  element-pocket/assets/cards/  폴더에 넣습니다. (PNG / JPG / WEBP)
 *   2) 아래 CARDS 배열 끝에 카드 객체 1개를 복사해서 추가하고,
 *      image 에  "assets/cards/내카드.png"  같은 상대경로를 적습니다.
 *      - image 가 있으면 CardArt.renderArtwork 가 <img> 로 그려서 업로드 이미지를 그대로 보여주고,
 *        image 가 null 이면 artSeed 기반의 오리지널 SVG 몬스터 일러스트를 자동 생성합니다.
 *      - 기존 보유 카드·덱·레벨 저장 데이터(ep_*)는 카드 id 기준이라 그대로 유지됩니다.
 *
 *   카드 객체 스키마:
 *   {
 *     id: '고유ID(영문/숫자/_ 권장)',
 *     name: '카드 이름',
 *     kind: 'monster' | 'item' | 'supporter',   // 몬스터 / 아이템(트레이너) / 서포터(트레이너)
 *     element: 'fire' | 'water' | 'grass' | 'lightning' | 'dark' | 'psychic' | 'colorless',
 *     rarity: 'C' | 'R' | 'SR' | 'UR',
 *     setNo: '001/108' .. '108/108',              // 도감 번호 (하단 인쇄)
 *     stage: 'basic' | 'stage1' | null,          // 몬스터 진화 단계 (트레이너는 null)
 *     evolvesFrom: '기본 몬스터 id' | null,       // stage1 이면 진화 전 기본 몬스터 id
 *     isEx: true | false,                        // true 면 기절 시 상대가 2포인트 획득
 *     hp: 60,                                    // 몬스터 HP (트레이너는 null)
 *     retreat: 1,                                // 후퇴 코스트 (트레이너는 null)
 *     weakness: 'water' | null,                  // 약점 속성 id (트레이너는 null)
 *     attacks: [{ name: '기술명', cost: ['fire'], damage: 20, effect: null }],
 *     effectText: '효과 설명 텍스트',             // 트레이너/특수 효과 설명
 *     effectId: 'pokeball' | 'heal' | 'draw' | 'switch' | 'energy' | 'attack_buff' | 'heal_draw' | null,
 *     image: null,                               // 'assets/cards/xxx.png' 또는 null
 *     artSeed: 1,                                // SVG 아트 변형 시드 (숫자, 카드마다 다르게)
 *     desc: '도감/카드 설명 문구'
 *   }
 *   (트레이너는 healAmount / drawCount / buffAmount 같은 보조 필드를 추가로 가질 수 있습니다.)
 *
 *   속성 상성(약점): 불→물, 물→번개, 풀→불, 번개→풀, 어둠↔초능력(상호 약점), 무색→없음
 *
 * [CardArt 안내]
 *   - CardArt.renderArtwork(card)             → 인라인 <svg> 또는 <img> 문자열
 *   - CardArt.elementIcon(el, size)           → 24x24 기하 속성 엠블럼 SVG (currentColor)
 *   - CardArt.renderCardHTML(card, opts)      → 카드 페이스 HTML 문자열
 *       opts = { owned, level, count, compact, badge, selected, locked }
 *       - owned: boolean 또는 보유 수량(숫자) / count: 보유 수량 배지(x2)
 *       - level: 레벨(1~5) → Lv 배지 + 3 이상이면 level-flare(광택), 능력치도 레벨 보정 표시
 *       - compact: true → 이름/아트/HP/등급만 (그리드용)
 *       - badge: true('NEW') 또는 문자열 배지 / selected: 선택 테두리 / locked: 실루엣 + ???
 *   - 기본 카드 페이스 CSS 는 이 파일이 <style id="ep-card-face-style"> 로 1회 주입하며,
 *     :where() 로 낮은 특이도를 써서 styles.css 의 디자인이 우선 적용될 수 있게 해 둡니다.
 * ========================================================================== */

(function () {
  'use strict';

  /* ==========================================================================
   * 1. GAME_CONFIG
   * ======================================================================== */

  var ELEMENTS = {
    fire: {
      id: 'fire', name: '불', emoji: '', color: '#f97316', bg: 'rgba(249,115,22,0.16)', weakTo: 'water'
    },
    water: {
      id: 'water', name: '물', emoji: '', color: '#38bdf8', bg: 'rgba(56,189,248,0.16)', weakTo: 'lightning'
    },
    grass: {
      id: 'grass', name: '풀', emoji: '', color: '#4ade80', bg: 'rgba(74,222,128,0.16)', weakTo: 'fire'
    },
    lightning: {
      id: 'lightning', name: '번개', emoji: '', color: '#facc15', bg: 'rgba(250,204,21,0.16)', weakTo: 'grass'
    },
    dark: {
      id: 'dark', name: '어둠', emoji: '', color: '#a855f7', muted: '#8b5cf6', bg: 'rgba(168,85,247,0.16)', weakTo: 'psychic'
    },
    psychic: {
      id: 'psychic', name: '초능력', emoji: '', color: '#e879f9', bg: 'rgba(232,121,249,0.16)', weakTo: 'dark'
    },
    fighting: {
      id: 'fighting', name: '격투', emoji: '', color: '#ea580c', bg: 'rgba(234,88,12,0.16)', weakTo: 'psychic'
    },
    metal: {
      id: 'metal', name: '강철', emoji: '', color: '#94a3b8', bg: 'rgba(148,163,184,0.16)', weakTo: 'fire'
    },
    dragon: {
      id: 'dragon', name: '드래곤', emoji: '', color: '#8b5cf6', bg: 'rgba(139,92,246,0.16)', weakTo: 'fairy'
    },
    fairy: {
      id: 'fairy', name: '페어리', emoji: '', color: '#f472b6', bg: 'rgba(244,114,182,0.16)', weakTo: 'metal'
    },
    colorless: {
      id: 'colorless', name: '무색', emoji: '', color: '#cbd5e1', bg: 'rgba(203,213,225,0.16)', weakTo: null
    }
  };

  // 등급: symbol = 카드 하단 인쇄용 포켓 스타일 기호, dustValue = 중복 변환/강화 가루 가치, packWeight = 팩 등장 가중치(합 100)
  var RARITIES = {
    C:  { id: 'C',  name: '일반', stars: 1, symbol: '◆',   dustValue: 15,  packWeight: 62, color: '#94a3b8' },
    R:  { id: 'R',  name: '레어', stars: 2, symbol: '◆◆',  dustValue: 40,  packWeight: 24, color: '#38bdf8' },
    SR: { id: 'SR', name: '홀로', stars: 3, symbol: '◆◆◆', dustValue: 100, packWeight: 10, color: '#a78bfa' },
    UR: { id: 'UR', name: 'EX',   stars: 4, symbol: '★',   dustValue: 250, packWeight: 4,  color: '#facc15' },
    CROWN: { id: 'CROWN', name: '크라운', stars: 5, symbol: '👑', dustValue: 1000, packWeight: 0.01, color: '#ffe57f' }
  };

  var PITY_LIMIT = 10;        // 10번째 팩마다 SR 이상 확정 (천장)
  var MAX_LEVEL = 5;          // 카드 최대 강화 레벨
  var PACK_COST_COINS = 500;  // 팩 1개 코인 가격 (v1.5: 100 -> 500)
  var DECK_SIZE = 20;         // 덱 장수
  var MAX_COPIES = 2;         // 같은 카드 최대 보유(덱 투입) 매수
  var PACK_SIZE = 5;          // 팩 1개당 카드 수
  var ENERGY_TYPES = ['fire', 'water', 'grass', 'lightning', 'dark', 'psychic', 'fighting', 'metal', 'dragon', 'fairy'];

  // AI 상대 6단계 — deckIds 는 모두 20장 유효 덱 (카드 2장 이하, 기본 몬스터 1장 이상)
  var AI_OPPONENTS = [
    {
      id: 'rookie',
      name: '루키 준',
      emoji: '',
      title: '풋내기 트레이너',
      element: 'grass',
      difficulty: 1,
      rewards: { coins: 80, tickets: 0, dust: 15 },
      deckIds: [
        'grass_sproutle', 'grass_sproutle',
        'water_droppie', 'water_droppie',
        'fire_ember', 'fire_ember',
        'lightning_sparkle', 'lightning_sparkle',
        'grass_bloomleaf',
        'trainer_monsterball', 'trainer_monsterball',
        'trainer_potion', 'trainer_potion',
        'trainer_researcher_note', 'trainer_researcher_note',
        'trainer_switch',
        'trainer_energy_booster',
        'trainer_super_potion',
        'trainer_lucky_charm',
        'trainer_tactical_order'
      ]
    },
    {
      id: 'tactician',
      name: '전술가 세라',
      emoji: '',
      title: '물결의 책략가',
      element: 'water',
      difficulty: 2,
      rewards: { coins: 140, tickets: 1, dust: 25 },
      deckIds: [
        'water_droppie', 'water_droppie',
        'water_aquapaw', 'water_aquapaw',
        'lightning_sparkle', 'lightning_sparkle',
        'grass_sproutle', 'grass_sproutle',
        'water_coralking',
        'trainer_monsterball', 'trainer_monsterball',
        'trainer_potion', 'trainer_potion',
        'trainer_researcher_note',
        'trainer_switch',
        'trainer_energy_booster', 'trainer_energy_booster',
        'trainer_super_potion',
        'trainer_tactical_order',
        'trainer_lucky_charm'
      ]
    },
    {
      id: 'ace',
      name: '에이스 카이',
      emoji: '',
      title: '번개 엘리트',
      element: 'lightning',
      difficulty: 3,
      rewards: { coins: 220, tickets: 1, dust: 45 },
      deckIds: [
        'lightning_sparkle', 'lightning_sparkle',
        'lightning_voltail', 'lightning_voltail',
        'lightning_thunderox', 'lightning_thunderox',
        'water_droppie', 'water_droppie',
        'grass_sproutle',
        'trainer_monsterball', 'trainer_monsterball',
        'trainer_potion',
        'trainer_super_potion', 'trainer_super_potion',
        'trainer_researcher_note',
        'trainer_switch',
        'trainer_energy_booster', 'trainer_energy_booster',
        'trainer_tactical_order',
        'trainer_lucky_charm'
      ]
    },
    {
      id: 'champion',
      name: '챔피언 볼칸',
      emoji: '',
      title: '불꽃의 챔피언',
      element: 'fire',
      difficulty: 4,
      rewards: { coins: 350, tickets: 2, dust: 80 },
      deckIds: [
        'fire_ember', 'fire_ember',
        'fire_blazecat', 'fire_blazecat',
        'fire_magmasloth', 'fire_magmasloth',
        'fire_ignir',
        'water_droppie',
        'lightning_sparkle',
        'grass_sproutle',
        'trainer_monsterball', 'trainer_monsterball',
        'trainer_potion',
        'trainer_super_potion', 'trainer_super_potion',
        'trainer_researcher_note',
        'trainer_switch',
        'trainer_energy_booster',
        'trainer_tactical_order',
        'trainer_lucky_charm'
      ]
    },
    {
      id: 'shadow',
      name: '그림자 마스터 녹스',
      emoji: '',
      title: '어둠의 지배자',
      element: 'dark',
      difficulty: 5,
      rewards: { coins: 450, tickets: 2, dust: 110 },
      deckIds: [
        'dark_imp', 'dark_imp',
        'dark_hound', 'dark_hound',
        'dark_moth', 'dark_moth',
        'dark_crow', 'dark_crow',
        'dark_golem', 'dark_golem',
        'dark_sovereign',
        'dark_nightshade',
        'dark_hexweaver',
        'dark_abyssonyx',
        'trainer_monsterball',
        'trainer_evolution_incense',
        'trainer_dark_shield',
        'trainer_switch',
        'trainer_energy_recycle',
        'trainer_champion_command'
      ]
    },
    {
      id: 'oracle',
      name: '예언자 세린',
      emoji: '',
      title: '별을 읽는 예언자',
      element: 'psychic',
      difficulty: 6,
      rewards: { coins: 600, tickets: 3, dust: 150 },
      deckIds: [
        'psychic_owl', 'psychic_owl',
        'psychic_fox', 'psychic_fox',
        'psychic_jelly', 'psychic_jelly',
        'psychic_butterfly', 'psychic_butterfly',
        'psychic_knight', 'psychic_knight',
        'psychic_oracle',
        'psychic_mindweaver',
        'psychic_mirrorlord',
        'psychic_celestia',
        'trainer_sage_scroll',
        'trainer_monsterball',
        'trainer_switch',
        'trainer_energy_recycle',
        'trainer_super_potion',
        'trainer_grail_of_wishes'
      ]
    }
  ];

  var DAILY_MISSIONS = [
    {
      id: 'open_pack',
      title: '팩 1회 열기',
      desc: '가챠에서 팩을 1개 열어 보세요.',
      emoji: '',
      target: 1,
      reward: { coins: 60, tickets: 0, dust: 15 }
    },
    {
      id: 'win_battle',
      title: '배틀 1승 달성',
      desc: 'AI 상대와의 배틀에서 1번 승리하세요.',
      emoji: '',
      target: 1,
      reward: { coins: 120, tickets: 1, dust: 20 }
    },
    {
      id: 'upgrade_card',
      title: '카드 1회 강화',
      desc: '보유 카드를 1회 강화하세요.',
      emoji: '',
      target: 1,
      reward: { coins: 80, tickets: 0, dust: 25 }
    }
  ];

  var GAME_CONFIG = {
    ELEMENTS: ELEMENTS,
    RARITIES: RARITIES,
    PITY_LIMIT: PITY_LIMIT,
    MAX_LEVEL: MAX_LEVEL,
    PACK_COST_COINS: PACK_COST_COINS,
    PACK_SIZE: PACK_SIZE,
    DECK_SIZE: DECK_SIZE,
    MAX_COPIES: MAX_COPIES,
    ENERGY_TYPES: ENERGY_TYPES,
    AI_OPPONENTS: AI_OPPONENTS,
    DAILY_MISSIONS: DAILY_MISSIONS
  };

  /* ==========================================================================
   * 2. CARDS — 오리지널 카드 108장 (기존 24장 원본 그대로 유지 + 확장 84장)
   *    · 몬스터 92장 = 🔥16 💧16 🌿16 ⚡16 🌙14 🔮14 (기본/1진화/탱크/EX 보스)
   *    · 트레이너 16장 (아이템 + 서포터, 무색)
   *    · 기존 24장의 id / image 경로는 100% 동일하게 유지 (저장 데이터 호환)
   *    · 아래 BASE_CARDS 는 원본 24종 그대로이며, 확장 84종은 헬퍼로 생성 후
   *      속성 순으로 합쳐 setNo('001/108'~'108/108') 와 artSeed 를 부여한다.
   * ======================================================================== */

  var BASE_CARDS = [
    /* ---------------------------------------------------------------------
     * 🔥 불 (fire) — 약점: 물(water)
     * ------------------------------------------------------------------- */
    {
      id: 'fire_ember',
      name: '불씨몽',
      kind: 'monster',
      element: 'fire',
      rarity: 'C',
      stage: 'basic',
      evolvesFrom: null,
      isEx: false,
      hp: 60,
      retreat: 1,
      weakness: 'water',
      attacks: [
        { name: '불꽃 콕콕', cost: ['fire'], damage: 20, effect: null }
      ],
      effectText: null,
      effectId: null,
      image: 'assets/cards/fire_ember.jpg',
      artSeed: 1,
      desc: '꼬리 끝에 작은 불씨를 달고 다니는 장난꾸러기. 기분이 좋으면 콧김에 불티가 튄다.'
    },
    {
      id: 'fire_blazecat',
      name: '화롯냥',
      kind: 'monster',
      element: 'fire',
      rarity: 'R',
      stage: 'stage1',
      evolvesFrom: 'fire_ember',
      isEx: false,
      hp: 90,
      retreat: 1,
      weakness: 'water',
      attacks: [
        { name: '이글발톱', cost: ['fire'], damage: 30, effect: null },
        { name: '작열 할퀴기', cost: ['fire', 'fire'], damage: 60, effect: null }
      ],
      effectText: null,
      effectId: null,
      image: 'assets/cards/fire_blazecat.jpg',
      artSeed: 2,
      desc: '불씨몽이 자라 화로처럼 따뜻한 고양이가 되었다. 추운 겨울 밤 모두를 녹여 준다.'
    },
    {
      id: 'fire_magmasloth',
      name: '마그마슬로',
      kind: 'monster',
      element: 'fire',
      rarity: 'SR',
      stage: 'basic',
      evolvesFrom: null,
      isEx: false,
      hp: 120,
      retreat: 2,
      weakness: 'water',
      attacks: [
        { name: '용융 펀치', cost: ['fire', 'fire'], damage: 60, effect: null }
      ],
      effectText: null,
      effectId: null,
      image: 'assets/cards/fire_magmasloth.jpg',
      artSeed: 3,
      desc: '느긋하게 잠만 자는 것 같지만 등껍질 안은 언제나 끓고 있다. 화산 지대의 수호자.'
    },
    {
      id: 'fire_ignir',
      name: '화신 이그니르',
      kind: 'monster',
      element: 'fire',
      rarity: 'UR',
      stage: 'basic',
      evolvesFrom: null,
      isEx: true,
      hp: 150,
      retreat: 2,
      weakness: 'water',
      attacks: [
        { name: '작열 대폭발', cost: ['fire', 'fire'], damage: 80, effect: null }
      ],
      effectText: '기절 시 상대가 2포인트를 얻는다.',
      effectId: null,
      image: 'assets/cards/fire_ignir.jpg',
      artSeed: 4,
      desc: '태양의 불꽃을 날개에 담은 전설의 불새. 날갯짓 한 번에 들판이 붉게 물든다.'
    },

    /* ---------------------------------------------------------------------
     * 💧 물 (water) — 약점: 번개(lightning)
     * ------------------------------------------------------------------- */
    {
      id: 'water_droppie',
      name: '방울몽',
      kind: 'monster',
      element: 'water',
      rarity: 'C',
      stage: 'basic',
      evolvesFrom: null,
      isEx: false,
      hp: 60,
      retreat: 1,
      weakness: 'lightning',
      attacks: [
        { name: '물방울 톡', cost: ['water'], damage: 20, effect: null }
      ],
      effectText: null,
      effectId: null,
      image: 'assets/cards/water_droppie.jpg',
      artSeed: 5,
      desc: '맑은 샘물이 맺혀 태어난 방울 요정. 울면 주변에 동그란 거품이 피어오른다.'
    },
    {
      id: 'water_aquapaw',
      name: '아쿠아포',
      kind: 'monster',
      element: 'water',
      rarity: 'R',
      stage: 'stage1',
      evolvesFrom: 'water_droppie',
      isEx: false,
      hp: 90,
      retreat: 1,
      weakness: 'lightning',
      attacks: [
        { name: '물대포', cost: ['water'], damage: 30, effect: null },
        { name: '거품 폭풍', cost: ['water', 'water'], damage: 60, effect: null }
      ],
      effectText: null,
      effectId: null,
      image: 'assets/cards/water_aquapaw.jpg',
      artSeed: 6,
      desc: '방울몽이 파도의 지느러미를 얻어 진화했다. 큰 물결을 타고 헤엄치는 것을 좋아한다.'
    },
    {
      id: 'water_coralking',
      name: '산호왕',
      kind: 'monster',
      element: 'water',
      rarity: 'SR',
      stage: 'basic',
      evolvesFrom: null,
      isEx: false,
      hp: 120,
      retreat: 2,
      weakness: 'lightning',
      attacks: [
        { name: '산호 대방패', cost: ['water', 'water'], damage: 60, effect: null }
      ],
      effectText: null,
      effectId: null,
      image: 'assets/cards/water_coralking.jpg',
      artSeed: 7,
      desc: '바닷속 산호초가 모여 만든 왕. 커다란 진주를 품고 있으며 바다 생물들의 등대다.'
    },
    {
      id: 'water_leviathra',
      name: '해신 레비아',
      kind: 'monster',
      element: 'water',
      rarity: 'UR',
      stage: 'basic',
      evolvesFrom: null,
      isEx: true,
      hp: 150,
      retreat: 2,
      weakness: 'lightning',
      attacks: [
        { name: '대해일', cost: ['water', 'water'], damage: 80, effect: null }
      ],
      effectText: '기절 시 상대가 2포인트를 얻는다.',
      effectId: null,
      image: 'assets/cards/water_leviathra.jpg',
      artSeed: 8,
      desc: '삼지창을 든 심해의 지배자. 푸른 비늘이 빛나면 잔잔하던 바다가 뒤집힌다.'
    },

    /* ---------------------------------------------------------------------
     * 🌿 풀 (grass) — 약점: 불(fire)
     * ------------------------------------------------------------------- */
    {
      id: 'grass_sproutle',
      name: '새싹몽',
      kind: 'monster',
      element: 'grass',
      rarity: 'C',
      stage: 'basic',
      evolvesFrom: null,
      isEx: false,
      hp: 60,
      retreat: 1,
      weakness: 'fire',
      attacks: [
        { name: '잎사귀 베기', cost: ['grass'], damage: 20, effect: null }
      ],
      effectText: null,
      effectId: null,
      image: 'assets/cards/grass_sproutle.jpg',
      artSeed: 9,
      desc: '머리 위 새싹이 기분을 알려 주는 아기 몬스터. 햇빛을 받으면 폴짝폴짝 뛴다.'
    },
    {
      id: 'grass_bloomleaf',
      name: '블루밍리프',
      kind: 'monster',
      element: 'grass',
      rarity: 'R',
      stage: 'stage1',
      evolvesFrom: 'grass_sproutle',
      isEx: false,
      hp: 90,
      retreat: 1,
      weakness: 'fire',
      attacks: [
        { name: '덩굴 채찍', cost: ['grass'], damage: 30, effect: null },
        { name: '꽃잎 태풍', cost: ['grass', 'grass'], damage: 60, effect: null }
      ],
      effectText: null,
      effectId: null,
      image: 'assets/cards/grass_bloomleaf.jpg',
      artSeed: 10,
      desc: '새싹몽의 꽃망울이 활짝 피어난 모습. 흩날리는 꽃잎 향기에 모두가 마음을 놓는다.'
    },
    {
      id: 'grass_elderoak',
      name: '대왕참나무',
      kind: 'monster',
      element: 'grass',
      rarity: 'SR',
      stage: 'basic',
      evolvesFrom: null,
      isEx: false,
      hp: 120,
      retreat: 2,
      weakness: 'fire',
      attacks: [
        { name: '뿌리 묶기', cost: ['grass', 'grass'], damage: 60, effect: null }
      ],
      effectText: null,
      effectId: null,
      image: 'assets/cards/grass_elderoak.jpg',
      artSeed: 11,
      desc: '수백 년을 살아온 숲의 어르신. 나무껍질 얼굴로 느긋하게 웃으며 길을 알려 준다.'
    },
    {
      id: 'grass_gaiafang',
      name: '숲의 수호신 가이아',
      kind: 'monster',
      element: 'grass',
      rarity: 'UR',
      stage: 'basic',
      evolvesFrom: null,
      isEx: true,
      hp: 150,
      retreat: 2,
      weakness: 'fire',
      attacks: [
        { name: '생명의 폭풍', cost: ['grass', 'grass'], damage: 80, effect: null }
      ],
      effectText: '기절 시 상대가 2포인트를 얻는다.',
      effectId: null,
      image: 'assets/cards/grass_gaiafang.jpg',
      artSeed: 12,
      desc: '뿔 사이로 새싹이 자라는 숲의 수호신. 거대한 뿌리로 대지를 감싸 지킨다.'
    },

    /* ---------------------------------------------------------------------
     * ⚡ 번개 (lightning) — 약점: 풀(grass)
     * ------------------------------------------------------------------- */
    {
      id: 'lightning_sparkle',
      name: '찌릿몽',
      kind: 'monster',
      element: 'lightning',
      rarity: 'C',
      stage: 'basic',
      evolvesFrom: null,
      isEx: false,
      hp: 60,
      retreat: 1,
      weakness: 'grass',
      attacks: [
        { name: '전기 콕콕', cost: ['lightning'], damage: 20, effect: null }
      ],
      effectText: null,
      effectId: null,
      image: 'assets/cards/lightning_sparkle.jpg',
      artSeed: 13,
      desc: '만지면 살짝 찌릿한 장난꾸러기. 기쁘면 온몸의 털이 번쩍번쩍 빛난다.'
    },
    {
      id: 'lightning_voltail',
      name: '번개꼬리',
      kind: 'monster',
      element: 'lightning',
      rarity: 'R',
      stage: 'stage1',
      evolvesFrom: 'lightning_sparkle',
      isEx: false,
      hp: 90,
      retreat: 1,
      weakness: 'grass',
      attacks: [
        { name: '스파크 태클', cost: ['lightning'], damage: 30, effect: null },
        { name: '만전 질주', cost: ['lightning', 'lightning'], damage: 60, effect: null }
      ],
      effectText: null,
      effectId: null,
      image: 'assets/cards/lightning_voltail.jpg',
      artSeed: 14,
      desc: '찌릿몽이 빠른 발과 번개 꼬리를 얻어 진화했다. 번쩍하고 지나가면 그림자만 남는다.'
    },
    {
      id: 'lightning_thunderox',
      name: '천둥소',
      kind: 'monster',
      element: 'lightning',
      rarity: 'SR',
      stage: 'basic',
      evolvesFrom: null,
      isEx: false,
      hp: 120,
      retreat: 2,
      weakness: 'grass',
      attacks: [
        { name: '우레 박치기', cost: ['lightning', 'lightning'], damage: 60, effect: null }
      ],
      effectText: null,
      effectId: null,
      image: 'assets/cards/lightning_thunderox.jpg',
      artSeed: 15,
      desc: '구름 위를 달리는 거대한 황소. 발굽이 땅을 구르면 멀리서도 천둥소리가 울린다.'
    },
    {
      id: 'lightning_voltrion',
      name: '뇌신 볼트리온',
      kind: 'monster',
      element: 'lightning',
      rarity: 'UR',
      stage: 'basic',
      evolvesFrom: null,
      isEx: true,
      hp: 150,
      retreat: 2,
      weakness: 'grass',
      attacks: [
        { name: '천둥 심판', cost: ['lightning', 'lightning'], damage: 80, effect: null }
      ],
      effectText: '기절 시 상대가 2포인트를 얻는다.',
      effectId: null,
      image: 'assets/cards/lightning_voltrion.jpg',
      artSeed: 16,
      desc: '폭풍 구름 속에서 태어난 번개의 신. 날개를 펼치면 하늘 천지가 번쩍인다.'
    },

    /* ---------------------------------------------------------------------
     * ⭐ 트레이너 (colorless) — 아이템 6종 + 서포터 2종
     * ------------------------------------------------------------------- */
    {
      id: 'trainer_monsterball',
      name: '몬스터볼',
      kind: 'item',
      element: 'colorless',
      rarity: 'C',
      stage: null,
      evolvesFrom: null,
      isEx: false,
      hp: null,
      retreat: null,
      weakness: null,
      attacks: [],
      effectText: '덱에서 기본 몬스터 1장을 랜덤으로 가져와 손에 넣는다.',
      effectId: 'pokeball',
      image: null,
      artSeed: 17,
      desc: '몬스터를 넣어 다니는 둥근 공. 빨간 윗면과 하얀 아랫면이 귀엽다.'
    },
    {
      id: 'trainer_potion',
      name: '상처약',
      kind: 'item',
      element: 'colorless',
      rarity: 'C',
      stage: null,
      evolvesFrom: null,
      isEx: false,
      hp: null,
      retreat: null,
      weakness: null,
      attacks: [],
      effectText: '내 몬스터 1장의 HP를 30 회복한다.',
      effectId: 'heal',
      healAmount: 30,
      image: null,
      artSeed: 18,
      desc: '분홍빛 스프레이 한 번이면 작은 상처가 금세 낫는다.'
    },
    {
      id: 'trainer_researcher_note',
      name: '연구원의 노트',
      kind: 'supporter',
      element: 'colorless',
      rarity: 'C',
      stage: null,
      evolvesFrom: null,
      isEx: false,
      hp: null,
      retreat: null,
      weakness: null,
      attacks: [],
      effectText: '카드를 2장 뽑는다.',
      effectId: 'draw',
      drawCount: 2,
      image: null,
      artSeed: 20,
      desc: '현장 관찰이 빼곡히 적힌 노트. 넘겨 볼수록 새로운 발견이 보인다.'
    },
    {
      id: 'trainer_switch',
      name: '교체 스위치',
      kind: 'item',
      element: 'colorless',
      rarity: 'R',
      stage: null,
      evolvesFrom: null,
      isEx: false,
      hp: null,
      retreat: null,
      weakness: null,
      attacks: [],
      effectText: '내 앞열 몬스터를 벤치 몬스터와 원하는 대로 교체한다.',
      effectId: 'switch',
      image: null,
      artSeed: 21,
      desc: '누르면 앞열과 벤치가 순식간에 바뀌는 신기한 스위치.'
    },
    {
      id: 'trainer_energy_booster',
      name: '에너지 부스터',
      kind: 'item',
      element: 'colorless',
      rarity: 'R',
      stage: null,
      evolvesFrom: null,
      isEx: false,
      hp: null,
      retreat: null,
      weakness: null,
      attacks: [],
      effectText: '내 앞열 몬스터에게 에너지 1개를 부착한다.',
      effectId: 'energy',
      image: null,
      artSeed: 22,
      desc: '알록달록한 에너지 구슬이 회전하며 힘을 불어넣는다.'
    },
    {
      id: 'trainer_super_potion',
      name: '슈퍼 상처약',
      kind: 'item',
      element: 'colorless',
      rarity: 'R',
      stage: null,
      evolvesFrom: null,
      isEx: false,
      hp: null,
      retreat: null,
      weakness: null,
      attacks: [],
      effectText: '내 몬스터 1장의 HP를 60 회복한다.',
      effectId: 'heal',
      healAmount: 60,
      image: null,
      artSeed: 19,
      desc: '금빛 마개가 달린 대용량 회복 스프레이. 큰 상처도 말끔하게 회복한다.'
    },
    {
      id: 'trainer_tactical_order',
      name: '전술 명령',
      kind: 'supporter',
      element: 'colorless',
      rarity: 'SR',
      stage: null,
      evolvesFrom: null,
      isEx: false,
      hp: null,
      retreat: null,
      weakness: null,
      attacks: [],
      effectText: '이번 턴 내 몬스터의 다음 기술 데미지가 +20 증가한다.',
      effectId: 'attack_buff',
      buffAmount: 20,
      image: null,
      artSeed: 23,
      desc: '전황을 한눈에 보여 주는 작전판. 완벽한 한 수가 승부를 뒤집는다.'
    },
    {
      id: 'trainer_lucky_charm',
      name: '행운의 부적',
      kind: 'item',
      element: 'colorless',
      rarity: 'SR',
      stage: null,
      evolvesFrom: null,
      isEx: false,
      hp: null,
      retreat: null,
      weakness: null,
      attacks: [],
      effectText: '내 몬스터 1장의 HP를 20 회복하고 카드를 1장 뽑는다.',
      effectId: 'heal_draw',
      healAmount: 20,
      drawCount: 1,
      image: null,
      artSeed: 24,
      desc: '네 잎 클로버를 닮은 초록빛 부적. 작은 행운이 두 배가 된다.'
    }
  ];

  /* ==========================================================================
   * 2-B. 확장 카드 84종 (총 108종) — 컴팩트 데이터 로우 → 완전한 카드 객체 생성
   *    · 모든 카드에 17개 필수 필드(+setNo)가 빠짐없이 채워진다.
   *    · 약점은 ELEMENTS[el].weakTo 와 100% 일치 (불→물, 물→번개, 풀→불,
   *      번개→풀, 어둠↔초능력 상호 약점, 무색→없음).
   *    · cost 코드: f=불 w=물 g=풀 l=번개 d=어둠 p=초능력 c=무색
   *    · monster(el, rarity, id, name, hp, retreat, [[기술명, cost, damage], ...], desc, opts)
   *        opts: { evo: '진화 전 기본 몬스터 id', ex: true, img: 'assets/cards/x.jpg' }
   *    · trainer(rarity, id, name, kind, effectId, effectText, desc, extra)
   *        kind: 'item' | 'supporter', extra: { healAmount, drawCount, buffAmount }
   *    ※ 지원 effectId: pokeball, heal, draw, switch, energy, attack_buff, heal_draw
   * ======================================================================== */

  var COST_KEY = { f: 'fire', w: 'water', g: 'grass', l: 'lightning', d: 'dark', p: 'psychic', c: 'colorless' };

  function expandCost(code) {
    if (Array.isArray(code)) return code.slice();
    var out = [];
    var s = String(code || '');
    for (var i = 0; i < s.length; i++) {
      var k = COST_KEY[s.charAt(i)];
      if (k) out.push(k);
    }
    return out;
  }

  function monster(el, rarity, id, name, hp, retreat, atkRows, desc, opts) {
    opts = opts || {};
    var attacks = [];
    for (var i = 0; i < atkRows.length; i++) {
      var a = atkRows[i];
      attacks.push({ name: a[0], cost: expandCost(a[1]), damage: a[2], effect: a[3] || null });
    }
    return {
      id: id,
      name: name,
      kind: 'monster',
      element: el,
      rarity: rarity,
      stage: opts.evo ? 'stage1' : 'basic',
      evolvesFrom: opts.evo || null,
      isEx: !!opts.ex,
      hp: hp,
      retreat: retreat,
      weakness: ELEMENTS[el].weakTo,
      attacks: attacks,
      effectText: opts.ex ? '기절 시 상대가 2포인트를 얻는다.' : null,
      effectId: null,
      image: opts.img || null,
      artSeed: 0,
      desc: desc
    };
  }

  function trainer(rarity, id, name, kind, effectId, effectText, desc, extra) {
    var c = {
      id: id,
      name: name,
      kind: kind,
      element: 'colorless',
      rarity: rarity,
      stage: null,
      evolvesFrom: null,
      isEx: false,
      hp: null,
      retreat: null,
      weakness: null,
      attacks: [],
      effectText: effectText,
      effectId: effectId,
      image: null,
      artSeed: 0,
      desc: desc
    };
    if (extra) {
      for (var k in extra) {
        if (Object.prototype.hasOwnProperty.call(extra, k)) c[k] = extra[k];
      }
    }
    return c;
  }

  var NEW_MONSTERS = [
    /* ── 🔥 불 (fire) — 약점: 물(water) • 확장 12종 ─────────────────── */
    monster('fire', 'C', 'fire_cinderpup', '불티강아지', 60, 1, [['불티 물기', 'f', 20]], '화롯가에서 태어난 장난꾸러기 강아지. 달릴 때마다 발끝에서 불티가 튄다.'),
    monster('fire', 'R', 'fire_cinderhound', '불꽃사냥개', 90, 1, [['불꽃 돌진', 'f', 30], ['화염 질주', 'ff', 60]], '불티강아지가 자라 온몸이 타오르는 사냥개가 되었다. 충성심만큼은 누구에게도 뒤지지 않는다.', { evo: 'fire_cinderpup' }),
    monster('fire', 'C', 'fire_ashkit', '재고양이', 70, 1, [['재 뿌리기', 'ff', 40]], '식은 화로의 재에서 깨어난 새끼 고양이. 재를 밟으면 발자국이 반짝인다.'),
    monster('fire', 'R', 'fire_ashlynx', '잿빛스라소니', 100, 1, [['헤엄치는 불꽃', 'f', 30], ['작열 발톱', 'ff', 65]], '재고양이가 날렵한 스라소니로 성장했다. 잿빛 털 사이로 작은 불꽃이 흘러내린다.', { evo: 'fire_ashkit' }),
    monster('fire', 'C', 'fire_emberwing', '불씨참새', 60, 1, [['부리 콕', 'f', 20]], '부리 끝에 작은 불씨를 물고 다니는 참새. 추운 겨울엔 둥지에 불을 지핀다.'),
    monster('fire', 'R', 'fire_emberhawk', '불꽃매', 90, 1, [['불날개', 'f', 30], ['작열 강하', 'ff', 60]], '불씨참새가 하늘을 가르는 불꽃매가 되었다. 날갯짝이 스치면 풀숲이 노랗게 탄다.', { evo: 'fire_emberwing' }),
    monster('fire', 'C', 'fire_waxling', '촛농아기', 60, 1, [['촛불 흔들기', 'f', 20]], '촛농이 뭉쳐 태어난 아기 몬스터. 울면 눈물이 촛농처럼 굳는다.'),
    monster('fire', 'SR', 'fire_candlewitch', '촛불마녀', 120, 2, [['초가 불꽃', 'f', 30], ['촛불 대화재', 'ff', 75]], '촛농아기가 마법을 익혀 촛불마녀가 되었다. 촛대를 흔들면 불꽃 나비가 흩날린다.', { evo: 'fire_waxling' }),
    monster('fire', 'C', 'fire_emberlizard', '불꽃도마뱀', 60, 1, [['꼬리 불티', 'f', 20]], '모래 위를 빠르게 달리며 꼬리로 불꽃을 그린다. 위험하면 꼬리를 스스로 떼어 내 도망친다.'),
    monster('fire', 'SR', 'fire_infernox', '화로거신 인페르녹스', 130, 2, [['용광로', 'ff', 70]], '용광로를 등에 진 거대한 거신. 한 번 숨을 내쉴 때마다 대지가 뜨겁게 달아오른다.'),
    monster('fire', 'SR', 'fire_sunlion', '태양사자', 110, 2, [['햇빛 포효', 'f', 30], ['이글거리는 갈기', 'ff', 70]], '정오의 햇살이 갈기로 변한 사자. 포효하면 사막 한가운데에도 그림자가 사라진다.'),
    monster('fire', 'UR', 'fire_phoenixia', '불사조 피닉시아', 160, 2, [['불멸의 날갯짓', 'ff', 60], ['작열 폭풍', 'fff', 115]], '천 년에 한 번 불길에서 깨어나는 불사조. 날개를 펼치면 밤하늘이 새벽처럼 붉어진다.', { ex: true }),

    /* ── 💧 물 (water) — 약점: 번개(lightning) • 확장 12종 ──────────── */
    monster('water', 'C', 'water_bubblesprite', '거품아기', 60, 1, [['거품 톡톡', 'w', 20]], '샘물 표면에 맺힌 거품에서 태어났다. 웃을 때마다 동그란 비눗방울이 피어오른다.'),
    monster('water', 'C', 'water_ripplepup', '물결강아지', 60, 1, [['첨벙 물기', 'w', 20]], '냇물을 타고 놀기를 좋아하는 강아지. 꼬리를 흔들면 물결이 동그랗게 퍼진다.'),
    monster('water', 'R', 'water_tidehound', '물결사냥개', 90, 1, [['파도 물기', 'w', 30], ['너울 습격', 'ww', 60]], '물결강아지가 거센 너울을 몰고 다니는 사냥개로 진화했다. 헤엄치는 속도는 누구보다 빠르다.', { evo: 'water_ripplepup' }),
    monster('water', 'C', 'water_rainfinch', '빗방울참새', 60, 1, [['빗방울 톡', 'w', 20]], '구름에서 떨어진 빗방울이 참새 모습이 되었다. 지붕에 내려앉으면 소나기가 내린다.'),
    monster('water', 'R', 'water_stormswift', '빗물제비', 100, 1, [['소나기 날개', 'w', 30], ['빗줄기 강하', 'ww', 65]], '빗방울참새가 폭풍우를 가르는 제비가 되었다. 날개 끝에서 빗줄기가 뻗어 나간다.', { evo: 'water_rainfinch' }),
    monster('water', 'C', 'water_dewnewt', '이슬도롱뇽', 70, 1, [['이슬 분사', 'ww', 40]], '이른 아침 풀잎의 이슬을 먹고 자라는 도롱뇽. 몸이 젖어 있으면 상처가 금세 아문다.'),
    monster('water', 'SR', 'water_frostwitch', '서리마녀', 120, 2, [['성에 손길', 'w', 30], ['서리 폭풍', 'ww', 75]], '이슬도롱뇽이 한기를 다루는 마녀로 성장했다. 손끝이 스친 곳엔 성에가 핀다.', { evo: 'water_dewnewt' }),
    monster('water', 'C', 'water_spraykit', '물보라고양이', 60, 1, [['물장구', 'w', 20]], '파도 부서지는 갯바위에서 노는 고양이. 물보라를 흩뿌리며 장난치는 것을 좋아한다.'),
    monster('water', 'R', 'water_waveclaw', '파도발톱', 90, 1, [['할퀴는 물결', 'w', 30], ['대소용돌이', 'ww', 60]], '물보라고양이가 거친 파도를 발톱으로 가르는 전사가 되었다. 할퀴면 소용돌이가 남는다.', { evo: 'water_spraykit' }),
    monster('water', 'SR', 'water_glacierox', '빙하소', 130, 2, [['빙벽 박치기', 'ww', 70]], '빙하를 떠다니며 살아가는 거대한 소. 뿔이 부딪히면 호수가 통째로 얼어붙는다.'),
    monster('water', 'SR', 'water_tidaliska', '대파도 가오리', 110, 2, [['물살 가르기', 'w', 30], ['해일 날개', 'ww', 70]], '거대한 해일을 등에 업은 가오리. 지느러미를 펼치면 바다가 갈라진다.'),
    monster('water', 'UR', 'water_abyssara', '심해룡 아비사라', 160, 2, [['심연 물결', 'ww', 60], ['대해일 폭발', 'www', 115]], '빛이 닿지 않는 해구의 지배자. 눈을 뜨면 심해 전체가 뒤집힌다.', { ex: true }),

    /* ── 🌿 풀 (grass) — 약점: 불(fire) • 확장 12종 ───────────────────── */
    monster('grass', 'C', 'grass_budbunny', '꽃봉오리토끼', 60, 1, [['풀잎 콕', 'g', 20]], '머리 위 꽃봉오리 안에 꿀이 가득하다. 겁이 나면 귀를 접고 꽃잎을 꼭 닫는다.'),
    monster('grass', 'R', 'grass_blossomfox', '꽃구름여우', 90, 1, [['꽃잎 베기', 'g', 30], ['꽃바람', 'gg', 60]], '꽃봉오리토끼가 꽃구름처럼 포근한 여우로 진화했다. 꼬리를 흔들면 꽃잎 바람이 인다.', { evo: 'grass_budbunny' }),
    monster('grass', 'C', 'grass_mosskit', '이끼고양이', 60, 1, [['이끼 할퀴기', 'g', 20]], '습한 바위에 핀 이끼에서 태어난 고양이. 햇빛이 들면 이끼가 초록빛으로 반짝인다.'),
    monster('grass', 'SR', 'grass_mosswarden', '이끼 수호자', 120, 2, [['이끼 갑옷', 'g', 30], ['숲의 철벽', 'gg', 75]], '이끼고양이가 오래된 바위를 지키는 수호자가 되었다. 등에 낀 이끼는 상처를 감싸 낫게 한다.', { evo: 'grass_mosskit' }),
    monster('grass', 'C', 'grass_leafpup', '잎새강아지', 60, 1, [['잎사귀 물기', 'g', 20]], '떨어진 나뭇잎을 뒤집어쓰고 태어난 강아지. 바람을 타면 잎사귀처럼 날아오른다.'),
    monster('grass', 'R', 'grass_leafhound', '잎새사냥개', 90, 1, [['나뭇잎 돌진', 'g', 30], ['녹색 질주', 'gg', 60]], '잎새강아지가 숲속을 누비는 사냥개가 되었다. 발자국마다 새순이 돋아난다.', { evo: 'grass_leafpup' }),
    monster('grass', 'C', 'grass_thornmouse', '가시쥐', 70, 1, [['가시 발사', 'gg', 40]], '온몸에 날카로운 가시가 돋친 겁 많은 쥐. 놀라면 몸을 둥글게 말고 가시를 세운다.'),
    monster('grass', 'R', 'grass_thornhog', '가시고슴도치', 100, 1, [['가시 돋치기', 'g', 30], ['바늘 폭풍', 'gg', 65]], '가시쥐가 두꺼운 가시 갑옷을 얻어 진화했다. 구르기만 해도 덩굴이 허물어진다.', { evo: 'grass_thornmouse' }),
    monster('grass', 'C', 'grass_vinebean', '덩굴콩', 60, 1, [['콩 튀기기', 'g', 20]], '콩 꼬투리에서 태어난 몬스터. 덩굴을 뻗어 주변을 휘감고 햇볕을 차지한다.'),
    monster('grass', 'SR', 'grass_mushroomlord', '버섯대왕', 130, 2, [['포자 폭탄', 'gg', 70]], '깊은 숲 속 거대한 버섯이 깨어난 모습. 포자를 내뿜으면 주변 일대가 환각에 빠진다.'),
    monster('grass', 'SR', 'grass_sunflower', '해바라기 여왕', 110, 2, [['햇살 가르기', 'g', 30], ['꽃씨 대포', 'gg', 70]], '해를 따라 고개를 돌리는 지혜로운 여왕. 꽃씨를 쏘아 멀리 있는 적도 쓰러뜨린다.'),
    monster('grass', 'UR', 'grass_worldtree', '세계수 엔트리아', 160, 2, [['뿌리 진동', 'gg', 60], ['생명의 환희', 'ggg', 115]], '죽은 숲을 다시 깨우는 전설의 세계수. 뿌리를 뻗으면 황무지에도 꽃이 핀다.', { ex: true }),

    /* ── ⚡ 번개 (lightning) — 약점: 풀(grass) • 확장 12종 ───────────── */
    monster('lightning', 'C', 'lightning_zapbunny', '찌릿토끼', 60, 1, [['정전기 펀치', 'l', 20]], '긴 귀가 피뢰침 역할을 하는 토끼. 깜짝 놀라면 귀 끝에서 작은 스파크가 튄다.'),
    monster('lightning', 'R', 'lightning_thunderhound', '천둥사냥개', 90, 1, [['번개 물기', 'l', 30], ['우레 질주', 'll', 60]], '찌릿토끼가 번개처럼 빠른 사냥개로 진화했다. 발을 구르면 짧은 천둥이 울린다.', { evo: 'lightning_zapbunny' }),
    monster('lightning', 'C', 'lightning_staticat', '정전기고양이', 60, 1, [['스파크 할퀴기', 'l', 20]], '겨울철 털을 문지르면 생기는 정전기에서 태어났다. 품에 안으면 살짝 따끔하다.'),
    monster('lightning', 'R', 'lightning_stormcat', '폭풍고양이', 100, 1, [['번쩍 발톱', 'l', 30], ['폭풍우 할퀴기', 'll', 65]], '정전기고양이가 구름을 부르는 폭풍고양이가 되었다. 하품하면 근처에 비가 내린다.', { evo: 'lightning_staticat' }),
    monster('lightning', 'C', 'lightning_sparkfinch', '스파크참새', 60, 1, [['전기 콕', 'l', 20]], '전봇대 위에 앉아 전기를 모으는 참새. 무리에 섞이면 줄지어 불빛이 번쩍인다.'),
    monster('lightning', 'C', 'lightning_boltferret', '번개족제비', 70, 1, [['방전 대시', 'll', 40]], '가느다란 몸으로 전선 사이를 자유롭게 오가는 족제비. 지나간 자리엔 잔상만 남는다.'),
    monster('lightning', 'R', 'lightning_voltferret', '고압족제비', 90, 1, [['고압 물기', 'l', 30], ['번개 휘감기', 'll', 60]], '번개족제비가 고압 전류를 다루게 되었다. 꼬리를 맞대면 작은 발전기가 된다.', { evo: 'lightning_boltferret' }),
    monster('lightning', 'C', 'lightning_plugg', '플러그쥐', 60, 1, [['플러그 찌릿', 'l', 20]], '꼬리 끝이 플러그처럼 생긴 쥐. 콘센트에 꽂히면 기분이 좋아져 낑낑거린다.'),
    monster('lightning', 'SR', 'lightning_thunderbird', '천둥제비', 120, 1, [['날개 번쩍', 'l', 30], ['낙뢰 강하', 'll', 75]], '스파크참새가 폭풍 구름 속을 나는 천둥제비로 자랐다. 날개를 치면 낙뢰가 떨어진다.', { evo: 'lightning_sparkfinch' }),
    monster('lightning', 'SR', 'lightning_dynamo', '발전거신', 130, 2, [['발전 폭발', 'll', 70]], '작은 몸집에 발전소 하나를 품은 거신. 몸을 돌리면 주변의 불이 환하게 켜진다.'),
    monster('lightning', 'SR', 'lightning_stormcloud', '폭풍구름', 110, 2, [['번개 흘리기', 'l', 30], ['뇌우', 'll', 70]], '뇌우를 머금은 살아 있는 구름. 화가 나면 검게 변하며 번개를 흘린다.'),
    monster('lightning', 'UR', 'lightning_raijin', '뇌제 라이진', 160, 2, [['뇌명', 'll', 60], ['천지개벽', 'lll', 115]], '천둥과 번개를 다스리는 뇌신. 손가락을 튕기면 하늘에 금이 간다.', { ex: true }),

    /* ── 🌙 어둠 (dark) — 약점: 초능력(psychic) • 14종 ─────────────────
     *   ★ 아트 파일 매핑(6종): dark_01_imp, dark_02_hound, dark_03_moth,
     *     dark_04_crow, dark_05_golem, dark_06_ex_sovereign (JPG)          */
    monster('dark', 'C', 'dark_imp', '그늘 임프', 60, 1, [['장난 그림자', 'd', 20]], '해 질 녘 등불 기둥에 앉아 장난치는 작은 그림자 임프. 웃음소리가 메아리처럼 번진다.', { img: 'assets/cards/dark_01_imp.jpg' }),
    monster('dark', 'R', 'dark_hound', '안개늑대', 90, 1, [['안개 깨물기', 'd', 30], ['초승달 습격', 'dd', 60]], '안개 낀 대나무 숲을 조용히 누비는 밤의 늑대. 초승달 아래에서 눈빛이 번뜩인다.', { evo: 'dark_imp', img: 'assets/cards/dark_02_hound.jpg' }),
    monster('dark', 'C', 'dark_moth', '달빛나방', 60, 1, [['비단가루', 'd', 20]], '해 질 무렵 들꽃 위를 나는 벨벳 같은 나방. 날개 가루가 은은하게 빛난다.', { img: 'assets/cards/dark_03_moth.jpg' }),
    monster('dark', 'R', 'dark_crow', '까마귀기사', 100, 1, [['먹빛 부리', 'd', 30], ['검은 날갯짝', 'dd', 65]], '가을 안개 속 고대 석문 위에 내려앉는 흑요석 까마귀 기사. 오래된 문장을 지킨다.', { evo: 'dark_moth', img: 'assets/cards/dark_04_crow.jpg' }),
    monster('dark', 'SR', 'dark_golem', '심야의 가고일', 130, 2, [['철갑 방벽', 'dd', 70]], '비 내리는 고딕 시계탑 꼭대기에서 잠든 검은 철의 가고일 수호자. 성문을 절대 비켜서지 않는다.', { img: 'assets/cards/dark_05_golem.jpg' }),
    monster('dark', 'UR', 'dark_sovereign', '어둠 군주 녹스', 150, 2, [['영원한 어둠', 'dd', 85]], '달빛 어린 흑요석 절벽에 선 어둠의 용사슴 군주. 떠도는 재가 발밑에서 빛난다.', { ex: true, img: 'assets/cards/dark_06_ex_sovereign.jpg' }),
    monster('dark', 'C', 'dark_duskling', '황혼 망령', 60, 1, [['스산한 숨결', 'd', 20]], '해 질 녘 그림자가 길어질 때 태어나는 망령. 차가운 숨결을 뿜는다.'),
    monster('dark', 'C', 'dark_umbraspore', '그늘버섯', 70, 1, [['포자 분사', 'dd', 40]], '햇빛이 닿지 않는 바위 틈에 자라는 버섯. 어둠 속에서 은은하게 빛난다.'),
    monster('dark', 'R', 'dark_nightshade', '밤그늘버섯', 90, 1, [['독 그늘', 'd', 30], ['환각 포자', 'dd', 65]], '그늘버섯이 밤마다 자라난 모습. 포자를 들이마시면 꿈과 현실이 뒤섞인다.', { evo: 'dark_umbraspore' }),
    monster('dark', 'R', 'dark_gloomwisp', '어스름 도깨비불', 80, 1, [['메아리 속삭임', 'd', 25], ['공포의 속삭임', 'dd', 50]], '해 질 무렵 습지 위를 떠도는 도깨비불. 길 잃은 이의 뒤를 조용히 따라온다.'),
    monster('dark', 'SR', 'dark_eclipseclaw', '월식 발톱', 120, 2, [['초승달 베기', 'd', 30], ['월식 강림', 'dd', 75]], '황혼 망령이 달을 삼킨 발톱을 얻어 진화했다. 휘두르면 빛마저 잘려 나간다.', { evo: 'dark_duskling' }),
    monster('dark', 'SR', 'dark_hexweaver', '저주직조자', 110, 2, [['저주 실타래', 'd', 30], ['어둠의 족쇄', 'dd', 70]], '어둠의 실을 엮어 저주를 짓는 장인. 실타래에 닿은 것은 운이 시들어 간다.'),
    monster('dark', 'SR', 'dark_voidmaw', '공허아귀', 120, 2, [['공허 삼키기', 'dd', 65]], '끝없이 배고픈 공허의 아귀. 무엇이든 삼켜 버리지만, 달빛만은 토해낸다.'),
    monster('dark', 'UR', 'dark_abyssonyx', '심연의 옥석수', 160, 3, [['흑요석 파동', 'dd', 60], ['심연 붕괴', 'ddd', 115]], '심연의 흑요석이 뭉쳐 깨어난 거수. 걸음마다 땅이 검게 물든다.', { ex: true }),

    /* ── 🔮 초능력 (psychic) — 약점: 어둠(dark) • 14종 ─────────────────
     *   ★ 아트 파일 매핑(6종): psychic_01_wisp, psychic_02_fox, psychic_03_jelly,
     *     psychic_04_moth, psychic_05_knight, psychic_06_ex_oracle (JPG)    */
    monster('psychic', 'C', 'psychic_owl', '등불부엉이', 60, 1, [['별빛 부리', 'p', 20]], '조용한 도서관을 떠도는 보랏빛 등불 부엉이. 눈을 깜빡이면 책장 위에 작은 불빛이 내려앉는다.', { img: 'assets/cards/psychic_01_wisp.jpg' }),
    monster('psychic', 'R', 'psychic_fox', '쌍꼬리 여우', 90, 1, [['꼬리 홀리기', 'p', 30], ['요술 폭풍', 'pp', 60]], '신사 정원에 떠다니는 찻잔 곁에 앉는 백발 라벤더 여우. 두 꼬리로 사람을 홀린다.', { evo: 'psychic_owl', img: 'assets/cards/psychic_02_fox.jpg' }),
    monster('psychic', 'C', 'psychic_jelly', '오팔해파리', 60, 1, [['반짝 촉수', 'p', 20]], '별빛 천문 돔 안을 떠다니는 오팔빛 해파리 정령. 투명한 몸속에 별이 반짝인다.', { img: 'assets/cards/psychic_03_jelly.jpg' }),
    monster('psychic', 'R', 'psychic_butterfly', '꿈나비', 100, 1, [['꿈가루', 'p', 30], ['나비 꿈결', 'pp', 65]], '고풍스러운 황동 천구의 위에 내려앉는 도자기빛 꿈나비 수호자. 날갯짓마다 꿈이 피어난다.', { evo: 'psychic_jelly', img: 'assets/cards/psychic_04_moth.jpg' }),
    monster('psychic', 'SR', 'psychic_knight', '수정 학사', 130, 2, [['프리즘 방패', 'pp', 70]], '대리석 회랑에 서서 떠 있는 기하 프리즘을 살피는 수정 자동인형 학사. 차분하게 진리를 읽는다.', { img: 'assets/cards/psychic_05_knight.jpg' }),
    monster('psychic', 'UR', 'psychic_oracle', '천공의 예언학', 150, 2, [['황금 예언', 'pp', 85]], '황혼 구름 사원 위를 나는 천상의 학-천사. 황금 고리 사이로 예언이 흘러내린다.', { ex: true, img: 'assets/cards/psychic_06_ex_oracle.jpg' }),
    monster('psychic', 'C', 'psychic_mirrorling', '거울아기', 70, 1, [['되비침', 'pp', 40]], '반짝이는 거울 조각에서 태어난 아기. 상대의 표정을 재미있게 따라 한다.'),
    monster('psychic', 'C', 'psychic_dreamimp', '꿈결요정', 60, 1, [['꿈뽀리기', 'p', 20]], '사람들이 잠든 뒤 남긴 꿈의 조각을 모으는 요정. 장난으로 꿈을 살짝 바꿔 놓는다.'),
    monster('psychic', 'R', 'psychic_stargazer', '별점성사', 90, 1, [['별읽기', 'p', 30], ['별자리 저주', 'pp', 65]], '꿈결요정이 별의 움직임을 읽는 성사가 되었다. 조용히 별자리를 읊으면 운세가 드러난다.', { evo: 'psychic_dreamimp' }),
    monster('psychic', 'R', 'psychic_starhare', '별토끼', 80, 1, [['별가루', 'p', 25], ['보름달 뛰기', 'pp', 50]], '별똥별이 달빛 아래에서 토끼로 변했다. 긴 귀를 세우면 별의 노랫소리를 듣는다.'),
    monster('psychic', 'SR', 'psychic_mindweaver', '마음직조자', 110, 2, [['생각 엿보기', 'p', 30], ['마음 폭풍', 'pp', 70]], '사람들의 얇은 생각을 엮어 천으로 짜는 장인. 마음에 든 생각은 몰래 가져간다.'),
    monster('psychic', 'SR', 'psychic_mirrorlord', '거울왕', 120, 2, [['거울 베기', 'p', 30], ['만화경 폭렬', 'pp', 75]], '거울아기가 다스리는 거울 왕국의 주인. 상대의 모습을 그대로 되비춰 공격한다.', { evo: 'psychic_mirrorling' }),
    monster('psychic', 'SR', 'psychic_astral', '별자리 수호자', 120, 2, [['성운 손길', 'pp', 65]], '별자리 사이를 떠돌며 우주의 균형을 지키는 수호자. 성운을 손에 쥐고 다닌다.'),
    monster('psychic', 'UR', 'psychic_celestia', '천상의 눈', 160, 3, [['별무리', 'pp', 60], ['천공 심판', 'ppp', 115]], '하늘을 꿰뚫어 보는 거대한 눈. 한 번 마주 보면 숨겨진 운명이 모두 드러난다.', { ex: true })
  ];

  var NEW_TRAINERS = [
    trainer('C', 'trainer_escape_rope', '탈출 밧줄', 'item', 'switch', '내 앞열 몬스터를 벤치 몬스터와 원하는 대로 교체한다.', '잡아당기면 앞열과 벤치가 순식간에 뒤바뀌는 오래된 밧줄.'),
    trainer('R', 'trainer_evolution_incense', '진화의 향로', 'item', 'pokeball', '덱에서 기본 몬스터 1장을 랜덤으로 가져와 손에 넣는다.', '향을 피우면 진화를 꿈꾸는 기본 몬스터가 은은한 냄새를 따라 걸어 나온다.'),
    trainer('R', 'trainer_energy_recycle', '에너지 회수', 'item', 'energy', '내 앞열 몬스터에게 에너지 1개를 부착한다.', '흩어진 에너지를 모아 다시 손끝에 모아 주는 작은 장치.'),
    trainer('R', 'trainer_dark_shield', '암흑의 방패', 'item', 'heal', '내 몬스터 1장의 HP를 40 회복한다.', '어둠을 엮어 만든 방패. 치명적인 상처를 검게 감싸 완화한다.', { healAmount: 40 }),
    trainer('SR', 'trainer_champion_command', '챔피언의 지휘', 'supporter', 'attack_buff', '이번 턴 내 몬스터의 다음 기술 데미지가 +30 증가한다.', '챔피언의 한 마디가 전황을 바꾼다. 지금이다, 밀어붙여라!', { buffAmount: 30 }),
    trainer('SR', 'trainer_sage_scroll', '현자의 두루마리', 'supporter', 'draw', '카드를 3장 뽑는다.', '오래된 두루마리를 펼치면 다음 수가 한눈에 들어온다.', { drawCount: 3 }),
    trainer('SR', 'trainer_mega_potion', '메가 상처약', 'item', 'heal', '내 몬스터 1장의 HP를 90 회복한다.', '무지개빛 결정이 들어 있는 대용량 회복약. 치명상도 깨끗이 낫는다.', { healAmount: 90 }),
    trainer('UR', 'trainer_grail_of_wishes', '소원의 성배', 'item', 'heal_draw', '내 몬스터 1장의 HP를 40 회복하고 카드를 2장 뽑는다.', '빛나는 성배에 물을 담으면 소원이 하나씩 이루어진다고 전해진다.', { healAmount: 40, drawCount: 2 })
  ];

  // 사용자 커스텀 10단 진화 카드 (일둥 → 오둥 → 십둥 → 오십둥 → 백둥 → 오백둥 → 천둥 → 오천둥 → 만둥 → 오만둥 EX)
  var CUSTOM_USER_CARDS = [
    {
      id: 'custom_1', name: '일둥', kind: 'monster', element: 'colorless', rarity: 'C',
      stage: 'basic', evolvesFrom: null, isEx: false, hp: 60, retreat: 1, weakness: 'fire',
      attacks: [{ name: '굴러가기', cost: ['colorless'], damage: 10, effect: '동전을 굴려 상대를 넘어뜨린다' }],
      effectText: null, effectId: null, image: 'assets/custom/doong_01_1.jpg?v=1.6.10', isFullCardArt: true,
      artSeed: 901, desc: '일원 동전에서 태어난 일둥. 굴러가서 상대를 넘어뜨린다.'
    },
    {
      id: 'custom_5', name: '오둥', kind: 'monster', element: 'colorless', rarity: 'C',
      stage: 'stage1', evolvesFrom: 'custom_1', isEx: false, hp: 70, retreat: 1, weakness: 'fire',
      attacks: [{ name: '굴러가서 뛰기', cost: ['colorless'], damage: 20, effect: '굴러가서 뛰어서 상대가 잘 피하지 못한다' }],
      effectText: null, effectId: null, image: 'assets/custom/doong_02_5.jpg?v=1.6.10', isFullCardArt: true,
      artSeed: 902, desc: '일둥에서 진화한 오둥. 거북선 버프가 약간 묻어 있다.', stageDisplay: '1진화'
    },
    {
      id: 'custom_10', name: '십둥', kind: 'monster', element: 'colorless', rarity: 'R',
      stage: 'stage1', evolvesFrom: 'custom_5', isEx: false, hp: 80, retreat: 1, weakness: 'fire',
      attacks: [{ name: '굴러가서 뛰고 차기', cost: ['colorless'], damage: 30, effect: '굴러가서 뛰고 차서 상대가 당황한다' }],
      effectText: null, effectId: null, image: 'assets/custom/doong_03_10.jpg?v=1.6.10', isFullCardArt: true,
      artSeed: 903, desc: '오둥에서 진화한 십둥. 황금빛 구리 광택이 눈부시다.', stageDisplay: '2진화'
    },
    {
      id: 'custom_50', name: '오십둥', kind: 'monster', element: 'colorless', rarity: 'R',
      stage: 'stage1', evolvesFrom: 'custom_10', isEx: false, hp: 90, retreat: 1, weakness: 'fire',
      attacks: [{ name: '벼이삭 후려치기', cost: ['colorless'], damage: 45, effect: '고소한 벼이삭으로 매콤하게 친다' }],
      effectText: null, effectId: null, image: 'assets/custom/doong_04_50.jpg?v=1.6.10', isFullCardArt: true,
      artSeed: 904, desc: '십둥에서 진화한 오십둥. 자판기 앞에서 당당해진다.', stageDisplay: '3진화'
    },
    {
      id: 'custom_100', name: '백둥', kind: 'monster', element: 'colorless', rarity: 'R',
      stage: 'stage1', evolvesFrom: 'custom_50', isEx: false, hp: 100, retreat: 1, weakness: 'fire',
      attacks: [{ name: '동전 튕기기', cost: ['colorless'], damage: 60, effect: '묵직한 백원짜리로 정확히 맞힌다' }],
      effectText: null, effectId: null, image: 'assets/custom/doong_05_100.jpg?v=1.6.10', isFullCardArt: true,
      artSeed: 905, desc: '오십둥에서 진화한 백둥. 비로소 듬직한 동전의 정점.', stageDisplay: '4진화'
    },
    {
      id: 'custom_500', name: '오백둥', kind: 'monster', element: 'colorless', rarity: 'SR',
      stage: 'stage1', evolvesFrom: 'custom_100', isEx: false, hp: 120, retreat: 1, weakness: 'fire',
      attacks: [{ name: '학 날개 포효', cost: ['colorless', 'colorless'], damage: 80, effect: '엄청난 고함으로 상대를 날려버린다' }],
      effectText: null, effectId: null, image: 'assets/custom/doong_06_500.jpg?v=1.6.10', isFullCardArt: true,
      artSeed: 906, desc: '백둥에서 진화한 오백둥. 두루미의 기세로 하늘을 울린다.', stageDisplay: '5진화'
    },
    {
      id: 'custom_1000', name: '천둥', kind: 'monster', element: 'colorless', rarity: 'SR',
      stage: 'stage1', evolvesFrom: 'custom_500', isEx: false, hp: 140, retreat: 1, weakness: 'fire',
      attacks: [{ name: '파란 지폐 스매시', cost: ['colorless', 'colorless'], damage: 100, effect: '드디어 지폐가 되어 위엄을 뽐낸다' }],
      effectText: null, effectId: null, image: 'assets/custom/doong_07_1000.jpg?v=1.6.10', isFullCardArt: true,
      artSeed: 907, desc: '오백둥에서 진화한 천둥. 지갑 속 첫 지폐의 자존심.', stageDisplay: '6진화'
    },
    {
      id: 'custom_5000', name: '오천둥', kind: 'monster', element: 'colorless', rarity: 'SR',
      stage: 'stage1', evolvesFrom: 'custom_1000', isEx: false, hp: 160, retreat: 2, weakness: 'fire',
      attacks: [{ name: '오죽헌 광선', cost: ['colorless', 'colorless'], damage: 130, effect: '대나무 숲 기운을 담아 쏜다' }],
      effectText: null, effectId: null, image: 'assets/custom/doong_08_5000.jpg?v=1.6.10', isFullCardArt: true,
      artSeed: 908, desc: '천둥에서 진화한 오천둥. 편의점 한 끼가 든든해진다.', stageDisplay: '7진화'
    },
    {
      id: 'custom_10000', name: '만둥', kind: 'monster', element: 'colorless', rarity: 'SR',
      stage: 'stage1', evolvesFrom: 'custom_5000', isEx: false, hp: 190, retreat: 2, weakness: 'fire',
      attacks: [{ name: '만둥 대포효', cost: ['colorless', 'colorless', 'colorless'], damage: 160, effect: '초록빛 권능으로 전장을 뒤흔든다' }],
      effectText: null, effectId: null, image: 'assets/custom/doong_09_10000.jpg?v=1.6.10', isFullCardArt: true,
      artSeed: 909, desc: '오천둥에서 진화한 만둥. 소리가 화면 밖까지 들릴 것 같다.', stageDisplay: '8진화'
    },
    {
      id: 'custom_50000', name: '오만둥 EX', kind: 'monster', element: 'colorless', rarity: 'UR',
      stage: 'stage1', evolvesFrom: 'custom_10000', isEx: true, hp: 240, retreat: 2, weakness: 'fire',
      attacks: [{ name: '황금 오만원 폭풍', cost: ['colorless', 'colorless', 'colorless'], damage: 220, effect: '기절 시 상대가 2포인트를 얻는다.' }],
      effectText: '기절 시 상대가 2포인트를 얻는다.', effectId: null, image: 'assets/custom/doong_10_50000.jpg?v=1.6.10', isFullCardArt: true,
      artSeed: 910, desc: '만둥에서 최종 진화한 전설의 오만둥 EX. 명절 세뱃돈의 왕.', stageDisplay: '9진화 최종'
    },
    {
      id: 'custom_doongflex', name: '둥플렉스', kind: 'monster', element: 'colorless', rarity: 'UR',
      stage: 'basic', evolvesFrom: null, isEx: true, hp: 170, retreat: 3, weakness: 'dark',
      attacks: [
        { name: '하품 쿠션', cost: ['colorless', 'colorless'], damage: 60, effect: '묵직한 몸으로 폭신하게 눕는다.' },
        { name: '기가 바디프레스', cost: ['colorless', 'colorless', 'colorless'], damage: 130, effect: '기절 시 상대가 2포인트를 얻는다.' }
      ],
      effectText: '기절 시 상대가 2포인트를 얻는다.', effectId: null, image: 'assets/cards/doong_flex.jpg',
      artSeed: 911, desc: '햇살 드는 숲속에 눕는 순간 그 자리가 침대가 되는 묵직하고 포근한 거대 몬스터 둥플렉스.'
    }
  ];

  /* ---- 118종 합본: 커스텀(일둥~오만둥 10종) 맨 앞 → 속성별 몬스터 → 트레이너 ---- */
  var ALL_CARDS = BASE_CARDS.concat(NEW_MONSTERS, NEW_TRAINERS, CUSTOM_USER_CARDS);
  var CARDS = [];
  var ci, eo;
  for (ci = 0; ci < CUSTOM_USER_CARDS.length; ci++) CARDS.push(CUSTOM_USER_CARDS[ci]);
  var MONSTER_ELEMENT_ORDER = ['fire', 'water', 'grass', 'lightning', 'dark', 'psychic'];
  for (eo = 0; eo < MONSTER_ELEMENT_ORDER.length; eo++) {
    for (ci = 0; ci < ALL_CARDS.length; ci++) {
      if (ALL_CARDS[ci].kind === 'monster' && ALL_CARDS[ci].element === MONSTER_ELEMENT_ORDER[eo]) CARDS.push(ALL_CARDS[ci]);
    }
  }
  for (ci = 0; ci < ALL_CARDS.length; ci++) {
    if (ALL_CARDS[ci].kind !== 'monster') CARDS.push(ALL_CARDS[ci]);
  }

  // 모든 몬스터 이름에 "둥" 포함 보장 + 도감 번호 setNo('001/111' ~ '111/111') 부여
  var nextArtSeed = 25;
  var totalCardNo = CARDS.length;
  for (ci = 0; ci < totalCardNo; ci++) {
    var cc = CARDS[ci];
    if (cc.kind === 'monster' && cc.name && cc.name.indexOf('둥') === -1) {
      if (cc.name.indexOf(' ') !== -1) {
        var nameParts = cc.name.split(' ');
        nameParts[nameParts.length - 1] = '둥' + nameParts[nameParts.length - 1];
        cc.name = nameParts.join(' ');
      } else if (cc.name.charAt(cc.name.length - 1) === '몽') {
        cc.name = cc.name.slice(0, -1) + '둥';
      } else {
        cc.name = '둥' + cc.name;
      }
    }
    if (!cc.artSeed) cc.artSeed = nextArtSeed++;
    var no = ci + 1;
    cc.setNo = (no < 10 ? '00' : (no < 100 ? '0' : '')) + no + '/' + (totalCardNo < 100 ? '0' + totalCardNo : '' + totalCardNo);
  }

  /* ==========================================================================
   * 3. CardArt — SVG 일러스트 & 카드 페이스 HTML
   * ======================================================================== */

  var ART_PALETTES = {
    fire:      { b1: '#3b0a0a', b2: '#9a2c0a', c1: '#fb923c', c2: '#dc2626', c3: '#fde047', ink: '#7c2d12', glow: '#fdba74', spark: '#fde047' },
    water:     { b1: '#062a45', b2: '#0b6a94', c1: '#7dd3fc', c2: '#0284c7', c3: '#e0f2fe', ink: '#075985', glow: '#7dd3fc', spark: '#bae6fd' },
    grass:     { b1: '#052e16', b2: '#15803d', c1: '#86efac', c2: '#16a34a', c3: '#fef08a', ink: '#14532d', glow: '#86efac', spark: '#fde68a' },
    lightning: { b1: '#3b2304', b2: '#a16207', c1: '#fde047', c2: '#eab308', c3: '#fefce8', ink: '#713f12', glow: '#fde047', spark: '#fef08a' },
    dark:      { b1: '#120822', b2: '#4c1d95', c1: '#c4b5fd', c2: '#6d28d9', c3: '#ede9fe', ink: '#2e1065', glow: '#a855f7', spark: '#d8b4fe' },
    psychic:   { b1: '#2a0a2e', b2: '#86198f', c1: '#f0abfc', c2: '#a21caf', c3: '#fdf4ff', ink: '#701a75', glow: '#e879f9', spark: '#f5d0fe' },
    fighting:  { b1: '#2d1206', b2: '#9a3412', c1: '#fdba74', c2: '#c2410c', c3: '#ffedd5', ink: '#7c2d12', glow: '#ea580c', spark: '#fed7aa' },
    metal:     { b1: '#0f172a', b2: '#475569', c1: '#e2e8f0', c2: '#64748b', c3: '#f8fafc', ink: '#334155', glow: '#94a3b8', spark: '#e2e8f0' },
    dragon:    { b1: '#1a0b2e', b2: '#5b21b6', c1: '#c4b5fd', c2: '#7c3aed', c3: '#fde68a', ink: '#3b0764', glow: '#8b5cf6', spark: '#fde68a' },
    fairy:     { b1: '#310a24', b2: '#be185d', c1: '#fbcfe8', c2: '#ec4899', c3: '#fdf2f8', ink: '#831843', glow: '#f472b6', spark: '#fce7f3' },
    colorless: { b1: '#0f172a', b2: '#3b4a6b', c1: '#e2e8f0', c2: '#64748b', c3: '#fbbf24', ink: '#1e293b', glow: '#cbd5e1', spark: '#fbbf24' }
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeId(s) {
    return String(s == null ? 'x' : s).replace(/[^a-zA-Z0-9_]/g, '').slice(0, 40) || 'x';
  }

  function hashStr(s) {
    s = String(s || '');
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = (h * 16777619) >>> 0;
    }
    return h >>> 0;
  }

  // 단순 시드 난수 (0~1) — 아트 장식 배치용
  function rng(seed) {
    var s = (seed >>> 0) || 1;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function starPath(x, y, r) {
    var k = r * 0.28;
    return 'M' + x + ' ' + (y - r) +
      ' L' + (x + k) + ' ' + (y - k) +
      ' L' + (x + r) + ' ' + y +
      ' L' + (x + k) + ' ' + (y + k) +
      ' L' + x + ' ' + (y + r) +
      ' L' + (x - k) + ' ' + (y + k) +
      ' L' + (x - r) + ' ' + y +
      ' L' + (x - k) + ' ' + (y - k) + ' Z';
  }

  function commonDefs(u, p) {
    return '<defs>' +
      '<radialGradient id="' + u + '_bg" cx="50%" cy="36%" r="82%">' +
        '<stop offset="0%" stop-color="' + p.b2 + '"/>' +
        '<stop offset="100%" stop-color="' + p.b1 + '"/>' +
      '</radialGradient>' +
      '<linearGradient id="' + u + '_body" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="' + p.c1 + '"/>' +
        '<stop offset="100%" stop-color="' + p.c2 + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + u + '_light" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="' + p.c3 + '"/>' +
        '<stop offset="100%" stop-color="' + p.c1 + '"/>' +
      '</linearGradient>' +
    '</defs>';
  }

  function bgLayer(u, el, p, seed) {
    var rnd = rng((seed || 1) * 977 + 31);
    var out = '<rect x="0" y="0" width="200" height="200" fill="url(#' + u + '_bg)"/>';
    out += '<circle cx="100" cy="104" r="90" fill="' + p.glow + '" opacity="0.10"/>';
    var i, x, y, r;
    if (el === 'fire') {
      out += '<path d="M0 188 Q28 170 56 184 T112 184 T168 182 T240 188 V200 H0 Z" fill="' + p.c2 + '" opacity="0.4"/>';
      for (i = 0; i < 10; i++) {
        x = 10 + rnd() * 180; y = 8 + rnd() * 122; r = 1.4 + rnd() * 2.6;
        out += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r.toFixed(1) + '" fill="' + p.spark + '" opacity="' + (0.25 + rnd() * 0.55).toFixed(2) + '"/>';
      }
    } else if (el === 'water') {
      out += '<path d="M0 178 Q25 164 50 178 T100 178 T150 178 T200 178 T250 178 V200 H0 Z" fill="' + p.c2 + '" opacity="0.42"/>';
      out += '<path d="M0 190 Q25 178 50 190 T100 190 T150 190 T200 190 T250 190 V200 H0 Z" fill="' + p.c1 + '" opacity="0.28"/>';
      for (i = 0; i < 8; i++) {
        x = 12 + rnd() * 176; y = 10 + rnd() * 120; r = 2 + rnd() * 5;
        out += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r.toFixed(1) + '" fill="none" stroke="' + p.spark + '" stroke-width="1.6" opacity="' + (0.25 + rnd() * 0.45).toFixed(2) + '"/>';
      }
    } else if (el === 'grass') {
      out += '<path d="M0 190 Q34 174 68 188 T136 186 T204 188 V200 H0 Z" fill="' + p.c2 + '" opacity="0.4"/>';
      for (i = 0; i < 7; i++) {
        x = 14 + rnd() * 172; y = 10 + rnd() * 110;
        var rot = Math.floor(rnd() * 360);
        out += '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="5" ry="2.6" fill="' + p.spark + '" opacity="' + (0.3 + rnd() * 0.4).toFixed(2) + '" transform="rotate(' + rot + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"/>';
      }
    } else if (el === 'lightning') {
      for (i = 0; i < 5; i++) {
        out += '<polygon points="100,104 96,0 104,0" fill="' + p.spark + '" opacity="0.07" transform="rotate(' + (-90 + i * 45) + ' 100 104)"/>';
      }
      out += '<path d="M28 34 L42 48 L32 58 L48 70 M172 34 L158 48 L168 58 L152 70 M174 148 L162 156 L170 166 L158 176" fill="none" stroke="' + p.spark + '" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.5"/>';
    } else if (el === 'dark') {
      out += '<path d="M134 32 A26 26 0 1 0 162 70 A20 20 0 0 1 134 32 Z" fill="' + p.c3 + '" opacity="0.4"/>';
      for (i = 0; i < 5; i++) {
        var rx = 22 + rnd() * 156; var ry = 18 + rnd() * 100;
        out += '<circle cx="' + rx.toFixed(1) + '" cy="' + ry.toFixed(1) + '" r="' + (1 + rnd() * 1.8).toFixed(1) + '" fill="' + p.spark + '" opacity="' + (0.3 + rnd() * 0.45).toFixed(2) + '"/>';
      }
      for (i = 0; i < 3; i++) {
        var wy = 52 + i * 30;
        out += '<path d="M16 ' + wy + ' Q40 ' + (wy - 12) + ' 62 ' + wy + ' T108 ' + wy + '" fill="none" stroke="' + p.c2 + '" stroke-width="4" stroke-linecap="round" opacity="0.35"/>';
      }
      out += '<path d="M0 186 Q30 172 60 184 T120 184 T180 184 T240 186 V200 H0 Z" fill="' + p.c2 + '" opacity="0.38"/>';
    } else if (el === 'psychic') {
      for (i = 0; i < 4; i++) {
        out += '<ellipse cx="100" cy="104" rx="' + (46 + i * 20) + '" ry="' + (22 + i * 10) + '" fill="none" stroke="' + p.spark + '" stroke-width="1.2" opacity="' + (0.28 - i * 0.05).toFixed(2) + '" transform="rotate(' + (i * 24 - 24) + ' 100 104)"/>';
      }
      out += '<path d="M100 26 L110 94 L178 104 L110 114 L100 182 L90 114 L22 104 L90 94 Z" fill="' + p.glow + '" opacity="0.10"/>';
      for (i = 0; i < 6; i++) {
        var px = 14 + rnd() * 172; var py = 10 + rnd() * 122;
        out += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="' + (1.4 + rnd() * 2.2).toFixed(1) + '" fill="' + p.spark + '" opacity="' + (0.3 + rnd() * 0.45).toFixed(2) + '"/>';
      }
    } else {
      for (i = 0; i < 4; i++) {
        out += '<circle cx="100" cy="106" r="' + (58 + i * 22) + '" fill="none" stroke="' + p.spark + '" stroke-width="1.2" opacity="' + (0.25 - i * 0.04).toFixed(2) + '"/>';
      }
      for (i = 0; i < 6; i++) {
        x = 14 + rnd() * 172; y = 10 + rnd() * 130; r = 2 + rnd() * 3;
        out += '<path d="' + starPath(x.toFixed(1), y.toFixed(1), (r * 2.2).toFixed(1)) + '" fill="' + p.spark + '" opacity="' + (0.35 + rnd() * 0.4).toFixed(2) + '"/>';
      }
    }
    return out;
  }

  function sparkleOverlay(u, p, seed) {
    var rnd = rng((seed || 1) * 53 + 7);
    var pts = [[24, 26, 8], [176, 30, 6], [172, 170, 7], [30, 164, 5]];
    var out = '';
    for (var i = 0; i < pts.length; i++) {
      var x = pts[i][0] + (rnd() - 0.5) * 8;
      var y = pts[i][1] + (rnd() - 0.5) * 8;
      out += '<path d="' + starPath(x.toFixed(1), y.toFixed(1), pts[i][2]) + '" fill="' + p.spark + '" opacity="' + (0.55 + rnd() * 0.35).toFixed(2) + '"/>';
    }
    return out;
  }

  // 커스텀 카드(아트 레시피가 없는 카드)용 시드 기반 폴백 몬스터/아이템
  function fallbackCreature(u, p, seed, el, kind) {
    var rnd = rng(seed * 131 + 9);
    if (kind && kind !== 'monster') {
      return '<ellipse cx="100" cy="174" rx="46" ry="9" fill="#000" opacity=".3"/>' +
        '<circle cx="100" cy="104" r="52" fill="url(#' + u + '_body)" stroke="' + p.ink + '" stroke-width="4"/>' +
        '<path d="' + starPath(100, 104, 34) + '" fill="' + p.c3 + '" opacity=".95"/>' +
        '<circle cx="100" cy="104" r="12" fill="#fff" opacity=".85"/>' +
        '<circle cx="84" cy="90" r="6" fill="#fff" opacity=".5"/>';
    }
    var rx = 40 + Math.floor(rnd() * 12);
    var ry = 40 + Math.floor(rnd() * 10);
    var earType = Math.floor(rnd() * 3);
    var out = '<ellipse cx="100" cy="176" rx="48" ry="9" fill="#000" opacity=".3"/>';
    if (earType === 0) {
      out += '<path d="M' + (100 - rx) + ' 92 L' + (100 - rx - 12) + ' 48 L' + (100 - rx + 24) + ' 68 Z" fill="' + p.c1 + '" stroke="' + p.ink + '" stroke-width="3.5" stroke-linejoin="round"/>';
      out += '<path d="M' + (100 + rx) + ' 92 L' + (100 + rx + 12) + ' 48 L' + (100 + rx - 24) + ' 68 Z" fill="' + p.c1 + '" stroke="' + p.ink + '" stroke-width="3.5" stroke-linejoin="round"/>';
    } else if (earType === 1) {
      out += '<path d="M100 60 Q108 36 100 22 Q92 36 100 60 Z" fill="' + p.c3 + '" stroke="' + p.ink + '" stroke-width="2.5"/>';
    } else {
      out += '<circle cx="' + (100 - rx + 8) + '" cy="64" r="12" fill="' + p.c3 + '" stroke="' + p.ink + '" stroke-width="3"/>';
      out += '<circle cx="' + (100 + rx - 8) + '" cy="64" r="12" fill="' + p.c3 + '" stroke="' + p.ink + '" stroke-width="3"/>';
    }
    out += '<ellipse cx="100" cy="126" rx="' + rx + '" ry="' + ry + '" fill="url(#' + u + '_body)" stroke="' + p.ink + '" stroke-width="4"/>';
    out += '<ellipse cx="100" cy="142" rx="' + Math.round(rx * 0.6) + '" ry="' + Math.round(ry * 0.5) + '" fill="' + p.c3 + '" opacity=".85"/>';
    out += '<circle cx="82" cy="116" r="10" fill="#1f2937"/><circle cx="78.5" cy="112.5" r="3.5" fill="#fff"/>';
    out += '<circle cx="118" cy="116" r="10" fill="#1f2937"/><circle cx="114.5" cy="112.5" r="3.5" fill="#fff"/>';
    out += '<path d="M90 134 Q100 145 110 134" fill="none" stroke="#1f2937" stroke-width="3.5" stroke-linecap="round"/>';
    out += '<ellipse cx="82" cy="174" rx="13" ry="7" fill="' + p.c2 + '" stroke="' + p.ink + '" stroke-width="2.5"/>';
    out += '<ellipse cx="118" cy="174" rx="13" ry="7" fill="' + p.c2 + '" stroke="' + p.ink + '" stroke-width="2.5"/>';
    return out;
  }

  // 확장 카드(전용 아트 레시피 없음)용 크래프티드 기하 실루엣 — 과장된 표정 없이 절제된 실루엣 + 속성 모티프
  function craftedFallback(u, p, seed, el, kind) {
    var rnd = rng(seed * 197 + 53);
    var out = '';
    var cx = 100;
    var cy = 112;
    if (kind && kind !== 'monster') {
      // 트레이너: 각인된 메달리온/문장
      var shape = Math.floor(rnd() * 3);
      out += '<circle cx="100" cy="104" r="84" fill="' + p.glow + '" opacity="0.08"/>';
      out += '<circle cx="100" cy="104" r="62" fill="none" stroke="' + p.spark + '" stroke-width="1.5" opacity="0.35" stroke-dasharray="3 6"/>';
      if (shape === 0) {
        out += '<polygon points="100,42 152,74 152,134 100,166 48,134 48,74" fill="url(#' + u + '_body)" stroke="' + p.ink + '" stroke-width="4" stroke-linejoin="round"/>';
      } else if (shape === 1) {
        out += '<path d="M100 40 L156 64 V118 C156 144 130 162 100 172 C70 162 44 144 44 118 V64 Z" fill="url(#' + u + '_body)" stroke="' + p.ink + '" stroke-width="4" stroke-linejoin="round"/>';
      } else {
        out += '<circle cx="100" cy="104" r="56" fill="url(#' + u + '_body)" stroke="' + p.ink + '" stroke-width="4"/>';
      }
      out += '<polygon points="100,72 108,96 132,104 108,112 100,136 92,112 68,104 92,96" fill="' + p.c3 + '" opacity="0.95"/>';
      out += '<circle cx="100" cy="104" r="9" fill="' + p.ink + '" opacity="0.75"/>';
      out += '<circle cx="100" cy="104" r="3.5" fill="' + p.c3 + '"/>';
      return out;
    }
    // 몬스터: 4가지 기하 실루엣 아키타입 (뿔 / 긴 귀 / 날개 / 왕관)
    var arch = Math.floor(rnd() * 4);
    var bodyR = 38 + Math.floor(rnd() * 10);
    out += '<circle cx="100" cy="106" r="74" fill="' + p.glow + '" opacity="' + ((el === 'dark' || el === 'psychic') ? 0.13 : 0.08) + '"/>';
    out += '<ellipse cx="100" cy="176" rx="46" ry="8" fill="#000" opacity="0.28"/>';
    if (arch === 0) {
      out += '<path d="M' + (cx - bodyR + 8) + ' 86 L' + (cx - bodyR - 10) + ' 44 L' + (cx - 14) + ' 70 Z" fill="' + p.c1 + '" stroke="' + p.ink + '" stroke-width="3.5" stroke-linejoin="round"/>';
      out += '<path d="M' + (cx + bodyR - 8) + ' 86 L' + (cx + bodyR + 10) + ' 44 L' + (cx + 14) + ' 70 Z" fill="' + p.c1 + '" stroke="' + p.ink + '" stroke-width="3.5" stroke-linejoin="round"/>';
    } else if (arch === 1) {
      out += '<path d="M' + (cx - 26) + ' 78 Q' + (cx - 40) + ' 30 ' + (cx - 10) + ' 62 Z" fill="' + p.c3 + '" stroke="' + p.ink + '" stroke-width="3"/>';
      out += '<path d="M' + (cx + 26) + ' 78 Q' + (cx + 40) + ' 30 ' + (cx + 10) + ' 62 Z" fill="' + p.c3 + '" stroke="' + p.ink + '" stroke-width="3"/>';
    } else if (arch === 2) {
      out += '<path d="M' + (cx - 30) + ' 100 Q' + (cx - 72) + ' 62 ' + (cx - 58) + ' 42 Q' + (cx - 44) + ' 70 ' + (cx - 22) + ' 88 Z" fill="' + p.c1 + '" stroke="' + p.ink + '" stroke-width="3"/>';
      out += '<path d="M' + (cx + 30) + ' 100 Q' + (cx + 72) + ' 62 ' + (cx + 58) + ' 42 Q' + (cx + 44) + ' 70 ' + (cx + 22) + ' 88 Z" fill="' + p.c1 + '" stroke="' + p.ink + '" stroke-width="3"/>';
    } else {
      out += '<path d="M' + (cx - 26) + ' 76 L' + (cx - 14) + ' 46 L' + cx + ' 66 L' + (cx + 14) + ' 46 L' + (cx + 26) + ' 76 Z" fill="' + p.c3 + '" stroke="' + p.ink + '" stroke-width="3" stroke-linejoin="round"/>';
    }
    out += '<ellipse cx="' + cx + '" cy="' + (cy + 12) + '" rx="' + bodyR + '" ry="' + (bodyR - 4) + '" fill="url(#' + u + '_body)" stroke="' + p.ink + '" stroke-width="4"/>';
    if (el === 'fire') out += '<path d="M100 124 Q112 138 100 154 Q88 138 100 124 Z" fill="' + p.c3 + '" opacity="0.92"/>';
    else if (el === 'water') out += '<path d="M100 124 Q114 142 100 156 Q86 142 100 124 Z" fill="' + p.c3 + '" opacity="0.92"/>';
    else if (el === 'grass') out += '<path d="M100 156 Q82 142 86 122 Q104 132 100 156 Z" fill="' + p.c3 + '" opacity="0.92"/>';
    else if (el === 'lightning') out += '<polygon points="103,122 92,142 100,142 96,158 112,136 103,136" fill="' + p.c3 + '" opacity="0.95"/>';
    else if (el === 'dark') out += '<path d="M108 124 A17 17 0 1 0 114 154 A13 13 0 0 1 108 124 Z" fill="' + p.c3 + '" opacity="0.92"/>';
    else if (el === 'psychic') out += '<path d="M100 124 L106 142 L100 158 L94 142 Z M86 142 L100 138 L114 142 L100 146 Z" fill="' + p.c3 + '" opacity="0.95"/>';
    else out += '<path d="' + starPath(100, 142, 14) + '" fill="' + p.c3 + '" opacity="0.9"/>';
    out += '<path d="M' + (cx - 22) + ' ' + (cy + 2) + ' Q' + (cx - 16) + ' ' + (cy - 4) + ' ' + (cx - 10) + ' ' + (cy + 2) + '" fill="none" stroke="' + p.c3 + '" stroke-width="4" stroke-linecap="round"/>';
    out += '<path d="M' + (cx + 10) + ' ' + (cy + 2) + ' Q' + (cx + 16) + ' ' + (cy - 4) + ' ' + (cx + 22) + ' ' + (cy + 2) + '" fill="none" stroke="' + p.c3 + '" stroke-width="4" stroke-linecap="round"/>';
    return out;
  }

  /* ---- 카드별 일러스트 레시피 (기존 24종) ------------------------------- */
  var ART = {

    /* ---------- 🔥 불 ---------- */
    fire_ember: function (u, p) {
      return '<ellipse cx="100" cy="176" rx="46" ry="9" fill="#000" opacity=".3"/>' +
        '<path d="M146 150 Q172 132 162 106 Q152 122 140 118 Q150 136 130 146 Z" fill="' + p.c3 + '" stroke="' + p.ink + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M100 46 C132 76 150 108 148 132 C146 156 126 174 100 174 C74 174 54 156 52 132 C50 108 68 76 100 46 Z" fill="url(#' + u + '_body)" stroke="' + p.ink + '" stroke-width="4"/>' +
        '<path d="M100 46 C112 62 118 74 120 84 C108 74 96 72 88 78 C92 66 96 56 100 46 Z" fill="' + p.c3 + '" opacity=".9"/>' +
        '<ellipse cx="100" cy="140" rx="27" ry="21" fill="' + p.c3 + '" opacity=".85"/>' +
        '<path d="M100 30 Q110 48 100 62 Q90 48 100 30 Z" fill="' + p.c3 + '" stroke="' + p.ink + '" stroke-width="2.5"/>' +
        '<path d="M56 138 Q36 132 34 118 Q48 120 60 128 Z" fill="' + p.c1 + '" stroke="' + p.ink + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M144 138 Q164 132 166 118 Q152 120 140 128 Z" fill="' + p.c1 + '" stroke="' + p.ink + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<circle cx="84" cy="118" r="10" fill="#1f2937"/><circle cx="80.5" cy="114.5" r="3.5" fill="#fff"/>' +
        '<circle cx="116" cy="118" r="10" fill="#1f2937"/><circle cx="112.5" cy="114.5" r="3.5" fill="#fff"/>' +
        '<ellipse cx="68" cy="134" rx="8" ry="5" fill="#fb7185" opacity=".65"/>' +
        '<ellipse cx="132" cy="134" rx="8" ry="5" fill="#fb7185" opacity=".65"/>' +
        '<path d="M92 136 Q100 145 108 136" fill="none" stroke="#1f2937" stroke-width="3.5" stroke-linecap="round"/>' +
        '<ellipse cx="82" cy="171" rx="12" ry="6" fill="' + p.c2 + '" stroke="' + p.ink + '" stroke-width="2.5"/>' +
        '<ellipse cx="118" cy="171" rx="12" ry="6" fill="' + p.c2 + '" stroke="' + p.ink + '" stroke-width="2.5"/>';
    },

    fire_blazecat: function (u, p) {
      return '<ellipse cx="100" cy="178" rx="52" ry="9" fill="#000" opacity=".3"/>' +
        '<path d="M142 154 C176 150 184 116 168 92 C166 112 156 126 138 132 Z" fill="' + p.c3 + '" stroke="' + p.ink + '" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<path d="M166 96 Q176 80 168 66 Q160 82 158 96 Z" fill="' + p.c3 + '" stroke="' + p.ink + '" stroke-width="2.5"/>' +
        '<ellipse cx="100" cy="150" rx="34" ry="29" fill="' + p.c2 + '" stroke="' + p.ink + '" stroke-width="4"/>' +
        '<ellipse cx="100" cy="154" rx="20" ry="19" fill="' + p.c3 + '" opacity=".9"/>' +
        '<path d="M64 88 L52 42 L92 66 Z" fill="' + p.c1 + '" stroke="' + p.ink + '" stroke-width="4" stroke-linejoin="round"/>' +
        '<path d="M136 88 L148 42 L108 66 Z" fill="' + p.c1 + '" stroke="' + p.ink + '" stroke-width="4" stroke-linejoin="round"/>' +
        '<path d="M66 80 L60 54 L82 68 Z" fill="#fb7185"/>' +
        '<path d="M134 80 L140 54 L118 68 Z" fill="#fb7185"/>' +
        '<circle cx="100" cy="104" r="44" fill="url(#' + u + '_body)" stroke="' + p.ink + '" stroke-width="4"/>' +
        '<path d="M100 58 Q108 72 100 82 Q92 72 100 58 Z" fill="' + p.c3 + '"/>' +
        '<ellipse cx="100" cy="122" rx="25" ry="16" fill="#fff7ed"/>' +
        '<ellipse cx="82" cy="102" rx="9" ry="11" fill="#1f2937"/><circle cx="79" cy="98" r="3.5" fill="#fde047"/>' +
        '<ellipse cx="118" cy="102" rx="9" ry="11" fill="#1f2937"/><circle cx="115" cy="98" r="3.5" fill="#fde047"/>' +
        '<path d="M94 114 L106 114 L100 121 Z" fill="#fb7185"/>' +
        '<path d="M100 121 Q90 130 82 123" fill="none" stroke="#1f2937" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M100 121 Q110 130 118 123" fill="none" stroke="#1f2937" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M89 126 L92 134 L95 127 Z" fill="#fff" stroke="#1f2937" stroke-width="1.5"/>' +
        '<path d="M105 127 L108 134 L111 126 Z" fill="#fff" stroke="#1f2937" stroke-width="1.5"/>' +
        '<path d="M62 116 L44 110 M62 124 L46 128 M138 116 L156 110 M138 124 L154 128" stroke="#fff7ed" stroke-width="2.5" stroke-linecap="round"/>' +
        '<ellipse cx="78" cy="172" rx="13" ry="8" fill="#fff7ed" stroke="' + p.ink + '" stroke-width="3"/>' +
        '<ellipse cx="122" cy="172" rx="13" ry="8" fill="#fff7ed" stroke="' + p.ink + '" stroke-width="3"/>' +
        '<ellipse cx="66" cy="124" rx="7" ry="4" fill="#fb7185" opacity=".6"/>' +
        '<ellipse cx="134" cy="124" rx="7" ry="4" fill="#fb7185" opacity=".6"/>';
    },

    fire_magmasloth: function (u, p) {
      return '<ellipse cx="100" cy="180" rx="62" ry="9" fill="#000" opacity=".3"/>' +
        '<ellipse cx="60" cy="174" rx="15" ry="8" fill="#7c2d12" stroke="#431407" stroke-width="3"/>' +
        '<ellipse cx="140" cy="174" rx="15" ry="8" fill="#7c2d12" stroke="#431407" stroke-width="3"/>' +
        '<path d="M38 148 C38 90 68 52 100 52 C132 52 162 90 162 148 Z" fill="#7c2d12" stroke="#f97316" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M100 56 L92 84 L112 102 L94 124 L108 140" fill="none" stroke="#fbbf24" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M92 84 L64 96 M112 102 L140 92 M94 124 L66 128 M112 102 L138 116" fill="none" stroke="#f97316" stroke-width="4.5" stroke-linecap="round"/>' +
        '<circle cx="100" cy="56" r="5" fill="#fde047"/>' +
        '<rect x="34" y="140" width="132" height="18" rx="9" fill="#9a3412" stroke="#f97316" stroke-width="3.5"/>' +
        '<circle cx="100" cy="158" r="26" fill="' + p.c1 + '" stroke="' + p.ink + '" stroke-width="3.5"/>' +
        '<path d="M86 156 Q91 151 96 156 M104 156 Q109 151 114 156" fill="none" stroke="#1f2937" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M94 167 Q100 172 106 167" fill="none" stroke="#1f2937" stroke-width="3" stroke-linecap="round"/>' +
        '<ellipse cx="78" cy="162" rx="6" ry="4" fill="#fb7185" opacity=".6"/>' +
        '<ellipse cx="122" cy="162" rx="6" ry="4" fill="#fb7185" opacity=".6"/>';
    },

    fire_ignir: function (u, p) {
      return '<circle cx="100" cy="102" r="82" fill="' + p.glow + '" opacity=".15"/>' +
        '<circle cx="100" cy="102" r="74" fill="none" stroke="' + p.c3 + '" stroke-width="2.5" stroke-dasharray="4 7" opacity=".75"/>' +
        '<circle cx="100" cy="102" r="60" fill="none" stroke="' + p.c3 + '" stroke-width="1.5" opacity=".5"/>' +
        '<g stroke="' + p.c3 + '" stroke-width="4" stroke-linecap="round" opacity=".65">' +
          '<line x1="100" y1="10" x2="100" y2="24"/><line x1="100" y1="180" x2="100" y2="194"/>' +
          '<line x1="14" y1="102" x2="28" y2="102"/><line x1="172" y1="102" x2="186" y2="102"/>' +
          '<line x1="38" y1="40" x2="48" y2="50"/><line x1="162" y1="40" x2="152" y2="50"/>' +
          '<line x1="38" y1="164" x2="48" y2="154"/><line x1="162" y1="164" x2="152" y2="154"/>' +
        '</g>' +
        '<ellipse cx="100" cy="180" rx="54" ry="8" fill="#000" opacity=".28"/>' +
        '<g fill="url(#' + u + '_light)" stroke="' + p.ink + '" stroke-width="3" stroke-linejoin="round">' +
          '<path d="M86 112 Q50 82 16 72 Q36 92 30 88 Q46 106 40 104 Q58 122 54 118 Q72 132 88 132 Z"/>' +
        '</g>' +
        '<g transform="translate(200 0) scale(-1 1)" fill="url(#' + u + '_light)" stroke="' + p.ink + '" stroke-width="3" stroke-linejoin="round">' +
          '<path d="M86 112 Q50 82 16 72 Q36 92 30 88 Q46 106 40 104 Q58 122 54 118 Q72 132 88 132 Z"/>' +
        '</g>' +
        '<path d="M84 164 Q70 176 58 168 Q72 166 76 154 Z" fill="' + p.c3 + '" stroke="' + p.ink + '" stroke-width="2.5"/>' +
        '<path d="M116 164 Q130 176 142 168 Q128 166 124 154 Z" fill="' + p.c3 + '" stroke="' + p.ink + '" stroke-width="2.5"/>' +
        '<path d="M100 62 C126 80 136 110 124 138 C116 156 108 166 100 176 C92 166 84 156 76 138 C64 110 74 80 100 62 Z" fill="url(#' + u + '_body)" stroke="' + p.ink + '" stroke-width="4"/>' +
        '<path d="M100 86 C114 98 118 116 112 134 C108 146 104 154 100 160 C96 154 92 146 88 134 C82 116 86 98 100 86 Z" fill="' + p.c3 + '" opacity=".92"/>' +
        '<path d="M86 74 Q82 48 100 32 Q98 52 104 62 Z" fill="' + p.c3 + '" stroke="' + p.ink + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M114 74 Q118 48 100 32 Q102 52 96 62 Z" fill="' + p.c3 + '" stroke="' + p.ink + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M100 84 C114 88 122 100 118 114 C114 126 106 132 100 136 C94 132 86 126 82 114 C78 100 86 88 100 84 Z" fill="#fff7ed"/>' +
        '<path d="M84 104 L97 110 L86 114 Z" fill="#1f2937"/>' +
        '<path d="M116 104 L103 110 L114 114 Z" fill="#1f2937"/>' +
        '<circle cx="92" cy="108" r="2.2" fill="' + p.c3 + '"/><circle cx="108" cy="108" r="2.2" fill="' + p.c3 + '"/>' +
        '<path d="M100 114 L92 124 L100 132 L108 124 Z" fill="#fb923c" stroke="' + p.ink + '" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<line x1="100" y1="115" x2="100" y2="130" stroke="' + p.ink + '" stroke-width="1.8"/>';
    },

    /* ---------- 💧 물 ---------- */
    water_droppie: function (u, p) {
      return '<ellipse cx="100" cy="178" rx="46" ry="9" fill="#000" opacity=".3"/>' +
        '<g fill="none" stroke="#e0f2fe" stroke-width="3" opacity=".8">' +
          '<circle cx="48" cy="66" r="8"/><circle cx="36" cy="102" r="5"/><circle cx="156" cy="52" r="6"/><circle cx="164" cy="88" r="9"/><circle cx="146" cy="122" r="4"/>' +
        '</g>' +
        '<path d="M100 40 C130 82 146 112 142 136 C138 160 120 176 100 176 C80 176 62 160 58 136 C54 112 70 82 100 40 Z" fill="url(#' + u + '_body)" stroke="' + p.ink + '" stroke-width="4"/>' +
        '<path d="M78 104 C72 118 72 132 78 144 C68 132 68 116 78 104 Z" fill="#fff" opacity=".65"/>' +
        '<ellipse cx="52" cy="140" rx="9" ry="7" fill="' + p.c1 + '" stroke="' + p.ink + '" stroke-width="3"/>' +
        '<ellipse cx="148" cy="140" rx="9" ry="7" fill="' + p.c1 + '" stroke="' + p.ink + '" stroke-width="3"/>' +
        '<circle cx="84" cy="120" r="11" fill="#0f172a"/><circle cx="80" cy="116" r="4" fill="#fff"/>' +
        '<circle cx="116" cy="120" r="11" fill="#0f172a"/><circle cx="112" cy="116" r="4" fill="#fff"/>' +
        '<ellipse cx="68" cy="138" rx="8" ry="5" fill="#fb7185" opacity=".6"/>' +
        '<ellipse cx="132" cy="138" rx="8" ry="5" fill="#fb7185" opacity=".6"/>' +
        '<path d="M92 140 Q100 149 108 140" fill="none" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round"/>' +
        '<ellipse cx="82" cy="173" rx="12" ry="6" fill="' + p.c2 + '" stroke="' + p.ink + '" stroke-width="2.5"/>' +
        '<ellipse cx="118" cy="173" rx="12" ry="6" fill="' + p.c2 + '" stroke="' + p.ink + '" stroke-width="2.5"/>';
    },

    water_aquapaw: function (u, p) {
      return '<ellipse cx="100" cy="178" rx="54" ry="9" fill="#000" opacity=".3"/>' +
        '<path d="M142 160 C176 152 182 124 166 104 C164 124 152 138 132 144 Z" fill="' + p.c1 + '" stroke="' + p.ink + '" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<ellipse cx="100" cy="134" rx="48" ry="42" fill="url(#' + u + '_body)" stroke="' + p.ink + '" stroke-width="4"/>' +
        '<ellipse cx="100" cy="148" rx="30" ry="24" fill="' + p.c3 + '"/>' +
        '<path d="M58 132 Q26 144 34 162 Q50 160 64 148 Z" fill="' + p.c1 + '" stroke="' + p.ink + '" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<path d="M142 132 Q174 144 166 162 Q150 160 136 148 Z" fill="' + p.c1 + '" stroke="' + p.ink + '" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<circle cx="100" cy="92" r="40" fill="url(#' + u + '_body)" stroke="' + p.ink + '" stroke-width="4"/>' +
        '<path d="M62 82 Q74 56 92 70 Q102 52 120 68 Q136 58 140 84 Q120 72 108 84 Q96 72 82 84 Z" fill="' + p.c3 + '" stroke="' + p.ink + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<circle cx="84" cy="98" r="9" fill="#0f172a"/><circle cx="81" cy="95" r="3.5" fill="#fff"/>' +
        '<circle cx="116" cy="98" r="9" fill="#0f172a"/><circle cx="113" cy="95" r="3.5" fill="#fff"/>' +
        '<ellipse cx="100" cy="116" rx="20" ry="12" fill="' + p.c3 + '"/>' +
        '<ellipse cx="100" cy="107" rx="7" ry="5" fill="#0f172a"/>' +
        '<path d="M100 112 L100 118 M92 118 Q100 124 108 118" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>' +
        '<path d="M66 112 L46 108 M66 120 L48 124 M134 112 L154 108 M134 120 L152 124" stroke="#e0f2fe" stroke-width="2.5" stroke-linecap="round"/>' +
        '<ellipse cx="70" cy="112" rx="7" ry="4" fill="#fb7185" opacity=".55"/>' +
        '<ellipse cx="130" cy="112" rx="7" ry="4" fill="#fb7185" opacity=".55"/>';
    },

    water_coralking: function (u, p) {
      return '<ellipse cx="100" cy="178" rx="54" ry="9" fill="#000" opacity=".3"/>' +
        '<g fill="none" stroke="#fb7185" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M78 70 Q70 44 54 36"/><path d="M68 54 L50 50"/>' +
          '<path d="M100 64 Q100 38 100 24"/><path d="M100 40 L86 30"/>' +
          '<path d="M122 70 Q130 44 146 36"/><path d="M132 54 L150 50"/>' +
        '</g>' +
        '<g fill="none" stroke="#fda4af" stroke-width="4" stroke-linecap="round">' +
          '<path d="M78 66 Q72 48 58 40"/><path d="M122 66 Q128 48 142 40"/>' +
        '</g>' +
        '<path d="M70 78 L76 62 L88 74 L100 58 L112 74 L124 62 L130 78 Z" fill="#fbbf24" stroke="#92400e" stroke-width="3" stroke-linejoin="round"/>' +
        '<circle cx="100" cy="72" r="4" fill="#f87171"/>' +
        '<path d="M48 120 C48 90 72 76 100 76 C128 76 152 90 152 120 C152 146 138 166 118 172 L82 172 C62 166 48 146 48 120 Z" fill="url(#' + u + '_body)" stroke="' + p.ink + '" stroke-width="4"/>' +
        '<path d="M70 150 Q100 162 130 150 M62 136 Q100 152 138 136" fill="none" stroke="' + p.c3 + '" stroke-width="4" stroke-linecap="round" opacity=".9"/>' +
        '<circle cx="84" cy="112" r="9" fill="#0f172a"/><circle cx="81" cy="109" r="3.5" fill="#fff"/>' +
        '<circle cx="116" cy="112" r="9" fill="#0f172a"/><circle cx="113" cy="109" r="3.5" fill="#fff"/>' +
        '<path d="M74 100 L92 104 M126 100 L108 104" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round"/>' +
        '<path d="M92 128 Q100 136 108 128" fill="none" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round"/>' +
        '<ellipse cx="68" cy="126" rx="7" ry="4" fill="#fb7185" opacity=".55"/>' +
        '<ellipse cx="132" cy="126" rx="7" ry="4" fill="#fb7185" opacity=".55"/>' +
        '<circle cx="100" cy="158" r="13" fill="#fff" stroke="' + p.ink + '" stroke-width="3"/>' +
        '<circle cx="95" cy="153" r="4" fill="#bae6fd"/>' +
        '<path d="M40 148 Q28 132 34 116 M36 132 L22 128 M160 148 Q172 132 166 116 M164 132 L178 128" fill="none" stroke="#fb7185" stroke-width="6" stroke-linecap="round"/>';
    },

    water_leviathra: function (u, p) {
      return '<circle cx="100" cy="110" r="86" fill="#7dd3fc" opacity=".12"/>' +
        '<circle cx="100" cy="110" r="70" fill="none" stroke="#bae6fd" stroke-width="2" stroke-dasharray="3 8" opacity=".7"/>' +
        '<g stroke="#fbbf24" stroke-width="5" stroke-linecap="round" fill="none">' +
          '<line x1="160" y1="52" x2="160" y2="152"/>' +
          '<path d="M146 52 Q160 62 174 52"/>' +
          '<line x1="146" y1="52" x2="146" y2="26"/><line x1="160" y1="48" x2="160" y2="18"/><line x1="174" y1="52" x2="174" y2="26"/>' +
        '</g>' +
        '<circle cx="160" cy="46" r="5" fill="#fde047"/>' +
        '<path d="M0 156 Q24 140 48 156 T96 156 T144 156 T192 156 T240 156 V200 H0 Z" fill="#0369a1" opacity=".8"/>' +
        '<path d="M0 170 Q26 156 52 170 T104 170 T156 170 T208 170 V200 H0 Z" fill="#0ea5e9" opacity=".65"/>' +
        '<path d="M112 106 C150 112 162 132 148 150 C132 168 96 164 80 150" fill="none" stroke="url(#' + u + '_body)" stroke-width="22" stroke-linecap="round"/>' +
        '<path d="M112 106 C150 112 162 132 148 150 C132 168 96 164 80 150" fill="none" stroke="' + p.c3 + '" stroke-width="6" stroke-linecap="round" stroke-dasharray="3 12" opacity=".9"/>' +
        '<path d="M128 100 Q138 82 154 84 Q144 94 142 108 Z" fill="' + p.c1 + '" stroke="' + p.ink + '" stroke-width="2.5"/>' +
        '<path d="M152 128 Q170 118 178 128 Q166 132 160 142 Z" fill="' + p.c1 + '" stroke="' + p.ink + '" stroke-width="2.5"/>' +
        '<path d="M88 60 C114 60 130 78 128 98 C126 116 110 128 88 128 C66 128 50 116 48 98 C46 78 62 60 88 60 Z" fill="url(#' + u + '_body)" stroke="' + p.ink + '" stroke-width="4"/>' +
        '<path d="M88 60 Q84 38 100 26 Q96 44 104 56 Z" fill="' + p.c1 + '" stroke="' + p.ink + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M62 74 Q42 60 38 42 Q54 54 70 64 Z" fill="' + p.c1 + '" stroke="' + p.ink + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M114 74 Q134 60 138 42 Q122 54 106 64 Z" fill="' + p.c1 + '" stroke="' + p.ink + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<ellipse cx="72" cy="90" rx="9" ry="6" transform="rotate(-14 72 90)" fill="#fef08a" stroke="#0f172a" stroke-width="2"/>' +
        '<ellipse cx="104" cy="90" rx="9" ry="6" transform="rotate(14 104 90)" fill="#fef08a" stroke="#0f172a" stroke-width="2"/>' +
        '<circle cx="72" cy="90" r="2.6" fill="#0f172a"/><circle cx="104" cy="90" r="2.6" fill="#0f172a"/>' +
        '<path d="M72 108 Q88 120 104 108 Q88 126 72 108 Z" fill="#0c4a6e" stroke="' + p.ink + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M78 110 L82 118 L86 112 Z" fill="#fff"/>' +
        '<path d="M90 112 L94 118 L98 110 Z" fill="#fff"/>' +
        '<path d="M54 100 Q30 96 18 80 M122 100 Q146 96 158 80" fill="none" stroke="' + p.c3 + '" stroke-width="3" stroke-linecap="round"/>';
    },

    /* ---------- 🌿 풀 ---------- */
    grass_sproutle: function (u, p) {
      return '<ellipse cx="100" cy="178" rx="46" ry="9" fill="#000" opacity=".3"/>' +
        '<path d="M100 80 Q100 58 96 46" fill="none" stroke="' + p.ink + '" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M98 66 C82 48 60 46 50 56 C62 72 84 74 98 66 Z" fill="#4ade80" stroke="' + p.ink + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M98 58 C112 38 136 36 148 46 C134 64 112 66 98 58 Z" fill="#22c55e" stroke="' + p.ink + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M56 56 Q76 58 94 64 M144 46 Q122 48 102 56" fill="none" stroke="' + p.ink + '" stroke-width="2" opacity=".5"/>' +
        '<ellipse cx="100" cy="130" rx="42" ry="46" fill="url(#' + u + '_body)" stroke="' + p.ink + '" stroke-width="4"/>' +
        '<ellipse cx="100" cy="144" rx="27" ry="23" fill="#dcfce7"/>' +
        '<ellipse cx="82" cy="174" rx="13" ry="7" fill="' + p.c2 + '" stroke="' + p.ink + '" stroke-width="3"/>' +
        '<ellipse cx="118" cy="174" rx="13" ry="7" fill="' + p.c2 + '" stroke="' + p.ink + '" stroke-width="3"/>' +
        '<circle cx="84" cy="120" r="10" fill="#14532d"/><circle cx="81" cy="117" r="3.6" fill="#fff"/>' +
        '<circle cx="116" cy="120" r="10" fill="#14532d"/><circle cx="113" cy="117" r="3.6" fill="#fff"/>' +
        '<ellipse cx="68" cy="136" rx="8" ry="5" fill="#fb7185" opacity=".6"/>' +
        '<ellipse cx="132" cy="136" rx="8" ry="5" fill="#fb7185" opacity=".6"/>' +
        '<path d="M92 137 Q100 147 108 137" fill="none" stroke="#14532d" stroke-width="3.5" stroke-linecap="round"/>' +
        '<path d="M156 104 Q164 114 158 122 Q150 114 156 104 Z" fill="#bae6fd" opacity=".9"/>';
    },

    grass_bloomleaf: function (u, p) {
      return '<ellipse cx="100" cy="178" rx="52" ry="9" fill="#000" opacity=".3"/>' +
        '<path d="M136 156 C178 148 186 108 164 82 C166 108 152 126 132 134 Z" fill="#22c55e" stroke="' + p.ink + '" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<path d="M160 96 Q146 118 138 140" fill="none" stroke="' + p.ink + '" stroke-width="2" opacity=".5"/>' +
        '<g fill="#fda4af" stroke="' + p.ink + '" stroke-width="2.5">' +
          '<ellipse cx="100" cy="46" rx="13" ry="18"/>' +
          '<ellipse cx="58" cy="66" rx="13" ry="18" transform="rotate(-54 58 66)"/>' +
          '<ellipse cx="142" cy="66" rx="13" ry="18" transform="rotate(54 142 66)"/>' +
          '<ellipse cx="46" cy="102" rx="13" ry="18" transform="rotate(-96 46 102)"/>' +
          '<ellipse cx="154" cy="102" rx="13" ry="18" transform="rotate(96 154 102)"/>' +
        '</g>' +
        '<ellipse cx="100" cy="48" rx="5" ry="8" fill="#fecdd3"/>' +
        '<ellipse cx="100" cy="150" rx="34" ry="28" fill="url(#' + u + '_body)" stroke="' + p.ink + '" stroke-width="4"/>' +
        '<ellipse cx="100" cy="156" rx="20" ry="18" fill="#dcfce7"/>' +
        '<path d="M66 84 L56 44 L92 64 Z" fill="' + p.c1 + '" stroke="' + p.ink + '" stroke-width="4" stroke-linejoin="round"/>' +
        '<path d="M134 84 L144 44 L108 64 Z" fill="' + p.c1 + '" stroke="' + p.ink + '" stroke-width="4" stroke-linejoin="round"/>' +
        '<circle cx="100" cy="102" r="42" fill="url(#' + u + '_body)" stroke="' + p.ink + '" stroke-width="4"/>' +
        '<path d="M84 64 Q100 52 116 64 Q100 72 84 64 Z" fill="#fff" opacity=".8"/>' +
        '<circle cx="84" cy="104" r="9" fill="#14532d"/><circle cx="81" cy="101" r="3.5" fill="#fff"/>' +
        '<circle cx="116" cy="104" r="9" fill="#14532d"/><circle cx="113" cy="101" r="3.5" fill="#fff"/>' +
        '<path d="M94 114 L106 114 L100 121 Z" fill="#fb7185"/>' +
        '<path d="M100 121 Q94 128 88 123 M100 121 Q106 128 112 123" fill="none" stroke="#14532d" stroke-width="3" stroke-linecap="round"/>' +
        '<ellipse cx="68" cy="118" rx="7" ry="4" fill="#fb7185" opacity=".65"/>' +
        '<ellipse cx="132" cy="118" rx="7" ry="4" fill="#fb7185" opacity=".65"/>' +
        '<ellipse cx="78" cy="172" rx="13" ry="8" fill="#dcfce7" stroke="' + p.ink + '" stroke-width="3"/>' +
        '<ellipse cx="122" cy="172" rx="13" ry="8" fill="#dcfce7" stroke="' + p.ink + '" stroke-width="3"/>';
    },

    grass_elderoak: function (u, p) {
      return '<ellipse cx="100" cy="180" rx="64" ry="9" fill="#000" opacity=".3"/>' +
        '<path d="M68 124 Q36 122 26 100" fill="none" stroke="#92400e" stroke-width="10" stroke-linecap="round"/>' +
        '<path d="M132 124 Q164 122 174 100" fill="none" stroke="#92400e" stroke-width="10" stroke-linecap="round"/>' +
        '<circle cx="66" cy="74" r="30" fill="#16a34a" stroke="' + p.ink + '" stroke-width="3.5"/>' +
        '<circle cx="134" cy="74" r="30" fill="#16a34a" stroke="' + p.ink + '" stroke-width="3.5"/>' +
        '<circle cx="100" cy="54" r="34" fill="#22c55e" stroke="' + p.ink + '" stroke-width="3.5"/>' +
        '<circle cx="80" cy="58" r="16" fill="#86efac" opacity=".7"/>' +
        '<circle cx="122" cy="64" r="10" fill="#86efac" opacity=".55"/>' +
        '<circle cx="58" cy="86" r="6" fill="#fecdd3"/><circle cx="140" cy="82" r="5" fill="#fecdd3"/><circle cx="96" cy="42" r="5" fill="#fde68a"/>' +
        '<path d="M70 178 L78 112 L62 100 L86 92 L100 100 L114 92 L138 100 L122 112 L130 178 Z" fill="#92400e" stroke="#451a03" stroke-width="4" stroke-linejoin="round"/>' +
        '<path d="M100 108 L100 172 M84 120 L80 168 M116 120 L120 168" fill="none" stroke="#451a03" stroke-width="2.5" opacity=".45"/>' +
        '<path d="M78 128 Q88 120 96 128 M122 128 Q112 120 104 128" fill="none" stroke="#fef08a" stroke-width="5" stroke-linecap="round"/>' +
        '<circle cx="88" cy="136" r="5" fill="#fef08a"/><circle cx="112" cy="136" r="5" fill="#fef08a"/>' +
        '<circle cx="88" cy="136" r="2" fill="#451a03"/><circle cx="112" cy="136" r="2" fill="#451a03"/>' +
        '<path d="M88 154 Q100 162 112 154" fill="none" stroke="#451a03" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M70 176 Q54 180 46 170 M130 176 Q146 180 154 170" fill="none" stroke="#451a03" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M170 96 Q182 84 176 72 Q166 84 170 96 Z" fill="#4ade80" stroke="' + p.ink + '" stroke-width="2.5"/>';
    },

    grass_gaiafang: function (u, p) {
      return '<circle cx="100" cy="106" r="84" fill="#86efac" opacity=".12"/>' +
        '<circle cx="100" cy="106" r="72" fill="none" stroke="#bbf7d0" stroke-width="2.5" stroke-dasharray="3 8" opacity=".7"/>' +
        '<g fill="none" stroke="#dcfce7" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M86 70 Q68 52 54 28"/><path d="M72 48 L50 44"/><path d="M78 58 L60 58"/>' +
          '<path d="M114 70 Q132 52 146 28"/><path d="M128 48 L150 44"/><path d="M122 58 L140 58"/>' +
        '</g>' +
        '<g fill="none" stroke="#4ade80" stroke-width="2.5" stroke-linecap="round">' +
          '<path d="M86 70 Q68 52 54 28"/><path d="M114 70 Q132 52 146 28"/>' +
        '</g>' +
        '<path d="M66 122 Q40 140 44 164 Q58 154 62 136" fill="none" stroke="#4ade80" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M134 122 Q160 140 156 164 Q142 154 138 136" fill="none" stroke="#4ade80" stroke-width="5" stroke-linecap="round"/>' +
        '<ellipse cx="42" cy="150" rx="6" ry="10" transform="rotate(-30 42 150)" fill="#86efac" stroke="' + p.ink + '" stroke-width="2"/>' +
        '<ellipse cx="158" cy="150" rx="6" ry="10" transform="rotate(30 158 150)" fill="#86efac" stroke="' + p.ink + '" stroke-width="2"/>' +
        '<ellipse cx="100" cy="182" rx="50" ry="8" fill="#000" opacity=".28"/>' +
        '<path d="M100 56 C126 68 138 90 132 116 C126 142 112 160 100 176 C88 160 74 142 68 116 C62 90 74 68 100 56 Z" fill="url(#' + u + '_body)" stroke="#052e16" stroke-width="4"/>' +
        '<path d="M76 104 Q100 88 124 104 Q100 116 76 104 Z" fill="#dcfce7" opacity=".9"/>' +
        '<ellipse cx="86" cy="104" rx="8" ry="5" transform="rotate(-12 86 104)" fill="#fef08a" stroke="#052e16" stroke-width="2"/>' +
        '<ellipse cx="114" cy="104" rx="8" ry="5" transform="rotate(12 114 104)" fill="#fef08a" stroke="#052e16" stroke-width="2"/>' +
        '<circle cx="86" cy="104" r="2.4" fill="#052e16"/><circle cx="114" cy="104" r="2.4" fill="#052e16"/>' +
        '<path d="M100 66 L108 78 L100 90 L92 78 Z" fill="#6ee7b7" stroke="#052e16" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M100 70 L104 78 L100 84 L96 78 Z" fill="#ecfdf5"/>' +
        '<path d="M100 118 L100 140 M88 130 Q100 138 112 130" fill="none" stroke="#052e16" stroke-width="3" stroke-linecap="round" opacity=".6"/>' +
        '<path d="M100 146 Q112 156 100 168 Q88 156 100 146 Z" fill="#86efac" stroke="#052e16" stroke-width="2.5"/>' +
        '<ellipse cx="40" cy="92" rx="7" ry="11" transform="rotate(-40 40 92)" fill="#86efac" opacity=".9"/>' +
        '<ellipse cx="162" cy="100" rx="7" ry="11" transform="rotate(40 162 100)" fill="#86efac" opacity=".9"/>' +
        '<circle cx="52" cy="170" r="3" fill="#fef08a"/><circle cx="150" cy="176" r="3" fill="#fef08a"/>';
    },

    /* ---------- ⚡ 번개 ---------- */
    lightning_sparkle: function (u, p) {
      return '<ellipse cx="100" cy="178" rx="46" ry="9" fill="#000" opacity=".3"/>' +
        '<polygon points="136,132 170,118 156,136 182,130 152,164 156,144 134,148" fill="' + p.c3 + '" stroke="' + p.ink + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<circle cx="96" cy="122" r="46" fill="url(#' + u + '_body)" stroke="' + p.ink + '" stroke-width="4"/>' +
        '<ellipse cx="96" cy="138" rx="28" ry="22" fill="' + p.c3 + '" opacity=".9"/>' +
        '<path d="M74 84 L66 62 L78 68 L74 46 L92 70" fill="none" stroke="' + p.c3 + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M114 82 L122 60 L112 66 L118 44 L100 68" fill="none" stroke="' + p.c3 + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M42 108 L34 116 L42 118 L36 128 M150 112 L158 120 L150 122 L156 132" fill="none" stroke="' + p.c3 + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="82" cy="118" r="11" fill="#1c1917"/><circle cx="78" cy="114" r="4" fill="#fff"/>' +
        '<circle cx="112" cy="118" r="11" fill="#1c1917"/><circle cx="108" cy="114" r="4" fill="#fff"/>' +
        '<ellipse cx="64" cy="136" rx="8" ry="5" fill="#fb7185" opacity=".7"/>' +
        '<ellipse cx="128" cy="136" rx="8" ry="5" fill="#fb7185" opacity=".7"/>' +
        '<path d="M88 136 Q96 147 104 136 Q96 142 88 136 Z" fill="#1c1917"/>' +
        '<ellipse cx="78" cy="174" rx="12" ry="6" fill="' + p.c2 + '" stroke="' + p.ink + '" stroke-width="2.5"/>' +
        '<ellipse cx="114" cy="174" rx="12" ry="6" fill="' + p.c2 + '" stroke="' + p.ink + '" stroke-width="2.5"/>';
    },

    lightning_voltail: function (u, p) {
      return '<ellipse cx="100" cy="178" rx="58" ry="9" fill="#000" opacity=".3"/>' +
        '<path d="M10 118 L34 118 M6 134 L28 134 M12 150 L32 150" stroke="' + p.c3 + '" stroke-width="3.5" stroke-linecap="round" opacity=".6"/>' +
        '<polygon points="128,140 176,128 158,122 186,92 164,92 176,58 142,88 150,104 124,110" fill="' + p.c1 + '" stroke="' + p.ink + '" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<rect x="104" y="152" width="16" height="28" rx="7" fill="' + p.c2 + '" stroke="' + p.ink + '" stroke-width="3"/>' +
        '<rect x="76" y="156" width="16" height="24" rx="7" fill="' + p.c2 + '" stroke="' + p.ink + '" stroke-width="3"/>' +
        '<ellipse cx="100" cy="144" rx="46" ry="28" fill="url(#' + u + '_body)" stroke="' + p.ink + '" stroke-width="4"/>' +
        '<ellipse cx="102" cy="152" rx="26" ry="13" fill="' + p.c3 + '"/>' +
        '<rect x="128" y="152" width="15" height="26" rx="7" fill="' + p.c2 + '" stroke="' + p.ink + '" stroke-width="3"/>' +
        '<path d="M44 88 L34 48 L66 66 Z" fill="' + p.c1 + '" stroke="' + p.ink + '" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<path d="M84 80 L88 44 L106 66 Z" fill="' + p.c1 + '" stroke="' + p.ink + '" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<circle cx="68" cy="102" r="32" fill="url(#' + u + '_body)" stroke="' + p.ink + '" stroke-width="4"/>' +
        '<path d="M84 106 L94 100 L88 112 L98 110" fill="none" stroke="#b45309" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<ellipse cx="56" cy="98" rx="8" ry="6" fill="#fff" stroke="' + p.ink + '" stroke-width="2"/>' +
        '<ellipse cx="58" cy="98" rx="3.5" ry="5" fill="#1c1917"/>' +
        '<ellipse cx="78" cy="98" rx="8" ry="6" fill="#fff" stroke="' + p.ink + '" stroke-width="2"/>' +
        '<ellipse cx="78" cy="98" rx="3.5" ry="5" fill="#1c1917"/>' +
        '<path d="M66 110 L74 110 L70 115 Z" fill="#fb7185"/>' +
        '<path d="M70 115 Q64 122 58 117 M70 115 Q76 122 82 117" fill="none" stroke="' + p.ink + '" stroke-width="2.8" stroke-linecap="round"/>';
    },

    lightning_thunderox: function (u, p) {
      return '<ellipse cx="100" cy="180" rx="64" ry="9" fill="#000" opacity=".3"/>' +
        '<polygon points="68,80 30,62 44,80 18,72 50,100 60,92" fill="' + p.c3 + '" stroke="' + p.ink + '" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<polygon points="132,80 170,62 156,80 182,72 150,100 140,92" fill="' + p.c3 + '" stroke="' + p.ink + '" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<rect x="58" y="158" width="22" height="22" rx="8" fill="#422006" stroke="' + p.ink + '" stroke-width="3"/>' +
        '<rect x="120" y="158" width="22" height="22" rx="8" fill="#422006" stroke="' + p.ink + '" stroke-width="3"/>' +
        '<ellipse cx="100" cy="142" rx="52" ry="36" fill="url(#' + u + '_body)" stroke="' + p.ink + '" stroke-width="4"/>' +
        '<ellipse cx="100" cy="148" rx="30" ry="22" fill="' + p.c3 + '"/>' +
        '<circle cx="100" cy="92" r="36" fill="url(#' + u + '_body)" stroke="' + p.ink + '" stroke-width="4"/>' +
        '<ellipse cx="100" cy="110" rx="22" ry="14" fill="' + p.c3 + '" stroke="' + p.ink + '" stroke-width="3"/>' +
        '<ellipse cx="92" cy="108" rx="3.5" ry="4.5" fill="' + p.ink + '"/>' +
        '<ellipse cx="108" cy="108" rx="3.5" ry="4.5" fill="' + p.ink + '"/>' +
        '<circle cx="100" cy="122" r="9" fill="none" stroke="#fbbf24" stroke-width="4"/>' +
        '<ellipse cx="82" cy="90" rx="8" ry="9" fill="#fff" stroke="' + p.ink + '" stroke-width="2"/>' +
        '<circle cx="84" cy="92" r="4" fill="#1c1917"/>' +
        '<ellipse cx="118" cy="90" rx="8" ry="9" fill="#fff" stroke="' + p.ink + '" stroke-width="2"/>' +
        '<circle cx="116" cy="92" r="4" fill="#1c1917"/>' +
        '<path d="M70 80 L92 86 M130 80 L108 86" stroke="' + p.ink + '" stroke-width="4.5" stroke-linecap="round"/>' +
        '<ellipse cx="62" cy="100" rx="9" ry="6" transform="rotate(-30 62 100)" fill="' + p.c2 + '" stroke="' + p.ink + '" stroke-width="2.5"/>' +
        '<ellipse cx="138" cy="100" rx="9" ry="6" transform="rotate(30 138 100)" fill="' + p.c2 + '" stroke="' + p.ink + '" stroke-width="2.5"/>';
    },

    lightning_voltrion: function (u, p) {
      return '<circle cx="100" cy="104" r="84" fill="#fde047" opacity=".14"/>' +
        '<circle cx="100" cy="104" r="72" fill="none" stroke="#fef08a" stroke-width="2.5" stroke-dasharray="4 7" opacity=".75"/>' +
        '<g fill="none" stroke="#fef08a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".6">' +
          '<path d="M30 36 L44 48 L34 56 L48 66"/><path d="M170 36 L156 48 L166 56 L152 66"/>' +
        '</g>' +
        '<g fill="url(#' + u + '_light)" stroke="' + p.ink + '" stroke-width="3" stroke-linejoin="round">' +
          '<path d="M94 106 L54 66 L66 82 L26 64 L46 92 L28 96 L58 114 L84 128 Z"/>' +
        '</g>' +
        '<g transform="translate(200 0) scale(-1 1)" fill="url(#' + u + '_light)" stroke="' + p.ink + '" stroke-width="3" stroke-linejoin="round">' +
          '<path d="M94 106 L54 66 L66 82 L26 64 L46 92 L28 96 L58 114 L84 128 Z"/>' +
        '</g>' +
        '<ellipse cx="100" cy="180" rx="48" ry="8" fill="#000" opacity=".28"/>' +
        '<path d="M84 162 L76 178 L86 172 Z M100 164 L100 180 L108 172 Z M116 162 L124 178 L114 172 Z" fill="#f59e0b" stroke="' + p.ink + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M100 112 C122 118 130 140 122 160 C116 174 108 182 100 186 C92 182 84 174 78 160 C70 140 78 118 100 112 Z" fill="url(#' + u + '_body)" stroke="' + p.ink + '" stroke-width="4"/>' +
        '<path d="M100 132 L110 148 L104 148 L110 164 L100 156 L90 164 L96 148 L90 148 Z" fill="#fff" opacity=".9"/>' +
        '<path d="M84 66 L74 38 L92 54 Z" fill="' + p.c1 + '" stroke="' + p.ink + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M116 66 L126 38 L108 54 Z" fill="' + p.c1 + '" stroke="' + p.ink + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M100 56 L92 32 L100 40 L108 32 Z" fill="' + p.c1 + '" stroke="' + p.ink + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<circle cx="100" cy="92" r="31" fill="url(#' + u + '_body)" stroke="' + p.ink + '" stroke-width="4"/>' +
        '<path d="M100 92 L86 106 L100 122 L114 106 Z" fill="#fb923c" stroke="' + p.ink + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<line x1="100" y1="94" x2="100" y2="118" stroke="' + p.ink + '" stroke-width="2.2"/>' +
        '<ellipse cx="82" cy="88" rx="8" ry="6" transform="rotate(-14 82 88)" fill="#fff" stroke="' + p.ink + '" stroke-width="2"/>' +
        '<circle cx="83" cy="88" r="3.2" fill="#0f172a"/>' +
        '<ellipse cx="118" cy="88" rx="8" ry="6" transform="rotate(14 118 88)" fill="#fff" stroke="' + p.ink + '" stroke-width="2"/>' +
        '<circle cx="117" cy="88" r="3.2" fill="#0f172a"/>' +
        '<path d="M70 78 L94 84 M130 78 L106 84" stroke="' + p.ink + '" stroke-width="4" stroke-linecap="round"/>';
    },

    /* ---------- ⭐ 트레이너 ---------- */
    trainer_monsterball: function (u, p) {
      return '<circle cx="100" cy="104" r="86" fill="#fbbf24" opacity=".12"/>' +
        '<ellipse cx="100" cy="168" rx="54" ry="10" fill="#000" opacity=".35"/>' +
        '<circle cx="100" cy="102" r="56" fill="#f8fafc" stroke="#0f172a" stroke-width="5"/>' +
        '<path d="M44 102 A56 56 0 0 1 156 102 Z" fill="#ef4444" stroke="#0f172a" stroke-width="5" stroke-linejoin="round"/>' +
        '<rect x="42" y="93" width="116" height="18" fill="#0f172a"/>' +
        '<circle cx="100" cy="102" r="19" fill="#f8fafc" stroke="#0f172a" stroke-width="5"/>' +
        '<circle cx="100" cy="102" r="9" fill="#cbd5e1" stroke="#0f172a" stroke-width="3"/>' +
        '<circle cx="88" cy="66" r="10" fill="#fff" opacity=".55"/>' +
        '<path d="M100 40 A56 56 0 0 1 152 82" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".4"/>' +
        '<path d="' + starPath(158, 52, 11) + '" fill="#fde047"/>' +
        '<path d="' + starPath(40, 64, 8) + '" fill="#fde047"/>';
    },

    trainer_potion: function (u, p) {
      return '<defs><linearGradient id="' + u + '_x" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fda4af"/><stop offset="100%" stop-color="#ec4899"/></linearGradient></defs>' +
        '<circle cx="100" cy="108" r="86" fill="#fda4af" opacity=".14"/>' +
        '<ellipse cx="100" cy="170" rx="46" ry="9" fill="#000" opacity=".35"/>' +
        '<g fill="#7dd3fc"><circle cx="52" cy="40" r="5"/><circle cx="40" cy="54" r="3.5"/><circle cx="60" cy="28" r="3"/><circle cx="34" cy="38" r="2.5"/></g>' +
        '<rect x="86" y="44" width="30" height="10" rx="4" fill="#f1f5f9" stroke="#831843" stroke-width="3"/>' +
        '<path d="M82 54 L120 54 L112 76 L90 76 Z" fill="#f8fafc" stroke="#831843" stroke-width="3" stroke-linejoin="round"/>' +
        '<rect x="90" y="72" width="22" height="16" rx="3" fill="#e2e8f0" stroke="#831843" stroke-width="3"/>' +
        '<rect x="66" y="84" width="68" height="80" rx="16" fill="url(#' + u + '_x)" stroke="#831843" stroke-width="4"/>' +
        '<rect x="78" y="104" width="44" height="38" rx="8" fill="#fff" stroke="#831843" stroke-width="2.5"/>' +
        '<rect x="96" y="110" width="8" height="26" rx="2" fill="#22c55e"/>' +
        '<rect x="87" y="119" width="26" height="8" rx="2" fill="#22c55e"/>' +
        '<path d="M78 96 Q80 90 86 90" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>' +
        '<path d="' + starPath(148, 96, 9) + '" fill="#86efac"/>' +
        '<path d="' + starPath(52, 116, 7) + '" fill="#86efac"/>';
    },

    trainer_super_potion: function (u, p) {
      return '<defs><linearGradient id="' + u + '_x" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#0284c7"/></linearGradient></defs>' +
        '<circle cx="100" cy="108" r="88" fill="#7dd3fc" opacity=".16"/>' +
        '<circle cx="100" cy="108" r="74" fill="none" stroke="#bae6fd" stroke-width="2" stroke-dasharray="3 7" opacity=".7"/>' +
        '<ellipse cx="100" cy="172" rx="48" ry="9" fill="#000" opacity=".35"/>' +
        '<g fill="#a5f3fc"><circle cx="48" cy="42" r="6"/><circle cx="34" cy="58" r="4"/><circle cx="58" cy="30" r="3.5"/><circle cx="30" cy="42" r="3"/></g>' +
        '<rect x="88" y="34" width="24" height="12" rx="4" fill="#fde68a" stroke="#92400e" stroke-width="3"/>' +
        '<path d="M80 46 L120 46 L112 66 L88 66 Z" fill="#fbbf24" stroke="#92400e" stroke-width="3" stroke-linejoin="round"/>' +
        '<rect x="88" y="62" width="24" height="18" rx="4" fill="#e2e8f0" stroke="#0c4a6e" stroke-width="3"/>' +
        '<rect x="60" y="76" width="80" height="92" rx="20" fill="url(#' + u + '_x)" stroke="#0c4a6e" stroke-width="4"/>' +
        '<rect x="72" y="98" width="56" height="48" rx="10" fill="#fff" stroke="#0c4a6e" stroke-width="2.5"/>' +
        '<rect x="96" y="106" width="8" height="32" rx="2" fill="#16a34a"/>' +
        '<rect x="84" y="118" width="32" height="8" rx="2" fill="#16a34a"/>' +
        '<path d="' + starPath(150, 86, 10) + '" fill="#fde047"/>' +
        '<path d="' + starPath(46, 128, 8) + '" fill="#fde047"/>';
    },

    trainer_researcher_note: function (u, p) {
      return '<circle cx="100" cy="108" r="86" fill="#fde68a" opacity=".12"/>' +
        '<ellipse cx="100" cy="166" rx="62" ry="10" fill="#000" opacity=".35"/>' +
        '<path d="M28 62 Q64 52 100 66 L100 164 Q64 150 28 160 Z" fill="#fef9c3" stroke="#713f12" stroke-width="4" stroke-linejoin="round"/>' +
        '<path d="M172 62 Q136 52 100 66 L100 164 Q136 150 172 160 Z" fill="#fffbeb" stroke="#713f12" stroke-width="4" stroke-linejoin="round"/>' +
        '<line x1="100" y1="66" x2="100" y2="164" stroke="#713f12" stroke-width="4"/>' +
        '<g stroke="#a16207" stroke-width="3" stroke-linecap="round" opacity=".65">' +
          '<path d="M42 82 L86 80"/><path d="M42 98 L86 96"/><path d="M42 114 L80 112"/><path d="M42 130 L86 128" opacity=".4"/>' +
          '<path d="M114 80 L158 82"/><path d="M114 96 L158 98"/><path d="M114 112 L148 114"/>' +
        '</g>' +
        '<circle cx="136" cy="132" r="10" fill="none" stroke="#fb7185" stroke-width="3"/>' +
        '<path d="M136 122 L136 132 L144 136" fill="none" stroke="#fb7185" stroke-width="2.5" stroke-linecap="round"/>' +
        '<g transform="rotate(36 140 104)">' +
          '<rect x="120" y="98" width="56" height="14" rx="4" fill="#f59e0b" stroke="#92400e" stroke-width="3"/>' +
          '<path d="M176 98 L192 105 L176 112 Z" fill="#fde68a" stroke="#92400e" stroke-width="3" stroke-linejoin="round"/>' +
          '<rect x="110" y="98" width="12" height="14" rx="3" fill="#fb7185" stroke="#92400e" stroke-width="2.5"/>' +
        '</g>' +
        '<path d="' + starPath(158, 48, 9) + '" fill="#fde68a"/>';
    },

    trainer_switch: function (u, p) {
      return '<circle cx="100" cy="106" r="86" fill="#38bdf8" opacity=".12"/>' +
        '<ellipse cx="100" cy="172" rx="56" ry="9" fill="#000" opacity=".35"/>' +
        '<path d="M58 128 A46 46 0 0 1 142 82" fill="none" stroke="#38bdf8" stroke-width="12" stroke-linecap="round"/>' +
        '<polygon points="142,92 122,64 152,64" fill="#38bdf8" stroke="#0c4a6e" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M142 88 A46 46 0 0 1 58 134" fill="none" stroke="#fb923c" stroke-width="12" stroke-linecap="round"/>' +
        '<polygon points="58,124 78,152 48,152" fill="#fb923c" stroke="#7c2d12" stroke-width="3" stroke-linejoin="round"/>' +
        '<circle cx="84" cy="106" r="15" fill="#fb923c" stroke="#7c2d12" stroke-width="3"/>' +
        '<circle cx="84" cy="106" r="5" fill="#fde68a"/>' +
        '<circle cx="116" cy="106" r="15" fill="#38bdf8" stroke="#0c4a6e" stroke-width="3"/>' +
        '<circle cx="116" cy="106" r="5" fill="#e0f2fe"/>' +
        '<path d="M92 90 L108 90 L104 84 M108 122 L92 122 L96 128" fill="none" stroke="#f8fafc" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="' + starPath(152, 44, 10) + '" fill="#bae6fd"/>';
    },

    trainer_energy_booster: function (u, p) {
      return '<circle cx="100" cy="104" r="86" fill="#fbbf24" opacity=".14"/>' +
        '<ellipse cx="100" cy="104" rx="68" ry="24" fill="none" stroke="#fbbf24" stroke-width="4" stroke-dasharray="10 8" transform="rotate(-22 100 104)" opacity=".85"/>' +
        '<ellipse cx="100" cy="104" rx="68" ry="24" fill="none" stroke="#fb923c" stroke-width="4" stroke-dasharray="10 8" transform="rotate(38 100 104)" opacity=".7"/>' +
        '<circle cx="100" cy="104" r="42" fill="url(#' + u + '_body)" stroke="' + p.ink + '" stroke-width="4"/>' +
        '<circle cx="100" cy="104" r="32" fill="none" stroke="#fff" stroke-width="3" opacity=".35"/>' +
        '<rect x="93" y="80" width="14" height="48" rx="4" fill="#fff" opacity=".95"/>' +
        '<rect x="76" y="97" width="48" height="14" rx="4" fill="#fff" opacity=".95"/>' +
        '<g fill="none" stroke="#fde047" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M154 68 L164 54 L174 68"/><path d="M154 50 L164 36 L174 50"/><path d="M26 68 L36 54 L46 68"/>' +
        '</g>' +
        '<path d="' + starPath(150, 142, 9) + '" fill="#fde047"/>' +
        '<path d="' + starPath(44, 136, 8) + '" fill="#fde047"/>';
    },

    trainer_tactical_order: function (u, p) {
      return '<circle cx="100" cy="104" r="86" fill="#a78bfa" opacity=".14"/>' +
        '<ellipse cx="100" cy="172" rx="56" ry="9" fill="#000" opacity=".35"/>' +
        '<rect x="42" y="40" width="116" height="124" rx="14" fill="#312e81" stroke="#a78bfa" stroke-width="4"/>' +
        '<rect x="52" y="52" width="96" height="100" rx="8" fill="#1e1b4b" stroke="#6366f1" stroke-width="2" opacity=".9"/>' +
        '<g stroke="#818cf8" stroke-width="1.5" opacity=".35">' +
          '<line x1="52" y1="86" x2="148" y2="86"/><line x1="52" y1="118" x2="148" y2="118"/>' +
          '<line x1="84" y1="52" x2="84" y2="152"/><line x1="116" y1="52" x2="116" y2="152"/>' +
        '</g>' +
        '<path d="M66 136 Q92 96 126 122" fill="none" stroke="#fbbf24" stroke-width="4" stroke-dasharray="6 5" stroke-linecap="round"/>' +
        '<polygon points="132,126 116,120 124,110" fill="#fbbf24"/>' +
        '<circle cx="66" cy="136" r="9" fill="#f87171" stroke="#7f1d1d" stroke-width="2.5"/>' +
        '<circle cx="112" cy="76" r="9" fill="#38bdf8" stroke="#0c4a6e" stroke-width="2.5"/>' +
        '<path d="M62 110 L74 110 M68 104 L68 116" stroke="#f87171" stroke-width="3.5" stroke-linecap="round"/>' +
        '<line x1="150" y1="46" x2="150" y2="122" stroke="#fbbf24" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M150 50 L184 64 L150 80 Z" fill="#f87171" stroke="#7f1d1d" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M56 62 l3 6 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1 z" fill="#fbbf24"/>' +
        '<path d="' + starPath(150, 142, 9) + '" fill="#c4b5fd"/>';
    },

    trainer_lucky_charm: function (u, p) {
      return '<defs><linearGradient id="' + u + '_x" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#86efac"/><stop offset="100%" stop-color="#16a34a"/></linearGradient></defs>' +
        '<circle cx="100" cy="108" r="86" fill="#4ade80" opacity=".14"/>' +
        '<circle cx="100" cy="122" r="52" fill="none" stroke="#fbbf24" stroke-width="3" stroke-dasharray="3 7" opacity=".8"/>' +
        '<path d="M100 24 Q82 48 100 72 M100 24 Q118 48 100 72" fill="none" stroke="#f87171" stroke-width="4.5" stroke-linecap="round"/>' +
        '<circle cx="100" cy="24" r="6" fill="#fbbf24" stroke="#92400e" stroke-width="2"/>' +
        '<g fill="url(#' + u + '_x)" stroke="#14532d" stroke-width="3">' +
          '<path d="M100 120 C80 108 62 92 66 72 C70 54 92 56 100 74 C108 56 130 54 134 72 C138 92 120 108 100 120 Z"/>' +
          '<g transform="rotate(90 100 122)"><path d="M100 120 C80 108 62 92 66 72 C70 54 92 56 100 74 C108 56 130 54 134 72 C138 92 120 108 100 120 Z"/></g>' +
          '<g transform="rotate(180 100 122)"><path d="M100 120 C80 108 62 92 66 72 C70 54 92 56 100 74 C108 56 130 54 134 72 C138 92 120 108 100 120 Z"/></g>' +
          '<g transform="rotate(270 100 122)"><path d="M100 120 C80 108 62 92 66 72 C70 54 92 56 100 74 C108 56 130 54 134 72 C138 92 120 108 100 120 Z"/></g>' +
        '</g>' +
        '<circle cx="100" cy="122" r="8" fill="#fde047" stroke="#14532d" stroke-width="2.5"/>' +
        '<path d="M100 130 Q108 152 92 176" fill="none" stroke="#16a34a" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="' + starPath(160, 64, 10) + '" fill="#fde047"/>' +
        '<path d="' + starPath(40, 72, 8) + '" fill="#fde047"/>' +
        '<path d="' + starPath(146, 166, 8) + '" fill="#fde047"/>';
    }
  };

  var RARITY_FALLBACK_STARS = { C: 1, R: 2, SR: 3, UR: 4 };

  /* ---- 포켓 스타일 미니멀 속성 엠블럼 (24x24, currentColor) ------------- */
  var ELEMENT_ICONS = {
    fire: '<path d="M12.4 2.2c.5 3-1.2 4.6-2.7 6.3C8.1 10.4 7 12 7 14.3a5 5 0 0 0 10 0c0-1.7-.7-2.9-1.5-4-.5 1-1.3 1.8-2.2 2.3.7-3.3.5-6.7-.9-10.4Z"/>',
    water: '<path d="M12 2.3c3.4 4.2 6 7.4 6 11a6 6 0 0 1-12 0c0-3.6 2.6-6.8 6-11Z"/>',
    grass: '<path d="M20.2 3.6C10.6 4 4.6 8.4 4.6 14.9c0 2 .5 3.7 1.5 5 1.1-4.4 3.8-7.5 7.8-9.4-2.8 2.6-4.8 5.6-5.7 9.9 1 .5 2.2.8 3.4.8 6.1 0 9.3-5.8 8.6-17.6Z"/>',
    lightning: '<path d="M13.8 1.8 3.6 13.7h5.7l-1.1 8.5 11.8-12h-6.2l-.1-8.4Z"/>',
    dark: '<path d="M14.2 2.6a9.5 9.5 0 1 0 7.2 15.6A7.8 7.8 0 0 1 14.2 2.6Z"/><circle cx="18.4" cy="5.4" r="1.4"/>',
    psychic: '<path fill-rule="evenodd" d="M1.8 12S5.6 5.4 12 5.4 22.2 12 22.2 12 18.4 18.6 12 18.6 1.8 12 1.8 12Zm10.2 3.7a3.7 3.7 0 1 0 0-7.4 3.7 3.7 0 0 0 0 7.4Z"/>',
    fighting: '<path d="M5 10.5c0-1.1.9-2 2-2h1.5V6.8c0-.9.7-1.6 1.6-1.6h1.2v2h1.4v-2h1.2c.9 0 1.6.7 1.6 1.6v1.7H17c1.1 0 2 .9 2 2v3.8c0 2.9-2.4 5.2-5.3 5.2h-3.4A5.2 5.2 0 0 1 5 14.3v-3.8Z"/>',
    metal: '<path d="M12 2.2 20 6.8v9.4L12 20.8 4 16.2V6.8l8-4.6Zm0 3.1-5.2 3v6.4L12 17.7l5.2-3V8.3L12 5.3Z"/>',
    dragon: '<path d="M12 2 15.8 7.6 22 9l-4.2 4.6.8 6.4L12 17l-6.6 3 .8-6.4L2 9l6.2-1.4L12 2Z"/>',
    fairy: '<path d="M12 2.4c1.3 4.2 3.4 6.3 7.6 7.6-4.2 1.3-6.3 3.4-7.6 7.6-1.3-4.2-3.4-6.3-7.6-7.6 4.2-1.3 6.3-3.4 7.6-7.6Z"/><circle cx="18.2" cy="18.2" r="2.2"/>',
    colorless: '<path d="M12 1.8l2.5 7.7 7.7 2.5-7.7 2.5L12 22.2l-2.5-7.7L1.8 12l7.7-2.5Z"/>'
  };

  function elementIcon(el, size) {
    var key = ELEMENTS[el] ? el : 'colorless';
    var s = (size === undefined || size === null) ? '1em' : (typeof size === 'number' ? size + 'px' : String(size));
    var color = (ELEMENTS[key] && ELEMENTS[key].color) || '#cbd5e1';
    return '<svg class="ep-el-ico ep-el-ico--' + key + '" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" style="color:' + color + '">' + ELEMENT_ICONS[key] + '</svg>';
  }

  // 카드 아트 내부 레이어(공통) — 전용 레시피가 있으면 사용, 없으면 크래프티드 폴백
  function buildArtBody(card) {
    var elKey = ELEMENTS[card.element] ? card.element : 'colorless';
    var p = ART_PALETTES[elKey] || ART_PALETTES.colorless;
    var seed = (typeof card.artSeed === 'number' && isFinite(card.artSeed)) ? Math.abs(Math.floor(card.artSeed)) : (hashStr(card.id || card.name || 'custom') % 99991 + 1);
    var uid = 'epart_' + safeId(card.id || card.name || 'custom') + '_' + seed;
    var recipe = card.id && Object.prototype.hasOwnProperty.call(ART, card.id) ? ART[card.id] : null;
    var inner;
    try {
      inner = recipe ? recipe(uid, p, seed) : craftedFallback(uid, p, seed, elKey, card.kind);
    } catch (e) {
      inner = craftedFallback(uid, p, seed, elKey, card.kind);
    }
    return commonDefs(uid, p) + bgLayer(uid, elKey, p, seed) + inner + sparkleOverlay(uid, p, seed);
  }

  var ATLAS_MAP = {
    // Fire (12)
    fire_cinderpup: ['fire_a.jpg', 0, 0],
    fire_cinderhound: ['fire_a.jpg', 1, 0],
    fire_ashkit: ['fire_a.jpg', 0, 1],
    fire_ashlynx: ['fire_a.jpg', 1, 1],
    fire_emberwing: ['fire_b.jpg', 0, 0],
    fire_emberhawk: ['fire_b.jpg', 1, 0],
    fire_waxling: ['fire_b.jpg', 0, 1],
    fire_candlewitch: ['fire_b.jpg', 1, 1],
    fire_emberlizard: ['fire_c.jpg', 0, 0],
    fire_infernox: ['fire_c.jpg', 1, 0],
    fire_sunlion: ['fire_c.jpg', 0, 1],
    fire_phoenixia: ['fire_c.jpg', 1, 1],
    // Water (12)
    water_bubblesprite: ['water_a.jpg', 0, 0],
    water_ripplepup: ['water_a.jpg', 1, 0],
    water_tidehound: ['water_a.jpg', 0, 1],
    water_rainfinch: ['water_a.jpg', 1, 1],
    water_stormswift: ['water_b.jpg', 0, 0],
    water_dewnewt: ['water_b.jpg', 1, 0],
    water_frostwitch: ['water_b.jpg', 0, 1],
    water_spraykit: ['water_b.jpg', 1, 1],
    water_waveclaw: ['water_c.jpg', 0, 0],
    water_glacierox: ['water_c.jpg', 1, 0],
    water_tidaliska: ['water_c.jpg', 0, 1],
    water_abyssara: ['water_c.jpg', 1, 1],
    // Grass (12)
    grass_budbunny: ['grass_a.jpg', 0, 0],
    grass_blossomfox: ['grass_a.jpg', 1, 0],
    grass_mosskit: ['grass_a.jpg', 0, 1],
    grass_mosswarden: ['grass_a.jpg', 1, 1],
    grass_leafpup: ['grass_b.jpg', 0, 0],
    grass_leafhound: ['grass_b.jpg', 1, 0],
    grass_thornmouse: ['grass_b.jpg', 0, 1],
    grass_thornhog: ['grass_b.jpg', 1, 1],
    grass_vinebean: ['grass_c.jpg', 0, 0],
    grass_mushroomlord: ['grass_c.jpg', 1, 0],
    grass_sunflower: ['grass_c.jpg', 0, 1],
    grass_worldtree: ['grass_c.jpg', 1, 1],
    // Lightning (12)
    lightning_zapbunny: ['lightning_a.jpg', 0, 0],
    lightning_thunderhound: ['lightning_a.jpg', 1, 0],
    lightning_staticat: ['lightning_a.jpg', 0, 1],
    lightning_stormcat: ['lightning_a.jpg', 1, 1],
    lightning_sparkfinch: ['lightning_b.jpg', 0, 0],
    lightning_boltferret: ['lightning_b.jpg', 1, 0],
    lightning_voltferret: ['lightning_b.jpg', 0, 1],
    lightning_plugg: ['lightning_b.jpg', 1, 1],
    lightning_thunderbird: ['lightning_c.jpg', 0, 0],
    lightning_dynamo: ['lightning_c.jpg', 1, 0],
    lightning_stormcloud: ['lightning_c.jpg', 0, 1],
    lightning_raijin: ['lightning_c.jpg', 1, 1],
    // Dark (8)
    dark_duskling: ['dark_a.jpg', 0, 0],
    dark_umbraspore: ['dark_a.jpg', 1, 0],
    dark_nightshade: ['dark_a.jpg', 0, 1],
    dark_gloomwisp: ['dark_a.jpg', 1, 1],
    dark_eclipseclaw: ['dark_b.jpg', 0, 0],
    dark_hexweaver: ['dark_b.jpg', 1, 0],
    dark_voidmaw: ['dark_b.jpg', 0, 1],
    dark_abyssonyx: ['dark_b.jpg', 1, 1],
    // Psychic (8)
    psychic_mirrorling: ['psychic_a.jpg', 0, 0],
    psychic_dreamimp: ['psychic_a.jpg', 1, 0],
    psychic_stargazer: ['psychic_a.jpg', 0, 1],
    psychic_starhare: ['psychic_a.jpg', 1, 1],
    psychic_mindweaver: ['psychic_b.jpg', 0, 0],
    psychic_mirrorlord: ['psychic_b.jpg', 1, 0],
    psychic_astral: ['psychic_b.jpg', 0, 1],
    psychic_celestia: ['psychic_b.jpg', 1, 1],
    // Trainers (16)
    trainer_monsterball: ['trainer_a.jpg', 0, 0],
    trainer_potion: ['trainer_a.jpg', 1, 0],
    trainer_researcher_note: ['trainer_a.jpg', 0, 1],
    trainer_switch: ['trainer_a.jpg', 1, 1],
    trainer_energy_booster: ['trainer_b.jpg', 0, 0],
    trainer_super_potion: ['trainer_b.jpg', 1, 0],
    trainer_tactical_order: ['trainer_b.jpg', 0, 1],
    trainer_lucky_charm: ['trainer_b.jpg', 1, 1],
    trainer_escape_rope: ['trainer_c.jpg', 0, 0],
    trainer_evolution_incense: ['trainer_c.jpg', 1, 0],
    trainer_energy_recycle: ['trainer_c.jpg', 0, 1],
    trainer_dark_shield: ['trainer_c.jpg', 1, 1],
    trainer_champion_command: ['trainer_d.jpg', 0, 0],
    trainer_sage_scroll: ['trainer_d.jpg', 1, 0],
    trainer_mega_potion: ['trainer_d.jpg', 0, 1],
    trainer_grail_of_wishes: ['trainer_d.jpg', 1, 1]
  };

  function renderArtwork(card) {
    if (!card) return '';
    var body = buildArtBody(card);
    if (card.image) {
      var imgCls = card.isFullCardArt ? 'tcg-art-img is-full-custom' : 'tcg-art-img';
      return '<img class="' + imgCls + '" src="' + esc(card.image) + '" alt="' + esc(card.name || 'card art') + '" loading="lazy" decoding="async" draggable="false" onerror="this.style.display=\'none\';var n=this.nextElementSibling;if(n){n.style.display=\'block\';}">' +
        '<svg class="tcg-art-svg tcg-art-fallback" style="display:none" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + body + '</svg>';
    }
    var atlas = card.atlas || ATLAS_MAP[card.id];
    if (atlas) {
      var bx = atlas[1] ? '99%' : '1%';
      var by = atlas[2] ? '99%' : '1%';
      var href = 'assets/sheets/' + esc(atlas[0]);
      return '<span class="tcg-art-atlas-div" role="img" aria-label="' + esc(card.name || 'card art') + '" style="display:block;width:100%;height:100%;background-image:url(\'' + href + '\');background-size:204% 204%;background-position:' + bx + ' ' + by + ';background-repeat:no-repeat;"></span>';
    }
    return '<svg class="tcg-art-svg" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + esc(card.name || 'card art') + '">' + body + '</svg>';
  }

  function getCardNameById(cardId) {
    for (var i = 0; i < CARDS.length; i++) {
      if (CARDS[i].id === cardId) return CARDS[i].name;
    }
    return null;
  }

  function costHtml(cost) {
    var out = '';
    var arr = Array.isArray(cost) ? cost : [];
    for (var i = 0; i < arr.length; i++) {
      var el = ELEMENTS[arr[i]] || ELEMENTS.colorless;
      out += '<span class="tcg-cost-orb el-' + el.id + '" aria-label="' + esc(el.name) + '">' + elementIcon(el.id, '1em') + '</span>';
    }
    return out;
  }

  function renderCardHTML(card, opts) {
    opts = opts || {};
    if (!card) return '';
    var elKey = ELEMENTS[card.element] ? card.element : 'colorless';
    var elInfo = ELEMENTS[elKey];
    var rarityKey = RARITIES[card.rarity] ? card.rarity : 'C';
    var rarInfo = RARITIES[rarityKey];
    var isMonster = card.kind === 'monster';

    var lvNum = parseInt(opts.level, 10);
    var hasLevel = opts.level !== undefined && opts.level !== null && !isNaN(lvNum) && lvNum >= 1;
    var lv = hasLevel ? Math.max(1, Math.min(MAX_LEVEL, lvNum)) : 1;
    var bonus = hasLevel ? lv - 1 : 0;

    var count = opts.count;
    var owned = opts.owned;
    if (typeof owned === 'number' && count == null) count = owned;
    var hasCount = typeof count === 'number' && isFinite(count);
    var isLocked = opts.locked === true || owned === false || (hasCount && count <= 0 && owned !== true);
    var compact = !!opts.compact;

    var classes = ['tcg-card', 'rarity-' + rarityKey, 'el-' + elKey, 'kind-' + (card.kind || 'monster')];
    classes.push(isMonster ? 'is-monster' : 'is-trainer');
    if (card.isEx) classes.push('is-ex');
    if (isMonster && card.stage === 'stage1') classes.push('is-stage1');
    if (isLocked) classes.push('is-locked');
    if (compact) classes.push('is-compact');
    if (opts.selected) classes.push('is-selected');
    var showLevel = hasLevel && !isLocked;
    if (showLevel) {
      classes.push('has-level', 'level-' + lv);
      if (lv >= 3) classes.push('level-flare');
      if (lv >= MAX_LEVEL) classes.push('is-max-level');
    }
    if (opts.badge) classes.push('has-badge');

    var hp = null;
    if (isMonster && typeof card.hp === 'number') hp = card.hp + bonus * 10;
    var attacks = [];
    if (isMonster && Array.isArray(card.attacks)) {
      for (var i = 0; i < card.attacks.length; i++) {
        var a = card.attacks[i];
        attacks.push({
          name: a.name || '기술',
          cost: Array.isArray(a.cost) ? a.cost : [],
          damage: typeof a.damage === 'number' ? a.damage + bonus * 5 : a.damage,
          effect: a.effect || null
        });
      }
    }

    var displayName = isLocked ? '???' : (card.name || '이름 없음');
    var stars = rarInfo.stars || RARITY_FALLBACK_STARS[rarityKey] || 1;
    var raritySymbol = rarInfo.symbol || new Array(stars + 1).join('◆');
    var rarityName = rarInfo.name || rarityKey;
    var kindLabel = card.kind === 'supporter' ? '서포터' : (card.kind === 'item' ? '아이템' : '몬스터');
    var stageLabel;
    if (isMonster) {
      if (card.stageDisplay) {
        var preN = card.evolvesFrom ? getCardNameById(card.evolvesFrom) : null;
        stageLabel = preN ? (card.stageDisplay + ' · ' + preN + '에서') : card.stageDisplay;
      } else if (card.stage === 'stage1') {
        var preName = card.evolvesFrom ? getCardNameById(card.evolvesFrom) : null;
        stageLabel = preName ? ('1진화 · ' + preName + '에서') : '1진화';
      } else {
        stageLabel = '기본';
      }
    } else {
      stageLabel = '트레이너 · ' + kindLabel;
    }

    var html = '<div class="' + classes.join(' ') + '" data-card-id="' + esc(card.id || '') + '" data-rarity="' + rarityKey + '" data-element="' + elKey + '" data-set-no="' + esc(card.setNo || '') + '">';
    html += '<div class="tcg-card-top">';
    html += '<span class="tcg-card-name">' + esc(displayName) + '</span>';
    html += '<span class="tcg-card-el" title="' + esc(elInfo.name) + ' 속성" aria-label="' + esc(elInfo.name) + ' 속성">' + elementIcon(elKey, '1em') + '</span>';
    html += '</div>';
    if (!compact) {
      html += '<div class="tcg-card-stage">' + esc(stageLabel) + '</div>';
    }
    html += '<div class="tcg-card-art">';
    html += renderArtwork(card);
    if (isLocked) html += '<div class="tcg-card-lockmark" aria-hidden="true">?</div>';
    if (opts.badge) {
      var badgeText = opts.badge === true ? 'NEW' : String(opts.badge);
      html += '<span class="tcg-card-badge">' + esc(badgeText) + '</span>';
    }
    if (hasCount && count > 0) {
      html += '<span class="tcg-card-count">x' + count + '</span>';
    }
    if (isMonster) {
      html += '<span class="tcg-card-hp"><i>HP</i><b>' + (isLocked ? '?' : hp) + '</b></span>';
    } else if (!showLevel) {
      html += '<span class="tcg-card-kind">' + kindLabel + '</span>';
    }
    if (showLevel) {
      html += '<span class="tcg-card-level-badge" aria-label="레벨 ' + lv + '">Lv.' + lv + '</span>';
    }
    html += '</div>';

    if (!compact) {
      if (isLocked) {
        html += '<div class="tcg-card-power"><div class="tcg-card-mystery">???</div></div>';
      } else if (isMonster) {
        html += '<div class="tcg-card-power">';
        for (var j = 0; j < attacks.length; j++) {
          var atk = attacks[j];
          html += '<div class="tcg-attack">' +
            '<span class="tcg-attack-cost">' + costHtml(atk.cost) + '</span>' +
            '<span class="tcg-attack-name">' + esc(atk.name) + '</span>' +
            '<span class="tcg-attack-dmg">' + (atk.damage !== null && atk.damage !== undefined ? atk.damage : '') + '</span>' +
            '</div>';
        }
        html += '</div>';
      } else {
        var eff = card.effectText || card.desc || '';
        html += '<div class="tcg-card-power"><div class="tcg-card-effect-text">' + esc(eff) + '</div></div>';
      }
    }

    html += '<div class="tcg-card-foot">';
    html += '<span class="tcg-card-setno">' + esc(card.setNo || '') + '</span>';
    if (isMonster && !compact) {
      if (card.weakness && ELEMENTS[card.weakness]) {
        html += '<span class="tcg-card-weak" title="약점: ' + esc(ELEMENTS[card.weakness].name) + '">약점 ' + elementIcon(card.weakness, '1em') + '</span>';
      }
      if (card.retreat !== null && card.retreat !== undefined) {
        html += '<span class="tcg-card-retreat">후퇴 ' + card.retreat + '</span>';
      }
    }
    html += '<span class="tcg-card-rarity" title="' + esc(rarityName) + ' 등급" aria-label="' + esc(rarityName) + ' 등급">' + esc(raritySymbol) + '</span>';
    html += '</div>';
    html += '</div>';
    return html;
  }

  /* ---- 기본 카드 페이스 CSS (1회 주입, :where 로 낮은 특이도 유지) -------- */
  var CARD_STYLES = [
    ':where(.tcg-card, .tcg-card *){ box-sizing:border-box; }',
    ':where(.tcg-card){',
    '  position:relative; display:flex; flex-direction:column; width:100%;',
    '  aspect-ratio:5 / 7; container-type:inline-size;',
    '  border-radius:12px; overflow:hidden; isolation:isolate;',
    '  background:linear-gradient(165deg,#1c2438 0%,#111827 62%,#0a0f1c 100%);',
    '  border:1.5px solid rgba(255,255,255,.16);',
    '  color:#f8fafc; font-family:"Pretendard",system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;',
    '  box-shadow:0 4px 14px rgba(0,0,0,.4);',
    '  -webkit-user-select:none; user-select:none; -webkit-tap-highlight-color:transparent;',
    '  line-height:1.15; text-align:left; cursor:pointer;',
    '}',
    ':where(.tcg-card.rarity-C){ border-color:#94a3b8; }',
    ':where(.tcg-card.rarity-R){ border-color:#38bdf8; box-shadow:0 4px 14px rgba(56,189,248,.28); }',
    ':where(.tcg-card.rarity-SR){ border-color:#a78bfa; box-shadow:0 4px 16px rgba(167,139,250,.45); }',
    ':where(.tcg-card.rarity-UR), :where(.tcg-card.is-ex){ border-color:#facc15; box-shadow:0 4px 18px rgba(250,204,21,.5); }',
    ':where(.tcg-card.rarity-SR)::before,',
    ':where(.tcg-card.rarity-UR)::before,',
    ':where(.tcg-card.is-ex)::before{',
    '  content:""; position:absolute; inset:0; z-index:3; pointer-events:none; border-radius:inherit;',
    '  background:linear-gradient(115deg, rgba(255,255,255,0) 20%, rgba(255,255,255,.18) 38%, rgba(167,139,250,.20) 48%, rgba(56,189,248,.18) 58%, rgba(250,204,21,.20) 68%, rgba(255,255,255,0) 84%);',
    '  background-size:240% 240%; animation:epCardHolo 5.5s linear infinite; mix-blend-mode:screen;',
    '}',
    '@keyframes epCardHolo{ 0%{ background-position:120% 0%; } 100%{ background-position:-120% 0%; } }',
    ':where(.tcg-card.level-flare){ animation:epCardFlare 2.4s ease-in-out infinite; }',
    '@keyframes epCardFlare{',
    '  0%,100%{ box-shadow:0 0 8px 1px rgba(251,191,36,.5), 0 0 0 1px rgba(251,191,36,.45) inset; }',
    '  50%{ box-shadow:0 0 18px 4px rgba(251,191,36,.85), 0 0 0 1px rgba(251,191,36,.8) inset; }',
    '}',
    ':where(.tcg-card.level-flare)::after{',
    '  content:""; position:absolute; top:-40%; bottom:-40%; left:-60%; width:45%; z-index:3; pointer-events:none;',
    '  background:linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.30), rgba(255,255,255,0));',
    '  transform:rotate(18deg); animation:epCardSheen 3.2s ease-in-out infinite;',
    '}',
    '@keyframes epCardSheen{ 0%,55%{ left:-60%; } 100%{ left:130%; } }',
    ':where(.tcg-card-top){ display:flex; align-items:center; gap:3px; padding:5px 5px 0 6px; }',
    ':where(.tcg-card-name){ flex:1; min-width:0; font-size:11px; font-size:clamp(9px, 10.5cqw, 17px); font-weight:800; letter-spacing:-.2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; color:#f8fafc; }',
    ':where(.tcg-card-el){ flex:none; font-size:11px; font-size:clamp(9px, 10.5cqw, 17px); line-height:1; padding:2px 4px; border-radius:999px; background:rgba(255,255,255,.10); }',
    ':where(.tcg-card-stage){ padding:0 6px; margin-top:1px; font-size:8px; font-size:clamp(6.5px, 7.6cqw, 11px); color:#cbd5e1; opacity:.9; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }',
    ':where(.tcg-card-art){ position:relative; flex:1 1 auto; min-height:0; margin:4px 5px 0; border-radius:7px; overflow:hidden; background:#0b1020; border:1px solid rgba(255,255,255,.10); }',
    ':where(.tcg-card-art > svg), :where(.tcg-card-art > img){ position:absolute; inset:0; width:100%; height:100%; display:block; object-fit:cover; }',
    ':where(.tcg-card-art > img){ background:#0b1020; }',
    ':where(.tcg-card-hp){ position:absolute; right:4px; bottom:4px; display:inline-flex; align-items:baseline; gap:2px; padding:1px 6px; border-radius:999px; background:rgba(8,12,24,.85); border:1px solid rgba(255,255,255,.28); font-weight:900; font-size:11px; font-size:clamp(9px, 10.5cqw, 17px); line-height:1.1; color:#fff; }',
    ':where(.tcg-card-hp i){ font-style:normal; font-size:.58em; color:#fbbf24; letter-spacing:.3px; }',
    ':where(.tcg-card-hp b){ font-weight:900; }',
    ':where(.tcg-card-kind){ position:absolute; left:4px; bottom:4px; padding:1px 5px; border-radius:999px; background:rgba(8,12,24,.85); border:1px solid rgba(255,255,255,.28); font-size:8px; font-size:clamp(6.5px, 7.6cqw, 11px); font-weight:700; color:#e2e8f0; }',
    ':where(.tcg-card-level-badge){ position:absolute; left:4px; bottom:4px; z-index:4; padding:1px 6px; border-radius:999px; background:linear-gradient(135deg,#fde68a,#f59e0b); color:#431407; font-weight:900; font-size:8px; font-size:clamp(7px, 8cqw, 12px); line-height:1.15; box-shadow:0 2px 6px rgba(0,0,0,.4); }',
    ':where(.tcg-card.is-max-level .tcg-card-level-badge){ background:linear-gradient(135deg,#fef08a,#f97316); color:#431407; }',
    ':where(.tcg-card-badge){ position:absolute; left:4px; top:4px; z-index:4; padding:1px 6px; border-radius:999px; background:linear-gradient(135deg,#f43f5e,#fb923c); color:#fff; font-size:8px; font-size:clamp(6.5px, 7.6cqw, 11px); font-weight:900; letter-spacing:.3px; box-shadow:0 2px 5px rgba(0,0,0,.4); }',
    ':where(.tcg-card-count){ position:absolute; right:4px; top:4px; z-index:4; padding:1px 6px; border-radius:999px; background:rgba(8,12,24,.85); border:1px solid rgba(255,255,255,.28); color:#fff; font-size:8px; font-size:clamp(7px, 8cqw, 12px); font-weight:800; }',
    ':where(.tcg-card-lockmark){ position:absolute; inset:0; display:flex; align-items:center; justify-content:center; font-size:30px; font-size:clamp(22px, 30cqw, 52px); font-weight:900; color:rgba(255,255,255,.55); text-shadow:0 2px 10px rgba(0,0,0,.8); z-index:2; pointer-events:none; }',
    ':where(.tcg-card.is-locked .tcg-card-art > svg), :where(.tcg-card.is-locked .tcg-card-art > img){ filter:grayscale(1) brightness(.28) contrast(.9); }',
    ':where(.tcg-card.is-locked .tcg-card-name){ color:#94a3b8; }',
    ':where(.tcg-card.is-locked .tcg-card-hp){ opacity:.7; }',
    ':where(.tcg-card.is-locked){ border-color:rgba(148,163,184,.45); box-shadow:none; }',
    ':where(.tcg-card-power){ padding:3px 5px 0; display:flex; flex-direction:column; gap:2px; }',
    ':where(.tcg-attack){ display:flex; align-items:center; gap:3px; min-width:0; font-size:9px; font-size:clamp(7.5px, 8.6cqw, 13px); }',
    ':where(.tcg-attack-cost){ flex:none; display:inline-flex; gap:0; }',
    ':where(.tcg-cost-orb){ font-size:8px; font-size:clamp(7px, 7.6cqw, 11px); line-height:1; }',
    ':where(.tcg-attack-name){ flex:1; min-width:0; font-weight:700; color:#f1f5f9; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }',
    ':where(.tcg-attack-dmg){ flex:none; font-weight:900; color:#fde68a; font-size:10px; font-size:clamp(8.5px, 9.6cqw, 15px); }',
    ':where(.tcg-card-effect-text){ font-size:8px; font-size:clamp(7px, 8cqw, 12px); color:#cbd5e1; line-height:1.28; display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden; }',
    ':where(.tcg-card-mystery){ font-size:9px; font-size:clamp(8px, 9cqw, 13px); color:#64748b; font-weight:700; letter-spacing:2px; }',
    ':where(.tcg-card-foot){ display:flex; align-items:center; gap:4px; margin-top:auto; padding:3px 6px 4px; font-size:8px; font-size:clamp(6.5px, 7.6cqw, 11px); color:#94a3b8; white-space:nowrap; }',
    ':where(.tcg-card-rarity){ flex:none; min-width:0; overflow:hidden; text-overflow:ellipsis; font-weight:700; letter-spacing:.2px; }',
    ':where(.tcg-card.rarity-C .tcg-card-rarity){ color:#94a3b8; }',
    ':where(.tcg-card.rarity-R .tcg-card-rarity){ color:#38bdf8; }',
    ':where(.tcg-card.rarity-SR .tcg-card-rarity){ color:#c4b5fd; }',
    ':where(.tcg-card.rarity-UR .tcg-card-rarity){ color:#fde047; }',
    ':where(.tcg-card-weak){ flex:none; color:#fda4af; }',
    ':where(.tcg-card-retreat){ flex:none; color:#cbd5e1; }',
    ':where(.tcg-card.is-compact .tcg-card-power){ display:none; }',
    ':where(.tcg-card.is-selected){ outline:2px solid #38bdf8; outline-offset:-2px; box-shadow:0 0 0 3px rgba(56,189,248,.45), 0 6px 18px rgba(56,189,248,.35); }',
    ':where(.tcg-card:active){ transform:scale(.98); }',
    /* ---- 신규 속성(어둠/초능력) 기본 색 토큰 + 포켓 스타일 렌더링 디테일 ---- */
    ':where(.tcg-card.el-dark){ --el-color:#a855f7; --el-soft:rgba(168,85,247,.26); }',
    ':where(.tcg-card.el-psychic){ --el-color:#e879f9; --el-soft:rgba(232,121,249,.26); }',
    '.ep-el-ico{ display:block; flex:none; }',
    '.tcg-card .tcg-card-el{ display:inline-flex; align-items:center; justify-content:center; line-height:1; }',
    '.tcg-card .tcg-card-el .ep-el-ico{ width:1.15em; height:1.15em; }',
    '.tcg-cost-orb{ display:inline-flex; align-items:center; justify-content:center; margin-right:1px; }',
    '.tcg-cost-orb .ep-el-ico{ width:1em; height:1em; }',
    '.tcg-card .tcg-card-hp{ position:absolute; right:4px; bottom:4px; display:inline-flex; align-items:baseline; gap:2px; padding:2px 7px 1px; border-radius:5px; letter-spacing:.2px; }',
    '.tcg-card .tcg-card-hp i{ font-style:normal; font-size:.56em; font-weight:800; color:#fbbf24; letter-spacing:.6px; }',
    '.tcg-card .tcg-card-hp b{ font-weight:900; }',
    '.tcg-card .tcg-card-foot{ display:flex; align-items:center; gap:5px; margin-top:auto; padding:3px 6px 4px; font-size:clamp(6.5px, 7.4cqw, 11px); color:#94a3b8; white-space:nowrap; }',
    '.tcg-card .tcg-card-setno{ flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; font-weight:700; font-variant-numeric:tabular-nums; letter-spacing:.5px; color:#64748b; }',
    '.tcg-card.rarity-C .tcg-card-setno{ color:#94a3b8; }',
    '.tcg-card .tcg-card-rarity{ flex:none; font-weight:800; letter-spacing:.5px; font-size:.95em; line-height:1; }',
    '.tcg-card .tcg-card-weak{ display:inline-flex; align-items:center; gap:2px; }',
    '.tcg-card .tcg-card-weak .ep-el-ico{ width:1em; height:1em; }',
    '.tcg-card .tcg-card-art > svg.tcg-art-fallback{ z-index:0; }',
    '.tcg-card .tcg-card-art > svg.tcg-art-atlas{ width:100%; height:100%; display:block; z-index:1; }',
    '.tcg-card .tcg-card-art > img.tcg-art-img{ z-index:1; }',
    '.tcg-card .tcg-card-art > img.tcg-art-img.is-full-custom{ object-fit:contain; object-position:center center; background:#f7f4eb; }',
    '.tcg-card .tcg-card-art > img.tcg-doong-cut, .tcg-doong-cut{ position:absolute; left:50%; top:46%; transform:translate(-50%,-50%); width:46%; max-width:128px; height:auto; aspect-ratio:1; object-fit:contain; z-index:3; pointer-events:none; filter:saturate(.92) contrast(1.02) drop-shadow(0 2px 6px rgba(0,0,0,.38)); }',
    '.tcg-card.is-locked .tcg-doong-cut{ opacity:0; display:none; }',
    '.tcg-card:not(.is-locked){ border:3px solid #ecc654 !important; box-shadow:inset 0 0 0 1px rgba(255,248,214,.45), 0 4px 12px rgba(0,0,0,.45) !important; }',
    '.tcg-card.is-stage1:not(.is-locked){ border:3px solid #cbd5e1 !important; box-shadow:inset 0 0 0 1px rgba(255,255,255,.55), 0 4px 12px rgba(0,0,0,.45) !important; }',
    '.tcg-card.is-ex:not(.is-locked), .tcg-card.rarity-UR:not(.is-locked){ border:3px solid #f4d268 !important; }',
    '.tcg-card:not(.is-locked) .tcg-card-art{ border:1.5px solid rgba(212,186,110,.72); }',
    '.tcg-card.is-locked .tcg-doong-sticker{ opacity:0; display:none; }'
  ].join('\n');

  function injectStyles() {
    try {
      if (typeof document === 'undefined' || !document || !document.createElement) return;
      if (document.getElementById && document.getElementById('ep-card-face-style')) return;
      var style = document.createElement('style');
      style.id = 'ep-card-face-style';
      style.textContent = CARD_STYLES;
      var host = document.head || document.documentElement;
      if (host && host.appendChild) host.appendChild(style);
    } catch (e) { /* 무시: 스타일 주입 실패해도 기능은 동작 */ }
  }

  /* ==========================================================================
   * 4. 전역 노출
   * ======================================================================== */
  window.GAME_CONFIG = GAME_CONFIG;
  window.CARDS = CARDS;
  window.CardArt = {
    renderArtwork: renderArtwork,
    renderCardHTML: renderCardHTML,
    elementIcon: elementIcon,
    // 편의 유틸 (다른 모듈에서 쓸 수 있음)
    costHtml: costHtml,
    escapeHTML: esc,
    ART_IDS: Object.keys(ART),
    ELEMENT_ICONS: ELEMENT_ICONS
  };

  injectStyles();

})();
