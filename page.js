/* 페이지 안에서 움직이는 것들 */
'use strict';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = n => Math.min(1, Math.max(0, n));

/* 첫 화면: 마우스가 있는 곳에 색을 채운다. 가만히 두면 알아서 천천히 움직인다. */
{
  const hero = $('hero'), full = hero.querySelector('.full');
  let x = .68, y = .4, tx = x, ty = y, touched = -9999, seen = true;
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; touched = performance.now();
    if (still) { x = tx; y = ty; put(); }
  }, { passive: true });
  const put = () => { full.style.setProperty('--x', `${(x * 100).toFixed(2)}%`); full.style.setProperty('--y', `${(y * 100).toFixed(2)}%`); };
  const tick = now => {
    if (!seen) return;
    if (now - touched > 2500) { const t = now / 1000; tx = .56 + Math.sin(t * .42) * .3; ty = .36 + Math.sin(t * .63 + 1) * .16; }
    x += (tx - x) * .07; y += (ty - y) * .07;
    put();
    requestAnimationFrame(tick);
  };
  if (!still) {
    new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) requestAnimationFrame(tick); }).observe(hero);
    requestAnimationFrame(tick);
  }
}

/* 스크롤에 맞춰 PSD 레이어를 벌린다. */
{
  const layers = $('layers'), sheets = [...$('space').children], whole = sheets[sheets.length - 1];
  const split = p => { sheets.forEach(s => s.style.setProperty('--p', p.toFixed(4))); whole.style.opacity = clamp(1 - p * 5); };
  let asked = false;
  const draw = () => {
    asked = false;
    const r = layers.getBoundingClientRect(), p = clamp((clamp(-r.top / Math.max(1, r.height - innerHeight)) - .08) / .62);
    split(p * p * (3 - 2 * p));
  };
  if (still) split(1);
  else {
    const ask = () => { if (!asked) { asked = true; requestAnimationFrame(draw); } };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    draw();
  }
}

const MOODS = [
  ['dawn', '새벽', '보랏빛 새벽, 불이 켜진 버스 정류장'],
  ['day', '낮', '맑은 낮의 버스 정류장. 하늘에 흰 구름이 있음'],
  ['sunset', '노을', '주황빛 노을 아래 버스 정류장'],
  ['night', '밤', '별이 뜬 밤, 불이 켜진 버스 정류장'],
  ['rain', '비', '비 오는 밤, 불이 켜진 버스 정류장'],
  ['snow', '눈', '흐린 낮에 눈이 내리는 버스 정류장']
];

