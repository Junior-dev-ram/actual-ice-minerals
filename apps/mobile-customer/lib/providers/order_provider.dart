import 'package:flutter/material.dart';
import 'package:actual_ice_mobile_customer/models/order_model.dart';

class OrderProvider extends ChangeNotifier {
  final List<CustomerOrder> _orders = [
    CustomerOrder(
      id: 'ord-001',
      orderNumber: 'ACT-74892',
      createdAt: DateTime.now().subtract(const Duration(minutes: 20)),
      items: [
        OrderItemModel(
          productId: 'prod-sachet',
          productName: 'Sachet Water (Bag)',
          unitPrice: 1.80,
          quantity: 3,
          unitLabel: 'bags',
        ),
        OrderItemModel(
          productId: 'prod-dispenser',
          productName: 'Dispenser Bottle Filling',
          unitPrice: 0.95,
          quantity: 2,
          unitLabel: 'bottles',
        ),
      ],
      subtotal: 7.30, // (3 * 1.80 = 5.40) + (2 * 0.95 = 1.90) = 7.30
      deliveryFee: 2.00,
      discount: 0.00,
      totalAmount: 9.30,
      area: 'Kwesimintsim Highways',
      addressLine: 'Near Actual Man Water Plant, House 12',
      landmark: 'Opposite TotalEnergies Filling Station',
      deliveryTime: 'Deliver Now (Within 2 Hours)',
      paymentMethod: 'MTN Mobile Money',
      status: OrderStatus.outForDelivery,
      driverName: 'Kofi Mensah (Actual Driver #2)',
      driverPhone: '0244927765',
      vehiclePlate: 'WR-4921-24',
      etaMinutes: '8 mins',
    ),
    CustomerOrder(
      id: 'ord-002',
      orderNumber: 'ACT-62190',
      createdAt: DateTime.now().subtract(const Duration(days: 2, hours: 4)),
      items: [
        OrderItemModel(
          productId: 'prod-sachet',
          productName: 'Sachet Water (Bag)',
          unitPrice: 1.80,
          quantity: 10,
          unitLabel: 'bags',
        ),
      ],
      subtotal: 18.00,
      deliveryFee: 2.00,
      discount: 1.80,
      totalAmount: 18.20,
      area: 'Airport Ridge, Takoradi',
      addressLine: 'Block 4, Ocean View Estate',
      landmark: 'Near Airport Gate',
      deliveryTime: 'Delivered on Aug 22, 2026',
      paymentMethod: 'Telecel / Vodafone Cash',
      status: OrderStatus.delivered,
    ),
  ];

  List<CustomerOrder> get orders => [..._orders];

  CustomerOrder? get currentActiveOrder {
    final active = _orders.where((o) => o.status != OrderStatus.delivered && o.status != OrderStatus.cancelled);
    return active.isNotEmpty ? active.first : null;
  }

  List<CustomerOrder> get activeOrders =>
      _orders.where((o) => o.status != OrderStatus.delivered && o.status != OrderStatus.cancelled).toList();

  List<CustomerOrder> get completedOrders =>
      _orders.where((o) => o.status == OrderStatus.delivered || o.status == OrderStatus.cancelled).toList();

  Future<CustomerOrder> createOrder({
    required List<OrderItemModel> items,
    required double subtotal,
    required double deliveryFee,
    required double discount,
    required double totalAmount,
    required String area,
    required String addressLine,
    required String landmark,
    required String specialInstructions,
    required String deliveryTime,
    required String paymentMethod,
  }) async {
    final newOrder = CustomerOrder(
      id: 'ord-${DateTime.now().millisecondsSinceEpoch}',
      orderNumber: 'ACT-${10000 + _orders.length + 1}',
      createdAt: DateTime.now(),
      items: items,
      subtotal: subtotal,
      deliveryFee: deliveryFee,
      discount: discount,
      totalAmount: totalAmount,
      area: area,
      addressLine: addressLine,
      landmark: landmark,
      specialInstructions: specialInstructions,
      deliveryTime: deliveryTime,
      paymentMethod: paymentMethod,
      status: OrderStatus.placed,
      driverName: 'Kofi Mensah (Actual Driver #2)',
      driverPhone: '0244927765',
      vehiclePlate: 'WR-4921-24',
      etaMinutes: '20 mins',
    );

    _orders.insert(0, newOrder);
    notifyListeners();
    return newOrder;
  }
}
