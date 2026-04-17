import 'dart:ui' as ui;
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:almalakya_mobile/core/design_system/design_system.dart';
import 'package:almalakya_mobile/core/errors/api_exception.dart';
import 'package:almalakya_mobile/core/utils/image_url_utils.dart';
import 'package:almalakya_mobile/features/collector/presentation/providers/collector_providers.dart';
import 'package:almalakya_mobile/features/collector/presentation/widgets/bill_card.dart';
import 'package:almalakya_mobile/features/collector/presentation/widgets/bill_upload_sheet.dart';
import 'package:almalakya_mobile/shared/widgets/empty_state_widget.dart';
import 'package:almalakya_mobile/shared/widgets/gradient_background.dart';
import 'package:almalakya_mobile/shared/widgets/image_viewer.dart';
import 'package:almalakya_mobile/shared/widgets/skeleton_screens.dart';

class CollectorBillsScreen extends ConsumerStatefulWidget {
  const CollectorBillsScreen({super.key});

  @override
  ConsumerState<CollectorBillsScreen> createState() => _CollectorBillsScreenState();
}

class _CollectorBillsScreenState extends ConsumerState<CollectorBillsScreen> {
  String? _deleteBillId;

  void _openUpload() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => BillUploadSheet(
        onSuccess: () => ref.refresh(collectorBillsProvider),
        onClose: () => Navigator.pop(ctx),
      ),
    );
  }

  void _openEdit(Map<String, dynamic> bill) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => BillUploadSheet(
        editingBill: bill,
        onSuccess: () => ref.refresh(collectorBillsProvider),
        onClose: () => Navigator.pop(ctx),
      ),
    );
  }

  Future<void> _openView(Map<String, dynamic> bill) async {
    final rawUrl = bill['bill_image_url'] ?? bill['bill_image'];
    if (rawUrl == null || rawUrl.toString().isEmpty) return;
    final url = ImageUrlUtils.getImageUrl(rawUrl.toString());
    if (url == null || !mounted) return;
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (ctx) => ImageViewer(
          imageUrl: url,
          onClose: () => Navigator.pop(ctx),
        ),
      ),
    );
  }

  void _confirmDelete(String billId) {
    setState(() => _deleteBillId = billId);
    final theme = Theme.of(context);
    DesignModal.show(
      context: context,
      barrierDismissible: true,
      child: DesignModalContent(
        title: 'حذف الفاتورة',
        subtitle: 'هل أنت متأكد من حذف هذه الفاتورة؟ لا يمكن التراجع عن هذا الإجراء.',
        body: const SizedBox.shrink(),
        actions: [
          TextButton(
            onPressed: () {
              Navigator.of(context, rootNavigator: true).pop();
              setState(() => _deleteBillId = null);
            },
            child: const Text('إلغاء'),
          ),
          FilledButton(
            onPressed: () async {
              if (_deleteBillId == null) return;
              try {
                await ref.read(collectorRepositoryProvider).deleteBill(_deleteBillId!);
                if (mounted) {
                  ref.invalidate(collectorBillsProvider);
                  Navigator.of(context, rootNavigator: true).pop();
                  setState(() => _deleteBillId = null);
                }
              } catch (_) {
                if (mounted) Navigator.of(context, rootNavigator: true).pop();
                setState(() => _deleteBillId = null);
              }
            },
            style: FilledButton.styleFrom(
              backgroundColor: theme.colorScheme.error,
              foregroundColor: theme.colorScheme.onError,
            ),
            child: const Text('حذف'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final billsAsync = ref.watch(collectorBillsProvider);
    final topPadding = MediaQuery.of(context).padding.top;
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;

    return Directionality(
      textDirection: ui.TextDirection.rtl,
      child: GradientBackground(
        child: Scaffold(
          backgroundColor: Colors.transparent,
          floatingActionButton: _FloatingUploadButton(
            onPressed: _openUpload,
            color: isDark ? DesignColors.darkInfo : DesignColors.lightInfo,
          ),
          floatingActionButtonLocation: FloatingActionButtonLocation.startFloat,
          body: SafeArea(
            child: billsAsync.when(
              data: (list) {
                if (list.isEmpty) {
                  return Column(
                    children: [
                      _BillsHeader(topPadding: topPadding),
                      Expanded(
                        child: const EmptyStateWidget(
                          icon: Icons.description_outlined,
                          title: 'لا توجد فواتير',
                        ),
                      ),
                    ],
                  );
                }
                return RefreshIndicator(
                  onRefresh: () => ref.refresh(collectorBillsProvider.future),
                  child: CustomScrollView(
                    physics: const AlwaysScrollableScrollPhysics(),
                    slivers: [
                      SliverToBoxAdapter(
                        child: _BillsHeader(topPadding: topPadding),
                      ),
                      SliverPadding(
                        padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md),
                        sliver: SliverList(
                          delegate: SliverChildBuilderDelegate(
                            (context, index) {
                              final b = list[index];
                              return Padding(
                                padding: const EdgeInsets.only(bottom: AppSpacing.sm),
                                child: BillCard(
                                  bill: b,
                                  index: index,
                                  onView: _openView,
                                  onEdit: _openEdit,
                                  onDelete: _confirmDelete,
                                ),
                              );
                            },
                            childCount: list.length,
                          ),
                        ),
                      ),
                      const SliverToBoxAdapter(child: SizedBox(height: 80)),
                    ],
                  ),
                );
              },
              loading: () => CustomScrollView(
                physics: const AlwaysScrollableScrollPhysics(),
                slivers: skeletonBillsSlivers(context, topPadding: topPadding),
              ),
              error: (e, _) => Center(
                child: Padding(
                  padding: const EdgeInsets.all(AppSpacing.lg),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(
                        Icons.error_outline_rounded,
                        size: 48,
                        color: theme.colorScheme.error,
                      ),
                      const SizedBox(height: AppSpacing.md),
                      Text(
                        e is ApiException ? e.message : e.toString(),
                        textAlign: TextAlign.center,
                        style: theme.textTheme.bodyMedium,
                      ),
                    ],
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

class _BillsHeader extends StatelessWidget {
  final double topPadding;

  const _BillsHeader({required this.topPadding});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Padding(
      padding: EdgeInsets.only(
        top: topPadding + AppSpacing.sm,
        left: AppSpacing.md,
        right: AppSpacing.md,
        bottom: AppSpacing.md,
      ),
      child: Align(
        alignment: Alignment.centerRight,
        child: Text(
          'فواتير الخدمات',
          style: theme.textTheme.headlineSmall?.copyWith(
            fontWeight: FontWeight.bold,
            color: theme.colorScheme.onSurface,
          ) ?? AppTypography.headlineLarge(color: theme.colorScheme.onSurface),
        ),
      ),
    );
  }
}

class _FloatingUploadButton extends StatelessWidget {
  final VoidCallback onPressed;
  final Color color;

  const _FloatingUploadButton({
    required this.onPressed,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    const navBarHeight = 80.0;
    final bottomNavHeight = navBarHeight + MediaQuery.of(context).padding.bottom;
    return Padding(
      padding: EdgeInsetsDirectional.only(
        start: AppSpacing.md,
        bottom: bottomNavHeight + AppSpacing.sm,
      ),
      child: FloatingActionButton(
        onPressed: onPressed,
        backgroundColor: color,
        foregroundColor: Colors.white,
        elevation: AppElevation.level4,
        tooltip: 'رفع فاتورة جديدة',
        shape: RoundedRectangleBorder(
          borderRadius: AppRadius.largeRadius,
        ),
        child: const Icon(Icons.add_rounded, size: 28),
      ),
    );
  }
}
