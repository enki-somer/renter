import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';

// ─────────────────────────────────────────────────────────────────────────────
// WarmRipplePalette
//
// Predefined three-stop color palettes for the FBM domain-warp shader.
// Add new palettes here as the owner app grows — each screen can pick its own.
// ─────────────────────────────────────────────────────────────────────────────
class WarmRipplePalette {
  /// Default hero dashboard — indigo / deep-violet / dark-magenta
  static const WarmRipplePalette indigoViolet = WarmRipplePalette._colors(
    color0: Color(0xFF8CD6F2),
    color1: Color(0xFF6030DC),
    color2: Color(0xFF7C1D61),
  );

  /// Emerald / teal — for success / income contexts
  static const WarmRipplePalette emeraldTeal = WarmRipplePalette._colors(
    color0: Color(0xFF6EE7B7),
    color1: Color(0xFF059669),
    color2: Color(0xFF065F46),
  );

  /// Amber / orange — for accent / warnings
  static const WarmRipplePalette sunsetAmber = WarmRipplePalette._colors(
    color0: Color(0xFFFDE68A),
    color1: Color(0xFFF59E0B),
    color2: Color(0xFFB45309),
  );

  /// Crimson / rose — for error / expense contexts
  static const WarmRipplePalette crimsonRose = WarmRipplePalette._colors(
    color0: Color(0xFFFCA5A5),
    color1: Color(0xFFEF4444),
    color2: Color(0xFF991B1B),
  );

  /// Night / slate — for dark-mode hero cards
  static const WarmRipplePalette nightSlate = WarmRipplePalette._colors(
    color0: Color(0xFF818CF8),
    color1: Color(0xFF4F46E5),
    color2: Color(0xFF1E1B4B),
  );

  /// Maroon / beige — warm premium tone for expense tracking
  static const WarmRipplePalette maroonBeige = WarmRipplePalette._colors(
    color0: Color(0xFFD4956A), // warm amber-beige
    color1: Color(0xFF7B2D3E), // deep maroon
    color2: Color(0xFF3D0A1A), // very dark maroon
  );

  /// Portfolio buildings tab — cool sea-glass → teal → midnight navy (visually distinct from [maroonBeige] on expense tracking).
  static const WarmRipplePalette portfolioSeaGlass = WarmRipplePalette._colors(
    color0: Color(0xFFB8E8F2),
    color1: Color(0xFF2A8FAB),
    color2: Color(0xFF0B2A3D),
  );

  // ── Internal fields ─────────────────────────────────────────────────────────
  final Color color0;
  final Color color1;
  final Color color2;

  const WarmRipplePalette._colors({
    required this.color0,
    required this.color1,
    required this.color2,
  });

  /// Derive a static LinearGradient fallback from this palette.
  LinearGradient toGradient() => LinearGradient(
        begin: const Alignment(-0.41, -0.91),
        end:   const Alignment( 0.41,  0.91),
        colors: [color0, color1, color2],
        stops:  const [0.0, 0.5, 1.0],
      );
}

// ─────────────────────────────────────────────────────────────────────────────
// WarmRippleCard
//
// Animated FBM domain-warp background widget.
// Uses a GLSL fragment shader for the fluid-lava-lamp effect.
// Falls back to a static gradient while the shader is loading or on error.
//
// Usage:
//   WarmRippleCard(
//     height: 260,
//     palette: WarmRipplePalette.indigoViolet,  // or .emeraldTeal, etc.
//     child: yourContentWidget,
//   )
// ─────────────────────────────────────────────────────────────────────────────
class WarmRippleCard extends StatefulWidget {
  final double height;
  final BorderRadius borderRadius;
  final WarmRipplePalette palette;
  final Widget? child;

  const WarmRippleCard({
    super.key,
    this.height = 260,
    this.borderRadius = const BorderRadius.all(Radius.circular(24)),
    this.palette = WarmRipplePalette.indigoViolet,
    this.child,
  });

