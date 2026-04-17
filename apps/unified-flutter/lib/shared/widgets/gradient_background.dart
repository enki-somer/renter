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
                // Subtle pattern overlay
                Opacity(
                  opacity: isIOS ? 0.03 : 0.05,
                  child: Container(
                    decoration: BoxDecoration(
                      image: DecorationImage(
                        image: const NetworkImage(
                          'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPgogICAgPGcgZmlsbD0iIzAwMCIgZmlsbC1vcGFjaXR5PSIwLjEiPgogICAgICA8cGF0aCBkPSJNMzYgMzBoLTJ2Mmgydi0yem0tMiAyaC0ydjJoMnYtMnptMi0ydjJoMnYtMmgtMnptLTIgMmgtMnYyaDJ2LTJ6bTItMmgtMnYyaDJ2LTJ6bTAtMmgtMnYyaDJ2LTJ6bTItMmgtMnYyaDJ2LTJ6Ii8+CiAgICA8L2c+CiAgPC9nPgo8L3N2Zz4=',
                        ),
                        repeat: ImageRepeat.repeat,
                        opacity: 0.5,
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
