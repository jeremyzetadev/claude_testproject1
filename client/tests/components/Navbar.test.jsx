import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Navbar from '../../src/components/Navbar.jsx';

function renderAt(path) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Navbar />
    </MemoryRouter>
  );
}

describe('Navbar', () => {
  it('links to the list, sent, status and about pages', () => {
    renderAt('/');
    expect(screen.getByRole('link', { name: 'List' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Sent' })).toHaveAttribute('href', '/sent');
    expect(screen.getByRole('link', { name: 'Status' })).toHaveAttribute('href', '/status');
    expect(screen.getByRole('link', { name: 'About' })).toHaveAttribute('href', '/about');
  });

  it('marks only the current page as active', () => {
    renderAt('/sent');
    expect(screen.getByRole('link', { name: 'Sent' })).toHaveClass('active');
    expect(screen.getByRole('link', { name: 'List' })).not.toHaveClass('active');
  });
});
