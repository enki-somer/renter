import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

/// Shared design tokens for owner tabs (expenses, receipts, etc.).
class OwnerTabDesign {
  OwnerTabDesign._();

  static const background = Color(0xFFF8FAFC);
  static const surface = Color(0xFFFFFFFF);
  static const primaryText = Color(0xFF0F172A);
  static const secondText = Color(0xFF64748B);
  static const divider = Color(0xFFE2E8F0);
  static const accentExpense = Color(0xFF7B2D3E);

  /// Collection / rent receipts — light green; pairs with [WarmRipplePalette.emeraldTeal].
  static const accentReceipts = Color(0xFF34D399);

  static const xs = 4.0;
  static const sm = 8.0;
  static const md = 16.0;
  static const lg = 24.0;
  static const xl = 32.0;

  static const rSm = 8.0;
  static const rMd = 16.0;
  static const rLg = 24.0;
}

TextStyle ownerTabCairo({
  double size = 14,
  FontWeight weight = FontWeight.w400,
  Color? color,
  double height = 1.35,
}) =>
    GoogleFonts.cairo(
      fontSize: size,
      fontWeight: weight,
      color: color,
      height: height,
    );

TextStyle ownerTabTajawal({
  double size = 14,
  FontWeight weight = FontWeight.w400,
  Color? color,
  double height = 1.45,
}) =>
    GoogleFonts.tajawal(
      fontSize: size,
      fontWeight: weight,
      color: color,
      height: height,
    );
