'use client';

import { useEffect, useRef, useState } from 'react';
import { FORMATTERS, applyFormat, type Formatter } from './formatters';
import { useIsMac, useMediaQuery } from './useMediaQuery';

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

type Props = { textareaRef: React.RefObject<HTMLTextAreaElement | null> };

export function MarkdownToolbar({ textareaRef }: Props) {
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
      
      {/* placeholders: look like dev.to's, do nothing (no image uploads / agent sessions in our clone) */}
      <button type="button" className="toolbar-btn" aria-label="Upload image">
        <Icon paths={[IMAGE_ICON]} />
        {!small && (
          <span className="toolbar-tip" aria-hidden="true">
            Upload image
          </span>
        )}
      </button>
      {!tiny && agentSession}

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
          {tiny && agentSession}
        </div>
      )}
    </div>
  );
}