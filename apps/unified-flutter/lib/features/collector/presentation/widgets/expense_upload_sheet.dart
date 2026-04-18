import 'dart:io';
import 'dart:ui' as ui;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:image_picker/image_picker.dart';
import 'package:file_picker/file_picker.dart';
import 'package:almalakya_mobile/core/design_system/design_system.dart';
import 'package:almalakya_mobile/core/errors/api_exception.dart';
import 'package:almalakya_mobile/core/utils/amount_formatter.dart';
import 'package:almalakya_mobile/core/utils/permission_utils.dart';
import 'package:almalakya_mobile/features/collector/presentation/providers/collector_providers.dart';
import 'package:almalakya_mobile/features/common/data/models/building.dart';

const int _maxFileSizeBytes = 35 * 1024 * 1024; // 35MB
const List<String> _allowedImageExtensions = ['jpg', 'jpeg', 'png'];
const List<String> _allowedPdfExtensions = ['pdf'];

class ExpenseUploadSheet extends ConsumerStatefulWidget {
  final VoidCallback onSuccess;
  final VoidCallback onClose;

  const ExpenseUploadSheet({
    super.key,
    required this.onSuccess,
    required this.onClose,
  });

  @override
  ConsumerState<ExpenseUploadSheet> createState() => _ExpenseUploadSheetState();
}

