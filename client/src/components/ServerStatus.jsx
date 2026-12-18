// Shows the server status from GET /api/health as a list of labelled values.
// Node.js and Memory only show when the server sends them (not in production).
export default function ServerStatus({ health }) {
  const { lists } = health;
  const rows = [
    ['Status', health.status === 'ok' ? 'Running' : health.status],
    ['Up for', formatUptime(health.uptimeSeconds)],
    ['Started', new Date(health.startedAt).toLocaleString()],
    ['Grocery list', count(lists.groceries)],
    ['On the server', count(lists.server)],
    ['Sends so far', String(lists.sends)],
    health.nodeVersion && ['Node.js', health.nodeVersion],
    health.memoryMb !== undefined && ['Memory', `${health.memoryMb} MB`],
  ].filter(Boolean);

  return (
    <dl className="status-list">
      {rows.map(([label, value]) => (
        <div key={label} className="status-row">
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function count({ items, quantity }) {
  return `${items} ${items === 1 ? 'item' : 'items'} (${quantity} in total)`;
}

// 59 -> "59s", 3725 -> "1h 2m 5s", 90061 -> "1d 1h 1m 1s"
export function formatUptime(totalSeconds) {
  const parts = [
    [Math.floor(totalSeconds / 86400), 'd'],
    [Math.floor((totalSeconds % 86400) / 3600), 'h'],
    [Math.floor((totalSeconds % 3600) / 60), 'm'],
    [totalSeconds % 60, 's'],
  ];
  const first = parts.findIndex(([n]) => n > 0);
  if (first === -1) return '0s';
  return parts
    .slice(first)
    .map(([n, unit]) => `${n}${unit}`)
    .join(' ');
}
