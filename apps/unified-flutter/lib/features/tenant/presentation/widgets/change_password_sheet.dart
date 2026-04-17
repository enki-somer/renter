import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:almalakya_mobile/core/utils/mobile_ui_utils.dart';
import 'package:almalakya_mobile/features/tenant/presentation/providers/tenant_providers.dart';

class ChangePasswordSheet extends ConsumerStatefulWidget {
  final bool isOpen;
  final VoidCallback onClose;
  final bool isSaving;

  const ChangePasswordSheet({
    super.key,
    required this.isOpen,
    required this.onClose,
    this.isSaving = false,
  });

  @override
  ConsumerState<ChangePasswordSheet> createState() => _ChangePasswordSheetState();
}

class _ChangePasswordSheetState extends ConsumerState<ChangePasswordSheet> {
  final TextEditingController _currentPasswordController = TextEditingController();
  final TextEditingController _newPasswordController = TextEditingController();
  final TextEditingController _confirmPasswordController = TextEditingController();
  
  bool _showCurrentPassword = false;
  bool _showNewPassword = false;
  bool _showConfirmPassword = false;
  
  final Map<String, String?> _errors = {};

  @override
  void didUpdateWidget(ChangePasswordSheet oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.isOpen && !oldWidget.isOpen) {
      _resetForm();
    }
  }

  void _resetForm() {
    _currentPasswordController.clear();
    _newPasswordController.clear();
    _confirmPasswordController.clear();
    setState(() {
      _showCurrentPassword = false;
      _showNewPassword = false;
      _showConfirmPassword = false;
      _errors.clear();
    });
  }

  @override
  void dispose() {
    _currentPasswordController.dispose();
    _newPasswordController.dispose();
    _confirmPasswordController.dispose();
    super.dispose();
  }

  Map<String, dynamic> _getPasswordStrength(String password) {
    if (password.isEmpty) {
      return {'level': 0, 'label': '', 'color': Colors.transparent};
    }
    
    if (password.length < 8) {
      return {'level': 1, 'label': 'ضعيفة', 'color': Colors.red};
    }
    
    int strength = 0;
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (RegExp(r'[a-z]').hasMatch(password) && RegExp(r'[A-Z]').hasMatch(password)) {
      strength++;
    }
    if (RegExp(r'\d').hasMatch(password)) strength++;
    if (RegExp(r'[^a-zA-Z0-9]').hasMatch(password)) strength++;
    
    if (strength <= 2) {
      return {'level': 2, 'label': 'متوسطة', 'color': Colors.orange};
    } else if (strength <= 4) {
      return {'level': 3, 'label': 'قوية', 'color': Colors.green};
    } else {
      return {'level': 4, 'label': 'قوية جداً', 'color': Colors.green.shade700};
    }
  }

  bool _validate() {
    final newErrors = <String, String?>{};

    if (_currentPasswordController.text.trim().isEmpty) {
      newErrors['current'] = 'كلمة المرور الحالية مطلوبة';
    }

    if (_newPasswordController.text.trim().isEmpty) {
      newErrors['new'] = 'كلمة المرور الجديدة مطلوبة';
    } else if (_newPasswordController.text.length < 8) {
      newErrors['new'] = 'كلمة المرور يجب أن تكون 8 أحرف على الأقل';
    }

    if (_confirmPasswordController.text.trim().isEmpty) {
      newErrors['confirm'] = 'تأكيد كلمة المرور مطلوب';
    } else if (_newPasswordController.text != _confirmPasswordController.text) {
      newErrors['confirm'] = 'كلمات المرور غير متطابقة';
    }

    setState(() {
      _errors.clear();
      _errors.addAll(newErrors);
    });

    return newErrors.isEmpty;
  }

  Future<void> _handleSave() async {
    if (!_validate()) {
      HapticFeedback.heavyImpact();
      return;
    }

    try {
      HapticFeedback.selectionClick();

      final changePasswordParams = ChangePasswordParams(
        currentPassword: _currentPasswordController.text,
        newPassword: _newPasswordController.text,
      );

      await ref.read(changePasswordProvider(changePasswordParams).future);
      
      HapticFeedback.mediumImpact();
      
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('تم تغيير كلمة المرور بنجاح'),
            duration: Duration(seconds: 2),
            backgroundColor: Colors.green,
          ),
        );
        widget.onClose();
      }
    } catch (error) {
      HapticFeedback.heavyImpact();
      setState(() {
        _errors['general'] = error.toString().contains('current')
            ? 'كلمة المرور الحالية غير صحيحة'
            : 'فشل تغيير كلمة المرور';
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    if (!widget.isOpen) return const SizedBox.shrink();

    final theme = Theme.of(context);
    final isIOS = MobileUIUtils.isIOS;
    final safeAreaTop = MediaQuery.of(context).padding.top;
    final passwordStrength = _getPasswordStrength(_newPasswordController.text);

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
                          onPressed: () {
                            HapticFeedback.lightImpact();
                            widget.onClose();
                          },
                          color: theme.textTheme.bodyMedium?.color?.withOpacity(0.7),
                        ),
                        Expanded(
                          child: Text(
                            'تغيير كلمة المرور',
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
                          // General error
                          if (_errors['general'] != null)
                            Container(
                              padding: const EdgeInsets.all(12),
                              margin: const EdgeInsets.only(bottom: 16),
                              decoration: BoxDecoration(
                                color: Colors.red.shade50,
                                border: Border.all(color: Colors.red.shade200),
                                borderRadius: BorderRadius.circular(
                                  MobileUIUtils.getBorderRadius('lg'),
                                ),
                              ),
                              child: Row(
                                children: [
                                  Icon(Icons.error_outline, color: Colors.red.shade600, size: 20),
                                  const SizedBox(width: 8),
                                  Expanded(
                                    child: Text(
                                      _errors['general']!,
                                      style: TextStyle(
                                        color: Colors.red.shade600,
                                        fontSize: 14,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                            ),

                          // Current password field
                          _buildPasswordField(
                            context,
                            controller: _currentPasswordController,
                            label: 'كلمة المرور الحالية',
                            hint: 'أدخل كلمة المرور الحالية',
                            showPassword: _showCurrentPassword,
                            onToggleVisibility: () {
                              setState(() {
                                _showCurrentPassword = !_showCurrentPassword;
                              });
                              HapticFeedback.selectionClick();
                            },
                            error: _errors['current'],
                          ),
                          const SizedBox(height: 16),

                          // New password field
                          _buildPasswordField(
                            context,
                            controller: _newPasswordController,
                            label: 'كلمة المرور الجديدة',
                            hint: 'أدخل كلمة المرور الجديدة (8 أحرف على الأقل)',
                            showPassword: _showNewPassword,
                            onToggleVisibility: () {
                              setState(() {
                                _showNewPassword = !_showNewPassword;
                              });
                              HapticFeedback.selectionClick();
                            },
                            error: _errors['new'],
                          ),

                          // Password strength indicator
                          if (_newPasswordController.text.isNotEmpty) ...[
                            const SizedBox(height: 8),
                            Row(
                              children: [
                                Expanded(
                                  child: ClipRRect(
                                    borderRadius: BorderRadius.circular(4),
                                    child: LinearProgressIndicator(
                                      value: (passwordStrength['level'] as int) / 4,
                                      backgroundColor: Colors.grey[200],
                                      valueColor: AlwaysStoppedAnimation<Color>(
                                        passwordStrength['color'] as Color,
                                      ),
                                      minHeight: 4,
                                    ),
                                  ),
                                ),
                                const SizedBox(width: 8),
                                Text(
                                  passwordStrength['label'] as String,
                                  style: TextStyle(
                                    fontSize: 12,
                                    fontWeight: FontWeight.w500,
                                    color: theme.textTheme.bodyMedium?.color?.withOpacity(0.7),
                                  ),
                                ),
                              ],
                            ),
                          ],

                          const SizedBox(height: 16),

                          // Confirm password field
                          _buildPasswordField(
                            context,
                            controller: _confirmPasswordController,
                            label: 'تأكيد كلمة المرور',
                            hint: 'أعد إدخال كلمة المرور الجديدة',
                            showPassword: _showConfirmPassword,
                            onToggleVisibility: () {
                              setState(() {
                                _showConfirmPassword = !_showConfirmPassword;
                              });
                              HapticFeedback.selectionClick();
                            },
                            error: _errors['confirm'],
                          ),

                          const SizedBox(height: 24),

                          // Security tips
                          Container(
                            padding: const EdgeInsets.all(12),
                            decoration: BoxDecoration(
                              color: Colors.blue.shade50,
                              border: Border.all(color: Colors.blue.shade200),
                              borderRadius: BorderRadius.circular(
                                MobileUIUtils.getBorderRadius('lg'),
                              ),
                            ),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    Icon(Icons.info_outline, color: Colors.blue.shade600, size: 20),
                                    const SizedBox(width: 8),
                                    Text(
                                      'نصيحة أمنية:',
                                      style: TextStyle(
                                        fontWeight: FontWeight.w600,
                                        color: Colors.blue.shade700,
                                        fontSize: 14,
                                      ),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 8),
                                _buildSecurityTip('استخدم 8 أحرف على الأقل'),
                                _buildSecurityTip('امزج بين الأحرف الكبيرة والصغيرة'),
                                _buildSecurityTip('أضف أرقاماً ورموزاً خاصة'),
                              ],
                            ),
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
                            onPressed: widget.isSaving ? null : _handleSave,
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
                                        'تغيير كلمة المرور',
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
                                : () {
                                    HapticFeedback.lightImpact();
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

  Widget _buildPasswordField(
    BuildContext context, {
    required TextEditingController controller,
    required String label,
    required String hint,
    required bool showPassword,
    required VoidCallback onToggleVisibility,
    String? error,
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
          obscureText: !showPassword,
          textDirection: TextDirection.ltr,
          decoration: InputDecoration(
            hintText: hint,
            hintStyle: TextStyle(
              color: theme.textTheme.bodyMedium?.color?.withOpacity(0.4),
            ),
            prefixIcon: Icon(
              Icons.lock,
              color: theme.textTheme.bodyMedium?.color?.withOpacity(0.4),
            ),
            suffixIcon: IconButton(
              icon: Icon(
                showPassword ? Icons.visibility_off : Icons.visibility,
                color: theme.textTheme.bodyMedium?.color?.withOpacity(0.4),
              ),
              onPressed: onToggleVisibility,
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

  Widget _buildSecurityTip(String text) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 4),
      child: Row(
        children: [
          Text(
            '• ',
            style: TextStyle(
              color: Colors.blue.shade700,
              fontSize: 12,
            ),
          ),
          Expanded(
            child: Text(
              text,
              style: TextStyle(
                color: Colors.blue.shade700,
                fontSize: 12,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
