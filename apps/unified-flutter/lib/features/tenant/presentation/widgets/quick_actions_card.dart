import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import 'package:flutter/services.dart';
import 'package:go_router/go_router.dart';
import 'dart:io';
import 'package:almalakya_mobile/shared/widgets/animated_card.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_spacing.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_radius.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_colors.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_shadows.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_typography.dart';
import 'package:almalakya_mobile/core/utils/haptic_utils.dart';

class QuickActionsCard extends StatelessWidget {
  final int? pendingBillsCount;
  final int? pendingComplaintsCount;

  const QuickActionsCard({
    super.key,
    this.pendingBillsCount,
    this.pendingComplaintsCount,
  });

  @override
  Widget build(BuildContext context) {
    final isIOS = Platform.isIOS;
    final theme = Theme.of(context);

    return AnimatedCard(
      animationDelay: 200,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'إجراءات سريعة',
            style: AppTypography.getTitle3(context),
          ),
          AppSpacing.vLg,
          Row(
            children: [
              Expanded(
                child: _buildActionButton(
                  context,
                  icon: Icons.receipt_long,
                  label: 'الفواتير',
                  route: '/tenant/bills',
                  badgeCount: pendingBillsCount,
                  color: AppColors.blue,
                  isIOS: isIOS,
                ),
              ),
              AppSpacing.hLg,
              Expanded(
                child: _buildActionButton(
                  context,
                  icon: Icons.payment,
                  label: 'المدفوعات',
                  route: '/tenant/payments',
                  color: AppColors.green,
                  isIOS: isIOS,
                ),
              ),
            ],
          ),
          AppSpacing.vLg,
          Row(
            children: [
              Expanded(
                child: _buildActionButton(
                  context,
                  icon: Icons.build,
                  label: 'الشكاوى',
                  route: '/tenant/complaints',
                  badgeCount: pendingComplaintsCount,
                  color: AppColors.orange,
                  isIOS: isIOS,
                ),
              ),
              AppSpacing.hLg,
              Expanded(
                child: _buildActionButton(
                  context,
                  icon: Icons.rule,
                  label: 'القواعد',
                  route: '/tenant/rules',
                  color: AppColors.purple,
                  isIOS: isIOS,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildActionButton(
    BuildContext context, {
    required IconData icon,
    required String label,
    required String route,
    required Color color,
    required bool isIOS,
    int? badgeCount,
  }) {
    final theme = Theme.of(context);

    Widget buttonContent = Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        Stack(
          clipBehavior: Clip.none,
          children: [
            Container(
              width: isIOS ? 56 : 64,
              height: isIOS ? 56 : 64,
              decoration: BoxDecoration(
                gradient: AppColors.primaryGradient(color),
                borderRadius: AppRadius.mdAll,
                boxShadow: AppShadows.colored(color, opacity: 0.18),
              ),
              child: Icon(
                icon,
                color: Colors.white,
                size: isIOS ? 28 : 32,
              ),
            ),
            if (badgeCount != null && badgeCount > 0)
              Positioned(
                top: -4,
                left: -4,
                child: Container(
                  padding: const EdgeInsets.all(4),
                  decoration: const BoxDecoration(
                    color: Colors.red,
                    shape: BoxShape.circle,
                  ),
                  child: Text(
                    badgeCount > 9 ? '9+' : badgeCount.toString(),
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 10,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ),
          ],
        ),
        const SizedBox(height: 8),
        Text(
          label,
          style: TextStyle(
            fontSize: isIOS ? 13 : 14,
            fontWeight: FontWeight.w600,
            color: theme.textTheme.bodyMedium?.color,
          ),
        ),
      ],
    );

    if (isIOS) {
      return GestureDetector(
        onTap: () {
          HapticUtils.buttonPress();
          context.go(route);
        },
        child: TweenAnimationBuilder<double>(
          tween: Tween(begin: 1.0, end: 1.0),
          duration: const Duration(milliseconds: 200),
          builder: (context, value, child) {
            return Transform.scale(
              scale: value,
              child: child,
            );
          },
          child: buttonContent,
        ),
      );
    } else {
      return Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: () => context.go(route),
          borderRadius: BorderRadius.circular(isIOS ? 12 : 16),
          child: Padding(
            padding: const EdgeInsets.all(8),
            child: buttonContent,
          ),
        ),
      );
    }
  }
}
