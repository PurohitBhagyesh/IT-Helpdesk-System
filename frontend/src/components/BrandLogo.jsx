export function BrandLogo({ subtitle }) {
  return (
    <span className="brand-wrap">
      <span className="brand-mark" aria-hidden="true">
        <svg className="brand-svg" viewBox="0 0 24 24" fill="none">
          <path
            d="M6.25 3.25H17.75L20.75 6.25V17.75L17.75 20.75H6.25L3.25 17.75V6.25L6.25 3.25Z"
            stroke="currentColor"
            strokeOpacity="0.28"
            strokeWidth="1.25"
          />
          <rect x="7.1" y="7.75" width="2.2" height="8.5" rx="0.4" fill="currentColor" />
          <path d="M10.9 7.75H16.9V9.9H15V16.25H12.8V9.9H10.9V7.75Z" fill="currentColor" />
        </svg>
      </span>
      <span className="brand-text">
        <span>IT Helpdesk System</span>
        {subtitle && <span className="brand-sub">{subtitle}</span>}
      </span>
    </span>
  );
}
