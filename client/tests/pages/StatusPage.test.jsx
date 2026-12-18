import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StatusPage from '../../src/pages/StatusPage.jsx';
import * as api from '../../src/services/groceryApi.js';

vi.mock('../../src/services/groceryApi.js');

const health = (sends) => ({
  status: 'ok',
  time: '2026-12-18T12:00:00.000Z',
  startedAt: '2026-12-18T11:59:00.000Z',
  uptimeSeconds: 60,
  nodeVersion: 'v24.21.0',
  memoryMb: 50,
  lists: { groceries: { items: 3, quantity: 15 }, server: { items: 0, quantity: 0 }, sends },
});
const valueOf = (label) => screen.getByText(label).closest('.status-row').querySelector('dd').textContent;

describe('StatusPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('checks the server when it opens and shows the status', async () => {
    api.getHealth.mockResolvedValue(health(0));
    render(<StatusPage />);

    expect(await screen.findByText('Running')).toBeInTheDocument();
    expect(api.getHealth).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/last checked/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Check again' })).toBeEnabled();
  });

  it('"Check again" asks the server again and shows the new values', async () => {
    const user = userEvent.setup();
    api.getHealth.mockResolvedValueOnce(health(0)).mockResolvedValueOnce(health(4));
    render(<StatusPage />);
    await screen.findByText('Running');
    expect(valueOf('Sends so far')).toBe('0');

    await user.click(screen.getByRole('button', { name: 'Check again' }));

    await screen.findByText('4');
    expect(api.getHealth).toHaveBeenCalledTimes(2);
  });

  it('says the server is not reachable when the check fails, and recovers on a later check', async () => {
    const user = userEvent.setup();
    api.getHealth.mockRejectedValueOnce(new Error('Request failed (502)')).mockResolvedValueOnce(health(1));
    render(<StatusPage />);

    expect(await screen.findByText(/the server is not reachable/i)).toBeInTheDocument();
    expect(screen.queryByText('Running')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Check again' }));
    expect(await screen.findByText('Running')).toBeInTheDocument();
    expect(screen.queryByText(/not reachable/i)).not.toBeInTheDocument();
  });
});
