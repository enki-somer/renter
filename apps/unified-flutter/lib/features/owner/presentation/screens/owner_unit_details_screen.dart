import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:almalakya_mobile/core/theme/owner_ui.dart';
import '../widgets/profile_top_bar.dart';
import '../../../../core/auth/auth_provider.dart';
import '../providers/owner_providers.dart';

class OwnerUnitDetailsScreen extends ConsumerWidget {
  final String unitId;

  const OwnerUnitDetailsScreen({
    super.key,
    required this.unitId,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final authState = ref.watch(authStateProvider);
    final ownerName = authState.user?.name;
    final unreadCountAsync = ref.watch(unreadCountProvider);
    final unreadCount = unreadCountAsync.valueOrNull ?? 0;

    // TODO: Create a provider for unit details
    // For now, we'll need to fetch from building details
    return Scaffold(
      backgroundColor: AppColors.lightBackground,
      body: Column(
        children: [
          ProfileTopBar(
            ownerName: ownerName,
            notificationCount: unreadCount,
            onProfileTap: () {
              // TODO: Navigate to profile
            },
            onNotificationTap: () {
              // TODO: Navigate to notifications
            },
          ),
          Expanded(
            child: RefreshIndicator(
              onRefresh: () async {
                // TODO: Invalidate unit details provider when implemented
                await Future.delayed(const Duration(seconds: 1));
              },
              child: ListView(
                physics: const AlwaysScrollableScrollPhysics(),
                children: [
                  const SizedBox(height: 200),
                  Center(
                    child: Text(
                      'تفاصيل الوحدة - قيد التطوير',
                      style: const TextStyle(color: AppColors.lightTextPrimary),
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
}
