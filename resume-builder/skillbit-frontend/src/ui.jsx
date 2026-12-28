import React from 'react';

// Creative folded-page + precision-bit 'S' ribbon mark
export function SkillBitLogo({ theme = 'light', size = 34 }) {
  const isDarkBg = theme === 'dark';
  const wordColor = isDarkBg ? '#FFFFFF' : '#141824';
  const subColor = isDarkBg ? 'rgba(255,255,255,0.68)' : '#6E7380';
  const tileBg = isDarkBg ? '#FFFFFF' : 'var(--royal-mid)';
  const foldBg = isDarkBg ? 'var(--blush)' : 'var(--royal-bright)';
  const ribbonColor = isDarkBg ? 'var(--royal-mid)' : '#FFFFFF';
  const bitAccent = 'var(--coral)';

  return (
    <div className="sb-logo-wrap">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Document silhouette with clipped top-right corner */}
        <path
          d="M9 5C6.79086 5 5 6.79086 5 9V31C5 33.2091 6.79086 35 9 35H31C33.2091 35 35 33.2091 35 31V14.5L25.5 5H9Z"
          fill={tileBg}
        />
        {/* Folded corner flap */}
        <path
          d="M25.5 5V11.5C25.5 13.1569 26.8431 14.5 28.5 14.5H35L25.5 5Z"
          fill={foldBg}
        />
        {/* Precision geometric S-ribbon */}
        <path
          d="M23.5 15.5H16.2C14.4327 15.5 13 16.9327 13 18.7C13 20.4673 14.4327 21.9 16.2 21.9H21.8C23.5673 21.9 25 23.3327 25 25.1C25 26.8673 23.5673 28.3 21.8 28.3H14.2"
          stroke={ribbonColor}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {/* Signature SkillBit spark dot */}
        <circle cx="13.5" cy="28.3" r="2.2" fill={bitAccent} />
      </svg>
      <div className="sb-logo-text">
        <span className="sb-logo-wordmark" style={{ color: wordColor }}>
          Skill<span>Bit</span>
        </span>
        <span className="sb-logo-dot" style={{ color: subColor }}>
          career toolkit
        </span>
      </div>
    </div>
  );
}

