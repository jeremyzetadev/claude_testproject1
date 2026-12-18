import {
  validateTransfer,
  validateSend,
  validateRetrieve,
  MAX_TRANSFER_ITEMS,
} from '../../src/validators/transferValidator.js';

describe('validateTransfer', () => {
  it('returns each id with its quantity as a number', () => {
    expect(validateTransfer({ items: [{ id: 'a', quantity: 2 }, { id: 'b', quantity: '5' }] }, 'send')).toEqual({
      value: [
        { id: 'a', quantity: 2 },
        { id: 'b', quantity: 5 },
      ],
    });
  });

  it('rejects a missing, empty or non-list items value, naming the action', () => {
    for (const body of [undefined, null, {}, { items: [] }, { items: 'a' }, { items: {} }]) {
      expect(validateSend(body)).toEqual({ error: 'Pick at least one item to send' });
      expect(validateRetrieve(body)).toEqual({ error: 'Pick at least one item to get' });
    }
  });

  it('rejects more than the maximum number of items', () => {
    const items = Array.from({ length: MAX_TRANSFER_ITEMS + 1 }, (_, i) => ({ id: `id${i}`, quantity: 1 }));
    expect(validateSend({ items }).error).toBe(`Send at most ${MAX_TRANSFER_ITEMS} items at once`);
    expect(validateRetrieve({ items }).error).toBe(`Get at most ${MAX_TRANSFER_ITEMS} items at once`);
    expect(validateSend({ items: items.slice(1) }).value).toHaveLength(MAX_TRANSFER_ITEMS);
  });

  it('rejects missing, empty, non-string or repeated ids', () => {
    for (const item of [{ quantity: 1 }, null, 'a', { id: '', quantity: 1 }, { id: 7, quantity: 1 }]) {
      expect(validateSend({ items: [item] }).error).toBe('Each item needs an id');
    }
    expect(validateSend({ items: [{ id: 'a', quantity: 1 }, { id: 'a', quantity: 2 }] }).error).toBe(
      'Each item can only appear once'
    );
  });

  it('rejects a quantity that is missing, empty, below 1, not whole, or not a number or string', () => {
    for (const quantity of [undefined, null, '', ' ', 0, -1, 1.5, '1.5', 'abc', true, [], {}, Infinity, NaN]) {
      expect(validateSend({ items: [{ id: 'a', quantity }] })).toEqual({
        error: 'Quantity to send must be a whole number of at least 1',
      });
    }
    expect(validateRetrieve({ items: [{ id: 'a', quantity: 0 }] }).error).toBe(
      'Quantity to get must be a whole number of at least 1'
    );
  });
});
