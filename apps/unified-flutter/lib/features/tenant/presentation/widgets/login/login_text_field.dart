import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'dart:io';
import 'dart:math' as math;
import 'package:almalakya_mobile/core/tenant_design_system/app_spacing.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_radius.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_colors.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_typography.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_animations.dart';
import 'package:almalakya_mobile/core/utils/haptic_utils.dart';

/// Custom text field for login form with platform-adaptive styling
class LoginTextField extends StatefulWidget {
  final TextEditingController controller;
  final FocusNode focusNode;
  final String label;
  final String hint;
  final IconData prefixIcon;
  final Widget? suffixIcon;
  final bool obscureText;
  final TextInputType? keyboardType;
  final TextInputAction? textInputAction;
  final List<String>? autofillHints;
  final String? Function(String?)? validator;
  final void Function(String)? onFieldSubmitted;
  final bool enabled;

  const LoginTextField({
    super.key,
    required this.controller,
    required this.focusNode,
    required this.label,
    required this.hint,
    required this.prefixIcon,
    this.suffixIcon,
    this.obscureText = false,
    this.keyboardType,
    this.textInputAction,
    this.autofillHints,
    this.validator,
    this.onFieldSubmitted,
    this.enabled = true,
  });

  @override
  State<LoginTextField> createState() => _LoginTextFieldState();
}

class _LoginTextFieldState extends State<LoginTextField>
    with TickerProviderStateMixin {
  late AnimationController _animationController;
  late AnimationController _shakeController;
  late AnimationController _errorController;
  late Animation<double> _focusAnimation;
  late Animation<double> _shakeAnimation;
  late Animation<double> _errorAnimation;
  bool _isFocused = false;
  bool _hasError = false;
  String? _errorMessage;

  @override
  void initState() {
    super.initState();
    _animationController = AnimationController(
      vsync: this,
      duration: AppAnimations.medium,
    );

    _shakeController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 400),
    );

    _errorController = AnimationController(
      vsync: this,
      duration: AppAnimations.fast,
    );

    _focusAnimation = CurvedAnimation(
      parent: _animationController,
      curve: AppAnimations.smoothOut,
    );

    _shakeAnimation = Tween<double>(begin: 0.0, end: 1.0).animate(
      CurvedAnimation(
        parent: _shakeController,
        curve: Curves.elasticOut,
      ),
    );

    _errorAnimation = CurvedAnimation(
      parent: _errorController,
      curve: AppAnimations.smoothOut,
    );

    widget.focusNode.addListener(_onFocusChange);
  }

  @override
  void dispose() {
    widget.focusNode.removeListener(_onFocusChange);
    _animationController.dispose();
    _shakeController.dispose();
    _errorController.dispose();
    super.dispose();
  }

  void _onFocusChange() {
    final wasFocused = _isFocused;
    setState(() {
      _isFocused = widget.focusNode.hasFocus;
    });

    if (_isFocused && !wasFocused) {
      HapticUtils.selection();
      _animationController.forward();
    } else if (!_isFocused && wasFocused) {
      _animationController.reverse();
    }
  }

  @override
  Widget build(BuildContext context) {
    final isIOS = Platform.isIOS;
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final primaryColor = Theme.of(context).primaryColor;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      children: [
        AnimatedBuilder(
          animation: Listenable.merge([_focusAnimation, _shakeAnimation, _errorAnimation]),
          builder: (context, child) {
        final borderWidth = _isFocused ? 2.0 : 1.5;
        final borderColor = _hasError
            ? AppColors.error.withOpacity(0.7)
            : _isFocused
                ? primaryColor
                : (isDark
                    ? AppColors.gray.withOpacity(0.25)
                    : AppColors.gray.withOpacity(0.3));

        final scale = _isFocused ? 1.02 : 1.0;
        
        // Shake animation offset - smooth horizontal shake
        final shakeOffset = _hasError && _shakeAnimation.value > 0
            ? Offset(
                math.sin(_shakeAnimation.value * 2 * math.pi) * 8 * (1 - _shakeAnimation.value),
                0,
              )
            : Offset.zero;

        return Transform.translate(
          offset: shakeOffset,
          child: AnimatedScale(
            scale: scale,
            duration: AppAnimations.medium,
            curve: AppAnimations.spring,
            child: Container(
            decoration: BoxDecoration(
              color: isDark
                  ? AppColors.surface(context).withOpacity(0.7)
                  : Colors.white.withOpacity(0.95),
              borderRadius: AppRadius.buttonRadius(isIOS),
              border: Border.all(
                color: borderColor,
                width: borderWidth,
              ),
              boxShadow: _isFocused
                  ? [
                      BoxShadow(
                        color: primaryColor.withOpacity(0.2),
                        blurRadius: 20,
                        spreadRadius: 2,
                        offset: const Offset(0, 8),
                      ),
                      BoxShadow(
                        color: isDark
                            ? Colors.black.withOpacity(0.3)
                            : Colors.black.withOpacity(0.12),
                        blurRadius: 12,
                        offset: const Offset(0, 6),
                      ),
                    ]
                  : [
                      BoxShadow(
                        color: isDark
                            ? Colors.black.withOpacity(0.3)
                            : Colors.black.withOpacity(0.08),
                        blurRadius: 2,
                        offset: const Offset(0, 1),
                      ),
                    ],
            ),
            child: TextFormField(
              controller: widget.controller,
              focusNode: widget.focusNode,
              obscureText: widget.obscureText,
              keyboardType: widget.keyboardType,
              textInputAction: widget.textInputAction,
              autofillHints: widget.autofillHints,
              validator: (value) {
                final error = widget.validator?.call(value);
                final hadError = _hasError;
                final newHasError = error != null;
                
                setState(() {
                  _hasError = newHasError;
                  _errorMessage = error;
                });

                if (newHasError && !hadError) {
                  // Error just appeared - trigger shake and haptic
                  HapticUtils.error();
                  _shakeController.forward(from: 0.0);
                  _errorController.forward();
                } else if (!newHasError && hadError) {
                  // Error cleared - fade out
                  _errorController.reverse();
                }

                return error;
              },
              onFieldSubmitted: widget.onFieldSubmitted,
              enabled: widget.enabled,
              textDirection: TextDirection.rtl,
              textAlign: TextAlign.right,
              style: AppTypography.bodyStyle(
                color: AppColors.text(context),
                weight: AppTypography.regular,
              ),
              decoration: InputDecoration(
                labelText: widget.label,
                hintText: widget.hint,
                floatingLabelBehavior: FloatingLabelBehavior.auto,
                labelStyle: AppTypography.subheadlineStyle(
                  color: Color.lerp(
                    _isFocused ? primaryColor : AppColors.gray,
                    AppColors.error,
                    _hasError ? _errorAnimation.value * 0.7 : 0.0,
                  ) ?? (_isFocused ? primaryColor : AppColors.gray),
                  weight: _isFocused
                      ? AppTypography.semiBold
                      : AppTypography.regular,
                ),
                hintStyle: AppTypography.bodyStyle(
                  color: AppColors.gray.withOpacity(0.5),
                  weight: AppTypography.regular,
                ),
                errorStyle: const TextStyle(height: 0, fontSize: 0), // Hide default error
                prefixIcon: AnimatedContainer(
                  duration: AppAnimations.fast,
                  curve: AppAnimations.spring,
                  padding: EdgeInsets.all(AppSpacing.sm),
                  child: Icon(
                    widget.prefixIcon,
                    color: Color.lerp(
                      _isFocused ? primaryColor : AppColors.gray,
                      AppColors.error,
                      _hasError ? _errorAnimation.value * 0.8 : 0.0,
                    ) ?? (_isFocused ? primaryColor : AppColors.gray),
                    size: _isFocused ? 24 : 22,
                  ),
                ),
                suffixIcon: _hasError && _errorMessage != null
                    ? AnimatedOpacity(
                        opacity: _errorAnimation.value,
                        duration: AppAnimations.fast,
                        child: Container(
                          margin: EdgeInsets.only(left: AppSpacing.sm),
                          padding: EdgeInsets.all(AppSpacing.xs),
                          decoration: BoxDecoration(
                            color: AppColors.error.withOpacity(0.1),
                            shape: BoxShape.circle,
                          ),
                          child: Icon(
                            Icons.error_outline_rounded,
                            color: AppColors.error,
                            size: 18,
                          ),
                        ),
                      )
                    : widget.suffixIcon,
                border: InputBorder.none,
                enabledBorder: InputBorder.none,
                focusedBorder: InputBorder.none,
                errorBorder: InputBorder.none,
                focusedErrorBorder: InputBorder.none,
                contentPadding: EdgeInsets.symmetric(
                  horizontal: AppSpacing.md,
                  vertical: AppSpacing.md,
                ),
              ),
            ),
          ),
        ),
      );
      },
    ),
        if (_hasError && _errorMessage != null)
          Align(
            alignment: AlignmentDirectional.centerEnd,
            child: _ErrorMessageWidget(
              message: _errorMessage!,
              animation: _errorAnimation,
            ),
          ),
      ],
    );
  }
}

