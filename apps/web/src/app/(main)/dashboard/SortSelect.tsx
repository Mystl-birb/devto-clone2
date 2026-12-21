'use client';

const OPTIONS = {
  'creation-desc': 'Recently Created',
  'reactions-desc': 'Most Reactions',
  'comments-desc': 'Most Comments',
};

// Picking an option sends the form it's in (search text + sort)
export function SortSelect({ value }: { value: keyof typeof OPTIONS }) {
  return (
    <select
      name="sort"
      className="dashboard-sort"
      aria-label="Sort By"
      defaultValue={value}
      onChange={(e) => e.currentTarget.form?.requestSubmit()}
    >
      {Object.entries(OPTIONS).map(([key, label]) => (
        <option key={key} value={key}>{label}</option>
      ))}
    </select>
  );
}