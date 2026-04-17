import 'package:flutter/material.dart';
import 'package:almalakya_mobile/core/constants/error_strings.dart';
import 'package:almalakya_mobile/core/design_system/tokens/design_system_tokens.dart';

/// Error state: icon, message, optional retry. Uses theme error color.
class DesignErrorState extends StatelessWidget {
  const DesignErrorState({
    super.key,
    required this.message,
    this.onRetry,
  });

  final String message;
  final VoidCallback? onRetry;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(AppSpacing.xl),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(Icons.error_outline, size: 48, color: theme.colorScheme.error),
            const SizedBox(height: AppSpacing.md),
            Text(message, style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.error), textAlign: TextAlign.center),
            if (onRetry != null) ...[
              const SizedBox(height: AppSpacing.lg),
              TextButton(onPressed: onRetry, child: const Text(ErrorStrings.retry)),
            ],
          ],
        ),
      ),
    );
  }
}
