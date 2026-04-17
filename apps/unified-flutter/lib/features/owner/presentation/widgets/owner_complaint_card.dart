import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:almalakya_mobile/core/utils/mobile_ui_utils.dart';
import 'package:almalakya_mobile/core/utils/date_formatter.dart';
import 'package:almalakya_mobile/features/owner/domain/models/owner_complaint_item.dart';
import 'package:almalakya_mobile/features/tenant/data/models/complaint.dart';

class OwnerComplaintCard extends StatelessWidget {
  final OwnerComplaintItem item;
  final int? sequenceNumber;
  final VoidCallback? onTap;

  const OwnerComplaintCard({
    super.key,
    required this.item,
    this.sequenceNumber,
    this.onTap,
  });

  Map<String, dynamic> _getCategoryFromDescription(Complaint complaint) {
    final description = complaint.descriptionAr ?? complaint.description;
    if (description.isEmpty) {
      return {
        'label': 'الصيانة',
        'icon': Icons.build,
        'color': const Color(0xFF6366F1),
      };
    }

    final desc = description.toLowerCase();

    if (desc.contains('مياه') ||
        desc.contains('ماء') ||
        desc.contains('تسرب') ||
        desc.contains('حمام')) {
      return {
        'label': 'الصيانة',
        'icon': Icons.water_drop,
        'color': const Color(0xFF06B6D4),
      };
    }
    if (desc.contains('تكييف') ||
        desc.contains('كهرباء') ||
        desc.contains('كهربائي')) {
      return {
        'label': 'كهرباء وتكييف',
        'icon': Icons.bolt,
        'color': const Color(0xFFF59E0B),
      };
    }
    if (desc.contains('ضوضاء') ||
        desc.contains('صوت') ||
        desc.contains('إزعاج')) {
      return {
        'label': 'إزعاج',
        'icon': Icons.volume_up,
        'color': const Color(0xFF8B5CF6),
      };
    }
    if (desc.contains('مفتاح') || desc.contains('مفاتيح')) {
      return {
        'label': 'إدارة',
        'icon': Icons.vpn_key,
        'color': const Color(0xFF6366F1),
      };
    }

    return {
      'label': 'الصيانة',
      'icon': Icons.build,
      'color': const Color(0xFF6366F1),
    };
  }

  Map<String, dynamic> _getStatusConfig(Complaint complaint) {
    switch (complaint.status) {
      case 'pending':
        return {
          'label': 'قيد المراجعة',
          'dotColor': const Color(0xFFF59E0B),
          'textColor': const Color(0xFFF59E0B),
          'icon': Icons.access_time,
        };
      case 'in_progress':
        return {
          'label': 'قيد المراجعة',
          'dotColor': const Color(0xFFF59E0B),
          'textColor': const Color(0xFFF59E0B),
          'icon': Icons.access_time,
        };
      case 'resolved':
        return {
          'label': 'بانتظار موافقة المستأجر',
          'dotColor': const Color(0xFF0EA5E9),
          'textColor': const Color(0xFF0EA5E9),
          'icon': Icons.mark_chat_read,
        };
      case 'closed':
        return {
          'label': 'مغلقة',
          'dotColor': const Color(0xFF10B981),
          'textColor': const Color(0xFF10B981),
          'icon': Icons.verified,
        };
      default:
        return {
          'label': 'قيد المراجعة',
          'dotColor': const Color(0xFFF59E0B),
          'textColor': const Color(0xFFF59E0B),
          'icon': Icons.access_time,
        };
    }
  }

