/* Stillpoint Counselling Centre — shared behaviour */
(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------- */
  /* Scroll progress bar (injected, no HTML changes needed)            */
  /* ---------------------------------------------------------------- */
  if (!prefersReducedMotion) {
    var progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    document.body.appendChild(progressBar);
    var updateProgressBar = function () {
      var scrollTop = window.scrollY;
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      progressBar.style.width = pct + '%';
    };
    updateProgressBar();
    window.addEventListener('scroll', updateProgressBar, { passive: true });
    window.addEventListener('resize', updateProgressBar);
  }

  /* ---------------------------------------------------------------- */
  /* Tilt effect on dashboard/value/stat cards                         */
  /* ---------------------------------------------------------------- */
  if (!prefersReducedMotion) {
    var tiltEls = document.querySelectorAll('.dashboard-card, .value-item, .stat-item');
    tiltEls.forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var rect = el.getBoundingClientRect();
        var x = (e.clientX - rect.left) / rect.width - 0.5;
        var y = (e.clientY - rect.top) / rect.height - 0.5;
        el.style.setProperty('--ry', (x * 10).toFixed(2) + 'deg');
        el.style.setProperty('--rx', (y * -10).toFixed(2) + 'deg');
      });
      el.addEventListener('mouseleave', function () {
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ---------------------------------------------------------------- */
  /* Header scroll state                                               */
  /* ---------------------------------------------------------------- */
  var header = document.getElementById('siteHeader');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------------------------------------------------------------- */
  /* Mobile nav overlay                                                */
  /* ---------------------------------------------------------------- */
  var hamburger = document.getElementById('hamburgerBtn');
  var overlay = document.getElementById('mobileOverlay');
  if (hamburger && overlay) {
    hamburger.addEventListener('click', function () {
      var isOpen = overlay.classList.toggle('is-open');
      hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
    overlay.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        overlay.classList.remove('is-open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  /* ---------------------------------------------------------------- */
  /* Scroll reveal (IntersectionObserver)                              */
  /* ---------------------------------------------------------------- */
  var revealEls = document.querySelectorAll('.reveal, .reveal-stagger');
  if (revealEls.length) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) { el.classList.add('is-visible'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
      revealEls.forEach(function (el) { io.observe(el); });
    }
  }

  /* ---------------------------------------------------------------- */
  /* Animated counters                                                 */
  /* ---------------------------------------------------------------- */
  var counters = document.querySelectorAll('[data-count-to]');
  if (counters.length) {
    var animateCounter = function (el) {
      var target = parseFloat(el.getAttribute('data-count-to'));
      var duration = 1400;
      var start = null;
      if (prefersReducedMotion) {
        el.textContent = target.toLocaleString('en-IN');
        return;
      }
      var step = function (ts) {
        if (!start) start = ts;
        var progress = Math.min((ts - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target).toLocaleString('en-IN');
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if ('IntersectionObserver' in window) {
      var countIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            countIo.unobserve(entry.target);
          }
        });
      }, { threshold: 0.4 });
      counters.forEach(function (el) { countIo.observe(el); });
    } else {
      counters.forEach(animateCounter);
    }
  }

  /* ---------------------------------------------------------------- */
  /* Testimonial slider                                                */
  /* ---------------------------------------------------------------- */
  var slider = document.querySelector('.testimonial-slider');
  if (slider) {
    var slides = slider.querySelectorAll('.testimonial-slide');
    var dots = slider.querySelectorAll('.slider-dot');
    var prevBtn = slider.querySelector('.slider-prev');
    var nextBtn = slider.querySelector('.slider-next');
    var current = 0;
    var timer;

    var show = function (idx) {
      slides[current].classList.remove('is-active');
      dots[current] && dots[current].classList.remove('is-active');
      current = (idx + slides.length) % slides.length;
      slides[current].classList.add('is-active');
      dots[current] && dots[current].classList.add('is-active');
    };

    var startAuto = function () {
      if (prefersReducedMotion) return;
      timer = setInterval(function () { show(current + 1); }, 7000);
    };
    var resetAuto = function () {
      clearInterval(timer);
      startAuto();
    };

    if (nextBtn) nextBtn.addEventListener('click', function () { show(current + 1); resetAuto(); });
    if (prevBtn) prevBtn.addEventListener('click', function () { show(current - 1); resetAuto(); });
    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () { show(i); resetAuto(); });
    });
    startAuto();
  }

  /* ---------------------------------------------------------------- */
  /* Accordion (FAQ)                                                   */
  /* ---------------------------------------------------------------- */
  var accordionItems = document.querySelectorAll('.accordion-item');
  accordionItems.forEach(function (item) {
    var trigger = item.querySelector('.accordion-trigger');
    var panel = item.querySelector('.accordion-panel');
    trigger.addEventListener('click', function () {
      var isOpen = item.classList.contains('is-open');
      accordionItems.forEach(function (other) {
        other.classList.remove('is-open');
        other.querySelector('.accordion-panel').style.maxHeight = null;
        other.querySelector('.accordion-trigger').setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('is-open');
        panel.style.maxHeight = panel.scrollHeight + 'px';
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------------------------------------------------------------- */
  /* Notice "read more" toggles                                        */
  /* ---------------------------------------------------------------- */
  var noticeToggles = document.querySelectorAll('.notice-toggle');
  noticeToggles.forEach(function (btn) {
    var panel = btn.closest('.notice-row').querySelector('.notice-extra');
    btn.addEventListener('click', function () {
      var isOpen = panel.style.maxHeight;
      if (isOpen) {
        panel.style.maxHeight = null;
        btn.textContent = 'Read more';
        btn.setAttribute('aria-expanded', 'false');
      } else {
        panel.style.maxHeight = panel.scrollHeight + 'px';
        btn.textContent = 'Show less';
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------------------------------------------------------------- */
  /* Gallery filter tabs                                               */
  /* ---------------------------------------------------------------- */
  var filterTabs = document.querySelectorAll('.filter-tab');
  var masonryItems = document.querySelectorAll('.masonry-item');
  if (filterTabs.length) {
    filterTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        filterTabs.forEach(function (t) { t.classList.remove('is-active'); });
        tab.classList.add('is-active');
        var filter = tab.getAttribute('data-filter');
        masonryItems.forEach(function (item) {
          var match = filter === 'all' || item.getAttribute('data-category') === filter;
          item.classList.toggle('is-hidden', !match);
        });
      });
    });
  }

  /* ---------------------------------------------------------------- */
  /* Lightbox                                                          */
  /* ---------------------------------------------------------------- */
  var lightbox = document.getElementById('lightbox');
  if (lightbox && masonryItems.length) {
    var lightboxContent = lightbox.querySelector('.lightbox-content');
    var lbClose = lightbox.querySelector('.lightbox-close');
    var lbPrev = lightbox.querySelector('.lightbox-prev');
    var lbNext = lightbox.querySelector('.lightbox-next');
    var visibleItems = [];
    var lbIndex = 0;

    var openLightbox = function (item) {
      visibleItems = Array.prototype.filter.call(masonryItems, function (i) {
        return !i.classList.contains('is-hidden');
      });
      lbIndex = visibleItems.indexOf(item);
      renderLightbox();
      lightbox.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    };

    var renderLightbox = function () {
      var item = visibleItems[lbIndex];
      var caption = item.querySelector('.masonry-caption');
      lightboxContent.textContent = caption ? caption.textContent : '';
    };

    masonryItems.forEach(function (item) {
      item.addEventListener('click', function () { openLightbox(item); });
    });

    var closeLightbox = function () {
      lightbox.classList.remove('is-open');
      document.body.style.overflow = '';
    };

    lbClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    lbNext.addEventListener('click', function () {
      lbIndex = (lbIndex + 1) % visibleItems.length;
      renderLightbox();
    });
    lbPrev.addEventListener('click', function () {
      lbIndex = (lbIndex - 1 + visibleItems.length) % visibleItems.length;
      renderLightbox();
    });
    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') lbNext.click();
      if (e.key === 'ArrowLeft') lbPrev.click();
    });
  }

  /* ---------------------------------------------------------------- */
  /* Mock forms (appointment / alumni / institution access requests)  */
  /* Any <form class="js-mock-form" data-wrap="#id" data-confirm="#id" */
  /* data-name-field="#id"> validates, then swaps wrap for confirmation */
  /* ---------------------------------------------------------------- */
  document.querySelectorAll('.js-mock-form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = true;
      var requiredFields = form.querySelectorAll('[required]');
      requiredFields.forEach(function (field) {
        var row = field.closest('.form-row') || field.closest('.consent-row');
        var ok = field.type === 'checkbox' ? field.checked : field.value.trim() !== '';
        if (!ok) {
          valid = false;
          if (row) row.classList.add('has-error');
        } else if (row) {
          row.classList.remove('has-error');
        }
      });
      if (!valid) return;

      var nameFieldSelector = form.getAttribute('data-name-field');
      var nameField = nameFieldSelector ? form.querySelector(nameFieldSelector) : null;
      var name = nameField ? nameField.value.trim().split(' ')[0] : 'there';

      var wrapper = document.querySelector(form.getAttribute('data-wrap'));
      var confirmation = document.querySelector(form.getAttribute('data-confirm'));
      if (wrapper && confirmation) {
        var nameSlot = confirmation.querySelector('[data-name-slot]');
        if (nameSlot) nameSlot.textContent = name;
        wrapper.style.display = 'none';
        confirmation.style.display = 'block';
        confirmation.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });
      }
    });

    form.querySelectorAll('input, select, textarea').forEach(function (field) {
      field.addEventListener('input', function () {
        var row = field.closest('.form-row');
        if (row) row.classList.remove('has-error');
      });
    });
  });

  /* ---------------------------------------------------------------- */
  /* Role tabs (login / portal preview page)                          */
  /* ---------------------------------------------------------------- */
  var roleTabs = document.querySelectorAll('.role-tab');
  var rolePanels = document.querySelectorAll('.role-panel');
  if (roleTabs.length) {
    roleTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        roleTabs.forEach(function (t) { t.classList.remove('is-active'); });
        tab.classList.add('is-active');
        var role = tab.getAttribute('data-role');
        rolePanels.forEach(function (panel) {
          panel.classList.toggle('is-active', panel.getAttribute('data-role') === role);
        });
      });
    });
  }

  /* ---------------------------------------------------------------- */
  /* Animated bar-chart fills (admin dashboard mockup)                 */
  /* ---------------------------------------------------------------- */
  var barFills = document.querySelectorAll('.bar-chart-fill');
  if (barFills.length) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      barFills.forEach(function (bar) { bar.classList.add('is-filled'); });
    } else {
      var barIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-filled');
            barIo.unobserve(entry.target);
          }
        });
      }, { threshold: 0.4 });
      barFills.forEach(function (bar) { barIo.observe(bar); });
    }
  }

  /* ---------------------------------------------------------------- */
  /* Self-assessment quiz                                              */
  /* ---------------------------------------------------------------- */
  var quiz = document.getElementById('assessmentQuiz');
  if (quiz) {
    var questions = quiz.querySelectorAll('.quiz-question');
    var progressFill = quiz.querySelector('.progress-fill');
    var questionCount = quiz.querySelector('.question-count');
    var resultPanel = document.getElementById('quizResult');
    var quizWrap = quiz;
    var answers = new Array(questions.length).fill(null);
    var qIndex = 0;

    var updateProgress = function () {
      var pct = ((qIndex + 1) / questions.length) * 100;
      progressFill.style.width = pct + '%';
      questionCount.textContent = 'Question ' + (qIndex + 1) + ' of ' + questions.length;
    };

    var prevBtns = quiz.querySelectorAll('.quiz-prev');

    var showQuestion = function (idx) {
      questions.forEach(function (q, i) { q.classList.toggle('is-active', i === idx); });
      qIndex = idx;
      updateProgress();
      prevBtns.forEach(function (btn) { btn.style.visibility = idx === 0 ? 'hidden' : 'visible'; });
    };

    questions.forEach(function (q, qi) {
      var options = q.querySelectorAll('.quiz-option');
      options.forEach(function (opt, oi) {
        opt.addEventListener('click', function () {
          options.forEach(function (o) { o.classList.remove('is-selected'); });
          opt.classList.add('is-selected');
          answers[qi] = oi;
          window.setTimeout(function () {
            if (qi < questions.length - 1) {
              showQuestion(qi + 1);
            } else {
              showResult();
            }
          }, 280);
        });
      });
    });

    prevBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (qIndex > 0) showQuestion(qIndex - 1);
      });
    });

    var showResult = function () {
      var total = answers.reduce(function (sum, a) { return sum + (a || 0); }, 0);
      var maxScore = (questions.length - 1) * 3;
      var ratio = total / maxScore;

      quizWrap.style.display = 'none';
      resultPanel.classList.add('is-active');

      var bandEls = resultPanel.querySelectorAll('.result-band span');
      var filledCount = Math.max(1, Math.round(ratio * bandEls.length));
      bandEls.forEach(function (b, i) { b.classList.toggle('is-filled', i < filledCount); });

      var low = resultPanel.querySelector('[data-band="low"]');
      var mid = resultPanel.querySelector('[data-band="moderate"]');
      var high = resultPanel.querySelector('[data-band="high"]');
      [low, mid, high].forEach(function (el) { if (el) el.style.display = 'none'; });

      var target;
      if (ratio < 0.34) target = low;
      else if (ratio < 0.67) target = mid;
      else target = high;
      if (target) target.style.display = 'block';
    };

    var retakeLink = document.getElementById('quizRetake');
    if (retakeLink) {
      retakeLink.addEventListener('click', function (e) {
        e.preventDefault();
        answers = new Array(questions.length).fill(null);
        questions.forEach(function (q) {
          q.querySelectorAll('.quiz-option').forEach(function (o) { o.classList.remove('is-selected'); });
        });
        resultPanel.classList.remove('is-active');
        quizWrap.style.display = 'block';
        showQuestion(0);
        quizWrap.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
      });
    }

    showQuestion(0);
  }

})();
