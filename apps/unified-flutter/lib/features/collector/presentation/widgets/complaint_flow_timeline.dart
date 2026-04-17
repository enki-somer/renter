import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:almalakya_mobile/core/design_system/design_system.dart';
import 'package:almalakya_mobile/features/collector/data/models/collector_complaint.dart';

/// Vertical flow timeline showing complaint stages: Submitted → In Progress → Resolved → Closed.
class ComplaintFlowTimeline extends StatelessWidget {
  const ComplaintFlowTimeline({
    super.key,
    required this.complaint,
  });

  final CollectorComplaint complaint;

  static const _stages = [
    (label: 'تم الإرسال', icon: Icons.send),
    (label: 'قيد المراجعة', icon: Icons.hourglass_empty),
    (label: 'تم الحل', icon: Icons.check_circle_outline),
    (label: 'مغلقة', icon: Icons.check_circle),
  ];

  int _currentStageIndex() {
    switch (complaint.status) {
      case 'pending':
      case 'in_progress':
        return 1;
      case 'resolved':
        return 2;
      case 'closed':
        return 3;
      default:
        return 1;
    }
  }

  String? _stageDate(int index) {
    switch (index) {
      case 0:
        return complaint.createdAt;
      case 1:
        return null;
      case 2:
        return complaint.updatedAt;
      case 3:
        return complaint.tenantApprovedAt;
      default:
        return null;
    }
  }

  String _formatDate(String? s) {
    if (s == null || s.isEmpty) return '';
    try {
      final dt = DateTime.tryParse(s);
      return dt != null ? DateFormat('d MMM y', 'ar').format(dt) : s;
    } catch (_) {
      return s;
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final currentIdx = _currentStageIndex();
    final mutedColor = isDark
        ? DesignColors.darkNeutral500
        : DesignColors.lightNeutral500;
    final completedColor = isDark
        ? DesignColors.darkSuccess
        : DesignColors.lightSuccess;
    final accentColor = theme.colorScheme.primary;

    return Container(
      padding: const EdgeInsets.all(AppSpacing.md),
      decoration: BoxDecoration(
        color: theme.colorScheme.surface,
        borderRadius: AppRadius.largeRadius,
        border: Border.all(
          color: theme.dividerColor.withValues(alpha: 0.4),
          width: 1,
        ),
        boxShadow: AppElevation.shadow(1),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'مراحل الشكوى',
            style: theme.textTheme.titleMedium?.copyWith(
              fontWeight: FontWeight.w600,
            ),
          ),
          const SizedBox(height: AppSpacing.md),
          ...List.generate(_stages.length * 2 - 1, (i) {
            if (i.isOdd) {
              final stageIdx = i ~/ 2;
              final isCompleted = stageIdx < currentIdx;
              final isCurrent = stageIdx == currentIdx;
              return _ConnectorLine(
                isCompleted: isCompleted,
                isCurrent: isCurrent,
                completedColor: completedColor,
                accentColor: accentColor,
                mutedColor: mutedColor,
              );
            }
            final stageIdx = i ~/ 2;
            final stage = _stages[stageIdx];
            final isCompleted = stageIdx < currentIdx;
            final isCurrent = stageIdx == currentIdx;
            final dateStr = _stageDate(stageIdx);
            return _StageRow(
              label: stage.label,
              icon: stage.icon,
              dateStr: dateStr != null && dateStr.isNotEmpty
                  ? _formatDate(dateStr)
                  : null,
              isCompleted: isCompleted,
              isCurrent: isCurrent,
              completedColor: completedColor,
              accentColor: accentColor,
              mutedColor: mutedColor,
              showResponse: stageIdx == 2 &&
                  (complaint.status == 'resolved' || complaint.status == 'closed') &&
                  complaint.responseAr != null &&
                  complaint.responseAr!.isNotEmpty,
              responseAr: complaint.responseAr,
            );
          }),
        ],
      ),
    );
  }
}

class _StageRow extends StatelessWidget {
  const _StageRow({
    required this.label,
    required this.icon,
    this.dateStr,
    required this.isCompleted,
    required this.isCurrent,
    required this.completedColor,
    required this.accentColor,
    required this.mutedColor,
    this.showResponse = false,
    this.responseAr,
  });

  final String label;
  final IconData icon;
  final String? dateStr;
  final bool isCompleted;
  final bool isCurrent;
  final Color completedColor;
  final Color accentColor;
  final Color mutedColor;
  final bool showResponse;
  final String? responseAr;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final color = isCurrent
        ? accentColor
        : isCompleted
            ? completedColor
            : mutedColor;

    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        SizedBox(
          width: 40,
          height: 40,
          child: Container(
            decoration: BoxDecoration(
              color: color.withValues(alpha: 0.15),
              shape: BoxShape.circle,
              border: Border.all(
                color: color.withValues(alpha: 0.5),
                width: isCurrent ? 2 : 1,
              ),
            ),
            child: Icon(
              icon,
              size: 20,
              color: color,
            ),
          ),
        ),
        const SizedBox(width: AppSpacing.md),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                label,
                style: theme.textTheme.bodyMedium?.copyWith(
                  fontWeight: isCurrent ? FontWeight.w600 : FontWeight.w500,
                  color: isCurrent || isCompleted
                      ? theme.colorScheme.onSurface
                      : mutedColor,
                ),
              ),
              if (dateStr != null && dateStr!.isNotEmpty) ...[
                const SizedBox(height: AppSpacing.xs),
                Text(
                  dateStr!,
                  style: AppTypography.caption(color: mutedColor),
                ),
              ],
              if (showResponse && responseAr != null) ...[
                const SizedBox(height: AppSpacing.sm),
                Container(
                  padding: const EdgeInsets.all(AppSpacing.sm),
                  decoration: BoxDecoration(
                    color: accentColor.withValues(alpha: 0.08),
                    borderRadius: AppRadius.smallRadius,
                    border: Border.all(
                      color: accentColor.withValues(alpha: 0.2),
                      width: 1,
                    ),
                  ),
                  child: Text(
                    responseAr!,
                    style: theme.textTheme.bodySmall,
                  ),
                ),
              ],
            ],
          ),
        ),
      ],
    );
  }
}

class _ConnectorLine extends StatelessWidget {
  const _ConnectorLine({
    required this.isCompleted,
    required this.isCurrent,
    required this.completedColor,
    required this.accentColor,
    required this.mutedColor,
  });

  final bool isCompleted;
  final bool isCurrent;
  final Color completedColor;
  final Color accentColor;
  final Color mutedColor;

  @override
  Widget build(BuildContext context) {
    final color = isCurrent ? accentColor : isCompleted ? completedColor : mutedColor;
    return Padding(
      padding: const EdgeInsets.only(left: 19, right: 19),
      child: Container(
        width: 2,
        height: 12,
        decoration: BoxDecoration(
          color: color.withValues(alpha: isCompleted || isCurrent ? 0.6 : 0.3),
          borderRadius: BorderRadius.circular(1),
        ),
      ),
    );
  }
}
