import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import 'package:flutter/services.dart';
import 'dart:io';

class PlatformIconButton extends StatelessWidget {
  final IconData icon;
  final VoidCallback onPressed;
  final Color? color;
  final double? size;
  final String? tooltip;
  final bool enableHaptic;
  final EdgeInsetsGeometry? padding;

  const PlatformIconButton({
    super.key,
    required this.icon,
    required this.onPressed,
    this.color,
    this.size,
    this.tooltip,
    this.enableHaptic = true,
    this.padding,
  });

  @override
  Widget build(BuildContext context) {
    final isIOS = Platform.isIOS;
    final theme = Theme.of(context);

    void handleTap() {
      if (enableHaptic) {
        HapticFeedback.lightImpact();
      }
      onPressed();
    }

    if (isIOS) {
      return CupertinoButton(
        padding: padding ?? EdgeInsets.zero,
        onPressed: handleTap,
        child: Icon(
          icon,
          color: color ?? theme.iconTheme.color,
          size: size ?? 24,
        ),
      );
    } else {
      final button = IconButton(
        icon: Icon(icon),
        onPressed: handleTap,
        color: color ?? theme.iconTheme.color,
        iconSize: size ?? 24,
        padding: padding ?? const EdgeInsets.all(8),
      );

      return tooltip != null
          ? Tooltip(
              message: tooltip!,
              child: button,
            )
          : button;
    }
  }
}
