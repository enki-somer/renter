import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_fonts/google_fonts.dart';

import '../../providers/owner_providers.dart';

/// Month/year picker opened from the premium overview filter icon.
/// Uses Cupertino-style pickers on iOS and Material controls on Android.
Future<void> showPremiumOverviewPeriodSheet(
  BuildContext context,
  WidgetRef ref,
) async {
  final filter = ref.read(ownerFilterProvider);
  var month = filter.date.month;
  var year = filter.date.year;

  final now = DateTime.now();
  final minYear = now.year - 10;
  final maxYear = now.year + 1;
  final years = List.generate(maxYear - minYear + 1, (i) => minYear + i);

  await showModalBottomSheet<void>(
    context: context,
    useSafeArea: true,
    isScrollControlled: true,
    backgroundColor: Colors.white,
    builder: (ctx) {
      final isIos = Theme.of(ctx).platform == TargetPlatform.iOS;
      final surface = Theme.of(ctx).colorScheme.surface;
      final onSurface = Theme.of(ctx).colorScheme.onSurface;

      Widget content(StateSetter setModalState) {
        if (isIos) {
          return Container(
            height: 320,
            color: surface,
            child: Column(
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                  decoration: BoxDecoration(
                    border: Border(
                      bottom: BorderSide(color: Colors.black.withOpacity(0.06)),
                    ),
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      CupertinoButton(
                        padding: EdgeInsets.zero,
                        onPressed: () => Navigator.pop(ctx),
                        child: Text(
                          'إلغاء',
                          style: GoogleFonts.tajawal(
                            fontWeight: FontWeight.w600,
                            color: CupertinoColors.systemBlue,
                          ),
                        ),
                      ),
                      Text(
                        'اختر الشهر والسنة',
                        style: GoogleFonts.cairo(
                          fontWeight: FontWeight.w700,
                          fontSize: 16,
                          color: onSurface,
                        ),
                      ),
                      CupertinoButton(
                        padding: EdgeInsets.zero,
                        onPressed: () {
                          ref.read(ownerFilterProvider.notifier).setDate(
                                DateTime(year, month, 1),
                              );
                          Navigator.pop(ctx);
                        },
                        child: Text(
                          'تم',
                          style: GoogleFonts.tajawal(
                            fontWeight: FontWeight.w700,
                            color: CupertinoColors.systemBlue,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                Expanded(
                  child: Row(
                    children: [
                      Expanded(
                        child: CupertinoPicker(
                          scrollController: FixedExtentScrollController(
                            initialItem: month - 1,
                          ),
                          itemExtent: 36,
                          onSelectedItemChanged: (i) {
                            setModalState(() => month = i + 1);
                          },
                          children: List.generate(
                            12,
                            (i) => Center(
                              child: Text(
                                _monthNameAr(i + 1),
                                style: GoogleFonts.tajawal(fontSize: 18),
                              ),
                            ),
                          ),
                        ),
                      ),
                      Expanded(
                        child: CupertinoPicker(
                          scrollController: FixedExtentScrollController(
                            initialItem: years.indexOf(year).clamp(0, years.length - 1),
                          ),
                          itemExtent: 36,
                          onSelectedItemChanged: (i) {
                            setModalState(() => year = years[i]);
                          },
                          children: years
                              .map(
                                (y) => Center(
                                  child: Text(
                                    '$y',
                                    style: GoogleFonts.tajawal(fontSize: 18),
                                  ),
                                ),
                              )
                              .toList(),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          );
        }

        return Padding(
          padding: EdgeInsets.only(
            bottom: MediaQuery.paddingOf(ctx).bottom,
          ),
          child: Material(
            color: surface,
            borderRadius: const BorderRadius.vertical(top: Radius.circular(16)),
            child: StatefulBuilder(
              builder: (context, setInner) {
                return Padding(
                  padding: const EdgeInsets.all(20),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Text(
                        'اختر الشهر والسنة',
                        textAlign: TextAlign.center,
                        style: GoogleFonts.cairo(
                          fontWeight: FontWeight.w700,
                          fontSize: 18,
                          color: onSurface,
                        ),
                      ),
                      const SizedBox(height: 16),
                      Row(
                        children: [
                          Expanded(
                            child: DropdownButtonFormField<int>(
                              value: month,
                              decoration: const InputDecoration(
                                labelText: 'الشهر',
                                border: OutlineInputBorder(),
                              ),
                              items: List.generate(
                                12,
                                (i) => DropdownMenuItem(
                                  value: i + 1,
                                  child: Text(_monthNameAr(i + 1)),
                                ),
                              ),
                              onChanged: (v) {
                                if (v != null) setInner(() => month = v);
                              },
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: DropdownButtonFormField<int>(
                              value: year,
                              decoration: const InputDecoration(
                                labelText: 'السنة',
                                border: OutlineInputBorder(),
                              ),
                              items: years
                                  .map(
                                    (y) => DropdownMenuItem(
                                      value: y,
                                      child: Text('$y'),
                                    ),
                                  )
                                  .toList(),
                              onChanged: (v) {
                                if (v != null) setInner(() => year = v);
                              },
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 20),
                      FilledButton(
                        onPressed: () {
                          ref.read(ownerFilterProvider.notifier).setDate(
                                DateTime(year, month, 1),
                              );
                          Navigator.pop(ctx);
                        },
                        child: Text(
                          'تطبيق',
                          style: GoogleFonts.tajawal(fontWeight: FontWeight.w700),
                        ),
                      ),
                      TextButton(
                        onPressed: () => Navigator.pop(ctx),
                        child: Text(
                          'إلغاء',
                          style: GoogleFonts.tajawal(),
                        ),
                      ),
                    ],
                  ),
                );
              },
            ),
          ),
        );
      }

      return StatefulBuilder(
        builder: (context, setModalState) {
          if (isIos) {
            return ClipRRect(
              borderRadius: const BorderRadius.vertical(top: Radius.circular(16)),
              child: content(setModalState),
            );
          }
          return ClipRRect(
            borderRadius: const BorderRadius.vertical(top: Radius.circular(16)),
            child: content(setModalState),
          );
        },
      );
    },
  );
}

String _monthNameAr(int m) {
  const names = [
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
  return names[m - 1];
}
