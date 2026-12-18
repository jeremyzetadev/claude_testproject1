import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import GroceryListPage from '../../src/pages/GroceryListPage.jsx';
import * as api from '../../src/services/groceryApi.js';

vi.mock('../../src/services/groceryApi.js');
vi.mock('../../src/utils/sound.js', () => ({ playClickSound: vi.fn() }));

const milk = { id: 'm', name: 'Milk', quantity: 1, purchased: false, createdAt: '' };
const eggs = { id: 'e', name: 'Eggs', quantity: 12, purchased: false, createdAt: '' };
const bread = { id: 'b', name: 'Bread', quantity: 2, purchased: true, createdAt: '' };

function row(name) {
  return screen.getByText(name).closest('li');
}

async function setup() {
  const user = userEvent.setup();
  api.getGroceries.mockResolvedValue([milk, eggs, bread]);
  render(<GroceryListPage />);
  await screen.findByText('Milk');
  return { user };
}

describe('GroceryListPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('loads the list from the server', async () => {
    await setup();
    expect(api.getGroceries).toHaveBeenCalledTimes(1);
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByText('1 of 3 purchased')).toBeInTheDocument();
  });

  it('shows an error when the list cannot load', async () => {
    api.getGroceries.mockRejectedValue(new Error('down'));
    render(<GroceryListPage />);
    expect(await screen.findByText(/could not load your list/i)).toBeInTheDocument();
  });

  it('puts ticks in the stash instead of sending them right away', async () => {
    const { user } = await setup();

    await user.click(within(row('Milk')).getByRole('checkbox'));
    await user.click(within(row('Bread')).getByRole('checkbox'));

    expect(api.updateGrocery).not.toHaveBeenCalled();
    expect(api.updateManyGroceries).not.toHaveBeenCalled();
    expect(within(row('Milk')).getByRole('checkbox')).toBeChecked();
    expect(within(row('Bread')).getByRole('checkbox')).not.toBeChecked();
    expect(within(row('Milk')).getByText('not sent')).toBeInTheDocument();
    expect(screen.getByText('2 changes not sent yet')).toBeInTheDocument();
    // The summary counts what the server has saved, not the stash.
    expect(screen.getByText('1 of 3 purchased')).toBeInTheDocument();
  });

  it('keeps items in the order they were added when ticked or sent', async () => {
    const { user } = await setup();
    const names = () => screen.getAllByRole('listitem').map((li) => li.querySelector('.item-name').textContent);
    expect(names()).toEqual(['Milk', 'Eggs', 'Bread']);

    await user.click(within(row('Milk')).getByRole('checkbox'));
    expect(names()).toEqual(['Milk', 'Eggs', 'Bread']);

    api.updateManyGroceries.mockResolvedValue([{ ...milk, purchased: true }]);
    await user.click(screen.getByRole('button', { name: 'Send to server' }));
    await screen.findByText('2 of 3 purchased');
    expect(names()).toEqual(['Milk', 'Eggs', 'Bread']);
  });

  it('ticking a box back removes it from the stash', async () => {
    const { user } = await setup();

    await user.click(within(row('Milk')).getByRole('checkbox'));
    await user.click(within(row('Milk')).getByRole('checkbox'));

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.queryByText('not sent')).not.toBeInTheDocument();
  });

  it('sends the whole stash in one request and shows what the server saved', async () => {
    const { user } = await setup();
    api.updateManyGroceries.mockResolvedValue([
      { ...milk, purchased: true },
      { ...bread, purchased: false },
    ]);

    await user.click(within(row('Milk')).getByRole('checkbox'));
    await user.click(within(row('Bread')).getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Send to server' }));

    expect(api.updateManyGroceries).toHaveBeenCalledTimes(1);
    expect(api.updateManyGroceries).toHaveBeenCalledWith([
      { id: 'm', purchased: true },
      { id: 'b', purchased: false },
    ]);
    expect(await screen.findByText('1 of 3 purchased')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.queryByText('not sent')).not.toBeInTheDocument();
    expect(within(row('Milk')).getByRole('checkbox')).toBeChecked();
    expect(within(row('Bread')).getByRole('checkbox')).not.toBeChecked();
  });

  it('keeps the stash and shows the server error when sending fails', async () => {
    const { user } = await setup();
    api.updateManyGroceries.mockRejectedValue(new Error('Item not found'));

    await user.click(within(row('Milk')).getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Send to server' }));

    expect(await screen.findByText('Item not found')).toBeInTheDocument();
    expect(screen.getByText('1 change not sent yet')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send to server' })).toBeEnabled();
  });

  it('discard throws the stash away without calling the server', async () => {
    const { user } = await setup();

    await user.click(within(row('Milk')).getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Discard' }));

    expect(api.updateManyGroceries).not.toHaveBeenCalled();
    expect(within(row('Milk')).getByRole('checkbox')).not.toBeChecked();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('deleting a stashed item also drops it from the stash', async () => {
    const { user } = await setup();
    api.deleteGrocery.mockResolvedValue(null);

    await user.click(within(row('Milk')).getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Delete Milk' }));

    expect(api.deleteGrocery).toHaveBeenCalledWith('m');
    expect(await screen.findByText('1 of 2 purchased')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('adds an item straight away', async () => {
    const { user } = await setup();
    api.addGrocery.mockResolvedValue({ id: 'x', name: 'Apples', quantity: 1, purchased: false, createdAt: '' });

    await user.type(screen.getByLabelText('Item name'), 'Apples');
    await user.click(screen.getByRole('button', { name: /add/i }));

    expect(api.addGrocery).toHaveBeenCalledWith({ name: 'Apples', quantity: 1 });
    expect(await screen.findByText('Apples')).toBeInTheDocument();
  });
});
