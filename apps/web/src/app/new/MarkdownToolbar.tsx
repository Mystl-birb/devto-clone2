'use client';

import { useEffect, useRef, useState } from 'react';
import { FORMATTERS, applyFormat, type Formatter } from './formatters';
import { useIsMac, useMediaQuery } from './useMediaQuery';

// dev.to's "More options" icon (three dots)
const MORE_ICON = 'M12 17a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm0-7a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm2-5a2 2 0 1 0-4 0 2 2 0 0 0 4 0Z';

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

  return (
    <div className="editor-toolbar" role="toolbar" aria-label="Markdown formatting toolbar">
      {shown.map((f) => button(f))}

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
        </div>
      )}
    </div>
  );
}