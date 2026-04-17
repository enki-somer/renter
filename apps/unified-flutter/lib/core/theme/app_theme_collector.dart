import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:almalakya_mobile/core/design_system/tokens/design_system_tokens.dart';

/// Collector shell theme (design tokens from collector design system).
class AppThemeCollector {
  static ThemeData get lightTheme => ThemeData(
        useMaterial3: true,
        brightness: Brightness.light,
        colorScheme: const ColorScheme.light(
          primary: DesignColors.lightAccent,
          onPrimary: DesignColors.lightOnAccent,
          secondary: DesignColors.lightSecondary,
          onSecondary: DesignColors.lightOnSecondary,
          error: DesignColors.lightDanger,
          onError: DesignColors.lightOnDanger,
          surface: DesignColors.lightCard,
          onSurface: DesignColors.lightTextPrimary,
        ),
        scaffoldBackgroundColor: DesignColors.lightBackground,
        appBarTheme: AppBarTheme(
          backgroundColor: DesignColors.lightCard,
          foregroundColor: DesignColors.lightTextPrimary,
          elevation: AppElevation.level0,
          scrolledUnderElevation: AppElevation.level1,
          systemOverlayStyle: SystemUiOverlayStyle.dark,
          titleTextStyle:
              AppTypography.headlineLarge(color: DesignColors.lightTextPrimary),
        ),
        cardTheme: CardThemeData(
          color: DesignColors.lightCard,
          elevation: AppElevation.level2,
          shape: RoundedRectangleBorder(borderRadius: AppRadius.largeRadius),
          margin: EdgeInsets.zero,
          clipBehavior: Clip.antiAlias,
        ),
        inputDecorationTheme: InputDecorationTheme(
          filled: true,
          fillColor: DesignColors.lightInput,
          border: OutlineInputBorder(
            borderRadius: AppRadius.mediumRadius,
            borderSide: const BorderSide(color: DesignColors.lightDivider, width: 1),
          ),
          enabledBorder: OutlineInputBorder(
            borderRadius: AppRadius.mediumRadius,
            borderSide: const BorderSide(color: DesignColors.lightDivider, width: 1),
          ),
          focusedBorder: OutlineInputBorder(
            borderRadius: AppRadius.mediumRadius,
            borderSide: const BorderSide(color: DesignColors.lightAccent, width: 2),
          ),
          errorBorder: OutlineInputBorder(
            borderRadius: AppRadius.mediumRadius,
            borderSide: const BorderSide(color: DesignColors.lightDanger, width: 1),
          ),
          focusedErrorBorder: OutlineInputBorder(
            borderRadius: AppRadius.mediumRadius,
            borderSide: const BorderSide(color: DesignColors.lightDanger, width: 2),
          ),
          contentPadding: const EdgeInsets.symmetric(
              horizontal: AppSpacing.md, vertical: AppSpacing.md),
          labelStyle: AppTypography.inputLabel(color: DesignColors.lightTextSecondary),
          hintStyle: AppTypography.inputHint(color: DesignColors.lightTextHint),
          errorStyle: AppTypography.inputError(color: DesignColors.lightDanger),
        ),
        elevatedButtonTheme: ElevatedButtonThemeData(
          style: ElevatedButton.styleFrom(
            backgroundColor: DesignColors.lightPrimary,
            foregroundColor: DesignColors.lightOnPrimary,
            elevation: AppElevation.level2,
            padding: const EdgeInsets.symmetric(
                horizontal: AppSpacing.lg, vertical: AppSpacing.md),
            shape: RoundedRectangleBorder(borderRadius: AppRadius.mediumRadius),
            textStyle: AppTypography.button(color: DesignColors.lightOnAccent),
          ),
        ),
        textButtonTheme: TextButtonThemeData(
          style: TextButton.styleFrom(
            foregroundColor: DesignColors.lightAccent,
            padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md, vertical: AppSpacing.sm),
            textStyle: AppTypography.bodyMedium(color: DesignColors.lightAccent),
          ),
        ),
        outlinedButtonTheme: OutlinedButtonThemeData(
          style: OutlinedButton.styleFrom(
            foregroundColor: DesignColors.lightAccent,
            side: const BorderSide(color: DesignColors.lightAccent),
            padding: const EdgeInsets.symmetric(horizontal: AppSpacing.lg, vertical: AppSpacing.md),
            shape: RoundedRectangleBorder(borderRadius: AppRadius.mediumRadius),
            textStyle: AppTypography.button(color: DesignColors.lightAccent),
          ),
        ),
        dividerTheme: const DividerThemeData(
          color: DesignColors.lightDivider,
          thickness: 1,
          space: 1,
        ),
        textTheme: TextTheme(
          displayLarge: AppTypography.displayLarge(color: DesignColors.lightTextPrimary),
          displayMedium: AppTypography.displayMedium(color: DesignColors.lightTextPrimary),
          headlineLarge: AppTypography.headlineLarge(color: DesignColors.lightTextPrimary),
          headlineMedium:
              AppTypography.headlineMedium(color: DesignColors.lightTextSecondary),
          titleLarge: AppTypography.titleLarge(color: DesignColors.lightTextPrimary),
          titleMedium: AppTypography.titleMedium(color: DesignColors.lightTextPrimary),
          titleSmall: AppTypography.titleSmall(color: DesignColors.lightTextPrimary),
          bodyLarge: AppTypography.bodyLarge(color: DesignColors.lightTextPrimary),
          bodyMedium: AppTypography.bodyMedium(color: DesignColors.lightTextPrimary),
          bodySmall: AppTypography.bodySmall(color: DesignColors.lightTextSecondary),
          labelLarge: AppTypography.bodyMedium(color: DesignColors.lightTextPrimary),
          labelMedium: AppTypography.bodySmall(color: DesignColors.lightTextSecondary),
        ),
      );

  static ThemeData get darkTheme => ThemeData(
        useMaterial3: true,
        brightness: Brightness.dark,
        colorScheme: const ColorScheme.dark(
          primary: DesignColors.darkAccent,
          onPrimary: DesignColors.darkOnAccent,
          secondary: DesignColors.darkSecondary,
          onSecondary: DesignColors.darkOnSecondary,
          error: DesignColors.darkDanger,
          onError: DesignColors.darkOnDanger,
          surface: DesignColors.darkCard,
          onSurface: DesignColors.darkTextPrimary,
        ),
        scaffoldBackgroundColor: DesignColors.darkBackground,
        appBarTheme: AppBarTheme(
          backgroundColor: DesignColors.darkCard,
          foregroundColor: DesignColors.darkTextPrimary,
          elevation: AppElevation.level0,
          scrolledUnderElevation: AppElevation.level1,
          systemOverlayStyle: SystemUiOverlayStyle.light,
          titleTextStyle:
              AppTypography.headlineLarge(color: DesignColors.darkTextPrimary),
        ),
        cardTheme: CardThemeData(
          color: DesignColors.darkCard,
          elevation: AppElevation.level2,
          shape: RoundedRectangleBorder(borderRadius: AppRadius.largeRadius),
          margin: EdgeInsets.zero,
          clipBehavior: Clip.antiAlias,
        ),
        inputDecorationTheme: InputDecorationTheme(
          filled: true,
          fillColor: DesignColors.darkInput,
          border: OutlineInputBorder(
            borderRadius: AppRadius.mediumRadius,
            borderSide: const BorderSide(color: DesignColors.darkDivider, width: 1),
          ),
          enabledBorder: OutlineInputBorder(
            borderRadius: AppRadius.mediumRadius,
            borderSide: const BorderSide(color: DesignColors.darkDivider, width: 1),
          ),
          focusedBorder: OutlineInputBorder(
            borderRadius: AppRadius.mediumRadius,
            borderSide: const BorderSide(color: DesignColors.darkAccent, width: 2),
          ),
          errorBorder: OutlineInputBorder(
            borderRadius: AppRadius.mediumRadius,
            borderSide: const BorderSide(color: DesignColors.darkDanger, width: 1),
          ),
          focusedErrorBorder: OutlineInputBorder(
            borderRadius: AppRadius.mediumRadius,
            borderSide: const BorderSide(color: DesignColors.darkDanger, width: 2),
          ),
          contentPadding: const EdgeInsets.symmetric(
              horizontal: AppSpacing.md, vertical: AppSpacing.md),
          labelStyle: AppTypography.inputLabel(color: DesignColors.darkTextSecondary),
          hintStyle: AppTypography.inputHint(color: DesignColors.darkTextHint),
          errorStyle: AppTypography.inputError(color: DesignColors.darkDanger),
        ),
        elevatedButtonTheme: ElevatedButtonThemeData(
          style: ElevatedButton.styleFrom(
            backgroundColor: DesignColors.darkAccent,
            foregroundColor: DesignColors.darkOnAccent,
            elevation: AppElevation.level2,
            padding: const EdgeInsets.symmetric(
                horizontal: AppSpacing.lg, vertical: AppSpacing.md),
            shape: RoundedRectangleBorder(borderRadius: AppRadius.mediumRadius),
            textStyle: AppTypography.button(color: DesignColors.darkOnAccent),
          ),
        ),
        textButtonTheme: TextButtonThemeData(
          style: TextButton.styleFrom(
            foregroundColor: DesignColors.darkAccent,
            padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md, vertical: AppSpacing.sm),
            textStyle: AppTypography.bodyMedium(color: DesignColors.darkTextPrimary),
          ),
        ),
        outlinedButtonTheme: OutlinedButtonThemeData(
          style: OutlinedButton.styleFrom(
            foregroundColor: DesignColors.darkPrimary,
            side: const BorderSide(color: DesignColors.darkPrimary),
            padding: const EdgeInsets.symmetric(horizontal: AppSpacing.lg, vertical: AppSpacing.md),
            shape: RoundedRectangleBorder(borderRadius: AppRadius.mediumRadius),
            textStyle: AppTypography.button(color: DesignColors.darkAccent),
          ),
        ),
        dividerTheme: const DividerThemeData(
          color: DesignColors.darkDivider,
          thickness: 1,
          space: 1,
        ),
        textTheme: TextTheme(
          displayLarge: AppTypography.displayLarge(color: DesignColors.darkTextPrimary),
          displayMedium: AppTypography.displayMedium(color: DesignColors.darkTextPrimary),
          headlineLarge: AppTypography.headlineLarge(color: DesignColors.darkTextPrimary),
          headlineMedium:
              AppTypography.headlineMedium(color: DesignColors.darkTextSecondary),
          titleLarge: AppTypography.titleLarge(color: DesignColors.darkTextPrimary),
          titleMedium: AppTypography.titleMedium(color: DesignColors.darkTextPrimary),
          titleSmall: AppTypography.titleSmall(color: DesignColors.darkTextPrimary),
          bodyLarge: AppTypography.bodyLarge(color: DesignColors.darkTextPrimary),
          bodyMedium: AppTypography.bodyMedium(color: DesignColors.darkTextPrimary),
          bodySmall: AppTypography.bodySmall(color: DesignColors.darkTextSecondary),
          labelLarge: AppTypography.bodyMedium(color: DesignColors.darkTextPrimary),
          labelMedium: AppTypography.bodySmall(color: DesignColors.darkTextSecondary),
        ),
      );
}
