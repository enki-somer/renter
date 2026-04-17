import 'package:flutter/material.dart';

/// 8pt grid spacing. Use for padding, margins, gaps.
/// xs=4, sm=8, md=16, lg=24, xl=32, xxl=48.
abstract final class AppSpacing {
  static const double xs = 4;
  static const double sm = 8;
  static const double md = 16;
  static const double lg = 24;
  static const double xl = 32;
  static const double xxl = 48;
  static const double xxxl = 64;

  /// Horizontal padding for screen content
  static EdgeInsets get horizontalScreen => const EdgeInsets.symmetric(horizontal: md);
  /// Section vertical gap
  static double get sectionGap => lg;
  /// Card internal padding
  static EdgeInsets get cardPadding => const EdgeInsets.all(md);
  /// Section header padding
  static EdgeInsets get sectionHeader => const EdgeInsets.symmetric(horizontal: md, vertical: sm);
  /// List item internal padding
  static EdgeInsets get listItemPadding => const EdgeInsets.symmetric(horizontal: md, vertical: sm);
}
