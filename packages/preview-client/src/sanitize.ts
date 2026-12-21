const ALLOWED_TAGS = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'A', 'BR', 'P', 'UL', 'OL', 'LI']);
const ALLOWED_URL_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);

function isSafeHref(href: string): boolean {
  const trimmed = href.trim();
  if (!trimmed) {
    return false;
  }

  // Allow relative URLs and anchors
  if (trimmed.startsWith('/') || trimmed.startsWith('#') || trimmed.startsWith('./') || trimmed.startsWith('../')) {
    return true;
  }

  try {
    const parsed = new URL(trimmed, 'https://example.com');
    return ALLOWED_URL_PROTOCOLS.has(parsed.protocol);
  } catch {
    return false;
  }
}

function sanitizeNode(node: Node, doc: Document): Node | null {
  if (node.nodeType === Node.TEXT_NODE) {
    return doc.createTextNode(node.textContent || '');
  }

  if (node.nodeType !== Node.ELEMENT_NODE) {
    return null;
  }

  const el = node as HTMLElement;
  const tag = el.tagName.toUpperCase();

  // Drop dangerous container elements entirely
  if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'IFRAME' || tag === 'OBJECT' || tag === 'EMBED') {
    return null;
  }

  if (!ALLOWED_TAGS.has(tag)) {
    // Unwrap disallowed tags, preserving sanitized children
    const frag = doc.createDocumentFragment();
    for (const child of Array.from(el.childNodes)) {
      const cleanChild = sanitizeNode(child, doc);
      if (cleanChild) {
        frag.appendChild(cleanChild);
      }
    }
    return frag;
  }

  const cleanEl = doc.createElement(tag.toLowerCase());

  if (tag === 'A') {
    const href = el.getAttribute('href');
    if (href && isSafeHref(href)) {
      cleanEl.setAttribute('href', href.trim());
    }
  }

  for (const child of Array.from(el.childNodes)) {
    const cleanChild = sanitizeNode(child, doc);
    if (cleanChild) {
      cleanEl.appendChild(cleanChild);
    }
  }

  return cleanEl;
}

/**
 * Sanitize an HTML string using an allow-list of inline/basic rich-text tags.
 * Strips scripts, event handlers, inline styles, and unsafe link protocols.
 */
export function sanitizeHtml(html: string): string {
  if (!html) {
    return '';
  }

  const parsedDoc = document.implementation.createHTMLDocument('');
  parsedDoc.body.innerHTML = html;
  const outDoc = document.implementation.createHTMLDocument('');
  const container = outDoc.createElement('div');

  for (const child of Array.from(parsedDoc.body.childNodes)) {
    const cleanChild = sanitizeNode(child, outDoc);
    if (cleanChild) {
      container.appendChild(cleanChild);
    }
  }

  return container.innerHTML;
}

export function sanitizeUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return null;
  }
  return isSafeHref(trimmed) ? trimmed : null;
}
