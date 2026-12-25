import { clientList } from './clients.mjs';

export const business = {
  name: 'Kosa Roadways',
  phone: '+91 20 2426 3737',
  tel: '+912024263737',
  email: 'Kosaroadways@hotmail.com',
  address: 'Plot No. E-30 & 31, Sumeet Plaza',
  locality: 'Gultkdi, Market Yard, Pune, Maharashtra 411037',
  directions: 'https://www.google.com/maps?geocode=KauqqlogwMI7MXhbY5OVI_Tp&daddr=Plot+No.+E+-+30+%26+31,+Sumeet+Plaza,+Gultkdi,+Market+Yard,+Pune+-+411037,+Maharashtra+411037',
  hours: 'Monday–Saturday, 10 am–7 pm',
};

const icons = {
  pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  phone: '<path d="M7.4 3H5a2 2 0 0 0-2 2.2A17 17 0 0 0 18.8 21a2 2 0 0 0 2.2-2v-2.4a1 1 0 0 0-.7-1l-3.7-1.1a1 1 0 0 0-1 .2l-1.6 1.6a13 13 0 0 1-6.3-6.3l1.6-1.6a1 1 0 0 0 .2-1L8.4 3.7a1 1 0 0 0-1-.7Z"/>',
  truck: '<path d="M3 5h12v12H3zM15 9h4l3 4v4h-7M15 13h7"/><circle cx="7" cy="17.5" r="2.5"/><circle cx="18" cy="17.5" r="2.5"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  chat: '<path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.4-3A7.5 7.5 0 1 1 20 11.5Z"/><path d="M9 11.5h7"/>',
  box: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9m-4-15.75 8 4.5"/>',
  calendar: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4m8-4v4M4 10h16m-11 5 2 2 4-4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
};

