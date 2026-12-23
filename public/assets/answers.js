// Страница с ответами клиента. Адрес приходит в письме: /answers/#<бриф>/<номер>
(() => {
  const root = document.documentElement;
  const main = document.getElementById('answers');
  const el = (tag, props = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) k === 'onclick' ? n.addEventListener('click', v) : v != null && n.setAttribute(k, v);
    n.append(...kids.filter((k) => k != null && k !== false));
    return n;
  };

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

  const note = (title, text) => main.replaceChildren(el('section', { class: 'lost' }, el('h1', { class: 't-display' }, title), el('p', { class: 't-body muted' }, text)));
  const size = (n) => (n < 1048576 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1048576).toFixed(1)} MB`);
  // ссылки в ответах нажимаются
  const text = (s) => el('p', { class: 'a__text t-body' }, ...s.split(/(https?:\/\/[^\s]+)/).map((x, i) => (i % 2 ? el('a', { href: x, target: '_blank', rel: 'noopener noreferrer' }, x) : x)));

  const show = {
    many: (v) => el('div', { class: 'chips' }, ...v.map((x) => el('span', { class: 'chip chip--still' }, el('span', {}, x)))),
    scales: (v) => el('div', { class: 'scales' }, ...v.map(([a, b, n]) => {
      const track = el('div', { class: 'scale__track', 'data-v': n, style: `--v:${Number(n)}`, role: 'img', 'aria-label': `${n + 1} of 5, from ${a} to ${b}` }, el('span', { class: 'scale__pill' }));
      for (let i = 0; i < 5; i++) track.append(el('span', { class: `scale__opt${i === n ? ' is-on' : ''}` }, el('i')));
      return el('div', { class: 'scale' }, el('div', { class: 'scale__ends' }, el('span', { class: n > 2 ? 'muted' : null }, a), el('span', { class: n < 2 ? 'muted' : null }, b)), track);
    })),
    works: (v) => el('div', { class: 'works' }, ...v.map(([slug, name, mood]) => el('div', {},
      el('span', { class: 'work__pic' }, el('img', { src: `/assets/works/${encodeURIComponent(slug)}.webp`, alt: '' })), el('span', { class: 'work__name' }, name), el('span', { class: 'work__mood' }, mood)))),
    files: (v, brief) => {
      const url = (f) => `/api/${brief}/${encodeURIComponent(f.id)}`;
      const pics = v.filter((f) => /\.(png|jpe?g|webp|gif)$/i.test(f.name));
      const card = (f) => el('a', { href: url(f), target: '_blank', rel: 'noopener' }, el('span', { class: 'work__pic' }, el('img', { src: url(f), alt: '' })), el('span', { class: 'work__name file__name' }, f.name), el('span', { class: 'work__mood' }, size(f.size)));
      const row = (f) => el('a', { class: 'file', href: url(f) }, el('span', { class: 'file__name' }, f.name), el('span', { class: 'file__state' }, size(f.size)), el('span', { class: 'chip file__del' }, el('span', {}, 'Download')));
      const rest = v.filter((f) => !pics.includes(f));
      return el('div', { class: 'a__files' }, pics.length && el('div', { class: 'works' }, ...pics.map(card)), rest.length && el('div', { class: 'files' }, ...rest.map(row)));
    },
  };

  const side = (title) => el('div', { class: 'sec__side' }, el('h2', { class: 't-title' }, title));
  function render(d, brief) {
    const empty = [];
    const parts = d.sections.map((s) => {
      const has = s.items.filter((q) => (q.value?.length ? true : (empty.push(q.label), false)));
      return has.length && el('section', { class: 'sec' }, side(s.title), el('div', { class: 'sec__main' }, s.facts && el('dl', { class: 'facts' }, ...s.facts.map(([a, b]) => el('div', {}, el('dt', {}, a), el('dd', {}, b)))), ...has.map((q) =>
        el('div', { class: 'a' }, el('h3', { class: 'a__label muted' }, q.label), show[q.type] ? show[q.type](q.value, brief) : text(q.value)))));
    });
    const date = new Date(d.sent).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    document.title = `${d.brand} brief, ${date}`; // это же имя получит PDF
    main.replaceChildren(
      el('section', { class: 'head' }, el('h1', { class: 't-display' }, d.brand), el('div', { class: 'head__text t-body' }, el('p', {}, `Brand brief from ${d.client}`), el('p', { class: 'muted' }, `Received ${date}`),
        el('button', { type: 'button', class: 'btn btn--dark noprint', onclick: () => print() }, el('span', {}, 'Save as PDF')))),
      ...parts.filter(Boolean),
      ...(empty.length ? [el('section', { class: 'sec' }, side('Left unanswered'), el('ul', { class: 'sec__main a__empty' }, ...empty.map((x) => el('li', {}, x))))] : []));
  }

  async function load() {
    const [brief, id] = location.hash.slice(1).split('/');
    if (!/^[\w-]+$/.test(brief || '') || !/^[0-9a-f-]{36}$/.test(id || '')) return note('Nothing here', 'Open this page with the link from the email.');
    try {
      const res = await fetch(`/api/${brief}/answers/${id}`);
      if (res.status === 404) return note('Nothing here', 'These answers were deleted after 180 days. The email still has a copy.');
      if (!res.ok) throw 0;
      render(await res.json(), brief);
    } catch {
      note('Couldn’t load the answers', 'Check your connection and refresh the page.');
    }
  }
  addEventListener('hashchange', load);
  load();
})();
