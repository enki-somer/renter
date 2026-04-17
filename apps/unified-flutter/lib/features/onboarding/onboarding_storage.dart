import 'package:shared_preferences/shared_preferences.dart';

/// Manages onboarding completion state persistence
class OnboardingStorage {
  static const String _onboardingDoneKey = 'onboarding_v1_done';

  /// Check if user has completed onboarding
  static Future<bool> isOnboardingCompleted() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getBool(_onboardingDoneKey) ?? false;
  }

  /// Mark onboarding as completed
  static Future<void> markOnboardingCompleted() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final success = await prefs.setBool(_onboardingDoneKey, true);
      if (!success) {
        print('Warning: Failed to save onboarding completion status');
      }
    } catch (e) {
      print('Error marking onboarding as completed: $e');
      rethrow;
    }
  }

  /// Reset onboarding status (for testing/debugging)
  static Future<void> resetOnboarding() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_onboardingDoneKey);
  }
}
