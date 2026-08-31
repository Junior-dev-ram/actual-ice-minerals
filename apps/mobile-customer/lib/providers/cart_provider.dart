import 'package:flutter/material.dart';
import 'package:actual_ice_mobile_customer/config/constants.dart';
import 'package:actual_ice_mobile_customer/models/product_model.dart';

class CartItemEntry {
  final ProductModel product;
  int quantity;

  CartItemEntry({required this.product, this.quantity = 1});

  double get totalPrice => product.unitPrice * quantity;
}

class CartProvider extends ChangeNotifier {
  int _sachetBags = 1; // Default 1 bag
  int _dispenserBottles = 0; // Default 0 bottles

  String _selectedArea = 'Kwesimintsim (Within Takoradi)';
  double _deliveryFee = AppConstants.deliveryFeeTakoradi; // 2.00 GHS

  String _promoCode = '';
  double _discountPercent = 0.0;
  bool _useLoyaltyDiscount = false;
  double _loyaltyDiscountGhs = 0.0;

  int get sachetBags => _sachetBags;
  int get dispenserBottles => _dispenserBottles;
  String get selectedArea => _selectedArea;
  double get deliveryFee => (totalItemCount == 0) ? 0.0 : _deliveryFee;
  String get promoCode => _promoCode;
  bool get useLoyaltyDiscount => _useLoyaltyDiscount;

  int get totalItemCount => _sachetBags + _dispenserBottles;

  double get sachetSubtotal => _sachetBags * AppConstants.sachetBagPrice;
  double get dispenserSubtotal => _dispenserBottles * AppConstants.dispenserBottlePrice;

  double get subtotal => sachetSubtotal + dispenserSubtotal;

  double get discountAmount =>
      (subtotal * _discountPercent) + (_useLoyaltyDiscount ? _loyaltyDiscountGhs : 0.0);

  double get grandTotal {
    final finalAmount = subtotal - discountAmount + deliveryFee;
    return finalAmount > 0 ? finalAmount : 0.0;
  }

  void updateSachetQuantity(int qty) {
    _sachetBags = qty < 0 ? 0 : qty;
    notifyListeners();
  }

  void updateDispenserQuantity(int qty) {
    _dispenserBottles = qty < 0 ? 0 : qty;
    notifyListeners();
  }

  void setDeliveryArea(String area) {
    _selectedArea = area;
    if (area.contains('Sekondi') ||
        area.contains('Effiakuma') ||
        area.contains('Kojokrom') ||
        area.contains('Anaji') ||
        area.contains('Outside')) {
      _deliveryFee = AppConstants.deliveryFeeOutside; // 3.00 GHS
    } else {
      _deliveryFee = AppConstants.deliveryFeeTakoradi; // 2.00 GHS
    }
    notifyListeners();
  }

  bool applyPromoCode(String code) {
    final clean = code.trim().toUpperCase();
    if (clean == 'ACTUAL20' || clean == 'TAKRADI') {
      _promoCode = clean;
      _discountPercent = 0.20; // 20% off
      notifyListeners();
      return true;
    }
    return false;
  }

  void removePromoCode() {
    _promoCode = '';
    _discountPercent = 0.0;
    notifyListeners();
  }

  void toggleLoyaltyDiscount(bool enable, {double discount = 1.80}) {
    _useLoyaltyDiscount = enable;
    _loyaltyDiscountGhs = discount;
    notifyListeners();
  }

  void reset() {
    _sachetBags = 1;
    _dispenserBottles = 0;
    _promoCode = '';
    _discountPercent = 0.0;
    _useLoyaltyDiscount = false;
    notifyListeners();
  }
}
