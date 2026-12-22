// dev.to's moderation panel icons (Forem app/assets/images: x, checkmark, twemoji/thumb-up, ...), copied as they are.
// role="img" + aria-label = Forem's crayons_icon_tag(..., title: "...")
type Props = { className?: string; label: string };

export const ShieldIcon = () => (
  <svg width="24" height="24" className="crayons-icon" viewBox="0 0 24 24" role="img" aria-label="Moderation">
    <path d="M3.783 2.826L12 1l8.217 1.826a1 1 0 01.783.976v9.987a6 6 0 01-2.672 4.992L12 23l-6.328-4.219A6 6 0 013 13.79V3.802a1 1 0 01.783-.976zM5 4.604v9.185a4 4 0 001.781 3.328L12 20.597l5.219-3.48A4 4 0 0019 13.79V4.604L12 3.05 5 4.604zM13 10h3l-5 7v-5H8l5-7v5z" />
  </svg>
);

export const XIcon = ({ className = 'crayons-icon', label }: Props) => (
  <svg width="24" height="24" viewBox="0 0 24 24" className={className} role="img" aria-label={label}>
    <path d="M12 10.586l4.95-4.95 1.414 1.414-4.95 4.95 4.95 4.95-1.414 1.414-4.95-4.95-4.95 4.95-1.414-1.414 4.95-4.95-4.95-4.95L7.05 5.636l4.95 4.95z" />
  </svg>
);

export const CheckmarkIcon = ({ className = 'crayons-icon', label }: Props) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className={className} role="img" aria-label={label}>
    <path d="M10 15.172l9.192-9.193 1.415 1.414L10 18l-6.364-6.364 1.414-1.414 4.95 4.95z" />
  </svg>
);

export const ThumbUpIcon = ({ className = 'crayons-icon', label }: Props) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className={className} role="img" aria-label={label}>
    <path d="M21.42 12.047c0 .28-.067.541-.178.78-.745 2.403-4.233 2.227-9.194 2.345-.83.02-.355.999-.064 3.149.19 1.398-.712 3.545-2.228 3.545-2.499 0-.095-1.971-2.304-6.845-1.18-2.605-3.82-1.146-3.82-3.762V5.304c0-1.018.1-1.997 1.532-2.158C6.553 2.99 6.241 2 8.244 2h10.024c1.02 0 1.851.831 1.851 1.852 0 .424-.148.81-.387 1.121.566.318.955.916.955 1.61 0 .423-.148.809-.386 1.12.568.317.958.916.958 1.612 0 .505-.205.963-.534 1.298.42.34.695.853.695 1.434z" fill="#FFDB5E" />
    <path d="M14.789 10.195h4.78c.65 0 1.26.348 1.592.907a.486.486 0 0 1-.837.496.882.882 0 0 0-.756-.43h-4.894a.88.88 0 0 0 0 1.758h3.27a.486.486 0 0 1 0 .972h-3.27a1.854 1.854 0 0 1-1.852-1.851c0-.57.264-1.074.67-1.414a1.845 1.845 0 0 1-.555-1.318c0-.571.265-1.077.673-1.416a1.843 1.843 0 0 1 .233-2.822 1.837 1.837 0 0 1-.474-1.225c0-1.02.831-1.851 1.852-1.851h3.047c.65 0 1.26.347 1.593.906a.486.486 0 0 1-.836.497.886.886 0 0 0-.757-.431H15.22a.88.88 0 0 0 0 1.759h3.615c.65 0 1.26.347 1.592.907a.486.486 0 1 1-.835.497.873.873 0 0 0-.757-.432h-3.924a.88.88 0 0 0 0 1.76h4.495c.65 0 1.26.347 1.592.906a.486.486 0 0 1-.835.497.874.874 0 0 0-.757-.431h-4.618a.88.88 0 0 0 0 1.759z" fill="#EE9547" />
  </svg>
);

