import 'package:flutter/foundation.dart';
import '../network/api_client.dart';
import '../network/endpoints.dart';

class Notification {
  final String id;
  final String type;
  final String title;
  final String titleAr;
  final String body;
  final String bodyAr;
  final Map<String, dynamic>? data;
  final DateTime? readAt;
  final DateTime createdAt;

  Notification({
    required this.id,
    required this.type,
    required this.title,
    required this.titleAr,
    required this.body,
    required this.bodyAr,
    this.data,
    this.readAt,
    required this.createdAt,
  });

  factory Notification.fromJson(Map<String, dynamic> json) {
    return Notification(
      id: json['id']?.toString() ?? '',
      type: json['type']?.toString() ?? '',
      title: json['title']?.toString() ?? '',
      titleAr: json['title_ar']?.toString() ?? '',
      body: json['body']?.toString() ?? '',
      bodyAr: json['body_ar']?.toString() ?? '',
      data: json['data'] as Map<String, dynamic>?,
      readAt: json['read_at'] != null
          ? DateTime.parse(json['read_at'] as String)
          : null,
      createdAt: DateTime.parse(json['created_at'] as String),
    );
  }

  bool get isRead => readAt != null;
}

class NotificationService {
  static final NotificationService _instance = NotificationService._internal();
  factory NotificationService() => _instance;
  NotificationService._internal();

  /// Filter notifications based on 72-hour rule:
  /// - Unread notifications: Show ALL regardless of age
  /// - Read notifications: Only show if read within last 72 hours
  List<Notification> filterNotifications(List<Notification> notifications) {
    final now = DateTime.now();
    final seventyTwoHoursAgo = now.subtract(const Duration(hours: 72));

    return notifications.where((notification) {
      // Always include unread notifications
      if (!notification.isRead) {
        return true;
      }
      // For read notifications, only include if read within 72 hours
      return notification.readAt != null &&
          notification.readAt!.isAfter(seventyTwoHoursAgo);
    }).toList();
  }

  /// Fetch notifications from backend
  Future<List<Notification>> getNotifications({
    int limit = 50,
    int offset = 0,
    bool unreadOnly = false,
  }) async {
    try {
      final response = await ApiClient().get(
        ApiEndpoints.notifications,
        queryParameters: {
          'limit': limit,
          'offset': offset,
          if (unreadOnly) 'unread_only': 'true',
        },
      );

      if (response.data['success'] == true) {
        final notificationsData =
            response.data['data']['notifications'] as List?;
        if (notificationsData != null) {
          final notifications = notificationsData
              .map(
                  (json) => Notification.fromJson(json as Map<String, dynamic>))
              .toList()
              .cast<Notification>();

          // Apply 72-hour filter
          return filterNotifications(notifications);
        }
      }
      return [];
    } catch (e) {
      if (kDebugMode) debugPrint('Error fetching notifications: $e');
      return [];
    }
  }

  /// Get unread notification count (all unread, no 72-hour filter)
  Future<int> getUnreadCount() async {
    try {
      final response =
          await ApiClient().get(ApiEndpoints.notificationsUnreadCount);
      if (response.data['success'] == true) {
        return response.data['data']['count'] as int? ?? 0;
      }
      return 0;
    } catch (e) {
      if (kDebugMode) debugPrint('Error fetching unread count: $e');
      return 0;
    }
  }

  /// Mark notification as read
  Future<bool> markAsRead(String notificationId) async {
    try {
      await ApiClient().put(
        ApiEndpoints.markNotificationRead(notificationId),
        data: {},
      );
      return true;
    } catch (e) {
      if (kDebugMode) debugPrint('Error marking notification as read: $e');
      return false;
    }
  }

  /// Mark all notifications as read
  Future<bool> markAllAsRead() async {
    try {
      await ApiClient().put(
        ApiEndpoints.markAllNotificationsRead,
        data: {},
      );
      return true;
    } catch (e) {
      if (kDebugMode) debugPrint('Error marking all notifications as read: $e');
      return false;
    }
  }
}