function icon(name, className = '') {
  return `<svg class="icon ${className}" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
}

function escape(value = '') {
  return String(value).replace(/[&<>"']/g, mark => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[mark]);
}

const nav = [
  ['/', 'Home'], ['/services', 'Services'], ['/clients', 'Clients'],
  ['/about-us', 'About Us'], ['/contact-us', 'Contact Us'],
];

function brand() {
  return '<a class="brand" href="/" aria-label="Kosa Roadways home"><img src="/assets/kosa-roadways-logo.png" alt="Kosa Roadways" width="779" height="208"></a>';
}

function header(path) {
  return `<header class="site-header"><div class="wrap header-inner">
    ${brand()}
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="main-nav" aria-label="Open menu" hidden>${icon('menu', 'menu-open')}${icon('close', 'menu-close')}</button>
    <nav id="main-nav" class="main-nav" aria-label="Main navigation">
      ${nav.map(([href, label], index) => `<a href="${href}" data-cms="nav.${['home','services','clients','about','contact'][index]}"${path === href ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
    </nav>
    <a class="header-phone" href="tel:${business.tel}" data-cms-href="header.phoneTel">${icon('phone')} <span data-cms="header.phone">${business.phone}</span></a>
  </div></header>`;
}

function footer() {
  return `<footer class="footer"><div class="wrap">
    <div class="footer-main">
      <div class="footer-brand">${brand()}<p><span data-cms="footer.tagline1">Commercial road freight</span><br><span data-cms="footer.tagline2">from Pune, since 1971.</span></p></div>
      <div><h2>Explore</h2><div class="footer-links">${nav.slice(1).map(([href, label], index) => `<a href="${href}" data-cms="footer.nav.${['services','clients','about','contact'][index]}">${label}</a>`).join('')}</div></div>
      <div><h2 data-cms="footer.officeHeading">Pune Office</h2><address><span data-cms="footer.address">${escape(business.address)}</span><br><span data-cms="footer.locality">${business.locality}</span></address>
        <a href="tel:${business.tel}" data-cms-href="header.phoneTel"><span data-cms="header.phone">${business.phone}</span></a><br><a href="mailto:${business.email}" data-cms-href="footer.emailHref"><span data-cms="footer.email">${business.email}</span></a>
      </div>
    </div>
    <div class="footer-bottom"><span>© 2026 Kosa Roadways. All rights reserved. · Website by <a href="https://seopune360.com/">seopune360.com</a></span><div><a href="/sitemap">Sitemap</a><a href="/privacy-policy">Privacy Policy</a><a href="/terms-and-conditions">Terms &amp; Conditions</a></div></div>
  </div></footer>`;
}

const freightServices = [
  {
    anchor: 'truckload', guide: 'Include the load dimensions and approximate weight.', symbol: 'truck', title: 'ODC and full truckload',
    copy: 'Kosa Roadways moves oversized cargo and full truckloads for businesses using multi-axle trailers and goods lorries.',
    photoAlt: 'Multi-axle trailer from the Kosa Roadways fleet profile',
  },
  {
    anchor: 'containers', guide: 'Share the container size and the pickup and delivery points.', symbol: 'box', title: 'JNPT container transport',
    copy: 'Kosa Roadways provides road transport for import and export containers through Jawaharlal Nehru Port (JNPT).',
    photoAlt: 'Container truck from the Kosa Roadways fleet profile',
  },
  {
    anchor: 'reefer', guide: 'Include the required temperature and expected pickup date.', symbol: 'box', title: 'EV battery reefer transport',
    copy: 'Kosa Roadways uses a specialised fleet and team for refrigerated container transport of imported electric vehicle batteries.',
    photoAlt: 'Illustration of a white freight truck on a highway',
  },
  {
    anchor: 'tankers', guide: 'Specify the material or cylinder type and shipment quantity.', symbol: 'truck', title: 'Tankers and LPG transport',
    copy: 'Kosa Roadways uses specialised tankers to carry chemicals and gas. The company also transports LPG cylinders.',
    photoAlt: 'Chemical tanker from the Kosa Roadways fleet profile',
  },
];

function clientLogo(client, decorative = false) {
  if (!client.logo) return `<span class="client-wordmark">${escape(client.name)}</span>`;
  return `<img src="/assets/clients/${client.logo}" alt="${decorative ? '' : escape(client.name)}" width="165" height="62" decoding="async">`;
}

function clientMarquee() {
  const row = clientList.map(client => `<li class="marquee-tile">${clientLogo(client)}${client.groupLogo ? `<span class="marquee-client-name">${escape(client.groupLogo)}</span>` : ''}</li>`).join('');
  return `<section class="clients-band" aria-labelledby="client-band-title">
    <div class="wrap clients-band-head"><div><p class="eyebrow"><span></span>Our clients</p><h2 id="client-band-title">Trusted across industries.</h2></div>
    <a class="text-link" href="/clients">View Our Clients <span aria-hidden="true">↗</span></a></div>
    <div class="wrap client-window"><div class="client-marquee" role="group" aria-label="Client logos" tabindex="0"><div class="marquee-track"><ul class="marquee-row">${row}</ul><ul class="marquee-row" aria-hidden="true">${row}</ul></div></div></div>
  </section>`;
}

function serviceRows() {
  return `<div class="service-list">${freightServices.map(({ symbol, title, copy, anchor }) =>
    `<article class="service-row" id="${anchor}">
      <span class="service-icon">${icon(symbol)}</span>
      <div><h3><a href="/services#${anchor}">${title}<span aria-hidden="true">↗</span></a></h3><p>${copy}</p></div>
    </article>`).join('')}</div>`;
}

function image(name, options = '') {
  return `<picture><source media="(max-width: 640px)" srcset="/assets/${name}-mobile.jpg"><img src="/assets/${name}.jpg" alt="" ${options}></picture>`;
}

function home() {
  return `<section class="home-banners" aria-label="Kosa Roadways homepage banners" aria-roledescription="carousel">
  <div class="banner-controls" hidden>
    <button type="button" class="button button-dark" data-banner-pause>Pause banners</button>
    <button type="button" class="button button-dark" data-banner-next>Next banner</button>
  </div>
  <div class="hero" data-banner="route" role="group" aria-roledescription="slide" aria-label="1 of 3">
    <div class="hero-content">
      <p class="eyebrow"><span></span><span data-cms="home.eyebrow">Serving businesses since 1971</span></p>
      <h1 id="hero-title" data-cms="home.title">Industrial road freight from Pune.</h1>
      <p class="hero-description" data-cms="home.description">Full truckloads, oversized cargo, JNPT containers and specialised tanker transport.</p>
      <div class="hero-actions"><a class="button button-light" data-cms="home.button" href="/contact-us#enquiry">Contact Us</a><a class="hero-secondary" href="/services">View services</a></div>
    </div>
    <div class="banner-visual" role="img" aria-label="Illustrative aerial view of a freight truck on a winding road">
      ${image('route', 'fetchpriority="high" decoding="async"')}
    </div>
  </div>
  <div class="hero" data-banner="highway" role="group" aria-roledescription="slide" aria-label="2 of 3" hidden>
    <div class="hero-content">
      <p class="eyebrow"><span></span>Industrial road freight</p>
      <h2>Built to keep freight moving.</h2>
      <p class="hero-description">Pune based fleet operations for industrial cargo, oversized consignments and full truckloads.</p>
      <div class="hero-actions"><a class="button button-light" href="/contact-us#enquiry">Contact Us</a><a class="hero-secondary" href="/services#truckload">View services</a></div>
    </div>
    <div class="banner-visual" role="img" aria-label="Illustrative highway scene showing a freight truck in motion">
      ${image('highway', 'decoding="async"')}
    </div>
  </div>
  <div class="hero" data-banner="warehouse" role="group" aria-roledescription="slide" aria-label="3 of 3" hidden>
    <div class="hero-content">
      <p class="eyebrow"><span></span>Import and export containers</p>
      <h2>Container transport from JNPT.</h2>
      <p class="hero-description">Road transport for import and export containers, including refrigerated containers for EV battery shipments.</p>
      <div class="hero-actions"><a class="button button-light" href="/contact-us#enquiry">Contact Us</a><a class="hero-secondary" href="/services#containers">View services</a></div>
    </div>
    <div class="banner-visual" role="img" aria-label="Illustrative scene of a freight truck at a warehouse loading bay">
      ${image('loading', 'decoding="async"')}
    </div>
  </div>
  </section>
  <div class="home-strip"><div class="wrap strip-grid">
    <div><strong>1971</strong><small>Serving businesses since</small></div>
    <div><strong>90+</strong><small>Group-owned trucks</small></div>
    <div><strong>5</strong><small>Operating states</small></div>
  </div></div>
  <section class="section section-tint"><div class="wrap editorial-grid">
    <div class="section-heading"><div><p class="eyebrow"><span></span>Our services</p><h2>Industrial and commercial transport</h2></div><p>We serve Maharashtra, Madhya Pradesh, Gujarat, Telangana and Karnataka.</p></div>
    ${serviceRows()}
  </div></section>
  ${clientMarquee()}
  <section class="section"><div class="wrap feature-grid">
    <div class="feature-image">${image('loading', 'loading="lazy" decoding="async"')}</div>
    <div class="feature-copy"><p class="eyebrow"><span></span>About Kosa Roadways</p><h2>Based in Pune.<br>Serving five states.</h2><p>A Kothari Group transport company serving business customers since 1971, with branches in Pune, Mumbai, Nagpur and Hyderabad.</p><a class="button button-dark" href="/about-us">About Us</a></div>
  </div></section>
  <section class="section section-tint home-faq" id="faq" aria-labelledby="home-faq-title">
    <div class="wrap editorial-grid">
      <div class="section-heading"><h2 id="home-faq-title">Frequently asked questions</h2></div>
      <div class="home-faq-list">
        <details name="home-freight-faq">
          <summary>What should I include in a transport enquiry?</summary>
          <p class="body">Share your company name, work email, cargo details, and pickup and delivery locations so Kosa can understand the shipment.</p>
        </details>
        <details name="home-freight-faq">
          <summary>Which states does Kosa Roadways operate in?</summary>
          <p class="body">Maharashtra, Madhya Pradesh, Gujarat, Telangana and Karnataka.</p>
        </details>
        <details name="home-freight-faq">
          <summary>What types of cargo does Kosa Roadways transport?</summary>
          <p class="body">Kosa handles import and export containers, imported EV batteries in reefer containers, chemicals and gas in specialised tankers, LPG cylinders, oversized cargo and full truckloads.</p>
        </details>
        <details name="home-freight-faq">
          <summary>Can I call the Pune office directly?</summary>
          <p class="body">Yes. Call the Pune office at <a href="tel:${business.tel}">${business.phone}</a>.</p>
        </details>
        <a class="button button-dark faq-contact" href="/contact-us#enquiry">Contact Us</a>
      </div>
    </div>
  </section>`;
}

function intro(category, title, copy, action = '', artwork = '') {
  return `<section class="page-intro${artwork ? ' page-intro-media' : ''}">${artwork ? image(artwork, 'fetchpriority="high"') : ''}<div class="wrap intro-grid"><div><p class="eyebrow"><span></span>${category}</p><h1>${title}</h1></div><div><p class="intro-copy">${copy}</p>${action}</div></div></section>`;
}

function services() {
  return `${intro('Services', 'Industrial road transport', 'Road freight for businesses moving full truckloads, oversized cargo, containers, chemicals and gas.')}
  <section class="section section-tint service-catalog" id="shipments" aria-label="Freight services"><div class="wrap">
    <nav class="service-nav" aria-label="Jump to a freight service">${freightServices.map(({ title, anchor }) => `<a href="#${anchor}">${title}<span aria-hidden="true">↘</span></a>`).join('')}</nav>
    <div class="service-grid">
      ${freightServices.map(({ title, copy, anchor, photoAlt, guide }) => `<article class="service-card" id="${anchor}" aria-labelledby="${anchor}-title">
        <figure class="service-photo service-photo--${anchor}">
          ${anchor === 'reefer'
            ? `<img src="/assets/route.jpg" alt="${photoAlt}" width="1760" height="733" loading="lazy" decoding="async"><figcaption>Illustrative freight image</figcaption>`
            : `<div class="service-photo-crop"><img src="/assets/kosa-fleet.jpg" alt="${photoAlt}" width="1690" height="273" loading="lazy" decoding="async"></div>`}
        </figure>
        <div class="service-card-copy">
          <h2 id="${anchor}-title">${title}</h2>
          <p>${copy}</p><p>${guide}</p>
          <a class="text-link" href="/contact-us?type=${anchor}#enquiry">Contact Us<span class="sr-only"> about ${title}</span><span aria-hidden="true">↗</span></a>
        </div>
      </article>`).join('')}
    </div>
  </div></section>`;
}

function clients() {
  return `${intro('Clients', 'Our clients', 'Kosa Roadways works with businesses in energy, automotive, manufacturing and consumer goods.')}
  <section class="section section-tint"><div class="wrap">
    <div class="section-heading"><div><h2>Selected client relationships</h2></div></div>
    <ul class="client-grid">${clientList.map(client => `<li class="client-card">
      ${client.logo ? `<div class="client-card-logo">${clientLogo(client, true)}</div>` : ''}
      <div><h3>${client.site ? `<a href="${client.site}" target="_blank" rel="noopener noreferrer">${escape(client.name)} <span aria-hidden="true">↗</span></a>` : escape(client.name)}</h3>
      ${client.sector ? `<p>${escape(client.sector)}</p>` : ''}</div>
    </li>`).join('')}</ul>
  </div></section>`;
}

function about() {
  return `${intro('About Us', 'Road freight built on trust.', 'A Pune-based transport business serving industrial customers since 1971.', '<a class="button button-light" href="/contact-us#enquiry">Contact our team</a>', 'highway')}
  <div class="home-strip"><div class="wrap strip-grid"><div><strong>1971</strong><small>Transport heritage since</small></div><div><strong>90+</strong><small>Group-owned trucks</small></div><div><strong>55,000 sq ft</strong><small>Pune workshop</small></div><div><strong>5 states</strong><small>Operating coverage</small></div></div></div>
  <section class="section" id="our-story"><div class="wrap editorial-grid"><div class="section-heading"><div><p class="eyebrow"><span></span>Our story</p><h2>From one route to a growing fleet</h2></div><div><p>Our transport story began with a single truck on the Mumbai–Pune route. The focus on careful handling, clear communication and dependable delivery has guided the business as it has grown.</p><p>Kosa Roadways is part of the Pune-based Kothari Group. Alongside KC Transport and Suraj Translines, the group supports commercial road freight across its operating network.</p></div></div></div></section>
  <section class="section section-tint"><div class="wrap"><div class="section-heading"><div><p class="eyebrow"><span></span>What we do</p><h2>Transport for business customers</h2></div><p>We plan movements around cargo requirements, routes and schedules.</p></div>${serviceRows()}</div></section>
  <section class="section" id="our-network"><div class="wrap editorial-grid"><div class="section-heading"><div><p class="eyebrow"><span></span>Our network</p><h2>Based in Pune, connected across five states</h2></div><div><p>Our network includes Pune, Mumbai, Nagpur and Hyderabad. We serve Maharashtra, Madhya Pradesh, Gujarat, Telangana and Karnataka.</p><p>The group’s Pune workshop supports fleet maintenance and vehicle readiness.</p></div></div><figure class="fleet-figure"><img src="/assets/kosa-fleet.jpg" alt="Kosa Roadways vehicles from its company profile" width="1690" height="273" loading="lazy" decoding="async"><figcaption>Vehicles from the Kosa Roadways company profile</figcaption></figure></div></section>
  <section class="section section-tint"><div class="wrap"><div class="section-heading"><div><p class="eyebrow"><span></span>How we work</p><h2>What guides each movement</h2></div></div><div class="service-grid"><article class="service-card"><div class="service-card-copy"><h2>Care for cargo</h2><p>Match the vehicle and handling plan to the needs of each consignment.</p></div></article><article class="service-card"><div class="service-card-copy"><h2>Plan for delivery</h2><p>Coordinate routes and schedules with business customers.</p></div></article><article class="service-card"><div class="service-card-copy"><h2>Build trust</h2><p>Keep communication clear from booking through delivery.</p></div></article></div></div></section>
  <section class="section"><div class="wrap feature-grid"><div><p class="eyebrow"><span></span>Get in touch</p><h2>Planning a shipment?</h2></div><div><a class="button button-dark" href="/contact-us">Contact Us</a></div></div></section>`;
}

export const enquiryTypes = {
  shipment: 'One-off shipment', bulk: 'Bulk freight',
  recurring: 'Transport contract or recurring dispatches', parcel: 'Parcel transport',
  refrigerated: 'Refrigerated transport', containers: 'Import or export containers',
  reefer: 'EV battery reefer containers', tankers: 'Tankers or LPG',
  truckload: 'ODC or full truckload', other: 'Other business enquiry',
};

function enquiryForm({ values = {}, status = '', error = false }, compact = false) {
  function field(name, label, options = {}) {
    const { type = 'text', autocomplete, placeholder = '', required = false, limit = 100 } = options;
    return `<label${options.wide ? ' class="wide"' : ''}><span>${label}${required ? ' <span class="required" aria-hidden="true">*</span>' : ''}</span><input name="${name}" type="${type}" value="${escape(values[name])}" placeholder="${placeholder}" maxlength="${limit}"${autocomplete ? ` autocomplete="${autocomplete}"` : ''}${required ? ' required' : ''}></label>`;
  }
  return `<form class="enquiry-form" action="/api/enquiry" method="post">
        <div class="form-trap" hidden><label>Website<input name="website" type="text" tabindex="-1" autocomplete="off"></label></div>
        <div class="form-grid">
          ${field('name', 'Contact name', { autocomplete: 'name', required: true })}
          ${field('company', 'Company name', { autocomplete: 'organization', required: true, limit: 140 })}
          ${field('email', 'Work email', { type: 'email', autocomplete: 'email', required: true, limit: 254 })}
          ${field('phone', 'Phone', { type: 'tel', autocomplete: 'tel', placeholder: '+91', limit: 30 })}
          ${field('details', 'Shipment details', { required: true, limit: 2000, wide: true, placeholder: 'Cargo, pickup and destination' })}
        </div>
        ${compact ? '' : `<details class="shipment-options"${error || values.pickup || values.delivery ? ' open' : ''}>
          <summary>${enquiryTypes[values.type] && Object.hasOwn(enquiryTypes, values.type) ? 'Service: ' + escape(enquiryTypes[values.type]) : 'Route and service details (optional)'}</summary>
          <div class="form-grid">${field('pickup', 'Pickup location', { placeholder: 'City or PIN code' })}
          ${field('delivery', 'Delivery location', { placeholder: 'City or PIN code' })}
          <label class="wide"><span>Enquiry type</span><select name="type"><option value="">Select an enquiry type</option>${Object.entries(enquiryTypes).map(([key, label]) => `<option value="${key}"${key === values.type ? ' selected' : ''}>${label}</option>`).join('')}</select></label></div>
        </details>`}
        <label class="checkbox-label"><input type="checkbox" name="consent" value="yes" required${values.consent === 'yes' ? ' checked' : ''}><span>I agree that Kosa Roadways may use these details to respond to this enquiry.</span></label>
        <button type="submit" class="button button-dark">Send Enquiry</button>
        <p class="form-status${error ? ' form-error' : ''}" role="status" aria-live="polite"${status ? '' : ' hidden'}>${escape(status)}</p>
      </form>`;
}

function contact(options) {
  return `${intro('Contact Us', 'Contact Kosa Roadways', 'Send us your company and shipment details, or contact our Pune office directly.')}
  <section class="section section-tint"><div class="wrap contact-layout">
    <section class="form-card" id="enquiry" aria-labelledby="enquiry-title"><h2 id="enquiry-title">Business enquiry</h2><p>Fields marked * are required. Or call <a href="tel:${business.tel}">${business.phone}</a>.</p>
      ${previewNote(options.mode)}
      ${enquiryForm(options)}
    </section>
    <aside class="contact-details"><h2>Pune office</h2>
      <div class="contact-line">${icon('pin')}<div><h3>Address</h3><address>${escape(business.address)}<br>${business.locality}</address><a href="${escape(business.directions)}" target="_blank" rel="noopener noreferrer">Get Directions</a></div></div>
      <iframe class="office-map" title="Kosa Roadways Pune office at Sumeet Plaza, Market Yard" src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d3000!2d73.8671886!3d18.4902781!3m2!1i800!2i400!4f13.1!3m3!1m2!1s0x3bc2c0205aaaaaab%3A0xe9f4239593635b78!2sKosa%20Roadways!5e0!3m2!1sen!2sin!4v1796620000000!5m2!1sen!2sin" width="480" height="240" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>
      <div class="contact-line">${icon('phone')}<div><h3>Phone</h3><a href="tel:${business.tel}">${business.phone}</a></div></div>
      <div class="contact-line">${icon('mail')}<div><h3>Email</h3><a href="mailto:${business.email}">${business.email}</a></div></div>
      <div class="contact-line">${icon('clock')}<div><h3>Office hours</h3><p>${business.hours}<br>Sunday closed</p></div></div>
    </aside>
  </div></section>`;
}

function previewNote(mode) {
  return mode === 'preview' ? '<p class="preview-note">Local preview. Test submissions are saved on this computer.</p>' : '';
}

function floatingEnquiry({ mode }) {
  return `<button type="button" class="float-enquiry" aria-haspopup="dialog" aria-controls="quick-enquiry" hidden>${icon('chat')}<span>Enquire Now</span></button>
  <dialog class="quick-enquiry" id="quick-enquiry" aria-labelledby="quick-enquiry-title">
    <div class="quick-enquiry-head"><h2 id="quick-enquiry-title">Business enquiry</h2><button type="button" class="quick-enquiry-close" aria-label="Close enquiry form">${icon('close')}</button></div>
    ${previewNote(mode)}
    ${enquiryForm({}, true)}
  </dialog>`;
}

function legal(path, mode) {
  const privacy = path === '/privacy-policy';
  const title = privacy ? 'Privacy Policy' : 'Terms &amp; Conditions';
  const sections = privacy ? [
    ['Information you provide', 'We collect the contact name, company name, work email, phone number and shipment details you provide through our enquiry form. Shipment details can include pickup and delivery locations and the type of request. Please share only the information needed to discuss your shipment.'],
    ['How we use it', 'We use these details to review your shipment requirements, respond to your enquiry and discuss transport arrangements.'],
    ['Handling enquiry information', mode === 'preview' ? 'This localhost preview saves form submissions to a local file for testing. Use sample information when testing the form.' : 'Cloudflare processes and delivers website enquiries to the Kosa Roadways business inbox. Enquiry information is kept for as long as needed to handle the request, meet applicable legal obligations or resolve a related dispute.'],
    ['Questions and requests', `Email <a href="mailto:${business.email}">${business.email}</a> to ask about your details, request correction or deletion, withdraw consent for an enquiry, or raise a privacy concern.`],
  ] : [
    ['Website and enquiries', 'This website provides information about Kosa Roadways and allows businesses to send commercial road freight enquiries.'],
    ['Shipment bookings', 'Availability, vehicle suitability, routing, charges, taxes and timing are confirmed separately. A booking is confirmed when Kosa Roadways accepts the shipment in writing. The agreed transport documents govern the shipment.'],
    ['Shipment information', 'Provide accurate cargo descriptions, quantities, weights, pickup and delivery details, and any special handling or documentation requirements. Confirm acceptance before tendering regulated, restricted or hazardous goods.'],
    ['Contact', `For questions about these website terms or a shipment agreement, email <a href="mailto:${business.email}">${business.email}</a>.`],
  ];
  return `${intro('Kosa Roadways', title, privacy ? 'How we handle information shared through this website.' : 'Terms for using this website and submitting a freight enquiry.')}
  <section class="section"><div class="wrap editorial-grid legal-layout">
    <nav class="section-index" aria-label="On this page">${sections.map(([heading], index) => `<a href="#policy-${index + 1}">${heading}<span aria-hidden="true">↘</span></a>`).join('')}</nav>
    <div class="legal-copy">${sections.map(([heading, copy], index) => `<section id="policy-${index + 1}"><h2>${heading}</h2><p>${copy}</p></section>`).join('')}</div>
  </div></section>`;
}

function sitemap() {
  const links = Object.entries(pages).filter(([url]) => url !== '/sitemap');
  return `${intro('Kosa Roadways', 'Sitemap', 'Browse the pages on the Kosa Roadways website.')}
    <section class="section"><div class="wrap"><nav class="section-index" aria-label="Website pages">
      ${links.map(([url, [title]]) => `<a href="${url}">${url === '/' ? 'Home' : escape(title)}<span aria-hidden="true">↗</span></a>`).join('')}
    </nav></div></section>`;
}

export function sitemapXml(origin, staticPages = false) {
  const entries = Object.keys(pages).map(route => {
    const pathname = staticPages && route !== '/' ? route + '.html' : route;
    return `<url><loc>${escape(new URL(pathname, origin).href)}</loc></url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.join('')}</urlset>`;
}

const pages = {
  '/sitemap': ['Sitemap', 'Browse all Kosa Roadways website pages.', sitemap],
  '/': ['Commercial Road Freight in Pune', 'Kosa Roadways transports container cargo, full truckloads and industrial freight from Pune.', home],
  '/services': ['Services', 'Commercial road freight enquiries for one-off shipments and recurring dispatches.', services],
  '/clients': ['Clients', 'Selected Kosa Roadways client relationships across energy, automotive, manufacturing and consumer goods.', clients],
  '/about-us': ['About Us', 'Learn about Kosa Roadways, a Pune-based transport business serving industrial customers since 1971.', about],
  '/contact-us': ['Contact Us', 'Send a commercial freight enquiry or contact the Kosa Roadways office in Market Yard, Pune.', contact],
  '/privacy-policy': ['Privacy Policy', 'How Kosa Roadways handles business enquiry information.', options => legal('/privacy-policy', options.mode)],
  '/terms-and-conditions': ['Terms & Conditions', 'Website and freight enquiry terms for Kosa Roadways.', () => legal('/terms-and-conditions')],
};

export function hasPage(path) {
  return Object.hasOwn(pages, path);
}

export function renderPage(path, options = {}) {
  const [title, description, content] = pages[path] ?? ['Page not found', 'The requested page could not be found.', () => intro('Page not found', 'This page is unavailable.', 'Use the main navigation or return to the homepage.', '<a class="button button-light" href="/">Return Home</a>')];
  return `<!doctype html>
<html lang="en-IN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0c2441">
  <meta name="description" content="${escape(description)}">
  <title>${escape(title)} | Kosa Roadways</title>
  <link rel="icon" href="/assets/kosa-favicon.png" type="image/png">
  <link rel="stylesheet" href="/site.css?v=15">
  <script src="/site.js?v=12" defer></script>
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  ${header(path)}
  <main id="main">${content(options)}</main>
  ${footer()}
  ${floatingEnquiry(options)}
  <a class="float-call" href="tel:${business.tel}" aria-label="Call Kosa Roadways">${icon('phone')}<span>Call Us</span></a>
</body>
</html>`;
}
