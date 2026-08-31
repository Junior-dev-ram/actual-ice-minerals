class ProductModel {
  final String id;
  final String name;
  final String description;
  final double unitPrice; // 1.80 or 0.95
  final String unitLabel; // 'per bag' or 'per bottle'
  final String unitBreakdown; // '30 sachets' or '5-gallon (18.9L)'
  final String pricePerUnit; // '6¢ per sachet' or '5¢ per liter'
  final String badgeLabel; // 'Most Ordered 🔥' or 'Office Favorite 🏢'
  final String iconType; // 'sachet' or 'dispenser'

  const ProductModel({
    required this.id,
    required this.name,
    required this.description,
    required this.unitPrice,
    required this.unitLabel,
    required this.unitBreakdown,
    required this.pricePerUnit,
    required this.badgeLabel,
    required this.iconType,
  });

  static const List<ProductModel> products = [
    ProductModel(
      id: 'prod-sachet',
      name: 'Sachet Water (Bag)',
      description: 'Pure, clean filtered mineral sachet water. 30 sachets per bag, 500ml each.',
      unitPrice: 1.80,
      unitLabel: 'per bag',
      unitBreakdown: '30 sachets',
      pricePerUnit: '6¢ per sachet',
      badgeLabel: 'Most Ordered 🔥',
      iconType: 'sachet',
    ),
    ProductModel(
      id: 'prod-dispenser',
      name: 'Dispenser Bottle Filling',
      description: 'Fresh sanitized dispenser bottle filling for standard 5-gallon (18.9L) bottles.',
      unitPrice: 0.95,
      unitLabel: 'per bottle',
      unitBreakdown: '5-gallon (18.9L)',
      pricePerUnit: '5¢ per liter',
      badgeLabel: 'Office Favorite 🏢',
      iconType: 'dispenser',
    ),
  ];
}
