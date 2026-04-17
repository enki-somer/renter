import 'dart:ui';
import 'package:flutter/material.dart';
import 'package:almalakya_mobile/core/design_system/tokens/design_system_tokens.dart';

/// Centered dialog with backdrop blur, slide+fade animation, extraLarge radius.
class DesignModal {
  static Future<T?> show<T>({
    required BuildContext context,
    required Widget child,
    bool barrierDismissible = true,
  }) {
    return showGeneralDialog<T>(
      context: context,
      barrierDismissible: barrierDismissible,
      barrierLabel: 'Close',
      barrierColor: const Color(0x80000000),
      transitionDuration: AppMotion.pageTransition,
      pageBuilder: (context, animation, secondaryAnimation) => child,
      transitionBuilder: (context, animation, secondaryAnimation, child) {
        return Stack(
          children: [
            GestureDetector(
              onTap: barrierDismissible ? () => Navigator.of(context).pop() : null,
              child: ClipRect(
                child: BackdropFilter(
                  filter: ImageFilter.blur(sigmaX: 8, sigmaY: 8),
                  child: Container(
                    color: Colors.transparent,
                  ),
                ),
              ),
            ),
            Center(
              child: FadeTransition(
                opacity: CurvedAnimation(
                  parent: animation,
                  curve: AppMotion.emphasized,
                ),
                child: SlideTransition(
                  position: Tween<Offset>(
                    begin: const Offset(0, 0.08),
                    end: Offset.zero,
                  ).animate(CurvedAnimation(
                    parent: animation,
                    curve: AppMotion.emphasized,
                  )),
                  child: Material(
                    color: Colors.transparent,
                    child: Container(
                      constraints: BoxConstraints(
                        maxWidth: MediaQuery.sizeOf(context).width * 0.9,
                        maxHeight: MediaQuery.sizeOf(context).height * 0.85,
                      ),
                      decoration: BoxDecoration(
                        color: Theme.of(context).colorScheme.surface,
                        borderRadius: AppRadius.extraLargeRadius,
                        boxShadow: AppElevation.shadow(5),
                      ),
                      child: ClipRRect(
                        borderRadius: AppRadius.extraLargeRadius,
                        child: child,
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ],
        );
      },
    );
  }
}

/// Structured modal content with header, divider, body, action row.
class DesignModalContent extends StatelessWidget {
  const DesignModalContent({
    super.key,
    required this.title,
    this.subtitle,
    required this.body,
    this.actions,
    this.headerTrailing,
  });

  final String title;
  final String? subtitle;
  final Widget body;
  final List<Widget>? actions;
  final Widget? headerTrailing;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(AppSpacing.lg, AppSpacing.lg, AppSpacing.md, AppSpacing.sm),
          child: Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      title,
                      style: theme.textTheme.titleLarge?.copyWith(
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    if (subtitle != null) ...[
                      const SizedBox(height: AppSpacing.xs),
                      Text(
                        subtitle!,
                        style: theme.textTheme.bodySmall?.copyWith(
                          color: theme.colorScheme.onSurfaceVariant,
                        ),
                      ),
                    ],
                  ],
                ),
              ),
              if (headerTrailing != null) headerTrailing!,
            ],
          ),
        ),
        Divider(height: 1, color: theme.dividerColor),
        Flexible(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(AppSpacing.lg),
            child: body,
          ),
        ),
        if (actions != null && actions!.isNotEmpty) ...[
          Divider(height: 1, color: theme.dividerColor),
          Padding(
            padding: const EdgeInsets.all(AppSpacing.md),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.end,
              children: actions!
                  .expand((w) => [w, const SizedBox(width: AppSpacing.sm)])
                  .toList()
                ..removeLast(),
            ),
          ),
        ],
      ],
    );
  }
}