/// Error message widget that appears below the input field
class _ErrorMessageWidget extends StatelessWidget {
  final String message;
  final Animation<double> animation;

  const _ErrorMessageWidget({
    required this.message,
    required this.animation,
  });

  @override
  Widget build(BuildContext context) {
    return FadeTransition(
      opacity: animation,
      child: SlideTransition(
        position: Tween<Offset>(
          begin: const Offset(0, -0.3),
          end: Offset.zero,
        ).animate(CurvedAnimation(
          parent: animation,
          curve: AppAnimations.spring,
        )),
        child: IntrinsicWidth(
          child: Container(
            margin: EdgeInsets.only(top: AppSpacing.xs),
            padding: EdgeInsets.symmetric(
              horizontal: AppSpacing.md,
              vertical: AppSpacing.xs,
            ),
            decoration: BoxDecoration(
              color: AppColors.error.withOpacity(0.08),
              borderRadius: AppRadius.xsAll,
              border: Border.all(
                color: AppColors.error.withOpacity(0.2),
                width: 1,
              ),
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Icon(
                  Icons.info_outline_rounded,
                  size: 14,
                  color: AppColors.error,
                ),
                AppSpacing.hXs,
                Flexible(
                  child: Text(
                    message,
                    style: AppTypography.caption1Style(
                      color: AppColors.error,
                    ),
                    textDirection: TextDirection.rtl,
                    textAlign: TextAlign.right,
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
