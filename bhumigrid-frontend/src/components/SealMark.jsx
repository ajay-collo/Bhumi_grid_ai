/**
 * SealMark — small line-art emblem echoing an official land-record seal.
 * Used only as a branding accent in the header; kept subtle so it never
 * competes with the large, colorful action cards a low-literacy user
 * relies on to navigate.
 *
 * @param {{ className?: string }} props
 */
export default function SealMark({ className = "" }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" className={className} aria-hidden="true">
      <circle cx="50" cy="50" r="44" stroke="currentColor" strokeWidth="4" />
      <path
        d="M32 52 L44 64 L69 38"
        stroke="currentColor"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
