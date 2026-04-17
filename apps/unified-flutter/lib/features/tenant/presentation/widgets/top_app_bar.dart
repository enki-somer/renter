import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'dart:io';
import 'dart:ui';
import 'package:go_router/go_router.dart';
import 'package:cached_network_image/cached_network_image.dart';
import 'package:almalakya_mobile/core/auth/auth_provider.dart';
import 'package:almalakya_mobile/core/utils/image_url_utils.dart';
import 'package:almalakya_mobile/features/tenant/data/models/tenant_dashboard.dart';
import 'package:almalakya_mobile/features/tenant/presentation/providers/tenant_providers.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/notification_badge.dart';
import 'package:almalakya_mobile/features/tenant/presentation/widgets/notification_panel.dart';
import 'package:almalakya_mobile/shared/widgets/platform_icon_button.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_spacing.dart';
import 'package:almalakya_mobile/core/tenant_design_system/app_shadows.dart';
import 'package:almalakya_mobile/core/utils/haptic_utils.dart';

class TopAppBar extends ConsumerStatefulWidget {
  final TenantDashboard dashboard;

  const TopAppBar({
    super.key,
    required this.dashboard,
  });

  @override
  ConsumerState<TopAppBar> createState() => _TopAppBarState();
}

class _TopAppBarState extends ConsumerState<TopAppBar>
    with SingleTickerProviderStateMixin {
  late AnimationController _greetingController;
  late Animation<double> _greetingAnimation;

  @override
  void initState() {
    super.initState();
    _greetingController = AnimationController(
      duration: const Duration(milliseconds: 800),
      vsync: this,
    );
    _greetingAnimation = CurvedAnimation(
      parent: _greetingController,
      curve: Curves.easeOut,
    );
    _greetingController.forward();
  }

  @override
  void dispose() {
    _greetingController.dispose();
    super.dispose();
  }

  String _getGreeting() {
    final hour = DateTime.now().hour;
    if (hour < 12) return 'صباح الخير';
    if (hour < 18) return 'مساء الخير';
    return 'مساء الخير';
  }

  String _getInitials(String name) {
    final parts = name.split(' ');
    if (parts.isEmpty) return '';
    if (parts.length == 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  @override
  Widget build(BuildContext context) {
    final isIOS = Platform.isIOS;
    final theme = Theme.of(context);
    final authState = ref.watch(authStateProvider);
    final unreadCountAsync = ref.watch(unreadNotificationCountProvider);
    final renter = widget.dashboard.renter;
    final tenantName = renter.name;
    final tenantInitials = _getInitials(tenantName);
    final greeting = _getGreeting();

    final tenantAvatar = ImageUrlUtils.getImageUrl(renter.profilePicture);

    return Directionality(
      textDirection: TextDirection.rtl,
      child: Container(
        decoration: BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: isIOS
                ? [
                    theme.primaryColor,
                    theme.primaryColor.withOpacity(0.95),
                  ]
                : [
                    theme.primaryColor,
                    theme.primaryColor,
                  ],
          ),
          border: Border(
            bottom: BorderSide(
              color: Colors.black.withOpacity(0.1),
              width: 0.5,
            ),
          ),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.1),
              blurRadius: 8,
              offset: const Offset(0, 2),
            ),
          ],
        ),
        child: ClipRect(
          child: BackdropFilter(
            filter: ImageFilter.blur(
                sigmaX: isIOS ? 20 : 0, sigmaY: isIOS ? 20 : 0),
            child: SafeArea(
              bottom: false,
              child: Padding(
                padding: EdgeInsets.symmetric(
                  horizontal: AppSpacing.screenPadding,
                  vertical: AppSpacing.cardMarginCompact,
                ),
                child: Row(
                  children: [
                    // Avatar and Greeting
                    Expanded(
                      child: Row(
                        children: [
                          // Animated Avatar with Glow
                          TweenAnimationBuilder<double>(
                            tween: Tween(begin: 0.0, end: 1.0),
                            duration: const Duration(milliseconds: 600),
                            curve: Curves.elasticOut,
                            builder: (context, value, child) {
                              return Transform.scale(
                                scale: value,
                                child: child,
                              );
                            },
                            child: tenantAvatar != null && tenantAvatar.isNotEmpty
                                ? Container(
                                    width: 52,
                                    height: 52,
                                    decoration: BoxDecoration(
                                      shape: BoxShape.circle,
                                      border: Border.all(
                                        color: theme.dividerColor.withOpacity(0.2),
                                        width: 2,
                                      ),
                                      boxShadow: [
                                        BoxShadow(
                                          color: theme.primaryColor.withOpacity(0.3),
                                          blurRadius: 12,
                                          spreadRadius: 2,
                                        ),
                                      ],
                                    ),
                                    child: ClipOval(
                                      child: tenantAvatar.startsWith('data:')
                                          ? Image.memory(
                                              UriData.parse(tenantAvatar).contentAsBytes(),
                                              fit: BoxFit.cover,
                                              width: 52,
                                              height: 52,
                                              errorBuilder: (context, error, stackTrace) {
                                                return Container(
                                                  width: 52,
                                                  height: 52,
                                                  decoration: BoxDecoration(
                                                    shape: BoxShape.circle,
                                                    gradient: LinearGradient(
                                                      begin: Alignment.topLeft,
                                                      end: Alignment.bottomRight,
                                                      colors: [
                                                        theme.primaryColor,
                                                        theme.primaryColorDark,
                                                      ],
                                                    ),
                                                  ),
                                                  child: Center(
                                                    child: Text(
                                                      tenantInitials,
                                                      style: const TextStyle(
                                                        color: Colors.white,
                                                        fontSize: 18,
                                                        fontWeight: FontWeight.bold,
                                                      ),
                                                    ),
                                                  ),
                                                );
                                              },
                                            )
                                          : FutureBuilder<Map<String, String>>(
                                              future: ImageUrlUtils.getImageHeaders(),
                                              builder: (context, headersSnapshot) {
                                                return CachedNetworkImage(
                                                  imageUrl: tenantAvatar,
                                                  httpHeaders: headersSnapshot.data ?? {},
                                                  fit: BoxFit.cover,
                                                  width: 52,
                                                  height: 52,
                                                  placeholder: (context, url) => Container(
                                                    width: 52,
                                                    height: 52,
                                                    decoration: BoxDecoration(
                                                      shape: BoxShape.circle,
                                                      gradient: LinearGradient(
                                                        begin: Alignment.topLeft,
                                                        end: Alignment.bottomRight,
                                                        colors: [
                                                          theme.primaryColor,
                                                          theme.primaryColorDark,
                                                        ],
                                                      ),
                                                    ),
                                                    child: Center(
                                                      child: CircularProgressIndicator(
                                                        strokeWidth: 2,
                                                        valueColor:
                                                            AlwaysStoppedAnimation<Color>(
                                                          Colors.white.withOpacity(0.5),
                                                        ),
                                                      ),
                                                    ),
                                                  ),
                                                  errorWidget: (context, url, error) {
                                                    return Container(
                                                      width: 52,
                                                      height: 52,
                                                      decoration: BoxDecoration(
                                                        shape: BoxShape.circle,
                                                        gradient: LinearGradient(
                                                          begin: Alignment.topLeft,
                                                          end: Alignment.bottomRight,
                                                          colors: [
                                                            theme.primaryColor,
                                                            theme.primaryColorDark,
                                                          ],
                                                        ),
                                                      ),
                                                      child: Center(
                                                        child: Text(
                                                          tenantInitials,
                                                          style: const TextStyle(
                                                            color: Colors.white,
                                                            fontSize: 18,
                                                            fontWeight: FontWeight.bold,
                                                          ),
                                                        ),
                                                      ),
                                                    );
                                                  },
                                                );
                                              },
                                            ),
                                    ),
                                  )
                                : Container(
                                    width: 52,
                                    height: 52,
                                    decoration: BoxDecoration(
                                      shape: BoxShape.circle,
                                      gradient: LinearGradient(
                                        begin: Alignment.topLeft,
                                        end: Alignment.bottomRight,
                                        colors: [
                                          theme.primaryColor,
                                          theme.primaryColorDark,
                                        ],
                                      ),
                                      border: Border.all(
                                        color: theme.dividerColor.withOpacity(0.2),
                                        width: 2,
                                      ),
                                      boxShadow: [
                                        BoxShadow(
                                          color: theme.primaryColor.withOpacity(0.3),
                                          blurRadius: 12,
                                          spreadRadius: 2,
                                        ),
                                      ],
                                    ),
                                    child: Center(
                                      child: Text(
                                        tenantInitials,
                                        style: const TextStyle(
                                          color: Colors.white,
                                          fontSize: 18,
                                          fontWeight: FontWeight.bold,
                                        ),
                                      ),
                                    ),
                                  ),
                          ),
                          const SizedBox(width: 12),
                          // Animated Greeting and Name
                          Expanded(
                            child: FadeTransition(
                              opacity: _greetingAnimation,
                              child: SlideTransition(
                                position: Tween<Offset>(
                                  begin: const Offset(0, 0.2),
                                  end: Offset.zero,
                                ).animate(_greetingAnimation),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  mainAxisSize: MainAxisSize.min,
                                  children: [
                                    Text(
                                      greeting,
                                      style: TextStyle(
                                          fontSize: isIOS ? 13 : 14,
                                          color: Colors.white),
                                    ),
                                    const SizedBox(height: 2),
                                    Text(
                                      tenantName,
                                      style: TextStyle(
                                          fontSize: isIOS ? 20 : 22,
                                          fontWeight: FontWeight.bold,
                                          color: Colors.white),
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                    // Notifications and Logout
                    if (authState.user != null) ...[
                      // Notification Button with Badge
                      unreadCountAsync.when(
                        data: (count) => Stack(
                          clipBehavior: Clip.none,
                          children: [
                            PlatformIconButton(
                              icon: Icons.notifications_outlined,
                              color: Colors.white,
                              onPressed: () {
                                HapticUtils.light();
                                final navContext = context;
                                showModalBottomSheet(
                                  context: context,
                                  isScrollControlled: true,
                                  backgroundColor: Colors.transparent,
                                  builder: (sheetContext) => NotificationPanel(
                                    onClose: () => Navigator.of(sheetContext).pop(),
                                    onNotificationTap: (notification) {
                                      if (notification.type == 'complaint_resolved') {
                                        final complaintId = notification.data?['complaint_id']?.toString();
                                        if (complaintId != null && complaintId.isNotEmpty) {
                                          Navigator.of(sheetContext).pop();
                                          navContext.go('/tenant/complaints/$complaintId');
                                        }
                                      }
                                    },
                                  ),
                                );
                              },
                            ),
                            NotificationBadge(
                              count: count,
                              isIOS: isIOS,
                            ),
                          ],
                        ),
                        loading: () => PlatformIconButton(
                          icon: Icons.notifications_outlined,
                          color: Colors.white,
                          onPressed: () {
                            HapticUtils.light();
                            final navContext = context;
                            showModalBottomSheet(
                              context: context,
                              isScrollControlled: true,
                              backgroundColor: Colors.transparent,
                              builder: (sheetContext) => NotificationPanel(
                                onClose: () => Navigator.of(sheetContext).pop(),
                                onNotificationTap: (notification) {
                                  if (notification.type == 'complaint_resolved') {
                                    final complaintId = notification.data?['complaint_id']?.toString();
                                    if (complaintId != null && complaintId.isNotEmpty) {
                                      Navigator.of(sheetContext).pop();
                                      navContext.go('/tenant/complaints/$complaintId');
                                    }
                                  }
                                },
                              ),
                            );
                          },
                        ),
                        error: (_, __) => PlatformIconButton(
                          icon: Icons.notifications_outlined,
                          color: Colors.white,
                          onPressed: () {
                            HapticUtils.light();
                            final navContext = context;
                            showModalBottomSheet(
                              context: context,
                              isScrollControlled: true,
                              backgroundColor: Colors.transparent,
                              builder: (sheetContext) => NotificationPanel(
                                onClose: () => Navigator.of(sheetContext).pop(),
                                onNotificationTap: (notification) {
                                  if (notification.type == 'complaint_resolved') {
                                    final complaintId = notification.data?['complaint_id']?.toString();
                                    if (complaintId != null && complaintId.isNotEmpty) {
                                      Navigator.of(sheetContext).pop();
                                      navContext.go('/tenant/complaints/$complaintId');
                                    }
                                  }
                                },
                              ),
                            );
                          },
                        ),
                      ),
                    ],
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
        );
  }
}
