import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:almalakya_mobile/core/design_system/tokens/design_system_tokens.dart';

class CollectorBottomTabBar extends StatefulWidget {
  const CollectorBottomTabBar({super.key});

  @override
  State<CollectorBottomTabBar> createState() => _CollectorBottomTabBarState();
}

class _CollectorBottomTabBarState extends State<CollectorBottomTabBar> {
  String _currentRoute = '/collector/payments';

  int _getCurrentIndex(String route) {
    if (route == '/collector/payments') return 0;
    if (route == '/collector/expenses') return 1;
    if (route == '/collector/bills') return 2;
    if (route == '/collector/tenants-portal') return 3;
    if (route == '/collector/advances') return 4;
    return 0;
  }

  void _navigateToTab(BuildContext context, int index) {
    switch (index) {
      case 0:
        context.go('/collector/payments');
        break;
      case 1:
        context.go('/collector/expenses');
        break;
      case 2:
        context.go('/collector/bills');
        break;
      case 3:
        context.go('/collector/tenants-portal');
        break;
      case 4:
        context.go('/collector/advances');
        break;
    }
  }

  @override
  Widget build(BuildContext context) {
    final currentLocation = GoRouterState.of(context).matchedLocation;

    if (currentLocation.startsWith('/collector') &&
        currentLocation != _currentRoute) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted) setState(() => _currentRoute = currentLocation);
      });
    }

    final index = _getCurrentIndex(currentLocation);

    return Directionality(
      textDirection: TextDirection.rtl,
      child: NavigationBar(
        elevation: AppElevation.level1,
        selectedIndex: index.clamp(0, 4),
        onDestinationSelected: (i) => _navigateToTab(context, i),
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.payment_outlined),
            selectedIcon: Icon(Icons.payment),
            label: 'المدفوعات',
          ),
          NavigationDestination(
            icon: Icon(Icons.receipt_long_outlined),
            selectedIcon: Icon(Icons.receipt_long),
            label: 'المصروفات',
          ),
          NavigationDestination(
            icon: Icon(Icons.description_outlined),
            selectedIcon: Icon(Icons.description),
            label: 'الفواتير',
          ),
          NavigationDestination(
            icon: Icon(Icons.support_agent_outlined),
            selectedIcon: Icon(Icons.support_agent),
            label: 'شكاوى',
          ),
          NavigationDestination(
            icon: Icon(Icons.account_balance_wallet_outlined),
            selectedIcon: Icon(Icons.account_balance_wallet),
            label: 'السلف',
          ),
        ],
      ),
    );
  }
}