// Bespoke rounded-geometric duotone SVG icon set matching the site's art style
export function Icon({ name, size = 20, className = '' }) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    className: 'sb-icon ' + className,
    'aria-hidden': 'true'
  };

  if (name === 'resume') {
    return (
      <svg {...props}>
        <rect x="4" y="3" width="16" height="18" rx="4" fill="currentColor" fillOpacity="0.14" />
        <rect x="4" y="3" width="16" height="18" rx="4" stroke="currentColor" strokeWidth="1.9" />
        <path d="M8.5 8.5H15.5M8.5 12.5H15.5M8.5 16.5H12.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === 'analysis') {
    return (
      <svg {...props}>
        <circle cx="11" cy="11" r="7" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.9" />
        <path d="M16.2 16.2L20.5 20.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M8.5 11.5L10.3 13.3L13.8 9.2" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (name === 'profile') {
    return (
      <svg {...props}>
        <circle cx="12" cy="8.5" r="3.8" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.9" />
        <path d="M5 19.5C5.8 16.2 8.6 14.5 12 14.5C15.4 14.5 18.2 16.2 19 19.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === 'settings') {
    return (
      <svg {...props}>
        <rect x="3.5" y="6" width="17" height="4" rx="2" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="15" cy="8" r="2.2" fill="currentColor" />
        <rect x="3.5" y="14" width="17" height="4" rx="2" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="9" cy="16" r="2.2" fill="currentColor" />
      </svg>
    );
  }

  if (name === 'logout') {
    return (
      <svg {...props}>
        <path d="M14 5H7C5.34 5 4 6.34 4 8V16C4 17.66 5.34 19 7 19H14" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        <path d="M10 12H20M20 12L16.5 8.5M20 12L16.5 15.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (name === 'plus') {
    return (
      <svg {...props}>
        <rect x="3" y="3" width="18" height="18" rx="6" fill="currentColor" fillOpacity="0.14" />
        <path d="M12 7.5V16.5M7.5 12H16.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === 'search') {
    return (
      <svg {...props}>
        <circle cx="10.8" cy="10.8" r="6.8" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="1.9" />
        <path d="M16 16L20.5 20.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === 'upload') {
    return (
      <svg {...props}>
        <path d="M4.5 15.5V17.5C4.5 19.16 5.84 20.5 7.5 20.5H16.5C18.16 20.5 19.5 19.16 19.5 17.5V15.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        <path d="M12 15.5V4.5M12 4.5L7.8 8.7M12 4.5L16.2 8.7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (name === 'download') {
    return (
      <svg {...props}>
        <path d="M4.5 15.5V17.5C4.5 19.16 5.84 20.5 7.5 20.5H16.5C18.16 20.5 19.5 19.16 19.5 17.5V15.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        <path d="M12 4.5V15.5M12 15.5L7.8 11.3M12 15.5L16.2 11.3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (name === 'grid') {
    return (
      <svg {...props}>
        <rect x="4" y="4" width="6.5" height="6.5" rx="2" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.8" />
        <rect x="13.5" y="4" width="6.5" height="6.5" rx="2" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.8" />
        <rect x="4" y="13.5" width="6.5" height="6.5" rx="2" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.8" />
        <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    );
  }

  if (name === 'list') {
    return (
      <svg {...props}>
        <rect x="4" y="5" width="4" height="4" rx="1.2" fill="currentColor" />
        <path d="M11 7H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <rect x="4" y="10.5" width="4" height="4" rx="1.2" fill="currentColor" fillOpacity="0.6" />
        <path d="M11 12.5H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <rect x="4" y="16" width="4" height="4" rx="1.2" fill="currentColor" fillOpacity="0.35" />
        <path d="M11 18H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === 'dots') {
    return (
      <svg {...props}>
        <circle cx="12" cy="5.5" r="1.8" fill="currentColor" />
        <circle cx="12" cy="12" r="1.8" fill="currentColor" />
        <circle cx="12" cy="18.5" r="1.8" fill="currentColor" />
      </svg>
    );
  }

  if (name === 'spark') {
    return (
      <svg {...props}>
        <path
          d="M12 2.5L14.3 9.2L21 11.5L14.3 13.8L12 20.5L9.7 13.8L3 11.5L9.7 9.2L12 2.5Z"
          fill="currentColor"
          fillOpacity="0.18"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (name === 'chevronDown') {
    return (
      <svg {...props}>
        <path d="M6.5 9.5L12 15L17.5 9.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (name === 'arrowRight') {
    return (
      <svg {...props}>
        <path d="M5 12H19M19 12L13.5 6.5M19 12L13.5 17.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (name === 'arrowLeft') {
    return (
      <svg {...props}>
        <path d="M19 12H5M5 12L10.5 6.5M5 12L10.5 17.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (name === 'check') {
    return (
      <svg {...props}>
        <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.14" />
        <path d="M8 12.4L10.8 15.2L16.5 9.2" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (name === 'trash') {
    return (
      <svg {...props}>
        <path d="M5 7H19" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        <path d="M9 7V5.2C9 4.54 9.54 4 10.2 4H13.8C14.46 4 15 4.54 15 5.2V7" stroke="currentColor" strokeWidth="1.8" />
        <path d="M7 7L8 18.5C8.1 19.4 8.85 20 9.75 20H14.25C15.15 20 15.9 19.4 16 18.5L17 7" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    );
  }

  if (name === 'eye') {
    return (
      <svg {...props}>
        <path d="M2.5 12C4.5 7.8 8 6 12 6C16 6 19.5 7.8 21.5 12C19.5 16.2 16 18 12 18C8 18 4.5 16.2 2.5 12Z" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="12" cy="12" r="2.8" fill="currentColor" />
      </svg>
    );
  }

  if (name === 'edit') {
    return (
      <svg {...props}>
        <path d="M14.8 5.2L18.8 9.2L9.5 18.5L4.8 19.2L5.5 14.5L14.8 5.2Z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    );
  }

  if (name === 'undo') {
    return (
      <svg {...props}>
        <path d="M9 7L4.5 11.5L9 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M5 11.5H14.5C17.5 11.5 19.5 13.5 19.5 16.2C19.5 17.5 19 18.5 18.2 19.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === 'redo') {
    return (
      <svg {...props}>
        <path d="M15 7L19.5 11.5L15 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M19 11.5H9.5C6.5 11.5 4.5 13.5 4.5 16.2C4.5 17.5 5 18.5 5.8 19.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === 'alignLeft') {
    return (
      <svg {...props}>
        <path d="M4 6H20M4 10.5H15M4 15H19M4 19.5H13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === 'alignCenter') {
    return (
      <svg {...props}>
        <path d="M4 6H20M6.5 10.5H17.5M5 15H19M7.5 19.5H16.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === 'alignRight') {
    return (
      <svg {...props}>
        <path d="M4 6H20M9 10.5H20M5 15H20M11 19.5H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === 'alignJustify') {
    return (
      <svg {...props}>
        <path d="M4 6H20M4 10.5H20M4 15H20M4 19.5H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  return null;
}

// Tall 40px pill-shaped tactile charcoal slider with grip handle, mono value readout, and - / + nudgers
export function ThickSlider({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange
}) {
  const safeRange = max - min || 1;
  const rawPct = ((value - min) / safeRange) * 100;
  const pct = Math.max(8, Math.min(100, rawPct));

  function handleStep(delta) {
    const next = Math.round((value + delta) * 100) / 100;
    const clamped = Math.max(min, Math.min(max, next));
    onChange(clamped);
  }

  function formatValue(val) {
    if (step < 1) {
      return val.toFixed(2) + unit;
    }
    return String(val) + unit;
  }

  return (
    <div className="thick-slider-block">
      <div className="thick-slider-head">
        <span className="thick-slider-label">{label}</span>
        <span className="thick-slider-value">{formatValue(value)}</span>
      </div>

      <div className="thick-slider-row">
        <button
          type="button"
          className="thick-slider-nudge"
          onClick={() => handleStep(-step)}
          aria-label={'Decrease ' + label}
        >
          −
        </button>

        <div className="thick-slider-track">
          <div className="thick-slider-fill" style={{ width: pct + '%' }}>
            <span className="thick-slider-grip" />
          </div>
          <input
            type="range"
            className="thick-slider-input"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(parseFloat(e.target.value))}
            aria-label={label}
          />
        </div>

        <button
          type="button"
          className="thick-slider-nudge"
          onClick={() => handleStep(step)}
          aria-label={'Increase ' + label}
        >
          +
        </button>
      </div>
    </div>
  );
}
