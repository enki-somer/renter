import 'dart:math' as math;
import 'dart:io';
import 'package:flutter/material.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_animations.dart';
import 'package:almalakya_mobile/core/utils/haptic_utils.dart';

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
  late AnimationController _focusController;
  late AnimationController _shakeController;
  late AnimationController _errorController;
  late Animation<double> _focusAnimation;
  late Animation<double> _shakeAnimation;
  late Animation<double> _errorAnimation;

  bool _isFocused = false;
  bool _hasError = false;
  String? _errorMessage;

  static const Color _white30 = Color(0x4DFFFFFF);
  static const Color _white60 = Color(0x99FFFFFF);
  static const Color _errorRed = Color(0xFFFF6B6B);
  static const Color _focusGold = Color(0xFFF59E0B);

  @override
  void initState() {
    super.initState();

    _focusController = AnimationController(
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
      parent: _focusController,
      curve: AppAnimations.smoothOut,
    );
    _shakeAnimation = Tween<double>(begin: 0.0, end: 1.0).animate(
      CurvedAnimation(parent: _shakeController, curve: Curves.elasticOut),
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
    _focusController.dispose();
    _shakeController.dispose();
    _errorController.dispose();
    super.dispose();
  }

  void _onFocusChange() {
    final wasFocused = _isFocused;
    setState(() => _isFocused = widget.focusNode.hasFocus);

    if (_isFocused && !wasFocused) {
      HapticUtils.selection();
      _focusController.forward();
    } else if (!_isFocused && wasFocused) {
      _focusController.reverse();
    }
  }

  @override
  Widget build(BuildContext context) {
    final isIOS = Platform.isIOS;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      children: [
        // Label above — aligned to end (right in RTL)
        Align(
          alignment: AlignmentDirectional.centerEnd,
          child: Text(
            widget.label,
            style: const TextStyle(
              fontFamily: 'Tajawal',
              fontSize: 12,
              fontWeight: FontWeight.w600,
              color: Colors.white,
              height: 1.3,
            ),
            textDirection: TextDirection.rtl,
          ),
        ),
        const SizedBox(height: 6),

        // Field with shake + scale animation
        AnimatedBuilder(
          animation: Listenable.merge(
              [_focusAnimation, _shakeAnimation, _errorAnimation]),
          builder: (context, _) {
            final shakeOffset = _hasError && _shakeAnimation.value > 0
                ? Offset(
                    math.sin(_shakeAnimation.value * 2 * math.pi) *
                        8 *
                        (1 - _shakeAnimation.value),
                    0,
                  )
                : Offset.zero;

            final borderColor = _hasError
                ? _errorRed.withOpacity(0.85)
                : _isFocused
                    ? _focusGold
                    : _white30;

            final borderWidth = _isFocused || _hasError ? 1.5 : 1.0;

            final radius = BorderRadius.circular(isIOS ? 12 : 16);

            return Transform.translate(
              offset: shakeOffset,
              child: AnimatedScale(
                scale: _isFocused ? 1.01 : 1.0,
                duration: AppAnimations.medium,
                curve: AppAnimations.spring,
                child: Container(
                  decoration: BoxDecoration(
                    color: const Color(0x26000000), // black/15 — dark enough for white text
                    borderRadius: radius,
                    border: Border.all(color: borderColor, width: borderWidth),
                    boxShadow: _isFocused
                        ? [
                            BoxShadow(
                              color: _focusGold.withOpacity(0.22),
                              blurRadius: 16,
                              spreadRadius: 1,
                              offset: const Offset(0, 6),
                            ),
                          ]
                        : [],
                  ),
                  // ClipRRect ensures the TextField never bleeds outside the rounded corners
                  child: ClipRRect(
                    borderRadius: radius,
                    child: TextFormField(
                    controller: widget.controller,
                    focusNode: widget.focusNode,
                    obscureText: widget.obscureText,
                    keyboardType: widget.keyboardType,
                    textInputAction: widget.textInputAction,
                    autofillHints: widget.autofillHints,
                    textDirection: TextDirection.rtl,
                    textAlign: TextAlign.right,
                    enabled: widget.enabled,
                    style: const TextStyle(
                      fontFamily: 'Tajawal',
                      fontSize: 15,
                      fontWeight: FontWeight.w400,
                      color: Colors.white,
                      height: 1.45,
                    ),
                    validator: (value) {
                      final error = widget.validator?.call(value);
                      final hadError = _hasError;
                      final newHasError = error != null;

                      setState(() {
                        _hasError = newHasError;
                        _errorMessage = error;
                      });

                      if (newHasError && !hadError) {
                        HapticUtils.error();
                        _shakeController.forward(from: 0.0);
                        _errorController.forward();
                      } else if (!newHasError && hadError) {
                        _errorController.reverse();
                      }

                      return error;
                    },
                    onFieldSubmitted: widget.onFieldSubmitted,
                    decoration: InputDecoration(
                      filled: true,
                      fillColor: Colors.transparent,
                      hintText: widget.hint,
                      hintTextDirection: TextDirection.rtl,
                      hintStyle: const TextStyle(
                        fontFamily: 'Tajawal',
                        fontSize: 14,
                        fontWeight: FontWeight.w400,
                        color: Color(0x80FFFFFF), // white / 50%
                      ),
                      errorStyle: const TextStyle(height: 0, fontSize: 0),
                      prefixIcon: AnimatedContainer(
                        duration: AppAnimations.fast,
                        curve: AppAnimations.spring,
                        padding: const EdgeInsets.all(12),
                        child: Icon(
                          widget.prefixIcon,
                          color: _hasError
                              ? Color.lerp(
                                      _white60, _errorRed, _errorAnimation.value)
                                  ?.withOpacity(0.9)
                              : _isFocused
                                  ? _focusGold
                                  : _white60,
                          size: 20,
                        ),
                      ),
                      suffixIcon: _hasError && _errorMessage != null
                          ? AnimatedOpacity(
                              opacity: _errorAnimation.value,
                              duration: AppAnimations.fast,
                              child: Padding(
                                padding: const EdgeInsets.all(12),
                                child: Icon(
                                  Icons.error_outline_rounded,
                                  color: _errorRed,
                                  size: 20,
                                ),
                              ),
                            )
                          : widget.suffixIcon,
                      border: InputBorder.none,
                      enabledBorder: InputBorder.none,
                      focusedBorder: InputBorder.none,
                      errorBorder: InputBorder.none,
                      focusedErrorBorder: InputBorder.none,
                      contentPadding: const EdgeInsets.symmetric(
                        horizontal: 16,
                        vertical: 16,
                      ),
                    ),
                  ),
                ), // ClipRRect
                ), // Container
              ),
            );
          },
        ),

        // Error message
        if (_hasError && _errorMessage != null)
          Align(
            alignment: AlignmentDirectional.centerEnd,
            child: _ErrorLabel(
              message: _errorMessage!,
              animation: _errorAnimation,
            ),
          ),
      ],
    );
  }
}

class _ErrorLabel extends StatelessWidget {
  final String message;
  final Animation<double> animation;

  const _ErrorLabel({required this.message, required this.animation});

  @override
  Widget build(BuildContext context) {
    return FadeTransition(
      opacity: animation,
      child: SlideTransition(
        position: Tween<Offset>(
          begin: const Offset(0, -0.3),
          end: Offset.zero,
        ).animate(
          CurvedAnimation(parent: animation, curve: Curves.easeOut),
        ),
        child: Padding(
          padding: const EdgeInsets.only(top: 5, right: 4),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(
                Icons.info_outline_rounded,
                size: 13,
                color: Color(0xFFFF6B6B),
              ),
              const SizedBox(width: 4),
              Text(
                message,
                style: const TextStyle(
                  fontFamily: 'Tajawal',
                  fontSize: 11,
                  fontWeight: FontWeight.w500,
                  color: Color(0xFFFF6B6B),
                  height: 1.3,
                ),
                textDirection: TextDirection.rtl,
              ),
            ],
          ),
        ),
      ),
    );
  }
}
