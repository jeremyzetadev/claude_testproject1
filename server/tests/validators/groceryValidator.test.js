import { validateNewGrocery, validateGroceryChanges } from '../../src/validators/groceryValidator.js';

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
