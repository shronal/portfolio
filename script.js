// ── NAV: border on scroll
const nav = document.getElementById('nav');
const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 10);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ── MOBILE MENU
const burger = document.getElementById('navBurger');
const overlay = document.getElementById('navOverlay');
function setMenu(open) {
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  overlay.classList.toggle('open', open);
  document.body.style.overflow = open ? 'hidden' : '';
}
burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
overlay.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));

// ── SMOOTH SCROLL with fixed-nav offset
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    const top = id === '#home' ? 0 : target.getBoundingClientRect().top + window.scrollY - (nav.offsetHeight - 1);
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

// ── ACTIVE NAV LINK
const navLinks = document.querySelectorAll('.nav-links a');
const sectionObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('section[id]').forEach(s => sectionObs.observe(s));

// ── SCROLL REVEAL
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('on');
      revealObs.unobserve(e.target);
    }
  });
}, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.r').forEach(el => revealObs.observe(el));

// ── FEATURED PROJECT CAROUSEL (auto-swipes right every 2.5s)
(() => {
  const root = document.getElementById('featureCarousel');
  if (!root) return;
  const slides = [...root.querySelectorAll('.feature-slide')];
  const dots = [...root.querySelectorAll('.feature-dot')];
  const nowEl = document.getElementById('featureNow');
  let current = 0;

  function setFocusable(slide, on) {
    slide.setAttribute('aria-hidden', String(!on));
    slide.querySelectorAll('a, button, [role="button"]').forEach(el => el.tabIndex = on ? 0 : -1);
  }

  function go(next) {
    if (next === current) return;
    const prev = slides[current];
    prev.classList.remove('is-active');
    prev.classList.add('is-leaving');
    setFocusable(prev, false);
    setTimeout(() => prev.classList.remove('is-leaving'), 900);

    slides[next].classList.remove('is-leaving');
    slides[next].classList.add('is-active');
    setFocusable(slides[next], true);

    dots.forEach((d, i) => {
      d.classList.remove('is-active');
      d.setAttribute('aria-selected', String(i === next));
    });
    void dots[next].offsetWidth; // restart the fill animation
    dots[next].classList.add('is-active');

    current = next;
    nowEl.textContent = String(next + 1).padStart(2, '0');
  }

  // the active dot's fill animation doubles as the timer
  dots.forEach((d, i) => {
    d.addEventListener('animationend', () => go((current + 1) % slides.length));
    d.addEventListener('click', () => go(i));
  });

  // pause on hover / keyboard focus / when off-screen
  let hover = false, focus = false, visible = true;
  const sync = () => root.classList.toggle('paused', hover || focus || !visible);
  root.addEventListener('mouseenter', () => { hover = true; sync(); });
  root.addEventListener('mouseleave', () => { hover = false; sync(); });
  root.addEventListener('focusin', () => { focus = true; sync(); });
  root.addEventListener('focusout', e => { focus = root.contains(e.relatedTarget); sync(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(root);
})();

// ── KEYBOARD support for div[role=button]
document.querySelectorAll('[role="button"][tabindex]').forEach(el => {
  el.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); }
  });
});

