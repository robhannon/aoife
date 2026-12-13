export function Tree() {
  return (
    <svg className="tree" viewBox="0 0 120 150" role="img" aria-label="Christmas tree">
      <polygon points="60,18 24,70 96,70" fill="#2f6b4f" />
      <polygon points="60,40 16,100 104,100" fill="#27593f" />
      <polygon points="60,64 8,132 112,132" fill="#1f4a34" />
      <rect x="52" y="132" width="16" height="14" fill="#6b4a2f" />
      <polygon points="60,2 64,12 75,12 66,19 70,30 60,23 50,30 54,19 45,12 56,12" fill="#f3c545" />
      <circle cx="46" cy="84" r="5" fill="#b8323f" />
      <circle cx="74" cy="96" r="5" fill="#f3c545" />
      <circle cx="40" cy="116" r="5" fill="#f3c545" />
      <circle cx="68" cy="118" r="5" fill="#b8323f" />
      <circle cx="58" cy="54" r="4" fill="#b8323f" />
    </svg>
  )
}

export function Ornament() {
  return (
    <svg className="ornament" viewBox="0 0 60 80" aria-hidden="true">
      <line x1="30" y1="0" x2="30" y2="14" stroke="#c9b79c" strokeWidth="2" />
      <rect x="24" y="12" width="12" height="8" rx="2" fill="#f3c545" />
      <circle cx="30" cy="48" r="26" fill="#b8323f" />
      <path d="M12 40 Q30 30 48 40" stroke="#fff" strokeOpacity="0.5" strokeWidth="3" fill="none" />
      <ellipse cx="22" cy="38" rx="5" ry="9" fill="#fff" fillOpacity="0.3" />
    </svg>
  )
}
