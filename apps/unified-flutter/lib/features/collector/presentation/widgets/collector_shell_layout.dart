import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:almalakya_mobile/core/design_system/design_system.dart';
import 'package:almalakya_mobile/features/collector/presentation/providers/collector_providers.dart';
import 'package:almalakya_mobile/features/collector/presentation/widgets/collector_bottom_tab_bar.dart';
import 'package:almalakya_mobile/features/collector/presentation/widgets/collector_building_bar.dart';
import 'package:almalakya_mobile/features/common/presentation/providers/notification_provider.dart';
import 'package:go_router/go_router.dart';

/// Shell for collector tab routes: AppHeader with building selector + period + notifications + body + bottom nav.
class CollectorShellLayout extends ConsumerWidget {
  const CollectorShellLayout({super.key, required this.child});

  final Widget child;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final month = ref.watch(collectorMonthProvider);
    final year = ref.watch(collectorYearProvider);
    final unreadAsync = ref.watch(notificationUnreadCountProvider);
    final unreadCount = unreadAsync.valueOrNull ?? 0;
    final topPadding = MediaQuery.of(context).padding.top;

    return Scaffold(
      extendBody: true,
      appBar: PreferredSize(
        preferredSize: Size.fromHeight(kToolbarHeight + topPadding),
        child: AppHeader(
          titleWidget: const CollectorBuildingHeader(),
          automaticallyImplyLeading: false,
          month: month,
          year: year,
          onMonthChanged: (m) =>
              ref.read(collectorMonthProvider.notifier).state = m,
          onYearChanged: (y) =>
              ref.read(collectorYearProvider.notifier).state = y,
          notificationCount: unreadCount,
          onNotificationTap: () => context.push('/collector/notifications'),
        ),
      ),
      body: child,
      bottomNavigationBar: const CollectorBottomTabBar(),
    );
  }
}
