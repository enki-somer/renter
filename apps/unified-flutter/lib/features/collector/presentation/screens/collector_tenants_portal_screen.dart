import 'dart:ui' as ui;
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:almalakya_mobile/core/design_system/design_system.dart';
import 'package:almalakya_mobile/core/errors/api_exception.dart';
import 'package:almalakya_mobile/core/utils/image_url_utils.dart';
import 'package:almalakya_mobile/features/collector/data/models/collector_complaint.dart';
import 'package:almalakya_mobile/features/collector/presentation/providers/collector_providers.dart';
import 'package:almalakya_mobile/features/collector/presentation/widgets/complaint_detail_modal.dart';
import 'package:almalakya_mobile/shared/widgets/skeleton_screens.dart';

class CollectorTenantsPortalScreen extends ConsumerStatefulWidget {
  const CollectorTenantsPortalScreen({super.key});

  @override
  ConsumerState<CollectorTenantsPortalScreen> createState() =>
      _CollectorTenantsPortalScreenState();
}

class _CollectorTenantsPortalScreenState
    extends ConsumerState<CollectorTenantsPortalScreen> {
  void _openComplaintModal(CollectorComplaint complaint) {
    final rootNav = Navigator.of(context, rootNavigator: true);
    rootNav.push(
      MaterialPageRoute(
        fullscreenDialog: true,
        builder: (_) => ComplaintDetailModal(
          complaint: complaint,
          onClose: () => rootNav.pop(),
          onResolve: (responseAr) async {
            await ref.read(collectorRepositoryProvider).resolveComplaint(
                  complaint.id,
                  responseAr: responseAr,
                );
            ref.invalidate(collectorComplaintsProvider);
            if (context.mounted) rootNav.pop();
          },
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final complaintsAsync = ref.watch(filteredComplaintsProvider);

    return Directionality(
      textDirection: ui.TextDirection.rtl,
      child: Scaffold(
            body: complaintsAsync.when(
              data: (list) {
                if (list.isEmpty) {
                  return const DesignEmptyState(
                    icon: Icons.support_agent_outlined,
                    title: 'لا توجد شكاوى',
                    subtitle: 'لا توجد شكاوى للمبنى والشهر المحددين',
                  );
                }
                return RefreshIndicator(
                  onRefresh: () =>
                      ref.refresh(collectorComplaintsProvider.future),
                  child: CustomScrollView(
                    physics: const AlwaysScrollableScrollPhysics(),
                    slivers: [
                      const SliverToBoxAdapter(
                        child: SizedBox(height: AppSpacing.sm),
                      ),
                      SliverToBoxAdapter(
                        child: _ComplaintStatusFilter(
                          selectedStatus: ref.watch(complaintStatusFilterProvider),
                          onStatusChanged: (s) =>
                              ref.read(complaintStatusFilterProvider.notifier).state = s,
                        ),
                      ),
                      const SliverToBoxAdapter(
                        child: SizedBox(height: AppSpacing.sm),
                      ),
                      SliverList(
                        delegate: SliverChildBuilderDelegate(
                          (context, index) {
                            final c = list[index];
                            return Padding(
                              padding: const EdgeInsets.only(
                                bottom: AppSpacing.sm,
                              ),
                              child: _ComplaintCard(
                                complaint: c,
                                sequenceNumber: list.length - index,
                                onTap: () => _openComplaintModal(c),
                              ),
                            );
                          },
                          childCount: list.length,
                        ),
                      ),
                      SliverToBoxAdapter(
                        child: SizedBox(
                          height: kBottomNavigationBarHeight + AppSpacing.xl,
                        ),
                      ),
                    ],
                  ),
                );
              },
              loading: () => CustomScrollView(
                physics: const AlwaysScrollableScrollPhysics(),
                slivers: skeletonTenantsPortalSlivers(context),
              ),
              error: (e, _) => DesignErrorState(
                message: e is ApiException ? e.message : e.toString(),
                onRetry: () => ref.invalidate(collectorComplaintsProvider),
              ),
            ),
          ),
    );
  }
}

class _ComplaintStatusFilter extends StatelessWidget {
  const _ComplaintStatusFilter({
    required this.selectedStatus,
    required this.onStatusChanged,
  });

  final String? selectedStatus;
  final void Function(String?) onStatusChanged;

  static const filters = [
    (value: null, label: 'الكل'),
    (value: 'in_progress', label: 'قيد المراجعة'),
    (value: 'resolved', label: 'تم الحل'),
    (value: 'closed', label: 'مغلقة'),
  ];

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md),
      child: DsFilterChipRow(
        chips: filters
            .map((f) => DsFilterChip(
                  label: f.label,
                  selected: selectedStatus == f.value,
                  onTap: () => onStatusChanged(f.value),
                ))
            .toList(),
      ),
    );
  }
}

