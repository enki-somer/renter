import 'dart:ui' as ui;
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:almalakya_mobile/core/design_system/design_system.dart';
import 'package:almalakya_mobile/core/utils/image_url_utils.dart';
import 'package:almalakya_mobile/features/collector/data/models/collector_complaint.dart';

/// Modal structured as a flow with 4 stages. Current stage is actively indicated.
class ComplaintDetailModal extends StatefulWidget {
  final CollectorComplaint complaint;
  final VoidCallback onClose;
  final Future<void> Function(String? responseAr)? onResolve;

  const ComplaintDetailModal({
    super.key,
    required this.complaint,
    required this.onClose,
    this.onResolve,
  });

  @override
  State<ComplaintDetailModal> createState() => _ComplaintDetailModalState();
}

class _ComplaintDetailModalState extends State<ComplaintDetailModal>
    with SingleTickerProviderStateMixin {
  List<String> _resolvedUrls = [];
  List<List<String>> _resolvedFollowUpUrls = [];
  bool _loading = true;
  final _responseController = TextEditingController();
  bool _resolving = false;
  late AnimationController _pulseController;
  late PageController _imagePageController;
  int _currentImageIndex = 0;
  int _selectedImageGroup = 0;
  bool _timelineExpanded = false;

  static const _stages = [
    (label: 'تم الإرسال', icon: Icons.send),
    (label: 'قيد المراجعة', icon: Icons.hourglass_empty),
    (label: 'تم الحل', icon: Icons.check_circle_outline),
    (label: 'مغلقة', icon: Icons.check_circle),
  ];

  static const double _carouselViewportFraction = 0.88;
  static const double _carouselAspectRatio = 16 / 9;

  @override
  void initState() {
    super.initState();
    _imagePageController = PageController(
      initialPage: 0,
      viewportFraction: _carouselViewportFraction,
    );
    _resolveUrls();
    _pulseController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1500),
    )..repeat(reverse: true);
  }

  @override
  void dispose() {
    _pulseController.dispose();
    _imagePageController.dispose();
    _responseController.dispose();
    super.dispose();
  }

  String _resolveUrl(String raw) =>
      raw.startsWith('http://') || raw.startsWith('https://')
          ? raw
          : ImageUrlUtils.getImageUrl(raw) ?? raw;

  Future<void> _resolveUrls() async {
    final c = widget.complaint;
    final resolved = c.effectiveImageUrls.map(_resolveUrl).toList();
    final followUpResolved = (c.followUps ?? [])
        .map((fu) => fu.imageUrls.map(_resolveUrl).toList())
        .toList();
    if (mounted) {
      setState(() {
        _resolvedUrls = resolved;
        _resolvedFollowUpUrls = followUpResolved;
        _loading = false;
      });
    }
  }

  int _currentStageIndex() {
    switch (widget.complaint.status) {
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

  String _formatDate(String? s) {
    if (s == null || s.isEmpty) return '-';
    try {
      final dt = DateTime.tryParse(s);
      if (dt == null) return s;
      final local = dt.isUtc ? dt.toLocal() : dt;
      return DateFormat('d MMMM y', 'en').format(local);
    } catch (_) {
      return s;
    }
  }

  String _formatDateWithTime(String? s) {
    if (s == null || s.isEmpty) return '-';
    try {
      final dt = DateTime.tryParse(s);
      if (dt == null) return s;
      final local = dt.isUtc ? dt.toLocal() : dt;
      return DateFormat('d MMMM y، h:mm a', 'ar').format(local);
    } catch (_) {
      return s;
    }
  }

  void _showFullscreenImage(
      {required List<String> urls, int initialIndex = 0}) {
    if (urls.isEmpty) return;
    showDialog<void>(
      context: context,
      barrierColor: Colors.black87,
      builder: (ctx) => Directionality(
        textDirection: ui.TextDirection.rtl,
        child: GestureDetector(
          onTap: () => Navigator.of(ctx).pop(),
          child: Dialog(
            backgroundColor: Colors.transparent,
            insetPadding: EdgeInsets.zero,
            child: Stack(
              fit: StackFit.expand,
              children: [
                PageView.builder(
                  controller: PageController(initialPage: initialIndex),
                  itemCount: urls.length,
                  itemBuilder: (_, i) => InteractiveViewer(
                    minScale: 0.5,
                    maxScale: 4,
                    child: Image.network(
                      urls[i],
                      fit: BoxFit.contain,
                    ),
                  ),
                ),
                Positioned(
                  top: MediaQuery.of(ctx).padding.top + AppSpacing.sm,
                  right: AppSpacing.md,
                  child: IconButton(
                    onPressed: () => Navigator.of(ctx).pop(),
                    icon:
                        const Icon(Icons.close, color: Colors.white, size: 28),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final c = widget.complaint;
    final currentIdx = _currentStageIndex();

    return Directionality(
      textDirection: ui.TextDirection.rtl,
      child: Scaffold(
        backgroundColor: Colors.black87,
        body: GestureDetector(
          onTap: widget.onClose,
          behavior: HitTestBehavior.opaque,
          child: SafeArea(
            child: Column(
              children: [
                _buildHeader(theme),
                Expanded(
                  child: SingleChildScrollView(
                    padding: const EdgeInsets.all(AppSpacing.md),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        _buildFlowStepper(theme, currentIdx),
                        const SizedBox(height: AppSpacing.lg),
                        _buildStageContent(theme, c, currentIdx),
                      ],
                    ),
                  ),
                ),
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
            'تفاصيل الشكوى',
            style: theme.textTheme.titleLarge?.copyWith(
              fontWeight: FontWeight.w600,
            ),
          ),
          const Spacer(),
          IconButton(
            onPressed: widget.onClose,
            icon: const Icon(Icons.close),
          ),
        ],
      ),
    );
  }

  Widget _buildFlowStepper(ThemeData theme, int currentIdx) {
    final isDark = theme.brightness == Brightness.dark;
    final mutedColor =
        isDark ? DesignColors.darkNeutral500 : DesignColors.lightNeutral500;
    final completedColor =
        isDark ? DesignColors.darkSuccess : DesignColors.lightSuccess;
    final accentColor = theme.colorScheme.primary;

    return Container(
      padding: const EdgeInsets.symmetric(
        vertical: AppSpacing.lg,
        horizontal: AppSpacing.md,
      ),
      decoration: BoxDecoration(
        color: theme.colorScheme.surface,
        borderRadius: AppRadius.largeRadius,
        border: Border.all(
          color: theme.dividerColor.withValues(alpha: 0.4),
          width: 1,
        ),
        boxShadow: AppElevation.shadow(2),
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Row(
            children: List.generate(_stages.length * 2 - 1, (i) {
              if (i.isOdd) {
                final prevIdx = i ~/ 2;
                final isCompleted = prevIdx < currentIdx;
                return Expanded(
                  flex: 1,
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 4),
                    child: Container(
                      height: 2,
                      decoration: BoxDecoration(
                        color: (isCompleted ? completedColor : mutedColor)
                            .withValues(alpha: isCompleted ? 0.6 : 0.3),
                        borderRadius: BorderRadius.circular(1),
                      ),
                    ),
                  ),
                );
              }
              final stageIdx = i ~/ 2;
              final stage = _stages[stageIdx];
              final isCompleted = stageIdx < currentIdx;
              final isCurrent = stageIdx == currentIdx;
              final color = isCurrent
                  ? accentColor
                  : isCompleted
                      ? completedColor
                      : mutedColor;

              return Expanded(
                flex: 2,
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    _FlowStepIndicator(
                      icon: stage.icon,
                      isCompleted: isCompleted,
                      isCurrent: isCurrent,
                      color: color,
                      pulseController: _pulseController,
                      enablePulse: isCurrent && stageIdx < _stages.length - 1,
                    ),
                    const SizedBox(height: AppSpacing.sm),
                    Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 2),
                      child: Text(
                        stage.label,
                        textAlign: TextAlign.center,
                        maxLines: 2,
                        softWrap: true,
                        overflow: TextOverflow.visible,
                        style: theme.textTheme.labelSmall?.copyWith(
                          fontWeight:
                              isCurrent ? FontWeight.w700 : FontWeight.w500,
                          color: isCurrent || isCompleted
                              ? theme.colorScheme.onSurface
                              : mutedColor,
                          height: 1.2,
                        ),
                      ),
                    ),
                  ],
                ),
              );
            }),
          ),
        ],
      ),
    );
  }

  Widget _buildStageContent(
      ThemeData theme, CollectorComplaint c, int currentIdx) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        _buildGroupedImageCarousel(theme),
        const SizedBox(height: AppSpacing.lg),
        _buildTimelineSection(theme, c),
        const SizedBox(height: AppSpacing.lg),
        _buildDetailsCard(theme, c),
        if (currentIdx == 1) ...[
          const SizedBox(height: AppSpacing.lg),
          _buildResolveSection(theme, c),
        ] else if (currentIdx == 2) ...[
          const SizedBox(height: AppSpacing.lg),
          _buildAwaitingBanner(theme),
        ] else if (currentIdx == 3) ...[
          const SizedBox(height: AppSpacing.lg),
          _buildClosedBanner(theme),
        ],
      ],
    );
  }

  List<_ImageGroup> _getImageGroups() {
    final groups = <_ImageGroup>[];
    if (_resolvedUrls.isNotEmpty) {
      groups.add(_ImageGroup(label: 'الصور الأصلية', urls: _resolvedUrls));
    }
    for (var i = 0; i < _resolvedFollowUpUrls.length; i++) {
      final urls = _resolvedFollowUpUrls[i];
      if (urls.isNotEmpty) {
        groups.add(_ImageGroup(label: 'إعادة فتح #${i + 1}', urls: urls));
      }
    }
    return groups;
  }

  Widget _buildGroupedImageCarousel(ThemeData theme) {
    final groups = _getImageGroups();
    if (groups.isEmpty && !_loading) {
      return Container(
        decoration: BoxDecoration(
          color: theme.colorScheme.surfaceContainerHighest,
          borderRadius: AppRadius.mediumRadius,
          boxShadow: AppElevation.shadow(1),
        ),
        clipBehavior: Clip.antiAlias,
        child: AspectRatio(
          aspectRatio: _carouselAspectRatio,
          child: _ImagePlaceholder(
            icon: Icons.image_not_supported_outlined,
            label: 'لا توجد صورة',
            theme: theme,
          ),
        ),
      );
    }
    if (_loading) {
      return Container(
        decoration: BoxDecoration(
          color: theme.colorScheme.surfaceContainerHighest,
          borderRadius: AppRadius.largeRadius,
          boxShadow: AppElevation.shadow(2),
        ),
        clipBehavior: Clip.antiAlias,
        child: const AspectRatio(
          aspectRatio: 4 / 3,
          child: Center(child: CircularProgressIndicator()),
        ),
      );
    }
    final selectedGroup = _selectedImageGroup.clamp(0, groups.length - 1);
    final currentUrls = groups[selectedGroup].urls;
    final hasMultipleGroups = groups.length > 1;

    return Container(
      decoration: BoxDecoration(
        color: theme.colorScheme.surface,
        borderRadius: AppRadius.mediumRadius,
        border: Border.all(
          color: theme.dividerColor.withValues(alpha: 0.4),
          width: 1,
        ),
        boxShadow: AppElevation.shadow(1),
      ),
      clipBehavior: Clip.antiAlias,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (hasMultipleGroups) ...[
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(
                horizontal: AppSpacing.sm,
                vertical: AppSpacing.xs,
              ),
              child: Row(
                children: List.generate(
                  groups.length,
                  (i) => Padding(
                    padding: const EdgeInsets.only(left: AppSpacing.sm),
                    child: FilterChip(
                      label: Text(groups[i].label),
                      selected: i == _selectedImageGroup,
                      onSelected: (_) {
                        final old = _imagePageController;
                        _imagePageController = PageController(
                          initialPage: 0,
                          viewportFraction: _carouselViewportFraction,
                        );
                        setState(() {
                          _selectedImageGroup = i;
                          _currentImageIndex = 0;
                        });
                        WidgetsBinding.instance.addPostFrameCallback((_) {
                          old.dispose();
                        });
                      },
                    ),
                  ),
                ),
              ),
            ),
          ],
          GestureDetector(
            onTap: () => _showFullscreenImage(
              urls: currentUrls,
              initialIndex: _currentImageIndex.clamp(0, currentUrls.length - 1),
            ),
            child: AspectRatio(
              aspectRatio: _carouselAspectRatio,
              child: Stack(
                children: [
                  PageView.builder(
                    key: ValueKey<int>(_selectedImageGroup),
                    controller: _imagePageController,
                    onPageChanged: (i) =>
                        setState(() => _currentImageIndex = i),
                    itemCount: currentUrls.length,
                    itemBuilder: (_, i) => Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 4),
                      child: ClipRRect(
                        borderRadius: AppRadius.mediumRadius,
                        child: Image.network(
                          currentUrls[i],
                          fit: BoxFit.cover,
                          loadingBuilder: (_, child, progress) =>
                              progress == null
                                  ? child
                                  : const Center(
                                      child: CircularProgressIndicator()),
                          errorBuilder: (_, __, ___) => _ImagePlaceholder(
                            icon: Icons.broken_image_outlined,
                            label: 'لا يمكن تحميل الصورة',
                            theme: theme,
                          ),
                        ),
                      ),
                    ),
                  ),
                  if (currentUrls.length > 1) ...[
                    Positioned(
                      top: 0,
                      bottom: 0,
                      right: 0,
                      width: 32,
                      child: IgnorePointer(
                        child: Container(
                          decoration: BoxDecoration(
                            gradient: LinearGradient(
                              begin: Alignment.centerRight,
                              end: Alignment.centerLeft,
                              colors: [
                                Colors.black.withValues(alpha: 0.4),
                                Colors.transparent,
                              ],
                            ),
                          ),
                        ),
                      ),
                    ),
                    Positioned(
                      top: 0,
                      bottom: 0,
                      left: 0,
                      width: 32,
                      child: IgnorePointer(
                        child: Container(
                          decoration: BoxDecoration(
                            gradient: LinearGradient(
                              begin: Alignment.centerLeft,
                              end: Alignment.centerRight,
                              colors: [
                                Colors.black.withValues(alpha: 0.4),
                                Colors.transparent,
                              ],
                            ),
                          ),
                        ),
                      ),
                    ),
                  ],
                  if (currentUrls.length > 1)
                    Positioned(
                      bottom: AppSpacing.xs,
                      left: 0,
                      right: 0,
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: List.generate(
                          currentUrls.length,
                          (i) => Container(
                            margin: const EdgeInsets.symmetric(horizontal: 2),
                            width: 6,
                            height: 6,
                            decoration: BoxDecoration(
                              shape: BoxShape.circle,
                              color: i == _currentImageIndex
                                  ? theme.colorScheme.primary
                                  : theme.colorScheme.onSurfaceVariant
                                      .withValues(alpha: 0.4),
                            ),
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildTimelineSection(ThemeData theme, CollectorComplaint c) {
    final isDark = theme.brightness == Brightness.dark;
    final lineColor = isDark
        ? DesignColors.darkNeutral500.withValues(alpha: 0.4)
        : DesignColors.lightNeutral500.withValues(alpha: 0.4);
    final items = <_TimelineItem>[];

    items.add(_TimelineItem(
      label: 'تم الإرسال',
      date: _formatDateWithTime(c.createdAt),
      icon: Icons.send,
      child: _buildNoteCard(
        theme,
        title: 'وصف المستأجر',
        content: c.descriptionAr,
        isAdmin: false,
      ),
    ));

    final followUps = c.followUps ?? [];
    for (var i = 0; i < followUps.length; i++) {
      final fu = followUps[i];
      if (fu.previousResponseAr != null && fu.previousResponseAr!.isNotEmpty) {
        items.add(_TimelineItem(
          label: 'إجراء المحصل / تم الحل',
          date: _formatDateWithTime(fu.createdAt),
          icon: Icons.check_circle_outline,
          child: _buildNoteCard(
            theme,
            title: 'رد المحصل / الإدارة',
            content: fu.previousResponseAr!,
            isAdmin: true,
          ),
        ));
      }
      final hasReopenContent = (fu.notesAr != null && fu.notesAr!.isNotEmpty) ||
          (fu.adminNotesAr != null && fu.adminNotesAr!.isNotEmpty) ||
          fu.imageUrls.isNotEmpty;
      items.add(_TimelineItem(
        label: 'إعادة فتح #${i + 1}',
        date: _formatDateWithTime(fu.createdAt),
        icon: Icons.replay,
        child: hasReopenContent
            ? Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                mainAxisSize: MainAxisSize.min,
                children: [
                  if (fu.notesAr != null && fu.notesAr!.isNotEmpty)
                    Padding(
                      padding: const EdgeInsets.only(bottom: AppSpacing.sm),
                      child: _buildNoteCard(
                        theme,
                        title: 'ملاحظات المستأجر',
                        content: fu.notesAr!,
                        isAdmin: false,
                      ),
                    ),
                  if (fu.adminNotesAr != null && fu.adminNotesAr!.isNotEmpty)
                    Padding(
                      padding: const EdgeInsets.only(bottom: AppSpacing.sm),
                      child: _buildNoteCard(
                        theme,
                        title: 'إجراء المحصل/الإدارة',
                        content: fu.adminNotesAr!,
                        isAdmin: true,
                      ),
                    ),
                ],
              )
            : null,
      ));
    }

    if (c.responseAr != null && c.responseAr!.isNotEmpty) {
      items.add(_TimelineItem(
        label: 'إجراء المحصل / تم الحل',
        date: _formatDateWithTime(c.updatedAt),
        icon: Icons.check_circle_outline,
        child: _buildNoteCard(
          theme,
          title: 'رد المحصل / الإدارة',
          content: c.responseAr!,
          isAdmin: true,
        ),
      ));
    }

    if (c.status == 'closed' && c.tenantApprovedAt != null) {
      items.add(_TimelineItem(
        label: 'مغلقة',
        date: _formatDateWithTime(c.tenantApprovedAt),
        icon: Icons.check_circle,
        child: Padding(
          padding: const EdgeInsets.all(AppSpacing.sm),
          child: Text(
            'أكد المستأجر أن الشكوى تم حلها بنجاح',
            style: theme.textTheme.bodyMedium?.copyWith(
              color: theme.brightness == Brightness.dark
                  ? DesignColors.darkSuccess
                  : DesignColors.lightSuccess,
            ),
          ),
        ),
      ));
    }

    if (items.isEmpty) return const SizedBox.shrink();

    final timelineContent = Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        const SizedBox(height: AppSpacing.sm),
        ...items.asMap().entries.map((e) {
            final idx = e.key;
            final item = e.value;
            final isLast = idx == items.length - 1;
            return Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Container(
                      width: 32,
                      height: 32,
                      decoration: BoxDecoration(
                        color:
                            theme.colorScheme.primary.withValues(alpha: 0.15),
                        shape: BoxShape.circle,
                        border: Border.all(
                          color: theme.colorScheme.primary
                              .withValues(alpha: 0.5),
                        ),
                      ),
                      child: Icon(
                        item.icon,
                        size: 18,
                        color: theme.colorScheme.primary,
                      ),
                    ),
                    if (!isLast)
                      Container(
                        width: 2,
                        height: 40,
                        margin: const EdgeInsets.symmetric(vertical: 4),
                        decoration: BoxDecoration(
                          color: lineColor,
                          borderRadius: BorderRadius.circular(1),
                        ),
                      ),
                  ],
                ),
                const SizedBox(width: AppSpacing.md),
                Expanded(
                  child: Padding(
                    padding: const EdgeInsets.only(bottom: AppSpacing.lg),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text(
                          item.label,
                          style: theme.textTheme.labelLarge?.copyWith(
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                        const SizedBox(height: AppSpacing.xs),
                        Text(
                          item.date,
                          style: theme.textTheme.bodySmall?.copyWith(
                            color: theme.colorScheme.onSurfaceVariant,
                          ),
                          softWrap: true,
                          overflow: TextOverflow.visible,
                        ),
                        if (item.child != null) ...[
                          const SizedBox(height: AppSpacing.sm),
                          item.child!,
                        ],
                      ],
                    ),
                  ),
                ),
              ],
            );
          }),
      ],
    );

    return Container(
      decoration: BoxDecoration(
        color: theme.colorScheme.surface,
        borderRadius: AppRadius.largeRadius,
        border: Border.all(
          color: theme.dividerColor.withValues(alpha: 0.4),
          width: 1,
        ),
        boxShadow: AppElevation.shadow(1),
      ),
      clipBehavior: Clip.antiAlias,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        children: [
          Material(
            color: Colors.transparent,
            child: InkWell(
              onTap: () => setState(() => _timelineExpanded = !_timelineExpanded),
              borderRadius: AppRadius.largeRadius,
              child: Padding(
                padding: const EdgeInsets.symmetric(
                  horizontal: AppSpacing.md,
                  vertical: AppSpacing.lg,
                ),
                child: Row(
                  children: [
                    Expanded(
                      child: Text(
                        'سير الشكوى',
                        style: theme.textTheme.titleMedium?.copyWith(
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ),
                    Text(
                      items.length == 1 ? 'خطوة واحدة' : '${items.length} خطوات',
                      style: theme.textTheme.bodySmall?.copyWith(
                        color: theme.colorScheme.onSurfaceVariant,
                      ),
                    ),
                    const SizedBox(width: AppSpacing.sm),
                    AnimatedRotation(
                      turns: _timelineExpanded ? 0.5 : 0,
                      duration: AppMotion.normal,
                      curve: AppMotion.emphasized,
                      child: Icon(
                        Icons.keyboard_arrow_down,
                        color: theme.colorScheme.onSurfaceVariant,
                        size: 24,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
          AnimatedCrossFade(
            firstChild: const SizedBox.shrink(),
            secondChild: Padding(
              padding: const EdgeInsets.fromLTRB(
                AppSpacing.md,
                0,
                AppSpacing.md,
                AppSpacing.md,
              ),
              child: timelineContent,
            ),
            crossFadeState: _timelineExpanded
                ? CrossFadeState.showSecond
                : CrossFadeState.showFirst,
            duration: AppMotion.normal,
            sizeCurve: AppMotion.emphasized,
          ),
        ],
      ),
    );
  }

  Widget _buildNoteCard(
    ThemeData theme, {
    required String title,
    required String content,
    required bool isAdmin,
  }) {
    final bgColor = isAdmin
        ? theme.colorScheme.primary.withValues(alpha: 0.08)
        : theme.colorScheme.surfaceContainerHighest;
    final borderColor = isAdmin
        ? theme.colorScheme.primary.withValues(alpha: 0.2)
        : theme.dividerColor.withValues(alpha: 0.4);
    return ConstrainedBox(
      constraints: const BoxConstraints(
        maxWidth: 280,
        minWidth: 120,
      ),
      child: Container(
        width: double.infinity,
        padding: const EdgeInsets.all(AppSpacing.sm),
        decoration: BoxDecoration(
          color: bgColor,
          borderRadius: AppRadius.smallRadius,
          border: Border.all(color: borderColor, width: 1),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              title,
              style: theme.textTheme.labelMedium?.copyWith(
                fontWeight: FontWeight.w600,
                color: isAdmin ? theme.colorScheme.primary : null,
              ),
              overflow: TextOverflow.ellipsis,
              maxLines: 1,
            ),
            const SizedBox(height: AppSpacing.xs),
            Text(
              content,
              style: theme.textTheme.bodySmall,
              softWrap: true,
              overflow: TextOverflow.visible,
              maxLines: null,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildDetailsCard(ThemeData theme, CollectorComplaint c) {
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
          if (c.reopenedCount > 0)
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
                style: AppTypography.caption(color: const Color(0xFFF59E0B)),
              ),
            ),
          if (c.reopenedCount > 0) const SizedBox(height: AppSpacing.sm),
          const SizedBox(height: AppSpacing.lg),
          _DetailRow(
              icon: Icons.person_outline,
              label: 'المستأجر',
              value: c.tenantName),
          const SizedBox(height: AppSpacing.sm),
          _DetailRow(
              icon: Icons.apartment_outlined,
              label: 'المبنى',
              value: c.buildingName),
          const SizedBox(height: AppSpacing.sm),
          _DetailRow(
              icon: Icons.door_front_door_outlined,
              label: 'الوحدة',
              value: c.unitNumber),
          const SizedBox(height: AppSpacing.sm),
          _DetailRow(
            icon: Icons.calendar_today_outlined,
            label: 'التاريخ',
            value: _formatDate(c.createdAt),
          ),
        ],
      ),
    );
  }

  Widget _buildResolveSection(ThemeData theme, CollectorComplaint c) {
    return Container(
      padding: const EdgeInsets.all(AppSpacing.md),
      decoration: BoxDecoration(
        color: theme.colorScheme.surface,
        borderRadius: AppRadius.largeRadius,
        border: Border.all(
          color: theme.dividerColor.withValues(alpha: 0.4),
          width: 1,
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            'المرحلة الحالية: قيد المراجعة',
            style: theme.textTheme.titleSmall?.copyWith(
              fontWeight: FontWeight.w600,
              color: theme.colorScheme.primary,
            ),
          ),
          const SizedBox(height: AppSpacing.md),
          TextField(
            controller: _responseController,
            maxLines: 3,
            decoration: const InputDecoration(
              labelText: 'رد / تعليق (اختياري)',
              border: OutlineInputBorder(),
              alignLabelWithHint: true,
            ),
          ),
          const SizedBox(height: AppSpacing.md),
          PrimaryButton(
            label: 'تم حل المشكلة',
            onPressed: _resolving
                ? null
                : () async {
                    if (widget.onResolve == null) return;
                    setState(() => _resolving = true);
                    try {
                      await widget.onResolve!(
                        _responseController.text.trim().isEmpty
                            ? null
                            : _responseController.text.trim(),
                      );
                      if (mounted) setState(() => _resolving = false);
                    } catch (_) {
                      if (mounted) setState(() => _resolving = false);
                    }
                  },
            leading: _resolving
                ? const SizedBox(
                    width: 20,
                    height: 20,
                    child: CircularProgressIndicator(strokeWidth: 2),
                  )
                : const Icon(Icons.check_circle_outline, size: 20),
          ),
        ],
      ),
    );
  }

  Widget _buildAwaitingBanner(ThemeData theme) {
    return Container(
      padding: const EdgeInsets.all(AppSpacing.md),
      decoration: BoxDecoration(
        color: const Color(0xFF0EA5E9).withValues(alpha: 0.15),
        borderRadius: AppRadius.largeRadius,
        border: Border.all(
          color: const Color(0xFF0EA5E9).withValues(alpha: 0.4),
          width: 1,
        ),
      ),
      child: Row(
        children: [
          const Icon(Icons.hourglass_empty, color: Color(0xFF0EA5E9), size: 24),
          const SizedBox(width: AppSpacing.sm),
          Expanded(
            child: Text(
              'المرحلة الحالية: بانتظار موافقة المستأجر',
              style: theme.textTheme.bodyMedium?.copyWith(
                color: const Color(0xFF0EA5E9),
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildClosedBanner(ThemeData theme) {
    return Container(
      padding: const EdgeInsets.all(AppSpacing.md),
      decoration: BoxDecoration(
        color: const Color(0xFF10B981).withValues(alpha: 0.15),
        borderRadius: AppRadius.largeRadius,
        border: Border.all(
          color: const Color(0xFF10B981).withValues(alpha: 0.4),
          width: 1,
        ),
      ),
      child: Row(
        children: [
          const Icon(Icons.check_circle, color: Color(0xFF10B981), size: 24),
          const SizedBox(width: AppSpacing.sm),
          Expanded(
            child: Text(
              'المرحلة النهائية: أغلق المستأجر الشكوى بنجاح',
              style: theme.textTheme.bodyMedium?.copyWith(
                color: const Color(0xFF10B981),
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _FlowStepIndicator extends StatelessWidget {
  const _FlowStepIndicator({
    required this.icon,
    required this.isCompleted,
    required this.isCurrent,
    required this.color,
    required this.pulseController,
    this.enablePulse = true,
  });

  final IconData icon;
  final bool isCompleted;
  final bool isCurrent;
  final Color color;
  final AnimationController pulseController;
  final bool enablePulse;

  @override
  Widget build(BuildContext context) {
    final size = isCurrent ? 44.0 : 36.0;
    final child = Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.15),
        shape: BoxShape.circle,
        border: Border.all(
          color: color.withValues(alpha: 0.5),
          width: isCurrent ? 2.5 : 1,
        ),
        boxShadow: isCurrent
            ? [
                BoxShadow(
                  color: color.withValues(alpha: 0.4),
                  blurRadius: 8,
                  spreadRadius: 1,
                ),
              ]
            : null,
      ),
      child: Icon(
        isCompleted ? Icons.check : icon,
        size: isCurrent ? 22 : 18,
        color: color,
      ),
    );

    if (isCurrent && enablePulse) {
      return AnimatedBuilder(
        animation: pulseController,
        builder: (_, child) {
          final scale = 0.92 + (pulseController.value * 0.08);
          return Transform.scale(scale: scale, child: child);
        },
        child: child,
      );
    }
    return child;
  }
}

class _ImagePlaceholder extends StatelessWidget {
  const _ImagePlaceholder({
    required this.icon,
    required this.label,
    required this.theme,
  });

  final IconData icon;
  final String label;
  final ThemeData theme;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 48, color: theme.colorScheme.onSurfaceVariant),
          const SizedBox(height: AppSpacing.sm),
          Text(label, style: theme.textTheme.bodySmall),
        ],
      ),
    );
  }
}

class _DetailRow extends StatelessWidget {
  const _DetailRow({
    required this.icon,
    required this.label,
    required this.value,
  });

  final IconData icon;
  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Icon(icon, size: 20, color: theme.colorScheme.primary),
        const SizedBox(width: AppSpacing.sm),
        SizedBox(
          width: 80,
          child: Text(
            label,
            style: theme.textTheme.bodySmall?.copyWith(
              color: theme.colorScheme.onSurfaceVariant,
            ),
          ),
        ),
        Expanded(
          child: Text(
            value.isNotEmpty ? value : '-',
            style: theme.textTheme.bodyMedium,
          ),
        ),
      ],
    );
  }
}

class _ImageGroup {
  const _ImageGroup({required this.label, required this.urls});
  final String label;
  final List<String> urls;
}

class _TimelineItem {
  const _TimelineItem({
    required this.label,
    required this.date,
    required this.icon,
    this.child,
  });
  final String label;
  final String date;
  final IconData icon;
  final Widget? child;
}
