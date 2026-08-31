import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:actual_ice_mobile_customer/config/constants.dart';
import 'package:actual_ice_mobile_customer/models/order_model.dart';
import 'package:actual_ice_mobile_customer/providers/cart_provider.dart';
import 'package:actual_ice_mobile_customer/providers/loyalty_provider.dart';
import 'package:actual_ice_mobile_customer/providers/order_provider.dart';
import 'package:actual_ice_mobile_customer/widgets/custom_button.dart';

class PlaceOrderScreen extends StatefulWidget {
  const PlaceOrderScreen({Key? key}) : super(key: key);

  @override
  State<PlaceOrderScreen> createState() => _PlaceOrderScreenState();
}

class _PlaceOrderScreenState extends State<PlaceOrderScreen> {
  final _addressController = TextEditingController(text: 'House 14, Kwesimintsim Highways');
  final _landmarkController = TextEditingController(text: 'Opposite TotalEnergies Station');
  final _notesController = TextEditingController();
  final _momoPhoneController = TextEditingController(text: '024 492 7765');

  String _deliveryTimeOption = 'Deliver Now (Within 2 Hours) ⚡';
  String _selectedPaymentMethod = 'MTN Mobile Money';
  bool _isSubmitting = false;

  final List<String> _areas = [
    'Kwesimintsim (Within Takoradi) - GH₵ 2.00',
    'Airport Ridge (Within Takoradi) - GH₵ 2.00',
    'Market Circle / Central (Within Takoradi) - GH₵ 2.00',
    'Beach Road (Within Takoradi) - GH₵ 2.00',
    'Effiakuma (Outside Takoradi) - GH₵ 3.00',
    'Sekondi Central (Outside Takoradi) - GH₵ 3.00',
    'Anaji / Fijai (Outside Takoradi) - GH₵ 3.00',
    'Kojokrom (Outside Takoradi) - GH₵ 3.00',
  ];

  final List<String> _timeSlots = [
    'Deliver Now (Within 2 Hours) ⚡',
    'Today Afternoon (2:00 PM - 5:00 PM)',
    'Tomorrow Morning (8:00 AM - 11:00 AM)',
    'Tomorrow Afternoon (1:00 PM - 4:00 PM)',
  ];

  final List<Map<String, dynamic>> _paymentMethods = [
    {
      'id': 'MTN Mobile Money',
      'title': 'MTN MoMo (*170# Prompt)',
      'icon': Icons.phone_android,
      'color': Color(0xFFEAB308),
    },
    {
      'id': 'Vodafone / Telecel Cash',
      'title': 'Telecel Cash (*110#)',
      'icon': Icons.phonelink_ring,
      'color': Color(0xFFEF4444),
    },
    {
      'id': 'AirtelTigo Cash',
      'title': 'AirtelTigo Money (*110#)',
      'icon': Icons.account_balance_wallet_outlined,
      'color': Color(0xFF3B82F6),
    },
    {
      'id': 'Cash on Delivery',
      'title': 'Cash on Arrival at Gate',
      'icon': Icons.payments_outlined,
      'color': Color(0xFF10B981),
    },
  ];

  @override
  void dispose() {
    _addressController.dispose();
    _landmarkController.dispose();
    _notesController.dispose();
    _momoPhoneController.dispose();
    super.dispose();
  }

