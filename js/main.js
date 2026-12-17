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

// ---------- Аккаунты (хранятся в этом браузере) ----------
const Nisha = (function () {
  const KEY = 'nisha-accounts', SESSION = 'nisha-session';
  const load = function () { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
  const save = function (all) { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) {} };
  // перенос со старых версий прототипа
  try {
    const old = JSON.parse(localStorage.getItem('nisha-user') || 'null') || (localStorage.getItem('nisha-name') ? { name: localStorage.getItem('nisha-name') } : null);
    if (old && old.name) {
      const all = load(), email = (old.email || old.name + '@nisha.local').toLowerCase();
      if (!all[email]) { all[email] = Object.assign({ want: [], diary: [], reviews: [], since: new Date().toISOString(), privacy: 'друзья' }, old, { email: email }); save(all); }
      localStorage.setItem(SESSION, email);
    }
    localStorage.removeItem('nisha-user'); localStorage.removeItem('nisha-name');
  } catch (e) {}

  async function hash(text) {
    try {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('nisha:' + text));
      return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    } catch (e) { return 'plain:' + btoa(unescape(encodeURIComponent(text))); }
  }
  return {
    current: function () {
      let email = null; try { email = localStorage.getItem(SESSION); } catch (e) {}
      const u = email && load()[email];
      return u ? Object.assign({ want: [], diary: [], reviews: [] }, u) : null;
    },
    update: function (fn) {
      const all = load(), email = localStorage.getItem(SESSION);
      if (!all[email]) return;
      all[email] = Object.assign({ want: [], diary: [], reviews: [] }, all[email]);
      fn(all[email]); save(all);
    },
    register: async function (data, password) {
      const all = load(), email = data.email.toLowerCase();
      if (all[email]) return 'Аккаунт с этой почтой уже есть — войди.';
      all[email] = Object.assign({ want: [], diary: [], reviews: [], since: new Date().toISOString() }, data, { email: email, pass: await hash(password) });
      save(all); localStorage.setItem(SESSION, email); return '';
    },
    login: async function (email, password) {
      const all = load(), u = all[email.toLowerCase()];
      if (!u) return 'Аккаунта с такой почтой нет — зарегистрируйся.';
      const h = await hash(password);
      if (u.pass && u.pass !== h) return 'Неверный пароль.';
      if (!u.pass) { u.pass = h; save(all); }
      localStorage.setItem(SESSION, u.email); return '';
    },
    logout: function () { try { localStorage.removeItem(SESSION); } catch (e) {} }
  };
})();
const esc = function (t) { const d = document.createElement('div'); d.textContent = t == null ? '' : t; return d.innerHTML; };
const MONTHS = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const MON = ['ЯНВ','ФЕВ','МАР','АПР','МАЙ','ИЮН','ИЮЛ','АВГ','СЕН','ОКТ','НОЯ','ДЕК'];

// фото → квадрат 320×320, JPEG (чтобы поместилось в память браузера)
function readAvatar(file, done) {
  if (!file || !/^image\//.test(file.type)) { done(null, 'Это не картинка — выбери JPG или PNG.'); return; }
  if (file.size > 15 * 1024 * 1024) { done(null, 'Файл больше 15 МБ — выбери поменьше.'); return; }
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = function () {
    const side = Math.min(img.naturalWidth, img.naturalHeight), c = document.createElement('canvas');
    c.width = c.height = 320;
    c.getContext('2d').drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, 320, 320);
    URL.revokeObjectURL(url); done(c.toDataURL('image/jpeg', 0.85), '');
  };
  img.onerror = function () { URL.revokeObjectURL(url); done(null, 'Не получилось открыть фото.'); };
  img.src = url;
}
function avatarHtml(u) {
  return u.avatar ? '<img src="' + u.avatar + '" alt="">' : esc(u.name[0].toUpperCase());
}
const stars = function (n) { return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n); };
const today = function () { return new Date().toISOString().slice(0, 10); };

// ---------- Шапка: аватар, если вошли ----------
(function () {
  const u = Nisha.current(), auth = document.querySelector('.site-header .auth');
  if (u && auth) auth.innerHTML = '<a href="profile.html" class="avatar-small" title="Профиль">' + avatarHtml(u) + '</a>';
})();

