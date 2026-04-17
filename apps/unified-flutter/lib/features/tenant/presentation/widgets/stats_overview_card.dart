import 'package:flutter/material.dart';
import 'dart:io';
import 'package:almalakya_mobile/shared/widgets/animated_card.dart';
import 'package:almalakya_mobile/shared/animations/number_morph.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_spacing.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_radius.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_colors.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_typography.dart';

class StatsOverviewCard extends StatelessWidget {
  final int? paymentsThisYear;
  final int? activeComplaints;
  final double? totalPaid;

  const StatsOverviewCard({
    super.key,
    this.paymentsThisYear,
    this.activeComplaints,
    this.totalPaid,
  });

  @override
  Widget build(BuildContext context) {
    final isIOS = Platform.isIOS;
    final theme = Theme.of(context);

    return AnimatedCard(
      animationDelay: 300,
      gradient: AppColors.cardGradient(theme.primaryColor, opacity: 0.08),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'نظرة عامة',
            style: AppTypography.getTitle3(context),
          ),
          AppSpacing.vLg,
          if (paymentsThisYear != null) ...[
            _buildStatItem(
              context,
              icon: Icons.receipt_long,
              label: 'المدفوعات هذا العام',
              value: paymentsThisYear!.toDouble(),
              color: Colors.blue,
              isIOS: isIOS,
            ),
            AppSpacing.vMd,
            _buildDivider(context, isIOS),
            AppSpacing.vMd,
          ],
          if (activeComplaints != null) ...[
            _buildStatItem(
              context,
              icon: Icons.build,
              label: 'الشكاوى النشطة',
              value: activeComplaints!.toDouble(),
              color: Colors.orange,
              isIOS: isIOS,
            ),
            if (totalPaid != null) ...[
              AppSpacing.vMd,
              _buildDivider(context, isIOS),
              AppSpacing.vMd,
            ],
          ],
          if (totalPaid != null)
            _buildStatItem(
              context,
              icon: Icons.account_balance_wallet,
              label: 'إجمالي المدفوع',
              value: totalPaid!,
              color: Colors.green,
              isIOS: isIOS,
              isAmount: true,
            ),
        ],
      ),
    );
  }

  Widget _buildStatItem(
    BuildContext context, {
    required IconData icon,
    required String label,
    required double value,
    required Color color,
    required bool isIOS,
    bool isAmount = false,
  }) {
    final theme = Theme.of(context);

    return Row(
      children: [
        Container(
          width: isIOS ? 44 : 48,
          height: isIOS ? 44 : 48,
          decoration: BoxDecoration(
            color: color.withOpacity(0.15),
            borderRadius: AppRadius.smAll,
            border: Border.all(
              color: color.withOpacity(0.3),
              width: 1,
            ),
          ),
          child: Icon(
            icon,
            color: color,
            size: isIOS ? 22 : 24,
          ),
        ),
        const SizedBox(width: 16),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                label,
                style: TextStyle(
                  fontSize: isIOS ? 13 : 14,
                  color: theme.textTheme.bodySmall?.color,
                ),
              ),
              const SizedBox(height: 4),
              if (isAmount)
                NumberMorph(
                  value: value,
                  suffix: ' د.ع',
                  decimals: 0,
                  style: AppTypography.title3Style(
                    color: theme.textTheme.titleLarge?.color,
                  ),
                )
              else
                NumberMorph(
                  value: value,
                  decimals: 0,
                  style: AppTypography.title3Style(
                    color: theme.textTheme.titleLarge?.color,
                  ),
                ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildDivider(BuildContext context, bool isIOS) {
    final theme = Theme.of(context);
    return Container(
      height: 1,
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: [
            Colors.transparent,
            theme.dividerColor.withOpacity(0.3),
            Colors.transparent,
          ],
        ),
      ),
    );
  }
}
