'use client';

import { useEffect, useRef, useState } from 'react';
import { FORMATTERS, applyFormat, replaceRange, type Formatter } from './formatters';
import { useIsMac, useMediaQuery } from './useMediaQuery';
import { checkImage, useImageUpload } from './useImageUpload';
import { Spinner } from './Spinner';

// dev.to puts this in the text while the image uploads, then swaps it for the real Markdown
const UPLOADING = '![Uploading image](...)';

// dev.to's "cancel" icon (x.svg): shown instead of the spinner when you hover it
const CANCEL_ICON = 'M12 10.586l4.95-4.95 1.414 1.414-4.95 4.95 4.95 4.95-1.414 1.414-4.95-4.95-4.95 4.95-1.414-1.414 4.95-4.95-4.95-4.95L7.05 5.636l4.95 4.95z';

// dev.to's "More options" icon (three dots)
const MORE_ICON = 'M12 17a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm0-7a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm2-5a2 2 0 1 0-4 0 2 2 0 0 0 4 0Z';

// dev.to's "Upload image" icon
const IMAGE_ICON = 'M20 5H4v14l9.292-9.294a1 1 0 011.414 0L20 15.01V5zM2 3.993A1 1 0 012.992 3h18.016c.548 0 .992.445.992.993v16.014a1 1 0 01-.992.993H2.992A.993.993 0 012 20.007V3.993zM8 11a2 2 0 110-4 2 2 0 010 4z';

// dev.to's "Upload Agent Session" icon: a speech bubble (filled) with a ">_" prompt drawn as lines (stroked)
function AgentSessionIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path fill="currentColor" d="M4 17H20V5H4V17ZM2 4.007C2 3.45 2.455 3 2.992 3H21.008C21.556 3 22 3.449 22 4.007V17.993C22 18.55 21.545 19 21.008 19H14L10 22V19H2.992C2.444 19 2 18.551 2 17.993V4.007Z" />
      <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M7.5 9L10 12L7.5 15" />
      <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" d="M12 15H16.5" />
    </svg>
  );
}

