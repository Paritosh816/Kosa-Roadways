const form = document.querySelector('#content-form');
const status = document.querySelector('#status');
const saveButtons = [...document.querySelectorAll('#save, #save-bottom')];
const publishButtons = [...document.querySelectorAll('#publish, #publish-bottom')];
let original = {};
let published = {};
let draftExists = false;
let busy = true;

function valuesFromForm() {
  return Object.fromEntries([...form.elements].filter(field => field.name).map(field => [field.name, field.value.trim()]));
}

function sameContent(left, right) {
  return Object.keys(left).length === Object.keys(right).length && Object.keys(left).every(key => left[key] === right[key]);
}

function setStatus(message, kind) {
  status.textContent = message;
  status.dataset.kind = kind;
}

function updateState() {
  const values = valuesFromForm();
  document.querySelector('#preview-title').textContent = values['home.title'] || '';
  document.querySelector('#preview-description').textContent = values['home.description'] || '';
  document.querySelector('#preview-button').textContent = values['home.button'] || '';
  const dirty = Object.keys(original).some(key => values[key] !== original[key]);
  const publishReady = draftExists && !dirty && !sameContent(values, published);
  for (const button of saveButtons) button.disabled = busy || !dirty || !form.checkValidity();
  for (const button of publishButtons) button.disabled = busy || !publishReady;
  if (!busy && dirty) setStatus('Unsaved draft changes', '');
}

async function requestJson(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { Accept: 'application/json', ...options.headers }, cache: 'no-store' });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'The request could not be completed.');
  return result;
}

async function loadContent() {
  try {
    const result = await requestJson('/admin/api/content');
    for (const field of form.elements) if (field.name && Object.hasOwn(result.draft, field.name)) field.value = result.draft[field.name];
    original = valuesFromForm();
    published = result.published;
    draftExists = result.hasDraft;
    busy = false;
    setStatus(draftExists && !sameContent(original, published) ? 'Draft ready to publish' : 'Published content loaded', 'ok');
    updateState();
  } catch (error) {
    busy = true;
    setStatus(error.message.includes('Sign in') ? 'Sign-in required' : error.message, 'error');
    document.querySelector('#save-note').textContent = 'If Cloudflare Access just signed you in, reload this page. Otherwise contact the site administrator.';
  }
}

form.addEventListener('input', updateState);
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (busy || !form.reportValidity()) return;
  busy = true;
  updateState();
  setStatus('Saving draft…', '');
  try {
    const result = await requestJson('/admin/api/content', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(valuesFromForm()) });
    original = result.draft;
    draftExists = true;
    setStatus('Draft saved · not published', 'ok');
    document.querySelector('#save-note').textContent = 'Your draft is saved privately. Publish it when you want the public website to change.';
  } catch (error) {
    setStatus(error.message, 'error');
  } finally {
    busy = false;
    updateState();
  }
});

async function publishDraft() {
  if (busy || !draftExists || !sameContent(valuesFromForm(), original)) return;
  busy = true;
  updateState();
  setStatus('Publishing website content…', '');
  try {
    const result = await requestJson('/admin/api/content', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'publish' }) });
    published = result.published;
    original = { ...published };
    setStatus('Published to the website', 'ok');
    document.querySelector('#save-note').textContent = 'Your published content is live. Previous published content is kept in the content store history.';
  } catch (error) {
    setStatus(error.message, 'error');
  } finally {
    busy = false;
    updateState();
  }
}

publishButtons.forEach(button => button.addEventListener('click', publishDraft));
loadContent();
