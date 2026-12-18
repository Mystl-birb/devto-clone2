// The editor toolbar's buttons: what Markdown each one adds, ported from dev.to's own code
// (Forem: app/javascript/crayons/MarkdownToolbar/markdownSyntaxFormatters.jsx).

import type { KeyboardEvent } from 'react'; // React's keyboard event (not the browser's own KeyboardEvent)

// What the textarea looks like right now
type Input = { value: string; selectionStart: number; selectionEnd: number };

// "Replace value[start..end] with text, then select cursorStart..cursorEnd"
export type Edit = { start: number; end: number; text: string; cursorStart: number; cursorEnd: number };

export type Formatter = {
  name: string;
  label: string;
  icon: string[]; // the <path d="..."> of dev.to's 24x24 icon
  shortcut?: { key: string; shift?: boolean }; // Ctrl (Cmd on Mac) + key
  format: (input: Input) => Edit;
};

// Block syntax (lists, headings, code blocks) must start on its own paragraph:
// add up to 2 "\n" before it, and 1 after it, unless they are already there.
function blockNewLines(value: string, start: number, end: number) {
  const before = value.slice(0, start).match(/\n*$/)![0].length; // "\n"s right before the cursor
  const after = value.slice(end).match(/^\n*/)![0].length; // "\n"s right after it
  return {
    pre: start === 0 ? '' : '\n'.repeat(Math.max(0, 2 - before)),
    post: after >= 1 ? '' : '\n',
  };
}

// Where the line the cursor is on begins
function lineStartOf(value: string, pos: number) {
  return value.lastIndexOf('\n', pos - 1) + 1; // -1 + 1 = 0 when there is no "\n" before
}

// **bold**, _italic_, `code`, ```code block```, ... Press again to remove it.
function wrap(prefix: string, suffix: string, block = false) {
  return ({ value, selectionStart: s, selectionEnd: e }: Input): Edit => {
    const selected = value.slice(s, e);

    // 1. You selected "**text**" -> "text"
    if (selected.length >= prefix.length + suffix.length && selected.startsWith(prefix) && selected.endsWith(suffix)) {
      const inner = selected.slice(prefix.length, selected.length - suffix.length);
      return { start: s, end: e, text: inner, cursorStart: s, cursorEnd: s + inner.length };
    }
    // 2. You selected "text" inside "**text**" -> "text"
    if (value.slice(Math.max(0, s - prefix.length), s) === prefix && value.slice(e, e + suffix.length) === suffix) {
      return { start: s - prefix.length, end: e + suffix.length, text: selected, cursorStart: s - prefix.length, cursorEnd: e - prefix.length };
    }
    // 3. Add it, and keep the same text selected (now inside the syntax)
    const { pre, post } = block ? blockNewLines(value, s, e) : { pre: '', post: '' };
    const offset = pre.length + prefix.length;
    return { start: s, end: e, text: pre + prefix + selected + suffix + post, cursorStart: s + offset, cursorEnd: e + offset };
  };
}

// "- " for lists, "> " for quotes: added to every selected line. Press again to remove it.
function linePrefix(prefix: string) {
  return ({ value, selectionStart: s, selectionEnd: e }: Input): Edit => {
    const selected = value.slice(s, e);

    // Nothing selected and this line already starts with "- " -> remove it
    if (selected === '') {
      const lineStart = lineStartOf(value, s);
      if (value.slice(0, s).slice(lineStart, lineStart + prefix.length) === prefix) {
        return { start: lineStart, end: lineStart + prefix.length, text: '', cursorStart: s - prefix.length, cursorEnd: e - prefix.length };
      }
    }

    const lines = selected.split('\n').filter((line) => line !== '');
    // Every selected line already has it -> remove it from each
    if (lines.length > 0 && lines.every((line) => line.startsWith(prefix))) {
      const text = lines.map((line) => line.slice(prefix.length)).join('\n');
      return { start: s, end: e, text, cursorStart: s, cursorEnd: s + text.length };
    }

    const formatted = selected === '' ? prefix : lines.map((line) => prefix + line).join('\n');
    const { pre, post } = blockNewLines(value, s, e);
    return {
      start: s,
      end: e,
      text: pre + formatted + post,
      cursorStart: s + pre.length + (selected === '' ? prefix.length : 0),
      cursorEnd: s + pre.length + formatted.length,
    };
  };
}

