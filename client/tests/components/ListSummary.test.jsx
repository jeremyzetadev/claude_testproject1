import { render, screen } from '@testing-library/react';
import ListSummary from '../../src/components/ListSummary.jsx';

describe('ListSummary', () => {
  it('shows the number of items and the total quantity', () => {
    render(<ListSummary total={3} units={15} />);
    expect(screen.getByText('3 items on your list · 15 in total')).toBeInTheDocument();
  });

  it('uses the singular for one item', () => {
    render(<ListSummary total={1} units={2} />);
    expect(screen.getByText('1 item on your list · 2 in total')).toBeInTheDocument();
  });
});
