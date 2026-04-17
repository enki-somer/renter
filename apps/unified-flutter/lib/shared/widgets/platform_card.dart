import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'dart:io';

class PlatformCard extends StatelessWidget {
  final Widget child;
  final EdgeInsetsGeometry? padding;
  final EdgeInsetsGeometry? margin;
  final VoidCallback? onTap;
  final Color? color;
  final Gradient? gradient;
  final double? elevation;
  final bool enableHaptic;

  const PlatformCard({
    super.key,
    required this.child,
    this.padding,
    this.margin,
    this.onTap,
    this.color,
    this.gradient,
    this.elevation,
    this.enableHaptic = true,
  });

  @override
  Widget build(BuildContext context) {
    final isIOS = Platform.isIOS;
    final theme = Theme.of(context);
    
    final cardPadding = padding ?? EdgeInsets.all(isIOS ? 20 : 24);
    final cardMargin = margin ?? const EdgeInsets.symmetric(horizontal: 16, vertical: 12);
    final borderRadius = BorderRadius.circular(isIOS ? 12 : 16);

    Widget cardChild = Container(
      padding: cardPadding,
      margin: cardMargin,
      decoration: BoxDecoration(
        color: color ?? (isIOS ? theme.cardColor : theme.colorScheme.surface),
        gradient: gradient,
        borderRadius: borderRadius,
        border: isIOS
            ? Border.all(
                color: theme.dividerColor.withOpacity(0.2),
                width: 1,
              )
            : null,
        boxShadow: isIOS
            ? [
                BoxShadow(
                  color: Colors.black.withOpacity(0.05),
                  blurRadius: 8,
                  offset: const Offset(0, 4),
                ),
              ]
            : [
                BoxShadow(
                  color: Colors.black.withOpacity(0.1),
                  blurRadius: 4,
                  offset: const Offset(0, 2),
                ),
              ],
      ),
      child: child,
    );

    if (onTap != null) {
      if (isIOS) {
        return GestureDetector(
          onTap: () {
            if (enableHaptic) {
              try {
                HapticFeedback.lightImpact();
              } catch (_) {}
            }
            onTap!();
          },
          child: AnimatedScale(
            scale: 1.0,
            duration: const Duration(milliseconds: 200),
            curve: Curves.easeOut,
            child: cardChild,
          ),
        );
      } else {
        return Material(
          color: Colors.transparent,
          borderRadius: borderRadius,
          child: InkWell(
            onTap: onTap,
            borderRadius: borderRadius,
            child: cardChild,
          ),
        );
      }
    }

    return cardChild;
  }
}
