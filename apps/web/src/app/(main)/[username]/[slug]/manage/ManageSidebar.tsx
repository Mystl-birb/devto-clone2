// Forem articles/manage.html.erb: aside.manage-sidebar. Plain #anchor links: the browser jumps straight to the card.
// Forem also has a script that glides there and highlights the current section, but it waits for DOMContentLoaded,
// which never fires when you reach the page by clicking a link on dev.to, so live it does nothing. We copy what you see.
// No state and no event handlers, so this is a server component now (no 'use client').
const SECTIONS = [
  { id: 'section-overview', label: 'Overview' },
  { id: 'section-stats', label: 'Statistics' },
  { id: 'section-edit', label: 'Edit Post' },
  { id: 'section-pin', label: 'Pin to Profile' },
  { id: 'section-discussion', label: 'Discussion Lock' },
  { id: 'section-delete', label: 'Delete Post' },
  { id: 'section-tips', label: 'Tips' },
];

export function ManageSidebar() {
  return (
    <aside className="crayons-card manage-sidebar">
      <nav>
        <h3>Sections</h3>
        <ul>
          {SECTIONS.map(({ id, label }) => (
            <li key={id}>
              <a href={`#${id}`}>{label}</a>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
