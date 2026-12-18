// dev.to's loading spinner (Forem: crayons/Spinner). The .crayons-spinner CSS makes it turn.
export function Spinner() {
  return (
    <svg className="crayons-spinner" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M18.364 5.636L16.95 7.05A7 7 0 1019 12h2a9 9 0 11-2.636-6.364z" fill="currentColor" />
    </svg>
  );
}