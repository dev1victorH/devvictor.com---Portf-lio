/** Logo: "V" cromado formado por "\" e "/" (barras de código), com um brilho. Mesmo arquivo do favicon. */
export function BrandMark({ size = 30 }: { size?: number }) {
  return <img className="brand-mark" src="/favicon.svg" width={size} height={size} alt="" aria-hidden="true" decoding="async" />;
}