  void _submitOrder() async {
    final cart = Provider.of<CartProvider>(context, listen: false);
    final orderProv = Provider.of<OrderProvider>(context, listen: false);
    final loyalty = Provider.of<LoyaltyProvider>(context, listen: false);

    if (cart.totalItemCount == 0) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please select at least 1 sachet bag or 1 dispenser bottle filling.')),
      );
      return;
    }

    setState(() => _isSubmitting = true);
    await Future.delayed(const Duration(milliseconds: 1200));

    final items = <OrderItemModel>[];
    if (cart.sachetBags > 0) {
      items.add(OrderItemModel(
        productId: 'prod-sachet',
        productName: 'Sachet Water (Bag)',
        unitPrice: AppConstants.sachetBagPrice,
        quantity: cart.sachetBags,
        unitLabel: 'bags (30 sachets each)',
      ));
    }
    if (cart.dispenserBottles > 0) {
      items.add(OrderItemModel(
        productId: 'prod-dispenser',
        productName: 'Dispenser Bottle Filling',
        unitPrice: AppConstants.dispenserBottlePrice,
        quantity: cart.dispenserBottles,
        unitLabel: '5-gallon bottles (18.9L)',
      ));
    }

    final newOrder = await orderProv.createOrder(
      items: items,
      subtotal: cart.subtotal,
      deliveryFee: cart.deliveryFee,
      discount: cart.discountAmount,
      totalAmount: cart.grandTotal,
      area: cart.selectedArea,
      addressLine: _addressController.text,
      landmark: _landmarkController.text,
      specialInstructions: _notesController.text,
      deliveryTime: _deliveryTimeOption,
      paymentMethod: _selectedPaymentMethod,
    );

    // Award loyalty points
    loyalty.addPoints(50);

    // Reset cart
    cart.reset();
    setState(() => _isSubmitting = false);

    if (!mounted) return;

    // Show Confirmation Dialog
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (ctx) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
        title: const Row(
          children: [
            Icon(Icons.check_circle, color: AppColors.success, size: 28),
            SizedBox(width: 10),
            Text('Order Confirmed!', style: TextStyle(fontWeight: FontWeight.bold)),
          ],
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Thank you! Your water order ${newOrder.orderNumber} has been received.',
              style: const TextStyle(fontSize: 14),
            ),
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: const Color(0xFFF0FDF4),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: Colors.green.shade200),
              ),
              child: const Row(
                children: [
                  Icon(Icons.stars, color: AppColors.accent, size: 22),
                  SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      '+50 Loyalty Points Earned!',
                      style: TextStyle(color: Colors.green, fontWeight: FontWeight.bold, fontSize: 13),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
        actions: [
          ElevatedButton(
            onPressed: () {
              Navigator.pop(ctx);
              Navigator.pop(context);
              Navigator.pushNamed(context, '/tracking', arguments: newOrder.id);
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.primary,
              foregroundColor: Colors.white,
            ),
            child: const Text('Track Delivery Live 🚚'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final cart = Provider.of<CartProvider>(context);

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: const Text('Place Water Order'),
        backgroundColor: AppColors.primary,
        elevation: 0,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // STEP 1: PRODUCT SELECTION (2 LARGE CARDS)
            const Text(
              '1. Select Water Products',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: AppColors.textPrimary),
            ),
            const SizedBox(height: 4),
            const Text(
              'Freshly purified at our Kwesimintsim plant',
              style: TextStyle(color: AppColors.textSecondary, fontSize: 13),
            ),
            const SizedBox(height: 16),

            // Card 1: Sachet Water (Bag)
            _buildProductCard(
              title: 'Sachet Water (Bag)',
              breakdown: '30 sachets per bag (500ml each)',
              unitPrice: AppConstants.sachetBagPrice,
              priceLabel: '6¢ per sachet',
              badgeLabel: 'Most Ordered 🔥',
              iconData: Icons.inventory_2_outlined,
              quantity: cart.sachetBags,
              subtotal: cart.sachetSubtotal,
              onDecrement: () => cart.updateSachetQuantity(cart.sachetBags - 1),
              onIncrement: () => cart.updateSachetQuantity(cart.sachetBags + 1),
            ),
            const SizedBox(height: 16),

            // Card 2: Dispenser Bottle Filling
            _buildProductCard(
              title: 'Dispenser Bottle Filling',
              breakdown: 'Standard 5-gallon bottle (18.9L)',
              unitPrice: AppConstants.dispenserBottlePrice,
              priceLabel: '5¢ per liter',
              badgeLabel: 'Office Favorite 🏢',
              iconData: Icons.water_drop,
              quantity: cart.dispenserBottles,
              subtotal: cart.dispenserSubtotal,
              onDecrement: () => cart.updateDispenserQuantity(cart.dispenserBottles - 1),
              onIncrement: () => cart.updateDispenserQuantity(cart.dispenserBottles + 1),
            ),
            const SizedBox(height: 24),

            // STEP 2: DELIVERY ADDRESS & AREA
            const Text(
              '2. Delivery Location in Takoradi',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: AppColors.textPrimary),
            ),
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: Colors.grey.shade200),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('Delivery Area & Rate', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: AppColors.textSecondary)),
                  const SizedBox(height: 6),
                  DropdownButtonFormField<String>(
                    value: _areas.firstWhere(
                      (a) => a.startsWith(cart.selectedArea.split(' ').first),
                      orElse: () => _areas.first,
                    ),
                    isExpanded: true,
                    decoration: const InputDecoration(
                      prefixIcon: Icon(Icons.location_city, color: AppColors.primary),
                      border: OutlineInputBorder(),
                    ),
                    items: _areas.map((area) {
                      return DropdownMenuItem<String>(
                        value: area,
                        child: Text(area, style: const TextStyle(fontSize: 13)),
                      );
                    }).toList(),
                    onChanged: (val) {
                      if (val != null) cart.setDeliveryArea(val);
                    },
                  ),
                  const SizedBox(height: 14),
                  TextField(
                    controller: _addressController,
                    decoration: const InputDecoration(
                      labelText: 'Street Address / House Number',
                      prefixIcon: Icon(Icons.home_outlined, color: AppColors.primary),
                      border: OutlineInputBorder(),
                    ),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: _landmarkController,
                    decoration: const InputDecoration(
                      labelText: 'Popular Landmark',
                      hintText: 'e.g. Near Kwesimintsim School Gate',
                      prefixIcon: Icon(Icons.flag_outlined, color: AppColors.primary),
                      border: OutlineInputBorder(),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            // STEP 3: DELIVERY TIME
            const Text(
              '3. Delivery Time',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: AppColors.textPrimary),
            ),
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: Colors.grey.shade200),
              ),
              child: Column(
                children: _timeSlots.map((slot) {
                  final isSelected = _deliveryTimeOption == slot;
                  return RadioListTile<String>(
                    value: slot,
                    groupValue: _deliveryTimeOption,
                    activeColor: AppColors.primary,
                    contentPadding: EdgeInsets.zero,
                    title: Text(
                      slot,
                      style: TextStyle(
                        fontSize: 13,
                        fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
                        color: isSelected ? AppColors.primary : AppColors.textPrimary,
                      ),
                    ),
                    onChanged: (val) {
                      if (val != null) setState(() => _deliveryTimeOption = val);
                    },
                  );
                }).toList(),
              ),
            ),
            const SizedBox(height: 24),

            // STEP 4: SPECIAL INSTRUCTIONS
            const Text(
              '4. Delivery Notes (Optional)',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: AppColors.textPrimary),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _notesController,
              decoration: const InputDecoration(
                hintText: 'e.g. Call when outside the gate, leave at security post...',
                prefixIcon: Icon(Icons.note_alt_outlined),
                border: OutlineInputBorder(),
                filled: true,
                fillColor: Colors.white,
              ),
            ),
            const SizedBox(height: 24),

            // STEP 5: GHANA PAYMENT METHODS
            const Text(
              '5. Payment Method',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: AppColors.textPrimary),
            ),
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: Colors.grey.shade200),
              ),
              child: Column(
                children: [
                  ..._paymentMethods.map((pm) {
                    return RadioListTile<String>(
                      value: pm['id'],
                      groupValue: _selectedPaymentMethod,
                      activeColor: AppColors.primary,
                      contentPadding: EdgeInsets.zero,
                      title: Row(
                        children: [
                          Icon(pm['icon'], color: pm['color'], size: 20),
                          const SizedBox(width: 8),
                          Text(pm['title'], style: const TextStyle(fontSize: 13)),
                        ],
                      ),
                      onChanged: (val) {
                        if (val != null) setState(() => _selectedPaymentMethod = val);
                      },
                    );
                  }).toList(),
                  if (_selectedPaymentMethod.contains('MoMo') || _selectedPaymentMethod.contains('Cash')) ...[
                    const Divider(),
                    TextField(
                      controller: _momoPhoneController,
                      keyboardType: TextInputType.phone,
                      decoration: const InputDecoration(
                        labelText: 'Ghana MoMo Phone Number',
                        prefixIcon: Icon(Icons.phone),
                        helperText: 'A prompt will be sent to your phone upon dispatch',
                      ),
                    ),
                  ],
                ],
              ),
            ),
            const SizedBox(height: 24),

            // ORDER SUMMARY STICKY BOX
            Container(
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(18),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withOpacity(0.04),
                    blurRadius: 10,
                    offset: const Offset(0, 4),
                  ),
                ],
                border: Border.all(color: AppColors.primary.withOpacity(0.15)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('Order Summary', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 12),
                  if (cart.sachetBags > 0)
                    _buildSummaryRow(
                      'Sachet Water: ${cart.sachetBags} bags × GH₵ 1.80',
                      'GH₵ ${cart.sachetSubtotal.toStringAsFixed(2)}',
                    ),
                  if (cart.dispenserBottles > 0)
                    _buildSummaryRow(
                      'Dispenser: ${cart.dispenserBottles} bottles × GH₵ 0.95',
                      'GH₵ ${cart.dispenserSubtotal.toStringAsFixed(2)}',
                    ),
                  const Divider(height: 16),
                  _buildSummaryRow('Subtotal', 'GH₵ ${cart.subtotal.toStringAsFixed(2)}'),
                  _buildSummaryRow(
                    'Delivery Fee (${cart.selectedArea.split(' ').first})',
                    'GH₵ ${cart.deliveryFee.toStringAsFixed(2)}',
                  ),
                  if (cart.discountAmount > 0)
                    _buildSummaryRow('Discount Applied', '- GH₵ ${cart.discountAmount.toStringAsFixed(2)}', isGreen: true),
                  const Divider(height: 20),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'Total to Pay',
                        style: TextStyle(fontSize: 17, fontWeight: FontWeight.bold, color: AppColors.textPrimary),
                      ),
                      Text(
                        'GH₵ ${cart.grandTotal.toStringAsFixed(2)}',
                        style: const TextStyle(
                          fontSize: 22,
                          fontWeight: FontWeight.bold,
                          color: AppColors.primary,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            // Place Order Button
            CustomGradientButton(
              text: 'Place Order • GH₵ ${cart.grandTotal.toStringAsFixed(2)}',
              isLoading: _isSubmitting,
              onPressed: _submitOrder,
            ),
            const SizedBox(height: 24),
          ],
        ),
      ),
    );
  }

  Widget _buildProductCard({
    required String title,
    required String breakdown,
    required double unitPrice,
    required String priceLabel,
    required String badgeLabel,
    required IconData iconData,
    required int quantity,
    required double subtotal,
    required VoidCallback onDecrement,
    required VoidCallback onIncrement,
  }) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(
          color: quantity > 0 ? AppColors.primary : Colors.grey.shade200,
          width: quantity > 0 ? 1.5 : 1.0,
        ),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.03),
            blurRadius: 8,
            offset: const Offset(0, 3),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Row(
                children: [
                  Container(
                    padding: const EdgeInsets.all(10),
                    decoration: BoxDecoration(
                      color: const Color(0xFFE8F4FD),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Icon(iconData, color: AppColors.primary, size: 26),
                  ),
                  const SizedBox(width: 12),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(title, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                      Text(breakdown, style: const TextStyle(color: AppColors.textSecondary, fontSize: 12)),
                    ],
                  ),
                ],
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: AppColors.accent.withOpacity(0.15),
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Text(
                  badgeLabel,
                  style: const TextStyle(
                    color: Color(0xFFB45309),
                    fontWeight: FontWeight.bold,
                    fontSize: 10,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 14),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'GH₵ ${unitPrice.toStringAsFixed(2)}',
                    style: const TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
                      color: AppColors.primary,
                    ),
                  ),
                  Text(priceLabel, style: const TextStyle(color: Colors.grey, fontSize: 11)),
                ],
              ),

              // Quantity Selector
              Container(
                decoration: BoxDecoration(
                  color: AppColors.background,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: Colors.grey.shade300),
                ),
                child: Row(
                  children: [
                    IconButton(
                      icon: const Icon(Icons.remove),
                      iconSize: 18,
                      color: AppColors.primary,
                      onPressed: quantity > 0 ? onDecrement : null,
                    ),
                    Container(
                      constraints: const BoxConstraints(minWidth: 28),
                      child: Text(
                        '$quantity',
                        textAlign: TextAlign.center,
                        style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                      ),
                    ),
                    IconButton(
                      icon: const Icon(Icons.add),
                      iconSize: 18,
                      color: AppColors.primary,
                      onPressed: onIncrement,
                    ),
                  ],
                ),
              ),
            ],
          ),
          if (quantity > 0) ...[
            const Divider(height: 20),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text('Subtotal:', style: TextStyle(fontSize: 12, color: AppColors.textSecondary)),
                Text(
                  'GH₵ ${subtotal.toStringAsFixed(2)}',
                  style: const TextStyle(fontWeight: FontWeight.bold, color: AppColors.textPrimary),
                ),
              ],
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildSummaryRow(String label, String value, {bool isGreen = false}) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 6.0),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: TextStyle(fontSize: 13, color: isGreen ? Colors.green : AppColors.textSecondary)),
          Text(
            value,
            style: TextStyle(
              fontSize: 13,
              fontWeight: FontWeight.w600,
              color: isGreen ? Colors.green : AppColors.textPrimary,
            ),
          ),
        ],
      ),
    );
  }
}
