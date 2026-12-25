import { writeFile } from 'node:fs/promises';
import { renderPage } from './site.mjs';

const pages = ['index', 'services', 'clients', 'about-us', 'contact-us', 'privacy-policy', 'terms-and-conditions', 'sitemap', '404'];
for (const page of pages) {
  const url = page === 'index' ? '/' : '/' + page;
  await writeFile(new URL(`./public/${page}.html`, import.meta.url), renderPage(url));
}
const confirmation = renderPage('/contact-us', { status: 'Thank you. Your enquiry has been submitted to Kosa Roadways.' })
  .replace('<head>', '<head><meta name="robots" content="noindex">');
await writeFile(new URL('./public/enquiry-received.html', import.meta.url), confirmation);
