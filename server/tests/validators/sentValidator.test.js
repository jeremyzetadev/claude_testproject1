import { validateSend, MAX_SEND_ITEMS } from '../../src/validators/sentValidator.js';

describe('validateSend', () => {
  it('returns each id with its quantity as a number', () => {
    expect(validateSend({ items: [{ id: 'a', quantity: 2 }, { id: 'b', quantity: '5' }] })).toEqual({
      value: [
        { id: 'a', quantity: 2 },
        { id: 'b', quantity: 5 },
      ],
    });
  });

  it('rejects a missing, empty or non-list items value', () => {
    for (const body of [undefined, {}, { items: [] }, { items: 'a' }]) {
      expect(validateSend(body)).toEqual({ error: 'Pick at least one item to send' });
    }
  });

  it('rejects too many items', () => {
    const items = Array.from({ length: MAX_SEND_ITEMS + 1 }, (_, i) => ({ id: `id${i}`, quantity: 1 }));
    expect(validateSend({ items }).error).toMatch(/at most/);
  });

  it('rejects missing or repeated ids', () => {
    expect(validateSend({ items: [{ quantity: 1 }] }).error).toBe('Each item needs an id');
    expect(validateSend({ items: [null] }).error).toBe('Each item needs an id');
    expect(
      validateSend({ items: [{ id: 'a', quantity: 1 }, { id: 'a', quantity: 2 }] }).error
    ).toBe('Each item can only appear once');
  });

  it('rejects a quantity that is missing, below 1 or not whole', () => {
    for (const quantity of [undefined, 0, -1, 1.5, 'abc']) {
      expect(validateSend({ items: [{ id: 'a', quantity }] })).toEqual({
        error: 'Quantity to send must be a whole number of at least 1',
      });
    }
  });
});
