const motion = matchMedia('(prefers-reduced-motion: reduce)');
const nav = document.querySelector('.nav');
if (nav) {
  const toggle = nav.querySelector('.nav__toggle');
  const narrow = matchMedia('(max-width: 640px)');
  const setMenu = open => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
  };
  nav.classList.add('enhanced');
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  document.addEventListener('click', e => {
    if (nav.classList.contains('is-open') && !toggle.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      setMenu(false);
      toggle.focus({preventScroll: true});
    }
  });
  nav.addEventListener('focusout', e => {
    if (e.relatedTarget && !nav.contains(e.relatedTarget)) setMenu(false);
  });
  narrow.addEventListener?.('change', () => setMenu(false));
  let lastY = scrollY, tick = false;
  const onScroll = () => {
    tick = false;
    const y = Math.max(scrollY, 0);
    nav.classList.toggle('is-scrolled', y > 10);
    if (Math.abs(y - lastY) > 6) {
      const keep = nav.classList.contains('is-open') || nav.querySelector(':focus-visible');
      nav.classList.toggle('is-hidden', !keep && y > lastY && y > 160);
      lastY = y;
    }
  };
  addEventListener('scroll', () => {
    if (!tick) { tick = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  nav.addEventListener('focusin', () => nav.classList.remove('is-hidden'));
  onScroll();
  if ('IntersectionObserver' in window) {
    const links = [...nav.querySelectorAll('[data-sec]')];
    const sections = links.map(link => document.getElementById(link.dataset.sec)).filter(Boolean);
    let observer;
    const watchSections = () => {
      observer?.disconnect();
      const mid = Math.round(innerHeight * .4);
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          const link = links.find(item => item.dataset.sec === entry.target.id);
          link.classList.toggle('is-active', entry.isIntersecting);
        }
      }, {rootMargin: '-' + mid + 'px 0px -' + Math.max(0, innerHeight - mid - 1) + 'px 0px'});
      sections.forEach(section => observer.observe(section));
    };
    if (sections.length) {
      watchSections();
      addEventListener('resize', watchSections);
    }
  }
}

