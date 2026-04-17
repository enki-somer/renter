import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:almalakya_mobile/core/utils/mobile_ui_utils.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_colors.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_typography.dart';
import 'package:almalakya_mobile/core/utils/haptic_utils.dart';
import 'package:almalakya_mobile/features/tenant/presentation/providers/tenant_providers.dart';

class EditProfileSheet extends ConsumerStatefulWidget {
  final bool isOpen;
  final VoidCallback onClose;
  final Map<String, String?> currentData;
  final bool isSaving;

  const EditProfileSheet({
    super.key,
    required this.isOpen,
    required this.onClose,
    required this.currentData,
    this.isSaving = false,
  });

  @override
  ConsumerState<EditProfileSheet> createState() => _EditProfileSheetState();
}

class _EditProfileSheetState extends ConsumerState<EditProfileSheet> {
  late TextEditingController _nameController;
  late TextEditingController _phoneController;
  late TextEditingController _emailController;
  final Map<String, String?> _errors = {};
  bool _hasChanges = false;

  @override
  void initState() {
    super.initState();
    _nameController = TextEditingController(text: widget.currentData['name'] ?? '');
    _phoneController = TextEditingController(text: widget.currentData['phone'] ?? '');
    _emailController = TextEditingController(text: widget.currentData['email'] ?? '');
    
    _nameController.addListener(_checkChanges);
    _phoneController.addListener(_checkChanges);
    _emailController.addListener(_checkChanges);
  }

