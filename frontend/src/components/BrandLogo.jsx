export function BrandLogo({ subtitle }) {
  return (
    <span className="brand-wrap">
      <span className="brand-mark" aria-hidden="true">
        <svg className="brand-svg" viewBox="0 0 24 24" fill="none">
          <rect
            x="3"
            y="5"
            width="18"
            height="14"
            rx="3"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <circle cx="8.5" cy="12" r="1.75" fill="#3b82f6" />
          <line
            x1="12.5"
            y1="12"
            x2="17"
            y2="12"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="brand-text">
        <span>IT Helpdesk System</span>
        {subtitle && <span className="brand-sub">{subtitle}</span>}
      </span>
    </span>
  );
}
