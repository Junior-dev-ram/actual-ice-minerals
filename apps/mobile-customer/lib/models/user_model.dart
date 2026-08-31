class UserModel {
  final String id;
  final String fullName;
  final String email;
  final String phone;
  final bool emailVerified;
  final int loyaltyPoints;
  final String referralCode;

  UserModel({
    required this.id,
    required this.fullName,
    required this.email,
    required this.phone,
    this.emailVerified = false,
    this.loyaltyPoints = 1250,
    this.referralCode = 'ACTUAL20',
  });
}
