(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ===== 1. SETUP ===== */
  const S = $$('.slide'), N = S.length;
  const app = $('#app'), dots = $('#dots'), cnt = $('#cnt'), pg = $('#pg'), pv = $('#pv'), nx = $('#nx');
  // transition time is read from --dur in style.css
  const D = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dur')) || 2.5) * 1000;
  let cur = 0, lock = false;

  // blueprint drawing -> every [data-bp]
  const bp = $('#bpt').innerHTML;
  $$('[data-bp]').forEach(e => (e.innerHTML = bp));

  // "THANK YOU" letter by letter
  $$('[data-split]').forEach(e => {
    e.innerHTML = [...e.textContent].map((c, i) =>
      `<span class="l" style="--i:${i}">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
  });

  // dots
  S.forEach((_, i) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', 'Slide ' + (i + 1));
    b.onclick = () => go(i);
    dots.append(b);
  });

  /* ===== 2. NAVIGATION (input is blocked while a transition runs) ===== */
  function ui(n) {
    cnt.textContent = String(n + 1).padStart(2, '0') + ' / ' + String(N).padStart(2, '0');
    $$('button', dots).forEach((b, i) => b.classList.toggle('cur', i === n));
    pg.style.transform = `scaleX(${(n + 1) / N})`;
    app.dataset.tone = S[n].classList.contains('cream') ? 'l' : 'd';
    pv.style.visibility = n === 0 ? 'hidden' : 'visible';
    nx.style.visibility = n === N - 1 ? 'hidden' : 'visible';
    if (n > 0) $('em', pv).innerHTML = S[n - 1].dataset.title;
    if (n < N - 1) $('em', nx).innerHTML = S[n + 1].dataset.title;
  }

  function go(n) {
    if (lock || n < 0 || n >= N || n === cur) return;
    lock = true;
    const out = S[cur], inn = S[n];
    out.classList.replace('active', 'out');
    inn.classList.add('active', 'on');
    cur = n;
    ui(n);
    setTimeout(() => { out.classList.remove('out', 'on'); lock = false; }, D + 100);
  }
  const next = () => go(cur + 1), prev = () => go(cur - 1);

  pv.onclick = prev; nx.onclick = next; $('#rs').onclick = () => go(0);

  addEventListener('keydown', e => {
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); prev(); }
  });
  addEventListener('wheel', e => {
    if (lock || Math.abs(e.deltaY) < 20) return;
    e.deltaY > 0 ? next() : prev();
  }, { passive: true });

  let tx = 0, ty = 0;
  addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    const d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    if (Math.abs(d) > 50) d < 0 ? next() : prev();
  }, { passive: true });

  /* ===== 3. EXTRAS: cursor glow, parallax, particles ===== */
  const gl = $('#glow'), root = document.documentElement.style;
  addEventListener('mousemove', e => {
    gl.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
    root.setProperty('--mx', ((e.clientX / innerWidth) - .5) * 2);
    root.setProperty('--my', ((e.clientY / innerHeight) - .5) * 2);
  });

  const pt = $('#pt');
  for (let i = 0; i < 22; i++) {
    const p = document.createElement('i');
    p.style.cssText = `left:${Math.random() * 100}%;--s:${2 + Math.random() * 3}px;` +
      `animation-duration:${14 + Math.random() * 16}s;animation-delay:${-Math.random() * 20}s`;
    pt.append(p);
  }

  /* ===== 4. START ===== */
  setTimeout(() => { S[0].classList.add('active', 'on'); ui(0); }, 80);
})();