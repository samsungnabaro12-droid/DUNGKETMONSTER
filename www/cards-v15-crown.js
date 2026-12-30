/* ==========================================================================
 *  둥켓몬 카드게임 v1.5 — 골드 크라운 초희귀 5종 (320~324 / 324)
 *   - 등급: CROWN (크라운 · 0.01%)
 *   - 등장 팩:
 *       · 환상의 조화 (allstar): 5종 전부 등장
 *       · 물과 불의 만남 (firewater): 홍련해황둥
 *       · 숲과 번개의 공명 (grasslightning): 뇌림성신둥
 *       · 어둠과 환상의 교차 (darkpsychic): 심연몽환둥
 *       · 강철과 투지의 격돌 (fightmetal): 금강투신둥
 *       · 용과 요정의 서약 (dragonfairy): 성룡선약둥
 * ========================================================================== */
(function () {
  'use strict';

  var CROWN_CARDS = [
    {
      id: 'v15_crown_01',
      dexNo: 320,
      name: '홍련해황둥',
      element: 'fire',
      rarity: 'CROWN',
      kind: 'monster',
      stage: 'basic',
      hp: 230,
      retreatCost: 2,
      weakness: 'lightning',
      isEx: true,
      isCrown: true,
      crownPack: 'firewater',
      image: 'assets/crown/crown_01_firewater.jpg',
      flavor: '불길과 심해의 파도를 동시에 다스리는 황금 크라운의 황제.',
      pocketGimmicks: ['trash', 'boost', 'bench', 'koCounter'],
      attacks: [
        {
          name: '홍련 조석 부스팅',
          cost: 2,
          damage: 90,
          effect: '에너지 1개 붙이기. 트래시에서 불·물 에너지 연계.'
        },
        {
          name: '해황 쌍극 파멸',
          cost: 3,
          damage: 160,
          effect: '상대 에너지 제거. 상대 벤치 전원 20 데미지. 기절 카운터 +1(EX 2점).'
        }
      ]
    },
    {
      id: 'v15_crown_02',
      dexNo: 321,
      name: '뇌림성신둥',
      element: 'grass',
      rarity: 'CROWN',
      kind: 'monster',
      stage: 'basic',
      hp: 220,
      retreatCost: 1,
      weakness: 'fire',
      isEx: true,
      isCrown: true,
      crownPack: 'grasslightning',
      image: 'assets/crown/crown_02_grasslightning.jpg',
      flavor: '신목의 생명력과 황금 뇌우의 북소리가 공명하는 수호신.',
      pocketGimmicks: ['trash', 'boost', 'bench', 'koCounter'],
      attacks: [
        {
          name: '뇌림 성화 충전',
          cost: 1,
          damage: 80,
          effect: '에너지 1개 붙이기. 트래시 카드 1장 연계 회복.'
        },
        {
          name: '천둥숲 대공명',
          cost: 3,
          damage: 150,
          effect: '상대 에너지 제거. 벤치 보호 필드 전개 및 상대 벤치 20 데미지. 기절 카운터 +1(EX 2점).'
        }
      ]
    },
    {
      id: 'v15_crown_03',
      dexNo: 322,
      name: '심연몽환둥',
      element: 'dark',
      rarity: 'CROWN',
      kind: 'monster',
      stage: 'basic',
      hp: 220,
      retreatCost: 1,
      weakness: 'fighting',
      isEx: true,
      isCrown: true,
      crownPack: 'darkpsychic',
      image: 'assets/crown/crown_03_darkpsychic.jpg',
      flavor: '일식과 은하의 거울 너머에서 현실을 뒤트는 초월의 지배자.',
      pocketGimmicks: ['trash', 'boost', 'bench', 'koCounter'],
      attacks: [
        {
          name: '월식 차원 흡수',
          cost: 2,
          damage: 90,
          effect: '에너지 1개 붙이기. 트래시 어둠 카드 연계 강화.'
        },
        {
          name: '몽환 성운 붕괴',
          cost: 3,
          damage: 155,
          effect: '상대 에너지 제거. 상대 벤치 전원 20 데미지. 기절 카운터 +1(EX 2점).'
        }
      ]
    },
    {
      id: 'v15_crown_04',
      dexNo: 323,
      name: '금강투신둥',
      element: 'metal',
      rarity: 'CROWN',
      kind: 'monster',
      stage: 'basic',
      hp: 240,
      retreatCost: 3,
      weakness: 'fire',
      isEx: true,
      isCrown: true,
      crownPack: 'fightmetal',
      image: 'assets/crown/crown_04_fightingmetal.jpg',
      flavor: '무수한 성검의 날개를 두르고 투지의 주먹으로 산을 가르는 전신.',
      pocketGimmicks: ['trash', 'boost', 'bench', 'koCounter'],
      attacks: [
        {
          name: '금강 성검 단련',
          cost: 2,
          damage: 95,
          effect: '에너지 1개 붙이기. 트래시 강철 에너지 연계.'
        },
        {
          name: '투신 천검 격돌',
          cost: 4,
          damage: 170,
          effect: '상대 에너지 제거. 벤치 보호 및 상대 벤치 20 데미지. 기절 카운터 +1(EX 2점).'
        }
      ]
    },
    {
      id: 'v15_crown_05',
      dexNo: 324,
      name: '성룡선약둥',
      element: 'dragon',
      rarity: 'CROWN',
      kind: 'monster',
      stage: 'basic',
      hp: 230,
      retreatCost: 1,
      weakness: 'fairy',
      isEx: true,
      isCrown: true,
      crownPack: 'dragonfairy',
      image: 'assets/crown/crown_05_dragonfairy.jpg',
      flavor: '무지개 요정의 날개와 용의 서약을 품은 천상의 프리즘 지존.',
      pocketGimmicks: ['trash', 'boost', 'bench', 'koCounter'],
      attacks: [
        {
          name: '선약의 프리즘 숨결',
          cost: 2,
          damage: 95,
          effect: '에너지 1개 붙이기. 트래시 연계 치유.'
        },
        {
          name: '천상 무지개 서약',
          cost: 3,
          damage: 165,
          effect: '상대 에너지 제거. 상대 벤치 전원 20 데미지. 기절 카운터 +1(EX 2점).'
        }
      ]
    }
  ];

  // 카드 풀 등록
  if (Array.isArray(window.CARDS)) {
    var existing = {};
    for (var i = 0; i < window.CARDS.length; i++) existing[window.CARDS[i].id] = true;
    for (var j = 0; j < CROWN_CARDS.length; j++) {
      if (!existing[CROWN_CARDS[j].id]) window.CARDS.push(CROWN_CARDS[j]);
    }
  }

  // 카드 팩별 전용 크라운 매핑 공개
  window.CROWN_CARDS = CROWN_CARDS;
  window.CROWN_PACK_MAP = {
    allstar: ['v15_crown_01', 'v15_crown_02', 'v15_crown_03', 'v15_crown_04', 'v15_crown_05'],
    firewater: ['v15_crown_01'],
    grasslightning: ['v15_crown_02'],
    darkpsychic: ['v15_crown_03'],
    fightmetal: ['v15_crown_04'],
    dragonfairy: ['v15_crown_05']
  };

  // 골드 크라운 초호화 카드 프레임 스타일
  function injectCrownStyles() {
    if (document.getElementById('dk-crown-style')) return;
    var css = [
      '.tcg-card.rarity-CROWN:not(.is-locked) {',
      '  border: 3.5px solid #fff2a8 !important;',
      '  background: linear-gradient(155deg, #fff5c0 0%, #e7b53c 28%, #9c6b0e 60%, #ffe684 100%) !important;',
      '  box-shadow: 0 0 0 1.5px #d49a1d, 0 0 18px rgba(255, 224, 102, 0.72), 0 8px 20px rgba(0, 0, 0, 0.52) !important;',
      '}',
      '.tcg-card.rarity-CROWN:not(.is-locked) .tcg-card-art {',
      '  border: 2px solid #fff3b8 !important;',
      '  box-shadow: inset 0 0 14px rgba(255, 232, 130, 0.55) !important;',
      '}',
      '.tcg-card.rarity-CROWN:not(.is-locked) .tcg-card-art > img.tcg-art-img {',
      '  object-fit: cover !important;',
      '  object-position: center top !important;',
      '}',
      '.tcg-card.rarity-CROWN:not(.is-locked)::after {',
      '  content: "";',
      '  position: absolute;',
      '  inset: 0;',
      '  pointer-events: none;',
      '  border-radius: inherit;',
      '  background: linear-gradient(125deg, rgba(255,255,255,0) 20%, rgba(255,246,184,0.32) 45%, rgba(255,182,255,0.22) 55%, rgba(255,255,255,0) 80%);',
      '  mix-blend-mode: screen;',
      '}',
      'html.dk-lite .tcg-card.rarity-CROWN:not(.is-locked)::after { display: none; }'
    ].join('\n');
    var st = document.createElement('style');
    st.id = 'dk-crown-style';
    st.textContent = css;
    document.head.appendChild(st);
  }

  injectCrownStyles();
})();