// [text](url): selects "url" so you can paste the address right away
function link({ value, selectionStart: s, selectionEnd: e }: Input): Edit {
  const selected = value.slice(s, e);
  if (selected === '') {
    return { start: s, end: e, text: '[](url)', cursorStart: s + 3, cursorEnd: s + 6 };
  }
  // You selected an address -> it becomes the url, and the cursor goes inside [ ] for the text
  if (/^https?:\/\//.test(selected) || selected === 'url') {
    return { start: s, end: e, text: `[](${selected})`, cursorStart: s + 1, cursorEnd: s + 1 };
  }
  return { start: s, end: e, text: `[${selected}](url)`, cursorStart: s + selected.length + 3, cursorEnd: e + 6 };
}

// 1. 2. 3. (numbered for you). Press again to remove the numbers.
function orderedList({ value, selectionStart: s, selectionEnd: e }: Input): Edit {
  const selected = value.slice(s, e);
  const { pre, post } = blockNewLines(value, s, e);

  if (selected === '') {
    const lineStart = lineStartOf(value, s);
    if (value.slice(0, s).slice(lineStart, lineStart + 3) === '1. ') {
      return { start: lineStart, end: lineStart + 3, text: '', cursorStart: s - 3, cursorEnd: e - 3 };
    }
    return { start: s, end: e, text: `${pre}1. ${post}`, cursorStart: s + pre.length + 3, cursorEnd: s + pre.length + 3 };
  }

  const lines = selected.split('\n');
  if (lines.every((line) => /^\d+\.\s+.*/.test(line) || line === '')) {
    const text = lines
      .filter((line) => line !== '')
      .map((line) => line.slice(line.indexOf('.') + 2))
      .join('\n');
    return { start: s, end: e, text, cursorStart: s, cursorEnd: s + text.length };
  }

  const list = lines.map((line, i) => `${i + 1}. ${line}`).join('\n');
  return { start: s, end: e, text: pre + list + post, cursorStart: s + pre.length, cursorEnd: s + pre.length + list.length };
}

