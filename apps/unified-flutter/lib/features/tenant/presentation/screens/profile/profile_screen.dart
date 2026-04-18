import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import 'dart:ui' as ui;
import 'package:almalakya_mobile/core/utils/mobile_ui_utils.dart';
import 'package:almalakya_mobile/core/utils/date_formatter.dart';
import 'package:almalakya_mobile/core/auth/auth_provider.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_spacing.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_radius.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_shadows.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_colors.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_typography.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_animations.dart';
import 'package:almalakya_mobile/core/utils/haptic_utils.dart';
import 'package:almalakya_mobile/features/tenant/presentation/providers/tenant_providers.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/profile_image_picker.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/edit_profile_sheet.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/change_password_sheet.dart';
import 'package:almalakya_mobile/core/constants/strings.dart';

class ProfileScreen extends ConsumerStatefulWidget {
  const ProfileScreen({super.key});

  @override
  ConsumerState<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends ConsumerState<ProfileScreen> {
  bool _showEditSheet = false;
  bool _showPasswordSheet = false;

  String _formatDate(String? dateString) {
    if (dateString == null || dateString.isEmpty) return 'غير متوفر';
    try {
      final date = DateTime.parse(dateString);
      final day = date.day;
      final month = DateFormatter.arabicMonths[date.month - 1];
      final year = date.year;
      return '$day $month $year';
    } catch (e) {
      return dateString;
    }
  }

  String _formatAmount(double amount) {
    return NumberFormat('#,##0', 'en_US').format(amount.toInt());
  }

  Future<void> _handleLogout() async {
    try {
      await HapticUtils.buttonPress();
      await ref.read(authStateProvider.notifier).logout();
      if (mounted) {
        context.go('/login');
      }
    } catch (e) {
      await HapticUtils.error();
      if (mounted) {
        _showIOSErrorDialog(context, 'فشل تسجيل الخروج', e.toString());
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final dashboardAsync = ref.watch(dashboardProvider);
    final safeArea = MobileUIUtils.getSafeAreaPadding(
      context,
      top: true,
      bottom: true,
    );

    return Scaffold(
      backgroundColor: theme.scaffoldBackgroundColor,
      body: Directionality(
        textDirection: ui.TextDirection.rtl,
        child: dashboardAsync.when(
          data: (dashboard) {
            final renter = dashboard.renter;
            final lease = dashboard.lease;
            final unit = dashboard.unit;
            final building = dashboard.building;


            return Stack(
              children: [
                RefreshIndicator(
                  onRefresh: () async {
                    ref.invalidate(dashboardProvider);
                    await ref.read(dashboardProvider.future);
                  },
                  child: CustomScrollView(
                    physics: const AlwaysScrollableScrollPhysics(),
                    slivers: [
                      // Header spacing
                      SliverToBoxAdapter(
                        child: SizedBox(height: safeArea.top),
                      ),

                      // Profile Header Card
                      SliverToBoxAdapter(
                        child: Padding(
                          padding: AppSpacing.screenPaddingAll(),
                          child: _buildProfileHeaderCard(
                            context,
                            renter: renter,
                          ),
                        ),
                      ),

                      // Personal Information Card
                      SliverToBoxAdapter(
                        child: Padding(
                          padding: EdgeInsets.fromLTRB(
                            AppSpacing.screenPadding,
                            0,
                            AppSpacing.screenPadding,
                            AppSpacing.md,
                          ),
                          child: _buildPersonalInfoCard(
                            context,
                            renter: renter,
                            onEdit: () async {
                              await HapticUtils.selection();
                              setState(() {
                                _showEditSheet = true;
                              });
                            },
                          ),
                        ),
                      ),

                      // Lease Information Card
                      if (lease != null && unit != null && building != null)
                        SliverToBoxAdapter(
                          child: Padding(
                            padding: EdgeInsets.fromLTRB(
                              AppSpacing.screenPadding,
                              0,
                              AppSpacing.screenPadding,
                              AppSpacing.md,
                            ),
                            child: _buildLeaseInfoCard(
                              context,
                              lease: lease,
                              unit: unit,
                              building: building,
                            ),
                          ),
                        ),

                      // Security Section
                      SliverToBoxAdapter(
                        child: Padding(
                          padding: EdgeInsets.fromLTRB(
                            AppSpacing.screenPadding,
                            0,
                            AppSpacing.screenPadding,
                            AppSpacing.md,
                          ),
                          child: _buildSecurityCard(
                            context,
                            onPasswordChange: () async {
                              await HapticUtils.selection();
                              setState(() {
                                _showPasswordSheet = true;
                              });
                            },
                          ),
                        ),
                      ),

                      // Legal links
                      SliverToBoxAdapter(
                        child: Padding(
                          padding: EdgeInsets.fromLTRB(
                            AppSpacing.screenPadding,
                            0,
                            AppSpacing.screenPadding,
                            AppSpacing.sm,
                          ),
                          child: Wrap(
                            alignment: WrapAlignment.center,
                            spacing: AppSpacing.xs,
                            children: [
                              TextButton(
                                onPressed: () =>
                                    context.push('/legal/privacy'),
                                child: Text(
                                  LoginStrings.privacyPolicyLink,
                                  style: AppTypography.subheadlineStyle(
                                    color: AppColors.blue,
                                  ),
                                ),
                              ),
                              TextButton(
                                onPressed: () => context.push('/legal/terms'),
                                child: Text(
                                  LoginStrings.termsOfUseLink,
                                  style: AppTypography.subheadlineStyle(
                                    color: AppColors.blue,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),

                      // Logout Button
                      SliverToBoxAdapter(
                        child: Padding(
                          padding: EdgeInsets.fromLTRB(
                            AppSpacing.screenPadding,
                            0,
                            AppSpacing.screenPadding,
                            AppSpacing.md,
                          ),
                          child: _buildLogoutButton(context),
                        ),
                      ),

                      // Bottom spacing
                      SliverToBoxAdapter(
                        child: SizedBox(height: safeArea.bottom + 100),
                      ),
                    ],
                  ),
                ),

                // Edit Profile Sheet
                if (_showEditSheet)
                  EditProfileSheet(
                    isOpen: _showEditSheet,
                    onClose: () {
                      setState(() {
                        _showEditSheet = false;
                      });
                    },
                    currentData: {
                      'name': renter.name,
                      'phone': renter.phone,
                      'email': renter.email,
                    },
                  ),

                // Change Password Sheet
                if (_showPasswordSheet)
                  ChangePasswordSheet(
                    isOpen: _showPasswordSheet,
                    onClose: () {
                      setState(() {
                        _showPasswordSheet = false;
                      });
                    },
                  ),
              ],
            );
          },
          loading: () {
            final safeArea = MobileUIUtils.getSafeAreaPadding(
              context,
              bottom: true,
            );
            return Padding(
              padding: EdgeInsets.only(bottom: safeArea.bottom + 100),
              child: Center(
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    const CircularProgressIndicator(),
                    AppSpacing.vMd,
                    Text(
                      'جاري تحميل الملف الشخصي...',
                      style: AppTypography.bodyStyle(
                        color: AppColors.text(context),
                      ),
                    ),
                  ],
                ),
              ),
            );
          },
          error: (error, stack) {
            final safeArea = MobileUIUtils.getSafeAreaPadding(
              context,
              bottom: true,
            );
            return Padding(
              padding: EdgeInsets.only(bottom: safeArea.bottom + 100),
              child: Center(
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(
                    Icons.error_outline,
                    size: 64,
                    color: AppColors.error.withOpacity(0.7),
                  ),
                  AppSpacing.vMd,
                  Text(
                    'فشل في تحميل البيانات',
                    style: AppTypography.title3Style(
                      color: AppColors.text(context),
                      weight: AppTypography.semiBold,
                    ),
                  ),
                  AppSpacing.vSm,
                  Text(
                    error.toString(),
                    textAlign: TextAlign.center,
                    style: AppTypography.subheadlineStyle(
                      color: AppColors.text(context).withOpacity(0.7),
                    ),
                  ),
                  AppSpacing.vLg,
                  ElevatedButton(
                    onPressed: () {
                      ref.invalidate(dashboardProvider);
                    },
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.blue,
                      foregroundColor: Colors.white,
                      padding: EdgeInsets.symmetric(
                        horizontal: AppSpacing.lg,
                        vertical: AppSpacing.sm,
                      ),
                      shape: RoundedRectangleBorder(
                        borderRadius: AppRadius.buttonRadius(MobileUIUtils.isIOS),
                      ),
                    ),
                    child: Text(
                      'إعادة المحاولة',
                      style: AppTypography.bodyStyle(
                        color: Colors.white,
                        weight: AppTypography.semiBold,
                      ),
                    ),
                  ),
                ],
              ),
            ),
            ),
          );
          },
        ),
      ),
    );
  }

  Widget _buildProfileHeaderCard(
    BuildContext context, {
    required renter,
  }) {
    final theme = Theme.of(context);
    final isIOS = MobileUIUtils.isIOS;

    return Container(
      padding: AppSpacing.cardPadding(isIOS),
      decoration: BoxDecoration(
        gradient: AppColors.cardGradient(
          AppColors.blue,
          opacity: 0.08,
        ),
        borderRadius: AppRadius.cardRadiusLarge(isIOS),
        boxShadow: AppShadows.ios(context),
        border: isIOS
            ? Border.all(
                color: theme.dividerColor.withOpacity(0.2),
                width: 1,
              )
            : null,
      ),
      child: Column(
        children: [
          ProfileImagePicker(
            currentImage: renter.profilePicture,
            name: renter.name,
          ),
          AppSpacing.vMd,
          Text(
            renter.name,
            style: AppTypography.title1Style(
              color: AppColors.text(context),
              weight: AppTypography.bold,
            ),
          ),
          AppSpacing.vSm,
          Container(
            padding: EdgeInsets.symmetric(
              horizontal: AppSpacing.md,
              vertical: AppSpacing.xs + 2,
            ),
            decoration: BoxDecoration(
              color: AppColors.blue.withOpacity(0.15),
              borderRadius: AppRadius.badgeRadius(),
            ),
            child: Text(
              'مستأجر',
              style: AppTypography.subheadlineStyle(
                color: AppColors.blue,
                weight: AppTypography.semiBold,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildPersonalInfoCard(
    BuildContext context, {
    required renter,
    required VoidCallback onEdit,
  }) {
    final theme = Theme.of(context);
    final isIOS = MobileUIUtils.isIOS;

    return Container(
      decoration: BoxDecoration(
        color: theme.cardColor,
        borderRadius: AppRadius.cardRadius(isIOS),
        boxShadow: AppShadows.ios(context),
        border: isIOS
            ? Border.all(
                color: theme.dividerColor.withOpacity(0.2),
                width: 1,
              )
            : null,
      ),
      child: Column(
        children: [
          // Header
          Container(
            padding: AppSpacing.cardPadding(isIOS),
            decoration: BoxDecoration(
              border: Border(
                bottom: BorderSide(
                  color: theme.dividerColor.withOpacity(0.2),
                  width: 0.5,
                ),
              ),
            ),
            child: Row(
              children: [
                Text(
                  'المعلومات الشخصية',
                  style: AppTypography.title3Style(
                    color: AppColors.text(context),
                    weight: AppTypography.semiBold,
                  ),
                ),
                const Spacer(),
                GestureDetector(
                  onTap: onEdit,
                  child: Container(
                    padding: EdgeInsets.all(AppSpacing.xs),
                    decoration: BoxDecoration(
                      color: AppColors.blue.withOpacity(0.1),
                      borderRadius: AppRadius.xsAll,
                    ),
                    child: Icon(
                      Icons.edit_outlined,
                      color: AppColors.blue,
                      size: 18,
                    ),
                  ),
                ),
              ],
            ),
          ),

          // Info rows
          if (renter.phone != null)
            _buildInfoRow(
              context,
              icon: Icons.phone,
              label: 'رقم الهاتف',
              value: renter.phone!,
              textDirection: ui.TextDirection.ltr,
            ),
          if (renter.email != null)
            _buildInfoRow(
              context,
              icon: Icons.email,
              label: 'البريد الإلكتروني',
              value: renter.email!,
              textDirection: ui.TextDirection.ltr,
            ),
          if (renter.nationalId != null)
            _buildInfoRow(
              context,
              icon: Icons.badge,
              label: 'رقم البطاقة',
              value: renter.nationalId!,
            ),
          if (renter.addressAr != null)
            _buildInfoRow(
              context,
              icon: Icons.location_on,
              label: 'العنوان',
              value: renter.addressAr!,
            ),
        ],
      ),
    );
  }

  Widget _buildLeaseInfoCard(
    BuildContext context, {
    required lease,
    required unit,
    required building,
  }) {
    final theme = Theme.of(context);
    final isIOS = MobileUIUtils.isIOS;

    return Container(
      decoration: BoxDecoration(
        color: theme.cardColor,
        borderRadius: AppRadius.cardRadius(isIOS),
        boxShadow: AppShadows.ios(context),
        border: isIOS
            ? Border.all(
                color: theme.dividerColor.withOpacity(0.2),
                width: 1,
              )
            : null,
      ),
      child: Column(
        children: [
          // Header
          Container(
            padding: AppSpacing.cardPadding(isIOS),
            decoration: BoxDecoration(
              border: Border(
                bottom: BorderSide(
                  color: theme.dividerColor.withOpacity(0.2),
                  width: 0.5,
                ),
              ),
            ),
            child: Row(
              children: [
                Text(
                  'معلومات الإيجار',
                  style: AppTypography.title3Style(
                    color: AppColors.text(context),
                    weight: AppTypography.semiBold,
                  ),
                ),
              ],
            ),
          ),

          // Building
          _buildInfoRow(
            context,
            icon: Icons.business,
            label: 'المبنى',
            value: (building.nameAr.isNotEmpty)
                ? building.nameAr
                : (building.name != null && building.name!.isNotEmpty)
                    ? building.name!
                    : 'غير متوفر',
            iconColor: AppColors.blue,
          ),

          // Unit
          _buildInfoRow(
            context,
            icon: Icons.home,
            label: 'الوحدة',
            value: unit.unitDisplayName ?? 'وحدة ${unit.unitNumber}',
            iconColor: AppColors.blue,
          ),

          // Lease Period
          _buildInfoRow(
            context,
            icon: Icons.calendar_today,
            label: 'فترة الإيجار',
            value:
                'من ${_formatDate(lease.leaseStartDate)} إلى ${_formatDate(lease.leaseEndDate)}',
            iconColor: AppColors.blue,
          ),

          // Rent Amount
          _buildInfoRow(
            context,
            icon: Icons.attach_money,
            label: 'قيمة الإيجار',
            value:
                '${_formatAmount(lease.rentAmount)} د.ع / ${lease.rentTypeAr}',
            textDirection: ui.TextDirection.ltr,
            iconColor: AppColors.blue,
          ),
        ],
      ),
    );
  }

  Widget _buildSecurityCard(
    BuildContext context, {
    required VoidCallback onPasswordChange,
  }) {
    final theme = Theme.of(context);
    final isIOS = MobileUIUtils.isIOS;

    return Container(
      decoration: BoxDecoration(
        color: theme.cardColor,
        borderRadius: AppRadius.cardRadius(isIOS),
        boxShadow: AppShadows.ios(context),
        border: isIOS
            ? Border.all(
                color: theme.dividerColor.withOpacity(0.2),
                width: 1,
              )
            : null,
      ),
      child: Column(
        children: [
          // Header
          Container(
            padding: AppSpacing.cardPadding(isIOS),
            decoration: BoxDecoration(
              border: Border(
                bottom: BorderSide(
                  color: theme.dividerColor.withOpacity(0.2),
                  width: 0.5,
                ),
              ),
            ),
            child: Row(
              children: [
                Text(
                  'الأمان',
                  style: AppTypography.title3Style(
                    color: AppColors.text(context),
                    weight: AppTypography.semiBold,
                  ),
                ),
              ],
            ),
          ),

          // Change Password Button
          Material(
            color: Colors.transparent,
            child: InkWell(
              onTap: onPasswordChange,
              borderRadius: AppRadius.cardRadius(isIOS),
              child: Padding(
                padding: AppSpacing.cardPadding(isIOS),
                child: Row(
                  children: [
                    Container(
                      width: 40,
                      height: 40,
                      decoration: BoxDecoration(
                        color: AppColors.blue.withOpacity(0.1),
                        borderRadius: AppRadius.smAll,
                      ),
                      child: Icon(
                        Icons.lock_outline,
                        color: AppColors.blue,
                        size: 20,
                      ),
                    ),
                    SizedBox(width: AppSpacing.sm + AppSpacing.xs),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'تغيير كلمة المرور',
                            style: AppTypography.bodyStyle(
                              color: AppColors.text(context),
                              weight: AppTypography.semiBold,
                            ),
                          ),
                          AppSpacing.vXs,
                          Text(
                            'قم بتحديث كلمة المرور الخاصة بك',
                            style: AppTypography.subheadlineStyle(
                              color: AppColors.text(context).withOpacity(0.7),
                            ),
                          ),
                        ],
                      ),
                    ),
                    Icon(
                      Icons.chevron_left,
                      color: AppColors.gray,
                      size: 20,
                    ),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildLogoutButton(BuildContext context) {
    final isIOS = MobileUIUtils.isIOS;
    
    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: _handleLogout,
        borderRadius: AppRadius.cardRadius(isIOS),
        child: Container(
          padding: EdgeInsets.symmetric(vertical: AppSpacing.md),
          decoration: BoxDecoration(
            color: AppColors.error.withOpacity(0.1),
            border: Border.all(
              color: AppColors.error.withOpacity(0.3),
              width: 1,
            ),
            borderRadius: AppRadius.cardRadius(isIOS),
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(
                Icons.logout,
                color: AppColors.error,
                size: 20,
              ),
              AppSpacing.hSm,
              Text(
                'تسجيل الخروج',
                style: AppTypography.bodyStyle(
                  color: AppColors.error,
                  weight: AppTypography.semiBold,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildInfoRow(
    BuildContext context, {
    required IconData icon,
    required String label,
    required String value,
    ui.TextDirection textDirection = ui.TextDirection.rtl,
    Color? iconColor,
  }) {
    final theme = Theme.of(context);
    final isIOS = MobileUIUtils.isIOS;
    final finalIconColor = iconColor ?? AppColors.blue;

    return Container(
      padding: AppSpacing.cardPadding(isIOS),
      decoration: BoxDecoration(
        border: Border(
          top: BorderSide(
            color: theme.dividerColor.withOpacity(0.2),
            width: 0.5,
          ),
        ),
      ),
      child: Row(
        children: [
          Container(
            width: 40,
            height: 40,
            decoration: BoxDecoration(
              color: finalIconColor.withOpacity(0.1),
              borderRadius: AppRadius.smAll,
            ),
            child: Icon(
              icon,
              color: finalIconColor,
              size: 20,
            ),
          ),
          SizedBox(width: AppSpacing.sm + AppSpacing.xs),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  label,
                  style: AppTypography.subheadlineStyle(
                    color: AppColors.text(context).withOpacity(0.7),
                  ),
                ),
                AppSpacing.vXs,
                Text(
                  value,
                  style: AppTypography.bodyStyle(
                    color: AppColors.text(context),
                    weight: AppTypography.semiBold,
                  ),
                  textDirection: textDirection,
                ),
              ],
            ),
          ),
        ],
      ),
    );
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
}
