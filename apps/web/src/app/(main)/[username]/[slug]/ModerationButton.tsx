'use client';

import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Snackbar, useSnackbar } from '../../../new/Snackbar';
import { ModerationPanel } from './ModerationPanel';
import { ShieldIcon } from './moderationIcons';

// Forem initializeActionsPanelToggle.js: the shield opens and closes the drawer on the right.
// dev.to builds the panel on the first click and then keeps it (only slides it in and out).
export function ModerationButton({ postId }: { postId: string }) {
  const [created, setCreated] = useState(false);
  const [showing, setShowing] = useState(false);
  const { snacks, addSnack, removeSnack } = useSnackbar();

  function toggle() {
    setCreated(true);
    setShowing((now) => !now);
  }

  return (
    <>
      <div id="mod-actions-menu-btn-area" className="align-center">
        <button type="button" className="crayons-btn crayons-btn--ghost crayons-btn--icon-rounded mod-actions-menu-btn" onClick={toggle}>
          <ShieldIcon />
        </button>
      </div>
      {/* created is false on the server, so document.body is only used in the browser */}
      {created &&
        createPortal(
          <>
            <div className={showing ? 'mod-actions-menu showing' : 'mod-actions-menu'}>
              <div className="mod-panel">
                <ModerationPanel postId={postId} onClose={() => setShowing(false)} addSnack={addSnack} />
              </div>
            </div>
            <Snackbar snacks={snacks} onDismiss={removeSnack} />
          </>,
          document.body,
        )}
    </>
  );
}