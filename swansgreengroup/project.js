/* ==========================================================================
   Swansgreen Group — Dynamic Project Detail Page Controller
   Populates project.html from ?id=<slug>, drives carousel, lightbox,
   tabs, amenities toggle, description toggle, EMI calculator & modals.
   ========================================================================== */

(() => {
  'use strict';

  const projects = window.SWANSGREEN_PROJECTS || {};
  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get('id') || 'the-abhiram-city';
  const project = projects[requestedId] || projects['the-abhiram-city'];

  if (!project) return;

  /* Update Page Title & Meta */
  document.title = `${project.name} | Swansgreen Group Patna`;

  /* 1. Transparent-to-White Header on Scroll */
  const header = document.querySelector('.detail-header');
  const syncHeader = () => header?.classList.toggle('is-scrolled', window.scrollY > 40);
  window.addEventListener('scroll', syncHeader, { passive: true });
  syncHeader();

  /* Mobile Drawer */
  const mobileBtn = document.getElementById('detail-mobile-toggle');
  const mobileDrawer = document.getElementById('detail-mobile-drawer');
  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener('click', () => {
      const next = mobileDrawer.hidden;
      mobileDrawer.hidden = !next;
      mobileBtn.setAttribute('aria-expanded', String(next));
    });
    mobileDrawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        mobileDrawer.hidden = true;
        mobileBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* 2. Populate Hero & Carousel */
  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  setText('hero-location', project.locationTrail);
  setText('hero-title', project.heroTitle);
  setText('hero-status-badge', project.statusBadge);
  setText('hero-type-badge', project.typeBadge);
  setText('hero-price', project.priceLabel);
  setText('hero-price-note', project.startingPriceNote);
  setText('mobile-bar-title', project.name);
  setText('mobile-bar-price', project.priceLabel);

  const waText = encodeURIComponent(`Hello Swansgreen Group, I would like floor plans and pricing for ${project.name} (${project.shortLocation}).`);
  const waHref = `https://wa.me/919264192603?text=${waText}`;
  document.querySelectorAll('[data-wa-link]').forEach((a) => {
    a.href = waHref;
  });

  /* Key Facts Strip */
  const factsEl = document.getElementById('hero-facts');
  if (factsEl) {
    factsEl.innerHTML = project.stats
      .map(
        (s) => `
      <div class="hero-fact-cell">
        <span class="hero-fact-cell__val">${s.value}</span>
        <span class="hero-fact-cell__lbl">${s.label}</span>
      </div>`
      )
      .join('');
  }

  /* Hero Slides, Thumbnails & Auto-Scroll Carousel */
  const heroSection = document.querySelector('.hero-carousel');
  const slidesWrap = document.getElementById('hero-slides');
  const thumbsWrap = document.getElementById('hero-thumbs');
  const thumbCounter = document.getElementById('thumb-counter');
  let activeSlide = 0;
  let autoSlideTimer = null;

  if (slidesWrap && thumbsWrap) {
    slidesWrap.innerHTML = project.gallery
      .map(
        (g, idx) =>
          `<img src="${g.src}" alt="${g.caption}" class="hero-slide${idx === 0 ? ' is-active' : ''}" ${idx === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}>`
      )
      .join('');

    thumbsWrap.innerHTML = project.gallery
      .slice(0, 4)
      .map(
        (g, idx) =>
          `<button type="button" class="hero-thumb${idx === 0 ? ' is-active' : ''}" data-slide-idx="${idx}" aria-label="View photo ${idx + 1}">
            <img src="${g.src}" alt="">
          </button>`
      )
      .join('');
  }

  const updateSlide = (nextIdx) => {
    const total = project.gallery.length;
    activeSlide = (nextIdx + total) % total;
    document.querySelectorAll('.hero-slide').forEach((img, i) => {
      img.classList.toggle('is-active', i === activeSlide);
    });
    document.querySelectorAll('.hero-thumb').forEach((btn, i) => {
      btn.classList.toggle('is-active', i === activeSlide);
    });
    if (thumbCounter) thumbCounter.textContent = `${activeSlide + 1} / ${total}`;
  };

  const stopAutoSlide = () => {
    if (autoSlideTimer) {
      clearInterval(autoSlideTimer);
      autoSlideTimer = null;
    }
  };

  const startAutoSlide = () => {
    stopAutoSlide();
    if (project.gallery && project.gallery.length > 1) {
      autoSlideTimer = setInterval(() => {
        updateSlide(activeSlide + 1);
      }, 4000);
    }
  };

  updateSlide(0);
  startAutoSlide();

  // Resume auto-slide if document visibility changes back to visible
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAutoSlide();
    else startAutoSlide();
  });

  const manualStep = (idx) => {
    updateSlide(idx);
    startAutoSlide();
  };

  document.getElementById('hero-prev')?.addEventListener('click', () => manualStep(activeSlide - 1));
  document.getElementById('hero-next')?.addEventListener('click', () => manualStep(activeSlide + 1));
  document.getElementById('thumb-prev')?.addEventListener('click', () => manualStep(activeSlide - 1));
  document.getElementById('thumb-next')?.addEventListener('click', () => manualStep(activeSlide + 1));
  thumbsWrap?.querySelectorAll('[data-slide-idx]').forEach((btn) => {
    btn.addEventListener('click', () => manualStep(Number(btn.getAttribute('data-slide-idx'))));
  });

  heroSection?.addEventListener('mouseenter', stopAutoSlide);
  heroSection?.addEventListener('mouseleave', startAutoSlide);
  heroSection?.addEventListener('focusin', stopAutoSlide);
  heroSection?.addEventListener('focusout', startAutoSlide);

  /* 3. Amenities Pill Grid with Load More */
  const amenitiesGrid = document.getElementById('amenities-pill-grid');
  const loadMoreBtn = document.getElementById('amenities-load-more');
  if (amenitiesGrid) {
    amenitiesGrid.innerHTML = project.amenities
      .map(
        (item, idx) => `
      <div class="amenity-pill"${idx >= 6 ? ' hidden' : ''}>
        <span class="amenity-pill__check" aria-hidden="true">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
        </span>
        <span>${item}</span>
      </div>`
      )
      .join('');

    if (loadMoreBtn) {
      if (project.amenities.length <= 6) {
        loadMoreBtn.hidden = true;
      } else {
        loadMoreBtn.addEventListener('click', () => {
          amenitiesGrid.querySelectorAll('.amenity-pill[hidden]').forEach((el) => {
            el.hidden = false;
          });
          loadMoreBtn.hidden = true;
        });
      }
    }
  }

  /* 4. Description Card with Read More / Read Less */
  const descShortEl = document.getElementById('desc-short');
  const descExtraEl = document.getElementById('desc-extra');
  const descHighlightsEl = document.getElementById('desc-highlights');
  const descToggleBtn = document.getElementById('desc-read-more');

  if (descShortEl) descShortEl.textContent = project.descriptionShort;
  if (descExtraEl) {
    descExtraEl.innerHTML = project.descriptionFull.map((p) => `<p>${p}</p>`).join('');
  }
  if (descHighlightsEl) {
    descHighlightsEl.innerHTML = project.highlights.map((h) => `<li>${h}</li>`).join('');
  }
  if (descToggleBtn && descExtraEl) {
    descToggleBtn.addEventListener('click', () => {
      const expanded = !descExtraEl.hidden;
      descExtraEl.hidden = expanded;
      descToggleBtn.textContent = expanded ? 'Read More' : 'Read Less';
    });
  }

  /* 5. Unit Plans, Payment Schedule & Specifications Tabs */
  const unitsWrap = document.getElementById('panel-units-grid');
  if (unitsWrap) {
    unitsWrap.innerHTML = project.unitPlans
      .map(
        (u) => `
      <div class="unit-box">
        <div class="unit-box__head">
          <h3 class="unit-box__title">${u.title}</h3>
          <span class="unit-box__tag">${u.tower}</span>
        </div>
        <table class="kv-table">
          <tbody>
            ${u.rows.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>`
      )
      .join('');
  }

  const clpBody = document.getElementById('payment-clp-body');
  if (clpBody) {
    clpBody.innerHTML = project.paymentPlan.map(([m, p]) => `<tr><td>${m}</td><td>${p}</td></tr>`).join('');
  }
  const dppBody = document.getElementById('payment-dpp-body');
  if (dppBody) {
    dppBody.innerHTML = project.downPaymentPlan.map(([m, p]) => `<tr><td>${m}</td><td>${p}</td></tr>`).join('');
  }
  setText('payment-charges-note', project.otherChargesNote);

  const specsWrap = document.getElementById('panel-specs-grid');
  if (specsWrap) {
    specsWrap.innerHTML = project.specs
      .map((s) => `<div class="spec-mini"><h4>${s.title}</h4><p>${s.text}</p></div>`)
      .join('');
  }

  /* Accessible Tab Controller */
  const tablist = document.querySelector('[focusgroup^="tablist"]');
  if (tablist) {
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const panels = tabs.map((t) => document.querySelector(`[role="tabpanel"][aria-labelledby="${t.id}"]`));

    const activate = (target, focusIt = false) => {
      tabs.forEach((t, i) => {
        const on = t === target;
        t.setAttribute('aria-selected', String(on));
        t.toggleAttribute('focusgroupstart', on);
        if (!('focusGroup' in HTMLElement.prototype)) t.tabIndex = on ? 0 : -1;
        if (panels[i]) {
          panels[i].hidden = on ? false : 'until-found';
          if (on) panels[i].tabIndex = 0;
          else panels[i].removeAttribute('tabindex');
        }
      });
      if (focusIt) target.focus();
    };

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', (e) => {
        const i = tabs.indexOf(tab);
        if (e.key === 'ArrowRight') { e.preventDefault(); activate(tabs[(i + 1) % tabs.length], true); }
        if (e.key === 'ArrowLeft')  { e.preventDefault(); activate(tabs[(i - 1 + tabs.length) % tabs.length], true); }
        if (e.key === 'Home')       { e.preventDefault(); activate(tabs[0], true); }
        if (e.key === 'End')        { e.preventDefault(); activate(tabs[tabs.length - 1], true); }
      });
    });

    panels.forEach((p, i) => {
      p?.addEventListener('beforematch', () => activate(tabs[i]));
    });
  }

  /* 6. Listing Details & RERA Permit */
  const detailsBody = document.getElementById('listing-details-body');
  if (detailsBody) {
    const rows = [
      ['Location', project.fullAddress],
      ['Structure / Type', project.structure],
      ['Project Scale', project.landArea],
      ['Developer', project.developer],
      ['Architect / Design', project.architect],
      ['Possession / Status', project.possession]
    ];
    detailsBody.innerHTML = rows.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('');
  }
  setText('rera-code-label', project.rera);

  /* 7. Location & Visual Interactive Map Embed */
  setText('location-address-text', project.fullAddress);
  const mapsLink = document.getElementById('open-maps-link');
  if (mapsLink) {
    mapsLink.href = `https://www.google.com/maps/search/?api=1&query=${project.mapsQuery}`;
  }
  const mapIframe = document.getElementById('location-map-iframe');
  if (mapIframe) {
    // OpenStreetMap embeds reliably without API keys or HTTP 404/Permission Denied errors
    const osmBbox = project.osmBbox || '85.135,25.570,85.185,25.610';
    const osmMarker = project.osmMarker || '25.588,85.158';
    mapIframe.src = `https://www.openstreetmap.org/export/embed.html?bbox=${osmBbox}&layer=mapnik&marker=${osmMarker}`;
    mapIframe.title = `${project.name} — Interactive Map Location`;
  }
  const nearbyList = document.getElementById('nearby-list');
  if (nearbyList) {
    nearbyList.innerHTML = project.nearby
      .map(
        (n) => `
      <div class="nearby-item">
        <span class="nearby-item__time">${n.time}</span>
        <div>
          <div style="font-weight:500;color:var(--navy-deep);font-size:0.9rem;">${n.place}</div>
          <div style="font-size:0.78rem;color:var(--ink-muted);">${n.note}</div>
        </div>
      </div>`
      )
      .join('');
  }

  /* 8. Sidebar: Other Swansgreen Projects List */
  const otherList = document.getElementById('other-projects-list');
  if (otherList) {
    otherList.innerHTML = Object.values(projects)
      .map(
        (p) => `
      <li>
        <a href="project.html?id=${p.id}"${p.id === project.id ? ' aria-current="page"' : ''}>
          <span>${p.name}</span>
          <span aria-hidden="true">&rarr;</span>
        </a>
      </li>`
      )
      .join('');
  }

  /* 9. Home Loan / EMI Calculator (Matching RO-S-04254) */
  const priceSlider = document.getElementById('calc-price');
  const tenureSlider = document.getElementById('calc-tenure');
  const downSlider = document.getElementById('calc-down');
  const rateSlider = document.getElementById('calc-rate');

  const formatINR = (num) => '₹' + Math.round(num).toLocaleString('en-IN');

  if (priceSlider && tenureSlider && downSlider && rateSlider) {
    priceSlider.value = String(project.defaultEmiPrice || 5200000);

    const syncSliderFill = (slider) => {
      const min = Number(slider.min);
      const max = Number(slider.max);
      const val = Number(slider.value);
      const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
      slider.style.setProperty('--pct', `${pct}%`);
    };

    const recalc = () => {
      [priceSlider, tenureSlider, downSlider, rateSlider].forEach(syncSliderFill);
      const price = Number(priceSlider.value);
      const years = Number(tenureSlider.value);
      const downPct = Number(downSlider.value);
      const annualRate = Number(rateSlider.value);

      const loanAmount = price * (1 - downPct / 100);
      const r = annualRate / 12 / 100;
      const n = years * 12;
      const emi = r === 0 ? loanAmount / n : (loanAmount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      const totalPayment = emi * n;
      const totalInterest = Math.max(0, totalPayment - loanAmount);
      const interestShare = totalPayment > 0 ? Math.round((totalInterest / totalPayment) * 100) : 0;

      setText('val-price', formatINR(price));
      setText('val-tenure', `${years} Years`);
      setText('val-down', `${downPct}% (${formatINR(price * (downPct / 100))})`);
      setText('val-rate', `${annualRate.toFixed(2)}%`);
      setText('calc-emi-output', `${formatINR(emi)} / mo`);
      setText('calc-loan-output', formatINR(loanAmount));
      setText('calc-interest-pct', `Interest ${interestShare}%`);
      setText('calc-principal-pct', `Principal ${100 - interestShare}%`);

      const bar = document.getElementById('calc-bar-interest');
      if (bar) bar.style.width = `${interestShare}%`;
    };

    [priceSlider, tenureSlider, downSlider, rateSlider].forEach((s) => s.addEventListener('input', recalc));

    document.querySelectorAll('.calc-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.calc-tab').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        downSlider.value = btn.getAttribute('data-down') || '20';
        rateSlider.value = btn.getAttribute('data-rate') || '8.5';
        recalc();
      });
    });

    recalc();
  }

  /* 10. Native <dialog> Lightbox & Callback Modal */
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e, d) => {
      const r = d.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      let downOut = false;
      dialog.addEventListener('pointerdown', (e) => { downOut = isOutside(e, dialog); });
      dialog.addEventListener('pointerup', (e) => { if (downOut && isOutside(e, dialog)) dialog.close(); });
    });
  }
  document.querySelectorAll('dialog').forEach((d) => d.addEventListener('close', () => { d.returnValue = ''; }));

  /* Callback & Brochure Modal */
  const cbDialog = document.getElementById('callback-dialog');
  const cbSubmitBtn = document.getElementById('callback-submit-btn');
  const cbSelect = document.getElementById('cb-project');

  const prepareModal = (title, btnText, subtitleText) => {
    setText('callback-modal-title', title);
    if (subtitleText) setText('callback-modal-subtitle', subtitleText);
    if (cbSubmitBtn) cbSubmitBtn.textContent = btnText;
    if (cbSelect && project.name) {
      cbSelect.value = project.name;
    }
    const status = cbDialog?.querySelector('.form-status');
    if (status) { status.hidden = true; status.textContent = ''; }
  };

  document.querySelectorAll('[data-open-callback]').forEach((btn) => {
    btn.addEventListener('click', () => {
      prepareModal(
        `Request a Callback — ${project.name}`,
        'Request Callback',
        'Our Patna advisory team will call you back at your preferred time.'
      );
      cbDialog?.showModal();
    });
  });

  document.querySelectorAll('[data-open-brochure]').forEach((btn) => {
    btn.addEventListener('click', () => {
      prepareModal(
        `Download Brochure — ${project.name}`,
        'Download Brochure PDF',
        'Enter your details to instantly unlock the official project brochure and floor layout plan.'
      );
      cbDialog?.showModal();
    });
  });

  /* Form Handling */
  document.querySelectorAll('form[data-detail-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        const firstInvalid = form.querySelector(':invalid');
        firstInvalid?.focus();
        return;
      }
      const status = form.querySelector('.form-status');
      const name = new FormData(form).get('full_name') || 'there';
      if (status) {
        status.hidden = false;
        status.textContent = `Thank you, ${name}! Your request for ${project.name} has been received. Our Swansgreen Patna advisor (+91 92641 92603) will connect shortly.`;
      }
      form.reset();
    });
  });
})();
