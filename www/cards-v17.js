/* 둥켓몬 카드 게임 v1.7 — 전 11속성 신규 220종 확장팩 (325/544 ~ 544/544) */
(function () {
  'use strict';
  if (!Array.isArray(window.CARDS)) return;
  var NEW_220_V17 = [
  {
    "id": "v17_fire_01",
    "name": "불씨도롱뇽둥",
    "kind": "monster",
    "element": "fire",
    "rarity": "C",
    "setNo": "325/544",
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
        "name": "불씨 깜빡",
        "cost": [
          "fire"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "화염 돌진",
        "cost": [
          "fire",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fire_a.jpg",
      0,
      0
    ],
    "artSeed": 4320,
    "desc": "꼬리 끝에 작은 불씨를 달고 다니는 아기 도롱뇽 둥켓몬. 숨을 쉴 때마다 콧김에서 연기가 모락모락 난다."
  },
  {
    "id": "v17_fire_02",
    "name": "숯불도롱뇽둥",
    "kind": "monster",
    "element": "fire",
    "rarity": "R",
    "setNo": "326/544",
    "stage": "stage1",
    "evolvesFrom": "v17_fire_01",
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
        "name": "잿불 폭발",
        "cost": [
          "fire"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "숯불 강타",
        "cost": [
          "fire",
          "fire"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fire_a.jpg",
      1,
      0
    ],
    "artSeed": 4321,
    "desc": "불씨도롱뇽둥이 숯을 잔뜩 먹고 자란 모습. 등줄기를 따라 주황 불꽃이 나른하게 흔들린다."
  },
  {
    "id": "v17_fire_03",
    "name": "화산왕도롱뇽둥 EX",
    "kind": "monster",
    "element": "fire",
    "rarity": "UR",
    "setNo": "327/544",
    "stage": "stage2",
    "evolvesFrom": "v17_fire_02",
    "isEx": true,
    "hp": 170,
    "retreat": 3,
    "weakness": "water",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "용암 분출",
        "cost": [
          "fire"
        ],
        "damage": 70,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "태양 플레어",
        "cost": [
          "fire",
          "fire"
        ],
        "damage": 150,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fire_a.jpg",
      0,
      1
    ],
    "artSeed": 4322,
    "desc": "화산 한가운데서 깨어난 도롱뇽들의 왕. 용암이 갈라진 갑옷과 불꽃 왕관이 산을 울린다."
  },
  {
    "id": "v17_fire_04",
    "name": "군고구마햄둥",
    "kind": "monster",
    "element": "fire",
    "rarity": "C",
    "setNo": "328/544",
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
        "name": "홍염 폭풍",
        "cost": [
          "fire"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "불티 연발",
        "cost": [
          "fire",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fire_a.jpg",
      1,
      1
    ],
    "artSeed": 4323,
    "desc": "군고구마를 꼭 안고 다니는 통통 햄스터. 달콤한 냄새에 친구들이 줄을 선다."
  },
  {
    "id": "v17_fire_05",
    "name": "숯가마햄둥",
    "kind": "monster",
    "element": "fire",
    "rarity": "R",
    "setNo": "329/544",
    "stage": "stage1",
    "evolvesFrom": "v17_fire_04",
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
        "name": "화로 펀치",
        "cost": [
          "fire"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "직화구이",
        "cost": [
          "fire",
          "fire"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fire_b.jpg",
      0,
      0
    ],
    "artSeed": 4324,
    "desc": "숯가마 속에서 일하는 요리사 햄스터. 온몸에 그을음이 묻어도 웃음이 멈추지 않는다."
  },
  {
    "id": "v17_fire_06",
    "name": "용암대장햄둥",
    "kind": "monster",
    "element": "fire",
    "rarity": "SR",
    "setNo": "330/544",
    "stage": "stage2",
    "evolvesFrom": "v17_fire_05",
    "isEx": false,
    "hp": 140,
    "retreat": 3,
    "weakness": "water",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "불맛 한입",
        "cost": [
          "fire"
        ],
        "damage": 60,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "매운맛 엄청",
        "cost": [
          "fire",
          "fire"
        ],
        "damage": 120,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fire_b.jpg",
      1,
      0
    ],
    "artSeed": 4325,
    "desc": "용암 갑옷을 두른 햄스터 대장. 작은 몸집에 볼주머니만 화로처럼 뜨겁다."
  },
  {
    "id": "v17_fire_07",
    "name": "촛불고슴도치둥",
    "kind": "monster",
    "element": "fire",
    "rarity": "C",
    "setNo": "331/544",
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
        "name": "성냥 긁기",
        "cost": [
          "fire"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "촛불 정신",
        "cost": [
          "fire",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fire_b.jpg",
      0,
      1
    ],
    "artSeed": 4326,
    "desc": "등가시 끝마다 촛불이 켜진 고슴도치. 생일 축하 노래를 부르면 더 밝아진다."
  },
  {
    "id": "v17_fire_08",
    "name": "가스불고슴도치둥",
    "kind": "monster",
    "element": "fire",
    "rarity": "SR",
    "setNo": "332/544",
    "stage": "stage1",
    "evolvesFrom": "v17_fire_07",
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
        "name": "모닥불 파티",
        "cost": [
          "fire"
        ],
        "damage": 50,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "화산재 흩뿌리기",
        "cost": [
          "fire",
          "fire"
        ],
        "damage": 100,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fire_b.jpg",
      1,
      1
    ],
    "artSeed": 4327,
    "desc": "가스레인지 불꽃처럼 파란 불을 뿜는 고슴도치. 부엌에서는 절대 만지면 안 된다."
  },
  {
    "id": "v17_fire_09",
    "name": "라이터도마뱀둥",
    "kind": "monster",
    "element": "fire",
    "rarity": "C",
    "setNo": "333/544",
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
        "name": "열기 방출",
        "cost": [
          "fire"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "불덩이 던지기",
        "cost": [
          "fire",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fire_c.jpg",
      0,
      0
    ],
    "artSeed": 4328,
    "desc": "손끝을 딸깍하면 불티가 튀는 장난꾸러기 도마뱀. 부싯돌 이빨이 자랑이다."
  },
  {
    "id": "v17_fire_10",
    "name": "불꽃방패도마뱀둥",
    "kind": "monster",
    "element": "fire",
    "rarity": "R",
    "setNo": "334/544",
    "stage": "stage1",
    "evolvesFrom": "v17_fire_09",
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
        "name": "타오르는 포옹",
        "cost": [
          "fire"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "홍염 심판",
        "cost": [
          "fire",
          "fire"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fire_c.jpg",
      1,
      0
    ],
    "artSeed": 4329,
    "desc": "타오르는 불꽃 방패를 팔에 두른 도마뱀 기사. 방패를 올리면 작은 불기둥이 솟는다."
  },
  {
    "id": "v17_fire_11",
    "name": "매운떡볶이둥",
    "kind": "monster",
    "element": "fire",
    "rarity": "R",
    "setNo": "335/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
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
        "name": "군고구마 냠냠",
        "cost": [
          "fire"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "숯가마 열풍",
        "cost": [
          "fire",
          "colorless"
        ],
        "damage": 50,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fire_c.jpg",
      0,
      1
    ],
    "artSeed": 4330,
    "desc": "김이 모락모락 나는 매운 떡볶이 모양 둥켓몬. 매워서 울면서도 손이 떠나지 않는다."
  },
  {
    "id": "v17_fire_12",
    "name": "불닭폭탄둥 EX",
    "kind": "monster",
    "element": "fire",
    "rarity": "UR",
    "setNo": "336/544",
    "stage": "stage1",
    "evolvesFrom": "v17_fire_11",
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
        "name": "용암 갑옷",
        "cost": [
          "fire"
        ],
        "damage": 60,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "화산왕 포효",
        "cost": [
          "fire",
          "fire"
        ],
        "damage": 140,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fire_c.jpg",
      1,
      1
    ],
    "artSeed": 4331,
    "desc": "매운맛의 한계를 뚫은 불닭 폭탄. 화를 내면 온몸이 빨갛게 부풀다가 불꽃이 터진다."
  },
  {
    "id": "v17_fire_13",
    "name": "화롯불너구리둥",
    "kind": "monster",
    "element": "fire",
    "rarity": "C",
    "setNo": "337/544",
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
        "name": "라이터 딸깍",
        "cost": [
          "fire"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "불꽃 방패",
        "cost": [
          "fire",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fire_d.jpg",
      0,
      0
    ],
    "artSeed": 4332,
    "desc": "화롯불 옆에서 꼬리를 감고 자는 너구리. 꼬리 털 끝이 항상 따뜻하다."
  },
  {
    "id": "v17_fire_14",
    "name": "불꽃놀이원숭이둥",
    "kind": "monster",
    "element": "fire",
    "rarity": "C",
    "setNo": "338/544",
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
        "name": "매운 떡볶이",
        "cost": [
          "fire"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "불닭 한 방",
        "cost": [
          "fire",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fire_d.jpg",
      1,
      0
    ],
    "artSeed": 4333,
    "desc": "불꽃놀이 폭죽을 저글링하는 원숭이. 축제가 열리면 제일 먼저 나타난다."
  },
  {
    "id": "v17_fire_15",
    "name": "태양열코끼리둥",
    "kind": "monster",
    "element": "fire",
    "rarity": "R",
    "setNo": "339/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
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
        "name": "화롯불 온기",
        "cost": [
          "fire"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "불꽃놀이 발사",
        "cost": [
          "fire",
          "colorless"
        ],
        "damage": 50,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fire_d.jpg",
      0,
      1
    ],
    "artSeed": 4334,
    "desc": "태양열을 가슴에 모아 두는 코끼리. 귀를 펄럭이면 따뜻한 바람이 분다."
  },
  {
    "id": "v17_fire_16",
    "name": "적외선박쥐둥",
    "kind": "monster",
    "element": "fire",
    "rarity": "SR",
    "setNo": "340/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 120,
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
        "name": "태양열 충전",
        "cost": [
          "fire"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "적외선 스캔",
        "cost": [
          "fire",
          "fire"
        ],
        "damage": 80,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fire_d.jpg",
      1,
      1
    ],
    "artSeed": 4335,
    "desc": "적외선으로 어둠을 훑는 박쥐. 눈이 레이저처럼 빨갛게 빛난다."
  },
  {
    "id": "v17_fire_17",
    "name": "성냥개비사슴둥",
    "kind": "monster",
    "element": "fire",
    "rarity": "C",
    "setNo": "341/544",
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
        "name": "성냥 불꽃",
        "cost": [
          "fire"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "재 뿌리기",
        "cost": [
          "fire",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fire_e.jpg",
      0,
      0
    ],
    "artSeed": 4336,
    "desc": "뿔 끝에 성냥불이 켜진 사슴. 밤 숲길에서 작은 등불이 되어 준다."
  },
  {
    "id": "v17_fire_18",
    "name": "화산재고양이둥",
    "kind": "monster",
    "element": "fire",
    "rarity": "C",
    "setNo": "342/544",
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
        "name": "활활 타오르기",
        "cost": [
          "fire"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "모닥불 소환",
        "cost": [
          "fire",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fire_e.jpg",
      1,
      0
    ],
    "artSeed": 4337,
    "desc": "따뜻한 화산재 속에서 뒹구는 회색 고양이. 털을 털면 재가 뽀얗게 날린다."
  },
  {
    "id": "v17_fire_19",
    "name": "활활타오둥",
    "kind": "monster",
    "element": "fire",
    "rarity": "C",
    "setNo": "343/544",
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
        "name": "불씨 심기",
        "cost": [
          "fire"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "화염 나선",
        "cost": [
          "fire",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fire_e.jpg",
      0,
      1
    ],
    "artSeed": 4338,
    "desc": "기분이 좋으면 온몸이 활활 타오르는 동글동글한 불 덩어리. 신나면 모닥불보다 커진다."
  },
  {
    "id": "v17_fire_20",
    "name": "홍염수호신둥",
    "kind": "monster",
    "element": "fire",
    "rarity": "SR",
    "setNo": "344/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 120,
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
        "name": "홍염의 숨결",
        "cost": [
          "fire"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "타오르는 심판",
        "cost": [
          "fire",
          "fire"
        ],
        "damage": 80,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fire_e.jpg",
      1,
      1
    ],
    "artSeed": 4339,
    "desc": "붉은 화염 갈기를 휘날리는 수호신. 불의 신전을 지키며 나쁜 기운을 태워 버린다."
  },
  {
    "id": "v17_water_01",
    "name": "방울해마둥",
    "kind": "monster",
    "element": "water",
    "rarity": "C",
    "setNo": "345/544",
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
        "name": "방울 뿜뿜",
        "cost": [
          "water"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "물대포 발사",
        "cost": [
          "water",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_water_a.jpg",
      0,
      0
    ],
    "artSeed": 4340,
    "desc": "물방울을 몽글몽글 불며 헤엄치는 아기 해마. 놀라면 방울이 터져 버린다."
  },
  {
    "id": "v17_water_02",
    "name": "물대포해마둥",
    "kind": "monster",
    "element": "water",
    "rarity": "R",
    "setNo": "346/544",
    "stage": "stage1",
    "evolvesFrom": "v17_water_01",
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
        "name": "해일 왕관",
        "cost": [
          "water"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "물방울 저글링",
        "cost": [
          "water",
          "water"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_water_a.jpg",
      1,
      0
    ],
    "artSeed": 4341,
    "desc": "코끝이 물대포로 변한 해마. 바닷물을 빨아들였다가 세차게 뿜어낸다."
  },
  {
    "id": "v17_water_03",
    "name": "대해황제해마둥 EX",
    "kind": "monster",
    "element": "water",
    "rarity": "UR",
    "setNo": "347/544",
    "stage": "stage2",
    "evolvesFrom": "v17_water_02",
    "isEx": true,
    "hp": 170,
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
        "name": "먹물 구름",
        "cost": [
          "water"
        ],
        "damage": 70,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "크라켄 촉수",
        "cost": [
          "water",
          "water"
        ],
        "damage": 150,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_water_a.jpg",
      0,
      1
    ],
    "artSeed": 4342,
    "desc": "삼지창 대신 물기둥을 든 대해의 황제. 한 번 숨을 들이쉴 때마다 파도가 솟는다."
  },
  {
    "id": "v17_water_04",
    "name": "물방울문어둥",
    "kind": "monster",
    "element": "water",
    "rarity": "C",
    "setNo": "348/544",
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
        "name": "비눗방울 날리기",
        "cost": [
          "water"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "빗물 춤",
        "cost": [
          "water",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_water_a.jpg",
      1,
      1
    ],
    "artSeed": 4343,
    "desc": "물방울을 저글링하는 장난꾸러기 문어. 다리가 여덟 개라 방울을 여덟 개까지 돌린다."
  },
  {
    "id": "v17_water_05",
    "name": "먹물문어마법사둥",
    "kind": "monster",
    "element": "water",
    "rarity": "R",
    "setNo": "349/544",
    "stage": "stage1",
    "evolvesFrom": "v17_water_04",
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
        "name": "해파리 말랑",
        "cost": [
          "water"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "독침 촉수",
        "cost": [
          "water",
          "water"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_water_b.jpg",
      0,
      0
    ],
    "artSeed": 4344,
    "desc": "먹물 지팡이를 든 문어 마법사. 주문을 외우면 보랏빛 먹물 구름이 피어난다."
  },
  {
    "id": "v17_water_06",
    "name": "심해크라켄문어둥",
    "kind": "monster",
    "element": "water",
    "rarity": "SR",
    "setNo": "350/544",
    "stage": "stage2",
    "evolvesFrom": "v17_water_05",
    "isEx": false,
    "hp": 140,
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
        "name": "얼음 균형",
        "cost": [
          "water"
        ],
        "damage": 60,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "파도 태우기",
        "cost": [
          "water",
          "water"
        ],
        "damage": 120,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_water_b.jpg",
      1,
      0
    ],
    "artSeed": 4345,
    "desc": "심해 끝에서 올라온 거대 크라켄. 촉수 소용돌이에 배가 빙글빙글 돌아간다."
  },
  {
    "id": "v17_water_07",
    "name": "비눗방울오리둥",
    "kind": "monster",
    "element": "water",
    "rarity": "C",
    "setNo": "351/544",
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
        "name": "수채화 번짐",
        "cost": [
          "water"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "거품 세례",
        "cost": [
          "water",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_water_b.jpg",
      0,
      1
    ],
    "artSeed": 4346,
    "desc": "비눗방울을 불어 수면 위에 띄우는 아기 오리. 방울이 터지면 신나서 꽥꽥댄다."
  },
  {
    "id": "v17_water_08",
    "name": "빗물오리둥",
    "kind": "monster",
    "element": "water",
    "rarity": "SR",
    "setNo": "352/544",
    "stage": "stage1",
    "evolvesFrom": "v17_water_07",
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
        "name": "초롱 등불",
        "cost": [
          "water"
        ],
        "damage": 50,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "빙하 미끄러지기",
        "cost": [
          "water",
          "water"
        ],
        "damage": 100,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_water_b.jpg",
      1,
      1
    ],
    "artSeed": 4347,
    "desc": "나뭇잎 우산을 쓰고 빗물 웅덩이에서 춤추는 오리. 장마철이 제일 행복하다."
  },
  {
    "id": "v17_water_09",
    "name": "말랑해파리둥",
    "kind": "monster",
    "element": "water",
    "rarity": "C",
    "setNo": "353/544",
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
        "name": "물수제비 일곱",
        "cost": [
          "water"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "양동이 세례",
        "cost": [
          "water",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_water_c.jpg",
      0,
      0
    ],
    "artSeed": 4348,
    "desc": "말랑말랑한 몸으로 물속을 둥실거리는 해파리. 만지면 촉촉하게 탱글거린다."
  },
  {
    "id": "v17_water_10",
    "name": "독침해파리둥",
    "kind": "monster",
    "element": "water",
    "rarity": "R",
    "setNo": "354/544",
    "stage": "stage1",
    "evolvesFrom": "v17_water_09",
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
        "name": "물총 연사",
        "cost": [
          "water"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "소용돌이 포효",
        "cost": [
          "water",
          "water"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_water_c.jpg",
      1,
      0
    ],
    "artSeed": 4349,
    "desc": "긴 촉수 끝에 독침을 숨긴 해파리. 화나면 촉수가 파랗게 번쩍인다."
  },
  {
    "id": "v17_water_11",
    "name": "얼음물개둥",
    "kind": "monster",
    "element": "water",
    "rarity": "R",
    "setNo": "355/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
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
        "name": "방울 터뜨리기",
        "cost": [
          "water"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "물대포 연발",
        "cost": [
          "water",
          "colorless"
        ],
        "damage": 50,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_water_c.jpg",
      0,
      1
    ],
    "artSeed": 4350,
    "desc": "머리 위에 얼음 조각을 얹고 균형을 잡는 물개. 얼음이 녹기 전에 재빨라야 한다."
  },
  {
    "id": "v17_water_12",
    "name": "파도왕물개둥 EX",
    "kind": "monster",
    "element": "water",
    "rarity": "UR",
    "setNo": "356/544",
    "stage": "stage1",
    "evolvesFrom": "v17_water_11",
    "isEx": true,
    "hp": 160,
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
        "name": "대해 삼지창",
        "cost": [
          "water"
        ],
        "damage": 60,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "물방울 여덟 개",
        "cost": [
          "water",
          "water"
        ],
        "damage": 140,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_water_c.jpg",
      1,
      1
    ],
    "artSeed": 4351,
    "desc": "파도를 타고 나타나는 물개들의 왕. 등 뒤로 거대한 물 파도가 솟구친다."
  },
  {
    "id": "v17_water_13",
    "name": "수채화두꺼비둥",
    "kind": "monster",
    "element": "water",
    "rarity": "C",
    "setNo": "357/544",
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
        "name": "먹물 지팡이",
        "cost": [
          "water"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "심해 소용돌이",
        "cost": [
          "water",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_water_d.jpg",
      0,
      0
    ],
    "artSeed": 4352,
    "desc": "물감이 물에 번진 듯 알록달록한 피부를 가진 두꺼비. 폴짝 뛸 때마다 물감이 튄다."
  },
  {
    "id": "v17_water_14",
    "name": "거품게둥",
    "kind": "monster",
    "element": "water",
    "rarity": "C",
    "setNo": "358/544",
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
        "name": "비눗방울 포뇨",
        "cost": [
          "water"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "빗물 우산",
        "cost": [
          "water",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_water_d.jpg",
      1,
      0
    ],
    "artSeed": 4353,
    "desc": "입에서 거품을 뿜어 해변을 거품 천국으로 만드는 작은 게. 집게로 거품을 동글동글 만든다."
  },
  {
    "id": "v17_water_15",
    "name": "초롱아귀둥",
    "kind": "monster",
    "element": "water",
    "rarity": "R",
    "setNo": "359/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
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
        "name": "말랑 탱글",
        "cost": [
          "water"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "독침 번쩍",
        "cost": [
          "water",
          "colorless"
        ],
        "damage": 50,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_water_d.jpg",
      0,
      1
    ],
    "artSeed": 4354,
    "desc": "머리 끝 등불로 길을 밝히는 심해 아귀. 깜깜한 바다에서 작은 등대가 되어 준다."
  },
  {
    "id": "v17_water_16",
    "name": "빙하펭귄둥",
    "kind": "monster",
    "element": "water",
    "rarity": "SR",
    "setNo": "360/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 120,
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
        "name": "얼음 미끄럼",
        "cost": [
          "water"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "파도왕 강림",
        "cost": [
          "water",
          "water"
        ],
        "damage": 80,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_water_d.jpg",
      1,
      1
    ],
    "artSeed": 4355,
    "desc": "빙하 위를 배로 미끄러지는 펭귄. 미끄러지는 속도만큼은 바다 최고다."
  },
  {
    "id": "v17_water_17",
    "name": "물수제비개구리둥",
    "kind": "monster",
    "element": "water",
    "rarity": "C",
    "setNo": "361/544",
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
        "name": "수채화 폭우",
        "cost": [
          "water"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "거품 폭풍",
        "cost": [
          "water",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_water_e.jpg",
      0,
      0
    ],
    "artSeed": 4356,
    "desc": "연못에서 돌을 물수제비처럼 튕기며 노는 개구리. 오늘 목표는 일곱 번 튕기기."
  },
  {
    "id": "v17_water_18",
    "name": "양동이거북둥",
    "kind": "monster",
    "element": "water",
    "rarity": "C",
    "setNo": "362/544",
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
        "name": "초롱 길잡이",
        "cost": [
          "water"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "빙하 슬라이딩",
        "cost": [
          "water",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_water_e.jpg",
      1,
      0
    ],
    "artSeed": 4357,
    "desc": "등껍질에 물 양동이를 얹고 다니는 아기 거북. 물을 한 방울도 흘리지 않는다."
  },
  {
    "id": "v17_water_19",
    "name": "물총원숭이둥",
    "kind": "monster",
    "element": "water",
    "rarity": "C",
    "setNo": "363/544",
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
        "name": "물수제비 폭탄",
        "cost": [
          "water"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "물총 저격",
        "cost": [
          "water",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_water_e.jpg",
      0,
      1
    ],
    "artSeed": 4358,
    "desc": "물총을 든 원숭이. 장난으로 쏜 물줄기가 정확히 간지럼을 맞힌다."
  },
  {
    "id": "v17_water_20",
    "name": "소용돌이호랑이둥",
    "kind": "monster",
    "element": "water",
    "rarity": "SR",
    "setNo": "364/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 120,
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
        "name": "소용돌이 휘몰이",
        "cost": [
          "water"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "바다의 축복",
        "cost": [
          "water",
          "water"
        ],
        "damage": 80,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_water_e.jpg",
      1,
      1
    ],
    "artSeed": 4359,
    "desc": "몸 전체가 물 소용돌이로 이루어진 호랑이. 포효하면 강물이 빙글빙글 소용돌이친다."
  },
  {
    "id": "v17_grass_01",
    "name": "새싹두더지둥",
    "kind": "monster",
    "element": "grass",
    "rarity": "C",
    "setNo": "365/544",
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
        "name": "새싹 흔들기",
        "cost": [
          "grass"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "뿌리 뻗기",
        "cost": [
          "grass",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_grass_a.jpg",
      0,
      0
    ],
    "artSeed": 4360,
    "desc": "머리 위에 새싹을 틔운 아기 두더지. 흙을 파면 새싹이 팔랑팔랑 흔들린다."
  },
  {
    "id": "v17_grass_02",
    "name": "뿌리두더지둥",
    "kind": "monster",
    "element": "grass",
    "rarity": "R",
    "setNo": "366/544",
    "stage": "stage1",
    "evolvesFrom": "v17_grass_01",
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
        "name": "대지 숲소환",
        "cost": [
          "grass"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "풀잎 베기",
        "cost": [
          "grass",
          "grass"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_grass_a.jpg",
      1,
      0
    ],
    "artSeed": 4361,
    "desc": "팔에 굵은 뿌리가 감긴 두더지. 땅을 파면 뿌리가 쭉쭉 뻗어 나간다."
  },
  {
    "id": "v17_grass_03",
    "name": "대지두더지왕둥 EX",
    "kind": "monster",
    "element": "grass",
    "rarity": "UR",
    "setNo": "367/544",
    "stage": "stage2",
    "evolvesFrom": "v17_grass_02",
    "isEx": true,
    "hp": 170,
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
        "name": "바이올린 연주",
        "cost": [
          "grass"
        ],
        "damage": 70,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "대나무 방어",
        "cost": [
          "grass",
          "grass"
        ],
        "damage": 150,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_grass_a.jpg",
      0,
      1
    ],
    "artSeed": 4362,
    "desc": "등 위에 작은 숲이 자라는 두더지 왕. 한 번 기지개를 켜면 대지가 꿈틀거린다."
  },
  {
    "id": "v17_grass_04",
    "name": "풀잎메뚜기둥",
    "kind": "monster",
    "element": "grass",
    "rarity": "C",
    "setNo": "368/544",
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
        "name": "클로버 행운",
        "cost": [
          "grass"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "민들레 홀씨",
        "cost": [
          "grass",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_grass_a.jpg",
      1,
      1
    ],
    "artSeed": 4363,
    "desc": "온몸이 풀잎으로 뒤덮인 아기 메뚜기. 풀밭에 숨으면 진짜 풀과 구별이 안 된다."
  },
  {
    "id": "v17_grass_05",
    "name": "베짱이메뚜기둥",
    "kind": "monster",
    "element": "grass",
    "rarity": "R",
    "setNo": "369/544",
    "stage": "stage1",
    "evolvesFrom": "v17_grass_04",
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
        "name": "도토리 꼼지락",
        "cost": [
          "grass"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "참나무 열매",
        "cost": [
          "grass",
          "grass"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_grass_b.jpg",
      0,
      0
    ],
    "artSeed": 4364,
    "desc": "바이올린 날개로 노래하는 메뚜기. 가을 햇살 아래 선율이 흘러나온다."
  },
  {
    "id": "v17_grass_06",
    "name": "대나무메뚜기둥",
    "kind": "monster",
    "element": "grass",
    "rarity": "SR",
    "setNo": "370/544",
    "stage": "stage2",
    "evolvesFrom": "v17_grass_05",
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
        "name": "허브 향기",
        "cost": [
          "grass"
        ],
        "damage": 60,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "약초 치유",
        "cost": [
          "grass",
          "grass"
        ],
        "damage": 120,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_grass_b.jpg",
      1,
      0
    ],
    "artSeed": 4365,
    "desc": "대나무 갑옷을 두른 메뚜기 무사. 마디마디가 단단해 함부로 못 건드린다."
  },
  {
    "id": "v17_grass_07",
    "name": "클로버토끼둥",
    "kind": "monster",
    "element": "grass",
    "rarity": "C",
    "setNo": "371/544",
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
        "name": "선인장 가시",
        "cost": [
          "grass"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "이끼 위장",
        "cost": [
          "grass",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_grass_b.jpg",
      0,
      1
    ],
    "artSeed": 4366,
    "desc": "머리에 네잎클로버를 얹은 행운의 토끼. 만지면 하루가 행복해진다는 소문이 있다."
  },
  {
    "id": "v17_grass_08",
    "name": "민들레토끼둥",
    "kind": "monster",
    "element": "grass",
    "rarity": "SR",
    "setNo": "372/544",
    "stage": "stage1",
    "evolvesFrom": "v17_grass_07",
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
        "name": "버섯 포자",
        "cost": [
          "grass"
        ],
        "damage": 50,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "덩굴 채찍",
        "cost": [
          "grass",
          "grass"
        ],
        "damage": 100,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_grass_b.jpg",
      1,
      1
    ],
    "artSeed": 4367,
    "desc": "민들레 홀씨를 후 하고 불어 날리는 토끼. 바람을 타고 홀씨가 하늘을 덮는다."
  },
  {
    "id": "v17_grass_09",
    "name": "도토리다람쥐둥",
    "kind": "monster",
    "element": "grass",
    "rarity": "C",
    "setNo": "373/544",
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
        "name": "낙엽 바람",
        "cost": [
          "grass"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "잔디 깔기",
        "cost": [
          "grass",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_grass_c.jpg",
      0,
      0
    ],
    "artSeed": 4368,
    "desc": "도토리를 꼭 끌어안고 잔뜩 경계하는 다람쥐. 도토리 하나면 하루 종일 행복하다."
  },
  {
    "id": "v17_grass_10",
    "name": "참나무다람쥐둥",
    "kind": "monster",
    "element": "grass",
    "rarity": "R",
    "setNo": "374/544",
    "stage": "stage1",
    "evolvesFrom": "v17_grass_09",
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
        "name": "해바라기 미소",
        "cost": [
          "grass"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "숲의 가호",
        "cost": [
          "grass",
          "grass"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_grass_c.jpg",
      1,
      0
    ],
    "artSeed": 4369,
    "desc": "참나무 잎 갑옷을 입은 다람쥐. 꼬리를 돌리면 참나무 열매가 빗발친다."
  },
  {
    "id": "v17_grass_11",
    "name": "허브고양이둥",
    "kind": "monster",
    "element": "grass",
    "rarity": "R",
    "setNo": "375/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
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
        "name": "새싹 솟기",
        "cost": [
          "grass"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "뿌리 엮기",
        "cost": [
          "grass",
          "colorless"
        ],
        "damage": 50,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_grass_c.jpg",
      0,
      1
    ],
    "artSeed": 4370,
    "desc": "온몸에서 허브 향이 솔솔 나는 차분한 고양이. 곁에 있으면 마음이 편안해진다."
  },
  {
    "id": "v17_grass_12",
    "name": "약초왕고양이둥 EX",
    "kind": "monster",
    "element": "grass",
    "rarity": "UR",
    "setNo": "376/544",
    "stage": "stage1",
    "evolvesFrom": "v17_grass_11",
    "isEx": true,
    "hp": 160,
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
        "name": "숲 태동",
        "cost": [
          "grass"
        ],
        "damage": 60,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "풀잎 돌풍",
        "cost": [
          "grass",
          "grass"
        ],
        "damage": 140,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_grass_c.jpg",
      1,
      1
    ],
    "artSeed": 4371,
    "desc": "빛나는 약초를 다스리는 고양이 왕. 상처 입은 친구를 약초 빛으로 치유한다."
  },
  {
    "id": "v17_grass_13",
    "name": "선인장병아리둥",
    "kind": "monster",
    "element": "grass",
    "rarity": "C",
    "setNo": "377/544",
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
        "name": "베짱이 선율",
        "cost": [
          "grass"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "대나무 격돌",
        "cost": [
          "grass",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_grass_d.jpg",
      0,
      0
    ],
    "artSeed": 4372,
    "desc": "가시 돋친 선인장 옷을 입은 병아리. 안아 주고 싶지만 가시 때문에 망설여진다."
  },
  {
    "id": "v17_grass_14",
    "name": "이끼개구리둥",
    "kind": "monster",
    "element": "grass",
    "rarity": "C",
    "setNo": "378/544",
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
        "name": "행운의 클로버",
        "cost": [
          "grass"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "홀씨 폭풍",
        "cost": [
          "grass",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_grass_d.jpg",
      1,
      0
    ],
    "artSeed": 4373,
    "desc": "등에 이끼가 수북한 개구리. 바위처럼 가만히 있으면 누구도 못 알아본다."
  },
  {
    "id": "v17_grass_15",
    "name": "버섯코끼리둥",
    "kind": "monster",
    "element": "grass",
    "rarity": "R",
    "setNo": "379/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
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
        "name": "도토리 폭탄",
        "cost": [
          "grass"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "참나무 방패",
        "cost": [
          "grass",
          "colorless"
        ],
        "damage": 50,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_grass_d.jpg",
      0,
      1
    ],
    "artSeed": 4374,
    "desc": "귀가 버섯 모양으로 커다랗게 자란 아기 코끼리. 버섯 귀를 펄럭이면 포자가 날린다."
  },
  {
    "id": "v17_grass_16",
    "name": "덩굴뱀둥",
    "kind": "monster",
    "element": "grass",
    "rarity": "SR",
    "setNo": "380/544",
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
        "name": "허브 진정",
        "cost": [
          "grass"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "약초 왕관",
        "cost": [
          "grass",
          "grass"
        ],
        "damage": 80,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_grass_d.jpg",
      1,
      1
    ],
    "artSeed": 4375,
    "desc": "나무줄기를 칭칭 감고 올라가는 덩굴 뱀. 몸을 풀면 덩굴이 채찍처럼 날아간다."
  },
  {
    "id": "v17_grass_17",
    "name": "낙엽고슴도치둥",
    "kind": "monster",
    "element": "grass",
    "rarity": "C",
    "setNo": "381/544",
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
        "name": "가시 폭탄",
        "cost": [
          "grass"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "이끼 덫",
        "cost": [
          "grass",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_grass_e.jpg",
      0,
      0
    ],
    "artSeed": 4376,
    "desc": "가을 낙엽을 등에 잔뜩 얹은 고슴도치. 낙엽 속에 숨으면 완벽 위장이다."
  },
  {
    "id": "v17_grass_18",
    "name": "잔디판다둥",
    "kind": "monster",
    "element": "grass",
    "rarity": "C",
    "setNo": "382/544",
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
        "name": "포자 연무",
        "cost": [
          "grass"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "덩굴 회오리",
        "cost": [
          "grass",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_grass_e.jpg",
      1,
      0
    ],
    "artSeed": 4377,
    "desc": "부드러운 잔디로 뒤덮인 판다. 앉아 있으면 사람들이 잔디인 줄 알고 눕는다."
  },
  {
    "id": "v17_grass_19",
    "name": "해바라기병아리둥",
    "kind": "monster",
    "element": "grass",
    "rarity": "C",
    "setNo": "383/544",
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
        "name": "낙엽 휘날리기",
        "cost": [
          "grass"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "잔디 잠옷",
        "cost": [
          "grass",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_grass_e.jpg",
      0,
      1
    ],
    "artSeed": 4378,
    "desc": "해바라기 꽃을 쓴 병아리. 해가 지면 꽃도 고개를 숙이고 졸기 시작한다."
  },
  {
    "id": "v17_grass_20",
    "name": "숲의수호사슴둥",
    "kind": "monster",
    "element": "grass",
    "rarity": "SR",
    "setNo": "384/544",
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
        "name": "해바라기 광선",
        "cost": [
          "grass"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "숲의 심판",
        "cost": [
          "grass",
          "grass"
        ],
        "damage": 80,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_grass_e.jpg",
      1,
      1
    ],
    "artSeed": 4379,
    "desc": "빛나는 초록 뿔을 가진 숲의 수호자. 뿔에서 새싹 빛가루가 흩날린다."
  },
  {
    "id": "v17_lightning_01",
    "name": "찌릿지네둥",
    "kind": "monster",
    "element": "lightning",
    "rarity": "C",
    "setNo": "385/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "grass",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "찌릿 스파크",
        "cost": [
          "lightning"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "번개 세그먼트",
        "cost": [
          "lightning",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_lightning_a.jpg",
      0,
      0
    ],
    "artSeed": 4380,
    "desc": "다리마다 정전기가 찌릿찌릿 튀는 아기 지네. 손대면 머리카락이 선다."
  },
  {
    "id": "v17_lightning_02",
    "name": "번개지네둥",
    "kind": "monster",
    "element": "lightning",
    "rarity": "R",
    "setNo": "386/544",
    "stage": "stage1",
    "evolvesFrom": "v17_lightning_01",
    "isEx": false,
    "hp": 100,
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
        "name": "뇌전 백 다리",
        "cost": [
          "lightning"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "콕 꽂기",
        "cost": [
          "lightning",
          "lightning"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_lightning_a.jpg",
      1,
      0
    ],
    "artSeed": 4381,
    "desc": "길어진 몸을 번개처럼 휘두르는 지네. 땅을 기면 노란 불꽃이 줄줄이 번진다."
  },
  {
    "id": "v17_lightning_03",
    "name": "뇌전지네황둥 EX",
    "kind": "monster",
    "element": "lightning",
    "rarity": "UR",
    "setNo": "387/544",
    "stage": "stage2",
    "evolvesFrom": "v17_lightning_02",
    "isEx": true,
    "hp": 170,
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
        "name": "변압기 방전",
        "cost": [
          "lightning"
        ],
        "damage": 70,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "발전기 회전",
        "cost": [
          "lightning",
          "lightning"
        ],
        "damage": 150,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_lightning_a.jpg",
      0,
      1
    ],
    "artSeed": 4382,
    "desc": "천둥을 몸에 두른 지네 황제. 백 개의 다리가 번개 백 개를 뿜어낸다."
  },
  {
    "id": "v17_lightning_04",
    "name": "콘센트쥐둥",
    "kind": "monster",
    "element": "lightning",
    "rarity": "C",
    "setNo": "388/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": "grass",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "정전기 털",
        "cost": [
          "lightning"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "뇌우 울음",
        "cost": [
          "lightning",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_lightning_a.jpg",
      1,
      1
    ],
    "artSeed": 4383,
    "desc": "콘센트에 콕 집어 넣기를 좋아하는 장난꾸러기 쥐. 볼때기에서 스파크가 튄다."
  },
  {
    "id": "v17_lightning_05",
    "name": "변압기쥐둥",
    "kind": "monster",
    "element": "lightning",
    "rarity": "R",
    "setNo": "389/544",
    "stage": "stage1",
    "evolvesFrom": "v17_lightning_04",
    "isEx": false,
    "hp": 100,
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
        "name": "번쩍 베기",
        "cost": [
          "lightning"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "번개 칼날",
        "cost": [
          "lightning",
          "lightning"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_lightning_b.jpg",
      0,
      0
    ],
    "artSeed": 4384,
    "desc": "등에 변압기를 멘 쥐. 전기를 모았다가 꼬리로 방전한다."
  },
  {
    "id": "v17_lightning_06",
    "name": "발전왕쥐둥",
    "kind": "monster",
    "element": "lightning",
    "rarity": "SR",
    "setNo": "390/544",
    "stage": "stage2",
    "evolvesFrom": "v17_lightning_05",
    "isEx": false,
    "hp": 140,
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
        "name": "테슬라 감기",
        "cost": [
          "lightning"
        ],
        "damage": 60,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "뇌신 송곳니",
        "cost": [
          "lightning",
          "lightning"
        ],
        "damage": 120,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_lightning_b.jpg",
      1,
      0
    ],
    "artSeed": 4385,
    "desc": "꼬리를 돌리면 발전기가 돌아가는 쥐 대장. 마을 전체에 전기를 공급한다."
  },
  {
    "id": "v17_lightning_07",
    "name": "정전기양둥",
    "kind": "monster",
    "element": "lightning",
    "rarity": "C",
    "setNo": "391/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "grass",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "혹 스파크",
        "cost": [
          "lightning"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "수염 아크",
        "cost": [
          "lightning",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_lightning_b.jpg",
      0,
      1
    ],
    "artSeed": 4386,
    "desc": "털이 정전기로 보슬보슬 사방으로 튀는 양. 쓰다듬으면 찌릿하고 놀란다."
  },
  {
    "id": "v17_lightning_08",
    "name": "뇌구름양둥",
    "kind": "monster",
    "element": "lightning",
    "rarity": "SR",
    "setNo": "392/544",
    "stage": "stage1",
    "evolvesFrom": "v17_lightning_07",
    "isEx": false,
    "hp": 130,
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
        "name": "낙뢰 급강하",
        "cost": [
          "lightning"
        ],
        "damage": 50,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "천둥 주먹",
        "cost": [
          "lightning",
          "lightning"
        ],
        "damage": 100,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_lightning_b.jpg",
      1,
      1
    ],
    "artSeed": 4387,
    "desc": "몸속에 작은 뇌운을 품은 양. 울음소리가 천둥처럼 우르릉거린다."
  },
  {
    "id": "v17_lightning_09",
    "name": "번쩍사마귀둥",
    "kind": "monster",
    "element": "lightning",
    "rarity": "C",
    "setNo": "393/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "grass",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "건전지 귀",
        "cost": [
          "lightning"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "반딧불 깜빡",
        "cost": [
          "lightning",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_lightning_c.jpg",
      0,
      0
    ],
    "artSeed": 4388,
    "desc": "번쩍하니 눈앞에 나타나는 사마귀. 앞발로 번개처럼 베어 낸다."
  },
  {
    "id": "v17_lightning_10",
    "name": "번개칼사마귀둥",
    "kind": "monster",
    "element": "lightning",
    "rarity": "R",
    "setNo": "394/544",
    "stage": "stage1",
    "evolvesFrom": "v17_lightning_09",
    "isEx": false,
    "hp": 100,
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
        "name": "천둥 북소리",
        "cost": [
          "lightning"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "우레 수룡",
        "cost": [
          "lightning",
          "lightning"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_lightning_c.jpg",
      1,
      0
    ],
    "artSeed": 4389,
    "desc": "앞발이 번개 칼로 변한 사마귀 무사. 한 번 휘두르면 전류가 번쩍인다."
  },
  {
    "id": "v17_lightning_11",
    "name": "테슬라뱀둥",
    "kind": "monster",
    "element": "lightning",
    "rarity": "R",
    "setNo": "395/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
    "retreat": 1,
    "weakness": "grass",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "스파크 연발",
        "cost": [
          "lightning"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "번개 꼬리",
        "cost": [
          "lightning",
          "colorless"
        ],
        "damage": 50,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_lightning_c.jpg",
      0,
      1
    ],
    "artSeed": 4390,
    "desc": "비늘마다 테슬라 코일이 박힌 뱀. 몸을 감으면 전류가 동글동글 흐른다."
  },
  {
    "id": "v17_lightning_12",
    "name": "뇌신왕뱀둥 EX",
    "kind": "monster",
    "element": "lightning",
    "rarity": "UR",
    "setNo": "396/544",
    "stage": "stage1",
    "evolvesFrom": "v17_lightning_11",
    "isEx": true,
    "hp": 160,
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
        "name": "지네 뇌전",
        "cost": [
          "lightning"
        ],
        "damage": 60,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "전력 투입",
        "cost": [
          "lightning",
          "lightning"
        ],
        "damage": 140,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_lightning_c.jpg",
      1,
      1
    ],
    "artSeed": 4391,
    "desc": "독니 대신 번개 송곳니를 가진 뇌신의 뱀. 한 번 물면 하늘이 번쩍인다."
  },
  {
    "id": "v17_lightning_13",
    "name": "스파크두꺼비둥",
    "kind": "monster",
    "element": "lightning",
    "rarity": "C",
    "setNo": "397/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "grass",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "고압 전류",
        "cost": [
          "lightning"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "발전 폭주",
        "cost": [
          "lightning",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_lightning_d.jpg",
      0,
      0
    ],
    "artSeed": 4392,
    "desc": "등의 혹마다 스파크가 튀는 두꺼비. 폴짝 뛸 때마다 지지직 소리가 난다."
  },
  {
    "id": "v17_lightning_14",
    "name": "앙페르수달둥",
    "kind": "monster",
    "element": "lightning",
    "rarity": "C",
    "setNo": "398/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": "grass",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "정전기 폭탄",
        "cost": [
          "lightning"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "뇌운 말뚝",
        "cost": [
          "lightning",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_lightning_d.jpg",
      1,
      0
    ],
    "artSeed": 4393,
    "desc": "수염 끝에서 파란 전기 아크가 흐르는 수달. 물속에서도 전기가 통한다."
  },
  {
    "id": "v17_lightning_15",
    "name": "낙뢰매둥",
    "kind": "monster",
    "element": "lightning",
    "rarity": "R",
    "setNo": "399/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
    "retreat": 1,
    "weakness": "grass",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "번쩍 일섬",
        "cost": [
          "lightning"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "번개 칼 두 자루",
        "cost": [
          "lightning",
          "colorless"
        ],
        "damage": 50,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_lightning_d.jpg",
      0,
      1
    ],
    "artSeed": 4394,
    "desc": "하늘에서 번개처럼 내리꽂히는 매. 날개를 접으면 노란 섬광이 남는다."
  },
  {
    "id": "v17_lightning_16",
    "name": "뇌전고릴라둥",
    "kind": "monster",
    "element": "lightning",
    "rarity": "SR",
    "setNo": "400/544",
    "stage": "basic",
    "evolvesFrom": null,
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
        "name": "코일 회오리",
        "cost": [
          "lightning"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "뇌신 강림",
        "cost": [
          "lightning",
          "lightning"
        ],
        "damage": 80,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_lightning_d.jpg",
      1,
      1
    ],
    "artSeed": 4395,
    "desc": "주먹에 천둥을 쥔 근육 고릴라. 가슴을 치면 우르릉 우레가 울린다."
  },
  {
    "id": "v17_lightning_17",
    "name": "건전지토끼둥",
    "kind": "monster",
    "element": "lightning",
    "rarity": "C",
    "setNo": "401/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "grass",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "혹 연쇄 스파크",
        "cost": [
          "lightning"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "앙페르 충격",
        "cost": [
          "lightning",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_lightning_e.jpg",
      0,
      0
    ],
    "artSeed": 4396,
    "desc": "귀가 건전지 모양인 토끼. 귀를 문지르면 잔량이 가득 찬다."
  },
  {
    "id": "v17_lightning_18",
    "name": "번개벌레둥",
    "kind": "monster",
    "element": "lightning",
    "rarity": "C",
    "setNo": "402/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": "grass",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "낙뢰 창",
        "cost": [
          "lightning"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "천둥 연타",
        "cost": [
          "lightning",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_lightning_e.jpg",
      1,
      0
    ],
    "artSeed": 4397,
    "desc": "반딧불 대신 번개를 깜빡이는 벌레. 여름밤 하늘에 노란 점이 깜빡인다."
  },
  {
    "id": "v17_lightning_19",
    "name": "천둥북어둥",
    "kind": "monster",
    "element": "lightning",
    "rarity": "C",
    "setNo": "403/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": "grass",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "배터리 풀충전",
        "cost": [
          "lightning"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "번개 섬광",
        "cost": [
          "lightning",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_lightning_e.jpg",
      0,
      1
    ],
    "artSeed": 4398,
    "desc": "몸을 두드리면 천둥소리가 나는 북어 둥켓몬. 요리하려다 깜짝 놀라는 사람이 많다."
  },
  {
    "id": "v17_lightning_20",
    "name": "우레수룡둥",
    "kind": "monster",
    "element": "lightning",
    "rarity": "SR",
    "setNo": "404/544",
    "stage": "basic",
    "evolvesFrom": null,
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
        "name": "북어 천둥",
        "cost": [
          "lightning"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "우레 폭풍",
        "cost": [
          "lightning",
          "lightning"
        ],
        "damage": 80,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_lightning_e.jpg",
      1,
      1
    ],
    "artSeed": 4399,
    "desc": "물과 전기를 함께 다스리는 우레 수룡. 헤엄치면 물 위로 번개가 흩날린다."
  },
  {
    "id": "v17_dark_01",
    "name": "까만고양이둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "C",
    "setNo": "405/544",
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
        "name": "그림자 숨기",
        "cost": [
          "dark"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "밤그림자 덮치기",
        "cost": [
          "dark",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dark_a.jpg",
      0,
      0
    ],
    "artSeed": 4400,
    "desc": "그림자 속에서 노란 눈만 반짝이는 검은 고양이. 밤길에 마주치면 살짝 놀란다."
  },
  {
    "id": "v17_dark_02",
    "name": "밤그림자고양이둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "R",
    "setNo": "406/544",
    "stage": "stage1",
    "evolvesFrom": "v17_dark_01",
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
        "name": "월식 포효",
        "cost": [
          "dark"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "단추 눈 스캔",
        "cost": [
          "dark",
          "dark"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dark_a.jpg",
      1,
      0
    ],
    "artSeed": 4401,
    "desc": "꼬리가 연기처럼 흩어지는 그림자 고양이. 어둠 속을 미끄러지듯 걸어 다닌다."
  },
  {
    "id": "v17_dark_03",
    "name": "월식흑호둥 EX",
    "kind": "monster",
    "element": "dark",
    "rarity": "UR",
    "setNo": "407/544",
    "stage": "stage2",
    "evolvesFrom": "v17_dark_02",
    "isEx": true,
    "hp": 170,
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
        "name": "저주 바늘",
        "cost": [
          "dark"
        ],
        "damage": 70,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "원한의 웃음",
        "cost": [
          "dark",
          "dark"
        ],
        "damage": 150,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dark_a.jpg",
      0,
      1
    ],
    "artSeed": 4402,
    "desc": "월식이 일어날 때 나타나는 검은 호랑이 왕. 등 뒤로 검은 달이 떠오른다."
  },
  {
    "id": "v17_dark_04",
    "name": "낡은인형둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "C",
    "setNo": "408/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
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
        "name": "우산 활강",
        "cost": [
          "dark"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "피 한 모금",
        "cost": [
          "dark",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dark_a.jpg",
      1,
      1
    ],
    "artSeed": 4403,
    "desc": "단추 눈이 달린 낡은 봉제 인형. 밤이 되면 스르르 고개를 돌린다."
  },
  {
    "id": "v17_dark_05",
    "name": "저주인형둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "R",
    "setNo": "409/544",
    "stage": "stage1",
    "evolvesFrom": "v17_dark_04",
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
        "name": "포자 깜깜",
        "cost": [
          "dark"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "어둠 소용돌이",
        "cost": [
          "dark",
          "dark"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dark_b.jpg",
      0,
      0
    ],
    "artSeed": 4404,
    "desc": "보랏빛 저주가 감도는 인형. 바늘로 찌르려다 손이 떨려 결국 못 찌른다."
  },
  {
    "id": "v17_dark_06",
    "name": "원한인형왕둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "SR",
    "setNo": "410/544",
    "stage": "stage2",
    "evolvesFrom": "v17_dark_05",
    "isEx": false,
    "hp": 140,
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
        "name": "사신 낫",
        "cost": [
          "dark"
        ],
        "damage": 60,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "어둠의 수확",
        "cost": [
          "dark",
          "dark"
        ],
        "damage": 120,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dark_b.jpg",
      1,
      0
    ],
    "artSeed": 4405,
    "desc": "꿰매 놓은 입 웃음을 짓는 인형 왕. 검은 불꽃이 인형 주위를 맴돈다."
  },
  {
    "id": "v17_dark_07",
    "name": "박쥐우산둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "C",
    "setNo": "411/544",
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
        "name": "밤새우 불빛",
        "cost": [
          "dark"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "그림자 미끄러지기",
        "cost": [
          "dark",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dark_b.jpg",
      0,
      1
    ],
    "artSeed": 4406,
    "desc": "검은 우산에 매달려 거꾸로 자는 박쥐. 우산을 펼치면 그 자체가 날개가 된다."
  },
  {
    "id": "v17_dark_08",
    "name": "흡혈박쥐백작둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "SR",
    "setNo": "412/544",
    "stage": "stage1",
    "evolvesFrom": "v17_dark_07",
    "isEx": false,
    "hp": 130,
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
        "name": "해골 불꽃",
        "cost": [
          "dark"
        ],
        "damage": 50,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "악몽 속삭임",
        "cost": [
          "dark",
          "dark"
        ],
        "damage": 100,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dark_b.jpg",
      1,
      1
    ],
    "artSeed": 4407,
    "desc": "망토를 두르고 이빨을 번뜩이는 박쥐 백작. 햇빛만 보면 도망친다."
  },
  {
    "id": "v17_dark_09",
    "name": "어둠버섯둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "C",
    "setNo": "413/544",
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
        "name": "창 찌르기",
        "cost": [
          "dark"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "자정 눈",
        "cost": [
          "dark",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dark_c.jpg",
      0,
      0
    ],
    "artSeed": 4408,
    "desc": "어둠 속에서 은은하게 빛나는 버섯. 포자를 날리면 주변이 깜깜해진다."
  },
  {
    "id": "v17_dark_10",
    "name": "그림자버섯둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "R",
    "setNo": "414/544",
    "stage": "stage1",
    "evolvesFrom": "v17_dark_09",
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
        "name": "가시 그림자",
        "cost": [
          "dark"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "저승 사슬",
        "cost": [
          "dark",
          "dark"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dark_c.jpg",
      1,
      0
    ],
    "artSeed": 4409,
    "desc": "키가 훌쩍 큰 검은 버섯. 갓을 흔들면 소용돌이치는 어둠 포자가 퍼진다."
  },
  {
    "id": "v17_dark_11",
    "name": "사신까마귀둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "R",
    "setNo": "415/544",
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
        "name": "그림자 덮기",
        "cost": [
          "dark"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "연기 꼬리",
        "cost": [
          "dark",
          "colorless"
        ],
        "damage": 50,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dark_c.jpg",
      0,
      1
    ],
    "artSeed": 4410,
    "desc": "작은 낫을 등에 멘 사신 까마귀. 까악 울면 왠지 으스스하다."
  },
  {
    "id": "v17_dark_12",
    "name": "어둠사신왕둥 EX",
    "kind": "monster",
    "element": "dark",
    "rarity": "UR",
    "setNo": "416/544",
    "stage": "stage1",
    "evolvesFrom": "v17_dark_11",
    "isEx": true,
    "hp": 160,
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
        "name": "흑호 강림",
        "cost": [
          "dark"
        ],
        "damage": 60,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "인형의 시선",
        "cost": [
          "dark",
          "dark"
        ],
        "damage": 140,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dark_c.jpg",
      1,
      1
    ],
    "artSeed": 4411,
    "desc": "커다란 낫과 보랏빛 망토를 두른 까마귀 사신 왕. 어둠이 그 앞에서 길을 비켜 준다."
  },
  {
    "id": "v17_dark_13",
    "name": "밤새우둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "C",
    "setNo": "417/544",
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
        "name": "저주 폭발",
        "cost": [
          "dark"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "원한 인형극",
        "cost": [
          "dark",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dark_d.jpg",
      0,
      0
    ],
    "artSeed": 4412,
    "desc": "깜깜한 바다에서 희미하게 빛나는 작은 새우. 밤에만 활동하는 야행성이다."
  },
  {
    "id": "v17_dark_14",
    "name": "그림자뱀둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "C",
    "setNo": "418/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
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
        "name": "박쥐 급강하",
        "cost": [
          "dark"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "백작의 망토",
        "cost": [
          "dark",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dark_d.jpg",
      1,
      0
    ],
    "artSeed": 4413,
    "desc": "그림자 틈에서 스르륵 기어 나오는 뱀. 빛을 받으면 몸이 흐릿해진다."
  },
  {
    "id": "v17_dark_15",
    "name": "공포해골개둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "R",
    "setNo": "419/544",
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
        "name": "어둠버섯 포자",
        "cost": [
          "dark"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "그늘 버섯 갓",
        "cost": [
          "dark",
          "colorless"
        ],
        "damage": 50,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dark_d.jpg",
      0,
      1
    ],
    "artSeed": 4414,
    "desc": "뼈만 앙상한 몸에 푸른 불꽃을 두른 개. 멍멍 짖으면 푸른 불티가 튄다."
  },
  {
    "id": "v17_dark_16",
    "name": "악몽양둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "SR",
    "setNo": "420/544",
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
        "name": "사신의 까악",
        "cost": [
          "dark"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "대낫 베기",
        "cost": [
          "dark",
          "dark"
        ],
        "damage": 80,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dark_d.jpg",
      1,
      1
    ],
    "artSeed": 4415,
    "desc": "검은 털과 빨간 눈을 가진 악몽 양. 자고 있는 사람의 꿈속을 어슬렁거린다."
  },
  {
    "id": "v17_dark_17",
    "name": "까마귀병사둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "C",
    "setNo": "421/544",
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
        "name": "야광 새우",
        "cost": [
          "dark"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "그림자 이빨",
        "cost": [
          "dark",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dark_e.jpg",
      0,
      0
    ],
    "artSeed": 4416,
    "desc": "나무 창을 든 까마귀 병사. 조그맣지만 대형은 깐깐하다."
  },
  {
    "id": "v17_dark_18",
    "name": "심야올빼미둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "C",
    "setNo": "422/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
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
        "name": "푸른 멍멍",
        "cost": [
          "dark"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "악몽 양털",
        "cost": [
          "dark",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dark_e.jpg",
      1,
      0
    ],
    "artSeed": 4417,
    "desc": "자정이 지나야 눈이 커지는 올빼미. 밤샘 파수꾼으로 딱이다."
  },
  {
    "id": "v17_dark_19",
    "name": "어둠고슴도치둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "C",
    "setNo": "423/544",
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
        "name": "대형 검열",
        "cost": [
          "dark"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "자정 포효",
        "cost": [
          "dark",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dark_e.jpg",
      0,
      1
    ],
    "artSeed": 4418,
    "desc": "보랏빛 그림자 가시를 세운 고슴도치. 어둠 속에서 가시가 은은히 빛난다."
  },
  {
    "id": "v17_dark_20",
    "name": "저승사자개둥",
    "kind": "monster",
    "element": "dark",
    "rarity": "SR",
    "setNo": "424/544",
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
        "name": "그림자 가시",
        "cost": [
          "dark"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "지옥불 사슬",
        "cost": [
          "dark",
          "dark"
        ],
        "damage": 80,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dark_e.jpg",
      1,
      1
    ],
    "artSeed": 4419,
    "desc": "검은 불꽃과 사슬을 두른 지옥견. 어둠의 문을 지키는 충직한 수문장이다."
  },
  {
    "id": "v17_psychic_01",
    "name": "염력숟가락둥",
    "kind": "monster",
    "element": "psychic",
    "rarity": "C",
    "setNo": "425/544",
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
        "name": "숟가락 휘기",
        "cost": [
          "psychic"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "구부러진 숟가락",
        "cost": [
          "psychic",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_psychic_a.jpg",
      0,
      0
    ],
    "artSeed": 4420,
    "desc": "눈을 깜빡이면 숟가락이 둥실 떠오르는 아기 둥켓몬. 아직 염력이 서툴러 숟가락이 구부러진다."
  },
  {
    "id": "v17_psychic_02",
    "name": "구부린숟가락둥",
    "kind": "monster",
    "element": "psychic",
    "rarity": "R",
    "setNo": "426/544",
    "stage": "stage1",
    "evolvesFrom": "v17_psychic_01",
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
        "name": "황금 숟가락",
        "cost": [
          "psychic"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "염력 전달",
        "cost": [
          "psychic",
          "psychic"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_psychic_a.jpg",
      1,
      0
    ],
    "artSeed": 4421,
    "desc": "주위에 구부러진 숟가락을 빙글빙글 띄우는 둥켓몬. 숟가락이 점점 더 꼬불꼬불해진다."
  },
  {
    "id": "v17_psychic_03",
    "name": "초능력숟가락신둥 EX",
    "kind": "monster",
    "element": "psychic",
    "rarity": "UR",
    "setNo": "427/544",
    "stage": "stage2",
    "evolvesFrom": "v17_psychic_02",
    "isEx": true,
    "hp": 170,
    "retreat": 3,
    "weakness": "dark",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "수정구슬 예지",
        "cost": [
          "psychic"
        ],
        "damage": 70,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "꿈속 유영",
        "cost": [
          "psychic",
          "psychic"
        ],
        "damage": 150,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_psychic_a.jpg",
      0,
      1
    ],
    "artSeed": 4422,
    "desc": "황금 숟가락을 위성처럼 두른 초능력의 신. 숟가락 하나로 공간을 휘어 버린다."
  },
  {
    "id": "v17_psychic_04",
    "name": "텔레파시물고기둥",
    "kind": "monster",
    "element": "psychic",
    "rarity": "C",
    "setNo": "428/544",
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
        "name": "추 흔들기",
        "cost": [
          "psychic"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "째깍 주문",
        "cost": [
          "psychic",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_psychic_a.jpg",
      1,
      1
    ],
    "artSeed": 4423,
    "desc": "물 밖에서도 둥둥 떠다니는 염력 물고기. 생각을 읽어 내 머릿속을 다 안다."
  },
  {
    "id": "v17_psychic_05",
    "name": "예지물고기둥",
    "kind": "monster",
    "element": "psychic",
    "rarity": "R",
    "setNo": "429/544",
    "stage": "stage1",
    "evolvesFrom": "v17_psychic_04",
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
        "name": "꿈방울 냠냠",
        "cost": [
          "psychic"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "그물 채집",
        "cost": [
          "psychic",
          "psychic"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_psychic_b.jpg",
      0,
      0
    ],
    "artSeed": 4424,
    "desc": "수정구슬을 품은 물고기. 물결을 읽고 오늘의 운세를 알려 준다."
  },
  {
    "id": "v17_psychic_06",
    "name": "몽유물고기둥",
    "kind": "monster",
    "element": "psychic",
    "rarity": "SR",
    "setNo": "430/544",
    "stage": "stage2",
    "evolvesFrom": "v17_psychic_05",
    "isEx": false,
    "hp": 140,
    "retreat": 3,
    "weakness": "dark",
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "엑스레이 스캔",
        "cost": [
          "psychic"
        ],
        "damage": 60,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "제3의 눈",
        "cost": [
          "psychic",
          "psychic"
        ],
        "damage": 120,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_psychic_b.jpg",
      1,
      0
    ],
    "artSeed": 4425,
    "desc": "구름 사이를 헤엄치며 꿈속을 거니는 거대 물고기. 꼬리를 흔들면 별가루가 흩날린다."
  },
  {
    "id": "v17_psychic_07",
    "name": "최면시계둥",
    "kind": "monster",
    "element": "psychic",
    "rarity": "C",
    "setNo": "431/544",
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
        "name": "뭉치 띄우기",
        "cost": [
          "psychic"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "포털 점프",
        "cost": [
          "psychic",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_psychic_b.jpg",
      0,
      1
    ],
    "artSeed": 4426,
    "desc": "흔들거리는 추를 가진 작은 시계. 추를 따라가다 보면 어느새 멍하니 졸게 된다."
  },
  {
    "id": "v17_psychic_08",
    "name": "알람시계마법사둥",
    "kind": "monster",
    "element": "psychic",
    "rarity": "SR",
    "setNo": "432/544",
    "stage": "stage1",
    "evolvesFrom": "v17_psychic_07",
    "isEx": false,
    "hp": 130,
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
        "name": "별자리 회전",
        "cost": [
          "psychic"
        ],
        "damage": 50,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "별가루 날개짓",
        "cost": [
          "psychic",
          "psychic"
        ],
        "damage": 100,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_psychic_b.jpg",
      1,
      1
    ],
    "artSeed": 4427,
    "desc": "지팡이 대신 시계를 든 마법사. 째깍째깍 주문에 시간이 잠깐 멈춘다."
  },
  {
    "id": "v17_psychic_09",
    "name": "꿈먹는벌레둥",
    "kind": "monster",
    "element": "psychic",
    "rarity": "C",
    "setNo": "433/544",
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
        "name": "수정구슬 깨기",
        "cost": [
          "psychic"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "염력 나선",
        "cost": [
          "psychic",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_psychic_c.jpg",
      0,
      0
    ],
    "artSeed": 4428,
    "desc": "알록달록한 꿈방울을 냠냠 먹는 벌레. 달콤한 꿈을 먹으면 몸이 동그랗게 부푼다."
  },
  {
    "id": "v17_psychic_10",
    "name": "악몽먹는벌레둥",
    "kind": "monster",
    "element": "psychic",
    "rarity": "R",
    "setNo": "434/544",
    "stage": "stage1",
    "evolvesFrom": "v17_psychic_09",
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
        "name": "책장 넘기기",
        "cost": [
          "psychic"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "우주 구슬",
        "cost": [
          "psychic",
          "psychic"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_psychic_c.jpg",
      1,
      0
    ],
    "artSeed": 4429,
    "desc": "꿈채집 그물을 든 벌레. 밤새 악몽을 잡아먹느라 바쁘다."
  },
  {
    "id": "v17_psychic_11",
    "name": "투시안경둥",
    "kind": "monster",
    "element": "psychic",
    "rarity": "R",
    "setNo": "435/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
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
        "name": "숟가락 세례",
        "cost": [
          "psychic"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "휘어진 숟가락 폭풍",
        "cost": [
          "psychic",
          "colorless"
        ],
        "damage": 50,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_psychic_c.jpg",
      0,
      1
    ],
    "artSeed": 4430,
    "desc": "엑스레이 안경을 쓴 동글동글한 둥켓몬. 상자 속까지 다 보여 준다."
  },
  {
    "id": "v17_psychic_12",
    "name": "초감각예언자둥 EX",
    "kind": "monster",
    "element": "psychic",
    "rarity": "UR",
    "setNo": "436/544",
    "stage": "stage1",
    "evolvesFrom": "v17_psychic_11",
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
        "name": "숟가락 신의 심판",
        "cost": [
          "psychic"
        ],
        "damage": 60,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "텔레파시 파동",
        "cost": [
          "psychic",
          "psychic"
        ],
        "damage": 140,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_psychic_c.jpg",
      1,
      1
    ],
    "artSeed": 4431,
    "desc": "이마의 제3의 눈과 타로 카드를 든 예언자. 미래를 미리 다 봐 놓고도 시크하게 굴지 않는다."
  },
  {
    "id": "v17_psychic_13",
    "name": "염력고양이둥",
    "kind": "monster",
    "element": "psychic",
    "rarity": "C",
    "setNo": "437/544",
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
        "name": "예지 결정타",
        "cost": [
          "psychic"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "몽유 폭풍",
        "cost": [
          "psychic",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_psychic_d.jpg",
      0,
      0
    ],
    "artSeed": 4432,
    "desc": "털실 뭉치를 눈빛만으로 떠오르게 하는 고양이. 장난감 없이도 잘 논다."
  },
  {
    "id": "v17_psychic_14",
    "name": "텔레포트토끼둥",
    "kind": "monster",
    "element": "psychic",
    "rarity": "C",
    "setNo": "438/544",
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
        "name": "최면 진자",
        "cost": [
          "psychic"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "알람 기습",
        "cost": [
          "psychic",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_psychic_d.jpg",
      1,
      0
    ],
    "artSeed": 4433,
    "desc": "마법 포털에서 폴짝 튀어나오는 토끼. 깜빡하면 다른 곳에 나타난다."
  },
  {
    "id": "v17_psychic_15",
    "name": "별자리거북둥",
    "kind": "monster",
    "element": "psychic",
    "rarity": "R",
    "setNo": "439/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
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
        "name": "꿈 폭식",
        "cost": [
          "psychic"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "악몽 사냥",
        "cost": [
          "psychic",
          "colorless"
        ],
        "damage": 50,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_psychic_d.jpg",
      0,
      1
    ],
    "artSeed": 4434,
    "desc": "등껍질에 별자리가 새겨진 거북. 밤이 되면 별자리가 반짝반짝 켜진다."
  },
  {
    "id": "v17_psychic_16",
    "name": "꿈결나비둥",
    "kind": "monster",
    "element": "psychic",
    "rarity": "SR",
    "setNo": "440/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 120,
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
        "name": "투시 빔",
        "cost": [
          "psychic"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "예언의 카드",
        "cost": [
          "psychic",
          "psychic"
        ],
        "damage": 80,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_psychic_d.jpg",
      1,
      1
    ],
    "artSeed": 4435,
    "desc": "잠든 사람의 꿈속을 나는 나비. 날갯짝에서 별가루가 쏟아진다."
  },
  {
    "id": "v17_psychic_17",
    "name": "수정구슬두더지둥",
    "kind": "monster",
    "element": "psychic",
    "rarity": "C",
    "setNo": "441/544",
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
        "name": "염력 충격",
        "cost": [
          "psychic"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "차원 도약",
        "cost": [
          "psychic",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_psychic_e.jpg",
      0,
      0
    ],
    "artSeed": 4436,
    "desc": "수정구슬을 들여다보는 두더지. 흙속의 미래까지 점쳐 본다."
  },
  {
    "id": "v17_psychic_18",
    "name": "사이코두더지둥",
    "kind": "monster",
    "element": "psychic",
    "rarity": "C",
    "setNo": "442/544",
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
        "name": "별자리 폭발",
        "cost": [
          "psychic"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "꿈결 폭풍",
        "cost": [
          "psychic",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_psychic_e.jpg",
      1,
      0
    ],
    "artSeed": 4437,
    "desc": "머리 위에 나선형 염력 소용돌이가 도는 두더지. 땅속에서도 생각이 전해진다."
  },
  {
    "id": "v17_psychic_19",
    "name": "저주받은책둥",
    "kind": "monster",
    "element": "psychic",
    "rarity": "C",
    "setNo": "443/544",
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
        "name": "수정 예언",
        "cost": [
          "psychic"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "사이코 웨이브",
        "cost": [
          "psychic",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_psychic_e.jpg",
      0,
      1
    ],
    "artSeed": 4438,
    "desc": "혼자서 팔랑팔랑 넘어가는 으스스한 마법책. 읽다 보면 내용이 계속 바뀐다."
  },
  {
    "id": "v17_psychic_20",
    "name": "우주초능력여우둥",
    "kind": "monster",
    "element": "psychic",
    "rarity": "SR",
    "setNo": "444/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 120,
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
        "name": "저주 문장",
        "cost": [
          "psychic"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "우주 초신성",
        "cost": [
          "psychic",
          "psychic"
        ],
        "damage": 80,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_psychic_e.jpg",
      1,
      1
    ],
    "artSeed": 4439,
    "desc": "빛나는 구슬을 주위에 띄운 우주 여우. 꼬리가 별하늘처럼 반짝인다."
  },
  {
    "id": "v17_fighting_01",
    "name": "태권발차기닭둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "C",
    "setNo": "445/544",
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
        "name": "태권 발차기",
        "cost": [
          "fighting"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "돌려차기",
        "cost": [
          "fighting",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fighting_a.jpg",
      0,
      0
    ],
    "artSeed": 4440,
    "desc": "하늘 높이 발차기를 날리는 아기 병아리. 아직 다리가 짧아 살짝 미끄러진다."
  },
  {
    "id": "v17_fighting_02",
    "name": "돌려차기닭둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "R",
    "setNo": "446/544",
    "stage": "stage1",
    "evolvesFrom": "v17_fighting_01",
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
        "name": "무림 일격",
        "cost": [
          "fighting"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "잽잽잽",
        "cost": [
          "fighting",
          "fighting"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fighting_a.jpg",
      1,
      0
    ],
    "artSeed": 4441,
    "desc": "빙글빙글 돌려차기를 구사하는 수탉 무사. 깃털이 회오리처럼 흩날린다."
  },
  {
    "id": "v17_fighting_03",
    "name": "무림닭대장둥 EX",
    "kind": "monster",
    "element": "fighting",
    "rarity": "UR",
    "setNo": "447/544",
    "stage": "stage2",
    "evolvesFrom": "v17_fighting_02",
    "isEx": true,
    "hp": 170,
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
        "name": "챔피언 훅",
        "cost": [
          "fighting"
        ],
        "damage": 70,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "링 위의 강타",
        "cost": [
          "fighting",
          "fighting"
        ],
        "damage": 150,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fighting_a.jpg",
      0,
      1
    ],
    "artSeed": 4442,
    "desc": "빨간 머리띠를 두른 닭 무림의 대장. 발차기 한 번에 바람이 갈라진다."
  },
  {
    "id": "v17_fighting_04",
    "name": "권투복서너구리둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "C",
    "setNo": "448/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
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
        "name": "주먹 김밥",
        "cost": [
          "fighting"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "쌀알 주먹",
        "cost": [
          "fighting",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fighting_a.jpg",
      1,
      1
    ],
    "artSeed": 4443,
    "desc": "복싱 글러브를 낀 너구리. 잽잽잽 스텝이 나름 프로급이다."
  },
  {
    "id": "v17_fighting_05",
    "name": "챔피언복서너구리둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "R",
    "setNo": "449/544",
    "stage": "stage1",
    "evolvesFrom": "v17_fighting_04",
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
        "name": "돌머리 박치기",
        "cost": [
          "fighting"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "바위 깨기",
        "cost": [
          "fighting",
          "fighting"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fighting_b.jpg",
      0,
      0
    ],
    "artSeed": 4444,
    "desc": "챔피언 벨트를 두른 너구리 복서. 훅 한 방이 일품이다."
  },
  {
    "id": "v17_fighting_06",
    "name": "링위의왕너구리둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "SR",
    "setNo": "450/544",
    "stage": "stage2",
    "evolvesFrom": "v17_fighting_05",
    "isEx": false,
    "hp": 140,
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
        "name": "근육 팔 여덟",
        "cost": [
          "fighting"
        ],
        "damage": 60,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "집게 팔씨름",
        "cost": [
          "fighting",
          "fighting"
        ],
        "damage": 120,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fighting_b.jpg",
      1,
      0
    ],
    "artSeed": 4445,
    "desc": "스포트라이트 링 위에 오른 너구리 복싱 왕. 관중의 함성이 울려 퍼진다."
  },
  {
    "id": "v17_fighting_07",
    "name": "주먹김밥둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "C",
    "setNo": "451/544",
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
        "name": "태극권 밀치기",
        "cost": [
          "fighting"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "복싱 스텝",
        "cost": [
          "fighting",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fighting_b.jpg",
      0,
      1
    ],
    "artSeed": 4446,
    "desc": "주먹 모양 속이 꽉 찬 김밥 둥켓몬. 한 입 베어 물면 주먹이 퍽 들어온다."
  },
  {
    "id": "v17_fighting_08",
    "name": "쌀알주먹둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "SR",
    "setNo": "452/544",
    "stage": "stage1",
    "evolvesFrom": "v17_fighting_07",
    "isEx": false,
    "hp": 130,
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
        "name": "씨름 엎어치기",
        "cost": [
          "fighting"
        ],
        "damage": 50,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "유도 메치기",
        "cost": [
          "fighting",
          "fighting"
        ],
        "damage": 100,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fighting_b.jpg",
      1,
      1
    ],
    "artSeed": 4447,
    "desc": "쌀알을 뭉친 커다란 주먹을 휘두르는 씨름꾼. 밥심으로 버틴다."
  },
  {
    "id": "v17_fighting_09",
    "name": "돌머리두더지둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "C",
    "setNo": "453/544",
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
        "name": "높이 발차기",
        "cost": [
          "fighting"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "송판 격파",
        "cost": [
          "fighting",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fighting_c.jpg",
      0,
      0
    ],
    "artSeed": 4448,
    "desc": "돌처럼 단단한 머리로 돌진하는 두더지. 박치기 한 방이 묵직하다."
  },
  {
    "id": "v17_fighting_10",
    "name": "바위깨기두더지둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "R",
    "setNo": "454/544",
    "stage": "stage1",
    "evolvesFrom": "v17_fighting_09",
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
        "name": "아령 번쩍",
        "cost": [
          "fighting"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "불꽃 주먹",
        "cost": [
          "fighting",
          "fighting"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fighting_c.jpg",
      1,
      0
    ],
    "artSeed": 4449,
    "desc": "맨주먹으로 바위를 쪼개는 두더지. 주먹에 바위 가루가 묻어 있다."
  },
  {
    "id": "v17_fighting_11",
    "name": "근육문어둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "R",
    "setNo": "455/544",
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
        "name": "날아차기",
        "cost": [
          "fighting"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "회오리 발차기",
        "cost": [
          "fighting",
          "colorless"
        ],
        "damage": 50,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fighting_c.jpg",
      0,
      1
    ],
    "artSeed": 4450,
    "desc": "여덟 팔 모두에 근육이 붙은 문어. 팔씨름 상대는 여덟 명 동시에다."
  },
  {
    "id": "v17_fighting_12",
    "name": "팔씨름왕가재둥 EX",
    "kind": "monster",
    "element": "fighting",
    "rarity": "UR",
    "setNo": "456/544",
    "stage": "stage1",
    "evolvesFrom": "v17_fighting_11",
    "isEx": true,
    "hp": 160,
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
        "name": "무림 대장 강림",
        "cost": [
          "fighting"
        ],
        "damage": 60,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "복서의 잽",
        "cost": [
          "fighting",
          "fighting"
        ],
        "damage": 140,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fighting_c.jpg",
      1,
      1
    ],
    "artSeed": 4451,
    "desc": "커다란 집게로 팔씨름을 휘어잡는 가재 왕. 집게 악수만으로 상대를 항복시킨다."
  },
  {
    "id": "v17_fighting_13",
    "name": "태극권판다둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "C",
    "setNo": "457/544",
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
        "name": "챔피언 방어",
        "cost": [
          "fighting"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "링 정복",
        "cost": [
          "fighting",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fighting_d.jpg",
      0,
      0
    ],
    "artSeed": 4452,
    "desc": "느릿느릿 태극권을 펼치는 판다. 느려 보여도 대나무를 부드럽게 꺾는다."
  },
  {
    "id": "v17_fighting_14",
    "name": "복싱캥거루둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "C",
    "setNo": "458/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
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
        "name": "주먹 연타",
        "cost": [
          "fighting"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "쌀알 폭탄",
        "cost": [
          "fighting",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fighting_d.jpg",
      1,
      0
    ],
    "artSeed": 4453,
    "desc": "복싱 글러브를 끼고 깡충깡충 뛰는 캥거루. 배 쪽 주머니에 글러브가 더 들어 있다."
  },
  {
    "id": "v17_fighting_15",
    "name": "씨름왕곰둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "R",
    "setNo": "459/544",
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
        "name": "돌진 박치기",
        "cost": [
          "fighting"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "바위 분쇄",
        "cost": [
          "fighting",
          "colorless"
        ],
        "damage": 50,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fighting_d.jpg",
      0,
      1
    ],
    "artSeed": 4454,
    "desc": "씨름 샅바를 두른 곰. 모래판에 발자국이 깊게 남는다."
  },
  {
    "id": "v17_fighting_16",
    "name": "유도멧돼지둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "SR",
    "setNo": "460/544",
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
        "name": "여덟 팔 강타",
        "cost": [
          "fighting"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "집게 한 방",
        "cost": [
          "fighting",
          "fighting"
        ],
        "damage": 80,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fighting_d.jpg",
      1,
      1
    ],
    "artSeed": 4455,
    "desc": "흰 도복 띠를 두른 멧돼지 유도가. 엎어치기 한 방이 무섭다."
  },
  {
    "id": "v17_fighting_17",
    "name": "발차기원숭이둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "C",
    "setNo": "461/544",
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
        "name": "태극권 반격",
        "cost": [
          "fighting"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "캥거루 점프",
        "cost": [
          "fighting",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fighting_e.jpg",
      0,
      0
    ],
    "artSeed": 4456,
    "desc": "긴 다리로 높이 발차기를 하는 원숭이. 나무 위에서도 발차기가 나간다."
  },
  {
    "id": "v17_fighting_18",
    "name": "태권도강아지둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "C",
    "setNo": "462/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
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
        "name": "씨름 들어올리기",
        "cost": [
          "fighting"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "유도 업어치기",
        "cost": [
          "fighting",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fighting_e.jpg",
      1,
      0
    ],
    "artSeed": 4457,
    "desc": "태권도 도복을 입고 송판 격파에 도전하는 강아지. 아직 송판이 안 부서진다."
  },
  {
    "id": "v17_fighting_19",
    "name": "근육개미둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "C",
    "setNo": "463/544",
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
        "name": "연속 발차기",
        "cost": [
          "fighting"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "송판 두 장",
        "cost": [
          "fighting",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fighting_e.jpg",
      0,
      1
    ],
    "artSeed": 4458,
    "desc": "몸보다 큰 아령을 번쩍 드는 개미. 작아도 근육만은 최강이다."
  },
  {
    "id": "v17_fighting_20",
    "name": "격투왕호랑이둥",
    "kind": "monster",
    "element": "fighting",
    "rarity": "SR",
    "setNo": "464/544",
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
        "name": "아령 휘두르기",
        "cost": [
          "fighting"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "호랑이 불주먹",
        "cost": [
          "fighting",
          "fighting"
        ],
        "damage": 80,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fighting_e.jpg",
      1,
      1
    ],
    "artSeed": 4459,
    "desc": "불꽃 주먹을 휘두르는 호랑이 격투왕. 포효와 함께 주먹이 불타오른다."
  },
  {
    "id": "v17_metal_01",
    "name": "나사못벌레둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "C",
    "setNo": "465/544",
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
        "name": "딸깍 기어가기",
        "cost": [
          "metal"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "렌치 한 방",
        "cost": [
          "metal",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_metal_a.jpg",
      0,
      0
    ],
    "artSeed": 4460,
    "desc": "나사못처럼 생긴 작은 벌레. 바닥을 기면 딸깍딸깍 소리가 난다."
  },
  {
    "id": "v17_metal_02",
    "name": "렌치로봇둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "R",
    "setNo": "466/544",
    "stage": "stage1",
    "evolvesFrom": "v17_metal_01",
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
        "name": "요새 가동",
        "cost": [
          "metal"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "기름 뿌리기",
        "cost": [
          "metal",
          "metal"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_metal_a.jpg",
      1,
      0
    ],
    "artSeed": 4461,
    "desc": "렌치 팔을 가진 작은 로봇. 고장 난 장난감을 척척 고쳐 준다."
  },
  {
    "id": "v17_metal_03",
    "name": "강철요새로봇둥 EX",
    "kind": "monster",
    "element": "metal",
    "rarity": "UR",
    "setNo": "467/544",
    "stage": "stage2",
    "evolvesFrom": "v17_metal_02",
    "isEx": true,
    "hp": 170,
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
        "name": "자물쇠 잠금",
        "cost": [
          "metal"
        ],
        "damage": 70,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "금고 열기",
        "cost": [
          "metal",
          "metal"
        ],
        "damage": 150,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_metal_a.jpg",
      0,
      1
    ],
    "artSeed": 4462,
    "desc": "톱니바퀴를 빙글빙글 돌리며 움직이는 강철 요새 로봇. 성문처럼 큰 방패가 손에 붙어 있다."
  },
  {
    "id": "v17_metal_04",
    "name": "오일캔게둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "C",
    "setNo": "468/544",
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
        "name": "철컥 날갯짓",
        "cost": [
          "metal"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "가위 베기",
        "cost": [
          "metal",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_metal_a.jpg",
      1,
      1
    ],
    "artSeed": 4463,
    "desc": "등에 기름통을 얹은 작은 게. 기름을 살짝 뿌려 주면 삐걱거리던 집게가 부드러워진다."
  },
  {
    "id": "v17_metal_05",
    "name": "자물쇠거북둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "R",
    "setNo": "469/544",
    "stage": "stage1",
    "evolvesFrom": "v17_metal_04",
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
        "name": "톱니 굴리기",
        "cost": [
          "metal"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "기어 박스 가동",
        "cost": [
          "metal",
          "metal"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_metal_b.jpg",
      0,
      0
    ],
    "artSeed": 4464,
    "desc": "등껍질이 커다란 자물쇠로 변한 거북. 열쇠 없이는 절대 못 연다."
  },
  {
    "id": "v17_metal_06",
    "name": "금고왕거북둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "SR",
    "setNo": "470/544",
    "stage": "stage2",
    "evolvesFrom": "v17_metal_05",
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
        "name": "철가루 끌기",
        "cost": [
          "metal"
        ],
        "damage": 60,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "강철 창",
        "cost": [
          "metal",
          "metal"
        ],
        "damage": 120,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_metal_b.jpg",
      1,
      0
    ],
    "artSeed": 4465,
    "desc": "등에 금고를 얹고 다니는 거북 왕. 금고 문이 살짝 열리면 반짝이는 보물이 보인다."
  },
  {
    "id": "v17_metal_07",
    "name": "클립새둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "C",
    "setNo": "471/544",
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
        "name": "주석 딱딱",
        "cost": [
          "metal"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "알루미늄 부력",
        "cost": [
          "metal",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_metal_b.jpg",
      0,
      1
    ],
    "artSeed": 4466,
    "desc": "클립과 압정으로 만든 작은 새. 날개를 펼치면 철컥 소리가 난다."
  },
  {
    "id": "v17_metal_08",
    "name": "가위날개새둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "SR",
    "setNo": "472/544",
    "stage": "stage1",
    "evolvesFrom": "v17_metal_07",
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
        "name": "냉장고 문 열기",
        "cost": [
          "metal"
        ],
        "damage": 50,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "철갑 돌진",
        "cost": [
          "metal",
          "metal"
        ],
        "damage": 100,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_metal_b.jpg",
      1,
      1
    ],
    "artSeed": 4467,
    "desc": "가위처럼 생긴 날개를 가진 금속 새. 날갯짓 한 번에 종이가 슥 잘린다."
  },
  {
    "id": "v17_metal_09",
    "name": "톱니다람쥐둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "C",
    "setNo": "473/544",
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
        "name": "못 박기",
        "cost": [
          "metal"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "철사 스프링",
        "cost": [
          "metal",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_metal_c.jpg",
      0,
      0
    ],
    "artSeed": 4468,
    "desc": "톱니바퀴를 굴리며 다니는 다람쥐. 톱니가 맞물릴 때마다 신이 난다."
  },
  {
    "id": "v17_metal_10",
    "name": "기어박스다람쥐둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "R",
    "setNo": "474/544",
    "stage": "stage1",
    "evolvesFrom": "v17_metal_09",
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
        "name": "금속 탐지",
        "cost": [
          "metal"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "철갑 코뿔소",
        "cost": [
          "metal",
          "metal"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_metal_c.jpg",
      1,
      0
    ],
    "artSeed": 4469,
    "desc": "기어박스 로봇 슈트를 입은 다람쥐. 팔을 들면 기어가 우와앙 돌아간다."
  },
  {
    "id": "v17_metal_11",
    "name": "자석개미둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "R",
    "setNo": "475/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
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
        "name": "나사 조이기",
        "cost": [
          "metal"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "렌치 회전",
        "cost": [
          "metal",
          "colorless"
        ],
        "damage": 50,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_metal_c.jpg",
      0,
      1
    ],
    "artSeed": 4470,
    "desc": "자석처럼 철가루를 끌어당기는 개미. 지나간 자리에 못이 줄줄이 붙는다."
  },
  {
    "id": "v17_metal_12",
    "name": "강철기사개미둥 EX",
    "kind": "monster",
    "element": "metal",
    "rarity": "UR",
    "setNo": "476/544",
    "stage": "stage1",
    "evolvesFrom": "v17_metal_11",
    "isEx": true,
    "hp": 160,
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
        "name": "강철 요새 폭격",
        "cost": [
          "metal"
        ],
        "damage": 60,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "오일 분사",
        "cost": [
          "metal",
          "metal"
        ],
        "damage": 140,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_metal_c.jpg",
      1,
      1
    ],
    "artSeed": 4471,
    "desc": "강철 창을 든 개미 기사. 갑옷을 두르면 사람 손톱만 하다."
  },
  {
    "id": "v17_metal_13",
    "name": "주석병아리둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "C",
    "setNo": "477/544",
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
        "name": "자물쇠 방어",
        "cost": [
          "metal"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "금고 폭발",
        "cost": [
          "metal",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_metal_d.jpg",
      0,
      0
    ],
    "artSeed": 4472,
    "desc": "반짝반짝 주석으로 된 병아리. 부리를 부딪히면 쇠소리가 딱딱 난다."
  },
  {
    "id": "v17_metal_14",
    "name": "알루미늄오리둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "C",
    "setNo": "478/544",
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
        "name": "클립 연발",
        "cost": [
          "metal"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "가위 날개 폭풍",
        "cost": [
          "metal",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_metal_d.jpg",
      1,
      0
    ],
    "artSeed": 4473,
    "desc": "가벼워서 물에 둥실 뜨는 알루미늄 오리. 바람만 불어도 밀려간다."
  },
  {
    "id": "v17_metal_15",
    "name": "냉장고곰둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "R",
    "setNo": "479/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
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
        "name": "톱니 폭주",
        "cost": [
          "metal"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "기어 박스 해머",
        "cost": [
          "metal",
          "colorless"
        ],
        "damage": 50,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_metal_d.jpg",
      0,
      1
    ],
    "artSeed": 4474,
    "desc": "배에 냉장고 문이 달린 곰. 문을 열면 아이스크림이 시원하게 들어 있다."
  },
  {
    "id": "v17_metal_16",
    "name": "철갑상어둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "SR",
    "setNo": "480/544",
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
        "name": "자석 흡착",
        "cost": [
          "metal"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "강철 기사의 돌격",
        "cost": [
          "metal",
          "metal"
        ],
        "damage": 80,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_metal_d.jpg",
      1,
      1
    ],
    "artSeed": 4475,
    "desc": "강철 비늘로 무장한 철갑상어. 물속을 지나가면 철컥철컥 소리가 난다."
  },
  {
    "id": "v17_metal_17",
    "name": "못박는딱따구리둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "C",
    "setNo": "481/544",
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
        "name": "주석 소리",
        "cost": [
          "metal"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "알루미늄 회전",
        "cost": [
          "metal",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_metal_e.jpg",
      0,
      0
    ],
    "artSeed": 4476,
    "desc": "대신 못을 착착 박아 넣는 딱따구리. 나무에 구멍이 아니라 못이 박힌다."
  },
  {
    "id": "v17_metal_18",
    "name": "철사도마뱀둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "C",
    "setNo": "482/544",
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
        "name": "냉기 방출",
        "cost": [
          "metal"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "철갑 강타",
        "cost": [
          "metal",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_metal_e.jpg",
      1,
      0
    ],
    "artSeed": 4477,
    "desc": "철사로 꼬아 만든 도마뱀. 몸을 구부렸다 폈다 하며 스프링처럼 튄다."
  },
  {
    "id": "v17_metal_19",
    "name": "금속탐지두더지둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "C",
    "setNo": "483/544",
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
        "name": "못 박기 연타",
        "cost": [
          "metal"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "철사 덫",
        "cost": [
          "metal",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_metal_e.jpg",
      0,
      1
    ],
    "artSeed": 4478,
    "desc": "코가 금속탐지기인 두더지. 땅속에 숨은 동전을 정확히 찾아낸다."
  },
  {
    "id": "v17_metal_20",
    "name": "철갑코뿔소둥",
    "kind": "monster",
    "element": "metal",
    "rarity": "SR",
    "setNo": "484/544",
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
        "name": "탐지 정밀",
        "cost": [
          "metal"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "강철 코뿔소 돌진",
        "cost": [
          "metal",
          "metal"
        ],
        "damage": 80,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_metal_e.jpg",
      1,
      1
    ],
    "artSeed": 4479,
    "desc": "강철 갑옷을 두른 코뿔소. 돌진하면 땅이 울리고 불꽃이 튄다."
  },
  {
    "id": "v17_dragon_01",
    "name": "알도둑도마뱀둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "C",
    "setNo": "485/544",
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
        "name": "알 살금살금",
        "cost": [
          "dragon"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "알 꼭 껴안기",
        "cost": [
          "dragon",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dragon_a.jpg",
      0,
      0
    ],
    "artSeed": 4480,
    "desc": "반짝이는 용알을 몰래 훔쳐 달아나는 도마뱀. 들켜도 알을 놓지 않는다."
  },
  {
    "id": "v17_dragon_02",
    "name": "알품은도마뱀둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "R",
    "setNo": "486/544",
    "stage": "stage1",
    "evolvesFrom": "v17_dragon_01",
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
        "name": "폭풍 부화",
        "cost": [
          "dragon"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "날개 퍼덕",
        "cost": [
          "dragon",
          "dragon"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dragon_a.jpg",
      1,
      0
    ],
    "artSeed": 4481,
    "desc": "용알을 소중히 껴안고 지키는 도마뱀. 알이 깨질까 봐 숨도 조심조심 쉰다."
  },
  {
    "id": "v17_dragon_03",
    "name": "부화폭풍룡둥 EX",
    "kind": "monster",
    "element": "dragon",
    "rarity": "UR",
    "setNo": "487/544",
    "stage": "stage2",
    "evolvesFrom": "v17_dragon_02",
    "isEx": true,
    "hp": 170,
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
        "name": "구름 폴짝",
        "cost": [
          "dragon"
        ],
        "damage": 70,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "천공 활공",
        "cost": [
          "dragon",
          "dragon"
        ],
        "damage": 150,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dragon_a.jpg",
      0,
      1
    ],
    "artSeed": 4482,
    "desc": "깨진 알에서 폭풍과 함께 솟구치는 거대 용. 알껍질 파편이 회오리처럼 날린다."
  },
  {
    "id": "v17_dragon_04",
    "name": "날개없는아기룡둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "C",
    "setNo": "488/544",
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
        "name": "뼈 딸그락",
        "cost": [
          "dragon"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "해골 갑옷",
        "cost": [
          "dragon",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dragon_a.jpg",
      1,
      1
    ],
    "artSeed": 4483,
    "desc": "날개가 너무 작아서 아직 못 나는 통통 아기 용. 바람이 불면 살짝 떠오른다."
  },
  {
    "id": "v17_dragon_05",
    "name": "구름날개룡둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "R",
    "setNo": "489/544",
    "stage": "stage1",
    "evolvesFrom": "v17_dragon_04",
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
        "name": "쥐라기 돌진",
        "cost": [
          "dragon"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "티라노 포효",
        "cost": [
          "dragon",
          "dragon"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dragon_b.jpg",
      0,
      0
    ],
    "artSeed": 4484,
    "desc": "뭉게구름 날개를 단 어린 용. 하늘을 나는 대신 구름 위를 폴짝폴짝 뛴다."
  },
  {
    "id": "v17_dragon_06",
    "name": "천공비룡둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "SR",
    "setNo": "490/544",
    "stage": "stage2",
    "evolvesFrom": "v17_dragon_05",
    "isEx": false,
    "hp": 140,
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
        "name": "알 줍기",
        "cost": [
          "dragon"
        ],
        "damage": 60,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "황금 알 수호",
        "cost": [
          "dragon",
          "dragon"
        ],
        "damage": 120,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dragon_b.jpg",
      1,
      0
    ],
    "artSeed": 4485,
    "desc": "구름을 가르며 활공하는 하늘의 비룡. 지나간 자리에 구름 꼬리가 남는다."
  },
  {
    "id": "v17_dragon_07",
    "name": "뼈뼈용둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "C",
    "setNo": "491/544",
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
        "name": "물결 비늘",
        "cost": [
          "dragon"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "숨결 연습",
        "cost": [
          "dragon",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dragon_b.jpg",
      0,
      1
    ],
    "artSeed": 4486,
    "desc": "뼈다귀를 딸그락거리며 노는 아기 해골 용. 무서울 줄 알았는데 장난기가 가득하다."
  },
  {
    "id": "v17_dragon_08",
    "name": "해골룡기사둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "SR",
    "setNo": "492/544",
    "stage": "stage1",
    "evolvesFrom": "v17_dragon_07",
    "isEx": false,
    "hp": 130,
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
        "name": "비늘 사슴",
        "cost": [
          "dragon"
        ],
        "damage": 50,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "우주 유영",
        "cost": [
          "dragon",
          "dragon"
        ],
        "damage": 100,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dragon_b.jpg",
      1,
      1
    ],
    "artSeed": 4487,
    "desc": "뼈 갑옷을 입은 해골 용 기사. 이빨이 드러난 웃음이 묘하게 귀엽다."
  },
  {
    "id": "v17_dragon_09",
    "name": "쥐라기아기룡둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "C",
    "setNo": "493/544",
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
        "name": "종이 날갯짓",
        "cost": [
          "dragon"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "사막 활강",
        "cost": [
          "dragon",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dragon_c.jpg",
      0,
      0
    ],
    "artSeed": 4488,
    "desc": "쥐라기 시대에서 온 듯한 아기 공룡 용. 꼬리를 세게 흔들면 쿵쿵 울린다."
  },
  {
    "id": "v17_dragon_10",
    "name": "티라노룡둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "R",
    "setNo": "494/544",
    "stage": "stage1",
    "evolvesFrom": "v17_dragon_09",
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
        "name": "아기 뱀 감기",
        "cost": [
          "dragon"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "폭풍 검날",
        "cost": [
          "dragon",
          "dragon"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dragon_c.jpg",
      1,
      0
    ],
    "artSeed": 4489,
    "desc": "우렁차게 포효하는 티라노 용. 이빨은 날카롭지만 알고 보면 츤데레다."
  },
  {
    "id": "v17_dragon_11",
    "name": "용알수집가둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "R",
    "setNo": "495/544",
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
        "name": "알 훔치기",
        "cost": [
          "dragon"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "알 품기",
        "cost": [
          "dragon",
          "colorless"
        ],
        "damage": 50,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dragon_c.jpg",
      0,
      1
    ],
    "artSeed": 4490,
    "desc": "반짝이는 용알을 모으는 데 진심인 까마귀룡. 알을 품에 가득 안고 다닌다."
  },
  {
    "id": "v17_dragon_12",
    "name": "황금알황룡둥 EX",
    "kind": "monster",
    "element": "dragon",
    "rarity": "UR",
    "setNo": "496/544",
    "stage": "stage1",
    "evolvesFrom": "v17_dragon_11",
    "isEx": true,
    "hp": 160,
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
        "name": "부화 폭풍",
        "cost": [
          "dragon"
        ],
        "damage": 60,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "날개짓 연습",
        "cost": [
          "dragon",
          "dragon"
        ],
        "damage": 140,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dragon_c.jpg",
      1,
      1
    ],
    "artSeed": 4491,
    "desc": "커다란 황금 알을 감고 있는 황금 용. 알과 몸이 모두 금빛으로 반짝인다."
  },
  {
    "id": "v17_dragon_13",
    "name": "물결비늘룡둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "C",
    "setNo": "497/544",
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
        "name": "구름 날개",
        "cost": [
          "dragon"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "천공 강림",
        "cost": [
          "dragon",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dragon_d.jpg",
      0,
      0
    ],
    "artSeed": 4492,
    "desc": "푸른 비늘이 물결처럼 반짝이는 작은 바다 용. 헤엄치면 물보라가 일다."
  },
  {
    "id": "v17_dragon_14",
    "name": "숨결연습룡둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "C",
    "setNo": "498/544",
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
        "name": "뼈다귀 폭우",
        "cost": [
          "dragon"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "해골 창",
        "cost": [
          "dragon",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dragon_d.jpg",
      1,
      0
    ],
    "artSeed": 4493,
    "desc": "불꽃 숨결을 연습하는 아기 용. 아직 숨이 약해 촛불 하나 겨우 끈다."
  },
  {
    "id": "v17_dragon_15",
    "name": "비늘사슴둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "R",
    "setNo": "499/544",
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
        "name": "쥐라기 박치기",
        "cost": [
          "dragon"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "티라노 이빨",
        "cost": [
          "dragon",
          "colorless"
        ],
        "damage": 50,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dragon_d.jpg",
      0,
      1
    ],
    "artSeed": 4494,
    "desc": "뿔에 용 비늘이 돋은 사슴. 뛰면 비늘에서 은빛 가루가 흩날린다."
  },
  {
    "id": "v17_dragon_16",
    "name": "우주룡둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "SR",
    "setNo": "500/544",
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
        "name": "알 폭탄",
        "cost": [
          "dragon"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "황금 알 빛",
        "cost": [
          "dragon",
          "dragon"
        ],
        "damage": 80,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dragon_d.jpg",
      1,
      1
    ],
    "artSeed": 4495,
    "desc": "별 사이를 헤엄치는 우주 용. 꼬리를 따라 별가루가 길게 남는다."
  },
  {
    "id": "v17_dragon_17",
    "name": "종이접기룡둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "C",
    "setNo": "501/544",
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
        "name": "물결 파도",
        "cost": [
          "dragon"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "숨결 불티",
        "cost": [
          "dragon",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dragon_e.jpg",
      0,
      0
    ],
    "artSeed": 4496,
    "desc": "종이를 접어 만든 듯한 아기 용. 날개를 펄럭이면 사각사각 소리가 난다."
  },
  {
    "id": "v17_dragon_18",
    "name": "사막비룡둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "C",
    "setNo": "502/544",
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
        "name": "비늘 가루",
        "cost": [
          "dragon"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "우주 별가루",
        "cost": [
          "dragon",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dragon_e.jpg",
      1,
      0
    ],
    "artSeed": 4497,
    "desc": "모래 언덕 위를 미끄러지듯 나는 사막 비룡. 날개에 모래가 사르르 흐른다."
  },
  {
    "id": "v17_dragon_19",
    "name": "아기뱀룡둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "C",
    "setNo": "503/544",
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
        "name": "종이 폭풍",
        "cost": [
          "dragon"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "사막 모래바람",
        "cost": [
          "dragon",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dragon_e.jpg",
      0,
      1
    ],
    "artSeed": 4498,
    "desc": "뱀처럼 동글동글 몸을 감은 아기 용. 아직 날개 대신 꼬리가 길다."
  },
  {
    "id": "v17_dragon_20",
    "name": "폭풍검룡둥",
    "kind": "monster",
    "element": "dragon",
    "rarity": "SR",
    "setNo": "504/544",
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
        "name": "뱀 꼬리 휘두르기",
        "cost": [
          "dragon"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "폭풍 검룡 강림",
        "cost": [
          "dragon",
          "dragon"
        ],
        "damage": 80,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_dragon_e.jpg",
      1,
      1
    ],
    "artSeed": 4499,
    "desc": "칼날 날개를 가진 폭풍 용 전사. 날개를 휘두르면 돌풍이 일어난다."
  },
  {
    "id": "v17_fairy_01",
    "name": "딸기요정둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "C",
    "setNo": "505/544",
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
        "name": "딸기 향기",
        "cost": [
          "fairy"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "생크림 날개",
        "cost": [
          "fairy",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fairy_a.jpg",
      0,
      0
    ],
    "artSeed": 4500,
    "desc": "딸기 잎 날개를 단 작은 요정. 딸기 향이 동동 풍긴다."
  },
  {
    "id": "v17_fairy_02",
    "name": "딸기케이크요정둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "R",
    "setNo": "506/544",
    "stage": "stage1",
    "evolvesFrom": "v17_fairy_01",
    "isEx": false,
    "hp": 100,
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
        "name": "딸기 왕국 포효",
        "cost": [
          "fairy"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "솜사탕 둥실",
        "cost": [
          "fairy",
          "fairy"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fairy_a.jpg",
      1,
      0
    ],
    "artSeed": 4501,
    "desc": "생크림 날개를 단 딸기 케이크 요정. 달콤한 냄새에 벌들이 꼬인다."
  },
  {
    "id": "v17_fairy_03",
    "name": "딸기왕국여왕둥 EX",
    "kind": "monster",
    "element": "fairy",
    "rarity": "UR",
    "setNo": "507/544",
    "stage": "stage2",
    "evolvesFrom": "v17_fairy_02",
    "isEx": true,
    "hp": 170,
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
        "name": "마시멜로 날개짓",
        "cost": [
          "fairy"
        ],
        "damage": 70,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "사탕별 뿌리기",
        "cost": [
          "fairy",
          "fairy"
        ],
        "damage": 150,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fairy_a.jpg",
      0,
      1
    ],
    "artSeed": 4502,
    "desc": "딸기 왕국의 여왕. 왕관에 딸기가 박혀 있고 날개에서 딸기 빛가루가 쏟아진다."
  },
  {
    "id": "v17_fairy_04",
    "name": "솜사탕픽시둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "C",
    "setNo": "508/544",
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
        "name": "무지개 리본",
        "cost": [
          "fairy"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "리본 미끄러지기",
        "cost": [
          "fairy",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fairy_a.jpg",
      1,
      1
    ],
    "artSeed": 4503,
    "desc": "솜사탕처럼 폭신한 몸으로 둥실 떠다니는 픽시. 만지면 손에 달콤함이 묻는다."
  },
  {
    "id": "v17_fairy_05",
    "name": "마시멜로픽시둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "R",
    "setNo": "509/544",
    "stage": "stage1",
    "evolvesFrom": "v17_fairy_04",
    "isEx": false,
    "hp": 100,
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
        "name": "별사탕 반짝",
        "cost": [
          "fairy"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "별가루 폭풍",
        "cost": [
          "fairy",
          "fairy"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fairy_b.jpg",
      0,
      0
    ],
    "artSeed": 4504,
    "desc": "말랑한 마시멜로 날개를 단 픽시. 끈적끈적한 날개짓으로 날아간다."
  },
  {
    "id": "v17_fairy_06",
    "name": "캔디별픽시둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "SR",
    "setNo": "510/544",
    "stage": "stage2",
    "evolvesFrom": "v17_fairy_05",
    "isEx": false,
    "hp": 140,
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
        "name": "인형 포근",
        "cost": [
          "fairy"
        ],
        "damage": 60,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "달빛 리본",
        "cost": [
          "fairy",
          "fairy"
        ],
        "damage": 120,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fairy_b.jpg",
      1,
      0
    ],
    "artSeed": 4505,
    "desc": "무지개 빛 오라를 띤 캔디 별 픽시. 반짝반짝 사탕별을 흩뿌린다."
  },
  {
    "id": "v17_fairy_07",
    "name": "무지개리본고양이둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "C",
    "setNo": "511/544",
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
        "name": "꽃봉오리 깨우기",
        "cost": [
          "fairy"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "요정 버섯 가루",
        "cost": [
          "fairy",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fairy_b.jpg",
      0,
      1
    ],
    "artSeed": 4506,
    "desc": "목에 무지개 리본을 단 고양이. 리본을 흔들면 무지개 빛줄기가 그려진다."
  },
  {
    "id": "v17_fairy_08",
    "name": "리본요정고양이둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "SR",
    "setNo": "512/544",
    "stage": "stage1",
    "evolvesFrom": "v17_fairy_07",
    "isEx": false,
    "hp": 130,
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
        "name": "유니콘 종소리",
        "cost": [
          "fairy"
        ],
        "damage": 50,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "무지개 날개짓",
        "cost": [
          "fairy",
          "fairy"
        ],
        "damage": 100,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fairy_b.jpg",
      1,
      1
    ],
    "artSeed": 4507,
    "desc": "길게 흐르는 리본 날개를 단 고양이 요정. 우아하게 하늘을 미끄러진다."
  },
  {
    "id": "v17_fairy_09",
    "name": "별사탕다람쥐둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "C",
    "setNo": "513/544",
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
        "name": "설탕 뿔",
        "cost": [
          "fairy"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "반딧불 불빛",
        "cost": [
          "fairy",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fairy_c.jpg",
      0,
      0
    ],
    "artSeed": 4508,
    "desc": "별 모양 사탕을 꼭 쥔 다람쥐. 사탕이 반짝일 때마다 꼬리가 흔들린다."
  },
  {
    "id": "v17_fairy_10",
    "name": "반짝별다람쥐둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "R",
    "setNo": "514/544",
    "stage": "stage1",
    "evolvesFrom": "v17_fairy_09",
    "isEx": false,
    "hp": 100,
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
        "name": "솜털 구름",
        "cost": [
          "fairy"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "달빛 꼬리",
        "cost": [
          "fairy",
          "fairy"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fairy_c.jpg",
      1,
      0
    ],
    "artSeed": 4509,
    "desc": "몸에서 별가루가 반짝이는 다람쥐. 꼬리를 털면 눈처럼 별가루가 쏟아진다."
  },
  {
    "id": "v17_fairy_11",
    "name": "토끼인형요정둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "R",
    "setNo": "515/544",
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
        "name": "딸기 깜빡",
        "cost": [
          "fairy"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "딸기 크림",
        "cost": [
          "fairy",
          "colorless"
        ],
        "damage": 50,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fairy_c.jpg",
      0,
      1
    ],
    "artSeed": 4510,
    "desc": "단추 눈이 달린 토끼 인형 요정. 포근한 솜 속에서 요정 빛이 새어 나온다."
  },
  {
    "id": "v17_fairy_12",
    "name": "달토끼여왕둥 EX",
    "kind": "monster",
    "element": "fairy",
    "rarity": "UR",
    "setNo": "516/544",
    "stage": "stage1",
    "evolvesFrom": "v17_fairy_11",
    "isEx": true,
    "hp": 160,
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
        "name": "여왕의 딸기 왕관",
        "cost": [
          "fairy"
        ],
        "damage": 60,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "솜사탕 폭풍",
        "cost": [
          "fairy",
          "fairy"
        ],
        "damage": 140,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fairy_c.jpg",
      1,
      1
    ],
    "artSeed": 4511,
    "desc": "머리 뒤로 빛나는 달이 떠오른 토끼 요정 여왕. 달빛 리본이 하늘을 휘감는다."
  },
  {
    "id": "v17_fairy_13",
    "name": "꽃송이병아리둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "C",
    "setNo": "517/544",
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
        "name": "마시멜로 포옹",
        "cost": [
          "fairy"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "캔디 별 폭발",
        "cost": [
          "fairy",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fairy_d.jpg",
      0,
      0
    ],
    "artSeed": 4512,
    "desc": "꽃봉오리에서 갓 깨어난 병아리. 꽃잎 날개가 아직 축축하다."
  },
  {
    "id": "v17_fairy_14",
    "name": "요정버섯개구리둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "C",
    "setNo": "518/544",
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
        "name": "무지개 매듭",
        "cost": [
          "fairy"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "리본 휘날리기",
        "cost": [
          "fairy",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fairy_d.jpg",
      1,
      0
    ],
    "artSeed": 4513,
    "desc": "요정 버섯 모자를 쓴 작은 개구리. 모자에서 반짝 가루가 떨어진다."
  },
  {
    "id": "v17_fairy_15",
    "name": "유니콘조랑말둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "R",
    "setNo": "519/544",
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
        "name": "별사탕 던지기",
        "cost": [
          "fairy"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "별가루 눈보라",
        "cost": [
          "fairy",
          "colorless"
        ],
        "damage": 50,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fairy_d.jpg",
      0,
      1
    ],
    "artSeed": 4514,
    "desc": "파스텔 빛 뿔이 달린 아기 조랑말. 뿔을 부딪히면 종소리가 난다."
  },
  {
    "id": "v17_fairy_16",
    "name": "무지개날개나비둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "SR",
    "setNo": "520/544",
    "stage": "basic",
    "evolvesFrom": null,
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
        "name": "인형의 포옹",
        "cost": [
          "fairy"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "달토끼 강림",
        "cost": [
          "fairy",
          "fairy"
        ],
        "damage": 80,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fairy_d.jpg",
      1,
      1
    ],
    "artSeed": 4515,
    "desc": "파스텔 무지개 날개를 가진 요정 나비. 날갯짓마다 반짝 가루가 흩날린다."
  },
  {
    "id": "v17_fairy_17",
    "name": "설탕별사슴둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "C",
    "setNo": "521/544",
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
        "name": "꽃잎 폭풍",
        "cost": [
          "fairy"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "요정 가루",
        "cost": [
          "fairy",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fairy_e.jpg",
      0,
      0
    ],
    "artSeed": 4516,
    "desc": "설탕 결정처럼 반짝이는 뿔을 가진 작은 사슴. 뿔에서 단 냄새가 난다."
  },
  {
    "id": "v17_fairy_18",
    "name": "반딧불요정둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "C",
    "setNo": "522/544",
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
        "name": "유니콘 돌진",
        "cost": [
          "fairy"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "무지개 나비",
        "cost": [
          "fairy",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fairy_e.jpg",
      1,
      0
    ],
    "artSeed": 4517,
    "desc": "작은 날개로 반짝반짝 빛나는 반딧불 요정. 밤 숲을 작은 별처럼 밝힌다."
  },
  {
    "id": "v17_fairy_19",
    "name": "솜털양둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "C",
    "setNo": "523/544",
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
        "name": "설탕 결정",
        "cost": [
          "fairy"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "반딧불 별빛",
        "cost": [
          "fairy",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fairy_e.jpg",
      0,
      1
    ],
    "artSeed": 4518,
    "desc": "구름 솜털을 뒤집어쓴 아기 양. 파스텔 빛 털이 사탕처럼 폭신하다."
  },
  {
    "id": "v17_fairy_20",
    "name": "달빛여우요정둥",
    "kind": "monster",
    "element": "fairy",
    "rarity": "SR",
    "setNo": "524/544",
    "stage": "basic",
    "evolvesFrom": null,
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
        "name": "솜털 포근",
        "cost": [
          "fairy"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "달빛 여우의 춤",
        "cost": [
          "fairy",
          "fairy"
        ],
        "damage": 80,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_fairy_e.jpg",
      1,
      1
    ],
    "artSeed": 4519,
    "desc": "달빛 아래 꼬리가 반짝이는 여우 요정. 꼬리를 감으면 은은한 달빛이 감싼다."
  },
  {
    "id": "v17_colorless_01",
    "name": "구름강아지둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "C",
    "setNo": "525/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": null,
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "구름 폴짝",
        "cost": [
          "colorless"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "구름 포효",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_colorless_a.jpg",
      0,
      0
    ],
    "artSeed": 4520,
    "desc": "뭉게구름으로 만든 듯한 강아지. 바람이 불면 몸이 살짝 흩어졌다가 다시 뭉친다."
  },
  {
    "id": "v17_colorless_02",
    "name": "구름사자둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "R",
    "setNo": "526/544",
    "stage": "stage1",
    "evolvesFrom": "v17_colorless_01",
    "isEx": false,
    "hp": 100,
    "retreat": 2,
    "weakness": null,
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "하늘 왕림",
        "cost": [
          "colorless"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "공책 갉기",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_colorless_a.jpg",
      1,
      0
    ],
    "artSeed": 4521,
    "desc": "구름 갈기를 휘날리는 사자. 포효하면 대신 부드러운 바람이 분다."
  },
  {
    "id": "v17_colorless_03",
    "name": "하늘구름왕둥 EX",
    "kind": "monster",
    "element": "colorless",
    "rarity": "UR",
    "setNo": "527/544",
    "stage": "stage2",
    "evolvesFrom": "v17_colorless_02",
    "isEx": true,
    "hp": 170,
    "retreat": 3,
    "weakness": null,
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "밤샘 커피",
        "cost": [
          "colorless"
        ],
        "damage": 70,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "백 점 반짝",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 150,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_colorless_a.jpg",
      0,
      1
    ],
    "artSeed": 4522,
    "desc": "하늘을 덮는 거대한 구름 사자 왕. 등 뒤로 무지개가 걸려 있다."
  },
  {
    "id": "v17_colorless_04",
    "name": "공책벌레둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "C",
    "setNo": "528/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": null,
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "문질문질",
        "cost": [
          "colorless"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "필통 쏟기",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_colorless_a.jpg",
      1,
      1
    ],
    "artSeed": 4523,
    "desc": "공책 종이를 갉아먹는 벌레. 숙제한 페이지를 콕콕 집어 먹는다."
  },
  {
    "id": "v17_colorless_05",
    "name": "밤샘벌레둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "R",
    "setNo": "529/544",
    "stage": "stage1",
    "evolvesFrom": "v17_colorless_04",
    "isEx": false,
    "hp": 100,
    "retreat": 2,
    "weakness": null,
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "종이 활강",
        "cost": [
          "colorless"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "복사기 복제",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_colorless_b.jpg",
      0,
      0
    ],
    "artSeed": 4524,
    "desc": "램프와 커피를 옆에 두고 밤을 새는 벌레. 눈 밑이 새까맣다."
  },
  {
    "id": "v17_colorless_06",
    "name": "시험만점벌레둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "SR",
    "setNo": "530/544",
    "stage": "stage2",
    "evolvesFrom": "v17_colorless_05",
    "isEx": false,
    "hp": 140,
    "retreat": 3,
    "weakness": null,
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "째깍 졸기",
        "cost": [
          "colorless"
        ],
        "damage": 60,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "리모컨 누르기",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 120,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_colorless_b.jpg",
      1,
      0
    ],
    "artSeed": 4525,
    "desc": "머리에 백 점 표시가 반짝이는 벌레. 시험지만 보면 눈이 반짝반짝해진다."
  },
  {
    "id": "v17_colorless_07",
    "name": "고양이지우개둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "C",
    "setNo": "531/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": null,
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "형광펜 칠하기",
        "cost": [
          "colorless"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "휴지통에서 빼꼼",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_colorless_b.jpg",
      0,
      1
    ],
    "artSeed": 4526,
    "desc": "고양이 모양 지우개 둥켓몬. 잘못 쓴 글씨를 문질문질 지워 준다."
  },
  {
    "id": "v17_colorless_08",
    "name": "필통고양이둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "SR",
    "setNo": "532/544",
    "stage": "stage1",
    "evolvesFrom": "v17_colorless_07",
    "isEx": false,
    "hp": 130,
    "retreat": 2,
    "weakness": null,
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "이불 김밥",
        "cost": [
          "colorless"
        ],
        "damage": 50,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "베개 후려치기",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 100,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_colorless_b.jpg",
      1,
      1
    ],
    "artSeed": 4527,
    "desc": "필통을 배낭처럼 멘 고양이. 지퍼를 열면 연필이 우르르 쏟아진다."
  },
  {
    "id": "v17_colorless_09",
    "name": "종이비행기새둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "C",
    "setNo": "533/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": null,
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "냄비 뚜껑",
        "cost": [
          "colorless"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "손전등 비추기",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_colorless_c.jpg",
      0,
      0
    ],
    "artSeed": 4528,
    "desc": "접어서 만든 종이비행기 모양 새. 바람을 타면 멀리까지 날아간다."
  },
  {
    "id": "v17_colorless_10",
    "name": "복사기펭귄둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "R",
    "setNo": "534/544",
    "stage": "stage1",
    "evolvesFrom": "v17_colorless_09",
    "isEx": false,
    "hp": 100,
    "retreat": 2,
    "weakness": null,
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "크레용 낙서",
        "cost": [
          "colorless"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "트로피 번쩍",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 70,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_colorless_c.jpg",
      1,
      0
    ],
    "artSeed": 4529,
    "desc": "복사기 위에 올라가면 자기 복제를 하는 펭귄. 가끔 두 개가 함께 어슬렁거린다."
  },
  {
    "id": "v17_colorless_11",
    "name": "벽시계올빼미둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "R",
    "setNo": "535/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
    "retreat": 1,
    "weakness": null,
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "구름 뭉치기",
        "cost": [
          "colorless"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "구름 사자 갈기",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 50,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_colorless_c.jpg",
      0,
      1
    ],
    "artSeed": 4530,
    "desc": "벽시계 위에 앉아 째깍째깍 졸고 있는 올빼미. 정각이 되면 놀라서 눈을 번쩍 뜬다."
  },
  {
    "id": "v17_colorless_12",
    "name": "만능리모컨왕둥 EX",
    "kind": "monster",
    "element": "colorless",
    "rarity": "UR",
    "setNo": "536/544",
    "stage": "stage1",
    "evolvesFrom": "v17_colorless_11",
    "isEx": true,
    "hp": 160,
    "retreat": 2,
    "weakness": null,
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "하늘 구름 폭풍",
        "cost": [
          "colorless"
        ],
        "damage": 60,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "공책 찢기",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 140,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_colorless_c.jpg",
      1,
      1
    ],
    "artSeed": 4531,
    "desc": "온갖 버튼이 달린 커다란 리모컨 둥켓몬. 버튼을 누르면 뭐든지 척척 바뀐다."
  },
  {
    "id": "v17_colorless_13",
    "name": "형광펜오리둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "C",
    "setNo": "537/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": null,
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "밤샘 눈싸움",
        "cost": [
          "colorless"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "백 점 시험지",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_colorless_d.jpg",
      0,
      0
    ],
    "artSeed": 4532,
    "desc": "온몸이 형광펜 노란색으로 칠해진 오리. 지나가면 발자국이 노랗게 남는다."
  },
  {
    "id": "v17_colorless_14",
    "name": "휴지통너구리둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "C",
    "setNo": "538/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": null,
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "지우개 먼지",
        "cost": [
          "colorless"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "필통 폭탄",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_colorless_d.jpg",
      1,
      0
    ],
    "artSeed": 4533,
    "desc": "휴지통에서 얼굴을 빼꼼 내미는 너구리. 휴지 한 장이면 하루가 즐겁다."
  },
  {
    "id": "v17_colorless_15",
    "name": "이불고양이둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "R",
    "setNo": "539/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 80,
    "retreat": 1,
    "weakness": null,
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "종이비행기 발사",
        "cost": [
          "colorless"
        ],
        "damage": 30,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "복사기 폭주",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 50,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_colorless_d.jpg",
      0,
      1
    ],
    "artSeed": 4534,
    "desc": "이불을 김밥처럼 둘둘 말고 있는 고양이. 아침이 되어도 절대 못 나온다."
  },
  {
    "id": "v17_colorless_16",
    "name": "베개전사둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "SR",
    "setNo": "540/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 120,
    "retreat": 2,
    "weakness": null,
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "벽시계 종",
        "cost": [
          "colorless"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "만능 버튼",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 80,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_colorless_d.jpg",
      1,
      1
    ],
    "artSeed": 4535,
    "desc": "깃털 베개를 무기로 든 전사. 후려치면 깃털이 눈처럼 날린다."
  },
  {
    "id": "v17_colorless_17",
    "name": "냄비뚜껑거북둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "C",
    "setNo": "541/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": null,
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "형광펜 발자국",
        "cost": [
          "colorless"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "휴지통 소용돌이",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_colorless_e.jpg",
      0,
      0
    ],
    "artSeed": 4536,
    "desc": "등에 냄비 뚜껑을 얹은 작은 거북. 뚜껑을 두드리면 쨍그랑 소리가 난다."
  },
  {
    "id": "v17_colorless_18",
    "name": "손전등개구리둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "C",
    "setNo": "542/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 70,
    "retreat": 1,
    "weakness": null,
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "이불 돌진",
        "cost": [
          "colorless"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "베개 깃털 폭풍",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_colorless_e.jpg",
      1,
      0
    ],
    "artSeed": 4537,
    "desc": "머리에 손전등이 달린 개구리. 어두운 곳에서 불을 비춰 길을 안내한다."
  },
  {
    "id": "v17_colorless_19",
    "name": "크레용고릴라둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "C",
    "setNo": "543/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 60,
    "retreat": 1,
    "weakness": null,
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "쨍그랑 뚜껑",
        "cost": [
          "colorless"
        ],
        "damage": 20,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +20."
      },
      {
        "name": "손전등 섬광",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 40,
        "effect": "벤치 10 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 10 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_colorless_e.jpg",
      0,
      1
    ],
    "artSeed": 4538,
    "desc": "크레용으로 후다닥 그린 듯한 고릴라. 몸에서 알록달록한 크레용 가루가 묻어난다."
  },
  {
    "id": "v17_colorless_20",
    "name": "최강만점왕둥",
    "kind": "monster",
    "element": "colorless",
    "rarity": "SR",
    "setNo": "544/544",
    "stage": "basic",
    "evolvesFrom": null,
    "isEx": false,
    "hp": 120,
    "retreat": 2,
    "weakness": null,
    "pocketGimmicks": [
      "trash",
      "energy_boost",
      "bench_protect",
      "ko_counter"
    ],
    "attacks": [
      {
        "name": "크레용 폭우",
        "cost": [
          "colorless"
        ],
        "damage": 40,
        "effect": "에너지 부착 — 트래시 연계: 내 트래시에 카드가 3장 이상이면 이 공격 +30."
      },
      {
        "name": "최강 1등 포효",
        "cost": [
          "colorless",
          "colorless"
        ],
        "damage": 80,
        "effect": "벤치 20 — 상대 에너지 1개 제거."
      }
    ],
    "effectText": "포켓 기믹: 트래시 연계 · 에너지 부착 · 상대 에너지 1개 제거 · 벤치 20 · 기절 카운터",
    "effectId": null,
    "image": null,
    "atlas": [
      "v17_colorless_e.jpg",
      1,
      1
    ],
    "artSeed": 4539,
    "desc": "트로피를 번쩍 든 반짝반짝 금빛 둥켓몬. 뭐든지 1등을 도맡아 한다."
  }
];
  for (var i = 0; i < NEW_220_V17.length; i++) {
    window.CARDS.push(NEW_220_V17[i]);
  }
})();
