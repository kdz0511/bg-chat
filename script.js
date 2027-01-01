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

// Show the drag gesture once. Never change the actual slider value.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const cues = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting || entry.intersectionRatio < 0.36) continue;
    const scene = entry.target;
    cues.unobserve(scene);
    if (!reduceMotion.matches && !scene.matches(':focus-within, .used')) {
      scene.classList.add('demonstrate');
    }
  }
}, { threshold: 0.36 });

document.querySelectorAll('.compare, .pin-scene').forEach(scene => {
  const stop = () => {
    cues.unobserve(scene);
    scene.classList.remove('demonstrate');
    scene.classList.add('used');
  };
  const controls = scene.closest('.class-demo') || scene;
  for (const type of ['pointerdown', 'focusin', 'input']) {
    controls.addEventListener(type, stop, { once:true, capture:true });
  }
  scene.addEventListener('animationend', event => {
    if (event.animationName === 'compare-hint' || (event.animationName === 'pin-pulse' && event.target.matches('span:last-child'))) stop();
  });
  if (!reduceMotion.matches) cues.observe(scene);
  reduceMotion.addEventListener('change', stop, { once:true });
});

// Keep each comparison independent, including its keyboard and touch controls.
document.querySelectorAll('.compare').forEach(compare => {
  const slider = compare.querySelector('input');
  const left = compare.querySelector('.tag.left');
  const right = compare.querySelector('.tag.right');
  const presets = compare.parentElement.querySelectorAll('[data-split]');
  function splitView() {
    const percent = Number(slider.value);
    compare.style.setProperty('--split', percent + '%');
    const first = left.textContent;
    const last = right.textContent;
    slider.setAttribute('aria-valuetext', first + ' ' + percent + '%, ' + last + ' ' + (100 - percent) + '%');
    left.hidden = right.hidden = false;
    left.hidden = percent * compare.clientWidth / 100 < left.offsetWidth + left.offsetLeft + 8;
    right.hidden = (100 - percent) * compare.clientWidth / 100 < right.offsetWidth + parseFloat(getComputedStyle(right).right) + 8;
    if (presets.length) compare.classList.toggle('unsplit', percent === 0 || percent === 100);
    presets.forEach(button => {
      const selected = button.dataset.split === slider.value ||
        (percent > 0 && percent < 100 && button.dataset.split === slider.defaultValue);
      button.setAttribute('aria-pressed', String(selected));
    });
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
  presets.forEach(button => button.addEventListener('click', () => {
    slider.value = button.dataset.split;
    splitView();
  }));
  new ResizeObserver(splitView).observe(compare);
  splitView();
});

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
  if (balloon.querySelector('p').textContent === text) return;
  balloon.querySelector('span').textContent = emoji;
  balloon.querySelector('p').textContent = text;
  if (reduceMotion.matches) return;
  balloon.classList.remove('react');
  void balloon.offsetWidth;
  balloon.classList.add('react');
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
  ['투시선', 'lens', '그림에 소품 덧그리기', '누각 위에 표시한 투시선',
    '📐', '누각에 난간을 더 그리려면 어느 선에 맞추지?',
    '현재 구도에 맞는 투시선을 그림으로 저장합니다. 클립스튜디오에서 배경 위에 겹쳐 두고, 누각 바닥과 같은 방향으로 뻗는 선을 따라 난간을 그립니다.'],
  ['투시 격자', 'grid', '바닥에 맞춰 간격 잡기', '교실 바닥과 천장에 맞춘 투시 격자',
    '📏', '뒤쪽 책상은 얼마나 좁게 그려야 하지?',
    '바닥 양쪽 모서리에 점을 찍으면 교실의 원근에 맞춰 격자가 그려집니다. 칠판 쪽으로 갈수록 좁아지는 칸을 기준으로 책상 사이 간격을 잡습니다.'],
  ['보정', 'grade', '컷의 색과 밝기 맞추기', '노을빛으로 보정한 절벽 위 누각',
    '🌅', '노을은 좋은데 누각이 너무 어둡네.',
    '해 질 무렵으로 시간대를 맞춘 뒤 누각에 닿는 빛과 조명을 조절합니다. 그림자에 묻히는 부분은 선도 함께 확인하고 PSD로 저장합니다.'],
  ['빛과 그림자', 'sun', '햇빛이 드는 방향 정하기', '실내 바닥에 드리운 가구 그림자',
    '☀️', '창문에서 소파까지 햇빛이 들었으면 좋겠어.',
    '해의 방향을 돌려 빛이 들어오는 쪽을 정합니다. 해의 높이를 바꿔 가며 바닥에 드리운 그림자가 어디까지 뻗는지 확인합니다.'],
  ['카메라 각도 저장', 'camera', '같은 구도 다시 쓰기', '낮은 카메라 각도에서 본 방',
    '🎥', '아까 바닥에서 올려다본 구도가 딱 좋았는데!',
    '낮게 잡은 카메라 각도를 저장해 둡니다. 다른 컷을 찍다가 저장한 각도를 누르면 같은 구도로 돌아갑니다. 기울어진 건물 세로선도 똑바로 세울 수 있습니다.'],
  ['보이기와 숨기기', 'hide', '시야를 가린 벽 숨기기', '앞벽을 숨겨 내부를 드러낸 방',
    '🫣', '방을 넓게 잡으니까 벽에 다 가려졌어!',
    '카메라와 인물 사이에 있는 벽을 숨깁니다. 위에서 내려다보는 컷에서는 천장만 숨기는 식으로 장면마다 다르게 정할 수 있습니다.'],
  ['장면마다 다르게', 'here', '컷마다 소품 위치 바꾸기', '식탁에서 의자를 빼 둔 방',
    '🪑', '의자를 뺐더니 앞 컷에서도 빠져 있잖아?!',
    '인물이 일어나는 컷에서만 의자를 뒤로 빼고 그 위치를 저장합니다. 앞 컷으로 돌아가면 의자는 여전히 식탁 앞에 있습니다.'],
  ['옮기고 돌리기', 'move', '소품 자리와 각도 조절', '공원에서 각도를 돌린 벤치',
    '🌳', '벤치에 앉으면 호수가 보이게 할까?',
    '벤치를 나무 옆으로 끌어다 놓고 앉는 쪽이 호수를 향하도록 돌립니다. 줄 맞춰 놓은 의자도 조금씩 틀어 배치할 수 있습니다.'],
  ['평면 그리기', 'plan', '평면으로 방 만들기', '문과 창문, 책상이 놓인 교실 평면 그리기 창',
    '🏫', '교실 배치는 그려 놨는데, 이걸 어떻게 세우지?',
    '위에서 본 교실을 그리듯 방 크기를 정하고 문과 창문을 놓습니다. 책상과 의자를 배치한 평면을 3D 공간으로 만들어 교실 안에서 구도를 잡습니다.'],
  ['흩뿌리고 채우기', 'spray', '책장이나 바닥 채우기', '책과 소품으로 채운 책장',
    '📚', '책장 끝까지 한 권씩 꽂아야 해요?!',
    '빈 책장에 책을 채울 때 씁니다. 야외 장면에서는 흙길 주변에 돌을 흩뿌리거나 풀과 꽃을 깔아 빈 바닥을 채울 수 있습니다.'],
  ['식물 심기', 'field', '꽃밭에 길 내기', '산 앞에 넓게 심은 꽃밭',
    '🌼', '둘이 나란히 걸을 길만 남겨 두자.',
    '꽃밭이 될 영역을 그려 꽃이나 억새를 심습니다. 인물이 지나갈 자리를 따라 드래그하면 식물 사이로 길이 납니다.'],
  ['비친 모습', 'mirror', '물이나 거울에 반사 넣기', '젖은 바닥에 비친 사람과 건물',
    '🌧️', '비가 막 그친 거리처럼 보이면 좋겠어.',
    '젖은 바닥에 건물과 지나가는 인물이 비치게 합니다. 물가에 풍경이 비치는 컷이나 실내에 거울이 있는 장면에도 씁니다.'],
  ['소재 정리', 'slim', '작은 부품과 잔선 줄이기', '소재 정리 뒤 사람 모형에 남은 격자',
    '🐢', '모형 하나 넣었는데 화면이 왜 이렇게 느려졌지?',
    '내려받은 소재에 작은 부품과 잔선이 많으면 화면을 돌릴 때 버벅일 수 있습니다. 멀리 놓을 모형처럼 세부가 잘 보이지 않는 소재부터 정리합니다.'],
  ['클튜로 보내기', 'clip', '3D 파일로 가져가기', '클튜로 보낼 범위와 파츠를 고르는 창',
    '📦', '방은 두고 책상만 클튜로 가져갈 수 있나?',
    '책상을 선택하고 범위를 ‘선택한 것만’으로 정합니다. 파츠를 나누는 방식을 고른 뒤 색과 재질을 유지한 클립스튜디오용 3D 파일로 저장합니다.']
];
const toolList = $('.tool-list');
const toolPreview = $('#tool-preview');
const toolPictures = [];
tools.forEach(([name, key, usage, description, emoji, line, text], index) => {
  const button = iconButton(name, key);
  const hint = document.createElement('small');
  hint.textContent = usage;
  button.append(hint);
  button.setAttribute('aria-controls', 'tool-example');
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
    showDialogue('#tool-dialogue', [emoji, line]);
    markSelected(toolList, index);
    const example = $('#tool-example');
    example.style.setProperty('--example-row', Math.floor(index / 2) + 2);
    if (window.matchMedia('(max-width:760px)').matches) {
      const row = button.getBoundingClientRect();
      if (row.top < 0 || example.getBoundingClientRect().bottom > window.innerHeight) {
        button.scrollIntoView({block: 'start', behavior: 'instant'});
      }
    }
  });
  toolList.append(button);
});
markSelected(toolList, 0);
preload($('#tools'), toolPreview, toolPictures);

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
