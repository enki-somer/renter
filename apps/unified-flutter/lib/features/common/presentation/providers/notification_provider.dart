import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:almalakya_mobile/core/network/api_client.dart';
import 'package:almalakya_mobile/core/network/endpoints.dart';
import 'package:almalakya_mobile/features/common/data/models/notification.dart';

/// Unread notification count. Refreshed on invalidate.
final notificationUnreadCountProvider = FutureProvider<int>((ref) async {
  final response = await ApiClient().get(ApiEndpoints.notificationsUnreadCount);
  final data = response.data as Map<String, dynamic>?;
  if (data == null || data['success'] != true) return 0;
  final countData = data['data'] as Map<String, dynamic>?;
  if (countData == null) return 0;
  final count = countData['count'];
  if (count is int) return count;
  if (count is num) return count.toInt();
  return 0;
});

/// Notification list (all or unread). Refreshed on invalidate.
final notificationsListProvider =
    FutureProvider.family<List<Notification>, bool>((ref, unreadOnly) async {
  final response = await ApiClient().get(
    ApiEndpoints.notifications,
    queryParameters: {'unread_only': unreadOnly.toString()},
  );
  final data = response.data as Map<String, dynamic>?;
  if (data == null || data['success'] != true) return [];
  final payload = data['data'] as Map<String, dynamic>?;
  if (payload == null) return [];
  final list = payload['notifications'] as List<dynamic>?;
  if (list == null) return [];
  return list
      .map((e) => Notification.fromJson(e as Map<String, dynamic>))
      .toList();
});