// Animate a separate layer. The link's size and accessible name stay constant.
const glyphs = '#%&*+=?@$<>/01';
document.querySelectorAll('[data-scramble]').forEach(link => {
  const label = link.textContent;
  const overlay = document.createElement('span');
  overlay.className = 'glyphs';
  overlay.setAttribute('aria-hidden', 'true');
  link.append(overlay);
  link.addEventListener('pointerenter', e => {
    if (motion.matches || e.pointerType !== 'mouse' || overlay.textContent) return;
    let start;
    function animate(time) {
      start ??= time;
      const n = Math.floor((time - start) / 28);
      if (n >= label.length || !link.matches(':hover')) {
        overlay.textContent = '';
        return;
      }
      overlay.textContent = [...label].map((c, i) => i < n ? c : glyphs[Math.floor(Math.random() * glyphs.length)]).join('');
      requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  });
});

const gallery = [...document.querySelectorAll('button[data-zoom]')];
if (gallery.length) {
  const viewer = document.createElement('dialog');
  viewer.className = 'lightbox';
  viewer.setAttribute('aria-label', 'Project images');
  viewer.innerHTML = `
    <div class="lightbox__bar">
      <span role="status" aria-atomic="true"></span>
      <button type="button" aria-label="Close viewer" autofocus>×</button>
    </div>
    <div class="lightbox__stage"><img alt=""></div>
    <div class="lightbox__controls">
      <button type="button" aria-label="Previous image">←</button>
      <button type="button" aria-label="Next image">→</button>
    </div>`;
  document.body.append(viewer);
  const [close, previous, next] = viewer.querySelectorAll('button');
  const picture = viewer.querySelector('img');
  const status = viewer.querySelector('[role="status"]');
  const stage = viewer.querySelector('.lightbox__stage');
  let index, opener, touch;
  function display(i) {
    index = (i + gallery.length) % gallery.length;
    const frame = gallery[index], img = frame.querySelector('img');
    picture.style.backgroundColor = getComputedStyle(frame).backgroundColor;
    picture.classList.toggle('padded', frame.classList.contains('is-pad'));
    picture.alt = img.alt;
    picture.src = img.dataset.full || img.currentSrc || img.src;
    status.textContent = (index + 1) + ' / ' + gallery.length + '  ·  ' + img.alt;
  }
  gallery.forEach((frame, i) => {
    frame.setAttribute('aria-haspopup', 'dialog');
    frame.addEventListener('click', () => {
      opener = frame;
      display(i);
      if (!viewer.showModal) { window.open(picture.src, '_blank', 'noopener'); return; }
      viewer.showModal();
      document.documentElement.classList.add('viewing');
    });
  });
  previous.onclick = () => display(index - 1);
  next.onclick = () => display(index + 1);
  close.onclick = () => viewer.close();
  viewer.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      display(index + (e.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  viewer.addEventListener('click', e => {
    if (!e.target.closest('button')) viewer.close();
  });
  viewer.addEventListener('close', () => {
    document.documentElement.classList.remove('viewing');
    picture.removeAttribute('src');
    opener.focus({preventScroll: true});
  });
  stage.addEventListener('touchstart', e => {
    touch = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  stage.addEventListener('touchcancel', () => { touch = null; });
  stage.addEventListener('touchend', e => {
    if (!touch || e.touches.length || (window.visualViewport?.scale || 1) > 1) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (e.cancelable) e.preventDefault();
      display(index + (dx < 0 ? 1 : -1));
    }
    touch = null;
  }, {passive:false});
}

// Start a short entrance only when content approaches the viewport.
// Everything remains readable if scripts, observers or motion are disabled.
if (!motion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('is-in');
      observer.unobserve(entry.target);
    }
  }, {rootMargin:'80px 0px'});
  document.querySelectorAll('[data-reveal], .gallery > *, .next, .stack__text').forEach(el => observer.observe(el));
}

// Red, the messenger: hover the email and he picks up the letter; click and he flies off with it
const contact = document.querySelector('.contact');
const mail = document.querySelector('[data-send]');
if (contact && mail) {
  const ready = on => contact.classList.toggle('is-ready', on);
  mail.addEventListener('mouseenter', () => ready(true));
  mail.addEventListener('mouseleave', () => ready(false));
  mail.addEventListener('focus', () => ready(true));
  mail.addEventListener('blur', () => ready(false));
  let sent;
  mail.addEventListener('click', () => {
    if (motion.matches) return;
    // Leave the native mail link in the user's click gesture.
    clearTimeout(sent);
    contact.classList.remove('is-ready', 'is-back');
    contact.classList.add('is-sending');
    sent = setTimeout(() => {
      contact.classList.remove('is-sending');
      contact.classList.add('is-back');
    }, 1550);
  });
  if (navigator.clipboard?.writeText) {
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'btn btn--ghost';
    copy.setAttribute('aria-live', 'polite');
    copy.textContent = 'Copy email';
    let reset;
    copy.onclick = async () => {
      clearTimeout(reset);
      try {
        await navigator.clipboard.writeText(mail.textContent.trim());
        copy.textContent = 'Copied!';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(mail);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        copy.textContent = 'Email selected';
      }
      reset = setTimeout(() => { copy.textContent = 'Copy email'; }, 2200);
    };
    contact.querySelector('.contact__links')?.prepend(copy);
  }
}

// Red is also a link to his game: hovering him changes what he says
const bird = document.querySelector('.messenger__bird');
const say = document.querySelector('.messenger__say');
if (contact && bird && say) {
  const line = say.textContent;
  const play = on => { contact.classList.toggle('is-playing', on); say.textContent = on ? 'Play my game' : line; };
  bird.addEventListener('mouseenter', () => play(true));
  bird.addEventListener('mouseleave', () => play(false));
  bird.addEventListener('focus', () => play(true));
  bird.addEventListener('blur', () => play(false));
}

// Portrait pixels: every dot of the 1-bit image is a particle. Rendered into a
// grid-sized buffer and scaled up with smoothing off, so it stays crisp and fast.
const pf = document.querySelector('[data-pixels]');
if (pf && !motion.matches && window.CanvasRenderingContext2D) {
  const cv = pf.querySelector('canvas'), ctx = cv.getContext('2d');
  const GW = 300, GH = 360; // native dot grid of portrait-bitmap-hd.png (2px dots)
  const buf = document.createElement('canvas'); buf.width = GW; buf.height = GH;
  const bctx = buf.getContext('2d'), img = bctx.createImageData(GW, GH), px32 = new Uint32Array(img.data.buffer);
  const INK = 0xff111111;
  let visible = true, activeUntil = 0;
  let N = 0, gx, gy, x, y, vx, vy, sx0, sy0, dl, mx = -1e9, my = -1e9, running = false, played = false, t0 = 0;
  const INTRO = 1100; // ms for the assemble animation
  const ease = t => 1 - Math.pow(1 - t, 4);
  const size = () => {
    const r = pf.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    const width = Math.round(r.width * dpr), height = Math.round(r.height * dpr);
    if (cv.width === width && cv.height === height) return;
    cv.width = width; cv.height = height;
    ctx.imageSmoothingEnabled = false;
  };
  const src = new Image();
  src.onload = () => {
    const t = document.createElement('canvas'); t.width = src.width; t.height = src.height;
    const tc = t.getContext('2d'); tc.imageSmoothingEnabled = false; tc.drawImage(src, 0, 0);
    const d = tc.getImageData(0, 0, t.width, t.height).data, sx = t.width / GW, sy = t.height / GH;
    const on = [];
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const k = ((Math.floor(j * sy + sy / 2)) * t.width + Math.floor(i * sx + sx / 2)) * 4 + 3;
      if (d[k] > 127) on.push(i, j);
    }
    N = on.length / 2;
    gx = new Float32Array(N); gy = new Float32Array(N); x = new Float32Array(N); y = new Float32Array(N);
    vx = new Float32Array(N); vy = new Float32Array(N); sx0 = new Float32Array(N); sy0 = new Float32Array(N); dl = new Float32Array(N);
    for (let n = 0; n < N; n++) {
      gx[n] = on[n * 2]; gy[n] = on[n * 2 + 1];
      const ang = Math.random() * 6.283, far = 0.35 + Math.random() * 0.6;
      sx0[n] = x[n] = gx[n] + Math.cos(ang) * GW * far; sy0[n] = y[n] = gy[n] + Math.sin(ang) * GH * far;
      dl[n] = (gy[n] / GH) * 0.45 + Math.random() * 0.15; // top-to-bottom stagger, as a fraction of INTRO
    }
    size();
    if (!N) return;
    t0 = performance.now();
    pf.classList.add('interactive');
    start();
  };
  const start = () => { if (N && !running && visible && !document.hidden && !motion.matches) { running = true; requestAnimationFrame(tick); } };
  const tick = now => {
    if (!visible || document.hidden || motion.matches) { running = false; return; }
    if (now > activeUntil) mx = my = -1e9;
    const R = 16, R2 = R * R;
    const it = (now - t0) / INTRO;
    if (it < 1) { // smooth, time-based assemble
      px32.fill(0);
      for (let n = 0; n < N; n++) {
        const k = ease(Math.min(1, Math.max(0, (it - dl[n]) / (1 - 0.6))));
        x[n] = sx0[n] + (gx[n] - sx0[n]) * k; y[n] = sy0[n] + (gy[n] - sy0[n]) * k;
        const ix = Math.round(x[n]), iy = Math.round(y[n]);
        if (ix >= 0 && ix < GW && iy >= 0 && iy < GH) px32[iy * GW + ix] = INK;
      }
      bctx.putImageData(img, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(buf, 0, 0, cv.width, cv.height);
      requestAnimationFrame(tick); return;
    }
    const scale = GW / pf.clientWidth, px = mx * scale, py = my * scale;
    let moving = false;
    px32.fill(0);
    for (let n = 0; n < N; n++) {
      const dx = x[n] - px, dy = y[n] - py, dd = dx * dx + dy * dy;
      if (dd < R2) { const f = (1 - dd / R2) * 2.2 / (Math.sqrt(dd) || 1); vx[n] += dx * f; vy[n] += dy * f; }
      vx[n] = (vx[n] + (gx[n] - x[n]) * 0.07) * 0.8; vy[n] = (vy[n] + (gy[n] - y[n]) * 0.07) * 0.8;
      x[n] += vx[n]; y[n] += vy[n];
      if (!moving && (Math.abs(gx[n] - x[n]) > 0.3 || Math.abs(gy[n] - y[n]) > 0.3)) moving = true;
      const ix = Math.round(x[n]), iy = Math.round(y[n]);
      if (ix >= 0 && ix < GW && iy >= 0 && iy < GH) px32[iy * GW + ix] = INK;
    }
    bctx.putImageData(img, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(buf, 0, 0, cv.width, cv.height);
    if (moving || mx > -1e8) requestAnimationFrame(tick);
    else { // settle exactly on the grid
      px32.fill(0); for (let n = 0; n < N; n++) { x[n] = gx[n]; y[n] = gy[n]; px32[gy[n] * GW + gx[n]] = INK; }
      bctx.putImageData(img, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(buf, 0, 0, cv.width, cv.height);
      running = false;
    }
  };
  const reset = () => { mx = my = -1e9; };
  pf.addEventListener('pointermove', e => {
    const r = pf.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top;
    activeUntil = performance.now() + 350;
    if (!played) { played = true; pf.classList.add('is-played'); }
    start();
  });
  pf.addEventListener('pointerleave', reset);
  pf.addEventListener('pointercancel', reset);
  pf.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') reset(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else reset();
    }).observe(pf);
  }
  document.addEventListener('visibilitychange', start);
  motion.addEventListener?.('change', start);
  if ('ResizeObserver' in window) new ResizeObserver(() => { size(); start(); }).observe(pf);
  else window.addEventListener('resize', () => { size(); start(); });
  src.src = pf.dataset.pixels;
}

