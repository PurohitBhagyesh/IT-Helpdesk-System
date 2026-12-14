export function StatusBadge({ status }) {
  const map = {
    OPEN: { cls: 'badge-open', label: 'Open' },
    IN_PROGRESS: { cls: 'badge-inprogress', label: 'In progress' },
    RESOLVED: { cls: 'badge-resolved', label: 'Resolved' },
    CLOSED: { cls: '', label: 'Closed' }
  };
  const info = map[status] || map.OPEN;
  return (
    <span className={`status-badge ${info.cls}`}>
      <span className="status-dot" />
      {info.label}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const cls = `priority-${String(priority || 'MEDIUM').toLowerCase()}`;
  return <span className={`status-badge ${cls}`}>{priority}</span>;
}
