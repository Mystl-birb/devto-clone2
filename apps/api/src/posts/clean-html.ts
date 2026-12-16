import sanitizeHtml from 'sanitize-html';

// Video/code sites we allow to be embedded with <iframe>. Anything else is removed.
const IFRAME_HOSTS = ['www.youtube.com', 'www.youtube-nocookie.com', 'codepen.io', 'codesandbox.io', 'stackblitz.com'];

const OPTIONS: sanitizeHtml.IOptions = {
  // the library's safe default list (p, a, ul, pre, code, table, h1-h6...) + what dev.to articles use
  allowedTags: [
    ...sanitizeHtml.defaults.allowedTags,
    'img', 'iframe', 'svg', 'path', 'title', 'button', 'center', 'del',
  ],
  allowedAttributes: {
    '*': ['class', 'id', 'dir', 'style', 'title', 'role', 'aria-*', 'data-*'], // allowed on every tag
    a: ['href', 'name', 'target', 'rel'],
    img: ['src', 'alt', 'width', 'height', 'loading'],
    iframe: ['src', 'width', 'height', 'allowfullscreen', 'loading', 'frameborder'],
    svg: ['viewbox', 'width', 'height', 'xmlns'],
    path: ['d', 'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin'],
    time: ['datetime'],
    pre: ['data-lang'],
    td: ['colspan', 'rowspan'],
    th: ['colspan', 'rowspan'],
  },
  allowedSchemes: ['https', 'http', 'mailto'], // so no "javascript:..." links
  allowedIframeHostnames: IFRAME_HOSTS,
  // these tags are removed together with everything inside them
  nonTextTags: ['script', 'style', 'textarea', 'option', 'noscript', 'template'],
};

// Takes untrusted HTML, returns HTML that is safe to put on our page
export function cleanHtml(html: string) {
  return sanitizeHtml(html, OPTIONS);
}