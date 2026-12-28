/* 상세페이지에서만 쓰는 것 */
'use strict';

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
  ['shots', '장면 뽑기', '장면 여러 개를 골라 두면 선화, 색, 그림자로 나눠서 한 번에 저장합니다.', [['shots', '선화, 색, 그림자, 합친 그림']]],
  ['grade', '보정', '시간대랑 날씨 고르고 해 방향, 구름, 선까지 만진 다음 PSD나 PNG로 저장해요.', [['raw', '스케치업 화면'], ['grade-b', '노을로 보정']]],
  ['lens', '렌즈와 투시선', '어안렌즈처럼 휘게 하거나 투시선을 얹어서 저장합니다. 360도 그림도 돼요.', [['raw', '스케치업 화면'], ['lens-b', '화각 120도에 투시선 표시']]],
  ['grid', '투시 격자', '바닥 양쪽에 점 두 개씩 찍으면 투시에 맞는 격자가 나옵니다. 격자만 투명하게 저장할 수 있어요.', [['grid-a', '스케치업 화면'], ['grid-b', '점 네 개 찍은 뒤']]],
  ['clip', '클튜로 보내기', '클튜에서 여는 3D 파일로 저장합니다. 어떻게 나눌지는 저장할 때 고르면 됩니다.', [['room', '스케치업 화면']]],
  ['camera', '카메라', '화각이랑 눈높이를 숫자로 맞추고, 마음에 드는 각도는 저장해 두고 씁니다.', [['room', '눈높이 155cm, 화각 62도'], ['camera-b', '눈높이 45cm, 화각 84도']]],
  ['sun', '빛과 그림자', '해를 끌어서 옮기면 그림자가 바로 따라옵니다. 물체 하나만 그림자를 뺄 수도 있어요.', [['sun-a', '왼쪽에서 비출 때'], ['sun-b', '오른쪽에서 비출 때']]],
  ['mood', '분위기와 선', '보정 말고 스케치업 화면 자체를 노을이나 밤으로 바꿉니다. 선 굵기도 여기 있어요.', [['mood-a', '맑은 낮'], ['mood-b', '노을, 굵은 선']]],
  ['mirror', '비친 모습', '바닥이나 거울을 고르면 거기에 비친 모습을 만들어 줍니다.', [['mirror-a', '쓰기 전'], ['mirror-b', '바닥에 비친 모습']]],
  ['hide', '보이기와 숨기기', '앞벽이나 천장 치우고 안쪽 볼 때 씁니다. 안 보이는 물체 찾는 것도 있어요.', [['hide-a', '쓰기 전'], ['hide-b', '앞벽이랑 천장 숨김']]],
  ['here', '장면마다 다르게', '장면마다 물건 자리를 따로 기억합니다. 장면만 누르면 의자가 알아서 옮겨져요.', [['here-a', '컷 1'], ['here-b', '컷 2']]],
  ['move', '옮기고 돌리기', '끌어서 돌리고, 누른 자리로 옮기고, 옆 물건에 붙입니다.', [['move-a', '쓰기 전'], ['move-b', '벤치 옮기고 돌림']]],
  ['plan', '평면 그리기', '방 크기 정하고 문, 창문, 가구 놓으면 그대로 방이 만들어집니다.', [['grid-a', '만들어진 교실']]],
  ['spray', '흩뿌리고 채우기', '빈 선반 칸을 누르면 책이나 병이 채워집니다. 풀이랑 돌은 바닥에 문질러서 뿌려요.', [['spray-a', '빈 책장'], ['spray-b', '칸마다 채운 뒤']]],
  ['field', '꽃밭과 억새밭', '심을 자리를 그리면 꽃이 한꺼번에 심깁니다. 꽃밭 위를 끌면 길도 나요.', [['field-a', '쓰기 전'], ['field-b', '코스모스 2,150송이']]],
  ['person', '사람 모형', '크기 비교할 때 세워 두는 사람입니다. 이 사람 눈높이로 보는 것도 돼요.', [['person-a', '쓰기 전'], ['person-b', '자세 다섯 가지']]],
  ['smash', '벽 부수기', '벽에 금을 내거나 구멍을 뚫고, 조각을 날릴 수 있습니다.', [['smash-a', '쓰기 전'], ['smash-b', '터뜨린 뒤']]]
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

/* PSD 레이어 켜고 끄기 */
{
  const list = $('layer-list'), stack = $('stack');
  const boxes = [...list.querySelectorAll('input')];
  const draw = () => boxes.forEach(b => { stack.querySelector(`[data-layer="${b.name}"]`).hidden = !b.checked; });
  list.addEventListener('change', draw);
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
