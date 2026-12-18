import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import SentPage from '../../src/pages/SentPage.jsx';
import * as api from '../../src/services/groceryApi.js';

vi.mock('../../src/services/groceryApi.js');
vi.mock('../../src/utils/sound.js', () => ({ playClickSound: vi.fn() }));

const eggs = { id: 's1', name: 'Eggs', quantity: 5 };
const milk = { id: 's2', name: 'Milk', quantity: 1 };

const row = (name) => screen.getByText(name).closest('li');
const names = () => screen.queryAllByRole('listitem').map((li) => li.querySelector('.item-name').textContent);

async function setup(stored = [eggs, milk]) {
  const user = userEvent.setup();
  api.getStored.mockResolvedValue(stored);
  render(
    <MemoryRouter>
      <SentPage />
    </MemoryRouter>
  );
  await screen.findByText(stored.length ? stored[0].name : /nothing on the server/i);
  return { user };
}

describe('SentPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('loads the server list when it opens, as one list with totals', async () => {
    await setup();
    expect(api.getStored).toHaveBeenCalledTimes(1);
    expect(names()).toEqual(['Eggs', 'Milk']);
    expect(within(row('Eggs')).getByText('×5')).toBeInTheDocument();
    expect(screen.getByText('2 items on the server · 6 in total')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /delete/i })).not.toBeInTheDocument();
  });

  it('shows a message when the server list is empty', async () => {
    await setup([]);
    expect(screen.getByText(/nothing on the server/i)).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('shows an error when the server list cannot load', async () => {
    api.getStored.mockRejectedValue(new Error('down'));
    render(
      <MemoryRouter>
        <SentPage />
      </MemoryRouter>
    );
    expect(await screen.findByText(/could not load the server list/i)).toBeInTheDocument();
  });

  it('gets the picked amounts back and updates the server list', async () => {
    const { user } = await setup();
    api.retrieveItems.mockResolvedValue({
      retrieved: [{ name: 'Eggs', quantity: 3 }],
      stored: [{ ...eggs, quantity: 2 }, milk],
      groceries: [],
    });

    await user.click(within(row('Eggs')).getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Get fewer Eggs' }));
    await user.click(screen.getByRole('button', { name: 'Get fewer Eggs' }));
    expect(screen.getByText('1 item picked · 3 to get')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Get from server' }));

    expect(api.retrieveItems).toHaveBeenCalledWith([{ id: 's1', quantity: 3 }]);
    expect(await screen.findByRole('alert')).toHaveTextContent('Moved to your grocery list: Eggs ×3.');
    expect(screen.getByRole('link', { name: 'Open the list' })).toHaveAttribute('href', '/');
    expect(within(row('Eggs')).getByText('×2')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('removes items that were fully taken back', async () => {
    const { user } = await setup();
    api.retrieveItems.mockResolvedValue({
      retrieved: [{ name: 'Milk', quantity: 1 }],
      stored: [eggs],
      groceries: [],
    });

    await user.click(within(row('Milk')).getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Get from server' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Milk ×1');
    expect(names()).toEqual(['Eggs']);
  });

  it('keeps the picks and shows the server error when getting fails', async () => {
    const { user } = await setup();
    api.retrieveItems.mockRejectedValue(new Error("Can't get 5 Eggs: only 2 on the server"));

    await user.click(within(row('Eggs')).getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Get from server' }));

    expect(await screen.findByText("Can't get 5 Eggs: only 2 on the server")).toBeInTheDocument();
    expect(screen.getByText('1 item picked · 5 to get')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Get from server' })).toBeEnabled();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('discard unpicks everything without calling the server', async () => {
    const { user } = await setup();
    await user.click(within(row('Eggs')).getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Discard' }));
    expect(api.retrieveItems).not.toHaveBeenCalled();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('reloads the server list after a failed get, dropping picks that are gone', async () => {
    const { user } = await setup();
    api.retrieveItems.mockRejectedValue(new Error('Item not found'));
    api.getStored.mockResolvedValue([{ ...eggs, quantity: 2 }]); // another tab took Milk and 3 Eggs

    await user.click(within(row('Eggs')).getByRole('checkbox'));
    await user.click(within(row('Milk')).getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Get from server' }));

    expect(await screen.findByText('Item not found')).toBeInTheDocument();
    expect(api.getStored).toHaveBeenCalledTimes(2);
    expect(names()).toEqual(['Eggs']);
    expect(screen.getByText('1 item picked · 2 to get')).toBeInTheDocument();

    api.retrieveItems.mockResolvedValue({ retrieved: [{ name: 'Eggs', quantity: 2 }], stored: [], groceries: [] });
    await user.click(screen.getByRole('button', { name: 'Get from server' }));
    expect(api.retrieveItems).toHaveBeenLastCalledWith([{ id: 's1', quantity: 2 }]);
    expect(await screen.findByRole('alert')).toHaveTextContent('Eggs ×2');
  });
});
