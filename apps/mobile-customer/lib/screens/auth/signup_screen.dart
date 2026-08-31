import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:actual_ice_mobile_customer/config/constants.dart';
import 'package:actual_ice_mobile_customer/providers/auth_provider.dart';
import 'package:actual_ice_mobile_customer/widgets/custom_button.dart';
import 'package:actual_ice_mobile_customer/widgets/custom_text_field.dart';

class SignUpScreen extends StatefulWidget {
  const SignUpScreen({Key? key}) : super(key: key);

  @override
  State<SignUpScreen> createState() => _SignUpScreenState();
}

class _SignUpScreenState extends State<SignUpScreen> {
  final _formKey = GlobalKey<FormState>();
  String _fullName = '';
  String _email = '';
  String _phone = '';
  String _password = '';
  bool _obscurePassword = true;
  bool _obscureConfirmPassword = true;
  bool _agreeToTerms = true;
  bool _isLoading = false;

  int _calculateStrength(String pass) {
    if (pass.isEmpty) return 0;
    var strength = 0;
    if (pass.length >= 6) strength++;
    if (pass.length >= 8) strength++;
    if (RegExp(r'[0-9]').hasMatch(pass)) strength++;
    if (RegExp(r'[!@#\$%^&*]').hasMatch(pass)) strength++;
    return strength;
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    if (!_agreeToTerms) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please accept the Terms & Conditions to proceed.')),
      );
      return;
    }
    _formKey.currentState!.save();
    setState(() => _isLoading = true);

    try {
      final phoneWithPrefix = _phone.startsWith('+233')
          ? _phone
          : '+233 ${_phone.replaceFirst(RegExp(r'^0'), '')}';

      await Provider.of<AuthProvider>(context, listen: false).signup(
        fullName: _fullName.trim(),
        email: _email.trim().toLowerCase(),
        phone: phoneWithPrefix.trim(),
        password: _password,
      );

      if (mounted) {
        Navigator.pushNamed(context, '/verify-email', arguments: _email.trim().toLowerCase());
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Signup failed: ${e.toString()}')),
        );
      }
    }
    if (mounted) setState(() => _isLoading = false);
  }

  @override
  Widget build(BuildContext context) {
    final strength = _calculateStrength(_password);

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: const Text('Create Account'),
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
              Row(
                children: [
                  Container(
                    width: 52,
                    height: 52,
                    decoration: BoxDecoration(
                      color: AppColors.primary.withOpacity(0.1),
                      borderRadius: BorderRadius.circular(14),
                    ),
                    child: const Icon(Icons.water_drop, color: AppColors.primary, size: 30),
                  ),
                  const SizedBox(width: 14),
                  const Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Actual Man Water',
                          style: TextStyle(
                            fontSize: 20,
                            fontWeight: FontWeight.bold,
                            color: AppColors.textPrimary,
                          ),
                        ),
                        Text(
                          'Kwesimintsim, Takoradi',
                          style: TextStyle(color: AppColors.textSecondary, fontSize: 12),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 24),

              // Full Name
              CustomInputField(
                label: 'Full Name',
                hint: 'e.g. Kwame Mensah',
                prefixIcon: Icons.person_outline,
                textCapitalization: TextCapitalization.words,
                validator: (v) => v != null && v.trim().isNotEmpty ? null : 'Please enter your name',
                onSaved: (v) => _fullName = v ?? '',
              ),
              const SizedBox(height: 14),

              // Email Address
              CustomInputField(
                label: 'Email Address (Required for Verification)',
                hint: 'kwame@gmail.com',
                prefixIcon: Icons.email_outlined,
                keyboardType: TextInputType.emailAddress,
                validator: (v) => v != null && v.contains('@') && v.contains('.')
                    ? null
                    : 'Enter a valid email for verification',
                onSaved: (v) => _email = v ?? '',
              ),
              const SizedBox(height: 14),

              // Phone Number with Ghana Flag
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Phone Number (for OTP & Delivery)',
                    style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: AppColors.textPrimary),
                  ),
                  const SizedBox(height: 6),
                  TextFormField(
                    keyboardType: TextInputType.phone,
                    decoration: InputDecoration(
                      hintText: '024 123 4567',
                      prefixIcon: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 12),
                        child: const Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Text('🇬🇭', style: TextStyle(fontSize: 18)),
                            SizedBox(width: 6),
                            Text('+233', style: TextStyle(fontWeight: FontWeight.bold, color: AppColors.textPrimary)),
                            SizedBox(width: 6),
                            VerticalDivider(width: 1, thickness: 1, indent: 10, endIndent: 10),
                          ],
                        ),
                      ),
                    ),
                    validator: (v) => v != null && v.replaceAll(RegExp(r'\D'), '').length >= 9
                        ? null
                        : 'Enter a valid phone number',
                    onSaved: (v) => _phone = v ?? '',
                  ),
                ],
              ),
              const SizedBox(height: 14),

              // Password with Strength Indicator
              CustomInputField(
                label: 'Password',
                hint: 'Minimum 6 characters',
                prefixIcon: Icons.lock_outline,
                obscureText: _obscurePassword,
                onChanged: (v) => setState(() => _password = v),
                suffixIcon: IconButton(
                  icon: Icon(
                    _obscurePassword ? Icons.visibility_off : Icons.visibility,
                    color: Colors.grey,
                  ),
                  onPressed: () => setState(() => _obscurePassword = !_obscurePassword),
                ),
                validator: (v) => v != null && v.length >= 6 ? null : 'Password must be 6+ chars',
                onSaved: (v) => _password = v ?? '',
              ),
              if (_password.isNotEmpty) ...[
                const SizedBox(height: 6),
                Row(
                  children: [
                    Expanded(
                      child: ClipRRect(
                        borderRadius: BorderRadius.circular(4),
                        child: LinearProgressIndicator(
                          value: (strength / 4).clamp(0.2, 1.0),
                          backgroundColor: Colors.grey.shade200,
                          valueColor: AlwaysStoppedAnimation<Color>(
                            strength <= 1
                                ? Colors.red
                                : strength <= 2
                                    ? Colors.orange
                                    : Colors.green,
                          ),
                          minHeight: 4,
                        ),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Text(
                      strength <= 1 ? 'Weak' : (strength <= 2 ? 'Medium' : 'Strong'),
                      style: TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.bold,
                        color: strength <= 1 ? Colors.red : (strength <= 2 ? Colors.orange : Colors.green),
                      ),
                    ),
                  ],
                ),
              ],
              const SizedBox(height: 14),

              // Confirm Password
              CustomInputField(
                label: 'Confirm Password',
                hint: 'Repeat your password',
                prefixIcon: Icons.lock_reset,
                obscureText: _obscureConfirmPassword,
                suffixIcon: IconButton(
                  icon: Icon(
                    _obscureConfirmPassword ? Icons.visibility_off : Icons.visibility,
                    color: Colors.grey,
                  ),
                  onPressed: () => setState(() => _obscureConfirmPassword = !_obscureConfirmPassword),
                ),
                validator: (v) {
                  if (v == null || v.isEmpty) return 'Please confirm your password';
                  if (v != _password) return 'Passwords do not match';
                  return null;
                },
                onSaved: (v) => _confirmPassword = v ?? '',
              ),
              const SizedBox(height: 16),

              // Terms & Conditions Checkbox
              Row(
                children: [
                  Checkbox(
                    value: _agreeToTerms,
                    activeColor: AppColors.primary,
                    onChanged: (val) => setState(() => _agreeToTerms = val ?? true),
                  ),
                  const Expanded(
                    child: Text(
                      'I agree to the Terms of Service & Privacy Policy',
                      style: TextStyle(fontSize: 12, color: AppColors.textSecondary),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 20),

              // Sign Up Button
              CustomGradientButton(
                text: 'Sign Up',
                isLoading: _isLoading,
                onPressed: _submit,
              ),
              const SizedBox(height: 20),

              // Social Logins
              const Row(
                children: [
                  Expanded(child: Divider()),
                  Padding(
                    padding: EdgeInsets.symmetric(horizontal: 12),
                    child: Text('OR JOIN WITH', style: TextStyle(color: Colors.grey, fontSize: 11)),
                  ),
                  Expanded(child: Divider()),
                ],
              ),
              const SizedBox(height: 16),

              Row(
                children: [
                  Expanded(
                    child: OutlinedButton.icon(
                      onPressed: () {
                        Provider.of<AuthProvider>(context, listen: false).loginWithBiometrics();
                        Navigator.pushReplacementNamed(context, '/home');
                      },
                      icon: const Icon(Icons.g_mobiledata, size: 24, color: Colors.red),
                      label: const Text('Google', style: TextStyle(color: AppColors.textPrimary)),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: OutlinedButton.icon(
                      onPressed: () {
                        Provider.of<AuthProvider>(context, listen: false).loginWithBiometrics();
                        Navigator.pushReplacementNamed(context, '/home');
                      },
                      icon: const Icon(Icons.apple, size: 22, color: Colors.black),
                      label: const Text('Apple', style: TextStyle(color: AppColors.textPrimary)),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 24),

              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Text('Already have an account? ', style: TextStyle(color: AppColors.textSecondary)),
                  GestureDetector(
                    onTap: () => Navigator.pushReplacementNamed(context, '/signin'),
                    child: const Text(
                      'Sign In',
                      style: TextStyle(
                        fontWeight: FontWeight.bold,
                        color: AppColors.primary,
                      ),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}
