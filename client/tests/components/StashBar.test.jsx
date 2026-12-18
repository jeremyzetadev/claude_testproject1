import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StashBar from '../../src/components/StashBar.jsx';

function setup(props = {}) {
  const user = userEvent.setup();
  const onSend = vi.fn();
  const onDiscard = vi.fn();
  render(<StashBar count={2} units={7} sending={false} onSend={onSend} onDiscard={onDiscard} {...props} />);
  return { user, onSend, onDiscard };
}

describe('StashBar', () => {
  it('renders nothing when nothing is picked', () => {
    setup({ count: 0, units: 0 });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows how many items are picked and how many will be sent', () => {
    const { unmount } = render(<StashBar count={1} units={3} sending={false} onSend={vi.fn()} onDiscard={vi.fn()} />);
    expect(screen.getByText('1 item picked · 3 to send')).toBeInTheDocument();
    unmount();
    setup();
    expect(screen.getByText('2 items picked · 7 to send')).toBeInTheDocument();
  });

  it('calls onSend and onDiscard from their buttons', async () => {
    const { user, onSend, onDiscard } = setup();
    await user.click(screen.getByRole('button', { name: 'Send to server' }));
    await user.click(screen.getByRole('button', { name: 'Discard' }));
    expect(onSend).toHaveBeenCalledTimes(1);
    expect(onDiscard).toHaveBeenCalledTimes(1);
  });

  it('disables both buttons while sending', () => {
    setup({ sending: true });
    expect(screen.getByRole('button', { name: 'Sending…' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Discard' })).toBeDisabled();
  });
});