// ---------- Регистрация / вход ----------
(function () {
  const signup = document.getElementById('signup');
  if (!signup) return;
  const login = document.getElementById('login');
  const done = document.getElementById('done');
  const tabs = document.querySelectorAll('.auth-tab');

  let show = function (which) {
    signup.hidden = which !== 'signup';
    login.hidden = which !== 'login';
    done.hidden = which !== 'done';
    tabs.forEach(function (t) { t.classList.toggle('active', t.dataset.auth === which); });
    document.title = (which === 'login' ? 'Вход' : 'Регистрация') + ' — Ниша №Т';
  };
  document.querySelectorAll('[data-auth]').forEach(function (b) {
    b.addEventListener('click', function () {
      show(b.dataset.auth);
      history.replaceState(null, '', b.dataset.auth === 'login' ? '#login' : location.pathname);
    });
  });
  if (location.hash === '#login') show('login');
  if (Nisha.current()) location.replace('profile.html');

  // аватарка
  let avatar = '';
  const pick = document.getElementById('avatar-pick'), input = document.getElementById('avatar-input');
  const preview = document.getElementById('avatar-preview'), drop = document.getElementById('avatar-drop');
  const removeBtn = document.getElementById('avatar-remove'), avErr = document.getElementById('avatar-error');
  const blankPreview = preview.innerHTML;
  function setAvatar(file) {
    readAvatar(file, function (data, err) {
      avErr.textContent = err;
      if (!data) return;
      avatar = data;
      preview.innerHTML = '<img src="' + data + '" alt="Твоя аватарка">';
      removeBtn.hidden = false;
    });
  }
  input.addEventListener('change', function () { setAvatar(input.files[0]); input.value = ''; });
  ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); }); });
  ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('over'); }); });
  drop.addEventListener('drop', function (e) { setAvatar(e.dataTransfer.files[0]); });
  removeBtn.addEventListener('click', function () { avatar = ''; preview.innerHTML = blankPreview; removeBtn.hidden = true; });
  const origShow = show;
  show = function (which) { origShow(which); pick.hidden = which === 'login'; };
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

  signup.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (!check(signup)) return;
    const pick = function (n) { return Array.from(signup.querySelectorAll('[name=' + n + ']:checked')).map(function (i) { return i.value; }); };
    const name = signup.name.value.trim();
    const err = await Nisha.register({
      name: name, email: signup.email.value.trim(),
      kind: pick('kind'), with: pick('with'), price: pick('price')[0] || '',
      pushkin: signup.pushkin.checked, privacy: pick('privacy')[0] || 'друзья', avatar: avatar
    }, signup.password.value);
    if (err) { signup.querySelector('.form-error').textContent = err; return; }
    document.getElementById('done-name').textContent = name;
    show('done');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  login.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (!check(login)) return;
    const err = await Nisha.login(login.email.value.trim(), login.password.value);
    if (err) { login.querySelector('.form-error').textContent = err; return; }
    location.href = 'profile.html';
  });
})();

