/// Utility for converting numbers to Arabic words
/// Matches the Next.js implementation exactly
class ArabicNumberConverter {
  static const List<String> ones = [
    '',
    'واحد',
    'اثنان',
    'ثلاثة',
    'أربعة',
    'خمسة',
    'ستة',
    'سبعة',
    'ثمانية',
    'تسعة',
  ];

  static const List<String> tens = [
    '',
    '',
    'عشرون',
    'ثلاثون',
    'أربعون',
    'خمسون',
    'ستون',
    'سبعون',
    'ثمانون',
    'تسعون',
  ];

  /// Convert a number to Arabic words
  /// Matches the Next.js numberToArabicWords function exactly
  static String numberToArabicWords(int num) {
    if (num == 0) return 'صفر';
    if (num < 0) return 'سالب ${numberToArabicWords(-num)}';

    if (num < 10) return ones[num];

    if (num < 20) {
      switch (num) {
        case 10:
          return 'عشرة';
        case 11:
          return 'أحد عشر';
        case 12:
          return 'اثنا عشر';
        case 13:
          return 'ثلاثة عشر';
        case 14:
          return 'أربعة عشر';
        case 15:
          return 'خمسة عشر';
        case 16:
          return 'ستة عشر';
        case 17:
          return 'سبعة عشر';
        case 18:
          return 'ثمانية عشر';
        case 19:
          return 'تسعة عشر';
        default:
          return '';
      }
    }

    if (num < 100) {
      final onesDigit = num % 10;
      final tensDigit = num ~/ 10;
      if (onesDigit == 0) return tens[tensDigit];
      return '${ones[onesDigit]} و${tens[tensDigit]}';
    }

    if (num < 1000) {
      final remainder = num % 100;
      final hundredsDigit = num ~/ 100;
      String hundredsText;
      if (hundredsDigit == 1) {
        hundredsText = 'مائة';
      } else if (hundredsDigit == 2) {
        hundredsText = 'مائتان';
      } else {
        hundredsText = '${ones[hundredsDigit]}مائة';
      }

      if (remainder == 0) return hundredsText;
      return '$hundredsText و${numberToArabicWords(remainder)}';
    }

    if (num < 1000000) {
      final remainder = num % 1000;
      final thousandsDigit = num ~/ 1000;
      String thousandsText;
      if (thousandsDigit == 1) {
        thousandsText = 'ألف';
      } else if (thousandsDigit == 2) {
        thousandsText = 'ألفان';
      } else if (thousandsDigit < 11) {
        thousandsText = '${numberToArabicWords(thousandsDigit)} آلاف';
      } else {
        thousandsText = '${numberToArabicWords(thousandsDigit)} ألف';
      }

      if (remainder == 0) return thousandsText;
      if (remainder < 100) {
        return '$thousandsText و${numberToArabicWords(remainder)}';
      }
      return '$thousandsText و${numberToArabicWords(remainder)}';
    }

    if (num < 1000000000) {
      final remainder = num % 1000000;
      final millionsDigit = num ~/ 1000000;
      String millionsText;
      if (millionsDigit == 1) {
        millionsText = 'مليون';
      } else if (millionsDigit == 2) {
        millionsText = 'مليونان';
      } else if (millionsDigit < 11) {
        millionsText = '${numberToArabicWords(millionsDigit)} ملايين';
      } else {
        millionsText = '${numberToArabicWords(millionsDigit)} مليون';
      }

      if (remainder == 0) return millionsText;
      return '$millionsText و${numberToArabicWords(remainder)}';
    }

    // For very large numbers, use a simpler approach
    // Format with Arabic locale and add "دينار"
    return '$num دينار';
  }
}
