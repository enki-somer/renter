import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import 'package:flutter/cupertino.dart';
import 'package:almalakya_mobile/core/theme/app_colors.dart';
import 'package:almalakya_mobile/core/theme/app_text_styles.dart';
import 'package:almalakya_mobile/core/theme/app_layout.dart';
import 'package:almalakya_mobile/core/theme/app_finance_text_styles.dart';
import 'package:almalakya_mobile/core/theme/app_owner_extensions.dart';
import '../providers/owner_providers.dart';
import 'premium_building_selector.dart';
import 'package:almalakya_mobile/shared/widgets/shimmer_loading.dart';
import 'package:almalakya_mobile/design/icons/app_icon.dart';
import 'package:almalakya_mobile/design/icons/app_icon_widget.dart';

class DashboardFilterHeader extends ConsumerWidget {
  const DashboardFilterHeader({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final filterState = ref.watch(ownerFilterProvider);
    final dashboardAsync = ref.watch(
      ownerDashboardProvider(
        DashboardParams(
          month: filterState.date.month,
          year: filterState.date.year,
        ),
      ),
    );

    return Container(
      padding: const EdgeInsets.symmetric(
        horizontal: AppSpacing.lg,
        vertical: AppSpacing.sm,
      ),
      color: AppColors.lightBackground,
      child: Row(
        children: [
          // Month Selector Button (50%)
          Expanded(
            child: _MonthSelectorButton(
              selectedDate: filterState.date,
              onDateSelected: (date) {
                ref.read(ownerFilterProvider.notifier).setDate(date);
              },
            ),
          ),

          const SizedBox(width: AppSpacing.sm),

          // Building Selector (50%)
          Expanded(
            child: dashboardAsync.when(
              data: (dashboard) {
                if (dashboard.buildings.isEmpty) {
                  return const SizedBox.shrink();
                }
                return PremiumBuildingSelector(
                  buildings: dashboard.buildings,
                  selectedBuildingId: filterState.buildingId,
                  onBuildingSelected: (buildingId) {
                    ref
                        .read(ownerFilterProvider.notifier)
                        .setBuildingId(buildingId);
                  },
                );
              },
              loading: () => ShimmerLoading.rectangle(
                width: double.infinity,
                height: 56,
                borderRadius: BorderRadius.circular(AppRadius.lgCard),
                index: 0,
              ),
              error: (_, __) => const SizedBox.shrink(),
            ),
          ),
        ],
      ),
    );
  }
}

class _MonthSelectorButton extends StatelessWidget {
  final DateTime selectedDate;
  final ValueChanged<DateTime> onDateSelected;

  const _MonthSelectorButton({
    required this.selectedDate,
    required this.onDateSelected,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: () async {
        if (Theme.of(context).platform == TargetPlatform.iOS) {
          DateTime tempDate = selectedDate;
          await showCupertinoModalPopup(
            context: context,
            builder: (ctx) => Container(
              height: 250,
              color: AppColors.lightSurface,
              child: Column(
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      CupertinoButton(
                        child: const Text('إلغاء'),
                        onPressed: () => Navigator.of(ctx).pop(),
                      ),
                      CupertinoButton(
                        child: const Text('تم'),
                        onPressed: () {
                          onDateSelected(tempDate);
                          Navigator.of(ctx).pop();
                        },
                      ),
                    ],
                  ),
                  Expanded(
                    child: CupertinoDatePicker(
                      initialDateTime: selectedDate,
                      mode: CupertinoDatePickerMode.monthYear,
                      onDateTimeChanged: (val) => tempDate = val,
                      backgroundColor: AppColors.lightSurface,
                    ),
                  ),
                ],
              ),
            ),
          );
        } else {
          await showModalBottomSheet(
            context: context,
            backgroundColor: AppColors.lightSurface,
            shape: const RoundedRectangleBorder(
              borderRadius: BorderRadius.vertical(
                  top: Radius.circular(AppRadius.lgCard)),
            ),
            builder: (context) => _MaterialMonthPicker(
              initialDate: selectedDate,
              onDateSelected: onDateSelected,
            ),
          );
        }
      },
      borderRadius: BorderRadius.circular(AppRadius.lgCard),
      child: Container(
        height: 56, // Fixed height to match PremiumBuildingSelector
        padding: const EdgeInsets.symmetric(horizontal: AppSpacing.sm),
        decoration: BoxDecoration(
          color: AppColors.lightSurface,
          borderRadius: BorderRadius.circular(AppRadius.lgCard),
          border: Border.all(color: AppColors.lightDivider),
        ),
        child: Row(
          children: [
            const AppIconWidget(
              AppIcon.calendarMonth,
              color: AppColors.lightPrimary,
              size: AppOwnerExtensions.iconMd,
            ),
            const SizedBox(width: 8),
            Expanded(
              child: Text(
                DateFormat('MMM yy', 'ar_IQ').format(selectedDate),
                style: AppFinanceTextStyles.titleMedium.copyWith(
                  color: AppColors.lightTextPrimary,
                  fontSize: 14,
                ),
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
              ),
            ),
            const AppIconWidget(
              AppIcon.keyboardArrowDown,
              color: AppColors.lightTextSecondary,
              size: 20,
            ),
          ],
        ),
      ),
    );
  }
}

class _MaterialMonthPicker extends StatefulWidget {
  final DateTime initialDate;
  final ValueChanged<DateTime> onDateSelected;

  const _MaterialMonthPicker({
    required this.initialDate,
    required this.onDateSelected,
  });

  @override
  State<_MaterialMonthPicker> createState() => _MaterialMonthPickerState();
}

class _MaterialMonthPickerState extends State<_MaterialMonthPicker> {
  late int _currentYear;

  @override
  void initState() {
    super.initState();
    _currentYear = widget.initialDate.year;
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(AppSpacing.lg),
      height: 350,
      child: Column(
        children: [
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
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              IconButton(
                icon: const AppIconWidget(AppIcon.chevronLeftRounded,
                    color: AppColors.lightTextPrimary),
                onPressed: () => setState(() => _currentYear--),
              ),
              Text(
                '$_currentYear',
                style: AppTextStyles.displayMedium(
                    color: AppColors.lightTextPrimary),
              ),
              IconButton(
                icon: const AppIconWidget(AppIcon.chevronRightRounded,
                    color: AppColors.lightTextPrimary),
                onPressed: () => setState(() => _currentYear++),
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.lg),
          Expanded(
            child: GridView.builder(
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 3,
                childAspectRatio: 2.5,
                mainAxisSpacing: AppSpacing.sm,
                crossAxisSpacing: AppSpacing.sm,
              ),
              itemCount: 12,
              itemBuilder: (context, index) {
                final monthDate = DateTime(_currentYear, index + 1);
                final isSelected =
                    monthDate.month == widget.initialDate.month &&
                        monthDate.year == widget.initialDate.year;

                return InkWell(
                  onTap: () {
                    widget.onDateSelected(monthDate);
                    Navigator.pop(context);
                  },
                  borderRadius: BorderRadius.circular(AppRadius.md),
                  child: Container(
                    decoration: BoxDecoration(
                      color: isSelected
                          ? AppColors.lightPrimary
                          : Colors.transparent,
                      borderRadius: BorderRadius.circular(AppRadius.md),
                    ),
                    alignment: Alignment.center,
                    child: Text(
                      DateFormat('MMM', 'ar_IQ').format(monthDate),
                      style: AppFinanceTextStyles.titleMedium.copyWith(
                        color: isSelected
                            ? Colors.white
                            : AppColors.lightTextSecondary,
                      ),
                    ),
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}
