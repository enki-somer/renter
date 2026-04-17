import 'package:flutter/material.dart';
import 'package:almalakya_mobile/core/design_system/layout/breakpoint_layout.dart';
import 'package:almalakya_mobile/core/design_system/tokens/design_system_tokens.dart';
import 'package:almalakya_mobile/core/design_system/components/design_bottom_sheet.dart';

const _monthNamesAr = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];

/// Period selector for app header. On mobile: single tap opens bottom sheet.
/// On tablet+: two inline dropdowns. Uses theme InputDecoration and tokens only.
class HeaderPeriodSelector extends StatelessWidget {
  const HeaderPeriodSelector({
    super.key,
    required this.month,
    required this.year,
    required this.onMonthChanged,
    required this.onYearChanged,
  });

  final int month;
  final int year;
  final ValueChanged<int> onMonthChanged;
  final ValueChanged<int> onYearChanged;

  @override
  Widget build(BuildContext context) {
    final width = MediaQuery.sizeOf(context).width;
    final breakpoint = layoutBreakpoint(width);
    final isTabletOrDesktop =
        breakpoint == AppLayoutBreakpoint.tablet ||
        breakpoint == AppLayoutBreakpoint.desktop;
    final gap = isTabletOrDesktop ? AppSpacing.md : AppSpacing.sm;

    if (isTabletOrDesktop) {
      return Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          _YearDropdown(
            value: year,
            onChanged: onYearChanged,
          ),
          SizedBox(width: gap),
          _MonthDropdown(
            value: month,
            onChanged: onMonthChanged,
          ),
        ],
      );
    }

    return _MonthYearButton(
      month: month,
      year: year,
      onTap: () => _showPeriodSheet(context),
    );
  }

  void _showPeriodSheet(BuildContext context) {
    HeaderPeriodSelector.showSheet(
      context,
      month: month,
      year: year,
      onMonthChanged: onMonthChanged,
      onYearChanged: onYearChanged,
    );
  }

  /// Opens the period picker sheet. Use when the entire period control is tappable (e.g. first screen card).
  static void showSheet(
    BuildContext context, {
    required int month,
    required int year,
    required ValueChanged<int> onMonthChanged,
    required ValueChanged<int> onYearChanged,
  }) {
    DesignBottomSheet.show<void>(
      context: context,
      child: _PeriodSheetContent(
        month: month,
        year: year,
        onMonthChanged: onMonthChanged,
        onYearChanged: onYearChanged,
        onDone: () => Navigator.of(context).pop(),
      ),
    );
  }
}

class _YearDropdown extends StatelessWidget {
  const _YearDropdown({
    required this.value,
    required this.onChanged,
  });

  final int value;
  final ValueChanged<int> onChanged;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final decoration = InputDecoration(
      filled: true,
      fillColor: theme.inputDecorationTheme.fillColor,
      border: OutlineInputBorder(borderRadius: AppRadius.mediumRadius),
      enabledBorder: OutlineInputBorder(
        borderRadius: AppRadius.mediumRadius,
        borderSide: BorderSide(
          color: theme.dividerColor,
          width: 1,
        ),
      ),
      contentPadding: const EdgeInsets.symmetric(
        horizontal: AppSpacing.md,
        vertical: AppSpacing.sm,
      ),
    );
    return Semantics(
      label: 'السنة',
      button: true,
      child: DropdownButtonFormField<int>(
        // ignore: deprecated_member_use - value is controlled by parent
        value: value,
        decoration: decoration,
        style: theme.textTheme.bodyMedium,
        items: [value - 1, value, value + 1]
            .map((y) => DropdownMenuItem(value: y, child: Text('$y')))
            .toList(),
        onChanged: (v) {
          if (v != null) onChanged(v);
        },
      ),
    );
  }
}

class _MonthDropdown extends StatelessWidget {
  const _MonthDropdown({
    required this.value,
    required this.onChanged,
  });

