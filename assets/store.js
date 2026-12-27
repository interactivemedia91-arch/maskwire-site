// The one switch for launch day: put the App Store address between the quotes and every button on the site becomes a link.
const STORE_URL = '';
if (STORE_URL) for (const b of document.querySelectorAll('[data-store]')) { b.href = STORE_URL; b.textContent = 'Get Maskwire on the App Store'; b.removeAttribute('aria-disabled'); b.removeAttribute('role'); }
