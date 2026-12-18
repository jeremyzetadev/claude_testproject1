import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import GroceryItem from '../../src/components/GroceryItem.jsx';
import { playClickSound } from '../../src/utils/sound.js';

vi.mock('../../src/utils/sound.js', () => ({ playClickSound: vi.fn() }));

const baseItem = { id: 'a1', name: 'Eggs', quantity: 12, purchased: false };

function setup(props = {}) {
  const user = userEvent.setup();
  const handlers = { onToggle: vi.fn(), onChangeQuantity: vi.fn(), onDelete: vi.fn() };
  render(
    <ul>
      <GroceryItem item={baseItem} {...handlers} {...props} />
    </ul>
  );
  return { user, ...handlers };
}

describe('GroceryItem', () => {
  beforeEach(() => {
    playClickSound.mockClear();
  });

  it('renders the name, quantity and an unticked checkbox when not picked', () => {
    setup();
    expect(screen.getByText('Eggs')).toBeInTheDocument();
    expect(screen.getByText('×12')).toBeInTheDocument();
    expect(screen.getByRole('checkbox')).not.toBeChecked();
    expect(screen.queryByRole('button', { name: /send (more|fewer)/i })).not.toBeInTheDocument();
  });

  it('hides the quantity when it is 1', () => {
    setup({ item: { ...baseItem, quantity: 1 } });
    expect(screen.queryByText('×1')).not.toBeInTheDocument();
  });

  it('plays the "pick" sound and calls onToggle when an unpicked item is clicked', async () => {
    const { user, onToggle } = setup();
    await user.click(screen.getByText('Eggs'));
    expect(playClickSound).toHaveBeenCalledWith(true);
    expect(onToggle).toHaveBeenCalledWith(baseItem);
  });

  it('plays the "unpick" sound when a picked item is clicked', async () => {
    const { user, onToggle } = setup({ selected: true, moveQuantity: 12 });
    expect(screen.getByRole('checkbox')).toBeChecked();
    await user.click(screen.getByRole('checkbox'));
    expect(playClickSound).toHaveBeenCalledWith(false);
    expect(onToggle).toHaveBeenCalledWith(baseItem);
  });

  it('shows the − / + stepper with the amount to send when picked', async () => {
    const { user, onChangeQuantity } = setup({ selected: true, moveQuantity: 5 });
    expect(screen.getByText('send 5 of 12')).toBeInTheDocument();
    expect(screen.queryByText('×12')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Send fewer Eggs' }));
    expect(onChangeQuantity).toHaveBeenLastCalledWith('a1', 4);
    await user.click(screen.getByRole('button', { name: 'Send more Eggs' }));
    expect(onChangeQuantity).toHaveBeenLastCalledWith('a1', 6);
    expect(playClickSound).not.toHaveBeenCalled();
  });

  it('disables − at 1 and + at the full quantity', () => {
    const { unmount } = render(
      <ul>
        <GroceryItem item={baseItem} selected moveQuantity={1} onToggle={vi.fn()} onChangeQuantity={vi.fn()} onDelete={vi.fn()} />
      </ul>
    );
    expect(screen.getByRole('button', { name: 'Send fewer Eggs' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Send more Eggs' })).toBeEnabled();
    unmount();

    setup({ selected: true, moveQuantity: 12 });
    expect(screen.getByRole('button', { name: 'Send fewer Eggs' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Send more Eggs' })).toBeDisabled();
  });

  it('calls onDelete with the id without playing the sound', async () => {
    const { user, onDelete, onToggle } = setup();
    await user.click(screen.getByRole('button', { name: 'Delete Eggs' }));
    expect(onDelete).toHaveBeenCalledWith('a1');
    expect(onToggle).not.toHaveBeenCalled();
    expect(playClickSound).not.toHaveBeenCalled();
  });

  it('uses the "get" wording when verb is get', async () => {
    const { user, onChangeQuantity } = setup({ selected: true, moveQuantity: 2, verb: 'get' });
    expect(screen.getByText('get 2 of 12')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Get more Eggs' }));
    expect(onChangeQuantity).toHaveBeenLastCalledWith('a1', 3);
    expect(screen.getByRole('button', { name: 'Get fewer Eggs' })).toBeEnabled();
  });

  it('has no delete button when onDelete is not given', () => {
    setup({ onDelete: undefined });
    expect(screen.queryByRole('button', { name: 'Delete Eggs' })).not.toBeInTheDocument();
  });
});
