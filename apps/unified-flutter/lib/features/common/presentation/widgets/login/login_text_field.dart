import 'package:flutter/material.dart';
import 'package:almalakya_mobile/core/design_system/tokens/design_system_tokens.dart';

/// Custom text field for login form with premium fintech styling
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
    with SingleTickerProviderStateMixin {
  late AnimationController _animationController;
  bool _isFocused = false;

  @override
  void initState() {
    super.initState();
    _animationController = AnimationController(
      vsync: this,
      duration: AppMotion.fast,
    );

    widget.focusNode.addListener(_onFocusChange);
  }

  @override
  void dispose() {
    widget.focusNode.removeListener(_onFocusChange);
    _animationController.dispose();
    super.dispose();
  }

  void _onFocusChange() {
    setState(() {
      _isFocused = widget.focusNode.hasFocus;
      if (_isFocused) {
        _animationController.forward();
      } else {
        _animationController.reverse();
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;

    final accentColor = isDark ? DesignColors.darkAccent : DesignColors.lightAccent;

    return AnimatedContainer(
      duration: AppMotion.fast,
      curve: AppMotion.emphasized,
      decoration: BoxDecoration(
        borderRadius: AppRadius.mediumRadius,
        color: isDark ? DesignColors.darkInput : DesignColors.lightInput,
        border: Border.all(
          color: _isFocused
              ? accentColor
              : (isDark ? DesignColors.darkDivider : DesignColors.lightNeutral200),
          width: _isFocused ? 2 : 1,
        ),
        boxShadow: _isFocused
            ? AppElevation.coloredShadow(accentColor, level: 1)
            : [],
      ),
      child: TextFormField(
        controller: widget.controller,
        focusNode: widget.focusNode,
        obscureText: widget.obscureText,
        keyboardType: widget.keyboardType,
        textInputAction: widget.textInputAction,
        autofillHints: widget.autofillHints,
        validator: widget.validator,
        onFieldSubmitted: widget.onFieldSubmitted,
        enabled: widget.enabled,
        textDirection: TextDirection.rtl,
        textAlign: TextAlign.right,
        style: AppTypography.bodyLarge(
          color: isDark ? DesignColors.darkTextPrimary : DesignColors.lightTextPrimary,
        ),
        decoration: InputDecoration(
          labelText: widget.label,
          hintText: widget.hint,
          labelStyle: AppTypography.inputLabel(
            color: _isFocused
                ? accentColor
                : (isDark ? DesignColors.darkTextSecondary : DesignColors.lightTextSecondary),
          ),
          hintStyle: AppTypography.inputHint(
            color: isDark ? DesignColors.darkTextHint : DesignColors.lightTextHint,
          ),
          errorStyle: AppTypography.inputError(
            color: isDark ? DesignColors.darkDanger : DesignColors.lightDanger,
          ),
          prefixIcon: Icon(
            widget.prefixIcon,
            color: _isFocused
                ? accentColor
                : (isDark ? DesignColors.darkTextSecondary : DesignColors.lightTextSecondary),
            size: 22,
          ),
          suffixIcon: widget.suffixIcon,
          border: InputBorder.none,
          enabledBorder: InputBorder.none,
          focusedBorder: InputBorder.none,
          errorBorder: InputBorder.none,
          focusedErrorBorder: InputBorder.none,
          contentPadding:
              const EdgeInsets.symmetric(horizontal: AppSpacing.md, vertical: AppSpacing.md),
        ),
      ),
    );
  }
}
