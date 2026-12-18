import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StashBar from '../../src/components/StashBar.jsx';

function setup(props = {}) {
  const user = userEvent.setup();
  const onSend = vi.fn();
  const onDiscard = vi.fn();
  render(<StashBar count={2} sending={false} onSend={onSend} onDiscard={onDiscard} {...props} />);
  return { user, onSend, onDiscard };
}

describe('StashBar', () => {
  it('renders nothing when the stash is empty', () => {
    setup({ count: 0 });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows how many changes are waiting, with singular and plural', () => {
    const { unmount } = render(<StashBar count={1} sending={false} onSend={vi.fn()} onDiscard={vi.fn()} />);
    expect(screen.getByText('1 change not sent yet')).toBeInTheDocument();
    unmount();
    setup({ count: 3 });
    expect(screen.getByText('3 changes not sent yet')).toBeInTheDocument();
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
