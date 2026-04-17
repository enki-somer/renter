import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_animations.dart';

/// Animated number counter with currency formatting
class NumberMorph extends StatelessWidget {
  final double value;
  final String? suffix;
  final String? prefix;
  final int decimals;
  final TextStyle? style;
  final Duration duration;
  final Curve curve;
  final bool enableFormatting;
  final String? locale;

  const NumberMorph({
    super.key,
    required this.value,
    this.suffix,
    this.prefix,
    this.decimals = 0,
    this.style,
    this.duration = AppAnimations.slow,
    this.curve = AppAnimations.spring,
    this.enableFormatting = true,
    this.locale,
  });

  String _formatNumber(double value) {
    if (!enableFormatting) {
      return value.toStringAsFixed(decimals);
    }

    final formatter = NumberFormat.currency(
      locale: locale ?? 'ar',
      symbol: '',
      decimalDigits: decimals,
    );

    return formatter.format(value).trim();
  }

  @override
  Widget build(BuildContext context) {
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0.0, end: value),
      duration: duration,
      curve: curve,
      builder: (context, value, child) {
        final formattedValue = _formatNumber(value);
        final displayText = '${prefix ?? ''}$formattedValue${suffix ?? ''}';

        return Text(
          displayText,
          style: style,
        );
      },
    );
  }
}

/// Animated counter that counts up from previous value
class AnimatedCounter extends StatefulWidget {
  final double value;
  final String? suffix;
  final String? prefix;
  final int decimals;
  final TextStyle? style;
  final Duration duration;
  final Curve curve;
  final bool enableFormatting;
  final String? locale;

  const AnimatedCounter({
    super.key,
    required this.value,
    this.suffix,
    this.prefix,
    this.decimals = 0,
    this.style,
    this.duration = AppAnimations.slow,
    this.curve = AppAnimations.spring,
    this.enableFormatting = true,
    this.locale,
  });

  @override
  State<AnimatedCounter> createState() => _AnimatedCounterState();
}

class _AnimatedCounterState extends State<AnimatedCounter>
    with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  late Animation<double> _animation;
  double _previousValue = 0.0;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      duration: widget.duration,
      vsync: this,
    );

    _animation = Tween<double>(
      begin: _previousValue,
      end: widget.value,
    ).animate(CurvedAnimation(
      parent: _controller,
      curve: widget.curve,
    ));

    _controller.forward();
  }

  @override
  void didUpdateWidget(AnimatedCounter oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.value != oldWidget.value) {
      _previousValue = oldWidget.value;
      _animation = Tween<double>(
        begin: _previousValue,
        end: widget.value,
      ).animate(CurvedAnimation(
        parent: _controller,
        curve: widget.curve,
      ));

      _controller.reset();
      _controller.forward();
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  String _formatNumber(double value) {
    if (!widget.enableFormatting) {
      return value.toStringAsFixed(widget.decimals);
    }

    final formatter = NumberFormat.currency(
      locale: widget.locale ?? 'ar',
      symbol: '',
      decimalDigits: widget.decimals,
    );

    return formatter.format(value).trim();
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _animation,
      builder: (context, child) {
        final formattedValue = _formatNumber(_animation.value);
        final displayText =
            '${widget.prefix ?? ''}$formattedValue${widget.suffix ?? ''}';

        return Text(
          displayText,
          style: widget.style,
        );
      },
    );
  }
}

/// Rolling number animation (slot machine style)
class RollingNumber extends StatelessWidget {
  final int value;
  final TextStyle? style;
  final Duration duration;

  const RollingNumber({
    super.key,
    required this.value,
    this.style,
    this.duration = AppAnimations.medium,
  });

  @override
  Widget build(BuildContext context) {
    final digits = value.toString().split('');

    return Row(
      mainAxisSize: MainAxisSize.min,
      children: digits.map((digit) {
        return TweenAnimationBuilder<double>(
          tween: Tween(begin: 0.0, end: double.parse(digit)),
          duration: duration,
          curve: AppAnimations.bounce,
          builder: (context, value, child) {
            return Text(
              value.toInt().toString(),
              style: style,
            );
          },
        );
      }).toList(),
    );
  }
}
