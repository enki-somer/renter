import 'package:flutter/material.dart';
import 'package:almalakya_mobile/core/theme/owner_ui.dart';
import '../../domain/models/collector.dart';
import 'package:almalakya_mobile/design/icons/app_icon.dart';
import 'package:almalakya_mobile/design/icons/app_icon_widget.dart';

class OwnerCollectorBadge extends StatelessWidget {
  final List<Collector> collectors;

  const OwnerCollectorBadge({
    super.key,
    required this.collectors,
  });

  @override
  Widget build(BuildContext context) {
    if (collectors.isEmpty) {
      return Text(
        'لا يوجد محصلين مخصصين',
        style: TextStyle(
          fontSize: 14,
          color: AppColors.lightTextSecondary,
        ),
      );
    }

    return Wrap(
      spacing: 8,
      runSpacing: 8,
      children: collectors.map((collector) {
        return Container(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
          decoration: BoxDecoration(
            color: AppColors.accentNeutral.withOpacity(0.1),
            border: Border.all(color: AppColors.accentNeutral.withOpacity(0.3)),
            borderRadius: BorderRadius.circular(8),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              AppIconWidget(
                AppIcon.collector,
                size: 16,
                color: AppColors.accentNeutral,
              ),
              const SizedBox(width: 6),
              Text(
                collector.name,
                style: TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w600,
                  color: AppColors.lightTextPrimary,
                ),
              ),
              if (collector.phone != null) ...[
                const SizedBox(width: 4),
                Text(
                  '(${collector.phone})',
                  style: TextStyle(
                    fontSize: 12,
                    color: AppColors.accentNeutral,
                  ),
                ),
              ],
            ],
          ),
        );
      }).toList(),
    );
  }
}
