(() => {
  const slides = [...document.querySelectorAll('.slide')];
  const total = slides.length;
  const counter = document.getElementById('counter');
  const bar = document.getElementById('bar');
  const dotsWrap = document.querySelector('.dots');
  let current = 0, locked = false;

  // Dots
  const dots = slides.map((s, i) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', `Go to slide ${i + 1}: ${s.dataset.title}`);
    b.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(b);
    return b;
  });

  function goTo(n) {
    if (locked || n === current || n < 0 || n >= total) return;
    locked = true;
    slides[current].classList.remove('active');
    current = n;
    slides[current].classList.add('active');
    counter.textContent = `Slide ${current + 1} / ${total}`;
    bar.style.width = `${((current + 1) / total) * 100}%`;
    dots.forEach((d, i) => d.classList.toggle('on', i === current));
    setTimeout(() => (locked = false), 900);
  }
  const next = () => goTo(current + 1);
  const prev = () => goTo(current - 1);
  goTo._init = (() => { dots[0].classList.add('on'); })();

  // Buttons
  document.getElementById('next').addEventListener('click', next);
  document.getElementById('prev').addEventListener('click', prev);
  document.querySelectorAll('[data-go]').forEach(b =>
    b.addEventListener('click', () => goTo(+b.dataset.go)));

  // Keyboard
  addEventListener('keydown', e => {
    if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) next();
    if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) prev();
  });

  // Wheel (ignore if the content itself can scroll)
  addEventListener('wheel', e => {
    const c = slides[current].querySelector('.content');
    if (c.scrollHeight > c.clientHeight + 4) return;
    if (Math.abs(e.deltaY) < 30) return;
    e.deltaY > 0 ? next() : prev();
  }, { passive: true });

  // Touch swipe
  let sx = 0, sy = 0;
  addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) dx < 0 ? next() : prev();
  }, { passive: true });

  // Mouse parallax (smoothed, one rAF loop)
  const root = document.documentElement;
  let tx = 0, ty = 0, cx = 0, cy = 0;
  addEventListener('mousemove', e => {
    tx = e.clientX / innerWidth - 0.5;
    ty = e.clientY / innerHeight - 0.5;
  });
  (function parallax() {
    cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
    root.style.setProperty('--mx', cx.toFixed(3));
    root.style.setProperty('--my', cy.toFixed(3));
    requestAnimationFrame(parallax);
  })();

  // Floating particles
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  let W, H, parts = [];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function resize() {
    W = canvas.width = innerWidth; H = canvas.height = innerHeight;
    parts = Array.from({ length: Math.min(70, Math.floor(W / 20)) }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 1.8 + .4, v: Math.random() * .35 + .1,
      d: Math.random() * Math.PI * 2, a: Math.random() * .5 + .2
    }));
  }
  addEventListener('resize', resize); resize();
  (function draw() {
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      if (!reduce) { p.y -= p.v; p.x += Math.sin(p.d += .01) * .3; }
      if (p.y < -5) { p.y = H + 5; p.x = Math.random() * W; }
      ctx.beginPath();
      ctx.fillStyle = `rgba(255,220,170,${p.a})`;
      ctx.shadowColor = 'rgba(255,200,130,.9)'; ctx.shadowBlur = 8;
      ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
    }
    requestAnimationFrame(draw);
  })();
})();
