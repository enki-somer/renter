import 'dart:io';
import 'dart:convert';
import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:image_picker/image_picker.dart';

import '../../../../core/theme/owner_design_tokens.dart';
import '../../../../core/theme/owner_text_styles.dart';
import '../../../../core/theme/owner_theme_extension.dart';
import '../../../../core/auth/auth_provider.dart';
import '../../../../core/utils/permission_utils.dart';
import '../providers/owner_providers.dart';
import '../utils/platform_utils.dart';

// ─────────────────────────────────────────────────────────────────────────────
// OwnerProfileScreen
// ─────────────────────────────────────────────────────────────────────────────
class OwnerProfileScreen extends ConsumerStatefulWidget {
  const OwnerProfileScreen({super.key});

  @override
  ConsumerState<OwnerProfileScreen> createState() => _OwnerProfileScreenState();
}

class _OwnerProfileScreenState extends ConsumerState<OwnerProfileScreen> {
  bool _notificationsEnabled = true;
  bool _darkModeEnabled = false;

  Future<void> _handleLogout() async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => Directionality(
        textDirection: TextDirection.rtl,
        child: AlertDialog(
          backgroundColor: OwnerColors.lightSurface,
          shape: RoundedRectangleBorder(
            borderRadius: OwnerRadii.lgRadius,
          ),
          title: Text(
            'تسجيل الخروج',
            style: OwnerTextStyles.titleMedium(
              color: OwnerColors.lightPrimaryText,
            ),
          ),
          content: Text(
            'هل أنت متأكد من رغبتك في تسجيل الخروج؟',
            style: OwnerTextStyles.bodyMedium(
              color: OwnerColors.lightSecondaryText,
            ),
          ),
          actions: [
            TextButton(
              onPressed: () {
                PlatformUtils.lightImpact();
                Navigator.pop(ctx, false);
              },
              child: Text(
                'إلغاء',
                style: OwnerTextStyles.labelLarge(
                  color: OwnerColors.lightSecondaryText,
                ),
              ),
            ),
            TextButton(
              onPressed: () {
                PlatformUtils.lightImpact();
                Navigator.pop(ctx, true);
              },
              child: Text(
                'تسجيل الخروج',
                style: OwnerTextStyles.labelLarge(
                  color: OwnerColors.lightError,
                ),
              ),
            ),
          ],
        ),
      ),
    );

    if (confirmed == true && mounted) {
      try {
        final authNotifier = ref.read(authStateProvider.notifier);
        await authNotifier.logout();
        if (mounted) context.go('/login');
      } catch (_) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: const Text('فشل في تسجيل الخروج'),
              backgroundColor: OwnerColors.lightError,
              behavior: SnackBarBehavior.floating,
              shape: RoundedRectangleBorder(
                borderRadius: OwnerRadii.smRadius,
              ),
            ),
          );
        }
      }
    }
  }

  void _openPersonalInfoSheet() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => _PersonalInfoSheet(ref: ref),
    );
  }

  void _openSecuritySheet() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => _SecuritySheet(ref: ref),
    );
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ownerTheme;

    return Directionality(
      textDirection: TextDirection.rtl,
      child: Scaffold(
        backgroundColor: t.background,
        body: SafeArea(
          child: SingleChildScrollView(
            physics: const ClampingScrollPhysics(),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                // ── Top Bar ──────────────────────────────────────────────
                Padding(
                  padding: const EdgeInsets.symmetric(
                    horizontal: OwnerSpacing.lg,
                    vertical: OwnerSpacing.md,
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    crossAxisAlignment: CrossAxisAlignment.center,
                    children: [
                      Text(
                        'الملف الشخصي',
                        style: OwnerTextStyles.titleLarge(
                          color: t.primaryText,
                        ).copyWith(fontWeight: FontWeight.w700),
                      ),
                      IconButton(
                        onPressed: () {
                          PlatformUtils.lightImpact();
                          context.pop();
                        },
                        icon: Icon(
                          Icons.arrow_forward_ios_rounded,
                          size: 20,
                          color: t.primaryText,
                        ),
                        padding: EdgeInsets.zero,
                        constraints: const BoxConstraints(),
                      ),
                    ],
                  ),
                ),

                // ── Body Column ──────────────────────────────────────────
                Padding(
                  padding: const EdgeInsets.all(OwnerSpacing.lg),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.center,
                    children: [
                      // Account Settings Group
                      _SettingsGroup(
                        title: 'إعدادات الحساب',
                        children: [
                          _SettingsItem(
                            icon: Icons.person_outline_rounded,
                            iconBg: t.primary.withOpacity(0.10),
                            iconColor: t.primary,
                            label: 'المعلومات الشخصية',
                            sublabel: 'الاسم، رقم الهوية، الجوال',
                            onTap: _openPersonalInfoSheet,
                          ),
                          _SettingsDivider(),
                          _SettingsItem(
                            icon: Icons.security_rounded,
                            iconBg: t.accent.withOpacity(0.10),
                            iconColor: t.accent,
                            label: 'الأمان والخصوصية',
                            sublabel: 'كلمة المرور، التحقق الثنائي',
                            onTap: _openSecuritySheet,
                          ),
                        ],
                      ),

                      const SizedBox(height: OwnerSpacing.md),

                      // App Preferences Group
                      _SettingsGroup(
                        title: 'تفضيلات التطبيق',
                        children: [
                          _SettingsItem(
                            icon: Icons.notifications_none_rounded,
                            iconBg: const Color(0xFF6366F1).withOpacity(0.10),
                            iconColor: const Color(0xFF6366F1),
                            label: 'التنبيهات',
                            isSwitch: true,
                            switchValue: _notificationsEnabled,
                            onSwitchChanged: (val) {
                              PlatformUtils.lightImpact();
                              setState(() => _notificationsEnabled = val);
                            },
                          ),
                          Visibility(
                            visible: false,
                            maintainState: true,
                            child: Column(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                _SettingsDivider(),
                                _SettingsItem(
                                  icon: Icons.dark_mode_rounded,
                                  iconBg: const Color(0xFF64748B)
                                      .withOpacity(0.10),
                                  iconColor: const Color(0xFF64748B),
                                  label: 'الوضع الداكن',
                                  isSwitch: true,
                                  switchValue: _darkModeEnabled,
                                  onSwitchChanged: (val) {
                                    PlatformUtils.lightImpact();
                                    setState(() => _darkModeEnabled = val);
                                  },
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),

                      const SizedBox(height: OwnerSpacing.md),

                      // Logout Button
                      Container(
                        margin: const EdgeInsets.only(bottom: OwnerSpacing.xl),
                        child: _DestructiveButton(
                          label: 'تسجيل الخروج',
                          icon: Icons.logout_rounded,
                          onPressed: _handleLogout,
                        ),
                      ),
                    ],
                  ),
                ),

                // ── Footer ───────────────────────────────────────────────
                Padding(
                  padding: const EdgeInsets.only(bottom: OwnerSpacing.xl),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.center,
                    children: [
                      Text(
                        'الملكية للإستشارات والخدمات القانونية ',
                        style: OwnerTextStyles.labelSmall(color: t.onSurface),
                        textAlign: TextAlign.center,
                      ),
                      Text(
                        'قسم إدارة العقود',
                        style: OwnerTextStyles.labelSmall(color: t.onSurface),
                        textAlign: TextAlign.center,
                      ),
                      const SizedBox(height: OwnerSpacing.sm),
                      Wrap(
                        alignment: WrapAlignment.center,
                        spacing: OwnerSpacing.xs,
                        children: [
                          TextButton(
                            onPressed: () => context.push('/legal/privacy'),
                            child: Text(
                              'سياسة الخصوصية',
                              style: OwnerTextStyles.labelSmall(
                                color: t.primary,
                              ),
                            ),
                          ),
                          TextButton(
                            onPressed: () => context.push('/legal/terms'),
                            child: Text(
                              'شروط الاستخدام',
                              style: OwnerTextStyles.labelSmall(
                                color: t.primary,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),

                // ── Logo Icon ─────────────────────────────────────────────
                Center(
                  child: Padding(
                    padding: const EdgeInsets.only(bottom: OwnerSpacing.lg),
                    child: SvgPicture.asset(
                      'assets/images/logo/queen.svg',
                      width: 30,
                      height: 30,
                      fit: BoxFit.contain,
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
}

// ─────────────────────────────────────────────────────────────────────────────
// _SettingsGroup
// ─────────────────────────────────────────────────────────────────────────────
class _SettingsGroup extends StatelessWidget {
  final String title;
  final List<Widget> children;

  const _SettingsGroup({
    required this.title,
    required this.children,
  });

  @override
  Widget build(BuildContext context) {
    final t = context.ownerTheme;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Padding(
          padding: const EdgeInsets.only(
            right: OwnerSpacing.xs,
            bottom: OwnerSpacing.sm,
          ),
          child: Text(
            title,
            style: OwnerTextStyles.labelMedium(color: t.secondaryText),
          ),
        ),
        Container(
          decoration: BoxDecoration(
            color: t.surface,
            borderRadius: OwnerRadii.lgRadius,
            boxShadow: OwnerShadows.md,
          ),
          clipBehavior: Clip.antiAlias,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: children,
          ),
        ),
      ],
    );
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// _SettingsDivider
// ─────────────────────────────────────────────────────────────────────────────
class _SettingsDivider extends StatelessWidget {
  const _SettingsDivider();

  @override
  Widget build(BuildContext context) {
    return Divider(
      color: context.ownerTheme.divider,
      height: 1,
      thickness: 1,
      indent: OwnerSpacing.lg,
      endIndent: OwnerSpacing.xl,
    );
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// _SettingsItem
// ─────────────────────────────────────────────────────────────────────────────
class _SettingsItem extends StatelessWidget {
  final IconData icon;
  final Color iconBg;
  final Color iconColor;
  final String label;
  final String? sublabel;
  final bool isSwitch;
  final bool switchValue;
  final ValueChanged<bool>? onSwitchChanged;
  final VoidCallback? onTap;

  const _SettingsItem({
    required this.icon,
    required this.iconBg,
    required this.iconColor,
    required this.label,
    this.sublabel,
    this.isSwitch = false,
    this.switchValue = false,
    this.onSwitchChanged,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final t = context.ownerTheme;

    Widget trailing;
    if (isSwitch) {
      trailing = Transform.scale(
        scale: 0.85,
        child: Switch(
          value: switchValue,
          onChanged: onSwitchChanged,
          activeColor: t.primary,
          activeTrackColor: t.primary.withOpacity(0.30),
          inactiveThumbColor: t.hint,
          inactiveTrackColor: t.hint.withOpacity(0.20),
        ),
      );
    } else {
      trailing = Icon(
        Icons.arrow_back_ios_new_rounded,
        size: 16,
        color: t.secondaryText,
      );
    }

    return InkWell(
      onTap: isSwitch ? null : onTap,
      child: Padding(
        padding: const EdgeInsets.symmetric(
          horizontal: OwnerSpacing.md,
          vertical: OwnerSpacing.md,
        ),
        child: Row(
          children: [
            // Icon container
            Container(
              width: 42,
              height: 42,
              decoration: BoxDecoration(
                color: iconBg,
                borderRadius: OwnerRadii.smRadius,
              ),
              child: Icon(icon, color: iconColor, size: 22),
            ),

            const SizedBox(width: OwnerSpacing.md),

            // Labels
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    label,
                    style: OwnerTextStyles.titleMedium(color: t.primaryText)
                        .copyWith(fontSize: 15, fontWeight: FontWeight.w600),
                  ),
                  if (sublabel != null) ...[
                    const SizedBox(height: 2),
                    Text(
                      sublabel!,
                      style: OwnerTextStyles.bodySmall(color: t.secondaryText),
                    ),
                  ],
                ],
              ),
            ),

            trailing,
          ],
        ),
      ),
    );
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// _DestructiveButton
// ─────────────────────────────────────────────────────────────────────────────
class _DestructiveButton extends StatelessWidget {
  final String label;
  final IconData icon;
  final VoidCallback onPressed;

  const _DestructiveButton({
    required this.label,
    required this.icon,
    required this.onPressed,
  });

  @override
  Widget build(BuildContext context) {
    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: onPressed,
        borderRadius: OwnerRadii.mdRadius,
        child: Ink(
          decoration: BoxDecoration(
            gradient: const LinearGradient(
              colors: [Color(0xFFEF4444), Color(0xFFDC2626)],
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
            ),
            borderRadius: OwnerRadii.mdRadius,
            boxShadow: [
              BoxShadow(
                color: const Color(0xFFEF4444).withOpacity(0.30),
                blurRadius: 12,
                offset: const Offset(0, 4),
              ),
            ],
          ),
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: OwnerSpacing.md),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(icon, color: Colors.white, size: 20),
                const SizedBox(width: OwnerSpacing.sm),
                Text(
                  label,
                  style: OwnerTextStyles.titleMedium(color: Colors.white)
                      .copyWith(fontWeight: FontWeight.w600),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// _PersonalInfoSheet
// Tappable settings item "المعلومات الشخصية" opens this bottom sheet.
// ─────────────────────────────────────────────────────────────────────────────
class _PersonalInfoSheet extends ConsumerStatefulWidget {
  final WidgetRef ref;
  const _PersonalInfoSheet({required this.ref});

  @override
  ConsumerState<_PersonalInfoSheet> createState() => _PersonalInfoSheetState();
}

class _PersonalInfoSheetState extends ConsumerState<_PersonalInfoSheet> {
  final _nameController = TextEditingController();
  String? _currentAvatarUrl;
  XFile? _selectedImage;
  bool _isLoading = false;

  @override
  void initState() {
    super.initState();
    _loadProfile();
  }

  void _loadProfile() {
    widget.ref.read(ownerProfileProvider).whenData((profile) {
      if (mounted) {
        setState(() {
          _nameController.text = profile['name'] ?? '';
          _currentAvatarUrl = profile['profile_picture'];
        });
      }
    });
  }

  @override
  void dispose() {
    _nameController.dispose();
    super.dispose();
  }

  Future<void> _pickImage() async {
    final hasPermission =
        await PermissionUtils.requestPhotosPermissionWithDialog(context);
    if (!hasPermission) return;
    final picker = ImagePicker();
    final XFile? image = await picker.pickImage(
      source: ImageSource.gallery,
      maxWidth: 1024,
      maxHeight: 1024,
      imageQuality: 85,
    );
    if (image != null && mounted) {
      setState(() => _selectedImage = image);
      PlatformUtils.lightImpact();
    }
  }

  Future<void> _save() async {
    if (_nameController.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: const Text('الرجاء إدخال الاسم'),
          backgroundColor: OwnerColors.lightError,
          behavior: SnackBarBehavior.floating,
          shape: RoundedRectangleBorder(borderRadius: OwnerRadii.smRadius),
        ),
      );
      return;
    }
    setState(() => _isLoading = true);
    try {
      final formData = FormData();
      formData.fields.add(MapEntry('name', _nameController.text.trim()));
      if (_selectedImage != null) {
        formData.files.add(MapEntry(
          'profile_picture',
          await MultipartFile.fromFile(
            _selectedImage!.path,
            filename: _selectedImage!.name,
          ),
        ));
      }
      final notifier = widget.ref.read(updateOwnerProfileProvider.notifier);
      await notifier.updateProfile(formData);
      if (mounted) {
        PlatformUtils.success();
        Navigator.pop(context);
      }
    } catch (_) {
      if (mounted) {
        PlatformUtils.error();
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: const Text('فشل في تحديث الملف الشخصي'),
            backgroundColor: OwnerColors.lightError,
            behavior: SnackBarBehavior.floating,
            shape: RoundedRectangleBorder(borderRadius: OwnerRadii.smRadius),
          ),
        );
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  Widget _buildAvatar() {
    const double size = 90;
    ImageProvider? imageProvider;
    if (_selectedImage != null) {
      imageProvider = FileImage(File(_selectedImage!.path));
    } else if (_currentAvatarUrl != null && _currentAvatarUrl!.isNotEmpty) {
      if (_currentAvatarUrl!.startsWith('data:image')) {
        try {
          final bytes = base64Decode(_currentAvatarUrl!.split(',')[1]);
          imageProvider = MemoryImage(bytes);
        } catch (_) {}
      } else {
        imageProvider = NetworkImage(_currentAvatarUrl!);
      }
    }

    return GestureDetector(
      onTap: _pickImage,
      child: Stack(
        clipBehavior: Clip.none,
        children: [
          Container(
            width: size,
            height: size,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              gradient: const LinearGradient(
                colors: [OwnerColors.lightPrimary, OwnerColors.lightSecondary],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
              image: imageProvider != null
                  ? DecorationImage(
                      image: imageProvider,
                      fit: BoxFit.cover,
                    )
                  : null,
              boxShadow: OwnerShadows.md,
            ),
            child: imageProvider == null
                ? const Icon(
                    Icons.person_outline_rounded,
                    color: Colors.white,
                    size: 40,
                  )
                : null,
          ),
          Positioned(
            bottom: 0,
            left: 0,
            child: Container(
              width: 28,
              height: 28,
              decoration: BoxDecoration(
                color: OwnerColors.lightPrimary,
                shape: BoxShape.circle,
                border: Border.all(
                  color: OwnerColors.lightSurface,
                  width: 2,
                ),
              ),
              child: const Icon(
                Icons.camera_alt_rounded,
                color: Colors.white,
                size: 14,
              ),
            ),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ownerTheme;
    final bottomInset = MediaQuery.viewInsetsOf(context).bottom;

    return Directionality(
      textDirection: TextDirection.rtl,
      child: Container(
        margin: EdgeInsets.only(bottom: bottomInset),
        decoration: BoxDecoration(
          color: t.surface,
          borderRadius: const BorderRadius.vertical(
            top: Radius.circular(OwnerRadii.lg),
          ),
        ),
        child: SafeArea(
          top: false,
          child: Padding(
            padding: const EdgeInsets.fromLTRB(
              OwnerSpacing.lg,
              OwnerSpacing.md,
              OwnerSpacing.lg,
              OwnerSpacing.xl,
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                // Handle
                Center(
                  child: Container(
                    width: 40,
                    height: 4,
                    decoration: BoxDecoration(
                      color: t.divider,
                      borderRadius: OwnerRadii.fullRadius,
                    ),
                  ),
                ),
                const SizedBox(height: OwnerSpacing.lg),

                Text(
                  'المعلومات الشخصية',
                  style: OwnerTextStyles.titleLarge(color: t.primaryText),
                ),
                const SizedBox(height: OwnerSpacing.lg),

                _buildAvatar(),
                const SizedBox(height: OwnerSpacing.lg),

                TextField(
                  controller: _nameController,
                  textAlign: TextAlign.right,
                  style: OwnerTextStyles.bodyLarge(color: t.primaryText),
                  decoration: InputDecoration(
                    labelText: 'الاسم',
                    prefixIcon: Icon(
                      Icons.person_outline_rounded,
                      color: t.hint,
                    ),
                    filled: true,
                    fillColor: t.background,
                    border: OutlineInputBorder(
                      borderRadius: OwnerRadii.mdRadius,
                      borderSide: BorderSide(color: t.divider),
                    ),
                    enabledBorder: OutlineInputBorder(
                      borderRadius: OwnerRadii.mdRadius,
                      borderSide: BorderSide(color: t.divider),
                    ),
                    focusedBorder: OutlineInputBorder(
                      borderRadius: OwnerRadii.mdRadius,
                      borderSide: BorderSide(color: t.primary, width: 2),
                    ),
                  ),
                ),
                const SizedBox(height: OwnerSpacing.lg),

                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    onPressed: _isLoading ? null : _save,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: OwnerColors.lightPrimary,
                      foregroundColor: Colors.white,
                      padding:
                          const EdgeInsets.symmetric(vertical: OwnerSpacing.md),
                      shape: const RoundedRectangleBorder(
                        borderRadius: OwnerRadii.mdRadius,
                      ),
                      elevation: 0,
                    ),
                    child: _isLoading
                        ? const SizedBox(
                            width: 20,
                            height: 20,
                            child: CircularProgressIndicator(
                              strokeWidth: 2,
                              valueColor: AlwaysStoppedAnimation(Colors.white),
                            ),
                          )
                        : Text(
                            'حفظ التغييرات',
                            style: OwnerTextStyles.titleMedium(
                                color: Colors.white),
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
}

// ─────────────────────────────────────────────────────────────────────────────
// _SecuritySheet
// Tappable settings item "الأمان والخصوصية" opens this bottom sheet.
// ─────────────────────────────────────────────────────────────────────────────
class _SecuritySheet extends ConsumerStatefulWidget {
  final WidgetRef ref;
  const _SecuritySheet({required this.ref});

  @override
  ConsumerState<_SecuritySheet> createState() => _SecuritySheetState();
}

class _SecuritySheetState extends ConsumerState<_SecuritySheet> {
  final _currentCtrl = TextEditingController();
  final _newCtrl = TextEditingController();
  final _confirmCtrl = TextEditingController();

  bool _currentVisible = false;
  bool _newVisible = false;
  bool _confirmVisible = false;
  bool _isLoading = false;

  @override
  void dispose() {
    _currentCtrl.dispose();
    _newCtrl.dispose();
    _confirmCtrl.dispose();
    super.dispose();
  }

  int _strength(String pw) {
    if (pw.isEmpty) return 0;
    if (pw.length < 6) return 1;
    int s = 1;
    if (pw.length >= 8) s++;
    if (RegExp(r'[A-Z]').hasMatch(pw)) s++;
    if (RegExp(r'[0-9]').hasMatch(pw)) s++;
    return s.clamp(1, 4);
  }

  Future<void> _changePassword() async {
    if (_currentCtrl.text.isEmpty ||
        _newCtrl.text.isEmpty ||
        _confirmCtrl.text.isEmpty) {
      _toast('الرجاء ملء جميع الحقول', isError: true);
      return;
    }
    if (_newCtrl.text != _confirmCtrl.text) {
      _toast('كلمات المرور غير متطابقة', isError: true);
      return;
    }
    if (_newCtrl.text.length < 6) {
      _toast('كلمة المرور يجب أن تكون 6 أحرف على الأقل', isError: true);
      return;
    }

    setState(() => _isLoading = true);
    try {
      final notifier = widget.ref.read(changeOwnerPasswordProvider.notifier);
      await notifier.changePassword(_currentCtrl.text, _newCtrl.text);
      if (mounted) {
        PlatformUtils.success();
        _toast('تم تغيير كلمة المرور بنجاح');
        await Future.delayed(const Duration(milliseconds: 600));
        if (mounted) {
          Navigator.pop(context);
          final authNotifier = widget.ref.read(authStateProvider.notifier);
          await authNotifier.logout();
        }
      }
    } catch (_) {
      if (mounted) {
        PlatformUtils.error();
        _toast('فشل في تغيير كلمة المرور', isError: true);
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  void _toast(String msg, {bool isError = false}) {
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(msg),
        backgroundColor:
            isError ? OwnerColors.lightError : OwnerColors.lightSuccess,
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(borderRadius: OwnerRadii.smRadius),
      ),
    );
  }

  Widget _passwordField({
    required String label,
    required TextEditingController controller,
    required bool visible,
    required VoidCallback onToggle,
    bool showStrength = false,
  }) {
    final t = context.ownerTheme;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        TextField(
          controller: controller,
          obscureText: !visible,
          onChanged: showStrength ? (_) => setState(() {}) : null,
          style: OwnerTextStyles.bodyLarge(color: t.primaryText),
          decoration: InputDecoration(
            labelText: label,
            filled: true,
            fillColor: t.background,
            border: OutlineInputBorder(
              borderRadius: OwnerRadii.mdRadius,
              borderSide: BorderSide(color: t.divider),
            ),
            enabledBorder: OutlineInputBorder(
              borderRadius: OwnerRadii.mdRadius,
              borderSide: BorderSide(color: t.divider),
            ),
            focusedBorder: OutlineInputBorder(
              borderRadius: OwnerRadii.mdRadius,
              borderSide: BorderSide(color: t.primary, width: 2),
            ),
            suffixIcon: IconButton(
              icon: Icon(
                visible ? Icons.visibility_off : Icons.visibility,
                color: t.hint,
              ),
              onPressed: () {
                PlatformUtils.lightImpact();
                onToggle();
              },
            ),
          ),
        ),
        if (showStrength && _newCtrl.text.isNotEmpty)
          _StrengthBar(strength: _strength(_newCtrl.text)),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    final t = context.ownerTheme;
    final bottomInset = MediaQuery.viewInsetsOf(context).bottom;

    return Directionality(
      textDirection: TextDirection.rtl,
      child: Container(
        margin: EdgeInsets.only(bottom: bottomInset),
        decoration: BoxDecoration(
          color: t.surface,
          borderRadius: const BorderRadius.vertical(
            top: Radius.circular(OwnerRadii.lg),
          ),
        ),
        child: SafeArea(
          top: false,
          child: SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(
              OwnerSpacing.lg,
              OwnerSpacing.md,
              OwnerSpacing.lg,
              OwnerSpacing.xl,
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Center(
                  child: Container(
                    width: 40,
                    height: 4,
                    decoration: BoxDecoration(
                      color: t.divider,
                      borderRadius: OwnerRadii.fullRadius,
                    ),
                  ),
                ),
                const SizedBox(height: OwnerSpacing.lg),
                Text(
                  'الأمان والخصوصية',
                  style: OwnerTextStyles.titleLarge(color: t.primaryText),
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: OwnerSpacing.lg),
                _passwordField(
                  label: 'كلمة المرور الحالية',
                  controller: _currentCtrl,
                  visible: _currentVisible,
                  onToggle: () =>
                      setState(() => _currentVisible = !_currentVisible),
                ),
                const SizedBox(height: OwnerSpacing.md),
                _passwordField(
                  label: 'كلمة المرور الجديدة',
                  controller: _newCtrl,
                  visible: _newVisible,
                  onToggle: () => setState(() => _newVisible = !_newVisible),
                  showStrength: true,
                ),
                const SizedBox(height: OwnerSpacing.md),
                _passwordField(
                  label: 'تأكيد كلمة المرور',
                  controller: _confirmCtrl,
                  visible: _confirmVisible,
                  onToggle: () =>
                      setState(() => _confirmVisible = !_confirmVisible),
                ),
                const SizedBox(height: OwnerSpacing.lg),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    onPressed: _isLoading ? null : _changePassword,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: OwnerColors.lightPrimary,
                      foregroundColor: Colors.white,
                      padding:
                          const EdgeInsets.symmetric(vertical: OwnerSpacing.md),
                      shape: const RoundedRectangleBorder(
                        borderRadius: OwnerRadii.mdRadius,
                      ),
                      elevation: 0,
                    ),
                    child: _isLoading
                        ? const SizedBox(
                            width: 20,
                            height: 20,
                            child: CircularProgressIndicator(
                              strokeWidth: 2,
                              valueColor: AlwaysStoppedAnimation(Colors.white),
                            ),
                          )
                        : Text(
                            'تغيير كلمة المرور',
                            style: OwnerTextStyles.titleMedium(
                                color: Colors.white),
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
}

// ─────────────────────────────────────────────────────────────────────────────
// _StrengthBar
// ─────────────────────────────────────────────────────────────────────────────
class _StrengthBar extends StatelessWidget {
  final int strength;
  const _StrengthBar({required this.strength});

  @override
  Widget build(BuildContext context) {
    const colors = [
      Color(0xFFEF4444),
      Color(0xFFEF4444),
      Color(0xFFF59E0B),
      Color(0xFF10B981),
    ];
    const labels = ['ضعيفة', 'ضعيفة', 'متوسطة', 'قوية'];
    final idx = (strength - 1).clamp(0, 3);

    return Padding(
      padding: const EdgeInsets.only(top: OwnerSpacing.sm),
      child: Row(
        children: [
          ...List.generate(4, (i) {
            return Expanded(
              child: Container(
                height: 4,
                margin: EdgeInsets.only(left: i < 3 ? OwnerSpacing.xs : 0),
                decoration: BoxDecoration(
                  color: i < strength
                      ? colors[idx]
                      : colors[idx].withOpacity(0.20),
                  borderRadius: OwnerRadii.smRadius,
                ),
              ),
            );
          }),
          const SizedBox(width: OwnerSpacing.sm),
          Text(
            labels[idx],
            style: OwnerTextStyles.labelSmall(color: colors[idx]),
          ),
        ],
      ),
    );
  }
}
