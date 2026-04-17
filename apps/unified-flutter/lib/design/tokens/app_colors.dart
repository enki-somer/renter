import 'package:flutter/material.dart';

/// Color palette for premium fintech UI
/// Dark Premium Finance theme: deep navy background, surface cards, emerald as money accent
class AppColors {
  AppColors._();

  // ============================================================================
  // BACKGROUND COLORS
  // ============================================================================

  /// Deep navy background (slate-900)
  static const darkNavy = Color(0xFF0F172A);

  /// Surface color for elevated elements (slate-800)
  static const surface = Color(0xFF1E293B);

  /// Card background (slate-700)
  static const card = Color(0xFF334155);

  /// Divider/border color (slate-600)
  static const divider = Color(0xFF475569);

  // ============================================================================
  // ACCENT COLORS
  // ============================================================================

  /// Emerald accent for money/positive values (emerald-500)
  static const emerald = Color(0xFF10B981);

  /// Emerald light variant (emerald-400)
  static const emeraldLight = Color(0xFF34D399);

  /// Emerald dark variant (emerald-600)
  static const emeraldDark = Color(0xFF059669);

  // ============================================================================
  // TEXT COLORS
  // ============================================================================

  /// Primary text color (slate-100)
  static const textPrimary = Color(0xFFF1F5F9);

  /// Secondary text color (slate-300)
  static const textSecondary = Color(0xFFCBD5E1);

  /// Tertiary text color (slate-400)
  static const textTertiary = Color(0xFF94A3B8);

  // ============================================================================
  // SEMANTIC COLORS
  // ============================================================================

  /// White for contrast elements
  static const white = Color(0xFFFFFFFF);

  /// Black for shadows/overlays
  static const black = Color(0xFF000000);

  /// Transparent
  static const transparent = Color(0x00000000);
}
