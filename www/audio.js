/* 엘레멘트 포켓 — Web Audio 효과음 신디사이저 (외부 오디오 파일 없음)
 * 노출: window.GameAudio = { play(name), toggleMute(), isMuted() }
 * 지원 효과음: 'tap', 'rip', 'flip', 'rare', 'hit', 'ko', 'evolve', 'upgrade', 'win', 'lose', 'coin'
 * AudioContext 미지원 환경에서는 조용히 무음으로 동작한다.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'ep_muted';
  var AudioCtor = (typeof window !== 'undefined') && (window.AudioContext || window.webkitAudioContext) || null;

  var ctx = null;
  var master = null;
  var noiseBuffer = null;
  var muted = false;

  try {
    muted = localStorage.getItem(STORAGE_KEY) === '1';
  } catch (e) {
    muted = false;
  }

  function persistMuted() {
    try { localStorage.setItem(STORAGE_KEY, muted ? '1' : '0'); } catch (e) {}
  }

  function getCtx() {
    if (muted || !AudioCtor) return null;
    if (!ctx) {
      try {
        ctx = new AudioCtor();
        master = ctx.createGain();
        master.gain.value = 0.55;
        if (typeof ctx.createDynamicsCompressor === 'function') {
          // 여러 효과음이 겹쳐도 찌그러지지 않게 가벼운 컴프레서를 둔다.
          var comp = ctx.createDynamicsCompressor();
          comp.threshold.value = -16;
          comp.knee.value = 18;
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

  /* ── 기본 신스 헬퍼 ───────────────────────────── */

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

  /* ── 효과음 정의 ─────────────────────────────── */

  var NOTE = {
    C4: 261.63, E4: 329.63, G4: 392.0,
    A4: 440.0, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880.0, B5: 987.77,
    C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98, C7: 2093.0
  };

  var sounds = {
    // 가벼운 UI 탭
    tap: function () {
      tone({ freq: 620, to: 880, type: 'sine', dur: 0.075, vol: 0.16, attack: 0.004 });
      tone({ freq: 1320, type: 'triangle', dur: 0.035, vol: 0.05, attack: 0.002 });
    },

    // 팩 뜯기 (지퍼가 찢어지는 질감 + 반짝 상승음)
    rip: function () {
      noise({ dur: 0.34, vol: 0.26, filter: 'bandpass', freq: 520, to: 4400, q: 1.4, attack: 0.06 });
      noise({ dur: 0.16, vol: 0.14, filter: 'highpass', freq: 2400, t: 0.18, attack: 0.01 });
      tone({ freq: 220, to: 660, type: 'sawtooth', dur: 0.3, vol: 0.05, attack: 0.05 });
      tone({ freq: 880, to: 1320, type: 'triangle', t: 0.25, dur: 0.14, vol: 0.12, attack: 0.01 });
    },

    // 카드 뒤집기
    flip: function () {
      tone({ freq: 520, to: 920, type: 'triangle', dur: 0.085, vol: 0.15, attack: 0.004 });
      noise({ dur: 0.05, vol: 0.07, filter: 'highpass', freq: 3000, attack: 0.002 });
    },

    // 희귀 카드 등장 (반짝이는 아르페지오)
    rare: function () {
      var notes = [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6, NOTE.E6];
      for (var i = 0; i < notes.length; i++) {
        tone({ freq: notes[i], type: 'triangle', t: i * 0.065, dur: 0.32, vol: 0.15, attack: 0.006 });
        tone({ freq: notes[i] * 2, type: 'sine', t: i * 0.065, dur: 0.26, vol: 0.06, attack: 0.006 });
      }
      noise({ dur: 0.5, vol: 0.06, filter: 'highpass', freq: 5200, t: 0.05, attack: 0.08 });
    },

    // 타격
    hit: function () {
      tone({ freq: 170, to: 55, type: 'square', dur: 0.14, vol: 0.2, attack: 0.003, slide: 0.12 });
      noise({ dur: 0.11, vol: 0.24, filter: 'lowpass', freq: 1400, attack: 0.002 });
    },

    // 기절 (KO)
    ko: function () {
      tone({ freq: 420, to: 70, type: 'sawtooth', dur: 0.42, vol: 0.18, attack: 0.006 });
      tone({ freq: 210, to: 45, type: 'square', dur: 0.5, vol: 0.12, attack: 0.01 });
      noise({ dur: 0.32, vol: 0.18, filter: 'lowpass', freq: 800, to: 140, attack: 0.005 });
    },

    // 진화 (상승 스윕 + 화음)
    evolve: function () {
      tone({ freq: 330, to: 1320, type: 'triangle', dur: 0.32, vol: 0.13, attack: 0.02, slide: 0.28 });
      var notes = [NOTE.E5, 830.61, NOTE.C6, NOTE.E6];
      for (var i = 0; i < notes.length; i++) {
        tone({ freq: notes[i], type: 'sine', t: 0.16 + i * 0.06, dur: 0.42, vol: 0.13, attack: 0.01 });
      }
      noise({ dur: 0.45, vol: 0.08, filter: 'highpass', freq: 4000, t: 0.05, attack: 0.1 });
    },

    // 카드 강화 성공
    upgrade: function () {
      var notes = [NOTE.E5, NOTE.B5, NOTE.E6, NOTE.G6];
      for (var i = 0; i < notes.length; i++) {
        tone({ freq: notes[i], type: 'triangle', t: i * 0.07, dur: 0.36, vol: 0.15, attack: 0.005 });
      }
      tone({ freq: NOTE.G6, type: 'sine', t: 0.3, dur: 0.5, vol: 0.07, attack: 0.02 });
      noise({ dur: 0.4, vol: 0.06, filter: 'highpass', freq: 5600, t: 0.1, attack: 0.08 });
    },

    // 승리 팡파레
    win: function () {
      var seq = [
        [NOTE.C5, 0], [NOTE.E5, 0.11], [NOTE.G5, 0.22], [NOTE.C6, 0.36],
        [NOTE.E6, 0.5], [NOTE.C6, 0.62], [NOTE.G6, 0.72]
      ];
      for (var i = 0; i < seq.length; i++) {
        var last = i === seq.length - 1;
        tone({ freq: seq[i][0], type: 'triangle', t: seq[i][1], dur: last ? 0.75 : 0.3, vol: 0.16, attack: 0.008 });
        tone({ freq: seq[i][0] / 2, type: 'sine', t: seq[i][1], dur: last ? 0.7 : 0.28, vol: 0.07, attack: 0.01 });
      }
      noise({ dur: 0.6, vol: 0.06, filter: 'highpass', freq: 5000, t: 0.4, attack: 0.1 });
    },

    // 패배 (단조 하강)
    lose: function () {
      var seq = [[NOTE.G4, 0], [NOTE.E4, 0.18], [NOTE.C4, 0.36], [196.0, 0.58]];
      for (var i = 0; i < seq.length; i++) {
        var last = i === seq.length - 1;
        tone({ freq: seq[i][0], type: 'triangle', t: seq[i][1], dur: last ? 0.7 : 0.3, vol: 0.15, attack: 0.015 });
        tone({ freq: seq[i][0] / 2, type: 'sine', t: seq[i][1], dur: last ? 0.7 : 0.32, vol: 0.09, attack: 0.02 });
      }
    },

    // 코인/보상 획득 (반짝 두 번)
    coin: function () {
      tone({ freq: NOTE.B5, type: 'triangle', dur: 0.09, vol: 0.16, attack: 0.002 });
      tone({ freq: NOTE.E6, type: 'triangle', t: 0.075, dur: 0.28, vol: 0.16, attack: 0.002 });
      tone({ freq: 1975.53, type: 'sine', t: 0.075, dur: 0.22, vol: 0.07, attack: 0.002 });
    }
  };

  // 다른 모듈이 쓸 수도 있는 별칭들
  var aliases = {
    click: 'tap',
    select: 'tap',
    pack: 'rip',
    reveal: 'flip',
    attack: 'hit',
    faint: 'ko',
    levelup: 'upgrade',
    reward: 'coin',
    victory: 'win',
    defeat: 'lose'
  };

  /* ── 공개 API ────────────────────────────────── */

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
    if (!muted) {
      // 켜짐 확인용 짧은 탭음
      play('tap');
    }
    return muted;
  }

  function isMuted() {
    return muted;
  }

  // 첫 사용자 제스처 때 AudioContext 잠금 해제를 도와준다.
  try {
    if (typeof window.addEventListener === 'function') {
      window.addEventListener('pointerdown', function () {
        if (!muted && ctx && ctx.state === 'suspended') {
          try { ctx.resume(); } catch (e) {}
        }
      }, { passive: true });
    }
  } catch (e) {}

  window.GameAudio = {
    play: play,
    toggleMute: toggleMute,
    isMuted: isMuted
  };
})();
