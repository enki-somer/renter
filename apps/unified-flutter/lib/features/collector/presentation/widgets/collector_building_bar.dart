import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:almalakya_mobile/core/design_system/design_system.dart';
import 'package:almalakya_mobile/core/errors/api_exception.dart';
import 'package:almalakya_mobile/features/collector/presentation/providers/collector_providers.dart';
import 'package:almalakya_mobile/features/common/data/models/building.dart';

/// Title widget for AppHeader: shows current building name and opens selector on tap.
class CollectorBuildingHeader extends ConsumerWidget {
  const CollectorBuildingHeader({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final building = ref.watch(selectedBuildingProvider);
    if (building == null) return const SizedBox.shrink();

    final theme = Theme.of(context);
    final name = building.nameAr.isNotEmpty ? building.nameAr : building.id;

    return Semantics(
      label: 'المبنى: $name',
      button: true,
      child: InkWell(
        onTap: () => _showBuildingSheet(context, ref),
        borderRadius: AppRadius.mediumRadius,
        child: Padding(
          padding: const EdgeInsets.symmetric(
            horizontal: AppSpacing.sm,
            vertical: AppSpacing.xs,
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(
                Icons.apartment,
                size: 20,
                color: theme.appBarTheme.foregroundColor ?? theme.colorScheme.onSurface,
              ),
              SizedBox(width: AppSpacing.sm),
              Flexible(
                child: FittedBox(
                  fit: BoxFit.scaleDown,
                  alignment: AlignmentDirectional.centerStart,
                  child: Text(
                    name,
                    style: theme.appBarTheme.titleTextStyle ?? theme.textTheme.titleMedium,
                  ),
                ),
              ),
              SizedBox(width: AppSpacing.xs),
              Icon(
                Icons.arrow_drop_down,
                color: theme.appBarTheme.foregroundColor ?? theme.colorScheme.onSurface,
              ),
            ],
          ),
        ),
      ),
    );
  }

  void _showBuildingSheet(BuildContext context, WidgetRef ref) {
    DesignBottomSheet.show(
      context: context,
      child: _BuildingSheet(
        onSelectBuilding: (b) {
          ref.read(selectedBuildingIdProvider.notifier).state = b.id;
          ref.read(selectedFloorIdProvider.notifier).state = null;
          if (context.mounted) Navigator.of(context).pop();
        },
        onLeaveBuilding: () {
          ref.read(selectedBuildingIdProvider.notifier).state = null;
          ref.read(selectedFloorIdProvider.notifier).state = null;
          if (context.mounted) Navigator.of(context).pop();
          context.go('/collector/home');
        },
      ),
    );
  }
}

/// Persistent bar showing current building and allowing switch or leave.
/// Used when shell does not use AppHeader (fallback). Prefer AppHeader + CollectorBuildingHeader.
class CollectorBuildingBar extends ConsumerWidget {
  const CollectorBuildingBar({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final building = ref.watch(selectedBuildingProvider);
    if (building == null) return const SizedBox.shrink();

    final theme = Theme.of(context);
    final name = building.nameAr.isNotEmpty ? building.nameAr : building.id;

    return Directionality(
      textDirection: TextDirection.rtl,
      child: Material(
        elevation: AppElevation.level0,
        child: InkWell(
          onTap: () => _showBuildingSheet(context, ref),
          child: Padding(
            padding: const EdgeInsets.symmetric(
              horizontal: AppSpacing.md,
              vertical: AppSpacing.sm,
            ),
            child: Row(
              children: [
                Icon(
                  Icons.apartment,
                  size: 20,
                  color: theme.colorScheme.onSurface,
                ),
                SizedBox(width: AppSpacing.sm),
                Expanded(
                  child: FittedBox(
                    fit: BoxFit.scaleDown,
                    alignment: AlignmentDirectional.centerStart,
                    child: Text(
                      'المبنى: $name',
                      style: theme.textTheme.titleSmall,
                    ),
                  ),
                ),
                Icon(Icons.arrow_drop_down, color: theme.colorScheme.onSurface),
              ],
            ),
          ),
        ),
      ),
    );
  }

  void _showBuildingSheet(BuildContext context, WidgetRef ref) {
    DesignBottomSheet.show(
      context: context,
      child: _BuildingSheet(
        onSelectBuilding: (b) {
          ref.read(selectedBuildingIdProvider.notifier).state = b.id;
          ref.read(selectedFloorIdProvider.notifier).state = null;
          if (context.mounted) Navigator.of(context).pop();
        },
        onLeaveBuilding: () {
          ref.read(selectedBuildingIdProvider.notifier).state = null;
          ref.read(selectedFloorIdProvider.notifier).state = null;
          if (context.mounted) Navigator.of(context).pop();
          context.go('/collector/home');
        },
      ),
    );
  }
}

class _BuildingSheet extends ConsumerWidget {
  final void Function(Building) onSelectBuilding;
  final VoidCallback onLeaveBuilding;

  const _BuildingSheet({
    required this.onSelectBuilding,
    required this.onLeaveBuilding,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final theme = Theme.of(context);
    final buildingsAsync = ref.watch(collectorBuildingsProvider);
    final selectedId = ref.watch(selectedBuildingIdProvider);

    return Directionality(
      textDirection: TextDirection.rtl,
      child: SafeArea(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Padding(
              padding: const EdgeInsets.all(AppSpacing.lg),
              child: Text(
                'المباني',
                style: theme.textTheme.headlineLarge,
              ),
            ),
            buildingsAsync.when(
              data: (list) => ListView.builder(
                shrinkWrap: true,
                itemCount: list.length + 1,
                itemBuilder: (context, index) {
                  if (index == list.length) {
                    return ListTile(
                      leading: const Icon(Icons.home_outlined),
                      title: const Text('العودة للرئيسية'),
                      onTap: onLeaveBuilding,
                    );
                  }
                  final b = list[index];
                  final isSelected = b.id == selectedId;
                  return ListTile(
                    leading: Icon(
                      Icons.apartment,
                      color: isSelected
                          ? theme.colorScheme.primary
                          : theme.colorScheme.onSurface,
                    ),
                    title: Text(
                      b.nameAr.isNotEmpty ? b.nameAr : b.id,
                      style: theme.textTheme.bodyLarge?.copyWith(
                        fontWeight: isSelected ? FontWeight.w600 : null,
                        color: isSelected
                            ? theme.colorScheme.primary
                            : theme.colorScheme.onSurface,
                      ),
                    ),
                    trailing:
                        isSelected ? Icon(Icons.check_circle, color: theme.colorScheme.primary) : null,
                    onTap: () => onSelectBuilding(b),
                  );
                },
              ),
              loading: () => Padding(
                padding: const EdgeInsets.all(AppSpacing.lg),
                child: Center(child: CircularProgressIndicator(color: theme.colorScheme.primary)),
              ),
              error: (e, _) => Padding(
                padding: const EdgeInsets.all(AppSpacing.lg),
                child: Text(
                  e is ApiException ? e.message : 'فشل تحميل المباني',
                  style: theme.textTheme.bodyMedium,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
