/* JDTech Solutions – Shared JS */
'use strict';

/* ---- Hamburger Menu ---- */
const hamburger = document.querySelector('.hamburger');
const navLinks  = document.querySelector('.navbar__links');
if (hamburger && navLinks) {
  hamburger.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    hamburger.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', open);
  });
  document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
      navLinks.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', false);
    }
  });
}

/* ---- Active Nav Link ---- */
const currentPage = window.location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.navbar__links a').forEach(link => {
  const href = link.getAttribute('href').split('/').pop();
  if (href === currentPage) link.classList.add('active');
});

/* ---- Theme Toggle ---- */
const themeToggle = document.getElementById('theme-toggle');
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  if (themeToggle) {
    themeToggle.setAttribute('aria-pressed', theme === 'dark');
    themeToggle.innerHTML = theme === 'dark'
      ? '<i class="fas fa-sun" aria-hidden="true"></i>'
      : '<i class="fas fa-moon" aria-hidden="true"></i>';
  }
  localStorage.setItem('tm_theme', theme);
}
function toggleTheme() {
  applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
}
const savedTheme = localStorage.getItem('tm_theme');
const preferredTheme = savedTheme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
if (themeToggle) {
  themeToggle.addEventListener('click', toggleTheme);
}
applyTheme(preferredTheme);

/* ---- Text to Speech ---- */
function speakMainPage() {
  const pageElement = document.getElementById('main-content');
  if (!pageElement || !window.speechSynthesis) {
    showToast('Text-to-speech is unavailable in this browser.');
    return;
  }

  const text = pageElement.innerText.replace(/\s+/g, ' ').trim();
  if (!text) {
    showToast('There is no page text to read aloud.');
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = 1;
  utterance.pitch = 1;
  window.speechSynthesis.speak(utterance);
  showToast('Reading page content aloud.');
}
window.speakMainPage = speakMainPage;
const ttsBtn = document.getElementById('tts-btn');
if (ttsBtn) ttsBtn.addEventListener('click', speakMainPage);

/* ---- Cart counter (localStorage) ---- */
function getCart() {
  try { return JSON.parse(localStorage.getItem('tm_cart') || '[]'); } catch { return []; }
}
function saveCart(cart) {
  try { localStorage.setItem('tm_cart', JSON.stringify(cart)); } catch {}
}
function updateBadge() {
  const badge = document.getElementById('cart-badge');
  if (!badge) return;
  const count = getCart().reduce((s, i) => s + (i.qty||1), 0);
  badge.textContent = count;
  badge.style.display = count ? 'flex' : 'none';
}
updateBadge();

function addToCart(id, name, price, img) {
  const cart = getCart();
  const existing = cart.find(i => i.id === id);
  if (existing) { existing.qty = (existing.qty||1) + 1; }
  else { cart.push({ id, name, price, img, qty: 1 }); }
  saveCart(cart);
  updateBadge();
  showToast(`${name} added to cart!`);
}
window.addToCart = addToCart;

/* ---- Toast ---- */
function showToast(msg) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role','status'); t.setAttribute('aria-live','polite'); document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}
window.showToast = showToast;

/* ---- On-page text search ---- */
function initPageSearch(inputId, btnId, scopeSelector) {
  const input = document.getElementById(inputId);
  const btn   = document.getElementById(btnId);
  const scope = document.querySelector(scopeSelector || '#search-scope');
  if (!input || !scope) return;

  function doSearch() {
    // Remove previous highlights
    scope.querySelectorAll('.highlight-match').forEach(el => {
      el.outerHTML = el.textContent;
    });
    const query = input.value.trim();
    if (!query) return;
    const re = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    function walk(node) {
      if (node.nodeType === 3) {
        const txt = node.textContent;
        if (re.test(txt)) {
          const span = document.createElement('span');
          span.innerHTML = txt.replace(re, '<mark class="highlight-match">$1</mark>');
          node.parentNode.replaceChild(span, node);
        }
      } else if (node.nodeType === 1 && !['SCRIPT','STYLE','MARK','INPUT','BUTTON'].includes(node.tagName)) {
        Array.from(node.childNodes).forEach(walk);
      }
    }
    walk(scope);
    const first = scope.querySelector('.highlight-match');
    if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  btn.addEventListener('click', doSearch);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') doSearch(); });
}
window.initPageSearch = initPageSearch;

/* ---- Quantity controls ---- */
document.addEventListener('click', (e) => {
  if (e.target.matches('.qty-btn[data-dir]')) {
    const dir = e.target.dataset.dir;
    const el  = e.target.parentElement.querySelector('.qty-val');
    let val = parseInt(el.textContent);
    if (dir === '+') val++;
    else if (dir === '-' && val > 1) val--;
    el.textContent = val;
  }
});

/* ---- Number Animation for Stats ---- */
function animateNumber(element, target, duration = 2000) {
  const startValue = 0;
  const startTime = Date.now();
  
  function update() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Easing function for smooth animation
    const easeOutQuad = 1 - (1 - progress) * (1 - progress);
    const currentValue = Math.floor(startValue + (target - startValue) * easeOutQuad);
    
    element.textContent = currentValue.toLocaleString();
    
    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      element.textContent = target.toLocaleString();
    }
  }
  
  update();
}

function initStatsAnimation() {
  const stats = document.querySelectorAll('.stat__number');
  
  // Intersection Observer to trigger animation when stats come into view
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Remove animation class to reset
        entry.target.classList.remove('animated');
        
        // Trigger reflow to restart animation
        void entry.target.offsetWidth;
        
        entry.target.classList.add('animated');
        
        // Parse the target number from text (e.g., "8K+" -> 8000)
        const text = entry.target.textContent;
        let target = 0;
        
        if (text.includes('K')) {
          target = parseInt(text) * 1000;
        } else if (text.includes('M')) {
          target = parseInt(text) * 1000000;
        } else {
          target = parseInt(text);
        }
        
        animateNumber(entry.target, target, 2000);
      }
    });
  }, { threshold: 0.5 });
  
  stats.forEach(stat => observer.observe(stat));
}

// Initialize stats animation when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initStatsAnimation);
} else {
  initStatsAnimation();
}
