import 'dart:io';
import 'package:flutter/material.dart';

/// Design constants for receipt widget - pixel-perfect match with Next.js version
class ReceiptDesignConstants {
  // Platform detection
  static bool get isIOS => Platform.isIOS;
  static bool get isAndroid => Platform.isAndroid;

  // Spacing constants (in logical pixels)
  static const double spacing1 = 4.0; // mb-1, mt-1, space-y-1
  static const double spacing2 = 8.0; // mb-2, mt-2, space-y-2, gap-2
  static const double spacing3 = 12.0; // p-3, pb-3, pt-3
  static const double spacing4 = 16.0; // p-4, mb-4, mt-4

  // Typography - Font sizes (exact pixel values)
  static const double fontSize9 = 9.0; // Print body text
  static const double fontSize10 = 10.0; // Print body text (thermal)
  static const double fontSize11 = 11.0; // Print h2/h3
  static const double fontSize12 = 12.0; // text-xs (mobile)
  static const double fontSize14 = 14.0; // text-sm (desktop)
  static const double fontSize16 = 16.0; // text-base (mobile), print h1
  static const double fontSize18 = 18.0; // text-lg (mobile)
  static const double fontSize20 = 20.0; // text-xl (desktop)
  static const double fontSize24 = 24.0; // text-2xl (large)

  // Line heights
  static const double lineHeight1_2 = 1.2; // Headers
  static const double lineHeight1_3 = 1.3; // Body text

  // Font weights
  static const FontWeight fontWeightMedium = FontWeight.w500; // font-medium
  static const FontWeight fontWeightSemibold = FontWeight.w600; // font-semibold
  static const FontWeight fontWeightBold = FontWeight.w700; // font-bold

  // Colors (exact hex values)
  static const Color colorWhite = Color(0xFFFFFFFF); // bg-white
  static const Color colorBlack = Color(0xFF000000); // text-black
  static const Color colorGray100 = Color(0xFFF3F4F6); // bg-gray-100
  static const Color colorGray300 = Color(0xFFD1D5DB); // border-gray-300
  static const Color colorGray500 = Color(0xFF6B7280); // text-gray-500
  static const Color colorGray600 = Color(0xFF4B5563); // text-gray-600
  static const Color colorRed600 = Color(0xFFDC2626); // text-red-600
  static const Color colorPurple50 = Color(0xFFF3E8FF); // bg-purple-50
  static const Color colorPurple200 = Color(0xFFE9D5FF); // border-purple-200
  static const Color colorPurple600 = Color(0xFF9333EA); // text-purple-600
  static const Color colorPurple700 = Color(0xFF7C3AED); // text-purple-700
  static const Color colorReceiptBarBorder = Color(0xFF6B7280); // receipt action bar

  // Backdrop color
  static const Color backdropColor = Color(0x99000000); // rgba(0,0,0,0.6)

  // Border widths
  static const double borderWidth1 = 1.0; // border
  static const double borderWidth2 = 2.0; // border-2

  // Border radius
  static const double borderRadius4 = 4.0; // rounded
  static const double borderRadius8 = 8.0; // rounded-lg
  static const double borderRadius12 = 12.0; // md:rounded-lg
  static const double borderRadius16 = 16.0; // iOS bottom sheet

  // Layout dimensions
  static const double modalMaxWidth = 672.0; // max-w-2xl
  static const double modalMaxHeightPercent = 0.9; // max-h-[90vh]
  
  // Touch targets
  static double get touchTargetIOS => 44.0; // iOS minimum
  static double get touchTargetAndroid => 48.0; // Android minimum
  static double get touchTarget => isIOS ? touchTargetIOS : touchTargetAndroid;

  // Header bar heights
  static double get headerBarHeightIOS => 44.0; // iOS minimum
  static double get headerBarHeightAndroid => 56.0; // Android Material
  static double get headerBarHeight => isIOS ? headerBarHeightIOS : headerBarHeightAndroid;

  // Handle bar (bottom sheet)
  static const double handleBarWidth = 40.0;
  static const double handleBarHeight = 4.0;
  static const double handleBarTopMargin = 12.0;

  // Receipt content spacing
  static const double receiptHeaderMarginBottom = 8.0; // mb-2
  static const double receiptHeaderPaddingBottom = 12.0; // pb-3
  static const double receiptSectionMarginBottom = 8.0; // mb-2
  static const double receiptSectionPaddingBottom = 8.0; // pb-2
  static const double receiptFooterMarginTop = 16.0; // mt-4
  static const double receiptFooterPaddingTop = 12.0; // pt-3
  static const double receiptSectionInternalSpacing = 4.0; // space-y-1

  // Print dimensions
  static const double thermalReceiptWidthMM = 80.0; // 80mm
  static const double thermalReceiptWidthPX = 315.0; // at 96dpi
  static const double printPaddingThermal = 8.0; // 8px
  static const double printPaddingA5 = 12.0; // 12px
  static const double printMarginA5 = 0.5; // 0.5cm

  // Pro-rata box styling
  static const double prorataBoxPadding = 8.0;
  static const double prorataBoxMarginBottom = 8.0;

  // Padding values (responsive)
  static double get paddingMobile => spacing3; // p-3 = 12px
  static double get paddingDesktop => spacing4; // p-4 = 16px

  // Font sizes (responsive)
  static double get fontSizeH1Mobile => fontSize18; // text-lg
  static double get fontSizeH1Desktop => fontSize20; // text-xl
  static double get fontSizeH1Large => fontSize24; // text-2xl
  
  static double get fontSizeSubtitleMobile => fontSize12; // text-xs
  static double get fontSizeSubtitleDesktop => fontSize14; // text-sm
  
  static double get fontSizeBodyMobile => fontSize12; // text-xs
  static double get fontSizeBodyDesktop => fontSize14; // text-sm
  
  static double get fontSizeRenterNameMobile => fontSize16; // text-base
  static double get fontSizeRenterNameDesktop => fontSize18; // text-lg

  // Get platform-specific font family
  static String? get fontFamily {
    if (isIOS) {
      return '.SF Pro Text'; // SF Pro for iOS
    }
    return null; // Use default Material font (Roboto) for Android
  }

  // Get platform-specific text style helper
  static TextStyle getTextStyle({
    required double fontSize,
    FontWeight? fontWeight,
    Color? color,
    double? height,
  }) {
    return TextStyle(
      fontSize: fontSize,
      fontWeight: fontWeight ?? FontWeight.w400,
      color: color ?? colorBlack,
      height: height ?? lineHeight1_3,
      fontFamily: fontFamily,
    );
  }
}
