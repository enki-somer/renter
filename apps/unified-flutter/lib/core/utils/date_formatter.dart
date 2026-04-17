import 'package:intl/intl.dart';

/// Utility class for Arabic date formatting and relative time calculations
class DateFormatter {
  static const List<String> arabicMonths = [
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
    'ديسمبر'
  ];

  /// Format time/date relative to now in Arabic
  /// Returns: الآن, منذ X ساعة, أمس, X أيام مضت, or date format
  static String formatTimeAgo(String dateStr) {
    try {
      final date = DateTime.parse(dateStr);
      final now = DateTime.now();
      final diffMs = now.difference(date).inMilliseconds;
      final diffHours = diffMs ~/ (1000 * 60 * 60);
      final diffDays = diffHours ~/ 24;

      if (diffHours < 1) {
        return 'الآن';
      } else if (diffHours < 24) {
        return 'منذ $diffHours ساعة${diffHours > 1 ? 'ات' : ''}';
      } else if (diffDays == 1) {
        final hours = date.hour;
        final minutes = date.minute;
        final period = hours >= 12 ? 'م' : 'ص';
        final displayHour = hours > 12 ? hours - 12 : (hours == 0 ? 12 : hours);
        return 'أمس، ${displayHour.toString().padLeft(2, '0')}:${minutes.toString().padLeft(2, '0')} $period';
      } else if (diffDays < 7) {
        return '$diffDays أيام مضت';
      } else {
        return '${date.day} ${arabicMonths[date.month - 1]}';
      }
    } catch (e) {
      return dateStr;
    }
  }

  /// Group complaints by time period
  /// Returns a map with keys: today, yesterday, lastWeek, older
  static Map<String, List<T>> groupByTimePeriod<T>(
    List<T> items,
    DateTime Function(T) getDate,
  ) {
    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);
    final yesterday = today.subtract(const Duration(days: 1));
    final lastWeek = today.subtract(const Duration(days: 7));

    final groups = <String, List<T>>{
      'today': [],
      'yesterday': [],
      'lastWeek': [],
      'older': [],
    };

    for (final item in items) {
      try {
        final itemDate = getDate(item);
        final itemDay = DateTime(itemDate.year, itemDate.month, itemDate.day);

        if (itemDay == today) {
          groups['today']!.add(item);
        } else if (itemDay == yesterday) {
          groups['yesterday']!.add(item);
        } else if (itemDate.isAfter(lastWeek)) {
          groups['lastWeek']!.add(item);
        } else {
          groups['older']!.add(item);
        }
      } catch (e) {
        // If date parsing fails, add to older
        groups['older']!.add(item);
      }
    }

    return groups;
  }

  /// Format date with time for timeline (e.g. "16 مارس 2025، 2:30 م")
  static String formatDateWithTime(String? dateStr) {
    if (dateStr == null || dateStr.isEmpty) return '-';
    try {
      final dt = DateTime.tryParse(dateStr);
      if (dt == null) return dateStr;
      final local = dt.isUtc ? dt.toLocal() : dt;
      return DateFormat('d MMMM y، h:mm a', 'ar').format(local);
    } catch (_) {
      return dateStr;
    }
  }

  /// Get reference number from complaint ID
  /// Extracts last 6 characters and formats as #REF-XXXXXX
  static String getReferenceNumber(String id) {
    if (id.isEmpty) return '#REF-????';
    final cleaned = id.replaceAll('-', '');
    final ref = cleaned.length > 6
        ? cleaned.substring(cleaned.length - 6).toUpperCase()
        : cleaned.toUpperCase();
    return '#REF-$ref';
  }
}
