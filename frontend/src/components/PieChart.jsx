import { useState } from 'react';

const DEFAULT_PALETTE = ['#fafafa', '#b4b4bd', '#71717a', '#3f3f46', '#27272a'];

export function PieChart({ data, colors = {}, labels = {} }) {
  const [activeKey, setActiveKey] = useState(null);

  const entries = Object.entries(data || {});
  const total = entries.reduce((sum, [, count]) => sum + count, 0);
  const nonZero = entries.filter(([, count]) => count > 0);

  const cx = 90;
  const cy = 90;
  const r = 74;

  let currentAngle = -Math.PI / 2;
  const slices = nonZero.map(([key, count], index) => {
    const fraction = count / total;
    const sliceAngle = fraction * Math.PI * 2;
    const startAngle = currentAngle;
    const endAngle = currentAngle + sliceAngle;
    currentAngle = endAngle;

    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const largeArcFlag = sliceAngle > Math.PI ? 1 : 0;

    return {
      key,
      count,
      pct: Math.round(fraction * 100),
      color: colors[key] || DEFAULT_PALETTE[index % DEFAULT_PALETTE.length],
      d: `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArcFlag} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`
    };
  });

  const activeItem = activeKey ? entries.find(([k]) => k === activeKey) : null;
  const activeCount = activeItem ? activeItem[1] : 0;
  const activePct = total > 0 ? Math.round((activeCount / total) * 100) : 0;

  return (
    <div className="pie-layout">
      <div className="pie-canvas-wrap">
        <svg className="pie-svg" viewBox="0 0 180 180" role="img" aria-label="Distribution pie chart">
          {total === 0 ? (
            <>
              <circle
                cx={cx}
                cy={cy}
                r={r}
                fill="var(--bg-deepest)"
                stroke="var(--border-hairline)"
                strokeWidth="1.5"
              />
              <text
                x={cx}
                y={cy + 4}
                textAnchor="middle"
                fill="var(--text-muted)"
                fontSize="12"
                fontFamily="var(--font-sans)"
              >
                No incidents
              </text>
            </>
          ) : slices.length === 1 ? (
            <circle
              cx={cx}
              cy={cy}
              r={r}
              fill={slices[0].color}
              stroke="var(--bg-card)"
              strokeWidth="2"
              className={`pie-slice ${activeKey === slices[0].key ? 'is-active' : ''}`}
              onMouseEnter={() => setActiveKey(slices[0].key)}
              onMouseLeave={() => setActiveKey(null)}
            />
          ) : (
            slices.map((slice) => {
              const isActive = activeKey === slice.key;
              const isDimmed = activeKey && !isActive;
              return (
                <path
                  key={slice.key}
                  d={slice.d}
                  fill={slice.color}
                  stroke="var(--bg-card)"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  className={`pie-slice ${isActive ? 'is-active' : ''} ${isDimmed ? 'is-dimmed' : ''}`}
                  onMouseEnter={() => setActiveKey(slice.key)}
                  onMouseLeave={() => setActiveKey(null)}
                />
              );
            })
          )}
        </svg>

        <div className="pie-readout mono">
          {activeItem ? (
            <>
              <strong>{labels[activeKey] || activeKey}</strong>: {activeCount} ({activePct}%)
            </>
          ) : (
            <>Total: {total} incidents</>
          )}
        </div>
      </div>

      <div className="pie-legend">
        {entries.map(([key, count], index) => {
          const pct = total > 0 ? Math.round((count / total) * 100) : 0;
          const color = colors[key] || DEFAULT_PALETTE[index % DEFAULT_PALETTE.length];
          const isActive = activeKey === key;
          const isDimmed = activeKey && !isActive;

          return (
            <button
              key={key}
              type="button"
              className={`pie-legend-item ${isActive ? 'is-active' : ''} ${isDimmed ? 'is-dimmed' : ''}`}
              onMouseEnter={() => setActiveKey(key)}
              onMouseLeave={() => setActiveKey(null)}
              onFocus={() => setActiveKey(key)}
              onBlur={() => setActiveKey(null)}
            >
              <span className="pie-legend-label">
                <span className="pie-swatch" style={{ backgroundColor: color }} />
                <span>{labels[key] || key}</span>
              </span>
              <span className="pie-legend-value">
                {count} ({pct}%)
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
