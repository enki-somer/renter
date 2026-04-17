import 'package:flutter/material.dart';

// ─────────────────────────────────────────────────────────────────────────────
// OwnerColors
// Exact color values from the design-JSON theme section.
// ─────────────────────────────────────────────────────────────────────────────
class OwnerColors {
  OwnerColors._();

  // ── Light ─────────────────────────────────────────────────────────────────
  static const Color lightPrimary       = Color(0xFF4F46E5);
  static const Color lightOnPrimary     = Color(0xFFFFFFFF);
  static const Color lightSecondary     = Color(0xFF7C3AED);
  static const Color lightOnSecondary   = Color(0xFFFFFFFF);
  static const Color lightAccent        = Color(0xFFF59E0B);
  static const Color lightBackground    = Color(0xFFF8FAFC);
  static const Color lightSurface       = Color(0xFFFFFFFF);
  static const Color lightOnSurface     = Color(0xFF1E293B);
  static const Color lightPrimaryText   = Color(0xFF0F172A);
  static const Color lightSecondaryText = Color(0xFF64748B);
  static const Color lightHint          = Color(0xFF94A3B8);
  static const Color lightError         = Color(0xFFEF4444);
  static const Color lightOnError       = Color(0xFFFFFFFF);
  static const Color lightSuccess       = Color(0xFF10B981);
  static const Color lightDivider       = Color(0xFFE2E8F0);

  // ── Dark ──────────────────────────────────────────────────────────────────
  static const Color darkPrimary        = Color(0xFF818CF8);
  static const Color darkOnPrimary      = Color(0xFF000000);
  static const Color darkSecondary      = Color(0xFFA78BFA);
  static const Color darkOnSecondary    = Color(0xFF000000);
  static const Color darkAccent         = Color(0xFFFBBF24);
  static const Color darkBackground     = Color(0xFF0F172A);
  static const Color darkSurface        = Color(0xFF1E293B);
  static const Color darkOnSurface      = Color(0xFFF1F5F9);
  static const Color darkPrimaryText    = Color(0xFFF8FAFC);
  static const Color darkSecondaryText  = Color(0xFF94A3B8);
  static const Color darkHint           = Color(0xFF475569);
  static const Color darkError          = Color(0xFFF87171);
  static const Color darkOnError        = Color(0xFF000000);
  static const Color darkSuccess        = Color(0xFF34D399);
  static const Color darkDivider        = Color(0xFF334155);

  // ── Warm-ripple hero card gradient (design-spec color0/1/2) ───────────────
  static const Color heroBlue    = Color(0xFF8CD6F2);  // color0
  static const Color heroViolet  = Color(0xFF6030DC);  // color1
  static const Color heroMagenta = Color(0xFF7C1D61);  // color2
}

// ─────────────────────────────────────────────────────────────────────────────
// OwnerSpacing  (from design JSON "spacing" section)
// xs=4  sm=8  md=16  lg=24  xl=32
// NOTE: these intentionally differ from AppSpacing (which uses md=12, lg=16).
// ─────────────────────────────────────────────────────────────────────────────
class OwnerSpacing {
  OwnerSpacing._();

  static const double xs =  4.0;
  static const double sm =  8.0;
  static const double md = 16.0;
  static const double lg = 24.0;
  static const double xl = 32.0;
}

// ─────────────────────────────────────────────────────────────────────────────
// OwnerRadii  (from design JSON "radii" section)
// sm=8  md=16  lg=24  full=9999
// ─────────────────────────────────────────────────────────────────────────────
class OwnerRadii {
  OwnerRadii._();

  static const double sm   =    8.0;
  static const double md   =   16.0;
  static const double lg   =   24.0;
  static const double full = 9999.0;

  static const BorderRadius smRadius   = BorderRadius.all(Radius.circular(sm));
  static const BorderRadius mdRadius   = BorderRadius.all(Radius.circular(md));
  static const BorderRadius lgRadius   = BorderRadius.all(Radius.circular(lg));
  static const BorderRadius fullRadius = BorderRadius.all(Radius.circular(full));
}

// ─────────────────────────────────────────────────────────────────────────────
// OwnerShadows  (from design JSON "shadows" section)
// ─────────────────────────────────────────────────────────────────────────────
class OwnerShadows {
  OwnerShadows._();

  // sm — subtle card lift
  static const List<BoxShadow> sm = [
    BoxShadow(
      color: Color(0x0D000000),  // #0000000D
      offset: Offset(0, 2),
      blurRadius: 4,
    ),
  ];

  // md — primary shadow (uses primary color tint)
  static const List<BoxShadow> md = [
    BoxShadow(
      color: Color(0x1A4F46E5),  // #4F46E51A
      offset: Offset(0, 4),
      blurRadius: 12,
    ),
  ];

  // lg — elevated card / hero
  static const List<BoxShadow> lg = [
    BoxShadow(
      color: Color(0x264F46E5),  // #4F46E526
      offset: Offset(0, 8),
      blurRadius: 24,
    ),
  ];

  // xl — modal / bottom-sheet level
  static const List<BoxShadow> xl = [
    BoxShadow(
      color: Color(0x33000000),  // #00000033
      offset: Offset(0, 12),
      blurRadius: 32,
    ),
  ];
}