// ---------- Карточка спектакля: «Хочу посмотреть», дневник, отзыв ----------
(function () {
  const info = document.querySelector('.show-info');
  const wantBtn = document.querySelector('.actions .want');
  if (!info || !wantBtn) return;
  const u = Nisha.current();
  if (!u) return; // без входа кнопки ведут на регистрацию

  const show = {
    id: location.pathname.split('/').pop() || 'card.html',
    title: info.querySelector('h1').innerText.replace(/\s+/g, ' ').trim(),
    theatre: info.querySelector('.muted').textContent.split('·')[0].trim(),
    img: (document.querySelector('.show-photo img') || {}).getAttribute ? document.querySelector('.show-photo img').getAttribute('src') : ''
  };
  const has = function (list) { return (Nisha.current()[list] || []).find(function (x) { return x.id === show.id; }); };

  // Хочу посмотреть
  function paintWant() {
    const on = !!has('want');
    wantBtn.textContent = on ? '✓ В списке «Хочу посмотреть»' : '+ Хочу посмотреть';
    wantBtn.classList.toggle('on', on);
  }
  wantBtn.href = '#';
  wantBtn.addEventListener('click', function (e) {
    e.preventDefault();
    Nisha.update(function (acc) {
      if (acc.want.find(function (x) { return x.id === show.id; })) acc.want = acc.want.filter(function (x) { return x.id !== show.id; });
      else acc.want.unshift(Object.assign({ added: today() }, show));
    });
    paintWant();
  });
  paintWant();

  // Форма оценки (для дневника и отзыва)
  function rateForm(kind) {
    const isReview = kind === 'review';
    const f = document.createElement('form');
    f.className = 'mini-form';
    f.innerHTML =
      (isReview ? '' : '<label class="field"><span>Когда смотрел(а)</span><input type="date" name="date" value="' + today() + '" max="' + today() + '" required></label>') +
      '<div class="q"><p>Оценка</p><div class="chips">' + [1, 2, 3, 4, 5].map(function (n) {
        return '<label class="chip-check"><input type="radio" name="rate" value="' + n + '"' + (n === 4 ? ' checked' : '') + '><span>' + stars(n) + '</span></label>'; }).join('') + '</div></div>' +
      '<label class="field field-area"><span>' + (isReview ? 'Отзыв' : 'Заметка для себя') + '</span><textarea name="text" rows="3" placeholder="' +
        (isReview ? 'Каким получился спектакль? Без спойлеров' : 'Что запомнилось, с кем ходил(а), где сидел(а)') + '"' + (isReview ? ' required' : '') + '></textarea></label>' +
      '<p class="form-error" aria-live="polite"></p>' +
      '<div class="auth-actions"><button type="submit" class="buy">Сохранить</button><button type="button" class="btn-outline" data-cancel>[ Отмена ]</button></div>';
    return f;
  }

  // Уже посмотрел(а) — кнопка рядом с «Хочу посмотреть», форма под кнопками
  const seenBtn = document.querySelector('.actions .seen-btn');
  if (seenBtn) {
    const box = document.createElement('div');
    box.className = 'seen-box';
    seenBtn.closest('.actions').after(box);
    seenBtn.href = '#';
    const openForm = function () {
      const d = has('diary');
      const f = rateForm('diary');
      if (d) { f.date.value = d.date; f.text.value = d.text || ''; f.querySelector('[name=rate][value="' + d.rate + '"]').checked = true; }
      box.innerHTML = ''; box.appendChild(f);
      f.querySelector('[data-cancel]').addEventListener('click', paintSeen);
      f.addEventListener('submit', function (ev) {
        ev.preventDefault();
        if (!f.date.value) { f.querySelector('.form-error').textContent = 'Укажи дату.'; return; }
        Nisha.update(function (acc) {
          acc.diary = acc.diary.filter(function (x) { return x.id !== show.id; });
          acc.diary.push(Object.assign({ date: f.date.value, rate: +f.rate.value, text: f.text.value.trim() }, show));
          acc.want = acc.want.filter(function (x) { return x.id !== show.id; });
        });
        paintSeen(); paintWant();
      });
    };
    function paintSeen() {
      const d = has('diary');
      seenBtn.textContent = d ? '✓ Посмотрено' : '✓ Уже посмотрел(а)';
      seenBtn.classList.toggle('on', !!d);
      box.innerHTML = d
        ? '<span class="saved">' + new Date(d.date).getDate() + ' ' + MONTHS[new Date(d.date).getMonth()] + ' ' + new Date(d.date).getFullYear() + ' · ' + stars(d.rate) + '</span>' +
          ' <a href="#" data-edit>[ изменить ]</a> <a href="#" data-del>[ убрать из посмотренного ]</a> <a href="profile.html#seen">[ в профиль ]</a>'
        : '';
      const ed = box.querySelector('[data-edit]'), del = box.querySelector('[data-del]');
      if (ed) ed.addEventListener('click', function (e) { e.preventDefault(); openForm(); });
      if (del) del.addEventListener('click', function (e) {
        e.preventDefault();
        Nisha.update(function (acc) { acc.diary = acc.diary.filter(function (x) { return x.id !== show.id; }); });
        paintSeen();
      });
    }
    seenBtn.addEventListener('click', function (e) {
      e.preventDefault();
      if (has('diary')) return; // уже отмечено — правка через «изменить»
      openForm();
    });
    paintSeen();
  }

  // Отзыв
  const reviewBtn = Array.from(document.querySelectorAll('.review-card a')).find(function (a) { return /Написать отзыв/.test(a.textContent); });
  if (reviewBtn) {
    const card = reviewBtn.closest('.review-card');
    const blank = card.innerHTML;
    const paintReview = function () {
      const r = has('reviews');
      if (r) {
        card.innerHTML = '<div class="who"><span class="avatar-small">' + esc(u.name[0].toUpperCase()) + '</span><div><b>' + esc(u.name) + ' · это ты</b><small>' +
          new Date(r.date).getDate() + ' ' + MONTHS[new Date(r.date).getMonth()] + ' ' + new Date(r.date).getFullYear() + '</small></div></div>' +
          '<span>' + stars(r.rate) + '</span><p>' + esc(r.text) + '</p><a href="#" class="btn-outline" data-del>[ Удалить отзыв ]</a>';
        card.querySelector('[data-del]').addEventListener('click', function (e) {
          e.preventDefault();
          Nisha.update(function (acc) { acc.reviews = acc.reviews.filter(function (x) { return x.id !== show.id; }); });
          card.innerHTML = blank; bind();
        });
      } else { card.innerHTML = blank; bind(); }
    };
    const bind = function () {
      const b = Array.from(card.querySelectorAll('a')).find(function (a) { return /Написать отзыв/.test(a.textContent); });
      if (!b) return;
      b.addEventListener('click', function (e) {
        e.preventDefault();
        const f = rateForm('review');
        card.innerHTML = '<span class="mark">Твой отзыв</span>'; card.appendChild(f);
        f.querySelector('[data-cancel]').addEventListener('click', paintReview);
        f.addEventListener('submit', function (ev) {
          ev.preventDefault();
          if (!f.text.value.trim()) { f.querySelector('.form-error').textContent = 'Напиши хотя бы пару слов.'; return; }
          Nisha.update(function (acc) {
            acc.reviews = acc.reviews.filter(function (x) { return x.id !== show.id; });
            acc.reviews.unshift(Object.assign({ date: today(), rate: +f.rate.value, text: f.text.value.trim() }, show));
          });
          paintReview();
        });
      });
    };
    paintReview();
  }
})();