function Icon({ paths }: { paths: string[] }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      {paths.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}

type Props = {
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  onError: (message: string) => void; // shows dev.to's snackbar (bottom-left message)
  // Forem uses the same toolbar in the comment boxes. Differences: no "Upload Agent Session" link,
  // and extra buttons after Upload image (the comment box's Emoji button goes in `extraButtons`)
  variant?: 'editor' | 'comment';
  extraButtons?: React.ReactNode;
};

export function MarkdownToolbar({ textareaRef, onError, variant = 'editor', extraButtons }: Props) {
  // dev.to: 5 buttons on phones, 7 from 768px, 10 from 1280px; the rest go in the menu
  const small = useMediaQuery('(max-width: 767px)');
  const large = useMediaQuery('(min-width: 768px) and (max-width: 1279px)');
  const tiny = useMediaQuery('(max-width: 479px)'); // dev.to moves "Upload Agent Session" into the menu here
  const isMac = useIsMac();
  const [menuOpen, setMenuOpen] = useState(false);
  const moreRef = useRef<HTMLButtonElement>(null);

  const count = small ? 5 : large ? 7 : 10;
  const shown = FORMATTERS.slice(0, count);
  const inMenu = FORMATTERS.slice(count);

  // While the menu is open: a click anywhere else, Escape or Tab closes it
  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e: MouseEvent) => {
      if (!moreRef.current?.contains(e.target as Node)) setMenuOpen(false); // the "..." button toggles by itself
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Tab') setMenuOpen(false);
    };
    document.addEventListener('click', onClick);
    document.addEventListener('keyup', onKey);
    return () => {
      // cleanup: runs when the menu closes, so we never leave listeners behind
      document.removeEventListener('click', onClick);
      document.removeEventListener('keyup', onKey);
    };
  }, [menuOpen]);

    // ----- Upload image -----
  const upload = useImageUpload();
  const fileRef = useRef<HTMLInputElement>(null); // the hidden <input type="file">
  const cursorRef = useRef({ start: 0, end: 0 }); // where the cursor was when you clicked the button
  const abortRef = useRef<AbortController | null>(null); // to cancel the upload

  // 1. Click the image button: remember the cursor, then open the file window
  function pickImage() {
    const textarea = textareaRef.current;
    if (textarea) cursorRef.current = { start: textarea.selectionStart, end: textarea.selectionEnd };
    fileRef.current?.click();
  }

  // 2. A file was chosen: put the placeholder at the cursor, then upload
  function onFileChosen(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ''; // so picking the same file again still counts as a change
    const textarea = textareaRef.current;
    if (!file || !textarea) return;
    const problem = checkImage(file);
    if (problem) return onError(problem);

    const { start, end } = cursorRef.current;
    const text = `\n${UPLOADING}`; // replaces any selected text, like dev.to
    replaceRange(textarea, { start, end, text, cursorStart: start + text.length, cursorEnd: start + text.length });
    textarea.focus({ preventScroll: true });

    const controller = new AbortController();
    abortRef.current = controller;
    upload.mutate(
      { file, signal: controller.signal },
      {
        onSuccess: (url) => finish(`![Image description](${url})`),
        onError: (err) => {
          finish(''); // take the placeholder out again
          if (!controller.signal.aborted) onError(err.message); // you cancelled = not an error
        },
      },
    );
  }

  // 3. Swap the placeholder for the result, wherever it is now (you may have kept typing)
  function finish(markdown: string) {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const at = textarea.value.indexOf(UPLOADING);
    if (at === -1) return; // you deleted the placeholder: nothing to do
    const { selectionStart, selectionEnd } = textarea;
    // text before your cursor got longer/shorter -> move the cursor by the same amount (dev.to does this too)
    const shift = at < selectionStart ? markdown.length - UPLOADING.length : 0;
    replaceRange(textarea, {
      start: at,
      end: at + UPLOADING.length,
      text: markdown,
      cursorStart: selectionStart + shift,
      cursorEnd: selectionEnd + shift,
    });
  }

  function run(formatter: Formatter) {
    setMenuOpen(false);
    if (textareaRef.current) applyFormat(textareaRef.current, formatter);
  }

  // "Bold CTRL + B"
  function shortcutHint(formatter: Formatter) {
    if (!formatter.shortcut) return null;
    const { key, shift } = formatter.shortcut;
    return ` ${isMac ? 'CMD' : 'CTRL'} + ${shift ? 'SHIFT + ' : ''}${key.toUpperCase()}`;
  }

  function button(formatter: Formatter, inMenu = false) {
    return (
      <button
        key={formatter.name}
        type="button"
        role={inMenu ? 'menuitem' : undefined}
        className="toolbar-btn"
        aria-label={formatter.label}
        onClick={() => run(formatter)}
      >
        <Icon paths={formatter.icon} />
        {/* dev.to shows no tooltips on phones */}
        {!small && (
          <span className="toolbar-tip" aria-hidden="true">
            {formatter.label}
            {formatter.shortcut && <span className="toolbar-tip-hint">{shortcutHint(formatter)}</span>}
          </span>
        )}
      </button>
    );
  }

  // On dev.to this is a link (to its upload page), not a button: lighter grey, native "title" tooltip
  const agentSession = (
    <a className="toolbar-btn toolbar-link" role={tiny ? 'menuitem' : undefined} aria-label="Upload Agent Session" title="Upload Agent Session">
      <AgentSessionIcon />
    </a>
  );

  return (
    <div className="editor-toolbar" role="toolbar" aria-label="Markdown formatting toolbar">
      {shown.map((f) => button(f))}
      
            {/* screen-reader-only: invisible, but still a real file input that .click() can open */}
      <input
        ref={fileRef}
        type="file"
        tabIndex={-1}
        aria-label="Upload image"
        className="screen-reader-only"
        accept="image/*"
        onChange={onFileChosen}
      />
      {upload.isPending ? (
        // while uploading, the same spot becomes "Cancel upload": a spinner that turns into a red X on hover
        <button type="button" className="toolbar-btn" aria-label="Cancel image upload" onClick={() => abortRef.current?.abort()}>
          <span className="spinner-or-cancel">
            <Spinner />
            <svg className="cancel" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
              <path d={CANCEL_ICON} />
            </svg>
          </span>
          <span className="toolbar-tip" aria-hidden="true">
            Cancel upload
          </span>
        </button>
      ) : (
        <button type="button" className="toolbar-btn" aria-label="Upload image" onClick={pickImage}>
          <Icon paths={[IMAGE_ICON]} />
          {!small && (
            <span className="toolbar-tip" aria-hidden="true">
              Upload image
            </span>
          )}
        </button>
      )}
      {extraButtons}
      {/* placeholder: looks like dev.to's, does nothing (no agent sessions in our clone). Editor only */}
      {variant === 'editor' && !tiny && agentSession}

      <button
        ref={moreRef}
        type="button"
        className="toolbar-btn toolbar-more"
        aria-label="More options"
        aria-haspopup="true"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen(!menuOpen)}
      >
        <Icon paths={[MORE_ICON]} />
      </button>

      {menuOpen && (
        // dev.to: 2 rows on phones, 1 row otherwise, filled column by column
        <div className="toolbar-menu" role="menu" style={{ gridTemplateRows: `repeat(${small ? 2 : 1}, minmax(0, 1fr))` }}>
          {inMenu.map((f) => button(f, true))}
          {variant === 'editor' && tiny && agentSession}
        </div>
      )}
    </div>
  );
}