import 'package:flutter/material.dart';
import '../../domain/models/owner_building.dart';
import 'package:almalakya_mobile/core/theme/owner_ui.dart';
import '../utils/platform_utils.dart';
import 'package:almalakya_mobile/design/icons/app_icon.dart';
import 'package:almalakya_mobile/design/icons/app_icon_widget.dart';

/// Premium building selector with native bottom sheet
class PremiumBuildingSelector extends StatelessWidget {
  final List<OwnerBuilding> buildings;
  final String? selectedBuildingId;
  final ValueChanged<String?> onBuildingSelected;

  const PremiumBuildingSelector({
    super.key,
    required this.buildings,
    this.selectedBuildingId,
    required this.onBuildingSelected,
  });

  @override
  Widget build(BuildContext context) {
    // Find selected building name
    String selectedName = 'جميع المباني';
    if (selectedBuildingId != null) {
      try {
        final building = buildings.firstWhere(
          (b) => b.building.id == selectedBuildingId,
        );
        selectedName = building.building.nameAr;
      } catch (_) {}
    }

    return InkWell(
      onTap: () async {
        PlatformUtils.selectionClick();
        await showModalBottomSheet(
          context: context,
          backgroundColor: AppColors.lightSurface,
          shape: const RoundedRectangleBorder(
            borderRadius: BorderRadius.vertical(
              top: Radius.circular(AppRadius.lgCard),
            ),
          ),
          builder: (context) => _BuildingSelectionSheet(
            buildings: buildings,
            selectedId: selectedBuildingId,
            onSelect: onBuildingSelected,
          ),
        );
      },
      borderRadius: BorderRadius.circular(AppRadius.lgCard),
      child: Container(
        padding: const EdgeInsets.symmetric(
          vertical: AppSpacing.lg,
          horizontal: AppSpacing.lg,
        ),
        decoration: BoxDecoration(
          color: AppColors.lightSurface,
          borderRadius: BorderRadius.circular(AppRadius.lgCard),
          border: Border.all(color: AppColors.lightDivider),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Row(
              children: [
                const AppIconWidget(
                  AppIcon.apartmentRounded,
                  color: AppColors.accentNeutral,
                  size: AppOwnerExtensions.iconMd,
                ),
                const SizedBox(width: AppSpacing.sm),
                Text(
                  selectedName,
                  style: AppFinanceTextStyles.titleMedium.copyWith(
                    color: AppColors.lightTextPrimary,
                  ),
                ),
              ],
            ),
            const AppIconWidget(
              AppIcon.keyboardArrowDown,
              color: AppColors.lightTextSecondary,
            ),
          ],
        ),
      ),
    );
  }
}

class _BuildingSelectionSheet extends StatelessWidget {
  final List<OwnerBuilding> buildings;
  final String? selectedId;
  final ValueChanged<String?> onSelect;

  const _BuildingSelectionSheet({
    required this.buildings,
    required this.selectedId,
    required this.onSelect,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: AppSpacing.lg),
      // Max height constraint to avoid full screen on large lists
      constraints: BoxConstraints(
        maxHeight: MediaQuery.of(context).size.height * 0.7,
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Handle
          Center(
            child: Container(
              width: 40,
              height: 4,
              decoration: BoxDecoration(
                color: AppColors.lightTextHint.withOpacity(0.3),
                borderRadius: BorderRadius.circular(2),
              ),
            ),
          ),
          const SizedBox(height: AppSpacing.lg),
          
          // Title
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: AppSpacing.lg),
            child: Text(
              'اختر العقار',
              style: AppTextStyles.displayMedium(color: AppColors.lightTextPrimary).copyWith(
                color: AppColors.lightTextPrimary,
              ),
            ),
          ),
          const SizedBox(height: AppSpacing.lg),

          // List
          Flexible(
            child: ListView(
              shrinkWrap: true,
              children: [
                // All Buildings Option
                _BuildingOption(
                  label: 'جميع المباني',
                  isSelected: selectedId == null,
                  onTap: () {
                    onSelect(null);
                    Navigator.pop(context);
                  },
                ),
                const Divider(color: AppColors.lightDivider, height: 1),
                
                // Building List
                ...buildings.map((b) => _BuildingOption(
                  label: b.building.nameAr,
                  subtitle: '${b.totalUnits} وحدة',
                  isSelected: b.building.id == selectedId,
                  onTap: () {
                    onSelect(b.building.id);
                    Navigator.pop(context);
                  },
                )),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _BuildingOption extends StatelessWidget {
  final String label;
  final String? subtitle;
  final bool isSelected;
  final VoidCallback onTap;

  const _BuildingOption({
    required this.label,
    this.subtitle,
    required this.isSelected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(
          horizontal: AppSpacing.lg,
          vertical: AppSpacing.lg,
        ),
        color: isSelected ? AppColors.lightPrimary.withOpacity(0.1) : null,
        child: Row(
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    label,
                    style: AppFinanceTextStyles.titleMedium.copyWith(
                      color: isSelected ? AppColors.lightPrimary : AppColors.lightTextPrimary,
                    ),
                  ),
                  if (subtitle != null) ...[
                    const SizedBox(height: 4),
                    Text(
                      subtitle!,
                      style: AppTextStyles.bodyMedium(color: AppColors.lightTextPrimary).copyWith(
                        color: AppColors.lightTextHint,
                      ),
                    ),
                  ],
                ],
              ),
            ),
            if (isSelected)
              const AppIconWidget(
                AppIcon.checkCircleRounded,
                color: AppColors.lightPrimary,
                size: AppOwnerExtensions.iconMd,
              ),
          ],
        ),
      ),
    );
  }
}
