// AFRICA WILD — Asosiy JavaScript

// Dark / Light Mode
function initTheme() {
  const saved = localStorage.getItem('aw_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
}
function toggleTheme() {
  const cur = document.documentElement.getAttribute('data-theme');
  const next = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('aw_theme', next);
  updateThemeIcon();
}
function updateThemeIcon() {
  const btn = document.getElementById('themeBtn');
  if (!btn) return;
  const cur = document.documentElement.getAttribute('data-theme');
  btn.textContent = cur === 'dark' ? '☀️' : '🌙';
}

// Toast
function showToast(msg) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// Scroll reveal
function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

// Header scroll effect
function initHeaderScroll() {
  const header = document.querySelector('.header');
  if (!header) return;
  window.addEventListener('scroll', () => {
    if (window.scrollY > 30) {
      header.style.boxShadow = '0 4px 20px rgba(0,0,0,0.3)';
    } else {
      header.style.boxShadow = 'none';
    }
  });
}

// Mobile menu
function initMobileMenu() {
  const toggle = document.getElementById('menuToggle');
  const links = document.querySelector('.nav-links');
  if (!toggle || !links) return;
  toggle.addEventListener('click', () => {
    links.classList.toggle('open');
  });
}

// Favorites count
function updateFavCount() {
  const favs = JSON.parse(localStorage.getItem('aw_favorites') || '[]');
  document.querySelectorAll('.fav-count').forEach(el => {
    el.textContent = favs.length;
    el.style.display = favs.length ? 'inline-block' : 'none';
  });
}

// Sahifa yuklanganda
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  updateThemeIcon();
  initReveal();
  initHeaderScroll();
  initMobileMenu();
  updateFavCount();
  applyTranslations();

  const themeBtn = document.getElementById('themeBtn');
  if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

  const langSelect = document.getElementById('langSelect');
  if (langSelect) {
    langSelect.value = currentLang;
    langSelect.addEventListener('change', (e) => setLanguage(e.target.value));
  }
});