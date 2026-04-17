import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'dart:ui' as ui show TextDirection;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:cached_network_image/cached_network_image.dart';
import 'package:intl/intl.dart';
import 'package:almalakya_mobile/core/utils/mobile_ui_utils.dart';
import 'package:almalakya_mobile/core/utils/date_formatter.dart';
import 'package:almalakya_mobile/core/utils/image_url_utils.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_colors.dart';
import 'package:almalakya_mobile/features/tenant/data/models/complaint.dart';
import 'package:almalakya_mobile/features/tenant/presentation/providers/tenant_providers.dart';
import 'package:almalakya_mobile/shared/widgets/image_viewer.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/reopen_complaint_modal.dart';

class ComplaintDetailScreen extends ConsumerStatefulWidget {
  final Complaint complaint;
  final bool isOwnerView;
  final String? ownerBuildingName;
  final String? ownerUnitLabel;
  final String? ownerTenantName;

  const ComplaintDetailScreen({
    super.key,
    required this.complaint,
    this.isOwnerView = false,
    this.ownerBuildingName,
    this.ownerUnitLabel,
    this.ownerTenantName,
  });

  @override
  ConsumerState<ComplaintDetailScreen> createState() =>
      _ComplaintDetailScreenState();
}

class _ComplaintDetailScreenState extends ConsumerState<ComplaintDetailScreen> {

  Map<String, dynamic> _getStatusConfig() {
    switch (widget.complaint.status) {
      case 'pending':
      case 'in_progress':
        return {
          'label': 'قيد المراجعة',
          'color': AppColors.teal,
          'icon': Icons.access_time,
        };
      case 'resolved':
        return {
          'label': widget.isOwnerView
              ? 'بانتظار موافقة المستأجر'
              : 'بانتظار موافقتك',
          'color': AppColors.info,
          'icon': Icons.mark_chat_read,
        };
      case 'closed':
        return {
          'label': 'مغلقة',
          'color': AppColors.success,
          'icon': Icons.verified,
        };
      default:
        return {
          'label': 'قيد المراجعة',
          'color': AppColors.teal,
          'icon': Icons.access_time,
        };
    }
  }