// ---------- Профиль вошедшего пользователя ----------
(function () {
  const bar = document.getElementById('p-bar');
  const u = Nisha.current();
  if (!bar || !u) return;
  const letter = esc(u.name[0].toUpperCase());
  const since = new Date(u.since || Date.now());
  const handle = '@' + esc(u.email.split('@')[0]);
  const privacy = { 'только я': 'только я', 'друзья': 'только друзья', 'все': 'все' }[u.privacy] || 'только друзья';
  const lock = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" aria-hidden="true"><rect x="5" y="11" width="14" height="10"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg>';
  const plural = function (n, a, b, c) { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 10 || h >= 20) ? b : c; };

  document.title = u.name + ' — профиль — Ниша №Т';
  document.querySelector('.cover-who h1').textContent = u.name;
  const big = document.querySelector('.avatar-big');
  big.innerHTML = avatarHtml(u) + '<label class="avatar-change" title="Сменить фото"><input type="file" accept="image/*" aria-label="Сменить аватарку"><span>сменить</span></label>';
  big.querySelector('input').addEventListener('change', function () {
    readAvatar(this.files[0], function (data, err) {
      if (!data) return;
      Nisha.update(function (acc) { acc.avatar = data; });
      location.reload();
    });
  });
  bar.innerHTML = '<div class="left">' + handle + ' · на «Нише» с ' + MONTHS[since.getMonth()] + ' ' + since.getFullYear() +
    '<span class="privacy">' + lock + 'дневник видят: ' + privacy + '</span></div>' +
    '<div class="auth"><a href="#" id="logout">[ Выйти ]</a></div>';
  document.getElementById('p-stats').innerHTML =
    '<div><b>' + u.diary.length + '</b><span>посмотрено</span></div>' +
    '<div><b>' + u.reviews.length + '</b><span>' + plural(u.reviews.length, 'рецензия', 'рецензии', 'рецензий') + '</span></div>' +
    '<div><b>0</b><span>подборок</span></div>' +
    '<div><b>' + u.want.length + '</b><span>хочу посмотреть</span></div>';
  const lists = document.getElementById('p-lists'); if (lists) lists.remove();

  const prefs = [].concat(u.kind || [], u.with || [], u.price ? [u.price] : [], u.pushkin ? ['Пушкинская карта'] : []);
  const prefsHtml = prefs.length ? '<div class="empty-prefs"><span class="sec-num">[ твоя ниша ]</span><div class="chips">' +
    prefs.map(function (p) { return '<span class="chip">' + esc(p) + '</span>'; }).join('') + '</div></div>' : '';
  const emptyHtml = function (h, p) {
    return '<div class="empty-state"><h2 class="sec-title" style="margin:0">' + h + '</h2><p>' + p + '</p>' +
      '<div class="auth-actions"><a href="index.html#podborki" class="buy">Смотреть подборки</a>' +
      '<a href="podborka-mm.html" class="btn-outline">[ Начать с «Мастера и Маргариты» ]</a></div></div>';
  };
  const diary = document.getElementById('p-diary');

  const views = {
    'Дневник': function () {
      if (!u.diary.length) return emptyHtml('Дневник пока пуст', 'Сходил(а) на спектакль — открой его карточку и нажми «Уже посмотрел(а)». Здесь появятся дата, оценка и твоя заметка.');
      const items = u.diary.slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
      let year = '', html = '';
      items.forEach(function (d) {
        const dt = new Date(d.date), y = String(dt.getFullYear());
        if (y !== year) { year = y; html += '<div class="year">' + y + '</div>'; }
        html += '<div class="entry"><div class="date"><b>' + String(dt.getDate()).padStart(2, '0') + '</b><span>' + MON[dt.getMonth()] + '</span></div>' +
          '<img src="' + esc(d.img) + '" alt="' + esc(d.title) + '"><a href="' + esc(d.id) + '" class="text"><b>' + esc(d.title) + '</b><span>' + esc(d.theatre) + '</span>' +
          (d.text ? '<p>' + esc(d.text) + '</p>' : '') + '</a><div class="right"><span>' + stars(d.rate) + '</span>' +
          (u.reviews.find(function (r) { return r.id === d.id; }) ? '<span class="tag">рецензия</span>' : d.text ? '<span class="tag">заметка</span>' : '') + '</div></div>';
      });
      return html;
    },
    'Посмотрено': function () {
      if (!u.diary.length) return emptyHtml('Пока ничего не посмотрено', 'Сходил(а) на спектакль — открой его карточку и нажми «Уже посмотрел(а)». Спектакль появится здесь с твоей оценкой.');
      return '<div class="want-grid">' + u.diary.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).map(function (w) {
        const dt = new Date(w.date);
        return '<a href="' + esc(w.id) + '" class="card"><div class="photo"><img src="' + esc(w.img) + '" alt=""><div class="tags"><span class="tag">' + stars(w.rate) + '</span></div></div>' +
          '<span class="card-title">' + esc(w.title) + '</span><span class="card-meta">' + esc(w.theatre) + ' · ' + dt.getDate() + ' ' + MONTHS[dt.getMonth()] + '</span></a>';
      }).join('') + '</div>';
    },
    'Хочу посмотреть': function () {
      if (!u.want.length) return emptyHtml('Список пока пуст', 'Отмечай спектакли кнопкой «+ Хочу посмотреть», чтобы не терять их в заметках и скриншотах.');
      return '<div class="want-grid">' + u.want.map(function (w) {
        return '<a href="' + esc(w.id) + '" class="card"><div class="photo"><img src="' + esc(w.img) + '" alt=""></div>' +
          '<span class="card-title">' + esc(w.title) + '</span><span class="card-meta">' + esc(w.theatre) + '</span></a>';
      }).join('') + '</div>';
    },
    'Подборки': function () { return emptyHtml('Подборок пока нет', 'Скоро здесь можно будет собрать свою подборку — например, «Иду одна» — и решить, кто её увидит.'); },
    'Рецензии': function () {
      if (!u.reviews.length) return emptyHtml('Рецензий пока нет', 'После спектакля открой его карточку и нажми «Написать отзыв» — пару слов, без спойлеров.');
      return '<div class="reviews">' + u.reviews.map(function (r) {
        return '<article class="review"><a href="' + esc(r.id) + '" class="review-title">' + esc(r.title) + '</a><span class="muted" style="font-size:14px">' + esc(r.theatre) + '</span>' +
          '<span class="stars">' + stars(r.rate) + '</span><p>' + esc(r.text) + '</p></article>';
      }).join('') + '</div>';
    }
  };
  function render(tab) { diary.innerHTML = (views[tab] || views['Дневник'])(); }
  if (prefsHtml) bar.insertAdjacentHTML('afterend', '<div class="profile-prefs">' + prefsHtml + '</div>');
  const tabs = document.querySelectorAll('.tab');
  function openTab(name) {
    tabs.forEach(function (t) { t.classList.toggle('active', t.textContent.replace(/[\[\]]/g, '').trim() === name); });
    render(name);
  }
  tabs.forEach(function (t) {
    t.addEventListener('click', function () { openTab(t.textContent.replace(/[\[\]]/g, '').trim()); });
  });
  openTab(location.hash === '#seen' ? 'Посмотрено' : 'Дневник');
  document.getElementById('logout').addEventListener('click', function (e) {
    e.preventDefault(); Nisha.logout(); location.href = 'index.html';
  });
})();

