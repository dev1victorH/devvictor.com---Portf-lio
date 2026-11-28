/** Logo: "V" com o cursor de terminal (âmbar) piscando devagar. Mesmo desenho do favicon. */
export function BrandMark({ size = 30 }: { size?: number }) {
  return (
    <svg className="brand-mark" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="16" fill="#0b1122" />
      <rect x=".5" y=".5" width="63" height="63" rx="15.5" fill="none" stroke="#eef1f8" strokeOpacity=".14" />
      <path d="M13 17h8.6l7.4 22.5L36.4 17H45L33.6 47h-9.2z" fill="#eef1f8" />
      <rect className="brand-caret" x="40" y="42" width="12" height="5" rx="1.2" fill="#ffb46a" />
    </svg>
  );
}
