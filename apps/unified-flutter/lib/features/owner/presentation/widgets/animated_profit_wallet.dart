import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:almalakya_mobile/core/theme/owner_ui.dart';
import '../utils/platform_utils.dart';

/// Premium wallet-style profit display with animated count-up
/// This is the HERO component of the owner dashboard
class AnimatedProfitWallet extends StatefulWidget {
  final double amount;
  final bool isProfit;
  final String label;
  final bool showAnimation;
  final VoidCallback? onTap;

  const AnimatedProfitWallet({
    super.key,
    required this.amount,
    required this.isProfit,
    this.label = 'صافي الإيراد الشهري',
    this.showAnimation = true,
    this.onTap,
  });

  @override
  State<AnimatedProfitWallet> createState() => _AnimatedProfitWalletState();
}

class _AnimatedProfitWalletState extends State<AnimatedProfitWallet>
    with SingleTickerProviderStateMixin {
  late AnimationController _pulseController;
  late Animation<double> _pulseAnimation;
  double _displayAmount = 0;

  @override
  void initState() {
    super.initState();
    _pulseController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1500),
    );

    _pulseAnimation = Tween<double>(begin: 1.0, end: 1.02).animate(
      CurvedAnimation(
        parent: _pulseController,
        curve: Curves.easeInOut,
      ),
    );

    // Start pulse animation for positive profit
    // Pulse animation removed as per user request
    /*
    if (widget.isProfit && widget.amount > 0) {
      _pulseController.repeat(reverse: true);
    }
    */

    // Initialize display amount directly
    _displayAmount = widget.amount;
  }

  @override
  void didUpdateWidget(AnimatedProfitWallet oldWidget) {
    super.didUpdateWidget(oldWidget);

    // Handle amount changes - Update directly without animation
    if (oldWidget.amount != widget.amount) {
      setState(() {
        _displayAmount = widget.amount;
      });

      // Update pulse animation based on profit state
      /*
      if (widget.isProfit && widget.amount > 0) {
        if (!_pulseController.isAnimating) {
          _pulseController.repeat(reverse: true);
        }
      } else {
        _pulseController.stop();
        _pulseController.value = 0;
      }
      */

      // Trigger haptic feedback
      if (widget.amount > oldWidget.amount) {
        PlatformUtils.success();
      }
    }
  }

  @override
  void dispose() {
    _pulseController.dispose();
    super.dispose();
  }

  String _formatCurrency(double amount) {
    final formatter = NumberFormat.currency(
      symbol: '',
      decimalDigits: 0,
      locale: 'ar_IQ',
    );
    return formatter.format(amount.abs());
  }

  @override
  Widget build(BuildContext context) {
    final gradient = widget.isProfit
        ? AppOwnerExtensions.profitGradient()
        : AppOwnerExtensions.lossGradient();

    final glowColor =
        widget.isProfit ? AppColors.accentEmerald : AppColors.accentWarning;

    return GestureDetector(
      onTap: () {
        PlatformUtils.lightImpact();
        widget.onTap?.call();
      },
      child: AnimatedBuilder(
        animation: _pulseAnimation,
        builder: (context, child) {
          return Transform.scale(
            scale: 1.0, // Fixed scale, removed pulse effect
            child: Container(
              margin: const EdgeInsets.symmetric(
                horizontal: AppSpacing.lg,
                vertical: AppSpacing.sm,
              ),
              decoration: BoxDecoration(
                gradient: gradient,
                borderRadius: BorderRadius.circular(AppRadius.xlCard),
                boxShadow: widget.isProfit && widget.amount > 0
                    ? AppOwnerExtensions.glowShadow(color: glowColor)
                    : AppOwnerExtensions.cardShadow(),
              ),
              child: ClipRRect(
                borderRadius: BorderRadius.circular(AppRadius.xlCard),
                child: Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: AppSpacing.xl,
                    vertical: AppSpacing.xxl,
                  ),
                  decoration: BoxDecoration(
                    gradient: LinearGradient(
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                      colors: [
                        Colors.white.withOpacity(0.1),
                        Colors.white.withOpacity(0.05),
                      ],
                    ),
                  ),
                  child: Column(
                    children: [
                      // Label
                      Text(
                        widget.label,
                        style: AppTextStyles.labelLarge(color: AppColors.lightTextPrimary).copyWith(
                          color: Colors.white.withOpacity(0.9),
                          letterSpacing: 0.5,
                        ),
                        textAlign: TextAlign.center,
                      ),
                      const SizedBox(height: AppSpacing.lg),

                      // Amount with count-up animation
                      Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          // Currency symbol
                          Padding(
                            padding: const EdgeInsets.only(top: 8.0),
                            child: Text(
                              'د.ع',
                              style: AppFinanceTextStyles.titleLarge.copyWith(
                                color: Colors.white.withOpacity(0.8),
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ),
                          const SizedBox(width: AppSpacing.sm),

                          // Animated amount
                          Flexible(
                            child: TweenAnimationBuilder<double>(
                              tween: Tween(begin: 0, end: 1),
                              duration: const Duration(milliseconds: 300),
                              builder: (context, value, child) {
                                return Opacity(
                                  opacity: value,
                                  child: Text(
                                    _formatCurrency(_displayAmount),
                                    style: AppTextStyles.displayMedium(color: AppColors.lightTextPrimary).copyWith(
                                      color: Colors.white,
                                      fontWeight: FontWeight.w800,
                                      height: 1.0,
                                    ),
                                    textAlign: TextAlign.center,
                                  ),
                                );
                              },
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ),
            )
                .animate(
                  target: widget.showAnimation ? 1 : 0,
                )
                .fadeIn(duration: 400.ms, curve: Curves.easeOut)
                .slideY(
                    begin: 0.2,
                    end: 0,
                    duration: 400.ms,
                    curve: Curves.easeOut),
          );
        },
      ),
    );
  }
}
