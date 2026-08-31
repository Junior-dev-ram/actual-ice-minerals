import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:provider/provider.dart';
import 'package:actual_ice_mobile_customer/config/constants.dart';
import 'package:actual_ice_mobile_customer/providers/loyalty_provider.dart';

class ReferralScreen extends StatelessWidget {
  const ReferralScreen({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final loyalty = Provider.of<LoyaltyProvider>(context);

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: const Text('Refer & Earn'),
        backgroundColor: AppColors.primary,
        elevation: 0,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Referral Hero Card
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(22),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [AppColors.primary, Color(0xFF1E3A8A), Color(0xFFB45309)],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                borderRadius: BorderRadius.circular(20),
                boxShadow: [
                  BoxShadow(color: AppColors.primary.withOpacity(0.3), blurRadius: 14, offset: const Offset(0, 6)),
                ],
              ),
              child: Column(
                children: [
                  const Icon(Icons.card_giftcard, color: AppColors.accent, size: 48),
                  const SizedBox(height: 12),
                  const Text(
                    'Invite Friends in Takoradi\nEarn Free Water & Points!',
                    textAlign: TextAlign.center,
                    style: TextStyle(color: Colors.white, fontSize: 20, fontWeight: FontWeight.bold, height: 1.3),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Give your friends 20% off their first order. You receive 100 reward points + free sachet water!',
                    textAlign: TextAlign.center,
                    style: TextStyle(color: Colors.white.withOpacity(0.85), fontSize: 13),
                  ),
                  const SizedBox(height: 20),

                  // Copyable Code Box
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(14),
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          loyalty.referralCode,
                          style: const TextStyle(
                            fontSize: 20,
                            fontWeight: FontWeight.bold,
                            letterSpacing: 2.0,
                            color: AppColors.primary,
                          ),
                        ),
                        ElevatedButton.icon(
                          onPressed: () {
                            Clipboard.setData(ClipboardData(text: loyalty.referralCode));
                            ScaffoldMessenger.of(context).showSnackBar(
                              SnackBar(content: Text('Referral code "${loyalty.referralCode}" copied!')),
                            );
                          },
                          icon: const Icon(Icons.copy, size: 16),
                          label: const Text('Copy'),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: AppColors.accent,
                            foregroundColor: Colors.white,
                            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            // Share Channels (WhatsApp, SMS, Facebook)
            const Text('Share With Friends', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
            const SizedBox(height: 12),
            Row(
              children: [
                _buildShareButton(
                  icon: Icons.chat,
                  label: 'WhatsApp',
                  color: const Color(0xFF25D366),
                  onTap: () {
                    Clipboard.setData(const ClipboardData(text: 'Order pure water in Takoradi with Actual Man Water! Use my code ACTUAL20 for a discount.'));
                    ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('WhatsApp message copied!')));
                  },
                ),
                const SizedBox(width: 10),
                _buildShareButton(
                  icon: Icons.sms,
                  label: 'SMS',
                  color: const Color(0xFF3B82F6),
                  onTap: () {
                    Clipboard.setData(const ClipboardData(text: 'Actual Man Water Kwesimintsim code: ACTUAL20'));
                    ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('SMS text copied!')));
                  },
                ),
                const SizedBox(width: 10),
                _buildShareButton(
                  icon: Icons.share,
                  label: 'More',
                  color: const Color(0xFF8B5CF6),
                  onTap: () {
                    Clipboard.setData(ClipboardData(text: loyalty.referralCode));
                    ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Invite link copied!')));
                  },
                ),
              ],
            ),
            const SizedBox(height: 24),

            // Stats Card
            Container(
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: Colors.grey.shade200),
              ),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('FRIENDS REFERRED', style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.grey)),
                        const SizedBox(height: 4),
                        Text('${loyalty.referralsCount}', style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold, color: AppColors.primary)),
                      ],
                    ),
                  ),
                  const VerticalDivider(),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('POINTS EARNED', style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.grey)),
                        const SizedBox(height: 4),
                        Text('${loyalty.pointsEarnedFromReferrals} pts', style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold, color: AppColors.accent)),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            // How It Works (3 Steps)
            const Text('How It Works', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
            const SizedBox(height: 12),
            _buildStepRow(1, 'Share your code', 'Send code ACTUAL20 to family & friends in Takoradi.'),
            _buildStepRow(2, 'They place an order', 'They receive 20% discount on sachet bags or refills.'),
            _buildStepRow(3, 'You get rewarded', 'You receive 100 loyalty points + free dispenser filling!'),
            const SizedBox(height: 24),

            // Leaderboard
            const Text('Top Referrers This Month', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
            const SizedBox(height: 12),
            Container(
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: Colors.grey.shade200),
              ),
              child: Column(
                children: [
                  _buildLeaderboardTile('🥇 Kwame A.', 'Kwesimintsim', '14 Referrals (1,400 pts)'),
                  const Divider(height: 1),
                  _buildLeaderboardTile('🥈 Aba M.', 'Airport Ridge', '9 Referrals (900 pts)'),
                  const Divider(height: 1),
                  _buildLeaderboardTile('🥉 Kojo B.', 'Market Circle', '6 Referrals (600 pts)'),
                ],
              ),
            ),
            const SizedBox(height: 24),
          ],
        ),
      ),
    );
  }

  Widget _buildShareButton({
    required IconData icon,
    required String label,
    required Color color,
    required VoidCallback onTap,
  }) {
    return Expanded(
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(12),
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 12),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: Colors.grey.shade200),
          ),
          child: Column(
            children: [
              Icon(icon, color: color, size: 24),
              const SizedBox(height: 4),
              Text(label, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildStepRow(int number, String title, String desc) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12.0),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          CircleAvatar(
            radius: 12,
            backgroundColor: AppColors.primary,
            child: Text('$number', style: const TextStyle(fontSize: 11, color: Colors.white, fontWeight: FontWeight.bold)),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                Text(desc, style: const TextStyle(color: AppColors.textSecondary, fontSize: 12)),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildLeaderboardTile(String name, String area, String score) {
    return ListTile(
      title: Text(name, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
      subtitle: Text(area, style: const TextStyle(color: AppColors.textSecondary, fontSize: 12)),
      trailing: Text(score, style: const TextStyle(color: AppColors.primary, fontWeight: FontWeight.bold, fontSize: 12)),
    );
  }
}
