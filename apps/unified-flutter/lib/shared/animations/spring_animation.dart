import 'package:flutter/material.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_animations.dart';

/// Spring physics animation wrapper for press states
class SpringAnimation extends StatefulWidget {
  final Widget child;
  final bool trigger;
  final double scale;
  final Duration duration;
  final Curve curve;
  final VoidCallback? onPressed;

  const SpringAnimation({
    super.key,
    required this.child,
    this.trigger = false,
    this.scale = AppAnimations.scalePressed,
    this.duration = AppAnimations.fast,
    this.curve = AppAnimations.spring,
    this.onPressed,
  });

  @override
  State<SpringAnimation> createState() => _SpringAnimationState();
}

class _SpringAnimationState extends State<SpringAnimation> {
  bool _isPressed = false;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTapDown: widget.onPressed != null ? (_) => setState(() => _isPressed = true) : null,
      onTapUp: widget.onPressed != null ? (_) {
        setState(() => _isPressed = false);
        widget.onPressed?.call();
      } : null,
      onTapCancel: widget.onPressed != null ? () => setState(() => _isPressed = false) : null,
      child: AnimatedScale(
        scale: (_isPressed || widget.trigger) ? widget.scale : AppAnimations.scaleNormal,
        duration: widget.duration,
        curve: widget.curve,
        child: widget.child,
      ),
    );
  }
}

/// Enhanced spring animation with rotation and offset
class SpringAnimationEnhanced extends StatefulWidget {
  final Widget child;
  final bool trigger;
  final double scale;
  final double rotation;
  final Offset offset;
  final Duration duration;
  final Curve curve;

  const SpringAnimationEnhanced({
    super.key,
    required this.child,
    this.trigger = false,
    this.scale = AppAnimations.scalePressed,
    this.rotation = 0.0,
    this.offset = Offset.zero,
    this.duration = AppAnimations.fast,
    this.curve = AppAnimations.spring,
  });

  @override
  State<SpringAnimationEnhanced> createState() => _SpringAnimationEnhancedState();
}

class _SpringAnimationEnhancedState extends State<SpringAnimationEnhanced>
    with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  late Animation<double> _scaleAnimation;
  late Animation<double> _rotationAnimation;
  late Animation<Offset> _offsetAnimation;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      duration: widget.duration,
      vsync: this,
    );

    _scaleAnimation = Tween<double>(
      begin: AppAnimations.scaleNormal,
      end: widget.scale,
    ).animate(CurvedAnimation(parent: _controller, curve: widget.curve));

    _rotationAnimation = Tween<double>(
      begin: 0.0,
      end: widget.rotation,
    ).animate(CurvedAnimation(parent: _controller, curve: widget.curve));

    _offsetAnimation = Tween<Offset>(
      begin: Offset.zero,
      end: widget.offset,
    ).animate(CurvedAnimation(parent: _controller, curve: widget.curve));
  }

  @override
  void didUpdateWidget(SpringAnimationEnhanced oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.trigger != oldWidget.trigger) {
      if (widget.trigger) {
        _controller.forward();
      } else {
        _controller.reverse();
      }
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _controller,
      builder: (context, child) {
        return Transform.translate(
          offset: Offset(
            _offsetAnimation.value.dx * 100,
            _offsetAnimation.value.dy * 100,
          ),
          child: Transform.rotate(
            angle: _rotationAnimation.value,
            child: Transform.scale(
              scale: _scaleAnimation.value,
              child: child,
            ),
          ),
        );
      },
      child: widget.child,
    );
  }
}
