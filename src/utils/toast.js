/**
 * toast.js
 * Uygulama genelinde kullanılan toast bildirim sistemi
 */

let timer = null;

export function showToast(message, type = 'default') {
  const el = document.getElementById('toast');
  if (!el) return;

  el.textContent = message;
  el.className = `toast toast--${type} toast--show`;

  clearTimeout(timer);
  timer = setTimeout(() => {
    el.classList.remove('toast--show');
  }, 2800);
}
