/* ============================================================
   B&M SERRURERIE — SCRIPT.JS
   Vanilla JS : scroll, carousel, menu, animations
   ============================================================ */

'use strict';

/* ─── UTILITAIRES ────────────────────────────────────────── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ─── DOM REFS ───────────────────────────────────────────── */
const header       = $('#header');
const hamburger    = $('#hamburger');
const mobileNav    = $('#mobileNav');
const mobileLinks  = $$('.mobile-nav__link');
const scrollTopBtn = $('#scrollTop');
const carouselTrack = $('#carouselTrack');
const dotsContainer = $('#carouselDots');
const prevBtn      = $('#prevBtn');
const nextBtn      = $('#nextBtn');


/* ═══════════════════════════════════════════════════════════
   1. HEADER — SCROLL SHADOW
═══════════════════════════════════════════════════════════ */
function onScroll() {
  const scrolled = window.scrollY > 24;
  header.classList.toggle('scrolled', scrolled);
  scrollTopBtn.classList.toggle('visible', window.scrollY > 400);
}
window.addEventListener('scroll', onScroll, { passive: true });


/* ═══════════════════════════════════════════════════════════
   2. HAMBURGER MENU
═══════════════════════════════════════════════════════════ */
function toggleMenu(open) {
  const isOpen = typeof open === 'boolean' ? open : !mobileNav.classList.contains('open');
  hamburger.classList.toggle('open', isOpen);
  mobileNav.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', String(isOpen));
  document.body.style.overflow = isOpen ? 'hidden' : '';
}

hamburger.addEventListener('click', () => toggleMenu());

mobileLinks.forEach(link => {
  link.addEventListener('click', () => toggleMenu(false));
});

// Close on outside click
document.addEventListener('click', (e) => {
  if (mobileNav.classList.contains('open') &&
      !mobileNav.contains(e.target) &&
      !hamburger.contains(e.target)) {
    toggleMenu(false);
  }
});

// Close on ESC
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') toggleMenu(false);
});


/* ═══════════════════════════════════════════════════════════
   3. SMOOTH SCROLL + ACTIVE NAV LINK
═══════════════════════════════════════════════════════════ */
$$('a[href^="#"]').forEach(link => {
  link.addEventListener('click', (e) => {
    const target = $(link.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = header.offsetHeight + 12;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

// Active link highlighting via IntersectionObserver
const sections = $$('section[id]');
const navLinks  = $$('.nav__link');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => {
        const href = link.getAttribute('href').slice(1);
        link.classList.toggle('active', href === entry.target.id);
      });
    }
  });
}, { rootMargin: `-${header.offsetHeight + 40}px 0px -55% 0px`, threshold: 0 });

sections.forEach(s => sectionObserver.observe(s));


/* ═══════════════════════════════════════════════════════════
   4. SCROLL-TO-TOP BUTTON
═══════════════════════════════════════════════════════════ */
scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});


/* ═══════════════════════════════════════════════════════════
   5. FADE-IN-UP ANIMATION via IntersectionObserver
═══════════════════════════════════════════════════════════ */
const fadeObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.animationPlayState = 'running';
      fadeObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

function initFadeAnimations() {
  $$('.fade-in-up').forEach((el, i) => {
    // If no delay class, stagger based on position among siblings
    el.style.animationPlayState = 'paused';

    // Check if it's already in viewport (above the fold)
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) {
      el.style.animationPlayState = 'running';
    } else {
      fadeObserver.observe(el);
    }
  });
}
initFadeAnimations();


