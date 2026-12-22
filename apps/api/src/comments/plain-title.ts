// Forem Comment#title: the comment as plain text, cut to 80 characters
export function plainTitle(html: string) {
  const text = html
    .replace(/<[^>]*>/g, ' ') // strip tags
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > 80 ? `${text.slice(0, 77)}...` : text;
}