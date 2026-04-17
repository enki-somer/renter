import 'dart:ui' as ui;
import 'package:flutter/material.dart';
import 'package:photo_view/photo_view.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:almalakya_mobile/core/design_system/design_system.dart';
import 'package:almalakya_mobile/core/utils/image_url_utils.dart';
import 'package:almalakya_mobile/features/collector/data/models/expense_receipt.dart';
import 'package:almalakya_mobile/core/utils/amount_formatter.dart';
import 'package:intl/intl.dart';

class ExpenseViewerModal extends StatefulWidget {
  final ExpenseReceipt expense;
  final VoidCallback onClose;

  const ExpenseViewerModal({
    super.key,
    required this.expense,
    required this.onClose,
  });

  @override
  State<ExpenseViewerModal> createState() => _ExpenseViewerModalState();
}

class _ExpenseViewerModalState extends State<ExpenseViewerModal> {
  double _zoom = 1.0;
  String? _resolvedUrl;

  bool get _isImage {
    final url = _resolvedUrl ?? widget.expense.receiptFileUrl ?? '';
    return url.toLowerCase().contains('.jpg') ||
        url.toLowerCase().contains('.jpeg') ||
        url.toLowerCase().contains('.png') ||
        url.toLowerCase().contains('.gif') ||
        url.toLowerCase().contains('.webp') ||
        (!url.toLowerCase().contains('.pdf') && url.isNotEmpty);
  }

  @override
  void initState() {
    super.initState();
    _resolveUrl();
  }

  Future<void> _resolveUrl() async {
    final raw = widget.expense.receiptFileUrl;
    if (raw == null || raw.isEmpty) return;
    String? url;
    if (raw.startsWith('http://') || raw.startsWith('https://')) {
      url = raw;
    } else {
      url = ImageUrlUtils.getImageUrl(raw);
    }
    if (mounted) setState(() => _resolvedUrl = url);
  }

  Future<void> _download() async {
    final url = _resolvedUrl ?? widget.expense.receiptFileUrl;
    if (url == null || url.isEmpty) return;
    final uri = Uri.parse(url);
    if (await canLaunchUrl(uri)) {
      await launchUrl(uri, mode: LaunchMode.externalApplication);
    }
  }

  String _formatDate(String? dateStr) {
    if (dateStr == null || dateStr.isEmpty) return '-';
    try {
      final dt = DateTime.tryParse(dateStr);
      if (dt == null) return dateStr;
      return DateFormat('y MMMM d', 'ar').format(dt);
    } catch (_) {
      return dateStr;
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final e = widget.expense;

    return Directionality(
      textDirection: ui.TextDirection.rtl,
      child: GestureDetector(
        onTap: widget.onClose,
        child: Container(
          width: double.infinity,
          height: double.infinity,
          color: theme.brightness == Brightness.dark
              ? DesignColors.darkBackground.withValues(alpha: 0.95)
              : DesignColors.lightNeutral900.withValues(alpha: 0.92),
          child: SafeArea(
            child: Column(
              children: [
                _buildHeader(theme),
                Expanded(
                  child: GestureDetector(
                    onTap: () {},
                    child: Container(
                      color: const Color(0xFF1A1A1A),
                      child: _resolvedUrl == null
                          ? const Center(child: CircularProgressIndicator())
                          : _isImage
                              ? _buildImageContent()
                              : _buildPdfContent(),
                    ),
                  ),
                ),
                _buildMetadata(theme, e),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildHeader(ThemeData theme) {
    return Container(
      padding: const EdgeInsets.symmetric(
        horizontal: AppSpacing.md,
        vertical: AppSpacing.sm,
      ),
      color: theme.colorScheme.surface,
      child: Row(
        children: [
          Text(
            'عرض إيصال المصروف',
            style: theme.textTheme.titleLarge,
          ),
          const Spacer(),
          if (_isImage && _resolvedUrl != null) ...[
            IconButton(
              onPressed: _zoom <= 0.5
                  ? null
                  : () => setState(() => _zoom = (_zoom - 0.25).clamp(0.5, 3.0)),
              icon: const Icon(Icons.zoom_out),
            ),
            IconButton(
              onPressed: _zoom >= 3.0
                  ? null
                  : () => setState(() => _zoom = (_zoom + 0.25).clamp(0.5, 3.0)),
              icon: const Icon(Icons.zoom_in),
            ),
          ],
          IconButton(
            onPressed: _download,
            icon: const Icon(Icons.download),
          ),
          IconButton(
            onPressed: widget.onClose,
            icon: const Icon(Icons.close),
          ),
        ],
      ),
    );
  }

  Widget _buildImageContent() {
    return FutureBuilder<String?>(
      future: Future.value(_resolvedUrl),
      builder: (context, snapshot) {
        final url = snapshot.data;
        if (url == null || url.isEmpty) {
          return const Center(child: Text('لا يوجد رابط'));
        }
        return Center(
          child: PhotoView(
            imageProvider: NetworkImage(url),
            minScale: PhotoViewComputedScale.contained,
            maxScale: PhotoViewComputedScale.covered * 3,
            backgroundDecoration: const BoxDecoration(color: Color(0xFF1A1A1A)),
            loadingBuilder: (_, event) => Center(
              child: CircularProgressIndicator(
                value: event == null
                    ? null
                    : event.cumulativeBytesLoaded / (event.expectedTotalBytes ?? 1),
              ),
            ),
            errorBuilder: (_, __, ___) => Center(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Icon(Icons.error_outline, color: Colors.white70, size: 48),
                  const SizedBox(height: 8),
                  TextButton(
                    onPressed: _download,
                    child: const Text('فتح في المتصفح'),
                  ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }

  Widget _buildPdfContent() {
    return Center(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          const Icon(Icons.picture_as_pdf, size: 64, color: Colors.white54),
          const SizedBox(height: AppSpacing.md),
          Text(
            'ملف PDF',
            style: Theme.of(context).textTheme.titleMedium?.copyWith(
                  color: Colors.white70,
                ),
          ),
          const SizedBox(height: AppSpacing.sm),
          TextButton.icon(
            onPressed: _download,
            icon: const Icon(Icons.open_in_new),
            label: const Text('فتح PDF'),
          ),
        ],
      ),
    );
  }

  String _statusLabel(String status) {
    return switch (status) {
      'approved' => 'موافق عليه',
      'rejected' => 'مرفوض',
      _ => 'قيد المراجعة',
    };
  }

  Widget _buildMetadata(ThemeData theme, ExpenseReceipt e) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(AppSpacing.md),
      color: theme.colorScheme.surface,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        children: [
          Row(
            children: [
              Text(
                '${formatAmount(e.amount)} د.ع',
                style: theme.textTheme.titleLarge?.copyWith(
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              DsStatusBadge(label: _statusLabel(e.status), status: e.status),
            ],
          ),
          const SizedBox(height: AppSpacing.xs),
          Text('التاريخ: ${_formatDate(e.createdAt)}', style: theme.textTheme.bodySmall),
          if (e.reviewedAt != null && e.reviewedAt!.isNotEmpty)
            Text('تمت المراجعة: ${_formatDate(e.reviewedAt)}', style: theme.textTheme.bodySmall),
          if (e.reviewNotes != null && e.reviewNotes!.isNotEmpty) ...[
            const SizedBox(height: AppSpacing.sm),
            Text('ملاحظات المراجعة: ${e.reviewNotes}', style: theme.textTheme.bodySmall),
          ],
        ],
      ),
    );
  }
}

