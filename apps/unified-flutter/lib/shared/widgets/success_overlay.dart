import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:almalakya_mobile/shared/widgets/glass_container.dart';
import 'dart:ui' as ui;
import 'dart:io';

/// Shows a modern success overlay with glassy morphism effect and smooth animations
void showSuccessOverlay(
  BuildContext context, {
  required String title,
  required String description,
  Duration displayDuration = const Duration(seconds: 3),
}) {
  HapticFeedback.mediumImpact();

  final overlay = Overlay.of(context);
  late OverlayEntry overlayEntry;

  overlayEntry = OverlayEntry(
    builder: (context) => SuccessOverlay(
      title: title,
      description: description,
      displayDuration: displayDuration,
      onDismiss: () {
        overlayEntry.remove();
      },
    ),
  );

  overlay.insert(overlayEntry);
}

class SuccessOverlay extends StatefulWidget {
  final String title;
  final String description;
  final Duration displayDuration;
  final VoidCallback onDismiss;

  const SuccessOverlay({
    super.key,
    required this.title,
    required this.description,
    required this.displayDuration,
    required this.onDismiss,
  });

  @override
  State<SuccessOverlay> createState() => _SuccessOverlayState();
}

class _SuccessOverlayState extends State<SuccessOverlay>
    with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  bool _isExiting = false;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 500),
    );

    _controller.forward();

    // Auto-dismiss after display duration
    Future.delayed(widget.displayDuration, () {
      if (mounted) {
        _dismiss();
      }
    });
  }

  void _dismiss() {
    if (_isExiting) return;
    setState(() => _isExiting = true);

    _controller.reverse().then((_) {
      if (mounted) {
        widget.onDismiss();
      }
    });
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final isIOS = Platform.isIOS;
    final mediaQuery = MediaQuery.of(context);
    final screenWidth = mediaQuery.size.width;

    return Directionality(
      textDirection: ui.TextDirection.rtl,
      child: Material(
        color: Colors.black.withOpacity(0.3),
        child: GestureDetector(
          onTap: _dismiss,
          child: Container(
            width: double.infinity,
            height: double.infinity,
            color: Colors.transparent,
            child: Center(
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 24),
                child: AnimatedBuilder(
                  animation: _controller,
                  builder: (context, child) {
                    final curvedValue =
                        Curves.easeOutBack.transform(_controller.value);
                    final opacity = _controller.value;

                    return Opacity(
                      opacity: opacity,
                      child: Transform.scale(
                        scale: 0.8 + (curvedValue * 0.2),
                        child: child,
                      ),
                    );
                  },
                  child: GlassContainer(
                    blur: isIOS ? 20 : 25,
                    opacity: isIOS ? 0.15 : 0.18,
                    borderRadius: BorderRadius.circular(
                      isIOS ? 20 : 24,
                    ),
                    border: Border.all(
                      color: Colors.white.withOpacity(0.3),
                      width: 1.5,
                    ),
                    padding: EdgeInsets.symmetric(
                      vertical: isIOS ? 32 : 36,
                      horizontal: isIOS ? 24 : 28,
                    ),
                    child: ConstrainedBox(
                      constraints: BoxConstraints(
                        maxWidth: screenWidth * 0.85,
                      ),
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          // Success Icon with circular background
                          Container(
                            width: 80,
                            height: 80,
                            decoration: BoxDecoration(
                              color: const Color(0xFF10B981),
                              shape: BoxShape.circle,
                              boxShadow: [
                                BoxShadow(
                                  color:
                                      const Color(0xFF10B981).withOpacity(0.3),
                                  blurRadius: 20,
                                  spreadRadius: 0,
                                  offset: const Offset(0, 4),
                                ),
                              ],
                            ),
                            child: const Icon(
                              Icons.check_circle,
                              size: 56,
                              color: Colors.white,
                            ),
                          )
                              .animate()
                              .scale(
                                delay: 200.ms,
                                duration: 600.ms,
                                begin: const Offset(0.5, 0.5),
                                end: const Offset(1.0, 1.0),
                                curve: Curves.elasticOut,
                              )
                              .fadeIn(
                                delay: 200.ms,
                                duration: 400.ms,
                              ),

                          const SizedBox(height: 24),

                          // Title
                          Text(
                            widget.title,
                            style: TextStyle(
                              fontSize: isIOS ? 20 : 22,
                              fontWeight: FontWeight.bold,
                              color: Colors.black87,
                              letterSpacing: isIOS ? -0.5 : 0,
                              height: 1.3,
                            ),
                            textAlign: TextAlign.center,
                          )
                              .animate()
                              .fadeIn(
                                delay: 300.ms,
                                duration: 400.ms,
                              )
                              .slideY(
                                begin: 0.2,
                                end: 0,
                                delay: 300.ms,
                                duration: 400.ms,
                                curve: Curves.easeOut,
                              ),

                          const SizedBox(height: 12),

                          // Description
                          Text(
                            widget.description,
                            style: TextStyle(
                              fontSize: isIOS ? 14 : 15,
                              color: Colors.grey[700],
                              height: 1.5,
                              letterSpacing: isIOS ? -0.2 : 0,
                            ),
                            textAlign: TextAlign.center,
                          )
                              .animate()
                              .fadeIn(
                                delay: 400.ms,
                                duration: 400.ms,
                              )
                              .slideY(
                                begin: 0.2,
                                end: 0,
                                delay: 400.ms,
                                duration: 400.ms,
                                curve: Curves.easeOut,
                              ),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
