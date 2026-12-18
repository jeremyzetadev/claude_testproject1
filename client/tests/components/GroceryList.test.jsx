import { render, screen, within } from '@testing-library/react';
import GroceryList from '../../src/components/GroceryList.jsx';

vi.mock('../../src/utils/sound.js', () => ({ playClickSound: vi.fn() }));

const items = [
  { id: 'a', name: 'Milk', quantity: 1, purchased: false },
  { id: 'b', name: 'Eggs', quantity: 12, purchased: true },
];

describe('GroceryList', () => {
  it('shows the empty message when there are no items', () => {
    render(<GroceryList items={[]} onToggle={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByText(/your list is empty/i)).toBeInTheDocument();
  });

  it('renders one row per item', () => {
    render(<GroceryList items={items} onToggle={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.queryByText('not sent')).not.toBeInTheDocument();
  });

  it('marks only the items in pendingIds as not sent', () => {
    render(<GroceryList items={items} pendingIds={new Set(['b'])} onToggle={vi.fn()} onDelete={vi.fn()} />);
    const [milk, eggs] = screen.getAllByRole('listitem');
    expect(within(milk).queryByText('not sent')).not.toBeInTheDocument();
    expect(within(eggs).getByText('not sent')).toBeInTheDocument();
  });
});
