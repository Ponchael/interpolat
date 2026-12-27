const STORAGE_KEY = 'theme';

function isDarkActive() {
  return document.documentElement.getAttribute('data-theme') === 'dark';
}

function readStoredTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'dark' || saved === 'light' ? saved : null;
  } catch {
    return null;
  }
}

function saveTheme(theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage may be unavailable in restricted contexts.
  }
}

function syncButtonState(btn) {
  const dark = isDarkActive();
  const nextLabel = dark
    ? btn.dataset.labelLight || 'Switch to light mode'
    : btn.dataset.labelDark || 'Switch to dark mode';

  btn.setAttribute('aria-pressed', String(dark));
  btn.setAttribute('aria-label', nextLabel);
  btn.title = nextLabel;
}

function applyTheme(theme, btn) {
  if (theme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
  if (btn) {
    syncButtonState(btn);
  }
  window.dispatchEvent(
    new CustomEvent('interpolat:themechange', { detail: { theme } })
  );
}

export function initThemeToggle() {
  const btn = document.getElementById('btn-theme-toggle');
  if (!btn) return;

  syncButtonState(btn);

  btn.addEventListener('click', () => {
    const nextTheme = isDarkActive() ? 'light' : 'dark';
    saveTheme(nextTheme);
    applyTheme(nextTheme, btn);
  });

  if (typeof window.matchMedia === 'function') {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemChange = (event) => {
      if (readStoredTheme() !== null) return;
      applyTheme(event.matches ? 'dark' : 'light', btn);
    };
    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', handleSystemChange);
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initThemeToggle);
} else {
  initThemeToggle();
}
