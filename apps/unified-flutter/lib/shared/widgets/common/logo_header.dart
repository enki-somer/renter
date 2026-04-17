import 'package:flutter/material.dart';
import 'package:almalakya_mobile/core/design_system/tokens/design_system_tokens.dart';

/// Compact logo header for login screen with premium fintech styling
class LogoHeader extends StatelessWidget {
  final double size;
  final String? imagePath;

  const LogoHeader({
    super.key,
    this.size = 80,
    this.imagePath = 'assets/images/logo/LOGO.png',
  });

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;

    return Center(
      child: Container(
        width: size + 32,
        height: size + 32,
        decoration: BoxDecoration(
          color: isDark ? DesignColors.darkElevatedSurface : DesignColors.lightNeutral100,
          borderRadius: AppRadius.largeRadius,
          border: Border.all(
            color: isDark ? DesignColors.darkDivider : DesignColors.lightNeutral200,
            width: 1,
          ),
          boxShadow: AppElevation.shadow(1),
        ),
        child: Center(
          child: imagePath != null
              ? Image.asset(
                  imagePath!,
                  width: size,
                  height: size,
                  fit: BoxFit.contain,
                  errorBuilder: (context, error, stackTrace) {
                    return Icon(
                      Icons.apartment_rounded,
                      size: size * 0.6,
                      color: isDark ? DesignColors.darkAccent : DesignColors.lightAccent,
                    );
                  },
                )
              : Icon(
                  Icons.apartment_rounded,
                  size: size * 0.6,
                  color: isDark ? DesignColors.darkAccent : DesignColors.lightAccent,
                ),
        ),
      ),
    );
  }
}
