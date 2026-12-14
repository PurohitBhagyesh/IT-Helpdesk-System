export function BrandLogo({ subtitle, size = 'md' }) {
  return (
    <span className={`brand-wrap ${size === 'lg' ? 'is-lg' : ''}`}>
      <span className="brand-mark" aria-hidden="true">
        <svg className="brand-svg" viewBox="0 0 24 24" fill="none">
          <path
            d="M6.6 5.5H8.8V18.5H5.5V6.6L6.6 5.5Z"
            fill="currentColor"
          />
          <path
            d="M10.8 5.5H18.5V7.9L17.6 8.8H15.85V18.5H12.65V8.8H10.8V5.5Z"
            fill="currentColor"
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
