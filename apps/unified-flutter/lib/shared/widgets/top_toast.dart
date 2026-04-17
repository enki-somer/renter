import 'package:flutter/material.dart';
import 'dart:async';
import 'package:almalakya_mobile/design/icons/app_icon.dart';
import 'package:almalakya_mobile/design/icons/app_icon_widget.dart';

class TopToast {
  static OverlayEntry? _overlayEntry;
  static Timer? _timer;
  static bool _isVisible = false;

  static void show(
    BuildContext context, {
    required String message,
    AppIcon? icon,
    Color? backgroundColor,
    Color? textColor,
    Duration? duration,
  }) {
    // Hide existing toast if any
    hide();

    // Get overlay
    final overlay = Overlay.of(context);
    final mediaQuery = MediaQuery.of(context);
    final safeAreaTop = mediaQuery.padding.top;

    // Default values
    final bgColor = backgroundColor ?? Colors.orange;
    final txtColor = textColor ?? Colors.white;
    final displayDuration = duration ?? const Duration(seconds: 3);

    // Create overlay entry
    _overlayEntry = OverlayEntry(
      builder: (context) => _TopToastWidget(
        message: message,
        icon: icon,
        backgroundColor: bgColor,
        textColor: txtColor,
        safeAreaTop: safeAreaTop,
        onDismiss: hide,
      ),
    );

    // Insert overlay
    overlay.insert(_overlayEntry!);
    _isVisible = true;

    // Auto-dismiss after duration
    _timer = Timer(displayDuration, () {
      hide();
    });
  }

  static void hide() {
    if (_isVisible && _overlayEntry != null) {
      _timer?.cancel();
      _overlayEntry?.remove();
      _overlayEntry = null;
      _isVisible = false;
    }
  }
}

class _TopToastWidget extends StatefulWidget {
  final String message;
  final AppIcon? icon;
  final Color backgroundColor;
  final Color textColor;
  final double safeAreaTop;
  final VoidCallback onDismiss;

  const _TopToastWidget({
    required this.message,
    this.icon,
    required this.backgroundColor,
    required this.textColor,
    required this.safeAreaTop,
    required this.onDismiss,
  });

  @override
  State<_TopToastWidget> createState() => _TopToastWidgetState();
}

class _TopToastWidgetState extends State<_TopToastWidget>
    with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  late Animation<Offset> _slideAnimation;
  late Animation<double> _opacityAnimation;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      duration: const Duration(milliseconds: 350),
      vsync: this,
    );

    _slideAnimation = Tween<Offset>(
      begin: const Offset(0.0, -1.0),
      end: Offset.zero,
    ).animate(CurvedAnimation(
      parent: _controller,
      curve: Curves.easeOutCubic,
    ));

    _opacityAnimation = Tween<double>(
      begin: 0.0,
      end: 1.0,
    ).animate(CurvedAnimation(
      parent: _controller,
      curve: Curves.easeOut,
    ));

    _controller.forward();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  void _dismiss() {
    _controller.reverse().then((_) {
      widget.onDismiss();
    });
  }

  @override
  Widget build(BuildContext context) {
    return Positioned(
      top: widget.safeAreaTop + 16,
      left: 16,
      right: 16,
      child: SlideTransition(
        position: _slideAnimation,
        child: FadeTransition(
          opacity: _opacityAnimation,
          child: Material(
            color: Colors.transparent,
            child: GestureDetector(
              onTap: _dismiss,
              child: Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 16,
                  vertical: 14,
                ),
                decoration: BoxDecoration(
                  color: widget.backgroundColor,
                  borderRadius: BorderRadius.circular(14),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withOpacity(0.15),
                      blurRadius: 8,
                      offset: const Offset(0, 4),
                    ),
                  ],
                ),
                child: Row(
                  children: [
                    if (widget.icon != null) ...[
                      AppIconWidget(
                        widget.icon!,
                        color: widget.textColor,
                        size: 22,
                      ),
                      const SizedBox(width: 12),
                    ],
                    Expanded(
                      child: Text(
                        widget.message,
                        style: TextStyle(
                          color: widget.textColor,
                          fontSize: 14,
                          fontWeight: FontWeight.w500,
                          height: 1.4,
                        ),
                        textDirection: TextDirection.rtl,
                        textAlign: TextAlign.right,
                      ),
                    ),
                    const SizedBox(width: 8),
                    GestureDetector(
                      onTap: _dismiss,
                      child: AppIconWidget(
                        AppIcon.close,
                        color: widget.textColor.withOpacity(0.8),
                        size: 18,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