// ---------- Карточка спектакля: свет по фотографии ----------
// Под курсором фото проявляется в приглушённом тёплом цвете, след плавно гаснет — как прожектор на первом экране.
(function () {
  const wrap = document.querySelector('.show-photo');
  const img = wrap && wrap.querySelector('img');
  if (!img || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cv = document.createElement('canvas');
  cv.className = 'photo-light';
  img.after(cv);
  const ctx = cv.getContext('2d');
  const mask = document.createElement('canvas'), mctx = mask.getContext('2d');
  const glow = document.createElement('canvas'), gctx = glow.getContext('2d');
  let W = 0, H = 0, dpr = 1, running = false, idle = 0, last = null, pos = null;

  function size() {
    const r = wrap.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.width = mask.width = Math.round(r.width * dpr);
    H = cv.height = mask.height = Math.round(r.height * dpr);
  }
  function drawCover() { // как object-fit: cover
    const iw = img.naturalWidth, ih = img.naturalHeight;
    if (!iw) return;
    const s = Math.max(W / iw, H / ih), w = iw * s, h = ih * s;
    ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
  }
  function blob(x, y, r, a) {
    const g = mctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,' + a + ')');
    g.addColorStop(0.45, 'rgba(255,255,255,' + a * 0.55 + ')');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    mctx.fillStyle = g;
    mctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function frame() {
    // след гаснет
    mctx.globalCompositeOperation = 'destination-out';
    mctx.fillStyle = 'rgba(0,0,0,0.022)';
    mctx.fillRect(0, 0, W, H);
    mctx.globalCompositeOperation = 'source-over';
    if (pos) {
      const R = Math.max(W, H) * 0.12;
      if (last) { // заполняем промежуток, чтобы след был ровным
        const dx = pos.x - last.x, dy = pos.y - last.y, n = Math.min(12, Math.ceil(Math.hypot(dx, dy) / (R * 0.25)));
        for (let i = 1; i <= n; i++) blob(last.x + dx * i / n, last.y + dy * i / n, R, 0.16);
      } else blob(pos.x, pos.y, R, 0.16);
      blob(pos.x, pos.y, R * 0.8, 0.12);
      last = pos;
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, W, H);
    drawCover();
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(mask, 0, 0);
    // тёплое свечение — чтобы луч был виден и на чёрном фоне
    if (glow.width !== W || glow.height !== H) { glow.width = W; glow.height = H; }
    gctx.globalCompositeOperation = 'source-over';
    gctx.clearRect(0, 0, W, H);
    gctx.drawImage(mask, 0, 0);
    gctx.globalCompositeOperation = 'source-in';
    gctx.fillStyle = 'rgb(255, 196, 120)';
    gctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.4;
    ctx.drawImage(glow, 0, 0);
    ctx.globalAlpha = 1;
    idle++;
    if (idle < 360) requestAnimationFrame(frame); else running = false;
  }
  function start() { idle = 0; if (!running) { running = true; requestAnimationFrame(frame); } }

  wrap.addEventListener('pointerenter', function () { if (!W) size(); });
  wrap.addEventListener('pointermove', function (e) {
    const r = wrap.getBoundingClientRect();
    if (Math.round(r.width * Math.min(window.devicePixelRatio || 1, 2)) !== W) size();
    pos = { x: (e.clientX - r.left) * dpr, y: (e.clientY - r.top) * dpr };
    start();
  });
  wrap.addEventListener('pointerleave', function () { pos = null; last = null; start(); });
  window.addEventListener('resize', function () { W = 0; });
})();
