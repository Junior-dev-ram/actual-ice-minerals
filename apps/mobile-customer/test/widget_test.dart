import 'package:flutter_test/flutter_test.dart';
import 'package:actual_ice_mobile_customer/providers/cart_provider.dart';
import 'package:actual_ice_mobile_customer/providers/loyalty_provider.dart';
import 'package:actual_ice_mobile_customer/providers/order_provider.dart';

void main() {
  group('Actual Man Customer Mobile App Tests', () {
    test('Cart calculations for Sachet (1.80 GHS) and Dispenser (0.95 GHS)', () {
      final cart = CartProvider();

      // Default: 1 sachet bag (1.80 GHS), 0 dispenser bottles, Kwesimintsim (2.00 GHS delivery)
      expect(cart.sachetBags, 1);
      expect(cart.dispenserBottles, 0);
      expect(cart.subtotal, 1.80);
      expect(cart.deliveryFee, 2.00);
      expect(cart.grandTotal, 3.80);

      // Order 5 bags of sachet water (5 * 1.80 = 9.00) + 2 dispenser bottles (2 * 0.95 = 1.90) = 10.90
      cart.updateSachetQuantity(5);
      cart.updateDispenserQuantity(2);

      expect(cart.sachetSubtotal, 9.00);
      expect(cart.dispenserSubtotal, 1.90);
      expect(cart.subtotal, 10.90);
      expect(cart.grandTotal, 12.90); // 10.90 + 2.00 delivery

      // Change area to Sekondi (3.00 GHS delivery)
      cart.setDeliveryArea('Sekondi Central (Outside Takoradi) - GH₵ 3.00');
      expect(cart.deliveryFee, 3.00);
      expect(cart.grandTotal, 13.90);

      // Apply 20% promo code ACTUAL20 (10.90 * 0.20 = 2.18 discount)
      final applied = cart.applyPromoCode('ACTUAL20');
      expect(applied, true);
      expect(cart.discountAmount, closeTo(2.18, 0.01));
      expect(cart.grandTotal, closeTo(11.72, 0.01)); // 10.90 - 2.18 + 3.00 = 11.72
    });

    test('Loyalty Points (1,250 pts) and Voucher Redemption', () {
      final loyalty = LoyaltyProvider();

      expect(loyalty.points, 1250);
      expect(loyalty.referralCode, 'ACTUAL20');

      // Redeem free dispenser refill voucher (100 pts)
      final voucher = loyalty.availableVouchers.first;
      final redeemed = loyalty.redeem(voucher);

      expect(redeemed, true);
      expect(loyalty.points, 1150);
      expect(loyalty.claimedVouchers.length, 1);
    });

    test('Orders and Takoradi active delivery state', () {
      final orderProv = OrderProvider();

      expect(orderProv.orders.isNotEmpty, true);
      final active = orderProv.currentActiveOrder;
      expect(active, isNotNull);
      expect(active!.area, contains('Kwesimintsim'));
      expect(active.driverName, contains('Kofi Mensah'));
    });
  });
}
