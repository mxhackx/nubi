/* Nubi — les marques des réseaux */

import type { SVGProps } from "react";

type MarqueProps = SVGProps<SVGSVGElement> & { size?: number | string };

export function Instagram({ size = 24, className = "", ...props }: MarqueProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      width={size}
      height={size}
      className={`nubi-glyphe ${className}`}
      {...props}
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function WhatsApp({ size = 24, className = "", ...props }: MarqueProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      width={size}
      height={size}
      className={`nubi-glyphe ${className}`}
      {...props}
    >
      <path d="M3.5 20.5l1.3-3.9A8.5 8.5 0 1 1 8 19.6z" />
      <path d="M9 8.6c.2 3.3 3 6.1 6.4 6.4l1-1.3-1.9-.9-.9.8a4.3 4.3 0 0 1-2.6-2.6l.8-.9-.9-1.9z" />
    </svg>
  );
}
