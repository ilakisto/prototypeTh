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
    const pick = function (n) { return Array.from(signup.querySelectorAll('[name=' + n + ']:checked')).map(function (i) { return i.value; }); };
    const user = {
      name: name,
      email: signup.email.value.trim(),
      kind: pick('kind'), with: pick('with'), price: pick('price')[0] || '',
      pushkin: signup.pushkin.checked,
      privacy: pick('privacy')[0] || 'друзья',
      since: new Date().toISOString()
    };
    try { localStorage.setItem('nisha-user', JSON.stringify(user)); localStorage.removeItem('nisha-name'); } catch (err) {}
    document.getElementById('done-name').textContent = name;
    show('done');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  login.addEventListener('submit', function (e) {
    e.preventDefault();
    if (check(login)) location.href = 'profile.html';
  });
})();

// ---------- Пользователь после регистрации ----------
(function () {
  let user = null;
  try { user = JSON.parse(localStorage.getItem('nisha-user') || 'null'); } catch (err) {}
  try { // зарегистрировались в прошлой версии — сохранено только имя
    const old = localStorage.getItem('nisha-name');
    if (!user && old) { user = { name: old, privacy: 'друзья', since: new Date().toISOString() }; localStorage.setItem('nisha-user', JSON.stringify(user)); localStorage.removeItem('nisha-name'); }
  } catch (err) {}
  if (!user || !user.name) return;
  const esc = function (t) { const d = document.createElement('div'); d.textContent = t; return d.innerHTML; };
  const letter = esc(user.name[0].toUpperCase());

  // шапка на всех страницах: вместо «Войти / Регистрация» — аватар
  const auth = document.querySelector('.site-header .auth');
  if (auth) auth.innerHTML = '<a href="profile.html" class="avatar-small" title="Профиль">' + letter + '</a>';

  if (!document.getElementById('p-bar')) return;

  // профиль нового пользователя — пустой
  const months = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
  const since = new Date(user.since || Date.now());
  const handle = '@' + esc((user.email || user.name).split('@')[0].toLowerCase());
  const privacy = { 'только я': 'только я', 'друзья': 'только друзья', 'все': 'все' }[user.privacy] || 'только друзья';
  const lock = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" aria-hidden="true"><rect x="5" y="11" width="14" height="10"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg>';

  document.title = user.name + ' — профиль — Ниша №Т';
  document.querySelector('.cover-who h1').textContent = user.name;
  document.querySelector('.avatar-big').innerHTML = letter;

  document.getElementById('p-bar').innerHTML =
    '<div class="left">' + handle + ' · на «Нише» с ' + months[since.getMonth()] + ' ' + since.getFullYear() +
    '<span class="privacy">' + lock + 'дневник видят: ' + privacy + '</span></div>' +
    '<div class="auth"><a href="register.html">[ Редактировать ]</a><a href="#" id="logout">[ Выйти ]</a></div>';

  document.getElementById('p-stats').innerHTML =
    '<div><b>0</b><span>спектаклей в дневнике</span></div><div><b>0</b><span>рецензий</span></div>' +
    '<div><b>0</b><span>подборок</span></div><div><b>0</b><span>хочу посмотреть</span></div>';

  const prefs = [].concat(user.kind || [], user.with || [], user.price ? [user.price] : [], user.pushkin ? ['Пушкинская карта'] : []);
  const empty = {
    'Дневник': ['Дневник пока пуст', 'Сходил(а) на спектакль — найди его на «Нише» и нажми «Уже посмотрел(а)». Здесь появятся дата, оценка и твоя заметка.'],
    'Хочу посмотреть': ['Список пока пуст', 'Отмечай спектакли кнопкой «+ Хочу посмотреть», чтобы не терять их в заметках и скриншотах.'],
    'Подборки': ['Подборок пока нет', 'Собери свою подборку — например, «Иду одна» или «Для первого раза в театре» — и реши, кто её увидит.'],
    'Рецензии': ['Рецензий пока нет', 'После спектакля напиши пару слов — без спойлеров. Так другим будет проще выбрать.']
  };
  const diary = document.getElementById('p-diary');
  function render(tab) {
    const e = empty[tab] || empty['Дневник'];
    diary.innerHTML =
      '<div class="empty-state"><h2 class="sec-title" style="margin:0">' + e[0] + '</h2><p>' + e[1] + '</p>' +
      '<div class="auth-actions"><a href="index.html#podborki" class="buy">Смотреть подборки</a>' +
      '<a href="podborka-mm.html" class="btn-outline">[ Начать с «Мастера и Маргариты» ]</a></div></div>' +
      (prefs.length ? '<div class="empty-prefs"><span class="sec-num">[ твоя ниша ]</span><div class="chips">' +
        prefs.map(function (p) { return '<span class="chip">' + esc(p) + '</span>'; }).join('') +
        '</div><p class="muted">По этим ответам мы соберём первую подборку для тебя.</p></div>' : '');
  }
  render('Дневник');
  document.querySelectorAll('.tab').forEach(function (t) {
    t.addEventListener('click', function () { render(t.textContent.replace(/[\[\]]/g, '').trim()); });
  });
  const lists = document.getElementById('p-lists');
  if (lists) lists.remove();

  document.getElementById('logout').addEventListener('click', function (e) {
    e.preventDefault();
    try { localStorage.removeItem('nisha-user'); } catch (err) {}
    location.href = 'index.html';
  });
})();
