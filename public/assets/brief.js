// Собирает бриф из window.BRIEF, хранит черновик в браузере, принимает файлы и отправляет ответы письмом
(() => {
  const B = window.BRIEF;
  const root = document.documentElement;
  const main = document.getElementById('brief');
  const KEY = `brief:${B.id}`;
  const items = B.sections.flatMap((s) => s.items);
  const MAX = 25 * 1024 * 1024;

  // ——— Черновик ———
  let A = {};
  try { A = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  A.files ||= [];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(A)); } catch {} };

  const el = (tag, props = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    n.append(...kids.filter((k) => k != null && k !== false));
    return n;
  };
  const facts = (list) => el('dl', { class: 'facts' }, ...list.map(([a, b]) => el('div', {}, el('dt', {}, a), el('dd', {}, b))));

  // ——— Тема ———
  const sw = document.querySelector('.theme-switch');
  const dark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
  const syncTheme = () => sw.setAttribute('aria-checked', String(dark()));
  syncTheme();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', syncTheme);
  sw.addEventListener('click', () => {
    root.dataset.theme = dark() ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch {}
    syncTheme();
  });

  // ——— Вопросы ———
  const valid = (q) => {
    const v = (A[q.id] || '').trim();
    return !q.required || (q.input === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) : !!v);
  };
  const mark = (q) => {
    const bad = !valid(q);
    const err = document.getElementById(`${q.id}-err`);
    err.textContent = bad ? q.required : '';
    err.hidden = !bad;
    document.getElementById(q.id)?.setAttribute('aria-invalid', String(bad)); // у выбора капсулами поля ввода нет
    return !bad;
  };
  const grow = (t) => { t.style.height = 'auto'; t.style.height = `${t.scrollHeight + 1}px`; };

  function field(q) {
    const isArea = q.type === 'area';
    const input = el(isArea ? 'textarea' : 'input', {
      class: 'input', id: q.id, name: q.id, rows: isArea && 2, type: !isArea && (q.input || 'text'), autocomplete: q.auto || 'off', maxlength: isArea ? 4000 : 300,
      autocapitalize: q.input === 'email' || q.id === 'domain' ? 'none' : null,
      'aria-required': q.required && 'true', 'aria-describedby': [q.help && `${q.id}-help`, q.required && `${q.id}-err`].filter(Boolean).join(' ') || null,
      oninput: () => {
        A[q.id] = input.value;
        save();
        if (isArea) grow(input);
        if (input.getAttribute('aria-invalid') === 'true' && valid(q)) mark(q);
      },
      onblur: () => q.required && input.value.trim() && mark(q),
    });
    input.value = A[q.id] || '';
    return input;
  }

  // Выбор: один вариант (повторное нажатие снимает) или несколько с пределом
  function picker(q, make) {
    const many = q.type !== 'one';
    const box = el('div', { class: q.type === 'works' ? 'works' : 'chips' });
    const limit = el('p', { class: 'q__help', role: 'status' });
    q.options.forEach((o) => {
      const name = Array.isArray(o) ? o[1] : o;
      const on = () => (many ? (A[q.id] || []).includes(name) : A[q.id] === name);
      const b = make(o, () => {
        limit.textContent = '';
        if (many) {
          const now = A[q.id] || [];
          if (on()) A[q.id] = now.filter((x) => x !== name);
          else if (q.max && now.length >= q.max) limit.textContent = `You have picked ${q.max}. Tap one of them to take it off first.`;
          else A[q.id] = [...now, name];
        } else A[q.id] = on() ? '' : name;
        save();
        sync();
        if (q.required && valid(q)) mark(q);
      });
      b.sync = () => b.setAttribute('aria-pressed', String(on()));
      box.append(b);
    });
    const sync = () => [...box.children].forEach((b) => b.sync());
    sync();
    return [box, limit];
  }
  const chip = (o, onclick) => el('button', { type: 'button', class: 'chip', onclick }, el('span', {}, o));
  const work = ([slug, name, mood], onclick) => {
    const tick = el('span', { class: 'work__mark', 'aria-hidden': 'true' });
    tick.innerHTML = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M2 7.5 5.5 11 12 3.5"/></svg>';
    return el('button', { type: 'button', class: 'work', onclick },
      el('span', { class: 'work__pic' }, el('img', { src: `/assets/works/${slug}.webp`, alt: '', loading: 'lazy', draggable: 'false' }), tick),
      el('span', { class: 'work__name' }, name), el('span', { class: 'work__mood' }, mood));
  };

  function scales(q) {
    A[q.id] ||= {};
    return el('div', { class: 'scales' }, ...q.pairs.map(([a, b], n) => {
      const key = `${a} / ${b}`;
      const track = el('div', { class: 'scale__track' }, el('span', { class: 'scale__pill' }));
      const show = (v) => { track.dataset.v = v; track.style.setProperty('--v', v); };
      const names = [`Very ${a.toLowerCase()}`, `Rather ${a.toLowerCase()}`, 'In the middle', `Rather ${b.toLowerCase()}`, `Very ${b.toLowerCase()}`];
      names.forEach((label, v) => {
        const input = el('input', { type: 'radio', name: `scale-${n}`, 'aria-label': label, onchange: () => { A[q.id][key] = v; save(); show(v); } });
        input.checked = A[q.id][key] === v;
        track.append(el('label', { class: 'scale__opt' }, input, el('i')));
      });
      if (key in A[q.id]) show(A[q.id][key]);
      return el('div', { class: 'scale', role: 'radiogroup', 'aria-label': `${a} to ${b}` }, el('div', { class: 'scale__ends' }, el('span', {}, a), el('span', {}, b)), track);
    }));
  }

  // ——— Файлы: загружаются сразу после выбора ———
  let uploads = []; // незаконченные и неудачные; готовые лежат в A.files
  const size = (n) => (n < 1048576 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1048576).toFixed(1)} MB`);
  const WHY = { 415: 'This file type isn’t supported. Put it in a ZIP or paste a link below.', 413: 'This file is over 25 MB. Please paste a link below.', 400: 'This file is empty.' };
  function files() {
    const list = el('ul', { class: 'files' });
    const input = el('input', { type: 'file', multiple: true, class: 'trap', tabindex: '-1', 'aria-hidden': 'true', onchange: () => { add([...input.files]); input.value = ''; } });
    const row = (f, state, bad, again) => {
      const st = el('span', { class: 'file__state' }, state);
      f.state = st;
      return el('li', { class: `file${bad ? ' is-bad' : ''}` }, el('span', { class: 'file__name' }, f.name), st,
        again && el('button', { type: 'button', class: 'chip file__again', onclick: () => start(f) }, el('span', {}, 'Try again')),
        el('button', { type: 'button', class: 'chip file__del', 'aria-label': `Remove ${f.name}`, onclick: () => remove(f) }, el('span', {}, 'Remove')));
    };
    const draw = () => list.replaceChildren(
      ...A.files.map((f) => row(f, `${size(f.size)}, uploaded`)),
      ...uploads.map((f) => row(f, f.error || `Uploading ${f.pct || 0}%`, !!f.error, f.retry)));
    const remove = (f) => {
      f.xhr?.abort();
      uploads = uploads.filter((x) => x !== f);
      if (f.id) fetch(`/api/${B.id}/${f.id}`, { method: 'DELETE' }).catch(() => {});
      A.files = A.files.filter((x) => x !== f);
      save();
      draw();
      pick.focus({ preventScroll: true });
    };
    const fail = (f, error, retry) => { f.error = error; f.retry = retry; f.xhr = null; draw(); };
    const start = (f) => {
      f.error = f.retry = null;
      f.pct = 0;
      const x = (f.xhr = new XMLHttpRequest());
      x.open('POST', `/api/${B.id}`);
      x.setRequestHeader('x-file-name', encodeURIComponent(f.name));
      x.upload.onprogress = (e) => { f.pct = Math.min(99, Math.round((e.loaded / e.total) * 100)); f.state.textContent = `Uploading ${f.pct}%`; };
      x.onload = () => {
        let r = {};
        try { r = JSON.parse(x.responseText); } catch {}
        if (x.status !== 200 || !r.url) return fail(f, WHY[x.status] || 'The upload didn’t work. Try again or paste a link below.', !WHY[x.status]);
        uploads = uploads.filter((u) => u !== f);
        A.files.push({ id: r.id, url: r.url, name: f.name, size: f.size });
        save();
        draw();
      };
      x.onerror = () => fail(f, 'The connection was lost. Try again or paste a link below.', true);
      draw();
      x.send(f.file);
    };
    const add = (picked) => picked.forEach((file) => {
      const f = { file, name: file.name, size: file.size };
      uploads.push(f);
      if (file.size > MAX) fail(f, WHY[413]);
      else if (!file.size) fail(f, WHY[400]);
      else start(f);
    });
    const pick = el('button', { type: 'button', class: 'btn btn--dark', onclick: () => input.click() }, el('span', {}, 'Choose files'));
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const over = (on) => (e) => { e.preventDefault(); drop.classList.toggle('is-over', on); };
    const drop = el('div', { class: 'drop', ondragover: over(true), ondragleave: over(false), ondrop: (e) => { over(false)(e); add([...e.dataTransfer.files]); } },
      pick, fine && el('span', {}, 'or drop them here'), input);
    draw();
    return [drop, list];
  }

  function question(q) {
    const plain = q.type === 'text' || q.type === 'area';
    const body = plain ? [field(q)] : q.type === 'scales' ? [scales(q)] : q.type === 'files' ? files() : picker(q, q.type === 'works' ? work : chip);
    const label = [q.label, q.required && el('span', { class: 'muted' }, ' (required)')];
    return el('div', { class: `q q--${q.type}`, role: !plain && 'group', 'aria-labelledby': !plain && `${q.id}-label`, 'aria-describedby': !plain && q.required && `${q.id}-err` },
      el(plain ? 'label' : 'p', { class: 'q__label', id: `${q.id}-label`, for: plain && q.id }, ...label),
      q.help && el('p', { class: 'q__help', id: `${q.id}-help` }, q.help),
      el('div', { class: 'q__body' }, ...body),
      q.required && el('p', { class: 'q__err', id: `${q.id}-err`, hidden: true }));
  }

  // ——— Ответы текстом: для письма и для копии ———
  function answer(q) {
    const v = A[q.id];
    if (q.type === 'files') return A.files.map((f) => `${f.name}: ${f.url}`).join('\n');
    if (q.type === 'scales')
      return q.pairs.filter(([a, b]) => `${a} / ${b}` in v).map(([a, b]) => {
        const n = v[`${a} / ${b}`];
        return `${a} ${[0, 1, 2, 3, 4].map((i) => (i === n ? '●' : '○')).join(' ')} ${b}`;
      }).join('\n');
    return Array.isArray(v) ? v.join(', ') : (v || '').trim();
  }
  const asText = () => B.sections.map((s) => `${s.title.toUpperCase()}\n\n${s.items.map((q) => `${q.label}\n${answer(q) || '(no answer)'}`).join('\n\n')}`).join('\n\n\n');

  // Для письма: только отвеченное, коротко
  const asMail = () => items.filter(answer).map((q) => `${q.label.toUpperCase()}\n${answer(q)}`).join('\n\n');
  // Для страницы ответов (/answers/): вопросы сохраняются вместе с ответами, чтобы поздние правки брифа ничего не сломали
  const snapshot = () => ({
    brand: A.name.trim(),
    client: B.client,
    sections: B.sections.map((s) => ({ title: s.title, facts: s.facts, items: s.items.map((q) => ({ type: q.type, label: q.label, value: value(q) })) })),
  });
  function value(q) {
    const v = A[q.id];
    if (q.type === 'files') return A.files.map(({ id, name, size }) => ({ id, name, size }));
    if (q.type === 'scales') return q.pairs.filter(([a, b]) => `${a} / ${b}` in v).map(([a, b]) => [a, b, v[`${a} / ${b}`]]);
    if (q.type === 'works') return q.options.filter((o) => (v || []).includes(o[1]));
    if (q.type === 'many') return v || [];
    return (v || '').trim();
  }

  const copyBtn = () => {
    const t = el('span', {}, 'Copy my answers');
    return el('button', { type: 'button', class: 'btn', onclick: async () => {
      try { await navigator.clipboard.writeText(asText()); t.textContent = 'Copied'; } catch { t.textContent = 'Couldn’t copy'; }
      setTimeout(() => (t.textContent = 'Copy my answers'), 1800);
    } }, t);
  };

  // ——— Отправка ———
  const status = el('div', { class: 'status', role: 'status' });
  const trap = el('input', { type: 'checkbox', class: 'trap', tabindex: '-1', 'aria-hidden': 'true' });
  const send = el('button', { type: 'submit', class: 'btn btn--dark' }, el('span', {}, 'Send brief'));
  const row = el('div', { class: 'end__row' }, send);
  const say = (bad, ...what) => { status.toggleAttribute('data-bad', bad); status.replaceChildren(...what); };

  async function submit(e) {
    e.preventDefault();
    if (send.disabled || trap.checked) return;
    const bad = items.filter((q) => q.required && !mark(q));
    if (bad.length) {
      const go = (q) => { const f = document.getElementById(q.id) || document.querySelector(`[aria-labelledby="${q.id}-label"] button`); f.scrollIntoView({ block: 'center' }); f.focus({ preventScroll: true }); };
      say(true, bad.length === 1 ? 'One answer is still needed:' : `${bad.length} answers are still needed:`, ...bad.map((q) => el('button', { type: 'button', onclick: () => go(q) }, q.label)));
      go(bad[0]);
      return;
    }
    if (uploads.some((f) => !f.error)) return say(true, 'Your files are still uploading. Please wait a moment and send again.');
    if (uploads.length) return say(true, 'Some files didn’t upload. Try them again or remove them, then send.');

    send.disabled = true;
    say(false, 'Sending…');
    try {
      // страница ответов; если не сохранилась — письмо всё равно уйдёт, просто без ссылки
      let link = '';
      try {
        const r = await fetch(`/api/${B.id}/answers`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(snapshot()) });
        if (r.ok) link = `OPEN THE BRIEF\n${(await r.json()).url}\n\n\n`;
      } catch {}
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: B.formKey, subject: `${B.subject}, ${A.name.trim()}`, from_name: 'Obrazur Brands brief', name: B.client, message: link + asMail() }),
      });
      const r = await res.json();
      if (!r.success) throw new Error(r.message);
      finish();
    } catch {
      say(true, `The brief wasn’t sent, but your answers are still here. Try again, or copy them and email me at ${B.email}.`);
      if (row.children.length === 1) row.append(copyBtn());
    } finally {
      send.disabled = false;
    }
  }

  function finish() {
    const h = el('h1', { class: 't-display', tabindex: '-1' }, B.done.title);
    main.replaceChildren(el('section', { class: 'done' },
      el('div', { class: 'done__a' }, h, el('p', { class: 't-body muted' }, B.done.text), copyBtn()),
      el('div', { class: 'done__b' }, el('h2', { class: 't-title' }, 'What happens next'), facts(B.done.steps))));
    try { localStorage.removeItem(KEY); } catch {}
    scrollTo(0, 0);
    h.focus({ preventScroll: true });
  }

  main.append(
    el('section', { class: 'head' }, el('h1', { class: 't-display' }, B.title), el('div', { class: 'head__text t-body' }, el('p', {}, B.intro), el('p', { class: 'muted' }, B.note))),
    el('form', { novalidate: true, onsubmit: submit },
      ...B.sections.map((s) => el('section', { class: 'sec' },
        el('div', { class: 'sec__side' }, el('h2', { class: 't-title' }, s.title), s.hint && el('p', { class: 'sec__hint t-body muted' }, s.hint)),
        el('div', { class: 'sec__main' }, s.facts && facts(s.facts), ...s.items.map(question)))),
      el('section', { class: 'end' }, el('div', { class: 'end__in' }, row, trap, status,
        el('p', { class: 'end__note muted' }, 'Your answers go to my inbox and are used only for this project. Answers and files are stored with Cloudflare and deleted after 180 days.')))));
  const growAll = () => document.querySelectorAll('textarea').forEach(grow);
  growAll();
  document.fonts?.ready.then(growAll);
  let w = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; growAll(); } });
  // Enter в коротком поле не отправляет весь бриф раньше времени
  main.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('input.input')) e.preventDefault(); });
  // файлы ещё грузятся — предупреждаем перед закрытием
  addEventListener('beforeunload', (e) => { if (uploads.some((f) => !f.error)) e.preventDefault(); });
})();