export const ThumbDownIcon = ({ className = 'crayons-icon', label }: Props) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className={className} role="img" aria-label={label}>
    <path d="M21.42 11.953c0-.28-.067-.541-.178-.78-.745-2.403-4.233-2.227-9.194-2.345-.83-.02-.355-.999-.064-3.149.19-1.398-.712-3.545-2.228-3.545-2.499 0-.095 1.971-2.304 6.845-1.18 2.605-3.82 1.146-3.82 3.762v5.955c0 1.018.1 1.997 1.532 2.158C6.553 21.011 6.241 22 8.244 22h10.024a1.854 1.854 0 0 0 1.851-1.852c0-.424-.148-.81-.387-1.121.566-.318.955-.916.955-1.61 0-.423-.148-.809-.386-1.12.568-.317.958-.916.958-1.612 0-.505-.205-.963-.534-1.298.42-.34.695-.853.695-1.434z" fill="#FFDB5E" />
    <path d="M14.789 13.805h4.78c.65 0 1.26-.348 1.592-.907a.486.486 0 0 0-.837-.496.882.882 0 0 1-.756.43h-4.894a.88.88 0 0 1 0-1.758h3.27a.486.486 0 0 0 0-.972h-3.27c-1.022 0-1.852.83-1.852 1.851 0 .57.264 1.074.67 1.414a1.844 1.844 0 0 0-.555 1.318c0 .571.265 1.077.673 1.416a1.844 1.844 0 0 0 .233 2.822 1.837 1.837 0 0 0-.474 1.225c0 1.02.831 1.851 1.852 1.851h3.047c.65 0 1.26-.347 1.593-.906a.486.486 0 0 0-.836-.497.886.886 0 0 1-.757.431H15.22a.88.88 0 0 1 0-1.759h3.615a1.86 1.86 0 0 0 1.592-.907.486.486 0 1 0-.835-.497.873.873 0 0 1-.757.432h-3.924a.88.88 0 0 1 0-1.76h4.495c.65 0 1.26-.347 1.592-.906a.486.486 0 0 0-.835-.497.874.874 0 0 1-.757.431h-4.618a.88.88 0 0 1 0-1.759z" fill="#EE9547" />
  </svg>
);

export const FlagIcon = ({ className = 'crayons-icon', label }: Props) => (
  <svg viewBox="0 0 36 36" className={className} role="img" aria-label={label}>
    <path fill="#66757F" d="M13 34s0 2-2 2-2-2-2-2V2s0-2 2-2 2 2 2 2v32z" />
    <path fill="#DD2E44" d="M11 4c0-2.2 1.636-3.25 3.636-2.333l16.727 7.667c2 .917 2 2.417 0 3.333l-16.727 7.667C12.636 21.25 11 20.2 11 18V4z" />
  </svg>
);

export const ModFilledIcon = ({ className = 'crayons-icon', label }: Props) => (
  <svg width="24" height="24" viewBox="0 0 24 24" className={className} role="img" aria-label={label}>
    <path d="M3.783 2.826L12 1l8.217 1.826a1 1 0 01.783.976v9.987a6 6 0 01-2.672 4.992L12 23l-6.328-4.219A6 6 0 013 13.79V3.802a1 1 0 01.783-.976zM13 10V5l-5 7h3v5l5-7h-3z" />
  </svg>
);

export const BookIcon = ({ className = 'crayons-icon', label }: Props) => (
  <svg viewBox="0 0 24 24" width="24" height="24" className={className} role="img" aria-label={label}>
    <path d="M20.562 3.983h-14c-1.54 0-2.502 1.666-1.732 3 .357.619 1.017 1 1.732 1h14v13a1 1 0 01-1 1h-13a4 4 0 01-4-4v-12a4 4 0 014-4h13a1 1 0 011 1v1zm-16 14a2 2 0 002 2h12v-10h-12a3.984 3.984 0 01-2-.535v8.535zm15-11h-13a1 1 0 010-2h13v2z" />
  </svg>
);

export const AdminIcon = ({ className = 'crayons-icon', label }: Props) => (
  <svg viewBox="0 0 24 24" width="24" height="24" className={className} role="img" aria-label={label}>
    <path d="M2.8 5.2 7 8l4.186-5.86a1 1 0 0 1 1.628 0L17 8l4.2-2.8a1 1 0 0 1 1.547.95l-1.643 13.967a1 1 0 0 1-.993.883H3.889a1 1 0 0 1-.993-.883L1.253 6.149A1 1 0 0 1 2.8 5.2zM12 15a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />
  </svg>
);

export const ArrowDownIcon = ({ className = 'crayons-icon', label }: Props) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className={className} role="img" aria-label={label}>
    <path d="M12 16l-6-6h12l-6 6z" />
  </svg>
);