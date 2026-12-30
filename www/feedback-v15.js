/* ==========================================================================
 *  둥켓몬 카드게임 v1.5 — 버그 신고 & 아이디어 추천 제보함
 *   - 로비(.ep-lobby-top-actions)와 상단 헤더(.topbar-actions)에 버튼 추가
 *   - GitHub Issues 미리 채워진 링크 + 로컬 저장/클립보드 복사 동시 지원
 * ========================================================================== */
(function () {
  'use strict';

  var REPO_ISSUES_NEW = 'https://github.com/samsungnabaro12-droid/DUNGKETMONSTER/issues/new';
  var LOCAL_KEY = 'ep_v15_feedback_v1';
  var STYLE_ID = 'dkf-style';
  var MODAL_ID = 'dkf-modal';
  var APP_VER = 'v1.5';

  var BUG_CATS = ['배틀', '뽑기/가챠', '도감/강화', 'UI/소리', '기타'];
  var IDEA_CATS = ['신규 카드', '배틀 룰', '보상/이벤트', '디자인/연출', '기타'];

  var ST = {
    mode: 'bug',      // 'bug' | 'idea' | 'mine'
    cat: '배틀',
    title: '',
    body: '',
    nick: '',
    msg: null         // { type: 'ok'|'err', text: '' }
  };

  function safePlay(kind) {
    try { if (window.GameAudio && window.GameAudio.play) window.GameAudio.play(kind || 'tap'); } catch (e) {}
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function getDefaultNick() {
    try {
      var raw = localStorage.getItem('dka_account_v1');
      if (raw) {
        var o = JSON.parse(raw);
        if (o && o.name) return String(o.name).slice(0, 20);
      }
    } catch (e) {}
    return '';
  }

  function readMine() {
    try {
      var raw = localStorage.getItem(LOCAL_KEY);
      if (!raw) return [];
      var arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function saveMine(entry) {
    var list = readMine();
    list.unshift(entry);
    if (list.length > 30) list = list.slice(0, 30);
    try { localStorage.setItem(LOCAL_KEY, JSON.stringify(list)); } catch (e) {}
    return list;
  }

  function activeTabLabel() {
    var el = document.querySelector('.bottom-nav [aria-selected="true"], .bottom-nav .is-active');
    if (el && el.textContent) return el.textContent.trim();
    return '로비/기본';
  }

  function envSummary() {
    var w = window.innerWidth || 0;
    var h = window.innerHeight || 0;
    var on = (typeof navigator !== 'undefined' && navigator.onLine === false) ? '오프라인' : '온라인';
    return APP_VER + ' · ' + activeTabLabel() + ' · ' + w + 'x' + h + ' · ' + on;
  }

  function formatReport(mode, cat, title, body, nick) {
    var kind = mode === 'idea' ? '아이디어 추천' : '버그 신고';
    var lines = [
      '[' + kind + ' · ' + cat + '] ' + title,
      '',
      '작성자: ' + (nick || '익명 트레이너'),
      '환경: ' + envSummary(),
      '작성 시각: ' + new Date().toLocaleString('ko-KR'),
      '',
      '내용:',
      body
    ];
    return lines.join('\n');
  }

  function buildGithubUrl(mode, cat, title, body, nick) {
    var prefix = mode === 'idea' ? '[아이디어] ' : '[버그] ';
    var fullTitle = prefix + '[' + cat + '] ' + title;
    var fullBody = [
      '### 유형',
      mode === 'idea' ? '아이디어 추천' : '버그 신고',
      '',
      '### 분류',
      cat,
      '',
      '### 작성자',
      nick || '익명 트레이너',
      '',
      '### 상세 내용',
      body,
      '',
      '---',
      '- 앱 버전: `' + APP_VER + '`',
      '- 화면/탭: `' + activeTabLabel() + '`',
      '- 해상도: `' + (window.innerWidth || 0) + 'x' + (window.innerHeight || 0) + '`',
      '- 네트워크: `' + ((typeof navigator !== 'undefined' && navigator.onLine === false) ? '오프라인' : '온라인') + '`'
    ].join('\n');
    return REPO_ISSUES_NEW +
      '?title=' + encodeURIComponent(fullTitle) +
      '&body=' + encodeURIComponent(fullBody);
  }

  function copyText(text) {
    return new Promise(function (resolve) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { resolve(true); }, function () { fallback(); });
      } else {
        fallback();
      }
      function fallback() {
        try {
          var ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          var ok = document.execCommand('copy');
          document.body.removeChild(ta);
          resolve(!!ok);
        } catch (e) { resolve(false); }
      }
    });
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var css = [
      '.dkf-backdrop{position:fixed;inset:0;z-index:2650;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(4,8,18,.8);backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);}',
      '.dkf-backdrop[hidden]{display:none !important;}',
      '.dkf-card{width:100%;max-width:440px;max-height:88vh;overflow-y:auto;border-radius:20px;border:1.5px solid rgba(255,226,133,.5);background:linear-gradient(180deg,#18233c 0%,#0d1426 100%);box-shadow:0 18px 46px rgba(0,0,0,.62),inset 0 1px 0 rgba(255,255,255,.12);padding:16px;color:#f1f5f9;font-family:"Pretendard",-apple-system,sans-serif;}',
      '.dkf-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;}',
      '.dkf-head h2{margin:0;font-family:"Do Hyeon","Pretendard",sans-serif;font-size:19px;color:#ffeab0;letter-spacing:.02em;}',
      '.dkf-close{width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,226,133,.4);background:rgba(255,255,255,.08);color:#ffeab0;font-size:19px;line-height:1;cursor:pointer;}',
      '.dkf-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:12px;}',
      '.dkf-tab{height:36px;border-radius:11px;border:1.5px solid rgba(148,163,184,.28);background:rgba(15,23,42,.68);color:#cbd5e1;font-family:"Do Hyeon","Pretendard",sans-serif;font-size:13px;cursor:pointer;}',
      '.dkf-tab.is-on{border-color:#ffe285;background:linear-gradient(180deg,#334873,#1d2b49);color:#fff4c9;box-shadow:0 3px 10px rgba(0,0,0,.35);}',
      '.dkf-label{display:block;font-size:11.5px;font-weight:700;color:#b8c7e0;margin:9px 0 5px;}',
      '.dkf-cats{display:flex;flex-wrap:wrap;gap:6px;}',
      '.dkf-cat{padding:5px 10px;border-radius:999px;border:1px solid rgba(148,163,184,.35);background:rgba(15,23,42,.65);color:#cbd5e1;font-size:12px;cursor:pointer;}',
      '.dkf-cat.is-on{border-color:#ffe285;background:rgba(255,216,107,.2);color:#fff3c4;font-weight:700;}',
      '.dkf-input,.dkf-ta{width:100%;box-sizing:border-box;border-radius:11px;border:1.5px solid rgba(148,163,184,.32);background:rgba(8,13,26,.85);color:#f8fafc;padding:9px 11px;font-size:13.5px;font-family:inherit;outline:none;}',
      '.dkf-input:focus,.dkf-ta:focus{border-color:#ffe285;}',
      '.dkf-ta{min-height:92px;resize:vertical;line-height:1.45;}',
      '.dkf-env{margin-top:9px;padding:7px 10px;border-radius:9px;background:rgba(255,255,255,.05);border:1px dashed rgba(148,163,184,.28);font-size:11px;color:#94a3b8;}',
      '.dkf-msg{margin-top:9px;padding:8px 10px;border-radius:10px;font-size:12px;line-height:1.4;}',
      '.dkf-msg.is-ok{background:rgba(34,197,94,.16);border:1px solid rgba(74,222,128,.45);color:#bbf7d0;}',
      '.dkf-msg.is-err{background:rgba(239,68,68,.16);border:1px solid rgba(248,113,113,.45);color:#fecaca;}',
      '.dkf-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px;}',
      '.dkf-btn{min-height:42px;border-radius:12px;font-family:"Do Hyeon","Pretendard",sans-serif;font-size:13.5px;cursor:pointer;border:1.5px solid transparent;padding:0 10px;}',
      '.dkf-btn--pri{background:linear-gradient(180deg,#ffe07d,#d49a22);color:#1b1304;border-color:#fff3c4;box-shadow:0 3px 0 #7f5106;}',
      '.dkf-btn--sub{background:linear-gradient(180deg,#2a3b60,#16223b);color:#f3e3b5;border-color:rgba(229,193,108,.48);}',
      '.dkf-mine-list{display:flex;flex-direction:column;gap:8px;}',
      '.dkf-mine-item{padding:10px 11px;border-radius:12px;border:1px solid rgba(148,163,184,.25);background:rgba(10,16,32,.72);}',
      '.dkf-mine-top{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:4px;font-size:11px;color:#94a3b8;}',
      '.dkf-mine-badge{padding:2px 7px;border-radius:999px;font-size:10.5px;font-weight:700;}',
      '.dkf-mine-badge.is-bug{background:rgba(248,113,113,.2);color:#fecaca;border:1px solid rgba(248,113,113,.4);}',
      '.dkf-mine-badge.is-idea{background:rgba(96,165,250,.2);color:#bfdbfe;border:1px solid rgba(96,165,250,.4);}',
      '.dkf-mine-title{font-weight:700;font-size:13px;color:#f8fafc;margin-bottom:2px;}',
      '.dkf-mine-body{font-size:12px;color:#cbd5e1;white-space:pre-wrap;line-height:1.4;}',
      '.dkf-empty{text-align:center;padding:22px 10px;color:#94a3b8;font-size:12.5px;line-height:1.5;}',
      '.dkf-topbar-btn{display:inline-flex;align-items:center;justify-content:center;height:36px;padding:0 10px;border-radius:999px;border:1.5px solid rgba(255,226,133,.48);background:linear-gradient(180deg,#233354,#111a30);color:#ffeab0;font-family:"Do Hyeon","Pretendard",sans-serif;font-size:12px;cursor:pointer;white-space:nowrap;}',
      '.ep-lobby-bottom-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%;margin-top:2px;}',
      '.dkf-lobby-btn{width:100%;min-width:0;height:38px;padding:0 10px;border-radius:999px;border:1.5px solid rgba(255,226,133,.52);background:linear-gradient(180deg,rgba(28,41,70,.92),rgba(13,20,38,.94));color:#ffeab0;font-family:"Do Hyeon","Pretendard",sans-serif;font-size:13px;letter-spacing:.02em;white-space:nowrap;cursor:pointer;box-shadow:0 6px 16px rgba(0,0,0,.38);order:1;}'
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
    m.className = 'dkf-backdrop';
    m.hidden = true;
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.setAttribute('aria-label', '버그 신고 및 아이디어 추천');
    m.innerHTML = '<div class="dkf-card" id="dkf-card"></div>';
    m.addEventListener('click', function (e) { if (e.target === m) closeModal(); });
    document.body.appendChild(m);
    return m;
  }

  function closeModal() {
    var m = document.getElementById(MODAL_ID);
    if (m) m.hidden = true;
  }

  function syncInputsFromDom() {
    var ti = document.getElementById('dkf-title');
    var bi = document.getElementById('dkf-body');
    var ni = document.getElementById('dkf-nick');
    if (ti) ST.title = ti.value;
    if (bi) ST.body = bi.value;
    if (ni) ST.nick = ni.value;
  }

  function renderModal() {
    injectStyles();
    var m = ensureModal();
    var card = document.getElementById('dkf-card');
    var mine = readMine();

    var head =
      '<div class="dkf-head">' +
        '<h2>버그 신고 · 아이디어 추천</h2>' +
        '<button type="button" class="dkf-close" data-dkf-close aria-label="닫기">&times;</button>' +
      '</div>' +
      '<div class="dkf-tabs">' +
        '<button type="button" class="dkf-tab' + (ST.mode === 'bug' ? ' is-on' : '') + '" data-dkf-mode="bug">버그 신고</button>' +
        '<button type="button" class="dkf-tab' + (ST.mode === 'idea' ? ' is-on' : '') + '" data-dkf-mode="idea">아이디어 추천</button>' +
        '<button type="button" class="dkf-tab' + (ST.mode === 'mine' ? ' is-on' : '') + '" data-dkf-mode="mine">내 제보 (' + mine.length + ')</button>' +
      '</div>';

    var bodyHtml = '';
    if (ST.mode === 'mine') {
      if (!mine.length) {
        bodyHtml = '<div class="dkf-empty">아직 기기에 저장한 제보가 없어요.<br>버그를 발견하거나 재밌는 아이디어가 떠오르면 바로 남겨 주세요!</div>';
      } else {
        bodyHtml = '<div class="dkf-mine-list">' + mine.map(function (it, idx) {
          var isIdea = it.mode === 'idea';
          return '<div class="dkf-mine-item">' +
            '<div class="dkf-mine-top">' +
              '<span class="dkf-mine-badge ' + (isIdea ? 'is-idea' : 'is-bug') + '">' + (isIdea ? '아이디어' : '버그') + ' · ' + esc(it.cat) + '</span>' +
              '<span>' + esc(it.at || '') + '</span>' +
            '</div>' +
            '<div class="dkf-mine-title">' + esc(it.title) + '</div>' +
            '<div class="dkf-mine-body">' + esc(it.body) + '</div>' +
            '<div style="margin-top:6px;text-align:right"><button type="button" class="dkf-cat" data-dkf-copy-idx="' + idx + '">다시 복사</button></div>' +
          '</div>';
        }).join('') + '</div>';
      }
    } else {
      var cats = ST.mode === 'idea' ? IDEA_CATS : BUG_CATS;
      if (cats.indexOf(ST.cat) < 0) ST.cat = cats[0];
      var catHtml = cats.map(function (c) {
        return '<button type="button" class="dkf-cat' + (ST.cat === c ? ' is-on' : '') + '" data-dkf-cat="' + esc(c) + '">' + esc(c) + '</button>';
      }).join('');
      var placeholderT = ST.mode === 'idea' ? '예: 10연뽑 스킵 버튼 추가해 주세요' : '예: 배틀에서 카드가 겹쳐 보여요';
      var placeholderB = ST.mode === 'idea' ? '어떤 기능이 있으면 더 재밌을지 자유롭게 적어 주세요.' : '언제·어떤 화면에서 일어났는지 짧게 적어 주세요.';
      bodyHtml =
        '<label class="dkf-label">분류</label>' +
        '<div class="dkf-cats">' + catHtml + '</div>' +
        '<label class="dkf-label" for="dkf-title">한 줄 제목</label>' +
        '<input id="dkf-title" class="dkf-input" type="text" maxlength="80" placeholder="' + placeholderT + '" value="' + esc(ST.title) + '">' +
        '<label class="dkf-label" for="dkf-body">자세한 내용</label>' +
        '<textarea id="dkf-body" class="dkf-ta" maxlength="1200" placeholder="' + placeholderB + '">' + esc(ST.body) + '</textarea>' +
        '<label class="dkf-label" for="dkf-nick">닉네임 (선택)</label>' +
        '<input id="dkf-nick" class="dkf-input" type="text" maxlength="20" placeholder="익명 트레이너" value="' + esc(ST.nick) + '">' +
        '<div class="dkf-env">자동 첨부 정보: ' + esc(envSummary()) + '</div>' +
        (ST.msg ? '<div class="dkf-msg is-' + ST.msg.type + '">' + esc(ST.msg.text) + '</div>' : '') +
        '<div class="dkf-actions">' +
          '<button type="button" class="dkf-btn dkf-btn--sub" id="dkf-save-copy">기기 저장 &amp; 복사</button>' +
          '<button type="button" class="dkf-btn dkf-btn--pri" id="dkf-send-gh">GitHub 이슈 등록</button>' +
        '</div>';
    }

    card.innerHTML = head + bodyHtml;

    card.querySelector('[data-dkf-close]').addEventListener('click', function () { safePlay('tap'); closeModal(); });
    card.querySelectorAll('[data-dkf-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        safePlay('tap');
        syncInputsFromDom();
        ST.mode = btn.getAttribute('data-dkf-mode');
        ST.msg = null;
        renderModal();
      });
    });
    card.querySelectorAll('[data-dkf-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        safePlay('tap');
        syncInputsFromDom();
        ST.cat = btn.getAttribute('data-dkf-cat');
        renderModal();
      });
    });
    card.querySelectorAll('[data-dkf-copy-idx]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var it = mine[Number(btn.getAttribute('data-dkf-copy-idx'))];
        if (!it) return;
        var txt = formatReport(it.mode, it.cat, it.title, it.body, it.nick);
        copyText(txt).then(function (ok) {
          btn.textContent = ok ? '복사됨!' : '복사 실패';
        });
      });
    });

    function validateAndSave() {
      syncInputsFromDom();
      var title = ST.title.trim();
      var body = ST.body.trim();
      var nick = ST.nick.trim() || getDefaultNick();
      if (!title || !body) {
        ST.msg = { type: 'err', text: '제목과 내용을 모두 입력해 주세요!' };
        renderModal();
        return null;
      }
      var entry = {
        mode: ST.mode,
        cat: ST.cat,
        title: title,
        body: body,
        nick: nick,
        env: envSummary(),
        at: new Date().toLocaleString('ko-KR')
      };
      saveMine(entry);
      return entry;
    }

    var saveBtn = document.getElementById('dkf-save-copy');
    if (saveBtn) {
      saveBtn.addEventListener('click', function () {
        safePlay('tap');
        var entry = validateAndSave();
        if (!entry) return;
        var txt = formatReport(entry.mode, entry.cat, entry.title, entry.body, entry.nick);
        copyText(txt).then(function (ok) {
          ST.msg = {
            type: 'ok',
            text: ok
              ? '내 제보함에 저장하고 내용을 복사했어요! 원하시는 채팅에 그대로 붙여넣어 보내세요.'
              : '내 제보함에 저장했어요! (자동 복사가 막혀 있어 내 제보 탭에서 다시 복사할 수 있어요.)'
          };
          ST.title = '';
          ST.body = '';
          renderModal();
        });
      });
    }

    var ghBtn = document.getElementById('dkf-send-gh');
    if (ghBtn) {
      ghBtn.addEventListener('click', function () {
        safePlay('tap');
        var entry = validateAndSave();
        if (!entry) return;
        var url = buildGithubUrl(entry.mode, entry.cat, entry.title, entry.body, entry.nick);
        try { window.open(url, '_blank', 'noopener'); } catch (e) { location.href = url; }
        ST.msg = {
          type: 'ok',
          text: 'GitHub 이슈 작성 창을 열었어요! 내용 확인 후 Submit 누르시면 바로 접수되고 내 제보함에도 저장됐어요.'
        };
        ST.title = '';
        ST.body = '';
        renderModal();
      });
    }
  }

  function openModal(initialMode) {
    if (initialMode === 'bug' || initialMode === 'idea' || initialMode === 'mine') ST.mode = initialMode;
    if (!ST.nick) ST.nick = getDefaultNick();
    ST.msg = null;
    renderModal();
    var m = document.getElementById(MODAL_ID);
    if (m) m.hidden = false;
  }

  function mountButtons() {
    injectStyles();
    // 1) 로비 하단 버튼
    var controls = document.querySelector('#ep-lobby .ep-lobby-controls');
    if (controls && !document.getElementById('dkf-lobby-btn')) {
      var row = controls.querySelector('.ep-lobby-bottom-row');
      if (!row) {
        row = document.createElement('div');
        row.className = 'ep-lobby-bottom-row';
        controls.appendChild(row);
      }
      var lb = document.createElement('button');
      lb.id = 'dkf-lobby-btn';
      lb.type = 'button';
      lb.className = 'dkf-lobby-btn';
      lb.textContent = '버그 신고 · 제안';
      lb.addEventListener('click', function () { safePlay('tap'); openModal('bug'); });
      row.appendChild(lb);
    }
    // 2) 상단 헤더 버튼
    var actions = document.querySelector('#topbar .topbar-actions');
    if (actions && !document.getElementById('dkf-topbar-btn')) {
      var tb = document.createElement('button');
      tb.id = 'dkf-topbar-btn';
      tb.type = 'button';
      tb.className = 'dkf-topbar-btn';
      tb.textContent = '제보/제안';
      tb.addEventListener('click', function () { safePlay('tap'); openModal('bug'); });
      actions.appendChild(tb);
    }
  }

  window.DungketFeedback = { open: openModal };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountButtons);
  else mountButtons();
})();
