import 'package:flutter/material.dart';
import 'package:animated_notch_bottom_bar/animated_notch_bottom_bar/animated_notch_bottom_bar.dart';
import 'package:almalakya_mobile/core/theme/app_colors.dart';
import 'package:almalakya_mobile/design/icons/app_icon.dart';
import 'package:almalakya_mobile/design/icons/icon_registry.dart';
import 'package:almalakya_mobile/design/icons/icon_config.dart';

enum OwnerTabType {
  overview,
  buildings,
  receipts,
  expenses,
  activity,
  insurances,
}

class BottomTabBar extends StatefulWidget {
  final OwnerTabType activeTab;
  final Function(OwnerTabType) onTabChanged;
  final bool showInsuranceTab;

  const BottomTabBar({
    super.key,
    required this.activeTab,
    required this.onTabChanged,
    this.showInsuranceTab = false,
  });

  @override
  State<BottomTabBar> createState() => _BottomTabBarState();
}

class _BottomTabBarState extends State<BottomTabBar> {
  late NotchBottomBarController _controller;

  @override
  void initState() {
    super.initState();
    _controller =
        NotchBottomBarController(index: _getIndexForTab(widget.activeTab));
  }

  @override
  void didUpdateWidget(BottomTabBar oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.activeTab != widget.activeTab) {
      _controller.jumpTo(_getIndexForTab(widget.activeTab));
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  int _getIndexForTab(OwnerTabType tab) {
    switch (tab) {
      case OwnerTabType.activity:
      case OwnerTabType.insurances:
        return 0; // Both map to the first tab (Activity or More)
      case OwnerTabType.buildings:
        return 1;
      case OwnerTabType.receipts:
        return 2;
      case OwnerTabType.expenses:
        return 3;
      case OwnerTabType.overview:
        return 4;
    }
  }

  void _onTabTapped(int index) {
    if (widget.showInsuranceTab && index == 0) {
      // Show more menu
      _showMoreMenu();
    } else {
      // Navigate to the tab
      switch (index) {
        case 0:
          widget.onTabChanged(OwnerTabType.activity);
          break;
        case 1:
          widget.onTabChanged(OwnerTabType.buildings);
          break;
        case 2:
          widget.onTabChanged(OwnerTabType.receipts);
          break;
        case 3:
          widget.onTabChanged(OwnerTabType.expenses);
          break;
        case 4:
          widget.onTabChanged(OwnerTabType.overview);
          break;
      }
    }
  }

  void _showMoreMenu() {
    final config = IconConfig.instance;
    final provider = config.resolveProvider(context);

    showModalBottomSheet(
      context: context,
      backgroundColor: Colors.transparent,
      builder: (context) => Container(
        decoration: BoxDecoration(
          color: Theme.of(context).brightness == Brightness.dark
              ? AppColors.lightSurface
              : Colors.white,
          borderRadius: const BorderRadius.vertical(top: Radius.circular(20)),
        ),
        child: SafeArea(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const SizedBox(height: 8),
              Container(
                width: 40,
                height: 4,
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
              const SizedBox(height: 16),
              ListTile(
                leading: Icon(
                  IconRegistry.getIcon(AppIcon.activity, provider),
                  color: widget.activeTab == OwnerTabType.activity
                      ? AppColors.lightPrimary
                      : const Color.fromARGB(255, 255, 255, 255),
                ),
                title: Text(
                  'الأنشطة',
                  style: TextStyle(
                    color: widget.activeTab == OwnerTabType.activity
                        ? AppColors.lightPrimary
                        : AppColors.lightTextPrimary,
                    fontWeight: widget.activeTab == OwnerTabType.activity
                        ? FontWeight.bold
                        : FontWeight.normal,
                  ),
                ),
                onTap: () {
                  Navigator.pop(context);
                  widget.onTabChanged(OwnerTabType.activity);
                },
              ),
              ListTile(
                leading: Icon(
                  IconRegistry.getIcon(AppIcon.insurances, provider),
                  color: widget.activeTab == OwnerTabType.insurances
                      ? AppColors.lightPrimary
                      : Colors.grey[400],
                ),
                title: Text(
                  'التأمينات',
                  style: TextStyle(
                    color: widget.activeTab == OwnerTabType.insurances
                        ? AppColors.lightPrimary
                        : AppColors.lightTextPrimary,
                    fontWeight: widget.activeTab == OwnerTabType.insurances
                        ? FontWeight.bold
                        : FontWeight.normal,
                  ),
                ),
                onTap: () {
                  Navigator.pop(context);
                  widget.onTabChanged(OwnerTabType.insurances);
                },
              ),
              const SizedBox(height: 16),
            ],
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final config = IconConfig.instance;
    final provider = config.resolveProvider(context);

    // Get screen width for responsive spacing
    final screenWidth = MediaQuery.of(context).size.width;
    final isSmallScreen = screenWidth < 360;

    // Determine if "More" tab should be highlighted
    final isMoreMenuActive = widget.showInsuranceTab &&
        (widget.activeTab == OwnerTabType.activity ||
            widget.activeTab == OwnerTabType.insurances);

    // Build bottom bar items based on insurance tab visibility
    List<BottomBarItem> bottomBarItems;

    if (widget.showInsuranceTab) {
      // Show: More, Buildings, Receipts, Expenses, Overview
      bottomBarItems = [
        BottomBarItem(
          inActiveItem: Icon(Icons.more_horiz, color: Colors.grey[600]),
          activeItem: Icon(
            Icons.more_horiz,
            color: isMoreMenuActive ? theme.primaryColor : Colors.grey[600],
          ),
          itemLabel: 'المزيد',
        ),
        BottomBarItem(
          inActiveItem: Icon(
            IconRegistry.getIcon(AppIcon.buildings, provider),
            color: Colors.white,
          ),
          activeItem: Icon(
            IconRegistry.getIcon(AppIcon.buildings, provider),
            color: theme.primaryColor,
          ),
          itemLabel: 'المباني',
        ),
        BottomBarItem(
          inActiveItem: Icon(
            IconRegistry.getIcon(AppIcon.receipts, provider),
            color: Colors.white,
          ),
          activeItem: Icon(
            IconRegistry.getIcon(AppIcon.receipts, provider),
            color: theme.primaryColor,
          ),
          itemLabel: 'الإيصالات',
        ),
        BottomBarItem(
          inActiveItem: Icon(
            IconRegistry.getIcon(AppIcon.expenses, provider),
            color: Colors.white,
          ),
          activeItem: Icon(
            IconRegistry.getIcon(AppIcon.expenses, provider),
            color: theme.primaryColor,
          ),
          itemLabel: 'المصروفات',
        ),
        BottomBarItem(
          inActiveItem: Icon(
            IconRegistry.getIcon(AppIcon.overview, provider),
            color: Colors.white,
          ),
          activeItem: Icon(
            IconRegistry.getIcon(AppIcon.overview, provider),
            color: theme.primaryColor,
          ),
          itemLabel: 'نظرة عامة',
        ),
      ];
    } else {
      // Show: Activity, Buildings, Receipts, Expenses, Overview
      bottomBarItems = [
        BottomBarItem(
          inActiveItem: Icon(
            IconRegistry.getIcon(AppIcon.activity, provider),
            color: Colors.white,
          ),
          activeItem: Icon(
            IconRegistry.getIcon(AppIcon.activity, provider),
            color: theme.primaryColor,
          ),
          itemLabel: 'الأنشطة',
        ),
        BottomBarItem(
          inActiveItem: Icon(
            IconRegistry.getIcon(AppIcon.buildings, provider),
            color: Colors.white,
          ),
          activeItem: Icon(
            IconRegistry.getIcon(AppIcon.buildings, provider),
            color: theme.primaryColor,
          ),
          itemLabel: 'المباني',
        ),
        BottomBarItem(
          inActiveItem: Icon(
            IconRegistry.getIcon(AppIcon.receipts, provider),
            color: Colors.white,
          ),
          activeItem: Icon(
            IconRegistry.getIcon(AppIcon.receipts, provider),
            color: theme.primaryColor,
          ),
          itemLabel: 'الإيصالات',
        ),
        BottomBarItem(
          inActiveItem: Icon(
            IconRegistry.getIcon(AppIcon.expenses, provider),
            color: Colors.white,
          ),
          activeItem: Icon(
            IconRegistry.getIcon(AppIcon.expenses, provider),
            color: theme.primaryColor,
          ),
          itemLabel: 'المصروفات',
        ),
        BottomBarItem(
          inActiveItem: Icon(
            IconRegistry.getIcon(AppIcon.overview, provider),
            color: Colors.white,
          ),
          activeItem: Icon(
            IconRegistry.getIcon(AppIcon.overview, provider),
            color: theme.primaryColor,
          ),
          itemLabel: 'نظرة عامة',
        ),
      ];
    }

    return Directionality(
      textDirection: TextDirection.rtl,
      child: AnimatedNotchBottomBar(
        notchBottomBarController: _controller,
        color: isDark ? Colors.grey[900]! : Colors.white,
        showLabel: true,
        notchColor: const Color.fromARGB(169, 255, 255, 255),
        kBottomRadius: 20,
        kIconSize: 24,
        bottomBarItems: bottomBarItems,
        onTap: _onTabTapped,
      ),
    );
  }
}
