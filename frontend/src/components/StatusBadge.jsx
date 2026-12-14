export function StatusBadge({ status }) {
  const map = {
    OPEN: { cls: 'badge-open', label: 'Open' },
    IN_PROGRESS: { cls: 'badge-inprogress', label: 'In progress' },
    RESOLVED: { cls: 'badge-resolved', label: 'Resolved' },
    CLOSED: { cls: 'badge-closed', label: 'Closed' }
  };
  const info = map[status] || map.OPEN;
  return (
    <span className={`status-badge ${info.cls}`}>
      <span className="status-dot" aria-hidden="true" />
      {info.label}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const normalized = String(priority || 'MEDIUM').toUpperCase();
  const labelMap = { HIGH: 'High', MEDIUM: 'Medium', LOW: 'Low' };
  const cls = `priority-${normalized.toLowerCase()}`;
  return (
    <span className={`status-badge ${cls}`}>
      <span className="status-dot" aria-hidden="true" />
      {labelMap[normalized] || normalized}
    </span>
  );
}
