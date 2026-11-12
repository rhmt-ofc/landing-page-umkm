// Dark / Light Mode Switcher with localStorage persistence
const themeToggleBtn = document.getElementById('themeToggleBtn');
const themeToggleIcon = document.getElementById('themeToggleIcon');

function applyTheme(theme) {
  if (theme === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
    if (themeToggleIcon) {
      themeToggleIcon.classList.remove('fa-moon');
      themeToggleIcon.classList.add('fa-sun');
    }
  } else {
    document.documentElement.removeAttribute('data-theme');
    if (themeToggleIcon) {
      themeToggleIcon.classList.remove('fa-sun');
      themeToggleIcon.classList.add('fa-moon');
    }
  }
  try { localStorage.setItem('umkm_theme', theme); } catch (e) {}
}

// Initialize icon based on already set data-theme attribute
const initialTheme = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
applyTheme(initialTheme);

if (themeToggleBtn) {
  themeToggleBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    applyTheme(currentTheme === 'light' ? 'dark' : 'light');
  });
}

// Smooth scrolling for category pills
document.querySelectorAll('.cat-pill-link').forEach(link => {
  link.addEventListener('click', function(e) {
    document.querySelectorAll('.cat-pill-link').forEach(l => l.classList.remove('active'));
    this.classList.add('active');
  });
});

// Mobile menu toggle
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => {
    const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', !expanded);
    navLinks.classList.toggle('active');
  });
}
