const all = (s, r = document) => [...r.querySelectorAll(s)];

// A copy of the Dark/Light switch follows once the one at the top has scrolled away
const first = document.querySelector('.switch');
if (first) {
  const copy = first.cloneNode(true);
  copy.classList.add('float');
  document.body.insertBefore(copy, document.getElementById('zoom'));
  new IntersectionObserver(([x]) => copy.classList.toggle('on', !x.isIntersecting && x.boundingClientRect.top < 100), { rootMargin: '-70px 0px 0px' }).observe(first);
}

// Light or dark pictures, remembered between pages
function setMode(mode) {
  all('img[data-dark]').forEach(i => {
    i.src = i.dataset[mode];
    if (i.dataset.altDark) i.alt = mode === 'light' ? i.dataset.altLight : i.dataset.altDark;
    const link = i.closest('a[data-zoom]');
    if (link) link.href = i.dataset[mode];
  });
  all('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
  all('[data-show]').forEach(s => { s.hidden = s.dataset.show !== mode; });
  try { localStorage.setItem('pictures', mode); } catch {}
}
all('[data-mode]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
let saved; try { saved = localStorage.getItem('pictures'); } catch {}
if (saved === 'light') setMode('light');

// Larger pictures
const zoom = document.getElementById('zoom');
all('a[data-zoom]').forEach(a => a.addEventListener('click', ev => {
  if (ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
  ev.preventDefault();
  const img = zoom.querySelector('img');
  img.src = a.href; img.alt = zoom.querySelector('p').textContent = a.querySelector('img').alt;
  zoom.showModal();
}));
zoom.addEventListener('click', () => zoom.close());

// Features menu closes on Escape or a click elsewhere
const menu = document.querySelector('.menu');
document.addEventListener('click', ev => { if (!menu.contains(ev.target)) menu.open = false; });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });

// Find a feature
const find = document.getElementById('find');
if (find) find.addEventListener('input', () => {
  const words = find.value.toLowerCase().replace(/'/g, '’').split(/\s+/).filter(Boolean);
  let any = false;
  all('.flist').forEach(g => {
    const name = g.querySelector('h2').textContent.toLowerCase();
    let shown = 0;
    all('.item', g).forEach(i => {
      const text = name + ' ' + i.textContent.toLowerCase();
      i.hidden = !words.every(w => text.includes(w));
      if (!i.hidden) shown++;
    });
    g.hidden = !shown; any ||= shown > 0;
  });
  document.querySelector('.none').hidden = any;
});
