import type { CSSProperties } from 'react';
import Link from 'next/link';

// Gives the CSS a tag's own colour as the variable --tag-hex
export function tagColor(color?: string | null) {
  return color ? ({ '--tag-hex': color } as CSSProperties) : undefined;
}

// "#webdev", with the # in the tag's colour
export function TagLink({ name, color }: { name: string; color?: string | null }) {
  return (
    <Link href={`/t/${name}`} className="crayons-tag tag-link" style={tagColor(color)}>
      <span className="crayons-tag__prefix">#</span>
      {name}
    </Link>
  );
}