import 'package:flutter/foundation.dart' show defaultTargetPlatform, kIsWeb, TargetPlatform;
import 'package:flutter/material.dart';
import 'package:almalakya_mobile/core/design_system/tokens/design_system_tokens.dart';

/// Header notification icon with optional count badge. 44pt touch target, 24pt icon.
/// Badge uses platform-specific styles (iOS bubble, Android dot/number, default gradient).
class NotificationIconButton extends StatelessWidget {
  const NotificationIconButton({
    super.key,
    this.unreadCount = 0,
    required this.onTap,
  });

  final int unreadCount;
  final VoidCallback onTap;

  static const double _iconSize = 24;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final foreground =
        theme.appBarTheme.foregroundColor ?? theme.colorScheme.onSurface;

    return Semantics(
      label: unreadCount > 0
          ? 'الإشعارات، $unreadCount غير مقروءة'
          : 'الإشعارات',
      button: true,
      child: SizedBox(
        width: AppA11y.minTouchTarget,
        height: AppA11y.minTouchTarget,
        child: Stack(
          clipBehavior: Clip.none,
          children: [
            Center(
              child: IconButton(
                onPressed: onTap,
                iconSize: _iconSize,
                color: foreground,
                icon: const Icon(Icons.notifications_outlined),
                style: IconButton.styleFrom(
                  minimumSize: const Size(
                    AppA11y.minTouchTarget,
                    AppA11y.minTouchTarget,
                  ),
                  tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                ),
              ),
            ),
            if (unreadCount > 0)
              Positioned(
                top: 0,
                right: 0,
                child: _Badge(
                  count: unreadCount,
                  platform: _getPlatform(context),
                ),
              ),
          ],
        ),
      ),
    );
  }

  static String _getPlatform(BuildContext context) {
    if (kIsWeb) return 'web';
    if (defaultTargetPlatform == TargetPlatform.iOS) return 'ios';
    if (defaultTargetPlatform == TargetPlatform.android) return 'android';
    return 'web';
  }
}

class _Badge extends StatelessWidget {
  const _Badge({
    required this.count,
    required this.platform,
  });

  final int count;
  final String platform;

  static const Color _red500 = Color(0xFFEF4444);
  static const Color _red600 = Color(0xFFDC2626);
  static const Color _red700 = Color(0xFFB91C1C);
  static const Color _darkRed = Color(0xFF6D1625);

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final borderColor = isDark ? Colors.grey[900]! : Colors.white;

    if (platform == 'ios') {
      return _buildIosBadge(context, borderColor);
    }
    if (platform == 'android') {
      return _buildAndroidBadge(context, borderColor);
    }
    return _buildWebBadge(context, borderColor);
  }

  Widget _buildIosBadge(BuildContext context, Color borderColor) {
    final display = count > 99 ? '99+' : '$count';
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
      constraints: const BoxConstraints(minWidth: 20, minHeight: 20),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [_red500, _red600],
        ),
        borderRadius: AppRadius.pillRadius,
        border: Border.all(color: borderColor, width: 2),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.25),
            blurRadius: 4,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Center(
        child: Text(
          display,
          style: AppTypography.caption(color: Colors.white).copyWith(
            fontWeight: FontWeight.bold,
            fontSize: 12,
          ),
        ),
      ),
    );
  }

  Widget _buildAndroidBadge(BuildContext context, Color borderColor) {
    if (count == 1) {
      return Container(
        width: 12,
        height: 12,
        decoration: BoxDecoration(
          gradient: const LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [_red500, _red600],
          ),
          shape: BoxShape.circle,
          border: Border.all(color: borderColor, width: 2),
        ),
      );
    }
    final display = count > 99 ? '99+' : '$count';
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 2),
      constraints: const BoxConstraints(minWidth: 18, minHeight: 18),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [_red500, _red600],
        ),
        borderRadius: AppRadius.pillRadius,
        border: Border.all(color: borderColor, width: 2),
      ),
      child: Center(
        child: Text(
          display,
          style: AppTypography.caption(color: Colors.white).copyWith(
            fontWeight: FontWeight.bold,
            fontSize: 10,
          ),
        ),
      ),
    );
  }

  Widget _buildWebBadge(BuildContext context, Color borderColor) {
    final display = count > 99 ? '99+' : '$count';
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
      constraints: const BoxConstraints(minWidth: 22, minHeight: 22),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [_darkRed, _red700],
        ),
        borderRadius: AppRadius.pillRadius,
        border: Border.all(color: borderColor, width: 2),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.25),
            blurRadius: 4,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Center(
        child: Text(
          display,
          style: AppTypography.caption(color: Colors.white).copyWith(
            fontWeight: FontWeight.bold,
            fontSize: 12,
          ),
        ),
      ),
    );
  }
}
