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

const TOOLS = [
  ['shots', '장면 뽑기'],
  ['grade', '보정'],
  ['lens', '렌즈와 투시선'],
  ['grid', '투시 격자'],
  ['clip', '클튜로 보내기'],
  ['camera', '카메라'],
  ['sun', '빛과 그림자'],
  ['mood', '분위기와 선'],
  ['mirror', '비친 모습'],
  ['hide', '보이기와 숨기기'],
  ['here', '장면마다 다르게'],
  ['move', '옮기고 돌리기'],
  ['plan', '평면 그리기'],
  ['spray', '흩뿌리고 채우기'],
  ['field', '꽃밭과 억새밭'],
  ['person', '사람 모형'],
  ['smash', '벽 부수기']
];

/* 정류장 그림의 시간대와 날씨 바꾸기 */
{
  const scene = $('scene'), box = $('moods');
  let now = 'day';
  const show = async (key, alt) => {
    if (key === now) return;
    now = key;
    box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.value === key));
    const next = el('img', { src: `img/bus-${key}.jpg`, alt, className: 'in' });
    try { await next.decode(); } catch { /* 못 읽어도 그대로 보여 준다 */ }
    if (now !== key) return;
    const old = [...scene.children];
    scene.append(next);
    setTimeout(() => old.forEach(n => n.remove()), 460);
  };
  box.append(...MOODS.map(([key, name, alt]) => {
    const b = el('button', { type: 'button', value: key, textContent: name });
    b.setAttribute('aria-pressed', key === now);
    b.onclick = () => show(key, alt);
    return b;
  }));
}

/* PSD 레이어 켜고 끄기 */
{
  const list = $('layer-list'), stack = $('stack');
  const boxes = [...list.querySelectorAll('input')];
  const draw = () => boxes.forEach(b => { stack.querySelector(`[data-layer="${b.name}"]`).hidden = !b.checked; });
  list.addEventListener('change', draw);
  draw();
}

/* 도구 목록 */
const named = (icon, name) => { const n = el('span', { textContent: name }); n.dataset.e = `tool-${icon}`; return n; };
$('tool-list').append(...TOOLS.map(([icon, name]) => el('li', {},
  el('img', { src: `icon/${icon}.svg`, alt: '', width: 40, height: 40 }), named(icon, name))));

/* 설치: 윈도우와 맥 */
{
  const tabs = [$('tab-win'), $('tab-mac')];
  const pick = tab => tabs.forEach(t => {
    const on = t === tab;
    t.setAttribute('aria-selected', on);
    t.tabIndex = on ? 0 : -1;
    $(t.getAttribute('aria-controls')).hidden = !on;
    /* 아래에 붙은 버튼도 고른 운영체제에 맞춘다. */
    if (on) { const mac = t.id === 'tab-mac'; $('buy-get').textContent = mac ? '맥용 받기' : '윈도우용 받기'; $('buy-get').href = mac ? 'download/bg-chat-mac.zip' : 'download/bg-chat-windows.zip'; }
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
