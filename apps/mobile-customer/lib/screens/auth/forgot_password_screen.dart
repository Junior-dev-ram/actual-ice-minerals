import 'package:flutter/material.dart';
import 'package:actual_ice_mobile_customer/config/constants.dart';
import 'package:actual_ice_mobile_customer/widgets/custom_button.dart';
import 'package:actual_ice_mobile_customer/widgets/custom_text_field.dart';

class ForgotPasswordScreen extends StatefulWidget {
  const ForgotPasswordScreen({Key? key}) : super(key: key);

  @override
  State<ForgotPasswordScreen> createState() => _ForgotPasswordScreenState();
}

class _ForgotPasswordScreenState extends State<ForgotPasswordScreen> {
  final _formKey = GlobalKey<FormState>();
  String _identifier = '';
  int _step = 1; // 1: request, 2: verify & reset
  bool _isLoading = false;

  void _requestReset() async {
    if (!_formKey.currentState!.validate()) return;
    _formKey.currentState!.save();
    setState(() => _isLoading = true);
    await Future.delayed(const Duration(milliseconds: 700));
    setState(() {
      _isLoading = false;
      _step = 2;
    });
  }

  void _submitNewPassword() async {
    if (!_formKey.currentState!.validate()) return;
    _formKey.currentState!.save();
    setState(() => _isLoading = true);
    await Future.delayed(const Duration(milliseconds: 700));
    setState(() => _isLoading = false);

    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Password updated successfully! Please sign in.')),
      );
      Navigator.pop(context);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: const Text('Reset Password'),
        backgroundColor: AppColors.primary,
        elevation: 0,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24.0),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const SizedBox(height: 16),
              Center(
                child: Container(
                  width: 80,
                  height: 80,
                  decoration: BoxDecoration(
                    color: AppColors.primary.withOpacity(0.1),
                    shape: BoxShape.circle,
                  ),
                  child: const Icon(Icons.lock_reset, size: 44, color: AppColors.primary),
                ),
              ),
              const SizedBox(height: 20),
              Text(
                _step == 1 ? 'Forgot Your Password?' : 'Create New Password',
                textAlign: TextAlign.center,
                style: const TextStyle(
                  fontSize: 22,
                  fontWeight: FontWeight.bold,
                  color: AppColors.textPrimary,
                ),
              ),
              const SizedBox(height: 8),
              Text(
                _step == 1
                    ? 'Enter your registered email or phone number in Takoradi to receive a recovery OTP.'
                    : 'Enter the 6-digit OTP sent to $_identifier and your new password.',
                textAlign: TextAlign.center,
                style: const TextStyle(color: AppColors.textSecondary, fontSize: 13, height: 1.4),
              ),
              const SizedBox(height: 28),

              if (_step == 1) ...[
                CustomInputField(
                  label: 'Email or Phone',
                  hint: 'e.g. kwame@gmail.com or 0244927765',
                  prefixIcon: Icons.email_outlined,
                  validator: (v) => v != null && v.isNotEmpty ? null : 'Please enter your email or phone',
                  onSaved: (v) => _identifier = v ?? '',
                ),
                const SizedBox(height: 24),
                CustomGradientButton(
                  text: 'Send Recovery Code',
                  isLoading: _isLoading,
                  onPressed: _requestReset,
                ),
              ] else ...[
                CustomInputField(
                  label: '6-Digit Verification Code',
                  hint: '123456',
                  prefixIcon: Icons.security,
                  keyboardType: TextInputType.number,
                  validator: (v) => v != null && v.length == 6 ? null : 'Enter 6-digit code',
                  onSaved: (v) => _otp = v ?? '',
                ),
                const SizedBox(height: 14),
                CustomInputField(
                  label: 'New Password',
                  hint: 'Minimum 6 characters',
                  prefixIcon: Icons.lock_outline,
                  obscureText: true,
                  validator: (v) => v != null && v.length >= 6 ? null : 'Must be 6+ chars',
                  onSaved: (v) => _newPassword = v ?? '',
                ),
                const SizedBox(height: 24),
                CustomGradientButton(
                  text: 'Save New Password & Sign In',
                  isLoading: _isLoading,
                  onPressed: _submitNewPassword,
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
