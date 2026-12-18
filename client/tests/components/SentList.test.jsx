import { render, screen, within } from '@testing-library/react';
import SentList from '../../src/components/SentList.jsx';

const batches = [
  {
    id: 'b2',
    sentAt: '2026-12-18T15:00:00.000Z',
    items: [
      { id: 'e', name: 'Eggs', quantity: 12, purchased: true },
      { id: 'm', name: 'Milk', quantity: 1, purchased: false },
    ],
  },
  {
    id: 'b1',
    sentAt: '2026-12-18T14:00:00.000Z',
    items: [{ id: 'm', name: 'Milk', quantity: 1, purchased: true }],
  },
];

describe('SentList', () => {
  it('shows a message when nothing has been sent', () => {
    render(<SentList batches={[]} />);
    expect(screen.getByText(/nothing has been sent/i)).toBeInTheDocument();
  });

  it('renders one section per batch, in the order given, with its item count', () => {
    render(<SentList batches={batches} />);
    const sections = screen.getAllByRole('region');
    expect(sections).toHaveLength(2);
    expect(within(sections[0]).getByRole('heading')).toHaveTextContent('2 items');
    expect(within(sections[1]).getByRole('heading')).toHaveTextContent('1 item');
  });

  it('lists each item with its quantity and purchased state', () => {
    render(<SentList batches={batches} />);
    const [newest] = screen.getAllByRole('region');
    const [eggs, milk] = within(newest).getAllByRole('listitem');
    expect(eggs).toHaveTextContent('Eggs');
    expect(eggs).toHaveTextContent('×12');
    expect(within(eggs).getByText('purchased')).toBeInTheDocument();
    expect(milk).not.toHaveTextContent('×1');
    expect(within(milk).getByText('not purchased')).toBeInTheDocument();
  });
});