  @override
  State<WarmRippleCard> createState() => _WarmRippleCardState();
}

class _WarmRippleCardState extends State<WarmRippleCard>
    with SingleTickerProviderStateMixin {
  // Ticker gives truly continuous elapsed time — never resets to 0.
  late final Ticker _ticker;
  double _elapsedSeconds = 0.0;

  ui.FragmentProgram? _program;
  bool _shaderReady = false;

  @override
  void initState() {
    super.initState();

    Duration prev = Duration.zero;
    _ticker = createTicker((elapsed) {
      final dt = (elapsed - prev).inMicroseconds / 1e6;
      prev = elapsed;
      if (mounted) setState(() => _elapsedSeconds += dt);
    })..start();

    _loadShader();
  }

  Future<void> _loadShader() async {
    try {
      final prog = await ui.FragmentProgram.fromAsset(
        'assets/shaders/warm_ripple.frag',
      );
      if (mounted) setState(() { _program = prog; _shaderReady = true; });
    } catch (_) {
      // Falls back to static gradient permanently
    }
  }

  @override
  void dispose() {
    _ticker.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (!_shaderReady || _program == null) {
      return _StaticFallback(
        height: widget.height,
        borderRadius: widget.borderRadius,
        gradient: widget.palette.toGradient(),
        child: widget.child,
      );
    }

    return ClipRRect(
      borderRadius: widget.borderRadius,
      child: SizedBox(
        height: widget.height,
        width: double.infinity,
        child: CustomPaint(
          painter: _WarmRipplePainter(
            program: _program!,
            time:    _elapsedSeconds,
            palette: widget.palette,
          ),
          child: widget.child,
        ),
      ),
    );
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Painter
// ─────────────────────────────────────────────────────────────────────────────

class _WarmRipplePainter extends CustomPainter {
  final ui.FragmentProgram  program;
  final double              time;
  final WarmRipplePalette   palette;

  const _WarmRipplePainter({
    required this.program,
    required this.time,
    required this.palette,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final c0 = palette.color0;
    final c1 = palette.color1;
    final c2 = palette.color2;

    final shader = program.fragmentShader()
      // slot 0     uTime
      ..setFloat(0, time)
      // slot 1,2   uResolution
      ..setFloat(1, size.width)
      ..setFloat(2, size.height)
      // slot 3,4,5  uColor0
      ..setFloat(3, c0.red   / 255.0)
      ..setFloat(4, c0.green / 255.0)
      ..setFloat(5, c0.blue  / 255.0)
      // slot 6,7,8  uColor1
      ..setFloat(6, c1.red   / 255.0)
      ..setFloat(7, c1.green / 255.0)
      ..setFloat(8, c1.blue  / 255.0)
      // slot 9,10,11 uColor2
      ..setFloat(9,  c2.red   / 255.0)
      ..setFloat(10, c2.green / 255.0)
      ..setFloat(11, c2.blue  / 255.0);

    canvas.drawRect(
      Offset.zero & size,
      Paint()..shader = shader,
    );
  }

  @override
  bool shouldRepaint(_WarmRipplePainter old) =>
      old.time != time || old.palette != palette;
}

// ─────────────────────────────────────────────────────────────────────────────
// Static fallback
// ─────────────────────────────────────────────────────────────────────────────

class _StaticFallback extends StatelessWidget {
  final double       height;
  final BorderRadius borderRadius;
  final LinearGradient gradient;
  final Widget?      child;

  const _StaticFallback({
    required this.height,
    required this.borderRadius,
    required this.gradient,
    this.child,
  });

  @override
  Widget build(BuildContext context) => ClipRRect(
        borderRadius: borderRadius,
        child: Container(
          height: height,
          width:  double.infinity,
          decoration: BoxDecoration(gradient: gradient),
          child: child,
        ),
      );
}
