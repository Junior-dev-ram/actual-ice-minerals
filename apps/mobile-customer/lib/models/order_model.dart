enum OrderStatus {
  placed,
  confirmed,
  outForDelivery,
  delivered,
  cancelled
}

class OrderItemModel {
  final String productId;
  final String productName;
  final double unitPrice;
  final int quantity;
  final String unitLabel;

  OrderItemModel({
    required this.productId,
    required this.productName,
    required this.unitPrice,
    required this.quantity,
    required this.unitLabel,
  });

  double get totalPrice => unitPrice * quantity;
}

class CustomerOrder {
  final String id;
  final String orderNumber;
  final DateTime createdAt;
  final List<OrderItemModel> items;
  final double subtotal;
  final double deliveryFee;
  final double discount;
  final double totalAmount;
  final String area;
  final String addressLine;
  final String landmark;
  final String specialInstructions;
  final String deliveryTime; // 'Deliver Now (within 2h)' or scheduled
  final String paymentMethod; // 'MTN MoMo', 'Vodafone Cash', 'AirtelTigo', 'Cash on Delivery'
  OrderStatus status;
  final String driverName;
  final String driverPhone;
  final String vehiclePlate;
  final String etaMinutes;

  CustomerOrder({
    required this.id,
    required this.orderNumber,
    required this.createdAt,
    required this.items,
    required this.subtotal,
    required this.deliveryFee,
    required this.discount,
    required this.totalAmount,
    required this.area,
    required this.addressLine,
    required this.landmark,
    this.specialInstructions = '',
    required this.deliveryTime,
    required this.paymentMethod,
    this.status = OrderStatus.placed,
    this.driverName = 'Kofi Mensah (Actual Driver #2)',
    this.driverPhone = '0244927765',
    this.vehiclePlate = 'WR-4921-24',
    this.etaMinutes = '15 mins',
  });

  String get statusDisplay {
    switch (status) {
      case OrderStatus.placed:
        return 'Order Placed';
      case OrderStatus.confirmed:
        return 'Confirmed';
      case OrderStatus.outForDelivery:
        return 'Out for Delivery';
      case OrderStatus.delivered:
        return 'Delivered';
      case OrderStatus.cancelled:
        return 'Cancelled';
    }
  }

  int get stepIndex {
    switch (status) {
      case OrderStatus.placed:
        return 1;
      case OrderStatus.confirmed:
        return 2;
      case OrderStatus.outForDelivery:
        return 3;
      case OrderStatus.delivered:
        return 4;
      case OrderStatus.cancelled:
        return 0;
    }
  }
}
