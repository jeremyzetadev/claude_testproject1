import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import GroceryItem from '../../src/components/GroceryItem.jsx';
import { playClickSound } from '../../src/utils/sound.js';

vi.mock('../../src/utils/sound.js', () => ({ playClickSound: vi.fn() }));

const baseItem = { id: 'a1', name: 'Eggs', quantity: 12, purchased: false };

function setup(item = baseItem) {
  const user = userEvent.setup();
  const onToggle = vi.fn();
  const onDelete = vi.fn();
  render(
    <ul>
      <GroceryItem item={item} onToggle={onToggle} onDelete={onDelete} />
    </ul>
  );
  return { user, onToggle, onDelete };
}

describe('GroceryItem', () => {
  beforeEach(() => {
    playClickSound.mockClear();
  });

  it('renders the name, quantity and an unchecked checkbox', () => {
    setup();
    expect(screen.getByText('Eggs')).toBeInTheDocument();
    expect(screen.getByText('×12')).toBeInTheDocument();
    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });

  it('hides the quantity when it is 1', () => {
    setup({ ...baseItem, quantity: 1 });
    expect(screen.queryByText('×1')).not.toBeInTheDocument();
  });

  it('plays the "check" sound and calls onToggle when an unpurchased item is clicked', async () => {
    const { user, onToggle } = setup();
    await user.click(screen.getByText('Eggs'));
    expect(playClickSound).toHaveBeenCalledWith(true);
    expect(onToggle).toHaveBeenCalledWith(baseItem);
  });

  it('plays the "uncheck" sound when a purchased item is clicked', async () => {
    const purchased = { ...baseItem, purchased: true };
    const { user, onToggle } = setup(purchased);
    expect(screen.getByRole('checkbox')).toBeChecked();
    await user.click(screen.getByRole('checkbox'));
    expect(playClickSound).toHaveBeenCalledWith(false);
    expect(onToggle).toHaveBeenCalledWith(purchased);
  });

  it('calls onDelete with the id without playing the sound', async () => {
    const { user, onDelete, onToggle } = setup();
    await user.click(screen.getByRole('button', { name: 'Delete Eggs' }));
    expect(onDelete).toHaveBeenCalledWith('a1');
    expect(onToggle).not.toHaveBeenCalled();
    expect(playClickSound).not.toHaveBeenCalled();
  });

  it('shows "not sent" only when the change is pending', () => {
    const { unmount } = render(
      <ul>
        <GroceryItem item={baseItem} pending onToggle={vi.fn()} onDelete={vi.fn()} />
      </ul>
    );
    expect(screen.getByText('not sent')).toBeInTheDocument();
    unmount();
    setup();
    expect(screen.queryByText('not sent')).not.toBeInTheDocument();
  });
});
