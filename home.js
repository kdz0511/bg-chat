/* 첫 페이지에서만 쓰는 것 */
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

/* 스크롤에 맞춰 레이어를 벌리고 날씨를 바꾼다. */
{
  const layers = $('layers'), sheets = [...$('space').children], whole = sheets[sheets.length - 1];
  const weather = $('weather'), pics = [...weather.querySelectorAll('.stay > img')], picks = [...$('weather-pick').children];
  const along = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
  let shown = -1;
  const show = i => {
    if (i === shown) return;
    shown = i;
    pics.forEach((p, n) => { p.classList.toggle('on', n === i); if (Math.abs(n - i) < 2) p.loading = 'eager'; });
    picks.forEach((b, n) => b.setAttribute('aria-pressed', n === i));
  };
  const split = p => { sheets.forEach(s => s.style.setProperty('--p', p.toFixed(4))); whole.style.opacity = clamp(1 - p * 5); };
  picks.forEach((b, i) => {
    b.onclick = () => {
      if (still) return show(i);
      const top = weather.getBoundingClientRect().top + scrollY;
      scrollTo({ top: top + (weather.offsetHeight - innerHeight) * ((i + .5) / pics.length), behavior: 'smooth' });
    };
  });
  let asked = false;
  const draw = () => {
    asked = false;
    const p = clamp((along(layers) - .08) / .62);
    split(p * p * (3 - 2 * p));
    show(Math.min(pics.length - 1, Math.floor(along(weather) * pics.length)));
  };
  if (still) { split(1); show(3); }
  else {
    const ask = () => { if (!asked) { asked = true; requestAnimationFrame(draw); } };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    draw();
  }
}
