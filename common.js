/* 모든 페이지가 같이 쓰는 것: 그림 미리 받기, 위쪽 메뉴 */
'use strict';

const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids);
  return node;
};

/* 조금 내리면 위쪽 메뉴에 바탕을 깐다. */
{
  const paint = () => $('menu').classList.toggle('on', scrollY > 40);
  addEventListener('scroll', paint, { passive: true });
  paint();
}

/* 처음 화면이 다 뜬 다음, 아래쪽 그림을 보는 곳에서 가까운 순서로 세 장씩 미리 받는다. 데이터 절약을 켠 폰에서는 하지 않는다. */
const fetchNow = box => box.querySelectorAll('img[loading="lazy"]').forEach(i => { i.loading = 'eager'; });
const ahead = (() => {
  const later = [];
  const line = navigator.connection || {};
  if (line.saveData || /2g/.test(line.effectiveType || '')) return () => {};
  const far = i => { const r = (i.closest('section') || i).getBoundingClientRect(); return r.bottom < 0 ? -r.bottom + 4000 : Math.max(0, r.top); };
  const next = () => {
    const rest = [...document.querySelectorAll('img[loading="lazy"]')];
    if (!rest.length) return later.splice(0).forEach(f => f());
    const i = rest.reduce((a, b) => far(b) < far(a) ? b : a);
    i.loading = 'eager';
    if (i.complete && i.naturalWidth) return next();
    i.addEventListener('load', next, { once: true });
    i.addEventListener('error', next, { once: true });
  };
  addEventListener('load', () => setTimeout(() => { next(); next(); next(); }, 200));
  return f => later.push(f);
})();
