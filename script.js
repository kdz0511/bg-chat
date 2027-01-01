'use strict';

const $ = selector => document.querySelector(selector);
const menu = $('#menu');
const nav = $('#nav');

function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? '닫기' : '메뉴';
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) toggleMenu(false);
});

// The native range handles keyboard input. Pointer coordinates keep both crops aligned.
const compare = $('.compare');
const slider = $('.compare input');
function splitView() {
  const percent = Number(slider.value);
  compare.style.setProperty('--split', percent + '%');
  slider.setAttribute('aria-valuetext', '선화 ' + percent + '%, 완성 컷 ' + (100 - percent) + '%');
  $('.tag.left').hidden = percent < 21;
  $('.tag.right').hidden = percent > 76;
}
function drag(event) {
  const box = slider.getBoundingClientRect();
  slider.value = Math.round(100 * (event.clientX - box.left) / box.width);
  splitView();
}
slider.addEventListener('input', splitView);
slider.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  event.preventDefault();
  slider.focus({preventScroll: true});
  slider.setPointerCapture(event.pointerId);
  drag(event);
});
slider.addEventListener('pointermove', event => {
  if (slider.hasPointerCapture(event.pointerId)) drag(event);
});
splitView();

const features = [
  {
    name: 'PSD 레이어', icon: 'shots',
    text: '선화와 그림자, 색을 각각 다른 레이어로 저장합니다. 사람 모형도 별도 레이어로 분리됩니다.',
    examples: [
      ['장면 뽑기 창', 'tool/shots-ui', '누각의 컷과 뽑을 레이어를 고르는 장면 뽑기 창'],
      ['레이어별 결과', 'tool/shots', '같은 누각에서 따로 뽑은 선화와 색, 그림자와 합친 결과'],
      ['완성 컷', 'pavilion', '노을이 진 절벽 위 누각의 완성 컷']
    ]
  },
  {
    name: '펜 선', icon: 'mark',
    text: '스케치업 선을 원하는 펜 느낌으로 바꿔 뽑습니다. 필압과 선의 흔들림을 조절할 수 있습니다.',
    examples: [
      ['깔끔한 펜', 'cut/talk-clean', '깔끔한 펜으로 뽑은 교실 선화'],
      ['힘 있는 펜', 'cut/talk-line', '힘 있는 펜으로 뽑은 교실 선화'],
      ['손그림', 'cut/talk-hand', '손그림 느낌의 교실 선화'],
      ['연필', 'cut/talk-pencil', '연필로 그린 느낌의 교실 선화'],
      ['스케치업 화면', 'cut/talk-raw', '교실에 사람 모형 네 명을 배치한 스케치업 화면'],
      ['색을 넣은 컷', 'cut/talk-full', '교실의 책상과 사람 모형에 색을 넣어 뽑은 컷']
    ]
  },
  {
    name: '사람 모형', icon: 'person',
    text: '자세는 24가지입니다. 남녀 네 체형과 어린이 모형이 있습니다. 손발을 끌어 자세를 바꾸고 얼굴에 캐릭터 이름을 표시할 수 있습니다.',
    examples: [
      ['자세', 'ui/pose', '사람 모형의 자세 24가지를 고르는 창'],
      ['체형', 'ui/person', '사람 모형의 체형을 고르는 창']
    ],
    companion: ['cut/talk-full', '교실 안에서 각자 다른 자세를 취한 사람 모형']
  },
  {
    name: '어안렌즈', icon: 'lens',
    text: '세로 컷에 방 전체를 담습니다. 컷 비율은 2:3, 9:16, 1:2 중에서 고를 수 있습니다.',
    examples: [
      ['일반과 어안 비교', 'cut/normal-full', '일반 화각으로 본 교실', 'cut/fish-full', '같은 자리에서 어안렌즈로 본 교실 전체'],
      ['어안 선화 비교', 'cut/fish-line', '2:3 어안렌즈 교실 선화', 'cut/f12-line', '1:2 어안렌즈 교실 선화']
    ]
  },
  {
    name: '구멍과 파편', icon: 'smash',
    text: '벽에 구멍을 내거나 금이 가게 합니다. 벽을 조각내고 폭발시켜 파편이 튀는 장면도 만듭니다.',
    examples: [
      ['벽', 'cut/wall', '조각내기 전의 벽'],
      ['조각내기', 'cut/shard', '금이 가고 조각이 갈라진 벽'],
      ['폭발', 'cut/hole-raw', '폭발로 생긴 구멍 앞에 사람 모형을 세운 화면'],
      ['완성 컷', 'cut/hole-full', '벽에 난 구멍을 통과하는 인물을 뽑은 컷']
    ],
    companion: ['ui/smash', '구멍과 파편 설정 창'],
    initial: 3
  },
  {
    name: '군중 세우기', icon: 'crowd',
    text: '바닥에 영역을 찍으면 그 안을 사람 모형으로 채웁니다. 이 길거리 컷에는 46명을 세웠습니다.',
    examples: [['길거리 예시', 'cut/street-full', '길거리에 사람 모형 46명을 세운 컷']],
    companion: ['ui/crowd', '군중을 세울 영역과 인원을 설정하는 창']
  }
];

