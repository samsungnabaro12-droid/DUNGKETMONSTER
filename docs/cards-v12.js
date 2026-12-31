/* 둥켓몬 카드 게임 v1.2 — 신규 5속성 100종 확장팩 (120/219 ~ 219/219) */
(function () {
  'use strict';
  if (!Array.isArray(window.CARDS)) return;
  var NEW_100 = [
  {
    "id": "v12_fight_01",
    "name": "돌주먹둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "C",
    "setNo": "120/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "psychic",
    "attacks": [
      {
        "name": "둥 잽",
        "cost": [
          "fighting"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "돌진 어퍼",
        "cost": [
          "fighting",
          "fighting"
        ],
        "damage": 40,
        "effect": "코인 +20"
      }
    ],
    "effectText": "코인 +20",
    "effectId": null,
    "image": null,
    "atlas": [
      "fight_a.jpg",
      0,
      0
    ],
    "artSeed": 2120,
    "desc": "v1.2 확장팩에서 합류한 돌주먹둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fight_02",
    "name": "바위권사둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "C",
    "setNo": "121/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": "psychic",
    "attacks": [
      {
        "name": "바위 펀치",
        "cost": [
          "fighting"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "연속 정권",
        "cost": [
          "fighting",
          "fighting"
        ],
        "damage": 40,
        "effect": "반동 10"
      }
    ],
    "effectText": "반동 10",
    "effectId": null,
    "image": null,
    "atlas": [
      "fight_a.jpg",
      1,
      0
    ],
    "artSeed": 2121,
    "desc": "v1.2 확장팩에서 합류한 바위권사둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fight_03",
    "name": "복서둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "C",
    "setNo": "122/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
    "retreat": 1,
    "weakness": "psychic",
    "attacks": [
      {
        "name": "모래 던지기",
        "cost": [
          "fighting"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "강타 킥",
        "cost": [
          "fighting",
          "fighting"
        ],
        "damage": 40,
        "effect": null
      }
    ],
    "effectText": "",
    "effectId": null,
    "image": null,
    "atlas": [
      "fight_a.jpg",
      0,
      1
    ],
    "artSeed": 2122,
    "desc": "v1.2 확장팩에서 합류한 복서둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fight_04",
    "name": "도장둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "C",
    "setNo": "123/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "psychic",
    "attacks": [
      {
        "name": "기합 찌르기",
        "cost": [
          "fighting"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "회전 돌려차기",
        "cost": [
          "fighting",
          "fighting"
        ],
        "damage": 40,
        "effect": "마비 확률"
      }
    ],
    "effectText": "마비 확률",
    "effectId": null,
    "image": null,
    "atlas": [
      "fight_a.jpg",
      1,
      1
    ],
    "artSeed": 2123,
    "desc": "v1.2 확장팩에서 합류한 도장둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fight_05",
    "name": "씨름둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "C",
    "setNo": "124/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": "psychic",
    "attacks": [
      {
        "name": "들배지기",
        "cost": [
          "fighting"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "밀어치기",
        "cost": [
          "fighting",
          "fighting"
        ],
        "damage": 40,
        "effect": "벤치 10"
      }
    ],
    "effectText": "벤치 10",
    "effectId": null,
    "image": null,
    "atlas": [
      "fight_b.jpg",
      0,
      0
    ],
    "artSeed": 2124,
    "desc": "v1.2 확장팩에서 합류한 씨름둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fight_06",
    "name": "태권둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "C",
    "setNo": "125/219",
    "stage": "stage1",
    "evolvesFrom": "v12_fight_05",
    "isEx": false,
    "hp": 80,
    "retreat": 1,
    "weakness": "psychic",
    "attacks": [
      {
        "name": "가로막기",
        "cost": [
          "fighting"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "이단 옆차기",
        "cost": [
          "fighting",
          "fighting"
        ],
        "damage": 40,
        "effect": null
      }
    ],
    "effectText": "",
    "effectId": null,
    "image": null,
    "atlas": [
      "fight_b.jpg",
      1,
      0
    ],
    "artSeed": 2125,
    "desc": "v1.2 확장팩에서 합류한 태권둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fight_07",
    "name": "모래권둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "C",
    "setNo": "126/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "psychic",
    "attacks": [
      {
        "name": "암반 부수기",
        "cost": [
          "fighting"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "샌드 어택",
        "cost": [
          "fighting",
          "fighting"
        ],
        "damage": 40,
        "effect": "혼란 확률"
      }
    ],
    "effectText": "혼란 확률",
    "effectId": null,
    "image": null,
    "atlas": [
      "fight_b.jpg",
      0,
      1
    ],
    "artSeed": 2126,
    "desc": "v1.2 확장팩에서 합류한 모래권둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fight_08",
    "name": "협곡둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "C",
    "setNo": "127/219",
    "stage": "stage1",
    "evolvesFrom": "v12_fight_07",
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": "psychic",
    "attacks": [
      {
        "name": "협곡 박치기",
        "cost": [
          "fighting"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "어퍼컷",
        "cost": [
          "fighting",
          "fighting"
        ],
        "damage": 40,
        "effect": "코인 +30"
      }
    ],
    "effectText": "코인 +30",
    "effectId": null,
    "image": null,
    "atlas": [
      "fight_b.jpg",
      1,
      1
    ],
    "artSeed": 2127,
    "desc": "v1.2 확장팩에서 합류한 협곡둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fight_09",
    "name": "화강암둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "R",
    "setNo": "128/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 110,
    "retreat": 1,
    "weakness": "psychic",
    "attacks": [
      {
        "name": "석권",
        "cost": [
          "fighting"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "화강암 크래시",
        "cost": [
          "fighting",
          "colorless"
        ],
        "damage": 60,
        "effect": "코인 +20"
      }
    ],
    "effectText": "코인 +20",
    "effectId": null,
    "image": null,
    "atlas": [
      "fight_c.jpg",
      0,
      0
    ],
    "artSeed": 2128,
    "desc": "v1.2 확장팩에서 합류한 화강암둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fight_10",
    "name": "철산둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "R",
    "setNo": "129/219",
    "stage": "stage1",
    "evolvesFrom": "v12_fight_09",
    "isEx": false,
    "hp": 120,
    "retreat": 1,
    "weakness": "psychic",
    "attacks": [
      {
        "name": "산울림",
        "cost": [
          "fighting"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "철산고",
        "cost": [
          "fighting",
          "colorless"
        ],
        "damage": 60,
        "effect": "반동 10"
      }
    ],
    "effectText": "반동 10",
    "effectId": null,
    "image": null,
    "atlas": [
      "fight_c.jpg",
      1,
      0
    ],
    "artSeed": 2129,
    "desc": "v1.2 확장팩에서 합류한 철산둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fight_11",
    "name": "권풍둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "R",
    "setNo": "130/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
    "retreat": 1,
    "weakness": "psychic",
    "attacks": [
      {
        "name": "권풍파",
        "cost": [
          "fighting"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "질풍 연타",
        "cost": [
          "fighting",
          "colorless"
        ],
        "damage": 60,
        "effect": null
      }
    ],
    "effectText": "",
    "effectId": null,
    "image": null,
    "atlas": [
      "fight_c.jpg",
      0,
      1
    ],
    "artSeed": 2130,
    "desc": "v1.2 확장팩에서 합류한 권풍둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fight_12",
    "name": "맹호둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "R",
    "setNo": "131/219",
    "stage": "stage1",
    "evolvesFrom": "v12_fight_11",
    "isEx": false,
    "hp": 90,
    "retreat": 1,
    "weakness": "psychic",
    "attacks": [
      {
        "name": "호랑이 발톱",
        "cost": [
          "fighting"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "맹호 난무",
        "cost": [
          "fighting",
          "colorless"
        ],
        "damage": 60,
        "effect": "마비 확률"
      }
    ],
    "effectText": "마비 확률",
    "effectId": null,
    "image": null,
    "atlas": [
      "fight_c.jpg",
      1,
      1
    ],
    "artSeed": 2131,
    "desc": "v1.2 확장팩에서 합류한 맹호둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fight_13",
    "name": "투혼둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "R",
    "setNo": "132/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 100,
    "retreat": 1,
    "weakness": "psychic",
    "attacks": [
      {
        "name": "투혼 폭발",
        "cost": [
          "fighting"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "라이징 피스트",
        "cost": [
          "fighting",
          "colorless"
        ],
        "damage": 60,
        "effect": "벤치 10"
      }
    ],
    "effectText": "벤치 10",
    "effectId": null,
    "image": null,
    "atlas": [
      "fight_d.jpg",
      0,
      0
    ],
    "artSeed": 2132,
    "desc": "v1.2 확장팩에서 합류한 투혼둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fight_14",
    "name": "적암둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "R",
    "setNo": "133/219",
    "stage": "stage1",
    "evolvesFrom": "v12_fight_13",
    "isEx": false,
    "hp": 110,
    "retreat": 1,
    "weakness": "psychic",
    "attacks": [
      {
        "name": "적암 분쇄",
        "cost": [
          "fighting"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "바위 떨구기",
        "cost": [
          "fighting",
          "colorless"
        ],
        "damage": 60,
        "effect": null
      }
    ],
    "effectText": "",
    "effectId": null,
    "image": null,
    "atlas": [
      "fight_d.jpg",
      1,
      0
    ],
    "artSeed": 2133,
    "desc": "v1.2 확장팩에서 합류한 적암둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fight_15",
    "name": "거력둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "R",
    "setNo": "134/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 120,
    "retreat": 1,
    "weakness": "psychic",
    "attacks": [
      {
        "name": "괴력 던지기",
        "cost": [
          "fighting"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "대지 강타",
        "cost": [
          "fighting",
          "colorless"
        ],
        "damage": 60,
        "effect": "혼란 확률"
      }
    ],
    "effectText": "혼란 확률",
    "effectId": null,
    "image": null,
    "atlas": [
      "fight_d.jpg",
      0,
      1
    ],
    "artSeed": 2134,
    "desc": "v1.2 확장팩에서 합류한 거력둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fight_16",
    "name": "불굴둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "SR",
    "setNo": "135/219",
    "stage": "stage1",
    "evolvesFrom": "v12_fight_15",
    "isEx": false,
    "hp": 130,
    "retreat": 2,
    "weakness": "psychic",
    "attacks": [
      {
        "name": "불굴의 주먹",
        "cost": [
          "fighting"
        ],
        "damage": 30,
        "effect": null
      },
      {
        "name": "철벽 반격",
        "cost": [
          "fighting",
          "colorless"
        ],
        "damage": 80,
        "effect": "코인 +30"
      }
    ],
    "effectText": "코인 +30",
    "effectId": null,
    "image": null,
    "atlas": [
      "fight_d.jpg",
      1,
      1
    ],
    "artSeed": 2135,
    "desc": "v1.2 확장팩에서 합류한 불굴둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fight_17",
    "name": "격돌둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "SR",
    "setNo": "136/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 140,
    "retreat": 2,
    "weakness": "psychic",
    "attacks": [
      {
        "name": "전진 격돌",
        "cost": [
          "fighting"
        ],
        "damage": 30,
        "effect": null
      },
      {
        "name": "헤비 임팩트",
        "cost": [
          "fighting",
          "colorless"
        ],
        "damage": 80,
        "effect": "코인 +20"
      }
    ],
    "effectText": "코인 +20",
    "effectId": null,
    "image": null,
    "atlas": [
      "fight_e.jpg",
      0,
      0
    ],
    "artSeed": 2136,
    "desc": "v1.2 확장팩에서 합류한 격돌둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fight_18",
    "name": "승룡둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "SR",
    "setNo": "137/219",
    "stage": "stage1",
    "evolvesFrom": "v12_fight_17",
    "isEx": false,
    "hp": 150,
    "retreat": 2,
    "weakness": "psychic",
    "attacks": [
      {
        "name": "승룡권",
        "cost": [
          "fighting"
        ],
        "damage": 30,
        "effect": null
      },
      {
        "name": "하늘 부수기",
        "cost": [
          "fighting",
          "colorless"
        ],
        "damage": 80,
        "effect": "반동 10"
      }
    ],
    "effectText": "반동 10",
    "effectId": null,
    "image": null,
    "atlas": [
      "fight_e.jpg",
      1,
      0
    ],
    "artSeed": 2137,
    "desc": "v1.2 확장팩에서 합류한 승룡둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fight_19",
    "name": "파산둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "SR",
    "setNo": "138/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 160,
    "retreat": 2,
    "weakness": "psychic",
    "attacks": [
      {
        "name": "파산 일격",
        "cost": [
          "fighting"
        ],
        "damage": 30,
        "effect": null
      },
      {
        "name": "산맥 붕괴",
        "cost": [
          "fighting",
          "colorless"
        ],
        "damage": 80,
        "effect": null
      }
    ],
    "effectText": "",
    "effectId": null,
    "image": null,
    "atlas": [
      "fight_e.jpg",
      0,
      1
    ],
    "artSeed": 2138,
    "desc": "v1.2 확장팩에서 합류한 파산둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fight_20",
    "name": "투신 둥렉스 EX",
    "kind": "monster",
    "element": "fighting",
    "rarity": "UR",
    "setNo": "139/219",
    "stage": "stage1",
    "evolvesFrom": "v12_fight_19",
    "isEx": true,
    "hp": 190,
    "retreat": 2,
    "weakness": "psychic",
    "attacks": [
      {
        "name": "투신 난타",
        "cost": [
          "fighting"
        ],
        "damage": 50,
        "effect": null
      },
      {
        "name": "파이널 그랜드 피스트",
        "cost": [
          "fighting",
          "fighting",
          "colorless"
        ],
        "damage": 130,
        "effect": "마비 확률"
      }
    ],
    "effectText": "마비 확률",
    "effectId": null,
    "image": null,
    "atlas": [
      "fight_e.jpg",
      1,
      1
    ],
    "artSeed": 2139,
    "desc": "v1.2 확장팩에서 합류한 투신 둥렉스 EX! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_metal_01",
    "name": "강철둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "C",
    "setNo": "140/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "fire",
    "attacks": [
      {
        "name": "철판 박치기",
        "cost": [
          "metal"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "볼트 샷",
        "cost": [
          "metal",
          "metal"
        ],
        "damage": 40,
        "effect": "피해 -10 방어"
      }
    ],
    "effectText": "피해 -10 방어",
    "effectId": null,
    "image": null,
    "atlas": [
      "metal_a.jpg",
      0,
      0
    ],
    "artSeed": 2140,
    "desc": "v1.2 확장팩에서 합류한 강철둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_metal_02",
    "name": "톱니둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "C",
    "setNo": "141/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": "fire",
    "attacks": [
      {
        "name": "톱니 회전",
        "cost": [
          "metal"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "스팀 커터",
        "cost": [
          "metal",
          "metal"
        ],
        "damage": 40,
        "effect": "코인 +20"
      }
    ],
    "effectText": "코인 +20",
    "effectId": null,
    "image": null,
    "atlas": [
      "metal_a.jpg",
      1,
      0
    ],
    "artSeed": 2141,
    "desc": "v1.2 확장팩에서 합류한 톱니둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_metal_03",
    "name": "철갑둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "C",
    "setNo": "142/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
    "retreat": 1,
    "weakness": "fire",
    "attacks": [
      {
        "name": "방패 돌진",
        "cost": [
          "metal"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "헤비 가드",
        "cost": [
          "metal",
          "metal"
        ],
        "damage": 40,
        "effect": "에너지 -1"
      }
    ],
    "effectText": "에너지 -1",
    "effectId": null,
    "image": null,
    "atlas": [
      "metal_a.jpg",
      0,
      1
    ],
    "artSeed": 2142,
    "desc": "v1.2 확장팩에서 합류한 철갑둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_metal_04",
    "name": "방패둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "C",
    "setNo": "143/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "fire",
    "attacks": [
      {
        "name": "철벽 막기",
        "cost": [
          "metal"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "카운터 배시",
        "cost": [
          "metal",
          "metal"
        ],
        "damage": 40,
        "effect": null
      }
    ],
    "effectText": "",
    "effectId": null,
    "image": null,
    "atlas": [
      "metal_a.jpg",
      1,
      1
    ],
    "artSeed": 2143,
    "desc": "v1.2 확장팩에서 합류한 방패둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_metal_05",
    "name": "크롬둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "C",
    "setNo": "144/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": "fire",
    "attacks": [
      {
        "name": "크롬 슬래시",
        "cost": [
          "metal"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "광택 반사",
        "cost": [
          "metal",
          "metal"
        ],
        "damage": 40,
        "effect": "반동 10"
      }
    ],
    "effectText": "반동 10",
    "effectId": null,
    "image": null,
    "atlas": [
      "metal_b.jpg",
      0,
      0
    ],
    "artSeed": 2144,
    "desc": "v1.2 확장팩에서 합류한 크롬둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_metal_06",
    "name": "티탄둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "C",
    "setNo": "145/219",
    "stage": "stage1",
    "evolvesFrom": "v12_metal_05",
    "isEx": false,
    "hp": 80,
    "retreat": 1,
    "weakness": "fire",
    "attacks": [
      {
        "name": "티탄 엣지",
        "cost": [
          "metal"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "메탈 브레이크",
        "cost": [
          "metal",
          "metal"
        ],
        "damage": 40,
        "effect": "벤치 10"
      }
    ],
    "effectText": "벤치 10",
    "effectId": null,
    "image": null,
    "atlas": [
      "metal_b.jpg",
      1,
      0
    ],
    "artSeed": 2145,
    "desc": "v1.2 확장팩에서 합류한 티탄둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_metal_07",
    "name": "은빛둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "C",
    "setNo": "146/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "fire",
    "attacks": [
      {
        "name": "은빛 베기",
        "cost": [
          "metal"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "스틸 스트라이크",
        "cost": [
          "metal",
          "metal"
        ],
        "damage": 40,
        "effect": null
      }
    ],
    "effectText": "",
    "effectId": null,
    "image": null,
    "atlas": [
      "metal_b.jpg",
      0,
      1
    ],
    "artSeed": 2146,
    "desc": "v1.2 확장팩에서 합류한 은빛둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_metal_08",
    "name": "코발트둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "C",
    "setNo": "147/219",
    "stage": "stage1",
    "evolvesFrom": "v12_metal_07",
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": "fire",
    "attacks": [
      {
        "name": "코발트 빔",
        "cost": [
          "metal"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "자기 펄스",
        "cost": [
          "metal",
          "metal"
        ],
        "damage": 40,
        "effect": "드로우 1"
      }
    ],
    "effectText": "드로우 1",
    "effectId": null,
    "image": null,
    "atlas": [
      "metal_b.jpg",
      1,
      1
    ],
    "artSeed": 2147,
    "desc": "v1.2 확장팩에서 합류한 코발트둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_metal_09",
    "name": "중장갑둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "R",
    "setNo": "148/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 110,
    "retreat": 1,
    "weakness": "fire",
    "attacks": [
      {
        "name": "중장갑 프레스",
        "cost": [
          "metal"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "강철 압착",
        "cost": [
          "metal",
          "colorless"
        ],
        "damage": 60,
        "effect": "피해 -10 방어"
      }
    ],
    "effectText": "피해 -10 방어",
    "effectId": null,
    "image": null,
    "atlas": [
      "metal_c.jpg",
      0,
      0
    ],
    "artSeed": 2148,
    "desc": "v1.2 확장팩에서 합류한 중장갑둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_metal_10",
    "name": "기어둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "R",
    "setNo": "149/219",
    "stage": "stage1",
    "evolvesFrom": "v12_metal_09",
    "isEx": false,
    "hp": 120,
    "retreat": 1,
    "weakness": "fire",
    "attacks": [
      {
        "name": "기어 록",
        "cost": [
          "metal"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "고속 맞물림",
        "cost": [
          "metal",
          "colorless"
        ],
        "damage": 60,
        "effect": "코인 +20"
      }
    ],
    "effectText": "코인 +20",
    "effectId": null,
    "image": null,
    "atlas": [
      "metal_c.jpg",
      1,
      0
    ],
    "artSeed": 2149,
    "desc": "v1.2 확장팩에서 합류한 기어둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_metal_11",
    "name": "강철검둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "R",
    "setNo": "150/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
    "retreat": 1,
    "weakness": "fire",
    "attacks": [
      {
        "name": "강철 일섬",
        "cost": [
          "metal"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "쌍검 베기",
        "cost": [
          "metal",
          "colorless"
        ],
        "damage": 60,
        "effect": "에너지 -1"
      }
    ],
    "effectText": "에너지 -1",
    "effectId": null,
    "image": null,
    "atlas": [
      "metal_c.jpg",
      0,
      1
    ],
    "artSeed": 2150,
    "desc": "v1.2 확장팩에서 합류한 강철검둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_metal_12",
    "name": "철늑대둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "R",
    "setNo": "151/219",
    "stage": "stage1",
    "evolvesFrom": "v12_metal_11",
    "isEx": false,
    "hp": 90,
    "retreat": 1,
    "weakness": "fire",
    "attacks": [
      {
        "name": "강철 송곳니",
        "cost": [
          "metal"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "아연 하울링",
        "cost": [
          "metal",
          "colorless"
        ],
        "damage": 60,
        "effect": null
      }
    ],
    "effectText": "",
    "effectId": null,
    "image": null,
    "atlas": [
      "metal_c.jpg",
      1,
      1
    ],
    "artSeed": 2151,
    "desc": "v1.2 확장팩에서 합류한 철늑대둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_metal_13",
    "name": "시계둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "R",
    "setNo": "152/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 100,
    "retreat": 1,
    "weakness": "fire",
    "attacks": [
      {
        "name": "태엽 감기",
        "cost": [
          "metal"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "정밀 타격",
        "cost": [
          "metal",
          "colorless"
        ],
        "damage": 60,
        "effect": "반동 10"
      }
    ],
    "effectText": "반동 10",
    "effectId": null,
    "image": null,
    "atlas": [
      "metal_d.jpg",
      0,
      0
    ],
    "artSeed": 2152,
    "desc": "v1.2 확장팩에서 합류한 시계둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_metal_14",
    "name": "드론둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "R",
    "setNo": "153/219",
    "stage": "stage1",
    "evolvesFrom": "v12_metal_13",
    "isEx": false,
    "hp": 110,
    "retreat": 1,
    "weakness": "fire",
    "attacks": [
      {
        "name": "레이저 스캔",
        "cost": [
          "metal"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "호밍 샷",
        "cost": [
          "metal",
          "colorless"
        ],
        "damage": 60,
        "effect": "벤치 10"
      }
    ],
    "effectText": "벤치 10",
    "effectId": null,
    "image": null,
    "atlas": [
      "metal_d.jpg",
      1,
      0
    ],
    "artSeed": 2153,
    "desc": "v1.2 확장팩에서 합류한 드론둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_metal_15",
    "name": "포탑둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "R",
    "setNo": "154/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 120,
    "retreat": 1,
    "weakness": "fire",
    "attacks": [
      {
        "name": "철탄 발사",
        "cost": [
          "metal"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "캐논 볼리",
        "cost": [
          "metal",
          "colorless"
        ],
        "damage": 60,
        "effect": null
      }
    ],
    "effectText": "",
    "effectId": null,
    "image": null,
    "atlas": [
      "metal_d.jpg",
      0,
      1
    ],
    "artSeed": 2154,
    "desc": "v1.2 확장팩에서 합류한 포탑둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_metal_16",
    "name": "합금둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "SR",
    "setNo": "155/219",
    "stage": "stage1",
    "evolvesFrom": "v12_metal_15",
    "isEx": false,
    "hp": 130,
    "retreat": 2,
    "weakness": "fire",
    "attacks": [
      {
        "name": "초합금 충돌",
        "cost": [
          "metal"
        ],
        "damage": 30,
        "effect": null
      },
      {
        "name": "압축 충격",
        "cost": [
          "metal",
          "colorless"
        ],
        "damage": 80,
        "effect": "드로우 1"
      }
    ],
    "effectText": "드로우 1",
    "effectId": null,
    "image": null,
    "atlas": [
      "metal_d.jpg",
      1,
      1
    ],
    "artSeed": 2155,
    "desc": "v1.2 확장팩에서 합류한 합금둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_metal_17",
    "name": "백금둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "SR",
    "setNo": "156/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 140,
    "retreat": 2,
    "weakness": "fire",
    "attacks": [
      {
        "name": "백금 광선",
        "cost": [
          "metal"
        ],
        "damage": 30,
        "effect": null
      },
      {
        "name": "눈부신 반사",
        "cost": [
          "metal",
          "colorless"
        ],
        "damage": 80,
        "effect": "피해 -10 방어"
      }
    ],
    "effectText": "피해 -10 방어",
    "effectId": null,
    "image": null,
    "atlas": [
      "metal_e.jpg",
      0,
      0
    ],
    "artSeed": 2156,
    "desc": "v1.2 확장팩에서 합류한 백금둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_metal_18",
    "name": "요새둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "SR",
    "setNo": "157/219",
    "stage": "stage1",
    "evolvesFrom": "v12_metal_17",
    "isEx": false,
    "hp": 150,
    "retreat": 2,
    "weakness": "fire",
    "attacks": [
      {
        "name": "성벽 붕괴",
        "cost": [
          "metal"
        ],
        "damage": 30,
        "effect": null
      },
      {
        "name": "요새 포격",
        "cost": [
          "metal",
          "colorless"
        ],
        "damage": 80,
        "effect": "코인 +20"
      }
    ],
    "effectText": "코인 +20",
    "effectId": null,
    "image": null,
    "atlas": [
      "metal_e.jpg",
      1,
      0
    ],
    "artSeed": 2157,
    "desc": "v1.2 확장팩에서 합류한 요새둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_metal_19",
    "name": "메카둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "SR",
    "setNo": "158/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 160,
    "retreat": 2,
    "weakness": "fire",
    "attacks": [
      {
        "name": "메카 펀치",
        "cost": [
          "metal"
        ],
        "damage": 30,
        "effect": null
      },
      {
        "name": "오버드라이브",
        "cost": [
          "metal",
          "colorless"
        ],
        "damage": 80,
        "effect": "에너지 -1"
      }
    ],
    "effectText": "에너지 -1",
    "effectId": null,
    "image": null,
    "atlas": [
      "metal_e.jpg",
      0,
      1
    ],
    "artSeed": 2158,
    "desc": "v1.2 확장팩에서 합류한 메카둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_metal_20",
    "name": "아이언 둥노바 EX",
    "kind": "monster",
    "element": "metal",
    "rarity": "UR",
    "setNo": "159/219",
    "stage": "stage1",
    "evolvesFrom": "v12_metal_19",
    "isEx": true,
    "hp": 190,
    "retreat": 2,
    "weakness": "fire",
    "attacks": [
      {
        "name": "아이언 스톰",
        "cost": [
          "metal"
        ],
        "damage": 50,
        "effect": null
      },
      {
        "name": "오메가 스틸 브레이커",
        "cost": [
          "metal",
          "metal",
          "colorless"
        ],
        "damage": 130,
        "effect": null
      }
    ],
    "effectText": "",
    "effectId": null,
    "image": null,
    "atlas": [
      "metal_e.jpg",
      1,
      1
    ],
    "artSeed": 2159,
    "desc": "v1.2 확장팩에서 합류한 아이언 둥노바 EX! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_dragon_01",
    "name": "아기용둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "C",
    "setNo": "160/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "fairy",
    "attacks": [
      {
        "name": "용의 발톱",
        "cost": [
          "dragon"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "불씨 숨결",
        "cost": [
          "dragon",
          "dragon"
        ],
        "damage": 40,
        "effect": "에너지 -1"
      }
    ],
    "effectText": "에너지 -1",
    "effectId": null,
    "image": null,
    "atlas": [
      "dragon_a.jpg",
      0,
      0
    ],
    "artSeed": 2160,
    "desc": "v1.2 확장팩에서 합류한 아기용둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_dragon_02",
    "name": "비늘둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "C",
    "setNo": "161/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": "fairy",
    "attacks": [
      {
        "name": "비늘 튕기기",
        "cost": [
          "dragon"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "테일 휩",
        "cost": [
          "dragon",
          "dragon"
        ],
        "damage": 40,
        "effect": "코인 +30"
      }
    ],
    "effectText": "코인 +30",
    "effectId": null,
    "image": null,
    "atlas": [
      "dragon_a.jpg",
      1,
      0
    ],
    "artSeed": 2161,
    "desc": "v1.2 확장팩에서 합류한 비늘둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_dragon_03",
    "name": "하늘용둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "C",
    "setNo": "162/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
    "retreat": 1,
    "weakness": "fairy",
    "attacks": [
      {
        "name": "구름 가르기",
        "cost": [
          "dragon"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "윈드 브레스",
        "cost": [
          "dragon",
          "dragon"
        ],
        "damage": 40,
        "effect": "벤치 20"
      }
    ],
    "effectText": "벤치 20",
    "effectId": null,
    "image": null,
    "atlas": [
      "dragon_a.jpg",
      0,
      1
    ],
    "artSeed": 2162,
    "desc": "v1.2 확장팩에서 합류한 하늘용둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_dragon_04",
    "name": "성운용둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "C",
    "setNo": "163/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "fairy",
    "attacks": [
      {
        "name": "성운 광채",
        "cost": [
          "dragon"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "스타 테일",
        "cost": [
          "dragon",
          "dragon"
        ],
        "damage": 40,
        "effect": "화상 확률"
      }
    ],
    "effectText": "화상 확률",
    "effectId": null,
    "image": null,
    "atlas": [
      "dragon_a.jpg",
      1,
      1
    ],
    "artSeed": 2163,
    "desc": "v1.2 확장팩에서 합류한 성운용둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_dragon_05",
    "name": "유성용둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "C",
    "setNo": "164/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": "fairy",
    "attacks": [
      {
        "name": "유성 낙하",
        "cost": [
          "dragon"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "메테오 클로",
        "cost": [
          "dragon",
          "dragon"
        ],
        "damage": 40,
        "effect": "반동 20"
      }
    ],
    "effectText": "반동 20",
    "effectId": null,
    "image": null,
    "atlas": [
      "dragon_b.jpg",
      0,
      0
    ],
    "artSeed": 2164,
    "desc": "v1.2 확장팩에서 합류한 유성용둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_dragon_06",
    "name": "히드라둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "C",
    "setNo": "165/219",
    "stage": "stage1",
    "evolvesFrom": "v12_dragon_05",
    "isEx": false,
    "hp": 80,
    "retreat": 1,
    "weakness": "fairy",
    "attacks": [
      {
        "name": "빙하 숨결",
        "cost": [
          "dragon"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "프로스트 팽",
        "cost": [
          "dragon",
          "dragon"
        ],
        "damage": 40,
        "effect": null
      }
    ],
    "effectText": "",
    "effectId": null,
    "image": null,
    "atlas": [
      "dragon_b.jpg",
      1,
      0
    ],
    "artSeed": 2165,
    "desc": "v1.2 확장팩에서 합류한 히드라둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_dragon_07",
    "name": "흑요용둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "C",
    "setNo": "166/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "fairy",
    "attacks": [
      {
        "name": "흑요 강타",
        "cost": [
          "dragon"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "다크 브레스",
        "cost": [
          "dragon",
          "dragon"
        ],
        "damage": 40,
        "effect": "흡혈 +20"
      }
    ],
    "effectText": "흡혈 +20",
    "effectId": null,
    "image": null,
    "atlas": [
      "dragon_b.jpg",
      0,
      1
    ],
    "artSeed": 2166,
    "desc": "v1.2 확장팩에서 합류한 흑요용둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_dragon_08",
    "name": "에메랄드둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "C",
    "setNo": "167/219",
    "stage": "stage1",
    "evolvesFrom": "v12_dragon_07",
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": "fairy",
    "attacks": [
      {
        "name": "에메랄드 빔",
        "cost": [
          "dragon"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "녹빛 돌풍",
        "cost": [
          "dragon",
          "dragon"
        ],
        "damage": 40,
        "effect": "코인 +20"
      }
    ],
    "effectText": "코인 +20",
    "effectId": null,
    "image": null,
    "atlas": [
      "dragon_b.jpg",
      1,
      1
    ],
    "artSeed": 2167,
    "desc": "v1.2 확장팩에서 합류한 에메랄드둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_dragon_09",
    "name": "황금용둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "R",
    "setNo": "168/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 110,
    "retreat": 1,
    "weakness": "fairy",
    "attacks": [
      {
        "name": "황금 포효",
        "cost": [
          "dragon"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "선샤인 클로",
        "cost": [
          "dragon",
          "colorless"
        ],
        "damage": 60,
        "effect": "에너지 -1"
      }
    ],
    "effectText": "에너지 -1",
    "effectId": null,
    "image": null,
    "atlas": [
      "dragon_c.jpg",
      0,
      0
    ],
    "artSeed": 2168,
    "desc": "v1.2 확장팩에서 합류한 황금용둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_dragon_10",
    "name": "천둥용둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "R",
    "setNo": "169/219",
    "stage": "stage1",
    "evolvesFrom": "v12_dragon_09",
    "isEx": false,
    "hp": 120,
    "retreat": 1,
    "weakness": "fairy",
    "attacks": [
      {
        "name": "천둥 날개",
        "cost": [
          "dragon"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "볼트 브레스",
        "cost": [
          "dragon",
          "colorless"
        ],
        "damage": 60,
        "effect": "코인 +30"
      }
    ],
    "effectText": "코인 +30",
    "effectId": null,
    "image": null,
    "atlas": [
      "dragon_c.jpg",
      1,
      0
    ],
    "artSeed": 2169,
    "desc": "v1.2 확장팩에서 합류한 천둥용둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_dragon_11",
    "name": "고대용둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "R",
    "setNo": "170/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
    "retreat": 1,
    "weakness": "fairy",
    "attacks": [
      {
        "name": "고대의 힘",
        "cost": [
          "dragon"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "에인션트 로어",
        "cost": [
          "dragon",
          "colorless"
        ],
        "damage": 60,
        "effect": "벤치 20"
      }
    ],
    "effectText": "벤치 20",
    "effectId": null,
    "image": null,
    "atlas": [
      "dragon_c.jpg",
      0,
      1
    ],
    "artSeed": 2170,
    "desc": "v1.2 확장팩에서 합류한 고대용둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_dragon_12",
    "name": "혜성용둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "R",
    "setNo": "171/219",
    "stage": "stage1",
    "evolvesFrom": "v12_dragon_11",
    "isEx": false,
    "hp": 90,
    "retreat": 1,
    "weakness": "fairy",
    "attacks": [
      {
        "name": "혜성 돌진",
        "cost": [
          "dragon"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "꼬리 폭발",
        "cost": [
          "dragon",
          "colorless"
        ],
        "damage": 60,
        "effect": "화상 확률"
      }
    ],
    "effectText": "화상 확률",
    "effectId": null,
    "image": null,
    "atlas": [
      "dragon_c.jpg",
      1,
      1
    ],
    "artSeed": 2171,
    "desc": "v1.2 확장팩에서 합류한 혜성용둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_dragon_13",
    "name": "심연용둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "R",
    "setNo": "172/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 100,
    "retreat": 1,
    "weakness": "fairy",
    "attacks": [
      {
        "name": "심연의 눈",
        "cost": [
          "dragon"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "보이드 브레스",
        "cost": [
          "dragon",
          "colorless"
        ],
        "damage": 60,
        "effect": "반동 20"
      }
    ],
    "effectText": "반동 20",
    "effectId": null,
    "image": null,
    "atlas": [
      "dragon_d.jpg",
      0,
      0
    ],
    "artSeed": 2172,
    "desc": "v1.2 확장팩에서 합류한 심연용둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_dragon_14",
    "name": "폭풍용둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "R",
    "setNo": "173/219",
    "stage": "stage1",
    "evolvesFrom": "v12_dragon_13",
    "isEx": false,
    "hp": 110,
    "retreat": 1,
    "weakness": "fairy",
    "attacks": [
      {
        "name": "폭풍 회전",
        "cost": [
          "dragon"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "사이클론 팽",
        "cost": [
          "dragon",
          "colorless"
        ],
        "damage": 60,
        "effect": null
      }
    ],
    "effectText": "",
    "effectId": null,
    "image": null,
    "atlas": [
      "dragon_d.jpg",
      1,
      0
    ],
    "artSeed": 2173,
    "desc": "v1.2 확장팩에서 합류한 폭풍용둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_dragon_15",
    "name": "룬드래곤둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "R",
    "setNo": "174/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 120,
    "retreat": 1,
    "weakness": "fairy",
    "attacks": [
      {
        "name": "룬 폭발",
        "cost": [
          "dragon"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "고대 봉인",
        "cost": [
          "dragon",
          "colorless"
        ],
        "damage": 60,
        "effect": "흡혈 +20"
      }
    ],
    "effectText": "흡혈 +20",
    "effectId": null,
    "image": null,
    "atlas": [
      "dragon_d.jpg",
      0,
      1
    ],
    "artSeed": 2174,
    "desc": "v1.2 확장팩에서 합류한 룬드래곤둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_dragon_16",
    "name": "홍련용둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "SR",
    "setNo": "175/219",
    "stage": "stage1",
    "evolvesFrom": "v12_dragon_15",
    "isEx": false,
    "hp": 130,
    "retreat": 2,
    "weakness": "fairy",
    "attacks": [
      {
        "name": "홍련 염화",
        "cost": [
          "dragon"
        ],
        "damage": 30,
        "effect": null
      },
      {
        "name": "드래곤 번",
        "cost": [
          "dragon",
          "colorless"
        ],
        "damage": 80,
        "effect": "코인 +20"
      }
    ],
    "effectText": "코인 +20",
    "effectId": null,
    "image": null,
    "atlas": [
      "dragon_d.jpg",
      1,
      1
    ],
    "artSeed": 2175,
    "desc": "v1.2 확장팩에서 합류한 홍련용둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_dragon_17",
    "name": "창공용둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "SR",
    "setNo": "176/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 140,
    "retreat": 2,
    "weakness": "fairy",
    "attacks": [
      {
        "name": "창공 강림",
        "cost": [
          "dragon"
        ],
        "damage": 30,
        "effect": null
      },
      {
        "name": "스카이 크래시",
        "cost": [
          "dragon",
          "colorless"
        ],
        "damage": 80,
        "effect": "에너지 -1"
      }
    ],
    "effectText": "에너지 -1",
    "effectId": null,
    "image": null,
    "atlas": [
      "dragon_e.jpg",
      0,
      0
    ],
    "artSeed": 2176,
    "desc": "v1.2 확장팩에서 합류한 창공용둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_dragon_18",
    "name": "황혼용둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "SR",
    "setNo": "177/219",
    "stage": "stage1",
    "evolvesFrom": "v12_dragon_17",
    "isEx": false,
    "hp": 150,
    "retreat": 2,
    "weakness": "fairy",
    "attacks": [
      {
        "name": "황혼의 칼날",
        "cost": [
          "dragon"
        ],
        "damage": 30,
        "effect": null
      },
      {
        "name": "더스크 엣지",
        "cost": [
          "dragon",
          "colorless"
        ],
        "damage": 80,
        "effect": "코인 +30"
      }
    ],
    "effectText": "코인 +30",
    "effectId": null,
    "image": null,
    "atlas": [
      "dragon_e.jpg",
      1,
      0
    ],
    "artSeed": 2177,
    "desc": "v1.2 확장팩에서 합류한 황혼용둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_dragon_19",
    "name": "신성용둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "SR",
    "setNo": "178/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 160,
    "retreat": 2,
    "weakness": "fairy",
    "attacks": [
      {
        "name": "신성한 광선",
        "cost": [
          "dragon"
        ],
        "damage": 30,
        "effect": null
      },
      {
        "name": "엔젤 로어",
        "cost": [
          "dragon",
          "colorless"
        ],
        "damage": 80,
        "effect": "벤치 20"
      }
    ],
    "effectText": "벤치 20",
    "effectId": null,
    "image": null,
    "atlas": [
      "dragon_e.jpg",
      0,
      1
    ],
    "artSeed": 2178,
    "desc": "v1.2 확장팩에서 합류한 신성용둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_dragon_20",
    "name": "천룡 둥오메가 EX",
    "kind": "monster",
    "element": "dragon",
    "rarity": "UR",
    "setNo": "179/219",
    "stage": "stage1",
    "evolvesFrom": "v12_dragon_19",
    "isEx": true,
    "hp": 190,
    "retreat": 2,
    "weakness": "fairy",
    "attacks": [
      {
        "name": "천룡 강림",
        "cost": [
          "dragon"
        ],
        "damage": 50,
        "effect": null
      },
      {
        "name": "갤럭시 드래곤 노바",
        "cost": [
          "dragon",
          "dragon",
          "colorless"
        ],
        "damage": 130,
        "effect": "화상 확률"
      }
    ],
    "effectText": "화상 확률",
    "effectId": null,
    "image": null,
    "atlas": [
      "dragon_e.jpg",
      1,
      1
    ],
    "artSeed": 2179,
    "desc": "v1.2 확장팩에서 합류한 천룡 둥오메가 EX! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fairy_01",
    "name": "리본둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "C",
    "setNo": "180/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "metal",
    "attacks": [
      {
        "name": "리본 톡톡",
        "cost": [
          "fairy"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "요정 바람",
        "cost": [
          "fairy",
          "fairy"
        ],
        "damage": 40,
        "effect": "회복 +20"
      }
    ],
    "effectText": "회복 +20",
    "effectId": null,
    "image": null,
    "atlas": [
      "fairy_a.jpg",
      0,
      0
    ],
    "artSeed": 2180,
    "desc": "v1.2 확장팩에서 합류한 리본둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fairy_02",
    "name": "꽃잎둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "C",
    "setNo": "181/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": "metal",
    "attacks": [
      {
        "name": "꽃잎 흩날리기",
        "cost": [
          "fairy"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "달콤한 향기",
        "cost": [
          "fairy",
          "fairy"
        ],
        "damage": 40,
        "effect": "수면 확률"
      }
    ],
    "effectText": "수면 확률",
    "effectId": null,
    "image": null,
    "atlas": [
      "fairy_a.jpg",
      1,
      0
    ],
    "artSeed": 2181,
    "desc": "v1.2 확장팩에서 합류한 꽃잎둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fairy_03",
    "name": "별빛둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "C",
    "setNo": "182/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
    "retreat": 1,
    "weakness": "metal",
    "attacks": [
      {
        "name": "별가루 샷",
        "cost": [
          "fairy"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "트윙클 빔",
        "cost": [
          "fairy",
          "fairy"
        ],
        "damage": 40,
        "effect": "드로우 1"
      }
    ],
    "effectText": "드로우 1",
    "effectId": null,
    "image": null,
    "atlas": [
      "fairy_a.jpg",
      0,
      1
    ],
    "artSeed": 2182,
    "desc": "v1.2 확장팩에서 합류한 별빛둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fairy_04",
    "name": "솜사탕둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "C",
    "setNo": "183/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "metal",
    "attacks": [
      {
        "name": "폭신 쿠션",
        "cost": [
          "fairy"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "슈가 러시",
        "cost": [
          "fairy",
          "fairy"
        ],
        "damage": 40,
        "effect": "혼란 확률"
      }
    ],
    "effectText": "혼란 확률",
    "effectId": null,
    "image": null,
    "atlas": [
      "fairy_a.jpg",
      1,
      1
    ],
    "artSeed": 2183,
    "desc": "v1.2 확장팩에서 합류한 솜사탕둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fairy_05",
    "name": "진주둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "C",
    "setNo": "184/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": "metal",
    "attacks": [
      {
        "name": "진주 광택",
        "cost": [
          "fairy"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "미라클 실드",
        "cost": [
          "fairy",
          "fairy"
        ],
        "damage": 40,
        "effect": null
      }
    ],
    "effectText": "",
    "effectId": null,
    "image": null,
    "atlas": [
      "fairy_b.jpg",
      0,
      0
    ],
    "artSeed": 2184,
    "desc": "v1.2 확장팩에서 합류한 진주둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fairy_06",
    "name": "장미둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "C",
    "setNo": "185/219",
    "stage": "stage1",
    "evolvesFrom": "v12_fairy_05",
    "isEx": false,
    "hp": 80,
    "retreat": 1,
    "weakness": "metal",
    "attacks": [
      {
        "name": "가시 장미",
        "cost": [
          "fairy"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "로즈 스톰",
        "cost": [
          "fairy",
          "fairy"
        ],
        "damage": 40,
        "effect": "벤치 10"
      }
    ],
    "effectText": "벤치 10",
    "effectId": null,
    "image": null,
    "atlas": [
      "fairy_b.jpg",
      1,
      0
    ],
    "artSeed": 2185,
    "desc": "v1.2 확장팩에서 합류한 장미둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fairy_07",
    "name": "달빛둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "C",
    "setNo": "186/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "metal",
    "attacks": [
      {
        "name": "달빛 회복",
        "cost": [
          "fairy"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "문포스",
        "cost": [
          "fairy",
          "fairy"
        ],
        "damage": 40,
        "effect": "회복 +30"
      }
    ],
    "effectText": "회복 +30",
    "effectId": null,
    "image": null,
    "atlas": [
      "fairy_b.jpg",
      0,
      1
    ],
    "artSeed": 2186,
    "desc": "v1.2 확장팩에서 합류한 달빛둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fairy_08",
    "name": "무지개둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "C",
    "setNo": "187/219",
    "stage": "stage1",
    "evolvesFrom": "v12_fairy_07",
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": "metal",
    "attacks": [
      {
        "name": "프리즘 아치",
        "cost": [
          "fairy"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "레인보우 웨이브",
        "cost": [
          "fairy",
          "fairy"
        ],
        "damage": 40,
        "effect": "코인 +20"
      }
    ],
    "effectText": "코인 +20",
    "effectId": null,
    "image": null,
    "atlas": [
      "fairy_b.jpg",
      1,
      1
    ],
    "artSeed": 2187,
    "desc": "v1.2 확장팩에서 합류한 무지개둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fairy_09",
    "name": "요정둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "R",
    "setNo": "188/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 110,
    "retreat": 1,
    "weakness": "metal",
    "attacks": [
      {
        "name": "요정 속삭임",
        "cost": [
          "fairy"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "페어리 링",
        "cost": [
          "fairy",
          "colorless"
        ],
        "damage": 60,
        "effect": "회복 +20"
      }
    ],
    "effectText": "회복 +20",
    "effectId": null,
    "image": null,
    "atlas": [
      "fairy_c.jpg",
      0,
      0
    ],
    "artSeed": 2188,
    "desc": "v1.2 확장팩에서 합류한 요정둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fairy_10",
    "name": "백조둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "R",
    "setNo": "189/219",
    "stage": "stage1",
    "evolvesFrom": "v12_fairy_09",
    "isEx": false,
    "hp": 120,
    "retreat": 1,
    "weakness": "metal",
    "attacks": [
      {
        "name": "날개 우아함",
        "cost": [
          "fairy"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "스완 댄스",
        "cost": [
          "fairy",
          "colorless"
        ],
        "damage": 60,
        "effect": "수면 확률"
      }
    ],
    "effectText": "수면 확률",
    "effectId": null,
    "image": null,
    "atlas": [
      "fairy_c.jpg",
      1,
      0
    ],
    "artSeed": 2189,
    "desc": "v1.2 확장팩에서 합류한 백조둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fairy_11",
    "name": "페가수스둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "R",
    "setNo": "190/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
    "retreat": 1,
    "weakness": "metal",
    "attacks": [
      {
        "name": "구름 질주",
        "cost": [
          "fairy"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "스카이 갈롭",
        "cost": [
          "fairy",
          "colorless"
        ],
        "damage": 60,
        "effect": "드로우 1"
      }
    ],
    "effectText": "드로우 1",
    "effectId": null,
    "image": null,
    "atlas": [
      "fairy_c.jpg",
      0,
      1
    ],
    "artSeed": 2190,
    "desc": "v1.2 확장팩에서 합류한 페가수스둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fairy_12",
    "name": "유니콘둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "R",
    "setNo": "191/219",
    "stage": "stage1",
    "evolvesFrom": "v12_fairy_11",
    "isEx": false,
    "hp": 90,
    "retreat": 1,
    "weakness": "metal",
    "attacks": [
      {
        "name": "뿔의 기적",
        "cost": [
          "fairy"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "스타 호른",
        "cost": [
          "fairy",
          "colorless"
        ],
        "damage": 60,
        "effect": "혼란 확률"
      }
    ],
    "effectText": "혼란 확률",
    "effectId": null,
    "image": null,
    "atlas": [
      "fairy_c.jpg",
      1,
      1
    ],
    "artSeed": 2191,
    "desc": "v1.2 확장팩에서 합류한 유니콘둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fairy_13",
    "name": "오르골둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "R",
    "setNo": "192/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 100,
    "retreat": 1,
    "weakness": "metal",
    "attacks": [
      {
        "name": "자장가 멜로디",
        "cost": [
          "fairy"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "오르골 팡파레",
        "cost": [
          "fairy",
          "colorless"
        ],
        "damage": 60,
        "effect": null
      }
    ],
    "effectText": "",
    "effectId": null,
    "image": null,
    "atlas": [
      "fairy_d.jpg",
      0,
      0
    ],
    "artSeed": 2192,
    "desc": "v1.2 확장팩에서 합류한 오르골둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fairy_14",
    "name": "오로라둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "R",
    "setNo": "193/219",
    "stage": "stage1",
    "evolvesFrom": "v12_fairy_13",
    "isEx": false,
    "hp": 110,
    "retreat": 1,
    "weakness": "metal",
    "attacks": [
      {
        "name": "오로라 커튼",
        "cost": [
          "fairy"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "글로리 빔",
        "cost": [
          "fairy",
          "colorless"
        ],
        "damage": 60,
        "effect": "벤치 10"
      }
    ],
    "effectText": "벤치 10",
    "effectId": null,
    "image": null,
    "atlas": [
      "fairy_d.jpg",
      1,
      0
    ],
    "artSeed": 2193,
    "desc": "v1.2 확장팩에서 합류한 오로라둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fairy_15",
    "name": "꿀벌요정둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "R",
    "setNo": "194/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 120,
    "retreat": 1,
    "weakness": "metal",
    "attacks": [
      {
        "name": "달콤한 꿀",
        "cost": [
          "fairy"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "꽃가루 춤",
        "cost": [
          "fairy",
          "colorless"
        ],
        "damage": 60,
        "effect": "회복 +30"
      }
    ],
    "effectText": "회복 +30",
    "effectId": null,
    "image": null,
    "atlas": [
      "fairy_d.jpg",
      0,
      1
    ],
    "artSeed": 2194,
    "desc": "v1.2 확장팩에서 합류한 꿀벌요정둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fairy_16",
    "name": "벚꽃둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "SR",
    "setNo": "195/219",
    "stage": "stage1",
    "evolvesFrom": "v12_fairy_15",
    "isEx": false,
    "hp": 130,
    "retreat": 2,
    "weakness": "metal",
    "attacks": [
      {
        "name": "벚꽃 엔딩",
        "cost": [
          "fairy"
        ],
        "damage": 30,
        "effect": null
      },
      {
        "name": "블로섬 샤워",
        "cost": [
          "fairy",
          "colorless"
        ],
        "damage": 80,
        "effect": "코인 +20"
      }
    ],
    "effectText": "코인 +20",
    "effectId": null,
    "image": null,
    "atlas": [
      "fairy_d.jpg",
      1,
      1
    ],
    "artSeed": 2195,
    "desc": "v1.2 확장팩에서 합류한 벚꽃둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fairy_17",
    "name": "수정둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "SR",
    "setNo": "196/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 140,
    "retreat": 2,
    "weakness": "metal",
    "attacks": [
      {
        "name": "수정 반사",
        "cost": [
          "fairy"
        ],
        "damage": 30,
        "effect": null
      },
      {
        "name": "크리스탈 키스",
        "cost": [
          "fairy",
          "colorless"
        ],
        "damage": 80,
        "effect": "회복 +20"
      }
    ],
    "effectText": "회복 +20",
    "effectId": null,
    "image": null,
    "atlas": [
      "fairy_e.jpg",
      0,
      0
    ],
    "artSeed": 2196,
    "desc": "v1.2 확장팩에서 합류한 수정둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fairy_18",
    "name": "천사둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "SR",
    "setNo": "197/219",
    "stage": "stage1",
    "evolvesFrom": "v12_fairy_17",
    "isEx": false,
    "hp": 150,
    "retreat": 2,
    "weakness": "metal",
    "attacks": [
      {
        "name": "축복의 날개",
        "cost": [
          "fairy"
        ],
        "damage": 30,
        "effect": null
      },
      {
        "name": "헤븐리 라이트",
        "cost": [
          "fairy",
          "colorless"
        ],
        "damage": 80,
        "effect": "수면 확률"
      }
    ],
    "effectText": "수면 확률",
    "effectId": null,
    "image": null,
    "atlas": [
      "fairy_e.jpg",
      1,
      0
    ],
    "artSeed": 2197,
    "desc": "v1.2 확장팩에서 합류한 천사둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fairy_19",
    "name": "하모니둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "SR",
    "setNo": "198/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 160,
    "retreat": 2,
    "weakness": "metal",
    "attacks": [
      {
        "name": "화음 공명",
        "cost": [
          "fairy"
        ],
        "damage": 30,
        "effect": null
      },
      {
        "name": "심포니 웨이브",
        "cost": [
          "fairy",
          "colorless"
        ],
        "damage": 80,
        "effect": "드로우 1"
      }
    ],
    "effectText": "드로우 1",
    "effectId": null,
    "image": null,
    "atlas": [
      "fairy_e.jpg",
      0,
      1
    ],
    "artSeed": 2198,
    "desc": "v1.2 확장팩에서 합류한 하모니둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_fairy_20",
    "name": "세라핌 둥루나 EX",
    "kind": "monster",
    "element": "fairy",
    "rarity": "UR",
    "setNo": "199/219",
    "stage": "stage1",
    "evolvesFrom": "v12_fairy_19",
    "isEx": true,
    "hp": 190,
    "retreat": 2,
    "weakness": "metal",
    "attacks": [
      {
        "name": "달빛 축복",
        "cost": [
          "fairy"
        ],
        "damage": 50,
        "effect": null
      },
      {
        "name": "이터널 루나 블룸",
        "cost": [
          "fairy",
          "fairy",
          "colorless"
        ],
        "damage": 130,
        "effect": "혼란 확률"
      }
    ],
    "effectText": "혼란 확률",
    "effectId": null,
    "image": null,
    "atlas": [
      "fairy_e.jpg",
      1,
      1
    ],
    "artSeed": 2199,
    "desc": "v1.2 확장팩에서 합류한 세라핌 둥루나 EX! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_cless_01",
    "name": "구름둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "C",
    "setNo": "200/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": null,
    "attacks": [
      {
        "name": "뭉게 펀치",
        "cost": [
          "colorless"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "바람 불기",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 40,
        "effect": "드로우 1"
      }
    ],
    "effectText": "드로우 1",
    "effectId": null,
    "image": null,
    "atlas": [
      "colorless_a.jpg",
      0,
      0
    ],
    "artSeed": 2200,
    "desc": "v1.2 확장팩에서 합류한 구름둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_cless_02",
    "name": "졸림둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "C",
    "setNo": "201/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": null,
    "attacks": [
      {
        "name": "하품하기",
        "cost": [
          "colorless"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "구르기",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 40,
        "effect": "수면 확률"
      }
    ],
    "effectText": "수면 확률",
    "effectId": null,
    "image": null,
    "atlas": [
      "colorless_a.jpg",
      1,
      0
    ],
    "artSeed": 2201,
    "desc": "v1.2 확장팩에서 합류한 졸림둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_cless_03",
    "name": "시바둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "C",
    "setNo": "202/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
    "retreat": 1,
    "weakness": null,
    "attacks": [
      {
        "name": "꼬리 흔들기",
        "cost": [
          "colorless"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "앙 물기",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 40,
        "effect": "코인 +20"
      }
    ],
    "effectText": "코인 +20",
    "effectId": null,
    "image": null,
    "atlas": [
      "colorless_a.jpg",
      0,
      1
    ],
    "artSeed": 2202,
    "desc": "v1.2 확장팩에서 합류한 시바둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_cless_04",
    "name": "다람둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "C",
    "setNo": "203/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": null,
    "attacks": [
      {
        "name": "도토리 던지기",
        "cost": [
          "colorless"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "공중 활공",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 40,
        "effect": null
      }
    ],
    "effectText": "",
    "effectId": null,
    "image": null,
    "atlas": [
      "colorless_a.jpg",
      1,
      1
    ],
    "artSeed": 2203,
    "desc": "v1.2 확장팩에서 합류한 다람둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_cless_05",
    "name": "비둘기둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "C",
    "setNo": "204/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": null,
    "attacks": [
      {
        "name": "날개 치기",
        "cost": [
          "colorless"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "급강하",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 40,
        "effect": "회복 +10"
      }
    ],
    "effectText": "회복 +10",
    "effectId": null,
    "image": null,
    "atlas": [
      "colorless_b.jpg",
      0,
      0
    ],
    "artSeed": 2204,
    "desc": "v1.2 확장팩에서 합류한 비둘기둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_cless_06",
    "name": "펭귄둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "C",
    "setNo": "205/219",
    "stage": "stage1",
    "evolvesFrom": "v12_cless_05",
    "isEx": false,
    "hp": 80,
    "retreat": 1,
    "weakness": null,
    "attacks": [
      {
        "name": "배로 미끄러지기",
        "cost": [
          "colorless"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "빙판 돌진",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10"
      }
    ],
    "effectText": "벤치 10",
    "effectId": null,
    "image": null,
    "atlas": [
      "colorless_b.jpg",
      1,
      0
    ],
    "artSeed": 2205,
    "desc": "v1.2 확장팩에서 합류한 펭귄둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_cless_07",
    "name": "코알라둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "C",
    "setNo": "206/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": null,
    "attacks": [
      {
        "name": "유칼립투스 킥",
        "cost": [
          "colorless"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "졸린 박치기",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 40,
        "effect": "코인 +30"
      }
    ],
    "effectText": "코인 +30",
    "effectId": null,
    "image": null,
    "atlas": [
      "colorless_b.jpg",
      0,
      1
    ],
    "artSeed": 2206,
    "desc": "v1.2 확장팩에서 합류한 코알라둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_cless_08",
    "name": "하늘둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "C",
    "setNo": "207/219",
    "stage": "stage1",
    "evolvesFrom": "v12_cless_07",
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": null,
    "attacks": [
      {
        "name": "바람 타기",
        "cost": [
          "colorless"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "제트 윙",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 40,
        "effect": "에너지 부착"
      }
    ],
    "effectText": "에너지 부착",
    "effectId": null,
    "image": null,
    "atlas": [
      "colorless_b.jpg",
      1,
      1
    ],
    "artSeed": 2207,
    "desc": "v1.2 확장팩에서 합류한 하늘둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_cless_09",
    "name": "알파카둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "R",
    "setNo": "208/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 110,
    "retreat": 1,
    "weakness": null,
    "attacks": [
      {
        "name": "폭신 박치기",
        "cost": [
          "colorless"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "털뭉치 가드",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 60,
        "effect": "드로우 1"
      }
    ],
    "effectText": "드로우 1",
    "effectId": null,
    "image": null,
    "atlas": [
      "colorless_c.jpg",
      0,
      0
    ],
    "artSeed": 2208,
    "desc": "v1.2 확장팩에서 합류한 알파카둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_cless_10",
    "name": "판다둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "R",
    "setNo": "209/219",
    "stage": "stage1",
    "evolvesFrom": "v12_cless_09",
    "isEx": false,
    "hp": 120,
    "retreat": 1,
    "weakness": null,
    "attacks": [
      {
        "name": "대나무 휘두르기",
        "cost": [
          "colorless"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "묵직한 구르기",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 60,
        "effect": "수면 확률"
      }
    ],
    "effectText": "수면 확률",
    "effectId": null,
    "image": null,
    "atlas": [
      "colorless_c.jpg",
      1,
      0
    ],
    "artSeed": 2209,
    "desc": "v1.2 확장팩에서 합류한 판다둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_cless_11",
    "name": "매둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "R",
    "setNo": "210/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
    "retreat": 1,
    "weakness": null,
    "attacks": [
      {
        "name": "매의 눈",
        "cost": [
          "colorless"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "슈퍼 다이브",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 60,
        "effect": "코인 +20"
      }
    ],
    "effectText": "코인 +20",
    "effectId": null,
    "image": null,
    "atlas": [
      "colorless_c.jpg",
      0,
      1
    ],
    "artSeed": 2210,
    "desc": "v1.2 확장팩에서 합류한 매둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_cless_12",
    "name": "펠리컨둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "R",
    "setNo": "211/219",
    "stage": "stage1",
    "evolvesFrom": "v12_cless_11",
    "isEx": false,
    "hp": 90,
    "retreat": 1,
    "weakness": null,
    "attacks": [
      {
        "name": "부리 채가기",
        "cost": [
          "colorless"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "대량 물보라",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 60,
        "effect": null
      }
    ],
    "effectText": "",
    "effectId": null,
    "image": null,
    "atlas": [
      "colorless_c.jpg",
      1,
      1
    ],
    "artSeed": 2211,
    "desc": "v1.2 확장팩에서 합류한 펠리컨둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_cless_13",
    "name": "나무늘보둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "R",
    "setNo": "212/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 100,
    "retreat": 1,
    "weakness": null,
    "attacks": [
      {
        "name": "느긋한 펀치",
        "cost": [
          "colorless"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "의외의 일격",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 60,
        "effect": "회복 +10"
      }
    ],
    "effectText": "회복 +10",
    "effectId": null,
    "image": null,
    "atlas": [
      "colorless_d.jpg",
      0,
      0
    ],
    "artSeed": 2212,
    "desc": "v1.2 확장팩에서 합류한 나무늘보둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_cless_14",
    "name": "여우둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "R",
    "setNo": "213/219",
    "stage": "stage1",
    "evolvesFrom": "v12_cless_13",
    "isEx": false,
    "hp": 110,
    "retreat": 1,
    "weakness": null,
    "attacks": [
      {
        "name": "살랑 꼬리",
        "cost": [
          "colorless"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "기습 돌진",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 60,
        "effect": "벤치 10"
      }
    ],
    "effectText": "벤치 10",
    "effectId": null,
    "image": null,
    "atlas": [
      "colorless_d.jpg",
      1,
      0
    ],
    "artSeed": 2213,
    "desc": "v1.2 확장팩에서 합류한 여우둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_cless_15",
    "name": "토끼둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "R",
    "setNo": "214/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 120,
    "retreat": 1,
    "weakness": null,
    "attacks": [
      {
        "name": "점프 킥",
        "cost": [
          "colorless"
        ],
        "damage": 20,
        "effect": null
      },
      {
        "name": "연속 깡충",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 60,
        "effect": "코인 +30"
      }
    ],
    "effectText": "코인 +30",
    "effectId": null,
    "image": null,
    "atlas": [
      "colorless_d.jpg",
      0,
      1
    ],
    "artSeed": 2214,
    "desc": "v1.2 확장팩에서 합류한 토끼둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_cless_16",
    "name": "백마둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "SR",
    "setNo": "215/219",
    "stage": "stage1",
    "evolvesFrom": "v12_cless_15",
    "isEx": false,
    "hp": 130,
    "retreat": 2,
    "weakness": null,
    "attacks": [
      {
        "name": "은빛 질주",
        "cost": [
          "colorless"
        ],
        "damage": 30,
        "effect": null
      },
      {
        "name": "라이트 스탬피드",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 80,
        "effect": "에너지 부착"
      }
    ],
    "effectText": "에너지 부착",
    "effectId": null,
    "image": null,
    "atlas": [
      "colorless_d.jpg",
      1,
      1
    ],
    "artSeed": 2215,
    "desc": "v1.2 확장팩에서 합류한 백마둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_cless_17",
    "name": "부엉이둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "SR",
    "setNo": "216/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 140,
    "retreat": 2,
    "weakness": null,
    "attacks": [
      {
        "name": "밤하늘 선회",
        "cost": [
          "colorless"
        ],
        "damage": 30,
        "effect": null
      },
      {
        "name": "고요한 강타",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 80,
        "effect": "드로우 1"
      }
    ],
    "effectText": "드로우 1",
    "effectId": null,
    "image": null,
    "atlas": [
      "colorless_e.jpg",
      0,
      0
    ],
    "artSeed": 2216,
    "desc": "v1.2 확장팩에서 합류한 부엉이둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_cless_18",
    "name": "그리핀둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "SR",
    "setNo": "217/219",
    "stage": "stage1",
    "evolvesFrom": "v12_cless_17",
    "isEx": false,
    "hp": 150,
    "retreat": 2,
    "weakness": null,
    "attacks": [
      {
        "name": "사자의 날개",
        "cost": [
          "colorless"
        ],
        "damage": 30,
        "effect": null
      },
      {
        "name": "그리핀 클로",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 80,
        "effect": "수면 확률"
      }
    ],
    "effectText": "수면 확률",
    "effectId": null,
    "image": null,
    "atlas": [
      "colorless_e.jpg",
      1,
      0
    ],
    "artSeed": 2217,
    "desc": "v1.2 확장팩에서 합류한 그리핀둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_cless_19",
    "name": "구름고래둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "SR",
    "setNo": "218/219",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 160,
    "retreat": 2,
    "weakness": null,
    "attacks": [
      {
        "name": "구름 분수",
        "cost": [
          "colorless"
        ],
        "damage": 30,
        "effect": null
      },
      {
        "name": "스카이 웨이브",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 80,
        "effect": "코인 +20"
      }
    ],
    "effectText": "코인 +20",
    "effectId": null,
    "image": null,
    "atlas": [
      "colorless_e.jpg",
      0,
      1
    ],
    "artSeed": 2218,
    "desc": "v1.2 확장팩에서 합류한 구름고래둥! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  },
  {
    "id": "v12_cless_20",
    "name": "스카이 둥피닉스 EX",
    "kind": "monster",
    "element": "colorless",
    "rarity": "UR",
    "setNo": "219/219",
    "stage": "stage1",
    "evolvesFrom": "v12_cless_19",
    "isEx": true,
    "hp": 190,
    "retreat": 2,
    "weakness": null,
    "attacks": [
      {
        "name": "창공 날갯짓",
        "cost": [
          "colorless"
        ],
        "damage": 50,
        "effect": null
      },
      {
        "name": "호라이즌 피닉스",
        "cost": [
          "colorless",
          "colorless",
          "colorless"
        ],
        "damage": 130,
        "effect": null
      }
    ],
    "effectText": "",
    "effectId": null,
    "image": null,
    "atlas": [
      "colorless_e.jpg",
      1,
      1
    ],
    "artSeed": 2219,
    "desc": "v1.2 확장팩에서 합류한 스카이 둥피닉스 EX! 웃는 얼굴로 상대를 제압하는 신규 둥켓몬입니다."
  }
];
  for (var i = 0; i < NEW_100.length; i++) {
    window.CARDS.push(NEW_100[i]);
  }
  for (var j = 0; j < window.CARDS.length; j++) {
    var sn = window.CARDS[j].setNo;
    if (typeof sn === 'string' && sn.indexOf('/') >= 0) {
      window.CARDS[j].setNo = sn.split('/')[0] + '/' + window.CARDS.length;
    }
  }
})();
