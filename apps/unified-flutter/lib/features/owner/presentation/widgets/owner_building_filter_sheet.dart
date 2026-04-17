import 'package:flutter/material.dart';

import '../../domain/models/owner_building.dart';
import 'owner_tab_design.dart';

class OwnerBuildingFilterSheet extends StatelessWidget {
  final List<OwnerBuilding> buildings;
  final String? selectedBuildingId;
  final void Function(String?) onSelect;

  const OwnerBuildingFilterSheet({
    super.key,
    required this.buildings,
    required this.selectedBuildingId,
    required this.onSelect,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.fromLTRB(
        OwnerTabDesign.lg,
        OwnerTabDesign.md,
        OwnerTabDesign.lg,
        OwnerTabDesign.md,
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Align(
            alignment: Alignment.topCenter,
            child: Container(
              width: 40,
              height: 4,
              decoration: BoxDecoration(
                color: OwnerTabDesign.divider,
                borderRadius: BorderRadius.circular(2),
              ),
            ),
          ),
          const SizedBox(height: OwnerTabDesign.md),
          Text(
            'اختر العقار',
            textAlign: TextAlign.start,
            style: ownerTabCairo(
              size: 18,
              weight: FontWeight.w700,
              color: OwnerTabDesign.primaryText,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            'اختر أحد العقارات التي تملك حصة فيها',
            textAlign: TextAlign.start,
            style: ownerTabTajawal(size: 12, color: OwnerTabDesign.secondText),
          ),
          const SizedBox(height: OwnerTabDesign.md),
          OwnerBuildingFilterOption(
            label: 'جميع العقارات',
            subtitle: null,
            selected: selectedBuildingId == null,
            onTap: () => onSelect(null),
          ),
          if (buildings.isNotEmpty)
            const Divider(color: OwnerTabDesign.divider, height: 1),
          ...buildings.map(
            (ob) => OwnerBuildingFilterOption(
              label: ob.building.nameAr,
              subtitle: 'حصة ${ob.sharePercentage.toStringAsFixed(1)}%',
              selected: selectedBuildingId == ob.building.id,
              onTap: () => onSelect(ob.building.id),
            ),
          ),
          SizedBox(height: MediaQuery.of(context).padding.bottom + OwnerTabDesign.md),
        ],
      ),
    );
  }
}

class OwnerBuildingFilterOption extends StatelessWidget {
  final String label;
  final String? subtitle;
  final bool selected;
  final VoidCallback onTap;

  const OwnerBuildingFilterOption({
    super.key,
    required this.label,
    required this.subtitle,
    required this.selected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return ListTile(
      contentPadding:
          const EdgeInsets.symmetric(horizontal: 0, vertical: OwnerTabDesign.xs),
      trailing: AnimatedContainer(
        duration: const Duration(milliseconds: 180),
        width: 24,
        height: 24,
        decoration: BoxDecoration(
          color: selected ? OwnerTabDesign.accentExpense : Colors.transparent,
          border: Border.all(
            color: selected ? OwnerTabDesign.accentExpense : OwnerTabDesign.divider,
            width: 1.5,
          ),
          shape: BoxShape.circle,
        ),
        child: selected
            ? const Icon(Icons.check_rounded, size: 15, color: Colors.white)
            : null,
      ),
      title: Text(
        label,
        style: ownerTabCairo(
          size: 15,
          weight: selected ? FontWeight.w600 : FontWeight.w400,
          color: OwnerTabDesign.primaryText,
        ),
        textDirection: TextDirection.rtl,
      ),
      subtitle: subtitle != null
          ? Text(
              subtitle!,
              style: ownerTabTajawal(size: 12, color: OwnerTabDesign.secondText),
              textDirection: TextDirection.rtl,
            )
          : null,
      onTap: onTap,
    );
  }
}
