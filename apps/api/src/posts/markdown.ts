import MarkdownIt from 'markdown-it';
import { cleanHtml } from './clean-html';

const md = new MarkdownIt({
  html: true, // dev.to lets posts contain raw HTML; cleanHtml removes the dangerous parts
  linkify: true, // a bare https://... becomes a link
});

// Code blocks get dev.to's exact markup, so the article CSS we copied already styles them
md.renderer.rules.fence = (tokens, idx) => {
  const token = tokens[idx];
  const lang = token.info.trim().split(/\s+/)[0].replace(/[^\w-]/g, ''); // ```js -> "js"
  const code = md.utils.escapeHtml(token.content); // <script> shows as text, never runs
  return `<div class="highlight js-code-highlight"><pre class="highlight ${lang}"><code>${code}</code></pre></div>\n`;
};

export function renderMarkdown(markdown: string) {
  return cleanHtml(md.render(markdown));
}

// dev.to's formula: about 275 words per minute, at least 1 minute
export function readingTime(markdown: string) {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 275));
}
