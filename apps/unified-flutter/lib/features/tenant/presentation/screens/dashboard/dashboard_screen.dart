import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:almalakya_mobile/features/tenant/presentation/providers/tenant_providers.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/top_app_bar.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/payment_status_card.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/recent_activity_section.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/contract_card.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/quick_actions_card.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/stats_overview_card.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/dashboard/unit_info_card.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/dashboard/dashboard_background.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/dashboard/dashboard_shimmer.dart';
import 'package:almalakya_mobile/shared/widgets/empty_state_widget.dart';
import 'package:almalakya_mobile/core/utils/mobile_ui_utils.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_spacing.dart';
import 'dart:io';

class DashboardScreen extends ConsumerWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final dashboardAsync = ref.watch(dashboardProvider);
    final theme = Theme.of(context);
    final isIOS = Platform.isIOS;

    return Scaffold(
      body: DashboardBackground(
        child: dashboardAsync.when(
          data: (dashboard) => Directionality(
            textDirection: TextDirection.rtl,
            child: _buildRefreshableContent(
              context: context,
              ref: ref,
              dashboard: dashboard,
              isIOS: isIOS,
            ),
          ),
          loading: () => const DashboardShimmer(),
          error: (error, stack) => _buildErrorState(context, ref, theme, error),
        ),
      ),
    );
  }

  Widget _buildRefreshableContent({
    required BuildContext context,
    required WidgetRef ref,
    required dynamic dashboard,
    required bool isIOS,
  }) {
    if (isIOS) {
      return CustomScrollView(
        physics: const BouncingScrollPhysics(),
        slivers: [
          CupertinoSliverRefreshControl(
            onRefresh: () async {
              ref.refresh(dashboardProvider);
              await Future.delayed(const Duration(milliseconds: 500));
            },
          ),
          ..._buildContent(context, dashboard, isIOS),
        ],
      );
    } else {
      return RefreshIndicator(
        onRefresh: () async {
          ref.refresh(dashboardProvider);
          await Future.delayed(const Duration(milliseconds: 500));
        },
        child: CustomScrollView(
          physics: const ClampingScrollPhysics(),
          slivers: _buildContent(context, dashboard, isIOS),
        ),
      );
    }
  }

  List<Widget> _buildContent(
      BuildContext context, dynamic dashboard, bool isIOS) {
    int animationDelay = 0;
    final safeArea = MobileUIUtils.getSafeAreaPadding(
      context,
      bottom: true,
    );

    return [
      // Top App Bar
      SliverToBoxAdapter(
        child: TopAppBar(dashboard: dashboard),
      ),
      // Main Content
      SliverPadding(
        padding: EdgeInsets.symmetric(
          horizontal: AppSpacing.screenPadding,
          vertical: AppSpacing.sm,
        ),
        sliver: SliverList(
          delegate: SliverChildListDelegate([
            // Unit Information Card
            if (dashboard.unit != null && dashboard.building != null) ...[
              UnitInfoCard(
                unit: dashboard.unit,
                building: dashboard.building,
                animationDelay: animationDelay,
              ),
            ],
            // Contract Card
            ContractCard(
              dashboard: dashboard,
            ),
            AppSpacing.vMd,
            // Payment Status Cards
            PaymentStatusCard(dashboard: dashboard),
            AppSpacing.vXl,
            // Quick Actions
            const QuickActionsCard(),
            AppSpacing.vXl,
            // Stats Overview
            const StatsOverviewCard(),
            AppSpacing.vXl,
            // Recent Activities
            const RecentActivitySection(),
            // No Active Lease Message
            if (dashboard.lease == null) ...[
              AppSpacing.vXl,
              _buildNoLeaseWarning(context),
            ],
            // Bottom padding to avoid content hiding behind bottom nav
            SizedBox(height: safeArea.bottom + AppSpacing.bottomNavHeight + AppSpacing.lg),
          ]),
        ),
      ),
    ];
  }

  Widget _buildNoLeaseWarning(BuildContext context) {
    final theme = Theme.of(context);
    final isIOS = Platform.isIOS;

    return Container(
      padding: EdgeInsets.all(isIOS ? 20 : 24),
      decoration: BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [
            Colors.orange.withOpacity(0.1),
            Colors.orange.withOpacity(0.05),
          ],
        ),
        borderRadius: BorderRadius.circular(isIOS ? 12 : 16),
        border: Border.all(
          color: Colors.orange.withOpacity(0.3),
          width: 1,
        ),
      ),
      child: Column(
        children: [
          TweenAnimationBuilder<double>(
            tween: Tween(begin: 0.0, end: 1.0),
            duration: const Duration(milliseconds: 600),
            curve: Curves.elasticOut,
            builder: (context, value, child) {
              return Transform.scale(
                scale: value,
                child: child,
              );
            },
            child: Icon(
              Icons.warning_amber_rounded,
              color: Colors.orange,
              size: isIOS ? 48 : 56,
            ),
          ),
          const SizedBox(height: 16),
          Text(
            'لا يوجد عقد نشط',
            style: TextStyle(
              fontSize: isIOS ? 18 : 20,
              fontWeight: FontWeight.bold,
              color: theme.textTheme.titleLarge?.color,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            'يرجى الاتصال بالإدارة',
            style: TextStyle(
              fontSize: isIOS ? 14 : 16,
              color: theme.textTheme.bodySmall?.color,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildErrorState(
    BuildContext context,
    WidgetRef ref,
    ThemeData theme,
    Object error,
  ) {
    return EmptyStateWidget(
      icon: Icons.error_outline,
      title: 'حدث خطأ',
      subtitle: error.toString(),
      actionLabel: 'إعادة المحاولة',
      onAction: () => ref.refresh(dashboardProvider),
      iconColor: theme.colorScheme.error,
    );
  }
}
