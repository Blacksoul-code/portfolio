const root = document.documentElement;

/* Theme: saved choice, else system preference */
const themeToggle = document.getElementById('themeToggle');
const store = {
  get: () => { try { return localStorage.getItem('theme'); } catch { return null; } },
  set: (v) => { try { localStorage.setItem('theme', v); } catch {} },
};
const applyTheme = (theme) => {
  root.dataset.theme = theme;
  themeToggle.innerHTML = `<i class="ri-${theme === 'light' ? 'moon' : 'sun'}-line"></i>`;
  themeToggle.setAttribute('aria-label', `Switch to ${theme === 'light' ? 'dark' : 'light'} theme`);
};
applyTheme(store.get() || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));
themeToggle.addEventListener('click', () => {
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  applyTheme(next);
  store.set(next);
});

/* Mobile menu */
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');
const setMenu = (open) => {
  navMenu.classList.toggle('open', open);
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
};
navToggle.addEventListener('click', () => setMenu(!navMenu.classList.contains('open')));
navMenu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });

/* Active nav link */
const links = [...document.querySelectorAll('.nav__link')];
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    links.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === `#${entry.target.id}`));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach((s) => observer.observe(s));

/* Footer year */
document.getElementById('year').textContent = new Date().getFullYear();

/* Copy email */
const copyBtn = document.getElementById('copyEmail');
copyBtn.addEventListener('click', async () => {
  const label = copyBtn.querySelector('span');
  try {
    await navigator.clipboard.writeText(copyBtn.dataset.email);
    label.textContent = 'Email copied';
  } catch {
    label.textContent = copyBtn.dataset.email;
  }
  setTimeout(() => { label.textContent = 'Copy email'; }, 1800);
});

/* Contact form: opens the visitor's email app with the message filled in */
const form = document.getElementById('contactForm');
const note = document.getElementById('formNote');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(form));
  const subject = encodeURIComponent(`${d.type} project from ${d.name}`);
  const body = encodeURIComponent(`${d.message}\n\n${d.name}\n${d.email}`);
  location.href = `mailto:${form.dataset.to}?subject=${subject}&body=${body}`;
  note.textContent = 'Your email app should open with the message ready to send.';
});

/* Spotlight and scroll reveal */
document.querySelectorAll('.project, .steps li, .stack div, .form').forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('in');
    revealObserver.unobserve(entry.target);
  });
}, { threshold: 0.12 });

document.querySelectorAll('.section__title, .project, .stack div, .steps li, .about__image, .about__text > *, .contact > div > *, .form').forEach((el, i) => {
  el.classList.add('reveal');
  el.style.animationDelay = `${(i % 4) * 80}ms`;
  revealObserver.observe(el);
});
