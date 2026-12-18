import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SentPage from '../../src/pages/SentPage.jsx';
import * as api from '../../src/services/groceryApi.js';

vi.mock('../../src/services/groceryApi.js');

const batch = {
  id: 'b1',
  sentAt: '2026-12-18T14:00:00.000Z',
  items: [{ id: 'm', name: 'Milk', quantity: 1, purchased: true }],
};

describe('SentPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('does not call the server until "Get from server" is clicked', () => {
    render(<SentPage />);
    expect(api.getSentBatches).not.toHaveBeenCalled();
    expect(screen.getByText(/click "get from server"/i)).toBeInTheDocument();
  });

  it('gets the sent list from the server and shows it', async () => {
    const user = userEvent.setup();
    api.getSentBatches.mockResolvedValue([batch]);
    render(<SentPage />);

    await user.click(screen.getByRole('button', { name: 'Get from server' }));

    expect(api.getSentBatches).toHaveBeenCalledTimes(1);
    expect(await screen.findByText('Milk')).toBeInTheDocument();
    expect(screen.getByText('purchased')).toBeInTheDocument();
    expect(screen.queryByText(/click "get from server"/i)).not.toBeInTheDocument();
  });

  it('fetches again on every click, showing the newest data', async () => {
    const user = userEvent.setup();
    api.getSentBatches.mockResolvedValueOnce([]).mockResolvedValueOnce([batch]);
    render(<SentPage />);

    await user.click(screen.getByRole('button', { name: 'Get from server' }));
    expect(await screen.findByText(/nothing has been sent/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Get from server' }));
    expect(await screen.findByText('Milk')).toBeInTheDocument();
    expect(api.getSentBatches).toHaveBeenCalledTimes(2);
  });

  it('shows an error when the server cannot be reached', async () => {
    const user = userEvent.setup();
    api.getSentBatches.mockRejectedValue(new Error('Request failed (502)'));
    render(<SentPage />);

    await user.click(screen.getByRole('button', { name: 'Get from server' }));

    expect(await screen.findByText('Could not get the sent list: Request failed (502)')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Get from server' })).toBeEnabled();
  });
});
