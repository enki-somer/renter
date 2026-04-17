import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:almalakya_mobile/core/design_system/design_system.dart';
import 'package:almalakya_mobile/core/utils/amount_formatter.dart';
import 'package:almalakya_mobile/core/utils/image_url_utils.dart';
import 'package:almalakya_mobile/shared/widgets/animated_card.dart';

const int _staggerBaseMs = 50;

String _billTypeLabel(String? type) {
  switch (type) {
    case 'electric':
      return 'فاتورة كهرباء';
    case 'water':
      return 'فاتورة مياه';
    default:
      return 'فاتورة خدمات';
  }
}

IconData _billTypeIcon(String? type) {
  switch (type) {
    case 'electric':
      return Icons.bolt;
    case 'water':
      return Icons.water_drop;
    default:
      return Icons.description;
  }
}

class BillCard extends StatelessWidget {
  final Map<String, dynamic> bill;
  final int index;
  final void Function(Map<String, dynamic> bill) onView;
  final void Function(Map<String, dynamic> bill) onEdit;
  final void Function(String billId) onDelete;

  const BillCard({
    super.key,
    required this.bill,
    required this.index,
    required this.onView,
    required this.onEdit,
    required this.onDelete,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final dangerColor = isDark ? DesignColors.darkDanger : DesignColors.lightDanger;
    final infoColor = isDark ? DesignColors.darkInfo : DesignColors.lightInfo;

    final billType = bill['bill_type'] as String?;
    final amount = bill['amount'];
    final note = bill['note_ar'] ?? bill['note'] ?? '';
    final imageUrl = bill['bill_image_url'] ?? bill['bill_image'];
    final createdAt = bill['created_at'];
    final recipients = bill['recipients'] as List<dynamic>? ?? [];
    final recipientNames = recipients
        .whereType<Map>()
        .map((r) => (r['tenant_name'] ?? r['name'] ?? '').toString())
        .where((s) => s.isNotEmpty)
        .toList();

    String dateStr = '';
    if (createdAt != null && createdAt.toString().isNotEmpty) {
      try {
        final dt = DateTime.parse(createdAt.toString());
        dateStr = DateFormat('d MMMM yyyy', 'ar').format(dt);
      } catch (_) {
        dateStr = createdAt.toString();
      }
    }

    return AnimatedCard(
      animationDelay: _staggerBaseMs * index,
      borderRadius: AppRadius.largeRadius,
      child: Padding(
        padding: const EdgeInsets.all(AppSpacing.md),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                GestureDetector(
                  onTap: () {
                    final id = bill['id']?.toString();
                    if (id != null) onDelete(id);
                  },
                  child: Container(
                    width: 32,
                    height: 32,
                    decoration: BoxDecoration(
                      color: dangerColor.withValues(alpha: 0.2),
                      shape: BoxShape.circle,
                    ),
                    child: Icon(Icons.close, size: 18, color: dangerColor),
                  ),
                ),
                const SizedBox(width: AppSpacing.sm),
                _BillThumbnail(imageUrl: imageUrl, billType: billType),
                const SizedBox(width: AppSpacing.md),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        _billTypeLabel(billType),
                        style: AppTypography.titleMedium(
                          color: theme.colorScheme.onSurface,
                        ),
                      ),
                      if (amount != null) ...[
                        const SizedBox(height: AppSpacing.xs),
                        Text(
                          formatAmount((amount is num) ? amount.toDouble() : double.tryParse(amount.toString()) ?? 0),
                          style: AppTypography.numericDisplay(color: infoColor).copyWith(fontSize: 20),
                        ),
                      ],
                      if (dateStr.isNotEmpty) ...[
                        const SizedBox(height: AppSpacing.xs),
                        Text(
                          dateStr,
                          style: AppTypography.caption(
                            color: theme.colorScheme.onSurfaceVariant,
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
              ],
            ),
            if (note.toString().trim().isNotEmpty) ...[
              const SizedBox(height: AppSpacing.sm),
              Text(
                note.toString().trim(),
                style: AppTypography.bodySmall(
                  color: theme.colorScheme.onSurfaceVariant,
                ),
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
              ),
            ],
            if (recipientNames.isNotEmpty) ...[
              const SizedBox(height: AppSpacing.sm),
              Text(
                recipientNames.join('، '),
                style: AppTypography.caption(
                  color: theme.colorScheme.onSurfaceVariant,
                ),
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
              ),
            ],
            const SizedBox(height: AppSpacing.sm),
            Divider(height: 1, color: theme.dividerColor),
            const SizedBox(height: AppSpacing.sm),
            Row(
              children: [
                Expanded(
                  child: SecondaryButton(
                    label: 'عرض',
                    leading: const Icon(Icons.visibility_outlined),
                    onPressed: () => onView(bill),
                    size: SecondaryButtonSize.small,
                  ),
                ),
                const SizedBox(width: AppSpacing.sm),
                Expanded(
                  child: SecondaryButton(
                    label: 'تعديل',
                    leading: const Icon(Icons.edit_outlined),
                    onPressed: () => onEdit(bill),
                    size: SecondaryButtonSize.small,
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _BillThumbnail extends StatelessWidget {
  final dynamic imageUrl;
  final String? billType;

  const _BillThumbnail({this.imageUrl, this.billType});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    final url = ImageUrlUtils.getImageUrl(
      imageUrl != null && imageUrl.toString().isNotEmpty ? imageUrl.toString() : null,
    );
    return Container(
      width: 64,
      height: 64,
      decoration: BoxDecoration(
        color: theme.colorScheme.surfaceContainerHighest,
        borderRadius: AppRadius.mediumRadius,
      ),
      clipBehavior: Clip.antiAlias,
      child: url != null && url.isNotEmpty
          ? Image.network(
              url,
              fit: BoxFit.cover,
              errorBuilder: (_, __, ___) => _PlaceholderIcon(billType: billType),
            )
          : _PlaceholderIcon(billType: billType),
    );
  }
}

class _PlaceholderIcon extends StatelessWidget {
  final String? billType;

  const _PlaceholderIcon({this.billType});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Center(
      child: Icon(
        _billTypeIcon(billType),
        size: 28,
        color: theme.colorScheme.onSurfaceVariant.withValues(alpha: 0.6),
      ),
    );
  }
}
