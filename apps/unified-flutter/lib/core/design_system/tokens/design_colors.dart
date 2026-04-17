import 'package:flutter/material.dart';

/// Semantic + neutral + surface colors. Light and dark palettes.
/// Financial: success=positive, danger=negative, warning=caution, info=neutral info.
/// Modern indigo/slate/emerald palette for premium fintech.
abstract final class DesignColors {
  // ---------- Light palette ----------
  static const Color lightPrimary = Color(0xFF1E293B);
  static const Color lightOnPrimary = Color(0xFFFFFFFF);
  static const Color lightSecondary = Color(0xFF334155);
  static const Color lightOnSecondary = Color(0xFFFFFFFF);
  static const Color lightAccent = Color(0xFF6366F1);
  static const Color lightOnAccent = Color(0xFFFFFFFF);
  static const Color lightSuccess = Color(0xFF10B981);
  static const Color lightOnSuccess = Color(0xFFFFFFFF);
  static const Color lightWarning = Color(0xFFF59E0B);
  static const Color lightOnWarning = Color(0xFF000000);
  static const Color lightDanger = Color(0xFFEF4444);
  static const Color lightOnDanger = Color(0xFFFFFFFF);
  static const Color lightInfo = Color(0xFF3B82F6);
  static const Color lightOnInfo = Color(0xFFFFFFFF);

  static const Color lightNeutral50 = Color(0xFFF8FAFC);
  static const Color lightNeutral100 = Color(0xFFF1F5F9);
  static const Color lightNeutral200 = Color(0xFFE2E8F0);
  static const Color lightNeutral300 = Color(0xFFCBD5E1);
  static const Color lightNeutral400 = Color(0xFF94A3B8);
  static const Color lightNeutral500 = Color(0xFF64748B);
  static const Color lightNeutral600 = Color(0xFF475569);
  static const Color lightNeutral700 = Color(0xFF334155);
  static const Color lightNeutral800 = Color(0xFF1E293B);
  static const Color lightNeutral900 = Color(0xFF0F172A);

  static const Color lightBackground = Color(0xFFF8FAFC);
  static const Color lightCard = Color(0xFFFFFFFF);
  static const Color lightElevatedSurface = Color(0xFFF1F5F9);
  static const Color lightInput = Color(0xFFFFFFFF);
  static const Color lightDisabled = Color(0xFFE2E8F0);
  static const Color lightDivider = Color(0xFFE2E8F0);

  static const Color lightTextPrimary = Color(0xFF0F172A);
  static const Color lightTextSecondary = Color(0xFF475569);
  static const Color lightTextHint = Color(0xFF64748B);

  // ---------- Dark palette ----------
  static const Color darkPrimary = Color(0xFF818CF8);
  static const Color darkOnPrimary = Color(0xFF0F172A);
  static const Color darkSecondary = Color(0xFF94A3B8);
  static const Color darkOnSecondary = Color(0xFF0F172A);
  static const Color darkAccent = Color(0xFF818CF8);
  static const Color darkOnAccent = Color(0xFF0F172A);
  static const Color darkSuccess = Color(0xFF34D399);
  static const Color darkOnSuccess = Color(0xFF0F172A);
  static const Color darkWarning = Color(0xFFFBBF24);
  static const Color darkOnWarning = Color(0xFF0F172A);
  static const Color darkDanger = Color(0xFFF87171);
  static const Color darkOnDanger = Color(0xFF0F172A);
  static const Color darkInfo = Color(0xFF60A5FA);
  static const Color darkOnInfo = Color(0xFF0F172A);

  static const Color darkNeutral50 = Color(0xFF0F172A);
  static const Color darkNeutral100 = Color(0xFF1E293B);
  static const Color darkNeutral200 = Color(0xFF263348);
  static const Color darkNeutral300 = Color(0xFF334155);
  static const Color darkNeutral400 = Color(0xFF475569);
  static const Color darkNeutral500 = Color(0xFF64748B);
  static const Color darkNeutral600 = Color(0xFF94A3B8);
  static const Color darkNeutral700 = Color(0xFFCBD5E1);
  static const Color darkNeutral800 = Color(0xFFE2E8F0);
  static const Color darkNeutral900 = Color(0xFFF8FAFC);

  static const Color darkBackground = Color(0xFF0F172A);
  static const Color darkCard = Color(0xFF1E293B);
  static const Color darkElevatedSurface = Color(0xFF263348);
  static const Color darkInput = Color(0xFF1E293B);
  static const Color darkDisabled = Color(0xFF334155);
  static const Color darkDivider = Color(0xFF263348);

  static const Color darkTextPrimary = Color(0xFFF8FAFC);
  static const Color darkTextSecondary = Color(0xFFCBD5E1);
  static const Color darkTextHint = Color(0xFF94A3B8);

  static const Color shadowColor = Color(0x1A000000);

  // ---------- Gradient stops (for gradient_tokens) ----------
  static const Color gradientPrimaryStart = Color(0xFF6366F1);
  static const Color gradientPrimaryEnd = Color(0xFF818CF8);
  static const Color gradientSuccessStart = Color(0xFF10B981);
  static const Color gradientSuccessEnd = Color(0xFF34D399);
  static const Color gradientDangerStart = Color(0xFFEF4444);
  static const Color gradientDangerEnd = Color(0xFFF87171);
  static const Color gradientShimmerLight = Color(0x0DFFFFFF);
  static const Color gradientShimmerMid = Color(0x1AFFFFFF);
  static const Color gradientShimmerDark = Color(0x0DFFFFFF);
}
