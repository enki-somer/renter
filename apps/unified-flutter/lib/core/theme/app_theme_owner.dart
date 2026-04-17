import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'owner_design_tokens.dart';
import 'owner_text_styles.dart';
import 'owner_theme_extension.dart';

/// Owner-app Material theme (light + dark).
///
/// Built entirely from the design-JSON token classes:
///   [OwnerColors], [OwnerSpacing], [OwnerRadii], [OwnerTextStyles].
///
/// The [OwnerThemeExtension] is registered so any owner widget can access the
/// full semantic palette via `context.ownerTheme`.
class AppThemeOwner {
  AppThemeOwner._();

  // ── Light ──────────────────────────────────────────────────────────────────
  static ThemeData get lightTheme => ThemeData(
        useMaterial3: true,
        brightness: Brightness.light,

        colorScheme: const ColorScheme.light(
          primary:     OwnerColors.lightPrimary,
          onPrimary:   OwnerColors.lightOnPrimary,
          secondary:   OwnerColors.lightSecondary,
          onSecondary: OwnerColors.lightOnSecondary,
          error:       OwnerColors.lightError,
          onError:     OwnerColors.lightOnError,
          surface:     OwnerColors.lightSurface,
          onSurface:   OwnerColors.lightOnSurface,
        ),

        scaffoldBackgroundColor: OwnerColors.lightBackground,

        appBarTheme: AppBarTheme(
          backgroundColor:   OwnerColors.lightBackground,
          foregroundColor:   OwnerColors.lightPrimaryText,
          elevation: 0,
          scrolledUnderElevation: 0,
          systemOverlayStyle: SystemUiOverlayStyle.dark,
          titleTextStyle: OwnerTextStyles.titleLarge(
            color: OwnerColors.lightPrimaryText,
          ),
        ),

        cardTheme: CardThemeData(
          color: OwnerColors.lightSurface,
          elevation: 0,
          shape: const RoundedRectangleBorder(
            borderRadius: OwnerRadii.lgRadius,
            side: BorderSide(color: OwnerColors.lightDivider),
          ),
          margin: EdgeInsets.zero,
          clipBehavior: Clip.antiAlias,
        ),

        dividerTheme: const DividerThemeData(
          color: OwnerColors.lightDivider,
          thickness: 1,
          space: 1,
        ),

        chipTheme: ChipThemeData(
          backgroundColor: OwnerColors.lightSurface,
          selectedColor: OwnerColors.lightPrimary,
          side: const BorderSide(color: OwnerColors.lightDivider),
          labelStyle: OwnerTextStyles.labelMedium(
            color: OwnerColors.lightPrimaryText,
          ),
          shape: const RoundedRectangleBorder(
            borderRadius: OwnerRadii.smRadius,
          ),
          padding: const EdgeInsets.symmetric(
            horizontal: OwnerSpacing.md,
            vertical: OwnerSpacing.xs,
          ),
        ),

        elevatedButtonTheme: ElevatedButtonThemeData(
          style: ElevatedButton.styleFrom(
            backgroundColor: OwnerColors.lightPrimary,
            foregroundColor: OwnerColors.lightOnPrimary,
            elevation: 0,
            padding: const EdgeInsets.symmetric(
              horizontal: OwnerSpacing.lg,
              vertical: OwnerSpacing.md,
            ),
            shape: const RoundedRectangleBorder(
              borderRadius: OwnerRadii.mdRadius,
            ),
            textStyle: OwnerTextStyles.labelLarge(
              color: OwnerColors.lightOnPrimary,
            ),
          ),
        ),

        textButtonTheme: TextButtonThemeData(
          style: TextButton.styleFrom(
            foregroundColor: OwnerColors.lightPrimary,
            textStyle: OwnerTextStyles.labelLarge(
              color: OwnerColors.lightPrimary,
            ),
          ),
        ),

        inputDecorationTheme: InputDecorationTheme(
          filled: true,
          fillColor: OwnerColors.lightSurface,
          border: OutlineInputBorder(
            borderRadius: OwnerRadii.mdRadius,
            borderSide: const BorderSide(color: OwnerColors.lightDivider),
          ),
          enabledBorder: OutlineInputBorder(
            borderRadius: OwnerRadii.mdRadius,
            borderSide: const BorderSide(color: OwnerColors.lightDivider),
          ),
          focusedBorder: OutlineInputBorder(
            borderRadius: OwnerRadii.mdRadius,
            borderSide: const BorderSide(
              color: OwnerColors.lightPrimary, width: 2,
            ),
          ),
          errorBorder: OutlineInputBorder(
            borderRadius: OwnerRadii.mdRadius,
            borderSide: const BorderSide(color: OwnerColors.lightError),
          ),
          focusedErrorBorder: OutlineInputBorder(
            borderRadius: OwnerRadii.mdRadius,
            borderSide: const BorderSide(
              color: OwnerColors.lightError, width: 2,
            ),
          ),
          contentPadding: const EdgeInsets.symmetric(
            horizontal: OwnerSpacing.md,
            vertical: OwnerSpacing.md,
          ),
          hintStyle: OwnerTextStyles.bodyMedium(color: OwnerColors.lightHint),
          labelStyle: OwnerTextStyles.bodyMedium(
            color: OwnerColors.lightSecondaryText,
          ),
        ),

        textTheme: OwnerTextStyles.textTheme(
          textColor:      OwnerColors.lightPrimaryText,
          secondaryColor: OwnerColors.lightSecondaryText,
        ),

        extensions: const [OwnerThemeExtension.light],
      );

