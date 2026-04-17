import 'package:flutter/material.dart';
import 'package:flutter/foundation.dart';
import 'package:go_router/go_router.dart';
import 'package:almalakya_mobile/core/theme/app_text_styles.dart';
import 'package:almalakya_mobile/features/onboarding/onboarding_storage.dart';

/// Debug button to reset onboarding status
/// Only visible in debug mode
class OnboardingDebugButton extends StatelessWidget {
  const OnboardingDebugButton({super.key});

  @override
  Widget build(BuildContext context) {
    // Only show in debug mode
    if (!kDebugMode) {
      return const SizedBox.shrink();
    }

    return Positioned(
      top: 0,
      left: 0,
      child: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(8.0),
          child: ElevatedButton(
            onPressed: () async {
              await OnboardingStorage.resetOnboarding();
              if (context.mounted) {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(
                    content: Text(
                        'Onboarding reset! Restart app to see onboarding.'),
                    backgroundColor: Colors.green,
                  ),
                );
                // Navigate to onboarding
                context.go('/onboarding');
              }
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.red,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
            ),
            child: Text(
              'Reset Onboarding',
              style: AppTextStyles.bodySmall(color: Colors.white),
            ),
          ),
        ),
      ),
    );
  }
}
