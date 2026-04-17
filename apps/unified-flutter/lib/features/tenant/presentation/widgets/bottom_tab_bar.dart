import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:go_router/go_router.dart';
import 'package:animated_notch_bottom_bar/animated_notch_bottom_bar/animated_notch_bottom_bar.dart';
import 'package:almalakya_mobile/core/utils/haptic_utils.dart';
import 'dart:io';

class BottomTabBar extends StatefulWidget {
  const BottomTabBar({super.key});

  @override
  State<BottomTabBar> createState() => _BottomTabBarState();
}

class _BottomTabBarState extends State<BottomTabBar> {
  late NotchBottomBarController _controller;
  String _currentRoute = '/tenant';

  @override
  void initState() {
    super.initState();
    _controller =
        NotchBottomBarController(index: _getCurrentIndex(_currentRoute));
  }

  @override
  void dispose() {
    _controller.dispose();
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
      _controller.jumpTo(_getCurrentIndex(newRoute));
    }
  }

  void _navigateToTab(BuildContext context, int index) {
    // Add haptic feedback for iOS
    HapticUtils.selection();
    
    switch (index) {
      case 0:
        context.go('/tenant/profile');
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
        context.go('/tenant');
        break;
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final isIOS = Platform.isIOS;
    final currentLocation = GoRouterState.of(context).matchedLocation;

    // Update route if it changed (only for tenant routes)
    if (currentLocation.startsWith('/tenant') &&
        currentLocation != _currentRoute) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted) {
          _updateRoute(currentLocation);
        }
      });
    }

    // Wrap in RepaintBoundary for performance optimization
    return RepaintBoundary(
      child: Directionality(
        textDirection: TextDirection.rtl,
        child: AnimatedNotchBottomBar(
          notchBottomBarController: _controller,
          color: isDark ? Colors.grey[900]! : Colors.white,
          showLabel: true,
          notchColor: isIOS 
              ? Colors.white.withOpacity(0.9)
              : const Color.fromARGB(169, 255, 255, 255),
          kBottomRadius: isIOS ? 20 : 20,
          kIconSize: 24,
          bottomBarItems: [
            BottomBarItem(
              inActiveItem: Icon(Icons.person_outline, color: Colors.grey[600]),
              activeItem: Icon(Icons.person, color: theme.primaryColor),
              itemLabel: 'حسابي',
            ),
            BottomBarItem(
              inActiveItem: Icon(Icons.receipt, color: Colors.grey[600]),
              activeItem: Icon(Icons.receipt, color: theme.primaryColor),
              itemLabel: 'الفواتير',
            ),
            BottomBarItem(
              inActiveItem: Icon(Icons.message, color: Colors.grey[600]),
              activeItem: Icon(Icons.message, color: theme.primaryColor),
              itemLabel: 'الخدمات',
            ),
            BottomBarItem(
              inActiveItem: Icon(Icons.payment, color: Colors.grey[600]),
              activeItem: Icon(Icons.payment, color: theme.primaryColor),
              itemLabel: 'المدفوعات',
            ),
            BottomBarItem(
              inActiveItem: Icon(Icons.home_outlined, color: Colors.grey[600]),
              activeItem: Icon(Icons.home, color: theme.primaryColor),
              itemLabel: 'الرئيسية',
            ),
          ],
          onTap: (index) {
            _navigateToTab(context, index);
          },
        ),
      ),
    );
  }
}
