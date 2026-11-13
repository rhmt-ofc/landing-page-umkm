// 0. Dark / Light Mode Switcher with localStorage persistence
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
    const nextTheme = currentTheme === 'light' ? 'dark' : 'light';
    applyTheme(nextTheme);
  });
}

// 1. Sticky Navbar background
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 30) navbar.classList.add('scrolled');
  else navbar.classList.remove('scrolled');
});

// 2. Mobile menu toggle
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => {
    const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', !expanded);
    navLinks.classList.toggle('active');
  });
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      navLinks.classList.remove('active');
    });
  });
}

// 3. Hero Multi-Device Auto-Slider & Touch/Mouse Swipe
const heroDesktopSlides = document.querySelectorAll('.hero-desktop-slide');
const heroMobileSlides = document.querySelectorAll('.hero-mobile-slide');
const heroSlideDots = document.querySelectorAll('.hero-slide-dot');
const heroStage = document.querySelector('.hero-device-stage');
let heroCurrent = 0;
let heroTimer = null;

function goToHeroSlide(idx) {
  if (heroDesktopSlides.length <= 1) return;
  heroDesktopSlides.forEach(el => el.classList.remove('active'));
  heroMobileSlides.forEach(el => el.classList.remove('active'));
  heroSlideDots.forEach(d => d.classList.remove('active'));

  heroCurrent = (idx + heroDesktopSlides.length) % heroDesktopSlides.length;
  if (heroDesktopSlides[heroCurrent]) {
    heroDesktopSlides[heroCurrent].classList.add('active');
  }
  if (heroMobileSlides[heroCurrent]) heroMobileSlides[heroCurrent].classList.add('active');
  if (heroSlideDots[heroCurrent]) heroSlideDots[heroCurrent].classList.add('active');
}

function resetHeroAutoSlide() {
  if (heroTimer) clearInterval(heroTimer);
  if (heroDesktopSlides.length > 1) {
    heroTimer = setInterval(() => goToHeroSlide(heroCurrent + 1), 3800);
  }
}

if (heroDesktopSlides.length > 1) {
  resetHeroAutoSlide();
  heroSlideDots.forEach(dot => {
    dot.addEventListener('click', () => {
      goToHeroSlide(parseInt(dot.getAttribute('data-slide-idx'), 10));
      resetHeroAutoSlide();
    });
  });

  // Swipe / Drag support on hero preview frame
  if (heroStage) {
    let touchStartX = 0;
    let touchEndX = 0;
    heroStage.style.cursor = 'grab';

    heroStage.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    heroStage.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      handleHeroSwipe();
    }, { passive: true });

    heroStage.addEventListener('mousedown', (e) => {
      touchStartX = e.screenX;
      heroStage.style.cursor = 'grabbing';
    });

    heroStage.addEventListener('mouseup', (e) => {
      touchEndX = e.screenX;
      heroStage.style.cursor = 'grab';
      handleHeroSwipe();
    });

    function handleHeroSwipe() {
      const diff = touchEndX - touchStartX;
      if (Math.abs(diff) > 40) {
        if (diff < 0) {
          // Swipe left -> next slide
          goToHeroSlide(heroCurrent + 1);
        } else {
          // Swipe right -> prev slide
          goToHeroSlide(heroCurrent - 1);
        }
        resetHeroAutoSlide();
      }
    }
  }
}

// 4. Dynamic Tabs for "Apa Saja yang kami kerjakan"
document.querySelectorAll('.service-tab-btn').forEach(btn => {
  btn.addEventListener('click', function() {
    const srvId = this.getAttribute('data-service-id');
    document.querySelectorAll('.service-tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.service-tab-content').forEach(c => c.classList.remove('active'));
    this.classList.add('active');
    const panel = document.getElementById('service-panel-' + srvId);
    if (panel) panel.classList.add('active');
  });
});

// 5. Portfolio Slider Pagination + Category Filter + Modal Pop-up
const portCards = Array.from(document.querySelectorAll('.portfolio-card'));
const portFilterBtns = document.querySelectorAll('.portfolio-filter-btn');
const portDotsBox = document.getElementById('portfolioDots');
const portPrevBtn = document.getElementById('portPrevBtn');
const portNextBtn = document.getElementById('portNextBtn');
let currentPortFilter = 'website';
let currentPortPage = 0;

function getPerView() {
  if (window.innerWidth <= 768) return 1;
  if (window.innerWidth <= 1024) return 2;
  return 3;
}

function renderPortfolioSlider() {
  const perView = getPerView();
  const filtered = portCards.filter(c => currentPortFilter === 'all' || c.getAttribute('data-category') === currentPortFilter);
  const totalPages = Math.max(1, Math.ceil(filtered.length / perView));
  if (currentPortPage >= totalPages) currentPortPage = 0;

  portCards.forEach(c => c.classList.add('is-hidden-slide'));
  const start = currentPortPage * perView;
  const visible = filtered.slice(start, start + perView);
  visible.forEach(c => c.classList.remove('is-hidden-slide'));

  // Render pagination dots
  if (portDotsBox) {
    portDotsBox.innerHTML = '';
    for (let i = 0; i < totalPages; i++) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'carousel-dot' + (i === currentPortPage ? ' active' : '');
      dot.setAttribute('aria-label', 'Halaman Portofolio ' + (i + 1));
      dot.addEventListener('click', () => {
        currentPortPage = i;
        renderPortfolioSlider();
      });
      portDotsBox.appendChild(dot);
    }
  }
}

portFilterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    portFilterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentPortFilter = btn.getAttribute('data-filter');
    currentPortPage = 0;
    renderPortfolioSlider();
  });
});

if (portPrevBtn) {
  portPrevBtn.addEventListener('click', () => {
    const perView = getPerView();
    const filtered = portCards.filter(c => currentPortFilter === 'all' || c.getAttribute('data-category') === currentPortFilter);
    const totalPages = Math.max(1, Math.ceil(filtered.length / perView));
    currentPortPage = (currentPortPage - 1 + totalPages) % totalPages;
    renderPortfolioSlider();
  });
}
if (portNextBtn) {
  portNextBtn.addEventListener('click', () => {
    const perView = getPerView();
    const filtered = portCards.filter(c => currentPortFilter === 'all' || c.getAttribute('data-category') === currentPortFilter);
    const totalPages = Math.max(1, Math.ceil(filtered.length / perView));
    currentPortPage = (currentPortPage + 1) % totalPages;
    renderPortfolioSlider();
  });
}
window.addEventListener('resize', renderPortfolioSlider);
renderPortfolioSlider();

// Portfolio Pop-up Modal
const modalOverlay = document.getElementById('portfolioModalOverlay');
const modalClose = document.getElementById('portModalClose');
const modalCancel = document.getElementById('portModalCancel');
const modalImg = document.getElementById('portModalImg');
const modalTitle = document.getElementById('portModalTitle');
const modalDesc = document.getElementById('portModalDesc');
const modalTags = document.getElementById('portModalTags');
const modalLink = document.getElementById('portModalLink');

function closePortfolioModal() {
  if (modalOverlay) modalOverlay.classList.remove('open');
}

document.querySelectorAll('.open-portfolio-modal').forEach(btn => {
  btn.addEventListener('click', () => {
    modalTitle.textContent = btn.getAttribute('data-title') || '';
    modalDesc.textContent = btn.getAttribute('data-desc') || '';
    modalImg.src = btn.getAttribute('data-image') || '';
    const url = btn.getAttribute('data-url') || '#';
    if (url && url !== '#') {
      modalLink.href = url;
      modalLink.style.display = 'inline-flex';
    } else {
      modalLink.style.display = 'none';
    }
    const tagsStr = btn.getAttribute('data-tags') || '';
    modalTags.innerHTML = '';
    tagsStr.split(',').forEach(t => {
      if (t.trim()) {
        const span = document.createElement('span');
        span.className = 'portfolio-modal-tag';
        span.textContent = t.trim();
        modalTags.appendChild(span);
      }
    });
    modalOverlay.classList.add('open');
  });
});

if (modalClose) modalClose.addEventListener('click', closePortfolioModal);
if (modalCancel) modalCancel.addEventListener('click', closePortfolioModal);
if (modalOverlay) {
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closePortfolioModal();
  });
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closePortfolioModal();
});

// 6. Interactive 3-Tab Showcase Switcher
const showcaseTabBtns = document.querySelectorAll('.showcase-tab-btn');
const showcasePanels = document.querySelectorAll('.showcase-tab-panel');
const showcaseCaptionBar = document.getElementById('showcaseCaptionBar');

showcaseTabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const id = btn.getAttribute('data-showcase-tab');
    showcaseTabBtns.forEach(b => b.classList.remove('active'));
    showcasePanels.forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    const panel = document.getElementById('showcase-panel-' + id);
    if (panel) panel.classList.add('active');
    if (showcaseCaptionBar) showcaseCaptionBar.textContent = btn.getAttribute('data-caption') || '';
  });
});

// 7. "Apa yang Anda Dapatkan" 3-Tab Filter + Conditional "Lihat Semua Fitur" Button
const featCatBtns = document.querySelectorAll('.features-cat-btn');
const featCatPanels = document.querySelectorAll('.feat-cat-panel');
const featSeeMoreWrap = document.getElementById('featuresSeeMoreBtnWrap');

featCatBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const targetCat = btn.getAttribute('data-feat-cat');
    const isFirst = btn.getAttribute('data-is-first') === '1';

    featCatBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    featCatPanels.forEach(panel => {
      panel.style.display = panel.getAttribute('data-feat-panel') === targetCat ? 'grid' : 'none';
    });

    if (featSeeMoreWrap) {
      featSeeMoreWrap.style.display = isFirst ? 'block' : 'none';
    }
  });
});

// 8. Pricing category filters (Default active: website)
const pricingButtons = document.querySelectorAll('.pricing-filter-btn');
const pricingCards = document.querySelectorAll('.pricing-card');