/* ═══════════════════════════════════════════════════════════
   6. CAROUSEL — REVIEWS
═══════════════════════════════════════════════════════════ */
(function initCarousel() {
  if (!carouselTrack) return;

  const cards = $$('.review-card', carouselTrack);
  if (cards.length === 0) return;

  let currentIndex = 0;
  let autoTimer = null;
  let isDragging = false;
  let startX = 0;
  let currentTranslate = 0;
  let prevTranslate = 0;

  // How many cards visible at once
  function getVisible() {
    if (window.innerWidth <= 768) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  }

  function getCardWidth() {
    const visible = getVisible();
    const gap = 20;
    const trackWidth = carouselTrack.parentElement.offsetWidth;
    return (trackWidth - gap * (visible - 1)) / visible;
  }

  function getTotalSlides() {
    return Math.max(0, cards.length - getVisible());
  }

  // Build dots
  function buildDots() {
    dotsContainer.innerHTML = '';
    const total = getTotalSlides() + 1;
    for (let i = 0; i < total; i++) {
      const dot = document.createElement('button');
      dot.className = 'dot' + (i === currentIndex ? ' active' : '');
      dot.setAttribute('aria-label', `Avis ${i + 1}`);
      dot.addEventListener('click', () => goTo(i));
      dotsContainer.appendChild(dot);
    }
  }

  function updateDots() {
    $$('.dot', dotsContainer).forEach((dot, i) => {
      dot.classList.toggle('active', i === currentIndex);
    });
  }

  function goTo(index) {
    const maxIndex = getTotalSlides();
    currentIndex = Math.max(0, Math.min(index, maxIndex));
    const cardWidth = getCardWidth();
    const gap = 20;
    const offset = currentIndex * (cardWidth + gap);
    carouselTrack.style.transform = `translateX(-${offset}px)`;
    updateDots();
  }

  function next() {
    const maxIndex = getTotalSlides();
    goTo(currentIndex < maxIndex ? currentIndex + 1 : 0);
  }

  function prev() {
    const maxIndex = getTotalSlides();
    goTo(currentIndex > 0 ? currentIndex - 1 : maxIndex);
  }

  // Set card widths
  function setCardWidths() {
    const w = getCardWidth();
    cards.forEach(card => {
      card.style.flex = `0 0 ${w}px`;
    });
  }

  // Init
  function init() {
    setCardWidths();
    buildDots();
    goTo(0);
    startAuto();
  }

  // Auto scroll
  function startAuto() {
    stopAuto();
    autoTimer = setInterval(next, 4500);
  }
  function stopAuto() {
    clearInterval(autoTimer);
  }

  prevBtn.addEventListener('click', () => { stopAuto(); prev(); startAuto(); });
  nextBtn.addEventListener('click', () => { stopAuto(); next(); startAuto(); });

  carouselTrack.addEventListener('mouseenter', stopAuto);
  carouselTrack.addEventListener('mouseleave', startAuto);

  // Touch / Drag
  function getEventX(e) {
    return e.touches ? e.touches[0].clientX : e.clientX;
  }

  function onDragStart(e) {
    isDragging = true;
    startX = getEventX(e);
    const cardWidth = getCardWidth();
    prevTranslate = -currentIndex * (cardWidth + 20);
    currentTranslate = prevTranslate;
    carouselTrack.style.transition = 'none';
    stopAuto();
  }

  function onDragMove(e) {
    if (!isDragging) return;
    const diff = getEventX(e) - startX;
    currentTranslate = prevTranslate + diff;
    carouselTrack.style.transform = `translateX(${currentTranslate}px)`;
  }

  function onDragEnd() {
    if (!isDragging) return;
    isDragging = false;
    carouselTrack.style.transition = '';
    const diff = currentTranslate - prevTranslate;
    const threshold = getCardWidth() * 0.25;
    if (diff < -threshold) {
      next();
    } else if (diff > threshold) {
      prev();
    } else {
      goTo(currentIndex); // snap back
    }
    startAuto();
  }

  // Mouse events
  carouselTrack.addEventListener('mousedown', onDragStart);
  window.addEventListener('mousemove', onDragMove);
  window.addEventListener('mouseup', onDragEnd);

  // Touch events
  carouselTrack.addEventListener('touchstart', onDragStart, { passive: true });
  carouselTrack.addEventListener('touchmove', onDragMove, { passive: true });
  carouselTrack.addEventListener('touchend', onDragEnd);

  // Prevent click on drag
  carouselTrack.addEventListener('dragstart', e => e.preventDefault());

  // Resize
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      setCardWidths();
      buildDots();
      goTo(Math.min(currentIndex, getTotalSlides()));
    }, 200);
  });

  init();
})();


/* ═══════════════════════════════════════════════════════════
   7. LOGO — SHOW FALLBACK IF IMAGE FAILS
═══════════════════════════════════════════════════════════ */
const logoImg = $('.logo-img');
const logoFallback = $('.logo-fallback');
if (logoImg && logoFallback) {
  logoImg.addEventListener('error', () => {
    logoImg.style.display = 'none';
    logoFallback.style.display = 'flex';
  });
  // If already broken (cached)
  if (logoImg.complete && logoImg.naturalWidth === 0) {
    logoImg.dispatchEvent(new Event('error'));
  }
}


/* ═══════════════════════════════════════════════════════════
   8. SERVICE CARD — STAGGER FADE ON SCROLL
═══════════════════════════════════════════════════════════ */
const serviceCards = $$('.service-card');
const cardObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }, i * 80);
      cardObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

serviceCards.forEach(card => {
  card.style.opacity = '0';
  card.style.transform = 'translateY(20px)';
  card.style.transition = 'opacity .5s ease, transform .5s ease, box-shadow .22s ease, border-color .22s ease';
  cardObserver.observe(card);
});


/* ═══════════════════════════════════════════════════════════
   9. CHIPS — STAGGER ENTRANCE
═══════════════════════════════════════════════════════════ */
const chips = $$('.chip');
const chipObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      chips.forEach((chip, i) => {
        setTimeout(() => {
          chip.style.opacity = '1';
          chip.style.transform = 'scale(1)';
        }, i * 40);
      });
      chipObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });

if (chips.length > 0) {
  chips.forEach(chip => {
    chip.style.opacity = '0';
    chip.style.transform = 'scale(0.9)';
    chip.style.transition = 'opacity .35s ease, transform .35s ease, background .22s ease, color .22s ease, border-color .22s ease';
  });
  chipObserver.observe(chips[0].closest('.chips') || chips[0]);
}


/* ═══════════════════════════════════════════════════════════
   10. PHONE NUMBER — CLICK TRACKING (optional analytics hook)
═══════════════════════════════════════════════════════════ */
$$('a[href^="tel"]').forEach(link => {
  link.addEventListener('click', () => {
    // Hook for analytics: e.g. gtag('event', 'call_click', {...})
    console.log('[B&M Serrurerie] Call initiated from:', link.closest('section')?.id || 'unknown');
  });
});


/* ═══════════════════════════════════════════════════════════
   11. PREFERS REDUCED MOTION — DISABLE ANIMATIONS
═══════════════════════════════════════════════════════════ */
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  $$('.fade-in-up').forEach(el => {
    el.style.animation = 'none';
    el.style.opacity = '1';
    el.style.transform = 'none';
  });
  serviceCards.forEach(card => {
    card.style.opacity = '1';
    card.style.transform = 'none';
    card.style.transition = 'box-shadow .22s ease, border-color .22s ease';
  });
  chips.forEach(chip => {
    chip.style.opacity = '1';
    chip.style.transform = 'none';
  });
}