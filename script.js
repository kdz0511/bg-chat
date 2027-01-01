'use strict';

const $ = selector => document.querySelector(selector);
const menu = $('#menu');

// 화면 크기에 맞는 그림만 받는다. src에는 크게 보기에 쓸 원본이 남는다.
function setPicture(img, src, srcset) {
  img.srcset = srcset;
  img.src = src;
}
// 버튼을 눌렀을 때 바로 바뀌도록 그 구역에 다가가면 나머지 그림을 미리 받는다.
const ready = [];
function preload(area, target, pictures) {
  const watch = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    watch.disconnect();
    for (const [src, srcset] of pictures) {
      const img = new Image();
      img.sizes = target.sizes;
      setPicture(img, src, srcset);
      img.decode().catch(() => { /* 못 받은 그림은 누를 때 다시 받는다. */ });
      ready.push(img);
    }
  }, { rootMargin: '700px 0px' });
  watch.observe(area);
}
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
function markSelected(parent, current) {
  Array.from(parent.children).forEach((button, index) => {
    button.setAttribute('aria-pressed', String(index === current));
  });
}

// The five WebP files share a canvas. Only layer visibility changes.
const boxes = Array.from(document.querySelectorAll('.checks input'));
function updateLayers() {
  const names = [];
  for (const box of boxes) {
    $('.l-' + box.value).hidden = !box.checked;
    if (box.checked) names.push(box.parentElement.textContent.trim());
  }
  const label = names.length ? '표시 중인 레이어는 ' + names.join(', ') + '입니다.' : '모든 레이어를 껐습니다.';
  $('.stack span').hidden = names.length > 0;
  $('.stack').setAttribute('aria-label', '골목길. ' + label);
  $('#layer-status').textContent = label;
}
$('.checks').addEventListener('change', updateLayers);
$('#reset').addEventListener('click', () => {
  boxes.forEach(box => box.checked = true);
  updateLayers();
});
$('#solo').addEventListener('click', () => {
  boxes.forEach(box => box.checked = box.value === 'line');
  updateLayers();
});
updateLayers();

function showDialogue(id, [emoji, text]) {
  const balloon = $(id);
  balloon.querySelector('span').textContent = emoji;
  balloon.querySelector('p').textContent = text;
}

const penLines = {
  '깔끔한 펜': ['🖋️', '창틀 선이 딱 떨어지네!'],
  '힘 있는 펜': ['💪', '이번 컷은 선에 힘 좀 줄까?'],
  '손그림': ['✍️', '자 대고 그린 느낌, 조금만 빼자.'],
  '연필': ['✏️', '회상 장면엔 연필이 어울리겠다.'],
  '스케치업 화면': ['👀', '원래 선은 어땠더라?'],
  '색을 넣은 컷': ['🎨', '색까지 얹으니 이런 느낌이구나!']
};
const pens = $('.samples');
const paper = $('.pen-grid .zoom img');
Array.from(pens.children).forEach((button, index) => {
  button.addEventListener('click', () => {
    const sample = button.querySelector('img');
    setPicture(paper, sample.src, sample.srcset);
    paper.alt = '교실 예시, ' + button.textContent;
    $('#pen-label').textContent = button.textContent;
    paper.width = Number(sample.getAttribute('width'));
    paper.height = Number(sample.getAttribute('height'));
    markSelected(pens, index);
    showDialogue('#pen-dialogue', penLines[button.textContent.trim()]);
  });
});

preload(pens, paper, Array.from(pens.querySelectorAll('img'), img => [img.src, img.srcset]));

const film = $('#film');
const video = film.querySelector('video');
$('#play').addEventListener('click', () => {
  film.showModal();
  video.play().catch(() => { /* Native playback controls remain available. */ });
});
film.addEventListener('close', () => {
  video.pause();
  video.currentTime = 0;
});
film.addEventListener('click', event => {
  if (event.target === film) film.close();
});


const weather = [
  ['새벽', 'dawn', '동이 틀 무렵 불을 밝힌 버스 정류장'],
  ['낮', 'day', '맑은 대낮의 버스 정류장'],
  ['노을', 'sunset', '붉은 노을이 비치는 버스 정류장'],
  ['밤', 'night', '밤에 불이 켜진 버스 정류장'],
  ['비', 'rain', '밤비가 내리는 버스 정류장'],
  ['눈', 'snow', '눈이 내리는 낮의 버스 정류장']
];
const weatherLines = {
  dawn: ['🥱', '첫차는 언제 오려나…'],
  day: ['☀️', '햇빛 뜨겁다. 그늘로 가자!'],
  sunset: ['🌇', '잠깐, 저 노을 좀 봐!'],
  night: ['🌙', '막차… 아직 안 끊겼겠지?'],
  rain: ['☔', '아… 우산 교실에 두고 왔다!'],
  snow: ['❄️', '어? 첫눈이다!']
};
const weatherButtons = $('.switch');
const busPictures = [];
weather.forEach(([name, file, alt], index) => {
  const button = iconButton(name);
  const src = 'img/bus-' + file + '.webp';
  const srcset = 'img/small/bus-' + file + '-1000.webp 1000w, ' + 'img/small/bus-' + file + '-1440.webp 1440w, ' + src + ' 2000w';
  busPictures.push([src, srcset]);
  button.addEventListener('click', () => {
    setPicture($('#bus'), src, srcset);
    $('#bus').alt = alt;
    markSelected(weatherButtons, index);
    showDialogue('#weather-dialogue', weatherLines[file]);
  });
  weatherButtons.append(button);
});
markSelected(weatherButtons, 3);
preload(weatherButtons, $('#bus'), busPictures);

