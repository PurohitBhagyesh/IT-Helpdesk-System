import { useState } from 'react';

function Cube3D({ size = 56, label = 'IT', subtle = false }) {
  const half = size / 2;
  const faceStyle = {
    width: size,
    height: size
  };

  return (
    <div
      className={`cube-3d ${subtle ? 'cube-3d-sm' : ''}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <div className="cube-face cube-front" style={{ ...faceStyle, transform: `rotateY(0deg) translateZ(${half}px)` }}>
        <span>{label}</span>
      </div>
      <div className="cube-face cube-back" style={{ ...faceStyle, transform: `rotateY(180deg) translateZ(${half}px)` }} />
      <div className="cube-face cube-right" style={{ ...faceStyle, transform: `rotateY(90deg) translateZ(${half}px)` }} />
      <div className="cube-face cube-left" style={{ ...faceStyle, transform: `rotateY(-90deg) translateZ(${half}px)` }} />
      <div className="cube-face cube-top" style={{ ...faceStyle, transform: `rotateX(90deg) translateZ(${half}px)` }} />
      <div className="cube-face cube-bottom" style={{ ...faceStyle, transform: `rotateX(-90deg) translateZ(${half}px)` }} />
    </div>
  );
}

export function Hero3DSystem() {
  const [tilt, setTilt] = useState({ rx: 8, ry: -10 });

  function handleMouseMove(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((8 - py * 18).toFixed(2)),
      ry: Number((-10 + px * 22).toFixed(2))
    });
  }

  function handleMouseLeave() {
    setTilt({ rx: 8, ry: -10 });
  }

  return (
    <div
      className="hero-3d-stage"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div
        className="hero-3d-assembly"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
        }}
      >
        <div className="hero-3d-plate hero-3d-plate-back" />
        <div className="hero-3d-plate hero-3d-plate-mid" />
        <div className="hero-3d-ring" />

        <div className="hero-3d-float-node hero-3d-node-1">
          <span className="hero-node-dot is-blue" />
          <div>
            <div className="hero-node-title">01 · Incident Intake</div>
            <div className="hero-node-sub">Structured ticket routing</div>
          </div>
        </div>

        <div className="hero-3d-float-node hero-3d-node-2">
          <span className="hero-node-dot is-green" />
          <div>
            <div className="hero-node-title">02 · Live Resolution</div>
            <div className="hero-node-sub">Thread &amp; SLA analytics</div>
          </div>
        </div>

        <div className="hero-3d-center-object" title="IT Helpdesk System 3D Core">
          <div className="hero-3d-cube-bob">
            <Cube3D size={64} label="3D" />
          </div>
          <div className="hero-3d-shadow" />
        </div>

        <div className="hero-3d-float-node hero-3d-node-3">
          <span className="hero-node-dot is-amber" />
          <div>
            <div className="hero-node-title">03 · Floating 3D System</div>
            <div className="hero-node-sub">IT Helpdesk System Core</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Floating3DWidget({ user }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="floating-3d-dock">
      {open && (
        <div className="floating-3d-panel" role="dialog" aria-label="3D System overview">
          <div className="floating-3d-panel-header">
            <div>
              <div className="floating-3d-title">IT Helpdesk System</div>
              <div className="floating-3d-sub">3D Spatial Interface</div>
            </div>
            <button
              type="button"
              className="modal-close"
              style={{ width: 28, height: 28 }}
              onClick={() => setOpen(false)}
              aria-label="Close 3D panel"
            >
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" style={{ pointerEvents: 'none' }}>
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <div className="floating-3d-stage-mini">
            <Cube3D size={46} label="3D" />
          </div>

          <div className="meta-list" style={{ gap: 8 }}>
            <div className="meta-row" style={{ paddingBottom: 8 }}>
              <span>Organization</span>
              <strong>{user?.companyName || 'Workspace'}</strong>
            </div>
            <div className="meta-row" style={{ paddingBottom: 8 }}>
              <span>Portal role</span>
              <strong className="mono">{user?.role || 'USER'}</strong>
            </div>
            <div className="meta-row">
              <span>3D Engine</span>
              <strong style={{ color: 'var(--status-positive)' }}>Active</strong>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        className="floating-3d-trigger"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        title="Toggle IT Helpdesk 3D System object"
      >
        <span className="floating-3d-cube-slot">
          <Cube3D size={22} label="" subtle />
        </span>
        <span className="floating-3d-label">
          <strong>3D System</strong>
          <span>IT Helpdesk System</span>
        </span>
      </button>
    </div>
  );
}