class _Thumbnail extends StatelessWidget {
  const _Thumbnail({this.imageUrl});

  final String? imageUrl;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final size = 56.0;
    final url = imageUrl != null && imageUrl!.isNotEmpty
        ? (imageUrl!.startsWith('http://') || imageUrl!.startsWith('https://')
            ? imageUrl
            : ImageUrlUtils.getImageUrl(imageUrl))
        : null;

    return SizedBox(
      width: size,
      height: size,
      child: ClipRRect(
        borderRadius: AppRadius.mediumRadius,
        child: url != null
            ? Image.network(
                url,
                fit: BoxFit.cover,
                errorBuilder: (_, __, ___) => _placeholder(theme, size),
              )
            : _placeholder(theme, size),
      ),
    );
  }

  Widget _placeholder(ThemeData theme, double size) {
    return Container(
      color: theme.colorScheme.surfaceContainerHighest,
      child: Icon(
        Icons.image_not_supported_outlined,
        size: 28,
        color: theme.colorScheme.onSurfaceVariant,
      ),
    );
  }
}

class _ComplaintCard extends StatelessWidget {
  final CollectorComplaint complaint;
  final int sequenceNumber;
  final VoidCallback onTap;

  const _ComplaintCard({
    required this.complaint,
    required this.sequenceNumber,
    required this.onTap,
  });

  String _formatDate(String s) {
    if (s.isEmpty) return '';
    final dt = DateTime.tryParse(s);
    return dt != null ? DateFormat('y MMMM d', 'ar').format(dt) : s;
  }

  List<Widget> _buildInfoLines(CollectorComplaint c, ThemeData theme) {
    final style = theme.textTheme.bodySmall?.copyWith(
      color: theme.colorScheme.onSurfaceVariant,
    );
    final lines = <Widget>[];
    if (c.tenantName.isNotEmpty) {
      lines.add(Text(c.tenantName, style: style, maxLines: 1, overflow: TextOverflow.ellipsis));
    }
    if (c.buildingName.isNotEmpty || c.unitNumber.isNotEmpty) {
      lines.add(Text('${c.buildingName} - ${c.unitNumber}', style: style, maxLines: 1, overflow: TextOverflow.ellipsis));
    }
    final dateStr = _formatDate(c.createdAt);
    if (dateStr.isNotEmpty) {
      lines.add(Text(dateStr, style: style, maxLines: 1, overflow: TextOverflow.ellipsis));
    }
    if (lines.isEmpty) return [];
    return lines.expand((w) => [w, const SizedBox(height: AppSpacing.xs)]).toList()..removeLast();
  }

  String _statusLabel(String status) {
    switch (status) {
      case 'in_progress':
      case 'pending':
        return 'قيد المراجعة';
      case 'resolved':
        return 'بانتظار موافقة المستأجر';
      case 'closed':
        return 'مغلقة';
      default:
        return 'قيد المراجعة';
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final c = complaint;

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: onTap,
          borderRadius: AppRadius.largeRadius,
          child: Container(
            padding: AppSpacing.cardPadding,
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
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _Thumbnail(
                        imageUrl: c.effectiveImageUrls.isNotEmpty
                            ? c.effectiveImageUrls.first
                            : c.imageUrl,
                      ),
                    const SizedBox(width: AppSpacing.md),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'شكوى $sequenceNumber',
                            style: theme.textTheme.titleMedium?.copyWith(
                              fontWeight: FontWeight.w600,
                            ),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                          const SizedBox(height: AppSpacing.xs),
                          ..._buildInfoLines(c, theme),
                        ],
                      ),
                    ),
                    if (c.reopenedCount > 0) ...[
                      const SizedBox(width: AppSpacing.sm),
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: AppSpacing.sm,
                          vertical: AppSpacing.xs,
                        ),
                        decoration: BoxDecoration(
                          color: const Color(0xFFF59E0B).withValues(alpha: 0.15),
                          borderRadius: AppRadius.smallRadius,
                        ),
                        child: Text(
                          'أُعيد فتحها ${c.reopenedCount} مرة',
                          style: AppTypography.caption(
                            color: const Color(0xFFF59E0B),
                          ),
                        ),
                      ),
                    ],
                    const SizedBox(width: AppSpacing.sm),
                    DsStatusBadge(
                      label: _statusLabel(c.status),
                      status: DsStatusBadge.complaintStatusColorKey(c.status),
                    ),
                  ],
                ),
                const SizedBox(height: AppSpacing.sm),
                Row(
                  mainAxisAlignment: MainAxisAlignment.end,
                  children: [
                    GhostButton(
                      leading: const Icon(Icons.visibility_outlined),
                      label: 'عرض التفاصيل',
                      onPressed: onTap,
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