  int _getActiveStepIndex() {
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

  @override
  Widget build(BuildContext context) {
    final complaint = widget.complaint;
    final statusConfig = _getStatusConfig();
    final safeArea = MobileUIUtils.getSafeAreaPadding(
      context,
      top: true,
      bottom: true,
    );
    final statusColor = statusConfig['color'] as Color;

    return Scaffold(
      backgroundColor: AppColors.background(context),
      body: Directionality(
        textDirection: ui.TextDirection.rtl,
        child: SafeArea(
          child: Column(
            children: [
              // Compact header
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                child: Row(
                  children: [
                    IconButton(
                      icon: Icon(Icons.arrow_back, color: AppColors.text(context)),
                      onPressed: () {
                        HapticFeedback.mediumImpact();
                        Navigator.of(context).pop();
                      },
                    ),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            DateFormatter.getReferenceNumber(complaint.id),
                            style: TextStyle(
                              fontSize: 14,
                              fontFamily: 'monospace',
                              fontWeight: FontWeight.w600,
                              color: AppColors.text(context),
                            ),
                          ),
                          if (widget.isOwnerView &&
                              (widget.ownerBuildingName != null ||
                                  widget.ownerUnitLabel != null ||
                                  widget.ownerTenantName != null)) ...[
                            const SizedBox(height: 6),
                            Text(
                              [
                                if (widget.ownerBuildingName != null &&
                                    widget.ownerBuildingName!.trim().isNotEmpty)
                                  widget.ownerBuildingName!.trim(),
                                if (widget.ownerUnitLabel != null &&
                                    widget.ownerUnitLabel!.trim().isNotEmpty)
                                  widget.ownerUnitLabel!.trim(),
                                if (widget.ownerTenantName != null &&
                                    widget.ownerTenantName!.trim().isNotEmpty)
                                  widget.ownerTenantName!.trim(),
                              ].join(' · '),
                              style: TextStyle(
                                fontSize: 12,
                                color: AppColors.gray,
                                height: 1.3,
                              ),
                              maxLines: 2,
                              overflow: TextOverflow.ellipsis,
                            ),
                          ],
                          const SizedBox(height: 4),
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 10,
                              vertical: 4,
                            ),
                            decoration: BoxDecoration(
                              color: statusColor.withOpacity(0.15),
                              borderRadius: BorderRadius.circular(
                                MobileUIUtils.getBorderRadius('md'),
                              ),
                            ),
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Icon(
                                  statusConfig['icon'] as IconData,
                                  size: 14,
                                  color: statusColor,
                                ),
                                const SizedBox(width: 6),
                                Text(
                                  statusConfig['label'] as String,
                                  style: TextStyle(
                                    fontSize: 12,
                                    fontWeight: FontWeight.w600,
                                    color: statusColor,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                    if (complaint.reopenedCount > 0)
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 8,
                          vertical: 4,
                        ),
                        decoration: BoxDecoration(
                          color: AppColors.teal.withOpacity(0.15),
                          borderRadius: BorderRadius.circular(
                            MobileUIUtils.getBorderRadius('sm'),
                          ),
                        ),
                        child: Text(
                          'أُعيد ${complaint.reopenedCount}',
                          style: TextStyle(
                            fontSize: 11,
                            color: AppColors.teal,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      ),
                  ],
                ),
              ),
              // Flow stepper
              _FlowStepper(
                activeStepIndex: _getActiveStepIndex(),
                statusColor: statusColor,
              ),
              const SizedBox(height: 12),
              // Entire content under accordion
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      _ComplaintTimelineContent(
                        complaint: complaint,
                      ),
                      if (complaint.status == 'resolved' && !widget.isOwnerView) ...[
                        const SizedBox(height: 16),
                        _TenantApprovalSection(
                          complaint: complaint,
                          onApprove: () async {
                            await ref
                                .read(approveComplaintProvider(complaint.id).future);
                            ref.invalidate(complaintsProvider);
                            if (mounted) {
                              ScaffoldMessenger.of(context).showSnackBar(
                                SnackBar(
                                  content: const Text('تم إغلاق الشكوى بنجاح'),
                                  backgroundColor: AppColors.success,
                                ),
                              );
                              Navigator.of(context).pop();
                            }
                          },
                          onReopen: () {
                            showModalBottomSheet<void>(
                              context: context,
                              isScrollControlled: true,
                              useSafeArea: true,
                              builder: (ctx) => Padding(
                                padding: EdgeInsets.only(
                                  bottom: MediaQuery.of(ctx).viewInsets.bottom,
                                ),
                                child: ReopenComplaintModal(
                                  complaint: complaint,
                                  onSuccess: () {
                                    if (mounted) {
                                      Navigator.of(context).pop();
                                    }
                                  },
                                ),
                              ),
                            );
                          },
                        ),
                      ],
                      SizedBox(height: safeArea.bottom + 16),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _FlowStepper extends StatefulWidget {
  final int activeStepIndex;
  final Color statusColor;

  const _FlowStepper({
    required this.activeStepIndex,
    required this.statusColor,
  });

  @override
  State<_FlowStepper> createState() => _FlowStepperState();
}

class _FlowStepperState extends State<_FlowStepper>
    with SingleTickerProviderStateMixin {
  static const _steps = [
    ('إنشاء', Icons.add_circle_outline),
    ('مراجعة', Icons.rate_review_outlined),
    ('حل', Icons.check_circle_outline),
    ('إغلاق', Icons.verified_outlined),
  ];

  late final AnimationController _pulseController;
  late final Animation<double> _pulseAnimation;

  @override
  void initState() {
    super.initState();
    _pulseController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1200),
    )..repeat(reverse: true);
    _pulseAnimation = Tween<double>(begin: 0.4, end: 0.9).animate(
      CurvedAnimation(parent: _pulseController, curve: Curves.easeInOut),
    );
  }

  @override
  void dispose() {
    _pulseController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final activeStepIndex = widget.activeStepIndex;
    final statusColor = widget.statusColor;
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16),
      child: Row(
        children: List.generate(_steps.length * 2 - 1, (i) {
          if (i.isOdd) {
            final stepIdx = i ~/ 2;
            final isCompleted = stepIdx < activeStepIndex;
            return Expanded(
              child: Container(
                height: 2,
                margin: const EdgeInsets.symmetric(horizontal: 2),
                decoration: BoxDecoration(
                  color: isCompleted ? AppColors.success : AppColors.grayLight,
                  borderRadius: BorderRadius.circular(1),
                ),
              ),
            );
          }
          final stepIdx = i ~/ 2;
          final stepData = _steps[stepIdx];
          final label = stepData.$1;
          final icon = stepData.$2;
          final isCompleted = stepIdx < activeStepIndex;
          final isActive = stepIdx == activeStepIndex;
          final color = isCompleted
              ? AppColors.success
              : isActive
                  ? statusColor
                  : AppColors.grayLight;

          return Expanded(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                AnimatedBuilder(
                  animation: _pulseAnimation,
                  builder: (context, _) {
                    if (!isActive) {
                      return Container(
                        width: 28,
                        height: 28,
                        decoration: BoxDecoration(
                          color: color.withOpacity(0.2),
                          shape: BoxShape.circle,
                          border: Border.all(color: color, width: 1.5),
                        ),
                        child: Icon(icon, size: 14, color: color),
                      );
                    }
                    final opacity = _pulseAnimation.value;
                    return Container(
                      width: 28,
                      height: 28,
                      decoration: BoxDecoration(
                        color: color.withOpacity(opacity * 0.3),
                        shape: BoxShape.circle,
                        border: Border.all(
                          color: color.withOpacity(0.5 + opacity * 0.3),
                          width: 1.5,
                        ),
                        boxShadow: [
                          BoxShadow(
                            color: color.withOpacity(opacity * 0.4),
                            blurRadius: 6,
                            spreadRadius: 1,
                          ),
                        ],
                      ),
                      child: Icon(icon, size: 14, color: color),
                    );
                  },
                ),
                const SizedBox(height: 4),
                Text(
                  label,
                  style: TextStyle(
                    fontSize: 10,
                    fontWeight: isActive ? FontWeight.w600 : FontWeight.w400,
                    color: color,
                  ),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  textAlign: TextAlign.center,
                ),
              ],
            ),
          );
        }),
      ),
    );
  }
}

class _ImageCarousel extends StatelessWidget {
  final List<String> imageUrls;
  final String description;

