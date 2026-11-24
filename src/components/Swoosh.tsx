/** The orbit swoosh from the Everon mark, used large as a background flourish. */
export function Swoosh({ className = "", id = "sw" }: { className?: string; id?: string }) {
  return (
    <svg viewBox="16 60 404 130" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0A33C4" />
          <stop offset=".5" stopColor="#1F5BFF" />
          <stop offset="1" stopColor="#C9CED6" />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${id}g)`}
        d="M 132 74 C 86 84 34 118 24 152 C 16 180 50 190 104 176 C 196 154 300 118 416 106 C 344 88 266 86 208 100 C 160 112 118 134 94 152 C 76 164 62 160 68 138 C 76 110 102 86 132 74 Z"
      />
    </svg>
  );
}
