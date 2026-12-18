import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import GroceryListPage from '../../src/pages/GroceryListPage.jsx';
import * as api from '../../src/services/groceryApi.js';

vi.mock('../../src/services/groceryApi.js');
vi.mock('../../src/utils/sound.js', () => ({ playClickSound: vi.fn() }));

const milk = { id: 'm', name: 'Milk', quantity: 1, purchased: false, createdAt: '' };
const eggs = { id: 'e', name: 'Eggs', quantity: 12, purchased: false, createdAt: '' };
const bread = { id: 'b', name: 'Bread', quantity: 2, purchased: false, createdAt: '' };

const row = (name) => screen.getByText(name).closest('li');
const names = () => screen.getAllByRole('listitem').map((li) => li.querySelector('.item-name').textContent);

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
    expect(names()).toEqual(['Milk', 'Eggs', 'Bread']);
    expect(screen.getByText('3 items on your list · 15 in total')).toBeInTheDocument();
  });

  it('shows an error when the list cannot load', async () => {
    api.getGroceries.mockRejectedValue(new Error('down'));
    render(<GroceryListPage />);
    expect(await screen.findByText(/could not load your list/i)).toBeInTheDocument();
  });

  it('ticking picks an item with its whole quantity, without calling the server or moving it', async () => {
    const { user } = await setup();

    await user.click(within(row('Eggs')).getByRole('checkbox'));

    expect(api.sendItems).not.toHaveBeenCalled();
    expect(within(row('Eggs')).getByText('send 12 of 12')).toBeInTheDocument();
    expect(screen.getByText('1 item picked · 12 to send')).toBeInTheDocument();
    expect(names()).toEqual(['Milk', 'Eggs', 'Bread']);
  });

  it('− / + change the amount to send, between 1 and the quantity on the list', async () => {
    const { user } = await setup();
    await user.click(within(row('Bread')).getByRole('checkbox'));

    await user.click(screen.getByRole('button', { name: 'Send fewer Bread' }));
    expect(within(row('Bread')).getByText('send 1 of 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send fewer Bread' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Send more Bread' }));
    expect(within(row('Bread')).getByText('send 2 of 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send more Bread' })).toBeDisabled();
  });

  it('unticking unpicks the item', async () => {
    const { user } = await setup();
    await user.click(within(row('Milk')).getByRole('checkbox'));
    await user.click(within(row('Milk')).getByRole('checkbox'));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('sends the picked amounts and shrinks the list to what the server has left', async () => {
    const { user } = await setup();
    api.sendItems.mockResolvedValue({
      batch: { id: 'x', sentAt: '', items: [] },
      updated: [{ ...eggs, quantity: 7 }],
      removedIds: ['m'],
    });

    await user.click(within(row('Milk')).getByRole('checkbox'));
    await user.click(within(row('Eggs')).getByRole('checkbox'));
    for (let i = 0; i < 7; i++) await user.click(screen.getByRole('button', { name: 'Send fewer Eggs' }));
    expect(screen.getByText('2 items picked · 6 to send')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Send to server' }));

    expect(api.sendItems).toHaveBeenCalledWith([
      { id: 'm', quantity: 1 },
      { id: 'e', quantity: 5 },
    ]);
    expect(await screen.findByText('2 items on your list · 9 in total')).toBeInTheDocument();
    expect(names()).toEqual(['Eggs', 'Bread']);
    expect(within(row('Eggs')).getByText('×7')).toBeInTheDocument();
    expect(within(row('Eggs')).getByRole('checkbox')).not.toBeChecked();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('keeps the list and the picks, and shows the server error, when sending fails', async () => {
    const { user } = await setup();
    api.sendItems.mockRejectedValue(new Error("Can't send 12 Eggs: only 10 on the list"));

    await user.click(within(row('Eggs')).getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Send to server' }));

    expect(await screen.findByText("Can't send 12 Eggs: only 10 on the list")).toBeInTheDocument();
    expect(names()).toEqual(['Milk', 'Eggs', 'Bread']);
    expect(screen.getByText('1 item picked · 12 to send')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send to server' })).toBeEnabled();
  });

  it('discard unpicks everything without calling the server', async () => {
    const { user } = await setup();
    await user.click(within(row('Milk')).getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Discard' }));

    expect(api.sendItems).not.toHaveBeenCalled();
    expect(within(row('Milk')).getByRole('checkbox')).not.toBeChecked();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('deleting a picked item also unpicks it', async () => {
    const { user } = await setup();
    api.deleteGrocery.mockResolvedValue(null);

    await user.click(within(row('Milk')).getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Delete Milk' }));

    expect(api.deleteGrocery).toHaveBeenCalledWith('m');
    expect(await screen.findByText('2 items on your list · 14 in total')).toBeInTheDocument();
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

  it('reloads the list after a failed send, so a retry sends what is really there', async () => {
    const { user } = await setup();
    api.sendItems.mockRejectedValueOnce(new Error("Can't send 12 Eggs: only 4 on the list"));

    await user.click(within(row('Eggs')).getByRole('checkbox'));
    api.getGroceries.mockResolvedValue([milk, { ...eggs, quantity: 4 }, bread]); // another tab sent 8
    await user.click(screen.getByRole('button', { name: 'Send to server' }));

    expect(await screen.findByText("Can't send 12 Eggs: only 4 on the list")).toBeInTheDocument();
    expect(api.getGroceries).toHaveBeenCalledTimes(2);
    expect(within(row('Eggs')).getByText('send 4 of 4')).toBeInTheDocument();

    api.sendItems.mockResolvedValue({ batch: {}, updated: [], removedIds: ['e'] });
    await user.click(screen.getByRole('button', { name: 'Send to server' }));
    expect(api.sendItems).toHaveBeenLastCalledWith([{ id: 'e', quantity: 4 }]);
    expect(await screen.findByText('2 items on your list · 3 in total')).toBeInTheDocument();
    expect(screen.queryByText("Can't send 12 Eggs: only 4 on the list")).not.toBeInTheDocument();
  });
});
