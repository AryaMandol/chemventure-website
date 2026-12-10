(() => {
  const config = window.ChemVentureConfig || {};
  const header = document.querySelector('[data-cv-header]');
  const toggle = document.querySelector('[data-cv-menu-toggle]');
  const menu = document.querySelector('[data-cv-mobile-menu]');
  const form = document.querySelector('[data-lead-form]');
  const formStatus = document.querySelector('[data-form-status]');
  const productSelect = document.querySelector('[data-product-select]');
  const submitButton = document.querySelector('[data-submit-button]');
  const consentRoot = document.querySelector('[data-cookie-consent]');
  const consentPanel = document.querySelector('[data-cookie-panel]');
  const consentAccept = document.querySelector('[data-cookie-accept]');
  const consentReject = document.querySelector('[data-cookie-reject]');
  const consentSettings = [...document.querySelectorAll('[data-cookie-settings]')];

  window.dataLayer = window.dataLayer || [];

  let optionalConsent = false;
  const track = (eventName, data = {}) => {
    if (!eventName || !optionalConsent || !config.trackingEnabled) return;
    window.dataLayer.push({
      event: eventName,
      page_path: window.location.pathname,
      ...data,
    });
  };


  const consentStorageKey = 'chemventure_cookie_consent';
  const consentVersion = String(config.consentVersion || '1');
  let consentReturnFocus = null;
  let gtmLoaded = false;

  const readConsent = () => {
    try {
      const stored = JSON.parse(window.localStorage.getItem(consentStorageKey) || 'null');
      if (!stored || stored.version !== consentVersion) return null;
      const age = Date.now() - Date.parse(stored.updatedAt);
      if (!Number.isFinite(age) || age < 0 || age > 180 * 86400000) return null;
      if (!['analytics', 'necessary'].includes(stored.status)) return null;
      return stored;
    } catch (error) {
      return null;
    }
  };

  const saveConsent = (status) => {
    try {
      window.localStorage.setItem(consentStorageKey, JSON.stringify({
        version: consentVersion,
        status,
        updatedAt: new Date().toISOString(),
      }));
      return true;
    } catch (error) {
      return false;
    }
  };

  const loadGtm = () => {
    if (gtmLoaded || !config.trackingEnabled || !config.gtmId) return;
    gtmLoaded = true;
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(config.gtmId)}`;
    script.dataset.cvGtm = 'true';
    document.head.appendChild(script);
  };

  const showConsent = (returnFocus = null) => {
    if (!consentRoot || !config.trackingEnabled) return;
    consentReturnFocus = returnFocus;
    consentRoot.hidden = false;
    document.body.classList.add('cv-consent-open');
    window.requestAnimationFrame(() => consentPanel?.focus());
  };

  const hideConsent = () => {
    if (!consentRoot) return;
    consentRoot.hidden = true;
    document.body.classList.remove('cv-consent-open');
    if (consentReturnFocus instanceof HTMLElement) consentReturnFocus.focus();
    consentReturnFocus = null;
  };

  const applyConsent = (status, persist = true) => {
    const saved = !persist || saveConsent(status);
    optionalConsent = status === 'analytics';

    if (status === 'analytics') {
      // Events from before consent must not be sent retroactively when GTM starts.
      if (!gtmLoaded) window.dataLayer.length = 0;
      track('consent_update', { analytics_consent: 'granted' });
      loadGtm();
      attribution = captureAttribution();
      fillAttributionFields();
      hideConsent();
      return;
    }

    try { window.sessionStorage.removeItem('chemventure_campaign_attribution'); } catch (_) {}
    attribution = captureAttribution();
    fillAttributionFields();
    hideConsent();
    // GTM scripts already running cannot be unloaded reliably. Reload with the
    // newly saved Necessary-only choice so no optional measurement loads again.
    if (gtmLoaded) {
      (function () { window.dataLayer.push(arguments); })('consent', 'update', {analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'});
      if (saved) window.location.reload();
      else window.location.replace(window.location.origin + window.location.pathname + window.location.hash);
    }
  };

  if (config.trackingEnabled) {
    const storedConsent = readConsent();
    if (storedConsent?.status === 'analytics') {
      optionalConsent = true;
      loadGtm();
    } else if (!storedConsent) {
      showConsent();
    }

    consentAccept?.addEventListener('click', () => applyConsent('analytics'));
    consentReject?.addEventListener('click', () => applyConsent('necessary'));
    consentSettings.forEach((button) => button.addEventListener('click', () => showConsent(button)));
    document.addEventListener('keydown', (event) => {
      if (!consentRoot || consentRoot.hidden || event.key !== 'Tab') return;
      const controls = [...consentPanel.querySelectorAll('button:not([disabled]), a[href]')];
      if (!controls.length) return;
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === consentPanel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  };

  const closeMenu = (restoreFocus = false) => {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', 'false');
    menu.hidden = true;
    document.body.classList.remove('cv-menu-open');
    if (restoreFocus) toggle.focus();
  };

  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const isOpen = toggle.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        closeMenu();
        return;
      }
      toggle.setAttribute('aria-expanded', 'true');
      menu.hidden = false;
      document.body.classList.add('cv-menu-open');
      window.requestAnimationFrame(() => menu.querySelector('a')?.focus());
    });

    menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => closeMenu()));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') closeMenu(true);
      if (event.key === 'Escape' && consentRoot && !consentRoot.hidden) hideConsent();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 980) closeMenu();
    });
  }

  document.querySelectorAll('img[data-fallback]').forEach((img) => {
    const fallbackImage = () => {
      const fallback = img.dataset.fallback;
      if (!fallback || img.dataset.fallbackApplied === 'true') return;
      img.dataset.fallbackApplied = 'true';
      img.removeAttribute('srcset');
      img.removeAttribute('sizes');
      if (img.dataset.fallbackAlt) {
        img.alt = img.dataset.fallbackAlt;
        const caption = img.parentElement?.querySelector('.media-caption, .operations-caption');
        if (caption) caption.textContent = img.dataset.fallbackAlt;
      }
      img.src = fallback;
    };
    img.addEventListener('error', fallbackImage, { once: true });
    if (img.complete && !img.naturalWidth) fallbackImage();
  });

  const attributionKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid'];
  const attributionStorageKey = 'chemventure_campaign_attribution';

  const readStoredAttribution = () => {
    try {
      return JSON.parse(window.sessionStorage.getItem(attributionStorageKey) || '{}');
    } catch (error) {
      return {};
    }
  };

  const writeStoredAttribution = (value) => {
    try {
      window.sessionStorage.setItem(attributionStorageKey, JSON.stringify(value));
    } catch (error) {
      // Storage can be unavailable in restrictive browser modes. The form still works.
    }
  };

  const captureAttribution = () => {
    const params = new URLSearchParams(window.location.search);
    const current = {};
    let hasCampaignValue = false;
    attributionKeys.forEach((key) => {
      const isClickId = key === 'gclid' || key === 'fbclid';
      const value = isClickId && !optionalConsent ? '' : (params.get(key) || '').trim().slice(0, isClickId ? 300 : 160);
      current[key] = value;
      if (value) hasCampaignValue = true;
    });
    const stored = optionalConsent ? readStoredAttribution() : {};
    const result = hasCampaignValue ? current : { ...stored, ...Object.fromEntries(Object.entries(current).filter(([, value]) => value)) };
    result.landing_url = (result.landing_url || window.location.origin + window.location.pathname).split(/[?#]/)[0].slice(0, 500);
    try { result.referrer = result.referrer ? new URL(result.referrer).origin : (document.referrer ? new URL(document.referrer).origin : ''); }
    catch (_) { result.referrer = ''; }
    if (!optionalConsent) {
      result.gclid = ''; result.fbclid = '';
      try { window.sessionStorage.removeItem(attributionStorageKey); } catch (_) {}
    } else if (hasCampaignValue || !stored.landing_url) writeStoredAttribution(result);
    return result;
  };

  let attribution = captureAttribution();

  const fillAttributionFields = () => {
    if (!form) return;
    const consentField = form.querySelector('[name="optional_consent"]');
    if (consentField) consentField.value = optionalConsent ? 'granted' : '';
    [...attributionKeys, 'landing_url', 'referrer'].forEach((key) => {
      const field = form.querySelector(`[name="${key}"]`);
      if (field) field.value = attribution[key] || '';
    });
  };

  fillAttributionFields();

  document.querySelectorAll('[data-product-link]').forEach((link) => {
    link.addEventListener('click', () => {
      const productName = link.dataset.productLink || '';
      if (productSelect) productSelect.value = productName;
      track('product_enquiry_click', { product_name: productName });
    });
  });

  document.querySelectorAll('[data-resource-request]').forEach((link) => {
    link.addEventListener('click', () => {
      const resource = link.dataset.resourceRequest || 'technical information';
      const requirement = form?.querySelector('[name="requirement"]');
      if (requirement && !requirement.value.trim()) {
        requirement.value = `Please share information about ${resource} for my powder coating requirement.`;
      }
      track('resource_enquiry_click', { resource_name: resource });
    });
  });

  document.querySelectorAll('[data-resource-link]').forEach((link) => {
    link.addEventListener('click', () => {
      track('resource_download', { resource_name: link.dataset.resourceName || '' });
    });
  });

  document.querySelectorAll('[data-cv-event]').forEach((element) => {
    element.addEventListener('click', () => {
      track(element.dataset.cvEvent, { link_location: element.dataset.cvLocation || '' });
    });
  });

  document.querySelectorAll('a[href*="#enquiry"]').forEach((link) => {
    if (link.matches('[data-product-link]')) return;
    link.addEventListener('click', () => {
      track('quote_cta_click', { link_location: link.closest('header') ? 'header' : link.closest('footer') ? 'footer' : 'homepage' });
    });
  });

  let formStarted = false;
  let formSubmitted = false;

  const setFormStatus = (message, type = '') => {
    if (!formStatus) return;
    formStatus.textContent = message;
    formStatus.classList.toggle('is-error', type === 'error');
    formStatus.classList.toggle('is-success', type === 'success');
  };

  const setSubmitState = (busy) => {
    if (!submitButton) return;
    if (!submitButton.dataset.defaultText) submitButton.dataset.defaultText = submitButton.textContent;
    submitButton.disabled = busy;
    submitButton.classList.toggle('is-loading', busy);
    submitButton.textContent = busy ? 'Sending…' : submitButton.dataset.defaultText;
  };

  if (form) {
    let submitting = false;
    const startForm = () => {
      if (formStarted) return;
      formStarted = true;
      formSubmitted = false;
      track('form_start', { form_name: 'quote_request' });
    };

    form.addEventListener('focusin', startForm, { once: true });
    form.addEventListener('input', (event) => {
      startForm();
      if (event.target.matches('input, select, textarea')) { event.target.classList.remove('is-invalid'); event.target.removeAttribute('aria-invalid'); }
      setFormStatus('');
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (submitting) return;
      const fields = [...form.querySelectorAll('input, select, textarea')].filter(field => field.willValidate);
      fields.forEach((field) => {
        const invalid = !field.checkValidity();
        field.classList.toggle('is-invalid', invalid);
        if (invalid) field.setAttribute('aria-invalid', 'true'); else field.removeAttribute('aria-invalid');
      });

      if (!form.checkValidity()) {
        setFormStatus('Please check the highlighted fields before submitting.', 'error');
        track('form_error', { form_name: 'quote_request', error_type: 'validation' });
        const firstInvalid = form.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      if (!config.ajaxUrl || !config.leadAction) {
        setFormStatus('The form service is not configured. Please contact the ChemVenture team directly.', 'error');
        return;
      }

      fillAttributionFields();
      const formData = new FormData(form);
      formData.set('action', config.leadAction);
      submitting = true;
      setSubmitState(true);
      setFormStatus('');

      try {
        const nonceResponse = await fetch(config.ajaxUrl, { method: 'POST', body: new URLSearchParams({ action: 'chemventure_lead_nonce' }), credentials: 'same-origin', cache: 'no-store' });
        const noncePayload = await nonceResponse.json();
        if (!nonceResponse.ok || !noncePayload.success || !noncePayload.data?.nonce) throw new Error('The enquiry service is temporarily unavailable. Please try again.');
        formData.set('nonce', noncePayload.data.nonce);
        const response = await fetch(config.ajaxUrl, {
          method: 'POST',
          body: formData,
          credentials: 'same-origin',
          cache: 'no-store',
          headers: { 'X-Requested-With': 'XMLHttpRequest' },
        });

        const payload = await response.json().catch(() => null);
        if (!payload) throw new Error('The enquiry service is temporarily unavailable. Please try again.');
        const message = payload?.data?.message || 'We could not submit your request right now.';

        if (!response.ok || !payload.success) {
          throw new Error(message);
        }

        formSubmitted = true;
        setFormStatus(message, 'success');
        track('form_submit', {
          form_name: 'quote_request',
          product_name: productSelect ? productSelect.value : '',
        });

        form.reset();
        formStarted = false;
        fillAttributionFields();
      } catch (error) {
        setFormStatus(error.message || 'We could not submit your request right now. Please try again.', 'error');
        track('form_error', { form_name: 'quote_request', error_type: 'submission' });
      } finally {
        submitting = false;
        setSubmitState(false);
      }
    });

    if (submitButton) submitButton.disabled = false;
    window.addEventListener('pagehide', () => {
      if (formStarted && !formSubmitted) {
        track('form_abandon', { form_name: 'quote_request' });
      }
    });
  }

  const scrollThresholds = [25, 50, 75];
  const reachedThresholds = new Set();
  const trackScrollDepth = () => {
    const documentHeight = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    const percent = Math.min(100, Math.round((window.scrollY / documentHeight) * 100));
    scrollThresholds.forEach((threshold) => {
      if (percent >= threshold && !reachedThresholds.has(threshold)) {
        reachedThresholds.add(threshold);
        track('scroll_depth', { scroll_percent: threshold });
      }
    });
  };

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealItems = [...document.querySelectorAll('[data-reveal]')];

  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    revealItems.forEach((item) => revealObserver.observe(item));
  }

  const navLinks = [...document.querySelectorAll('.cv-nav__list a[href*="#"]')];
  const sections = [...document.querySelectorAll('[data-section][id]')];

  if ('IntersectionObserver' in window && navLinks.length && sections.length) {
    const sectionObserver = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const hash = `#${visible.target.id}`;
      navLinks.forEach((link) => {
        const linkHash = new URL(link.href, window.location.href).hash;
        const isActive = linkHash === hash;
        link.classList.toggle('is-active', isActive);
        if (isActive) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-30% 0px -58% 0px', threshold: [0.01, 0.2, 0.5] });
    sections.forEach((section) => sectionObserver.observe(section));
  }

  updateHeader();
  trackScrollDepth();
  let scrollPending = false;
  window.addEventListener('scroll', () => {
    if (scrollPending) return;
    scrollPending = true;
    window.requestAnimationFrame(() => { updateHeader(); trackScrollDepth(); scrollPending = false; });
  }, { passive: true });
})();
