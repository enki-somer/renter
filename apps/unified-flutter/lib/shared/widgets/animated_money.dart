import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:almalakya_mobile/core/theme/app_finance_text_styles.dart';
import 'package:almalakya_mobile/core/theme/app_colors.dart';
import 'package:almalakya_mobile/shared/widgets/animated_counter.dart';

/// Count-up number animation with "د.ع" suffix (no decimals)
/// Uses AnimatedCounter for smooth number transitions
class AnimatedMoney extends StatelessWidget {
  final double amount;
  final TextStyle? style;
  final Color? color;
  final bool animate;

  const AnimatedMoney({
    super.key,
    required this.amount,
    this.style,
    this.color,
    this.animate = true,
  });

  @override
  Widget build(BuildContext context) {
    final effectiveStyle = style ??
        AppFinanceTextStyles.amountMedium.copyWith(
          color: color ?? AppColors.accentEmerald,
        );

    Widget moneyWidget = Row(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.end,
      textBaseline: TextBaseline.alphabetic,
      children: [
        AnimatedCounter(
          value: amount,
          duration: 2000,
          style: effectiveStyle,
          decimals: 0,
        ),
        const SizedBox(width: 4),
        Text(
          'د.ع',
          style: effectiveStyle.copyWith(
            fontSize: effectiveStyle.fontSize! * 0.6,
            fontWeight: FontWeight.w600,
          ),
        ),
      ],
    );

    if (animate) {
      return moneyWidget.animate().fadeIn(duration: 400.ms);
    }

    return moneyWidget;
  }
}
