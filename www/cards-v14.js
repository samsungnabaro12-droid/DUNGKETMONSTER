/* 둥켓몬 카드 게임 v1.4 — 전 11속성 Pocket 4종 기믹 100종 확장팩 (220/319 ~ 319/319) */
(function () {
  'use strict';
  if (!Array.isArray(window.CARDS)) return;
  var NEW_100_V14 = [
  {
    "id": "v14_fire_01",
    "name": "불꽃강아지둥",
    "kind": "monster",
    "element": "fire",
    "rarity": "C",
    "setNo": "220/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "water",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "불꽃 깜빡",
        "cost": [
          "fire"
        ],
        "damage": 20,
        "effect": "트래시 연계. 에너지 부착."
      },
      {
        "name": "화염 돌진",
        "cost": [
          "fire",
          "colorless"
        ],
        "damage": 40,
        "effect": "상대 에너지 제거. 벤치 10. 기절 카운터"
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_fire_a.jpg",
      0,
      0
    ],
    "artSeed": 4220,
    "desc": "벽난로 앞에서 꼬리를 흔들며 노는 불꽃 강아지 둥켓몬. 웃는 얼굴로 마음을 녹인다."
  },
  {
    "id": "v14_fire_02",
    "name": "화염여우둥",
    "kind": "monster",
    "element": "fire",
    "rarity": "C",
    "setNo": "221/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": "water",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "꼬리 불꽃",
        "cost": [
          "fire"
        ],
        "damage": 20,
        "effect": "트래시 연계. 에너지 부착."
      },
      {
        "name": "타오르는 발톱",
        "cost": [
          "fire",
          "fire"
        ],
        "damage": 50,
        "effect": "상대 에너지 제거. 벤치 10. 기절 카운터"
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_fire_a.jpg",
      1,
      0
    ],
    "artSeed": 4221,
    "desc": "노을 진 협곡 위에 서 있는 불꽃 갈기 여우. 꼬리 끝의 불꽃이 꺼지지 않는다."
  },
  {
    "id": "v14_fire_03",
    "name": "숯불고양이둥",
    "kind": "monster",
    "element": "fire",
    "rarity": "R",
    "setNo": "222/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 90,
    "retreat": 1,
    "weakness": "water",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "숯불 할퀴기",
        "cost": [
          "fire"
        ],
        "damage": 30,
        "effect": "트래시 연계. 에너지 부착."
      },
      {
        "name": "잿불 대폭발",
        "cost": [
          "fire",
          "fire"
        ],
        "damage": 60,
        "effect": "상대 에너지 제거. 벤치 10. 기절 카운터 +1"
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터 +1",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_fire_a.jpg",
      0,
      1
    ],
    "artSeed": 4222,
    "desc": "따뜻한 재 위에 몸을 둥글게 말고 자는 숯검정 고양이. 가끔 잿불을 몰래 밟는다."
  },
  {
    "id": "v14_fire_04",
    "name": "잿불스라소니둥",
    "kind": "monster",
    "element": "fire",
    "rarity": "R",
    "setNo": "223/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 100,
    "retreat": 2,
    "weakness": "water",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "불티 스텝",
        "cost": [
          "fire"
        ],
        "damage": 30,
        "effect": "트래시 연계. 에너지 부착."
      },
      {
        "name": "엠버 클로",
        "cost": [
          "fire",
          "fire",
          "colorless"
        ],
        "damage": 70,
        "effect": "상대 에너지 제거. 벤치 10. 기절 카운터 +1"
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터 +1",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_fire_a.jpg",
      1,
      1
    ],
    "artSeed": 4223,
    "desc": "불타는 숲의 통나무 위를 가로지르는 점박이 스라소니. 귀끝에 불꽃이 피어 있다."
  },
  {
    "id": "v14_fire_05",
    "name": "용암도마뱀둥",
    "kind": "monster",
    "element": "fire",
    "rarity": "C",
    "setNo": "224/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": "water",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "마그마 혀",
        "cost": [
          "fire"
        ],
        "damage": 20,
        "effect": "트래시 연계. 에너지 부착."
      },
      {
        "name": "용암 분출",
        "cost": [
          "fire",
          "colorless"
        ],
        "damage": 40,
        "effect": "상대 에너지 제거. 벤치 10. 기절 카운터"
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_fire_b.jpg",
      0,
      0
    ],
    "artSeed": 4224,
    "desc": "등껍질에 마그마가 흐르는 장난꾸러기 도마뱀. 뜨거운 바위 위에서 낮잠을 잔다."
  },
  {
    "id": "v14_fire_06",
    "name": "화로골렘둥",
    "kind": "monster",
    "element": "fire",
    "rarity": "R",
    "setNo": "225/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 110,
    "retreat": 2,
    "weakness": "water",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "화로 가열",
        "cost": [
          "fire"
        ],
        "damage": 30,
        "effect": "트래시 연계. 에너지 부착."
      },
      {
        "name": "용광로 펀치",
        "cost": [
          "fire",
          "fire",
          "colorless"
        ],
        "damage": 70,
        "effect": "상대 에너지 제거. 벤치 10. 기절 카운터 +1"
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터 +1",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_fire_b.jpg",
      1,
      0
    ],
    "artSeed": 4225,
    "desc": "가슴 속 화로가 활활 타오르는 돌 골렘. 어깨 굴뚝에서 연기가 모락모락 피어난다."
  },
  {
    "id": "v14_fire_07",
    "name": "태양사자둥",
    "kind": "monster",
    "element": "fire",
    "rarity": "SR",
    "setNo": "226/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 130,
    "retreat": 2,
    "weakness": "water",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "태양 포효",
        "cost": [
          "fire"
        ],
        "damage": 40,
        "effect": "트래시 연계. 에너지 부착."
      },
      {
        "name": "솔라 플레어",
        "cost": [
          "fire",
          "fire",
          "colorless"
        ],
        "damage": 90,
        "effect": "상대 에너지 제거. 벤치 10. 기절 카운터 +1"
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터 +1",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_fire_b.jpg",
      0,
      1
    ],
    "artSeed": 4226,
    "desc": "황금 갈기를 태양처럼 빛내는 사자 둥켓몬. 고대 유적을 지키는 수호자다."
  },
  {
    "id": "v14_fire_08",
    "name": "홍염불사조둥 EX",
    "kind": "monster",
    "element": "fire",
    "rarity": "UR",
    "setNo": "227/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": true,
    "hp": 160,
    "retreat": 2,
    "weakness": "water",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "불꽃 깃털",
        "cost": [
          "fire"
        ],
        "damage": 40,
        "effect": "트래시 연계. 에너지 부착."
      },
      {
        "name": "부활의 홍염",
        "cost": [
          "fire",
          "fire",
          "colorless"
        ],
        "damage": 120,
        "effect": "상대 에너지 제거. 벤치 20. 기절 카운터 +1 — EX 피니셔!"
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 20 · 기절 카운터 +1",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_fire_b.jpg",
      1,
      1
    ],
    "artSeed": 4227,
    "desc": "불길 속에서 다시 태어나는 전설의 불사조. 쓰러져도 홍염과 함께 되살아난다."
  },
  {
    "id": "v14_water_01",
    "name": "꼬마해파리둥",
    "kind": "monster",
    "element": "water",
    "rarity": "C",
    "setNo": "228/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "lightning",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "해파리 독침",
        "cost": [
          "water"
        ],
        "damage": 20,
        "effect": "트래시 연계. 에너지 부착."
      },
      {
        "name": "반짝 물결",
        "cost": [
          "water",
          "colorless"
        ],
        "damage": 40,
        "effect": "상대 에너지 제거. 벤치 10. 기절 카운터"
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_water_a.jpg",
      0,
      0
    ],
    "artSeed": 4228,
    "desc": "산호초 사이를 떠다니는 보들보들 아기 해파리. 우산 속 얼굴이 물빛으로 반짝인다."
  },
  {
    "id": "v14_water_02",
    "name": "산호게둥",
    "kind": "monster",
    "element": "water",
    "rarity": "C",
    "setNo": "229/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": "lightning",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "집게 콕",
        "cost": [
          "water"
        ],
        "damage": 20,
        "effect": "트래시 연계. 에너지 부착."
      },
      {
        "name": "산호 부수기",
        "cost": [
          "water",
          "water"
        ],
        "damage": 50,
        "effect": "상대 에너지 제거. 벤치 10. 기절 카운터"
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_water_a.jpg",
      1,
      0
    ],
    "artSeed": 4229,
    "desc": "등에 산호가 자란 빨간 게 둥켓몬. 바닷가 모래 위를 엉금엉금 누빈다."
  },
  {
    "id": "v14_water_03",
    "name": "파도거북둥",
    "kind": "monster",
    "element": "water",
    "rarity": "R",
    "setNo": "230/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 90,
    "retreat": 2,
    "weakness": "lightning",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "파도 헤엄",
        "cost": [
          "water"
        ],
        "damage": 30,
        "effect": "트래시 연계. 에너지 부착."
      },
      {
        "name": "겹파도 강타",
        "cost": [
          "water",
          "water",
          "colorless"
        ],
        "damage": 60,
        "effect": "상대 에너지 제거. 벤치 10. 기절 카운터 +1"
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터 +1",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_water_a.jpg",
      0,
      1
    ],
    "artSeed": 4230,
    "desc": "등껍질에 파도 무늬가 소용돌이치는 거북. 거센 물살도 척척 헤쳐 나간다."
  },
  {
    "id": "v14_water_04",
    "name": "심해아귀둥",
    "kind": "monster",
    "element": "water",
    "rarity": "R",
    "setNo": "231/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 100,
    "retreat": 2,
    "weakness": "lightning",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "미끼 발광",
        "cost": [
          "water"
        ],
        "damage": 30,
        "effect": "트래시 연계. 에너지 부착."
      },
      {
        "name": "심해 삼키기",
        "cost": [
          "water",
          "water",
          "colorless"
        ],
        "damage": 70,
        "effect": "상대 에너지 제거. 벤치 10. 기절 카운터 +1"
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터 +1",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_water_a.jpg",
      1,
      1
    ],
    "artSeed": 4231,
    "desc": "어둑한 심해에서 초롱불을 깜빡이는 아귀 둥켓몬. 웃는 얼굴과 날카로운 이빨이 포인트."
  },
  {
    "id": "v14_water_05",
    "name": "빙하물개둥",
    "kind": "monster",
    "element": "water",
    "rarity": "C",
    "setNo": "232/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": "lightning",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "얼음 콕콕",
        "cost": [
          "water"
        ],
        "damage": 20,
        "effect": "트래시 연계. 에너지 부착."
      },
      {
        "name": "빙하 슬라이드",
        "cost": [
          "water",
          "colorless"
        ],
        "damage": 40,
        "effect": "상대 에너지 제거. 벤치 10. 기절 카운터"
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_water_b.jpg",
      0,
      0
    ],
    "artSeed": 4232,
    "desc": "빙하 위에 엎드려 하늘을 올려다보는 통통 물개. 눈밭에서 미끄러지는 게 특기다."
  },
  {
    "id": "v14_water_06",
    "name": "폭풍가오리둥",
    "kind": "monster",
    "element": "water",
    "rarity": "R",
    "setNo": "233/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 110,
    "retreat": 2,
    "weakness": "lightning",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "번개 지느러미",
        "cost": [
          "water"
        ],
        "damage": 30,
        "effect": "트래시 연계. 에너지 부착."
      },
      {
        "name": "뇌운 강습",
        "cost": [
          "water",
          "water",
          "colorless"
        ],
        "damage": 70,
        "effect": "상대 에너지 제거. 벤치 10. 기절 카운터 +1"
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터 +1",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_water_b.jpg",
      1,
      0
    ],
    "artSeed": 4233,
    "desc": "폭풍우 바다 위를 날아오르는 가오리. 지느러미에 번쩍이는 번개가 흐른다."
  },
  {
    "id": "v14_water_07",
    "name": "푸른해룡둥",
    "kind": "monster",
    "element": "water",
    "rarity": "SR",
    "setNo": "234/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 130,
    "retreat": 2,
    "weakness": "lightning",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "소용돌이 숨결",
        "cost": [
          "water"
        ],
        "damage": 40,
        "effect": "트래시 연계. 에너지 부착."
      },
      {
        "name": "청룡 해일",
        "cost": [
          "water",
          "water",
          "colorless"
        ],
        "damage": 90,
        "effect": "상대 에너지 제거. 벤치 10. 기절 카운터 +1"
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터 +1",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_water_b.jpg",
      0,
      1
    ],
    "artSeed": 4234,
    "desc": "거친 파도를 뚫고 솟구치는 푸른 바다용. 비늘 사이로 파도가 출렁인다."
  },
  {
    "id": "v14_water_08",
    "name": "대해신고래둥 EX",
    "kind": "monster",
    "element": "water",
    "rarity": "UR",
    "setNo": "235/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": true,
    "hp": 160,
    "retreat": 3,
    "weakness": "lightning",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "심해 공명",
        "cost": [
          "water"
        ],
        "damage": 40,
        "effect": "트래시 연계. 에너지 부착."
      },
      {
        "name": "대해신의 심판",
        "cost": [
          "water",
          "water",
          "colorless"
        ],
        "damage": 120,
        "effect": "상대 에너지 제거. 벤치 20. 기절 카운터 +1 — EX 피니셔!"
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 20 · 기절 카운터 +1",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_water_b.jpg",
      1,
      1
    ],
    "artSeed": 4235,
    "desc": "문명이 숭배하던 고대 바다신 고래. 몸에 새겨진 룬이 빛나며 소용돌이를 일으킨다."
  },
  {
    "id": "v14_colorless_01",
    "name": "구름양둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "C",
    "setNo": "236/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "fighting",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "폭신 구름",
        "cost": [
          "colorless"
        ],
        "damage": 20,
        "effect": "트래시 연계. 에너지 부착."
      },
      {
        "name": "구름 돌진",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 40,
        "effect": "상대 에너지 제거. 벤치 10. 기절 카운터"
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_colorless_a.jpg",
      0,
      0
    ],
    "artSeed": 4236,
    "desc": "솜사탕 같은 털을 한 구름 양 둥켓몬. 하늘 구름 사이를 둥실둥실 뛰어다닌다."
  },
  {
    "id": "v14_colorless_02",
    "name": "별빛고슴도치둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "C",
    "setNo": "237/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": "fighting",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "별가시 콕",
        "cost": [
          "colorless"
        ],
        "damage": 20,
        "effect": "트래시 연계. 에너지 부착."
      },
      {
        "name": "별똥 가시",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 50,
        "effect": "상대 에너지 제거. 벤치 10. 기절 카운터"
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_colorless_a.jpg",
      1,
      0
    ],
    "artSeed": 4237,
    "desc": "등 가시마다 작은 별이 반짝이는 고슴도치. 노을 지는 들판을 산책한다."
  },
  {
    "id": "v14_colorless_03",
    "name": "달빛부엉이둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "R",
    "setNo": "238/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 100,
    "retreat": 1,
    "weakness": "fighting",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "달빛 날개짓",
        "cost": [
          "colorless"
        ],
        "damage": 30,
        "effect": "트래시 연계. 에너지 부착."
      },
      {
        "name": "초승달 부리",
        "cost": [
          "colorless",
          "colorless",
          "colorless"
        ],
        "damage": 70,
        "effect": "상대 에너지 제거. 벤치 10. 기절 카운터 +1"
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터 +1",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_colorless_a.jpg",
      0,
      1
    ],
    "artSeed": 4238,
    "desc": "보름달 아래 나뭇가지에 앉은 은빛 부엉이. 밤하늘의 비밀을 지키는 현자다."
  },
  {
    "id": "v14_colorless_04",
    "name": "별무리사슴둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "SR",
    "setNo": "239/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 120,
    "retreat": 2,
    "weakness": "fighting",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "은하 뿔빛",
        "cost": [
          "colorless"
        ],
        "damage": 40,
        "effect": "트래시 연계. 에너지 부착."
      },
      {
        "name": "성단 돌진",
        "cost": [
          "colorless",
          "colorless",
          "colorless"
        ],
        "damage": 90,
        "effect": "상대 에너지 제거. 벤치 10. 기절 카운터 +1"
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터 +1",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_colorless_a.jpg",
      1,
      1
    ],
    "artSeed": 4239,
    "desc": "뿔에 은하수가 흐르는 신비로운 사슴 둥켓몬. 별이 쏟아지는 숲의 주인이다."
  },
  {
    "id": "v14_grass_01",
    "name": "새싹공룡둥",
    "kind": "monster",
    "element": "grass",
    "rarity": "C",
    "setNo": "240/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "fire",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "새싹 송곳니",
        "cost": [
          "grass"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 2장 이상이면 이 공격 +10."
      },
      {
        "name": "잎새 돌진",
        "cost": [
          "grass",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 제거 — 기절 카운터: 상대를 기절시킬 때마다 이 카드의 데미지가 10 오른다."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_grass_a.jpg",
      0,
      0
    ],
    "artSeed": 4240,
    "desc": "갓 깨어난 새싹 공룡 둥켓몬. 머리에 돋은 잎사귀가 햇빛을 받으면 반짝인다."
  },
  {
    "id": "v14_grass_02",
    "name": "숲공룡둥",
    "kind": "monster",
    "element": "grass",
    "rarity": "R",
    "setNo": "241/319",
    "stage": "stage1",
    "evolvesFrom": "v14_grass_01",
    "isEx": false,
    "hp": 90,
    "retreat": 2,
    "weakness": "fire",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "덩굴 채찍",
        "cost": [
          "grass"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "숲의 포효",
        "cost": [
          "grass",
          "colorless"
        ],
        "damage": 60,
        "effect": "벤치 20 — 상대 에너지 제거 — 기절 카운터: 상대를 기절시킬 때마다 이 카드의 데미지가 10 오른다."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_grass_a.jpg",
      1,
      0
    ],
    "artSeed": 4241,
    "desc": "새싹공룡둥이 진화한 숲의 수호자. 몸을 감싼 덩굴이 적의 공격을 튕겨 낸다."
  },
  {
    "id": "v14_grass_03",
    "name": "대지 둥타이탄 EX",
    "kind": "monster",
    "element": "grass",
    "rarity": "UR",
    "setNo": "242/319",
    "stage": "stage2",
    "evolvesFrom": "v14_grass_02",
    "isEx": true,
    "hp": 160,
    "retreat": 3,
    "weakness": "fire",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "대지의 숨결",
        "cost": [
          "grass"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "타이탄 분쇄",
        "cost": [
          "grass",
          "grass",
          "colorless"
        ],
        "damage": 120,
        "effect": "벤치 20 — 상대 에너지 제거 — 기절 카운터 +1: EX 피니셔!"
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 20 · 기절 카운터 +1",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_grass_a.jpg",
      0,
      1
    ],
    "artSeed": 4242,
    "desc": "숲공룡둥이 최종 진화한 대지의 거신. 등에 핀 꽃이 필 때마다 산 하나가 새로 깨어난다."
  },
  {
    "id": "v14_grass_04",
    "name": "해바라기햄둥",
    "kind": "monster",
    "element": "grass",
    "rarity": "C",
    "setNo": "243/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": "fire",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "해바라기 씨앗",
        "cost": [
          "grass"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시의 카드 1장을 덱 아래로 보낸 뒤 추가 에너지 부착."
      },
      {
        "name": "햇살 볼링",
        "cost": [
          "grass",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 제거 — 기절 카운터: 상대를 기절시킬 때마다 이 카드의 데미지가 10 오른다."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_grass_a.jpg",
      1,
      1
    ],
    "artSeed": 4243,
    "desc": "해바라기밭을 굴러다니는 햄스터 둥켓몬. 얼굴만 한 해바라기 꽃을 목에 두르고 있다."
  },
  {
    "id": "v14_grass_05",
    "name": "죽순곰둥",
    "kind": "monster",
    "element": "grass",
    "rarity": "C",
    "setNo": "244/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 2,
    "weakness": "fire",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "죽순 깨물기",
        "cost": [
          "grass"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 2장 이상이면 이 공격 +10."
      },
      {
        "name": "대나무 구르기",
        "cost": [
          "grass",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 제거 — 기절 카운터: 상대를 기절시킬 때마다 이 카드의 데미지가 10 오른다."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_grass_b.jpg",
      0,
      0
    ],
    "artSeed": 4244,
    "desc": "대나무 숲에서 태어난 아기 곰 둥켓몬. 죽순 껍질 모자를 쓰고 아침마다 죽순을 깨문다."
  },
  {
    "id": "v14_grass_06",
    "name": "대나무곰둥",
    "kind": "monster",
    "element": "grass",
    "rarity": "R",
    "setNo": "245/319",
    "stage": "stage1",
    "evolvesFrom": "v14_grass_05",
    "isEx": false,
    "hp": 100,
    "retreat": 2,
    "weakness": "fire",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "대나무 창격",
        "cost": [
          "grass"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "죽림 돌풍",
        "cost": [
          "grass",
          "colorless"
        ],
        "damage": 70,
        "effect": "벤치 20 — 상대 에너지 제거 — 기절 카운터: 상대를 기절시킬 때마다 이 카드의 데미지가 10 오른다."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_grass_b.jpg",
      1,
      0
    ],
    "artSeed": 4245,
    "desc": "죽순곰둥이 진화한 대나무 무사. 몸에 두른 대나무 갑옷이 바람처럼 가볍고 단단하다."
  },
  {
    "id": "v14_grass_07",
    "name": "대나무왕곰둥",
    "kind": "monster",
    "element": "grass",
    "rarity": "SR",
    "setNo": "246/319",
    "stage": "stage2",
    "evolvesFrom": "v14_grass_06",
    "isEx": false,
    "hp": 140,
    "retreat": 3,
    "weakness": "fire",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "왕죽순 일격",
        "cost": [
          "grass"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "대나무 왕좌",
        "cost": [
          "grass",
          "grass",
          "colorless"
        ],
        "damage": 110,
        "effect": "벤치 20 — 상대 에너지 제거 — 기절 카운터: 상대를 기절시킬 때마다 이 카드의 데미지가 20 오른다."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_grass_b.jpg",
      0,
      1
    ],
    "artSeed": 4246,
    "desc": "대나무곰둥이 최종 진화한 죽림의 왕. 황금 죽순 왕관을 쓰면 숲 전체가 고개를 숙인다."
  },
  {
    "id": "v14_grass_08",
    "name": "선인장고슴둥",
    "kind": "monster",
    "element": "grass",
    "rarity": "R",
    "setNo": "247/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
    "retreat": 2,
    "weakness": "fire",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "가시 솜털",
        "cost": [
          "grass"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "선인장 폭탄",
        "cost": [
          "grass",
          "colorless"
        ],
        "damage": 60,
        "effect": "벤치 10 — 상대 에너지 제거 — 기절 카운터: 상대를 기절시킬 때마다 이 카드의 데미지가 10 오른다."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_grass_b.jpg",
      1,
      1
    ],
    "artSeed": 4247,
    "desc": "가시가 선인장으로 변한 사막 고슴도치 둥켓몬. 꽃이 필 때마다 오아시스에 단비가 내린다."
  },
  {
    "id": "v14_lightning_01",
    "name": "찌릿고양이둥",
    "kind": "monster",
    "element": "lightning",
    "rarity": "C",
    "setNo": "248/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "fighting",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "정전기 참격",
        "cost": [
          "lightning"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 2장 이상이면 이 공격 +10."
      },
      {
        "name": "지그재그 대시",
        "cost": [
          "lightning",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 제거 — 기절 카운터: 상대를 기절시킬 때마다 이 카드의 데미지가 10 오른다."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_lightning_a.jpg",
      0,
      0
    ],
    "artSeed": 4248,
    "desc": "지붕 위를 뛰어노는 정전기 고양이 둥켓몬. 지그재그 꼬리를 흔들 때마다 찌릿찌릿 불꽃이 튄다."
  },
  {
    "id": "v14_lightning_02",
    "name": "번개호랑이둥",
    "kind": "monster",
    "element": "lightning",
    "rarity": "R",
    "setNo": "249/319",
    "stage": "stage1",
    "evolvesFrom": "v14_lightning_01",
    "isEx": false,
    "hp": 100,
    "retreat": 2,
    "weakness": "fighting",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "번개 할퀴기",
        "cost": [
          "lightning"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "뇌명 강타",
        "cost": [
          "lightning",
          "colorless"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 제거 — 기절 카운터: 상대를 기절시킬 때마다 이 카드의 데미지가 10 오른다."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_lightning_a.jpg",
      1,
      0
    ],
    "artSeed": 4249,
    "desc": "찌릿고양이둥이 진화한 번개의 호랑이. 검은 줄무늬 사이로 푸른 전류가 흐른다."
  },
  {
    "id": "v14_lightning_03",
    "name": "천둥 둥라이거 EX",
    "kind": "monster",
    "element": "lightning",
    "rarity": "UR",
    "setNo": "250/319",
    "stage": "stage2",
    "evolvesFrom": "v14_lightning_02",
    "isEx": true,
    "hp": 160,
    "retreat": 3,
    "weakness": "fighting",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "폭풍 갈기",
        "cost": [
          "lightning"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "천둥 심판",
        "cost": [
          "lightning",
          "lightning",
          "colorless"
        ],
        "damage": 120,
        "effect": "벤치 20 — 상대 에너지 제거 — 기절 카운터 +1: EX 피니셔!"
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 20 · 기절 카운터 +1",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_lightning_a.jpg",
      0,
      1
    ],
    "artSeed": 4250,
    "desc": "번개호랑이둥이 최종 진화한 천둥의 라이거. 먹구름을 갈기처럼 두르고 폭풍을 몰고 다닌다."
  },
  {
    "id": "v14_lightning_04",
    "name": "뇌운까마귀둥",
    "kind": "monster",
    "element": "lightning",
    "rarity": "C",
    "setNo": "251/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": "fighting",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "먹구름 날개",
        "cost": [
          "lightning"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 2장 이상이면 이 공격 +10."
      },
      {
        "name": "번개 부리",
        "cost": [
          "lightning",
          "colorless"
        ],
        "damage": 50,
        "effect": "벤치 10 — 상대 에너지 제거 — 기절 카운터: 상대를 기절시킬 때마다 이 카드의 데미지가 10 오른다."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_lightning_a.jpg",
      1,
      1
    ],
    "artSeed": 4251,
    "desc": "전선 위에 앉아 먹구름을 부르는 까마귀 둥켓몬. 울음소리가 들리면 곧 소나기가 쏟아진다."
  },
  {
    "id": "v14_lightning_05",
    "name": "번개두더지둥",
    "kind": "monster",
    "element": "lightning",
    "rarity": "C",
    "setNo": "252/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "fighting",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "드릴 발톱",
        "cost": [
          "lightning"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 2장 이상이면 이 공격 +10."
      },
      {
        "name": "땅굴 방전",
        "cost": [
          "lightning",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 제거 — 기절 카운터: 상대를 기절시킬 때마다 이 카드의 데미지가 10 오른다."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_lightning_b.jpg",
      0,
      0
    ],
    "artSeed": 4252,
    "desc": "강철 발톱으로 땅을 파는 두더지 둥켓몬. 흙먼지 속에서 번개가 튀어 오른다."
  },
  {
    "id": "v14_lightning_06",
    "name": "발전소두더지둥",
    "kind": "monster",
    "element": "lightning",
    "rarity": "R",
    "setNo": "253/319",
    "stage": "stage1",
    "evolvesFrom": "v14_lightning_05",
    "isEx": false,
    "hp": 100,
    "retreat": 2,
    "weakness": "fighting",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "터빈 회전",
        "cost": [
          "lightning"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "고압 방전",
        "cost": [
          "lightning",
          "colorless"
        ],
        "damage": 80,
        "effect": "벤치 20 — 상대 에너지 제거 — 기절 카운터: 상대를 기절시킬 때마다 이 카드의 데미지가 10 오른다."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_lightning_b.jpg",
      1,
      0
    ],
    "artSeed": 4253,
    "desc": "번개두더지둥이 진화한 발전 두더지. 등에 달린 터빈을 돌려 동굴 하나에 전력을 공급한다."
  },
  {
    "id": "v14_lightning_07",
    "name": "볼트거북둥",
    "kind": "monster",
    "element": "lightning",
    "rarity": "R",
    "setNo": "254/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 90,
    "retreat": 2,
    "weakness": "fighting",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "축전 껍데기",
        "cost": [
          "lightning"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "볼트 크래시",
        "cost": [
          "lightning",
          "lightning"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 제거 — 기절 카운터: 상대를 기절시킬 때마다 이 카드의 데미지가 10 오른다."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_lightning_b.jpg",
      0,
      1
    ],
    "artSeed": 4254,
    "desc": "등딱지에 전지를 단 거북이 둥켓몬. 물가에 앉으면 껍데기가 반짝이며 충전된다."
  },
  {
    "id": "v14_lightning_08",
    "name": "천둥박쥐둥",
    "kind": "monster",
    "element": "lightning",
    "rarity": "SR",
    "setNo": "255/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 120,
    "retreat": 2,
    "weakness": "fighting",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "폭풍 날갯짓",
        "cost": [
          "lightning"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "천둥 낙하",
        "cost": [
          "lightning",
          "lightning",
          "colorless"
        ],
        "damage": 100,
        "effect": "벤치 20 — 상대 에너지 제거 — 기절 카운터: 상대를 기절시킬 때마다 이 카드의 데미지가 20 오른다."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_lightning_b.jpg",
      1,
      1
    ],
    "artSeed": 4255,
    "desc": "뇌우 속을 날아다니는 박쥐 둥켓몬. 번개 모양 귀로 벼락이 떨어질 자리를 미리 읽는다."
  },
  {
    "id": "v14_colorless_05",
    "name": "솜구름양둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "C",
    "setNo": "256/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": "fighting",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "구름 양털",
        "cost": [
          "colorless"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 2장 이상이면 이 공격 +10."
      },
      {
        "name": "하늘 산책",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 제거 — 기절 카운터: 상대를 기절시킬 때마다 이 카드의 데미지가 10 오른다."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_colorless_b.jpg",
      0,
      0
    ],
    "artSeed": 4256,
    "desc": "구름 위를 걷는 솜사탕 양 둥켓몬. 발을 디딜 때마다 무지개 빛 별가루가 흩날린다."
  },
  {
    "id": "v14_colorless_06",
    "name": "구름돌고래둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "R",
    "setNo": "257/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 90,
    "retreat": 2,
    "weakness": "fighting",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "무지개 점프",
        "cost": [
          "colorless"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "구름 파도",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 70,
        "effect": "벤치 20 — 상대 에너지 제거 — 기절 카운터: 상대를 기절시킬 때마다 이 카드의 데미지가 10 오른다."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_colorless_b.jpg",
      1,
      0
    ],
    "artSeed": 4257,
    "desc": "구름바다를 헤엄치는 하늘 돌고래 둥켓몬. 몸을 구르면 등 뒤에 무지개가 그려진다."
  },
  {
    "id": "v14_colorless_07",
    "name": "달빛너구리둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "C",
    "setNo": "258/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": "fighting",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "은빛 앞니",
        "cost": [
          "colorless"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 2장 이상이면 이 공격 +10."
      },
      {
        "name": "달그림자 덮치기",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 제거 — 기절 카운터: 상대를 기절시킬 때마다 이 카드의 데미지가 10 오른다."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_colorless_b.jpg",
      0,
      1
    ],
    "artSeed": 4258,
    "desc": "보름달 아래에서만 모습을 드러내는 너구리 둥켓몬. 줄무늬 꼬리에 은빛 달빛이 머문다."
  },
  {
    "id": "v14_colorless_08",
    "name": "무지개앵무둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "SR",
    "setNo": "259/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 120,
    "retreat": 2,
    "weakness": "fighting",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "프리즘 깃털",
        "cost": [
          "colorless"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "무지개 폭풍",
        "cost": [
          "colorless",
          "colorless",
          "colorless"
        ],
        "damage": 100,
        "effect": "벤치 20 — 상대 에너지 제거 — 기절 카운터: 상대를 기절시킬 때마다 이 카드의 데미지가 20 오른다."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_colorless_b.jpg",
      1,
      1
    ],
    "artSeed": 4259,
    "desc": "깃털 하나하나가 무지개빛인 앵무새 둥켓몬. 날개를 펼치면 하늘에 일곱 빛깔 아치가 뜬다."
  },
  {
    "id": "v14_dark_01",
    "name": "그림자꼬리둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "C",
    "setNo": "260/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "fighting",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "꼬리 그림자",
        "cost": [
          "dark"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +10."
      },
      {
        "name": "그림자 습격",
        "cost": [
          "dark",
          "dark"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 10 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_dark_a.jpg",
      0,
      0
    ],
    "artSeed": 4260,
    "desc": "달빛 골목을 살금살금 걷는 그림자 고양이 둥켓몬. 꼬리에서 피어나는 연기로 어둠을 부른다."
  },
  {
    "id": "v14_dark_02",
    "name": "달그늘둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "C",
    "setNo": "261/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": "fighting",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "초승달 날개",
        "cost": [
          "dark"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "그늘 강하",
        "cost": [
          "dark",
          "dark"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 10 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_dark_a.jpg",
      1,
      0
    ],
    "artSeed": 4261,
    "desc": "초승달 무늬 날개를 단 밤의 임프. 달빛 아래 조용히 활공하며 그늘을 옮겨 다닌다."
  },
  {
    "id": "v14_dark_03",
    "name": "어둠구렁둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "R",
    "setNo": "262/319",
    "stage": "stage1",
    "evolvesFrom": "v14_dark_01",
    "isEx": false,
    "hp": 90,
    "retreat": 2,
    "weakness": "fighting",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "보랏빛 불꽃 갈기",
        "cost": [
          "dark"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "그늘 늑대 돌격",
        "cost": [
          "dark",
          "dark"
        ],
        "damage": 70,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 20 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_dark_a.jpg",
      0,
      1
    ],
    "artSeed": 4262,
    "desc": "그림자꼬리둥이 진화한 모습. 등에서 뿜어 나오는 보랏빛 불꽃으로 밤을 물들인다."
  },
  {
    "id": "v14_dark_04",
    "name": "그늘망령둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "SR",
    "setNo": "263/319",
    "stage": "stage2",
    "evolvesFrom": "v14_dark_03",
    "isEx": false,
    "hp": 120,
    "retreat": 2,
    "weakness": "grass",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "망령 손길",
        "cost": [
          "dark"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "보름달 유령참",
        "cost": [
          "dark",
          "dark"
        ],
        "damage": 90,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 20 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_dark_a.jpg",
      1,
      1
    ],
    "artSeed": 4263,
    "desc": "보름달 아래 나타나는 망령의 주인. 트래시에 쌓인 어둠을 먹고 점점 커진다."
  },
  {
    "id": "v14_dark_05",
    "name": "밤안개둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "C",
    "setNo": "264/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "fighting",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "안개 등불",
        "cost": [
          "dark"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +10."
      },
      {
        "name": "자욱한 밤안개",
        "cost": [
          "dark",
          "dark"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 10 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_dark_b.jpg",
      0,
      0
    ],
    "artSeed": 4264,
    "desc": "작은 보랏빛 등불을 든 밤안개 둥켓몬. 안개 속에서 퐁실퐁실 떠다닌다."
  },
  {
    "id": "v14_dark_06",
    "name": "가면그림둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "R",
    "setNo": "265/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
    "retreat": 1,
    "weakness": "fighting",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "초승달 가면",
        "cost": [
          "dark"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "까마귀 그림자",
        "cost": [
          "dark",
          "dark"
        ],
        "damage": 60,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 10 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_dark_b.jpg",
      1,
      0
    ],
    "artSeed": 4265,
    "desc": "초승달 가면을 쓴 장난꾸러기 그림자 까마귀. 밤마다 사라진 보물을 어딘가에 숨긴다."
  },
  {
    "id": "v14_dark_07",
    "name": "안개도적둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "R",
    "setNo": "266/319",
    "stage": "stage1",
    "evolvesFrom": "v14_dark_05",
    "isEx": false,
    "hp": 100,
    "retreat": 1,
    "weakness": "fighting",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "안개 칼날",
        "cost": [
          "dark"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "그림자 이도류",
        "cost": [
          "dark",
          "dark"
        ],
        "damage": 80,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 20 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_dark_b.jpg",
      0,
      1
    ],
    "artSeed": 4266,
    "desc": "밤안개둥이 진화한 어둠 도적. 안개 스카프를 휘날리며 지붕 위를 누빈다."
  },
  {
    "id": "v14_dark_08",
    "name": "심연왕둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "SR",
    "setNo": "267/319",
    "stage": "stage2",
    "evolvesFrom": "v14_dark_07",
    "isEx": false,
    "hp": 130,
    "retreat": 3,
    "weakness": "grass",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "심연 룬",
        "cost": [
          "dark"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "폭풍 해일",
        "cost": [
          "dark",
          "dark"
        ],
        "damage": 100,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 20 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_dark_b.jpg",
      1,
      1
    ],
    "artSeed": 4267,
    "desc": "깊은 바다 밑 심연에서 올라온 리바이어던의 왕. 몸에 새겨진 룬이 보랏빛으로 빛난다."
  },
  {
    "id": "v14_dark_09",
    "name": "어둠불꽃둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "R",
    "setNo": "268/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
    "retreat": 1,
    "weakness": "fighting",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "보랏빛 불꽃",
        "cost": [
          "dark"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "숯불 폭발",
        "cost": [
          "dark",
          "dark"
        ],
        "damage": 60,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 10 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_dark_c.jpg",
      0,
      0
    ],
    "artSeed": 4268,
    "desc": "검은 불꽃으로 이루어진 장난꾸러기 영혼. 숯불 위에서 신나게 뛰어논다."
  },
  {
    "id": "v14_dark_10",
    "name": "그림자마수둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "SR",
    "setNo": "269/319",
    "stage": "stage1",
    "evolvesFrom": "v14_dark_09",
    "isEx": false,
    "hp": 110,
    "retreat": 2,
    "weakness": "fighting",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "보랏빛 갈기",
        "cost": [
          "dark"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "마수 포효",
        "cost": [
          "dark",
          "dark"
        ],
        "damage": 80,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 20 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_dark_c.jpg",
      1,
      0
    ],
    "artSeed": 4269,
    "desc": "어둠불꽃둥이 진화한 그림자 마수. 갈기에서 타오르는 보랏빛 불꽃이 무시무시하다."
  },
  {
    "id": "v14_dark_11",
    "name": "월식그림둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "SR",
    "setNo": "270/319",
    "stage": "stage1",
    "evolvesFrom": "v14_dark_09",
    "isEx": false,
    "hp": 110,
    "retreat": 2,
    "weakness": "grass",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "월식 룬 숨결",
        "cost": [
          "dark"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "검은 태양 포효",
        "cost": [
          "dark",
          "dark"
        ],
        "damage": 90,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 20 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_dark_c.jpg",
      0,
      1
    ],
    "artSeed": 4270,
    "desc": "검은 태양을 감싸고 하늘을 나는 월식의 뱀. 별빛을 삼키며 어둠을 더욱 깊게 만든다."
  },
  {
    "id": "v14_dark_12",
    "name": "심연마왕둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "UR",
    "setNo": "271/319",
    "stage": "stage2",
    "evolvesFrom": "v14_dark_10",
    "isEx": true,
    "hp": 150,
    "retreat": 3,
    "weakness": "fighting",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "어둠 군주의 손",
        "cost": [
          "dark"
        ],
        "damage": 50,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "심연 종말",
        "cost": [
          "dark",
          "dark"
        ],
        "damage": 120,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 20 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_dark_c.jpg",
      1,
      1
    ],
    "artSeed": 4271,
    "desc": "그림자마수둥이 최종 진화한 심연의 마왕. 그림자 왕좌에서 어둠의 군단을 다스린다."
  },
  {
    "id": "v14_psychic_01",
    "name": "사이코둥",
    "kind": "monster",
    "element": "psychic",
    "rarity": "C",
    "setNo": "272/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "dark",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "사이코 파동",
        "cost": [
          "psychic"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +10."
      },
      {
        "name": "뇌파 폭발",
        "cost": [
          "psychic",
          "psychic"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 10 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_psychic_a.jpg",
      0,
      0
    ],
    "artSeed": 4272,
    "desc": "머리 위에 살아 있는 뇌 모양 오브를 띄운 장난꾸러기 초능력 임프."
  },
  {
    "id": "v14_psychic_02",
    "name": "최면진자둥",
    "kind": "monster",
    "element": "psychic",
    "rarity": "C",
    "setNo": "273/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": "dark",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "진자 흔들기",
        "cost": [
          "psychic"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +10."
      },
      {
        "name": "최면 스파이럴",
        "cost": [
          "psychic",
          "psychic"
        ],
        "damage": 50,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 10 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_psychic_a.jpg",
      1,
      0
    ],
    "artSeed": 4273,
    "desc": "은빛 진자를 흔들어 눈을 뱅뱅 돌게 만드는 고양이 초능력자."
  },
  {
    "id": "v14_psychic_03",
    "name": "염력구슬둥",
    "kind": "monster",
    "element": "psychic",
    "rarity": "R",
    "setNo": "274/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
    "retreat": 2,
    "weakness": "metal",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "염력 구슬",
        "cost": [
          "psychic"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "구슬 연쇄 폭발",
        "cost": [
          "psychic",
          "psychic"
        ],
        "damage": 60,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 20 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_psychic_a.jpg",
      0,
      1
    ],
    "artSeed": 4274,
    "desc": "다섯 개의 빛나는 구슬을 자유자재로 띄우는 염력 둥켓몬. 우주 공간이 무대다."
  },
  {
    "id": "v14_psychic_04",
    "name": "텔레파시둥",
    "kind": "monster",
    "element": "psychic",
    "rarity": "SR",
    "setNo": "275/319",
    "stage": "stage1",
    "evolvesFrom": "v14_psychic_01",
    "isEx": false,
    "hp": 100,
    "retreat": 2,
    "weakness": "dark",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "제3의 눈",
        "cost": [
          "psychic"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "텔레파시 소용돌이",
        "cost": [
          "psychic",
          "psychic"
        ],
        "damage": 80,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 20 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_psychic_a.jpg",
      1,
      1
    ],
    "artSeed": 4275,
    "desc": "사이코둥이 진화한 우아한 초능력 여우. 이마의 제3의 눈으로 상대 마음을 읽는다."
  },
  {
    "id": "v14_psychic_05",
    "name": "꿈결둥",
    "kind": "monster",
    "element": "psychic",
    "rarity": "R",
    "setNo": "276/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": "dark",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "별빛 양털",
        "cost": [
          "psychic"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "꿈결 구름",
        "cost": [
          "psychic",
          "psychic"
        ],
        "damage": 50,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 10 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_psychic_b.jpg",
      0,
      0
    ],
    "artSeed": 4276,
    "desc": "분홍빛 꿈구름 위를 둥실둥실 떠다니는 라벤더 양 둥켓몬. 별과 초승달이 함께 따라다닌다."
  },
  {
    "id": "v14_psychic_06",
    "name": "예지안둥",
    "kind": "monster",
    "element": "psychic",
    "rarity": "R",
    "setNo": "277/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
    "retreat": 2,
    "weakness": "dark",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "예지의 눈",
        "cost": [
          "psychic"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "별자리 부엉이",
        "cost": [
          "psychic",
          "psychic"
        ],
        "damage": 60,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 20 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_psychic_b.jpg",
      1,
      0
    ],
    "artSeed": 4277,
    "desc": "별자리 책 사이에 앉아 미래를 내다보는 신비한 부엉이. 이마의 수정 제3안이 반짝인다."
  },
  {
    "id": "v14_psychic_07",
    "name": "환각술사둥",
    "kind": "monster",
    "element": "psychic",
    "rarity": "SR",
    "setNo": "278/319",
    "stage": "stage1",
    "evolvesFrom": "v14_psychic_05",
    "isEx": false,
    "hp": 110,
    "retreat": 2,
    "weakness": "dark",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "거울 환각",
        "cost": [
          "psychic"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "분홍 연기 마술",
        "cost": [
          "psychic",
          "psychic"
        ],
        "damage": 90,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 20 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_psychic_b.jpg",
      0,
      1
    ],
    "artSeed": 4278,
    "desc": "꿈결둥이 진화한 환각술사. 수많은 거울과 분홍 연기로 관객을 홀린다."
  },
  {
    "id": "v14_psychic_08",
    "name": "초월신둥",
    "kind": "monster",
    "element": "psychic",
    "rarity": "UR",
    "setNo": "279/319",
    "stage": "stage2",
    "evolvesFrom": "v14_psychic_07",
    "isEx": true,
    "hp": 160,
    "retreat": 3,
    "weakness": "metal",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "별의 가호",
        "cost": [
          "psychic"
        ],
        "damage": 50,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "초월 심판",
        "cost": [
          "psychic",
          "psychic"
        ],
        "damage": 120,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 20 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_psychic_b.jpg",
      1,
      1
    ],
    "artSeed": 4279,
    "desc": "환각술사둥이 최종 진화한 초월의 신. 은하를 두른 몸과 황금 후광으로 우주를 내려다본다."
  },
  {
    "id": "v14_fight_01",
    "name": "석주먹둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "C",
    "setNo": "280/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "psychic",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "돌멩이 잽",
        "cost": [
          "fighting"
        ],
        "damage": 20,
        "effect": "에너지 부착"
      },
      {
        "name": "주먹 강타",
        "cost": [
          "fighting",
          "colorless"
        ],
        "damage": 40,
        "effect": "상대 에너지 제거 · 벤치 10 · 기절 카운터"
      }
    ],
    "effectText": "에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_fight_a.jpg",
      0,
      0
    ],
    "artSeed": 4280,
    "desc": "이끼 낀 바위를 주먹 삼아 링을 울리는 돌 골렘 복서. 웃는 얼굴과 달리 빨간 글러브 한 방이 따끔하다."
  },
  {
    "id": "v14_fight_02",
    "name": "바위태권둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "C",
    "setNo": "281/319",
    "stage": "stage1",
    "evolvesFrom": "v14_fight_01",
    "isEx": false,
    "hp": 90,
    "retreat": 1,
    "weakness": "psychic",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "돌려차기",
        "cost": [
          "fighting"
        ],
        "damage": 30,
        "effect": "에너지 부착 · 기절 카운터"
      },
      {
        "name": "바위 발차기",
        "cost": [
          "fighting",
          "fighting"
        ],
        "damage": 60,
        "effect": "상대 에너지 제거 · 벤치 10 · 트래시 연계"
      }
    ],
    "effectText": "에너지 부착 · 상대 에너지 제거 · 벤치 10 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_fight_a.jpg",
      1,
      0
    ],
    "artSeed": 4281,
    "desc": "도복을 입은 바위 골렘 태권도 사범. 흩날리는 낙엽보다 빠른 발차기를 자랑한다."
  },
  {
    "id": "v14_fight_03",
    "name": "호랑권둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "R",
    "setNo": "282/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
    "retreat": 1,
    "weakness": "psychic",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "범호권",
        "cost": [
          "fighting"
        ],
        "damage": 30,
        "effect": "에너지 부착"
      },
      {
        "name": "호랑 발톱 강타",
        "cost": [
          "fighting",
          "colorless"
        ],
        "damage": 50,
        "effect": "트래시 연계 · 벤치 10 · 기절 카운터. 상대 에너지 제거."
      }
    ],
    "effectText": "에너지 부착 · 트래시 연계 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_fight_a.jpg",
      0,
      1
    ],
    "artSeed": 4282,
    "desc": "줄무늬 복근과 민첩한 꼬리를 가진 호랑이 권법가. 등불 아래 도장에서 매일 천 번의 정권을 쏜다."
  },
  {
    "id": "v14_fight_04",
    "name": "쌍권귀둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "SR",
    "setNo": "283/319",
    "stage": "stage1",
    "evolvesFrom": "v14_fight_03",
    "isEx": false,
    "hp": 120,
    "retreat": 2,
    "weakness": "psychic",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "귀신 장타",
        "cost": [
          "fighting",
          "fighting"
        ],
        "damage": 60,
        "effect": "에너지 부착 · 기절 카운터"
      },
      {
        "name": "쌍권 폭발",
        "cost": [
          "fighting",
          "fighting",
          "colorless"
        ],
        "damage": 90,
        "effect": "상대 에너지 제거 · 벤치 20 · 트래시 연계"
      }
    ],
    "effectText": "에너지 부착 · 상대 에너지 제거 · 벤치 20 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_fight_a.jpg",
      1,
      1
    ],
    "artSeed": 4283,
    "desc": "붉은 밧줄 허리띠를 두른 흑철 사슬귀. 씨름판에 오르면 관중의 함성이 절로 터져 나온다."
  },
  {
    "id": "v14_fight_05",
    "name": "황사권둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "R",
    "setNo": "284/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
    "retreat": 1,
    "weakness": "psychic",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "모래 잽",
        "cost": [
          "fighting"
        ],
        "damage": 20,
        "effect": "에너지 부착"
      },
      {
        "name": "모래 폭풍권",
        "cost": [
          "fighting",
          "colorless"
        ],
        "damage": 40,
        "effect": "상대 에너지 제거 · 벤치 10 · 기절 카운터"
      }
    ],
    "effectText": "에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_fight_b.jpg",
      0,
      0
    ],
    "artSeed": 4284,
    "desc": "황금빛 모래를 두른 사막 권법가. 초승달 모양 귀가 바람을 읽어 눈에 들어오는 모래를 피한다."
  },
  {
    "id": "v14_fight_06",
    "name": "사막강권둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "R",
    "setNo": "285/319",
    "stage": "stage1",
    "evolvesFrom": "v14_fight_05",
    "isEx": false,
    "hp": 100,
    "retreat": 2,
    "weakness": "psychic",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "붕대 연타",
        "cost": [
          "fighting"
        ],
        "damage": 40,
        "effect": "에너지 부착 · 기절 카운터"
      },
      {
        "name": "사막 돌풍권",
        "cost": [
          "fighting",
          "fighting"
        ],
        "damage": 70,
        "effect": "트래시 연계 · 벤치 20 · 상대 에너지 제거"
      }
    ],
    "effectText": "에너지 부착 · 트래시 연계 · 벤치 20 · 상대 에너지 제거 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_fight_b.jpg",
      1,
      0
    ],
    "artSeed": 4285,
    "desc": "온몸에 붕대와 판금을 두른 사막의 강권 파이터. 몸 주위를 도는 모래 회오리가 공격을 흘려낸다."
  },
  {
    "id": "v14_fight_07",
    "name": "화염권둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "SR",
    "setNo": "286/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 120,
    "retreat": 2,
    "weakness": "psychic",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "불꽃 잽",
        "cost": [
          "fighting"
        ],
        "damage": 30,
        "effect": "에너지 부착"
      },
      {
        "name": "화염 연속권",
        "cost": [
          "fighting",
          "fighting"
        ],
        "damage": 80,
        "effect": "상대 에너지 제거 · 벤치 10 · 기절 카운터"
      }
    ],
    "effectText": "에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_fight_b.jpg",
      0,
      1
    ],
    "artSeed": 4286,
    "desc": "화산 사원에서 수행 중인 불꽃 주먹 권법가. 두 주먹에 타오르는 불이 꺼지지 않는다."
  },
  {
    "id": "v14_fight_08",
    "name": "폭염투신 둥켄 EX",
    "kind": "monster",
    "element": "fighting",
    "rarity": "UR",
    "setNo": "287/319",
    "stage": "stage1",
    "evolvesFrom": "v14_fight_07",
    "isEx": true,
    "hp": 160,
    "retreat": 3,
    "weakness": "psychic",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "작열 투신권",
        "cost": [
          "fighting"
        ],
        "damage": 60,
        "effect": "에너지 부착 · 기절 카운터"
      },
      {
        "name": "폭염 파이널 피스트",
        "cost": [
          "fighting",
          "fighting",
          "colorless"
        ],
        "damage": 120,
        "effect": "상대 에너지 제거 · 트래시 연계 · 벤치 20"
      }
    ],
    "effectText": "에너지 부착 · 상대 에너지 제거 · 트래시 연계 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_fight_b.jpg",
      1,
      1
    ],
    "artSeed": 4287,
    "desc": "불꽃 후광과 황금 허리띠를 두른 폭염의 투신. 용암 분화구를 무대로 한 방이 아레나를 녹인다."
  },
  {
    "id": "v14_metal_01",
    "name": "황금톱니둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "C",
    "setNo": "288/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 2,
    "weakness": "fire",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "톱니 펀치",
        "cost": [
          "metal"
        ],
        "damage": 20,
        "effect": "에너지 부착"
      },
      {
        "name": "렌치 후려치기",
        "cost": [
          "metal",
          "colorless"
        ],
        "damage": 40,
        "effect": "상대 에너지 제거 · 벤치 10 · 기절 카운터"
      }
    ],
    "effectText": "에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_metal_a.jpg",
      0,
      0
    ],
    "artSeed": 4288,
    "desc": "황금 톱니 투구를 쓴 공방의 귀염둥이 로봇. 양손의 렌치로 고장 난 것도 상대도 고쳐 버린다."
  },
  {
    "id": "v14_metal_02",
    "name": "기어로봇둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "C",
    "setNo": "289/319",
    "stage": "stage1",
    "evolvesFrom": "v14_metal_01",
    "isEx": false,
    "hp": 100,
    "retreat": 2,
    "weakness": "fire",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "회전 톱날",
        "cost": [
          "metal"
        ],
        "damage": 40,
        "effect": "에너지 부착 · 기절 카운터"
      },
      {
        "name": "기어 풀가동",
        "cost": [
          "metal",
          "metal"
        ],
        "damage": 70,
        "effect": "트래시 연계 · 벤치 10 · 상대 에너지 제거"
      }
    ],
    "effectText": "에너지 부착 · 트래시 연계 · 벤치 10 · 상대 에너지 제거 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_metal_a.jpg",
      1,
      0
    ],
    "artSeed": 4289,
    "desc": "리벳 박힌 강철 장갑과 회전 톱날 팔을 단 공장 로봇. 가슴의 톱니가 돌기 시작하면 공격 개시다."
  },
  {
    "id": "v14_metal_03",
    "name": "강철기사둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "R",
    "setNo": "290/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 90,
    "retreat": 2,
    "weakness": "fire",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "방패 밀치기",
        "cost": [
          "metal"
        ],
        "damage": 30,
        "effect": "에너지 부착"
      },
      {
        "name": "강철 베기",
        "cost": [
          "metal",
          "colorless"
        ],
        "damage": 50,
        "effect": "상대 에너지 제거 · 벤치 10 · 기절 카운터"
      }
    ],
    "effectText": "에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_metal_a.jpg",
      0,
      1
    ],
    "artSeed": 4290,
    "desc": "번쩍이는 강철 갑옷으로 대장간 불빛을 받는 기사. 큼직한 방패 하나로 모든 공격을 틀어막는다."
  },
  {
    "id": "v14_metal_04",
    "name": "철벽기사둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "SR",
    "setNo": "291/319",
    "stage": "stage1",
    "evolvesFrom": "v14_metal_03",
    "isEx": false,
    "hp": 130,
    "retreat": 2,
    "weakness": "fire",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "철벽 돌격",
        "cost": [
          "metal",
          "metal"
        ],
        "damage": 60,
        "effect": "에너지 부착 · 기절 카운터"
      },
      {
        "name": "성벽 창 찌르기",
        "cost": [
          "metal",
          "metal",
          "colorless"
        ],
        "damage": 100,
        "effect": "상대 에너지 제거 · 벤치 20 · 트래시 연계"
      }
    ],
    "effectText": "에너지 부착 · 상대 에너지 제거 · 벤치 20 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_metal_a.jpg",
      1,
      1
    ],
    "artSeed": 4291,
    "desc": "용광로 불꽃을 등에 진 중장갑 성채 기사. 탑처럼 큰 방패와 강철 창으로 전선을 지킨다."
  },
  {
    "id": "v14_metal_05",
    "name": "자석둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "R",
    "setNo": "292/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 90,
    "retreat": 1,
    "weakness": "fire",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "자력 펀치",
        "cost": [
          "metal"
        ],
        "damage": 30,
        "effect": "에너지 부착"
      },
      {
        "name": "자석 폭발",
        "cost": [
          "metal",
          "colorless"
        ],
        "damage": 50,
        "effect": "상대 에너지 제거 · 벤치 10 · 기절 카운터"
      }
    ],
    "effectText": "에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_metal_b.jpg",
      0,
      0
    ],
    "artSeed": 4292,
    "desc": "고철장을 떠다니는 스프링 몸통의 자석 정령. 나사와 못을 척척 끌어당겨 무기로 휘두른다."
  },
  {
    "id": "v14_metal_06",
    "name": "전자석둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "R",
    "setNo": "293/319",
    "stage": "stage1",
    "evolvesFrom": "v14_metal_05",
    "isEx": false,
    "hp": 110,
    "retreat": 2,
    "weakness": "fire",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "번개 자기장",
        "cost": [
          "metal"
        ],
        "damage": 40,
        "effect": "에너지 부착 · 기절 카운터"
      },
      {
        "name": "철검 소용돌이",
        "cost": [
          "metal",
          "metal"
        ],
        "damage": 80,
        "effect": "트래시 연계 · 벤치 20 · 상대 에너지 제거"
      }
    ],
    "effectText": "에너지 부착 · 트래시 연계 · 벤치 20 · 상대 에너지 제거 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_metal_b.jpg",
      1,
      0
    ],
    "artSeed": 4293,
    "desc": "푸른 번개를 두른 전자석 골렘. 공중에 띄운 강철검들이 번쩍이며 한꺼번에 쏟아진다."
  },
  {
    "id": "v14_metal_07",
    "name": "강철룡둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "SR",
    "setNo": "294/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 120,
    "retreat": 2,
    "weakness": "fire",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "날개 강철 베기",
        "cost": [
          "metal"
        ],
        "damage": 40,
        "effect": "에너지 부착"
      },
      {
        "name": "메탈 브레스",
        "cost": [
          "metal",
          "metal"
        ],
        "damage": 90,
        "effect": "상대 에너지 제거 · 벤치 10 · 기절 카운터"
      }
    ],
    "effectText": "에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_metal_b.jpg",
      0,
      1
    ],
    "artSeed": 4294,
    "desc": "공장 굴뚝 위를 활공하는 크롬빛 강철 드래곤. 칼날 깃털 날개가 스치는 것만으로 철판이 갈라진다."
  },
  {
    "id": "v14_metal_08",
    "name": "강철제왕 둥제라 EX",
    "kind": "monster",
    "element": "metal",
    "rarity": "UR",
    "setNo": "295/319",
    "stage": "stage1",
    "evolvesFrom": "v14_metal_07",
    "isEx": true,
    "hp": 160,
    "retreat": 3,
    "weakness": "fire",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "제왕 캐논",
        "cost": [
          "metal"
        ],
        "damage": 60,
        "effect": "에너지 부착 · 기절 카운터"
      },
      {
        "name": "강철제왕 포격",
        "cost": [
          "metal",
          "metal",
          "colorless"
        ],
        "damage": 120,
        "effect": "상대 에너지 제거 · 트래시 연계 · 벤치 20"
      }
    ],
    "effectText": "에너지 부착 · 상대 에너지 제거 · 트래시 연계 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_metal_b.jpg",
      1,
      1
    ],
    "artSeed": 4295,
    "desc": "황금 티타늄 날개와 어깨 캐논을 단 강철 제국의 제왕. 가슴 원자로가 빛나면 도시 전체가 숙연해진다."
  },
  {
    "id": "v14_psychic_09",
    "name": "염력임프둥",
    "kind": "monster",
    "element": "psychic",
    "rarity": "C",
    "setNo": "296/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "dark",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "숟가락 염력",
        "cost": [
          "psychic"
        ],
        "damage": 20,
        "effect": "에너지 부착"
      },
      {
        "name": "영혼 불꽃",
        "cost": [
          "psychic",
          "colorless"
        ],
        "damage": 40,
        "effect": "상대 에너지 제거 · 벤치 10 · 기절 카운터"
      }
    ],
    "effectText": "에너지 부착 · 상대 에너지 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_psychic_c.jpg",
      0,
      0
    ],
    "artSeed": 4296,
    "desc": "별자리 도서관을 떠도는 보랏빛 임프. 커다란 숟가락 하나를 염력으로 띄워 장난을 친다."
  },
  {
    "id": "v14_psychic_10",
    "name": "염력술사둥",
    "kind": "monster",
    "element": "psychic",
    "rarity": "R",
    "setNo": "297/319",
    "stage": "stage1",
    "evolvesFrom": "v14_psychic_09",
    "isEx": false,
    "hp": 100,
    "retreat": 1,
    "weakness": "dark",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "부유 마법진",
        "cost": [
          "psychic"
        ],
        "damage": 40,
        "effect": "에너지 부착 · 기절 카운터"
      },
      {
        "name": "염력 폭풍",
        "cost": [
          "psychic",
          "psychic"
        ],
        "damage": 70,
        "effect": "트래시 연계 · 벤치 10 · 상대 에너지 제거"
      }
    ],
    "effectText": "에너지 부착 · 트래시 연계 · 벤치 10 · 상대 에너지 제거 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_psychic_c.jpg",
      1,
      0
    ],
    "artSeed": 4297,
    "desc": "보랏빛 망토를 휘날리며 책과 수정을 자유자재로 띄우는 염력 술사. 성운이 그의 옷자락을 따라 흐른다."
  },
  {
    "id": "v14_psychic_11",
    "name": "예지무녀둥",
    "kind": "monster",
    "element": "psychic",
    "rarity": "SR",
    "setNo": "298/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 110,
    "retreat": 2,
    "weakness": "dark",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "수정구 예언",
        "cost": [
          "psychic"
        ],
        "damage": 30,
        "effect": "에너지 부착"
      },
      {
        "name": "제3의 눈",
        "cost": [
          "psychic",
          "colorless"
        ],
        "damage": 70,
        "effect": "상대 에너지 제거 · 벤치 20 · 기절 카운터"
      }
    ],
    "effectText": "에너지 부착 · 상대 에너지 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_psychic_c.jpg",
      0,
      1
    ],
    "artSeed": 4298,
    "desc": "홍금 휘장 아래 수정구를 감싸 쥔 예지 무녀. 이마 위 신비한 눈이 미래의 승부를 미리 본다."
  },
  {
    "id": "v14_psychic_12",
    "name": "차원초월 둥오라 EX",
    "kind": "monster",
    "element": "psychic",
    "rarity": "UR",
    "setNo": "299/319",
    "stage": "stage1",
    "evolvesFrom": "v14_psychic_11",
    "isEx": true,
    "hp": 160,
    "retreat": 2,
    "weakness": "dark",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "성운 염력",
        "cost": [
          "psychic"
        ],
        "damage": 60,
        "effect": "에너지 부착 · 기절 카운터"
      },
      {
        "name": "차원 붕괴",
        "cost": [
          "psychic",
          "psychic",
          "colorless"
        ],
        "damage": 120,
        "effect": "상대 에너지 제거 · 트래시 연계 · 벤치 20"
      }
    ],
    "effectText": "에너지 부착 · 상대 에너지 제거 · 트래시 연계 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_psychic_c.jpg",
      1,
      1
    ],
    "artSeed": 4299,
    "desc": "은하 후광을 이고 차원문을 여는 초월 존재. 몸을 감싼 룬 문자들이 마지막 공격을 예고한다."
  },
  {
    "id": "v14_dragon_01",
    "name": "새끼비룡둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "C",
    "setNo": "300/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "fairy",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "아기 불꽃숨결",
        "cost": [
          "dragon"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +10."
      },
      {
        "name": "꼬리 두드리기",
        "cost": [
          "dragon",
          "dragon"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 10 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_dragon_a.jpg",
      0,
      0
    ],
    "artSeed": 4300,
    "desc": "바위 둥지에서 보석을 꼭 안고 웃는 아기 드래곤 둥켓몬. 첫 비행을 기다리며 꼬리를 파닥거린다."
  },
  {
    "id": "v14_dragon_02",
    "name": "불씨도마뱀둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "C",
    "setNo": "301/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": "fairy",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "불씨 콕",
        "cost": [
          "dragon"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +10."
      },
      {
        "name": "화염 혀 놀림",
        "cost": [
          "dragon",
          "dragon"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 10 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_dragon_a.jpg",
      1,
      0
    ],
    "artSeed": 4301,
    "desc": "용암 지대를 어슬렁거리는 불씨 도마뱀 둥켓몬. 몸의 균열마다 작은 불꽃이 속삭인다."
  },
  {
    "id": "v14_dragon_03",
    "name": "비늘날개둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "R",
    "setNo": "302/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 90,
    "retreat": 2,
    "weakness": "fairy",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "호수 비늘베기",
        "cost": [
          "dragon"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "물안개 날개짓",
        "cost": [
          "dragon",
          "dragon"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 10 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_dragon_a.jpg",
      0,
      1
    ],
    "artSeed": 4302,
    "desc": "잔잔한 산호 호수 위를 미끄러지듯 나는 비늘 날개 둥켓몬. 물빛 비늘이 햇살을 쪼갠다."
  },
  {
    "id": "v14_dragon_04",
    "name": "뇌룡둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "R",
    "setNo": "303/319",
    "stage": "stage1",
    "evolvesFrom": "v14_dragon_03",
    "isEx": false,
    "hp": 100,
    "retreat": 2,
    "weakness": "fairy",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "번개 뿔 찌르기",
        "cost": [
          "dragon"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "천둥 날개 폭풍",
        "cost": [
          "dragon",
          "dragon"
        ],
        "damage": 80,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 20 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_dragon_a.jpg",
      1,
      1
    ],
    "artSeed": 4303,
    "desc": "번개 뿔을 세운 뇌룡 둥켓몬. 천둥구름 속에서 날개를 펼치면 벼락이 춤춘다."
  },
  {
    "id": "v14_dragon_05",
    "name": "바다비늘둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "C",
    "setNo": "304/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "fairy",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "물보라 물기",
        "cost": [
          "dragon"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +10."
      },
      {
        "name": "파도 휘감기",
        "cost": [
          "dragon",
          "dragon"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 10 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_dragon_b.jpg",
      0,
      0
    ],
    "artSeed": 4304,
    "desc": "거친 파도 위로 솟구치는 바다 뱀 드래곤 둥켓몬. 비늘에서 소금기 어린 반짝임이 흐른다."
  },
  {
    "id": "v14_dragon_06",
    "name": "결정비룡둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "R",
    "setNo": "305/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
    "retreat": 1,
    "weakness": "fairy",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "수정 빛줄기",
        "cost": [
          "dragon"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "프리즘 날개 베기",
        "cost": [
          "dragon",
          "dragon"
        ],
        "damage": 60,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 10 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_dragon_b.jpg",
      1,
      0
    ],
    "artSeed": 4305,
    "desc": "수정 동굴을 지키는 프리즘 비룡 둥켓몬. 윙 하나하나가 무지개빛 수정으로 빛난다."
  },
  {
    "id": "v14_dragon_07",
    "name": "화산용둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "R",
    "setNo": "306/319",
    "stage": "stage1",
    "evolvesFrom": "v14_dragon_02",
    "isEx": false,
    "hp": 100,
    "retreat": 2,
    "weakness": "fairy",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "용암 발톱",
        "cost": [
          "dragon"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "분화 포효",
        "cost": [
          "dragon",
          "dragon"
        ],
        "damage": 80,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 20 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_dragon_b.jpg",
      0,
      1
    ],
    "artSeed": 4306,
    "desc": "불씨도마뱀둥이 화산의 열기를 삼키고 진화한 모습. 흑요석 비늘 사이로 마그마가 흐른다."
  },
  {
    "id": "v14_dragon_08",
    "name": "황금성룡둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "SR",
    "setNo": "307/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 120,
    "retreat": 2,
    "weakness": "fairy",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "황금 빛살",
        "cost": [
          "dragon"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "성광 심판",
        "cost": [
          "dragon",
          "dragon"
        ],
        "damage": 90,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 20 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_dragon_b.jpg",
      1,
      1
    ],
    "artSeed": 4307,
    "desc": "빛의 신전에 내려앉은 황금빛 성룡 둥켓몬. 날갯짓마다 눈부신 후광이 퍼진다."
  },
  {
    "id": "v14_dragon_09",
    "name": "그림자날개룡둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "R",
    "setNo": "308/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
    "retreat": 1,
    "weakness": "fairy",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "보랏빛 안개베기",
        "cost": [
          "dragon"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "월광 그림자 강하",
        "cost": [
          "dragon",
          "dragon"
        ],
        "damage": 60,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 10 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_dragon_c.jpg",
      0,
      0
    ],
    "artSeed": 4308,
    "desc": "달빛 폐허에 숨어드는 어둠 날개 둥켓몬. 보랏빛 안개가 발끝을 따라 흐른다."
  },
  {
    "id": "v14_dragon_10",
    "name": "폭풍비룡둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "SR",
    "setNo": "309/319",
    "stage": "stage1",
    "evolvesFrom": "v14_dragon_09",
    "isEx": false,
    "hp": 110,
    "retreat": 2,
    "weakness": "fairy",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "번개 날개 치기",
        "cost": [
          "dragon"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "폭풍 소용돌이",
        "cost": [
          "dragon",
          "dragon"
        ],
        "damage": 90,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 20 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_dragon_c.jpg",
      1,
      0
    ],
    "artSeed": 4309,
    "desc": "그림자날개룡둥이 뇌운을 만나 진화한 폭풍 비룡. 하얀 번개 날개가 소용돌이를 가른다."
  },
  {
    "id": "v14_dragon_11",
    "name": "하늘군주둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "SR",
    "setNo": "310/319",
    "stage": "stage1",
    "evolvesFrom": "v14_dragon_10",
    "isEx": false,
    "hp": 120,
    "retreat": 2,
    "weakness": "fairy",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "노을 날개짓",
        "cost": [
          "dragon"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "천공 강하",
        "cost": [
          "dragon",
          "dragon"
        ],
        "damage": 90,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 20 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_dragon_c.jpg",
      0,
      1
    ],
    "artSeed": 4310,
    "desc": "노을 구름 바다를 누비는 하늘의 군주 둥켓몬. 하늘빛 비늘이 황혼을 머금는다."
  },
  {
    "id": "v14_dragon_12",
    "name": "성룡제둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "UR",
    "setNo": "311/319",
    "stage": "stage2",
    "evolvesFrom": "v14_dragon_11",
    "isEx": true,
    "hp": 150,
    "retreat": 3,
    "weakness": "fairy",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "성운 룬 숨결",
        "cost": [
          "dragon"
        ],
        "damage": 50,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "은하 종말 심판",
        "cost": [
          "dragon",
          "dragon"
        ],
        "damage": 120,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 20 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_dragon_c.jpg",
      1,
      1
    ],
    "artSeed": 4311,
    "desc": "은하를 등에 두른 성룡제 둥켓몬. 별빛 왕관을 쓰고 우주의 질서를 지킨다."
  },
  {
    "id": "v14_fairy_01",
    "name": "꽃잎요정둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "C",
    "setNo": "312/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "metal",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "꽃잎 흩뿌리기",
        "cost": [
          "fairy"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +10."
      },
      {
        "name": "튤립 꽃잎 회오리",
        "cost": [
          "fairy",
          "fairy"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 10 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_fairy_a.jpg",
      0,
      0
    ],
    "artSeed": 4312,
    "desc": "꽃밭 사이를 맴도는 꽃잎 요정 둥켓몬. 지나가는 자리마다 꽃향기가 남는다."
  },
  {
    "id": "v14_fairy_02",
    "name": "별가루픽시둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "C",
    "setNo": "313/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": "metal",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "별가루 반짝",
        "cost": [
          "fairy"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +10."
      },
      {
        "name": "유성 픽시 빔",
        "cost": [
          "fairy",
          "fairy"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 10 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_fairy_a.jpg",
      1,
      0
    ],
    "artSeed": 4313,
    "desc": "별똥별이 쏟아지는 들판의 별가루 픽시 둥켓몬. 몸 전체가 은은한 별빛으로 반짝인다."
  },
  {
    "id": "v14_fairy_03",
    "name": "버섯요정둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "R",
    "setNo": "314/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
    "retreat": 1,
    "weakness": "metal",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "포자 폴짝",
        "cost": [
          "fairy"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "버섯 갓 돌진",
        "cost": [
          "fairy",
          "fairy"
        ],
        "damage": 60,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 10 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_fairy_a.jpg",
      0,
      1
    ],
    "artSeed": 4314,
    "desc": "붉은 버섯 갓을 쓰고 숲길을 뛰어노는 버섯 요정 둥켓몬. 포자가 춤추듯 흩날린다."
  },
  {
    "id": "v14_fairy_04",
    "name": "달빛유니콘둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "SR",
    "setNo": "315/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 110,
    "retreat": 2,
    "weakness": "metal",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "달빛 뿔빛",
        "cost": [
          "fairy"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "보름달 유성 돌진",
        "cost": [
          "fairy",
          "fairy"
        ],
        "damage": 80,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 20 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_fairy_a.jpg",
      1,
      1
    ],
    "artSeed": 4315,
    "desc": "보름달 아래 은빛 갈기를 흩날리는 달빛 유니콘 둥켓몬. 초승달 뿔에서 달빛이 흘러내린다."
  },
  {
    "id": "v14_fairy_05",
    "name": "사탕요정둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "C",
    "setNo": "316/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "metal",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "솜사탕 뿜뿜",
        "cost": [
          "fairy"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +10."
      },
      {
        "name": "사탕 폭풍",
        "cost": [
          "fairy",
          "fairy"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 10 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_fairy_b.jpg",
      0,
      0
    ],
    "artSeed": 4316,
    "desc": "솜사탕 같은 날개를 단 사탕 요정 둥켓몬. 달콤한 향기에 지나가는 모두가 미소 짓는다."
  },
  {
    "id": "v14_fairy_06",
    "name": "수정날개둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "R",
    "setNo": "317/319",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
    "retreat": 1,
    "weakness": "metal",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "수정 가루",
        "cost": [
          "fairy"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "오로라 날개짓",
        "cost": [
          "fairy",
          "fairy"
        ],
        "damage": 60,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 10 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_fairy_b.jpg",
      1,
      0
    ],
    "artSeed": 4317,
    "desc": "수정 정원에서 반짝이는 유리 날개 요정 둥켓몬. 날개를 펼치면 무지개 빛가루가 쏟아진다."
  },
  {
    "id": "v14_fairy_07",
    "name": "여왕꽃요정둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "SR",
    "setNo": "318/319",
    "stage": "stage1",
    "evolvesFrom": "v14_fairy_01",
    "isEx": false,
    "hp": 120,
    "retreat": 2,
    "weakness": "metal",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "장미 가시채",
        "cost": [
          "fairy"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "꽃 정원의 가호",
        "cost": [
          "fairy",
          "fairy"
        ],
        "damage": 90,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 20 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_fairy_b.jpg",
      0,
      1
    ],
    "artSeed": 4318,
    "desc": "꽃잎요정둥이 장미 정원의 가호로 진화한 꽃 요정 여왕. 장미 화관에서 달콤한 바람이 분다."
  },
  {
    "id": "v14_fairy_08",
    "name": "대요정여왕둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "UR",
    "setNo": "319/319",
    "stage": "stage2",
    "evolvesFrom": "v14_fairy_07",
    "isEx": true,
    "hp": 160,
    "retreat": 3,
    "weakness": "metal",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "무지개 왕관빛",
        "cost": [
          "fairy"
        ],
        "damage": 50,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "무지개 축복 심판",
        "cost": [
          "fairy",
          "fairy"
        ],
        "damage": 120,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "에너지 부착 · 벤치 20 · 상대 에너지 제거 · 트래시 연계 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v14_fairy_b.jpg",
      1,
      1
    ],
    "artSeed": 4319,
    "desc": "무지개 날개와 황금 왕관을 갖춘 대요정 여왕 둥켓몬. 샘터 위로 쏟아지는 빛으로 모두를 감싼다."
  }
];
  for (var i = 0; i < NEW_100_V14.length; i++) {
    window.CARDS.push(NEW_100_V14[i]);
  }
})();