  const _ImageCarousel({
    required this.imageUrls,
    required this.description,
  });

  @override
  Widget build(BuildContext context) {
    if (imageUrls.isEmpty) {
      return Container(
        height: 180,
        margin: const EdgeInsets.symmetric(horizontal: 16),
        decoration: BoxDecoration(
          color: AppColors.grayLight.withOpacity(0.2),
          borderRadius: BorderRadius.circular(
            MobileUIUtils.getBorderRadius('lg'),
          ),
        ),
        child: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(Icons.image_not_supported_outlined,
                  size: 40, color: AppColors.gray),
              const SizedBox(height: 8),
              Text(
                'لا توجد صور',
                style: TextStyle(fontSize: 14, color: AppColors.gray),
              ),
            ],
          ),
        ),
      );
    }

    return SizedBox(
      height: 200,
      child: Stack(
        children: [
          PageView.builder(
            controller: PageController(viewportFraction: 0.88),
            itemCount: imageUrls.length,
            itemBuilder: (context, index) {
              final url = imageUrls[index];
              return Padding(
                padding: const EdgeInsets.symmetric(horizontal: 6),
                child: GestureDetector(
                  onTap: () {
                    HapticFeedback.mediumImpact();
                    Navigator.of(context).push(
                      MaterialPageRoute<void>(
                        builder: (context) => ImageViewer(
                          imageUrl: url,
                          alt: description,
                          onClose: () => Navigator.of(context).pop(),
                        ),
                      ),
                    );
                  },
                  child: FutureBuilder<Map<String, String>>(
                    future: ImageUrlUtils.getImageHeaders(),
                    builder: (context, snapshot) {
                      final headers = snapshot.data ?? <String, String>{};
                      return ClipRRect(
                        borderRadius: BorderRadius.circular(
                          MobileUIUtils.getBorderRadius('lg'),
                        ),
                        child: CachedNetworkImage(
                          imageUrl: url,
                          httpHeaders: headers,
                          fit: BoxFit.cover,
                          width: double.infinity,
                          placeholder: (context, u) => Container(
                            color: AppColors.grayLight.withOpacity(0.3),
                            child: const Center(child: CircularProgressIndicator()),
                          ),
                          errorWidget: (context, u, e) => Container(
                            color: AppColors.grayLight.withOpacity(0.3),
                            child: Center(
                              child: Icon(Icons.error_outline, color: AppColors.gray),
                            ),
                          ),
                        ),
                      );
                    },
                  ),
                ),
              );
            },
          ),
          // Edge fade overlays for peek effect
          Positioned(
            left: 0,
            top: 0,
            bottom: 0,
            child: IgnorePointer(
              child: Container(
                width: 20,
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.centerLeft,
                    end: Alignment.centerRight,
                    colors: [
                      AppColors.background(context),
                      AppColors.background(context).withOpacity(0),
                    ],
                  ),
                ),
              ),
            ),
          ),
          Positioned(
            right: 0,
            top: 0,
            bottom: 0,
            child: IgnorePointer(
              child: Container(
                width: 20,
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.centerRight,
                    end: Alignment.centerLeft,
                    colors: [
                      AppColors.background(context),
                      AppColors.background(context).withOpacity(0),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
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

String _formatDateWithTime(String? dateStr) {
  if (dateStr == null || dateStr.isEmpty) return '-';
  try {
    final dt = DateTime.tryParse(dateStr);
    if (dt == null) return dateStr;
    final local = dt.isUtc ? dt.toLocal() : dt;
    return DateFormat('d MMMM y، h:mm a', 'ar').format(local);
  } catch (_) {
    return dateStr;
  }
}

class _ComplaintTimelineContent extends StatefulWidget {
  final Complaint complaint;

  const _ComplaintTimelineContent({required this.complaint});

  @override
  State<_ComplaintTimelineContent> createState() =>
      _ComplaintTimelineContentState();
}

class _ComplaintTimelineContentState extends State<_ComplaintTimelineContent> {
  bool _timelineExpanded = false;
  int _selectedImageGroup = 0;

  List<String> _resolveImageUrls(List<String>? urls) {
    if (urls == null || urls.isEmpty) return [];
    return urls
        .map((u) => ImageUrlUtils.getImageUrl(u))
        .whereType<String>()
        .toList();
  }

  List<_ImageGroup> _getImageGroups() {
    final groups = <_ImageGroup>[];
    final originalImages = _resolveImageUrls(
      widget.complaint.imageUrls ??
          (widget.complaint.imageUrl != null ? [widget.complaint.imageUrl!] : null),
    );
    if (originalImages.isNotEmpty) {
      groups.add(_ImageGroup(label: 'الصور الأصلية', urls: originalImages));
    }
    final followUps = widget.complaint.followUps ?? [];
    for (var i = 0; i < followUps.length; i++) {
      final fuImages = _resolveImageUrls(followUps[i].imageUrls);
      if (fuImages.isNotEmpty) {
        groups.add(_ImageGroup(label: 'إعادة فتح #${i + 1}', urls: fuImages));
      }
    }
    return groups;
  }

  Widget _buildNoteCard({
    required String title,
    required String content,
    required bool isAdmin,
  }) {
    final bgColor = isAdmin
        ? AppColors.info.withOpacity(0.08)
        : AppColors.grayLight.withOpacity(0.3);
    final borderColor = isAdmin
        ? AppColors.info.withOpacity(0.2)
        : AppColors.grayLight.withOpacity(0.5);
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: bgColor,
        borderRadius: BorderRadius.circular(MobileUIUtils.getBorderRadius('sm')),
        border: Border.all(color: borderColor, width: 1),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(
            title,
            style: TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.w600,
              color: isAdmin ? AppColors.info : AppColors.gray,
            ),
            overflow: TextOverflow.ellipsis,
            maxLines: 1,
          ),
          const SizedBox(height: 6),
          Text(
            content,
            style: TextStyle(
              fontSize: 13,
              height: 1.5,
              color: AppColors.text(context),
            ),
            softWrap: true,
            overflow: TextOverflow.visible,
            maxLines: null,
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final complaint = widget.complaint;
    final description = complaint.descriptionAr ?? complaint.description;
    final followUps = complaint.followUps ?? [];
    final lineColor = AppColors.grayLight.withOpacity(0.5);
    final items = <_TimelineItem>[];

    items.add(_TimelineItem(
      label: 'تم الإرسال',
      date: _formatDateWithTime(complaint.createdAt),
      icon: Icons.send,
      child: _buildNoteCard(
        title: 'وصف المستأجر',
        content: description.isNotEmpty ? description : 'شكوى بدون وصف',
        isAdmin: false,
      ),
    ));

    for (var i = 0; i < followUps.length; i++) {
      final fu = followUps[i];
      if (fu.previousResponseAr != null && fu.previousResponseAr!.isNotEmpty) {
        items.add(_TimelineItem(
          label: 'إجراء المحصل / تم الحل',
          date: _formatDateWithTime(fu.createdAt),
          icon: Icons.check_circle_outline,
          child: _buildNoteCard(
            title: 'رد المحصل / الإدارة',
            content: fu.previousResponseAr!,
            isAdmin: true,
          ),
        ));
      }
      final hasReopenContent =
          (fu.notesAr != null && fu.notesAr!.isNotEmpty) ||
              (fu.adminNotesAr != null && fu.adminNotesAr!.isNotEmpty) ||
              (fu.imageUrls != null && fu.imageUrls!.isNotEmpty);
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
                      padding: const EdgeInsets.only(bottom: 8),
                      child: _buildNoteCard(
                        title: 'ملاحظات المستأجر',
                        content: fu.notesAr!,
                        isAdmin: false,
                      ),
                    ),
                  if (fu.adminNotesAr != null && fu.adminNotesAr!.isNotEmpty)
                    Padding(
                      padding: const EdgeInsets.only(bottom: 8),
                      child: _buildNoteCard(
                        title: 'إجراء المحصل/الإدارة',
                        content: fu.adminNotesAr!,
                        isAdmin: true,
                      ),
                    ),
                  if (fu.imageUrls != null && fu.imageUrls!.isNotEmpty) ...[
                    const SizedBox(height: 8),
                    _ImageCarousel(
                      imageUrls: _resolveImageUrls(fu.imageUrls),
                      description: fu.notesAr ?? fu.notes ?? '',
                    ),
                  ],
                ],
              )
            : null,
      ));
    }

    if (complaint.responseAr != null && complaint.responseAr!.isNotEmpty) {
      items.add(_TimelineItem(
        label: 'إجراء المحصل / تم الحل',
        date: _formatDateWithTime(complaint.updatedAt),
        icon: Icons.check_circle_outline,
        child: _buildNoteCard(
          title: 'رد المحصل / الإدارة',
          content: complaint.responseAr!,
          isAdmin: true,
        ),
      ));
    }

    if (complaint.status == 'closed' &&
        complaint.tenantApprovedAt != null &&
        complaint.tenantApprovedAt!.isNotEmpty) {
      items.add(_TimelineItem(
        label: 'مغلقة',
        date: _formatDateWithTime(complaint.tenantApprovedAt),
        icon: Icons.check_circle,
        child: Padding(
          padding: const EdgeInsets.all(12),
          child: Text(
            'أكد المستأجر أن الشكوى تم حلها بنجاح',
            style: TextStyle(
              fontSize: 14,
              color: AppColors.success,
              fontWeight: FontWeight.w500,
            ),
          ),
        ),
      ));
    }

    final groups = _getImageGroups();
    final hasImages = groups.isNotEmpty;
    final selectedGroup =
        _selectedImageGroup.clamp(0, hasImages ? groups.length - 1 : 0);
    final currentUrls = hasImages ? groups[selectedGroup].urls : <String>[];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        if (hasImages) ...[
          Container(
            decoration: BoxDecoration(
              color: AppColors.surface(context),
              borderRadius:
                  BorderRadius.circular(MobileUIUtils.getBorderRadius('lg')),
              border: Border.all(color: AppColors.grayLight.withOpacity(0.5)),
              boxShadow: MobileUIUtils.getElevation(1),
            ),
            clipBehavior: Clip.antiAlias,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                if (groups.length > 1)
                  SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    padding: const EdgeInsets.symmetric(
                      horizontal: 8,
                      vertical: 6,
                    ),
                    child: Row(
                      children: List.generate(
                        groups.length,
                        (i) => Padding(
                          padding: const EdgeInsets.only(left: 8),
                          child: FilterChip(
                            label: Text(groups[i].label),
                            selected: i == _selectedImageGroup,
                            onSelected: (_) {
                              setState(() => _selectedImageGroup = i);
                            },
                          ),
                        ),
                      ),
                    ),
                  ),
                _ImageCarousel(
                  imageUrls: currentUrls,
                  description: description,
                ),
              ],
            ),
          ),
          const SizedBox(height: 12),
        ],
        Container(
          decoration: BoxDecoration(
            color: AppColors.surface(context),
            borderRadius:
                BorderRadius.circular(MobileUIUtils.getBorderRadius('lg')),
            border: Border.all(color: AppColors.grayLight.withOpacity(0.5)),
            boxShadow: MobileUIUtils.getElevation(1),
          ),
          clipBehavior: Clip.antiAlias,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Material(
                color: Colors.transparent,
                child: InkWell(
                  onTap: () =>
                      setState(() => _timelineExpanded = !_timelineExpanded),
                  borderRadius: BorderRadius.circular(
                    MobileUIUtils.getBorderRadius('lg'),
                  ),
                  child: Padding(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 16,
                      vertical: 16,
                    ),
                    child: Row(
                      children: [
                        Expanded(
                          child: Text(
                            'سير الشكوى',
                            style: TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w600,
                              color: AppColors.text(context),
                            ),
                          ),
                        ),
                        Text(
                          items.length == 1
                              ? 'خطوة واحدة'
                              : '${items.length} خطوات',
                          style: TextStyle(
                            fontSize: 12,
                            color: AppColors.gray,
                          ),
                        ),
                        const SizedBox(width: 8),
                        AnimatedRotation(
                          turns: _timelineExpanded ? 0.5 : 0,
                          duration: const Duration(milliseconds: 200),
                          curve: Curves.easeInOut,
                          child: Icon(
                            Icons.keyboard_arrow_down,
                            color: AppColors.gray,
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
                  padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      const SizedBox(height: 8),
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
                                    color: AppColors.info.withOpacity(0.15),
                                    shape: BoxShape.circle,
                                    border: Border.all(
                                      color: AppColors.info.withOpacity(0.5),
                                    ),
                                  ),
                                  child: Icon(
                                    item.icon,
                                    size: 18,
                                    color: AppColors.info,
                                  ),
                                ),
                                if (!isLast)
                                  Container(
                                    width: 2,
                                    height: 40,
                                    margin: const EdgeInsets.symmetric(
                                        vertical: 4),
                                    decoration: BoxDecoration(
                                      color: lineColor,
                                      borderRadius: BorderRadius.circular(1),
                                    ),
                                  ),
                              ],
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Padding(
                                padding: const EdgeInsets.only(bottom: 16),
                                child: Column(
                                  crossAxisAlignment:
                                      CrossAxisAlignment.start,
                                  mainAxisSize: MainAxisSize.min,
                                  children: [
                                    Text(
                                      item.label,
                                      style: TextStyle(
                                        fontSize: 14,
                                        fontWeight: FontWeight.w600,
                                        color: AppColors.text(context),
                                      ),
                                    ),
                                    const SizedBox(height: 4),
                                    Text(
                                      item.date,
                                      style: TextStyle(
                                        fontSize: 12,
                                        color: AppColors.gray,
                                      ),
                                      softWrap: true,
                                      overflow: TextOverflow.visible,
                                    ),
                                    if (item.child != null) ...[
                                      const SizedBox(height: 8),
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
                  ),
                ),
                crossFadeState: _timelineExpanded
                    ? CrossFadeState.showSecond
                    : CrossFadeState.showFirst,
                duration: const Duration(milliseconds: 200),
                sizeCurve: Curves.easeInOut,
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _TenantApprovalSection extends StatelessWidget {
  final Complaint complaint;
  final VoidCallback onApprove;
  final VoidCallback onReopen;

  const _TenantApprovalSection({
    required this.complaint,
    required this.onApprove,
    required this.onReopen,
  });

  @override
  Widget build(BuildContext context) {
    final responseAr = complaint.responseAr ?? complaint.response;
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.surface(context),
        borderRadius: BorderRadius.circular(
          MobileUIUtils.getBorderRadius('lg'),
        ),
        border: Border.all(color: AppColors.info.withOpacity(0.3)),
        boxShadow: MobileUIUtils.getElevation(1),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              Icon(Icons.mark_chat_read, size: 24, color: AppColors.info),
              const SizedBox(width: 12),
              Text(
                'هل تم حل مشكلتك؟',
                style: TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w600,
                  color: AppColors.text(context),
                ),
              ),
            ],
          ),
          if (responseAr != null && responseAr.isNotEmpty) ...[
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: AppColors.infoLight,
                borderRadius: BorderRadius.circular(
                  MobileUIUtils.getBorderRadius('md'),
                ),
              ),
              child: Text(
                responseAr,
                style: TextStyle(
                  fontSize: 14,
                  height: 1.6,
                  color: AppColors.text(context),
                ),
              ),
            ),
          ],
          const SizedBox(height: 16),
          SizedBox(
            width: double.infinity,
            child: ElevatedButton(
              onPressed: onApprove,
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.success,
                foregroundColor: AppColors.white,
                padding: const EdgeInsets.symmetric(vertical: 14),
              ),
              child: const Text('نعم، تم الحل ✓'),
            ),
          ),
          const SizedBox(height: 8),
          SizedBox(
            width: double.infinity,
            child: OutlinedButton(
              onPressed: onReopen,
              style: OutlinedButton.styleFrom(
                foregroundColor: AppColors.error,
                side: const BorderSide(color: AppColors.error),
                padding: const EdgeInsets.symmetric(vertical: 14),
              ),
              child: const Text('لا، أعد الفتح'),
            ),
          ),
          const SizedBox(height: 8),
          Text(
            'ستُعاد الشكوى إلى طور المراجعة',
            style: TextStyle(fontSize: 12, color: AppColors.gray),
          ),
        ],
      ),
    );
  }
}
