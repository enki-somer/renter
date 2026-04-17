import 'package:flutter/material.dart';
import 'owner_design_tokens.dart';

// ─────────────────────────────────────────────────────────────────────────────
// OwnerThemeExtension
//
// A Flutter ThemeExtension that carries owner-app semantic tokens which don't
// map directly to Material's ColorScheme (e.g. success, accent, gradient
// palette, hero card colors, shadows).
//
// Usage:
//   final t = context.ownerTheme;       // via BuildContext extension below
//   t.primary                           // Color
//   t.shadows.lg                        // List<BoxShadow>
//   t.textStyles.titleLarge()           // TextStyle
// ─────────────────────────────────────────────────────────────────────────────
class OwnerThemeExtension extends ThemeExtension<OwnerThemeExtension> {
  // Core semantic colors
  final Color primary;
  final Color onPrimary;
  final Color secondary;
  final Color onSecondary;
  final Color accent;
  final Color background;
  final Color surface;
  final Color onSurface;
  final Color primaryText;
  final Color secondaryText;
  final Color hint;
  final Color error;
  final Color onError;
  final Color success;
  final Color divider;

  // Hero card gradient stops (warm-ripple shader default palette)
  final Color heroColor0;
  final Color heroColor1;
  final Color heroColor2;

  const OwnerThemeExtension({
    required this.primary,
    required this.onPrimary,
    required this.secondary,
    required this.onSecondary,
    required this.accent,
    required this.background,
    required this.surface,
    required this.onSurface,
    required this.primaryText,
    required this.secondaryText,
    required this.hint,
    required this.error,
    required this.onError,
    required this.success,
    required this.divider,
    required this.heroColor0,
    required this.heroColor1,
    required this.heroColor2,
  });

  // ── Prebuilt instances ─────────────────────────────────────────────────────

  static const OwnerThemeExtension light = OwnerThemeExtension(
    primary:       OwnerColors.lightPrimary,
    onPrimary:     OwnerColors.lightOnPrimary,
    secondary:     OwnerColors.lightSecondary,
    onSecondary:   OwnerColors.lightOnSecondary,
    accent:        OwnerColors.lightAccent,
    background:    OwnerColors.lightBackground,
    surface:       OwnerColors.lightSurface,
    onSurface:     OwnerColors.lightOnSurface,
    primaryText:   OwnerColors.lightPrimaryText,
    secondaryText: OwnerColors.lightSecondaryText,
    hint:          OwnerColors.lightHint,
    error:         OwnerColors.lightError,
    onError:       OwnerColors.lightOnError,
    success:       OwnerColors.lightSuccess,
    divider:       OwnerColors.lightDivider,
    heroColor0:    OwnerColors.heroBlue,
    heroColor1:    OwnerColors.heroViolet,
    heroColor2:    OwnerColors.heroMagenta,
  );

  static const OwnerThemeExtension dark = OwnerThemeExtension(
    primary:       OwnerColors.darkPrimary,
    onPrimary:     OwnerColors.darkOnPrimary,
    secondary:     OwnerColors.darkSecondary,
    onSecondary:   OwnerColors.darkOnSecondary,
    accent:        OwnerColors.darkAccent,
    background:    OwnerColors.darkBackground,
    surface:       OwnerColors.darkSurface,
    onSurface:     OwnerColors.darkOnSurface,
    primaryText:   OwnerColors.darkPrimaryText,
    secondaryText: OwnerColors.darkSecondaryText,
    hint:          OwnerColors.darkHint,
    error:         OwnerColors.darkError,
    onError:       OwnerColors.darkOnError,
    success:       OwnerColors.darkSuccess,
    divider:       OwnerColors.darkDivider,
    // Dark hero keeps the same warm gradient but slightly brightened
    heroColor0:    Color(0xFFA8E8FF),  // lighter blue
    heroColor1:    Color(0xFF7C52F0),  // lighter violet
    heroColor2:    Color(0xFF9E3880),  // lighter magenta
  );

  // ── ThemeExtension boilerplate ─────────────────────────────────────────────

  @override
  OwnerThemeExtension copyWith({
    Color? primary,
    Color? onPrimary,
    Color? secondary,
    Color? onSecondary,
    Color? accent,
    Color? background,
    Color? surface,
    Color? onSurface,
    Color? primaryText,
    Color? secondaryText,
    Color? hint,
    Color? error,
    Color? onError,
    Color? success,
    Color? divider,
    Color? heroColor0,
    Color? heroColor1,
    Color? heroColor2,
  }) =>
      OwnerThemeExtension(
        primary:       primary       ?? this.primary,
        onPrimary:     onPrimary     ?? this.onPrimary,
        secondary:     secondary     ?? this.secondary,
        onSecondary:   onSecondary   ?? this.onSecondary,
        accent:        accent        ?? this.accent,
        background:    background    ?? this.background,
        surface:       surface       ?? this.surface,
        onSurface:     onSurface     ?? this.onSurface,
        primaryText:   primaryText   ?? this.primaryText,
        secondaryText: secondaryText ?? this.secondaryText,
        hint:          hint          ?? this.hint,
        error:         error         ?? this.error,
        onError:       onError       ?? this.onError,
        success:       success       ?? this.success,
        divider:       divider       ?? this.divider,
        heroColor0:    heroColor0    ?? this.heroColor0,
        heroColor1:    heroColor1    ?? this.heroColor1,
        heroColor2:    heroColor2    ?? this.heroColor2,
      );

  @override
  OwnerThemeExtension lerp(OwnerThemeExtension? other, double t) {
    if (other == null) return this;
    return OwnerThemeExtension(
      primary:       Color.lerp(primary,       other.primary,       t)!,
      onPrimary:     Color.lerp(onPrimary,     other.onPrimary,     t)!,
      secondary:     Color.lerp(secondary,     other.secondary,     t)!,
      onSecondary:   Color.lerp(onSecondary,   other.onSecondary,   t)!,
      accent:        Color.lerp(accent,        other.accent,        t)!,
      background:    Color.lerp(background,    other.background,    t)!,
      surface:       Color.lerp(surface,       other.surface,       t)!,
      onSurface:     Color.lerp(onSurface,     other.onSurface,     t)!,
      primaryText:   Color.lerp(primaryText,   other.primaryText,   t)!,
      secondaryText: Color.lerp(secondaryText, other.secondaryText, t)!,
      hint:          Color.lerp(hint,          other.hint,          t)!,
      error:         Color.lerp(error,         other.error,         t)!,
      onError:       Color.lerp(onError,       other.onError,       t)!,
      success:       Color.lerp(success,       other.success,       t)!,
      divider:       Color.lerp(divider,       other.divider,       t)!,
      heroColor0:    Color.lerp(heroColor0,    other.heroColor0,    t)!,
      heroColor1:    Color.lerp(heroColor1,    other.heroColor1,    t)!,
      heroColor2:    Color.lerp(heroColor2,    other.heroColor2,    t)!,
    );
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// BuildContext shorthand
// Usage: context.ownerTheme.primary
// ─────────────────────────────────────────────────────────────────────────────
extension OwnerThemeX on BuildContext {
  /// Returns the [OwnerThemeExtension] from the nearest [Theme].
  /// Falls back to the light preset if no extension is registered.
  OwnerThemeExtension get ownerTheme =>
      Theme.of(this).extension<OwnerThemeExtension>() ??
      OwnerThemeExtension.light;
}
