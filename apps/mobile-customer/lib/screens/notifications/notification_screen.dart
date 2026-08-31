import 'package:flutter/material.dart';
import 'package:actual_ice_mobile_customer/config/constants.dart';
import 'package:actual_ice_mobile_customer/models/notification_model.dart';

class NotificationScreen extends StatefulWidget {
  const NotificationScreen({Key? key}) : super(key: key);

  @override
  State<NotificationScreen> createState() => _NotificationScreenState();
}

class _NotificationScreenState extends State<NotificationScreen> {
  final List<NotificationItem> _notifications = [
    NotificationItem(
      id: 'n1',
      title: 'Driver is Out for Delivery! 🚚',
      message: 'Driver Kofi Mensah is 8 minutes away with your sachet water and dispenser filling.',
      timestamp: DateTime.now().subtract(const Duration(minutes: 15)),
      type: NotificationType.order,
      isRead: false,
    ),
    NotificationItem(
      id: 'n2',
      title: '+50 Loyalty Points Received ⭐',
      message: 'You earned 50 reward points from your recent Kwesimintsim order.',
      timestamp: DateTime.now().subtract(const Duration(hours: 3)),
      type: NotificationType.loyalty,
      isRead: false,
    ),
    NotificationItem(
      id: 'n3',
      title: 'Weekend Sachet Promo 🎉',
      message: 'Buy 10 bags of sachet water and get 1 free bag delivered across Takoradi!',
      timestamp: DateTime.now().subtract(const Duration(days: 1)),
      type: NotificationType.promo,
      isRead: true,
    ),
    NotificationItem(
      id: 'n4',
      title: 'Welcome to Actual Man Water 💧',
      message: 'Your account is verified! Enjoy fresh pure mineral water delivered to your gate.',
      timestamp: DateTime.now().subtract(const Duration(days: 3)),
      type: NotificationType.system,
      isRead: true,
    ),
  ];

  void _markAllRead() {
    setState(() {
      for (var n in _notifications) {
        n.isRead = true;
      }
    });
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('All notifications marked as read.')),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: const Text('Notifications'),
        backgroundColor: AppColors.primary,
        elevation: 0,
        actions: [
          TextButton(
            onPressed: _markAllRead,
            child: const Text('Mark all as read', style: TextStyle(color: Colors.white, fontSize: 12)),
          ),
        ],
      ),
      body: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: _notifications.length,
        itemBuilder: (context, index) {
          final item = _notifications[index];
          return Container(
            margin: const EdgeInsets.only(bottom: 12),
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: item.isRead ? Colors.white : const Color(0xFFF0F7FF),
              borderRadius: BorderRadius.circular(16),
              border: Border.all(
                color: item.isRead ? Colors.grey.shade200 : AppColors.primary.withOpacity(0.3),
              ),
              boxShadow: [
                BoxShadow(color: Colors.black.withOpacity(0.02), blurRadius: 6, offset: const Offset(0, 2)),
              ],
            ),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: _getColor(item.type).withOpacity(0.12),
                    shape: BoxShape.circle,
                  ),
                  child: Icon(_getIcon(item.type), color: _getColor(item.type), size: 20),
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Expanded(
                            child: Text(
                              item.title,
                              style: TextStyle(
                                fontWeight: item.isRead ? FontWeight.w600 : FontWeight.bold,
                                fontSize: 14,
                                color: AppColors.textPrimary,
                              ),
                            ),
                          ),
                          if (!item.isRead)
                            Container(
                              width: 8,
                              height: 8,
                              decoration: const BoxDecoration(
                                color: AppColors.primary,
                                shape: BoxShape.circle,
                              ),
                            ),
                        ],
                      ),
                      const SizedBox(height: 4),
                      Text(
                        item.message,
                        style: const TextStyle(fontSize: 12, color: AppColors.textSecondary, height: 1.4),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        item.timeAgo,
                        style: const TextStyle(fontSize: 10, color: Colors.grey, fontWeight: FontWeight.w500),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          );
        },
      ),
    );
  }

  IconData _getIcon(NotificationType type) {
    switch (type) {
      case NotificationType.order:
        return Icons.local_shipping;
      case NotificationType.promo:
        return Icons.local_offer;
      case NotificationType.loyalty:
        return Icons.stars;
      case NotificationType.system:
        return Icons.info_outline;
    }
  }

  Color _getColor(NotificationType type) {
    switch (type) {
      case NotificationType.order:
        return AppColors.primary;
      case NotificationType.promo:
        return AppColors.accent;
      case NotificationType.loyalty:
        return Colors.green;
      case NotificationType.system:
        return Colors.deepPurple;
    }
  }
}
