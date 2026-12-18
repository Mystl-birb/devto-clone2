'use client';

import { useEffect, useRef } from 'react';

// The popup picker's type, without loading the library just for that
type Picker = ReturnType<typeof import('@picmo/popup-picker')['createPopup']>;

// dev.to's icon (Forem app/assets/images/emoji.svg): a ring, a smile and two eyes
const EMOJI_ICON =
  'M12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22Z' +
  'M12 20C16.4183 20 20 16.4183 20 12C20 7.58172 16.4183 4 12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20Z' +
  'M8 13H16C16 15.2091 14.2091 17 12 17C9.79086 17 8 15.2091 8 13Z' +
  'M8 11C7.17157 11 6.5 10.3284 6.5 9.5C6.5 8.67157 7.17157 8 8 8C8.82843 8 9.5 8.67157 9.5 9.5C9.5 10.3284 8.82843 11 8 11Z' +
  'M16 11C15.1716 11 14.5 10.3284 14.5 9.5C14.5 8.67157 15.1716 8 16 8C16.8284 8 17.5 8.67157 17.5 9.5C17.5 10.3284 16.8284 11 16 11Z';

// Put text where the cursor is (replacing any selected text), like typing it: Ctrl+Z can undo it,
// and the "input" event makes React's onChange run (Forem's insertTextAtCursor does the same)
function insertAtCursor(textarea: HTMLTextAreaElement, text: string) {
  const { selectionStart: start, selectionEnd: end } = textarea; // the textarea remembers these after losing focus
  textarea.focus({ preventScroll: true });
  textarea.setSelectionRange(start, end);
  if (!document.execCommand('insertText', false, text)) {
    textarea.setRangeText(text, start, end, 'end'); // fallback: no undo, but still correct
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

// "Insert Emoji" in the comment box toolbar (Forem: CommentTextArea.jsx EmojiPickerButton).
// The picker library is loaded on the first click only, like Forem's emojiPickerLoader.js.
export function EmojiButton({ textareaRef }: { textareaRef: React.RefObject<HTMLTextAreaElement | null> }) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const pickerRef = useRef<Picker | null>(null); // made once, then reused (open/close)

  // the box goes away (comment sent, reply dismissed, other page): take the picker off the page too
  useEffect(() => () => {
    pickerRef.current?.destroy(); // braces: the cleanup must return nothing (destroy() returns a Promise)
  }, []);

  async function onClick() {
    if (!pickerRef.current && buttonRef.current) {
      const { createPopup } = await import('@picmo/popup-picker'); // downloaded now, not with the page
      const picker = createPopup(
        {}, // picmo's default picker: search, categories, recent emojis
        {
          referenceElement: buttonRef.current, // open next to this button...
          triggerElement: buttonRef.current, // ...and treat clicks on it as "toggle", not "click outside"
          position: 'bottom-start', // below the button, left edges lined up (Forem's settings)
          className: 'c-emoji-popup',
        },
      );
      picker.addEventListener('emoji:select', (event) => {
        picker.close();
        // Forem waits 50ms: the popup closing moves focus, then we put it back in the textarea
        setTimeout(() => {
          if (textareaRef.current) insertAtCursor(textareaRef.current, event.emoji);
        }, 50);
      });
      pickerRef.current = picker;
    }
    pickerRef.current?.toggle();
  }

  return (
    <button ref={buttonRef} type="button" className="toolbar-btn" aria-label="Insert Emoji" onClick={onClick}>
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <path d={EMOJI_ICON} />
      </svg>
      <span className="toolbar-tip" aria-hidden="true">
        Insert Emoji
      </span>
    </button>
  );
}