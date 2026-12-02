export function ChatIcon({ className = "h-5 w-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
    </svg>
  );
}

export function CheckIcon({ className = "h-5 w-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export function TomatoMark({ className = "h-10 w-10" }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>
      <rect width="48" height="48" rx="12" fill="#d62828" />
      <circle cx="24" cy="27" r="13" fill="#ffffff" />
      <path
        d="M24 11c1 3 4 4 7 4-2 2-4 2-5 4-1-2-3-2-5-4 3 0 3-2 3-4z"
        fill="#2e8b3d"
      />
    </svg>
  );
}

// A small drawing of a crate of tomatoes. Pure SVG, a few hundred bytes.
export function CrateArt({ className = "" }) {
  return (
    <svg
      viewBox="0 20 320 185"
      role="img"
      aria-label="A crate of fresh tomatoes"
      className={className}
    >
      <defs>
        <g id="tomato-shape">
          <circle r="27" fill="currentColor" />
          <ellipse
            cx="-10"
            cy="-10"
            rx="8"
            ry="4.5"
            fill="#ffffff"
            opacity="0.35"
            transform="rotate(-35 -10 -10)"
          />
          <path
            d="M0 -24 L4 -18 L11 -21 L8 -14 L13 -10 L5 -10 L0 -4 L-5 -10 L-13 -10 L-8 -14 L-11 -21 L-4 -18 Z"
            fill="#2e8b3d"
          />
        </g>
      </defs>

      <ellipse cx="160" cy="194" rx="125" ry="8" fill="#14231a" opacity="0.1" />

      {/* back row */}
      <use href="#tomato-shape" x="92" y="82" color="#b81d16" />
      <use href="#tomato-shape" x="148" y="76" color="#c71f17" />
      <use href="#tomato-shape" x="204" y="78" color="#b81d16" />
      <use href="#tomato-shape" x="252" y="84" color="#c71f17" />

      {/* front row */}
      <use href="#tomato-shape" x="70" y="104" color="#e0291f" />
      <use href="#tomato-shape" x="122" y="100" color="#e83a2e" />
      <use href="#tomato-shape" x="176" y="102" color="#e0291f" />
      <use href="#tomato-shape" x="228" y="100" color="#e83a2e" />
      <use href="#tomato-shape" x="274" y="106" color="#e0291f" />

      {/* crate */}
      <rect x="38" y="112" width="244" height="26" rx="4" fill="#dca25a" />
      <rect x="38" y="140" width="244" height="26" rx="4" fill="#d2954b" />
      <rect x="38" y="168" width="244" height="24" rx="4" fill="#dca25a" />
      <rect x="46" y="112" width="14" height="80" rx="3" fill="#b8793a" />
      <rect x="260" y="112" width="14" height="80" rx="3" fill="#b8793a" />
    </svg>
  );
}
