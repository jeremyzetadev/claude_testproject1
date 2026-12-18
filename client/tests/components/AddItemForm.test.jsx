import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AddItemForm from '../../src/components/AddItemForm.jsx';

function setup() {
  const user = userEvent.setup();
  const onAdd = vi.fn();
  render(<AddItemForm onAdd={onAdd} />);
  return {
    user,
    onAdd,
    nameInput: screen.getByLabelText(/item name/i),
    qtyInput: screen.getByLabelText(/quantity/i),
    addButton: screen.getByRole('button', { name: /add/i }),
  };
}

describe('AddItemForm', () => {
  it('renders an empty name, a quantity of 1 and an Add button', () => {
    const { nameInput, qtyInput, addButton } = setup();
    expect(nameInput).toHaveValue('');
    expect(qtyInput).toHaveValue(1);
    expect(addButton).toBeInTheDocument();
  });

  it('keeps Add disabled until a non-blank name is typed', async () => {
    const { user, nameInput, addButton } = setup();
    expect(addButton).toBeDisabled();

    await user.type(nameInput, '   ');
    expect(addButton).toBeDisabled();

    await user.type(nameInput, 'Apples');
    expect(addButton).toBeEnabled();
  });

  it('calls onAdd with the trimmed name and quantity, then resets the form', async () => {
    const { user, onAdd, nameInput, qtyInput, addButton } = setup();

    await user.type(nameInput, '  Apples ');
    await user.clear(qtyInput);
    await user.type(qtyInput, '3');
    await user.click(addButton);

    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onAdd).toHaveBeenCalledWith({ name: 'Apples', quantity: 3 });
    expect(nameInput).toHaveValue('');
    expect(qtyInput).toHaveValue(1);
  });

  it('submits with Enter and falls back to a quantity of 1 when it is cleared', async () => {
    const { user, onAdd, nameInput, qtyInput } = setup();

    await user.clear(qtyInput);
    await user.type(nameInput, 'Bread{Enter}');

    expect(onAdd).toHaveBeenCalledWith({ name: 'Bread', quantity: 1 });
  });
});
