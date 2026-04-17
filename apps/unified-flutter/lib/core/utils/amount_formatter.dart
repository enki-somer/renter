import 'package:flutter/services.dart';
import 'package:intl/intl.dart';

/// Formats a numeric amount with thousands separator (e.g. 775000 -> "775,000").
/// Use for display only; keeps numbers LTR-friendly.
String formatAmount(double value) {
  return NumberFormat('#,##0', 'en_US').format(value.toInt());
}

final NumberFormat _enIntFmt = NumberFormat('#,##0', 'en_US');

/// English digits with grouping; rounded to int. Leading minus when [value] is negative.
String formatIqdValue(double value) {
  final n = value.round();
  final abs = n.abs();
  final core = _enIntFmt.format(abs);
  return n < 0 ? '-$core' : core;
}

/// Full owner currency label, e.g. `12,125 IQD` or `-3,100 IQD`.
String formatIqd(double value) {
  return '${formatIqdValue(value)} IQD';
}

/// Parses a string amount that may contain thousands separators (e.g. "775,000" -> 775000).
double? parseAmount(String value) {
  final cleaned = value.replaceAll(',', '').trim();
  return double.tryParse(cleaned);
}

/// Input formatter that formats the field with thousands separators as the user types.
class ThousandsSeparatorInputFormatter extends TextInputFormatter {
  static final _format = NumberFormat('#,##0', 'en_US');

  @override
  TextEditingValue formatEditUpdate(
    TextEditingValue oldValue,
    TextEditingValue newValue,
  ) {
    if (newValue.text.isEmpty) return newValue;
    final digitsOnly = newValue.text.replaceAll(RegExp(r'[^\d]'), '');
    if (digitsOnly.isEmpty) return const TextEditingValue(text: '');
    final parsed = int.tryParse(digitsOnly);
    if (parsed == null) return oldValue;
    final formatted = _format.format(parsed);
    return TextEditingValue(
      text: formatted,
      selection: TextSelection.collapsed(offset: formatted.length),
    );
  }
}
