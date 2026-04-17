import 'dart:ui';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:almalakya_mobile/core/design_system/tokens/design_system_tokens.dart';
import 'package:almalakya_mobile/core/design_system/components/header_period_selector.dart';
import 'package:almalakya_mobile/core/design_system/components/notification_icon_button.dart';

/// Scroll behavior for header surface.
enum AppHeaderScrollBehavior {
  solid,
  frosted,
  transparent,
}

/// Design system app bar / header. Token-based layout: 8pt grid, three regions (start / center / end).
/// Frosted mode uses BackdropFilter for glassmorphism when content scrolls behind.
class AppHeader extends StatelessWidget implements PreferredSizeWidget {
  const AppHeader({
    super.key,
    this.title,
    this.titleWidget,
    this.buildingSelectorWidget,
    this.leading,
    this.automaticallyImplyLeading = true,
    this.month,
    this.year,
    this.onMonthChanged,
    this.onYearChanged,
    this.notificationCount,
    this.onNotificationTap,
    this.actions,
    this.scrollBehavior = AppHeaderScrollBehavior.solid,
  });

  final String? title;
  final Widget? titleWidget;
  final Widget? buildingSelectorWidget;
  final Widget? leading;
  final bool automaticallyImplyLeading;

  final int? month;
  final int? year;
  final ValueChanged<int>? onMonthChanged;
  final ValueChanged<int>? onYearChanged;

  final int? notificationCount;
  final VoidCallback? onNotificationTap;

  final List<Widget>? actions;
  final AppHeaderScrollBehavior scrollBehavior;

  static const double _kBarHeight = kToolbarHeight;

  @override
  Size get preferredSize => const Size.fromHeight(_kBarHeight);

  bool get _hasPeriod =>
      month != null &&
      year != null &&
      onMonthChanged != null &&
      onYearChanged != null;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final padding = MediaQuery.of(context).padding;
    final width = MediaQuery.sizeOf(context).width;
    final horizontalPadding = AppLayout.horizontalPadding(width);
    final foreground =
        theme.appBarTheme.foregroundColor ?? theme.colorScheme.onSurface;

    final surfaceColor = _surfaceColor(theme, isDark);
    final showBottomBorder = scrollBehavior != AppHeaderScrollBehavior.transparent;

    Widget content = Padding(
      padding: EdgeInsets.only(
        top: padding.top,
        left: padding.left,
        right: padding.right,
      ),
      child: Padding(
        padding: EdgeInsets.symmetric(
          horizontal: horizontalPadding,
          vertical: AppSpacing.sm,
        ),
        child: Directionality(
          textDirection: Directionality.of(context),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              _buildLeading(context),
              Expanded(
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  mainAxisAlignment: MainAxisAlignment.start,
                  children: _buildCenterRegion(theme, foreground),
                ),
              ),
              Row(
                mainAxisSize: MainAxisSize.min,
                children: _buildEndRegion(context, foreground),
              ),
            ],
          ),
        ),
      ),
    );

    if (showBottomBorder) {
      content = Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          content,
          Container(
            height: 1,
            decoration: BoxDecoration(
              gradient: LinearGradient(
                begin: AlignmentDirectional.centerStart,
                end: AlignmentDirectional.centerEnd,
                colors: [
                  (isDark ? Colors.white : Colors.black).withValues(alpha: 0.06),
                  (isDark ? Colors.white : Colors.black).withValues(alpha: 0.02),
                  (isDark ? Colors.white : Colors.black).withValues(alpha: 0.06),
                ],
              ),
            ),
          ),
        ],
      );
    }

    Widget surface = scrollBehavior == AppHeaderScrollBehavior.frosted
        ? ClipRect(
            child: BackdropFilter(
              filter: ImageFilter.blur(sigmaX: 12, sigmaY: 12),
              child: Container(
                color: surfaceColor,
                child: content,
              ),
            ),
          )
        : Container(
            color: surfaceColor,
            child: content,
          );

    return AnnotatedRegion<SystemUiOverlayStyle>(
      value: isDark ? SystemUiOverlayStyle.light : SystemUiOverlayStyle.dark,
      child: Material(
        color: Colors.transparent,
        child: surface,
      ),
    );
  }

  Color _surfaceColor(ThemeData theme, bool isDark) {
    switch (scrollBehavior) {
      case AppHeaderScrollBehavior.solid:
        return theme.appBarTheme.backgroundColor ?? theme.colorScheme.surface;
      case AppHeaderScrollBehavior.frosted:
        final base = theme.appBarTheme.backgroundColor ?? theme.colorScheme.surface;
        return base.withValues(alpha: isDark ? 0.85 : 0.92);
      case AppHeaderScrollBehavior.transparent:
        return Colors.transparent;
    }
  }

  Widget _buildLeading(BuildContext context) {
    if (leading != null) return leading!;
    if (!automaticallyImplyLeading) {
      return const SizedBox.shrink();
    }
    return IconButton(
      onPressed: () => Navigator.of(context).maybePop(),
      icon: const Icon(Icons.arrow_back_rounded),
      style: IconButton.styleFrom(
        minimumSize: const Size(AppA11y.minTouchTarget, AppA11y.minTouchTarget),
        tapTargetSize: MaterialTapTargetSize.shrinkWrap,
      ),
    );
  }

  List<Widget> _buildCenterRegion(ThemeData theme, Color foreground) {
    final titleChild = titleWidget ??
        (title != null
            ? Text(
                title!,
                style: theme.textTheme.titleLarge?.copyWith(color: foreground) ??
                    theme.textTheme.titleMedium?.copyWith(color: foreground),
                overflow: TextOverflow.ellipsis,
                maxLines: 1,
              )
            : null);
    if (titleChild == null && buildingSelectorWidget == null) {
      return [];
    }
    final list = <Widget>[
      if (titleChild != null) Expanded(child: titleChild),
      if (titleChild != null && buildingSelectorWidget != null)
        const SizedBox(width: AppSpacing.sm),
      if (buildingSelectorWidget != null) buildingSelectorWidget!,
    ];
    return list;
  }

  List<Widget> _buildEndRegion(BuildContext context, Color foreground) {
    final parts = <Widget>[];

    if (_hasPeriod) {
      parts.add(
        HeaderPeriodSelector(
          month: month!,
          year: year!,
          onMonthChanged: onMonthChanged!,
          onYearChanged: onYearChanged!,
        ),
      );
      parts.add(const SizedBox(width: AppSpacing.md));
    }

    if (onNotificationTap != null) {
      parts.add(
        NotificationIconButton(
          unreadCount: notificationCount ?? 0,
          onTap: onNotificationTap!,
        ),
      );
      parts.add(const SizedBox(width: AppSpacing.sm));
    }

    if (actions != null && actions!.isNotEmpty) {
      for (final action in actions!) {
        parts.add(action);
        parts.add(const SizedBox(width: AppSpacing.xs));
      }
      if (parts.isNotEmpty) parts.removeLast();
    }

    return parts;
  }
}
