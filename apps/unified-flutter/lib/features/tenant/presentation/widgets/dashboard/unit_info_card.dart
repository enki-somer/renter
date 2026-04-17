import 'package:flutter/material.dart';
import 'package:almalakya_mobile/shared/widgets/animated_card.dart';
import 'package:almalakya_mobile/features/tenant/data/models/unit.dart';
import 'package:almalakya_mobile/features/tenant/data/models/building.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_spacing.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_radius.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_colors.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_typography.dart';
import 'dart:io';

class UnitInfoCard extends StatelessWidget {
  final Unit? unit;
  final Building? building;
  final int animationDelay;

  const UnitInfoCard({
    super.key,
    required this.unit,
    required this.building,
    this.animationDelay = 0,
  });

  @override
  Widget build(BuildContext context) {
    if (unit == null || building == null) {
      return const SizedBox.shrink();
    }

    final isIOS = Platform.isIOS;
    final theme = Theme.of(context);
    final currentUnit = unit!;
    final currentBuilding = building!;

    // Get building name with fallback logic
    final buildingName = (currentBuilding.nameAr.isNotEmpty)
        ? currentBuilding.nameAr
        : (currentBuilding.name != null && currentBuilding.name!.isNotEmpty)
            ? currentBuilding.name!
            : 'غير متوفر';

    return AnimatedCard(
      animationDelay: animationDelay,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                padding: EdgeInsets.all(AppSpacing.iconSpacing),
                decoration: BoxDecoration(
                  color: theme.primaryColor.withOpacity(0.1),
                  borderRadius: AppRadius.smAll,
                ),
                child: Icon(
                  Icons.home_outlined,
                  color: theme.primaryColor,
                  size: isIOS ? 20 : 24,
                ),
              ),
              AppSpacing.hMd,
              Text(
                'معلومات الوحدة',
                style: AppTypography.getTitle3(context),
              ),
            ],
          ),
          AppSpacing.vMd,
          _buildInfoRow(context, Icons.numbers, 'الوحدة', currentUnit.unitNumber),
          AppSpacing.vSm,
          _buildInfoRow(
            context,
            Icons.business,
            'البناية',
            buildingName,
          ),
          AppSpacing.vSm,
          _buildInfoRow(context, Icons.category, 'النوع', currentUnit.unitTypeAr),
        ],
      ),
    );
  }

  Widget _buildInfoRow(BuildContext context, IconData icon, String label, String value) {
    final isIOS = Platform.isIOS;
    final theme = Theme.of(context);
    
    return Row(
      children: [
        Icon(
          icon,
          size: isIOS ? 18 : 20,
          color: theme.textTheme.bodySmall?.color,
        ),
        AppSpacing.hMd,
        Expanded(
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                label,
                style: AppTypography.getBody(context),
              ),
              Text(
                value,
                style: AppTypography.getBody(context, weight: AppTypography.semiBold),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
