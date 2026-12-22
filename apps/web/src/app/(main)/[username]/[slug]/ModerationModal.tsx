'use client';

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { XIcon } from './moderationIcons';

// Forem crayons Modal, size "small" (what dev.to's showWindowModal opens). Esc or the X closes it;
// a click on the dark backdrop does not (Forem: backdropDismissible is off by default).
type Props = { title: string; onClose: () => void; children: React.ReactNode };

export function ModerationModal({ title, onClose, children }: Props) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey); // closed: stop listening
  }, [onClose]);

  // createPortal: drawn at the end of <body>, above everything, not inside the panel
  return createPortal(
    <div className="mod-modal">
      <div className="crayons-modal crayons-modal--small">
        <div role="dialog" aria-modal="true" aria-label={title} className="crayons-modal__box">
          <header className="crayons-modal__box__header">
            <h2 className="crayons-subtitle-2">{title}</h2>
            <button type="button" className="c-btn c-btn--icon-alone crayons-modal__dismiss" aria-label="Close" onClick={onClose}>
              <XIcon className="crayons-icon c-btn__icon" label="Close" />
            </button>
          </header>
          <div className="crayons-modal__box__body">{children}</div>
        </div>
        <div className="crayons-modal__backdrop" />
      </div>
    </div>,
    document.body,
  );
}