function applyPricingFilter(cat) {
  pricingCards.forEach(card => {
    const cardCat = (card.getAttribute('data-category') || '').toLowerCase();
    if (cat === 'all' || cardCat === cat) {
      card.style.display = 'flex';
    } else {
      card.style.display = 'none';
    }
  });
}

pricingButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    pricingButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const cat = btn.getAttribute('data-category');
    applyPricingFilter(cat);
  });
});

// Run initial filter on load (website)
applyPricingFilter('website');

// 9. FAQ Accordion
document.querySelectorAll('.faq-question').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.parentElement;
    const answer = item.querySelector('.faq-answer');
    const isOpen = btn.getAttribute('aria-expanded') === 'true';

    document.querySelectorAll('.faq-item').forEach(other => {
      if (other !== item) {
        other.classList.remove('active');
        other.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
        other.querySelector('.faq-answer').style.maxHeight = null;
      }
    });

    if (isOpen) {
      item.classList.remove('active');
      btn.setAttribute('aria-expanded', 'false');
      answer.style.maxHeight = null;
    } else {
      item.classList.add('active');
      btn.setAttribute('aria-expanded', 'true');
      answer.style.maxHeight = answer.scrollHeight + 'px';
    }
  });
});

// 10. Reviews Category Filter + Public Review Submission Modal
const reviewFilterBtns = document.querySelectorAll('.review-filter-btn');
const reviewCards = document.querySelectorAll('.review-card');

reviewFilterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    reviewFilterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const cat = (btn.getAttribute('data-review-cat') || 'all').toLowerCase();
    reviewCards.forEach(card => {
      const cardCat = (card.getAttribute('data-review-category') || '').toLowerCase();
      card.style.display = (cat === 'all' || cardCat === cat) ? 'flex' : 'none';
    });
  });
});

const reviewModalOverlay = document.getElementById('reviewModalOverlay');
const openReviewModalBtn = document.getElementById('openReviewModalBtn');
const reviewModalClose = document.getElementById('reviewModalClose');
const reviewModalCancel = document.getElementById('reviewModalCancel');
const publicReviewForm = document.getElementById('publicReviewForm');
const starPickBtns = document.querySelectorAll('.star-pick-btn');
const rvRatingInput = document.getElementById('rvRatingInput');
const starPickLabel = document.getElementById('starPickLabel');
const reviewFormFeedback = document.getElementById('reviewFormFeedback');

const starLabels = {
  1: '1/5 Kurang Puas',
  2: '2/5 Cukup',
  3: '3/5 Baik',
  4: '4/5 Puas',
  5: '5/5 Sangat Puas',
};

function closeReviewModal() {
  if (reviewModalOverlay) reviewModalOverlay.classList.remove('open');
}

if (openReviewModalBtn && reviewModalOverlay) {
  openReviewModalBtn.addEventListener('click', () => {
    reviewModalOverlay.classList.add('open');
  });
}
if (reviewModalClose) reviewModalClose.addEventListener('click', closeReviewModal);
if (reviewModalCancel) reviewModalCancel.addEventListener('click', closeReviewModal);
if (reviewModalOverlay) {
  reviewModalOverlay.addEventListener('click', (e) => {
    if (e.target === reviewModalOverlay) closeReviewModal();
  });
}

starPickBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const val = parseInt(btn.getAttribute('data-star'), 10) || 5;
    if (rvRatingInput) rvRatingInput.value = String(val);
    if (starPickLabel) starPickLabel.textContent = starLabels[val] || '5/5 Sangat Puas';
    starPickBtns.forEach(b => {
      const bVal = parseInt(b.getAttribute('data-star'), 10) || 0;
      b.classList.toggle('active', bVal <= val);
    });
  });
});

if (publicReviewForm) {
  publicReviewForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = document.getElementById('reviewSubmitBtn');
    if (submitBtn) submitBtn.disabled = true;
    if (reviewFormFeedback) {
      reviewFormFeedback.style.display = 'none';
      reviewFormFeedback.className = 'review-form-feedback';
    }

    const payload = {
      client_name: document.getElementById('rvClientName')?.value || '',
      store_name: document.getElementById('rvStoreName')?.value || '',
      category: document.getElementById('rvCategory')?.value || 'Website',
      rating: parseInt(rvRatingInput?.value || '5', 10),
      comment: document.getElementById('rvComment')?.value || '',
    };

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        if (reviewFormFeedback) {
          reviewFormFeedback.textContent = data.message || 'Ulasan berhasil dikirim!';
          reviewFormFeedback.classList.add('ok');
          reviewFormFeedback.style.display = 'block';
        }
        setTimeout(() => {
          window.location.reload();
        }, 900);
      } else {
        throw new Error(data.error || 'Gagal mengirim ulasan.');
      }
    } catch (err) {
      if (reviewFormFeedback) {
        reviewFormFeedback.textContent = err.message || 'Gagal mengirim ulasan.';
        reviewFormFeedback.classList.add('err');
        reviewFormFeedback.style.display = 'block';
      }
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}
