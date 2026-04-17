import 'package:flutter/foundation.dart';
import 'package:almalakya_mobile/core/network/api_client.dart';
import 'package:almalakya_mobile/core/network/endpoints.dart';
import 'package:almalakya_mobile/router_holder.dart';

/// Role-aware notification routing + collector Riverpod invalidation hooks.
class NotificationHandler {
  /// Set from [AuthNotifier] when auth state changes (login / restore / logout).
  static String? activeUserRole;

  static final List<VoidCallback> _collectorInvalidateCallbacks = [];
  static final List<VoidCallback> _notificationCountInvalidateCallbacks = [];

  static void addCollectorInvalidateListener(VoidCallback cb) {
    if (!_collectorInvalidateCallbacks.contains(cb)) {
      _collectorInvalidateCallbacks.add(cb);
    }
  }

  static void removeCollectorInvalidateListener(VoidCallback cb) {
    _collectorInvalidateCallbacks.remove(cb);
  }

  static void addNotificationCountInvalidateListener(VoidCallback cb) {
    if (!_notificationCountInvalidateCallbacks.contains(cb)) {
      _notificationCountInvalidateCallbacks.add(cb);
    }
  }

  static void removeNotificationCountInvalidateListener(VoidCallback cb) {
    _notificationCountInvalidateCallbacks.remove(cb);
  }

  static void invalidateCollectorData() {
    for (final cb in _collectorInvalidateCallbacks) {
      try {
        cb();
      } catch (e) {
        if (kDebugMode) {
          print('Collector invalidate callback error: $e');
        }
      }
    }
  }

  static void invalidateNotificationCount() {
    for (final cb in _notificationCountInvalidateCallbacks) {
      try {
        cb();
      } catch (e) {
        if (kDebugMode) {
          print('Notification count invalidate callback error: $e');
        }
      }
    }
  }

  static void handleNotificationTap(Map<String, dynamic> data) {
    final router = getRouter();
    if (router == null) return;

    final role = activeUserRole;
    if (role == 'collector') {
      _handleCollectorTap(data, router);
      return;
    }
    if (role == 'owner') {
      _handleOwnerTap(data, router);
      return;
    }
    _handleTenantTap(data, router);
  }

  static void _handleTenantTap(Map<String, dynamic> data, dynamic router) {
    final type = data['type']?.toString().toLowerCase();
    final notificationId = data['notification_id']?.toString();

    switch (type) {
      case 'bill':
      case 'utility_bill':
        router.go('/tenant/bills');
        break;
      case 'payment':
      case 'payment_receipt':
        router.go('/tenant/payments');
        break;
      case 'complaint':
      case 'complaint_update':
        router.go('/tenant/complaints');
        break;
      case 'complaint_resolved':
        final complaintId = data['complaint_id']?.toString();
        if (complaintId != null && complaintId.isNotEmpty) {
          router.go('/tenant/complaints/$complaintId');
        } else {
          router.go('/tenant/complaints');
        }
        break;
      case 'contract':
      case 'lease':
        final leaseId = data['lease_id']?.toString();
        if (leaseId != null && leaseId.isNotEmpty) {
          router.go('/tenant/contract/$leaseId');
        } else {
          router.go('/tenant');
        }
        break;
      case 'announcement':
      case 'general':
      default:
        router.go('/tenant');
        break;
    }

    if (notificationId != null) {
      _markNotificationAsRead(notificationId);
    }
  }

  static void _handleOwnerTap(Map<String, dynamic> data, dynamic router) {
    final notificationId = data['notification_id']?.toString();
    router.go('/owner');
    if (notificationId != null) {
      _markNotificationAsRead(notificationId);
    }
  }

  static void _handleCollectorTap(Map<String, dynamic> data, dynamic router) {
    final type = data['type']?.toString().toLowerCase();
    final notificationId = data['notification_id']?.toString();

    if (type == 'complaint_created' ||
        type == 'complaint_closed' ||
        type == 'complaint_reopened') {
      invalidateCollectorData();
      router.go('/collector/tenants-portal');
      if (notificationId != null) _markNotificationAsRead(notificationId);
      return;
    }

    final isCollectorType = type == 'payment_recorded' ||
        type == 'expense_created' ||
        type == 'expense_approved' ||
        type == 'expense_rejected' ||
        type == 'lease_created' ||
        type == 'bill_acknowledged';
    if (isCollectorType) {
      invalidateCollectorData();
      router.go('/collector/payments');
      if (notificationId != null) _markNotificationAsRead(notificationId);
      return;
    }

    switch (type) {
      case 'bill':
      case 'utility_bill':
        router.go('/collector/bills');
        break;
      case 'payment':
      case 'payment_receipt':
        router.go('/collector/payments');
        break;
      case 'complaint':
      case 'complaint_update':
        router.go('/collector/tenants-portal');
        break;
      case 'contract':
      case 'lease':
      case 'announcement':
      case 'general':
      default:
        router.go('/collector/payments');
        break;
    }

    if (notificationId != null) {
      _markNotificationAsRead(notificationId);
    }
  }

  static Future<void> _markNotificationAsRead(String notificationId) async {
    try {
      await ApiClient().put(
        ApiEndpoints.markNotificationRead(notificationId),
        data: {},
      );
      invalidateNotificationCount();
    } catch (e) {
      if (kDebugMode) {
        print('Error marking notification as read: $e');
      }
    }
  }
}
