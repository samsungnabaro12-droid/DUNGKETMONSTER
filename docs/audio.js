/* 둥켓몬 카드게임 — 오리지널 BGM + Web Audio 효과음 엔진 (v1.2)
 * 노출: window.GameAudio = { play, toggleMute, isMuted, playBgm, stopBgm, toggleBgmMute, isBgmMuted, getCurrentBgm }
 * 지원 BGM: 'lobby' (assets/bgm-lobby.mp3), 'battle' (assets/bgm-battle.mp3)
 * 지원 효과음: 'tap', 'rip', 'flip', 'rare', 'hit', 'crit', 'ko', 'evolve', 'upgrade', 'win', 'lose', 'coin', 'start', 'tip', 'whoosh', 'error'
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'ep_muted';
  var BGM_STORAGE_KEY = 'ep_bgm_muted';
  var AudioCtor = (typeof window !== 'undefined') && (window.AudioContext || window.webkitAudioContext) || null;

  var ctx = null;
  var master = null;
  var noiseBuffer = null;
  var muted = false;
  var bgmMuted = false;

  try { muted = localStorage.getItem(STORAGE_KEY) === '1'; } catch (e) { muted = false; }
  try { bgmMuted = localStorage.getItem(BGM_STORAGE_KEY) === '1'; } catch (e) { bgmMuted = false; }

  function persistMuted() {
    try { localStorage.setItem(STORAGE_KEY, muted ? '1' : '0'); } catch (e) {}
  }
  function persistBgmMuted() {
    try { localStorage.setItem(BGM_STORAGE_KEY, bgmMuted ? '1' : '0'); } catch (e) {}
  }

  /* ── BGM 컨트롤러 (오리지널 MP3 루프 + 페이드 + 덕킹) ── */

  var BGM_TRACKS = {
    lobby: 'assets/bgm-lobby.mp3?v=1.2.11',
    gacha: 'assets/bgm-gacha.mp3?v=1.2.11',
    battle: 'assets/bgm-battle.mp3?v=1.2.11',
    deck: 'assets/bgm-deck.mp3?v=1.2.11',
    dex: 'assets/bgm-dex.mp3?v=1.2.11'
  };
  var BGM_BASE_VOL = 0.34;
  var bgmEls = {};
  var currentTrack = null;
  var desiredTrack = 'lobby';
  var duckTimer = null;
  var fadeTimers = {};

  function getBgmEl(name) {
    if (bgmEls[name]) return bgmEls[name];
    if (typeof Audio === 'undefined' || !BGM_TRACKS[name]) return null;
    try {
      var el = new Audio(BGM_TRACKS[name]);
      el.loop = true;
      el.preload = 'auto';
      el.volume = 0;
      bgmEls[name] = el;
      return el;
    } catch (e) {
      return null;
    }
  }

  function clearFade(name) {
    if (fadeTimers[name]) {
      window.clearInterval(fadeTimers[name]);
      fadeTimers[name] = null;
    }
  }

  function fadeEl(name, el, targetVol, durationMs, stopAfter) {
    if (!el) return;
    clearFade(name);
    var startVol = el.volume;
    var steps = Math.max(1, Math.round(durationMs / 25));
    var step = 0;
    fadeTimers[name] = window.setInterval(function () {
      step++;
      var ratio = Math.min(1, step / steps);
      var v = startVol + (targetVol - startVol) * ratio;
      try { el.volume = Math.max(0, Math.min(1, v)); } catch (e) {}
      if (ratio >= 1) {
        clearFade(name);
        if (stopAfter && targetVol <= 0.001) {
          try { el.pause(); } catch (e) {}
        }
      }
    }, 25);
  }

  function duckBgm(ms) {
    if (muted || bgmMuted || !currentTrack) return;
    var el = bgmEls[currentTrack];
    if (!el || el.paused) return;
    fadeEl(currentTrack, el, BGM_BASE_VOL * 0.28, 120, false);
    if (duckTimer) window.clearTimeout(duckTimer);
    duckTimer = window.setTimeout(function () {
      duckTimer = null;
      if (!muted && !bgmMuted && currentTrack && bgmEls[currentTrack]) {
        fadeEl(currentTrack, bgmEls[currentTrack], BGM_BASE_VOL, 380, false);
      }
    }, ms || 900);
  }

  function playBgm(name) {
    var track = BGM_TRACKS[name] ? name : 'lobby';
    desiredTrack = track;
    if (muted || bgmMuted) return false;

    if (currentTrack && currentTrack !== track && bgmEls[currentTrack]) {
      fadeEl(currentTrack, bgmEls[currentTrack], 0, 280, true);
    }

    var el = getBgmEl(track);
    if (!el) return false;
    currentTrack = track;

    try {
      if (el.paused) {
        var p = el.play();
        if (p && typeof p.catch === 'function') {
          p.catch(function () {});
        }
      }
      fadeEl(track, el, BGM_BASE_VOL, 360, false);
      return true;
    } catch (e) {
      return false;
    }
  }

  function stopBgm() {
    if (duckTimer) { window.clearTimeout(duckTimer); duckTimer = null; }
    for (var k in bgmEls) {
      if (Object.prototype.hasOwnProperty.call(bgmEls, k) && bgmEls[k]) {
        fadeEl(k, bgmEls[k], 0, 220, true);
      }
    }
    currentTrack = null;
  }

  function toggleBgmMute() {
    bgmMuted = !bgmMuted;
    persistBgmMuted();
    if (bgmMuted) {
      stopBgm();
    } else if (!muted) {
      playBgm(desiredTrack || 'lobby');
    }
    return bgmMuted;
  }

  function isBgmMuted() {
    return bgmMuted || muted;
  }

  function getCurrentBgm() {
    return desiredTrack;
  }

  /* ── Web Audio SFX 신디사이저 ─────────────────── */

  function getCtx() {
    if (muted || !AudioCtor) return null;
    if (!ctx) {
      try {
        ctx = new AudioCtor();
        master = ctx.createGain();
        master.gain.value = 0.62;
        if (typeof ctx.createDynamicsCompressor === 'function') {
          var comp = ctx.createDynamicsCompressor();
          comp.threshold.value = -15;
          comp.knee.value = 16;
          comp.ratio.value = 5;
          comp.attack.value = 0.003;
          comp.release.value = 0.2;
          master.connect(comp);
          comp.connect(ctx.destination);
        } else {
          master.connect(ctx.destination);
        }
      } catch (e) {
        ctx = null;
        master = null;
        return null;
      }
    }
    if (ctx.state === 'suspended') {
      try { ctx.resume(); } catch (e) {}
    }
    return ctx;
  }

  function now() {
    return ctx ? ctx.currentTime : 0;
  }

  function tone(opt) {
    if (!ctx || !master) return;
    var t0 = now() + (opt.t || 0);
    var dur = Math.max(0.02, opt.dur == null ? 0.12 : opt.dur);
    var vol = opt.vol == null ? 0.18 : opt.vol;
    var attack = opt.attack == null ? 0.008 : opt.attack;
    if (attack > dur * 0.7) attack = dur * 0.3;

    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = opt.type || 'sine';
    osc.frequency.setValueAtTime(Math.max(20, opt.freq), t0);
    if (opt.to) {
      var slide = opt.slide || dur;
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, opt.to), t0 + slide);
    }
    if (opt.detune) {
      try { osc.detune.setValueAtTime(opt.detune, t0); } catch (e) {}
    }

    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.04);
    osc.onended = function () {
      try { gain.disconnect(); } catch (e) {}
    };
  }

  function getNoiseBuffer() {
    if (noiseBuffer) return noiseBuffer;
    var len = Math.floor(ctx.sampleRate * 1.0);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buf;
    return buf;
  }

  function noise(opt) {
    if (!ctx || !master) return;
    var t0 = now() + (opt.t || 0);
    var dur = Math.max(0.03, opt.dur == null ? 0.2 : opt.dur);
    var vol = opt.vol == null ? 0.18 : opt.vol;
    var attack = opt.attack == null ? 0.01 : opt.attack;

    var src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer();
    src.loop = false;

    var filter = ctx.createBiquadFilter();
    filter.type = opt.filter || 'bandpass';
    filter.frequency.setValueAtTime(opt.freq || 1200, t0);
    if (opt.to) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, opt.to), t0 + dur);
    }
    filter.Q.value = opt.q == null ? 1 : opt.q;

    var gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    try { src.start(t0, Math.random() * 0.3); } catch (e) { src.start(t0); }
    src.stop(t0 + dur + 0.04);
    src.onended = function () {
      try { gain.disconnect(); } catch (e) {}
    };
  }

  var NOTE = {
    C4: 261.63, E4: 329.63, G4: 392.0,
    A4: 440.0, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880.0, B5: 987.77,
    C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98, C7: 2093.0
  };

  var sounds = {
    // 깔끔한 UI 탭
    tap: function () {
      tone({ freq: 660, to: 940, type: 'sine', dur: 0.07, vol: 0.16, attack: 0.003 });
      tone({ freq: 1420, type: 'triangle', dur: 0.032, vol: 0.055, attack: 0.002 });
    },

    // 게임 시작 팡파레 코드
    start: function () {
      var seq = [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6];
      for (var i = 0; i < seq.length; i++) {
        tone({ freq: seq[i], type: 'triangle', t: i * 0.055, dur: 0.45, vol: 0.16, attack: 0.006 });
        tone({ freq: seq[i] * 2, type: 'sine', t: i * 0.055, dur: 0.35, vol: 0.05, attack: 0.008 });
      }
      noise({ dur: 0.35, vol: 0.05, filter: 'highpass', freq: 5200, t: 0.12, attack: 0.06 });
    },

    // 로비 훈수 말풍선 톡
    tip: function () {
      tone({ freq: 587.33, to: 880, type: 'sine', dur: 0.08, vol: 0.12, attack: 0.004 });
      tone({ freq: 1046.5, type: 'triangle', t: 0.05, dur: 0.09, vol: 0.08, attack: 0.004 });
    },

    // 화면 전환 스우시
    whoosh: function () {
      noise({ dur: 0.16, vol: 0.09, filter: 'bandpass', freq: 900, to: 2800, q: 1.6, attack: 0.02 });
    },

    // 차단/오류 부드러운 알림음
    error: function () {
      tone({ freq: 240, to: 180, type: 'sawtooth', dur: 0.12, vol: 0.08, attack: 0.005 });
      tone({ freq: 200, to: 150, type: 'sawtooth', t: 0.11, dur: 0.14, vol: 0.07, attack: 0.005 });
    },

    // 팩 뜯기 (실물 은박 지퍼 질감 + 상승 반짝음)
    rip: function () {
      noise({ dur: 0.36, vol: 0.28, filter: 'bandpass', freq: 540, to: 4800, q: 1.5, attack: 0.05 });
      noise({ dur: 0.18, vol: 0.16, filter: 'highpass', freq: 2600, t: 0.18, attack: 0.01 });
      tone({ freq: 220, to: 720, type: 'sawtooth', dur: 0.32, vol: 0.06, attack: 0.05 });
      tone({ freq: 920, to: 1480, type: 'triangle', t: 0.25, dur: 0.16, vol: 0.14, attack: 0.01 });
    },

    // 카드 뒤집기
    flip: function () {
      tone({ freq: 540, to: 980, type: 'triangle', dur: 0.085, vol: 0.16, attack: 0.004 });
      noise({ dur: 0.055, vol: 0.08, filter: 'highpass', freq: 3200, attack: 0.002 });
    },

    // 희귀 카드(SR/UR/EX) 등장
    rare: function () {
      duckBgm(1100);
      var notes = [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6, NOTE.E6, NOTE.G6];
      for (var i = 0; i < notes.length; i++) {
        tone({ freq: notes[i], type: 'triangle', t: i * 0.06, dur: 0.38, vol: 0.16, attack: 0.006 });
        tone({ freq: notes[i] * 2, type: 'sine', t: i * 0.06, dur: 0.3, vol: 0.06, attack: 0.006 });
      }
      noise({ dur: 0.55, vol: 0.07, filter: 'highpass', freq: 5400, t: 0.06, attack: 0.08 });
    },

    // 일반 타격
    hit: function () {
      tone({ freq: 185, to: 52, type: 'square', dur: 0.15, vol: 0.22, attack: 0.003, slide: 0.12 });
      noise({ dur: 0.12, vol: 0.26, filter: 'lowpass', freq: 1500, attack: 0.002 });
    },

    // 약점/크리티컬 강타격
    crit: function () {
      tone({ freq: 220, to: 42, type: 'sawtooth', dur: 0.22, vol: 0.24, attack: 0.002, slide: 0.16 });
      tone({ freq: 980, to: 1560, type: 'triangle', t: 0.02, dur: 0.18, vol: 0.14, attack: 0.004 });
      noise({ dur: 0.18, vol: 0.28, filter: 'bandpass', freq: 2200, to: 650, q: 1.1, attack: 0.002 });
    },

    // 기절 (KO)
    ko: function () {
      duckBgm(850);
      tone({ freq: 440, to: 68, type: 'sawtooth', dur: 0.44, vol: 0.2, attack: 0.006 });
      tone({ freq: 210, to: 42, type: 'square', dur: 0.52, vol: 0.14, attack: 0.01 });
      noise({ dur: 0.35, vol: 0.22, filter: 'lowpass', freq: 900, to: 120, attack: 0.005 });
    },

    // 진화
    evolve: function () {
      duckBgm(950);
      tone({ freq: 330, to: 1320, type: 'triangle', dur: 0.34, vol: 0.14, attack: 0.02, slide: 0.28 });
      var notes = [NOTE.E5, 830.61, NOTE.C6, NOTE.E6];
      for (var i = 0; i < notes.length; i++) {
        tone({ freq: notes[i], type: 'sine', t: 0.16 + i * 0.06, dur: 0.44, vol: 0.14, attack: 0.01 });
      }
      noise({ dur: 0.48, vol: 0.09, filter: 'highpass', freq: 4200, t: 0.05, attack: 0.1 });
    },

    // 카드 강화 성공
    upgrade: function () {
      var notes = [NOTE.E5, NOTE.B5, NOTE.E6, NOTE.G6];
      for (var i = 0; i < notes.length; i++) {
        tone({ freq: notes[i], type: 'triangle', t: i * 0.07, dur: 0.38, vol: 0.16, attack: 0.005 });
      }
      tone({ freq: NOTE.G6, type: 'sine', t: 0.3, dur: 0.52, vol: 0.08, attack: 0.02 });
      noise({ dur: 0.42, vol: 0.065, filter: 'highpass', freq: 5800, t: 0.1, attack: 0.08 });
    },

    // 승리 팡파레
    win: function () {
      duckBgm(1600);
      var seq = [
        [NOTE.C5, 0], [NOTE.E5, 0.11], [NOTE.G5, 0.22], [NOTE.C6, 0.36],
        [NOTE.E6, 0.5], [NOTE.C6, 0.62], [NOTE.G6, 0.72]
      ];
      for (var i = 0; i < seq.length; i++) {
        var last = i === seq.length - 1;
        tone({ freq: seq[i][0], type: 'triangle', t: seq[i][1], dur: last ? 0.8 : 0.3, vol: 0.17, attack: 0.008 });
        tone({ freq: seq[i][0] / 2, type: 'sine', t: seq[i][1], dur: last ? 0.75 : 0.28, vol: 0.08, attack: 0.01 });
      }
      noise({ dur: 0.6, vol: 0.06, filter: 'highpass', freq: 5000, t: 0.4, attack: 0.1 });
    },

    // 패배
    lose: function () {
      duckBgm(1400);
      var seq = [[NOTE.G4, 0], [NOTE.E4, 0.18], [NOTE.C4, 0.36], [196.0, 0.58]];
      for (var i = 0; i < seq.length; i++) {
        var last = i === seq.length - 1;
        tone({ freq: seq[i][0], type: 'triangle', t: seq[i][1], dur: last ? 0.72 : 0.3, vol: 0.16, attack: 0.015 });
        tone({ freq: seq[i][0] / 2, type: 'sine', t: seq[i][1], dur: last ? 0.72 : 0.32, vol: 0.09, attack: 0.02 });
      }
    },

    // 코인/보상 획득
    coin: function () {
      tone({ freq: NOTE.B5, type: 'triangle', dur: 0.09, vol: 0.17, attack: 0.002 });
      tone({ freq: NOTE.E6, type: 'triangle', t: 0.075, dur: 0.3, vol: 0.17, attack: 0.002 });
      tone({ freq: 1975.53, type: 'sine', t: 0.075, dur: 0.22, vol: 0.075, attack: 0.002 });
    }
  };

  var aliases = {
    click: 'tap',
    select: 'tap',
    pack: 'rip',
    reveal: 'flip',
    attack: 'hit',
    weak: 'crit',
    faint: 'ko',
    levelup: 'upgrade',
    reward: 'coin',
    victory: 'win',
    defeat: 'lose',
    switch: 'whoosh'
  };

  function play(name) {
    if (muted || !AudioCtor) return false;
    var key = typeof name === 'string' ? name.toLowerCase() : 'tap';
    if (aliases[key]) key = aliases[key];
    var fn = sounds[key] || sounds.tap;
    if (!getCtx()) return false;
    try {
      fn();
      return true;
    } catch (e) {
      return false;
    }
  }

  function toggleMute() {
    muted = !muted;
    persistMuted();
    if (muted) {
      stopBgm();
    } else {
      play('tap');
      if (!bgmMuted) playBgm(desiredTrack || 'lobby');
    }
    return muted;
  }

  function isMuted() {
    return muted;
  }

  // 첫 사용자 제스처에서 오디오 & BGM 자동 잠금 해제
  try {
    if (typeof window.addEventListener === 'function') {
      var unlockOnce = function () {
        if (!muted) {
          if (ctx && ctx.state === 'suspended') {
            try { ctx.resume(); } catch (e) {}
          }
          if (!bgmMuted && !currentTrack) {
            playBgm(desiredTrack || 'lobby');
          }
        }
      };
      window.addEventListener('pointerdown', unlockOnce, { passive: true });
    }
  } catch (e) {}

  window.GameAudio = {
    play: play,
    toggleMute: toggleMute,
    isMuted: isMuted,
    playBgm: playBgm,
    stopBgm: stopBgm,
    toggleBgmMute: toggleBgmMute,
    isBgmMuted: isBgmMuted,
    getCurrentBgm: getCurrentBgm
  };
})();
