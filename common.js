/* 모든 페이지가 같이 쓰는 것: 버전, 다운로드, 위쪽 메뉴 */
'use strict';

/* 새 버전을 올릴 때 여기만 고친다. */
const RELEASE = {
  version: '1.5.0',
  'bg-chat-windows.zip': '4.7MB',
  'bg-chat-mac.zip': '4.7MB'
};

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

document.querySelectorAll('[data-version]').forEach(n => { n.textContent = RELEASE.version; });
document.querySelectorAll('[data-size]').forEach(n => { n.textContent = RELEASE[n.dataset.size]; });

/* 다운로드. 보통은 링크가 그대로 파일을 내려받는다.
   claude.ai 미리보기 안에서는 링크 다운로드가 막혀 있어서 그쪽 저장 기능을 쓴다. */
if (window.claude && typeof window.claude.use === 'function') {
  const saver = window.claude.use('downloads'), said = $('get-said');
  let hide = 0;
  const tell = text => { said.textContent = text; said.hidden = false; clearTimeout(hide); hide = setTimeout(() => { said.hidden = true; }, 6000); };
  document.querySelectorAll('[data-get]').forEach(link => link.addEventListener('click', async e => {
    e.preventDefault();
    const name = link.getAttribute('href').split('/').pop();
    try {
      const downloads = await saver;
      if (!downloads) return tell('이 화면에서는 받을 수 없습니다.');
      tell('파일을 준비하고 있습니다.');
      const file = await fetch(link.href);
      if (!file.ok) throw new Error(file.status);
      await downloads.save({ filename: name, data: await file.blob() });
      tell('다운로드를 시작했습니다.');
    } catch (err) {
      tell(err && err.code === 'declined' ? '다운로드를 취소했습니다.' : '다운로드하지 못했습니다. 잠시 뒤에 다시 눌러 주세요.');
    }
  }));
}
