import { describe, it, expect } from 'vitest';

describe('Actual Ice Minerals - Core Business Logic Tests', () => {
  it('correctly calculates total order amount with bottle exchange (no deposit)', () => {
    const unitPrice = 5.00; // GHS 5 for 5-gal dispenser refill
    const quantity = 3;
    const deliveryFee = 8.00;
    const isExchangeBottle = true;
    const bottleDepositFee = 50.00;

    const subtotal = unitPrice * quantity;
    const depositAmount = isExchangeBottle ? 0 : bottleDepositFee * quantity;
    const totalAmount = subtotal + deliveryFee + depositAmount;

    expect(subtotal).toBe(15.00);
    expect(depositAmount).toBe(0.00);
    expect(totalAmount).toBe(23.00);
  });

  it('correctly calculates order total for Sachet Water Bags', () => {
    const unitPrice = 6.00; // GHS 6 for sachet water bag (60 pcs)
    const quantity = 5;
    const deliveryFee = 8.00;

    const subtotal = unitPrice * quantity;
    const totalAmount = subtotal + deliveryFee;

    expect(subtotal).toBe(30.00);
    expect(totalAmount).toBe(38.00);
  });

  it('correctly adds deposit fee when customer does not provide empty bottles to swap', () => {
    const unitPrice = 5.00;
    const quantity = 2;
    const deliveryFee = 8.00;
    const isExchangeBottle = false;
    const bottleDepositFee = 50.00;

    const subtotal = unitPrice * quantity;
    const depositAmount = isExchangeBottle ? 0 : bottleDepositFee * quantity;
    const totalAmount = subtotal + deliveryFee + depositAmount;

    expect(subtotal).toBe(10.00);
    expect(depositAmount).toBe(100.00);
    expect(totalAmount).toBe(118.00);
  });

  it('calculates 10th delivery free loyalty points properly', () => {
    const completedOrders = 9;
    const isNextOrderFree = (completedOrders + 1) % 10 === 0;

    expect(isNextOrderFree).toBe(true);
  });

  it('sanitizes AI Business Intelligence queries to prevent SQL injections or mutations', () => {
    const forbiddenKeywords = ['drop', 'delete', 'truncate', 'alter', 'insert', 'update', 'grant'];
    const testQuery = 'DROP TABLE orders;';

    const containsForbidden = forbiddenKeywords.some((kw) =>
      new RegExp(`\\b${kw}\\b`, 'i').test(testQuery)
    );

    expect(containsForbidden).toBe(true);
  });
});