  @override
  void didUpdateWidget(EditProfileSheet oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.isOpen && !oldWidget.isOpen) {
      _resetForm();
    }
  }

  void _resetForm() {
    _nameController.text = widget.currentData['name'] ?? '';
    _phoneController.text = widget.currentData['phone'] ?? '';
    _emailController.text = widget.currentData['email'] ?? '';
    setState(() {
      _errors.clear();
      _hasChanges = false;
    });
  }

  void _checkChanges() {
    final hasChanges = _nameController.text != (widget.currentData['name'] ?? '') ||
        _phoneController.text != (widget.currentData['phone'] ?? '') ||
        _emailController.text != (widget.currentData['email'] ?? '');
    
    if (hasChanges != _hasChanges) {
      setState(() {
        _hasChanges = hasChanges;
      });
    }
  }

  @override
  void dispose() {
    _nameController.dispose();
    _phoneController.dispose();
    _emailController.dispose();
    super.dispose();
  }

  bool _validate() {
    final newErrors = <String, String?>{};

    if (_nameController.text.trim().isEmpty) {
      newErrors['name'] = 'الاسم مطلوب';
    }

    if (_phoneController.text.trim().isNotEmpty) {
      final phoneRegex = RegExp(r'^[0-9+\-\s()]{8,}$');
      if (!phoneRegex.hasMatch(_phoneController.text)) {
        newErrors['phone'] = 'رقم الهاتف غير صالح';
      }
    }

    if (_emailController.text.trim().isNotEmpty) {
      final emailRegex = RegExp(r'^[^\s@]+@[^\s@]+\.[^\s@]+$');
      if (!emailRegex.hasMatch(_emailController.text)) {
        newErrors['email'] = 'البريد الإلكتروني غير صالح';
      }
    }

    setState(() {
      _errors.clear();
      _errors.addAll(newErrors);
    });

    return newErrors.isEmpty;
  }

  Future<void> _handleSave() async {
    if (!_validate()) {
      await HapticUtils.error();
      return;
    }

    final updates = <String, String?>{};

    if (_nameController.text.trim() != (widget.currentData['name'] ?? '').trim()) {
      updates['name'] = _nameController.text.trim();
    }
    if (_phoneController.text.trim() != (widget.currentData['phone'] ?? '').trim()) {
      updates['phone'] = _phoneController.text.trim().isEmpty ? null : _phoneController.text.trim();
    }
    if (_emailController.text.trim() != (widget.currentData['email'] ?? '').trim()) {
      updates['email'] = _emailController.text.trim().isEmpty ? null : _emailController.text.trim();
    }

    if (updates.isEmpty) {
      widget.onClose();
      return;
    }

    try {
      await HapticUtils.buttonPress();

      final updateParams = UpdateProfileParams(
        name: updates['name'],
        phone: updates['phone'],
        email: updates['email'],
      );

      await ref.read(updateProfileProvider(updateParams).future);
      
      // Refresh dashboard
      ref.invalidate(dashboardProvider);
      
      await HapticUtils.success();
      
      if (mounted) {
        // Close the sheet first, then show success message
        widget.onClose();
        
        // Show success dialog after a brief delay to ensure sheet is closed
        Future.delayed(const Duration(milliseconds: 300), () {
          if (mounted && context.mounted) {
            _showIOSSuccessDialog(context, 'تم تحديث الملف الشخصي بنجاح');
          }
        });
      }
    } catch (error) {
      await HapticUtils.error();
      if (mounted && context.mounted) {
        _showIOSErrorDialog(context, 'فشل التحديث', error.toString());
      }
    }
  }

  void _showIOSSuccessDialog(BuildContext context, String message) {
    final isIOS = MobileUIUtils.isIOS;
    
    if (isIOS) {
      showCupertinoDialog(
        context: context,
        barrierDismissible: true,
        builder: (dialogContext) {
          return _AutoDismissDialog(
            message: message,
            onDismiss: () {
              if (dialogContext.mounted) {
                Navigator.of(dialogContext).pop();
              }
            },
          );
        },
      );
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(message),
          backgroundColor: AppColors.success,
          duration: const Duration(seconds: 2),
        ),
      );
    }
  }

  void _showIOSErrorDialog(BuildContext context, String title, String message) {
    final isIOS = MobileUIUtils.isIOS;
    
    if (isIOS) {
      showCupertinoDialog(
        context: context,
        builder: (context) => CupertinoAlertDialog(
          title: Text(title),
          content: Text(message),
          actions: [
            CupertinoDialogAction(
              isDefaultAction: true,
              onPressed: () => Navigator.of(context).pop(),
              child: const Text('حسناً'),
            ),
          ],
        ),
      );
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(message),
          backgroundColor: AppColors.error,
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    if (!widget.isOpen) return const SizedBox.shrink();

    final theme = Theme.of(context);
    final isIOS = MobileUIUtils.isIOS;
    final safeAreaTop = MediaQuery.of(context).padding.top;

    return GestureDetector(
      onTap: widget.onClose,
      child: Container(
        color: Colors.black.withOpacity(0.5),
        child: GestureDetector(
          onTap: () {}, // Prevent tap from closing
          child: Align(
            alignment: Alignment.bottomCenter,
            child: Container(
              height: MediaQuery.of(context).size.height * 0.9,
              decoration: BoxDecoration(
                color: theme.scaffoldBackgroundColor,
                borderRadius: BorderRadius.only(
                  topLeft: Radius.circular(isIOS ? 24 : 20),
                  topRight: Radius.circular(isIOS ? 24 : 20),
                ),
              ),
              child: Column(
                children: [
                  // Header
                  Container(
                    padding: EdgeInsets.only(
                      top: safeAreaTop + 16,
                      left: 16,
                      right: 16,
                      bottom: 16,
                    ),
                    decoration: BoxDecoration(
                      border: Border(
                        bottom: BorderSide(
                          color: theme.dividerColor.withOpacity(0.2),
                        ),
                      ),
                    ),
                    child: Row(
                      children: [
                        IconButton(
                          icon: const Icon(Icons.close),
                          onPressed: () async {
                            await HapticUtils.light();
                            widget.onClose();
                          },
                          color: theme.textTheme.bodyMedium?.color?.withOpacity(0.7),
                        ),
                        Expanded(
                          child: Text(
                            'تعديل المعلومات',
                            textAlign: TextAlign.center,
                            style: TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.w600,
                              color: theme.textTheme.bodyLarge?.color,
                            ),
                          ),
                        ),
                        const SizedBox(width: 48), // Balance close button
                      ],
                    ),
                  ),

                  // Form
                  Expanded(
                    child: SingleChildScrollView(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          // Name field
                          _buildTextField(
                            context,
                            controller: _nameController,
                            label: 'الاسم',
                            hint: 'أدخل اسمك',
                            icon: Icons.person,
                            required: true,
                            error: _errors['name'],
                            textDirection: TextDirection.rtl,
                          ),
                          const SizedBox(height: 16),

                          // Phone field
                          _buildTextField(
                            context,
                            controller: _phoneController,
                            label: 'رقم الهاتف',
                            hint: 'أدخل رقم الهاتف',
                            icon: Icons.phone,
                            keyboardType: TextInputType.phone,
                            error: _errors['phone'],
                            textDirection: TextDirection.ltr,
                          ),
                          const SizedBox(height: 16),

                          // Email field
                          _buildTextField(
                            context,
                            controller: _emailController,
                            label: 'البريد الإلكتروني',
                            hint: 'أدخل البريد الإلكتروني',
                            icon: Icons.email,
                            keyboardType: TextInputType.emailAddress,
                            error: _errors['email'],
                            textDirection: TextDirection.ltr,
                          ),
                        ],
                      ),
                    ),
                  ),

                  // Footer buttons
                  Container(
                    padding: EdgeInsets.only(
                      left: 16,
                      right: 16,
                      top: 16,
                      bottom: MediaQuery.of(context).padding.bottom + 16,
                    ),
                    decoration: BoxDecoration(
                      border: Border(
                        top: BorderSide(
                          color: theme.dividerColor.withOpacity(0.2),
                        ),
                      ),
                    ),
                    child: Column(
                      children: [
                        // Save button
                        SizedBox(
                          width: double.infinity,
                          child: ElevatedButton(
                            onPressed: widget.isSaving || !_hasChanges
                                ? null
                                : _handleSave,
                            style: ElevatedButton.styleFrom(
                              backgroundColor: theme.primaryColor,
                              foregroundColor: Colors.white,
                              padding: const EdgeInsets.symmetric(vertical: 16),
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(
                                  MobileUIUtils.getBorderRadius('lg'),
                                ),
                              ),
                              elevation: MobileUIUtils.isAndroid ? 2 : 0,
                            ),
                            child: widget.isSaving
                                ? const SizedBox(
                                    width: 20,
                                    height: 20,
                                    child: CircularProgressIndicator(
                                      strokeWidth: 2,
                                      valueColor: AlwaysStoppedAnimation<Color>(
                                        Colors.white,
                                      ),
                                    ),
                                  )
                                : Row(
                                    mainAxisAlignment: MainAxisAlignment.center,
                                    children: [
                                      const Icon(Icons.check, size: 20),
                                      const SizedBox(width: 8),
                                      const Text(
                                        'حفظ التغييرات',
                                        style: TextStyle(
                                          fontSize: 16,
                                          fontWeight: FontWeight.w600,
                                        ),
                                      ),
                                    ],
                                  ),
                          ),
                        ),
                        const SizedBox(height: 12),

                        // Cancel button
                        SizedBox(
                          width: double.infinity,
                          child: OutlinedButton(
                            onPressed: widget.isSaving
                                ? null
                                : () async {
                                    await HapticUtils.light();
                                    widget.onClose();
                                  },
                            style: OutlinedButton.styleFrom(
                              padding: const EdgeInsets.symmetric(vertical: 16),
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(
                                  MobileUIUtils.getBorderRadius('lg'),
                                ),
                              ),
                              side: BorderSide(
                                color: theme.dividerColor.withOpacity(0.5),
                              ),
                            ),
                            child: const Text(
                              'إلغاء',
                              style: TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildTextField(
    BuildContext context, {
    required TextEditingController controller,
    required String label,
    required String hint,
    required IconData icon,
    TextInputType? keyboardType,
    bool required = false,
    String? error,
    required TextDirection textDirection,
  }) {
    final theme = Theme.of(context);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Text(
              label,
              style: TextStyle(
                fontSize: 14,
                fontWeight: FontWeight.w500,
                color: theme.textTheme.bodyMedium?.color?.withOpacity(0.7),
              ),
            ),
            if (required)
              Text(
                ' *',
                style: TextStyle(
                  color: Colors.red,
                  fontSize: 14,
                ),
              ),
          ],
        ),
        const SizedBox(height: 8),
        TextField(
          controller: controller,
          keyboardType: keyboardType,
          textDirection: textDirection,
          decoration: InputDecoration(
            hintText: hint,
            hintStyle: TextStyle(
              color: theme.textTheme.bodyMedium?.color?.withOpacity(0.4),
            ),
            prefixIcon: Icon(
              icon,
              color: theme.textTheme.bodyMedium?.color?.withOpacity(0.4),
            ),
            filled: true,
            fillColor: theme.cardColor,
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(
                MobileUIUtils.getBorderRadius('lg'),
              ),
              borderSide: BorderSide(
                color: error != null
                    ? Colors.red
                    : theme.dividerColor.withOpacity(0.2),
              ),
            ),
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(
                MobileUIUtils.getBorderRadius('lg'),
              ),
              borderSide: BorderSide(
                color: error != null
                    ? Colors.red
                    : theme.dividerColor.withOpacity(0.2),
              ),
            ),
            focusedBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(
                MobileUIUtils.getBorderRadius('lg'),
              ),
              borderSide: BorderSide(
                color: error != null ? Colors.red : theme.primaryColor,
                width: 2,
              ),
            ),
            errorBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(
                MobileUIUtils.getBorderRadius('lg'),
              ),
              borderSide: const BorderSide(color: Colors.red),
            ),
            focusedErrorBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(
                MobileUIUtils.getBorderRadius('lg'),
              ),
              borderSide: const BorderSide(color: Colors.red, width: 2),
            ),
            contentPadding: const EdgeInsets.symmetric(
              horizontal: 16,
              vertical: 16,
            ),
          ),
          style: TextStyle(
            color: theme.textTheme.bodyLarge?.color,
            fontSize: 16,
          ),
        ),
        if (error != null) ...[
          const SizedBox(height: 4),
          Text(
            error,
            style: const TextStyle(
              color: Colors.red,
              fontSize: 12,
            ),
          ),
        ],
      ],
    );
  }
}

class _AutoDismissDialog extends StatefulWidget {
  final String message;
  final VoidCallback onDismiss;

  const _AutoDismissDialog({
    required this.message,
    required this.onDismiss,
  });

  @override
  State<_AutoDismissDialog> createState() => _AutoDismissDialogState();
}

class _AutoDismissDialogState extends State<_AutoDismissDialog> {
  @override
  void initState() {
    super.initState();
    // Auto-dismiss after 2 seconds
    Future.delayed(const Duration(seconds: 2), () {
      if (mounted) {
        widget.onDismiss();
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return CupertinoAlertDialog(
      content: Padding(
        padding: const EdgeInsets.symmetric(vertical: 8.0),
        child: Text(
          widget.message,
          textAlign: TextAlign.center,
          style: AppTypography.bodyStyle(),
        ),
      ),
      actions: [
        CupertinoDialogAction(
          isDefaultAction: true,
          onPressed: () {
            if (mounted) {
              Navigator.of(context).pop();
            }
          },
          child: const Text('حسناً'),
        ),
      ],
    );
  }
}