  @override
  Widget build(BuildContext context) {
    final complaint = item.complaint;
    final category = _getCategoryFromDescription(complaint);
    final statusConfig = _getStatusConfig(complaint);
    final categoryIcon = category['icon'] as IconData;
    final categoryColor = category['color'] as Color;
    final statusColor = statusConfig['dotColor'] as Color;
    final statusTextColor = statusConfig['textColor'] as Color;
    final statusIcon = statusConfig['icon'] as IconData;
    final description = complaint.descriptionAr ?? complaint.description;

    final metaParts = <String>[];
    if (item.buildingName != null && item.buildingName!.trim().isNotEmpty) {
      metaParts.add(item.buildingName!.trim());
    }
    metaParts.add(item.unitLabel);
    if (item.tenantName != null && item.tenantName!.trim().isNotEmpty) {
      metaParts.add(item.tenantName!.trim());
    }
    final metaLine = metaParts.join(' · ');

    return GestureDetector(
      onTap: () {
        HapticFeedback.mediumImpact();
        onTap?.call();
      },
      child: Container(
        margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius:
              BorderRadius.circular(MobileUIUtils.getBorderRadius('lg')),
          border: Border.all(color: Colors.grey[200]!),
          boxShadow: MobileUIUtils.getElevation(1),
        ),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      sequenceNumber != null
                          ? 'شكوى -$sequenceNumber'
                          : (description.isNotEmpty
                              ? description
                              : 'شكوى بدون وصف'),
                      style: const TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w600,
                        color: Colors.black87,
                        height: 1.4,
                      ),
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                    ),
                    const SizedBox(height: 6),
                    Text(
                      metaLine,
                      style: TextStyle(
                        fontSize: 12,
                        color: Colors.grey[600],
                        height: 1.3,
                      ),
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                    ),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        Text(
                          category['label'] as String,
                          style: TextStyle(
                            fontSize: 12,
                            color: Colors.grey[600],
                          ),
                        ),
                        const SizedBox(width: 8),
                        Container(
                          width: 4,
                          height: 4,
                          decoration: BoxDecoration(
                            color: Colors.grey[400],
                            shape: BoxShape.circle,
                          ),
                        ),
                        const SizedBox(width: 8),
                        Text(
                          DateFormatter.getReferenceNumber(complaint.id),
                          style: TextStyle(
                            fontSize: 12,
                            color: Colors.grey[600],
                            fontFamily: 'monospace',
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        Container(
                          width: 8,
                          height: 8,
                          decoration: BoxDecoration(
                            color: statusColor,
                            shape: BoxShape.circle,
                          ),
                        ),
                        const SizedBox(width: 6),
                        Icon(
                          statusIcon,
                          size: 14,
                          color: statusTextColor,
                        ),
                        const SizedBox(width: 4),
                        Flexible(
                          child: Text(
                            statusConfig['label'] as String,
                            style: TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w500,
                              color: statusTextColor,
                            ),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                        const SizedBox(width: 8),
                        Container(
                          width: 4,
                          height: 4,
                          decoration: BoxDecoration(
                            color: Colors.grey[400],
                            shape: BoxShape.circle,
                          ),
                        ),
                        const SizedBox(width: 8),
                        Text(
                          DateFormatter.formatTimeAgo(complaint.createdAt),
                          style: TextStyle(
                            fontSize: 12,
                            color: Colors.grey[600],
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 12),
              Stack(
                children: [
                  Container(
                    width: 56,
                    height: 56,
                    decoration: BoxDecoration(
                      color: categoryColor.withOpacity(0.15),
                      borderRadius: BorderRadius.circular(
                        MobileUIUtils.getBorderRadius('md'),
                      ),
                    ),
                    child: Icon(
                      categoryIcon,
                      size: 28,
                      color: categoryColor,
                    ),
                  ),
                  if (complaint.status == 'resolved')
                    Positioned(
                      top: 0,
                      right: 0,
                      child: Container(
                        width: 12,
                        height: 12,
                        decoration: BoxDecoration(
                          color: Colors.red[500],
                          shape: BoxShape.circle,
                          border: Border.all(
                            color: Colors.white,
                            width: 2,
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ],
          ),
        ),
      ),
    )
        .animate()
        .fadeIn(duration: 200.ms)
        .slideY(begin: 0.05, end: 0, duration: 200.ms);
  }
}
