import { renderHook, act } from '@testing-library/react';
import useSelection from '../../src/hooks/useSelection.js';

const eggs = { id: 'e', name: 'Eggs', quantity: 12 };
const milk = { id: 'm', name: 'Milk', quantity: 1 };

function setup(items = [eggs, milk]) {
  return renderHook(({ list }) => useSelection(list), { initialProps: { list: items } });
}

describe('useSelection', () => {
  it('starts with nothing picked', () => {
    const { result } = setup();
    expect(result.current).toMatchObject({ selection: {}, picked: [], count: 0, units: 0 });
  });

  it('toggle picks an item with its whole quantity, and unpicks it again', () => {
    const { result } = setup();
    act(() => result.current.toggle(eggs));
    expect(result.current.selection).toEqual({ e: 12 });
    expect(result.current.picked).toEqual([{ id: 'e', quantity: 12 }]);
    act(() => result.current.toggle(eggs));
    expect(result.current.selection).toEqual({});
  });

  it('setQuantity keeps the amount between 1 and the item quantity', () => {
    const { result } = setup();
    act(() => result.current.toggle(eggs));
    act(() => result.current.setQuantity('e', 5));
    expect(result.current.selection.e).toBe(5);
    act(() => result.current.setQuantity('e', 0));
    expect(result.current.selection.e).toBe(1);
    act(() => result.current.setQuantity('e', 99));
    expect(result.current.selection.e).toBe(12);
  });

  it('setQuantity ignores items that are not picked or not on the list', () => {
    const { result } = setup();
    act(() => result.current.setQuantity('e', 3));
    act(() => result.current.setQuantity('zzz', 3));
    expect(result.current.selection).toEqual({});
  });

  it('counts picked items and units, and unpick / clear remove picks', () => {
    const { result } = setup();
    act(() => result.current.toggle(eggs));
    act(() => result.current.toggle(milk));
    act(() => result.current.setQuantity('e', 4));
    expect(result.current.count).toBe(2);
    expect(result.current.units).toBe(5);

    act(() => result.current.unpick(['m']));
    expect(result.current.selection).toEqual({ e: 4 });
    act(() => result.current.clear());
    expect(result.current.count).toBe(0);
  });

  it('drops picks whose item left the list and caps amounts when an item shrinks', () => {
    const { result, rerender } = setup();
    act(() => result.current.toggle(eggs));
    act(() => result.current.toggle(milk));

    rerender({ list: [{ ...eggs, quantity: 7 }] });

    expect(result.current.selection).toEqual({ e: 7 });
    expect(result.current.picked).toEqual([{ id: 'e', quantity: 7 }]);
    expect(result.current.units).toBe(7);
  });
});
