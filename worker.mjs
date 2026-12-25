import { business, enquiryTypes, renderPage, sitemapXml } from './site.mjs';
import { contentLimits, defaultContent } from './cms-content.mjs';

const limits = {
  name: 100, company: 140, email: 254, phone: 30, pickup: 100,
  delivery: 100, type: 30, details: 2000, consent: 3,
};
const maxBodyBytes = 32_000;
const successMessage = 'Thank you. Your enquiry has been submitted to Kosa Roadways.';
const deliveryError = 'Your enquiry could not be sent. Try again or contact our Pune office by phone or email.';
const securityHeaders = {
  'Content-Security-Policy': "default-src 'self'; base-uri 'none'; object-src 'none'; form-action 'self'; frame-src https://www.google.com; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

const encoder = new TextEncoder();
let accessKeys;

function decodeBase64Url(value) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '='));
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}

function decodeJsonPart(value) {
  return JSON.parse(new TextDecoder().decode(decodeBase64Url(value)));
}

async function isAccessAuthorized(request, env) {
  if (!env.CF_ACCESS_TEAM_DOMAIN || !env.CF_ACCESS_AUD) return false;
  const assertion = request.headers.get('CF-Access-Jwt-Assertion');
  if (!assertion) return false;
  try {
    const [encodedHeader, encodedPayload, encodedSignature] = assertion.split('.');
    if (!encodedHeader || !encodedPayload || !encodedSignature) return false;
    const header = decodeJsonPart(encodedHeader);
    const claims = decodeJsonPart(encodedPayload);
    const issuer = `https://${env.CF_ACCESS_TEAM_DOMAIN.replace(/^https?:\/\//, '').replace(/\/$/, '')}`;
    const audience = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    const now = Math.floor(Date.now() / 1000);
    if (header.alg !== 'RS256' || claims.iss !== issuer || !audience.includes(env.CF_ACCESS_AUD)) return false;
    if (typeof claims.exp !== 'number' || claims.exp <= now || (claims.nbf && claims.nbf > now + 30)) return false;
    if (env.CMS_ADMIN_EMAIL && claims.email?.toLowerCase() !== env.CMS_ADMIN_EMAIL.toLowerCase()) return false;

    if (!accessKeys || accessKeys.expiresAt < now) {
      const response = await fetch(`${issuer}/cdn-cgi/access/certs`, { cf: { cacheTtl: 300 } });
      if (!response.ok) return false;
      accessKeys = { keys: (await response.json()).keys, expiresAt: now + 300 };
    }
    const jwk = accessKeys.keys.find(key => key.kid === header.kid && key.alg === 'RS256');
    if (!jwk) return false;
    const publicKey = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    return crypto.subtle.verify('RSASSA-PKCS1-v1_5', publicKey, decodeBase64Url(encodedSignature), encoder.encode(`${encodedHeader}.${encodedPayload}`));
  } catch {
    return false;
  }
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...securityHeaders, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

async function readSiteContent(env, key = 'cms:published') {
  if (!env.CMS_CONTENT) return { ...defaultContent };
  try {
    return { ...defaultContent, ...(await env.CMS_CONTENT.get(key, 'json') ?? {}) };
  } catch {
    return { ...defaultContent };
  }
}

async function readAdminJson(request) {
  if (!request.body) return null;
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
      size += chunk.value.byteLength;
      if (size > 12_000) {
        await reader.cancel();
        return null;
      }
      chunks.push(chunk.value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  return JSON.parse(new TextDecoder().decode(bytes));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, mark => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[mark]);
}

export function applySiteContent(html, content) {
  for (const [key, value] of Object.entries(content)) {
    const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const safeValue = escapeHtml(value);
    const element = new RegExp(`(<([a-z][a-z0-9-]*)\\b[^>]*\\bdata-cms="${escapedKey}"[^>]*>)[\\s\\S]*?(<\\/\\2>)`, 'gi');
    html = html.replace(element, (_match, open, _tag, close) => `${open}${safeValue}${close}`);
    const attribute = new RegExp(`(<a\\b(?=[^>]*\\bdata-cms-href="${escapedKey}")[^>]*?\\bhref=")[^"]*("[^>]*>)`, 'gi');
    html = html.replace(attribute, (_match, open, close) => `${open}${value.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}${close}`);
  }
  return html;
}

async function handleAdmin(request, env) {
  if (!await isAccessAuthorized(request, env)) return jsonResponse({ error: 'Sign in through the Kosa dashboard to continue.' }, 401);
  if (!env.CMS_CONTENT) return jsonResponse({ error: 'The content store is not connected yet.' }, 503);
  if (request.method === 'GET') {
    const draftExists = Boolean(await env.CMS_CONTENT.get('cms:draft'));
    return jsonResponse({ draft: await readSiteContent(env, 'cms:draft'), published: await readSiteContent(env), hasDraft: draftExists });
  }
  if (!['PUT', 'POST'].includes(request.method)) return jsonResponse({ error: 'Method not allowed.' }, 405);
  let submitted;
  try { submitted = await readAdminJson(request); } catch { return jsonResponse({ error: 'Send a valid JSON update.' }, 400); }
  if (submitted === null) return jsonResponse({ error: 'The update is too large.' }, 413);
  if (!submitted || typeof submitted !== 'object' || Array.isArray(submitted)) return jsonResponse({ error: 'Send a valid content object.' }, 400);
  if (request.method === 'POST') {
    if (submitted.action !== 'publish') return jsonResponse({ error: 'Choose publish to make the saved draft live.' }, 422);
    const draft = await readSiteContent(env, 'cms:draft');
    const current = await readSiteContent(env);
    const stamp = new Date().toISOString();
    await env.CMS_CONTENT.put(`cms:history:${stamp}`, JSON.stringify({ published: current, savedAt: stamp }));
    await env.CMS_CONTENT.put('cms:published', JSON.stringify(draft));
    return jsonResponse({ published: draft, savedAt: stamp });
  }
  const next = { ...defaultContent };
  for (const [key, value] of Object.entries(submitted)) {
    if (!Object.hasOwn(contentLimits, key) || typeof value !== 'string' || !value.trim() || value.trim().length > contentLimits[key]) {
      return jsonResponse({ error: `The value for ${key} is not valid.` }, 422);
    }
    next[key] = value.trim();
  }
  if (!/^tel:[+\d()\s.-]{7,40}$/.test(next['header.phoneTel'])) return jsonResponse({ error: 'Enter a valid phone link.' }, 422);
  if (!/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next['footer.emailHref'])) return jsonResponse({ error: 'Enter a valid email link.' }, 422);
  await env.CMS_CONTENT.put('cms:draft', JSON.stringify(next));
  return jsonResponse({ draft: next, saved: true });
}