// ── CONTACT FORM → opens the visitor's email app
document.getElementById('contactForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target.elements;
  const name = f.name.value.trim();
  const org = f.org.value.trim();
  const subject = `Portfolio enquiry from ${name}${org ? ' (' + org + ')' : ''}`;
  const body = `${f.message.value.trim()}\n\n— ${name}\n${f.email.value.trim()}${org ? '\n' + org : ''}`;
  window.location.href =
    `mailto:shronalduwal999@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

// ── CERT MODAL
function openCert(type, title, issuer, date, iconClass, desc, imgSrc) {
  const imgWrap = document.getElementById('modal-img-wrap');
  const imgEl = document.getElementById('modal-cert-img');
  const pdfEl = document.getElementById('modal-cert-pdf');

  document.getElementById('modal-icon').className = iconClass;
  document.getElementById('modal-type').textContent = type;
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-issuer').textContent = issuer;
  document.getElementById('modal-date').textContent = date;
  document.getElementById('modal-desc').textContent = desc;

  const isPdf = imgSrc && imgSrc.toLowerCase().endsWith('.pdf');

  if (imgSrc && isPdf) {
    imgEl.style.display = 'none';
    imgEl.removeAttribute('src');
    pdfEl.style.display = 'block';
    pdfEl.src = imgSrc;
    pdfEl.dataset.full = imgSrc;
    imgWrap.classList.add('visible');
  } else if (imgSrc) {
    pdfEl.style.display = 'none';
    pdfEl.removeAttribute('src');
    imgEl.style.display = 'block';
    imgEl.onerror = () => imgWrap.classList.remove('visible');
    imgEl.onload = () => imgWrap.classList.add('visible');
    imgEl.src = imgSrc;
    imgEl.dataset.full = imgSrc;
  } else {
    imgWrap.classList.remove('visible');
    imgEl.removeAttribute('src');
    pdfEl.removeAttribute('src');
  }

  document.getElementById('certModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeCert() {
  document.getElementById('certModal').classList.remove('open');
  document.body.style.overflow = '';
}

// ── LIGHTBOX
function openLightbox(elId) {
  const src = document.getElementById(elId || 'modal-cert-img').dataset.full;
  if (!src) return;
  document.getElementById('lightbox-img').src = src;
  document.getElementById('certLightbox').classList.add('open');
}
function closeLightbox() {
  document.getElementById('certLightbox').classList.remove('open');
}

// ── PROJECT MODAL (video demo or screenshot gallery)
let galleryImages = [];
let galleryIndex = 0;

function openProject(type, title, desc, tech, github, media) {
  const wrap = document.getElementById('proj-media-wrap');
  const videoEl = document.getElementById('proj-video');
  const imgEl = document.getElementById('proj-image');
  const galleryCtrls = document.getElementById('proj-gallery-controls');
  const ghLink = document.getElementById('proj-github');

  document.getElementById('proj-title').textContent = title;
  document.getElementById('proj-desc').textContent = desc;
  document.getElementById('proj-tech').innerHTML = tech.map(t => `<span class="tech-tag">${t}</span>`).join('');
  ghLink.style.display = github ? 'inline-block' : 'none';
  if (github) ghLink.href = github;

  videoEl.pause();
  videoEl.removeAttribute('src');
  videoEl.style.display = 'none';
  imgEl.style.display = 'none';
  galleryCtrls.style.display = 'none';
  wrap.classList.remove('visible');

  if (type === 'video') {
    videoEl.src = media;
    videoEl.style.display = 'block';
    wrap.classList.add('visible');
  } else if (type === 'gallery') {
    galleryImages = media;
    galleryIndex = 0;
    imgEl.style.display = 'block';
    updateGalleryImage();
    if (galleryImages.length > 1) galleryCtrls.style.display = 'block';
    wrap.classList.add('visible');
  }

  document.getElementById('projModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function updateGalleryImage() {
  const imgEl = document.getElementById('proj-image');
  imgEl.src = galleryImages[galleryIndex];
  imgEl.dataset.full = galleryImages[galleryIndex];
  document.getElementById('proj-gallery-counter').textContent = (galleryIndex + 1) + ' / ' + galleryImages.length;
}

function galleryNav(dir, e) {
  if (e) e.stopPropagation();
  if (!galleryImages.length) return;
  galleryIndex = (galleryIndex + dir + galleryImages.length) % galleryImages.length;
  updateGalleryImage();
}

function closeProject() {
  document.getElementById('projModal').classList.remove('open');
  document.getElementById('proj-video').pause();
  document.body.style.overflow = '';
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (document.getElementById('certLightbox').classList.contains('open')) { closeLightbox(); return; }
    closeCert(); closeProject(); setMenu(false);
  }
  if (document.getElementById('projModal').classList.contains('open')) {
    if (e.key === 'ArrowRight') galleryNav(1);
    if (e.key === 'ArrowLeft') galleryNav(-1);
  }
});

// ── PREVENT RIGHT-CLICK & DEV TOOLS SHORTCUTS (kept from the previous version)
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('keydown', e => {
  if (e.key === 'F12') e.preventDefault();
  if (e.ctrlKey && (e.key === 'u' || e.key === 'U')) e.preventDefault();
  if (e.ctrlKey && e.shiftKey && ['I', 'i', 'J', 'j', 'C', 'c'].includes(e.key)) e.preventDefault();
  if (e.ctrlKey && (e.key === 's' || e.key === 'S')) e.preventDefault();
});
