import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:actual_ice_mobile_customer/config/theme.dart';
import 'package:actual_ice_mobile_customer/providers/auth_provider.dart';
import 'package:actual_ice_mobile_customer/providers/cart_provider.dart';
import 'package:actual_ice_mobile_customer/providers/order_provider.dart';
import 'package:actual_ice_mobile_customer/providers/loyalty_provider.dart';
import 'package:actual_ice_mobile_customer/providers/chat_provider.dart';
import 'package:actual_ice_mobile_customer/screens/onboarding/onboarding_screen.dart';
import 'package:actual_ice_mobile_customer/screens/auth/signup_screen.dart';
import 'package:actual_ice_mobile_customer/screens/auth/verify_email_screen.dart';
import 'package:actual_ice_mobile_customer/screens/auth/signin_screen.dart';
import 'package:actual_ice_mobile_customer/screens/auth/forgot_password_screen.dart';
import 'package:actual_ice_mobile_customer/screens/dashboard/dashboard_screen.dart';
import 'package:actual_ice_mobile_customer/screens/orders/place_order_screen.dart';
import 'package:actual_ice_mobile_customer/screens/orders/order_history_screen.dart';
import 'package:actual_ice_mobile_customer/screens/tracking/tracking_screen.dart';
import 'package:actual_ice_mobile_customer/screens/profile/profile_screen.dart';
import 'package:actual_ice_mobile_customer/screens/chat/chatbot_screen.dart';
import 'package:actual_ice_mobile_customer/screens/referral/referral_screen.dart';
import 'package:actual_ice_mobile_customer/screens/notifications/notification_screen.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const ActualManCustomerApp());
}

class ActualManCustomerApp extends StatelessWidget {
  const ActualManCustomerApp({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => AuthProvider()),
        ChangeNotifierProvider(create: (_) => CartProvider()),
        ChangeNotifierProvider(create: (_) => OrderProvider()),
        ChangeNotifierProvider(create: (_) => LoyaltyProvider()),
        ChangeNotifierProvider(create: (_) => ChatProvider()),
      ],
      child: MaterialApp(
        title: 'Actual Man Water Company',
        theme: AppTheme.lightTheme,
        initialRoute: '/',
        routes: {
          '/': (context) => const RootAppGateway(),
          '/onboarding': (context) => const OnboardingScreen(),
          '/signup': (context) => const SignUpScreen(),
          '/verify-email': (context) {
            final email = ModalRoute.of(context)?.settings.arguments as String?;
            return VerifyEmailScreen(email: email);
          },
          '/signin': (context) => const SignInScreen(),
          '/forgot-password': (context) => const ForgotPasswordScreen(),
          '/home': (context) => const DashboardScreen(),
          '/place-order': (context) => const PlaceOrderScreen(),
          '/orders': (context) => const OrderHistoryScreen(),
          '/tracking': (context) {
            final orderId = ModalRoute.of(context)?.settings.arguments as String?;
            return TrackingScreen(orderId: orderId);
          },
          '/profile': (context) => const ProfileScreen(),
          '/chat': (context) => const ChatbotScreen(),
          '/referral': (context) => const ReferralScreen(),
          '/notifications': (context) => const NotificationScreen(),
        },
        debugShowCheckedModeBanner: false,
      ),
    );
  }
}

class RootAppGateway extends StatelessWidget {
  const RootAppGateway({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final auth = Provider.of<AuthProvider>(context);
    if (auth.isLoading) {
      return const Scaffold(
        body: Center(
          child: CircularProgressIndicator(color: Color(0xFF0A4D8C)),
        ),
      );
    }
    return auth.isLoggedIn ? const DashboardScreen() : const OnboardingScreen();
  }
}