/* 아이콘, 이름, 설명, 그림들 [파일, 그림 아래 글]. 도구 창 그림은 img/tool/아이콘-ui.webp */
const TOOLS = [
  ['shots', '장면 뽑기', '컷마다 장면을 저장해 뒀으면 전부 체크해서 한 번에 뽑습니다. 선화, 색, 그림자는 파일이 따로 나옵니다.', [['shots', '선화, 색, 그림자, 합친 그림']]],
  ['grade', '보정', '하늘이랑 빛을 바꿔서 시간대를 만드는 창입니다. PSD, PNG 둘 다 저장됩니다.', [['raw', '스케치업 화면'], ['grade-b', '노을로 보정']]],
  ['lens', '렌즈와 투시선', '화각을 넓혀서 어안처럼 휘게 만들거나 투시선을 그려 넣습니다. 360도 이미지도 여기서 저장합니다.', [['raw', '스케치업 화면'], ['lens-b', '화각 120도에 투시선 표시']]],
  ['grid', '투시 격자', '바닥에 보이는 선을 따라 점 네 개를 찍으면 격자가 깔립니다. 격자만 투명 PNG로 뽑을 수도 있습니다.', [['grid-a', '스케치업 화면'], ['grid-b', '점 네 개 찍은 뒤']]],
  ['clip', '클튜로 보내기', '클튜 캔버스에 끌어다 놓는 3D 파일로 저장합니다. 물건별, 태그별 중에 나눌 기준을 고릅니다.', [['room', '스케치업 화면']]],
  ['camera', '카메라', '눈높이와 화각을 숫자로 입력합니다. 자주 쓰는 각도는 여덟 개까지 저장됩니다.', [['room', '눈높이 155cm, 화각 62도'], ['camera-b', '눈높이 45cm, 화각 84도']]],
  ['sun', '빛과 그림자', '동그라미 안에서 해를 끌면 그림자 방향이 따라 움직입니다. 거슬리는 그림자는 그 물체만 골라서 끕니다.', [['sun-a', '왼쪽에서 비출 때'], ['sun-b', '오른쪽에서 비출 때']]],
  ['mood', '분위기와 선', '보정과 달리 스케치업 화면에 바로 적용됩니다. 선 굵기, 비, 눈도 이 창에 있습니다.', [['mood-a', '맑은 낮'], ['mood-b', '노을, 굵은 선']]],
  ['mirror', '비친 모습', '젖은 바닥이나 거울을 만들 때 씁니다. 비칠 면을 선택하고 비추기를 누릅니다.', [['mirror-a', '쓰기 전'], ['mirror-b', '바닥에 비친 모습']]],
  ['hide', '보이기와 숨기기', '방 안을 그려야 하는데 앞벽이 가릴 때 벽만 숨깁니다. 숨겨 놓고 못 찾는 물체는 이름으로 검색합니다.', [['hide-a', '쓰기 전'], ['hide-b', '앞벽이랑 천장 숨김']]],
  ['here', '장면마다 다르게', '같은 방인데 컷마다 의자 위치가 달라야 할 때 씁니다. 장면을 바꾸면 의자도 저장해 둔 자리로 갑니다.', [['here-a', '컷 1'], ['here-b', '컷 2']]],
  ['move', '옮기고 돌리기', '마우스로 끌어서 돌립니다. 바닥이나 벽, 다른 물건 옆에 딱 붙이는 버튼도 있습니다.', [['move-a', '쓰기 전'], ['move-b', '벤치 옮기고 돌림']]],
  ['plan', '평면 그리기', '위에서 내려다본 평면에 문, 창문, 가구를 놓는 창입니다. 교실 같은 방은 기본 배치에 들어 있습니다.', [['grid-a', '만들어진 교실']]],
  ['spray', '흩뿌리고 채우기', '책장 칸을 클릭하면 책이 꽂힙니다. 약병이나 상자로 바꿀 수 있고, 풀이나 돌은 붓처럼 문질러서 바닥에 뿌립니다.', [['spray-a', '빈 책장'], ['spray-b', '칸마다 채운 뒤']]],
  ['field', '꽃밭과 억새밭', '테두리를 그리면 그 안에 꽃이 심어집니다. 사람이 지나간 길은 꽃밭 위를 끌어서 냅니다.', [['field-a', '쓰기 전'], ['field-b', '코스모스 2,150송이']]],
  ['person', '사람 모형', '캐릭터 키로 세워 두고 가구나 문 크기를 확인하는 용도입니다. 머리를 클릭하면 그 사람 눈높이로 보입니다.', [['person-a', '쓰기 전'], ['person-b', '자세 다섯 가지']]],
  ['smash', '벽 부수기', '금 긋기, 구멍, 조각내기, 폭발이 따로 있습니다. 사진은 조각낸 다음 폭발까지 준 상태입니다.', [['smash-a', '쓰기 전'], ['smash-b', '터뜨린 뒤']]]
];

/* 정류장 그림의 시간대와 날씨 바꾸기 */
const BUS = key => `img/bus-${key}-s.webp 1300w, img/bus-${key}.webp 2000w`;
{
  const scene = $('scene'), box = $('moods');
  let now = 'day';
  const show = async (key, alt) => {
    if (key === now) return;
    now = key;
    box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.value === key));
    const next = el('img', { sizes: '(max-width: 860px) 210vw, 80vw', srcset: BUS(key), src: `img/bus-${key}.webp`, alt, className: 'in' });
    try { await next.decode(); } catch { /* 못 읽어도 그대로 보여 준다 */ }
    if (now !== key) return;
    const old = [...scene.children];
    scene.append(next);
    setTimeout(() => old.forEach(n => n.remove()), 460);
  };
  /* 누르기 전에 받아 둔다. */
  const got = { day: true };
  const ready = key => { if (got[key]) return; got[key] = el('img', { sizes: '(max-width: 860px) 210vw, 80vw', srcset: BUS(key), src: `img/bus-${key}.webp` }); };
  ahead(() => MOODS.forEach(([key]) => ready(key)));
  box.append(...MOODS.map(([key, name, alt]) => {
    const b = el('button', { type: 'button', value: key, textContent: name });
    b.setAttribute('aria-pressed', key === now);
    b.onclick = () => show(key, alt);
    b.onpointerenter = () => ready(key);
    return b;
  }));
}

