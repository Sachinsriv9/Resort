/**
 * Arya Lawn — Core Site JavaScript
 * Handles:
 *  - Centralized business configuration (no fabricated phone/WhatsApp/email)
 *  - Sticky navigation state & active link indication
 *  - Accessible mobile navigation drawer
 *  - Smooth progressive page transitions (bfcache-safe)
 *  - IntersectionObserver scroll reveals (respects reduced motion)
 *  - Honest WhatsApp enquiry modal when official number isn't configured
 */

(function () {
  'use strict';

  /**
   * Single source of truth for Arya Lawn contact settings.
   * Leave unconfirmed values empty ('') until officially provided by management.
   * Never place API keys, passwords, or private tokens here.
   */
  const ARYA_CONFIG = Object.freeze({
    businessName: "Arya Lawn — The Arya's Banquet & Resort",
    address:
      'Near Indian Oil Petrol Pump, 7th Km Stone, Shahjahanpur–Lucknow Road (NH-30), Nariyawal, Bareilly, Uttar Pradesh 243123',
    googleProfileUrl: 'https://share.google/TgWEU5OBb1GTa5ekr',
    googleMapsUrl:
      "https://www.google.com/maps/search/?api=1&query=The+Arya%27s+Banquet+and+Resort+Nariyawal+Bareilly+243123",
    // Set official digits only when confirmed, e.g. '919XXXXXXXXX'
    whatsappNumber: '',
    phoneDisplay: '',
    phoneHref: '',
    email: '',
    // Set ONLY a verified HTTPS backend/form endpoint when ready.
    // Leave empty ('') to show honest fallback instructions.
    formEndpoint: ''
  });

  window.ARYA_CONFIG = ARYA_CONFIG;

  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -----------------------------------------------------------------------
     Page Ready Transition (bfcache-safe)
     ----------------------------------------------------------------------- */
  function revealPage() {
    document.body.classList.remove('page-leaving');
    document.body.classList.add('page-ready');
  }

  window.addEventListener('pageshow', function () {
    revealPage();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', revealPage);
  } else {
    revealPage();
  }

  /* -----------------------------------------------------------------------
     Sticky Header Scroll State
     ----------------------------------------------------------------------- */
  function initHeader() {
    const header = document.getElementById('site-header');
    if (!header) return;

    const hasHero = header.classList.contains('site-header--hero');
    const updateScrollState = function () {
      if (!hasHero || window.scrollY > 40) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    };

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
  }

  /* -----------------------------------------------------------------------
     Mobile Navigation Drawer
     ----------------------------------------------------------------------- */
  function initMobileMenu() {
    const toggle = document.getElementById('nav-toggle');
    const menu = document.getElementById('mobile-menu');
    if (!toggle || !menu) return;

    let isOpen = false;

    function setMenuOpen(nextState) {
      isOpen = Boolean(nextState);
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute(
        'aria-label',
        isOpen ? 'Close navigation menu' : 'Open navigation menu'
      );
      menu.classList.toggle('is-open', isOpen);
      menu.setAttribute('aria-hidden', String(!isOpen));
      document.body.classList.toggle('no-scroll', isOpen);

      if (isOpen) {
        const firstLink = menu.querySelector('a');
        if (firstLink) firstLink.focus();
      } else {
        toggle.focus();
      }
    }

    toggle.addEventListener('click', function () {
      setMenuOpen(!isOpen);
    });

    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        if (isOpen) setMenuOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && isOpen) {
        setMenuOpen(false);
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 920 && isOpen) {
        setMenuOpen(false);
      }
    });
  }

  /* -----------------------------------------------------------------------
     Scroll Reveal Observer
     ----------------------------------------------------------------------- */
  function initScrollReveals() {
    const elements = document.querySelectorAll('.reveal');
    if (!elements.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      elements.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    elements.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* -----------------------------------------------------------------------
     Smooth Page Transitions for Internal HTML Navigation
     ----------------------------------------------------------------------- */
  function initPageTransitions() {
    if (prefersReducedMotion) return;

    document.querySelectorAll('a[href]').forEach(function (link) {
      const href = link.getAttribute('href');
      if (!href) return;
      if (
        href.startsWith('#') ||
        href.startsWith('http://') ||
        href.startsWith('https://') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        link.hasAttribute('target') ||
        link.hasAttribute('download')
      ) {
        return;
      }

      // Only fade-transition page switches (not same-page hash jumps)
      if (!href.includes('.html')) return;

      const currentFile = window.location.pathname.split('/').pop() || 'index.html';
      const targetFile = href.split('#')[0].split('?')[0];
      if (targetFile === currentFile) return;

      link.addEventListener('click', function (event) {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
          return;
        }
        event.preventDefault();
        document.body.classList.add('page-leaving');
        window.setTimeout(function () {
          window.location.href = href;
        }, 210);
      });
    });
  }

  /* -----------------------------------------------------------------------
     WhatsApp Trigger (Honest Behavior — Never Opens a Fake Number)
     ----------------------------------------------------------------------- */
  function buildStatusModal() {
    let modal = document.getElementById('status-modal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'status-modal';
    modal.className = 'status-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'status-modal-title');
    modal.setAttribute('aria-hidden', 'true');

    const card = document.createElement('div');
    card.className = 'status-modal-card';

    const title = document.createElement('h2');
    title.id = 'status-modal-title';
    title.className = 'status-modal-title';

    const text = document.createElement('p');
    text.id = 'status-modal-text';
    text.className = 'status-modal-text';

    const actions = document.createElement('div');
    actions.className = 'status-modal-actions';

    const profileLink = document.createElement('a');
    profileLink.className = 'btn btn--primary btn--sm';
    profileLink.href = ARYA_CONFIG.googleProfileUrl;
    profileLink.target = '_blank';
    profileLink.rel = 'noopener noreferrer';
    profileLink.textContent = 'Open Google Profile';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn btn--outline btn--sm';
    closeBtn.textContent = 'Close';
    closeBtn.addEventListener('click', closeStatusModal);

    actions.appendChild(profileLink);
    actions.appendChild(closeBtn);

    card.appendChild(title);
    card.appendChild(text);
    card.appendChild(actions);
    modal.appendChild(card);

    modal.addEventListener('click', function (event) {
      if (event.target === modal) closeStatusModal();
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && modal.classList.contains('is-open')) {
        closeStatusModal();
      }
    });

    document.body.appendChild(modal);
    return modal;
  }

  let lastFocusedBeforeModal = null;

  function openStatusModal(heading, message) {
    const modal = buildStatusModal();
    const titleEl = document.getElementById('status-modal-title');
    const textEl = document.getElementById('status-modal-text');
    if (titleEl) titleEl.textContent = heading;
    if (textEl) textEl.textContent = message;

    lastFocusedBeforeModal = document.activeElement;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');

    const closeBtn = modal.querySelector('button');
    if (closeBtn) closeBtn.focus();
  }

  function closeStatusModal() {
    const modal = document.getElementById('status-modal');
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
      lastFocusedBeforeModal.focus();
    }
  }

  window.aryaOpenStatusModal = openStatusModal;

  function initWhatsAppButtons() {
    const buttons = document.querySelectorAll('[data-whatsapp-trigger]');
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function (event) {
        const message =
          btn.getAttribute('data-whatsapp-message') ||
          'Hello Arya Lawn, I would like to enquire about hosting an event.';
        const cleanedDigits = ARYA_CONFIG.whatsappNumber.replace(/\D/g, '');

        if (cleanedDigits.length >= 10) {
          event.preventDefault();
          const url =
            'https://wa.me/' +
            encodeURIComponent(cleanedDigits) +
            '?text=' +
            encodeURIComponent(message);
          window.open(url, '_blank', 'noopener,noreferrer');
          return;
        }

        event.preventDefault();
        openStatusModal(
          'WhatsApp Number Pending Confirmation',
          'To avoid linking to an unverified number, direct WhatsApp enquiries are paused until Arya Lawn confirms its official number. Please open Arya Lawn on Google Business Profile for the latest contact details and directions.'
        );
      });
    });
  }

  /* -----------------------------------------------------------------------
     Populate Current Year Safely
     ----------------------------------------------------------------------- */
  function initYear() {
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  /* -----------------------------------------------------------------------
     Optional Verbatim Google Reviews Renderer
     Add genuine positive reviews copied directly from Google below.
     If empty, the static highlight cards in index.html stay visible.
     Example entry:
     {
       author: 'Reviewer Name',
       photoUrl: 'https://lh3.googleusercontent.com/...', // optional
       rating: 5,
       date: '2 months ago',
       text: 'Exact positive review text copied from Google.'
     }
     ----------------------------------------------------------------------- */
  const GOOGLE_REVIEWS = [];

  function initGoogleReviews() {
    const grid = document.getElementById('google-reviews-grid');
    if (!grid || !GOOGLE_REVIEWS.length) return;

    while (grid.firstChild) {
      grid.removeChild(grid.firstChild);
    }

    GOOGLE_REVIEWS.forEach(function (rev) {
      if (!rev || !rev.author || !rev.text) return;
      const rating = Math.max(1, Math.min(5, Number(rev.rating) || 5));

      const card = document.createElement('article');
      card.className = 'g-review-card';

      const head = document.createElement('div');
      head.className = 'g-review-head';

      if (rev.photoUrl && String(rev.photoUrl).startsWith('https://')) {
        const avatar = document.createElement('img');
        avatar.className = 'g-avatar';
        avatar.src = rev.photoUrl;
        avatar.alt = rev.author;
        avatar.loading = 'lazy';
        avatar.referrerPolicy = 'no-referrer';
        head.appendChild(avatar);
      } else {
        const avatar = document.createElement('span');
        avatar.className = 'g-avatar';
        avatar.setAttribute('aria-hidden', 'true');
        avatar.textContent = String(rev.author).trim().charAt(0).toUpperCase();
        head.appendChild(avatar);
      }

      const meta = document.createElement('div');
      meta.className = 'g-reviewer-meta';

      const nameEl = document.createElement('h3');
      nameEl.className = 'g-reviewer-name';
      nameEl.textContent = rev.author;

      const subEl = document.createElement('p');
      subEl.className = 'g-reviewer-sub';
      subEl.textContent = rev.date ? rev.date + ' · Google Review' : 'Google Review';

      meta.appendChild(nameEl);
      meta.appendChild(subEl);

      const stars = document.createElement('span');
      stars.className = 'g-stars g-stars--sm';
      stars.setAttribute('aria-label', rating + ' out of 5 stars');
      stars.textContent = '★'.repeat(rating) + '☆'.repeat(5 - rating);

      head.appendChild(meta);
      head.appendChild(stars);

      const body = document.createElement('p');
      body.className = 'g-review-body';
      body.textContent = '“' + rev.text + '”';

      const foot = document.createElement('div');
      foot.className = 'g-review-foot';

      const src = document.createElement('span');
      src.textContent = 'Posted on Google';

      const link = document.createElement('a');
      link.href = ARYA_CONFIG.googleProfileUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'Verify →';

      foot.appendChild(src);
      foot.appendChild(link);

      card.appendChild(head);
      card.appendChild(body);
      card.appendChild(foot);
      grid.appendChild(card);
    });
  }

  /* -----------------------------------------------------------------------
     Initialize All Modules
     ----------------------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', function () {
    initHeader();
    initMobileMenu();
    initScrollReveals();
    initPageTransitions();
    initWhatsAppButtons();
    initGoogleReviews();
    initYear();
  });
})();
