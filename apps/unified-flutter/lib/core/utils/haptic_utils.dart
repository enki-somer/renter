import 'package:flutter/services.dart';
import 'dart:io';

/// Centralized haptic feedback utility for iOS-style haptics
class HapticUtils {
  HapticUtils._();

  /// Check if platform supports haptics
  static bool get isSupported => Platform.isIOS || Platform.isAndroid;

  /// Light impact - for small UI interactions (taps, switches)
  static Future<void> light() async {
    if (!isSupported) return;
    await HapticFeedback.lightImpact();
  }

  /// Medium impact - for moderate UI interactions (card taps, buttons)
  static Future<void> medium() async {
    if (!isSupported) return;
    await HapticFeedback.mediumImpact();
  }

  /// Heavy impact - for important actions (confirmations, deletions)
  static Future<void> heavy() async {
    if (!isSupported) return;
    await HapticFeedback.heavyImpact();
  }

  /// Selection click - for picker/tab navigation
  static Future<void> selection() async {
    if (!isSupported) return;
    await HapticFeedback.selectionClick();
  }

  /// Vibrate - for notifications, errors
  static Future<void> vibrate() async {
    if (!isSupported) return;
    await HapticFeedback.vibrate();
  }

  // Context-specific haptic patterns

  /// For button press
  static Future<void> buttonPress() => light();

  /// For tab navigation
  static Future<void> tabChange() => selection();

  /// For card tap
  static Future<void> cardTap() => light();

  /// For important card tap (contract, payment)
  static Future<void> cardTapImportant() => medium();

  /// For pull to refresh
  static Future<void> pullRefresh() => medium();

  /// For success feedback
  static Future<void> success() => medium();

  /// For error feedback
  static Future<void> error() => heavy();

  /// For warning feedback
  static Future<void> warning() => medium();

  /// For notification feedback
  static Future<void> notification() => light();

  /// For long press
  static Future<void> longPress() => heavy();

  /// For swipe action
  static Future<void> swipe() => light();

  /// For delete action
  static Future<void> delete() => heavy();

  /// For modal presentation
  static Future<void> modalPresent() => light();

  /// For modal dismiss
  static Future<void> modalDismiss() => light();

  /// Multiple light taps (for celebrations, animations)
  static Future<void> multiTap({int count = 2, int delayMs = 50}) async {
    if (!isSupported) return;
    for (int i = 0; i < count; i++) {
      await light();
      if (i < count - 1) {
        await Future.delayed(Duration(milliseconds: delayMs));
      }
    }
  }

  /// Success pattern (2 quick taps)
  static Future<void> successPattern() => multiTap(count: 2, delayMs: 50);

  /// Error pattern (3 quick vibrations)
  static Future<void> errorPattern() async {
    if (!isSupported) return;
    for (int i = 0; i < 3; i++) {
      await heavy();
      if (i < 2) {
        await Future.delayed(const Duration(milliseconds: 50));
      }
    }
  }
}
