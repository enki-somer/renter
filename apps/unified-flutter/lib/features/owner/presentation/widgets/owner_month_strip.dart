import 'package:flutter/material.dart';
import 'owner_tab_design.dart';

const _kArabicMonths = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

class OwnerMonthItem {
  final int month;
  final int year;

  const OwnerMonthItem({required this.month, required this.year});

  String get label => '${_kArabicMonths[month - 1]} $year';

  @override
  bool operator ==(Object other) =>
      other is OwnerMonthItem &&
      other.month == month &&
      other.year == year;

  @override
  int get hashCode => month.hashCode ^ year.hashCode;
}

/// Last 13 months (oldest first, current last).
List<OwnerMonthItem> generateOwnerMonthsList() {
  final now = DateTime.now();
  final items = <OwnerMonthItem>[];
  for (int i = 12; i >= 0; i--) {
    int m = now.month - i;
    int y = now.year;
    while (m <= 0) {
      m += 12;
      y--;
    }
    items.add(OwnerMonthItem(month: m, year: y));
  }
  return items;
}

class OwnerMonthStrip extends StatelessWidget {
  final ScrollController? scrollController;
  final int selectedMonth;
  final int selectedYear;
  final ValueChanged<OwnerMonthItem> onMonthSelected;
  final Color accentColor;

  const OwnerMonthStrip({
    super.key,
    this.scrollController,
    required this.selectedMonth,
    required this.selectedYear,
    required this.onMonthSelected,
    this.accentColor = OwnerTabDesign.accentExpense,
  });

  @override
  Widget build(BuildContext context) {
    final months = generateOwnerMonthsList();
    return Padding(
      padding: const EdgeInsets.fromLTRB(
        OwnerTabDesign.lg,
        OwnerTabDesign.lg,
        OwnerTabDesign.lg,
        0,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.end,
        children: [
          Text(
            'الفترة الزمنية',
            style: ownerTabTajawal(
              size: 13,
              weight: FontWeight.w600,
              color: OwnerTabDesign.secondText,
            ),
          ),
          const SizedBox(height: OwnerTabDesign.sm),
          SizedBox(
            height: 40,
            child: ListView.separated(
              controller: scrollController,
              scrollDirection: Axis.horizontal,
              reverse: true,
              padding: EdgeInsets.zero,
              itemCount: months.length,
              separatorBuilder: (_, __) =>
                  const SizedBox(width: OwnerTabDesign.sm),
              itemBuilder: (context, i) {
                final item = months[i];
                final selected =
                    item.month == selectedMonth && item.year == selectedYear;
                return GestureDetector(
                  onTap: () => onMonthSelected(item),
                  child: AnimatedContainer(
                    duration: const Duration(milliseconds: 180),
                    padding: const EdgeInsets.symmetric(
                      horizontal: OwnerTabDesign.md,
                      vertical: OwnerTabDesign.xs + 2,
                    ),
                    decoration: BoxDecoration(
                      color: selected ? accentColor : OwnerTabDesign.surface,
                      borderRadius: BorderRadius.circular(OwnerTabDesign.rSm),
                      border: Border.all(
                        color: selected ? accentColor : OwnerTabDesign.divider,
                      ),
                    ),
                    child: Text(
                      item.label,
                      style: ownerTabTajawal(
                        size: 12,
                        weight: FontWeight.w600,
                        color: selected ? Colors.white : OwnerTabDesign.primaryText,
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
