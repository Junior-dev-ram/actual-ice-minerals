import 'package:flutter/material.dart';

class ChatBubble {
  final String id;
  final String text;
  final bool isUser;
  final DateTime timestamp;
  final List<String>? quickReplies;

  ChatBubble({
    required this.id,
    required this.text,
    required this.isUser,
    required this.timestamp,
    this.quickReplies,
  });
}

class ChatProvider extends ChangeNotifier {
  String _language = 'EN'; // 'EN' or 'TWI'

  final List<ChatBubble> _messages = [
    ChatBubble(
      id: 'm1',
      text: 'Akwaaba! Welcome to Actual Man Water Support 💧.\nWe deliver pure water across Kwesimintsim and Takoradi. How can we help you today?',
      isUser: false,
      timestamp: DateTime.now().subtract(const Duration(minutes: 1)),
      quickReplies: [
        'Order Help 📦',
        'Pricing & Products 💰',
        'Delivery & Rates 🚚',
        'Talk to Actual Man 📞',
      ],
    ),
  ];

  bool _isTyping = false;

  String get language => _language;
  List<ChatBubble> get messages => [..._messages];
  bool get isTyping => _isTyping;

  void toggleLanguage(String lang) {
    _language = lang;
    if (lang == 'TWI') {
      _messages.add(ChatBubble(
        id: 'twi-${DateTime.now().millisecondsSinceEpoch}',
        text: 'Yɛma wo akwaaba wɔ Actual Man Nsuo mu! Yɛde nsu pa kɔma wo wɔ Kwesimintsim ne Takoradi nyinaa. Dɛn na yɛbɛtumi ayɛ ama wo nnɛ?',
        isUser: false,
        timestamp: DateTime.now(),
        quickReplies: ['Pɛ Nsuo Bi 📦', 'Boɔ ne Nsuo 💰', 'Kasa kyerɛ Actual Man 📞'],
      ));
    } else {
      _messages.add(ChatBubble(
        id: 'en-${DateTime.now().millisecondsSinceEpoch}',
        text: 'Language switched to English 🇬🇧. How can I assist you with your water orders today?',
        isUser: false,
        timestamp: DateTime.now(),
        quickReplies: ['Order Help 📦', 'Pricing & Products 💰', 'Delivery & Rates 🚚'],
      ));
    }
    notifyListeners();
  }

  Future<void> sendMessage(String text) async {
    final userMsg = ChatBubble(
      id: 'msg-${DateTime.now().millisecondsSinceEpoch}',
      text: text,
      isUser: true,
      timestamp: DateTime.now(),
    );
    _messages.add(userMsg);
    notifyListeners();

    _isTyping = true;
    notifyListeners();

    await Future.delayed(const Duration(milliseconds: 900));

    final reply = _generateResponse(text);
    _messages.add(reply);
    _isTyping = false;
    notifyListeners();
  }

  ChatBubble _generateResponse(String input) {
    final q = input.toLowerCase();
    String replyText;
    List<String>? options;

    if (q.contains('price') || q.contains('cost') || q.contains('product') || q.contains('boɔ')) {
      replyText = 'Official Prices for Actual Man Water:\n• 🧊 Sachet Water (Bag of 30): 1.80 GHS (6¢ per sachet)\n• 🫙 Dispenser Bottle Filling (5-Gallon 18.9L): 0.95 GHS (5¢ per liter)\nDelivery Fee: 2.00 GHS (Within Takoradi) / 3.00 GHS (Outside).';
      options = ['Order Sachet Water (1.80 GHS)', 'Order Dispenser Fill (0.95 GHS)', 'Delivery Areas'];
    } else if (q.contains('track') || q.contains('order') || q.contains('delivery') || q.contains('where')) {
      replyText = 'Your active order ACT-74892 is Out for Delivery with driver Kofi Mensah (0244927765). Estimated arrival is in ~8 minutes! You can track the route live in the Tracking screen.';
      options = ['View Live Map 🗺️', 'Call Driver (0244927765)'];
    } else if (q.contains('human') || q.contains('actual man') || q.contains('owner') || q.contains('call') || q.contains('kasa')) {
      replyText = 'You can reach Actual Man directly at 0244927765 or email actualice3323@gmail.com. We are located at Kwesimintsim Highways, Takoradi.';
      options = ['Call 0244927765 📞', 'WhatsApp Actual Man 💬'];
    } else {
      replyText = 'Thank you for reaching out! We are ready to take your sachet water and dispenser filling orders. Would you like to place an order now?';
      options = ['Place New Order 🚀', 'Pricing Info', 'Contact Us'];
    }

    return ChatBubble(
      id: 'ai-${DateTime.now().millisecondsSinceEpoch}',
      text: replyText,
      isUser: false,
      timestamp: DateTime.now(),
      quickReplies: options,
    );
  }
}
