import { describe, it, expect } from 'vitest';
import { aggregateOrderItems } from './App';
import type { Order } from './App';

describe('aggregateOrderItems', () => {
  it('aggregates items and calculates total cost', () => {
    const orders: Order[] = [
      {
        id: 'O1',
        date: '2025-01-10T10:00:00Z',
        items: [
          { id: 'I1', name: 'Burger', cost: 5.99, quantity: 2 },
          { id: 'I2', name: 'Fries', cost: 2.99, quantity: 1 },
        ],
      },
      {
        id: 'O2',
        date: '2025-01-15T12:00:00Z',
        items: [
          { id: 'I1', name: 'Burger', cost: 5.99, quantity: 1 },
        ],
      },
    ];

    const result = aggregateOrderItems(orders);
    const burger = result.find((item) => item.id === 'I1');

    expect(result.length).toBe(2);
    expect(burger?.totalCost).toBe(5.99 * 2 + 5.99 * 1);
    expect(burger?.mostRecentOrder.id).toBe('O2');
  });

  it('handles empty array', () => {
    expect(aggregateOrderItems([])).toEqual([]);
  });
});