/* 넓은 화면에서는 스크롤에 맞춰 요청 글을 켜고 그림을 올린다. */
{
  const make = $('make'), sent = make.querySelector('.sent'), right = make.querySelector('.right');
  const roomy = matchMedia('(min-width: 861px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)');
  let asked = false;
  /* 편집 화면에서 글을 고치면 다시 나눈다. */
  const words = () => {
    if (!sent.querySelector('i')) sent.replaceChildren(...sent.textContent.trim().split(/(\s+)/).map(w => w.trim() ? el('i', { textContent: w }) : ' '));
    return [...sent.children];
  };
  const draw = () => {
    asked = false;
    const pinned = roomy.matches && !document.body.classList.contains('editing');
    make.classList.toggle('pinned', pinned);
    const box = make.getBoundingClientRect(), p = pinned ? Math.min(1, Math.max(0, (innerHeight * .45 - box.top) / Math.max(1, box.height - innerHeight * .55))) : 1;
    const list = words(), lit = Math.ceil(list.length * Math.min(1, .1 + p / .36));
    list.forEach((w, i) => w.classList.toggle('on', i < lit));
    const up = Math.min(1, Math.max(0, (p - .3) / .4));
    right.style.setProperty('--up', (1 - (1 - up) ** 2).toFixed(4));
  };
  const ask = () => { if (!asked) { asked = true; requestAnimationFrame(draw); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  draw();
}

/* 채팅창 안에서 열리는 도구는 창이 세로로 길고, 아래 다섯 개는 큰 창이 따로 뜬다. 숫자는 창 그림의 높이 */
const WIDE_UI = ['shots', 'grade', 'lens', 'grid', 'plan'], UI_HIGH = { clip: 740, mirror: 434, hide: 1284, here: 1224, person: 1216 };

/* 도구: 왼쪽에서 고르면 오른쪽에 도구 창과 결과가 보인다. */
{
  const list = $('tool-list'), show = $('tool-show'), across = matchMedia('(max-width: 860px)');
  const named = (key, tag, textContent, className = '') => { const n = el(tag, { textContent, className }); n.dataset.e = key; return n; };
  const tabs = [], panels = [];
  const pick = (i, focus) => {
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; panels[k].hidden = k !== i; });
    if (across.matches) list.scrollTo({ left: tabs[i].offsetLeft - (list.clientWidth - tabs[i].offsetWidth) / 2, behavior: 'smooth' });
    if (focus) tabs[i].focus({ preventScroll: across.matches });
  };
  TOOLS.forEach(([key, name, text, shots], i) => {
    const tab = el('button', { type: 'button', id: `tool-${key}`, onclick: () => pick(i) }, el('img', { src: `icon/${key}.svg`, alt: '', width: 28, height: 28 }), named(`tool-${key}`, 'span', name));
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', `show-${key}`);
    tab.onpointerenter = tab.onfocus = () => fetchNow(panels[i]);
    tab.onkeydown = e => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      pick((i + step + TOOLS.length) % TOOLS.length, true);
    };
    const wide = WIDE_UI.includes(key);
    const figure = (src, width, height, alt, id, cap, className = '') => el('figure', { className }, el('img', { loading: 'lazy', width, height, alt, src: `img/tool/${src}` }), named(`tool-${key}-${id}`, 'figcaption', cap));
    const broad = wide ? 1317 : 673, high = wide ? 857 : UI_HIGH[key] || 1300;
    const fit = el('div', { className: `fit${wide ? ' wide' : ''}${shots.length < 2 ? ' one' : ''}` },
      figure(`${key}-ui.webp`, broad, high, `${name} 창`, 'ui', '도구 창', 'ui'),
      el('div', { className: 'results' }, ...shots.map(([file, cap], k) => figure(`${file}.webp`, 1040, 650, `${name}: ${cap}`, `cap${k + 1}`, cap))));
    fit.style.setProperty('--r', (broad / high).toFixed(4));
    const panel = el('div', { id: `show-${key}` }, named(`tool-${key}-text`, 'p', text), el('div', { className: 'view' }, fit));
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    tabs.push(tab);
    panels.push(panel);
  });
  list.append(...tabs);
  show.append(...panels);
  $('show-clip').querySelector('p').after($('clip-note'));
  pick(0);
}

/* 설치: 윈도우와 맥 */
{
  const tabs = [$('tab-win'), $('tab-mac')];
  const pick = tab => tabs.forEach(t => {
    const on = t === tab;
    t.setAttribute('aria-selected', on);
    t.tabIndex = on ? 0 : -1;
    $(t.getAttribute('aria-controls')).hidden = !on;
  });
  tabs.forEach((t, i) => {
    t.onclick = () => pick(t);
    t.onkeydown = e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const other = tabs[1 - i];
      pick(other);
      other.focus();
    };
  });
  if (/Mac/.test(navigator.platform) && navigator.maxTouchPoints < 2) pick(tabs[1]);
}
