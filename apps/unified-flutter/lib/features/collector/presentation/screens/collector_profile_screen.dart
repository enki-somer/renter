import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:almalakya_mobile/core/design_system/design_system.dart';
import 'package:almalakya_mobile/core/auth/auth_provider.dart';
import 'package:almalakya_mobile/core/errors/api_exception.dart';
import 'package:almalakya_mobile/features/collector/presentation/providers/collector_providers.dart';
import 'package:almalakya_mobile/features/common/data/models/building.dart';

class CollectorProfileScreen extends ConsumerStatefulWidget {
  const CollectorProfileScreen({super.key});

  @override
  ConsumerState<CollectorProfileScreen> createState() =>
      _CollectorProfileScreenState();
}

class _CollectorProfileScreenState extends ConsumerState<CollectorProfileScreen> {
  void _showEditNameSheet() {
    final initialName = ref.read(authStateProvider).user?.name ?? '';
    Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (context) => Directionality(
          textDirection: TextDirection.rtl,
          child: _EditNameScreen(
            initialName: initialName,
            onSaved: () => setState(() {}),
          ),
        ),
      ),
    );
  }

  void _showChangePasswordSheet() {
    Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (context) => Directionality(
          textDirection: TextDirection.rtl,
          child: _ChangePasswordScreen(onSaved: () => setState(() {})),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final authState = ref.watch(authStateProvider);
    final user = authState.user;
    final buildingsAsync = ref.watch(collectorBuildingsProvider);

    if (user == null) {
      return Scaffold(
        appBar: AppBar(title: const Text('الملف الشخصي')),
        body: const Center(child: Text('يجب تسجيل الدخول')),
      );
    }

    return Directionality(
      textDirection: TextDirection.rtl,
      child: Scaffold(
        backgroundColor: theme.colorScheme.surfaceContainerLowest,
        body: RefreshIndicator(
          onRefresh: () => ref.refresh(collectorBuildingsProvider.future),
          child: CustomScrollView(
            physics: const AlwaysScrollableScrollPhysics(),
            slivers: [
            _ProfileHero(user: user),
            SliverToBoxAdapter(
              child: Padding(
                padding: const EdgeInsets.fromLTRB(
                  AppSpacing.md,
                  AppSpacing.lg,
                  AppSpacing.md,
                  AppSpacing.md,
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    _SettingsSection(
                      title: 'الحساب',
                      children: [
                        _SettingsTile(
                          icon: Icons.person_outline_rounded,
                          title: 'الاسم',
                          subtitle: user.name ?? '—',
                          onTap: _showEditNameSheet,
                        ),
                        _SettingsTile(
                          icon: Icons.phone_android_outlined,
                          title: 'البريد / الهاتف',
                          subtitle: user.email ?? user.phone ?? '—',
                        ),
                      ],
                    ),
                    const SizedBox(height: AppSpacing.lg),
                    _SettingsSection(
                      title: 'الأمان',
                      children: [
                        _SettingsTile(
                          icon: Icons.lock_outline_rounded,
                          title: 'تغيير كلمة المرور',
                          subtitle: 'تحديث كلمة المرور',
                          trailing: Icons.chevron_left,
                          onTap: _showChangePasswordSheet,
                        ),
                      ],
                    ),
                    const SizedBox(height: AppSpacing.lg),
                    _BuildingsSection(buildingsAsync: buildingsAsync),
                    const SizedBox(height: AppSpacing.lg),
                    Wrap(
                      alignment: WrapAlignment.center,
                      spacing: AppSpacing.xs,
                      children: [
                        TextButton(
                          onPressed: () => context.push('/legal/privacy'),
                          child: const Text('سياسة الخصوصية'),
                        ),
                        TextButton(
                          onPressed: () => context.push('/legal/terms'),
                          child: const Text('شروط الاستخدام'),
                        ),
                      ],
                    ),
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

class _ProfileHero extends StatelessWidget {
  const _ProfileHero({required this.user});

  final User user;

  String _initials(User u) {
    final n = u.name?.trim();
    if (n != null && n.isNotEmpty) {
      final parts = n.split(RegExp(r'\s+'));
      if (parts.length >= 2) {
        return '${parts.first[0]}${parts.last[0]}'.toUpperCase();
      }
      return n.length >= 2 ? n.substring(0, 2).toUpperCase() : n.toUpperCase();
    }
    final e = u.email?.trim();
    if (e != null && e.isNotEmpty) return e.substring(0, 1).toUpperCase();
    return '?';
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final displayName = user.name ?? user.email ?? '—';
    final rawSubtitle = user.email ?? user.phone;
    final subtitle = rawSubtitle != null &&
            rawSubtitle.isNotEmpty &&
            rawSubtitle.trim().toLowerCase() != displayName.trim().toLowerCase()
        ? rawSubtitle
        : null;

    return SliverAppBar(
      expandedHeight: 200,
      pinned: true,
      backgroundColor: DesignColors.gradientPrimaryStart,
      foregroundColor: Colors.white,
      title: const Text('الملف الشخصي'),
      leading: IconButton(
        icon: const Icon(Icons.arrow_back_rounded),
        onPressed: () => context.pop(),
        style: IconButton.styleFrom(
          backgroundColor: Colors.white.withValues(alpha: 0.2),
          foregroundColor: Colors.white,
        ),
      ),
      flexibleSpace: FlexibleSpaceBar(
        background: Container(
          decoration: const BoxDecoration(
            gradient: AppGradients.primaryGradient,
          ),
          child: SafeArea(
            bottom: false,
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                const Spacer(),
                Container(
                  width: 72,
                  height: 72,
                  decoration: BoxDecoration(
                    color: Colors.white.withValues(alpha: 0.25),
                    shape: BoxShape.circle,
                    boxShadow: [
                      BoxShadow(
                        color: Colors.black.withValues(alpha: 0.15),
                        blurRadius: 12,
                        offset: const Offset(0, 2),
                      ),
                    ],
                  ),
                  alignment: Alignment.center,
                  child: Text(
                    _initials(user),
                    style: theme.textTheme.titleLarge?.copyWith(
                      color: Colors.white,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),
                const SizedBox(height: AppSpacing.xs),
                Text(
                  displayName,
                  style: theme.textTheme.titleMedium?.copyWith(
                    color: Colors.white,
                    fontWeight: FontWeight.w600,
                  ),
                  textAlign: TextAlign.center,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
                if (subtitle != null && subtitle.isNotEmpty) ...[
                  const SizedBox(height: 2),
                  Text(
                    subtitle,
                    style: theme.textTheme.bodySmall?.copyWith(
                      color: Colors.white.withValues(alpha: 0.9),
                    ),
                    textAlign: TextAlign.center,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ],
                const Spacer(),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _SettingsSection extends StatelessWidget {
  const _SettingsSection({
    required this.title,
    required this.children,
  });

  final String title;
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.only(
            left: AppSpacing.sm,
            right: AppSpacing.sm,
            bottom: AppSpacing.sm,
          ),
          child: Text(
            title,
            style: theme.textTheme.titleSmall?.copyWith(
              color: theme.colorScheme.primary,
              fontWeight: FontWeight.w600,
              letterSpacing: 0.5,
            ),
          ),
        ),
        Material(
          color: theme.colorScheme.surface,
          borderRadius: AppRadius.largeRadius,
          elevation: 0,
          shadowColor: DesignColors.shadowColor,
          child: ClipRRect(
            borderRadius: AppRadius.largeRadius,
            child: Column(
              children: [
                for (int i = 0; i < children.length; i++) ...[
                  if (i > 0)
                    Divider(
                      height: 1,
                      indent: 56,
                      endIndent: AppSpacing.md,
                      color: theme.dividerColor.withValues(alpha: 0.5),
                    ),
                  children[i],
                ],
              ],
            ),
          ),
        ),
      ],
    );
  }
}

class _SettingsTile extends StatelessWidget {
  const _SettingsTile({
    required this.icon,
    required this.title,
    this.subtitle,
    this.trailing,
    this.onTap,
  });

  final IconData icon;
  final String title;
  final String? subtitle;
  final IconData? trailing;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: onTap != null
            ? () {
                HapticFeedback.lightImpact();
                onTap!();
              }
            : null,
        child: Padding(
          padding: const EdgeInsets.symmetric(
            horizontal: AppSpacing.md,
            vertical: AppSpacing.md,
          ),
          child: Row(
            children: [
              Container(
                width: 40,
                height: 40,
                decoration: BoxDecoration(
                  color: theme.colorScheme.primaryContainer.withValues(alpha: 0.5),
                  borderRadius: AppRadius.mediumRadius,
                ),
                child: Icon(icon, size: 22, color: theme.colorScheme.primary),
              ),
              const SizedBox(width: AppSpacing.md),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text(
                      title,
                      style: theme.textTheme.titleSmall?.copyWith(
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                    if (subtitle != null) ...[
                      const SizedBox(height: 2),
                      Text(
                        subtitle!,
                        style: theme.textTheme.bodySmall?.copyWith(
                          color: theme.colorScheme.onSurfaceVariant,
                        ),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ],
                  ],
                ),
              ),
              if (trailing != null)
                Icon(
                  trailing,
                  size: 22,
                  color: theme.colorScheme.onSurfaceVariant,
                ),
            ],
          ),
        ),
      ),
    );
  }
}

class _BuildingsSection extends StatelessWidget {
  const _BuildingsSection({required this.buildingsAsync});

  final AsyncValue<List<Building>> buildingsAsync;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return buildingsAsync.when(
      data: (buildings) {
        if (buildings.isEmpty) {
          return _SettingsSection(
            title: 'المباني المخصصة',
            children: [
              Padding(
                padding: const EdgeInsets.all(AppSpacing.lg),
                child: Center(
                  child: Text(
                    'لا توجد مباني',
                    style: theme.textTheme.bodyMedium?.copyWith(
                      color: theme.colorScheme.onSurfaceVariant,
                    ),
                  ),
                ),
              ),
            ],
          );
        }

        return Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Padding(
              padding: const EdgeInsets.only(
                left: AppSpacing.sm,
                right: AppSpacing.sm,
                bottom: AppSpacing.sm,
              ),
              child: Text(
                'المباني المخصصة',
                style: theme.textTheme.titleSmall?.copyWith(
                  color: theme.colorScheme.primary,
                  fontWeight: FontWeight.w600,
                  letterSpacing: 0.5,
                ),
              ),
            ),
            Material(
              color: theme.colorScheme.surface,
              borderRadius: AppRadius.largeRadius,
              child: ClipRRect(
                borderRadius: AppRadius.largeRadius,
                child: Column(
                  children: [
                    for (int i = 0; i < buildings.length; i++) ...[
                      if (i > 0)
                        Divider(
                          height: 1,
                          indent: AppSpacing.md,
                          endIndent: AppSpacing.md,
                          color: theme.dividerColor.withValues(alpha: 0.5),
                        ),
                      _BuildingTile(building: buildings[i]),
                    ],
                  ],
                ),
              ),
            ),
          ],
        );
      },
      loading: () => _SettingsSection(
        title: 'المباني المخصصة',
        children: [
          const Padding(
            padding: EdgeInsets.all(AppSpacing.xl),
            child: Center(child: CircularProgressIndicator(strokeWidth: 2)),
          ),
        ],
      ),
      error: (e, _) => _SettingsSection(
        title: 'المباني المخصصة',
        children: [
          Padding(
            padding: const EdgeInsets.all(AppSpacing.lg),
            child: Text(
              '$e',
              style: theme.textTheme.bodySmall?.copyWith(
                color: theme.colorScheme.error,
              ),
              textAlign: TextAlign.center,
            ),
          ),
        ],
      ),
    );
  }
}

class _BuildingTile extends StatelessWidget {
  const _BuildingTile({required this.building});

  final Building building;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final name = building.nameAr.isNotEmpty ? building.nameAr : (building.name ?? building.id);
    final details = <String>[];
    if (building.totalFloors > 0) details.add('${building.totalFloors} طوابق');
    if (building.totalAreaSqm != null && building.totalAreaSqm! > 0) {
      details.add('${building.totalAreaSqm!.toStringAsFixed(0)} م²');
    }

    return Padding(
      padding: const EdgeInsets.symmetric(
        horizontal: AppSpacing.md,
        vertical: AppSpacing.md,
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 40,
            height: 40,
            decoration: BoxDecoration(
              color: theme.colorScheme.primaryContainer.withValues(alpha: 0.6),
              borderRadius: AppRadius.mediumRadius,
            ),
            child: Icon(
              Icons.apartment_rounded,
              size: 22,
              color: theme.colorScheme.primary,
            ),
          ),
          const SizedBox(width: AppSpacing.md),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  name,
                  style: theme.textTheme.titleSmall?.copyWith(
                    fontWeight: FontWeight.w600,
                  ),
                ),
                if (building.addressAr != null && building.addressAr!.isNotEmpty) ...[
                  const SizedBox(height: 2),
                  Text(
                    building.addressAr!,
                    style: theme.textTheme.bodySmall?.copyWith(
                      color: theme.colorScheme.onSurfaceVariant,
                    ),
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                ],
                if (details.isNotEmpty) ...[
                  const SizedBox(height: 4),
                  Wrap(
                    spacing: AppSpacing.sm,
                    runSpacing: AppSpacing.xs,
                    children: details
                        .map((d) => Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: AppSpacing.sm,
                                vertical: 2,
                              ),
                              decoration: BoxDecoration(
                                color: theme.colorScheme.surfaceContainerHighest,
                                borderRadius: AppRadius.smallRadius,
                              ),
                              child: Text(
                                d,
                                style: theme.textTheme.labelSmall,
                              ),
                            ))
                        .toList(),
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _EditNameScreen extends ConsumerStatefulWidget {
  const _EditNameScreen({
    required this.initialName,
    required this.onSaved,
  });

  final String initialName;
  final VoidCallback onSaved;

  @override
  ConsumerState<_EditNameScreen> createState() => _EditNameScreenState();
}

class _EditNameScreenState extends ConsumerState<_EditNameScreen> {
  late final TextEditingController _controller;
  bool _isLoading = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _controller = TextEditingController(text: widget.initialName);
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    final name = _controller.text.trim();
    if (name.isEmpty) {
      setState(() => _error = 'الاسم مطلوب');
      return;
    }
    setState(() {
      _error = null;
      _isLoading = true;
    });
    try {
      final repo = ref.read(collectorRepositoryProvider);
      final data = await repo.updateProfile(name: name);
      ref.read(authStateProvider.notifier).updateUser(User.fromJson(data));
      if (mounted) {
        Navigator.of(context).pop();
        widget.onSaved();
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: const Text('تم تحديث الاسم بنجاح'),
            behavior: SnackBarBehavior.floating,
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _error = e is ApiException ? e.message : e.toString();
          _isLoading = false;
        });
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(
        title: const Text('تغيير الاسم'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_rounded),
          onPressed: () => Navigator.of(context).pop(),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(AppSpacing.lg),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            DesignInputField(
              controller: _controller,
              label: 'الاسم المعروض',
              hint: 'أدخل الاسم',
              onChanged: (_) => setState(() => _error = null),
            ),
            if (_error != null)
              Padding(
                padding: const EdgeInsets.only(top: AppSpacing.sm),
                child: Text(
                  _error!,
                  style: theme.textTheme.bodySmall?.copyWith(
                    color: theme.brightness == Brightness.dark
                        ? DesignColors.darkDanger
                        : DesignColors.lightDanger,
                  ),
                ),
              ),
            const SizedBox(height: AppSpacing.lg),
            PrimaryButton(
              label: 'حفظ',
              onPressed: _isLoading ? null : _save,
              isLoading: _isLoading,
            ),
          ],
        ),
      ),
    );
  }
}

class _ChangePasswordScreen extends ConsumerStatefulWidget {
  const _ChangePasswordScreen({required this.onSaved});

  final VoidCallback onSaved;

  @override
  ConsumerState<_ChangePasswordScreen> createState() =>
      _ChangePasswordScreenState();
}

class _ChangePasswordScreenState extends ConsumerState<_ChangePasswordScreen> {
  final _currentController = TextEditingController();
  final _newController = TextEditingController();
  final _confirmController = TextEditingController();
  bool _isLoading = false;
  String? _error;

  @override
  void dispose() {
    _currentController.dispose();
    _newController.dispose();
    _confirmController.dispose();
    super.dispose();
  }

  Future<void> _change() async {
    final current = _currentController.text;
    final newPass = _newController.text;
    final confirm = _confirmController.text;
    if (current.isEmpty) {
      setState(() => _error = 'كلمة المرور الحالية مطلوبة');
      return;
    }
    if (newPass.length < 6) {
      setState(() => _error = 'كلمة المرور الجديدة 6 أحرف على الأقل');
      return;
    }
    if (newPass != confirm) {
      setState(() => _error = 'كلمة المرور غير متطابقة');
      return;
    }
    setState(() {
      _error = null;
      _isLoading = true;
    });
    try {
      final repo = ref.read(collectorRepositoryProvider);
      await repo.changePassword(
        currentPassword: current,
        newPassword: newPass,
      );
      if (mounted) {
        await ref.read(authStateProvider.notifier).logout();
        if (mounted) {
          context.go('/login');
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: const Text('تم تغيير كلمة المرور بنجاح. يرجى تسجيل الدخول مرة أخرى'),
              behavior: SnackBarBehavior.floating,
            ),
          );
        }
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _error = e is ApiException ? e.message : e.toString();
          _isLoading = false;
        });
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(
        title: const Text('تغيير كلمة المرور'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_rounded),
          onPressed: () => Navigator.of(context).pop(),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(AppSpacing.lg),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            DesignInputField(
              controller: _currentController,
              label: 'كلمة المرور الحالية',
              hint: 'أدخل كلمة المرور الحالية',
              obscureText: true,
              onChanged: (_) => setState(() => _error = null),
            ),
            const SizedBox(height: AppSpacing.md),
            DesignInputField(
              controller: _newController,
              label: 'كلمة المرور الجديدة',
              hint: '6 أحرف على الأقل',
              obscureText: true,
              onChanged: (_) => setState(() => _error = null),
            ),
            const SizedBox(height: AppSpacing.md),
            DesignInputField(
              controller: _confirmController,
              label: 'تأكيد كلمة المرور',
              hint: 'أعد إدخال كلمة المرور',
              obscureText: true,
              onChanged: (_) => setState(() => _error = null),
            ),
            if (_error != null)
              Padding(
                padding: const EdgeInsets.only(top: AppSpacing.sm),
                child: Text(
                  _error!,
                  style: theme.textTheme.bodySmall?.copyWith(
                    color: theme.brightness == Brightness.dark
                        ? DesignColors.darkDanger
                        : DesignColors.lightDanger,
                  ),
                ),
              ),
            const SizedBox(height: AppSpacing.lg),
            PrimaryButton(
              label: 'تغيير كلمة المرور',
              onPressed: _isLoading ? null : _change,
              isLoading: _isLoading,
            ),
          ],
        ),
      ),
    );
  }
}
