import 'package:flutter/material.dart';

class LoyaltyVoucher {
  final String id;
  final String title;
  final String description;
  final int pointsCost;
  final double discountGhs;

  LoyaltyVoucher({
    required this.id,
    required this.title,
    required this.description,
    required this.pointsCost,
    required this.discountGhs,
  });
}

class LoyaltyProvider extends ChangeNotifier {
  int _points = 1250;
  String _referralCode = 'ACTUAL20';
  int _referralsCount = 3;
  int _pointsEarnedFromReferrals = 300;

  final List<LoyaltyVoucher> _availableVouchers = [
    LoyaltyVoucher(
      id: 'v1',
      title: '1 Free Dispenser Bottle Refill',
      description: 'Redeem 1 free 5-gallon (18.9L) dispenser bottle filling (Value: 0.95 GHS).',
      pointsCost: 100,
      discountGhs: 0.95,
    ),
    LoyaltyVoucher(
      id: 'v2',
      title: '1 Free Sachet Water Bag',
      description: 'Get 1 free bag of 30 sachets Actual Man Water (Value: 1.80 GHS).',
      pointsCost: 180,
      discountGhs: 1.80,
    ),
    LoyaltyVoucher(
      id: 'v3',
      title: 'Free Takoradi Delivery Voucher',
      description: 'Zero delivery fees on your next order within Takoradi (Value: 2.00 GHS).',
      pointsCost: 200,
      discountGhs: 2.00,
    ),
    LoyaltyVoucher(
      id: 'v4',
      title: '5 Free Sachet Bags Bundle',
      description: 'Complimentary bundle of 5 bags of Actual Man Sachet Water (Value: 9.00 GHS).',
      pointsCost: 800,
      discountGhs: 9.00,
    ),
  ];

  final List<LoyaltyVoucher> _claimedVouchers = [];

  int get points => _points;
  String get referralCode => _referralCode;
  int get referralsCount => _referralsCount;
  int get pointsEarnedFromReferrals => _pointsEarnedFromReferrals;
  List<LoyaltyVoucher> get availableVouchers => [..._availableVouchers];
  List<LoyaltyVoucher> get claimedVouchers => [..._claimedVouchers];

  bool redeem(LoyaltyVoucher voucher) {
    if (_points >= voucher.pointsCost) {
      _points -= voucher.pointsCost;
      _claimedVouchers.add(voucher);
      notifyListeners();
      return true;
    }
    return false;
  }

  void addPoints(int earned) {
    _points += earned;
    notifyListeners();
  }
}