  // ── Dark ───────────────────────────────────────────────────────────────────
  static ThemeData get darkTheme => ThemeData(
        useMaterial3: true,
        brightness: Brightness.dark,

        colorScheme: const ColorScheme.dark(
          primary:     OwnerColors.darkPrimary,
          onPrimary:   OwnerColors.darkOnPrimary,
          secondary:   OwnerColors.darkSecondary,
          onSecondary: OwnerColors.darkOnSecondary,
          error:       OwnerColors.darkError,
          onError:     OwnerColors.darkOnError,
          surface:     OwnerColors.darkSurface,
          onSurface:   OwnerColors.darkOnSurface,
        ),

        scaffoldBackgroundColor: OwnerColors.darkBackground,

        appBarTheme: AppBarTheme(
          backgroundColor:   OwnerColors.darkBackground,
          foregroundColor:   OwnerColors.darkPrimaryText,
          elevation: 0,
          scrolledUnderElevation: 0,
          systemOverlayStyle: SystemUiOverlayStyle.light,
          titleTextStyle: OwnerTextStyles.titleLarge(
            color: OwnerColors.darkPrimaryText,
          ),
        ),

        cardTheme: CardThemeData(
          color: OwnerColors.darkSurface,
          elevation: 0,
          shape: RoundedRectangleBorder(
            borderRadius: OwnerRadii.lgRadius,
            side: const BorderSide(color: OwnerColors.darkDivider),
          ),
          margin: EdgeInsets.zero,
          clipBehavior: Clip.antiAlias,
        ),

        dividerTheme: const DividerThemeData(
          color: OwnerColors.darkDivider,
          thickness: 1,
          space: 1,
        ),

        chipTheme: ChipThemeData(
          backgroundColor: OwnerColors.darkSurface,
          selectedColor: OwnerColors.darkPrimary,
          side: const BorderSide(color: OwnerColors.darkDivider),
          labelStyle: OwnerTextStyles.labelMedium(
            color: OwnerColors.darkPrimaryText,
          ),
          shape: const RoundedRectangleBorder(
            borderRadius: OwnerRadii.smRadius,
          ),
          padding: const EdgeInsets.symmetric(
            horizontal: OwnerSpacing.md,
            vertical: OwnerSpacing.xs,
          ),
        ),

        elevatedButtonTheme: ElevatedButtonThemeData(
          style: ElevatedButton.styleFrom(
            backgroundColor: OwnerColors.darkPrimary,
            foregroundColor: OwnerColors.darkOnPrimary,
            elevation: 0,
            padding: const EdgeInsets.symmetric(
              horizontal: OwnerSpacing.lg,
              vertical: OwnerSpacing.md,
            ),
            shape: const RoundedRectangleBorder(
              borderRadius: OwnerRadii.mdRadius,
            ),
            textStyle: OwnerTextStyles.labelLarge(
              color: OwnerColors.darkOnPrimary,
            ),
          ),
        ),

        textButtonTheme: TextButtonThemeData(
          style: TextButton.styleFrom(
            foregroundColor: OwnerColors.darkPrimary,
            textStyle: OwnerTextStyles.labelLarge(
              color: OwnerColors.darkPrimary,
            ),
          ),
        ),

        inputDecorationTheme: InputDecorationTheme(
          filled: true,
          fillColor: OwnerColors.darkSurface,
          border: OutlineInputBorder(
            borderRadius: OwnerRadii.mdRadius,
            borderSide: const BorderSide(color: OwnerColors.darkDivider),
          ),
          enabledBorder: OutlineInputBorder(
            borderRadius: OwnerRadii.mdRadius,
            borderSide: const BorderSide(color: OwnerColors.darkDivider),
          ),
          focusedBorder: OutlineInputBorder(
            borderRadius: OwnerRadii.mdRadius,
            borderSide: const BorderSide(
              color: OwnerColors.darkPrimary, width: 2,
            ),
          ),
          errorBorder: OutlineInputBorder(
            borderRadius: OwnerRadii.mdRadius,
            borderSide: const BorderSide(color: OwnerColors.darkError),
          ),
          focusedErrorBorder: OutlineInputBorder(
            borderRadius: OwnerRadii.mdRadius,
            borderSide: const BorderSide(
              color: OwnerColors.darkError, width: 2,
            ),
          ),
          contentPadding: const EdgeInsets.symmetric(
            horizontal: OwnerSpacing.md,
            vertical: OwnerSpacing.md,
          ),
          hintStyle: OwnerTextStyles.bodyMedium(color: OwnerColors.darkHint),
          labelStyle: OwnerTextStyles.bodyMedium(
            color: OwnerColors.darkSecondaryText,
          ),
        ),

        textTheme: OwnerTextStyles.textTheme(
          textColor:      OwnerColors.darkPrimaryText,
          secondaryColor: OwnerColors.darkSecondaryText,
        ),

        extensions: const [OwnerThemeExtension.dark],
      );
}
