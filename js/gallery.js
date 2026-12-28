/**
 * Arya Lawn — Gallery Filtering & Accessible Lightbox
 * Supports:
 *  - Smooth category filtering (All, Venue, Lawn, Weddings, Decorations, Events, Videos)
 *  - Keyboard-accessible lightbox (Escape, ArrowLeft, ArrowRight)
 *  - Touch swipe navigation on mobile devices
 *  - Safe DOM updates (textContent only, no innerHTML with untrusted data)
 */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const galleryGrid = document.getElementById('gallery-grid');
    const filterButtons = document.querySelectorAll('.filter-btn');
    let cards = Array.from(document.querySelectorAll('.gallery-card'));
    const emptyState = document.getElementById('gallery-empty');
    const videoSection = document.getElementById('gallery-videos');

    /**
     * Optional: Add verified direct HTTPS image URLs (for example from your
     * Google Business Profile / authorized cloud storage) to display images
     * directly inside the gallery without storing large copies on the server.
     *
     * Example entry:
     * {
     *   url: 'https://lh3.googleusercontent.com/...',
     *   title: 'Main Entrance Gate',
     *   category: 'venue', // venue | lawn | weddings | decorations | events
     *   alt: 'Arya Lawn entrance gate in Nariyawal, Bareilly',
     *   wide: false
     * }
     */
    const EXTERNAL_GALLERY_PHOTOS = [];

    function appendExternalPhotos() {
      if (!galleryGrid || !EXTERNAL_GALLERY_PHOTOS.length) return;

      EXTERNAL_GALLERY_PHOTOS.forEach(function (item) {
        if (!item || typeof item.url !== 'string' || !item.url.startsWith('https://')) {
          return;
        }
        const safeCategory = String(item.category || 'venue')
          .toLowerCase()
          .replace(/[^a-z\s]/g, '')
          .trim() || 'venue';
        const displayCategory =
          safeCategory.split(/\s+/)[0].charAt(0).toUpperCase() +
          safeCategory.split(/\s+/)[0].slice(1);

        const article = document.createElement('article');
        article.className = 'gallery-card' + (item.wide ? ' is-wide' : '');
        article.setAttribute('data-category', safeCategory);

        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'gallery-card-trigger';
        trigger.setAttribute(
          'aria-label',
          'Open full-screen view: ' + String(item.title || 'Arya Lawn photo')
        );

        const frame = document.createElement('div');
        frame.className = 'media-frame';

        const img = document.createElement('img');
        img.src = item.url;
        img.setAttribute('data-full-src', item.url);
        img.alt = String(item.alt || item.title || 'Arya Lawn venue photo');
        img.loading = 'lazy';
        img.decoding = 'async';
        img.referrerPolicy = 'no-referrer';

        const caption = document.createElement('div');
        caption.className = 'gallery-card-caption';

        const titleEl = document.createElement('h2');
        titleEl.className = 'gallery-card-title';
        titleEl.textContent = String(item.title || 'Arya Lawn');

        const catEl = document.createElement('span');
        catEl.className = 'gallery-card-cat';
        catEl.textContent = displayCategory;

        frame.appendChild(img);
        caption.appendChild(titleEl);
        caption.appendChild(catEl);
        trigger.appendChild(frame);
        trigger.appendChild(caption);
        article.appendChild(trigger);
        galleryGrid.appendChild(article);
      });

      cards = Array.from(galleryGrid.querySelectorAll('.gallery-card'));
    }

    appendExternalPhotos();

    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-image');
    const lightboxTitle = document.getElementById('lightbox-title');
    const lightboxMeta = document.getElementById('lightbox-meta');
    const lightboxClose = document.getElementById('lightbox-close');
    const lightboxPrev = document.getElementById('lightbox-prev');
    const lightboxNext = document.getElementById('lightbox-next');

    let activeFilter = 'all';
    let currentIndex = -1;
    let lastFocusedTrigger = null;

    function getVisibleCards() {
      return cards.filter(function (card) {
        return !card.classList.contains('is-hidden');
      });
    }

    function applyFilter(category) {
      activeFilter = category;

      filterButtons.forEach(function (btn) {
        const isMatch = btn.getAttribute('data-filter') === category;
        btn.classList.toggle('is-active', isMatch);
        btn.setAttribute('aria-pressed', String(isMatch));
      });

      let visibleCount = 0;

      cards.forEach(function (card) {
        const cardCategories = (card.getAttribute('data-category') || '')
          .toLowerCase()
          .split(/\s+/);
        const shouldShow =
          category === 'all' ||
          (category !== 'videos' && cardCategories.includes(category));

        card.classList.remove('is-entering');

        if (shouldShow) {
          card.classList.remove('is-hidden');
          // Force reflow so enter animation replays smoothly
          void card.offsetWidth;
          card.classList.add('is-entering');
          visibleCount += 1;
        } else {
          card.classList.add('is-hidden');
        }
      });

      if (videoSection) {
        const showVideos = category === 'all' || category === 'videos';
        videoSection.hidden = !showVideos;
      }

      if (emptyState) {
        const showEmpty = category !== 'videos' && visibleCount === 0;
        emptyState.hidden = !showEmpty;
      }
    }

    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const filter = btn.getAttribute('data-filter') || 'all';
        applyFilter(filter);
        if (filter === 'videos' && videoSection) {
          videoSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    /* ---------------------------------------------------------------------
       Lightbox Logic
       --------------------------------------------------------------------- */
    function renderLightboxAt(index) {
      const visible = getVisibleCards();
      if (!visible.length) return;

      currentIndex = (index + visible.length) % visible.length;
      const card = visible[currentIndex];
      const img = card.querySelector('img');
      const titleEl = card.querySelector('.gallery-card-title');
      const catEl = card.querySelector('.gallery-card-cat');

      if (!img || !lightboxImg) return;

      const fullSrc = img.getAttribute('data-full-src') || img.currentSrc || img.src;
      lightboxImg.src = fullSrc;
      lightboxImg.alt = img.alt || '';

      if (lightboxTitle) {
        lightboxTitle.textContent = titleEl ? titleEl.textContent : '';
      }

      if (lightboxMeta) {
        const categoryText = catEl ? catEl.textContent : '';
        lightboxMeta.textContent =
          categoryText + ' · ' + (currentIndex + 1) + ' / ' + visible.length;
      }
    }

    function openLightboxFromCard(card, triggerEl) {
      const visible = getVisibleCards();
      const idx = visible.indexOf(card);
      if (idx === -1 || !lightbox) return;

      lastFocusedTrigger = triggerEl || document.activeElement;
      renderLightboxAt(idx);
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.classList.add('no-scroll');

      if (lightboxClose) lightboxClose.focus();
    }

    function closeLightbox() {
      if (!lightbox || !lightbox.classList.contains('is-open')) return;
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('no-scroll');

      if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
        lastFocusedTrigger.focus();
      }
    }

    cards.forEach(function (card) {
      const trigger = card.querySelector('.gallery-card-trigger');
      if (!trigger) return;
      trigger.addEventListener('click', function () {
        openLightboxFromCard(card, trigger);
      });
    });

    if (lightboxClose) {
      lightboxClose.addEventListener('click', closeLightbox);
    }

    if (lightboxPrev) {
      lightboxPrev.addEventListener('click', function () {
        renderLightboxAt(currentIndex - 1);
      });
    }

    if (lightboxNext) {
      lightboxNext.addEventListener('click', function () {
        renderLightboxAt(currentIndex + 1);
      });
    }

    if (lightbox) {
      lightbox.addEventListener('click', function (event) {
        if (event.target === lightbox) {
          closeLightbox();
        }
      });

      // Touch swipe support
      let touchStartX = 0;
      let touchEndX = 0;

      lightbox.addEventListener(
        'touchstart',
        function (event) {
          if (event.touches.length === 1) {
            touchStartX = event.touches[0].clientX;
          }
        },
        { passive: true }
      );

      lightbox.addEventListener(
        'touchend',
        function (event) {
          if (event.changedTouches.length === 1) {
            touchEndX = event.changedTouches[0].clientX;
            const deltaX = touchEndX - touchStartX;
            if (Math.abs(deltaX) > 55) {
              if (deltaX < 0) {
                renderLightboxAt(currentIndex + 1);
              } else {
                renderLightboxAt(currentIndex - 1);
              }
            }
          }
        },
        { passive: true }
      );
    }

    document.addEventListener('keydown', function (event) {
      if (!lightbox || !lightbox.classList.contains('is-open')) return;
      if (event.key === 'Escape') {
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        renderLightboxAt(currentIndex - 1);
      } else if (event.key === 'ArrowRight') {
        renderLightboxAt(currentIndex + 1);
      }
    });

    /* ---------------------------------------------------------------------
       Honor URL hash or ?filter= query parameter safely
       --------------------------------------------------------------------- */
    const allowedFilters = [
      'all',
      'venue',
      'lawn',
      'weddings',
      'decorations',
      'events',
      'videos'
    ];
    const params = new URLSearchParams(window.location.search);
    const requested = (params.get('filter') || '').toLowerCase();
    if (allowedFilters.includes(requested)) {
      applyFilter(requested);
    } else if (activeFilter !== 'all') {
      applyFilter('all');
    }

    /* ---------------------------------------------------------------------
       Lazy Video Source Loader (when real videos are added later)
       --------------------------------------------------------------------- */
    const videos = document.querySelectorAll('video[data-lazy-video]');
    if (videos.length && 'IntersectionObserver' in window) {
      const vidObs = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const video = entry.target;
          video.querySelectorAll('source[data-src]').forEach(function (source) {
            source.src = source.getAttribute('data-src');
          });
          video.load();
          obs.unobserve(video);
        });
      });
      videos.forEach(function (v) {
        vidObs.observe(v);
      });
    }
  });
})();
