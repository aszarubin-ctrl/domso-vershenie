document.addEventListener('DOMContentLoaded', () => {
  const topBar = document.getElementById('top-bar');
  const topBarClose = document.getElementById('top-bar-close');
  const header = document.getElementById('header');
  const burgerBtn = document.getElementById('burger-btn');
  const mainNav = document.getElementById('main-nav');
  const dropdownItems = document.querySelectorAll('.nav__item--dropdown');

  const syncMobileNavOffset = () => {
    if (!header) return;
    const bottom = Math.max(0, Math.round(header.getBoundingClientRect().bottom));
    document.documentElement.style.setProperty('--mobile-nav-top', `${bottom}px`);
  };

  if (header) {
    const updateHeaderScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 40);
      syncMobileNavOffset();
    };
    updateHeaderScroll();
    window.addEventListener('scroll', updateHeaderScroll, { passive: true });
    window.addEventListener('resize', syncMobileNavOffset, { passive: true });
  }

  if (topBar && topBarClose) {
    topBarClose.addEventListener('click', () => {
      topBar.hidden = true;
      syncMobileNavOffset();
    });
  }

  // Mobile menu toggle
  if (burgerBtn && mainNav) {
    burgerBtn.addEventListener('click', () => {
      syncMobileNavOffset();
      const isOpen = mainNav.classList.toggle('is-open');
      if (header) header.classList.toggle('is-menu-open', isOpen);
      burgerBtn.classList.toggle('is-active', isOpen);
      burgerBtn.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
  }

  // Dropdown toggles
  dropdownItems.forEach((item) => {
    const toggle = item.querySelector('.nav__dropdown-toggle');
    if (!toggle) return;

    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !item.classList.contains('nav__item--open');

      dropdownItems.forEach((other) => {
        if (other !== item) {
          other.classList.remove('nav__item--open');
          const otherBtn = other.querySelector('.nav__dropdown-toggle');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        }
      });

      item.classList.toggle('nav__item--open', willOpen);
      toggle.setAttribute('aria-expanded', String(willOpen));
    });
  });

  // Close dropdowns on outside click
  document.addEventListener('click', () => {
    dropdownItems.forEach((item) => {
      item.classList.remove('nav__item--open');
      const btn = item.querySelector('.nav__dropdown-toggle');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    });
  });

  // Booking modal
  const modal = document.getElementById('booking-modal');
  const openTriggers = document.querySelectorAll('[data-open-booking]');
  const closeTriggers = document.querySelectorAll('[data-close-booking]');
  const bookingForm = document.getElementById('booking-form');

  const openModal = () => {
    if (!modal) return;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = '';
  };

  openTriggers.forEach((btn) => btn.addEventListener('click', openModal));
  closeTriggers.forEach((btn) => btn.addEventListener('click', closeModal));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && !modal.hidden) {
      closeModal();
    }
  });

  const FORMSUBMIT_ENDPOINT = 'https://formsubmit.co/ajax/Dom.So-Vershenie@yandex.ru';

  const sendFormToEmail = async (form, subject) => {
    const fd = new FormData(form);
    const payload = {
      _subject: subject,
      _template: 'table',
      _captcha: 'false',
      Страница: window.location.href
    };
    const labels = {
      name: 'Имя',
      phone: 'Телефон',
      email: 'Email',
      request: 'Запрос',
      service: 'Направление',
      comment: 'Комментарий',
      pdn: 'Согласие на обработку ПДн',
      promo: 'Согласие на рассылку'
    };
    fd.forEach((value, key) => {
      const label = labels[key] || key;
      payload[label] = value === 'on' ? 'Да' : String(value).trim();
    });
    if (!fd.has('promo') && form.querySelector('input[name="promo"]')) {
      payload['Согласие на рассылку'] = 'Нет';
    }

    const res = await fetch(FORMSUBMIT_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  };

  if (bookingForm) {
    bookingForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = bookingForm.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.textContent : 'Отправить заявку';
      if (submitBtn) {
        submitBtn.textContent = 'Отправка…';
        submitBtn.disabled = true;
      }
      try {
        await sendFormToEmail(bookingForm, 'Онлайн-запись с сайта ДОМСО-ВЕРШЕНИЕ');
        if (submitBtn) submitBtn.textContent = 'Заявка отправлена ✓';
        setTimeout(() => {
          bookingForm.reset();
          if (submitBtn) {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
          }
          closeModal();
        }, 1400);
      } catch (err) {
        if (submitBtn) {
          submitBtn.textContent = 'Ошибка отправки';
          setTimeout(() => {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
          }, 2200);
        }
      }
    });
  }

  // Directions tabs
  const dirTabs = document.querySelectorAll('.dir-tab');
  const dirPanels = document.querySelectorAll('.dir-panel');

  dirTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetId = tab.getAttribute('aria-controls');

      dirTabs.forEach((t) => {
        const isTarget = t === tab;
        t.classList.toggle('is-active', isTarget);
        t.setAttribute('aria-selected', String(isTarget));
      });

      dirPanels.forEach((panel) => {
        const isMatch = panel.id === targetId;
        panel.classList.toggle('is-active', isMatch);
        panel.hidden = !isMatch;
      });
    });
  });

  // Switch directions tab automatically when clicking header dropdown links
  document.querySelectorAll('.nav__dropdown-link').forEach((link) => {
    link.addEventListener('click', () => {
      const href = link.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      const targetEl = document.querySelector(href);
      if (!targetEl) return;
      const parentPanel = targetEl.closest('.dir-panel');
      if (parentPanel && parentPanel.hidden) {
        const matchingTab = document.querySelector(`.dir-tab[aria-controls="${parentPanel.id}"]`);
        if (matchingTab) matchingTab.click();
      }
      if (mainNav && mainNav.classList.contains('is-open')) {
        mainNav.classList.remove('is-open');
        if (header) header.classList.remove('is-menu-open');
        if (burgerBtn) {
          burgerBtn.classList.remove('is-active');
          burgerBtn.setAttribute('aria-expanded', 'false');
        }
        document.body.style.overflow = '';
      }
    });
  });

  // Close mobile menu on any nav anchor click
  document.querySelectorAll('.nav__link[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => {
      if (mainNav && mainNav.classList.contains('is-open')) {
        mainNav.classList.remove('is-open');
        if (header) header.classList.remove('is-menu-open');
        if (burgerBtn) {
          burgerBtn.classList.remove('is-active');
          burgerBtn.setAttribute('aria-expanded', 'false');
        }
        document.body.style.overflow = '';
      }
    });
  });

  // Founder YouTube video embed on click
  const founderVideoBtn = document.getElementById('founder-video-btn');
  const founderVideoCard = document.getElementById('founder-video-card');
  if (founderVideoBtn && founderVideoCard) {
    founderVideoBtn.addEventListener('click', () => {
      const ytId = founderVideoCard.dataset.youtubeId || 'XsTWuu4zte4';
      founderVideoCard.classList.add('is-playing');
      founderVideoCard.innerHTML = `<iframe class="video-card__iframe" src="https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0" title="Видеообращение Роландса Лагоцкиса" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;
    });
  }

  // Reusable multi-card slider (Team & Geography)
  document.querySelectorAll('.slider').forEach((slider) => {
    const sliderId = slider.id;
    const track = slider.querySelector('.slider__track');
    const items = Array.from(track ? track.children : []);
    const prevBtn = document.querySelector(`[data-slider-prev="${sliderId}"]`);
    const nextBtn = document.querySelector(`[data-slider-next="${sliderId}"]`);
    const dotsWrap = document.querySelector(`[data-slider-dots="${sliderId}"]`);
    if (!track || items.length === 0) return;

    let currentPage = 0;

    const getPerView = () => {
      if (window.innerWidth <= 640) return Number(slider.dataset.perViewMobile || 1);
      if (window.innerWidth <= 960) return Number(slider.dataset.perViewTablet || 2);
      return Number(slider.dataset.perViewDesktop || 3);
    };

    const renderSlider = () => {
      const perView = getPerView();
      const totalPages = Math.max(1, Math.ceil(items.length / perView));
      if (currentPage >= totalPages) currentPage = totalPages - 1;
      if (currentPage < 0) currentPage = 0;

      const maxStartIndex = Math.max(0, items.length - perView);
      const startIndex = Math.min(currentPage * perView, maxStartIndex);
      const offset = items[startIndex] ? items[startIndex].offsetLeft : 0;
      track.style.transform = `translateX(-${offset}px)`;

      if (prevBtn) prevBtn.disabled = currentPage === 0;
      if (nextBtn) nextBtn.disabled = currentPage >= totalPages - 1;

      if (dotsWrap) {
        dotsWrap.innerHTML = '';
        for (let i = 0; i < totalPages; i++) {
          const dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'slider-dot' + (i === currentPage ? ' is-active' : '');
          dot.setAttribute('aria-label', `Слайд ${i + 1}`);
          dot.addEventListener('click', () => {
            currentPage = i;
            renderSlider();
          });
          dotsWrap.appendChild(dot);
        }
      }
    };

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (currentPage > 0) {
          currentPage -= 1;
          renderSlider();
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        const perView = getPerView();
        const totalPages = Math.max(1, Math.ceil(items.length / perView));
        if (currentPage < totalPages - 1) {
          currentPage += 1;
          renderSlider();
        }
      });
    }

    // Drag & touch swipe support
    const viewport = slider.querySelector('.slider__viewport');
    if (viewport) {
      let isPointerDown = false;
      let startX = 0;
      let currentOffset = 0;
      let deltaX = 0;
      let moved = false;

      viewport.addEventListener('dragstart', (e) => e.preventDefault());

      viewport.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        if (e.target.closest('button, a')) return;
        isPointerDown = true;
        moved = false;
        deltaX = 0;
        startX = e.clientX;
        const perView = getPerView();
        const maxStartIndex = Math.max(0, items.length - perView);
        const startIndex = Math.min(currentPage * perView, maxStartIndex);
        currentOffset = items[startIndex] ? items[startIndex].offsetLeft : 0;
        viewport.classList.add('is-dragging');
        viewport.setPointerCapture(e.pointerId);
      });

      viewport.addEventListener('pointermove', (e) => {
        if (!isPointerDown) return;
        deltaX = e.clientX - startX;
        if (Math.abs(deltaX) > 6) moved = true;
        track.style.transform = `translateX(${-currentOffset + deltaX}px)`;
      });

      const endDrag = (e) => {
        if (!isPointerDown) return;
        isPointerDown = false;
        viewport.classList.remove('is-dragging');
        if (viewport.hasPointerCapture && viewport.hasPointerCapture(e.pointerId)) {
          viewport.releasePointerCapture(e.pointerId);
        }
        const perView = getPerView();
        const totalPages = Math.max(1, Math.ceil(items.length / perView));
        const threshold = 50;
        if (deltaX < -threshold && currentPage < totalPages - 1) {
          currentPage += 1;
        } else if (deltaX > threshold && currentPage > 0) {
          currentPage -= 1;
        }
        renderSlider();
      };

      viewport.addEventListener('pointerup', endDrag);
      viewport.addEventListener('pointercancel', endDrag);

      viewport.addEventListener(
        'click',
        (e) => {
          if (moved) {
            e.preventDefault();
            e.stopPropagation();
            moved = false;
          }
        },
        true
      );
    }

    window.addEventListener('resize', renderSlider);
    renderSlider();
  });

  // Specialist detail modal
  const specModal = document.getElementById('specialist-modal');
  const specNameEl = document.getElementById('spec-modal-name');
  const specRoleEl = document.getElementById('spec-modal-role');
  const specBioEl = document.getElementById('spec-modal-bio');
  const specQuoteEl = document.getElementById('spec-modal-quote');

  const closeSpecModal = () => {
    if (!specModal) return;
    specModal.hidden = true;
    document.body.style.overflow = '';
  };

  document.querySelectorAll('[data-specialist-open]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!specModal) return;
      if (specNameEl) specNameEl.textContent = btn.dataset.name || '';
      if (specRoleEl) specRoleEl.textContent = btn.dataset.role || '';
      if (specBioEl) {
        specBioEl.innerHTML = '';
        const paragraphs = (btn.dataset.bio || '').split('||').filter(Boolean);
        paragraphs.forEach((text) => {
          const p = document.createElement('p');
          p.textContent = text.trim();
          specBioEl.appendChild(p);
        });
      }
      if (specQuoteEl) {
        const quote = (btn.dataset.quote || '').trim();
        specQuoteEl.textContent = quote;
        specQuoteEl.hidden = !quote;
      }
      specModal.hidden = false;
      document.body.style.overflow = 'hidden';
    });
  });

  document.querySelectorAll('[data-close-specialist]').forEach((el) => {
    el.addEventListener('click', closeSpecModal);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && specModal && !specModal.hidden) {
      closeSpecModal();
    }
  });

  // Reviews category filter
  const reviewFilterBtns = document.querySelectorAll('[data-review-filter]');
  const reviewCards = document.querySelectorAll('[data-review-cat]');
  reviewFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.reviewFilter;
      reviewFilterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      reviewCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.reviewCat === filter;
        card.hidden = !match;
      });
    });
  });

  // FAQ accordion (only one item open at a time)
  const faqTriggers = document.querySelectorAll('.faq-item__trigger');
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.faq-item');
      const panel = item ? item.querySelector('.faq-item__panel') : null;
      if (!item || !panel) return;
      const willOpen = !item.classList.contains('is-open');

      if (willOpen) {
        faqTriggers.forEach((otherTrigger) => {
          const otherItem = otherTrigger.closest('.faq-item');
          const otherPanel = otherItem ? otherItem.querySelector('.faq-item__panel') : null;
          if (otherItem && otherItem !== item) {
            otherItem.classList.remove('is-open');
            otherTrigger.setAttribute('aria-expanded', 'false');
            if (otherPanel) otherPanel.hidden = true;
          }
        });
      }

      item.classList.toggle('is-open', willOpen);
      trigger.setAttribute('aria-expanded', String(willOpen));
      panel.hidden = !willOpen;
    });
  });

  // Lead & Subscribe forms submission to Dom.So-Vershenie@yandex.ru
  const attachFormFeedback = (formId, successText, subject) => {
    const form = document.getElementById(formId);
    if (!form) return;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.textContent = 'Отправка…';
        submitBtn.disabled = true;
      }
      try {
        await sendFormToEmail(form, subject);
        if (submitBtn) submitBtn.textContent = successText;
        setTimeout(() => {
          form.reset();
          if (submitBtn) {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
          }
        }, 1800);
      } catch (err) {
        if (submitBtn) {
          submitBtn.textContent = 'Ошибка отправки';
          setTimeout(() => {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
          }, 2200);
        }
      }
    });
  };

  attachFormFeedback('lead-form', 'Заявка отправлена ✓', 'Новая заявка с сайта ДОМСО-ВЕРШЕНИЕ');
  attachFormFeedback('subscribe-form', 'Подписка оформлена ✓', 'Новая подписка на новости ДОМСО-ВЕРШЕНИЕ');
  attachFormFeedback('open-day-form', 'Вы записаны ✓', 'Регистрация на День открытых дверей (23 декабря)');

  // Phone input focus mask (+7 (000) 000-00-00) & live formatting
  document.querySelectorAll('input[data-phone-mask]').forEach((input) => {
    const maskPh = input.dataset.placeholderMask || '+7 (000) 000-00-00';

    const formatPhone = (raw) => {
      let digits = raw.replace(/\D/g, '');
      if (!digits) return '';
      if (digits[0] === '8') digits = '7' + digits.slice(1);
      if (digits[0] !== '7') digits = '7' + digits;
      digits = digits.slice(0, 11);

      let res = '+7';
      if (digits.length > 1) res += ' (' + digits.slice(1, 4);
      if (digits.length >= 4) res += ')';
      if (digits.length > 4) res += ' ' + digits.slice(4, 7);
      if (digits.length > 7) res += '-' + digits.slice(7, 9);
      if (digits.length > 9) res += '-' + digits.slice(9, 11);
      return res;
    };

    input.addEventListener('focus', () => {
      input.placeholder = maskPh;
    });

    input.addEventListener('blur', () => {
      if (!input.value) input.placeholder = ' ';
    });

    input.addEventListener('input', () => {
      input.value = formatPhone(input.value);
    });
  });

  // Cookie consent banner
  const cookieBanner = document.getElementById('cookie-banner');
  const cookieAcceptBtn = document.getElementById('cookie-accept-btn');
  if (cookieBanner && cookieAcceptBtn) {
    const STORAGE_KEY = 'domso_cookie_consent';
    let accepted = false;
    try {
      accepted = localStorage.getItem(STORAGE_KEY) === 'accepted';
    } catch (e) {
      accepted = false;
    }
    if (!accepted) {
      cookieBanner.hidden = false;
    }
    cookieAcceptBtn.addEventListener('click', () => {
      cookieBanner.hidden = true;
      try {
        localStorage.setItem(STORAGE_KEY, 'accepted');
      } catch (e) {
        // ignore storage restrictions
      }
    });
  }

  // 3D particle Question Mark animation in FAQ block
  (function initFaqQuestionParticles() {
    const stage = document.getElementById('faqQuestionStage');
    const canvas = document.getElementById('faqQuestionCanvas');
    if (!stage || !canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    const CONFIG = {
      particleCount: 1450,
      ambientCount: 55,
      assembleDuration: 2.5,
      maxRotationDeg: 26,
      rotationPeriodSec: 10,
      mouseRadius: 90,
      colors: [
        { hex: '#2c5c9c', weight: 0.45 },
        { hex: '#5c88c4', weight: 0.25 },
        { hex: '#01142e', weight: 0.15 },
        { hex: '#6B9E41', weight: 0.15 }
      ]
    };

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let particles = [];
    let ambient = [];
    let startTime = performance.now();
    let hasStarted = false;
    const mouse = { x: -9999, y: -9999, active: false };

    function pickColor() {
      let r = Math.random();
      for (let i = 0; i < CONFIG.colors.length; i++) {
        r -= CONFIG.colors[i].weight;
        if (r <= 0) return CONFIG.colors[i].hex;
      }
      return CONFIG.colors[0].hex;
    }

    function hexToRgb(hex) {
      const clean = hex.replace('#', '');
      const num = parseInt(clean, 16);
      return ((num >> 16) & 255) + ', ' + ((num >> 8) & 255) + ', ' + (num & 255);
    }

    function shuffle(arr) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
      }
      return arr;
    }

    function buildQuestionMarkPoints() {
      const mw = 300;
      const mh = 420;
      const off = document.createElement('canvas');
      off.width = mw;
      off.height = mh;
      const c = off.getContext('2d');

      // Draw a bold, sculptural question mark
      c.strokeStyle = '#000';
      c.fillStyle = '#000';
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.lineWidth = 54;

      c.beginPath();
      c.moveTo(86, 134);
      c.bezierCurveTo(84, 52, 224, 48, 224, 128);
      c.bezierCurveTo(224, 192, 152, 200, 150, 266);
      c.stroke();

      // Bottom dot of the question mark
      c.beginPath();
      c.arc(150, 352, 30, 0, Math.PI * 2);
      c.fill();

      const data = c.getImageData(0, 0, mw, mh).data;
      const pts = [];
      const step = 3;

      for (let y = 0; y < mh; y += step) {
        let inSeg = false;
        let segStart = 0;
        for (let x = 0; x <= mw; x++) {
          const filled = x < mw && data[(y * mw + x) * 4 + 3] > 120;
          if (filled && !inSeg) {
            inSeg = true;
            segStart = x;
          } else if (!filled && inSeg) {
            inSeg = false;
            const segEnd = x - 1;
            const center = (segStart + segEnd) * 0.5;
            const radius = Math.max((segEnd - segStart) * 0.5, 1);

            for (let sx = segStart; sx <= segEnd; sx += step) {
              const nx = (sx - center) / radius;
              const isEdge = Math.abs(nx) > 0.72;
              const maxZ = Math.sqrt(Math.max(0, 1 - nx * nx)) * radius * 0.88;
              const pt = {
                x: (sx - mw * 0.5) / mh,
                y: (y - mh * 0.5) / mh,
                maxZ: maxZ / mh,
                isEdge: isEdge
              };
              pts.push(pt);
              if (isEdge) pts.push(pt);
            }
          }
        }
      }
      return shuffle(pts).slice(0, CONFIG.particleCount);
    }

    const basePoints = buildQuestionMarkPoints();

    function initParticles() {
      const scale = Math.min(height * 1.04, width * 1.32);
      particles = basePoints.map((pt) => {
        const onShell = Math.random() < 0.68;
        const sign = Math.random() < 0.52 ? -1 : 1;
        const zLocal = onShell
          ? sign * pt.maxZ * (0.76 + Math.random() * 0.24)
          : (Math.random() * 2 - 1) * pt.maxZ * 0.72;

        const angle = Math.random() * Math.PI * 2;
        const spread = Math.max(width, height) * (0.34 + Math.random() * 0.36);

        return {
          tx: pt.x * scale,
          ty: pt.y * scale,
          tz: zLocal * scale,
          sx: Math.cos(angle) * spread,
          sy: Math.sin(angle) * spread * 0.78,
          sz: (Math.random() - 0.5) * 220,
          ox: 0,
          oy: 0,
          size: pt.isEdge ? 1.5 + Math.random() * 1.35 : 1.2 + Math.random() * 1.5,
          rgb: hexToRgb(pickColor()),
          alpha: 0.48 + Math.random() * 0.48,
          phase: Math.random() * Math.PI * 2,
          delay: Math.random() * 0.45
        };
      });

      ambient = [];
      for (let i = 0; i < CONFIG.ambientCount; i++) {
        ambient.push({
          x: (Math.random() - 0.5) * width * 0.88,
          y: (Math.random() - 0.5) * height * 0.88,
          vx: (Math.random() - 0.5) * 0.22,
          vy: -0.1 - Math.random() * 0.22,
          size: 1.1 + Math.random() * 1.7,
          rgb: hexToRgb(pickColor()),
          alpha: 0.14 + Math.random() * 0.24,
          phase: Math.random() * Math.PI * 2
        });
      }
      startTime = performance.now();
    }

    function resize() {
      const rect = stage.getBoundingClientRect();
      width = rect.width || stage.clientWidth || 460;
      height = rect.height || stage.clientHeight || 460;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initParticles();
    }

    function easeOutCubic(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    function render(now) {
      const elapsed = hasStarted ? (now - startTime) / 1000 : 0;
      const cx = width * 0.5;
      const cy = height * 0.5;
      const focal = 680;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < ambient.length; i++) {
        const a = ambient[i];
        a.x += a.vx + Math.sin(elapsed * 0.7 + a.phase) * 0.12;
        a.y += a.vy;
        if (a.y < -height * 0.5) a.y = height * 0.5;
        if (a.x < -width * 0.5) a.x = width * 0.5;
        if (a.x > width * 0.5) a.x = -width * 0.5;

        const twinkle = 0.7 + 0.3 * Math.sin(elapsed * 2 + a.phase);
        ctx.fillStyle = 'rgba(' + a.rgb + ', ' + (a.alpha * twinkle).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(cx + a.x, cy + a.y, a.size, 0, Math.PI * 2);
        ctx.fill();
      }

      const rotStart = CONFIG.assembleDuration * 0.82;
      const rotBlend = Math.min(Math.max((elapsed - rotStart) / 1.4, 0), 1);
      const maxRad = (CONFIG.maxRotationDeg * Math.PI) / 180;
      const rotY =
        Math.sin(((elapsed - rotStart) * Math.PI * 2) / CONFIG.rotationPeriodSec) *
        maxRad *
        easeOutCubic(rotBlend);

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const drawList = new Array(particles.length);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const localT = Math.min(Math.max((elapsed - p.delay) / (CONFIG.assembleDuration - p.delay), 0), 1);
        const ease = easeOutCubic(localT);

        const breath = 1 + Math.sin(elapsed * 1.4 + p.phase) * 0.012 * ease;
        const bx = p.tx * breath;
        const by = p.ty * breath + Math.sin(elapsed * 1.1 + p.phase) * 1.3 * ease;
        const bz = p.tz * breath;

        const rx = bx * cosY - bz * sinY;
        const rz = bx * sinY + bz * cosY;

        const x3d = p.sx + (rx - p.sx) * ease;
        const y3d = p.sy + (by - p.sy) * ease;
        const z3d = p.sz + (rz - p.sz) * ease;

        const persp = focal / (focal + z3d);
        let screenX = cx + x3d * persp;
        let screenY = cy + y3d * persp;

        if (mouse.active && ease > 0.75) {
          const dx = screenX - mouse.x;
          const dy = screenY - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < CONFIG.mouseRadius && dist > 0.1) {
            const force = (1 - dist / CONFIG.mouseRadius) * 15;
            p.ox += ((dx / dist) * force - p.ox) * 0.18;
            p.oy += ((dy / dist) * force - p.oy) * 0.18;
          } else {
            p.ox *= 0.9;
            p.oy *= 0.9;
          }
        } else {
          p.ox *= 0.9;
          p.oy *= 0.9;
        }

        screenX += p.ox;
        screenY += p.oy;

        const wave = 0.85 + 0.15 * Math.sin(elapsed * 2.2 - p.ty * 0.025);
        const depthAlpha = Math.max(0.32, Math.min(1, (persp - 0.72) * 2.4));

        drawList[i] = {
          x: screenX,
          y: screenY,
          z: z3d,
          r: Math.max(0.7, p.size * persp),
          rgb: p.rgb,
          a: p.alpha * wave * depthAlpha * (0.35 + 0.65 * ease)
        };
      }

      drawList.sort((a, b) => b.z - a.z);

      for (let i = 0; i < drawList.length; i++) {
        const d = drawList[i];
        ctx.fillStyle = 'rgba(' + d.rgb + ', ' + d.a.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }

      requestAnimationFrame(render);
    }

    stage.addEventListener('mousemove', (e) => {
      const rect = stage.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    });

    stage.addEventListener('mouseleave', () => {
      mouse.active = false;
    });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !hasStarted) {
              hasStarted = true;
              startTime = performance.now();
            }
          });
        },
        { threshold: 0.15 }
      );
      io.observe(stage);
    } else {
      hasStarted = true;
    }

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(resize);
      ro.observe(stage);
    } else {
      window.addEventListener('resize', resize);
    }

    resize();
    requestAnimationFrame(render);
  })();

  // Unified wave reveal & in-view vertical float animation
  const unifiedWave = document.querySelector('.unified-wave');
  if (unifiedWave) {
    if ('IntersectionObserver' in window) {
      const waveObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              requestAnimationFrame(() => unifiedWave.classList.add('is-visible'));
            }
            unifiedWave.classList.toggle('is-in-view', entry.isIntersecting);
          });
        },
        { threshold: 0.02 }
      );
      waveObserver.observe(unifiedWave);
    } else {
      unifiedWave.classList.add('is-visible', 'is-in-view');
    }
  }

  // Smooth scroll-reveal for all page blocks below the hero
  (function initScrollReveal() {
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) return;

    const revealGroups = [
      { selector: '#directions .section-header', stagger: 0 },
      { selector: '#directions .dir-tabs__nav, #directions .dir-tabs__panels', stagger: 100 },
      { selector: '#about .about__grid', stagger: 0 },
      { selector: '#actual .section-header', stagger: 0 },
      { selector: '#actual .actual-card', stagger: 95 },
      { selector: '#team .section-header', stagger: 0 },
      { selector: '#team .team-slider', stagger: 0 },
      { selector: '#reviews .section-header', stagger: 0 },
      { selector: '#reviews .review-card', stagger: 95 },
      { selector: '#contacts .lead-box', stagger: 0 },
      { selector: '#faq .section-header', stagger: 0 },
      { selector: '#faq .faq__list, #faq .faq__visual', stagger: 110 },
      { selector: '#subscribe .lead-box', stagger: 0 },
      { selector: '.footer__grid, .footer__bottom', stagger: 90 }
    ];

    const targets = [];
    revealGroups.forEach(({ selector, stagger }) => {
      const nodes = document.querySelectorAll(selector);
      nodes.forEach((el, idx) => {
        if (el.dataset.revealBound) return;
        el.dataset.revealBound = '1';
        const delay = stagger ? idx * stagger : 0;
        el.dataset.revealDelay = String(delay);
        targets.push(el);
      });
    });

    if (!targets.length) return;

    const cleanupReveal = (el) => {
      el.classList.remove('reveal-item', 'is-revealed');
      el.style.transitionDelay = '';
    };

    const revealEl = (el) => {
      if (el.classList.contains('is-revealed')) return;
      const delay = Number(el.dataset.revealDelay || 0);
      if (delay > 0) {
        el.style.transitionDelay = `${delay}ms`;
      }
      el.classList.add('is-revealed');
      window.setTimeout(() => cleanupReveal(el), 760 + delay);
    };

    document.documentElement.classList.add('js-reveal-ready');

    const viewportH = window.innerHeight || 900;
    const toObserve = [];

    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < viewportH * 0.96) {
        // Already visible or above the current scroll position — show immediately
        return;
      }
      el.classList.add('reveal-item');
      toObserve.push(el);
    });

    if (!toObserve.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          revealEl(entry.target);
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -48px 0px'
      }
    );

    toObserve.forEach((el) => observer.observe(el));
  })();

  // Custom transparent overlay scrollbar (full-bleed page, zero white track)
  (function initCustomScrollbar() {
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return;

    const track = document.createElement('div');
    track.className = 'custom-scrollbar';
    track.setAttribute('aria-hidden', 'true');

    const thumb = document.createElement('div');
    thumb.className = 'custom-scrollbar__thumb';
    track.appendChild(thumb);
    document.body.appendChild(track);

    let isDragging = false;
    let dragStartY = 0;
    let dragStartScroll = 0;
    let rafId = 0;

    const headerEl = document.querySelector('.header');

    const updateThumb = () => {
      rafId = 0;
      const docEl = document.documentElement;
      const scrollHeight = docEl.scrollHeight;
      const clientHeight = window.innerHeight;
      const maxScroll = scrollHeight - clientHeight;

      if (maxScroll <= 0) {
        track.style.display = 'none';
        return;
      }
      track.style.display = '';

      const topOffset = headerEl ? Math.max(4, Math.round(headerEl.getBoundingClientRect().bottom) + 6) : 4;
      track.style.top = `${topOffset}px`;

      const trackHeight = track.clientHeight;
      const thumbHeight = Math.max(48, Math.round((clientHeight / scrollHeight) * trackHeight));
      const maxThumbTop = trackHeight - thumbHeight;
      const scrollRatio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const thumbTop = scrollRatio * maxThumbTop;

      thumb.style.height = `${thumbHeight}px`;
      thumb.style.transform = `translate3d(0, ${thumbTop}px, 0)`;
    };

    const scheduleUpdate = () => {
      if (!rafId) rafId = requestAnimationFrame(updateThumb);
    };

    thumb.addEventListener('pointerdown', (e) => {
      isDragging = true;
      dragStartY = e.clientY;
      dragStartScroll = window.scrollY;
      thumb.classList.add('is-dragging');
      thumb.setPointerCapture(e.pointerId);
      document.documentElement.style.scrollBehavior = 'auto';
      e.preventDefault();
    });

    thumb.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const docEl = document.documentElement;
      const maxScroll = docEl.scrollHeight - window.innerHeight;
      const maxThumbTop = track.clientHeight - thumb.clientHeight;
      if (maxThumbTop <= 0) return;

      const deltaY = e.clientY - dragStartY;
      const nextScroll = dragStartScroll + (deltaY / maxThumbTop) * maxScroll;
      window.scrollTo(0, Math.min(maxScroll, Math.max(0, nextScroll)));
    });

    const endDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      thumb.classList.remove('is-dragging');
      document.documentElement.style.scrollBehavior = '';
    };

    thumb.addEventListener('pointerup', endDrag);
    thumb.addEventListener('pointercancel', endDrag);

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(scheduleUpdate).observe(document.body);
    }

    updateThumb();
  })();

  // Fit hero wordmark & subtitle lines to match exact right edge of hero subtitle
  (function initHeroTitleFit() {
    const title = document.getElementById('hero-title');
    if (!title) return;
    const brandImg = title.querySelector('.hero__title-brand-img');
    const lines = title.querySelectorAll('.hero__title-fit');
    const heroContent = title.closest('.hero__content');
    const subtitle = heroContent?.querySelector('.hero__subtitle');
    const facts = heroContent?.querySelector('.hero__facts');
    if (!brandImg || !lines.length) return;

    const getSubtitleTextWidth = () => {
      if (!subtitle || window.innerWidth <= 640) return 0;
      const range = document.createRange();
      range.selectNodeContents(subtitle);
      const rects = Array.from(range.getClientRects()).filter((r) => r.width > 1 && r.height > 1);
      if (!rects.length) return 0;
      const maxRight = Math.max(...rects.map((r) => r.right));
      const titleLeft = title.getBoundingClientRect().left;
      const measured = maxRight - titleLeft;
      const parentMax = title.parentElement ? title.parentElement.clientWidth : measured;
      return measured > 200 ? Math.min(measured, parentMax) : 0;
    };

    const fit = () => {
      title.style.width = '';
      if (facts) facts.style.maxWidth = '';
      const subW = getSubtitleTextWidth();
      if (subW > 0) {
        const wPx = `${subW.toFixed(1)}px`;
        title.style.width = wPx;
        if (facts) facts.style.maxWidth = wPx;
      }

      const targetW = brandImg.getBoundingClientRect().width || title.clientWidth;
      if (!targetW || targetW < 100) return;

      lines.forEach((line) => {
        let size = 40;
        line.style.fontSize = `${size}px`;
        for (let i = 0; i < 5; i++) {
          const curW = line.getBoundingClientRect().width;
          if (!curW) break;
          if (Math.abs(curW - targetW) < 0.25) break;
          size = (size * targetW) / curW;
          line.style.fontSize = `${size.toFixed(2)}px`;
        }
      });
    };

    fit();
    if (document.fonts) {
      if (document.fonts.ready) {
        document.fonts.ready.then(fit);
      }
      if (typeof document.fonts.addEventListener === 'function') {
        document.fonts.addEventListener('loadingdone', fit);
      }
    }
    if (!brandImg.complete) {
      brandImg.addEventListener('load', fit, { once: true });
    }
    window.addEventListener('load', fit);
    window.addEventListener('resize', fit);
  })();
});
