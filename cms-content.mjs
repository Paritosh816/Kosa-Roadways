export const defaultContent = Object.freeze({
  'home.eyebrow': 'Serving businesses since 1971',
  'home.title': 'Industrial road freight from Pune.',
  'home.description': 'Full truckloads, oversized cargo, JNPT containers and specialised tanker transport.',
  'home.button': 'Contact Us',
  'header.phone': '+91 20 2426 3737',
  'header.phoneTel': 'tel:+912024263737',
  'nav.home': 'Home',
  'nav.services': 'Services',
  'nav.clients': 'Clients',
  'nav.about': 'About Us',
  'nav.contact': 'Contact Us',
  'footer.tagline1': 'Commercial road freight',
  'footer.tagline2': 'from Pune, since 1971.',
  'footer.nav.services': 'Services',
  'footer.nav.clients': 'Clients',
  'footer.nav.about': 'About Us',
  'footer.nav.contact': 'Contact Us',
  'footer.officeHeading': 'Pune Office',
  'footer.address': 'Plot No. E-30 & 31, Sumeet Plaza',
  'footer.locality': 'Gultkdi, Market Yard, Pune, Maharashtra 411037',
  'footer.email': 'Kosaroadways@hotmail.com',
  'footer.emailHref': 'mailto:Kosaroadways@hotmail.com',
});

export const contentLimits = Object.freeze(Object.fromEntries(
  Object.entries(defaultContent).map(([key]) => [key, key.includes('description') || key.includes('locality') ? 250 : 120]),
));