// Keep the stack only if every project can be read above the fold.
const cards = [...document.querySelectorAll('.stack__card')];
if (cards.length && 'ResizeObserver' in window) {
  const stack = document.querySelector('.stack');
  let ticking = false, stacked = false;
  const update = () => {
    ticking = false;
    if (!stacked) return;
    const progress = cards.slice(0, -1).map((card, i) => {
      const gap = cards[i + 1].getBoundingClientRect().top - parseFloat(getComputedStyle(card).top);
      return Math.min(1, Math.max(0, 1 - gap / card.offsetHeight)).toFixed(3);
    });
    progress.forEach((p, i) => {
      const style = cards[i].style;
      if (style.getPropertyValue('--covered') !== p) style.setProperty('--covered', p);
    });
  };
  const measure = () => {
    stacked = !motion.matches && innerWidth > 760 &&
      cards.every(card => card.offsetHeight + parseFloat(getComputedStyle(card).scrollMarginTop) + 8 <= innerHeight);
    stack.classList.toggle('is-stacked', stacked);
    if (stacked) update();
    else cards.forEach(card => card.style.removeProperty('--covered'));
  };
  const observer = new ResizeObserver(measure);
  cards.forEach(card => observer.observe(card));
  addEventListener('scroll', () => {
    if (stacked && !ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  addEventListener('resize', measure);
  motion.addEventListener?.('change', measure);
  measure();
}

// Cursor: a small dot that flips the colours beneath it and grows softly over links
if (!motion.matches && matchMedia('(hover: hover) and (pointer: fine) and (forced-colors: none)').matches) {
  const dot = document.createElement('div');
  dot.className = 'cursor'; dot.setAttribute('aria-hidden', 'true');
  document.body.appendChild(dot);
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    if (!dot.classList.contains('is-on')) document.documentElement.classList.add('has-cursor');
    dot.style.transform = 'translate3d(' + e.clientX + 'px,' + e.clientY + 'px,0)';
    dot.classList.add('is-on');
  }, { passive: true });
  document.addEventListener('pointerleave', () => dot.classList.remove('is-on'));
  addEventListener('pointerdown', () => dot.classList.add('is-down'));
  addEventListener('pointerup', () => dot.classList.remove('is-down'));
  document.addEventListener('pointerover', e => {
    const t = e.target;
    dot.classList.toggle('is-link', !!t.closest('a, button, [role="button"], [data-zoom], label, summary'));
    dot.classList.toggle('is-hidden', !!t.closest('input, textarea, select, [contenteditable]'));
  });
}
