/* 편집 화면에서 고친 내용(edits.json)을 페이지에 입힌다.
   claude.ai에서는 거기 저장된 것을 먼저 쓴다. 편집 화면(edit.js)은 페이지 주인이 볼 때만 불러온다. */
'use strict';

window.Edits = (() => {
  const root = document.documentElement, before = new Map();
  const clean = d => ({ base: { ...(d && d.base) }, items: { ...(d && d.items) }, areas: { ...(d && d.areas) } });

  /* 줄바꿈(br)은 \n으로 읽고, 다시 쓸 때 br로 바꾼다. */
  const read = el => [...el.childNodes].map(n => n.nodeName === 'BR' ? '\n' : n.textContent.replace(/\s+/g, ' ')).join('').replace(/ *\n */g, '\n').trim();
  const write = (el, text) => el.replaceChildren(...String(text).split('\n').flatMap((line, i) => i ? [document.createElement('br'), line] : [line]));
  const set = (el, name, value) => value === undefined || value === null || value === '' ? el.style.removeProperty(name) : el.style.setProperty(name, value);

  function apply(data) {
    const d = clean(data), b = d.base;
    set(root, '--kt', b.titleSize); set(root, '--kb', b.bodySize);
    set(root, '--blue', b.blue); set(root, '--ink', b.ink); set(root, '--pale', b.pale);
    document.querySelectorAll('[data-e]').forEach(el => {
      const v = d.items[el.dataset.e] || {};
      if (!before.has(el)) before.set(el, read(el));
      const text = v.text === undefined ? before.get(el) : v.text;
      if (read(el) !== text) write(el, text);
      set(el, '--k', v.size);
      set(el, 'font-weight', v.weight); set(el, 'color', v.color); set(el, 'text-align', v.align);
      set(el, 'line-height', v.line); set(el, 'letter-spacing', v.space === undefined ? '' : `${v.space}em`);
      el.toggleAttribute('data-hide', !!v.hide);
    });
    document.querySelectorAll('[data-s]').forEach(el => {
      const v = d.areas[el.dataset.s] || {};
      set(el, 'background-color', v.back); set(el, '--pt', v.top); set(el, '--pb', v.bottom);
      el.toggleAttribute('data-hide', !!v.hide);
    });
  }
  return { apply, clean, original: el => before.get(el) };
})();

(async () => {
  let data = Edits.clean(await fetch('edits.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null));
  Edits.apply(data);
  const open = store => {
    document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'edit.css' }));
    document.body.append(Object.assign(document.createElement('script'), { src: 'edit.js', onload: () => window.startEditor(data, store) }));
  };

  if (window.claude && typeof window.claude.use === 'function') {
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!db) return;
    const doc = db.doc('site/edits');
    try {
      const snap = await doc.get();
      if (snap.exists) { data = Edits.clean(JSON.parse(JSON.stringify(snap.data()))); Edits.apply(data); }
      else if (snap.metadata && snap.metadata.fromCache) return;
    } catch { return; /* 저장된 내용을 못 읽었으면 덮어쓰지 않게 편집을 열지 않는다. */ }
    if (user && await user.canEdit()) open({ save: d => doc.set(d), downloads: await window.claude.use('downloads') });
  } else if (['localhost', '127.0.0.1'].includes(location.hostname)) {
    /* 내 컴퓨터에서 열면 브라우저에 저장한다. 파일로 받아 edits.json을 바꾸면 사이트에 반영된다. */
    try { const kept = localStorage.getItem('bg-edits'); if (kept) { data = Edits.clean(JSON.parse(kept)); Edits.apply(data); } } catch { /* 저장된 것이 없음 */ }
    open({ save: async d => localStorage.setItem('bg-edits', JSON.stringify(d)) });
  }
})();
