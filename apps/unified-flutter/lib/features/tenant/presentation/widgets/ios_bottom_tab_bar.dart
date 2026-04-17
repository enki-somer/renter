import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:go_router/go_router.dart';
import 'dart:ui';
import 'dart:io';
import 'package:almalakya_mobile/core/tenant_design_system/app_spacing.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_radius.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_shadows.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_colors.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_animations.dart';
import 'package:almalakya_mobile/core/utils/haptic_utils.dart';

/// Custom iOS-native bottom tab bar with glassmorphism
class IOSBottomTabBar extends StatefulWidget {
  const IOSBottomTabBar({super.key});

  @override
  State<IOSBottomTabBar> createState() => _IOSBottomTabBarState();
}

class _IOSBottomTabBarState extends State<IOSBottomTabBar>
    with SingleTickerProviderStateMixin {
  String _currentRoute = '/tenant';
  late AnimationController _indicatorController;

  @override
  void initState() {
    super.initState();
    _indicatorController = AnimationController(
      duration: AppAnimations.medium,
      vsync: this,
    );
  }

  @override
  void dispose() {
    _indicatorController.dispose();
    super.dispose();
  }

  int _getCurrentIndex(String route) {
    if (route == '/tenant/profile') return 0;
    if (route == '/tenant/bills') return 1;
    if (route == '/tenant/complaints') return 2;
    if (route == '/tenant/payments') return 3;
    if (route == '/tenant') return 4;
    return 4;
  }

  void _updateRoute(String newRoute) {
    if (_currentRoute != newRoute) {
      setState(() {
        _currentRoute = newRoute;
      });
      _indicatorController.forward(from: 0.0);
    }
  }

  void _navigateToTab(BuildContext context, int index) {
    HapticUtils.tabChange();
    
    switch (index) {
      case 0:
        context.go('/tenant');
        break;
      case 1:
        context.go('/tenant/bills');
        break;
      case 2:
        context.go('/tenant/complaints');
        break;
      case 3:
        context.go('/tenant/payments');
        break;
      case 4:
        context.go('/tenant/profile');
        break;
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final currentLocation = GoRouterState.of(context).matchedLocation;
    final isIOS = Platform.isIOS;

    // Update route if it changed
    if (currentLocation.startsWith('/tenant') && currentLocation != _currentRoute) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted) {
          _updateRoute(currentLocation);
        }
      });
    }

    final currentIndex = _getCurrentIndex(currentLocation);

    return Directionality(
      textDirection: TextDirection.rtl,
      child: Container(
        margin: EdgeInsets.only(
          left: AppSpacing.md,
          right: AppSpacing.md,
          bottom: isIOS ? AppSpacing.md : AppSpacing.sm,
        ),
        decoration: BoxDecoration(
          borderRadius: AppRadius.lgAll,
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.15),
              blurRadius: 20,
              offset: const Offset(0, 10),
              spreadRadius: 0,
            ),
          ],
        ),
        child: ClipRRect(
          borderRadius: AppRadius.lgAll,
          child: BackdropFilter(
            filter: ImageFilter.blur(
              sigmaX: 40,
              sigmaY: 40,
            ),
            child: Container(
              height: 70,
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                  colors: isDark
                      ? [
                          Colors.grey[900]!.withOpacity(0.95),
                          Colors.black.withOpacity(0.9),
                        ]
                      : [
                          Colors.white.withOpacity(0.95),
                          Colors.white.withOpacity(0.9),
                        ],
                ),
                borderRadius: AppRadius.lgAll,
                border: Border.all(
                  color: isDark
                      ? Colors.white.withOpacity(0.15)
                      : Colors.black.withOpacity(0.08),
                  width: 0.5,
                ),
              ),
              child: SafeArea(
                top: false,
                child: Padding(
                  padding: EdgeInsets.symmetric(
                    horizontal: 8,
                    vertical: 8,
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceAround,
                    children: [
                      _buildTabItem(
                        context: context,
                        index: 4,
                        icon: Icons.person_outline,
                        activeIcon: Icons.person,
                        label: 'حسابي',
                        isActive: currentIndex == 0,
                        onTap: () => _navigateToTab(context, 0),
                      ),
                      _buildTabItem(
                        context: context,
                        index: 1,
                        icon: Icons.receipt_outlined,
                        activeIcon: Icons.receipt,
                        label: 'الفواتير',
                        isActive: currentIndex == 1,
                        onTap: () => _navigateToTab(context, 1),
                      ),
                      _buildTabItem(
                        context: context,
                        index: 2,
                        icon: Icons.message_outlined,
                        activeIcon: Icons.message,
                        label: 'الخدمات',
                        isActive: currentIndex == 2,
                        onTap: () => _navigateToTab(context, 2),
                      ),
                      _buildTabItem(
                        context: context,
                        index: 3,
                        icon: Icons.payment_outlined,
                        activeIcon: Icons.payment,
                        label: 'المدفوعات',
                        isActive: currentIndex == 3,
                        onTap: () => _navigateToTab(context, 3),
                      ),
                      _buildTabItem(
                        context: context,
                        index: 0,
                        icon: Icons.home_outlined,
                        activeIcon: Icons.home,
                        label: 'الرئيسية',
                        isActive: currentIndex == 4,
                        onTap: () => _navigateToTab(context, 4),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildTabItem({
    required BuildContext context,
    required int index,
    required IconData icon,
    required IconData activeIcon,
    required String label,
    required bool isActive,
    required VoidCallback onTap,
  }) {
    final theme = Theme.of(context);

    return Expanded(
      child: GestureDetector(
        onTap: () {
          HapticUtils.selection();
          onTap();
        },
        behavior: HitTestBehavior.opaque,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(
              isActive ? activeIcon : icon,
              color: isActive ? theme.primaryColor : Colors.grey[600],
              size: 24,
            ),
            SizedBox(height: 4),
            Text(
              label,
              maxLines: 1,
              overflow: TextOverflow.clip,
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 10,
                fontWeight: isActive ? FontWeight.w600 : FontWeight.w500,
                color: isActive
                    ? theme.primaryColor
                    : theme.textTheme.bodySmall?.color,
                height: 1.0,
                letterSpacing: -0.2,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
