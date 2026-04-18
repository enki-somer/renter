import 'package:flutter/material.dart';
import 'dart:ui' as ui show TextDirection;
import 'dart:io';
import 'dart:ui';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:image_picker/image_picker.dart';
import 'package:almalakya_mobile/core/utils/mobile_ui_utils.dart';
import 'package:almalakya_mobile/core/utils/permission_utils.dart';
import 'package:almalakya_mobile/core/utils/haptic_utils.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_spacing.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_radius.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_shadows.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_colors.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_typography.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_animations.dart';
import 'package:almalakya_mobile/features/tenant/data/models/complaint.dart';
import 'package:almalakya_mobile/features/tenant/presentation/providers/tenant_providers.dart';
import 'package:almalakya_mobile/shared/widgets/success_overlay.dart';

class ReopenComplaintModal extends ConsumerStatefulWidget {
  final Complaint complaint;
  final VoidCallback onSuccess;

  const ReopenComplaintModal({
    super.key,
    required this.complaint,
    required this.onSuccess,
  });

  @override
  ConsumerState<ReopenComplaintModal> createState() =>
      _ReopenComplaintModalState();
}

class _ReopenComplaintModalState extends ConsumerState<ReopenComplaintModal> {
  final _formKey = GlobalKey<FormState>();
  final _notesController = TextEditingController();
  final ImagePicker _imagePicker = ImagePicker();

  final List<File> _selectedImages = [];
  static const int _maxImages = 5;
  bool _isPickingImage = false;
  bool _isSubmitting = false;
  String? _imageError;
  String? _submitError;

  @override
  void dispose() {
    _notesController.dispose();
    super.dispose();
  }

  Future<void> _pickImage(ImageSource source) async {
    if (_selectedImages.length >= _maxImages) return;
    if (source == ImageSource.camera) {
      final ok = await PermissionUtils.requestCameraPermissionWithDialog(context);
      if (!ok) return;
    } else {
      final ok = await PermissionUtils.requestPhotosPermissionWithDialog(context);
      if (!ok) return;
    }
    try {
      setState(() {
        _imageError = null;
        _isPickingImage = true;
      });

      HapticUtils.selection();

      final pickedFile = await _imagePicker.pickImage(
        source: source,
        maxWidth: 1920,
        maxHeight: 1920,
        imageQuality: 85,
      );

      if (pickedFile == null) {
        setState(() {
          _isPickingImage = false;
        });
        return;
      }

      final file = File(pickedFile.path);
      final fileSize = await file.length();
      const maxSize = 20 * 1024 * 1024; // 20MB

      if (fileSize > maxSize) {
        setState(() {
          _imageError = 'حجم الصورة يتجاوز الحد المسموح به (20 ميجابايت)';
          _isPickingImage = false;
        });
        return;
      }

      final extension = pickedFile.path.toLowerCase();
      if (!extension.endsWith('.jpg') &&
          !extension.endsWith('.jpeg') &&
          !extension.endsWith('.png')) {
        setState(() {
          _imageError = 'نوع الملف غير مدعوم. يُسمح بصور JPEG و PNG فقط';
          _isPickingImage = false;
        });
        return;
      }

      setState(() {
        _selectedImages.add(file);
        _imageError = null;
        _isPickingImage = false;
      });
    } catch (e) {
      setState(() {
        _imageError =
            'فشل في اختيار الصورة. تأكد من منح التطبيق صلاحيات الوصول';
        _isPickingImage = false;
      });
    }
  }

  void _removeImage(int index) {
    HapticUtils.delete();
    setState(() {
      _selectedImages.removeAt(index);
      _imageError = null;
    });
  }

