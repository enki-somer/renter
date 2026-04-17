import 'package:flutter/material.dart';
import 'dart:io';

class StatusBadge extends StatefulWidget {
  final String text;
  final Color color;
  final bool animated;
  final IconData? icon;
  final double? size;

  const StatusBadge({
    super.key,
    required this.text,
    required this.color,
    this.animated = true,
    this.icon,
    this.size,
  });

  @override
  State<StatusBadge> createState() => _StatusBadgeState();
}

class _StatusBadgeState extends State<StatusBadge>
    with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  late Animation<double> _pulseAnimation;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      duration: const Duration(milliseconds: 1500),
      vsync: this,
    );

    _pulseAnimation = Tween<double>(begin: 1.0, end: 1.2).animate(
      CurvedAnimation(
        parent: _controller,
        curve: Curves.easeInOut,
      ),
    );

    if (widget.animated) {
      _controller.repeat(reverse: true);
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final isIOS = Platform.isIOS;

    Widget badge = Container(
      padding: EdgeInsets.symmetric(
        horizontal: isIOS ? 8 : 10,
        vertical: isIOS ? 5 : 6,
      ),
      decoration: BoxDecoration(
        color: widget.color.withOpacity(0.15),
        borderRadius: BorderRadius.circular(isIOS ? 10 : 12),
        border: Border.all(
          color: widget.color.withOpacity(0.3),
          width: 1,
        ),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        mainAxisAlignment: MainAxisAlignment.start,
        children: [
          if (widget.icon != null) ...[
            Icon(
              widget.icon,
              size: widget.size ?? (isIOS ? 14 : 16),
              color: widget.color,
            ),
            const SizedBox(width: 6),
          ],
          if (widget.animated)
            AnimatedBuilder(
              animation: _pulseAnimation,
              builder: (context, child) {
                return Transform.scale(
                  scale: _pulseAnimation.value,
                  child: Container(
                    width: 5,
                    height: 5,
                    decoration: BoxDecoration(
                      color: widget.color,
                      shape: BoxShape.circle,
                      boxShadow: [
                        BoxShadow(
                          color: widget.color.withOpacity(0.5),
                          blurRadius: 4,
                          spreadRadius: 1,
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
          if (widget.animated) const SizedBox(width: 4),
          Flexible(
            child: FittedBox(
              fit: BoxFit.scaleDown,
              alignment: Alignment.centerLeft,
              child: Text(
                widget.text,
                style: TextStyle(
                  fontSize: widget.size ?? (isIOS ? 11 : 12),
                  fontWeight: FontWeight.w600,
                  color: widget.color,
                ),
                maxLines: 1,
              ),
            ),
          ),
        ],
      ),
    );

    return badge;
  }
}
