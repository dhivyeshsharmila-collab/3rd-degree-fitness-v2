/* ═══════════════════════════════════════════════════════════════
   3rd DEGREE FITNESS — script.js
═══════════════════════════════════════════════════════════════ */

/* ── NAVBAR: scroll style + active link + hamburger ─────────── */
const navbar   = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');
const allNavLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
  toggleBackToTop();
  setActiveNavLink();
});

hamburger.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

// Close mobile nav on link click
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  });
});

function setActiveNavLink() {
  const sections = document.querySelectorAll('section[id]');
  let current = '';
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
  });
  allNavLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === '#' + current);
  });
}

/* ── SCROLL ANIMATIONS (IntersectionObserver) ───────────────── */
const observerOptions = { threshold: 0.12, rootMargin: '0px 0px -40px 0px' };

const scrollObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      scrollObserver.unobserve(entry.target);
    }
  });
}, observerOptions);

document.querySelectorAll('.fade-up, .slide-left, .slide-right').forEach(el => {
  scrollObserver.observe(el);
});

/* ── ANIMATED COUNTERS ──────────────────────────────────────── */
let countersStarted = false;

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !countersStarted) {
      countersStarted = true;
      document.querySelectorAll('.stat-num').forEach(el => {
        animateCounter(el, parseInt(el.dataset.target, 10));
      });
    }
  });
}, { threshold: 0.5 });

const statsEl = document.querySelector('.hero-stats');
if (statsEl) counterObserver.observe(statsEl);

function animateCounter(el, target) {
  const duration = 1800;
  const start    = performance.now();
  const update   = (time) => {
    const progress = Math.min((time - start) / duration, 1);
    const ease     = 1 - Math.pow(1 - progress, 3); // cubic ease-out
    el.textContent = Math.round(ease * target);
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

/* ── TESTIMONIAL SLIDER ─────────────────────────────────────── */
const track   = document.getElementById('testimonialTrack');
const slides  = track ? track.querySelectorAll('.testimonial-slide') : [];
const dotsContainer = document.getElementById('testiDots');
const prevBtn = document.getElementById('testiPrev');
const nextBtn = document.getElementById('testiNext');
let   current = 0;
let   autoTimer;

function buildDots() {
  if (!dotsContainer) return;
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'testi-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
    dot.addEventListener('click', () => goToSlide(i));
    dotsContainer.appendChild(dot);
  });
}

function goToSlide(n) {
  current = (n + slides.length) % slides.length;
  track.style.transform = `translateX(-${current * 100}%)`;
  document.querySelectorAll('.testi-dot').forEach((d, i) => {
    d.classList.toggle('active', i === current);
  });
}

function startAuto() { autoTimer = setInterval(() => goToSlide(current + 1), 5000); }
function resetAuto()  { clearInterval(autoTimer); startAuto(); }

if (slides.length) {
  buildDots();
  startAuto();
  prevBtn && prevBtn.addEventListener('click', () => { goToSlide(current - 1); resetAuto(); });
  nextBtn && nextBtn.addEventListener('click', () => { goToSlide(current + 1); resetAuto(); });

  // Touch/swipe support
  let startX = 0;
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend',   e => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) { goToSlide(diff > 0 ? current + 1 : current - 1); resetAuto(); }
  });
}

/* ── GALLERY FILTER ─────────────────────────────────────────── */
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelector('.filter-btn.active')?.classList.remove('active');
    btn.classList.add('active');

    const filter = btn.dataset.filter;
    document.querySelectorAll('.gallery-item').forEach(item => {
      const show = filter === 'all' || item.dataset.cat === filter;
      item.classList.toggle('hidden', !show);
    });
  });
});

/* ── BACK TO TOP ────────────────────────────────────────────── */
const backToTop = document.getElementById('backToTop');

function toggleBackToTop() {
  backToTop && backToTop.classList.toggle('visible', window.scrollY > 400);
}

backToTop && backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ── CONTACT FORM (client-side only — connect backend to send) ─ */
function handleFormSubmit() {
  const name    = document.getElementById('name').value.trim();
  const phone   = document.getElementById('phone').value.trim();
  const goal    = document.getElementById('goal').value;
  const msg     = document.getElementById('formMsg');

  if (!name || !phone) {
    msg.className = 'form-message error';
    msg.textContent = 'Please fill in your name and phone number.';
    return;
  }

  // Build a WhatsApp message and open it — simple, no backend needed
  const text = encodeURIComponent(
    `Hi 3rd Degree Fitness! My name is ${name}. Phone: ${phone}. Goal: ${goal || 'General Fitness'}.`
  );
  window.open(`https://wa.me/917200278586?text=${text}`, '_blank');

  msg.className = 'form-message success';
  msg.textContent = '✓ Opening WhatsApp. We will get back to you shortly!';

  // Reset
  document.getElementById('name').value    = '';
  document.getElementById('phone').value   = '';
  document.getElementById('email').value   = '';
  document.getElementById('goal').value    = '';
  document.getElementById('message').value = '';

  setTimeout(() => { msg.className = 'form-message'; msg.textContent = ''; }, 6000);
}

/* ── SMOOTH SCROLL for anchor links ────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = 80;
    window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
  });
});

/* ── KEYBOARD ACCESSIBILITY: close nav with Escape ─────────── */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && navLinks.classList.contains('open')) {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
});