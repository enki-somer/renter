import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

/// Root / tenant-shell theme (Material 3 + Cairo) used when wrapping tenant routes.
class AppThemeTenant {
  static ThemeData get materialTheme => ThemeData(
        textTheme: GoogleFonts.cairoTextTheme(),
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF2C3E50),
          brightness: Brightness.light,
        ),
      );
}
