import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:actual_ice_mobile_customer/config/constants.dart';
import 'package:actual_ice_mobile_customer/providers/auth_provider.dart';
import 'package:actual_ice_mobile_customer/providers/loyalty_provider.dart';
import 'package:actual_ice_mobile_customer/providers/order_provider.dart';
import 'package:actual_ice_mobile_customer/widgets/loyalty_card.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({Key? key}) : super(key: key);

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  int _promoIndex = 0;

  final List<Map<String, String>> _promos = [
    {
      'tag': 'SPECIAL TAKORADI OFFER',
      'title': 'Buy 10 Bags, Get 1 Free!',
      'desc': 'Wholesale sachet water promotion for homes, shops, and offices in Kwesimintsim & Takoradi.',
      'code': 'Use code ACTUAL20',
    },
    {
      'tag': 'DISPENSER SPECIAL',
      'title': 'Free Dispenser Bottle Sanitation',
      'desc': 'Enjoy complimentary antibacterial bottle wash when you refill 3 or more 5-gallon bottles.',
      'code': 'Auto-applied at gate',
    },
    {
      'tag': 'REFERRAL BONUS',
      'title': 'Earn GH₵ 10 for Every Friend',
      'desc': 'Share your ACTUAL20 invite code with family & neighbors in Western Region.',
      'code': 'Invite & Earn Points',
    },
  ];

  @override
  Widget build(BuildContext context) {
    final auth = Provider.of<AuthProvider>(context);
    final loyalty = Provider.of<LoyaltyProvider>(context);
    final orderProv = Provider.of<OrderProvider>(context);
    final activeOrder = orderProv.currentActiveOrder;

    final userName = auth.user?.fullName ?? 'Kwame';
    final userInitial = userName.isNotEmpty ? userName[0].toUpperCase() : 'A';

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.primary,
        elevation: 0,
        title: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(6),
              decoration: BoxDecoration(
                color: Colors.white.withOpacity(0.2),
                shape: BoxShape.circle,
              ),
              child: const Icon(Icons.water_drop, color: Colors.white, size: 20),
            ),
            const SizedBox(width: 10),
            const Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Actual Man Water',
                  style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
                ),
                Text(
                  'Kwesimintsim, Takoradi',
                  style: TextStyle(fontSize: 11, color: Colors.white70),
                ),
              ],
            ),
          ],
        ),
        actions: [
          // AI Chat Button
          IconButton(
            icon: const Icon(Icons.smart_toy_outlined, color: Colors.white),
            tooltip: 'AI Support Chat',
            onPressed: () => Navigator.pushNamed(context, '/chat'),
          ),
          // Notification Bell with Badge
          Stack(
            alignment: Alignment.center,
            children: [
              IconButton(
                icon: const Icon(Icons.notifications_outlined, color: Colors.white),
                tooltip: 'Notifications',
                onPressed: () => Navigator.pushNamed(context, '/notifications'),
              ),
              Positioned(
                top: 10,
                right: 10,
                child: Container(
                  width: 9,
                  height: 9,
                  decoration: const BoxDecoration(
                    color: AppColors.error,
                    shape: BoxShape.circle,
                  ),
                ),
              ),
            ],
          ),
          // Profile Avatar
          Padding(
            padding: const EdgeInsets.only(right: 16.0, left: 4.0),
            child: GestureDetector(
              onTap: () => Navigator.pushNamed(context, '/profile'),
              child: CircleAvatar(
                radius: 17,
                backgroundColor: AppColors.accent,
                child: Text(
                  userInitial,
                  style: const TextStyle(
                    color: Colors.white,
                    fontWeight: FontWeight.bold,
                    fontSize: 14,
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Greeting
            Text(
              'Good Day, $userName 👋',
              style: const TextStyle(
                fontSize: 22,
                fontWeight: FontWeight.bold,
                color: AppColors.textPrimary,
              ),
            ),
            const SizedBox(height: 4),
            const Text(
              'What would you like to order today?',
              style: TextStyle(color: AppColors.textSecondary, fontSize: 14),
            ),
            const SizedBox(height: 20),

            // Loyalty Card Widget (1,250 Points)
            LoyaltyCardWidget(
              points: loyalty.points,
              onRedeem: () => Navigator.pushNamed(context, '/referral'),
            ),
            const SizedBox(height: 24),

            // Active Order Status Card (If active)
            if (activeOrder != null) ...[
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(18),
                  border: Border.all(color: AppColors.primary.withOpacity(0.15)),
                  boxShadow: [
                    BoxShadow(
                      color: AppColors.primary.withOpacity(0.06),
                      blurRadius: 10,
                      offset: const Offset(0, 4),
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
                              padding: const EdgeInsets.all(6),
                              decoration: BoxDecoration(
                                color: Colors.green.shade50,
                                shape: BoxShape.circle,
                              ),
                              child: const Icon(Icons.local_shipping, color: Colors.green, size: 18),
                            ),
                            const SizedBox(width: 8),
                            Text(
                              'Order ${activeOrder.orderNumber}',
                              style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
                            ),
                          ],
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                          decoration: BoxDecoration(
                            color: const Color(0xFFE8F4FD),
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: Text(
                            activeOrder.statusDisplay,
                            style: const TextStyle(
                              color: AppColors.primary,
                              fontWeight: FontWeight.bold,
                              fontSize: 11,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    Text(
                      'Driver: ${activeOrder.driverName} • ETA: ${activeOrder.etaMinutes}',
                      style: const TextStyle(fontSize: 13, color: AppColors.textSecondary),
                    ),
                    const SizedBox(height: 14),
                    Row(
                      children: [
                        Expanded(
                          child: OutlinedButton.icon(
                            onPressed: () => Navigator.pushNamed(
                              context,
                              '/tracking',
                              arguments: activeOrder.id,
                            ),
                            icon: const Icon(Icons.location_searching, size: 16),
                            label: const Text('Track Driver Live'),
                            style: OutlinedButton.styleFrom(
                              foregroundColor: AppColors.primary,
                              side: const BorderSide(color: AppColors.primary),
                              padding: const EdgeInsets.symmetric(vertical: 10),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 24),
            ],

            // Quick Actions 2x2 Grid
            const Text(
              'Quick Actions',
              style: TextStyle(
                fontSize: 17,
                fontWeight: FontWeight.bold,
                color: AppColors.textPrimary,
              ),
            ),
            const SizedBox(height: 12),

            Row(
              children: [
                _buildActionTile(
                  icon: Icons.add_shopping_cart,
                  title: 'Order Now',
                  subtitle: 'Sachet & Dispenser',
                  color: AppColors.primary,
                  onTap: () => Navigator.pushNamed(context, '/place-order'),
                ),
                const SizedBox(width: 14),
                _buildActionTile(
                  icon: Icons.map_outlined,
                  title: 'Track Order',
                  subtitle: 'Live GPS Map',
                  color: const Color(0xFF10B981),
                  onTap: () => Navigator.pushNamed(context, '/tracking'),
                ),
              ],
            ),
            const SizedBox(height: 14),
            Row(
              children: [
                _buildActionTile(
                  icon: Icons.history,
                  title: 'Order History',
                  subtitle: 'Past Deliveries',
                  color: const Color(0xFF8B5CF6),
                  onTap: () => Navigator.pushNamed(context, '/orders'),
                ),
                const SizedBox(width: 14),
                _buildActionTile(
                  icon: Icons.card_giftcard,
                  title: 'Refer & Earn',
                  subtitle: 'Code: ACTUAL20',
                  color: const Color(0xFFF59E0B),
                  onTap: () => Navigator.pushNamed(context, '/referral'),
                ),
              ],
            ),
            const SizedBox(height: 28),

            // Promotional Carousel Banner
            const Text(
              'Takoradi Offers & Promotions',
              style: TextStyle(
                fontSize: 17,
                fontWeight: FontWeight.bold,
                color: AppColors.textPrimary,
              ),
            ),
            const SizedBox(height: 12),

            SizedBox(
              height: 150,
              child: PageView.builder(
                itemCount: _promos.length,
                onPageChanged: (idx) => setState(() => _promoIndex = idx),
                itemBuilder: (context, index) {
                  final promo = _promos[index];
                  return Container(
                    margin: const EdgeInsets.only(right: 6),
                    padding: const EdgeInsets.all(18),
                    decoration: BoxDecoration(
                      gradient: LinearGradient(
                        colors: index == 0
                            ? [const Color(0xFF0F172A), const Color(0xFF1E293B)]
                            : (index == 1
                                ? [const Color(0xFF065F46), const Color(0xFF047857)]
                                : [const Color(0xFF78350F), const Color(0xFF92400E)]),
                        begin: Alignment.topLeft,
                        end: Alignment.bottomRight,
                      ),
                      borderRadius: BorderRadius.circular(18),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          promo['tag']!,
                          style: const TextStyle(
                            color: AppColors.accent,
                            fontWeight: FontWeight.bold,
                            fontSize: 10,
                            letterSpacing: 1.1,
                          ),
                        ),
                        Text(
                          promo['title']!,
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 17,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        Text(
                          promo['desc']!,
                          style: TextStyle(color: Colors.white.withOpacity(0.8), fontSize: 12),
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                        ),
                        Text(
                          promo['code']!,
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 11,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ],
                    ),
                  );
                },
              ),
            ),
            const SizedBox(height: 10),

            // Carousel dots
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: List.generate(_promos.length, (idx) {
                return Container(
                  margin: const EdgeInsets.symmetric(horizontal: 3),
                  width: _promoIndex == idx ? 16 : 6,
                  height: 6,
                  decoration: BoxDecoration(
                    color: _promoIndex == idx ? AppColors.primary : Colors.grey.shade300,
                    borderRadius: BorderRadius.circular(3),
                  ),
                );
              }),
            ),
            const SizedBox(height: 24),
          ],
        ),
      ),
      bottomNavigationBar: Container(
        decoration: BoxDecoration(
          color: Colors.white,
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.04),
              blurRadius: 10,
              offset: const Offset(0, -2),
            ),
          ],
        ),
        child: SafeArea(
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceAround,
              children: [
                _buildNavItem(Icons.home, 'Home', true, () {}),
                _buildNavItem(Icons.add_shopping_cart, 'Order', false, () {
                  Navigator.pushNamed(context, '/place-order');
                }),
                _buildNavItem(Icons.receipt_long_outlined, 'History', false, () {
                  Navigator.pushNamed(context, '/orders');
                }),
                _buildNavItem(Icons.smart_toy_outlined, 'AI Care', false, () {
                  Navigator.pushNamed(context, '/chat');
                }),
                _buildNavItem(Icons.person_outline, 'Profile', false, () {
                  Navigator.pushNamed(context, '/profile');
                }),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildNavItem(IconData icon, String label, bool isSelected, VoidCallback onTap) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(12),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(icon, color: isSelected ? AppColors.primary : Colors.grey.shade500, size: 22),
            const SizedBox(height: 2),
            Text(
              label,
              style: TextStyle(
                color: isSelected ? AppColors.primary : Colors.grey.shade500,
                fontSize: 11,
                fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildActionTile({
    required IconData icon,
    required String title,
    required String subtitle,
    required Color color,
    required VoidCallback onTap,
  }) {
    return Expanded(
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(16),
        child: Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(16),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withOpacity(0.03),
                blurRadius: 8,
                offset: const Offset(0, 3),
              ),
            ],
            border: Border.all(color: Colors.grey.shade200),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: color.withOpacity(0.12),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Icon(icon, color: color, size: 24),
              ),
              const SizedBox(height: 12),
              Text(
                title,
                style: const TextStyle(
                  fontWeight: FontWeight.bold,
                  fontSize: 14,
                  color: AppColors.textPrimary,
                ),
              ),
              const SizedBox(height: 2),
              Text(
                subtitle,
                style: const TextStyle(fontSize: 11, color: AppColors.textSecondary),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
