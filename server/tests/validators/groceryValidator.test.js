import {
  validateNewGrocery,
  validateGroceryChanges,
  validateBatchUpdate,
  MAX_BATCH_UPDATES,
} from '../../src/validators/groceryValidator.js';

describe('validateNewGrocery', () => {
  it('trims the name and defaults the quantity to 1', () => {
    expect(validateNewGrocery({ name: '  Milk ' })).toEqual({ value: { name: 'Milk', quantity: 1 } });
  });

  it('turns a numeric string quantity into a number', () => {
    expect(validateNewGrocery({ name: 'Eggs', quantity: '12' }).value.quantity).toBe(12);
  });

  it('rejects a missing, blank or non-string name', () => {
    for (const body of [undefined, {}, { name: '  ' }, { name: 42 }]) {
      expect(validateNewGrocery(body)).toEqual({ error: 'Name is required' });
    }
  });

  it('rejects a quantity that is not a whole number of at least 1', () => {
    for (const quantity of [0, -2, 1.5, 'abc', null]) {
      expect(validateNewGrocery({ name: 'Rice', quantity }).error).toBe(
        'Quantity must be a whole number of at least 1'
      );
    }
  });
});

describe('validateGroceryChanges', () => {
  it('returns only the fields that were sent, cleaned', () => {
    expect(validateGroceryChanges({ name: ' Tea ', quantity: '2', purchased: true })).toEqual({
      value: { name: 'Tea', quantity: 2, purchased: true },
    });
    expect(validateGroceryChanges({})).toEqual({ value: {} });
    expect(validateGroceryChanges(undefined)).toEqual({ value: {} });
  });

  it('rejects a blank name', () => {
    expect(validateGroceryChanges({ name: ' ' })).toEqual({ error: 'Name cannot be empty' });
  });

  it('rejects a bad quantity', () => {
    expect(validateGroceryChanges({ quantity: 0 }).error).toMatch(/whole number/);
  });

  it('rejects a purchased value that is not a boolean', () => {
    expect(validateGroceryChanges({ purchased: 'true' })).toEqual({
      error: 'Purchased must be true or false',
    });
  });
});

describe('validateBatchUpdate', () => {
  it('returns each id with its cleaned changes', () => {
    expect(
      validateBatchUpdate({ updates: [{ id: 'a', purchased: true }, { id: 'b', name: ' Tea ', quantity: '2' }] })
    ).toEqual({
      value: [
        { id: 'a', changes: { purchased: true } },
        { id: 'b', changes: { name: 'Tea', quantity: 2 } },
      ],
    });
  });

  it('rejects a missing, empty or non-list updates value', () => {
    for (const body of [undefined, {}, { updates: [] }, { updates: 'a' }]) {
      expect(validateBatchUpdate(body)).toEqual({ error: 'Updates must be a non-empty list' });
    }
  });

  it('rejects too many updates', () => {
    const updates = Array.from({ length: MAX_BATCH_UPDATES + 1 }, (_, i) => ({ id: `id${i}`, purchased: true }));
    expect(validateBatchUpdate({ updates }).error).toMatch(/at most/);
  });

  it('rejects missing ids, repeated ids, empty updates and bad values', () => {
    expect(validateBatchUpdate({ updates: [{ id: '', purchased: true }] }).error).toBe('Each update needs an id');
    expect(validateBatchUpdate({ updates: [null] }).error).toBe('Each update needs an id');
    expect(
      validateBatchUpdate({ updates: [{ id: 'a', purchased: true }, { id: 'a', purchased: false }] }).error
    ).toBe('Each item can only appear once');
    expect(validateBatchUpdate({ updates: [{ id: 'a' }] }).error).toBe(
      'Each update needs a name, quantity or purchased value'
    );
    expect(validateBatchUpdate({ updates: [{ id: 'a', quantity: 0 }] }).error).toMatch(/whole number/);
  });
});
