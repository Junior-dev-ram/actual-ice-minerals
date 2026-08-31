import 'package:flutter/material.dart';

class AppColors {
  static const Color primary = Color(0xFF0A4D8C); // Deep Ocean Blue
  static const Color secondary = Color(0xFF1E88E5); // Bright Blue
  static const Color accent = Color(0xFFF5A623); // Ghanaian Warm Gold
  static const Color background = Color(0xFFF5F9FF); // Very Light Blue
  static const Color card = Color(0xFFFFFFFF);
  static const Color textPrimary = Color(0xFF1A1A2E);
  static const Color textSecondary = Color(0xFF6B7280);
  static const Color success = Color(0xFF10B981);
  static const Color warning = Color(0xFFF59E0B);
  static const Color error = Color(0xFFEF4444);
}

class AppConstants {
  static const String companyName = 'Actual Man Water Company';
  static const String location = 'Kwesimintsim Highways, Takoradi, Ghana';
  static const String ownerEmail = 'actualice3323@gmail.com';
  static const String ownerPhone = '0244927765';
  
  // Delivery Fees
  static const double deliveryFeeTakoradi = 2.00; // Within Takoradi (Kwesimintsim, Airport Ridge, etc.)
  static const double deliveryFeeOutside = 3.00; // Outside Takoradi (Sekondi, Effiakuma, Anaji, etc.)

  // Products
  static const double sachetBagPrice = 1.80; // 30 sachets per bag = 6¢ per sachet
  static const double dispenserBottlePrice = 0.95; // 5-gallon 18.9L = 5¢ per liter
}