const publicHtmlPaths = new Set(['/', '/services', '/clients', '/about-us', '/contact-us', '/privacy-policy', '/terms-and-conditions', '/sitemap']);

async function serveContentPage(request, env) {
  const response = await env.ASSETS.fetch(request);
  const type = response.headers.get('Content-Type') ?? '';
  if (!response.ok || !type.includes('text/html')) return response;
  const html = applySiteContent(await response.text(), await readSiteContent(env));
  const headers = new Headers(response.headers);
  headers.set('Cache-Control', 'no-store');
  headers.set('Content-Length', String(encoder.encode(html).length));
  return new Response(request.method === 'HEAD' ? null : html, { status: response.status, statusText: response.statusText, headers });
}

function respond(body, status, type) {
  return new Response(body, {
    status,
    headers: { ...securityHeaders, 'Content-Type': type, 'Cache-Control': 'no-store' },
  });
}

async function readForm(request) {
  if (Number(request.headers.get('Content-Length')) > maxBodyBytes) {
    await request.body?.cancel();
    return null;
  }
  if (!request.body) return new URLSearchParams();

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let body = '';
  try {
    for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
      size += chunk.value.byteLength;
      if (size > maxBodyBytes) {
        await reader.cancel();
        return null;
      }
      body += decoder.decode(chunk.value, { stream: true });
    }
    return new URLSearchParams(body + decoder.decode());
  } finally {
    reader.releaseLock();
  }
}

