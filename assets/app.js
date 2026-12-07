/* Theme persistence + scroll reveal. No dependencies, no trackers. */
(() => {
  const root = document.documentElement;
  const toggle = document.getElementById('theme-toggle');
  const label = toggle.querySelector('.theme-label');
  const STORAGE_KEY = 'sy-theme';

  const apply = (theme) => {
    root.dataset.theme = theme;
    const light = theme === 'light';
    toggle.setAttribute('aria-pressed', String(light));
    toggle.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
    label.textContent = light ? 'Light' : 'Dark';
  };

  let saved = null;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch {
    /* storage can be blocked; fall back to the system preference */
  }
  const prefersLight = window.matchMedia?.('(prefers-color-scheme: light)').matches;
  apply(saved ?? (prefersLight ? 'light' : 'dark'));

  toggle.addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    apply(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* non-fatal */
    }
  });

  const reveals = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.08 },
  );
  reveals.forEach((el) => observer.observe(el));
})();

/* Scroll progress indicator */
(() => {
  const bar = document.createElement('div');
  bar.id = 'scroll-progress';
  bar.style.cssText = 'position:fixed;top:0;left:0;height:3px;width:0;background:linear-gradient(90deg,#6c63ff,#00d4ff);z-index:9999;transition:width .1s;';
  document.body.appendChild(bar);
  const update = () => {
    const h = document.documentElement;
    const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
    bar.style.width = pct + '%';
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
})();

/* Back to top */
(() => {
  const btn = document.createElement('button');
  btn.textContent = '↑';
  btn.setAttribute('aria-label', 'Back to top');
  btn.style.cssText = 'position:fixed;bottom:24px;right:24px;width:40px;height:40px;border-radius:50%;border:none;background:#6c63ff;color:#fff;font-size:18px;cursor:pointer;opacity:0;transition:opacity .2s;z-index:9998;';
  document.body.appendChild(btn);
  window.addEventListener('scroll', () => { btn.style.opacity = window.scrollY > 400 ? '1' : '0'; }, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();
