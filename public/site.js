document.documentElement.classList.add('js');

const banners = document.querySelector('.home-banners');
if (banners) {
  const slides = [...banners.querySelectorAll('[data-banner]')];
  const controls = banners.querySelector('.banner-controls');
  const pauseButton = banners.querySelector('[data-banner-pause]');
  const nextButton = banners.querySelector('[data-banner-next]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover)');
  let current = 0;
  let paused = false;
  let timer;

  function schedule() {
    clearTimeout(timer);
    if (paused || motion.matches || document.hidden || banners.contains(document.activeElement) || (hover.matches && banners.matches(':hover'))) return;
    timer = setTimeout(advance, 3000);
  }

  function advance() {
    slides[current].inert = true;
    current = (current + 1) % slides.length;
    slides[current].inert = false;
    schedule();
  }

  function updateMotion() {
    pauseButton.hidden = motion.matches;
    schedule();
  }

  slides.forEach((slide, index) => {
    slide.inert = index !== current;
    slide.hidden = false;
  });
  banners.classList.add('is-enhanced');
  controls.hidden = false;
  pauseButton.addEventListener('click', () => {
    paused = !paused;
    pauseButton.textContent = paused ? 'Resume banners' : 'Pause banners';
    schedule();
  });
  nextButton.addEventListener('click', advance);
  banners.addEventListener('pointerenter', schedule);
  banners.addEventListener('pointerleave', schedule);
  banners.addEventListener('focusin', schedule);
  banners.addEventListener('focusout', () => queueMicrotask(schedule));
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', updateMotion);
  updateMotion();
}

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('section-in-view');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.15 });
  const sections = '.section-heading, .feature-copy, .fleet-figure, .clients-band-head, .service-card, .service-row, .coverage';
  document.querySelectorAll(sections).forEach(section => observer.observe(section));
}

const menuToggle = document.querySelector('.menu-toggle');
const menu = document.querySelector('#main-nav');
if (menuToggle && menu) {
  menuToggle.hidden = false;
  function setMenu(open) {
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('is-open', open);
  }
  menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menuToggle.focus();
    }
  });
}

function enhanceForm(form) {
  const submit = form.querySelector('[type="submit"]');
  const status = form.querySelector('.form-status');

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;

    submit.disabled = true;
    submit.textContent = 'Sending…';
    status.hidden = true;
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new URLSearchParams(new FormData(form)),
        signal: AbortSignal.timeout(15000),
      });
      const { message } = await response.json();
      status.textContent = message;
      status.classList.toggle('form-error', !response.ok);
      if (response.ok) {
        form.reset();
      }
    } catch {
      status.textContent = 'Your enquiry could not be sent. Try again or contact our Pune office by phone or email.';
      status.classList.add('form-error');
    } finally {
      status.hidden = false;
      submit.disabled = false;
      submit.textContent = 'Send Enquiry';
    }
  });
}

const enquiryButton = document.querySelector('.float-enquiry');
const enquiryPanel = document.querySelector('.quick-enquiry');
if (globalThis.fetch && globalThis.AbortSignal?.timeout) {
  document.querySelectorAll('.enquiry-form').forEach(enhanceForm);
  if (enquiryPanel?.showModal) {
    const desktop = matchMedia('(min-width: 761px)');
    enquiryButton.hidden = false;
    enquiryButton.addEventListener('click', () => enquiryPanel.showModal());
    enquiryPanel.querySelector('.quick-enquiry-close').addEventListener('click', () => enquiryPanel.close());
    enquiryPanel.addEventListener('click', event => {
      if (event.target !== enquiryPanel) return;
      const rect = enquiryPanel.getBoundingClientRect();
      const outside = event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
      if (outside) enquiryPanel.close();
    });
    desktop.addEventListener('change', event => {
      if (!event.matches && enquiryPanel.open) enquiryPanel.close();
    });
  }
}


const serviceOptions = document.querySelector('.form-card .shipment-options');
if (serviceOptions) {
  const select = serviceOptions.querySelector('select[name="type"]');
  const requested = new URLSearchParams(location.search).get('type');
  if (!select.value && requested && [...select.options].some(option => option.value === requested)) {
    select.value = requested;
    select.selectedOptions[0].defaultSelected = true;
  }
  const summary = serviceOptions.querySelector('summary');
  function updateSummary() {
    summary.textContent = select.value ? 'Service: ' + select.selectedOptions[0].textContent : 'Route and service details (optional)';
  }
  updateSummary();
  select.addEventListener('change', updateSummary);
  select.form.addEventListener('reset', () => queueMicrotask(updateSummary));
  if (matchMedia('(min-width: 761px)').matches) serviceOptions.open = true;
}