// Each press goes one level deeper: ## -> ### -> #### -> back to plain text
function heading({ value, selectionStart: s, selectionEnd: e }: Input): Edit {
  const lineStart = lineStartOf(value, s);
  const level = value.slice(lineStart).match(/^#*/)![0].length; // how many "#" start this line

  if (level >= 4) {
    return { start: lineStart, end: lineStart + 5, text: '', cursorStart: s - 5, cursorEnd: e - 5 };
  }
  if (level > 0) {
    return { start: lineStart, end: lineStart, text: '#', cursorStart: s + 1, cursorEnd: e + 1 };
  }
  const selected = value.slice(s, e);
  const { pre, post } = blockNewLines(value, s, e);
  return { start: s, end: e, text: `${pre}## ${selected}${post}`, cursorStart: s + pre.length + 3, cursorEnd: e + pre.length + 3 };
}

// Same order as dev.to. The first 5 / 7 / 10 (by screen width) are shown; the rest go in "More options".
export const FORMATTERS: Formatter[] = [
  {
    name: 'bold',
    label: 'Bold',
    shortcut: { key: 'b' },
    icon: ['M8 11h4.5a2.5 2.5 0 0 0 0-5H8v5Zm10 4.5a4.501 4.501 0 0 1-4.5 4.5H6V4h6.5a4.5 4.5 0 0 1 3.256 7.606A4.5 4.5 0 0 1 18 15.5ZM8 13v5h5.5a2.5 2.5 0 0 0 0-5H8Z'],
    format: wrap('**', '**'),
  },
  {
    name: 'italic',
    label: 'Italic',
    shortcut: { key: 'i' },
    icon: ['M15 20H7v-2h2.927l2.116-12H9V4h8v2h-2.927l-2.116 12H15v2Z'],
    format: wrap('_', '_'),
  },
  {
    name: 'link',
    label: 'Link',
    shortcut: { key: 'k' },
    icon: ['M18.364 15.536 16.95 14.12l1.414-1.414a5.001 5.001 0 0 0-3.531-8.551 5 5 0 0 0-3.54 1.48L9.879 7.05 8.464 5.636 9.88 4.222a7 7 0 1 1 9.9 9.9l-1.415 1.414zm-2.828 2.828-1.415 1.414a7 7 0 0 1-9.9-9.9l1.415-1.414L7.05 9.88l-1.414 1.414a5 5 0 1 0 7.071 7.071l1.414-1.414 1.415 1.414zm-.708-10.607 1.415 1.415-7.071 7.07-1.415-1.414 7.071-7.07z'],
    format: link,
  },
  {
    name: 'orderedList',
    label: 'Ordered list',
    icon: ['M8 4h13v2H8zM5 3v3h1v1H3V6h1V4H3V3zM3 14v-2.5h2V11H3v-1h3v2.5H4v.5h2v1zm2 5.5H3v-1h2V18H3v-1h3v4H3v-1h2zM8 11h13v2H8zm0 7h13v2H8z'],
    format: orderedList,
  },
  {
    name: 'unorderedList',
    label: 'Unordered list',
    icon: ['M8 4h13v2H8zM4.5 6.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm0 7a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm0 6.9a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zM8 11h13v2H8zm0 7h13v2H8z'],
    format: linePrefix('- '),
  },
  {
    name: 'heading',
    label: 'Heading',
    icon: ['M17 11V4h2v17h-2v-8H7v8H5V4h2v7z'],
    format: heading,
  },
  {
    name: 'quote',
    label: 'Quote',
    icon: ['M4.583 17.321C3.553 16.227 3 15 3 13.011c0-3.5 2.457-6.637 6.03-8.188l.893 1.378c-3.335 1.804-3.987 4.145-4.247 5.621.537-.278 1.24-.375 1.929-.311 1.804.167 3.226 1.648 3.226 3.489a3.5 3.5 0 0 1-3.5 3.5 3.871 3.871 0 0 1-2.748-1.179zm10 0C13.553 16.227 13 15 13 13.011c0-3.5 2.457-6.637 6.03-8.188l.893 1.378c-3.335 1.804-3.987 4.145-4.247 5.621.537-.278 1.24-.375 1.929-.311 1.804.167 3.226 1.648 3.226 3.489a3.5 3.5 0 0 1-3.5 3.5 3.871 3.871 0 0 1-2.748-1.179z'],
    format: linePrefix('> '),
  },
  {
    name: 'code',
    label: 'Code',
    icon: ['m23 12-7.071 7.071-1.414-1.414L20.172 12l-5.657-5.657 1.414-1.414zM3.828 12l5.657 5.657-1.414 1.414L1 12l7.071-7.071 1.414 1.414z'],
    format: wrap('`', '`'),
  },
  {
    name: 'codeBlock',
    label: 'Code block',
    icon: ['M3 3h18a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm1 2v14h16V5zm15 7-3.536 3.536-1.414-1.415L16.172 12 14.05 9.879l1.414-1.415zM7.828 12l2.122 2.121-1.414 1.415L5 12l3.536-3.536L9.95 9.88z'],
    format: wrap('```\n', '\n```', true),
  },
  {
    name: 'embed',
    label: 'Embed',
    shortcut: { key: 'k', shift: true },
    icon: ['M13 9h8L11 24v-9H4l9-15v9Zm-2 2V7.22L7.532 13H13v4.394L17.263 11H11Z'],
    format: wrap('{% embed ', ' %}'),
  },
  {
    name: 'underline',
    label: 'Underline',
    shortcut: { key: 'u' },
    icon: ['M8 3v9a4 4 0 1 0 8 0V3h2v9a6 6 0 1 1-12 0V3zM4 20h16v2H4z'],
    format: wrap('<u>', '</u>'),
  },
  {
    name: 'strikethrough',
    label: 'Strikethrough',
    shortcut: { key: 'x', shift: true },
    icon: ['M17.154 14c.23.516.346 1.09.346 1.72 0 1.342-.524 2.392-1.571 3.147C14.88 19.622 13.433 20 11.586 20c-1.64 0-3.263-.381-4.87-1.144V16.6c1.52.877 3.075 1.316 4.666 1.316 2.551 0 3.83-.732 3.839-2.197a2.21 2.21 0 0 0-.648-1.603l-.12-.117H3v-2h18v2h-3.846zm-4.078-3H7.629a4.087 4.087 0 0 1-.481-.522C6.716 9.92 6.5 9.246 6.5 8.452c0-1.236.466-2.287 1.397-3.153C8.83 4.433 10.271 4 12.222 4c1.471 0 2.879.328 4.222.984v2.152c-1.2-.687-2.515-1.03-3.946-1.03-2.48 0-3.719.782-3.719 2.346 0 .42.218.786.654 1.099s.974.562 1.613.75c.62.18 1.297.414 2.03.699z'],
    format: wrap('~~', '~~'),
  },
  {
    name: 'divider',
    label: 'Line divider',
    icon: ['M2 11h6v2H2zm7 0h6v2H9zm7 0h6v2h-6z', 'M12 6.586 9.707 4.293 8.293 5.707 12 9.414l3.707-3.707-1.414-1.414zm0 10.828-2.293 2.293-1.414-1.414L12 14.586l3.707 3.707-1.414 1.414z'],
    format: wrap('---\n', '', true),
  },
];

// Ctrl+B, Ctrl+I, Ctrl+K, Ctrl+Shift+K, Ctrl+U, Ctrl+Shift+X (Cmd on Mac) in a textarea: run the matching
// formatter. Used by the comment boxes (Forem registers the same shortcuts on the comment textarea).
export function handleFormatShortcut(e: KeyboardEvent<HTMLTextAreaElement>) {
  if (!(e.ctrlKey || e.metaKey)) return;
  const formatter = FORMATTERS.find(
    (f) => f.shortcut && f.shortcut.key === e.key.toLowerCase() && !!f.shortcut.shift === e.shiftKey,
  );
  if (!formatter) return;
  e.preventDefault(); // stop the browser's own Ctrl+B / Ctrl+K
  applyFormat(e.currentTarget, formatter);
}

// Put the edit into the textarea the way typing would, so Ctrl+Z can undo it
export function applyFormat(textarea: HTMLTextAreaElement, formatter: Formatter) {
  const edit = formatter.format(textarea); // a textarea has value / selectionStart / selectionEnd
  textarea.focus({ preventScroll: true });
  textarea.setSelectionRange(edit.start, edit.end);

  // execCommand is old but still the only way to add to the browser's undo history.
  // It fires an "input" event, so React's onChange runs and our state updates.
  const ok = edit.text === '' ? document.execCommand('delete') : document.execCommand('insertText', false, edit.text);
  if (!ok) {
    // Fallback (no undo): change the text ourselves and tell React about it
    textarea.setRangeText(edit.text, edit.start, edit.end);
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
  }
  textarea.setSelectionRange(edit.cursorStart, edit.cursorEnd);
}


// Change the text WITHOUT the user typing (an image upload starting or finishing).
// Unlike applyFormat: no focus() (you may be typing in the title meanwhile) and no undo entry.
// The "input" event makes React's onChange run, so our `body` state updates too.
export function replaceRange(textarea: HTMLTextAreaElement, edit: Edit) {
  textarea.setRangeText(edit.text, edit.start, edit.end);
  textarea.dispatchEvent(new Event('input', { bubbles: true }));
  textarea.setSelectionRange(edit.cursorStart, edit.cursorEnd);
}