import 'package:flutter/material.dart';
import 'dart:io';

class GradientBackground extends StatelessWidget {
  final Widget child;
  final List<Color>? colors;
  final AlignmentGeometry begin;
  final AlignmentGeometry end;
  final bool showPattern;

  const GradientBackground({
    super.key,
    required this.child,
    this.colors,
    this.begin = Alignment.topLeft,
    this.end = Alignment.bottomRight,
    this.showPattern = true,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final isIOS = Platform.isIOS;

    final defaultColors = isDark
        ? [
            const Color(0xFF1a1a2e),
            const Color(0xFF16213e),
            const Color(0xFF0f3460),
          ]
        : [
            theme.scaffoldBackgroundColor,
            theme.scaffoldBackgroundColor.withOpacity(0.95),
            theme.primaryColor.withOpacity(0.05),
          ];

    return Container(
      decoration: BoxDecoration(
        gradient: LinearGradient(
          begin: begin,
          end: end,
          colors: colors ?? defaultColors,
        ),
      ),
      child: showPattern
          ? Stack(
              children: [
                // Subtle tiled pattern (NetworkImage cannot load data: URIs on IO).
                Positioned.fill(
                  child: Opacity(
                    opacity: isIOS ? 0.03 : 0.05,
                    child: CustomPaint(
                      painter: _SubtleGridPatternPainter(
                        decorationOpacity: 0.5,
                      ),
                    ),
                  ),
                ),
                child,
              ],
            )
          : child,
    );
  }
}

/// Repeating light grid similar to the previous SVG tile; avoids [NetworkImage]
/// with a `data:` URI (unsupported — “No host specified in URI”).
class _SubtleGridPatternPainter extends CustomPainter {
  _SubtleGridPatternPainter({this.decorationOpacity = 0.5});

  final double decorationOpacity;

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = Color.fromRGBO(0, 0, 0, 0.1 * decorationOpacity);
    const step = 10.0;
    const dot = 2.0;
    for (var y = 0.0; y < size.height; y += step) {
      for (var x = 0.0; x < size.width; x += step) {
        canvas.drawRect(Rect.fromLTWH(x, y, dot, dot), paint);
      }
    }
  }

  @override
  bool shouldRepaint(covariant _SubtleGridPatternPainter oldDelegate) =>
      oldDelegate.decorationOpacity != decorationOpacity;
}
