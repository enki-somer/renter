import 'package:flutter/material.dart';
import 'package:almalakya_mobile/core/design_system/tokens/design_system_tokens.dart';

/// Semantic status badge with animated entrance.
class DsStatusBadge extends StatefulWidget {
  const DsStatusBadge({
    super.key,
    required this.label,
    required this.status,
  });

  final String label;
  /// 'approved' | 'rejected' | 'pending' or custom
  final String status;

  /// Complaint status color key for complaint UI (plan tokens).
  static String complaintStatusColorKey(String status) {
    switch (status) {
      case 'in_progress':
      case 'pending':
        return 'complaint_in_progress';
      case 'resolved':
        return 'complaint_resolved';
      case 'closed':
        return 'complaint_closed';
      default:
        return 'complaint_in_progress';
    }
  }

  @override
  State<DsStatusBadge> createState() => _DsStatusBadgeState();
}

class _DsStatusBadgeState extends State<DsStatusBadge>
    with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  late Animation<double> _scaleAnimation;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      duration: AppMotion.normal,
      vsync: this,
    );
    _scaleAnimation = Tween<double>(begin: 0.0, end: 1.0).animate(
      CurvedAnimation(parent: _controller, curve: AppMotion.spring),
    );
    _controller.forward();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  Color _color(bool isDark) {
    switch (widget.status) {
      case 'complaint_in_progress':
        return isDark ? DesignColors.darkWarning : DesignColors.lightWarning;
      case 'complaint_resolved':
        return const Color(0xFF0EA5E9);
      case 'complaint_closed':
        return isDark ? DesignColors.darkSuccess : DesignColors.lightSuccess;
      case 'approved':
      case 'resolved':
        return isDark ? DesignColors.darkSuccess : DesignColors.lightSuccess;
      case 'rejected':
        return isDark ? DesignColors.darkDanger : DesignColors.lightDanger;
      case 'pending':
        return isDark ? DesignColors.darkWarning : DesignColors.lightWarning;
      case 'closed':
        return isDark ? DesignColors.darkNeutral500 : DesignColors.lightNeutral500;
      case 'in_progress':
        return isDark ? DesignColors.darkSuccess : DesignColors.lightSuccess;
      default:
        return isDark ? DesignColors.darkInfo : DesignColors.lightInfo;
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final color = _color(isDark);

    return ScaleTransition(
      scale: _scaleAnimation,
      child: Container(
        padding: const EdgeInsets.symmetric(
          horizontal: AppSpacing.sm + 2,
          vertical: AppSpacing.xs,
        ),
        decoration: BoxDecoration(
          color: color.withValues(alpha: 0.15),
          borderRadius: AppRadius.smallRadius,
          border: Border.all(
            color: color.withValues(alpha: 0.4),
            width: 1,
          ),
        ),
        child: Text(
          widget.label,
          style: AppTypography.caption(color: color).copyWith(
            fontWeight: FontWeight.w600,
          ),
        ),
      ),
    );
  }
}
