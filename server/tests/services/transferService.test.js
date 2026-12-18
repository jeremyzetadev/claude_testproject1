import { checkAvailability, addByName, takeFrom } from '../../src/services/transferService.js';

// A tiny list model with the same functions as groceryModel/storedModel.
function fakeModel(items) {
  let list = items.map((i) => ({ ...i }));
  return {
    findById: (id) => list.find((i) => i.id === id),
    findByName: (name) => list.find((i) => i.name.trim().toLowerCase() === name.trim().toLowerCase()),
    create: ({ name, quantity }) => {
      const item = { id: `new-${name}`, name, quantity };
      list.push(item);
      return item;
    },
    update: (id, changes) => Object.assign(list.find((i) => i.id === id), changes),
    remove: (id) => {
      list = list.filter((i) => i.id !== id);
      return true;
    },
    all: () => list,
  };
}

describe('checkAvailability', () => {
  const model = fakeModel([
    { id: 'a', name: 'Eggs', quantity: 12 },
    { id: 'b', name: 'Milk', quantity: 1 },
  ]);

  it('returns {} when every request can be met, including taking everything', () => {
    expect(checkAvailability([{ id: 'a', quantity: 12 }, { id: 'b', quantity: 1 }], model.findById)).toEqual({});
  });

  it('reports unknown ids first', () => {
    expect(
      checkAvailability([{ id: 'x', quantity: 99 }, { id: 'a', quantity: 99 }], model.findById)
    ).toEqual({ missingIds: ['x'] });
  });

  it('reports every request asking for more than there is', () => {
    expect(checkAvailability([{ id: 'a', quantity: 13 }, { id: 'b', quantity: 2 }], model.findById)).toEqual({
      tooMuch: [
        { id: 'a', name: 'Eggs', available: 12, requested: 13 },
        { id: 'b', name: 'Milk', available: 1, requested: 2 },
      ],
    });
  });
});

describe('addByName', () => {
  it('adds to an item with the same name, ignoring case and spaces', () => {
    const model = fakeModel([{ id: 'a', name: 'Eggs', quantity: 2 }]);
    expect(addByName(model, '  eggs ', 3)).toEqual({ id: 'a', name: 'Eggs', quantity: 5 });
    expect(model.all()).toHaveLength(1);
  });

  it('creates a new item when no name matches', () => {
    const model = fakeModel([{ id: 'a', name: 'Eggs', quantity: 2 }]);
    expect(addByName(model, 'Milk', 1)).toEqual({ id: 'new-Milk', name: 'Milk', quantity: 1 });
    expect(model.all()).toHaveLength(2);
  });
});

describe('takeFrom', () => {
  it('lowers the quantity and returns the item when some is left', () => {
    const model = fakeModel([{ id: 'a', name: 'Eggs', quantity: 12 }]);
    expect(takeFrom(model, model.findById('a'), 5)).toEqual({ id: 'a', name: 'Eggs', quantity: 7 });
  });

  it('removes the item and returns null when all of it is taken', () => {
    const model = fakeModel([{ id: 'a', name: 'Eggs', quantity: 12 }]);
    expect(takeFrom(model, model.findById('a'), 12)).toBeNull();
    expect(model.all()).toEqual([]);
  });
});
