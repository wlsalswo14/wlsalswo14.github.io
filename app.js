(() => {
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const save = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = {
    ko: { words: ['에이전트 워크플로우', '출처 기반 RAG', 'AI 가속기'], copy: '복사', done: '복사됨', fail: '복사 실패', open: '자세히 보기', shut: '접기', menu: '메뉴 열기', close: '메뉴 닫기', toLight: '화이트 모드로 바꾸기', toDark: '다크 모드로 바꾸기' },
    en: { words: ['Agentic Workflows', 'Grounded RAG', 'AI Accelerators'], copy: 'Copy', done: 'Copied', fail: 'Failed', open: 'Show details', shut: 'Hide details', menu: 'Open menu', close: 'Close menu', toLight: 'Switch to light mode', toDark: 'Switch to dark mode' },
  };
  const t = () => T[root.lang] || T.en;

  /* typed line */
  const typed = $('.typed'); let timer, wi = 0, ci = 0, del = false;
  const tick = () => {
    const w = t().words[wi];
    ci += del ? -1 : 1; typed.textContent = w.slice(0, ci);
    let wait = del ? 34 : 74;
    if (!del && ci === w.length) { del = true; wait = 2200; }
    else if (del && ci === 0) { del = false; wi = (wi + 1) % t().words.length; wait = 340; }
    timer = setTimeout(tick, wait);
  };
  const retype = () => {
    clearTimeout(timer); wi = 0; ci = t().words[0].length; del = true; typed.textContent = t().words[0];
    if (!still) timer = setTimeout(tick, 2200);
  };

  const labels = () => {
    const dark = root.dataset.theme === 'dark';
    $('[data-act="theme"]').setAttribute('aria-label', dark ? t().toLight : t().toDark);
    $('[data-act="menu"]').setAttribute('aria-label', t().menu);
    $('[data-act="close"]').setAttribute('aria-label', t().close);
    tileLabels();
    $('[data-act="copy"] .go').textContent = t().copy;
    $('meta[name="theme-color"]').content = dark ? '#08090B' : '#F7F8F8';
  };

  /* navigator.clipboard is missing on plain http, which is how the LAN preview is opened */
  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); return true; } catch { /* fall through */ }
    const a = Object.assign(document.createElement('textarea'), { value: text, readOnly: true });
    a.style.cssText = 'position:fixed;top:0;opacity:0;font-size:16px'; document.body.append(a);
    a.select(); a.setSelectionRange(0, text.length);
    let ok = false; try { ok = document.execCommand('copy'); } catch { /* unsupported */ }
    a.remove(); return ok;
  };

  const tileLabels = () => $$('.tile').forEach((el) => {
    const on = el.classList.contains('on'), b = $('.open', el), h = $(`h3 .${root.lang === 'ko' ? 'ko' : 'en'}`, el);
    b.setAttribute('aria-expanded', on); b.setAttribute('aria-label', `${h.textContent}, ${on ? t().shut : t().open}`);
  });
  $$('.tile').forEach((el, i) => { el.style.viewTransitionName = `tile-${i}`; });

  const menu = $('#menu'); let copyTimer;
  const acts = {
    theme() { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; save('oculus-theme', root.dataset.theme); labels(); Scenes.repaint(); },
    lang() { root.lang = root.lang === 'ko' ? 'en' : 'ko'; save('oculus-lang', root.lang); labels(); retype(); room(); },
    menu() { menu.showModal(); },
    tile(b) {
      const el = b.closest('.tile'), open = !el.classList.contains('on');
      const swap = () => {
        $$('.tile').forEach((x) => x.classList.toggle('on', x === el && open)); tileLabels(); Scenes.fit();
        el.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      };
      if (still || !document.startViewTransition) swap(); else document.startViewTransition(swap);
    },
    close() { menu.close(); },
    async copy(b) {
      const ok = await copy($('.mail').textContent.trim());
      const go = $('.go', b); go.textContent = ok ? t().done : t().fail;
      clearTimeout(copyTimer); copyTimer = setTimeout(() => { go.textContent = t().copy; }, 2400);
    },
  };
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b) acts[b.dataset.act](b); });
  /* close first: a locked page cannot scroll to the anchor */
  $$('nav a', menu).forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault(); menu.close();
    const target = $(a.hash); history.pushState(null, '', a.hash);
    requestAnimationFrame(() => target.scrollIntoView());
  }));
  matchMedia('(min-width: 900px)').addEventListener('change', (e) => { if (e.matches && menu.open) menu.close(); });

  const links = $$('.links a');
  const spy = new IntersectionObserver((es) => es.forEach((e) => {
    const l = links.find((a) => a.hash === '#' + e.target.id);
    if (l) e.isIntersecting ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current');
  }), { rootMargin: '-40% 0px -59% 0px' });
  $$('section[id]').forEach((s) => spy.observe(s));

  /* Text dissolves in and out through the same ordered dither as the scene */
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const masks = Array.from({ length: 16 }, (_, n) => {
    const cv = Object.assign(document.createElement('canvas'), { width: 60, height: 60 }), c = cv.getContext('2d');
    BAYER.forEach((v, i) => { if (v < n) c.fillRect((i % 4) * 15, (i >> 2) * 15, 15, 15); });
    return `url(${cv.toDataURL()})`;
  });
  const dither = (el, k) => {
    const n = Math.round(Math.max(0, Math.min(1, k)) * 16); if (el._n === n) return; el._n = n;
    el.style.visibility = n ? 'visible' : 'hidden';
    const m = n && n < 16 ? masks[n] : 'none';
    for (const p of ['mask', '-webkit-mask']) { el.style.setProperty(p + '-image', m); el.style.setProperty(p + '-size', '20px 20px'); }
  };
  if (!still) {
    const show = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return; show.unobserve(e.target); const t0 = performance.now();
      const f = (now) => { const k = (now - t0) / 650; dither(e.target, Math.max(0.07, k)); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
    }), { rootMargin: '0px 0px -12% 0px' });
    $$('[data-dz]').forEach((el) => { el.style.opacity = 1; dither(el, 0.07); show.observe(el); });

    /* the statement lights up word by word */
    const says = $$('.say').map((p) => {
      p.innerHTML = p.textContent.trim().split(/\s+/).map((w) => `<i>${w}</i>`).join(' '); return { p, w: $$('i', p) };
    });
    const light = () => says.forEach(({ p, w }) => {
      const b = p.getBoundingClientRect(); if (!b.height || b.top > innerHeight * 1.2) return;
      const n = ((innerHeight * 0.86 - b.top) / (b.height + innerHeight * 0.22)) * w.length;
      w.forEach((el, i) => el.classList.toggle('lit', i < n));
    });
    addEventListener('scroll', light, { passive: true }); addEventListener('resize', light); light();
    document.addEventListener('click', () => requestAnimationFrame(light));
  }

  /* beats: one short introduction line at a time, tied to the camera */
  const beats = $$('.beat'), windows = [[-1, 0.12], [0.2, 0.31], [0.39, 0.5], [0.89, 2]], EDGE = 0.035;
  Scenes.onprogress = (p) => {
    if (root.classList.contains('flat')) return;
    beats.forEach((el, i) => {
      const [a, b] = windows[i], k = Math.max(0, Math.min(1, (p - a) / EDGE + 1, (b - p) / EDGE + 1));
      el.style.opacity = 1; dither(el, k);
    });
  };
  /* tell the scene how much room the tallest line needs */
  const room = () => Scenes.text(innerWidth < 900 ? Math.max(...beats.map((b) => b.offsetHeight)) : 0);

  labels(); retype(); Scenes.mount(); room();
  addEventListener('resize', room); document.fonts?.ready.then(room);
})();
