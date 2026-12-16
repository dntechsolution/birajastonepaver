/**
 * Biraja Stone Pavers — Interactive UI & WhatsApp Quotation Builder
 */
(function () {
  'use strict';

  var WHATSAPP_NUMBER = '917008757317';

  // 0. Dark & Light Mode Toggle
  var themeToggle = document.getElementById('theme-toggle');
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function syncThemeUI(isDark) {
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    }
    if (themeMeta) {
      themeMeta.setAttribute('content', isDark ? '#0C0E10' : '#1C1D1F');
    }
  }

  if (themeToggle) {
    var currentIsDark = document.documentElement.getAttribute('data-theme') === 'dark';
    syncThemeUI(currentIsDark);

    themeToggle.addEventListener('click', function () {
      var nextIsDark = document.documentElement.getAttribute('data-theme') !== 'dark';
      if (nextIsDark) {
        document.documentElement.setAttribute('data-theme', 'dark');
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
      try {
        localStorage.setItem('biraja-theme', nextIsDark ? 'dark' : 'light');
      } catch (e) {}
      syncThemeUI(nextIsDark);
    });
  }

  // 1. Mobile Navigation Toggle
  var navToggle = document.querySelector('.nav-toggle');
  var primaryNav = document.getElementById('primary-nav');

  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', function () {
      var expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      primaryNav.classList.toggle('is-open', !expanded);
    });

    primaryNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navToggle.setAttribute('aria-expanded', 'false');
        primaryNav.classList.remove('is-open');
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && primaryNav.classList.contains('is-open')) {
        navToggle.setAttribute('aria-expanded', 'false');
        primaryNav.classList.remove('is-open');
        navToggle.focus();
      }
    });
  }

  // 2. Scrollspy for Sticky Navigation (Home page only)
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
  var sections = navLinks
    .map(function (link) {
      var targetId = link.getAttribute('href');
      return targetId && targetId.charAt(0) === '#' ? document.querySelector(targetId) : null;
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length > 2) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var activeHref = '#' + entry.target.id;
          navLinks.forEach(function (link) {
            var href = link.getAttribute('href');
            if (href && href.charAt(0) === '#') {
              link.classList.toggle('is-active', href === activeHref);
            } else {
              link.classList.remove('is-active');
            }
          });
        });
      },
      { rootMargin: '-28% 0px -60% 0px', threshold: 0 }
    );

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  // 3. Paver Patterns & Gallery Category Filter
  var filterButtons = document.querySelectorAll('.filter-btn');
  var patternCards = document.querySelectorAll('.pattern-card');

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var filter = btn.getAttribute('data-filter');

      filterButtons.forEach(function (b) {
        var isCurrent = b === btn;
        b.classList.toggle('is-active', isCurrent);
        b.setAttribute('aria-selected', String(isCurrent));
      });

      patternCards.forEach(function (card) {
        var categories = (card.getAttribute('data-category') || '').split(' ');
        var show = filter === 'all' || categories.indexOf(filter) !== -1;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  // 4. Product Card -> Prefill Quotation Form (same page or redirect to index.html)
  var productSelect = document.getElementById('product-required');
  var fullNameInput = document.getElementById('full-name');
  var contactSection = document.getElementById('contact');

  if (productSelect && window.location.search) {
    try {
      var params = new URLSearchParams(window.location.search);
      var preselected = params.get('product');
      if (preselected) {
        productSelect.value = preselected;
        productSelect.dispatchEvent(new Event('change'));
      }
    } catch (e) {}
  }

  document.querySelectorAll('.quote-prefill-btn').forEach(function (button) {
    button.addEventListener('click', function () {
      var productName = button.getAttribute('data-product');
      if (productSelect && contactSection) {
        if (productName) {
          productSelect.value = productName;
          productSelect.dispatchEvent(new Event('change'));
        }
        contactSection.scrollIntoView({ behavior: 'smooth' });
        if (fullNameInput) {
          setTimeout(function () {
            fullNameInput.focus({ preventScroll: true });
          }, 400);
        }
      } else if (productName) {
        window.location.href = 'index.html?product=' + encodeURIComponent(productName) + '#contact';
      }
    });
  });

  // 5. WhatsApp Quotation Builder Form + Live Details Preview
  var quoteForm = document.getElementById('quotation-form');
  var formFeedback = document.getElementById('form-feedback');
  var copyQuoteBtn = document.getElementById('copy-quote-btn');

  function getQuoteFields() {
    return {
      fullName: (document.getElementById('full-name').value || '').trim(),
      mobileNumber: (document.getElementById('mobile-number').value || '').trim(),
      productRequired: (document.getElementById('product-required').value || '').trim(),
      approxQuantity: (document.getElementById('approx-quantity').value || '').trim(),
      projectLocation: (document.getElementById('project-location').value || '').trim(),
      additionalReq: (document.getElementById('additional-req').value || '').trim()
    };
  }

  function buildWhatsappText(fields) {
    var lines = [
      'Hello Biraja Stone Pavers, I would like to request a quotation:',
      '',
      'Name: ' + (fields.fullName || '-'),
      'Mobile: ' + (fields.mobileNumber || '-'),
      'Product Required: ' + (fields.productRequired || '-'),
      'Approximate Quantity: ' + (fields.approxQuantity || 'Not specified'),
      'Project Location: ' + (fields.projectLocation || '-')
    ];

    if (fields.additionalReq) {
      lines.push('Additional Requirements: ' + fields.additionalReq);
    }

    return lines.join('\n');
  }

  function updateQuotePreview() {
    var fields = getQuoteFields();
    var map = {
      'prev-name': fields.fullName || '—',
      'prev-mobile': fields.mobileNumber || '—',
      'prev-product': fields.productRequired || '—',
      'prev-qty': fields.approxQuantity || 'Not specified',
      'prev-location': fields.projectLocation || '—',
      'prev-notes': fields.additionalReq || '—'
    };

    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.textContent = map[id];
    });
  }

  if (quoteForm && formFeedback) {
    quoteForm.addEventListener('input', updateQuotePreview);
    quoteForm.addEventListener('change', updateQuotePreview);
    updateQuotePreview();

    if (copyQuoteBtn) {
      copyQuoteBtn.addEventListener('click', function () {
        var text = buildWhatsappText(getQuoteFields());
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            copyQuoteBtn.textContent = 'Copied!';
            setTimeout(function () {
              copyQuoteBtn.textContent = 'Copy Text';
            }, 1800);
          });
        }
      });
    }

    quoteForm.addEventListener('submit', function (event) {
      event.preventDefault();

      var fields = getQuoteFields();
      if (!fields.fullName || !fields.mobileNumber || !fields.productRequired || !fields.projectLocation) {
        formFeedback.className = 'form-feedback form-feedback--error';
        formFeedback.textContent = 'Please fill in Full Name, Mobile Number, Product Required, and Project Location.';
        return;
      }

      var encodedMessage = encodeURIComponent(buildWhatsappText(fields));
      var whatsappUrl = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodedMessage;

      formFeedback.className = 'form-feedback form-feedback--success';
      formFeedback.textContent = 'Enquiry details prepared for WhatsApp (+91 70087 57317). ';
      var link = document.createElement('a');
      link.href = whatsappUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'Open WhatsApp with These Details →';
      formFeedback.appendChild(link);

      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    });
  }

  // 6. Scroll-to-Top Floating Arrow Button
  var scrollTopBtn = document.getElementById('scroll-top-btn');

  if (scrollTopBtn) {
    var toggleScrollTop = function () {
      scrollTopBtn.classList.toggle('is-visible', window.scrollY > 320);
    };

    window.addEventListener('scroll', toggleScrollTop, { passive: true });
    toggleScrollTop();

    scrollTopBtn.addEventListener('click', function () {
      var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({
        top: 0,
        behavior: prefersReduced ? 'auto' : 'smooth'
      });
    });
  }

  // 7. Gallery Lightbox Preview
  var lightbox = document.getElementById('gallery-lightbox');
  var lightboxImg = document.getElementById('lightbox-img');
  var lightboxTag = document.getElementById('lightbox-tag');
  var lightboxTitle = document.getElementById('lightbox-title');
  var lightboxDesc = document.getElementById('lightbox-desc');
  var lastFocusedEl = null;

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  if (lightbox && lightboxImg) {
    document.querySelectorAll('.pattern-card').forEach(function (card) {
      var media = card.querySelector('.pattern-card__media');
      var img = card.querySelector('.pattern-card__img');
      if (!media || !img) return;

      media.setAttribute('tabindex', '0');
      media.setAttribute('role', 'button');
      media.setAttribute('aria-label', 'Preview photo: ' + (card.querySelector('h3') ? card.querySelector('h3').textContent : 'Paver photo'));

      var openCardLightbox = function () {
        lastFocusedEl = media;
        lightboxImg.src = img.getAttribute('src');
        lightboxImg.alt = img.getAttribute('alt') || '';
        if (lightboxTag) {
          var tagEl = card.querySelector('.pattern-tag');
          lightboxTag.textContent = tagEl ? tagEl.textContent : '';
        }
        if (lightboxTitle) {
          var titleEl = card.querySelector('h3');
          lightboxTitle.textContent = titleEl ? titleEl.textContent : '';
        }
        if (lightboxDesc) {
          var descEl = card.querySelector('.pattern-card__info p');
          lightboxDesc.textContent = descEl ? descEl.textContent : '';
        }
        lightbox.hidden = false;
        document.body.style.overflow = 'hidden';
        var closeBtn = lightbox.querySelector('.lightbox__close');
        if (closeBtn) closeBtn.focus();
      };

      media.addEventListener('click', openCardLightbox);
      media.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openCardLightbox();
        }
      });
    });

    lightbox.querySelectorAll('[data-lightbox-close]').forEach(function (el) {
      el.addEventListener('click', closeLightbox);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !lightbox.hidden) {
        closeLightbox();
      }
    });
  }
})();
