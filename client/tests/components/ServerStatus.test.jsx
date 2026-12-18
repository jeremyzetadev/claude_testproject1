import { render, screen } from '@testing-library/react';
import ServerStatus, { formatUptime } from '../../src/components/ServerStatus.jsx';

const health = {
  status: 'ok',
  time: '2026-12-18T12:00:00.000Z',
  startedAt: '2026-12-18T10:58:55.000Z',
  uptimeSeconds: 3665,
  nodeVersion: 'v24.21.0',
  memoryMb: 61,
  lists: {
    groceries: { items: 3, quantity: 15 },
    server: { items: 1, quantity: 5 },
    sends: 2,
  },
};

const valueOf = (label) => screen.getByText(label).closest('.status-row').querySelector('dd').textContent;

describe('ServerStatus', () => {
  it('shows each status value next to its label', () => {
    render(<ServerStatus health={health} />);
    expect(valueOf('Status')).toBe('Running');
    expect(valueOf('Up for')).toBe('1h 1m 5s');
    expect(valueOf('Grocery list')).toBe('3 items (15 in total)');
    expect(valueOf('On the server')).toBe('1 item (5 in total)');
    expect(valueOf('Sends so far')).toBe('2');
    expect(valueOf('Node.js')).toBe('v24.21.0');
    expect(valueOf('Memory')).toBe('61 MB');
    expect(valueOf('Started')).toBe(new Date(health.startedAt).toLocaleString());
  });

  it('shows an unexpected status as it is', () => {
    render(<ServerStatus health={{ ...health, status: 'degraded' }} />);
    expect(valueOf('Status')).toBe('degraded');
  });
});

describe('ServerStatus without version details', () => {
  it('hides the Node.js and Memory rows when the server leaves them out', () => {
    const { nodeVersion, memoryMb, ...production } = health;
    render(<ServerStatus health={production} />);
    expect(screen.queryByText('Node.js')).not.toBeInTheDocument();
    expect(screen.queryByText('Memory')).not.toBeInTheDocument();
    expect(valueOf('Status')).toBe('Running');
  });
});

describe('formatUptime', () => {
  it('shows only the units that matter', () => {
    expect(formatUptime(0)).toBe('0s');
    expect(formatUptime(59)).toBe('59s');
    expect(formatUptime(60)).toBe('1m 0s');
    expect(formatUptime(3725)).toBe('1h 2m 5s');
    expect(formatUptime(90061)).toBe('1d 1h 1m 1s');
  });
});