  final int value;
  final ValueChanged<int> onChanged;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final decoration = InputDecoration(
      filled: true,
      fillColor: theme.inputDecorationTheme.fillColor,
      border: OutlineInputBorder(borderRadius: AppRadius.mediumRadius),
      enabledBorder: OutlineInputBorder(
        borderRadius: AppRadius.mediumRadius,
        borderSide: BorderSide(
          color: theme.dividerColor,
          width: 1,
        ),
      ),
      contentPadding: const EdgeInsets.symmetric(
        horizontal: AppSpacing.md,
        vertical: AppSpacing.sm,
      ),
    );
    return Semantics(
      label: 'الشهر',
      button: true,
      child: DropdownButtonFormField<int>(
        // ignore: deprecated_member_use - value is controlled by parent
        value: value,
        decoration: decoration,
        style: theme.textTheme.bodyMedium,
        items: List.generate(12, (i) => i + 1)
            .map((m) => DropdownMenuItem(
                  value: m,
                  child: Text(_monthNamesAr[m - 1]),
                ))
            .toList(),
        onChanged: (v) {
          if (v != null) onChanged(v);
        },
      ),
    );
  }
}

class _MonthYearButton extends StatelessWidget {
  const _MonthYearButton({
    required this.month,
    required this.year,
    required this.onTap,
  });

  final int month;
  final int year;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final foreground =
        theme.appBarTheme.foregroundColor ?? theme.colorScheme.onSurface;
    return Semantics(
      label: 'الشهر والسنة',
      button: true,
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: onTap,
          borderRadius: AppRadius.mediumRadius,
          child: Padding(
            padding: const EdgeInsets.symmetric(
              horizontal: AppSpacing.md,
              vertical: AppSpacing.sm,
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  '${_monthNamesAr[month - 1]} $year',
                  style: theme.textTheme.bodyMedium?.copyWith(color: foreground),
                ),
                const SizedBox(width: AppSpacing.sm),
                Icon(
                  Icons.calendar_month_outlined,
                  size: 20,
                  color: foreground,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _PeriodSheetContent extends StatefulWidget {
  const _PeriodSheetContent({
    required this.month,
    required this.year,
    required this.onMonthChanged,
    required this.onYearChanged,
    required this.onDone,
  });

  final int month;
  final int year;
  final ValueChanged<int> onMonthChanged;
  final ValueChanged<int> onYearChanged;
  final VoidCallback onDone;

  @override
  State<_PeriodSheetContent> createState() => _PeriodSheetContentState();
}

class _PeriodSheetContentState extends State<_PeriodSheetContent> {
  late int _month;
  late int _year;

  @override
  void initState() {
    super.initState();
    _month = widget.month;
    _year = widget.year;
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final baseDecoration = InputDecoration(
      filled: true,
      fillColor: theme.inputDecorationTheme.fillColor,
      border: OutlineInputBorder(borderRadius: AppRadius.mediumRadius),
      enabledBorder: OutlineInputBorder(
        borderRadius: AppRadius.mediumRadius,
        borderSide: BorderSide(color: theme.dividerColor, width: 1),
      ),
      contentPadding: const EdgeInsets.symmetric(
        horizontal: AppSpacing.md,
        vertical: AppSpacing.md,
      ),
    );
    return SafeArea(
      child: Directionality(
        textDirection: TextDirection.rtl,
        child: Padding(
          padding: const EdgeInsets.all(AppSpacing.lg),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(
                'اختر الشهر والسنة',
                style: theme.textTheme.headlineLarge,
              ),
              const SizedBox(height: AppSpacing.md),
              DropdownButtonFormField<int>(
                // ignore: deprecated_member_use - value is controlled by state
                value: _month,
                decoration: baseDecoration.copyWith(labelText: 'الشهر'),
                items: List.generate(12, (i) => i + 1)
                    .map((m) => DropdownMenuItem(
                          value: m,
                          child: Text(_monthNamesAr[m - 1]),
                        ))
                    .toList(),
                onChanged: (v) {
                  if (v != null) {
                    setState(() => _month = v);
                    widget.onMonthChanged(v);
                  }
                },
              ),
              const SizedBox(height: AppSpacing.md),
              DropdownButtonFormField<int>(
                // ignore: deprecated_member_use - value is controlled by state
                value: _year,
                decoration: baseDecoration.copyWith(labelText: 'السنة'),
                items: [_year - 1, _year, _year + 1]
                    .map((y) => DropdownMenuItem(
                          value: y,
                          child: Text('$y'),
                        ))
                    .toList(),
                onChanged: (v) {
                  if (v != null) {
                    setState(() => _year = v);
                    widget.onYearChanged(v);
                  }
                },
              ),
              const SizedBox(height: AppSpacing.lg),
              FilledButton(
                onPressed: widget.onDone,
                child: const Text('تم'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