function iconButton(label, icon) {
  const button = document.createElement('button');
  if (icon) {
    const img = new Image(26, 26);
    img.src = 'img/icon/' + icon + '.svg';
    img.alt = label + ' 아이콘';
    img.setAttribute('aria-hidden', 'true');
    button.append(img);
  }
  button.append(label);
  return button;
}
function zoomButton(path, description) {
  const button = document.createElement('button');
  button.className = 'zoom';
  button.setAttribute('aria-haspopup', 'dialog');
  const img = new Image();
  img.src = 'img/' + path + '.webp';
  img.alt = description;
  button.append(img);
  return button;
}
function markSelected(parent, current) {
  Array.from(parent.children).forEach((button, index) => {
    button.setAttribute('aria-pressed', String(index === current));
  });
}
const tabs = $('.tabs');
const choices = $('.choices');
const stage = $('.stage');
function selectFeature(index) {
  const item = features[index];
  Array.from(tabs.children).forEach((tab, n) => {
    tab.setAttribute('aria-selected', String(index === n));
    tab.tabIndex = index === n ? 0 : -1;
  });
  $('#demo').setAttribute('aria-labelledby', 'tab-' + index);
  $('#feature-name').textContent = item.name;
  $('#feature-info').textContent = item.text;
  function showSample(n) {
    const [, path, alt, second, secondAlt] = item.examples[n];
    const extra = item.companion || (second && [second, secondAlt]);
    stage.replaceChildren(zoomButton(path, alt));
    stage.classList.toggle('double', Boolean(extra));
    if (extra) stage.append(zoomButton(...extra));
    markSelected(choices, n);
  }
  choices.replaceChildren();
  choices.hidden = item.examples.length === 1;
  item.examples.forEach(([title], n) => {
    const button = iconButton(title);
    button.addEventListener('click', () => showSample(n));
    choices.append(button);
  });
  showSample(item.initial || 0);
}
features.forEach(({ name, icon }, index) => {
  const tab = iconButton(name, icon);
  tab.id = 'tab-' + index;
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', 'demo');
  tab.addEventListener('click', () => selectFeature(index));
  tabs.append(tab);
});
tabs.addEventListener('keydown', event => {
  const current = Array.from(tabs.children).indexOf(event.target);
  const size = features.length;
  const next = { ArrowRight: (current + 1) % size, ArrowLeft: (current + size - 1) % size,
    Home: 0, End: size - 1 }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  selectFeature(next);
  tabs.children[next].focus();
});
selectFeature(0);

const weather = [
  ['새벽', 'dawn', '동이 틀 무렵 불을 밝힌 버스 정류장'],
  ['낮', 'day', '맑은 대낮의 버스 정류장'],
  ['노을', 'sunset', '붉은 노을이 비치는 버스 정류장'],
  ['밤', 'night', '밤에 불이 켜진 버스 정류장'],
  ['비', 'rain', '밤비가 내리는 버스 정류장'],
  ['눈', 'snow', '눈이 내리는 낮의 버스 정류장']
];
const weatherButtons = $('.switch');
weather.forEach(([name, file, alt], index) => {
  const button = iconButton(name);
  button.addEventListener('click', () => {
    $('#bus').src = 'img/bus-' + file + '.webp';
    $('#bus').alt = alt;
    markSelected(weatherButtons, index);
  });
  weatherButtons.append(button);
});
markSelected(weatherButtons, 3);

const tools = [
  ['투시선', 'lens', '누각 위에 표시한 투시선'],
  ['투시 격자', 'grid', '교실 바닥과 천장에 맞춘 투시 격자'],
  ['보정', 'grade', '색을 보정한 절벽 위 누각'],
  ['빛과 그림자', 'sun', '실내 바닥에 드리운 창문 그림자'],
  ['카메라 각도 저장', 'camera', '낮은 카메라 각도에서 본 방'],
  ['보이기와 숨기기', 'hide', '앞벽을 숨겨 내부를 드러낸 방'],
  ['장면마다 다르게', 'here', '컷마다 의자 위치가 다른 방'],
  ['옮기고 돌리기', 'move', '공원에서 각도를 돌린 벤치'],
  ['평면 그리기', 'plan', '교실 평면을 그리는 프로그램 창'],
  ['흩뿌리고 채우기', 'spray', '책으로 채운 책장'],
  ['식물 심기', 'field', '산 앞에 넓게 심은 꽃밭'],
  ['비친 모습', 'mirror', '젖은 바닥에 비친 사람과 건물'],
  ['소재 정리', 'slim', '소재 정리 후 사람 모형의 격자'],
  ['클튜로 보내기', 'clip', '클튜로 보낼 범위와 레이어를 고르는 창']
];
const toolList = $('.tool-list');
tools.forEach(([name, key, description], index) => {
  const button = iconButton(name, key);
  button.addEventListener('click', () => {
    const suffix = ['plan', 'clip'].includes(key) ? '-ui' : '-b';
    $('#tool-preview').src = 'img/tool/' + key + suffix + '.webp';
    $('#tool-preview').alt = description;
    $('#tool-label').textContent = name;
    markSelected(toolList, index);
  });
  toolList.append(button);
});
markSelected(toolList, 0);

const dialog = $('dialog');
const viewer = $('.viewer');
const scale = $('#scale');
document.querySelectorAll('.zoom').forEach(button => button.setAttribute('aria-haspopup', 'dialog'));
function setScale(original) {
  viewer.classList.toggle('original', original);
  scale.textContent = original ? '화면에 맞추기' : '원본 크기';
  viewer.scrollTo(0, 0);
}
scale.addEventListener('click', () => {
  setScale(!viewer.classList.contains('original'));
  viewer.focus({ preventScroll: true });
});
document.addEventListener('click', event => {
  const target = event.target.closest('.zoom');
  if (!target) return;
  const source = target.querySelector('img');
  const image = new Image();
  image.src = source.src;
  image.alt = source.alt;
  viewer.replaceChildren(image);
  scale.hidden = source.naturalWidth > 0 && source.naturalWidth < window.innerWidth * .94;
  dialog.showModal();
  setScale(false);
});
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
