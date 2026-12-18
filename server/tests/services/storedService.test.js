import * as storedService from '../../src/services/storedService.js';
import * as sentService from '../../src/services/sentService.js';
import * as groceryService from '../../src/services/groceryService.js';

const grocery = (name) => groceryService.listGroceries().find((i) => i.name === name);
const stored = (name) => storedService.listStored().find((i) => i.name === name);

// The seeded grocery list (Milk 1, Eggs 12, Bread 2) is shared by this file's
// tests, so each test uses its own item names.
describe('storedService', () => {
  it('starts empty', () => {
    expect(storedService.listStored()).toEqual([]);
  });

  it('sending fills the server list, joining items of the same name', () => {
    const a = groceryService.addGrocery({ name: 'Plums', quantity: 10 });
    sentService.sendItems([{ id: a.id, quantity: 3 }]);
    sentService.sendItems([{ id: a.id, quantity: 4 }]);

    expect(stored('Plums')).toEqual({ id: expect.any(String), name: 'Plums', quantity: 7 });
    expect(storedService.listStored().filter((i) => i.name === 'Plums')).toHaveLength(1);
  });

  it('getting part back adds it to the grocery item of the same name', () => {
    const a = groceryService.addGrocery({ name: 'Figs', quantity: 6 });
    sentService.sendItems([{ id: a.id, quantity: 4 }]);
    expect(grocery('Figs').quantity).toBe(2);

    const result = storedService.retrieveItems([{ id: stored('Figs').id, quantity: 3 }]);

    expect(result.retrieved).toEqual([{ name: 'Figs', quantity: 3 }]);
    expect(grocery('Figs').quantity).toBe(5);
    expect(stored('Figs').quantity).toBe(1);
    expect(result.stored).toBe(storedService.listStored());
    expect(result.groceries).toBe(groceryService.listGroceries());
  });

  it('getting everything back removes it from the server list and re-creates the grocery item', () => {
    const a = groceryService.addGrocery({ name: 'Kale', quantity: 2 });
    sentService.sendItems([{ id: a.id, quantity: 2 }]);
    expect(grocery('Kale')).toBeUndefined();

    storedService.retrieveItems([{ id: stored('Kale').id, quantity: 2 }]);

    expect(stored('Kale')).toBeUndefined();
    expect(grocery('Kale')).toMatchObject({ name: 'Kale', quantity: 2, purchased: false });
    expect(grocery('Kale').id).not.toBe(a.id);
  });

  it('matches grocery names ignoring case', () => {
    const a = groceryService.addGrocery({ name: 'Lime', quantity: 3 });
    sentService.sendItems([{ id: a.id, quantity: 3 }]);
    groceryService.addGrocery({ name: 'lime', quantity: 1 });

    storedService.retrieveItems([{ id: stored('Lime').id, quantity: 3 }]);

    expect(groceryService.listGroceries().filter((i) => i.name.toLowerCase() === 'lime')).toEqual([
      expect.objectContaining({ name: 'lime', quantity: 4 }),
    ]);
  });

  it('changes nothing when an id is unknown or more is asked for than the server has', () => {
    const a = groceryService.addGrocery({ name: 'Dates', quantity: 5 });
    sentService.sendItems([{ id: a.id, quantity: 2 }]);
    const id = stored('Dates').id;

    expect(storedService.retrieveItems([{ id, quantity: 1 }, { id: 'nope', quantity: 1 }])).toEqual({
      missingIds: ['nope'],
    });
    expect(storedService.retrieveItems([{ id, quantity: 3 }])).toEqual({
      tooMuch: [{ id, name: 'Dates', available: 2, requested: 3 }],
    });
    expect(stored('Dates').quantity).toBe(2);
    expect(grocery('Dates').quantity).toBe(3);
  });

  it('a full round trip leaves both lists as they started', () => {
    const a = groceryService.addGrocery({ name: 'Pears', quantity: 4 });
    const before = groceryService.listGroceries().length;

    sentService.sendItems([{ id: a.id, quantity: 4 }]);
    storedService.retrieveItems([{ id: stored('Pears').id, quantity: 4 }]);

    expect(groceryService.listGroceries()).toHaveLength(before);
    expect(grocery('Pears').quantity).toBe(4);
    expect(stored('Pears')).toBeUndefined();
  });

  it('getting items back into a purchased grocery item marks it not purchased', () => {
    const a = groceryService.addGrocery({ name: 'Oats', quantity: 3 });
    sentService.sendItems([{ id: a.id, quantity: 2 }]);
    groceryService.updateGrocery(a.id, { purchased: true });

    storedService.retrieveItems([{ id: stored('Oats').id, quantity: 2 }]);

    expect(grocery('Oats')).toMatchObject({ quantity: 3, purchased: false });
    expect(groceryService.clearPurchased()).toBe(0);
    expect(grocery('Oats').quantity).toBe(3);
  });
});
