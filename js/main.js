// Ниша №Т — интерактив сайта

// ---------- Первый экран: свет от курсора ----------
(function heroLight() {
  const hero = document.querySelector('.hero');
  const canvas = hero && hero.querySelector('canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let target = null, cur = null, raf = null, idle = 0, tick = 0;
  // тёплое свечение прямо под курсором — «источник» света
  const glow = document.createElement('div');
  glow.className = 'hero-glow';
  glow.setAttribute('aria-hidden', 'true');
  canvas.after(glow);

  function fit() {
    const r = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width / 2)), h = Math.max(1, Math.round(r.height / 2));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w; canvas.height = h;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, h);
    }
  }
  // Мазок света: мягкое ядро без чёткой границы + слабый ореол вокруг
  function blob(px, py, R, a) {
    const g = ctx.createRadialGradient(px, py, 0, px, py, R);
    g.addColorStop(0, 'rgba(0,0,0,' + a + ')');
    g.addColorStop(0.2, 'rgba(0,0,0,' + a * 0.8 + ')');
    g.addColorStop(0.45, 'rgba(0,0,0,' + a * 0.4 + ')');
    g.addColorStop(0.7, 'rgba(0,0,0,' + a * 0.12 + ')');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(px - R, py - R, R * 2, R * 2);
  }
  function erase(px, py, a, k) {
    blob(px, py, 160 * k, a * 0.12); // ореол — рассеянный свет вокруг
    blob(px, py, 75 * k, a);         // ядро — сам луч
  }
  function frame() {
    raf = null;
    fit();
    const k = canvas.width / Math.max(1, canvas.getBoundingClientRect().width);
    // темнота медленно возвращается — получается затухающий след.
    // Редкий шаг посильнее нужен, чтобы след догасал до конца
    // (слишком слабая заливка застревает из-за округления и оставляет дымку).
    tick++;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = tick % 12 === 0 ? 'rgba(0,0,0,0.06)' : 'rgba(0,0,0,0.01)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (target) {
      const prev = cur || { x: target.x, y: target.y };
      const next = { x: prev.x + (target.x - prev.x) * 0.5, y: prev.y + (target.y - prev.y) * 0.5 };
      ctx.globalCompositeOperation = 'destination-out';
      const d = Math.hypot(next.x - prev.x, next.y - prev.y), n = Math.max(1, Math.ceil(d / 6));
      for (let i = 1; i <= n; i++) {
        const t = i / n;
        erase((prev.x + (next.x - prev.x) * t) * k, (prev.y + (next.y - prev.y) * t) * k, 0.5 / Math.sqrt(n), k);
      }
      cur = next; idle = 0;
      glow.style.transform = 'translate(' + next.x + 'px,' + next.y + 'px)';
    } else {
      cur = null; idle++;
    }
    if (target || idle < 450) start();
  }
  function start() { if (!raf) raf = requestAnimationFrame(frame); }
  function move(e) {
    const r = hero.getBoundingClientRect();
    const p = e.touches && e.touches[0] ? e.touches[0] : e;
    target = { x: p.clientX - r.left, y: p.clientY - r.top };
    glow.classList.add('on');
    start();
  }
  function leave() { target = null; glow.classList.remove('on'); start(); }

  fit();
  hero.addEventListener('mousemove', move);
  hero.addEventListener('touchmove', move, { passive: true });
  hero.addEventListener('mouseleave', leave);
  hero.addEventListener('touchend', leave);
  window.addEventListener('resize', fit);
})();

// ---------- Подборки на главной: открыть внутри страницы ----------
document.querySelectorAll('[data-open-coll]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    document.getElementById('coll-grid').classList.add('hidden');
    document.getElementById('coll-' + btn.dataset.openColl).classList.remove('hidden');
  });
});
document.querySelectorAll('[data-close-coll]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    btn.closest('.coll-detail').classList.add('hidden');
    document.getElementById('coll-grid').classList.remove('hidden');
  });
});

// ---------- Театры: показать список ----------
document.querySelectorAll('[data-kind]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    const id = btn.dataset.kind;
    const wasOpen = btn.classList.contains('active');
    document.querySelectorAll('[data-kind]').forEach(function (b) { b.classList.remove('active'); });
    document.querySelectorAll('.theatre-list').forEach(function (l) { l.classList.add('hidden'); });
    if (!wasOpen) {
      btn.classList.add('active');
      document.getElementById('kind-' + id).classList.remove('hidden');
    }
  });
});

// ---------- Карточка спектакля: «Читать подробнее» ----------
const moreBtn = document.getElementById('more-btn');
if (moreBtn) {
  moreBtn.addEventListener('click', function () {
    const text = document.getElementById('more-text');
    const open = text.classList.toggle('open');
    moreBtn.textContent = open ? '[ Свернуть ↑ ]' : '[ Читать подробнее ↓ ]';
  });
}

// ---------- Профиль: вкладки ----------
document.querySelectorAll('.tab').forEach(function (tab) {
  tab.addEventListener('click', function () {
    document.querySelectorAll('.tab').forEach(function (t) { t.classList.remove('active'); });
    tab.classList.add('active');
  });
});

// ---------- Регистрация / вход ----------
(function () {
  const signup = document.getElementById('signup');
  if (!signup) return;
  const login = document.getElementById('login');
  const done = document.getElementById('done');
  const tabs = document.querySelectorAll('.auth-tab');

  function show(which) {
    signup.hidden = which !== 'signup';
    login.hidden = which !== 'login';
    done.hidden = which !== 'done';
    tabs.forEach(function (t) { t.classList.toggle('active', t.dataset.auth === which); });
    document.title = (which === 'login' ? 'Вход' : 'Регистрация') + ' — Ниша №Т';
  }
  document.querySelectorAll('[data-auth]').forEach(function (b) {
    b.addEventListener('click', function () {
      show(b.dataset.auth);
      history.replaceState(null, '', b.dataset.auth === 'login' ? '#login' : location.pathname);
    });
  });
  if (location.hash === '#login') show('login');

  function check(form) {
    let msg = '';
    form.querySelectorAll('.field').forEach(function (f) { f.classList.remove('bad'); });
    form.querySelectorAll('.field input').forEach(function (inp) {
      if (!inp.checkValidity() && !msg) {
        inp.closest('.field').classList.add('bad');
        const label = inp.closest('.field').querySelector('span').textContent;
        msg = inp.validity.valueMissing ? 'Заполни поле «' + label + '».'
            : inp.type === 'email' ? 'Проверь адрес почты.'
            : 'Пароль — не меньше 8 символов.';
        inp.focus();
      }
    });
    const agree = form.querySelector('[name=agree]');
    if (!msg && agree && !agree.checked) msg = 'Нужно согласие с правилами сервиса.';
    form.querySelector('.form-error').textContent = msg;
    return !msg;
  }

  signup.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!check(signup)) return;
    const name = signup.name.value.trim();
    try { localStorage.setItem('nisha-name', name); } catch (err) {}
    document.getElementById('done-name').textContent = name;
    show('done');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  login.addEventListener('submit', function (e) {
    e.preventDefault();
    if (check(login)) location.href = 'profile.html';
  });
})();

// ---------- Профиль: имя после регистрации ----------
(function () {
  const h = document.querySelector('.cover-who h1');
  if (!h) return;
  let name = '';
  try { name = localStorage.getItem('nisha-name') || ''; } catch (err) {}
  if (!name) return;
  h.textContent = name;
  document.querySelectorAll('.avatar-big, .avatar-small').forEach(function (a) { a.textContent = name[0].toUpperCase(); });
  document.title = name + ' — профиль — Ниша №Т';
})();
