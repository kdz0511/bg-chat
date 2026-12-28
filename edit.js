/* 편집 화면. 페이지에서 글자를 누르고 옆 창에서 문구, 크기, 굵기, 색을 고친다. */
'use strict';

window.startEditor = (first, store) => {
  const h = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(Boolean)); return n; };
  const btn = (textContent, onclick, className = '') => h('button', { type: 'button', textContent, onclick, className });

  let data = Edits.clean(first), saved = JSON.stringify(data);
  let past = [], ahead = [], lastKey = '', picked = null, tab = 'one';

  /* 고치기와 되돌리기. 같은 값을 이어서 고치면 한 번으로 친다. */
  const change = (key, fn) => {
    if (!key || key !== lastKey) { past.push(JSON.stringify(data)); if (past.length > 100) past.shift(); }
    lastKey = key; ahead = [];
    fn(data);
    for (const group of [data.items, data.areas]) for (const id in group) if (!Object.keys(group[id]).length) delete group[id];
    Edits.apply(data); state(); frame();
  };
  const step = (from, to) => { if (!from.length) return; to.push(JSON.stringify(data)); data = JSON.parse(from.pop()); lastKey = ''; Edits.apply(data); draw(); };
  const undo = () => step(past, ahead), redo = () => step(ahead, past);
  const put = (group, id, name, value) => change(`${id}.${name}`, d => {
    const v = d[group][id] = { ...d[group][id] };
    if (value === undefined || value === false) delete v[name]; else v[name] = value;
  });
  const base = (name, value) => change(`base.${name}`, d => { d.base[name] = value; });

  /* 창 뼈대 */
  const opener = btn('편집', () => toggle(true), 'ed-open');
  const said = h('p', { className: 'ed-said' }); said.setAttribute('role', 'status');
  const bBack = btn('되돌리기', undo), bNext = btn('다시', redo), bSave = btn('저장', () => save(), 'ed-main');
  const tabs = [['one', '고른 글'], ['all', '전체']].map(([value, name]) => Object.assign(btn(name, () => { tab = value; draw(); }), { value }));
  const inside = h('div', { className: 'ed-in' });
  const panel = h('aside', { className: 'ed', hidden: true }, h('div', { className: 'ed-top' }, bBack, bNext, bSave, btn('닫기', () => toggle(false))), h('div', { className: 'ed-tabs' }, ...tabs), said, inside);
  panel.setAttribute('aria-label', '편집');
  const box = h('div', { className: 'ed-frame', hidden: true });
  document.body.append(opener, panel, box);

  const dirty = () => JSON.stringify(data) !== saved;
  const state = () => { bBack.disabled = !past.length; bNext.disabled = !ahead.length; bSave.disabled = !dirty(); bSave.textContent = dirty() ? '저장' : '저장됨'; };
  const tell = text => { said.textContent = text; };
  const frame = () => {
    const r = picked && !panel.hidden && picked.getBoundingClientRect();
    box.hidden = !r || !r.width;
    if (!box.hidden) Object.assign(box.style, { left: `${r.left - 4}px`, top: `${r.top - 4}px`, width: `${r.width + 8}px`, height: `${r.height + 8}px` });
  };
  async function save() {
    const now = JSON.stringify(data);
    bSave.disabled = true; bSave.textContent = '저장 중';
    try { await store.save(JSON.parse(now)); saved = now; tell('저장했습니다.'); }
    catch { tell('저장하지 못했습니다. 잠시 뒤에 다시 눌러 주세요.'); }
    state();
  }

  /* 입력 칸 */
  let count = 0;
  const row = (name, ...kids) => {
    const field = kids.find(k => k.matches('input, textarea, select, button'));
    if (field) field.id = `ed-${++count}`;
    return h('div', { className: 'ed-row' }, h('label', { textContent: name, htmlFor: field ? field.id : '' }), ...kids);
  };
  const slider = (name, value, min, max, stepBy, unit, set) => {
    const range = h('input', { type: 'range', min, max, step: stepBy }), num = h('input', { type: 'number', min, max, step: stepBy, value });
    range.value = value;
    num.setAttribute('aria-label', `${name} 숫자`);
    range.oninput = () => { num.value = range.value; set(+range.value); };
    num.onchange = () => { const v = Math.min(max, Math.max(min, +num.value || min)); num.value = range.value = v; set(v); };
    return row(name, range, num, h('i', { textContent: unit }));
  };
  const hex = css => { const m = css.match(/[\d.]+/g) || []; return m.length >= 3 && m[3] !== '0' ? '#' + m.slice(0, 3).map(n => Math.round(n).toString(16).padStart(2, '0')).join('') : '#ffffff'; };
  const color = (name, value, set) => {
    const well = h('input', { type: 'color', value }), code = h('input', { type: 'text', value, maxLength: 7, spellcheck: false });
    code.setAttribute('aria-label', `${name} 색상 코드`);
    well.oninput = () => { code.value = well.value; set(well.value); };
    code.onchange = () => { const v = code.value.trim().replace(/^#?/, '#').toLowerCase(); if (/^#[\da-f]{6}$/.test(v)) { well.value = code.value = v; set(v); } else code.value = well.value; };
    return row(name, well, code);
  };
  const check = (name, on, set) => { const c = h('input', { type: 'checkbox', checked: on, onchange: () => set(c.checked) }); return h('label', { className: 'ed-check' }, c, name); };

  /* 같은 종류의 글 */
  const KINDS = [['h1', '첫 화면 제목'], ['h2', '제목'], ['.cap', '사진 설명'], ['.tool-list span', '도구 이름'], ['summary', '질문'], ['details p', '답변'], ['.install li b', '설치 순서'], ['.install li span', '설치 설명'], ['.button', '받기 버튼'], ['section p', '본문']];
  const kindOf = el => KINDS.find(([css]) => el.matches(css));

  const backOf = el => { for (let n = el; n; n = n.parentElement) { const c = getComputedStyle(n).backgroundColor; if (!/, 0\)$/.test(c)) return c; } return 'rgb(255, 255, 255)'; };

  function one() {
    if (!picked) return [h('p', { className: 'ed-help', textContent: '페이지에서 고칠 글자를 누르세요.' })];
    const out = [];
    if (picked.dataset.e) {
      const id = picked.dataset.e, v = data.items[id] || {}, css = getComputedStyle(picked), px = parseFloat(css.fontSize), plain = px / (v.size || 1);
      const set = (name, value) => put('items', id, name, value), was = Edits.original(picked);
      const text = h('textarea', { rows: 4, value: v.text ?? was, oninput: () => set('text', text.value === was ? undefined : text.value) });
      const now = { start: 'left' }[css.textAlign] || css.textAlign;
      const align = h('div', { className: 'ed-set' }, ...[['left', '왼쪽'], ['center', '가운데'], ['right', '오른쪽']].map(([key, name]) => { const b = btn(name, () => { set('align', key); draw(); }); b.setAttribute('aria-pressed', now === key); return b; }));
      const weight = h('select', { onchange: () => set('weight', +weight.value) }, ...[[400, '보통 400'], [500, '중간 500'], [600, '조금 굵게 600'], [700, '굵게 700'], [800, '더 굵게 800'], [900, '가장 굵게 900']].map(([value, textContent]) => h('option', { value, textContent })));
      weight.value = [400, 500, 600, 700, 800, 900].reduce((a, b) => Math.abs(b - css.fontWeight) < Math.abs(a - css.fontWeight) ? b : a);
      out.push(row('문구', text),
        slider('크기', Math.round(px), 8, 240, 1, 'px', n => set('size', Math.round(n / plain * 1000) / 1000)),
        row('굵기', weight), color('글자 색', hex(css.color), c => set('color', c)),
        slider('줄 간격', (parseFloat(css.lineHeight) / px || 1.4).toFixed(2), 0.8, 3, 0.05, '배', n => set('line', n)),
        slider('자간', (parseFloat(css.letterSpacing) / px || 0).toFixed(2), -0.1, 0.4, 0.01, 'em', n => set('space', n)),
        row('정렬', align), check('이 글 숨기기', !!v.hide, on => set('hide', on)));
      const kind = kindOf(picked), same = kind ? [...document.querySelectorAll('[data-e]')].filter(n => kindOf(n) === kind) : [];
      if (same.length > 1) out.push(btn(`${kind[1]} ${same.length}개 전부 이 모양으로`, () => {
        const { text: a, hide: b, ...look } = data.items[id] || {};
        change('', d => same.forEach(n => {
          const { text, hide } = d.items[n.dataset.e] || {};
          d.items[n.dataset.e] = { ...look, ...(text === undefined ? {} : { text }), ...(hide ? { hide } : {}) };
        }));
        tell(`${kind[1]} ${same.length}개에 적용했습니다.`);
      }, 'ed-wide'));
      out.push(btn('이 글 원래대로', () => { change('', d => { delete d.items[id]; }); draw(); }, 'ed-wide'));
    }
    const area = picked.closest('[data-s]');
    if (area) {
      const id = area.dataset.s, v = data.areas[id] || {}, set = (name, value) => put('areas', id, name, value);
      out.push(h('h3', { textContent: '이 구간' }), color('배경색', hex(backOf(area)), c => set('back', c)));
      if (area.tagName === 'SECTION') out.push(slider('위 여백', Math.round((v.top ?? 1) * 100), 0, 300, 5, '%', n => set('top', n / 100)), slider('아래 여백', Math.round((v.bottom ?? 1) * 100), 0, 300, 5, '%', n => set('bottom', n / 100)));
      out.push(check('이 구간 숨기기', !!v.hide, on => set('hide', on)), btn('이 구간 원래대로', () => { change('', d => { delete d.areas[id]; }); draw(); }, 'ed-wide'));
    }
    return out;
  }

  function all() {
    const css = getComputedStyle(document.documentElement), at = name => css.getPropertyValue(name).trim(), b = data.base;
    return [
      slider('제목 크기', Math.round((b.titleSize || 1) * 100), 50, 200, 1, '%', n => base('titleSize', n / 100)),
      slider('본문 크기', Math.round((b.bodySize || 1) * 100), 60, 180, 1, '%', n => base('bodySize', n / 100)),
      color('포인트 색', at('--blue'), c => base('blue', c)), color('글자 색', at('--ink'), c => base('ink', c)), color('연한 배경', at('--pale'), c => base('pale', c)),
      btn('수정 내용 파일로 받기', download, 'ed-wide'),
      btn('전부 원래대로', () => { change('', d => { d.base = {}; d.items = {}; d.areas = {}; }); draw(); tell('전부 원래대로 바꿨습니다. 되돌리기로 취소할 수 있습니다.'); }, 'ed-wide')
    ];
  }
  async function download() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    try {
      if (store.downloads) await store.downloads.save({ filename: 'edits.json', data: blob });
      else { const a = h('a', { href: URL.createObjectURL(blob), download: 'edits.json' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
    } catch { tell('파일을 받지 못했습니다.'); }
  }

  function draw() {
    const y = inside.scrollTop;
    tabs.forEach(t => t.setAttribute('aria-pressed', t.value === tab));
    inside.replaceChildren(...(tab === 'one' ? one() : all()));
    inside.scrollTop = y;
    state(); frame();
  }

  /* 편집 중에는 누르면 고르기만 한다. 윈도우/맥 전환과 그림 버튼은 그대로 눌린다. */
  document.addEventListener('click', e => {
    if (panel.hidden || !(e.target instanceof Element) || !e.target.isConnected || e.target.closest('.ed, .ed-open')) return;
    if (e.target.closest('[role="tab"], .moods, .layers')) { setTimeout(frame); return; }
    e.preventDefault(); e.stopPropagation();
    picked = e.target.closest('[data-e]') || e.target.closest('[data-s]');
    tab = 'one'; lastKey = ''; tell(''); inside.scrollTop = 0; draw();
  }, true);

  let shut = [];
  function toggle(on) {
    panel.hidden = !on; opener.hidden = on;
    document.body.classList.toggle('editing', on);
    if (on) { shut = [...document.querySelectorAll('details:not([open])')]; shut.forEach(d => { d.open = true; }); draw(); }
    else { shut.forEach(d => { d.open = false; }); box.hidden = true; opener.textContent = dirty() ? '편집 (저장 안 됨)' : '편집'; opener.focus(); }
  }
  addEventListener('keydown', e => {
    if (panel.hidden || !(e.ctrlKey || e.metaKey)) return;
    const key = e.key.toLowerCase();
    if (key === 's') { e.preventDefault(); if (dirty()) save(); }
    else if ((key === 'z' || key === 'y') && !e.target.matches('textarea, input[type="text"], input[type="number"]')) { e.preventDefault(); key === 'y' || e.shiftKey ? redo() : undo(); }
  });
  addEventListener('scroll', frame, { passive: true });
  addEventListener('resize', frame);
  new ResizeObserver(frame).observe(document.body);
  document.fonts.addEventListener('loadingdone', frame);
  addEventListener('beforeunload', e => { if (dirty()) e.preventDefault(); });
};
