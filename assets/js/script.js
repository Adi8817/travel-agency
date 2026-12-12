/* ==========================================================================
   Safarnama Journeys — homepage interactions (vanilla JS + Bootstrap 5)
   ========================================================================== */
(function () {
  'use strict';

  var IMG = 'assets/images/';
  var desktopQuery = window.matchMedia('(min-width: 1200px)');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var MOODS = {
    'Adventure': [
      ['Ladakh', 'Bike the high passes', 'Khardung La, Nubra dunes and Pangong in one loop.', 'trek'],
      ['Rishikesh', 'White-water rafting', 'Grade III rapids on the Ganges with riverside camps.', 'rafting'],
      ['Bir Billing', 'Paragliding over the Dhauladhars', 'Tandem flights from one of the world\u2019s best launch sites.', 'paragliding']
    ],
    'Relaxation': [
      ['Kerala', 'Ayurveda & backwaters', 'Wellness retreats and a night aboard a houseboat.', 'kerala2'],
      ['Andaman', 'Island slow days', 'Beach mornings, snorkel afternoons and early nights.', 'andaman'],
      ['Rishikesh', 'Yoga by the river', 'Morning practice, sattvic meals and evening aarti.', 'yoga']
    ],
    'Romance': [
      ['Maldives', 'Overwater villa escape', 'Private decks, lagoon swims and sunset cruises.', 'maldives'],
      ['Kashmir', 'Shikara at sunset', 'Houseboat stays and quiet valleys for two.', 'dal'],
      ['Bali', 'Jungle villa in Ubud', 'Private pools, rice terraces and spa evenings.', 'bali']
    ],
    'Family Time': [
      ['Dubai', 'Theme parks & desert', 'Easy flights, kid-friendly stays and a dune safari.', 'dubai'],
      ['Singapore', 'Gardens & Sentosa', 'Zoo, aquarium and Gardens by the Bay.', 'singapore'],
      ['Himachal', 'Hills & snow', 'Shimla and Manali with gentle drives and snow days.', 'shimla']
    ],
    'Cultural Exploration': [
      ['Rajasthan', 'Forts & palaces', 'Jaipur, Jodhpur and Udaipur with local guides.', 'amer'],
      ['Varanasi', 'Ghats at dawn', 'Boat rides, old-city lanes and the Ganga aarti.', 'varanasi'],
      ['Mysuru', 'Heritage of the south', 'Palaces, silk and Karnataka\u2019s temple towns.', 'mysuru']
    ],
    'Luxury Escapes': [
      ['Switzerland', 'Alpine rail journeys', 'Panoramic trains and lakeside hotels.', 'swiss_village'],
      ['Udaipur', 'Palace hotel stay', 'Lake views, private dining and heritage suites.', 'palace_hotel'],
      ['Thailand', 'Island villa retreat', 'Private pool villas in Krabi and Phuket.', 'resort_villa']
    ]
  };

  var INTERNATIONAL = ['bali', 'dubai', 'thailand', 'maldives', 'singapore', 'switzerland', 'vietnam', 'malaysia'];

  /* Helpers ---------------------------------------------------------------- */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var toastEl = $('#siteToast');
  var toast = toastEl ? bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 3800 }) : null;
  function flash(msg) {
    if (!toast) return;
    $('#siteToastMsg').textContent = msg;
    toast.show();
  }

  function scrollToId(id) {
    var el = document.getElementById(id);
    if (!el) return;
    var offset = id === 'top' ? 0 : el.getBoundingClientRect().top + window.scrollY - 72;
    window.scrollTo({ top: offset, behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  /* Header: solid state, hover mega menus, mobile collapse ----------------- */
  var header = $('#siteHeader');
  var collapseEl = $('#mainNav');
  var collapse = bootstrap.Collapse.getOrCreateInstance(collapseEl, { toggle: false });

  function updateHeader() {
    var open = collapseEl.classList.contains('show') || !!$('.mega-menu.show');
    header.classList.toggle('is-solid', window.scrollY > 40 || open);
  }
  window.addEventListener('scroll', updateHeader, { passive: true });
  collapseEl.addEventListener('show.bs.collapse', function () { header.classList.add('is-solid'); });
  collapseEl.addEventListener('hidden.bs.collapse', updateHeader);
  updateHeader();

  $$('.site-header .dropdown').forEach(function (item) {
    var toggle = $('[data-bs-toggle="dropdown"]', item);
    var dd = bootstrap.Dropdown.getOrCreateInstance(toggle);
    toggle.addEventListener('shown.bs.dropdown', updateHeader);
    toggle.addEventListener('hidden.bs.dropdown', updateHeader);
    item.addEventListener('mouseenter', function () {
      if (!desktopQuery.matches) return;
      $$('.site-header [data-bs-toggle="dropdown"]').forEach(function (t) {
        if (t !== toggle) bootstrap.Dropdown.getOrCreateInstance(t).hide();
      });
      dd.show();
    });
    // On desktop, clicking the top-level item navigates to its section.
    toggle.addEventListener('click', function (e) {
      if (!desktopQuery.matches) return;
      e.preventDefault();
      dd.hide();
      scrollToId(toggle.getAttribute('href').slice(1));
    });
  });
  header.addEventListener('mouseleave', function () {
    if (!desktopQuery.matches) return;
    $$('.site-header [data-bs-toggle="dropdown"]').forEach(function (t) {
      bootstrap.Dropdown.getOrCreateInstance(t).hide();
    });
  });
  $$('.navbar-nav > .nav-item:not(.dropdown)').forEach(function (li) {
    li.addEventListener('mouseenter', function () {
      if (!desktopQuery.matches) return;
      $$('.site-header [data-bs-toggle="dropdown"]').forEach(function (t) {
        bootstrap.Dropdown.getOrCreateInstance(t).hide();
      });
    });
  });

  // Close the mobile menu after any in-page navigation inside it.
  $$('#mainNav a[href^="#"]:not([data-bs-toggle]), #mainNav [data-scroll]').forEach(function (a) {
    a.addEventListener('click', function () {
      if (!desktopQuery.matches) collapse.hide();
      $$('.site-header [data-bs-toggle="dropdown"]').forEach(function (t) {
        bootstrap.Dropdown.getOrCreateInstance(t).hide();
      });
    });
  });

  /* Buttons that scroll to a section --------------------------------------- */
  $$('[data-scroll]').forEach(function (btn) {
    btn.addEventListener('click', function () { scrollToId(btn.getAttribute('data-scroll')); });
  });

  /* Destination tab switching from links ----------------------------------- */
  function showDestTab(region) {
    var btn = $(region === 'intl' ? '#tab-intl' : '#tab-india');
    if (btn) bootstrap.Tab.getOrCreateInstance(btn).show();
  }
  $$('[data-dest-tab]').forEach(function (a) {
    a.addEventListener('click', function () { showDestTab(a.getAttribute('data-dest-tab')); });
  });

  /* Enquiry prefill -------------------------------------------------------- */
  var form = $('#enquiryForm');
  function enquire(dest) {
    if (dest && form) {
      var sel = form.elements.dest;
      if (!Array.prototype.some.call(sel.options, function (o) { return o.value === dest; })) {
        var opt = document.createElement('option');
        opt.value = dest; opt.textContent = dest;
        sel.insertBefore(opt, sel.lastElementChild);
      }
      sel.value = dest;
      sel.classList.remove('is-invalid');
      showForm();
    }
    scrollToId('contact');
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-enquire]');
    if (!t) return;
    e.preventDefault();
    enquire(t.getAttribute('data-enquire'));
  });
  $$('[data-details]').forEach(function (b) {
    b.addEventListener('click', function () {
      flash('Full itinerary for \u201C' + b.getAttribute('data-details') + '\u201D opens on the package page (demo).');
    });
  });

  /* Hero search ------------------------------------------------------------ */
  var searchForm = $('#heroSearch');
  if (searchForm) {
    var dateInput = searchForm.elements.date;
    dateInput.min = new Date().toISOString().slice(0, 10);
    $$('[data-popular]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        searchForm.elements.where.value = chip.getAttribute('data-popular');
        searchForm.elements.where.focus();
      });
    });
    searchForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = searchForm.elements.where.value.trim();
      var cat = searchForm.elements.category.value;
      showDestTab(INTERNATIONAL.indexOf(q.toLowerCase()) > -1 ? 'intl' : 'india');
      flash(q
        ? 'Showing trip ideas for ' + q + (cat ? ' \u00B7 ' + cat : '') + ' (demo search)'
        : 'Showing all trending destinations (demo search)');
      scrollToId('destinations');
    });
  }

  /* Horizontal scrollers ---------------------------------------------------- */
  $$('[data-mood-link]').forEach(function (card) {
    card.addEventListener('click', function () {
      var chip = $('.mood-chip[data-mood="' + card.getAttribute('data-mood-link') + '"]');
      if (chip) chip.click();
    });
  });

  $$('[data-scroll-target]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var track = document.getElementById(btn.getAttribute('data-scroll-target'));
      var dir = Number(btn.getAttribute('data-dir')) || 1;
      if (track) track.scrollBy({ left: dir * track.clientWidth * 0.75, behavior: 'smooth' });
    });
  });

  /* Featured packages: filter, wishlist, progress ------------------------- */
  var pkgTrack = $('#pkgTrack');
  var pkgBar = $('#pkgProgress');
  function updatePkgProgress() {
    if (!pkgTrack || !pkgBar) return;
    var max = pkgTrack.scrollWidth - pkgTrack.clientWidth;
    var ratio = pkgTrack.scrollWidth ? pkgTrack.clientWidth / pkgTrack.scrollWidth : 1;
    var w = Math.max(ratio, 0.12) * 100;
    pkgBar.style.width = w + '%';
    pkgBar.style.marginLeft = (max > 0 ? (pkgTrack.scrollLeft / max) * (100 - w) : 0) + '%';
  }
  if (pkgTrack) {
    pkgTrack.addEventListener('scroll', updatePkgProgress, { passive: true });
    window.addEventListener('resize', updatePkgProgress);
    updatePkgProgress();
  }
  $$('.pkg-filter').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-pkg-filter');
      $$('.pkg-filter').forEach(function (b) {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      $$('.pkg-card').forEach(function (card) {
        card.hidden = f !== 'all' && card.getAttribute('data-region') !== f;
      });
      pkgTrack.scrollTo({ left: 0, behavior: 'auto' });
      updatePkgProgress();
      if (!reduceMotion) {
        $$('.pkg-card:not([hidden])').forEach(function (card, i) {
          card.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }],
            { duration: 450, delay: i * 60, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
        });
      }
    });
  });
  $$('.pkg-save').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var on = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.innerHTML = on ? '<i class="fa-solid fa-heart"></i>' : '<i class="fa-regular fa-heart"></i>';
      flash(on ? 'Saved to your wishlist (demo).' : 'Removed from your wishlist.');
    });
  });

  /* Explore India stories ------------------------------------------------- */
  var feature = $('#indiaFeatureImg');
  var featureLabel = $('#indiaFeatureLabel');
  $$('.story').forEach(function (story) {
    function activate() {
      $$('.story').forEach(function (s) { s.classList.remove('is-active'); s.setAttribute('aria-current', 'false'); });
      story.classList.add('is-active');
      story.setAttribute('aria-current', 'true');
      feature.src = story.getAttribute('data-img');
      feature.alt = story.getAttribute('data-alt');
      featureLabel.textContent = story.getAttribute('data-place');
    }
    story.addEventListener('mouseenter', activate);
    story.addEventListener('click', activate);
    story.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); }
    });
  });

  /* Travel mood filter ------------------------------------------------------ */
  var moodGrid = $('#moodGrid');
  $$('.mood-chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var mood = chip.getAttribute('data-mood');
      $$('.mood-chip').forEach(function (c) {
        c.classList.toggle('active', c === chip);
        c.setAttribute('aria-selected', c === chip ? 'true' : 'false');
      });
      moodGrid.innerHTML = MOODS[mood].map(function (m) {
        return '<div class="col-12 col-md-6 col-lg-4">' +
          '<article class="mood-card">' +
          '<div class="mood-media"><img src="' + IMG + m[3] + '.jpg" alt="' + escapeHtml(m[1] + ' in ' + m[0]) + '" loading="lazy"></div>' +
          '<div class="mood-body">' +
          '<span class="mood-place">' + escapeHtml(m[0]) + '</span>' +
          '<h3 class="mood-title">' + escapeHtml(m[1]) + '</h3>' +
          '<p class="card-text-sm">' + escapeHtml(m[2]) + '</p>' +
          '<button type="button" class="btn-link-arrow" data-enquire="' + escapeHtml(m[0]) + '">Plan this trip <i class="fa-solid fa-arrow-right"></i></button>' +
          '</div></article></div>';
      }).join('');
      if (!reduceMotion) {
        $$('.mood-card', moodGrid).forEach(function (card, i) {
          card.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }],
            { duration: 450, delay: i * 70, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
        });
      }
    });
  });

  /* Testimonials: Bootstrap carousel grouped per breakpoint ----------------- */
  var tCarousel = $('#testimonialCarousel');
  var tSource = $('#testimonialSource');
  var tPerView = 0;
  function perView() { return window.innerWidth >= 1024 ? 3 : window.innerWidth >= 700 ? 2 : 1; }
  function buildTestimonials() {
    var pv = perView();
    if (pv === tPerView) return;
    tPerView = pv;
    var cards = $$('.t-col', tSource.content);
    var inner = $('.carousel-inner', tCarousel);
    var dots = $('.t-dots', tCarousel);
    var existing = bootstrap.Carousel.getInstance(tCarousel);
    if (existing) existing.dispose();
    inner.innerHTML = '';
    dots.innerHTML = '';
    var slides = cards.length - pv + 1;
    for (var i = 0; i < slides; i++) {
      var item = document.createElement('div');
      item.className = 'carousel-item' + (i === 0 ? ' active' : '');
      var row = document.createElement('div');
      row.className = 't-slide-row';
      for (var j = i; j < i + pv; j++) row.appendChild(cards[j].cloneNode(true));
      item.appendChild(row);
      inner.appendChild(item);
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('data-bs-target', '#testimonialCarousel');
      dot.setAttribute('data-bs-slide-to', String(i));
      dot.setAttribute('aria-label', 'Go to testimonial ' + (i + 1));
      if (i === 0) { dot.className = 'active'; dot.setAttribute('aria-current', 'true'); }
      dots.appendChild(dot);
    }
    bootstrap.Carousel.getOrCreateInstance(tCarousel, { interval: false, wrap: true, touch: true });
  }
  if (tCarousel && tSource) {
    buildTestimonials();
    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(buildTestimonials, 150); });
  }

  /* Enquiry form validation -------------------------------------------------- */
  var formWrap = $('#enquiryFormWrap');
  var success = $('#enquirySuccess');
  function showForm() {
    if (!success || success.hidden) return;
    success.hidden = true;
    formWrap.hidden = false;
  }
  var RULES = {
    name: function (v) { return v.trim().length >= 2 ? '' : 'Please enter your full name.'; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address.'; },
    phone: function (v) {
      var d = v.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
      return /^[6-9]\d{9}$/.test(d) ? '' : 'Please enter a valid 10-digit mobile number.';
    },
    dest: function (v) { return v ? '' : 'Please choose a destination.'; },
    msg: function (v) { return v.trim().length >= 10 ? '' : 'Tell us a little more (at least 10 characters).'; }
  };
  function checkField(name) {
    var field = form.elements[name];
    var err = RULES[name](field.value);
    field.classList.toggle('is-invalid', !!err);
    field.setAttribute('aria-invalid', err ? 'true' : 'false');
    $('#' + name + 'Error').textContent = err;
    return !err;
  }
  if (form) {
    form.elements.date.min = new Date().toISOString().slice(0, 10);
    Object.keys(RULES).forEach(function (name) {
      form.elements[name].addEventListener('input', function () {
        if (form.elements[name].classList.contains('is-invalid')) checkField(name);
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = Object.keys(RULES).map(checkField).every(Boolean);
      if (!ok) {
        var first = $('.is-invalid', form);
        if (first) first.focus();
        return;
      }
      $('#successName').textContent = form.elements.name.value.trim().split(/\s+/)[0];
      $('#successDest').textContent = form.elements.dest.value;
      formWrap.hidden = true;
      success.hidden = false;
    });
    $('#enquiryReset').addEventListener('click', function () {
      form.reset();
      success.hidden = true;
      formWrap.hidden = false;
    });
  }

  /* Newsletter -------------------------------------------------------------- */
  var nl = $('#newsletterForm');
  if (nl) {
    var nlInput = nl.elements.email;
    nlInput.addEventListener('input', function () {
      nlInput.classList.remove('is-invalid');
      $('#newsletterError').hidden = true;
    });
    nl.addEventListener('submit', function (e) {
      e.preventDefault();
      if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(nlInput.value.trim())) {
        nl.hidden = true;
        $('#newsletterSuccess').hidden = false;
      } else {
        nlInput.classList.add('is-invalid');
        $('#newsletterError').hidden = false;
      }
    });
  }

  /* Gallery lightbox ------------------------------------------------------- */
  var galleryItems = $$('[data-gallery-index]');
  var lbEl = $('#galleryModal');
  if (galleryItems.length && lbEl) {
    var lb = bootstrap.Modal.getOrCreateInstance(lbEl);
    var lbImg = $('#lightboxImg');
    var lbCap = $('#lightboxCaption');
    var lbCount = $('#lightboxCount');
    var lbIndex = 0;
    var showPhoto = function (i) {
      lbIndex = (i + galleryItems.length) % galleryItems.length;
      var item = galleryItems[lbIndex];
      var img = $('img', item);
      lbImg.src = item.getAttribute('href');
      lbImg.alt = img.alt;
      lbCap.textContent = $('.gallery-cap', item).textContent + ' — ' + img.alt;
      lbCount.textContent = (lbIndex + 1) + ' / ' + galleryItems.length;
    };
    galleryItems.forEach(function (item, i) {
      item.addEventListener('click', function (e) {
        e.preventDefault();
        showPhoto(i);
        lb.show();
      });
    });
    $$('[data-lightbox-dir]', lbEl).forEach(function (btn) {
      btn.addEventListener('click', function () { showPhoto(lbIndex + Number(btn.getAttribute('data-lightbox-dir'))); });
    });
    document.addEventListener('keydown', function (e) {
      if (!lbEl.classList.contains('show')) return;
      if (e.key === 'ArrowRight') showPhoto(lbIndex + 1);
      if (e.key === 'ArrowLeft') showPhoto(lbIndex - 1);
    });
    var touchX = null;
    lbEl.addEventListener('touchstart', function (e) { touchX = e.touches[0].clientX; }, { passive: true });
    lbEl.addEventListener('touchend', function (e) {
      if (touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) showPhoto(lbIndex + (dx < 0 ? 1 : -1));
      touchX = null;
    });
  }

  /* Footer year -------------------------------------------------------------- */
  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* Entrance + scroll reveal animations ------------------------------------- */
  if (!reduceMotion && 'animate' in document.body) {
    $$('[data-hero]').forEach(function (el, i) {
      el.animate([{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }],
        { duration: 900, delay: 120 + i * 110, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
    });

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.animate([{ opacity: 0, transform: 'translateY(32px)' }, { opacity: 1, transform: 'none' }],
            { duration: 800, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
          io.unobserve(entry.target);
        });
      }, { threshold: 0.12 });
      $$('[data-reveal]').forEach(function (el) {
        if (el.getBoundingClientRect().top > window.innerHeight) io.observe(el);
      });
    }
  }
})();
