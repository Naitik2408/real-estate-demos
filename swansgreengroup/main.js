/* ==========================================================================
   Swansgreen Group — Interactive Client Logic
   Native <dialog>, Lightbox, Accessible Tabs, Property Finder Quiz, Forms
   ========================================================================== */

(() => {
  'use strict';

  /* 1. Sticky Header Elevation */
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* 2. Mobile Navigation Toggle */
  const mobileToggle = document.getElementById('mobile-nav-toggle');
  const mobilePanel = document.getElementById('mobile-nav-panel');
  if (mobileToggle && mobilePanel) {
    const closeMobileNav = () => {
      mobilePanel.hidden = true;
      mobileToggle.setAttribute('aria-expanded', 'false');
    };
    mobileToggle.addEventListener('click', () => {
      const next = mobilePanel.hidden;
      mobilePanel.hidden = !next;
      mobileToggle.setAttribute('aria-expanded', String(next));
    });
    mobilePanel.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileNav);
    });
  }

  /* 3. Native <dialog> Progressive Light-Dismiss Fallback (closedby="any") */
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e, dialog);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e, dialog)) dialog.close();
      });
    });
  }

  /* Reset dialog.returnValue on close to prevent stale values leaking */
  document.querySelectorAll('dialog').forEach((dialog) => {
    dialog.addEventListener('close', () => {
      dialog.returnValue = '';
    });
  });

  /* 4. Enquiry / Brochure / Quick Call Modal Orchestration */
  const enquiryDialog = document.getElementById('enquiry-dialog');
  const enquiryHeading = document.getElementById('enquiry-dialog-title');
  const enquirySub = document.getElementById('enquiry-dialog-subtitle');
  const enquiryProjectSelect = document.getElementById('modal-project');
  const enquiryContextInput = document.getElementById('modal-context');
  const enquirySubmitBtn = document.getElementById('modal-submit-btn');

  document.querySelectorAll('[data-open-modal]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const type = trigger.getAttribute('data-open-modal');
      const project = trigger.getAttribute('data-project') || 'The Abhiram City';

      if (type === 'quiz') {
        openQuiz();
        return;
      }

      if (!enquiryDialog) return;

      const copyMap = {
        enquiry: {
          title: `Enquire About ${project}`,
          sub: 'Get floor plans, RERA details, and current availability directly from our Patna desk.',
          cta: 'Request Details'
        },
        call: {
          title: 'Request a Quick Call',
          sub: 'Our Patna property advisor will call you back within 15 minutes during business hours.',
          cta: 'Request Callback'
        },
        brochure: {
          title: 'Download Project Brochure',
          sub: 'Receive the complete PDF brochure with unit plans, specifications, and payment schedule.',
          cta: 'Unlock Brochure PDF'
        },
        visit: {
          title: 'Book a Guided Site Visit',
          sub: 'Schedule a personal tour of The Abhiram City, Gokuldham City, or our plotted townships in Patna.',
          cta: 'Confirm Site Visit'
        }
      };

      const cfg = copyMap[type] || copyMap.enquiry;
      if (enquiryHeading) enquiryHeading.textContent = cfg.title;
      if (enquirySub) enquirySub.textContent = cfg.sub;
      if (enquirySubmitBtn) enquirySubmitBtn.textContent = cfg.cta;
      if (enquiryContextInput) enquiryContextInput.value = type;
      if (enquiryProjectSelect) {
        const match = Array.from(enquiryProjectSelect.options).find((o) => o.value === project);
        if (match) enquiryProjectSelect.value = project;
      }

      const status = enquiryDialog.querySelector('.form-status');
      if (status) {
        status.hidden = true;
        status.textContent = '';
      }
      enquiryDialog.showModal();
    });
  });

  /* 5. Gallery Lightbox (<dialog>) */
  const lightboxDialog = document.getElementById('lightbox-dialog');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const galleryTiles = Array.from(document.querySelectorAll('.gallery-tile'));
  let currentGalleryIndex = 0;

  const renderLightbox = (index) => {
    if (!galleryTiles.length || !lightboxImg) return;
    currentGalleryIndex = (index + galleryTiles.length) % galleryTiles.length;
    const tile = galleryTiles[currentGalleryIndex];
    const img = tile.querySelector('img');
    const caption = tile.getAttribute('data-caption') || img?.alt || '';
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    if (lightboxCaption) lightboxCaption.textContent = caption;
    if (lightboxCounter) lightboxCounter.textContent = `${currentGalleryIndex + 1} / ${galleryTiles.length}`;
  };

  galleryTiles.forEach((tile, idx) => {
    tile.addEventListener('click', () => {
      renderLightbox(idx);
      lightboxDialog?.showModal();
    });
  });

  document.getElementById('lightbox-prev')?.addEventListener('click', () => renderLightbox(currentGalleryIndex - 1));
  document.getElementById('lightbox-next')?.addEventListener('click', () => renderLightbox(currentGalleryIndex + 1));

  lightboxDialog?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') renderLightbox(currentGalleryIndex - 1);
    if (e.key === 'ArrowRight') renderLightbox(currentGalleryIndex + 1);
  });

  /* 6. Accessible Tabs (Abhiram City Floor Plans, Specifications & Payment Plan) */
  const tablist = document.querySelector('[focusgroup^="tablist"]');
  if (tablist) {
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const panels = tabs.map((tab) => document.querySelector(`[role="tabpanel"][aria-labelledby="${tab.id}"]`));

    const selectTab = (targetTab, moveFocus = false) => {
      tabs.forEach((tab, i) => {
        const isSelected = tab === targetTab;
        tab.setAttribute('aria-selected', String(isSelected));
        tab.toggleAttribute('focusgroupstart', isSelected);
        if (!('focusGroup' in HTMLElement.prototype)) {
          tab.tabIndex = isSelected ? 0 : -1;
        }
        const panel = panels[i];
        if (panel) {
          if (isSelected) {
            panel.hidden = false;
            panel.tabIndex = 0;
          } else {
            panel.hidden = 'until-found';
            panel.removeAttribute('tabindex');
          }
        }
      });
      targetTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      if (moveFocus) targetTab.focus();
    };

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => selectTab(tab));
      tab.addEventListener('keydown', (e) => {
        const idx = tabs.indexOf(tab);
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          selectTab(tabs[(idx + 1) % tabs.length], true);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          selectTab(tabs[(idx - 1 + tabs.length) % tabs.length], true);
        } else if (e.key === 'Home') {
          e.preventDefault();
          selectTab(tabs[0], true);
        } else if (e.key === 'End') {
          e.preventDefault();
          selectTab(tabs[tabs.length - 1], true);
        }
      });
    });

    /* Sync tab state when browser find-in-page reveals a hidden="until-found" panel */
    panels.forEach((panel, i) => {
      panel?.addEventListener('beforematch', () => {
        selectTab(tabs[i]);
      });
    });
  }

  /* 7. Interactive Property Finder Quiz (<dialog>) */
  const quizDialog = document.getElementById('quiz-dialog');
  const quizContainer = document.getElementById('quiz-stage');

  const quizSteps = [
    {
      question: 'What type of property are you looking for in Patna?',
      options: [
        { label: '1, 2 or 3 BHK Residential Apartment', tag: 'apartment' },
        { label: 'Freehold Residential Plot', tag: 'plot' },
        { label: 'Independent Duplex / Township Home', tag: 'duplex' },
        { label: 'Long-Term Land Investment', tag: 'invest' }
      ]
    },
    {
      question: 'Which Patna corridor suits your daily commute best?',
      options: [
        { label: 'Jaganpura / Chainpur / Kankarbagh Side', tag: 'jaganpura' },
        { label: 'Udaini / Sampatchak Road', tag: 'sampatchak' },
        { label: 'Bihta (IIT Patna & Airport Corridor)', tag: 'bihta' },
        { label: 'Sonpur or Naubatpur Growth Belt', tag: 'sonpur' }
      ]
    },
    {
      question: 'What is your preferred configuration or plot size?',
      options: [
        { label: '1 BHK Compact (600 sq. ft.)', tag: '1bhk' },
        { label: '2 BHK Family Home (945 – 1,150 sq. ft.)', tag: '2bhk' },
        { label: '3 BHK Spacious Residence (1,480 – 1,662 sq. ft.)', tag: '3bhk' },
        { label: '1,000 – 2,400 sq. ft. Freehold Plot', tag: 'plotsize' }
      ]
    },
    {
      question: 'How do you plan to structure your purchase?',
      options: [
        { label: 'Construction-Linked Payment Plan (10% Booking)', tag: 'clp' },
        { label: 'Down Payment Plan (Fast-Track Settlement)', tag: 'dpp' },
        { label: 'Home Loan Assisted Purchase', tag: 'loan' }
      ]
    }
  ];

  let quizIndex = 0;
  let quizAnswers = [];

  const getRecommendation = () => {
    const joined = quizAnswers.join(' ');
    if (joined.includes('plot') || joined.includes('bihta') || joined.includes('plotsize')) {
      return {
        project: 'Swansgreen Homes — Bihta & Sonpur Plots',
        reason: 'Best fit for clear-title freehold residential plots along Patna’s fastest-appreciating airport and ring-road corridors.'
      };
    }
    if (joined.includes('sampatchak')) {
      return {
        project: 'Vrindavan Dham — Udaini, Sampatchak',
        reason: 'RERA-registered G+6 residential blocks offering modern 2 & 3 BHK apartments on New Jaganpura Road.'
      };
    }
    return {
      project: 'The Abhiram City — Chainpur, Jaganpura',
      reason: 'Our flagship RERA-registered G+6, 3-tower community with 1, 2 & 3 BHK homes (600–1,662 sq. ft.), rooftop swimming pool, and 20+ amenities near Bishop Scott Boys School.'
    };
  };

  const renderQuiz = () => {
    if (!quizContainer) return;
    if (quizIndex < quizSteps.length) {
      const step = quizSteps[quizIndex];
      const pct = Math.round((quizIndex / quizSteps.length) * 100);
      quizContainer.innerHTML = `
        <div class="quiz-progress">
          <span>Question ${quizIndex + 1} of ${quizSteps.length}</span>
          <span>${pct}%</span>
        </div>
        <div class="quiz-bar"><div class="quiz-bar__fill" style="width:${pct}%"></div></div>
        <h2 class="section-subheading" style="margin-top:0">${step.question}</h2>
        <div class="quiz-options">
          ${step.options
            .map(
              (opt) =>
                `<button type="button" class="quiz-option" data-quiz-tag="${opt.tag}">
                  <span>${opt.label}</span>
                  <span aria-hidden="true">→</span>
                </button>`
            )
            .join('')}
        </div>
      `;
      quizContainer.querySelectorAll('[data-quiz-tag]').forEach((btn) => {
        btn.addEventListener('click', () => {
          quizAnswers.push(btn.getAttribute('data-quiz-tag'));
          quizIndex += 1;
          renderQuiz();
        });
      });
    } else {
      const rec = getRecommendation();
      quizContainer.innerHTML = `
        <div class="quiz-progress">
          <span>Your Match</span>
          <span>100%</span>
        </div>
        <div class="quiz-bar"><div class="quiz-bar__fill" style="width:100%"></div></div>
        <div class="quiz-recommendation">
          <p style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.12em;color:var(--navy);font-weight:600;">Recommended Project</p>
          <h2 class="section-subheading" style="margin-top:0.35rem">${rec.project}</h2>
          <p class="editorial-copy" style="margin-top:0.5rem;font-size:0.92rem">${rec.reason}</p>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:0.75rem;">
          <button type="button" class="btn btn--navy" id="quiz-enquire-btn">Get Price Sheet & Floor Plans</button>
          <button type="button" class="btn btn--sand" id="quiz-restart-btn">Retake Quiz</button>
        </div>
      `;
      document.getElementById('quiz-enquire-btn')?.addEventListener('click', () => {
        quizDialog?.close();
        if (enquiryDialog) {
          if (enquiryHeading) enquiryHeading.textContent = `Enquire About ${rec.project}`;
          if (enquirySub) enquirySub.textContent = 'Share your details and our Patna team will send the tailored unit plans and payment schedule.';
          if (enquirySubmitBtn) enquirySubmitBtn.textContent = 'Request Details';
          enquiryDialog.showModal();
        }
      });
      document.getElementById('quiz-restart-btn')?.addEventListener('click', () => {
        quizIndex = 0;
        quizAnswers = [];
        renderQuiz();
      });
    }
  };

  function openQuiz() {
    quizIndex = 0;
    quizAnswers = [];
    renderQuiz();
    quizDialog?.showModal();
  }

  /* 8. Accessible Form Validation & Submission (Blur + Submit, Clear on Input) */
  const setupForm = (form) => {
    const fields = Array.from(form.querySelectorAll('input[required], select[required], textarea[required]'));
    const statusBox = form.querySelector('.form-status');
    const submitBtn = form.querySelector('button[type="submit"]');

    const getErrorEl = (field) => {
      const id = field.getAttribute('aria-describedby');
      return id ? document.getElementById(id) : null;
    };

    const validateField = (field) => {
      const errEl = getErrorEl(field);
      let msg = '';
      if (field.validity.valueMissing) {
        msg = 'This field is required.';
      } else if (field.type === 'email' && field.validity.typeMismatch) {
        msg = 'Please enter a valid email address.';
      } else if (field.type === 'tel' && field.value.replace(/\D/g, '').length < 10) {
        msg = 'Please enter a valid 10-digit mobile number.';
      }

      field.setCustomValidity(msg);
      field.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (errEl) errEl.textContent = msg;
      return !msg;
    };

    fields.forEach((field) => {
      let touched = false;
      field.addEventListener('input', () => {
        touched = true;
        field.setCustomValidity('');
        field.removeAttribute('aria-invalid');
        const errEl = getErrorEl(field);
        if (errEl) errEl.textContent = '';
      });
      field.addEventListener('blur', () => {
        if (touched) validateField(field);
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let firstInvalid = null;
      fields.forEach((field) => {
        const ok = validateField(field);
        if (!ok && !firstInvalid) firstInvalid = field;
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      const formData = new FormData(form);
      const name = formData.get('full_name') || 'there';
      const project = formData.get('project') || 'Swansgreen Group';

      setTimeout(() => {
        if (statusBox) {
          statusBox.hidden = false;
          statusBox.textContent = `Thank you, ${name}. Your request for ${project} has been registered. Our Patna booking desk (+91 92641 92603) will connect with you shortly.`;
        }
        form.reset();
        fields.forEach((f) => f.removeAttribute('aria-invalid'));
        if (submitBtn) submitBtn.disabled = false;
      }, 350);
    });
  };

  document.querySelectorAll('form[data-validate-form]').forEach(setupForm);

  /* 9. Marquee Pause/Play Toggle (WCAG 2.2.2) */
  const marqueeTrack = document.getElementById('marquee-track');
  const marqueeToggle = document.getElementById('marquee-toggle');
  if (marqueeTrack && marqueeToggle) {
    marqueeToggle.addEventListener('click', () => {
      const paused = marqueeTrack.classList.toggle('is-paused');
      marqueeToggle.textContent = paused ? 'Play' : 'Pause';
    });
  }

  /* 10. Scroll Reveal Fallback (only when CSS view() timeline is unsupported) */
  if (
    !CSS.supports('(animation-timeline: view()) and (animation-range: entry)') &&
    window.matchMedia('(prefers-reduced-motion: no-preference)').matches
  ) {
    const revealEls = document.querySelectorAll('.reveal, .amenity-item, .gallery-tile, .expert-card');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => {
      el.classList.add('js-reveal-ready');
      io.observe(el);
    });
  }
})();