class _ExpenseUploadSheetState extends ConsumerState<ExpenseUploadSheet> {
  final _amountController = TextEditingController();
  final _descriptionController = TextEditingController();
  final _scrollController = ScrollController();
  final _errorKey = GlobalKey();
  File? _file;
  String? _filePreviewPath;
  bool _loading = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _amountController.addListener(() => setState(() {}));
    _descriptionController.addListener(() => setState(() {}));
  }

  @override
  void dispose() {
    _amountController.dispose();
    _descriptionController.dispose();
    _scrollController.dispose();
    super.dispose();
  }

  void _scrollToError() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_errorKey.currentContext != null && mounted) {
        Scrollable.ensureVisible(
          _errorKey.currentContext!,
          duration: AppMotion.normal,
          curve: AppMotion.emphasized,
          alignment: 0.5,
        );
      }
    });
  }

  void _showSourcePicker() {
    showModalBottomSheet(
      context: context,
      useRootNavigator: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => Directionality(
        textDirection: TextDirection.rtl,
        child: SafeArea(
          child: Container(
            decoration: BoxDecoration(
              color: Theme.of(ctx).colorScheme.surface,
              borderRadius: const BorderRadius.vertical(top: Radius.circular(AppRadius.medium)),
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                ListTile(
                  leading: const Icon(Icons.camera_alt, size: 22),
                  title: const Text('التقط صورة'),
                  dense: true,
                  onTap: () {
                    Navigator.pop(ctx);
                    _pickFromCamera();
                  },
                ),
                ListTile(
                  leading: const Icon(Icons.photo_library, size: 22),
                  title: const Text('اختر من المعرض'),
                  dense: true,
                  onTap: () {
                    Navigator.pop(ctx);
                    _pickFromGallery();
                  },
                ),
                ListTile(
                  leading: const Icon(Icons.insert_drive_file, size: 22),
                  title: const Text('اختر ملف (صورة أو PDF)'),
                  dense: true,
                  onTap: () {
                    Navigator.pop(ctx);
                    _pickFile();
                  },
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  void _onFileSelected() {
    HapticFeedback.selectionClick();
  }

  Future<void> _pickFromCamera() async {
    final ok = await PermissionUtils.requestCameraPermissionWithDialog(context);
    if (!ok || !mounted) return;
    final x = await ImagePicker().pickImage(source: ImageSource.camera);
    if (x != null && mounted) {
      final f = File(x.path);
      if (f.lengthSync() > _maxFileSizeBytes) {
        _showError('حجم الملف يتجاوز الحد المسموح به (35 ميجابايت)');
        return;
      }
      setState(() {
        _file = f;
        _filePreviewPath = x.path;
        _error = null;
      });
      _onFileSelected();
    }
  }

  Future<void> _pickFromGallery() async {
    final ok = await PermissionUtils.requestPhotosPermissionWithDialog(context);
    if (!ok || !mounted) return;
    final x = await ImagePicker().pickImage(source: ImageSource.gallery);
    if (x != null && mounted) {
      final f = File(x.path);
      if (f.lengthSync() > _maxFileSizeBytes) {
        _showError('حجم الملف يتجاوز الحد المسموح به (35 ميجابايت)');
        return;
      }
      setState(() {
        _file = f;
        _filePreviewPath = x.path;
        _error = null;
      });
      _onFileSelected();
    }
  }

  Future<void> _pickFile() async {
    final result = await FilePicker.platform.pickFiles(
      type: FileType.custom,
      allowedExtensions: [..._allowedImageExtensions, ..._allowedPdfExtensions],
    );
    if (result != null && result.files.single.path != null && mounted) {
      final path = result.files.single.path!;
      final f = File(path);
      if (f.lengthSync() > _maxFileSizeBytes) {
        _showError('حجم الملف يتجاوز الحد المسموح به (35 ميجابايت)');
        return;
      }
      final ext = path.split('.').last.toLowerCase();
      setState(() {
        _file = f;
        _filePreviewPath = _allowedPdfExtensions.contains(ext) ? null : path;
        _error = null;
      });
      _onFileSelected();
    }
  }

  void _showError(String msg) {
    if (mounted) {
      setState(() => _error = msg);
      _scrollToError();
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(msg)));
    }
  }

  void _clearFile() {
    setState(() {
      _file = null;
      _filePreviewPath = null;
      _error = null;
    });
  }

  Future<void> _submit() async {
    FocusScope.of(context).unfocus();
    final amount = parseAmount(_amountController.text);
    final description = _descriptionController.text.trim();
    final buildingId = ref.read(selectedBuildingIdProvider);

    if (buildingId == null || buildingId.isEmpty) {
      setState(() => _error = 'يرجى اختيار المبنى أولاً من الشاشة الرئيسية');
      _scrollToError();
      return;
    }
    if (amount == null || amount <= 0) {
      setState(() => _error = 'يرجى إدخال مبلغ صحيح');
      _scrollToError();
      return;
    }
    if (_file != null && !_file!.existsSync()) {
      setState(() => _error = 'ملف الإيصال غير صالح');
      _scrollToError();
      return;
    }

    setState(() {
      _error = null;
      _loading = true;
    });

    try {
      final repo = ref.read(collectorRepositoryProvider);
      await repo.uploadExpense(
        amount: amount,
        filePath: _file?.path,
        buildingId: buildingId,
        description: description.isEmpty ? null : description,
      );
      if (mounted) {
        final _ = await ref.refresh(collectorExpensesProvider.future);
        widget.onSuccess();
        widget.onClose();
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _loading = false;
          _error = e is ApiException ? e.message : e.toString();
        });
        _scrollToError();
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(e is ApiException ? e.message : 'فشل في رفع إيصال المصروف')),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final selectedBuilding = ref.watch(selectedBuildingProvider);
    final viewInsets = MediaQuery.viewInsetsOf(context);
    final height = MediaQuery.of(context).size.height;
    final sheetHeight = height * 0.92;
    final canSubmit = selectedBuilding != null &&
        !_loading &&
        parseAmount(_amountController.text) != null &&
        parseAmount(_amountController.text)! > 0;

    return Directionality(
      textDirection: TextDirection.rtl,
      child: Stack(
        children: [
          Positioned.fill(
            child: GestureDetector(
              onTap: widget.onClose,
              child: ClipRect(
                child: BackdropFilter(
                  filter: ui.ImageFilter.blur(sigmaX: 8, sigmaY: 8),
                  child: Container(color: Colors.black.withValues(alpha: 0.3)),
                ),
              ),
            ),
          ),
          Align(
            alignment: Alignment.bottomCenter,
            child: ClipRRect(
              borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
              child: Container(
                height: sheetHeight,
                decoration: BoxDecoration(
                  color: theme.colorScheme.surface,
                  boxShadow: AppElevation.shadow(5),
                ),
                child: SafeArea(
                  top: false,
                  child: Column(
                    children: [
                      const _DragHandle(),
                      _SheetHeader(
                        onClose: _loading ? null : widget.onClose,
                      ),
                      Divider(height: 1, color: theme.dividerColor.withValues(alpha: 0.5)),
                      Expanded(
                        child: SingleChildScrollView(
                          controller: _scrollController,
                          padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md, vertical: AppSpacing.md),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.stretch,
                            children: [
                              if (selectedBuilding != null)
                                _BuildingCard(building: selectedBuilding)
                              else
                                _NoBuildingBanner(),
                              const SizedBox(height: AppSpacing.md),
                              _AmountCard(
                                controller: _amountController,
                                loading: _loading,
                                hasError: _error != null && (_error!.contains('مبلغ') || _error!.contains('مبلغ صحيح')),
                              ),
                              const SizedBox(height: AppSpacing.md),
                              _FileUploadZone(
                                file: _file,
                                filePreviewPath: _filePreviewPath,
                                loading: _loading,
                                onTap: _showSourcePicker,
                                onClear: _clearFile,
                                onReplace: _showSourcePicker,
                              ),
                              const SizedBox(height: AppSpacing.md),
                              _DescriptionCard(
                                controller: _descriptionController,
                                loading: _loading,
                              ),
                              if (_error != null) ...[
                                const SizedBox(height: AppSpacing.sm),
                                _ErrorBanner(key: _errorKey, message: _error!),
                              ],
                              SizedBox(height: AppSpacing.lg + viewInsets.bottom),
                            ],
                          ),
                        ),
                      ),
                      _BottomActionBar(
                        loading: _loading,
                        canSubmit: canSubmit,
                        onSubmit: _submit,
                        onCancel: widget.onClose,
                        viewInsetsBottom: viewInsets.bottom,
                      ),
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

class _DragHandle extends StatelessWidget {
  const _DragHandle();

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Padding(
      padding: const EdgeInsets.only(top: AppSpacing.sm),
      child: Center(
        child: Container(
          width: 36,
          height: 4,
          decoration: BoxDecoration(
            color: theme.colorScheme.onSurface.withValues(alpha: 0.3),
            borderRadius: BorderRadius.circular(2),
          ),
        ),
      ),
    );
  }
}

class _SheetHeader extends StatelessWidget {
  final VoidCallback? onClose;

  const _SheetHeader({this.onClose});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Padding(
      padding: const EdgeInsets.fromLTRB(AppSpacing.md, AppSpacing.md, AppSpacing.md, AppSpacing.sm),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'رفع إيصال مصروف',
                  style: theme.textTheme.titleLarge?.copyWith(
                    fontSize: 21,
                    fontWeight: FontWeight.bold,
                    color: theme.colorScheme.onSurface,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  'أضف تفاصيل المصروف وارفق الإيصال',
                  style: theme.textTheme.bodySmall?.copyWith(
                    fontSize: 13,
                    color: theme.colorScheme.onSurface.withValues(alpha: 0.6),
                  ),
                ),
              ],
            ),
          ),
          SizedBox(
            width: 44,
            height: 44,
            child: IconButton(
              onPressed: onClose,
              icon: const Icon(Icons.close_rounded),
              style: IconButton.styleFrom(
                minimumSize: const Size(44, 44),
                padding: EdgeInsets.zero,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _BuildingCard extends StatefulWidget {
  final Building building;

  const _BuildingCard({required this.building});

  @override
  State<_BuildingCard> createState() => _BuildingCardState();
}

class _BuildingCardState extends State<_BuildingCard> {
  bool _isPressed = false;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final name = widget.building.nameAr.isNotEmpty ? widget.building.nameAr : (widget.building.name ?? '');
    return GestureDetector(
      onTapDown: (_) => setState(() => _isPressed = true),
      onTapUp: (_) => setState(() => _isPressed = false),
      onTapCancel: () => setState(() => _isPressed = false),
      child: AnimatedScale(
        scale: _isPressed ? 0.98 : 1.0,
        duration: AppMotion.fast,
        curve: AppMotion.emphasized,
        child: Container(
        padding: const EdgeInsets.all(AppSpacing.md),
        decoration: BoxDecoration(
          color: theme.colorScheme.primaryContainer.withValues(alpha: 0.4),
          borderRadius: AppRadius.mediumRadius,
          border: Border.all(color: theme.colorScheme.primary.withValues(alpha: 0.3)),
          boxShadow: AppElevation.shadow(1),
        ),
        child: Row(
          children: [
            Container(
              width: 40,
              height: 40,
              decoration: BoxDecoration(
                color: theme.colorScheme.primary.withValues(alpha: 0.15),
                borderRadius: AppRadius.smallRadius,
              ),
              child: Icon(Icons.apartment_rounded, size: 22, color: theme.colorScheme.primary),
            ),
            const SizedBox(width: AppSpacing.md),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'المبنى المحدد',
                    style: theme.textTheme.labelSmall?.copyWith(
                      color: theme.colorScheme.onSurface.withValues(alpha: 0.7),
                    ),
                  ),
                  Text(
                    name,
                    style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w600),
                  ),
                ],
              ),
            ),
            Icon(Icons.chevron_left_rounded, color: theme.colorScheme.primary, size: 24),
          ],
        ),
      ),
    ),
    );
  }
}

class _NoBuildingBanner extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Container(
      padding: const EdgeInsets.all(AppSpacing.md),
      decoration: BoxDecoration(
        color: theme.colorScheme.errorContainer.withValues(alpha: 0.3),
        borderRadius: AppRadius.mediumRadius,
        border: Border.all(color: theme.colorScheme.error.withValues(alpha: 0.5)),
      ),
      child: Row(
        children: [
          Icon(Icons.warning_amber_rounded, color: theme.colorScheme.error, size: 24),
          const SizedBox(width: AppSpacing.sm),
          Expanded(
            child: Text(
              'يرجى اختيار المبنى أولاً من الشاشة الرئيسية لرفع المصروفات',
              style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurface),
            ),
          ),
        ],
      ),
    );
  }
}

class _AmountCard extends StatelessWidget {
  final TextEditingController controller;
  final bool loading;
  final bool hasError;

  const _AmountCard({
    required this.controller,
    required this.loading,
    required this.hasError,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Container(
      padding: const EdgeInsets.all(AppSpacing.md),
      decoration: BoxDecoration(
        color: theme.colorScheme.surfaceContainerLow.withValues(alpha: 0.5),
        borderRadius: AppRadius.mediumRadius,
        boxShadow: AppElevation.shadow(1),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          TextFormField(
            controller: controller,
            keyboardType: TextInputType.number,
            inputFormatters: [ThousandsSeparatorInputFormatter()],
            enabled: !loading,
            style: theme.textTheme.titleLarge?.copyWith(
              fontSize: 19,
              fontWeight: FontWeight.w600,
            ),
            decoration: InputDecoration(
              labelText: 'المبلغ *',
              hintText: '0',
              floatingLabelBehavior: FloatingLabelBehavior.always,
              prefixText: 'IQD ',
              prefixStyle: theme.textTheme.titleMedium?.copyWith(
                fontWeight: FontWeight.bold,
                color: theme.colorScheme.primary,
              ),
              helperText: 'أدخل المبلغ بالدينار العراقي',
              helperStyle: theme.textTheme.bodySmall?.copyWith(
                color: theme.colorScheme.onSurface.withValues(alpha: 0.6),
              ),
              errorText: hasError ? 'يرجى إدخال مبلغ صحيح' : null,
              border: OutlineInputBorder(borderRadius: AppRadius.mediumRadius),
              enabledBorder: OutlineInputBorder(
                borderRadius: AppRadius.mediumRadius,
                borderSide: BorderSide(color: theme.colorScheme.outline.withValues(alpha: 0.4)),
              ),
              focusedBorder: OutlineInputBorder(
                borderRadius: AppRadius.mediumRadius,
                borderSide: BorderSide(color: theme.colorScheme.primary, width: 2),
              ),
              errorBorder: OutlineInputBorder(
                borderRadius: AppRadius.mediumRadius,
                borderSide: BorderSide(color: theme.colorScheme.error, width: 2),
              ),
              filled: true,
              fillColor: theme.colorScheme.surface,
            ),
          ),
        ],
      ),
    );
  }
}

class _DashedBorderPainter extends CustomPainter {
  final Color color;
  static const double _strokeWidth = 2;
  static const double _dashLength = 8;
  static const double _gapLength = 4;

  _DashedBorderPainter({required this.color});

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = color
      ..strokeWidth = _strokeWidth
      ..style = PaintingStyle.stroke;
    final path = Path()..addRRect(RRect.fromRectAndRadius(Rect.fromLTWH(0, 0, size.width, size.height), const Radius.circular(12)));
    _drawDashedPath(canvas, path, paint);
  }

  void _drawDashedPath(Canvas canvas, Path path, Paint paint) {
    final pathMetrics = path.computeMetrics();
    for (final metric in pathMetrics) {
      var distance = 0.0;
      while (distance < metric.length) {
        final nextDistance = distance + _dashLength;
        final extractPath = metric.extractPath(distance, nextDistance.clamp(0.0, metric.length));
        canvas.drawPath(extractPath, paint);
        distance = nextDistance + _gapLength;
      }
    }
  }

  @override
  bool shouldRepaint(covariant _DashedBorderPainter oldDelegate) => oldDelegate.color != color;
}

class _FileUploadZone extends StatelessWidget {
  final File? file;
  final String? filePreviewPath;
  final bool loading;
  final VoidCallback onTap;
  final VoidCallback onClear;
  final VoidCallback onReplace;

  const _FileUploadZone({
    required this.file,
    required this.filePreviewPath,
    required this.loading,
    required this.onTap,
    required this.onClear,
    required this.onReplace,
  });

  String _formatFileSize(int bytes) {
    if (bytes < 1024) return '$bytes B';
    if (bytes < 1024 * 1024) return '${(bytes / 1024).toStringAsFixed(1)} KB';
    return '${(bytes / (1024 * 1024)).toStringAsFixed(1)} MB';
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return AnimatedSwitcher(
      duration: AppMotion.normal,
      child: file != null
          ? _UploadFilledState(
              key: ValueKey(file!.path),
              file: file!,
              filePreviewPath: filePreviewPath,
              loading: loading,
              theme: theme,
              onClear: onClear,
              onReplace: onReplace,
              formatFileSize: _formatFileSize,
            )
          : _UploadEmptyState(
              key: const ValueKey('empty'),
              loading: loading,
              theme: theme,
              onTap: onTap,
            ),
    );
  }
}

class _UploadEmptyState extends StatelessWidget {
  final bool loading;
  final ThemeData theme;
  final VoidCallback onTap;

  const _UploadEmptyState({
    super.key,
    required this.loading,
    required this.theme,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTap: loading ? null : onTap,
      child: Container(
        key: key,
        width: double.infinity,
        constraints: const BoxConstraints(minHeight: 120),
        padding: const EdgeInsets.all(AppSpacing.md),
        decoration: BoxDecoration(
          color: theme.colorScheme.primary.withValues(alpha: 0.04),
          borderRadius: AppRadius.mediumRadius,
        ),
        child: CustomPaint(
          painter: _DashedBorderPainter(color: theme.colorScheme.primary.withValues(alpha: 0.5)),
          child: Center(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(Icons.cloud_upload_outlined, size: 36, color: theme.colorScheme.primary),
                const SizedBox(height: AppSpacing.sm),
                Text(
                  'اضغط لاختيار الإيصال (اختياري)',
                  style: theme.textTheme.titleSmall?.copyWith(
                    fontWeight: FontWeight.bold,
                    color: theme.colorScheme.onSurface,
                  ),
                ),
                const SizedBox(height: 6),
                Text(
                  'PNG, JPG أو PDF — حد أقصى 35MB',
                  style: theme.textTheme.bodySmall?.copyWith(
                    color: theme.colorScheme.onSurface.withValues(alpha: 0.6),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _UploadFilledState extends StatelessWidget {
  final File file;
  final String? filePreviewPath;
  final bool loading;
  final ThemeData theme;
  final VoidCallback onClear;
  final VoidCallback onReplace;
  final String Function(int) formatFileSize;

  const _UploadFilledState({
    super.key,
    required this.file,
    required this.filePreviewPath,
    required this.loading,
    required this.theme,
    required this.onClear,
    required this.onReplace,
    required this.formatFileSize,
  });

  @override
  Widget build(BuildContext context) {
    final filename = file.path.split(RegExp(r'[/\\]')).last;
    final sizeStr = formatFileSize(file.lengthSync());
    return Container(
      key: key,
      padding: const EdgeInsets.all(AppSpacing.md),
      decoration: BoxDecoration(
        color: theme.colorScheme.surfaceContainerLow.withValues(alpha: 0.5),
        borderRadius: AppRadius.mediumRadius,
        boxShadow: AppElevation.shadow(1),
      ),
      child: Row(
        children: [
          ClipRRect(
            borderRadius: AppRadius.smallRadius,
            child: filePreviewPath != null
                ? Image.file(
                    file,
                    height: 56,
                    width: 56,
                    fit: BoxFit.cover,
                  )
                : Container(
                    height: 56,
                    width: 56,
                    color: theme.colorScheme.surfaceContainerHighest,
                    child: Icon(Icons.picture_as_pdf_rounded, size: 28, color: theme.colorScheme.primary),
                  ),
          ),
          const SizedBox(width: AppSpacing.md),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  filename,
                  style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w500),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
                const SizedBox(height: 4),
                Text(
                  sizeStr,
                  style: theme.textTheme.bodySmall?.copyWith(
                    color: theme.colorScheme.onSurface.withValues(alpha: 0.6),
                  ),
                ),
              ],
            ),
          ),
          Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              IconButton(
                onPressed: loading ? null : onClear,
                icon: Icon(Icons.close_rounded, size: 20, color: theme.colorScheme.error),
                style: IconButton.styleFrom(minimumSize: const Size(36, 36), padding: EdgeInsets.zero),
              ),
              TextButton(
                onPressed: loading ? null : onReplace,
                style: TextButton.styleFrom(
                  minimumSize: const Size(0, 32),
                  padding: const EdgeInsets.symmetric(horizontal: AppSpacing.sm),
                ),
                child: Text('تغيير', style: TextStyle(fontSize: 12, color: theme.colorScheme.primary)),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _DescriptionCard extends StatelessWidget {
  final TextEditingController controller;
  final bool loading;

  const _DescriptionCard({
    required this.controller,
    required this.loading,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Container(
      padding: const EdgeInsets.all(AppSpacing.md),
      decoration: BoxDecoration(
        color: theme.colorScheme.surfaceContainerLow.withValues(alpha: 0.5),
        borderRadius: AppRadius.mediumRadius,
        boxShadow: AppElevation.shadow(1),
      ),
      child: TextFormField(
        controller: controller,
        maxLines: 4,
        maxLength: 200,
        enabled: !loading,
        decoration: InputDecoration(
          hintText: 'أضف وصفاً للمصروف (اختياري)',
          border: OutlineInputBorder(borderRadius: AppRadius.mediumRadius),
          enabledBorder: OutlineInputBorder(
            borderRadius: AppRadius.mediumRadius,
            borderSide: BorderSide(color: theme.colorScheme.outline.withValues(alpha: 0.4)),
          ),
          filled: true,
          fillColor: theme.colorScheme.surface,
          counterText: '',
          contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        ),
        buildCounter: (context, {required currentLength, required isFocused, maxLength}) => Align(
          alignment: AlignmentDirectional.centerEnd,
          child: Text(
            '$currentLength / 200',
            style: theme.textTheme.bodySmall?.copyWith(
              color: currentLength > 180 ? theme.colorScheme.primary : theme.colorScheme.onSurface.withValues(alpha: 0.5),
            ),
          ),
        ),
      ),
    );
  }
}

class _ErrorBanner extends StatelessWidget {
  final String message;

  const _ErrorBanner({super.key, required this.message});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return AnimatedSize(
      duration: AppMotion.normal,
      child: Container(
        padding: const EdgeInsets.all(AppSpacing.md),
        decoration: BoxDecoration(
          color: theme.colorScheme.errorContainer.withValues(alpha: 0.4),
          borderRadius: AppRadius.mediumRadius,
          border: Border.all(color: theme.colorScheme.error.withValues(alpha: 0.5)),
        ),
        child: Row(
          children: [
            Icon(Icons.error_outline_rounded, color: theme.colorScheme.error, size: 22),
            const SizedBox(width: AppSpacing.sm),
            Expanded(
              child: Text(
                message,
                style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.error),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _BottomActionBar extends StatelessWidget {
  final bool loading;
  final bool canSubmit;
  final VoidCallback onSubmit;
  final VoidCallback onCancel;
  final double viewInsetsBottom;

  const _BottomActionBar({
    required this.loading,
    required this.canSubmit,
    required this.onSubmit,
    required this.onCancel,
    required this.viewInsetsBottom,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Container(
      padding: EdgeInsets.fromLTRB(
        AppSpacing.md,
        AppSpacing.md,
        AppSpacing.md,
        AppSpacing.md + viewInsetsBottom,
      ),
      decoration: BoxDecoration(
        color: theme.colorScheme.surface,
        border: Border(top: BorderSide(color: theme.dividerColor.withValues(alpha: 0.5))),
      ),
      child: SafeArea(
        top: false,
        bottom: false,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            SizedBox(
              width: double.infinity,
              height: 56,
              child: PrimaryButton(
                label: 'رفع الإيصال',
                onPressed: canSubmit ? onSubmit : null,
                isLoading: loading,
                size: PrimaryButtonSize.large,
              ),
            ),
            const SizedBox(height: AppSpacing.sm),
            SizedBox(
              height: 44,
              child: TextButton(
                onPressed: loading ? null : onCancel,
                child: Text(
                  'إلغاء',
                  style: theme.textTheme.bodyMedium?.copyWith(
                    color: theme.colorScheme.onSurface.withValues(alpha: 0.7),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