function validate(values) {
  if (!values.name || !values.company || !values.email || !values.details || values.consent !== 'yes') {
    return 'Enter your name, company, work email and shipment details, then tick the consent box.';
  }
  if (!/^[^@\s,;<>]+@[^@\s,;<>.]+(?:\.[^@\s,;<>.]+)+$/u.test(values.email)) {
    return 'Enter a valid work email address.';
  }
  if (values.phone && !/^[+\d().\s-]{7,30}$/.test(values.phone)) {
    return 'Enter a valid phone number or leave the field blank.';
  }
  if (values.type && !Object.hasOwn(enquiryTypes, values.type)) {
    return 'Choose an enquiry type from the list.';
  }
  return '';
}

async function handleEnquiry(request, env, url) {
  const wantsJson = request.headers.get('Accept')?.includes('application/json');
  function result(code, message, values = {}) {
    if (wantsJson) return respond(JSON.stringify({ message }), code, 'application/json; charset=utf-8');
    if (code === 200) {
      return new Response(null, {
        status: 303,
        headers: { Location: '/enquiry-received#enquiry', 'Cache-Control': 'no-store' },
      });
    }
    const page = renderPage('/contact-us', { status: message, error: true, values });
    return respond(page, code, 'text/html; charset=utf-8');
  }
  const origin = request.headers.get('Origin');
  if ((origin && origin !== url.origin) || request.headers.get('Sec-Fetch-Site') === 'cross-site') {
    return result(403, 'Open the contact page to send your enquiry.');
  }
  if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/x-www-form-urlencoded') {
    return result(415, 'Open the contact form and submit your enquiry again.');
  }

  let params;
  try {
    params = await readForm(request);
  } catch {
    return result(400, 'Open the contact form and submit your enquiry again.');
  }
  if (!params) return result(413, 'Your enquiry is too long. Shorten your shipment details and try again.');
  if (params.get('website')) return result(400, 'Open the contact form and submit your enquiry again.');

  const values = Object.fromEntries(Object.keys(limits).map(field => [field, (params.get(field) ?? '').trim()]));
  if (Object.entries(values).some(([field, value]) => value.length > limits[field])) {
    return result(422, 'One of the fields is too long. Shorten your details and try again.');
  }
  const error = validate(values);
  if (error) return result(422, error, values);

  try {
    const ip = request.headers.get('CF-Connecting-IP') ?? 'local';
    const { success } = await env.ENQUIRY_LIMIT.limit({ key: ip });
    if (!success) return result(429, 'Too many enquiries. Wait a minute and try again.', values);
    if (!env.ENQUIRY_FROM || env.ENQUIRY_FROM.endsWith('@example.com')) {
      return result(503, deliveryError, values);
    }
    await env.ENQUIRY_EMAIL.send({
      from: { email: env.ENQUIRY_FROM, name: business.name },
      to: business.email,
      replyTo: values.email,
      subject: 'New B2B freight enquiry | Kosa Roadways',
      text: [
        `Contact: ${values.name}`,
        `Company: ${values.company}`,
        `Work email: ${values.email}`,
        `Phone: ${values.phone || 'Not provided'}`,
        `Pickup: ${values.pickup || 'Not provided'}`,
        `Delivery: ${values.delivery || 'Not provided'}`,
        `Enquiry type: ${enquiryTypes[values.type] || 'Not selected'}`,
        '',
        'Shipment details',
        values.details,
      ].join('\n'),
    });
  } catch {
    return result(503, deliveryError, values);
  }
  return result(200, successMessage);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/admin/api/content') return handleAdmin(request, env);
    if (url.pathname === '/api/enquiry') {
      if (request.method !== 'POST') {
        return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });
      }
      return handleEnquiry(request, env, url);
    }
    if (url.pathname === '/sitemap.xml' && ['GET', 'HEAD'].includes(request.method)) {
      const origin = env.SITE_ORIGIN && env.SITE_ORIGIN !== 'https://example.com'
        ? env.SITE_ORIGIN : url.origin;
      return respond(request.method === 'HEAD' ? null : sitemapXml(origin), 200, 'application/xml; charset=utf-8');
    }
    if (publicHtmlPaths.has(url.pathname) && ['GET', 'HEAD'].includes(request.method)) {
      return serveContentPage(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
