'use client';

import { useCallback, useEffect, useState } from 'react';

// dev.to's "snackbar": the dark message box in the bottom-left corner (Forem: app/javascript/Snackbar)
type Snack = { id: number; message: string };

let nextId = 0;

// The list of messages + a function to add one. At most 3 at a time: a 4th pushes out the oldest (like dev.to)
export function useSnackbar() {
  const [snacks, setSnacks] = useState<Snack[]>([]);
  const addSnack = useCallback((message: string) => {
    setSnacks((current) => [...current, { id: nextId++, message }].slice(-3));
  }, []);
  const removeSnack = useCallback((id: number) => {
    setSnacks((current) => current.filter((s) => s.id !== id));
  }, []);
  return { snacks, addSnack, removeSnack };
}

export function Snackbar({ snacks, onDismiss }: { snacks: Snack[]; onDismiss: (id: number) => void }) {
  const [paused, setPaused] = useState(false); // dev.to: the mouse over a message stops its countdown
  return (
    <div className="crayons-snackbar" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      {snacks.map((snack) => (
        <SnackbarItem key={snack.id} id={snack.id} message={snack.message} paused={paused} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

type ItemProps = { id: number; message: string; paused: boolean; onDismiss: (id: number) => void };

function SnackbarItem({ id, message, paused, onDismiss }: ItemProps) {
  // dev.to: "lifespan" 5, minus 1 every second; at 0 the message goes away
  const [lifespan, setLifespan] = useState(5);
  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => (lifespan === 0 ? onDismiss(id) : setLifespan(lifespan - 1)), 1000);
    return () => clearTimeout(timer); // re-runs every second; the old timer is always cleared first
  }, [lifespan, paused, id, onDismiss]); // onDismiss = removeSnack, made once (useCallback), so typing elsewhere never restarts the timer

  return (
    <div className="crayons-snackbar__item">
      <div className="crayons-snackbar__body" role="alert">
        {message}
      </div>
      <div className="crayons-snackbar__actions">
        <button type="button" className="snackbar-btn" onClick={() => onDismiss(id)}>
          Dismiss
        </button>
      </div>
    </div>
  );
}