const tools = [
  ['투시선', 'lens', '누각 위에 표시한 투시선',
    '장면에 맞는 투시선을 그림으로 저장합니다. 소품이나 인물을 그릴 때 기준으로 씁니다.'],
  ['투시 격자', 'grid', '교실 바닥과 천장에 맞춘 투시 격자',
    '바닥 양쪽 모서리에 점을 찍으면 그 장면에 맞는 격자가 그려집니다.'],
  ['보정', 'grade', '색을 보정한 절벽 위 누각',
    '시간대와 빛, 조명, 선을 조절해 완성 컷에 가깝게 만든 다음 PSD로 저장합니다.'],
  ['빛과 그림자', 'sun', '실내 바닥에 드리운 창문 그림자',
    '해의 방향과 높이를 정합니다. 실내에서도 창문으로 들어온 빛과 가구 그림자가 나옵니다.'],
  ['카메라 각도 저장', 'camera', '낮은 카메라 각도에서 본 방',
    '마음에 드는 각도를 저장해 두고 눌러서 돌아갑니다. 기울어진 건물 세로선도 똑바로 세웁니다.'],
  ['보이기와 숨기기', 'hide', '앞벽을 숨겨 내부를 드러낸 방',
    '카메라를 가리는 벽이나 천장을 숨깁니다. 장면마다 다르게 숨길 수 있습니다.'],
  ['장면마다 다르게', 'here', '컷마다 의자 위치가 다른 방',
    '컷마다 의자나 소품 자리를 따로 저장합니다. 한 컷에서 옮겨도 다른 컷은 그대로입니다.'],
  ['옮기고 돌리기', 'move', '공원에서 각도를 돌린 벤치',
    '물건을 끌어서 옮기고 돌립니다. 줄 맞춰 놓은 책이나 의자를 자연스럽게 흩트릴 수도 있습니다.'],
  ['평면 그리기', 'plan', '교실 평면을 그리는 프로그램 창',
    '방 평면을 그리면 3D 방으로 만들어집니다.'],
  ['흩뿌리고 채우기', 'spray', '책으로 채운 책장',
    '풀과 꽃, 돌을 바닥에 뿌리거나 빈 책장을 책으로 채웁니다.'],
  ['식물 심기', 'field', '산 앞에 넓게 심은 꽃밭',
    '영역을 그려 꽃이나 억새를 심고, 끌어서 사이에 길을 냅니다.'],
  ['비친 모습', 'mirror', '젖은 바닥에 비친 사람과 건물',
    '젖은 길, 물, 거울에 비친 모습을 만듭니다.'],
  ['소재 정리', 'slim', '소재 정리 후 사람 모형의 격자',
    '내려받은 소재의 작은 부품과 잔선을 줄입니다. 파일이 무거워 화면이 버벅일 때 씁니다.'],
  ['클튜로 보내기', 'clip', '클튜로 보낼 범위와 레이어를 고르는 창',
    '색과 재질을 살린 채 클립스튜디오용 3D 파일로 저장합니다.']
];
const toolList = $('.tool-list');
const toolPreview = $('#tool-preview');
const toolPictures = [];
tools.forEach(([name, key, description, text], index) => {
  const button = iconButton(name, key);
  const file = key + (['plan', 'clip'].includes(key) ? '-ui' : '-b');
  const width = { plan: 1314, clip: 673 }[key] || 1040;
  const src = 'img/tool/' + file + '.webp';
  const srcset = 'img/small/tool-' + file + '-640.webp 640w, ' + src + ' ' + width + 'w';
  toolPictures.push([src, srcset]);
  button.addEventListener('click', () => {
    setPicture(toolPreview, src, srcset);
    toolPreview.alt = description;
    $('#tool-label').textContent = name;
    $('#tool-text').textContent = text;
    markSelected(toolList, index);
  });
  toolList.append(button);
});
markSelected(toolList, 0);
preload(toolList, toolPreview, toolPictures);

const dialog = $('#lightbox');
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
  scale.hidden = true;
  image.onload = () => scale.hidden = image.naturalWidth < window.innerWidth * .94;
  dialog.showModal();
  setScale(false);
});
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
