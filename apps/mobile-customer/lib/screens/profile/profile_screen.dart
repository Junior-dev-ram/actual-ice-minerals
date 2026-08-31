import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:actual_ice_mobile_customer/config/constants.dart';
import 'package:actual_ice_mobile_customer/providers/auth_provider.dart';
import 'package:actual_ice_mobile_customer/providers/chat_provider.dart';

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final auth = Provider.of<AuthProvider>(context);
    final chat = Provider.of<ChatProvider>(context);

    final userName = auth.user?.fullName ?? 'Actual Customer';
    final userEmail = auth.user?.email ?? 'actualice3323@gmail.com';
    final userPhone = auth.user?.phone ?? '0244927765';

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: const Text('My Profile & Settings'),
        backgroundColor: AppColors.primary,
        elevation: 0,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          children: [
            // User Card
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(20),
                boxShadow: [
                  BoxShadow(color: Colors.black.withOpacity(0.04), blurRadius: 10, offset: const Offset(0, 4)),
                ],
              ),
              child: Row(
                children: [
                  CircleAvatar(
                    radius: 34,
                    backgroundColor: AppColors.primary,
                    child: Text(
                      userName.isNotEmpty ? userName[0].toUpperCase() : 'A',
                      style: const TextStyle(fontSize: 28, color: Colors.white, fontWeight: FontWeight.bold),
                    ),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(userName, style: const TextStyle(fontSize: 17, fontWeight: FontWeight.bold)),
                        const SizedBox(height: 3),
                        Text(userEmail, style: const TextStyle(color: AppColors.textSecondary, fontSize: 12)),
                        const SizedBox(height: 2),
                        Text(userPhone, style: const TextStyle(color: AppColors.primary, fontSize: 12, fontWeight: FontWeight.w600)),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 20),

            // Settings Group 1
            _buildSettingsGroup([
              _buildSettingTile(
                icon: Icons.location_on_outlined,
                title: 'Saved Delivery Addresses',
                subtitle: 'Kwesimintsim, Airport Ridge, Takoradi',
                onTap: () {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Default: Kwesimintsim Highways, Takoradi')),
                  );
                },
              ),
              _buildSettingTile(
                icon: Icons.account_balance_wallet_outlined,
                title: 'Ghana Mobile Money Accounts',
                subtitle: 'MTN MoMo: 0244927765',
                onTap: () {},
              ),
              _buildSettingTile(
                icon: Icons.translate,
                title: 'Language (English / Twi)',
                subtitle: chat.language == 'TWI' ? 'Twi (Ghana 🇬🇭)' : 'English (UK 🇬🇧)',
                trailing: Switch(
                  value: chat.language == 'TWI',
                  activeColor: AppColors.accent,
                  onChanged: (val) {
                    chat.toggleLanguage(val ? 'TWI' : 'EN');
                  },
                ),
                onTap: () {
                  chat.toggleLanguage(chat.language == 'TWI' ? 'EN' : 'TWI');
                },
              ),
            ]),
            const SizedBox(height: 16),

            // Settings Group 2
            _buildSettingsGroup([
              _buildSettingTile(
                icon: Icons.card_giftcard,
                title: 'Refer & Earn (ACTUAL20)',
                subtitle: 'Share code with friends for rewards',
                onTap: () => Navigator.pushNamed(context, '/referral'),
              ),
              _buildSettingTile(
                icon: Icons.support_agent,
                title: 'Customer Care & AI Chatbot',
                subtitle: 'Instant support 24/7',
                onTap: () => Navigator.pushNamed(context, '/chat'),
              ),
              _buildSettingTile(
                icon: Icons.description_outlined,
                title: 'Water Quality & FDA Ghana Cert',
                subtitle: '100% Certified Pure Mineral Water',
                onTap: () {
                  showDialog(
                    context: context,
                    builder: (ctx) => AlertDialog(
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                      title: const Text('FDA Ghana Certification'),
                      content: const Text(
                        'Actual Man Water Company undergoes multi-stage filtration, reverse osmosis, and UV sanitation.\npH Level: 7.4 - 7.6\nLocation: Kwesimintsim Highways, Takoradi.',
                      ),
                      actions: [
                        TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('OK')),
                      ],
                    ),
                  );
                },
              ),
            ]),
            const SizedBox(height: 24),

            // Logout Button
            ElevatedButton.icon(
              onPressed: () {
                showDialog(
                  context: context,
                  builder: (ctx) => AlertDialog(
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                    title: const Text('Sign Out'),
                    content: const Text('Are you sure you want to sign out of Actual Man Water?'),
                    actions: [
                      TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
                      ElevatedButton(
                        onPressed: () async {
                          Navigator.pop(ctx);
                          await auth.logout();
                          if (context.mounted) {
                            Navigator.pushNamedAndRemoveUntil(context, '/signin', (route) => false);
                          }
                        },
                        style: ElevatedButton.styleFrom(backgroundColor: AppColors.error),
                        child: const Text('Sign Out', style: TextStyle(color: Colors.white)),
                      ),
                    ],
                  ),
                );
              },
              icon: const Icon(Icons.logout, color: Colors.white, size: 18),
              label: const Text('Sign Out', style: TextStyle(fontWeight: FontWeight.bold)),
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.error,
                foregroundColor: Colors.white,
                minimumSize: const Size(double.infinity, 50),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
              ),
            ),
            const SizedBox(height: 24),
          ],
        ),
      ),
    );
  }

  Widget _buildSettingsGroup(List<Widget> children) {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: Colors.grey.shade200),
      ),
      child: Column(
        children: children,
      ),
    );
  }

  Widget _buildSettingTile({
    required IconData icon,
    required String title,
    required String subtitle,
    Widget? trailing,
    required VoidCallback onTap,
  }) {
    return ListTile(
      leading: Container(
        padding: const EdgeInsets.all(8),
        decoration: BoxDecoration(
          color: AppColors.primary.withOpacity(0.08),
          borderRadius: BorderRadius.circular(10),
        ),
        child: Icon(icon, color: AppColors.primary, size: 20),
      ),
      title: Text(title, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14)),
      subtitle: Text(subtitle, style: const TextStyle(fontSize: 12, color: AppColors.textSecondary)),
      trailing: trailing ?? const Icon(Icons.chevron_right, size: 18, color: Colors.grey),
      onTap: onTap,
    );
  }
}
