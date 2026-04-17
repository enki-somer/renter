import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import 'dart:io';
import 'package:almalakya_mobile/design/icons/app_icon.dart';
import 'package:almalakya_mobile/design/icons/app_icon_widget.dart';

/// Empty state for lists / slivers. Use [icon] (Material) or [semanticIcon] (owner).
class EmptyStateWidget extends StatelessWidget {
  final IconData? icon;
  final AppIcon? semanticIcon;
  final String title;
  final String? subtitle;
  final String? actionLabel;
  final VoidCallback? onAction;
  final Color? iconColor;
  final bool useSliver;
  final String? lottieAsset;
  final double? iconSize;
  final bool compact;
  final double? sliverBottomPadding;

  const EmptyStateWidget({
    super.key,
    this.icon,
    this.semanticIcon,
    required this.title,
    this.subtitle,
    this.actionLabel,
    this.onAction,
    this.iconColor,
    this.useSliver = false,
    this.lottieAsset,
    this.iconSize,
    this.compact = false,
    this.sliverBottomPadding,
  }) : assert(
          (icon != null) ^ (semanticIcon != null),
          'Provide exactly one of icon or semanticIcon',
        );

  Widget _buildContent(BuildContext context) {
    final isIOS = Platform.isIOS;
    final theme = Theme.of(context);
    final color = iconColor ?? theme.primaryColor;
    final effectiveIconSize = iconSize ??
        (compact ? (isIOS ? 40 : 48) : (isIOS ? 64 : 72));
    final circlePadding = compact ? 16.0 : (isIOS ? 24.0 : 28.0);

    return Padding(
      padding: compact ? const EdgeInsets.all(20) : const EdgeInsets.all(32),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        mainAxisSize: compact ? MainAxisSize.min : MainAxisSize.max,
        children: [
          TweenAnimationBuilder<double>(
            tween: Tween(begin: 0.0, end: 1.0),
            duration: const Duration(milliseconds: 600),
            curve: Curves.elasticOut,
            builder: (context, value, child) {
              return Transform.scale(scale: value, child: child);
            },
            child: Container(
              padding: EdgeInsets.all(circlePadding),
              decoration: BoxDecoration(
                color: color.withOpacity(0.12),
                shape: BoxShape.circle,
                boxShadow: [
                  BoxShadow(
                    color: color.withOpacity(0.08),
                    blurRadius: 12,
                    offset: const Offset(0, 4),
                  ),
                ],
              ),
              child: semanticIcon != null
                  ? AppIconWidget(
                      semanticIcon!,
                      size: effectiveIconSize,
                      color: color.withOpacity(0.95),
                    )
                  : Icon(
                      icon,
                      size: effectiveIconSize,
                      color: color.withOpacity(0.95),
                    ),
            ),
          ),
          SizedBox(height: compact ? 16 : (isIOS ? 24 : 32)),
          Text(
            title,
            style: TextStyle(
              fontSize:
                  compact ? (isIOS ? 16 : 18) : (isIOS ? 20 : 22),
              fontWeight: FontWeight.bold,
              color: theme.textTheme.titleLarge?.color,
            ),
            textAlign: TextAlign.center,
          ),
          if (subtitle != null) ...[
            SizedBox(height: compact ? 6 : (isIOS ? 8 : 12)),
            Text(
              subtitle!,
              style: TextStyle(
                fontSize:
                    compact ? (isIOS ? 12 : 14) : (isIOS ? 14 : 16),
                color: theme.textTheme.bodySmall?.color,
              ),
              textAlign: TextAlign.center,
            ),
          ],
          if (actionLabel != null && onAction != null) ...[
            SizedBox(height: compact ? 16 : (isIOS ? 24 : 32)),
            if (isIOS)
              CupertinoButton.filled(
                onPressed: onAction,
                child: Text(actionLabel!),
              )
            else
              ElevatedButton(
                onPressed: onAction,
                style: ElevatedButton.styleFrom(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 32,
                    vertical: 16,
                  ),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                ),
                child: Text(actionLabel!),
              ),
          ],
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (useSliver) {
      return SliverFillRemaining(
        hasScrollBody: false,
        child: Padding(
          padding: EdgeInsets.only(
            bottom: sliverBottomPadding ?? 0,
          ),
          child: Center(child: _buildContent(context)),
        ),
      );
    }
    return Center(child: _buildContent(context));
  }
}