  Future<void> _submitReopen() async {
    if (!_formKey.currentState!.validate()) {
      return;
    }

    setState(() {
      _submitError = null;
      _isSubmitting = true;
    });

    try {
      HapticUtils.selection();

      final notesText = _notesController.text.trim();
      final params = ReopenComplaintParams(
        complaintId: widget.complaint.id,
        notes: notesText.isNotEmpty ? notesText : null,
        notesAr: notesText.isNotEmpty ? notesText : null,
        imageFiles:
            _selectedImages.isNotEmpty ? List.from(_selectedImages) : null,
      );

      await ref.read(reopenComplaintProvider(params).future);
      ref.invalidate(complaintsProvider);

      if (mounted) {
        HapticUtils.success();
        Navigator.of(context).pop();
        showSuccessOverlay(
          context,
          title: 'تم إعادة فتح الشكوى',
          description: 'ستتم مراجعة المعلومات الإضافية من قبل الجهة المختصة',
          displayDuration: const Duration(seconds: 3),
        );
        widget.onSuccess();
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _submitError = 'فشل في إعادة فتح الشكوى. حاول مرة أخرى';
          _isSubmitting = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final safeArea = MobileUIUtils.getSafeAreaPadding(
      context,
      bottom: true,
    );

    final isIOS = Platform.isIOS;

    return Directionality(
      textDirection: ui.TextDirection.rtl,
      child: ClipRRect(
        borderRadius: AppRadius.sheetRadius(),
        child: BackdropFilter(
          filter: ImageFilter.blur(sigmaX: 20, sigmaY: 20),
          child: Container(
            decoration: BoxDecoration(
              color: AppColors.surface(context),
              borderRadius: AppRadius.sheetRadius(),
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Container(
                  margin: EdgeInsets.only(
                    top: AppSpacing.md,
                    bottom: AppSpacing.sm,
                  ),
                  width: 40,
                  height: 4,
                  decoration: BoxDecoration(
                    color: AppColors.grayLight,
                    borderRadius: AppRadius.xsAll,
                  ),
                ),
                Container(
                  padding: EdgeInsets.symmetric(
                    horizontal: AppSpacing.screenPaddingLarge,
                    vertical: AppSpacing.md,
                  ),
                  decoration: BoxDecoration(
                    gradient: AppColors.primaryGradient(AppColors.indigo),
                    borderRadius: AppRadius.sheetRadius(),
                  ),
                  child: Row(
                    children: [
                      Container(
                        width: 48,
                        height: 48,
                        decoration: BoxDecoration(
                          color: AppColors.white.withOpacity(0.2),
                          borderRadius: AppRadius.cardRadius(isIOS),
                        ),
                        child: Icon(
                          Icons.feedback_outlined,
                          color: AppColors.white,
                          size: 24,
                        ),
                      ),
                      AppSpacing.hMd,
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'إضافة معلومات إضافية',
                              style: AppTypography.title3Style(
                                color: AppColors.white,
                                weight: AppTypography.bold,
                              ),
                            ),
                            AppSpacing.vXs,
                            Text(
                              'أضف ملاحظاتك وصوراً لتوضيح المشكلة',
                              style: AppTypography.subheadlineStyle(
                                color: AppColors.white.withOpacity(0.9),
                                weight: AppTypography.regular,
                              ),
                            ),
                          ],
                        ),
                      ),
                      IconButton(
                        icon: Icon(
                          Icons.close,
                          color: AppColors.white,
                        ),
                        onPressed: () {
                          HapticUtils.modalDismiss();
                          Navigator.of(context).pop();
                        },
                      ),
                    ],
                  ),
                ),
                Flexible(
                  child: SingleChildScrollView(
                    padding: EdgeInsets.only(
                      left: AppSpacing.screenPaddingLarge,
                      right: AppSpacing.screenPaddingLarge,
                      top: AppSpacing.screenPaddingLarge,
                      bottom: safeArea.bottom + AppSpacing.screenPaddingLarge,
                    ),
                    child: Form(
                      key: _formKey,
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'ملاحظاتك',
                            style: AppTypography.bodyStyle(
                              color: AppColors.text(context),
                              weight: AppTypography.semiBold,
                            ),
                          ),
                          AppSpacing.vSm,
                          TextFormField(
                            controller: _notesController,
                            maxLines: 5,
                            textDirection: ui.TextDirection.rtl,
                            style: AppTypography.bodyStyle(
                              color: AppColors.text(context),
                            ),
                            decoration: InputDecoration(
                              hintText:
                                  'اكتب ملاحظاتك أو تفاصيل إضافية عن المشكلة...',
                              hintStyle: AppTypography.bodyStyle(
                                color: AppColors.grayLight,
                              ),
                              filled: true,
                              fillColor: AppColors.grayLight.withOpacity(0.3),
                              border: OutlineInputBorder(
                                borderRadius: AppRadius.cardRadius(isIOS),
                                borderSide: BorderSide(
                                  color: AppColors.grayLight,
                                ),
                              ),
                              enabledBorder: OutlineInputBorder(
                                borderRadius: AppRadius.cardRadius(isIOS),
                                borderSide: BorderSide(
                                  color: AppColors.grayLight,
                                ),
                              ),
                              focusedBorder: OutlineInputBorder(
                                borderRadius: AppRadius.cardRadius(isIOS),
                                borderSide: BorderSide(
                                  color: AppColors.indigo,
                                  width: 2,
                                ),
                              ),
                              errorBorder: OutlineInputBorder(
                                borderRadius: AppRadius.cardRadius(isIOS),
                                borderSide: BorderSide(
                                  color: AppColors.error,
                                ),
                              ),
                            ),
                            validator: (value) {
                              if (value == null || value.trim().isEmpty) {
                                return 'الملاحظات مطلوبة';
                              }
                              return null;
                            },
                          ),
                          AppSpacing.vLg,
                          Text(
                            'صور إضافية (اختياري)',
                            style: AppTypography.bodyStyle(
                              color: AppColors.text(context),
                              weight: AppTypography.semiBold,
                            ),
                          ),
                          AppSpacing.vSm,
                          if (_selectedImages.length < _maxImages)
                            Row(
                              children: [
                                Expanded(
                                  child: _buildImagePickerButton(
                                    icon: Icons.camera_alt,
                                    label: 'التقاط صورة',
                                    onTap: () =>
                                        _pickImage(ImageSource.camera),
                                  ),
                                ),
                                AppSpacing.hMd,
                                Expanded(
                                  child: _buildImagePickerButton(
                                    icon: Icons.photo_library,
                                    label: 'اختيار من المعرض',
                                    onTap: () =>
                                        _pickImage(ImageSource.gallery),
                                  ),
                                ),
                              ],
                            ),
                          if (_selectedImages.isNotEmpty) ...[
                            AppSpacing.vMd,
                            SizedBox(
                              height: 100,
                              child: ListView.separated(
                                scrollDirection: Axis.horizontal,
                                itemCount: _selectedImages.length,
                                separatorBuilder: (_, __) =>
                                    AppSpacing.hSm,
                                itemBuilder: (context, index) {
                                  return Stack(
                                    children: [
                                      ClipRRect(
                                        borderRadius:
                                            AppRadius.cardRadius(isIOS),
                                        child: Image.file(
                                          _selectedImages[index],
                                          width: 100,
                                          height: 100,
                                          fit: BoxFit.cover,
                                        ),
                                      ),
                                      Positioned(
                                        top: 4,
                                        left: 4,
                                        child: GestureDetector(
                                          onTap: () =>
                                              _removeImage(index),
                                          child: Container(
                                            padding: EdgeInsets.all(
                                                AppSpacing.xs),
                                            decoration: BoxDecoration(
                                              color: AppColors.black
                                                  .withOpacity(0.6),
                                              shape: BoxShape.circle,
                                            ),
                                            child: Icon(
                                              Icons.close,
                                              color: AppColors.white,
                                              size: 16,
                                            ),
                                          ),
                                        ),
                                      ),
                                    ],
                                  );
                                },
                              ),
                            ),
                          ],
                          if (_imageError != null) ...[
                            AppSpacing.vSm,
                            Row(
                              children: [
                                Icon(
                                  Icons.error_outline,
                                  size: 16,
                                  color: AppColors.error,
                                ),
                                AppSpacing.hSm,
                                Expanded(
                                  child: Text(
                                    _imageError!,
                                    style: AppTypography.caption1Style(
                                      color: AppColors.error,
                                      weight: AppTypography.regular,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ],
                          if (_submitError != null) ...[
                            AppSpacing.vMd,
                            Container(
                              padding: EdgeInsets.all(AppSpacing.md),
                              decoration: BoxDecoration(
                                color: AppColors.errorLight,
                                borderRadius: AppRadius.cardRadius(isIOS),
                                border: Border.all(
                                  color: AppColors.error.withOpacity(0.3),
                                ),
                              ),
                              child: Row(
                                children: [
                                  Icon(
                                    Icons.error_outline,
                                    color: AppColors.error,
                                    size: 20,
                                  ),
                                  AppSpacing.hMd,
                                  Expanded(
                                    child: Text(
                                      _submitError!,
                                      style: AppTypography.bodyStyle(
                                        color: AppColors.error,
                                        weight: AppTypography.regular,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                          AppSpacing.vLg,
                          SizedBox(
                            width: double.infinity,
                            child: AnimatedContainer(
                              duration: AppAnimations.fast,
                              curve: AppAnimations.smoothOut,
                              decoration: BoxDecoration(
                                gradient: _isSubmitting
                                    ? LinearGradient(
                                        begin: Alignment.topLeft,
                                        end: Alignment.bottomRight,
                                        colors: [
                                          AppColors.indigo.withOpacity(0.8),
                                          AppColors.indigo.withOpacity(0.7),
                                        ],
                                      )
                                    : AppColors.primaryGradient(
                                        AppColors.indigo),
                                borderRadius:
                                    BorderRadius.circular(AppRadius.lg),
                                boxShadow: _isSubmitting
                                    ? AppShadows.small(context)
                                    : AppShadows.colored(AppColors.indigo),
                              ),
                              child: Material(
                                color: Colors.transparent,
                                child: InkWell(
                                  onTap: _isSubmitting ? null : _submitReopen,
                                  borderRadius:
                                      BorderRadius.circular(AppRadius.lg),
                                  child: Padding(
                                    padding: EdgeInsets.symmetric(
                                      vertical: AppSpacing.md,
                                    ),
                                    child: AnimatedSwitcher(
                                      duration: AppAnimations.fast,
                                      transitionBuilder:
                                          (child, animation) {
                                        return FadeTransition(
                                          opacity: animation,
                                          child: child,
                                        );
                                      },
                                      child: _isSubmitting
                                          ? Row(
                                              key: const ValueKey('loading'),
                                              mainAxisAlignment:
                                                  MainAxisAlignment.center,
                                              children: [
                                                SizedBox(
                                                  width: 20,
                                                  height: 20,
                                                  child:
                                                      CircularProgressIndicator(
                                                    strokeWidth: 2.5,
                                                    valueColor:
                                                        AlwaysStoppedAnimation<
                                                            Color>(
                                                      AppColors.white,
                                                    ),
                                                  ),
                                                ),
                                                AppSpacing.hMd,
                                                Text(
                                                  'جاري الإرسال...',
                                                  style: AppTypography.bodyStyle(
                                                    color: AppColors.white,
                                                    weight:
                                                        AppTypography.semiBold,
                                                  ),
                                                ),
                                              ],
                                            )
                                          : Row(
                                              key: const ValueKey('idle'),
                                              mainAxisAlignment:
                                                  MainAxisAlignment.center,
                                              children: [
                                                Text(
                                                  'إعادة فتح الشكوى',
                                                  style: AppTypography.bodyStyle(
                                                    color: AppColors.white,
                                                    weight:
                                                        AppTypography.semiBold,
                                                  ),
                                                ),
                                                AppSpacing.hSm,
                                                Icon(
                                                  Icons.refresh,
                                                  color: AppColors.white,
                                                  size: 20,
                                                ),
                                              ],
                                            ),
                                    ),
                                  ),
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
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

  Widget _buildImagePickerButton({
    required IconData icon,
    required String label,
    required VoidCallback onTap,
  }) {
    final isIOS = Platform.isIOS;
    return Semantics(
      button: true,
      label: label,
      child: GestureDetector(
      onTap: _isPickingImage
          ? null
          : () {
              HapticUtils.selection();
              onTap();
            },
      child: Container(
        padding: EdgeInsets.symmetric(vertical: AppSpacing.md),
        decoration: BoxDecoration(
          color: AppColors.grayLight.withOpacity(0.3),
          borderRadius: AppRadius.cardRadius(isIOS),
          border: Border.all(
            color: AppColors.grayLight,
          ),
        ),
        child: Column(
          children: [
            Icon(
              icon,
              size: 32,
              color: _isPickingImage
                  ? AppColors.grayLight
                  : AppColors.indigo,
            ),
            AppSpacing.vSm,
            Text(
              label,
              style: AppTypography.subheadlineStyle(
                color: _isPickingImage
                    ? AppColors.grayLight
                    : AppColors.text(context),
                weight: AppTypography.medium,
              ),
            ),
          ],
        ),
      ),
    ),
  );
  }
}
