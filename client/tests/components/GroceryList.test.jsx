import { render, screen, within } from '@testing-library/react';
import GroceryList from '../../src/components/GroceryList.jsx';

vi.mock('../../src/utils/sound.js', () => ({ playClickSound: vi.fn() }));

const items = [
  { id: 'a', name: 'Milk', quantity: 1 },
  { id: 'b', name: 'Eggs', quantity: 12 },
];
const handlers = { onToggle: vi.fn(), onChangeQuantity: vi.fn(), onDelete: vi.fn() };

describe('GroceryList', () => {
  it('shows the empty message when there are no items', () => {
    render(<GroceryList items={[]} {...handlers} />);
    expect(screen.getByText(/your list is empty/i)).toBeInTheDocument();
  });

  it('renders one row per item, none picked by default', () => {
    render(<GroceryList items={items} {...handlers} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    screen.getAllByRole('checkbox').forEach((box) => expect(box).not.toBeChecked());
  });

  it('ticks only the picked items and shows their amount to send', () => {
    render(<GroceryList items={items} selection={{ b: 3 }} {...handlers} />);
    const [milk, eggs] = screen.getAllByRole('listitem');
    expect(within(milk).getByRole('checkbox')).not.toBeChecked();
    expect(within(eggs).getByRole('checkbox')).toBeChecked();
    expect(within(eggs).getByText('send 3 of 12')).toBeInTheDocument();
  });

  it('shows a custom empty message and passes the verb to its rows', () => {
    const { unmount } = render(<GroceryList items={[]} emptyText="Nothing here" {...handlers} />);
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
    unmount();
    render(<GroceryList items={items} selection={{ b: 2 }} verb="get" {...handlers} />);
    expect(screen.getByText('get 2 of 12')).toBeInTheDocument();
  });
});
